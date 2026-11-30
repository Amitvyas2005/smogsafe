# SmogSafe — Live Air Quality Assistant

SmogSafe is a bilingual (English/Hindi) air-quality assistant for families. Pick a country and a city and it turns the live pollution reading into three things people actually need: **what the number means**, **what to do today for your age group**, and **a plan you can carry into the day** — plus a daily status card you can share.

Built for **PromptWars: Virtual Challenge 06 — Urban Air Quality Assistant**.

---

## What the app does

**Live reading**
- US AQI on a gauge, with the category, a plain-language message, local temperature and the time of the reading.
- Pollutants: PM2.5, PM10, NO₂, O₃, SO₂, CO.
- "Next 24 hours" bars with the cleanest hour highlighted, plus the worst hour of the day.
- **Live world board** — six cities side by side.
- Picking a country opens on that country's **capital city** by default; India is the exception and opens on Mumbai. If a capital cannot be resolved, the app falls back to its built-in city list for that country.

**Two scales for India**
- The hero number is **US AQI** everywhere.
- When the selected country is **India**, a second line appears under it: **India CPCB scale ≈ N**, computed from the same CAMS concentrations using CPCB's official breakpoints and the worst-sub-index rule.
- Outside India the CPCB line is hidden, and the footer explains that US AQI and India's CPCB AQI are not comparable.

**Guidance**
- **Do this / avoid that** lists that change with the air and with the age group.
- Mask and home-air guidance.
- **Day plan** across six slots — morning check, best outdoor window, commute, midday, evening reset, night — for seven groups: kids, teens, adults, seniors, pregnancy, respiratory conditions, outdoor workers.
- **Google Calendar** export for a single slot or the whole day, plus a `.ics` download.

**AI guidance (Gemini)**
- A generated card with a title, a short explanation tied to the actual readings and forecast times, one concrete action, and three personalised tips — in the selected language.
- Cached per day per city per group, so it is not regenerated on every tap.
- If the model or the network fails, the app renders a locally composed version of the same card. The screen never goes blank.

**Daily status**
- A content-sized share card drawn on canvas (1080 px wide, height grows with the quote) with the city, date, AQI, category and the day's advice. Four themes, English or Hindi, download or native share.
- A daily "plant a tree" pledge with a streak.

**Language**
- Full English/Hindi toggle covering navigation, categories, safety lists, plan, AI card, share card and disclaimers. Devanagari is served from Noto Sans Devanagari.

---

## Data and honesty rules

| What | Source | Notes |
|---|---|---|
| AQI, pollutants, forecast | Copernicus CAMS via Open-Meteo Air Quality API | Model output, not a station measurement |
| City search | Open-Meteo Geocoding | Any city, not a fixed list |
| Weather | Open-Meteo Forecast API | Temperature |
| India CPCB scale | Computed in the browser from the same CAMS concentrations | Uses CPCB breakpoints; approximate because CPCB officially averages over 24 hours |
| Guidance text | Gemini API, server-side | Labelled "AI guidance"; static fallback if unavailable |

- If a request fails the app says so — "Data unavailable. Tap to retry" — instead of showing a number it does not have.
- The footer states: not a medical diagnosis; US AQI is not comparable with India's CPCB AQI.
- Open-Meteo data is CC BY 4.0. Attribution is shown in the interface.

---

## Architecture

```
public/index.html      markup
public/styles.css      styling, responsive layout
public/data.js         bilingual content: categories, safety lists, plan slots
public/data2.js        thresholds per age group, themes, extra content
public/js/strings.js   English and Hindi UI copy (shared with Node tests)
public/js/utils.js     pure helpers: AQI tiers, dates, escaping (shared with Node tests)
public/js/cpcb.js      India CPCB AQI calculation (shared with Node tests)
public/app.js          UI, data fetching, plan, Gemini client, share card
server.js              static server + POST /api/guidance + .env loader
api/guidance.js        the same endpoint as a Vercel serverless function
lib/guidance-core.js   validation, prompt building, Gemini call, cache
tests/                 node:test suites
```

No build step, no runtime npm dependencies (`eslint` is a dev-only linter). Node 20 or newer.

