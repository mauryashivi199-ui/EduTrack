import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseSsl ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

/**
 * Executes a callback inside a PostgreSQL transaction with tenant RLS session variables.
 * Prevents tenant context leakage across pooled connections via SET LOCAL.
 */
export async function withTenantTransaction({ institutionId = '', role = '' }, callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT set_config('app.current_institution_id', $1, true)", [
      institutionId || '',
    ]);
    await client.query("SELECT set_config('app.current_user_role', $1, true)", [role || '']);
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
