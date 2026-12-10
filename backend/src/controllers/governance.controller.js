import { asyncHandler } from '../utils/errors.js';
import { listAuditLogs } from '../services/audit.service.js';
import {
  listSubscriptionPlans,
  updateInstitutionSubscription,
} from '../services/subscription.service.js';

export const getSubscriptionPlans = asyncHandler(async (_req, res) => {
  const plans = await listSubscriptionPlans();
  res.status(200).json({ plans });
});

export const patchInstitutionSubscription = asyncHandler(async (req, res) => {
  const subscription = await updateInstitutionSubscription({
    institutionId: req.params.id,
    planCode: req.body.planCode,
    status: req.body.status,
    actorUserId: req.user.id,
    ipAddress: req.ip,
  });
  res.status(200).json({ subscription });
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await listAuditLogs({
    tenantId: req.tenantId,
    role: req.user.role,
    limit: Number(req.query.limit || 50),
  });
  res.status(200).json({ logs });
});
