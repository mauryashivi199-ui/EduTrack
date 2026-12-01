import { asyncHandler } from '../utils/errors.js';
import { createTenantUser, listTenantUsers } from '../services/user.service.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await listTenantUsers({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    filterRole: req.query.role || null,
  });
  res.status(200).json({ users });
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await createTenantUser({
    tenantId: req.tenantId,
    actorRole: req.user.role,
    actorUserId: req.user.id,
    ...req.body,
    ipAddress: req.ip,
  });
  res.status(201).json({ user });
});
