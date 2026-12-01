import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticate } from '../src/middleware/auth.js';
import { resolveTenant } from '../src/middleware/tenant.js';
import { authorize } from '../src/middleware/rbac.js';
import { generateRefreshToken, hashToken, signAccessToken } from '../src/utils/tokens.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('signAccessToken and authenticate populate req.user', () => {
  const token = signAccessToken({
    userId: 'user-1',
    institutionId: 'inst-mgimt',
    role: 'institution_admin',
  });

  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = createMockRes();
  let nextCalled = false;

  authenticate(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, 'user-1');
  assert.equal(req.user.institutionId, 'inst-mgimt');
  assert.equal(req.user.role, 'institution_admin');
});

test('resolveTenant blocks cross-tenant x-institution-id spoofing', () => {
  const req = {
    headers: { 'x-institution-id': 'inst-college-b' },
    user: { id: 'u1', institutionId: 'inst-college-a', role: 'institution_admin' },
  };
  const res = createMockRes();
  let nextCalled = false;

  resolveTenant(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.error, 'Cross-tenant access denied');
});

test('resolveTenant allows super_admin to target an institution via header', () => {
  const req = {
    headers: { 'x-institution-id': 'inst-college-b' },
    user: { id: 'sa-1', institutionId: null, role: 'super_admin' },
  };
  const res = createMockRes();
  let nextCalled = false;

  resolveTenant(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.tenantId, 'inst-college-b');
});

test('authorize blocks student from institution_admin endpoint', () => {
  const middleware = authorize('super_admin', 'institution_admin');
  const req = { user: { id: 'stu-1', role: 'student' } };
  const res = createMockRes();
  let nextCalled = false;

  middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test('hashToken produces deterministic sha256 hex digest', () => {
  const raw = generateRefreshToken();
  const h1 = hashToken(raw);
  const h2 = hashToken(raw);
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
  assert.notEqual(h1, raw);
});
