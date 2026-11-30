'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const u = require('../public/js/utils');

test('tier maps US AQI onto the six category bands at their boundaries', () => {
  const cases = [[0, 0], [50, 0], [51, 1], [100, 1], [101, 2], [150, 2], [151, 3], [200, 3], [201, 4], [300, 4], [301, 5], [999, 5]];
  for (const [aqi, expected] of cases) assert.equal(u.tier(aqi), expected, `tier(${aqi})`);
});

test('safetyLevel collapses AQI into low, moderate and high', () => {
  assert.equal(u.safetyLevel(100), 0);
  assert.equal(u.safetyLevel(101), 1);
  assert.equal(u.safetyLevel(200), 1);
  assert.equal(u.safetyLevel(201), 2);
});

test('pad and dayKey produce zero-padded local dates', () => {
  assert.equal(u.pad(7), '07');
  assert.equal(u.pad(12), '12');
  assert.equal(u.dayKey(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(u.dayKey(new Date(2026, 10, 30)), '2026-11-30');
});

test('dayNum increases by exactly one per calendar day', () => {
  const a = u.dayNum(new Date(2026, 10, 30));
  const b = u.dayNum(new Date(2026, 11, 1));
  assert.equal(b - a, 1);
  assert.ok(Number.isInteger(a));
});

test('escapeHtml neutralises markup and tolerates null or undefined', () => {
  assert.equal(u.escapeHtml('<img src="x" onerror=alert(1)> & co'), '&lt;img src=&quot;x&quot; onerror=alert(1)&gt; &amp; co');
  assert.equal(u.escapeHtml(null), '');
  assert.equal(u.escapeHtml(undefined), '');
  assert.equal(u.escapeHtml(42), '42');
});

test('escapeIcs escapes the RFC 5545 special characters', () => {
  assert.equal(u.escapeIcs('a,b;c\\d\ne'), 'a\\,b\\;c\\\\d\\ne');
});
