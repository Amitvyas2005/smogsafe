# Contributing

## Setup

```bash
npm install
npm test
npm run dev
```

No build step. The app is static files served by `server.js`, plus one serverless endpoint.

## Layout

See `ARCHITECTURE.md`. Short version:

- `public/` — the entire front end, loaded as plain scripts in the order `data.js`, `data2.js`, `js/strings.js`, `js/utils.js`, `js/cpcb.js`, `app.js`
- `lib/guidance-core.js` — the Gemini call, shared by the local server and the Vercel function
- `api/guidance.js` — the serverless wrapper around that shared module
- `tests/` — `node:test` suites, run with `npm test`

## Rules

1. **Never commit secrets.** `GEMINI_API_KEY` lives in `.env` locally and in the host's environment variables in production. `.gitignore` already excludes `.env`.
2. **The key stays server-side.** No code under `public/` may read or receive the API key.
3. **Do not invent data.** If a request fails, show the labelled fallback. Never render a number the app did not receive.
4. **US AQI and CPCB AQI are not comparable.** Keep the disclaimer, and keep the CPCB line India-only.
5. **Bilingual strings stay in pairs.** Every user-facing string needs an English and a Hindi entry.
6. **Tests before merge.** `npm test` and `npx eslint .` must both pass.
7. **Protect the AI endpoint.** Keep the per-client rate limit enabled; use a shared external limiter when scaling beyond one process.

## Adding a feature

1. Add the data to `data.js` or `data2.js` in both languages.
2. Render it from `app.js`, reusing the existing card patterns.
3. Add or extend a test if the logic is not pure presentation.
4. Check the fallback path — unplug the network and confirm the UI still says something honest.

## Commit style

`area: short imperative summary` — for example `guidance: cap tips at three items` or `a11y: restore focus after modal close`.
