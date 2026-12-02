import type { Request, Response } from 'express';
import app from '../backend/src/server.js';
import { connectDatabase } from '../backend/src/config/db.js';

export const config = { maxDuration: 30 };

export default async function handler(req: Request, res: Response): Promise<void> {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || !process.env.MONGODB_URI) {
    res.status(503).json({ success: false, message: 'SkillForge API environment is not configured.' });
    return;
  }

  try {
    await connectDatabase();
    app(req, res);
  } catch (error) {
    console.error('SkillForge serverless request could not connect:', error);
    res.status(503).json({ success: false, message: 'SkillForge database is temporarily unavailable.' });
  }
}
