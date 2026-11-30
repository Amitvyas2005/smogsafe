# Architecture

SmogSafe is a static front end with exactly one server-side endpoint. There is no build step and no runtime dependency, so the deployed artefact is the source itself.

```
public/            static front end, served as-is
  index.html       markup and section order
  styles.css       design tokens, layout, responsive rules
  data.js          bilingual content: categories, safety lists, plan slots, capitals
  data2.js         thresholds per age group, card themes, extra content
  js/strings.js    English and Hindi UI copy (UMD, key parity is unit tested)
  js/utils.js      pure helpers: AQI tiers, date keys, HTML and iCalendar escaping (UMD)
  js/cpcb.js       India CPCB AQI sub-index and worst-sub-index calculation (UMD)
  app.js           state, fetching, rendering, plan, share card, i18n
server.js          static file server + POST /api/guidance (local and Cloud Run)
  api/guidance.js    the same endpoint as a Vercel serverless function
  lib/guidance-core.js  validation, prompt building, Gemini call, cache
  lib/rate-limit.js     bounded per-client guidance request limiter
  tests/             node:test suites
```

## Request flow

1. The browser loads `index.html`, then `data.js`, `data2.js`, `js/strings.js`, `js/utils.js`, `js/cpcb.js` and `app.js` in that order.
2. `app.js` reads the last city from `localStorage`, then calls the Open-Meteo geocoding, air-quality and weather APIs directly from the browser.
3. Air quality is rendered: US AQI, category, pollutants, a 24-hour forecast, and — for India only — a CPCB AQI computed in the browser from the same concentrations.
4. The guidance card is requested from `POST /api/guidance`. If that call fails, times out, or the key is missing, a locally composed card is rendered instead, so the card is never empty.
5. The share card is drawn on a canvas at 1080 px wide; the height is computed from the content, so a longer quote produces a taller card.

The guidance endpoint applies a bounded in-memory fixed-window limit of 30 requests per client per minute. It is intentionally dependency-free for the local server and Vercel function; a shared external limiter should be used when deploying multiple long-lived instances.

## Why the split

- **Browser calls Open-Meteo directly.** Air quality data is public and needs no secret, so no proxy is required and the static host does all the work.
- **Gemini runs behind a server endpoint.** The API key must never reach the browser. `api/guidance.js` (Vercel) and `server.js` (local and Cloud Run) share one implementation in `lib/guidance-core.js`, so behaviour cannot drift between environments.
- **CPCB is computed, not fetched.** India has no free, keyless, per-city CPCB feed. The concentrations the app already has are converted with CPCB's published breakpoints and its worst-sub-index rule. It is labelled approximate because CPCB officially averages over 24 hours.
- **No framework.** The UI is small and mostly static; a build step would add a toolchain without adding capability.

## Failure behaviour

| Failure | What the user sees |
|---|---|
| Air quality request fails | "Data unavailable. Tap to retry" — never a stale or invented number |
| Gemini request fails or times out | Locally composed guidance, same layout |
| Gemini key missing | 503 from the endpoint, local guidance in the UI |
| City cannot be resolved | A toast, and the previous city is kept |

## Data sources

- Air quality and forecast: Open-Meteo Air Quality API, Copernicus CAMS model (CC BY 4.0).
- Geocoding: Open-Meteo Geocoding API.
- Temperature: Open-Meteo Forecast API.
- Guidance text: Google Gemini, server-side only.

All of it is model output, not station measurement, and the interface says so.
