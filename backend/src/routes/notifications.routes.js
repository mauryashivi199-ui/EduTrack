import { Router } from 'express';
import { z } from 'zod';
import {
  getNotifications,
  patchNotificationRead,
  postNotification,
} from '../controllers/notifications.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createNotificationSchema = z.object({
  recipientUserId: z.string().uuid().optional().nullable(),
  title: z.string().min(2).max(200),
  message: z.string().min(2).max(2000),
});

router.use(authenticate, resolveTenant);

router.get('/', getNotifications);
router.post('/', authorize('super_admin', 'institution_admin', 'faculty'), validate(createNotificationSchema), postNotification);
router.patch('/:id/read', patchNotificationRead);

export default router;
