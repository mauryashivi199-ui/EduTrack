import { Router } from 'express';
import { z } from 'zod';
import {
  getFaculty,
  getStudents,
  postFaculty,
  postStudent,
} from '../controllers/directory.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const createStudentSchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  departmentId: z.string().uuid().optional().nullable(),
  enrollmentNumber: z.string().min(2).max(100),
});

const createFacultySchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  departmentId: z.string().uuid().optional().nullable(),
  employeeCode: z.string().min(2).max(100),
  designation: z.string().min(2).max(100).optional(),
});

router.use(authenticate, resolveTenant);

router.get('/students', authorize('super_admin', 'institution_admin', 'faculty'), getStudents);
router.post('/students', authorize('super_admin', 'institution_admin'), validate(createStudentSchema), postStudent);

router.get('/faculty', authorize('super_admin', 'institution_admin'), getFaculty);
router.post('/faculty', authorize('super_admin', 'institution_admin'), validate(createFacultySchema), postFaculty);

export default router;
