import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken, type TokenPayload } from '../utils/jwt.js';
import { User } from '../models/User.js';

export interface AuthenticatedRequest extends Request {
  auth?: TokenPayload;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({ success: false, message: 'Missing access token.' });
      return;
    }

    const payload = verifyAccessToken(token);
    const userExists = await User.exists({ _id: payload.userId });
    if (!userExists) {
      res.status(401).json({ success: false, message: 'User account no longer exists.' });
      return;
    }

    req.auth = payload;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired access token.' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }
  if (req.auth.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Administrator privileges required.' });
    return;
  }
  next();
}
