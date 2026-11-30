'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

/**
 * Minimal .env loader so `npm run dev` works across Windows, macOS, and Linux
 * without runtime dependencies. Existing environment variables always take precedence.
 */
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const equals = trimmed.indexOf('=');
    if (equals === -1) continue;
    const key = trimmed.slice(0, equals).trim();
    let value = trimmed.slice(equals + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && !(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile();

const { generateGuidance, toHttpResponse } = require('./lib/guidance-core');
const { createRateLimiter, clientIdFromRequest } = require('./lib/rate-limit');

const ROOT_DIR = path.join(__dirname, 'public');
const MAX_BODY_BYTES = 16 * 1024;
const guidanceRateLimit = createRateLimiter();
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

/**
 * Read and parse a JSON request body up to MAX_BODY_BYTES.
 * @param {import('http').IncomingMessage} req incoming HTTP request
 * @returns {Promise<object>}
 */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let settled = false;
    const chunks = [];
    req.on('data', (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        settled = true;
        req.pause();
        reject(Object.assign(new Error('Request body too large.'), { status: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (_) {
        reject(Object.assign(new Error('Body must be valid JSON.'), { status: 400 }));
      }
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

/**
 * Write a JSON response with security and no-store cache headers.
 * @param {import('http').ServerResponse} res HTTP response
 * @param {number} status HTTP status code
 * @param {object} payload JSON-serializable payload
 */
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  if (status === 413) headers.Connection = 'close';
  res.writeHead(status, headers);
  res.end(body);
}

/**
 * Handle POST /api/guidance requests.
 * @param {import('http').IncomingMessage} req HTTP request
 * @param {import('http').ServerResponse} res HTTP response
 */
async function handleGuidance(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Use POST.' });
    return;
  }
  const rate = guidanceRateLimit(clientIdFromRequest(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfter));
    sendJson(res, 429, { ok: false, error: 'Too many guidance requests. Please try again later.' });
    return;
  }
  try {
    const body = await readJsonBody(req);
    const out = toHttpResponse(await generateGuidance(body));
    sendJson(res, out.status, out.body);
  } catch (error) {
    sendJson(res, error.status || 500, { ok: false, error: error.message });
  }
}

/**
 * Serve a static asset from public/, preventing path traversal outside ROOT_DIR.
 * @param {import('http').IncomingMessage} req HTTP request
 * @param {import('http').ServerResponse} res HTTP response
 * @param {string} safeUrl decoded URL pathname
 */
function serveStaticFile(req, res, safeUrl) {
  const relative = safeUrl === '/' ? 'index.html' : safeUrl.replace(/^\//, '');
  const filePath = path.normalize(path.join(ROOT_DIR, relative));
  const relFromRoot = path.relative(ROOT_DIR, filePath);
  if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      if (error.code === 'ENOENT' || error.code === 'EISDIR') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Server error');
      }
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

const server = http.createServer((req, res) => {
  let safeUrl;
  try {
    safeUrl = decodeURIComponent(req.url.split('?')[0]);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  if (safeUrl === '/api/guidance') {
    handleGuidance(req, res);
    return;
  }
  serveStaticFile(req, res, safeUrl);
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`SmogSafe listening on 0.0.0.0:${port}`);
  });
}

module.exports = { server, readJsonBody, sendJson, handleGuidance, serveStaticFile };
