import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { checkDatabaseHealth } from './config/database.js';
import { env } from './config/environment.js';
import { errorHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import intelligenceRoutes from './routes/intelligenceRoutes.js';
import neighborhoodRoutes from './routes/neighborhoodRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import timeMachineRoutes from './routes/timeMachineRoutes.js';
import { sendError, sendSuccess } from './utils/apiResponse.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later.',
      },
    },
  });

  app.use('/api', apiLimiter);

  app.get('/api/v1/health', async (_req, res) => {
    const db = await checkDatabaseHealth();
    return sendSuccess(res, {
      service: 'pulse-server',
      environment: env.NODE_ENV,
      database: db,
      supabaseConfigured: env.isSupabaseConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/profile', profileRoutes);
  app.use('/api/v1/reports', reportRoutes);
  app.use('/api/v1/neighborhoods', neighborhoodRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/intelligence', intelligenceRoutes);
  app.use('/api/v1/time-machine', timeMachineRoutes);
  app.use('/api/v1/ai', aiRoutes);
  app.use('/api/v1/admin', adminRoutes);

  app.use((_req, res) => {
    return sendError(res, 404, 'NOT_FOUND', 'The requested API endpoint does not exist.');
  });

  app.use(errorHandler);

  return app;
}