### The GenAI endpoint

`POST /api/guidance` accepts city, country, AQI, PM2.5, PM10, NO₂, temperature, care profile, language, and the cleanest and worst forecast hours.

It validates and normalises the payload, builds a grounded prompt, calls Gemini with a JSON response schema, parses and sanitises the result (`title`, `body`, `action`, three `tips`), and caches it in bounded memory for ten minutes using the city, AQI, pollutant readings, forecast values, profile and language. The endpoint also limits each client to 30 requests per minute. Errors come back as `{ ok: false, error }` with a 4xx, 429 or 503 so the client can fall back cleanly.

The API key is read from `GEMINI_API_KEY` on the server. It is never sent to the browser.

---

## Run locally

```bash
cp .env.example .env      # Windows: copy .env.example .env
# put your key in .env
npm run dev
```

Open `http://localhost:3000`. The server loads `.env` itself, so no export step is needed on Windows, macOS or Linux.

Get a key from Google AI Studio: https://aistudio.google.com/apikey. The free tier is enough. If your key does not have access to the default model, set `GEMINI_MODEL` in `.env`.

## Assumptions made

- **Modelled estimates vs station monitors**: Open-Meteo Copernicus CAMS provides gridded forecast/model air quality rather than physical ground-station readings; the UI labels this clearly.
- **India CPCB scale approximation**: Official CPCB AQI uses 24-hour averages (8-hour for CO and O₃), whereas SmogSafe computes an indicative CPCB value from instantaneous CAMS concentrations when at least three pollutants (including PM2.5 or PM10) are available.
- **Guidance scope**: Advice is informational for daily planning and never a medical diagnosis; if Gemini is unreachable, timed out, or unconfigured, the app composes deterministic local guidance in the same format.
- **Client connectivity**: Live air quality, geocoding, and weather rely on public keyless Open-Meteo endpoints; offline sessions fall back to the last forecast cached in `localStorage` with an explicit offline notice.

## Tests

```bash
npm test
npm run lint
```

All unit and integration suites pass via `node --test`: CPCB breakpoints and CO unit conversion (`tests/cpcb.test.js`), payload validation (including `null` and sub-zero values), prompt construction, JSON parsing, sanitisation, cache behaviour and mocked Gemini responses (`tests/guidance-core.test.js`), Vercel serverless handler (`tests/guidance-api.test.js`), and a live HTTP server run covering static files, 404s, `HEAD` requests, method rejection, malformed JSON, malformed URIs, path traversal, and graceful degradation when the API key is missing (`tests/server.test.js`).

## Accessibility and performance

The build was hardened in a dedicated Antigravity pass:

- **Keyboard and screen readers** — comboboxes expose `role="combobox"`, `aria-autocomplete`, `aria-activedescendant` and option roles; the age-group tabs use roving `tabindex` with arrow-key navigation; the modal traps and restores focus; toasts announce through `aria-live`; decorative shapes are `aria-hidden`.
- **Focus and contrast** — visible `:focus-visible` outlines everywhere, the hidden checkbox stays in the tab order, and light-theme accent and muted colours were retuned to pass WCAG AA contrast (verified by calculation, not by eye).
- **Less work per interaction** — the country list is memoised per language, DOM updates are batched through `DocumentFragment`, tabs and swatches update in place instead of rebuilding, and the animated background caches its gradient sprite and honours `prefers-reduced-motion`.
- **Server hardening** — malformed URIs return 400, directory and traversal attempts return 403/404, `HEAD` requests return headers only.

## Deploy

**Vercel** — import the repository, add `GEMINI_API_KEY` in Environment Variables, deploy. `vercel.json` serves `public/` and runs `api/guidance.js`.

**Cloud Run**

```bash
gcloud run deploy smogsafe --source . --region us-central1 \
  --allow-unauthenticated --set-env-vars GEMINI_API_KEY=your_key_here
```

## Build notes

Developed with an AI-assisted, intent-driven workflow in Google Antigravity: interface work, the Gemini endpoint, the CPCB calculation, the accessibility pass, the test suite and the deployment configuration were all built and reviewed inside Antigravity.
