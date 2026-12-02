import mongoose, { Schema, Types } from 'mongoose';

export const categories = ['Programming','Web Development','Cybersecurity','Database Management','General Knowledge','Aptitude and Reasoning','Operating Systems','Computer Networks'] as const;
export const difficulties = ['Easy','Moderate','Difficult'] as const;
export type Category = typeof categories[number];
export type Difficulty = typeof difficulties[number];

const userSchema = new Schema({
  username: { type: String, required: true, trim: true, minlength: 2, maxlength: 24 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  xp: { type: Number, default: 0, min: 0 },
  level: { type: Number, default: 1 },
  achievements: [{ key: String, unlockedAt: Date }]
}, { timestamps: true });
userSchema.index({ xp: -1 });
export const User = mongoose.model('User', userSchema);

const questionSchema = new Schema({
  questionText: { type: String, required: true },
  options: { type: [String], required: true, validate: (v: string[]) => v.length === 4 },
  correctAnswer: { type: Number, required: true, min: 0, max: 3, select: false },
  explanation: { type: String, required: true, select: false }
}, { _id: true });
const quizSchema = new Schema({
  title: { type: String, required: true }, category: { type: String, enum: categories, required: true },
  difficulty: { type: String, enum: difficulties, required: true }, description: { type: String, required: true },
  questions: { type: [questionSchema], validate: (v: unknown[]) => v.length === 10 }
}, { timestamps: true });
quizSchema.index({ category: 1, difficulty: 1 }, { unique: true });
export const Quiz = mongoose.model('Quiz', quizSchema);

const attemptSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  quizId: { type: Types.ObjectId, ref: 'Quiz', required: true },
  questionIds: [{ type: Types.ObjectId, required: true }], startedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true }, submittedAt: { type: Date, default: null }, status: { type: String, enum: ['active','submitted','expired'], default: 'active' }
}, { timestamps: true });
attemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });
export const QuizAttempt = mongoose.model('QuizAttempt', attemptSchema);

const resultSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true }, quizId: { type: Types.ObjectId, ref: 'Quiz', required: true }, attemptId: { type: Types.ObjectId, ref: 'QuizAttempt', required: true, unique: true },
  category: { type: String, enum: categories, required: true }, difficulty: { type: String, enum: difficulties, required: true },
  score: { type: Number, required: true }, totalQuestions: { type: Number, default: 10 }, percentage: { type: Number, required: true },
  answers: [{ questionId: Types.ObjectId, selectedAnswer: Number, correctAnswer: Number, isCorrect: Boolean, explanation: String, questionText: String, options: [String] }],
  xpEarned: { type: Number, default: 0 }, timeTakenSeconds: { type: Number, default: 0 }, completedAt: { type: Date, default: Date.now, index: true }
}, { timestamps: true });
resultSchema.index({ userId: 1, completedAt: -1 });
export const Result = mongoose.model('Result', resultSchema);

export type AuthUser = { _id: Types.ObjectId; username: string; email: string; xp: number; level: number };
