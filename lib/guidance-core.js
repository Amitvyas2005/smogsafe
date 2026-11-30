'use strict';

// Shared Gemini guidance logic used by both the Vercel serverless function
// (api/guidance.js) and the local / Cloud Run Node server (server.js).

const PROFILE_LABELS = {
  general: 'a general audience of city residents',
  children: 'children and the adults caring for them',
  older: 'older adults',
  respiratory: 'people with respiratory conditions such as asthma or COPD',
  outdoor: 'outdoor workers such as delivery riders, traffic police and construction workers'
};

const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;
const MAX_AQI = 1000;
const MAX_CITY_LEN = 80;
const MAX_COUNTRY_LEN = 80;
const MAX_TIME_LABEL_LEN = 12;
const MAX_TITLE_LEN = 120;
const MAX_BODY_LEN = 400;
const MAX_ACTION_LEN = 160;
const MAX_TIP_LEN = 140;
const MAX_TIPS = 3;
const GEMINI_TIMEOUT_MS = 15000;
const GEMINI_TEMPERATURE = 0.4;
const GEMINI_MAX_TOKENS = 900;
const ERROR_SNIPPET_LEN = 200;
const DEFAULT_MODEL = 'gemini-3.8-flash';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const TRANSIENT_STATUSES = new Set([429, 503]);

const cache = new Map();

/**
 * Round a numeric input to one decimal place, or return null when unusable.
 * @param {unknown} value raw field value
 * @param {boolean} [allowNegative=false] whether negative numbers (e.g. temperature) are valid
 * @returns {number|null}
 */
function roundOrNull(value, allowNegative = false) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number) || (!allowNegative && number < 0)) return null;
  return Math.round(number * 10) / 10;
}

/**
 * Collapse whitespace, trim, and cap string length.
 * @param {unknown} value raw string value
 * @param {number} maxLength maximum character length
 * @returns {string}
 */
function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

/**
 * Validate and normalize an incoming guidance request payload.
 * @param {unknown} body parsed JSON request body
 * @returns {{ok:true, value:object}|{ok:false, error:string}}
 */
function validatePayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const aqi = Number(body.aqi);
  if (!Number.isFinite(aqi) || aqi < 0 || aqi > MAX_AQI) {
    return { ok: false, error: 'aqi must be a number between 0 and 1000.' };
  }
  const profile = Object.prototype.hasOwnProperty.call(PROFILE_LABELS, body.profile)
    ? body.profile
    : 'general';
  return {
    ok: true,
    value: {
      aqi: Math.round(aqi),
      pm25: roundOrNull(body.pm25),
      pm10: roundOrNull(body.pm10),
      no2: roundOrNull(body.no2),
      temperature: roundOrNull(body.temperature, true),
      city: cleanText(body.city, MAX_CITY_LEN) || 'the selected city',
      country: cleanText(body.country, MAX_COUNTRY_LEN),
      profile,
      best: cleanText(body.best, MAX_TIME_LABEL_LEN),
      bestAqi: roundOrNull(body.bestAqi),
      peak: cleanText(body.peak, MAX_TIME_LABEL_LEN),
      peakAqi: roundOrNull(body.peakAqi),
      language: body.language === 'hi' ? 'hi' : 'en'
    }
  };
}

/**
 * Format available pollutant measurements for the Gemini prompt.
 * @param {object} payload validated payload
 * @returns {string}
 */
function describePollutants(payload) {
  const parts = [];
  if (payload.pm25 !== null) parts.push(`PM2.5 ${payload.pm25} µg/m³`);
  if (payload.pm10 !== null) parts.push(`PM10 ${payload.pm10} µg/m³`);
  if (payload.no2 !== null) parts.push(`NO2 ${payload.no2} µg/m³`);
  return parts.length ? parts.join(', ') : 'pollutant breakdown not available';
}

/**
 * Build the grounded prompt instructing Gemini to return structured bilingual guidance.
 * @param {object} payload validated payload
 * @returns {string}
 */
function buildPrompt(payload) {
  const languageName = payload.language === 'hi' ? 'Hindi (Devanagari script)' : 'English';
  const place = payload.country ? `${payload.city}, ${payload.country}` : payload.city;
  const temperature = payload.temperature === null ? 'not available' : `${payload.temperature} °C`;
  return [
    'You are an air-quality advisor helping families in the selected city and country act safely in current conditions.',
    '',
    `Current conditions in ${place}: US AQI ${payload.aqi}; ${describePollutants(payload)}; temperature ${temperature}.`,
    `Care profile: ${PROFILE_LABELS[payload.profile]}.`,
    payload.best
      ? `Today's forecast: cleanest time ${payload.best} (AQI ${payload.bestAqi}); worst time ${payload.peak} (AQI ${payload.peakAqi}).`
      : '',
    '',
    `Write the guidance in ${languageName}. Return ONLY valid JSON with these fields:`,
    '{"title": "...", "body": "...", "action": "...", "tips": ["...", "...", "..."]}',
    '',
    'Rules:',
    '- "title": under 8 words, addressed to this care profile.',
    '- "body": 2 to 3 sentences, 45 words maximum. Say what to do today and why it helps, tied to the AQI and pollutant values above.',
    '- "tips": exactly 3 short personalised tips for this care profile, each under 18 words, using the forecast times when known.',
    '- "action": one concrete, checkable action for the next few hours, under 20 words.',
    '- Be calm and practical. Do not exaggerate or create panic.',
    '- Do not diagnose, prescribe medicine, or claim to be a medical or official monitoring service.',
    '- If the AQI is above 200, prioritise staying indoors and protecting the most vulnerable person in the group.',
    '- Use plain everyday language a family can read quickly.'
  ].join('\n');
}

