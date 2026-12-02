import dotenv from 'dotenv';
dotenv.config({ path: ['.env', '../.env'] });
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Quiz } from '../models/index.js';
import { buildSeedQuizzes } from './questions.js';

async function seed() {
  const quizzes = buildSeedQuizzes();
  const texts = quizzes.flatMap(q => q.questions.map(question => question.questionText));
  if (quizzes.length !== 24 || texts.length !== 240 || new Set(texts).size !== 240 || quizzes.some(q => q.questions.length !== 10 || q.questions.some(question => question.options.length !== 4 || question.correctAnswer < 0 || question.options[question.correctAnswer] === undefined))) {
    throw new Error('Seed validation failed: expected 24 quizzes and 240 unique valid questions.');
  }
  await connectDatabase();
  const before = await Quiz.countDocuments();
  let inserted = 0;
  let updated = 0;
  for (const quiz of quizzes) {
    const existed = await Quiz.exists({ category: quiz.category, difficulty: quiz.difficulty });
    await Quiz.findOneAndUpdate(
      { category: quiz.category, difficulty: quiz.difficulty },
      { $set: quiz },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    if (existed) updated += 1;
    else inserted += 1;
  }
  console.info(`SkillForge seed complete: ${inserted} quizzes inserted, ${updated} updated, ${Math.max(before, 24)} available quizzes total; 240 questions validated.`);
}
seed().catch(error => { console.error('SkillForge seed failed:', error); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
