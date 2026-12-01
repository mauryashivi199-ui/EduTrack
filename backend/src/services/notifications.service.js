import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listNotifications({ tenantId, role, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT id, recipient_user_id, title, message, is_read, created_at
       FROM notifications
       WHERE recipient_user_id IS NULL OR recipient_user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [userId]
    );
    return res.rows;
  });
}

export async function createNotification({ tenantId, role, recipientUserId = null, title, message }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO notifications (institution_id, recipient_user_id, title, message)
       VALUES ($1, $2, $3, $4)
       RETURNING id, institution_id, recipient_user_id, title, message, is_read, created_at`,
      [tenantId, recipientUserId, title, message]
    );
    return res.rows[0];
  });
}

export async function markNotificationRead({ tenantId, role, notificationId, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND (recipient_user_id IS NULL OR recipient_user_id = $2)
       RETURNING id, is_read`,
      [notificationId, userId]
    );
    if (res.rowCount === 0) {
      throw new AppError(404, 'Notification not found');
    }
    return res.rows[0];
  });
}
