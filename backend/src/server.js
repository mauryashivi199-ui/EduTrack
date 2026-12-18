import { createApp } from './app.js';
import { assertProductionSecrets, env } from './config/env.js';
import { logger } from './utils/logger.js';

assertProductionSecrets();

const app = createApp();

app.listen(env.port, () => {
  logger.info('EduTrack API server listening', {
    port: env.port,
    env: env.nodeEnv,
  });
});
