import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listAllInstitutions() {
  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const res = await client.query(
      `SELECT i.id, i.name, i.slug, i.domain, i.contact_email, i.status, i.created_at,
              COALESCE(sp.code, 'starter') AS plan_code,
              COALESCE(s.status, 'trial') AS subscription_status,
              (SELECT COUNT(*)::int FROM students st WHERE st.institution_id = i.id) AS student_count,
              (SELECT COUNT(*)::int FROM faculty f WHERE f.institution_id = i.id) AS faculty_count,
              (SELECT COUNT(*)::int FROM departments d WHERE d.institution_id = i.id) AS department_count
       FROM institutions i
       LEFT JOIN subscriptions s ON s.institution_id = i.id
       LEFT JOIN subscription_plans sp ON sp.id = s.plan_id
       ORDER BY student_count DESC, i.created_at DESC`
    );
    return res.rows;
  });
}

export async function updateInstitutionStatus({
  institutionId,
  status,
  actorUserId,
  ipAddress = null,
}) {
  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const res = await client.query(
      `UPDATE institutions
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, slug, status, updated_at`,
      [status, institutionId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Institution not found');
    }

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'institution.status_updated', 'institution', $1, $3, $4)`,
      [institutionId, actorUserId, { status }, ipAddress]
    );

    return res.rows[0];
  });
}

export async function getInstitutionProfile({ tenantId, role }) {
  if (!tenantId) {
    throw new AppError(400, 'Institution context is required');
  }
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT id, name, slug, domain, contact_email, status, created_at
       FROM institutions
       WHERE id = $1`,
      [tenantId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Institution not found');
    }
    return res.rows[0];
  });
}
