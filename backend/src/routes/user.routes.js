import { Router } from 'express';
import { z } from 'zod';
import { createUser, getUsers } from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  targetRole: z.enum(['institution_admin', 'faculty', 'student']),
});

router.use(authenticate, resolveTenant);

router.get('/', authorize('super_admin', 'institution_admin'), getUsers);
router.post('/', authorize('super_admin', 'institution_admin'), validate(createUserSchema), createUser);

export default router;
