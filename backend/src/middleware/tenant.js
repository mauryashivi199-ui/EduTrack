export function resolveTenant(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const headerTenantId = req.headers['x-institution-id'];

  if (req.user.role === 'super_admin') {
    req.tenantId = headerTenantId || null;
    return next();
  }

  if (!req.user.institutionId) {
    return res.status(403).json({ error: 'Tenant context missing for user' });
  }

  if (headerTenantId && headerTenantId !== req.user.institutionId) {
    return res.status(403).json({ error: 'Cross-tenant access denied' });
  }

  req.tenantId = req.user.institutionId;
  return next();
}
