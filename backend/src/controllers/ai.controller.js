import { asyncHandler } from '../utils/errors.js';
import { generateAiResponse } from '../services/ai.service.js';

export const postAiChat = asyncHandler(async (req, res) => {
  const headerTenantId = req.headers['x-institution-id'] || null;
  const result = await generateAiResponse({
    message: req.body.message,
    user: req.user,
    tenantId: req.user?.role === 'super_admin' ? headerTenantId : req.user?.institutionId,
  });
  res.status(200).json(result);
});
