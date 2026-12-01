import { pool } from '../config/db.js';

export function getLiveness(_req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'edutrack-backend',
    timestamp: new Date().toISOString(),
  });
}

export async function getReadiness(_req, res) {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({ status: 'ready', database: 'connected' });
  } catch {
    return res.status(503).json({ status: 'degraded', database: 'disconnected' });
  }
}
