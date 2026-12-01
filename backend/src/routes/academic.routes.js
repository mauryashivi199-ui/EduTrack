import { Router } from 'express';
import { z } from 'zod';
import {
  getCourses,
  getDepartments,
  getSessions,
  getSubjects,
  postCourse,
  postDepartment,
  postSession,
  postSubject,
} from '../controllers/academic.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const departmentSchema = z.object({
  name: z.string().min(2).max(150),
  code: z.string().min(2).max(30),
});

const courseSchema = z.object({
  departmentId: z.string().uuid(),
  name: z.string().min(2).max(150),
  code: z.string().min(2).max(30),
  durationYears: z.number().int().min(1).max(6).default(3),
});

const sessionSchema = z.object({
  name: z.string().min(4).max(100),
  startDate: z.string().date(),
  endDate: z.string().date(),
  isCurrent: z.boolean().default(false),
});

const subjectSchema = z.object({
  courseId: z.string().uuid(),
  name: z.string().min(2).max(150),
  code: z.string().min(2).max(30),
  credits: z.number().min(0.5).max(10).default(4),
});

router.use(authenticate, resolveTenant);

router.get('/departments', getDepartments);
router.post('/departments', authorize('super_admin', 'institution_admin'), validate(departmentSchema), postDepartment);

router.get('/courses', getCourses);
router.post('/courses', authorize('super_admin', 'institution_admin'), validate(courseSchema), postCourse);

router.get('/sessions', getSessions);
router.post('/sessions', authorize('super_admin', 'institution_admin'), validate(sessionSchema), postSession);

router.get('/subjects', getSubjects);
router.post('/subjects', authorize('super_admin', 'institution_admin'), validate(subjectSchema), postSubject);

export default router;
