import { asyncHandler } from '../utils/errors.js';
import {
  getInstitutionProfile,
  listAllInstitutions,
  updateInstitutionStatus,
} from '../services/institution.service.js';

export const listInstitutions = asyncHandler(async (_req, res) => {
  const institutions = await listAllInstitutions();
  res.status(200).json({ institutions });
});

export const patchInstitutionStatus = asyncHandler(async (req, res) => {
  const institution = await updateInstitutionStatus({
    institutionId: req.params.id,
    status: req.body.status,
    actorUserId: req.user.id,
    ipAddress: req.ip,
  });
  res.status(200).json({ institution });
});

export const getCurrentInstitution = asyncHandler(async (req, res) => {
  const institution = await getInstitutionProfile({
    tenantId: req.tenantId,
    role: req.user.role,
  });
  res.status(200).json({ institution });
});
