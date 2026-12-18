import { asyncHandler } from '../utils/errors.js';
import {
  changeUserPassword,
  loginUser,
  logoutUser,
  refreshSession,
  registerInstitution,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerInstitution({
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser({
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await refreshSession(req.body);
  res.status(200).json(result);
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.body);
  res.status(204).send();
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json({ user: req.user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await changeUserPassword({
    userId: req.user.id,
    institutionId: req.user.institutionId,
    role: req.user.role,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
    ipAddress: req.ip,
  });
  res.status(200).json(result);
});
