import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ACCESS_SECRET = 'dev-insecure-access-secret';
const DEFAULT_REFRESH_SECRET = 'dev-insecure-refresh-secret';

export function parseCorsOrigins(raw = 'http://localhost:5173') {
  return String(raw)
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function shouldUseDatabaseSsl(databaseUrl = '', flag = process.env.DATABASE_SSL) {
  if (flag === 'true') return true;
  if (flag === 'false') return false;
  return /sslmode=(require|verify-ca|verify-full)/i.test(databaseUrl);
}

const databaseUrl =
  process.env.DATABASE_URL ||
  'postgresql://edutrack_app:change_me_local_only@localhost:5432/edutrack_db';
const corsOriginRaw = process.env.CORS_ORIGIN || 'http://localhost:5173';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  databaseUrl,
  databaseSsl: shouldUseDatabaseSsl(databaseUrl),
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || DEFAULT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || DEFAULT_REFRESH_SECRET,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresInDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
  corsOrigin: corsOriginRaw,
  corsOrigins: parseCorsOrigins(corsOriginRaw),
};

export function assertProductionSecrets() {
  if (env.nodeEnv !== 'production') return;
  if (
    env.jwtAccessSecret === DEFAULT_ACCESS_SECRET ||
    env.jwtRefreshSecret === DEFAULT_REFRESH_SECRET
  ) {
    throw new Error(
      'Refusing to start in production with default insecure JWT secrets. Configure JWT_ACCESS_SECRET and JWT_REFRESH_SECRET.'
    );
  }
}
