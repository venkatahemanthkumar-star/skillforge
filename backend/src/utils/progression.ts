export const LEVELS = ['Rookie','Beginner','Challenger','Skilled Player','Pro Gamer','Elite','Master','Champion','Legend','SkillForge God'] as const;
export function levelForXp(xp: number): number { return Math.min(10, Math.floor(Math.max(0, xp) / 500) + 1); }
export function xpProgress(xp: number) { const level = levelForXp(xp); const floor = (level - 1) * 500; const ceiling = level * 500; return { level, title: LEVELS[level - 1], current: xp - floor, needed: level === 10 ? 0 : ceiling - xp, progress: level === 10 ? 100 : Math.round(((xp - floor) / 500) * 100) }; }
export function calculateXp(correct: number, difficulty: string, perfect: boolean): number { return correct * 10 + 20 + (perfect ? 50 : 0) + (difficulty === 'Difficult' ? 30 : 0); }
export function achievementsFor(input: { score: number; difficulty: string; category: string; completedCount: number; seconds: number }) {
  const keys: string[] = [];
  if (input.completedCount === 1) keys.push('first-victory');
  if (input.score === 10) keys.push('perfect-ten');
  if (input.seconds <= 120) keys.push('speed-master');
  if (input.category === 'Cybersecurity' && input.score >= 8) keys.push('cyber-expert');
  if (input.category === 'Programming' && input.score >= 8) keys.push('programming-pro');
  if (input.completedCount >= 10) keys.push('quiz-warrior');
  if (input.completedCount >= 50) keys.push('quiz-champion');
  if (input.difficulty === 'Difficult' && input.score >= 8) keys.push('difficult-master');
  return keys;
}
