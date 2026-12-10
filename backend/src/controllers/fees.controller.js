import { asyncHandler } from '../utils/errors.js';
import {
  assignFeeToStudent,
  createFeeStructure,
  listFeeStructures,
  listStudentFees,
  recordFeePayment,
} from '../services/fees.service.js';

export const getFeeStructures = asyncHandler(async (req, res) => {
  const feeStructures = await listFeeStructures({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ feeStructures });
});

export const postFeeStructure = asyncHandler(async (req, res) => {
  const feeStructure = await createFeeStructure({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ feeStructure });
});

export const getStudentFees = asyncHandler(async (req, res) => {
  const studentFees = await listStudentFees({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json({ studentFees });
});

export const postPayment = asyncHandler(async (req, res) => {
  const result = await recordFeePayment({
    tenantId: req.tenantId,
    role: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(201).json(result);
});

export const postAssignFee = asyncHandler(async (req, res) => {
  const studentFee = await assignFeeToStudent({
    tenantId: req.tenantId,
    role: req.user.role,
    studentId: req.body.studentId,
    feeStructureId: req.body.feeStructureId,
  });
  res.status(201).json({ studentFee });
});
