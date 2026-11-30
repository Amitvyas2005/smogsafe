'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../lib/guidance-core');

test('validatePayload rejects a non-object body', () => {
  const result = core.validatePayload(null);
  assert.equal(result.ok, false);
  assert.match(result.error, /JSON object/);
});

test('validatePayload rejects an out-of-range or missing AQI', () => {
  assert.equal(core.validatePayload({ aqi: -5 }).ok, false);
  assert.equal(core.validatePayload({ aqi: 'not-a-number' }).ok, false);
  assert.equal(core.validatePayload({}).ok, false);
});

test('validatePayload normalises values and defaults unknown fields', () => {
  const result = core.validatePayload({
    aqi: '287.6',
    pm25: '174.4',
    no2: '96',
    temperature: '17.2',
    city: '  Delhi  ',
    country: 'India',
    profile: 'not-a-profile',
    language: 'fr'
  });
  assert.equal(result.ok, true);
  assert.equal(result.value.aqi, 288);
  assert.equal(result.value.pm25, 174.4);
  assert.equal(result.value.city, 'Delhi');
  assert.equal(result.value.profile, 'general');
  assert.equal(result.value.language, 'en');
});

test('validatePayload keeps supported profiles and Hindi', () => {
  const result = core.validatePayload({ aqi: 120, profile: 'children', language: 'hi' });
  assert.equal(result.value.profile, 'children');
  assert.equal(result.value.language, 'hi');
});

test('validatePayload drops negative pollutant values instead of trusting them', () => {
  const result = core.validatePayload({ aqi: 90, pm25: -3, no2: 'x' });
  assert.equal(result.value.pm25, null);
  assert.equal(result.value.no2, null);
});

test('validatePayload preserves null as unavailable and allows sub-zero temperatures', () => {
  const result = core.validatePayload({ aqi: 80, pm25: null, pm10: '', no2: null, temperature: -4.5 });
  assert.equal(result.value.pm25, null);
  assert.equal(result.value.pm10, null);
  assert.equal(result.value.no2, null);
  assert.equal(result.value.temperature, -4.5);
  const prompt = core.buildPrompt(result.value);
  assert.match(prompt, /pollutant breakdown not available/);
  assert.match(prompt, /-4\.5 °C/);
});

test('buildPrompt includes the place, AQI, pollutants and output language', () => {
  const { value } = core.validatePayload({
    aqi: 310, pm25: 180, pm10: 260, no2: 90, city: 'Delhi', country: 'India', profile: 'children', language: 'hi'
  });
  const prompt = core.buildPrompt(value);
  assert.match(prompt, /Delhi, India/);
  assert.match(prompt, /US AQI 310/);
  assert.match(prompt, /PM2\.5 180/);
  assert.match(prompt, /Hindi \(Devanagari script\)/);
  assert.match(prompt, /children/);
  assert.match(prompt, /"title"/);
  assert.match(prompt, /selected city and country/);
  assert.doesNotMatch(prompt, /Indian cities/);
});

test('buildPrompt states when pollutant data is unavailable', () => {
  const { value } = core.validatePayload({ aqi: 60, city: 'Pune' });
  const prompt = core.buildPrompt(value);
  assert.match(prompt, /pollutant breakdown not available/);
});

test('parseModelJson reads plain JSON, fenced JSON and surrounding prose', () => {
  assert.deepEqual(core.parseModelJson('{"title":"a"}'), { title: 'a' });
  assert.deepEqual(core.parseModelJson('```json\n{"title":"b"}\n```'), { title: 'b' });
  assert.deepEqual(core.parseModelJson('Here you go: {"title":"c"} hope it helps'), { title: 'c' });
});

test('parseModelJson throws on empty or non-JSON text', () => {
  assert.throws(() => core.parseModelJson(''), /no text|not JSON/i);
  assert.throws(() => core.parseModelJson('no json here'), /not JSON/i);
  assert.throws(() => core.parseModelJson(undefined), /no text/i);
});

test('sanitizeGuidance trims, collapses whitespace and caps length', () => {
  const long = 'x'.repeat(900);
  const result = core.sanitizeGuidance({ title: '  Keep   windows shut ', body: long, action: 'Check the AQI again at 4 PM' });
  assert.equal(result.title, 'Keep windows shut');
  assert.equal(result.body.length, 400);
  assert.equal(result.action, 'Check the AQI again at 4 PM');
});

