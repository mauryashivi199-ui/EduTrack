import { Router } from 'express';
import { z } from 'zod';
import { changePassword, login, logout, me, refresh, register } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const registerInstitutionSchema = z.object({
  institutionName: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, or hyphens'),
  domain: z.string().max(255).optional(),
  contactEmail: z.string().email(),
  adminName: z.string().min(2).max(150),
  adminEmail: z.string().email(),
  password: z.string().min(8).max(128),
  planCode: z.enum(['starter', 'growth', 'enterprise']).optional(),
});

const loginSchema = z.object({
  institutionSlug: z.string().min(2).max(100).optional(),
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(20),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

router.post('/institutions/register', validate(registerInstitutionSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', validate(refreshSchema), refresh);
router.post('/logout', validate(refreshSchema), logout);
router.post('/change-password', authenticate, validate(changePasswordSchema), changePassword);
router.get('/me', authenticate, me);

export default router;
