import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';

export interface AuthedRequest extends Request { userId?: Types.ObjectId }
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.skillforge_token as string | undefined;
  if (!token) return res.status(401).json({ success: false, message: 'Sign in to continue.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET ?? '', {
      algorithms: ['HS256'],
      issuer: 'skillforge-api',
      audience: 'skillforge-web'
    }) as { sub: string };
    if (!Types.ObjectId.isValid(payload.sub)) throw new Error('Invalid session');
    req.userId = new Types.ObjectId(payload.sub);
    next();
  } catch { return res.status(401).json({ success: false, message: 'Your session has expired. Sign in again.' }); }
}
