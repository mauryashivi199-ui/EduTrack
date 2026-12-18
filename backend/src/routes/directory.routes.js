import { Router } from 'express';
import { z } from 'zod';
import {
  getAllocations,
  getFaculty,
  getFacultyMe,
  getStudentMe,
  getStudents,
  patchFaculty,
  patchStudent,
  postAllocation,
  postFaculty,
  postStudent,
  postStudentsBulk,
  removeFaculty,
  removeStudent,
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
  departmentCode: z.string().min(1).max(30).optional().nullable(),
  enrollmentNumber: z.string().min(2).max(100),
  admissionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
    .optional()
    .nullable(),
});

const bulkStudentsSchema = z.object({
  students: z.array(createStudentSchema).min(1).max(200),
});

const updateStudentSchema = z.object({
  name: z.string().min(2).max(150).optional(),
  departmentId: z.string().uuid().optional().nullable(),
  enrollmentNumber: z.string().min(2).max(100).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
});

const createFacultySchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  departmentId: z.string().uuid().optional().nullable(),
  employeeCode: z.string().min(2).max(100),
  designation: z.string().min(2).max(100).optional(),
});

const updateFacultySchema = z.object({
  name: z.string().min(2).max(150).optional(),
  departmentId: z.string().uuid().optional().nullable(),
  designation: z.string().min(2).max(100).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
});

const allocationSchema = z.object({
  facultyId: z.string().uuid(),
  subjectId: z.string().uuid(),
  sectionId: z.string().uuid(),
  academicSessionId: z.string().uuid(),
});

router.use(authenticate, resolveTenant);

router.get('/students/me', authorize('student'), getStudentMe);
router.get('/students', authorize('super_admin', 'institution_admin', 'faculty'), getStudents);
router.post('/students/bulk', authorize('super_admin', 'institution_admin'), validate(bulkStudentsSchema), postStudentsBulk);
router.post('/students', authorize('super_admin', 'institution_admin'), validate(createStudentSchema), postStudent);
router.patch('/students/:id', authorize('super_admin', 'institution_admin'), validate(updateStudentSchema), patchStudent);
router.delete('/students/:id', authorize('super_admin', 'institution_admin'), removeStudent);

router.get('/faculty/me', authorize('faculty'), getFacultyMe);
router.get('/faculty/allocations', authorize('super_admin', 'institution_admin', 'faculty'), getAllocations);
router.post('/faculty/allocations', authorize('super_admin', 'institution_admin'), validate(allocationSchema), postAllocation);
router.get('/faculty', authorize('super_admin', 'institution_admin'), getFaculty);
router.post('/faculty', authorize('super_admin', 'institution_admin'), validate(createFacultySchema), postFaculty);
router.patch('/faculty/:id', authorize('super_admin', 'institution_admin'), validate(updateFacultySchema), patchFaculty);
router.delete('/faculty/:id', authorize('super_admin', 'institution_admin'), removeFaculty);

export default router;
