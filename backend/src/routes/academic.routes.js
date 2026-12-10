import { Router } from 'express';
import { z } from 'zod';
import {
  getCourses,
  getDepartments,
  getSections,
  getSessions,
  getSubjects,
  postCourse,
  postDepartment,
  postSection,
  postSession,
  postSubject,
} from '../controllers/academic.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const departmentSchema = z.object({
  programName: z.string().min(2).max(100).default('B.Tech'),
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

const sectionSchema = z.object({
  courseId: z.string().uuid(),
  className: z.string().min(2).max(100),
  semesterOrYear: z.number().int().min(1).max(8).default(1),
  sectionName: z.string().min(1).max(50),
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

router.get('/sections', getSections);
router.post('/sections', authorize('super_admin', 'institution_admin'), validate(sectionSchema), postSection);

export default router;
