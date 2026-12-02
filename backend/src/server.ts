import dotenv from 'dotenv';
dotenv.config({ path: ['.env', '../.env'] });
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose, { Types } from 'mongoose';
import { z } from 'zod';
import { connectDatabase } from './config/db.js';
import { allowedFrontendOrigins, isAllowedFrontendOrigin } from './config/cors.js';
import { categories, difficulties, Quiz, QuizAttempt, Result, User } from './models/index.js';
import { requireAuth, type AuthedRequest } from './middleware/auth.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { achievementsFor, calculateXp, LEVELS, levelForXp, xpProgress } from './utils/progression.js';
import { loginSchema, profileSchema, registerSchema, submitSchema } from './validators/schemas.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
const frontendOrigins = allowedFrontendOrigins();
app.use(cors({ origin: (origin, callback) => callback(null, isAllowedFrontendOrigin(origin, frontendOrigins)), credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 240, standardHeaders: true, legacyHeaders: false }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 };
const tokenSecret = () => process.env.JWT_SECRET ?? '';
const setSession = (res: express.Response, id: Types.ObjectId) => res.cookie('skillforge_token', jwt.sign({ sub: id.toString() }, tokenSecret(), { expiresIn: '7d', algorithm: 'HS256', issuer: 'skillforge-api', audience: 'skillforge-web' }), cookieOptions);
const safeUser = (u: { _id: unknown; username: string; email: string; xp: number; level: number; createdAt?: Date }) => ({ id: u._id, username: u.username, email: u.email, xp: u.xp, level: u.level, createdAt: u.createdAt });
const fail = (res: express.Response, status: number, message: string) => res.status(status).json({ success: false, message });
const objectId = (id: string) => Types.ObjectId.isValid(id);

app.get('/api/health', (_req, res) => res.json({ success: true, service: 'SkillForge API', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

app.post('/api/auth/register', authLimiter, asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body); if (!parsed.success) return fail(res, 400, 'Check your username, email, and password.');
  const { username, email, password } = parsed.data;
  if (await User.exists({ email: email.toLowerCase() })) return fail(res, 409, 'An account with that email already exists.');
  const user = await User.create({ username, email: email.toLowerCase(), password: await bcrypt.hash(password, 12) });
  setSession(res, user._id); return res.status(201).json({ success: true, data: { user: safeUser(user) } });
}));
app.post('/api/auth/login', authLimiter, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body); if (!parsed.success) return fail(res, 400, 'Enter a valid email and password.');
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) return fail(res, 401, 'Email or password is incorrect.');
  setSession(res, user._id); return res.json({ success: true, data: { user: safeUser(user) } });
}));
app.post('/api/auth/logout', (_req, res) => res.clearCookie('skillforge_token', { ...cookieOptions, maxAge: undefined }).json({ success: true }));
app.get('/api/auth/me', requireAuth, asyncHandler(async (req, res) => { const user = await User.findById((req as AuthedRequest).userId); if (!user) return fail(res, 401, 'Account no longer exists.'); return res.json({ success: true, data: { user: safeUser(user) } }); }));

