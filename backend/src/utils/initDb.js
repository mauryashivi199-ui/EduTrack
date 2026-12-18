import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/db.js';
import { logger } from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveDatabaseDir() {
  return path.resolve(__dirname, '../../../database');
}

async function isDatabaseSeeded(client) {
  const check = await client.query(`
    SELECT to_regclass('public.institutions') AS inst_tbl
  `);
  if (!check.rows[0]?.inst_tbl) {
    return false;
  }
  const countRes = await client.query('SELECT COUNT(*)::int AS count FROM institutions');
  return countRes.rows[0].count > 0;
}

export async function initializeDatabase({ ifEmpty = false } = {}) {
  const dbDir = resolveDatabaseDir();
  const schemaSql = await fs.readFile(path.join(dbDir, 'schema/01_schema.sql'), 'utf8');
  const rlsSql = await fs.readFile(path.join(dbDir, 'schema/02_rls_policies.sql'), 'utf8');
  const seedSql = await fs.readFile(path.join(dbDir, 'seeds/01_seed_core.sql'), 'utf8');

  const client = await pool.connect();
  try {
    if (ifEmpty && (await isDatabaseSeeded(client))) {
      logger.info('EduTrack database already initialized; skipping seed');
      return;
    }

    logger.info('Applying schema, RLS policies, and core seed data');
    await client.query(schemaSql);
    await client.query(rlsSql);

    await client.query('BEGIN');
    await client.query("SELECT set_config('app.current_user_role', 'super_admin', true)");
    await client.query(seedSql);
    await client.query('COMMIT');

    logger.info('EduTrack database initialization completed');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  const ifEmpty = process.argv.includes('--if-empty');
  initializeDatabase({ ifEmpty })
    .then(async () => {
      await pool.end();
    })
    .catch(async (err) => {
      logger.error('Database initialization failed', { error: err.message });
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
