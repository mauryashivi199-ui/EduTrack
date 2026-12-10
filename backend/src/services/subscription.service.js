import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listSubscriptionPlans() {
  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const res = await client.query(
      `SELECT id, name, code, max_students, max_faculty, monthly_price_inr, is_active
       FROM subscription_plans
       ORDER BY monthly_price_inr ASC`
    );
    return res.rows;
  });
}

export async function updateInstitutionSubscription({
  institutionId,
  planCode,
  status = 'active',
  actorUserId,
  ipAddress = null,
}) {
  return withTenantTransaction({ role: 'super_admin' }, async (client) => {
    const planRes = await client.query(
      'SELECT id, name, code FROM subscription_plans WHERE code = $1',
      [planCode]
    );
    if (planRes.rowCount === 0) {
      throw new AppError(404, 'Subscription plan not found');
    }
    const plan = planRes.rows[0];

    const existing = await client.query(
      'SELECT id FROM subscriptions WHERE institution_id = $1 ORDER BY created_at DESC LIMIT 1',
      [institutionId]
    );

    let subRow;
    if (existing.rowCount > 0) {
      const upd = await client.query(
        `UPDATE subscriptions
         SET plan_id = $1, status = $2
         WHERE id = $3
         RETURNING id, institution_id, plan_id, status, starts_at`,
        [plan.id, status, existing.rows[0].id]
      );
      subRow = upd.rows[0];
    } else {
      const ins = await client.query(
        `INSERT INTO subscriptions (institution_id, plan_id, status)
         VALUES ($1, $2, $3)
         RETURNING id, institution_id, plan_id, status, starts_at`,
        [institutionId, plan.id, status]
      );
      subRow = ins.rows[0];
    }

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'subscription.updated', 'subscription', $3, $4, $5)`,
      [institutionId, actorUserId, subRow.id, { planCode, status }, ipAddress]
    );

    return { ...subRow, planCode: plan.code, planName: plan.name };
  });
}
