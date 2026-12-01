import { asyncHandler } from '../utils/errors.js';
import {
  createFaculty,
  createStudent,
  listFaculty,
  listStudents,
} from '../services/directory.service.js';

export const getStudents = asyncHandler(async (req, res) => {
  const students = await listStudents({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ students });
});

export const postStudent = asyncHandler(async (req, res) => {
  const student = await createStudent({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(201).json(student);
});

export const getFaculty = asyncHandler(async (req, res) => {
  const faculty = await listFaculty({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ faculty });
});

export const postFaculty = asyncHandler(async (req, res) => {
  const faculty = await createFaculty({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(201).json(faculty);
});
