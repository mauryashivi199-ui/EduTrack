import test from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';
import { validate } from '../src/middleware/validate.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AppError } from '../src/utils/errors.js';

test('validate passes parsed body to next on valid payload', () => {
  const schema = z.object({ name: z.string().min(2), code: z.string().min(2) });
  const req = { body: { name: 'Computer Science', code: 'CSE' } };
  let capturedErr = null;

  validate(schema)(req, {}, (err) => {
    capturedErr = err || null;
  });

  assert.equal(capturedErr, null);
  assert.deepEqual(req.body, { name: 'Computer Science', code: 'CSE' });
});

test('validate forwards AppError(400) on invalid payload', () => {
  const schema = z.object({ email: z.string().email() });
  const req = { body: { email: 'not-an-email' } };
  let capturedErr = null;

  validate(schema)(req, {}, (err) => {
    capturedErr = err;
  });

  assert.ok(capturedErr instanceof AppError);
  assert.equal(capturedErr.statusCode, 400);
  assert.equal(capturedErr.message, 'Validation failed');
});

test('errorHandler maps PostgreSQL 23505 unique violation to 409 Conflict', () => {
  let statusCode = null;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  errorHandler({ code: '23505', message: 'duplicate key' }, { originalUrl: '/x', method: 'POST' }, res, () => {});

  assert.equal(statusCode, 409);
  assert.equal(body.error, 'Resource already exists');
});
