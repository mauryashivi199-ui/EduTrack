import { Router } from 'express';
import { z } from 'zod';
import {
  getAuditLogs,
  getSubscriptionPlans,
  patchInstitutionSubscription,
} from '../controllers/governance.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const updateSubSchema = z.object({
  planCode: z.enum(['starter', 'growth', 'enterprise']),
  status: z.enum(['trial', 'active', 'past_due', 'cancelled']).default('active'),
});

router.use(authenticate, resolveTenant);

router.get('/subscriptions/plans', getSubscriptionPlans);
router.patch(
  '/institutions/:id/subscription',
  authorize('super_admin'),
  validate(updateSubSchema),
  patchInstitutionSubscription
);
router.get('/audit-logs', authorize('super_admin', 'institution_admin'), getAuditLogs);

export default router;
