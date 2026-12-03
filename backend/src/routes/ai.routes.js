import { Router } from 'express';
import { z } from 'zod';
import { postAiChat } from '../controllers/ai.controller.js';
import { authenticateOptional } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
});

router.post('/chat', authenticateOptional, validate(chatSchema), postAiChat);

export default router;
