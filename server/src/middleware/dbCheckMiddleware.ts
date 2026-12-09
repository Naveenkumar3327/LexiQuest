import type { NextFunction, Request, Response } from 'express';
import { isDatabaseConnected } from '../config/db.js';

export function requireDatabase(req: Request, res: Response, next: NextFunction): void {
  if (!isDatabaseConnected()) {
    res.status(503).json({
      success: false,
      message:
        'Local MongoDB database is currently unavailable. Please ensure MongoDB Community Server is running on 127.0.0.1:27017.',
    });
    return;
  }
  next();
}
