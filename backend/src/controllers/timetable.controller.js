import { asyncHandler } from '../utils/errors.js';
import { listTimetableEntries, upsertTimetableEntry } from '../services/timetable.service.js';

export const getTimetable = asyncHandler(async (req, res) => {
  const entries = await listTimetableEntries({
    tenantId: req.tenantId,
    role: req.user.role,
    sectionId: req.query.sectionId || null,
  });
  res.status(200).json({ entries });
});

export const postTimetableEntry = asyncHandler(async (req, res) => {
  const entry = await upsertTimetableEntry({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ entry });
});
