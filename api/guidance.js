'use strict';

// Vercel serverless function: POST /api/guidance
// Keeps the Gemini API key on the server. The browser never sees it.

const { generateGuidance, toHttpResponse } = require('../lib/guidance-core');

/**
 * Vercel serverless request handler for POST /api/guidance.
 * @param {object} req incoming request
 * @param {object} res HTTP response helper
 */
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Use POST.' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (_) {
      res.status(400).json({ ok: false, error: 'Body must be valid JSON.' });
      return;
    }
  }
  const out = toHttpResponse(await generateGuidance(body));
  res.status(out.status).json(out.body);
};
