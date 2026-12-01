import { Router } from 'express';
import { z } from 'zod';
import {
  getOverview,
  getSummary,
  postAttendanceSession,
} from '../controllers/attendance.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const attendanceSessionSchema = z.object({
  subjectId: z.string().uuid(),
  sectionId: z.string().uuid(),
  sessionDate: z.string().date(),
  topic: z.string().max(255).optional(),
  records: z
    .array(
      z.object({
        studentId: z.string().uuid(),
        status: z.enum(['present', 'absent', 'late', 'excused']),
      })
    )
    .min(1),
});

router.use(authenticate, resolveTenant);

router.post(
  '/attendance/sessions',
  authorize('institution_admin', 'faculty'),
  validate(attendanceSessionSchema),
  postAttendanceSession
);
router.get('/attendance/summary', getSummary);
router.get('/analytics/overview', authorize('super_admin', 'institution_admin'), getOverview);

export default router;
