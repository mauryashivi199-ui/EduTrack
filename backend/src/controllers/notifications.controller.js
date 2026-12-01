import { asyncHandler } from '../utils/errors.js';
import {
  createNotification,
  listNotifications,
  markNotificationRead,
} from '../services/notifications.service.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await listNotifications({
    tenantId: req.tenantId,
    role: req.user.role,
    userId: req.user.id,
  });
  res.status(200).json({ notifications });
});

export const postNotification = asyncHandler(async (req, res) => {
  const notification = await createNotification({
    tenantId: req.tenantId,
    role: req.user.role,
    ...req.body,
  });
  res.status(201).json({ notification });
});

export const patchNotificationRead = asyncHandler(async (req, res) => {
  const notification = await markNotificationRead({
    tenantId: req.tenantId,
    role: req.user.role,
    notificationId: req.params.id,
    userId: req.user.id,
  });
  res.status(200).json({ notification });
});
