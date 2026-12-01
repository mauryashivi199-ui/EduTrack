import test from 'node:test';
import assert from 'node:assert/strict';
import { getLiveness } from '../src/controllers/health.controller.js';

test('getLiveness returns 200 ok payload', () => {
  let statusCode = null;
  let body = null;
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
    },
  };

  getLiveness({}, mockRes);

  assert.equal(statusCode, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.service, 'edutrack-backend');
});
