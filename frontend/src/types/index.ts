export type Difficulty = 'Easy' | 'Moderate' | 'Difficult';
export type Category = 'Programming' | 'Web Development' | 'Cybersecurity' | 'Database Management' | 'General Knowledge' | 'Aptitude and Reasoning' | 'Operating Systems' | 'Computer Networks';
export interface Player { id: string; username: string; email: string; xp: number; level: number; createdAt?: string }
export interface Quiz { _id: string; title: string; category: Category; difficulty: Difficulty; description: string }
export interface Question { id: string; questionText: string; options: string[]; category: Category; difficulty: Difficulty }
export interface QuizRun { attemptId: string; expiresAt: string; quiz: Pick<Quiz,'title'|'category'|'difficulty'>; questions: Question[] }
export interface ReviewAnswer { questionId: string; questionText: string; options: string[]; selectedAnswer: number | null; correctAnswer: number; isCorrect: boolean; explanation: string }
export interface QuizResult { id: string; score: number; totalQuestions: number; percentage: number; passed: boolean; xpEarned: number; timeTakenSeconds: number; answers: ReviewAnswer[]; category: Category; difficulty: Difficulty }