app.get('/api/quizzes/categories', asyncHandler(async (_req, res) => {
  const counts = await Quiz.aggregate([{ $group: { _id: '$category', quizCount: { $sum: 1 }, questionCount: { $sum: { $size: '$questions' } } } }]);
  const countMap = new Map(counts.map(item => [item._id, item]));
  const data = categories.map(category => ({ category, quizCount: countMap.get(category)?.quizCount ?? 0, questionCount: countMap.get(category)?.questionCount ?? 0 }));
  return res.json({ success: true, data });
}));
app.get('/api/quizzes', asyncHandler(async (req, res) => {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.category === 'string' && categories.includes(req.query.category as typeof categories[number])) filter.category = req.query.category;
  if (typeof req.query.difficulty === 'string' && difficulties.includes(req.query.difficulty as typeof difficulties[number])) filter.difficulty = req.query.difficulty;
  const quizzes = await Quiz.find(filter).select('title category difficulty description').sort({ category: 1, difficulty: 1 }).lean();
  return res.json({ success: true, data: quizzes });
}));
app.get('/api/quizzes/:id', asyncHandler(async (req, res) => {
  const quizId = req.params.id as string;
  if (!objectId(quizId)) return fail(res, 400, 'Invalid quiz identifier.');
  const quiz = await Quiz.findById(quizId).select('title category difficulty description');
  if (!quiz) return fail(res, 404, 'Quiz not found.'); return res.json({ success: true, data: quiz });
}));
app.get('/api/quizzes/:id/questions', requireAuth, asyncHandler(async (req, res) => {
  const quizId = req.params.id as string;
  if (!objectId(quizId)) return fail(res, 400, 'Invalid quiz identifier.');
  const quiz = await Quiz.findById(quizId); if (!quiz) return fail(res, 404, 'Quiz not found.');
  const now = new Date();
  const prior = await QuizAttempt.findOne({ userId: (req as AuthedRequest).userId, quizId: quiz._id, status: 'active', expiresAt: { $gt: now } }).sort({ startedAt: -1 });
  const attempt = prior ?? await QuizAttempt.create({ userId: (req as AuthedRequest).userId, quizId: quiz._id, questionIds: quiz.questions.map(q => q._id), startedAt: now, expiresAt: new Date(now.getTime() + 15 * 60 * 1000) });
  return res.json({ success: true, data: { attemptId: attempt._id, expiresAt: attempt.expiresAt, quiz: { title: quiz.title, category: quiz.category, difficulty: quiz.difficulty }, questions: quiz.questions.map(q => ({ id: q._id, questionText: q.questionText, options: q.options, category: quiz.category, difficulty: quiz.difficulty })) } });
}));
app.post('/api/quizzes/:id/submit', requireAuth, asyncHandler(async (req, res) => {
  const quizId = req.params.id as string;
  if (!objectId(quizId)) return fail(res, 400, 'Invalid quiz identifier.');
  const parsed = submitSchema.safeParse(req.body); if (!parsed.success) return fail(res, 400, 'Submitted answers are invalid.');
  const { attemptId, answers } = parsed.data;
  const attempt = await QuizAttempt.findOne({ _id: attemptId, quizId, userId: (req as AuthedRequest).userId });
  if (!attempt) return fail(res, 404, 'Quiz attempt not found.');
  if (attempt.status !== 'active' || attempt.submittedAt) return fail(res, 409, 'This attempt has already been submitted.');
  if (Date.now() > new Date(attempt.expiresAt as Date).getTime()) { attempt.status = 'expired'; await attempt.save(); return fail(res, 410, 'The 15-minute attempt has expired.'); }
  if (new Set(answers.map(a => a.questionId)).size !== answers.length || answers.some(a => !attempt.questionIds.some(id => id.toString() === a.questionId))) return fail(res, 400, 'Answers do not match this attempt.');
  const quiz = await Quiz.findById(quizId).select('+questions.correctAnswer +questions.explanation'); if (!quiz) return fail(res, 404, 'Quiz not found.');
  const answerMap = new Map(answers.map(a => [a.questionId, a.selectedAnswer]));
  const review = quiz.questions.filter(q => attempt.questionIds.some(id => id.toString() === q._id.toString())).map(q => {
    const selected = answerMap.get(q._id.toString()); const isCorrect = selected === q.correctAnswer;
    return { questionId: q._id, questionText: q.questionText, options: q.options, selectedAnswer: selected ?? null, correctAnswer: q.correctAnswer, isCorrect, explanation: q.explanation };
  });
  const score = review.filter(a => a.isCorrect).length; const percentage = Math.round(score * 10); const seconds = Math.max(0, Math.floor((Date.now() - new Date(attempt.startedAt as Date).getTime()) / 1000));
  const userId = (req as AuthedRequest).userId!;
  const priorCount = await Result.countDocuments({ userId });
  const currentUser = await User.findById(userId).select('xp achievements');
  if (!currentUser) return fail(res, 401, 'Account no longer exists.');
  const unlocked = achievementsFor({ score, difficulty: quiz.difficulty, category: quiz.category, completedCount: priorCount + 1, seconds })
    .filter(key => !currentUser.achievements.some(achievement => achievement.key === key));
  const achievementXp: Record<string, number> = { 'first-victory': 25, 'perfect-ten': 50, 'speed-master': 35, 'cyber-expert': 40, 'programming-pro': 40, 'quiz-warrior': 100, 'quiz-champion': 250, 'difficult-master': 75 };
  const xpEarned = calculateXp(score, quiz.difficulty, score === 10) + unlocked.reduce((total, key) => total + (achievementXp[key] ?? 0), 0);
  const updated = await QuizAttempt.findOneAndUpdate({ _id: attempt._id, status: 'active', submittedAt: null, expiresAt: { $gte: new Date() } }, { $set: { status: 'submitted', submittedAt: new Date() } }, { new: true });
  if (!updated) return fail(res, 409, 'This attempt is no longer available for submission.');
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, 'achievements.key': { $nin: unlocked } },
    { $inc: { xp: xpEarned }, $set: { level: levelForXp(currentUser.xp + xpEarned) }, ...(unlocked.length ? { $addToSet: { achievements: { $each: unlocked.map(key => ({ key, unlockedAt: new Date() })) } } } : {}) },
    { new: true }
  );
  if (!updatedUser) return fail(res, 409, 'Your player profile changed during submission. Please refresh.');
  const user = updatedUser;
  const result = await Result.create({ userId, quizId: quiz._id, attemptId: attempt._id, category: quiz.category, difficulty: quiz.difficulty, score, totalQuestions: 10, percentage, answers: review, xpEarned, timeTakenSeconds: seconds });
  const levelInfo = xpProgress(user?.xp ?? 0);
  return res.json({ success: true, data: { result: { id: result._id, score, totalQuestions: 10, percentage, passed: percentage >= 60, xpEarned, timeTakenSeconds: seconds, answers: review, category: quiz.category, difficulty: quiz.difficulty }, progression: { ...levelInfo, totalXp: user?.xp ?? 0 }, newAchievements: unlocked } });
}));