/**
 * Extract and parse a JSON object from model output text, tolerating code fences or prose.
 * @param {unknown} text raw model text
 * @returns {object}
 */
function parseModelJson(text) {
  if (typeof text !== 'string') throw new Error('Model returned no text.');
  const unfenced = text.replace(/```(?:json)?/gi, '').trim();
  const start = unfenced.indexOf('{');
  const end = unfenced.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('Model response was not JSON.');
  return JSON.parse(unfenced.slice(start, end + 1));
}

/**
 * Validate, trim, and length-cap parsed guidance fields from Gemini.
 * @param {unknown} raw parsed JSON object
 * @returns {{title:string, body:string, action:string, tips:string[]}|null}
 */
function sanitizeGuidance(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanText(raw.title, MAX_TITLE_LEN);
  const body = cleanText(raw.body, MAX_BODY_LEN);
  const action = cleanText(raw.action, MAX_ACTION_LEN);
  if (!title || !body) return null;
  const tips = Array.isArray(raw.tips)
    ? raw.tips.map((x) => cleanText(x, MAX_TIP_LEN)).filter(Boolean).slice(0, MAX_TIPS)
    : [];
  return { title, body, action, tips };
}

/**
 * Compute the in-memory cache key for a validated guidance request.
 * @param {object} payload validated payload
 * @returns {string}
 */
function cacheKey(payload) {
  return [
    payload.country,
    payload.city,
    payload.aqi,
    payload.profile,
    payload.language,
    payload.best,
    payload.peak,
    payload.pm25,
    payload.pm10,
    payload.no2,
    payload.temperature,
    payload.bestAqi,
    payload.peakAqi
  ].join('|');
}

/**
 * Read a non-expired entry from the guidance cache.
 * @param {string} key cache key
 * @returns {object|null}
 */
function readCache(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.time > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.guidance;
}

/**
 * Store a guidance entry in the bounded FIFO/TTL cache.
 * @param {string} key cache key
 * @param {object} guidance sanitized guidance object
 */
function writeCache(key, guidance) {
  if (cache.has(key)) cache.delete(key);
  if (cache.size >= CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
  cache.set(key, { time: Date.now(), guidance });
}

/**
 * Send one generateContent request to a specific Gemini model.
 * @param {string} model Gemini model identifier
 * @param {string} prompt formatted prompt text
 * @param {string} apiKey server-side Gemini API key
 * @param {AbortSignal} signal abort signal for shared timeout
 * @returns {Promise<{ok:boolean, status:number, data?:object, detail?:string}>}
 */
async function requestGeminiModel(model, prompt, apiKey, signal) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: GEMINI_TEMPERATURE,
          maxOutputTokens: GEMINI_MAX_TOKENS,
          responseMimeType: 'application/json'
        }
      })
    });
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Gemini request timed out after 15 seconds.');
    throw new Error(`Could not reach the Gemini API: ${error.message}`);
  }
  if (!response.ok) {
    const detail = await response.text();
    return { ok: false, status: response.status, detail };
  }
  return { ok: true, status: response.status, data: await response.json() };
}

/**
 * Call the Gemini API over HTTPS using the server-side API key, falling back
 * to FALLBACK_MODEL on transient 429/503 availability errors.
 * @param {object} payload validated payload
 * @returns {Promise<{title:string, body:string, action:string, tips:string[]}>}
 */
async function callGemini(payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.');
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const models = primary === FALLBACK_MODEL ? [primary] : [primary, FALLBACK_MODEL];
  const prompt = buildPrompt(payload);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  try {
    let result;
    for (let i = 0; i < models.length; i++) {
      result = await requestGeminiModel(models[i], prompt, apiKey, controller.signal);
      if (result.ok || !TRANSIENT_STATUSES.has(result.status)) break;
    }
    if (!result.ok) {
      throw new Error(`Gemini request failed (${result.status}): ${result.detail.slice(0, ERROR_SNIPPET_LEN)}`);
    }
    const text = result.data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
    const guidance = sanitizeGuidance(parseModelJson(text));
    if (!guidance) throw new Error('Gemini returned incomplete guidance.');
    return guidance;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validate input, check cache, and generate personalized air-quality guidance.
 * @param {unknown} body raw request body
 * @returns {Promise<{ok:boolean, status?:number, error?:string, guidance?:object, cached?:boolean}>}
 */
async function generateGuidance(body) {
  const validated = validatePayload(body);
  if (!validated.ok) return { ok: false, status: 400, error: validated.error };
  const payload = validated.value;
  const key = cacheKey(payload);
  const cached = readCache(key);
  if (cached) return { ok: true, guidance: cached, cached: true };
  try {
    const guidance = await callGemini(payload);
    writeCache(key, guidance);
    return { ok: true, guidance, cached: false };
  } catch (error) {
    return { ok: false, status: 503, error: error.message };
  }
}

/**
 * Map a generateGuidance() result into an HTTP status code and JSON body.
 * @param {{ok:boolean, status?:number, error?:string, guidance?:object, cached?:boolean}} result
 * @returns {{status:number, body:object}}
 */
function toHttpResponse(result) {
  if (!result.ok) {
    return { status: result.status || 503, body: { ok: false, error: result.error } };
  }
  return { status: 200, body: { ok: true, guidance: result.guidance, cached: result.cached, source: 'gemini' } };
}

/**
 * Clear the in-memory guidance cache (intended for tests).
 */
function clearCache() {
  cache.clear();
}

module.exports = {
  PROFILE_LABELS,
  validatePayload,
  buildPrompt,
  parseModelJson,
  sanitizeGuidance,
  generateGuidance,
  toHttpResponse,
  clearCache
};
