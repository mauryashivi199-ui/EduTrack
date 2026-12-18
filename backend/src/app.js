import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export function isCorsOriginAllowed(origin, allowedOrigins = env.corsOrigins) {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern.startsWith('https://*.') && normalized.startsWith('https://')) {
      const suffix = pattern.slice('https://*'.length);
      return normalized.endsWith(suffix);
    }
    return normalized === pattern;
  });
}

export function createApp() {
  const app = express();

  // Respect X-Forwarded-* headers behind Nginx, Render, or AWS ALB so rate limiting uses real client IPs
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (isCorsOriginAllowed(origin, env.corsOrigins)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin not allowed by CORS: ${origin}`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use(env.apiPrefix, routes);
  app.use(errorHandler);

  return app;
}
