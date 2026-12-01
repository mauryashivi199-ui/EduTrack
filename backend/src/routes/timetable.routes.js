import { Router } from 'express';
import { z } from 'zod';
import { getTimetable, postTimetableEntry } from '../controllers/timetable.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const entrySchema = z.object({
  academicSessionId: z.string().uuid(),
  sectionId: z.string().uuid(),
  effectiveFrom: z.string().date(),
  dayOfWeek: z.number().int().min(1).max(7),
  startTime: z.string().min(4).max(8),
  endTime: z.string().min(4).max(8),
  subjectId: z.string().uuid(),
  facultyId: z.string().uuid(),
  roomNumber: z.string().max(50).optional(),
});

router.use(authenticate, resolveTenant);

router.get('/', getTimetable);
router.post('/entries', authorize('super_admin', 'institution_admin'), validate(entrySchema), postTimetableEntry);

export default router;
