import { asyncHandler } from '../utils/errors.js';
import {
  bulkCreateStudents,
  createFaculty,
  createStudent,
  createSubjectAllocation,
  deleteFaculty,
  deleteStudent,
  getMyFacultyProfile,
  getMyStudentProfile,
  listFaculty,
  listStudents,
  listSubjectAllocations,
  updateFaculty,
  updateStudent,
} from '../services/directory.service.js';

export const getStudents = asyncHandler(async (req, res) => {
  const students = await listStudents({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ students });
});

export const getStudentMe = asyncHandler(async (req, res) => {
  const student = await getMyStudentProfile({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json({ student });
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

export const postStudentsBulk = asyncHandler(async (req, res) => {
  const result = await bulkCreateStudents({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    students: req.body.students,
    ipAddress: req.ip,
  });
  res.status(201).json(result);
});

export const patchStudent = asyncHandler(async (req, res) => {
  const result = await updateStudent({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    studentId: req.params.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const removeStudent = asyncHandler(async (req, res) => {
  const result = await deleteStudent({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    studentId: req.params.id,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const getFaculty = asyncHandler(async (req, res) => {
  const faculty = await listFaculty({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ faculty });
});

export const getFacultyMe = asyncHandler(async (req, res) => {
  const profile = await getMyFacultyProfile({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json(profile);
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

export const patchFaculty = asyncHandler(async (req, res) => {
  const result = await updateFaculty({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    facultyId: req.params.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const removeFaculty = asyncHandler(async (req, res) => {
  const result = await deleteFaculty({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    facultyId: req.params.id,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const getAllocations = asyncHandler(async (req, res) => {
  const allocations = await listSubjectAllocations({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ allocations });
});

export const postAllocation = asyncHandler(async (req, res) => {
  const allocation = await createSubjectAllocation({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ allocation });
});