test('sanitizeGuidance rejects incomplete guidance', () => {
  assert.equal(core.sanitizeGuidance({ body: 'text only' }), null);
  assert.equal(core.sanitizeGuidance({ title: 'Only a title' }), null);
  assert.equal(core.sanitizeGuidance(null), null);
});

test('generateGuidance returns 400 for an invalid payload', async () => {
  const result = await core.generateGuidance({ aqi: 'bad' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test('generateGuidance reports a missing API key instead of crashing', async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const result = await core.generateGuidance({ aqi: 250, city: 'Delhi', profile: 'children' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 503);
  assert.match(result.error, /GEMINI_API_KEY/);
  if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
});

test('generateGuidance caches Gemini responses and clearCache invalidates them', async (t) => {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;
  let calls = 0;
  process.env.GEMINI_API_KEY = 'test-key';
  core.clearCache();
  globalThis.fetch = async () => {
    calls++;
    return {
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    title: 'Keep kids indoors',
                    body: 'Air quality is poor today. Stay inside.',
                    action: 'Close bedroom windows now',
                    tips: ['Run purifier', 'Skip park', 'Drink water']
                  })
                }
              ]
            }
          }
        ]
      })
    };
  };
  t.after(() => {
    core.clearCache();
    globalThis.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  });

  const payload = { aqi: 260, city: 'Delhi', country: 'India', profile: 'children', language: 'en' };
  const first = await core.generateGuidance(payload);
  assert.equal(first.ok, true);
  assert.equal(first.cached, false);
  assert.equal(first.guidance.title, 'Keep kids indoors');
  assert.equal(calls, 1);

  const second = await core.generateGuidance(payload);
  assert.equal(second.ok, true);
  assert.equal(second.cached, true);
  assert.equal(calls, 1);

  core.clearCache();
  const third = await core.generateGuidance(payload);
  assert.equal(third.ok, true);
  assert.equal(third.cached, false);
  assert.equal(calls, 2);
});

test('generateGuidance maps upstream HTTP errors to 503', async (t) => {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevFetch = globalThis.fetch;
  process.env.GEMINI_API_KEY = 'test-key';
  core.clearCache();
  globalThis.fetch = async () => ({
    ok: false,
    status: 502,
    text: async () => 'bad gateway'
  });
  t.after(() => {
    core.clearCache();
    globalThis.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  });

  const result = await core.generateGuidance({ aqi: 190, city: 'Jaipur', profile: 'general' });
  assert.equal(result.ok, false);
  assert.equal(result.status, 503);
  assert.match(result.error, /502/);
});

test('generateGuidance falls back to gemini-3.5-flash-lite on transient 503', async (t) => {
  const prevKey = process.env.GEMINI_API_KEY;
  const prevModel = process.env.GEMINI_MODEL;
  const prevFetch = globalThis.fetch;
  const requestedUrls = [];
  process.env.GEMINI_API_KEY = 'test-key';
  delete process.env.GEMINI_MODEL;
  core.clearCache();
  globalThis.fetch = async (url) => {
    requestedUrls.push(url);
    if (requestedUrls.length === 1) {
      return { ok: false, status: 503, text: async () => 'high demand' };
    }
    return {
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    title: 'Limit outdoor time',
                    body: 'AQI is elevated in Mumbai today.',
                    action: 'Wear an N95 mask outdoors',
                    tips: ['Check evening AQI', 'Keep windows shut', 'Drink water']
                  })
                }
              ]
            }
          }
        ]
      })
    };
  };
  t.after(() => {
    core.clearCache();
    globalThis.fetch = prevFetch;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    if (prevModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = prevModel;
  });

  const result = await core.generateGuidance({ aqi: 120, city: 'Mumbai', profile: 'general' });
  assert.equal(result.ok, true);
  assert.equal(requestedUrls.length, 2);
  assert.match(requestedUrls[0], /gemini-3\.8-flash/);
  assert.match(requestedUrls[1], /gemini-3\.5-flash-lite/);
});

test('toHttpResponse formats success and error payloads consistently', () => {
  assert.deepEqual(
    core.toHttpResponse({ ok: true, guidance: { title: 't', body: 'b', action: '', tips: [] }, cached: true }),
    {
      status: 200,
      body: { ok: true, guidance: { title: 't', body: 'b', action: '', tips: [] }, cached: true, source: 'gemini' }
    }
  );
  assert.deepEqual(core.toHttpResponse({ ok: false, status: 400, error: 'Bad' }), {
    status: 400,
    body: { ok: false, error: 'Bad' }
  });
});
