import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCorsOrigins, shouldUseDatabaseSsl } from '../src/config/env.js';
import { isCorsOriginAllowed } from '../src/app.js';

test('parseCorsOrigins splits comma-separated origins and strips trailing slashes', () => {
  const origins = parseCorsOrigins('https://edutrack.vercel.app/, http://localhost:5173 ');
  assert.deepEqual(origins, ['https://edutrack.vercel.app', 'http://localhost:5173']);
});

test('isCorsOriginAllowed matches exact origins and HTTPS wildcard subdomains', () => {
  const allowed = ['https://edutrack.vercel.app', 'https://*.vercel.app'];
  assert.equal(isCorsOriginAllowed('https://edutrack.vercel.app', allowed), true);
  assert.equal(isCorsOriginAllowed('https://edutrack-git-main.vercel.app', allowed), true);
  assert.equal(isCorsOriginAllowed('https://evil.example.com', allowed), false);
  assert.equal(isCorsOriginAllowed(undefined, allowed), true);
});

test('shouldUseDatabaseSsl enables SSL when flag=true or sslmode=require', () => {
  assert.equal(shouldUseDatabaseSsl('postgres://user:pass@host/db?sslmode=require', undefined), true);
  assert.equal(shouldUseDatabaseSsl('postgres://user:pass@localhost/db', 'true'), true);
  assert.equal(shouldUseDatabaseSsl('postgres://user:pass@localhost/db?sslmode=require', 'false'), false);
});
