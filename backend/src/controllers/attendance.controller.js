import { asyncHandler } from '../utils/errors.js';
import {
  getAnalyticsOverview,
  getAttendanceSummary,
  markAttendanceSession,
} from '../services/attendance.service.js';

export const postAttendanceSession = asyncHandler(async (req, res) => {
  const result = await markAttendanceSession({
    tenantId: req.tenantId,
    role: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
  });
  res.status(201).json(result);
});

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await getAttendanceSummary({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json({ summary });
});

export const getOverview = asyncHandler(async (req, res) => {
  const overview = await getAnalyticsOverview({
    tenantId: req.tenantId,
    role: req.user.role,
  });
  res.status(200).json({ overview });
});
