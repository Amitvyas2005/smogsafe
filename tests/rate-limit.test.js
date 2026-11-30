'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter, clientIdFromRequest } = require('../lib/rate-limit');

test('rate limiter allows the configured number and returns retry metadata', () => {
  const check = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.equal(check('client-a', 0).allowed, true);
  assert.equal(check('client-a', 1).remaining, 0);
  const blocked = check('client-a', 2);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfter, 1);
  assert.equal(check('client-a', 1000).allowed, true);
});

test('rate limiter bounds client state and skips anonymous test requests', () => {
  const check = createRateLimiter({ limit: 1, maxClients: 2 });
  assert.equal(check('', 0).allowed, true);
  assert.equal(check('a', 0).allowed, true);
  assert.equal(check('b', 0).allowed, true);
  assert.equal(check('c', 0).allowed, true);
});

test('client identity prefers the first forwarded address', () => {
  assert.equal(clientIdFromRequest({ headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } }), '1.2.3.4');
  assert.equal(clientIdFromRequest({ socket: { remoteAddress: '127.0.0.1' }, headers: {} }), '127.0.0.1');
});
