import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://edutrack_app:change_me_local_only@localhost:5432/edutrack_db',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-insecure-access-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-insecure-refresh-secret',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresInDays: Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 7),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
