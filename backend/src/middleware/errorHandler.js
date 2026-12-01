import { logger } from '../utils/logger.js';

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  logger.error(err.message || 'Unhandled error', {
    statusCode: status,
    path: req.originalUrl,
    method: req.method,
  });
  res.status(status).json({
    error: status >= 500 ? 'Internal server error' : err.message,
  });
}
