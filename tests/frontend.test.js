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
  assert.deepEqual(scripts, ['/data.js', '/data2.js', '/js/strings.js', '/js/utils.js', '/js/cpcb.js', '/app.js']);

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

test('every data-i18n key used in index.html exists in both languages', () => {
  const T = require('../public/js/strings');
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  for (const attr of ['data-i18n', 'data-ph']) {
    for (const [, key] of html.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))) {
      assert.ok(key in T.en, `Missing EN string "${key}"`);
      assert.ok(key in T.hi, `Missing HI string "${key}"`);
    }
  }
});

test('accessibility basics: lang, landmarks, skip link, unique IDs and a ticker pause control', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<main\b/);
  assert.match(html, /<nav\b[^>]*aria-label=/);
  assert.match(html, /class="skip-link" href="#top"/);
  assert.match(html, /id="tickerBtn"[^>]*aria-pressed=/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate IDs in index.html');
  for (const [, tag] of html.matchAll(/<img\b([^>]*)>/g)) assert.match(tag, /\balt=/, 'img without alt');
  for (const [, tag] of html.matchAll(/<button\b([^>]*)>/g)) assert.match(tag, /type="button"/, 'button without type');
});

test('styles honour reduced-motion and forced-colors preferences', () => {
  const css = fs.readFileSync(path.join(publicDir, 'styles.css'), 'utf8');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
  assert.match(css, /:focus-visible/);
});

test('the closed modal is inert so hidden controls are not focusable', () => {
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  assert.match(html, /id="modal"[^>]*aria-hidden="true"[^>]*\binert\b/);
  const app = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
  assert.match(app, /modal\.inert = false/);
  assert.match(app, /modal\.inert = true/);
});
