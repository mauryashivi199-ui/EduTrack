import { asyncHandler } from '../utils/errors.js';
import {
  createClassSection,
  createCourse,
  createDepartment,
  createSession,
  createSubject,
  listClassesAndSections,
  listCourses,
  listDepartments,
  listSessions,
  listSubjects,
} from '../services/academic.service.js';

export const getDepartments = asyncHandler(async (req, res) => {
  const departments = await listDepartments({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ departments });
});

export const postDepartment = asyncHandler(async (req, res) => {
  const department = await createDepartment({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ department });
});

export const getCourses = asyncHandler(async (req, res) => {
  const courses = await listCourses({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ courses });
});

export const postCourse = asyncHandler(async (req, res) => {
  const course = await createCourse({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ course });
});

export const getSessions = asyncHandler(async (req, res) => {
  const sessions = await listSessions({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ sessions });
});

export const postSession = asyncHandler(async (req, res) => {
  const session = await createSession({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ session });
});

export const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await listSubjects({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ subjects });
});

export const postSubject = asyncHandler(async (req, res) => {
  const subject = await createSubject({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ subject });
});

export const getSections = asyncHandler(async (req, res) => {
  const sections = await listClassesAndSections({ tenantId: req.tenantId, role: req.user.role });
  res.status(200).json({ sections });
});

export const postSection = asyncHandler(async (req, res) => {
  const section = await createClassSection({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ section });
});
