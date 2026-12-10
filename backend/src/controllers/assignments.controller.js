import { asyncHandler } from '../utils/errors.js';
import {
  createAssignment,
  gradeSubmission,
  listAssignments,
  listSubmissions,
  submitAssignment,
} from '../services/assignments.service.js';

export const getAssignments = asyncHandler(async (req, res) => {
  const assignments = await listAssignments({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ assignments });
});

export const postAssignment = asyncHandler(async (req, res) => {
  const assignment = await createAssignment({
    tenantId: req.tenantId,
    role: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
  });
  res.status(201).json({ assignment });
});

export const postSubmission = asyncHandler(async (req, res) => {
  const submission = await submitAssignment({
    tenantId: req.tenantId,
    role: req.user.role,
    actorUserId: req.user.id,
    assignmentId: req.params.id,
    ...req.body,
  });
  res.status(201).json({ submission });
});

export const getSubmissions = asyncHandler(async (req, res) => {
  const submissions = await listSubmissions({
    tenantId: req.tenantId,
    role: req.user.role,
    assignmentId: req.query.assignmentId || null,
    userId: req.user.id,
  });
  res.status(200).json({ submissions });
});

export const patchSubmissionGrade = asyncHandler(async (req, res) => {
  const submission = await gradeSubmission({
    tenantId: req.tenantId,
    role: req.user.role,
    submissionId: req.params.id,
    score: req.body.score,
    remarks: req.body.remarks,
  });
  res.status(200).json({ submission });
});
