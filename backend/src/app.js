import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { apiLimiter } from './middleware/limits.js';
import { adminRoutes, publicRoutes } from './routes/index.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  // Images and the resume are loaded by the frontend from another domain.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.allowedOrigins, maxAge: 86_400 }));
  app.use(compression());
  app.use(express.json({ limit: '200kb' }));

  app.get('/', (req, res) => res.json({ name: 'Portfolio API', health: '/api/health' }));
  app.use('/api', apiLimiter);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
