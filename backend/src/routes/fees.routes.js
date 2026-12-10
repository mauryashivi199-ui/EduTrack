import { Router } from 'express';
import { z } from 'zod';
import {
  getFeeStructures,
  getStudentFees,
  postAssignFee,
  postFeeStructure,
  postPayment,
} from '../controllers/fees.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { resolveTenant } from '../middleware/tenant.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const structureSchema = z.object({
  courseId: z.string().uuid(),
  academicSessionId: z.string().uuid(),
  title: z.string().min(2).max(150),
  amount: z.number().nonnegative(),
  dueDate: z.string().date().optional(),
});

const paymentSchema = z.object({
  studentFeeId: z.string().uuid(),
  amount: z.number().positive(),
  paymentMethod: z.string().min(2).max(50),
  transactionRef: z.string().max(150).optional(),
});

const assignSchema = z.object({
  studentId: z.string().uuid(),
  feeStructureId: z.string().uuid(),
});

router.use(authenticate, resolveTenant);

router.get('/structures', getFeeStructures);
router.post('/structures', authorize('super_admin', 'institution_admin'), validate(structureSchema), postFeeStructure);
router.get('/student-fees', getStudentFees);
router.post('/assign', authorize('super_admin', 'institution_admin'), validate(assignSchema), postAssignFee);
router.post('/payments', authorize('super_admin', 'institution_admin'), validate(paymentSchema), postPayment);

export default router;
