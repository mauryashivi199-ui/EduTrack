import assert from 'node:assert/strict';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5050/api/v1';

async function request(path, { method = 'GET', token = null, institutionId = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (institutionId) headers['x-institution-id'] = institutionId;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  console.log(`[verify-rls] Checking live API at ${API_BASE_URL}`);

  const health = await request('/health/ready');
  assert.equal(health.status, 200, `Expected 200 from /health/ready, got ${health.status}`);
  assert.equal(health.data.database, 'connected');

  const mgimtLogin = await request('/auth/login', {
    method: 'POST',
    body: { institutionSlug: 'mgimt', email: 'admin@mgimt.edu.in', password: 'Admin@12345' },
  });
  assert.equal(mgimtLogin.status, 200, 'MGIMT Admin login failed');

  const ietLogin = await request('/auth/login', {
    method: 'POST',
    body: { institutionSlug: 'iet-lucknow', email: 'admin@campus.edu.in', password: 'Admin@12345' },
  });
  assert.equal(ietLogin.status, 200, 'IET Lucknow Admin login failed');

  const mgimtStudents = await request('/students', { token: mgimtLogin.data.accessToken });
  assert.equal(mgimtStudents.status, 200);
  const mgimtInstId = mgimtLogin.data.user.institutionId;
  assert.ok(mgimtStudents.data.students.length >= 10, 'Expected MGIMT seeded students');
  assert.ok(
    mgimtStudents.data.students.every((s) => s.institution_id === mgimtInstId),
    'RLS leak: MGIMT received student from another institution!'
  );

  const ietInstId = ietLogin.data.user.institutionId;
  const spoofed = await request('/students', {
    token: mgimtLogin.data.accessToken,
    institutionId: ietInstId,
  });
  assert.equal(spoofed.status, 403, 'Expected 403 when MGIMT spoofs x-institution-id of IET');

  const stuLogin = await request('/auth/login', {
    method: 'POST',
    body: { institutionSlug: 'mgimt', email: 'student@mgimt.edu.in', password: 'Admin@12345' },
  });
  assert.equal(stuLogin.status, 200);
  const forbiddenInst = await request('/institutions', { token: stuLogin.data.accessToken });
  assert.equal(forbiddenInst.status, 403, 'Student should not access Super Admin /institutions');

  console.log('[verify-rls] PASS: Health, RLS tenant isolation, spoof blocking, and RBAC verified!');
}

run().catch((err) => {
  console.error('[verify-rls] FAIL:', err);
  process.exit(1);
});
