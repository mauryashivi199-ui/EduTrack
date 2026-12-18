import { asyncHandler } from '../utils/errors.js';
import {
  createExam,
  getOneViewByRollNumber,
  listExamResults,
  listExams,
  publishExam,
  upsertExamResults,
} from '../services/exams.service.js';

export const getExams = asyncHandler(async (req, res) => {
  const exams = await listExams({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ exams });
});

export const postExam = asyncHandler(async (req, res) => {
  const exam = await createExam({ tenantId: req.tenantId, role: req.user.role, ...req.body });
  res.status(201).json({ exam });
});

export const patchExamPublish = asyncHandler(async (req, res) => {
  const exam = await publishExam({
    tenantId: req.tenantId,
    role: req.user.role,
    examId: req.params.id,
    isPublished: req.body.isPublished,
    actorUserId: req.user.id,
    ipAddress: req.ip,
  });
  res.status(200).json({ exam });
});

export const postExamResults = asyncHandler(async (req, res) => {
  const result = await upsertExamResults({
    tenantId: req.tenantId,
    role: req.user.role,
    examId: req.params.id,
    results: req.body.results,
    actorUserId: req.user.id,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const getExamResults = asyncHandler(async (req, res) => {
  const results = await listExamResults({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
    examId: req.query.examId || null,
  });
  res.status(200).json({ results });
});

export const getOneView = asyncHandler(async (req, res) => {
  const report = await getOneViewByRollNumber({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
    rollNumber: req.query.rollNumber || null,
  });
  res.status(200).json(report);
});
