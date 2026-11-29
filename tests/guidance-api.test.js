'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/guidance');
const core = require('../lib/guidance-core');

function mockRes() {
  const out = { statusCode: 0, headers: {}, body: null, ended: false };
  return {
    out,
    setHeader(k, v) {
      out.headers[k] = v;
    },
    status(code) {
      out.statusCode = code;
      return this;
    },
    json(data) {
      out.body = data;
      out.ended = true;
    },
    end() {
      out.ended = true;
    }
  };
}

test('api/guidance handles OPTIONS preflight and non-POST methods', async () => {
  const optRes = mockRes();
  await handler({ method: 'OPTIONS' }, optRes);
  assert.equal(optRes.out.statusCode, 204);
  assert.equal(optRes.out.headers['Cache-Control'], 'no-store');
  assert.equal(optRes.out.ended, true);

  const getRes = mockRes();
  await handler({ method: 'GET' }, getRes);
  assert.equal(getRes.out.statusCode, 405);
  assert.equal(getRes.out.body.ok, false);
});

test('api/guidance rejects invalid JSON string bodies', async () => {
  const res = mockRes();
  await handler({ method: 'POST', body: '{invalid' }, res);
  assert.equal(res.out.statusCode, 400);
  assert.equal(res.out.body.ok, false);
});

test('api/guidance parses string JSON body and returns guidance from Gemini', async (t) => {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = 'test-key';
  core.clearCache();
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  title: 'Stay indoors',
                  body: 'AQI is elevated right now.',
                  action: 'Wear an N95 outdoors',
                  tips: ['Shut windows', 'Run purifier', 'Rest inside']
                })
              }
            ]
          }
        }
      ]
    })
  });
  t.after(() => {
    core.clearCache();
    globalThis.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  });

  const res = mockRes();
  await handler(
    { method: 'POST', body: JSON.stringify({ aqi: 210, city: 'Lucknow', profile: 'general', language: 'en' }) },
    res
  );
  assert.equal(res.out.statusCode, 200);
  assert.equal(res.out.body.ok, true);
  assert.equal(res.out.body.source, 'gemini');
  assert.equal(res.out.body.guidance.title, 'Stay indoors');
});
