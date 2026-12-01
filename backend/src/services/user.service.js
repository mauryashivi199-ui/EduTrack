import bcrypt from 'bcryptjs';
import { withTenantTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const ALLOWED_TENANT_ROLES = new Set(['institution_admin', 'faculty', 'student']);

export async function listTenantUsers({ tenantId, actorRole, filterRole = null }) {
  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const params = [];
    let roleFilterClause = '';
    if (filterRole) {
      params.push(filterRole);
      roleFilterClause = 'WHERE r.name = $1';
    }

    const res = await client.query(
      `SELECT u.id, u.institution_id, u.name, u.email, u.status, u.last_login_at, u.created_at,
              r.name AS role
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       ${roleFilterClause}
       ORDER BY u.created_at DESC`,
      params
    );
    return res.rows;
  });
}

export async function createTenantUser({
  tenantId,
  actorRole,
  actorUserId,
  name,
  email,
  password,
  targetRole,
  ipAddress = null,
}) {
  if (!ALLOWED_TENANT_ROLES.has(targetRole)) {
    throw new AppError(400, 'Invalid tenant role requested');
  }

  return withTenantTransaction({ institutionId: tenantId, role: actorRole }, async (client) => {
    const roleRes = await client.query('SELECT id FROM roles WHERE name = $1', [targetRole]);
    if (roleRes.rowCount === 0) {
      throw new AppError(500, `Role ${targetRole} is not seeded`);
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    const userRes = await client.query(
      `INSERT INTO users (institution_id, name, email, password_hash, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING id, institution_id, name, email, status, created_at`,
      [tenantId, name, email.toLowerCase(), passwordHash]
    );
    const user = userRes.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id, institution_id)
       VALUES ($1, $2, $3)`,
      [user.id, roleRes.rows[0].id, tenantId]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'user.created', 'user', $3, $4, $5)`,
      [tenantId, actorUserId, user.id, { targetRole }, ipAddress]
    );

    return { ...user, role: targetRole };
  });
}