app.get('/api/results/my-results', requireAuth, asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter: Record<string, unknown> = { userId: (req as AuthedRequest).userId };
  if (typeof req.query.category === 'string' && categories.includes(req.query.category as typeof categories[number])) filter.category = req.query.category;
  if (typeof req.query.difficulty === 'string' && difficulties.includes(req.query.difficulty as typeof difficulties[number])) filter.difficulty = req.query.difficulty;
  const sort: Record<string, 1 | -1> = req.query.sort === 'highest' ? { percentage: -1, completedAt: -1 } : { completedAt: -1 };
  const [results, total] = await Promise.all([Result.find(filter).select('-answers').sort(sort).skip((page - 1) * limit).limit(limit).lean(), Result.countDocuments(filter)]);
  return res.json({ success: true, data: { results, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}));
app.get('/api/results/:id', requireAuth, asyncHandler(async (req, res) => {
  const resultId = req.params.id as string;
  if (!objectId(resultId)) return fail(res, 400, 'Invalid result identifier.');
  const result = await Result.findOne({ _id: resultId, userId: (req as AuthedRequest).userId }).lean();
  if (!result) return fail(res, 404, 'Result not found.'); return res.json({ success: true, data: result });
}));

app.get('/api/users/profile', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById((req as AuthedRequest).userId).select('-password').lean(); if (!user) return fail(res, 404, 'Profile not found.');
  const [totalAttempts, stats, rank] = await Promise.all([Result.countDocuments({ userId: user._id }), Result.aggregate([{ $match: { userId: user._id } }, { $group: { _id: null, average: { $avg: '$percentage' }, highest: { $max: '$percentage' } } }]), User.countDocuments({ xp: { $gt: user.xp } })]);
  return res.json({ success: true, data: { ...user, totalAttempts, completedQuizzes: totalAttempts, averagePercentage: Math.round(stats[0]?.average ?? 0), highestScore: stats[0]?.highest ?? 0, globalRank: rank + 1, progression: xpProgress(user.xp) } });
}));
app.put('/api/users/profile', requireAuth, asyncHandler(async (req, res) => {
  const parsed = profileSchema.safeParse(req.body); if (!parsed.success) return fail(res, 400, 'Username must be 2–24 characters.');
  const user = await User.findByIdAndUpdate((req as AuthedRequest).userId, { $set: { username: parsed.data.username } }, { new: true, runValidators: true });
  if (!user) return fail(res, 404, 'Profile not found.'); return res.json({ success: true, data: safeUser(user) });
}));
app.get('/api/users/dashboard-stats', requireAuth, asyncHandler(async (req, res) => {
  const userId = (req as AuthedRequest).userId!; const user = await User.findById(userId).select('username xp level achievements'); if (!user) return fail(res, 404, 'Profile not found.');
  const [summary, totalQuizzes, recent, weekly, categoriesData, rank] = await Promise.all([
    Result.aggregate([{ $match: { userId } }, { $group: { _id: null, completed: { $sum: 1 }, average: { $avg: '$percentage' }, best: { $max: '$percentage' }, correct: { $sum: '$score' } } }]), Quiz.countDocuments(),
    Result.find({ userId }).sort({ completedAt: -1 }).limit(5).select('-answers').lean(),
    Result.aggregate([{ $match: { userId, completedAt: { $gte: new Date(Date.now() - 7 * 86400000) } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } }, xp: { $sum: '$xpEarned' }, quizzes: { $sum: 1 }, average: { $avg: '$percentage' } } }, { $sort: { _id: 1 } }]),
    Result.aggregate([{ $match: { userId } }, { $group: { _id: '$category', average: { $avg: '$percentage' }, count: { $sum: 1 } } }, { $sort: { average: -1 } }]), User.countDocuments({ xp: { $gt: user.xp } })
  ]);
  return res.json({ success: true, data: { user: safeUser(user), globalRank: rank + 1, totalQuizzes, ...summary[0] ?? { completed: 0, average: 0, best: 0, correct: 0 }, averagePercentage: Math.round(summary[0]?.average ?? 0), recent, weekly, categories: categoriesData, progression: xpProgress(user.xp), achievements: user.achievements } });
}));

