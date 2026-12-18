import { Router } from 'express';
import { z } from 'zod';
import {
  getExamResults,
  getExams,
  getOneView,
  patchExamPublish,
  postExam,
  postExamResults,
} from '../controllers/exams.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createExamSchema = z.object({
  academicSessionId: z.string().uuid(),
  name: z.string().min(2).max(150),
  examType: z.string().min(2).max(50),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
});

const publishSchema = z.object({
  isPublished: z.boolean(),
});

const resultsSchema = z.object({
  results: z
    .array(
      z.object({
        studentId: z.string().uuid(),
        subjectId: z.string().uuid(),
        marksObtained: z.number().min(0),
        maxMarks: z.number().positive(),
        grade: z.string().max(10).optional(),
      })
    )
    .min(1),
});

router.use(authenticate, resolveTenant);

router.get('/', getExams);
router.post('/', authorize('super_admin', 'institution_admin'), validate(createExamSchema), postExam);
router.patch('/:id/publish', authorize('super_admin', 'institution_admin'), validate(publishSchema), patchExamPublish);
router.post('/:id/results', authorize('institution_admin', 'faculty'), validate(resultsSchema), postExamResults);
router.get('/results', getExamResults);
router.get('/oneview', getOneView);

export default router;
