'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const publicDir = path.join(__dirname, '..', 'public');

test('index.html loads scripts in required order with valid ARIA ID references', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\s+src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  assert.deepEqual(scripts, ['/data.js', '/data2.js', '/js/cpcb.js', '/app.js']);

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  ids.add('modalTitle');
  for (const attr of ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby']) {
    for (const match of html.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))) {
      for (const ref of match[1].split(/\s+/)) {
        assert.ok(ids.has(ref), `Missing target ID "${ref}" referenced by ${attr}`);
      }
    }
  }
});

test('bilingual content dictionaries in data.js and data2.js maintain EN/HI parity', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(publicDir, 'data.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(publicDir, 'data2.js'), 'utf8'), ctx);
  const { D } = ctx.window;

  for (const key of ['CAT', 'MSG', 'DO', 'DONT', 'MASK', 'MOTI', 'TIP', 'TREE', 'ZONE', 'SLOTZ']) {
    assert.equal(D[key].en.length, D[key].hi.length, `${key} EN/HI length mismatch`);
  }
  for (const group of D.GROUPS) {
    const id = group[0];
    assert.equal(D.PLAN[id].en.length, D.SLOTS.length, `PLAN.${id}.en length mismatch`);
    assert.equal(D.PLAN[id].hi.length, D.SLOTS.length, `PLAN.${id}.hi length mismatch`);
    assert.equal(D.BLOCK[id].en.length, 3, `BLOCK.${id}.en length mismatch`);
    assert.equal(D.BLOCK[id].hi.length, 3, `BLOCK.${id}.hi length mismatch`);
  }
});
