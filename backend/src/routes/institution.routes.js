import { Router } from 'express';
import { z } from 'zod';
import {
  getCurrentInstitution,
  listInstitutions,
  patchInstitutionStatus,
} from '../controllers/institution.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const statusSchema = z.object({
  status: z.enum(['pending', 'active', 'suspended', 'archived']),
});

router.use(authenticate);

// Super Admin endpoints
router.get('/', authorize('super_admin'), listInstitutions);
router.patch('/:id/status', authorize('super_admin'), validate(statusSchema), patchInstitutionStatus);

// Tenant-scoped institution profile
router.get('/current', resolveTenant, getCurrentInstitution);

export default router;
