import { Router } from 'express';
import { z } from 'zod';
import {
  getAssignments,
  getSubmissions,
  patchSubmissionGrade,
  postAssignment,
  postSubmission,
} from '../controllers/assignments.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createAssignmentSchema = z.object({
  subjectId: z.string().uuid(),
  sectionId: z.string().uuid(),
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  dueAt: z.string().datetime(),
});

const submissionSchema = z.object({
  submissionS3Key: z.string().max(500).optional(),
  remarks: z.string().max(1000).optional(),
});

const gradeSchema = z.object({
  score: z.number().min(0).max(1000),
  remarks: z.string().max(1000).optional(),
});

router.use(authenticate, resolveTenant);

router.get('/', getAssignments);
router.post('/', authorize('faculty', 'institution_admin'), validate(createAssignmentSchema), postAssignment);
router.post('/:id/submissions', authorize('student'), validate(submissionSchema), postSubmission);
router.patch('/submissions/:id/grade', authorize('faculty', 'institution_admin'), validate(gradeSchema), patchSubmissionGrade);
router.get('/submissions', getSubmissions);

export default router;
