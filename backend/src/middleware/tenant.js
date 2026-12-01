export function resolveTenant(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.role === 'super_admin') {
    req.tenantId = req.headers['x-institution-id'] || null;
    return next();
  }

  if (!req.user.institutionId) {
    return res.status(403).json({ error: 'Tenant context missing for user' });
  }

  req.tenantId = req.user.institutionId;
  return next();
}
