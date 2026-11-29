'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.join(__dirname, '..');
const PORT = 4321;

function startServer() {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: projectRoot,
    env: { ...process.env, PORT: String(PORT), GEMINI_API_KEY: '' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server did not start in time.')), 8000);
    child.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('listening')) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.on('error', reject);
  });
}

test('SmogSafe server', async (t) => {
  const server = await startServer();
  t.after(() => server.kill());
  const base = `http://127.0.0.1:${PORT}`;

  await t.test('serves the app shell', async () => {
    const response = await fetch(`${base}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const html = await response.text();
    assert.match(html, /SmogSafe/);
  });

  await t.test('serves the stylesheet with a nosniff header', async () => {
    const response = await fetch(`${base}/styles.css`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  });

  await t.test('returns 404 for a missing file', async () => {
    const response = await fetch(`${base}/does-not-exist.js`);
    assert.equal(response.status, 404);
  });

  await t.test('rejects the guidance endpoint on GET', async () => {
    const response = await fetch(`${base}/api/guidance`);
    assert.equal(response.status, 405);
    const body = await response.json();
    assert.equal(body.ok, false);
  });

  await t.test('validates the guidance payload', async () => {
    const response = await fetch(`${base}/api/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aqi: 'not-a-number' })
    });
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.ok, false);
  });

  await t.test('degrades cleanly when the Gemini key is missing', async () => {
    const response = await fetch(`${base}/api/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aqi: 280, city: 'Delhi', profile: 'children', language: 'en' })
    });
    assert.equal(response.status, 503);
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.match(body.error, /GEMINI_API_KEY/);
  });

  await t.test('rejects malformed JSON', async () => {
    const response = await fetch(`${base}/api/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not json'
    });
    assert.equal(response.status, 400);
  });

  await t.test('returns 400 for malformed URL encoding without crashing', async () => {
    const response = await fetch(`${base}/%E0%A4%A`);
    assert.equal(response.status, 400);
  });

  await t.test('blocks path traversal outside public/', async () => {
    const status = await new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: PORT, path: '/%2e%2e/package.json', method: 'GET' }, (res) => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(status, 403);
  });

  await t.test('serves HEAD requests without a response body', async () => {
    const response = await fetch(`${base}/`, { method: 'HEAD' });
    assert.equal(response.status, 200);
    assert.equal(await response.text(), '');
  });

  await t.test('rejects oversized guidance request bodies with 413', async () => {
    const huge = JSON.stringify({ aqi: 100, city: 'x'.repeat(20 * 1024) });
    const response = await fetch(`${base}/api/guidance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: huge
    });
    assert.equal(response.status, 413);
  });
});
