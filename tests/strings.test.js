'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../public/js/strings');

test('every English UI string has a non-empty Hindi translation and vice versa', () => {
  const en = Object.keys(T.en).sort();
  const hi = Object.keys(T.hi).sort();
  assert.deepEqual(hi, en, 'EN and HI key sets differ');
  for (const key of en) {
    assert.ok(String(T.en[key]).trim(), `empty EN string: ${key}`);
    assert.ok(String(T.hi[key]).trim(), `empty HI string: ${key}`);
  }
});
