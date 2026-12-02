import { z } from 'zod';
import { categories, difficulties } from '../models/index.js';
const passwordSchema = z.string().min(8).max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.');
export const registerSchema = z.object({ username: z.string().trim().min(2).max(24).regex(/^[\p{L}\p{N}_ -]+$/u), email: z.string().trim().email().max(254), password: passwordSchema });
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.') });
export const profileSchema = z.object({ username: z.string().trim().min(2).max(24).regex(/^[\p{L}\p{N}_ -]+$/u) });
export const quizFilterSchema = z.object({ category: z.enum(categories).optional(), difficulty: z.enum(difficulties).optional() });
export const submitSchema = z.object({ attemptId: z.string().regex(/^[a-f\d]{24}$/i), answers: z.array(z.object({ questionId: z.string().regex(/^[a-f\d]{24}$/i), selectedAnswer: z.number().int().min(0).max(3) })).max(10) });
