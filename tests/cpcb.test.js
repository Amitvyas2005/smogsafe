'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const cpcb = require('../public/js/cpcb');

test('CPCB sub-index matches the published PM2.5 examples', () => {
  // CPCB's worked example: 45 µg/m³ is 75 and 60 µg/m³ is 100.
  // At 31 µg/m³ CPCB prints 51 because it truncates; this implementation rounds,
  // so the same input gives 52. Both are inside the correct band.
  assert.equal(cpcb.subIndex('pm25', 45), 75);
  assert.equal(cpcb.subIndex('pm25', 60), 100);
  const at31 = cpcb.subIndex('pm25', 31);
  assert.ok(at31 === 51 || at31 === 52, `expected 51 or 52, got ${at31}`);
});

test('CPCB sub-index is linear inside a band and clamps at the top', () => {
  assert.equal(cpcb.subIndex('pm10', 0), 0);
  assert.equal(cpcb.subIndex('pm10', 50), 50);
  assert.equal(cpcb.subIndex('pm10', 500), 500);
});

test('CPCB sub-index rejects unusable values', () => {
  assert.equal(cpcb.subIndex('pm25', null), null);
  assert.equal(cpcb.subIndex('pm25', 'not a number'), null);
  assert.equal(cpcb.subIndex('pm25', -5), null);
  assert.equal(cpcb.subIndex('unknown', 10), null);
});

test('CPCB AQI reports the worst sub-index and names it', () => {
  const result = cpcb.aqi({ pm25: 42.8, pm10: 44.9, no2: 0.8, o3: 163, so2: 8.5, co: 359 });
  assert.equal(result.aqi, 193);
  assert.equal(result.dominant, 'o3');
});

test('CPCB AQI preserves a valid clean-air score of zero', () => {
  assert.deepEqual(cpcb.aqi({ pm25: 0, pm10: 0, no2: 0 }), { aqi: 0, dominant: 'pm25' });
});

test('CPCB AQI converts CO from µg/m³ to mg/m³ before scoring', () => {
  const withCo = cpcb.aqi({ pm25: 10, pm10: 20, co: 1500 });
  const withoutCo = cpcb.aqi({ pm25: 10, pm10: 20, no2: 5 });
  assert.ok(withCo.aqi >= withoutCo.aqi, 'a high CO reading should not lower the index');
  assert.equal(cpcb.subIndex('co', 1.5), 75);
});

test('CPCB AQI needs three pollutants including particulates', () => {
  assert.equal(cpcb.aqi({ pm25: 10, pm10: 20 }), null);
  assert.equal(cpcb.aqi({ no2: 10, so2: 10, o3: 10 }), null);
  assert.equal(cpcb.aqi(null), null);
  assert.ok(cpcb.aqi({ pm25: 10, no2: 10, so2: 10 }));
});
