import bcrypt from 'bcryptjs';
import { withTenantTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { generateRefreshToken, hashToken, signAccessToken } from '../utils/tokens.js';

function computeRefreshExpiry() {
  return new Date(Date.now() + env.jwtRefreshExpiresInDays * 24 * 60 * 60 * 1000);
}

export async function registerInstitution({
  institutionName,
  slug,
  domain = null,
  contactEmail,
  adminName,
  adminEmail,
  password,
  planCode = 'starter',
  ipAddress = null,
}) {
  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const existing = await client.query('SELECT id FROM institutions WHERE slug = $1', [slug]);
    if (existing.rowCount > 0) {
      throw new AppError(409, 'Institution slug is already registered');
    }

    const instRes = await client.query(
      `INSERT INTO institutions (name, slug, domain, contact_email, status)
       VALUES ($1, $2, $3, $4, 'pending')
       RETURNING id, name, slug, domain, contact_email, status, created_at`,
      [institutionName, slug, domain, contactEmail]
    );
    const institution = instRes.rows[0];

    const planRes = await client.query(
      'SELECT id FROM subscription_plans WHERE code = $1 AND is_active = TRUE',
      [planCode]
    );
    if (planRes.rowCount > 0) {
      await client.query(
        `INSERT INTO subscriptions (institution_id, plan_id, status)
         VALUES ($1, $2, 'trial')`,
        [institution.id, planRes.rows[0].id]
      );
    }

    const roleRes = await client.query("SELECT id FROM roles WHERE name = 'institution_admin'");
    if (roleRes.rowCount === 0) {
      throw new AppError(500, 'Base role institution_admin is not seeded');
    }

    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    const userRes = await client.query(
      `INSERT INTO users (institution_id, name, email, password_hash, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING id, institution_id, name, email, status, created_at`,
      [institution.id, adminName, adminEmail.toLowerCase(), passwordHash]
    );
    const adminUser = userRes.rows[0];

    await client.query(
      `INSERT INTO user_roles (user_id, role_id, institution_id)
       VALUES ($1, $2, $3)`,
      [adminUser.id, roleRes.rows[0].id, institution.id]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'institution.registered', 'institution', $1, $3, $4)`,
      [institution.id, adminUser.id, { slug, planCode }, ipAddress]
    );

    return { institution, admin: adminUser };
  });
}

export async function loginUser({ institutionSlug = null, email, password, ipAddress = null }) {
  const normalizedEmail = email.toLowerCase();

  // Resolve institution outside RLS if slug provided (institutions is a global table)
  let institution = null;
  if (institutionSlug) {
    institution = await withTenantTransaction({ role: 'super_admin' }, async (client) => {
      const res = await client.query(
        'SELECT id, name, slug, status FROM institutions WHERE slug = $1',
        [institutionSlug]
      );
      return res.rows[0] || null;
    });

    if (!institution) {
      throw new AppError(401, 'Invalid institution or credentials');
    }
    if (institution.status !== 'active') {
      throw new AppError(403, `Institution account is ${institution.status}`);
    }
  }

  const txContext = institution
    ? { institutionId: institution.id, role: 'institution_admin' }
    : { role: 'super_admin' };

  return withTenantTransaction(txContext, async (client) => {
    const userQuery = institution
      ? `SELECT u.id, u.institution_id, u.name, u.email, u.password_hash, u.status, r.name AS role
         FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         WHERE u.institution_id = $1 AND u.email = $2`
      : `SELECT u.id, u.institution_id, u.name, u.email, u.password_hash, u.status, r.name AS role
         FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         WHERE u.institution_id IS NULL AND u.email = $1`;

    const params = institution ? [institution.id, normalizedEmail] : [normalizedEmail];
    const userRes = await client.query(userQuery, params);
    const user = userRes.rows[0];

    if (!user) {
      throw new AppError(401, 'Invalid credentials');
    }
    if (user.status !== 'active') {
      throw new AppError(403, 'User account is disabled');
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      throw new AppError(401, 'Invalid credentials');
    }

    const accessToken = signAccessToken({
      userId: user.id,
      institutionId: user.institution_id,
      role: user.role,
    });
    const refreshToken = generateRefreshToken();
    const tokenHash = hashToken(refreshToken);

    await client.query(
      `INSERT INTO refresh_tokens (user_id, institution_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [user.id, user.institution_id, tokenHash, computeRefreshExpiry()]
    );

    await client.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, ip_address)
       VALUES ($1, $2, 'auth.login', 'user', $2, $3)`,
      [user.institution_id, user.id, ipAddress]
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        institutionId: user.institution_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  });
}

export async function refreshSession({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);

  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const tokenRes = await client.query(
      `SELECT rt.id, rt.user_id, rt.institution_id, rt.expires_at, rt.revoked_at,
              u.status AS user_status, r.name AS role, i.status AS institution_status
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       LEFT JOIN institutions i ON i.id = rt.institution_id
       WHERE rt.token_hash = $1`,
      [tokenHash]
    );

    const record = tokenRes.rows[0];
    if (!record || record.revoked_at || new Date(record.expires_at) <= new Date()) {
      throw new AppError(401, 'Invalid or expired refresh token');
    }
    if (record.user_status !== 'active') {
      throw new AppError(403, 'User account is disabled');
    }
    if (record.institution_id && record.institution_status !== 'active') {
      throw new AppError(403, 'Institution account is inactive');
    }

    await client.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [record.id]);

    const newRefreshToken = generateRefreshToken();
    await client.query(
      `INSERT INTO refresh_tokens (user_id, institution_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [record.user_id, record.institution_id, hashToken(newRefreshToken), computeRefreshExpiry()]
    );

    const accessToken = signAccessToken({
      userId: record.user_id,
      institutionId: record.institution_id,
      role: record.role,
    });

    return { accessToken, refreshToken: newRefreshToken };
  });
}

export async function logoutUser({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);
  await withTenantTransaction({ role: 'super_admin' }, async (client) => {
    await client.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
      [tokenHash]
    );
  });
}

export async function changeUserPassword({
  userId,
  institutionId = null,
  role,
  currentPassword,
  newPassword,
  ipAddress = null,
}) {
  if (currentPassword === newPassword) {
    throw new AppError(400, 'New password must be different from current password');
  }

  return withTenantTransaction({ institutionId: institutionId || '', role }, async (client) => {
    const res = await client.query(
      'SELECT id, password_hash, status FROM users WHERE id = $1',
      [userId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'User account not found');
    }
    const user = res.rows[0];
    if (user.status !== 'active') {
      throw new AppError(403, 'User account is disabled');
    }

    const matches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!matches) {
      throw new AppError(401, 'Current password is incorrect');
    }

    const nextHash = await bcrypt.hash(newPassword, env.bcryptRounds);
    await client.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [
      nextHash,
      userId,
    ]);

    await client.query(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
      [userId]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, ip_address)
       VALUES ($1, $2, 'auth.password_changed', 'user', $2, $3)`,
      [institutionId, userId, ipAddress]
    );

    return { updated: true };
  });
}
