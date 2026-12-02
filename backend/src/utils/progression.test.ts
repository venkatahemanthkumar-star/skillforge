import { describe, expect, it } from 'vitest';
import { achievementsFor, calculateXp, levelForXp, xpProgress } from './progression.js';
import { buildSeedQuizzes } from '../seed/questions.js';

describe('SkillForge progression rules', () => {
  it('calculates level boundaries and progress', () => { expect(levelForXp(0)).toBe(1); expect(levelForXp(500)).toBe(2); expect(levelForXp(9000)).toBe(10); expect(xpProgress(650)).toMatchObject({ level: 2, current: 150, needed: 350 }); });
  it('awards XP on server-defined conditions', () => { expect(calculateXp(10, 'Difficult', true)).toBe(200); expect(calculateXp(6, 'Easy', false)).toBe(80); });
  it('unlocks qualifying achievements', () => { expect(achievementsFor({ score: 10, difficulty: 'Difficult', category: 'Cybersecurity', completedCount: 1, seconds: 100 })).toEqual(expect.arrayContaining(['first-victory','perfect-ten','speed-master','cyber-expert','difficult-master'])); });
  it('builds exactly 240 unique valid question records', () => { const quizzes = buildSeedQuizzes(); const questions = quizzes.flatMap(q => q.questions); expect(quizzes).toHaveLength(24); expect(questions).toHaveLength(240); expect(new Set(questions.map(q => q.questionText)).size).toBe(240); expect(questions.every(q => q.options.length === 4 && q.correctAnswer >= 0 && q.correctAnswer < 4)).toBe(true); });
});
