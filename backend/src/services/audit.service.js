import { withTenantTransaction } from '../config/db.js';

export async function recordAuditLog({
  institutionId,
  actorUserId,
  action,
  resourceType,
  resourceId = null,
  metadata = {},
  ipAddress = null,
}) {
  await withTenantTransaction({ institutionId, role: 'super_admin' }, async (client) => {
    await client.query(
      `INSERT INTO audit_logs
        (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [institutionId, actorUserId, action, resourceType, resourceId, metadata, ipAddress]
    );
  });
}

export async function listAuditLogs({ tenantId, role, limit = 50 }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT al.id, al.institution_id, i.name AS institution_name,
              al.actor_user_id, u.email AS actor_email,
              al.action, al.resource_type, al.resource_id, al.metadata, al.created_at
       FROM audit_logs al
       LEFT JOIN institutions i ON i.id = al.institution_id
       LEFT JOIN users u ON u.id = al.actor_user_id
       ORDER BY al.created_at DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows;
  });
}
