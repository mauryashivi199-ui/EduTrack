import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  // Handle PostgreSQL unique constraint violations consistently
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  const status = err.statusCode || 500;
  logger.error(err.message || 'Unhandled error', {
    statusCode: status,
    path: req.originalUrl,
    method: req.method,
  });

  const payload = {
    error: status >= 500 ? 'Internal server error' : err.message,
  };
  if (err.details && status < 500) {
    payload.details = err.details;
  }
  return res.status(status).json(payload);
}