const achievementCatalog = [
  ['first-victory','First Victory','Complete your first quiz','🏁',25],['perfect-ten','Perfect Ten','Get all 10 answers right','💯',50],['speed-master','Speed Master','Finish a quiz in two minutes','⚡',35],['cyber-expert','Cyber Expert','Score 8+ in Cybersecurity','🛡️',40],['programming-pro','Programming Pro','Score 8+ in Programming','⌘',40],['quiz-warrior','Quiz Warrior','Complete 10 quizzes','⚔️',100],['quiz-champion','50 Quiz Champion','Complete 50 quizzes','🏆',250],['difficult-master','Difficult Mode Master','Score 8+ on Difficult','🔥',75]
];
app.get('/api/gaming/achievements', requireAuth, asyncHandler(async (req, res) => {
  const user = await User.findById((req as AuthedRequest).userId).select('achievements');
  const earned = new Map<string, Date | null>();
  for (const achievement of user?.achievements ?? []) {
    if (achievement.key) earned.set(achievement.key, achievement.unlockedAt ?? null);
  }
  return res.json({ success: true, data: achievementCatalog.map(([key,name,description,icon,xpReward]) => ({ key,name,description,icon,xpReward,unlocked: earned.has(String(key)),unlockedAt: earned.get(String(key)) ?? null })) });
}));
app.get('/api/gaming/progression', requireAuth, asyncHandler(async (req, res) => { const user = await User.findById((req as AuthedRequest).userId).select('xp level'); if (!user) return fail(res, 404, 'Player not found.'); return res.json({ success: true, data: { ...xpProgress(user.xp), totalXp: user.xp, levelNames: LEVELS } }); }));
app.get('/api/gaming/leaderboard', requireAuth, asyncHandler(async (req, res) => {
  const period = ['global','weekly','monthly'].includes(String(req.query.period)) ? String(req.query.period) : 'global'; const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  if (period === 'global') {
    const [players, total] = await Promise.all([User.find().sort({ xp: -1, createdAt: 1 }).select('username xp level').skip((page - 1) * limit).limit(limit).lean(), User.countDocuments()]);
    const ids = players.map(p => p._id); const completed = await Result.aggregate([{ $match: { userId: { $in: ids } } }, { $group: { _id: '$userId', count: { $sum: 1 }, average: { $avg: '$percentage' } } }]); const byUser = new Map(completed.map(p => [p._id.toString(), p]));
    return res.json({ success: true, data: { period, players: players.map((p, i) => ({ rank: (page - 1) * limit + i + 1, username: p.username, xp: p.xp, level: p.level, ...(byUser.get(p._id.toString()) ? { completedQuizzes: byUser.get(p._id.toString()).count, averagePercentage: Math.round(byUser.get(p._id.toString()).average) } : { completedQuizzes: 0, averagePercentage: 0 }) })), pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
  }
  const since = new Date(); since.setDate(since.getDate() - (period === 'weekly' ? 7 : 30));
  const [ranked] = await Result.aggregate([
    { $match: { completedAt: { $gte: since } } },
    { $group: { _id: '$userId', xp: { $sum: '$xpEarned' }, completedQuizzes: { $sum: 1 }, averagePercentage: { $avg: '$percentage' } } },
    { $facet: {
      players: [
        { $sort: { xp: -1, _id: 1 } }, { $skip: (page - 1) * limit }, { $limit: limit },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'player' } }, { $unwind: '$player' },
        { $project: { username: '$player.username', level: '$player.level', xp: 1, completedQuizzes: 1, averagePercentage: { $round: ['$averagePercentage', 0] } } }
      ],
      total: [{ $count: 'count' }]
    } }
  ]);
  const total = ranked.total[0]?.count ?? 0;
  return res.json({ success: true, data: { period, players: ranked.players.map((p: Record<string, unknown>, i: number) => ({ ...p, rank: (page - 1) * limit + i + 1 })), pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
}));
app.get('/api/gaming/daily-challenge', requireAuth, asyncHandler(async (_req, res) => {
  const day = new Date().getUTCDay(); const quiz = await Quiz.findOne({ category: categories[day % categories.length], difficulty: 'Moderate' }).select('title category difficulty description');
  return res.json({ success: true, data: quiz ? { ...quiz.toObject(), rewardXp: 25, date: new Date().toISOString().slice(0,10) } : null });
}));

app.use((_req, res) => fail(res, 404, 'Route not found.'));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) return fail(res, 409, 'An account with that email already exists.');
  if (error instanceof mongoose.Error.ValidationError || error instanceof z.ZodError) return fail(res, 400, 'The request could not be validated.');
  if (error instanceof mongoose.Error) return fail(res, 400, 'The request could not be processed.');
  console.error(error); return fail(res, 500, 'Something went wrong. Please try again.');
});

export default app;
if (process.env.NODE_ENV !== 'test' && process.env.VERCEL !== '1') {
  const port = Number(process.env.PORT) || 5000;
  if (!tokenSecret() || tokenSecret().length < 32) throw new Error('Set JWT_SECRET to a random secret of at least 32 characters.');
  void connectDatabase().then(() => app.listen(port, () => console.info(`SkillForge API ready on port ${port}`))).catch(error => { console.error('Database connection failed:', error); process.exit(1); });
}
