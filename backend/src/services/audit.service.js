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
