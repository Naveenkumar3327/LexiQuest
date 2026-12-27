import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { isDatabaseConnected } from './config/db.js';
import { requireDatabase } from './middleware/dbCheckMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import vocabularyRoutes from './routes/vocabularyRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import treasureRoutes from './routes/treasureRoutes.js';
import speakingRoutes from './routes/speakingRoutes.js';
import gamificationRoutes from './routes/gamificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();
  const clientOrigins =
    env.nodeEnv === 'production'
      ? env.clientUrl
      : [env.clientUrl, 'http://localhost:5173', 'http://localhost:5174'];

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: clientOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'LexiQuest API is running',
      healthCheck: '/api/health',
    });
  });

  app.get('/api/health', (_req, res) => {
    const dbConnected = isDatabaseConnected();
    res.status(dbConnected ? 200 : 503).json({
      success: dbConnected,
      status: dbConnected ? 'ok' : 'database_unavailable',
      database: dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', requireDatabase);
  app.use('/api/auth', authRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/vocabulary', vocabularyRoutes);
  app.use('/api/quizzes', quizRoutes);
  app.use('/api/treasure-hunt', treasureRoutes);
  app.use('/api/speaking', speakingRoutes);
  app.use('/api/gamification', gamificationRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
