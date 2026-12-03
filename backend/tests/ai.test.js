import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAiResponse } from '../src/services/ai.service.js';
import { authenticateOptional } from '../src/middleware/auth.js';

test('generateAiResponse returns MGIMT details for public visitor', async () => {
  const res = await generateAiResponse({
    message: 'Tell me about MGIMT Lucknow branches',
    user: null,
    tenantId: null,
  });
  assert.equal(res.scope, 'public');
  assert.match(res.reply, /649/);
  assert.match(res.reply, /2288/);
  assert.ok(Array.isArray(res.suggestions) && res.suggestions.length > 0);
});

test('generateAiResponse explains PostgreSQL RLS for public security query', async () => {
  const res = await generateAiResponse({
    message: 'How does tenant RLS isolation work?',
    user: null,
    tenantId: null,
  });
  assert.equal(res.scope, 'public');
  assert.match(res.reply, /ROW LEVEL SECURITY/i);
});

test('authenticateOptional sets req.user=null when no header present', () => {
  const req = { headers: {} };
  let nextCalled = false;
  authenticateOptional(req, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.user, null);
});
