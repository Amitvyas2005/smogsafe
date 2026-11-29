'use strict';

/* ---------- named constants ---------- */
const AQI_MAX_SCALE = 300;
const AQI_ALERT_THRESHOLD = 300;
const AQI_TIER_LIMITS = [50, 100, 150, 200, 300];
const AQI_SAFETY_CUTOFFS = [100, 200];

const FETCH_TIMEOUT_MS = 9000;
const AI_TIMEOUT_MS = 14000;
const GEO_TIMEOUT_MS = 10000;
const TOAST_DURATION_MS = 2800;
const COUNTUP_DURATION_MS = 1400;
const COMBO_DEBOUNCE_MS = 320;
const COMBO_BLUR_DELAY_MS = 120;
const CARD_INPUT_DEBOUNCE_MS = 150;
const PRINT_DELAY_MS = 500;
const PRINT_CLEANUP_MS = 4000;
const BLOB_REVOKE_MS = 500;

const CARD_WIDTH = 1080;
const CARD_MIN_HEIGHT = 1080;
const CARD_MARGIN_X = 70;
const CARD_MAX_TEXT_W = 900;
const CARD_THOUGHT_MAX_W = 800;
const CARD_BOX_W = 940;
const CARD_GAUGE_Y = 450;
const CARD_GAUGE_R = 135;
const CARD_MOTI_TOP = 735;
const CARD_MOTI_LINE_H = 58;
const CARD_TIP_LINE_H = 48;
const CARD_FONT = 'Manrope,"Noto Sans Devanagari",sans-serif';

const BG_PARTICLE_COUNT = 38;
const BG_SPRITE_SIZE = 128;
const BG_SPRITE_CENTER = 64;
const BG_MAX_FRAME_MS = 50;
const BG_DEFAULT_COLOR = '#2ecc71';

const TREE_STAGE_DAYS = [30, 14, 7, 3, 1];
const TREE_SCALES = [0.22, 0.4, 0.55, 0.7, 0.85, 1];
const TREE_CARD_SCALES = [0.3, 0.5, 0.65, 0.8, 0.9, 1];

const MAX_CITY_RESULTS = 80;
const MAX_NAME_LEN = 50;
const MAX_THOUGHT_LEN = 120;
const MS_PER_DAY = 864e5;
const MINUTES_PER_DAY = 1440;
const APP_CREDIT = 'SmogSafe · Developed by Amit Vyas';

/**
 * Query a single DOM element inside an optional root node.
 * @param {string} selector CSS selector
 * @param {ParentNode} [root=document] search root
 * @returns {Element|null}
 */
const $ = (selector, root = document) => root.querySelector(selector);

/**
 * Create a DOM element with optional class name and inner HTML.
 * @param {string} tag HTML tag name
 * @param {string} [cls] optional class string
 * @param {string} [html] optional innerHTML string
 * @returns {HTMLElement}
 */
const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
};

/** Safe localStorage wrapper that ignores storage quota or privacy-mode errors. */
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_) {
      /* ignore storage quota/privacy errors */
    }
  }
};

/**
 * Zero-pad a number to two digits.
 * @param {number} n numeric value
 * @returns {string}
 */
const pad = (n) => String(n).padStart(2, '0');

const T = {
  en: {
    navAir: 'Air now',
    navSafety: 'Safety',
    navPlan: 'My plan',
    navShare: 'Daily status',
    live: 'Live',
    eyebrow: 'LIVE AIR QUALITY · EVERY CITY',
    heroTitle: 'Know the air.<br><em>Protect your day.</em>',
    heroSub: 'Pick a country and a city for live air quality, safety steps, an age-wise plan and a daily status to share.',
    country: 'Country',
    city: 'City',
    myLoc: 'My location',
    pollutants: 'Pollutants',
    forecast: 'Next 24 hours',
    board: 'Live world board',
    boardHint: 'US AQI right now',
    k2: '02 / STAY SAFE',
    safetyT: 'Do this. Avoid that.',
    dos: 'Do',
    donts: 'Avoid',
    maskT: 'Mask and home air',
    k3: '03 / YOUR PLAN',
    planT: 'A day plan for your age group',
    aiK: 'AI GUIDANCE',
    repeat: 'Repeat daily',
    addAll: 'Add whole day to Google Calendar',
    k4: '04 / DAILY STATUS',
    shareT: 'Safe air. Safe earth. Go green.',
    treeT: 'Plant a tree pledge',
    plant: "Plant today's tree",
    shareH: 'Share your status',
    shareP: 'One card a day, with the date. Same card all day, a new one tomorrow.',
    share: 'Share',
    download: 'Download',
    disc: "Not a medical diagnosis. US AQI from Copernicus CAMS via Open-Meteo; not comparable with India's CPCB AQI.",
    best: 'Best time',
    updated: 'Updated',
    local: 'local',
    loading: 'Loading…',
    retry: 'Data unavailable. Tap to retry',
    planted: 'Pledge made today. Thank you!',
    seed: 'Make a pledge to grow your tree.',
    streak: 'day streak',
    nocity: 'City not found',
    typeMore: 'Type to search any city…',
    alert: '⚠ Hazardous air. Stay indoors and keep windows sealed.',
    saved: 'Saved. Attach it to your status.',
    pdfT: 'My SmogSafe plan',
    yourLoc: 'Your location',
    noLoc: 'Location unavailable',
    cal: 'Calendar',
    predT: "Today's predicted AQI for this group",
    detailBtn: 'See detailed plan',
    pdfShort: 'PDF short',
    pdfLong: 'PDF detailed',
    modalK: 'DETAILED PLAN · PREDICTED AQI',
    now: 'Now',
    bestL: 'Best time',
    worstL: 'Worst time',
    hourly: 'Hour by hour',
    sched: 'Smart schedule',
    tmr: 'tomorrow',
    stale: 'Offline: showing last saved forecast',
    nameL: 'Your name (optional)',
    thoughtL: 'Your thought (optional)',
    themeL: 'Card colour',
    nameP: 'Your name',
    thoughtP: 'Write a thoughtful line, for example: I will take the metro this week.',
    close: 'Close',
    forG: 'For'
  },
  hi: {
    navAir: 'अभी की हवा',
    navSafety: 'सुरक्षा',
    navPlan: 'मेरी योजना',
    navShare: 'रोज़ का स्टेटस',
    live: 'लाइव',
    eyebrow: 'लाइव वायु गुणवत्ता · हर शहर',
    heroTitle: 'हवा को समझें।<br><em>दिन को सुरक्षित रखें।</em>',
    heroSub: 'देश और शहर चुनें: लाइव AQI, सुरक्षा के कदम, उम्र के अनुसार योजना और शेयर करने लायक रोज़ का स्टेटस।',
    country: 'देश',
    city: 'शहर',
    myLoc: 'मेरा स्थान',
    pollutants: 'प्रदूषक',
    forecast: 'अगले 24 घंटे',
    board: 'लाइव विश्व बोर्ड',
    boardHint: 'अभी का US AQI',
    k2: '02 / सुरक्षित रहें',
    safetyT: 'यह करें। इससे बचें।',
    dos: 'करें',
    donts: 'न करें',
    maskT: 'मास्क और घर की हवा',
    k3: '03 / आपकी योजना',
    planT: 'आपकी उम्र के लिए दिन की योजना',
    aiK: 'AI सलाह',
    repeat: 'रोज़ दोहराएं',
    addAll: 'पूरा दिन Google Calendar में जोड़ें',
    k4: '04 / रोज़ का स्टेटस',
    shareT: 'साफ़ हवा। सुरक्षित धरती। हरे बनें।',
    treeT: 'पेड़ लगाने का संकल्प',
    plant: 'आज का पेड़ लगाएं',
    shareH: 'अपना स्टेटस शेयर करें',
    shareP: 'रोज़ एक कार्ड, तारीख के साथ। दिन भर वही, कल नया।',
    share: 'शेयर',
    download: 'डाउनलोड',
    disc: 'यह मेडिकल निदान नहीं है। US AQI: Copernicus CAMS (Open-Meteo); भारत के CPCB AQI से तुलना न करें।',
    best: 'सबसे अच्छा समय',
    updated: 'अपडेट',
    local: 'स्थानीय',
    loading: 'लोड हो रहा है…',
    retry: 'डेटा उपलब्ध नहीं। दोबारा कोशिश करें',
    planted: 'आज का संकल्प हो गया। धन्यवाद!',
    seed: 'पेड़ उगाने के लिए संकल्प लें।',
    streak: 'दिन की स्ट्रीक',
    nocity: 'शहर नहीं मिला',
    typeMore: 'कोई भी शहर खोजने के लिए लिखें…',
    alert: '⚠ हवा खतरनाक है। घर में रहें और खिड़कियां बंद रखें।',
    saved: 'सेव हो गया। इसे अपने स्टेटस में लगाएं।',
    pdfT: 'मेरी SmogSafe योजना',
    yourLoc: 'आपका स्थान',
    noLoc: 'स्थान उपलब्ध नहीं',
    cal: 'कैलेंडर',
    predT: 'इस समूह के लिए आज का अनुमानित AQI',
    detailBtn: 'विस्तृत योजना देखें',
    pdfShort: 'PDF संक्षिप्त',
    pdfLong: 'PDF विस्तृत',
    modalK: 'विस्तृत योजना · अनुमानित AQI',
    now: 'अभी',
    bestL: 'सबसे अच्छा समय',
    worstL: 'सबसे खराब समय',
    hourly: 'घंटे-दर-घंटे',
    sched: 'स्मार्ट शेड्यूल',
    tmr: 'कल',
    stale: 'ऑफ़लाइन: पिछला सेव किया हुआ अनुमान दिखा रहे हैं',
    nameL: 'आपका नाम (वैकल्पिक)',
    thoughtL: 'आपका विचार (वैकल्पिक)',
    themeL: 'कार्ड का रंग',
    nameP: 'आपका नाम',
    thoughtP: 'एक सोच-समझकर लिखी पंक्ति, जैसे: इस हफ़्ते मैं मेट्रो से जाऊंगा।',
    close: 'बंद करें',
    forG: 'के लिए'
  }
};

const S = {
  lang: store.get('ss_lang', 'en'),
  cardLang: null,
  country: 'IN',
  city: { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
  group: 'adults',
  air: null,
  cities: [],
  aiTok: 0,
  aiBy: {},
  theme: store.get('ss_ctheme', 'forest'),
  cname: store.get('ss_cname', ''),
  cthought: store.get('ss_cthought', ''),
  aqiColor: BG_DEFAULT_COLOR
};
S.cardLang = S.lang;

/** Look up UI copy in the active interface language. */
const t = (key) => T[S.lang][key] || key;

/** Look up copy in the share card's selected language. */
const tc = (key) => T[S.cardLang][key] || key;

const cityCache = {};
const countryCache = {};
const animTimers = {};
let lastFocusedEl = null;

/**
 * Schedule a named transition timer, canceling any pending timer for the same key.
 * @param {string} key timer identifier
 * @param {number} delayMs delay in milliseconds
 * @param {Function} fn callback to invoke
 */
function scheduleAnim(key, delayMs, fn) {
  clearTimeout(animTimers[key]);
  animTimers[key] = setTimeout(fn, delayMs);
}

/* ---------- helpers ---------- */
/**
 * Display a brief status toast message.
 * @param {string} message status text
 */
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('show'), TOAST_DURATION_MS);
}

/**
 * Map a US AQI value to its 0–5 category tier index.
 * @param {number} aqi US AQI value
 * @returns {number}
 */
function tier(aqi) {
  const idx = AQI_TIER_LIMITS.findIndex((limit) => aqi <= limit);
  return idx === -1 ? 5 : idx;
}

/** Map US AQI to a 3-tier safety level (0: low, 1: moderate, 2: high). */
const safetyLevel = (aqi) => (aqi <= AQI_SAFETY_CUTOFFS[0] ? 0 : aqi <= AQI_SAFETY_CUTOFFS[1] ? 1 : 2);

/** Return the active UI theme mode ('light' or 'dark'). */
const themeMode = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

/** Return a WCAG-AA compliant text colour for an AQI tier in the active theme. */
const aqiTextColor = (tierIdx) => (D.COLORS_TX ? D.COLORS_TX[themeMode()][tierIdx] : D.COLORS[tierIdx]);

/** Return a WCAG-AA compliant text colour for a safety zone in the active theme. */
const zoneTextColor = (zoneIdx) => (D.ZCOL_TX ? D.ZCOL_TX[themeMode()][zoneIdx] : D.ZCOL[zoneIdx]);

/**
 * Format a Date as YYYY-MM-DD in local time.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Compute integer UTC day count for deterministic daily quote rotation.
 * @param {Date} [date=new Date()]
 * @returns {number}
 */
function dayNum(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);
}

/**
 * Animate an element's numeric text from 0 to target value using cubic ease-out.
 * @param {Element} node target element
 * @param {number} to destination integer
 * @param {number} [ms=COUNTUP_DURATION_MS] duration in milliseconds
 */
function countUp(node, to, ms = COUNTUP_DURATION_MS) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    node.textContent = to;
    return;
  }
  const start = performance.now();
  (function tick(now) {
    const progress = Math.min(1, (now - start) / ms);
    node.textContent = Math.round(to * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(tick);
  })(start);
}

/** Create an Intl.DisplayNames formatter for region codes. */
const regionNames = (lang) => new Intl.DisplayNames([lang === 'hi' ? 'hi' : 'en'], { type: 'region' });

/**
 * Return the memoized, locale-sorted list of countries for a language.
 * @param {string} [lang=S.lang] language code ('en' or 'hi')
 * @returns {Array<{code:string, en:string, label:string}>}
 */
function countries(lang = S.lang) {
  if (countryCache[lang]) return countryCache[lang];
  const enNames = regionNames('en');
  const curNames = lang === 'en' ? enNames : regionNames(lang);
  countryCache[lang] = D.ISO.map((code) => ({
    code,
    en: D.EN_NAME[code] || enNames.of(code),
    label: curNames.of(code)
  })).sort((a, b) => a.label.localeCompare(b.label, lang));
  return countryCache[lang];
}

/**
 * Look up a single country entry by ISO-3166 alpha-2 code.
 * @param {string} code two-letter country code
 * @param {string} [lang=S.lang] language code
 * @returns {{code:string, en:string, label:string}}
 */
function countryEntry(code, lang = S.lang) {
  return countries(lang).find((c) => c.code === code) || { code, en: code, label: code };
}

/**
 * Format today's date in full locale form.
 * @param {string} [lang=S.lang] language code
 * @returns {string}
 */
function formatFullDate(lang = S.lang) {
  return new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'full' });
}

/**
 * Fetch JSON with an AbortController timeout.
 * @param {string} url endpoint URL
 * @param {number} [ms=FETCH_TIMEOUT_MS] timeout in milliseconds
 * @returns {Promise<any>}
 */
async function fetchJson(url, ms = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- i18n ---------- */
let i18nNodes = null;
let phNodes = null;

/** Apply current interface language translations to cached DOM nodes. */
function applyI18n() {
  if (!i18nNodes) i18nNodes = [...document.querySelectorAll('[data-i18n]')];
  if (!phNodes) phNodes = [...document.querySelectorAll('[data-ph]')];
  document.documentElement.lang = S.lang;
  i18nNodes.forEach((node) => {
    const text = t(node.dataset.i18n);
    if (text.includes('<')) node.innerHTML = text;
    else node.textContent = text;
  });
  phNodes.forEach((node) => {
    node.placeholder = t(node.dataset.ph);
  });
  const spans = $('#langBtn').children;
  spans[0].classList.toggle('on', S.lang === 'en');
  spans[1].classList.toggle('on', S.lang === 'hi');
  $('#cardLang').textContent = S.cardLang.toUpperCase();
  $('#cardLang').setAttribute('aria-pressed', String(S.cardLang === 'hi'));
}

/* ---------- combobox ---------- */
/**
 * Initialize an accessible ARIA combobox with optional async search.
 * @param {Element} root container element with input and .list
 * @param {Function} getItems returns { items, hint, search } for a query string
 * @param {Function} onPick callback invoked with the chosen item
 * @returns {HTMLInputElement}
 */
function makeCombo(root, getItems, onPick) {
  const input = $('input', root);
  const list = $('.list', root);
  let items = [];
  let activeIdx = -1;
  let tok = 0;
  let timer;

  const setActive = (idx) => {
    const options = [...list.querySelectorAll('li[role="option"]')];
    activeIdx = idx;
    options.forEach((li, i) => {
      const isAct = i === activeIdx;
      li.classList.toggle('act', isAct);
      li.setAttribute('aria-selected', String(isAct));
    });
    if (activeIdx >= 0 && options[activeIdx]) {
      input.setAttribute('aria-activedescendant', options[activeIdx].id);
      options[activeIdx].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const open = () => {
    root.classList.add('open');
    input.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    root.classList.remove('open');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  };

  function paint(extra) {
    list.innerHTML = '';
    activeIdx = -1;
    input.removeAttribute('aria-activedescendant');
    const frag = document.createDocumentFragment();
    items.forEach((item, i) => {
      const li = el('li');
      li.id = `${list.id}-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.textContent = item.label;
      li.onmousedown = (e) => {
        e.preventDefault();
        pick(i);
      };
      frag.appendChild(li);
    });
    if (extra) {
      const hint = el('li', 'hint');
      hint.setAttribute('role', 'presentation');
      hint.textContent = extra;
      frag.appendChild(hint);
    }
    if (!items.length && !extra) {
      const empty = el('li', 'hint');
      empty.setAttribute('role', 'presentation');
      empty.textContent = '—';
      frag.appendChild(empty);
    }
    list.appendChild(frag);
  }

  async function refresh(showAll) {
    const query = showAll ? '' : input.value.trim().toLowerCase();
    const currentTok = ++tok;
    const base = getItems(query);
    items = base.items;
    paint(base.hint);
    if (base.search && query.length >= 2) {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const more = await base.search(query);
        if (currentTok !== tok) return;
        const seen = new Set(items.map((item) => item.label.toLowerCase()));
        items = items.concat(more.filter((item) => !seen.has(item.label.toLowerCase())));
        paint();
      }, COMBO_DEBOUNCE_MS);
    }
  }

  function pick(idx) {
    const item = items[idx];
    if (!item) return;
    input.value = item.label;
    close();
    input.blur();
    onPick(item);
  }

  input.addEventListener('focus', () => {
    input.select();
    open();
    refresh(true);
  });
  input.addEventListener('input', () => {
    open();
    refresh(false);
  });
  input.addEventListener('blur', () =>
    setTimeout(() => {
      close();
      root.dispatchEvent(new Event('restore'));
    }, COMBO_BLUR_DELAY_MS)
  );
  input.addEventListener('keydown', (e) => {
    const options = [...list.querySelectorAll('li[role="option"]')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!root.classList.contains('open')) {
        open();
        refresh(false);
        return;
      }
      if (!options.length) return;
      const next = (activeIdx + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      setActive(next);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(activeIdx >= 0 ? activeIdx : 0);
    } else if (e.key === 'Escape') {
      close();
      input.blur();
    }
  });
  return input;
}

/* ---------- cities ---------- */
/**
 * Geocode a city name using Open-Meteo's geocoding API.
 * @param {string} query city search query
 * @param {string} [code] optional ISO-3166 country code filter
 * @returns {Promise<Array<object>>}
 */
async function geocode(query, code) {
  const params = new URLSearchParams({ name: query, count: '8', language: 'en', format: 'json' });
  if (code) params.set('countryCode', code);
  const data = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  return data.results || [];
}

/**
 * Load and cache city names for a country code (with offline fallback lists).
 * @param {string} code ISO-3166 country code
 * @returns {Promise<string[]>}
 */
async function loadCities(code) {
  if (cityCache[code]) return cityCache[code];
  const base = code === 'IN' ? Object.keys(D.IN_CITIES) : (D.FALLBACK[code] || []).slice();
  const capital = code === 'IN' ? null : D.CAPITAL[code];
  if (capital && !base.some((c) => String(c).toLowerCase() === capital.toLowerCase())) base.unshift(capital);
  cityCache[code] = base;
  if (S.country === code) S.cities = base;
  try {
    const name = countryEntry(code, 'en').en;
    const response = await fetch('https://countriesnow.space/api/v0.1/countries/cities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ country: name })
    });
    const json = await response.json();
    if (Array.isArray(json.data) && json.data.length) {
      const seen = new Set(base.map((c) => c.toLowerCase()));
      const extra = json.data
        .filter((c) => !seen.has(String(c).toLowerCase()))
        .sort((a, b) => a.localeCompare(b));
      cityCache[code] = base.concat(extra);
    }
  } catch (_) {
    /* keep fallback city list */
  }
  if (S.country === code) S.cities = cityCache[code];
  return cityCache[code];
}

/**
 * Select a city by name (geocoding coordinates if omitted) and load air quality.
 * @param {string} name city display name
 * @param {number} [lat] latitude
 * @param {number} [lon] longitude
 */
async function chooseCity(name, lat, lon) {
  if (lat === undefined) {
    if (S.country === 'IN' && D.IN_CITIES[name]) [lat, lon] = D.IN_CITIES[name];
    else {
      try {
        const results = await geocode(name, S.country);
        if (results[0]) {
          lat = results[0].latitude;
          lon = results[0].longitude;
        }
      } catch (_) {
        /* handled below */
      }
    }
  }
  if (lat === undefined) {
    toast(t('nocity'));
    $('#cityIn').value = S.city.name;
    return;
  }
  S.city = { name, lat, lon };
  store.set('ss_loc', JSON.stringify({ c: S.country, n: name, lat, lon }));
  $('#cityIn').value = name;
  loadAir();
}

/**
 * Switch the active country and optionally select its default city.
 * @param {string} code ISO-3166 country code
 * @param {boolean} [keepCity=false] preserve current city instead of resetting
 */
async function chooseCountry(code, keepCity) {
  S.country = code;
  $('#countryIn').value = countryEntry(code).label;
  const list = await loadCities(code);
  S.cities = list;
  if (!keepCity) {
    const fallbackFirst = (D.FALLBACK[code] || list.slice().sort())[0];
    const first = code === 'IN' ? 'Mumbai' : D.CAPITAL[code] || fallbackFirst;
    if (!first) {
      $('#cityIn').value = '';
      $('#cityIn').focus();
      return;
    }
    await chooseCity(first);
    if (code !== 'IN' && S.city.name !== first && fallbackFirst) await chooseCity(fallbackFirst);
  }
}

/* ---------- air data ---------- */
/** Read and parse a JSON entry from localStorage. */
const readJson = (key) => {
  try {
    return JSON.parse(store.get(key, 'null'));
  } catch (_) {
    return null;
  }
};

/** Escape HTML special characters before template interpolation. */
const escapeHtml = (value) =>
  String(value === undefined || value === null ? '' : value).replace(
    /[&<>"]/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]
  );

/**
 * Return current local YYYY-MM-DDTHH:MM string in a target IANA timezone.
 * @param {string} tz IANA timezone identifier
 * @returns {string}
 */
function cityNow(tz) {
  try {
    return new Date().toLocaleString('sv-SE', { timeZone: tz }).replace(' ', 'T');
  } catch (_) {
    return new Date().toISOString().slice(0, 16);
  }
}

/**
 * Normalize raw Open-Meteo air-quality and weather payloads into `S.air`.
 * @param {object} airData Open-Meteo air-quality JSON
 * @param {object|null} weatherData Open-Meteo weather JSON
 * @param {boolean} isFresh true for live network responses, false for cached entries
 */
function buildAir(airData, weatherData, isFresh) {
  const cur = airData.current;
  const hourlyTime = airData.hourly.time;
  const hourlyAqi = airData.hourly.us_aqi;
  const tz = airData.timezone;
  const hmap = {};
  hourlyTime.forEach((ts, idx) => {
    if (hourlyAqi[idx] !== null && hourlyAqi[idx] !== undefined) hmap[ts] = hourlyAqi[idx];
  });
  const nowStr = isFresh ? cur.time : cityNow(tz);
  const nowHour = nowStr.slice(0, 13);
  let i0 = hourlyTime.findIndex((ts) => ts.slice(0, 13) >= nowHour);
  if (i0 < 0) i0 = 0;
  const hours = hourlyTime
    .slice(i0, i0 + 24)
    .map((time, k) => ({ time, aqi: hourlyAqi[i0 + k] }))
    .filter((entry) => entry.aqi !== null && entry.aqi !== undefined);
  const rawAqi =
    isFresh && cur.us_aqi !== null && cur.us_aqi !== undefined
      ? cur.us_aqi
      : hmap[nowHour + ':00'] !== undefined
        ? hmap[nowHour + ':00']
        : cur.us_aqi;
  const aqi = Math.round(rawAqi);
  if (!Number.isFinite(aqi) || !hours.length) throw new Error('no aqi');
  const daytime = hours.filter((entry) => {
    const hh = +entry.time.slice(11, 13);
    return hh >= 5 && hh <= 21;
  });
  const pool = daytime.length ? daytime : hours;
  const best = pool.reduce((min, entry) => (entry.aqi < min.aqi ? entry : min), pool[0]);
  const peak = hours.reduce((max, entry) => (entry.aqi > max.aqi ? entry : max), hours[0]);
  S.air = {
    aqi,
    pols: {
      pm25: cur.pm2_5,
      pm10: cur.pm10,
      no2: cur.nitrogen_dioxide,
      o3: cur.ozone,
      so2: cur.sulphur_dioxide,
      co: cur.carbon_monoxide
    },
    temp: weatherData && weatherData.current ? weatherData.current.temperature_2m : null,
    time: nowStr,
    nowStr,
    tz,
    hours,
    best,
    peak,
    hmap
  };
}

/**
 * Load air quality for `S.city`, using daily cache unless forced and falling back offline.
 * @param {boolean} [force=false] bypass today's cached reading
 */
async function loadAir(force) {
  const { lat, lon } = S.city;
  const currentTok = ++loadAir.tk;
  const id = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const key = `ss_air_${id}_${dayKey()}`;
  const lastKey = `ss_air_last_${id}`;
  const done = () => {
    $('#liveLabel').textContent = t('live');
    renderAll(true);
    loadAi();
  };
  const cached = force ? null : readJson(key);
  if (cached) {
    try {
      buildAir(cached.a, cached.w, false);
      done();
      return;
    } catch (_) {
      /* refetch */
    }
  }
  $('#liveLabel').textContent = t('loading');
  try {
    const query = `latitude=${lat}&longitude=${lon}&timezone=auto`;
    const [airData, weatherData] = await Promise.all([
      fetchJson(
        `https://air-quality-api.open-meteo.com/v1/air-quality?${query}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&hourly=us_aqi&forecast_days=2`
      ),
      fetchJson(`https://api.open-meteo.com/v1/forecast?${query}&current=temperature_2m`).catch(() => null)
    ]);
    if (currentTok !== loadAir.tk) return;
    buildAir(airData, weatherData, true);
    const pack = JSON.stringify({ a: airData, w: weatherData });
    store.set(key, pack);
    store.set(lastKey, pack);
    try {
      const today = dayKey();
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('ss_air_') && !k.startsWith('ss_air_last_') && !k.endsWith(today)) {
          localStorage.removeItem(k);
        }
      });
    } catch (_) {
      /* ignore */
    }
    done();
  } catch (_) {
    if (currentTok !== loadAir.tk) return;
    const last = readJson(lastKey);
    if (last) {
      try {
        buildAir(last.a, last.w, false);
        toast(t('stale'));
        done();
        return;
      } catch (_) {
        /* fall through */
      }
    }
    $('#liveLabel').textContent = t('retry');
    toast(t('retry'));
  }
}
loadAir.tk = 0;

/** Fetch and render the live comparison board for major world cities. */
async function loadBoard() {
  try {
    const data = await fetchJson(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${D.BOARD.map((b) => b[1])}&longitude=${D.BOARD.map((b) => b[2])}&current=us_aqi`
    );
    const list = Array.isArray(data) ? data : [data];
    const rows = list
      .map((entry, idx) => ({ name: D.BOARD[idx][0], aqi: Math.round(entry.current.us_aqi) }))
      .filter((row) => Number.isFinite(row.aqi))
      .sort((a, b) => b.aqi - a.aqi);
    const box = $('#board');
    box.innerHTML = '';
    const frag = document.createDocumentFragment();
    const barsToAnimate = [];
    rows.forEach((row) => {
      const item = el(
        'div',
        'brow',
        `<span>${escapeHtml(row.name)}</span><i><s style="background:${D.COLORS[tier(row.aqi)]}"></s></i><b>${row.aqi}</b>`
      );
      barsToAnimate.push([$('s', item), Math.max(4, Math.min(100, (row.aqi / AQI_MAX_SCALE) * 100)) + '%']);
      frag.appendChild(item);
    });
    box.appendChild(frag);
    scheduleAnim('board', 200, () => {
      barsToAnimate.forEach(([bar, width]) => {
        bar.style.width = width;
      });
    });
  } catch (_) {
    $('#board').innerHTML = '';
  }
}

/* ---------- India CPCB AQI, computed from the same CAMS concentrations ---------- */
/** Render the approximate India CPCB AQI note when an Indian city is active. */
function renderCpcbNote() {
  const note = $('#cpcbNote');
  if (!note) return;
  const cpcb = S.country === 'IN' && S.air ? CPCB.aqi(S.air.pols) : null;
  note.hidden = !cpcb;
  note.textContent = cpcb
    ? S.lang === 'hi'
      ? `भारत CPCB स्केल ≈ ${cpcb.aqi} · उन्हीं CAMS मानों से गणना`
      : `India CPCB scale ≈ ${cpcb.aqi} · computed from the same CAMS values`
    : '';
}

/* ---------- render ---------- */
/** Synchronize CSS custom properties for the active AQI tier and UI theme. */
function syncThemeColors() {
  if (!S.air) return;
  const k = tier(S.air.aqi);
  S.aqiColor = D.COLORS[k];
  document.documentElement.style.setProperty('--aqi', S.aqiColor);
  document.documentElement.style.setProperty('--aqi-tx', aqiTextColor(k));
}

/**
 * Render all air-quality, safety, plan, card, and pledge sections.
 * @param {boolean} anim true on fresh data load, false on language relabel
 */
function renderAll(anim) {
  if (!S.air) return;
  renderGauge(anim);
  if (anim) {
    renderPols();
    renderBars();
  } else {
    updateForecastMeta();
  }
  renderSafety();
  renderPlan();
  drawCard();
  renderTree();
}

/**
 * Render the hero AQI gauge, category, metadata, alert bar, and CPCB note.
 * @param {boolean} anim animate gauge sweep and count-up
 */
function renderGauge(anim) {
  const A = S.air;
  const k = tier(A.aqi);
  syncThemeColors();
  $('#placeLbl').textContent =
    `${S.city.name}${S.country ? ', ' + countryEntry(S.country).label : ''}`.toUpperCase();
  $('#aqiCat').textContent = D.CAT[S.lang][k];
  $('#aqiMsg').textContent = D.MSG[S.lang][k];
  $('#tempLbl').textContent = A.temp !== null ? `🌡 ${Math.round(A.temp)}°C` : '';
  $('#timeLbl').textContent = `⟳ ${t('updated')} ${A.time.slice(11, 16)} ${t('local')}`;
  const arc = $('#arc');
  const dashOffset = 100 - (Math.min(A.aqi, AQI_MAX_SCALE) / AQI_MAX_SCALE) * 100;
  if (anim) {
    arc.style.strokeDashoffset = 100;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        arc.style.strokeDashoffset = dashOffset;
      })
    );
    countUp($('#aqiNum'), A.aqi);
  } else {
    arc.style.strokeDashoffset = dashOffset;
    $('#aqiNum').textContent = A.aqi;
  }
  const bar = $('#alertBar');
  bar.hidden = A.aqi < AQI_ALERT_THRESHOLD;
  bar.textContent = t('alert');
  renderCpcbNote();
}

/** Render the six pollutant tiles with animated relative meters. */
function renderPols() {
  const defs = [
    ['pm25', 'PM2.5', 75],
    ['pm10', 'PM10', 150],
    ['no2', 'NO₂', 200],
    ['o3', 'O₃', 180],
    ['so2', 'SO₂', 100],
    ['co', 'CO', 10000]
  ];
  const box = $('#pols');
  box.innerHTML = '';
  const frag = document.createDocumentFragment();
  const meters = [];
  defs.forEach(([key, label, max]) => {
    const val = S.air.pols[key];
    const ratio = val === null || val === undefined ? 0 : val / max;
    const card = el(
      'div',
      'pol',
      `<small>${label}</small><b>${val === null || val === undefined ? '—' : Math.round(val)}</b><i><s style="background:${D.COLORS[Math.min(5, Math.floor(ratio * 4))]}"></s></i>`
    );
    meters.push([$('s', card), Math.max(4, Math.min(100, ratio * 100)) + '%']);
    frag.appendChild(card);
  });
  box.appendChild(frag);
  scheduleAnim('pols', 250, () => {
    meters.forEach(([meter, width]) => {
      meter.style.width = width;
    });
  });
}

/** Update best-hour chip and accessible description for the 24-hour chart. */
function updateForecastMeta() {
  if (!S.air) return;
  const best = S.air.best;
  const peak = S.air.peak;
  $('#bestChip').textContent = `★ ${t('best')}: ${best.time.slice(11, 16)} · AQI ${best.aqi}`;
  $('#bars').setAttribute(
    'aria-label',
    `${t('forecast')}. ${t('bestL')}: ${best.time.slice(11, 16)} AQI ${best.aqi}. ${t('worstL')}: ${peak.time.slice(11, 16)} AQI ${peak.aqi}.`
  );
}

/** Render the 24-hour forecast bar chart. */
function renderBars() {
  const box = $('#bars');
  box.innerHTML = '';
  const best = S.air.best;
  const frag = document.createDocumentFragment();
  const cols = [];
  S.air.hours.forEach((hour, idx) => {
    const bar = el(
      'div',
      'bar' + (hour === best ? ' best' : ''),
      `<s style="background:${D.COLORS[tier(hour.aqi)]};--d:${idx * 25}ms" title="${hour.time.slice(11, 16)} · AQI ${hour.aqi}"></s><em>${hour.time.slice(11, 13)}</em>`
    );
    cols.push([$('s', bar), Math.max(6, Math.min(100, (hour.aqi / AQI_MAX_SCALE) * 100)) + '%']);
    frag.appendChild(bar);
  });
  box.appendChild(frag);
  scheduleAnim('bars', 120, () => {
    cols.forEach(([col, height]) => {
      col.style.height = height;
    });
  });
  updateForecastMeta();
}

/**
 * Compute Do and Avoid bullet lists for a given age/care group and language.
 * @param {string} groupId age/care group key
 * @param {string} lang language code
 * @returns {{dos:string[], donts:string[]}}
 */
function safetyLists(groupId, lang) {
  const level = safetyLevel(S.air.aqi);
  let dominantPollutant = null;
  let topRatio = 1;
  Object.keys(D.POLL).forEach((key) => {
    const val = S.air.pols[key];
    if (val === null || val === undefined) return;
    const ratio = val / D.POLL[key].th;
    if (ratio > topRatio) {
      topRatio = ratio;
      dominantPollutant = key;
    }
  });
  return {
    dos: D.DO[lang][level].concat(D.DOG[groupId][lang], dominantPollutant ? [D.POLL[dominantPollutant][lang]] : []),
    donts: D.DONT[lang][level].concat(D.DONTG[groupId][lang])
  };
}

/** Populate the Do, Avoid, and Mask guidance lists. */
function renderSafety() {
  const lists = safetyLists(S.group, S.lang);
  const fill = (selector, items) => {
    const ul = $(selector);
    ul.innerHTML = '';
    const frag = document.createDocumentFragment();
    items.forEach((text, idx) => {
      const li = el('li');
      li.textContent = text;
      li.style.animation = `up .5s ${idx * 80}ms both`;
      frag.appendChild(li);
    });
    ul.appendChild(frag);
  };
  fill('#doList', lists.dos);
  fill('#dontList', lists.donts);
  fill('#maskList', D.MASK[S.lang]);
}

/* ---------- plan ---------- */
/**
 * Resolve YYYYMMDD calendar date string for a plan slot (advancing to tomorrow if passed).
 * @param {{hh:number, mm:number, date:string|null}} item plan slot
 * @returns {string}
 */
function dateFor(item) {
  if (item.date) return item.date.replace(/-/g, '');
  const now = new Date();
  const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), item.hh, item.mm);
  if (dt < now) dt.setDate(dt.getDate() + 1);
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}`;
}

/**
 * Compute start/end calendar timestamps and description for a plan slot.
 * @param {{hh:number, mm:number, date:string|null, text:string, tip:string}} item plan slot
 * @param {number} durationMinutes event duration
 * @returns {{startStr:string, endStr:string, details:string}}
 */
function eventWindow(item, durationMinutes) {
  const ds = dateFor(item);
  const startStr = `${ds}T${pad(item.hh)}${pad(item.mm)}00`;
  const totalEndMinutes = item.hh * 60 + item.mm + durationMinutes;
  let endDs = ds;
  if (totalEndMinutes >= MINUTES_PER_DAY) {
    const next = new Date(Number(ds.slice(0, 4)), Number(ds.slice(4, 6)) - 1, Number(ds.slice(6, 8)) + 1);
    endDs = `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`;
  }
  const wrapped = totalEndMinutes % MINUTES_PER_DAY;
  const endStr = `${endDs}T${pad(Math.floor(wrapped / 60))}${pad(wrapped % 60)}00`;
  const details = item.text + (item.tip ? '\n' + item.tip : '');
  return { startStr, endStr, details };
}

/** Build a calendar event title for a plan slot. */
function eventTitle(item) {
  return `SmogSafe · ${item.title} — ${S.city.name} AQI ${S.air.aqi}`;
}

/**
 * Construct a Google Calendar template URL for one slot or the whole day.
 * @param {object} item starting plan slot
 * @param {boolean} [wholeDay=false] whether to include all slots in details
 * @returns {string}
 */
function gcalUrl(item, wholeDay) {
  const win = eventWindow(item, wholeDay ? 30 : 20);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: wholeDay ? `SmogSafe · ${groupLabel(S.group)} — ${S.city.name} AQI ${S.air.aqi}` : eventTitle(item),
    dates: `${win.startStr}/${win.endStr}`,
    details: wholeDay ? planItems().map((x) => `${x.time} ${x.title}: ${x.text}`).join('\n') : win.details,
    ctz: item.tz || Intl.DateTimeFormat().resolvedOptions().timeZone
  });
  if ($('#repeatChk').checked) params.set('recur', 'RRULE:FREQ=DAILY');
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Escape special characters for RFC 5545 iCalendar fields. */
const escapeIcs = (str) =>
  String(str).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

/**
 * Generate an iCalendar (.ics) string for a list of plan slots.
 * @param {Array<object>} list plan slots
 * @returns {string}
 */
function icsFor(list) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const rrule = $('#repeatChk').checked ? 'RRULE:FREQ=DAILY\r\n' : '';
  const events = list
    .map((item, idx) => {
      const win = eventWindow(item, 20);
      return `BEGIN:VEVENT\r\nUID:ss-${Date.now()}-${idx}@smogsafe\r\nDTSTAMP:${stamp}\r\nDTSTART:${win.startStr}\r\nDTEND:${win.endStr}\r\nSUMMARY:${escapeIcs(eventTitle(item))}\r\nDESCRIPTION:${escapeIcs(win.details)}\r\n${rrule}BEGIN:VALARM\r\nTRIGGER:-PT10M\r\nACTION:DISPLAY\r\nDESCRIPTION:${escapeIcs(item.title)}\r\nEND:VALARM\r\nEND:VEVENT\r\n`;
    })
    .join('');
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SmogSafe//EN\r\n${events}END:VCALENDAR\r\n`;
}

/**
 * Trigger a browser file download for a Blob and revoke the object URL afterwards.
 * @param {string} filename download filename
 * @param {Blob} blob file contents
 */
function saveBlob(filename, blob) {
  const link = el('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(link.href);
    link.remove();
  }, BLOB_REVOKE_MS);
}

/**
 * Download an .ics calendar file for the supplied plan slots.
 * @param {Array<object>} list plan slots
 * @param {string} filename output file name
 */
function downloadIcs(list, filename) {
  saveBlob(filename, new Blob([icsFor(list)], { type: 'text/calendar' }));
  toast('✓ .ics');
}

/** Map an AQI value and care group to zone index (0: safe, 1: careful, 2: avoid). */
const zoneOf = (aqi, groupId) => {
  const th = D.TH[groupId];
  return aqi <= th[0] ? 0 : aqi <= th[1] ? 1 : 2;
};

/**
 * Estimate AQI for a target hour using a 3-hour centered average from hourly forecast.
 * @param {string} dateStr YYYY-MM-DD
 * @param {number} hh hour of day (0–23)
 * @returns {number}
 */
function predAt(dateStr, hh) {
  const vals = [hh - 1, hh, hh + 1]
    .filter((x) => x >= 0 && x <= 23)
    .map((x) => S.air.hmap[`${dateStr}T${pad(x)}:00`])
    .filter((x) => Number.isFinite(x));
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : S.air.aqi;
}

/**
 * Build the chronologically sorted 6-slot daily plan for a language.
 * @param {string} [lang=S.lang] language code
 * @returns {Array<object>}
 */
function planItems(lang = S.lang) {
  const A = S.air;
  const g = S.group;
  const texts = D.PLAN[g][lang];
  const out = D.SLOTS.map((slot, idx) => {
    let hh;
    let mm = 0;
    let date = null;
    let tz = null;
    if (slot[0] === 'BEST') {
      hh = +A.best.time.slice(11, 13);
      date = A.best.time.slice(0, 10);
      tz = A.tz;
    } else {
      [hh, mm] = slot[0].split(':').map(Number);
    }
    const base = { hh, mm, date, tz };
    const ds = dateFor(base);
    const dash = `${ds.slice(0, 4)}-${ds.slice(4, 6)}-${ds.slice(6)}`;
    const aqi = idx === 1 ? A.best.aqi : predAt(dash, hh);
    const zone = zoneOf(aqi, g);
    return {
      ...base,
      time: `${pad(hh)}:${pad(mm)}`,
      title: lang === 'hi' ? slot[2] : slot[1],
      text: D.SLOTZ[lang][idx][zone],
      tip: idx === 1 && zone === 2 ? '' : texts[idx],
      aqi,
      zone,
      tmr: dash !== A.nowStr.slice(0, 10) && idx !== 1
    };
  });
  return out.sort((a, b) => (dateFor(a) + a.time).localeCompare(dateFor(b) + b.time));
}

/**
 * Merge consecutive daytime hours sharing the same safety zone into schedule blocks.
 * @param {string} groupId age/care group key
 * @param {string} lang language code
 * @returns {Array<object>}
 */
function blocks(groupId, lang) {
  const A = S.air;
  let d = A.nowStr.slice(0, 10);
  let h0 = Math.max(+A.nowStr.slice(11, 13), 5);
  if (h0 > 22) {
    const next = new Date(d + 'T12:00:00Z');
    next.setUTCDate(next.getUTCDate() + 1);
    d = next.toISOString().slice(0, 10);
    h0 = 5;
  }
  const out = [];
  for (let hour = h0; hour <= 22; hour++) {
    const val = A.hmap[`${d}T${pad(hour)}:00`];
    if (!Number.isFinite(val)) continue;
    const zone = zoneOf(val, groupId);
    const last = out[out.length - 1];
    if (last && last.zone === zone && last.to === hour) {
      last.to = hour + 1;
      last.min = Math.min(last.min, val);
      last.max = Math.max(last.max, val);
    } else {
      out.push({ from: hour, to: hour + 1, zone, min: val, max: val });
    }
  }
  return out.map((b) => ({ ...b, text: D.BLOCK[groupId][lang][b.zone] }));
}

/**
 * Render HTML for the 24-hour safety-zone heatmap strip and legend.
 * @param {string} groupId age/care group key
 * @returns {string}
 */
function heatHtml(groupId) {
  return `<div class="heat">${S.air.hours.map((x, i) => `<div><i style="background:${D.ZCOL[zoneOf(x.aqi, groupId)]};animation-delay:${i * 25}ms" title="${x.time.slice(11, 16)} · AQI ${x.aqi}"></i><em>${i % 3 === 0 ? x.time.slice(11, 13) : ''}</em></div>`).join('')}</div><div class="legend">${[0, 1, 2].map((z) => `<span><i style="background:${D.ZCOL[z]}"></i>${D.ZONE[S.lang][z]}</span>`).join('')}</div>`;
}

/** Return the `D.GROUPS` entry for an age/care group ID. */
const groupEntry = (groupId) => D.GROUPS.find((x) => x[0] === groupId) || D.GROUPS[2];

/** Return the localized display label for an age/care group ID. */
const groupLabel = (groupId, lang = S.lang) => {
  const entry = groupEntry(groupId);
  return lang === 'hi' ? entry[4] : entry[3];
};

/**
 * Switch the active age/care group and refresh dependent sections.
 * @param {string} groupId age/care group key
 */
function selectGroup(groupId) {
  S.group = groupId;
  store.set('ss_group', groupId);
  syncTabs();
  if (S.air) {
    renderSafety();
    renderPlan();
    loadAi();
    if ($('#modal').classList.contains('open')) renderModal();
  }
}

/** Build the two synchronized age-group tablists once with keyboard navigation. */
function initTabs() {
  ['#tabs', '#tabs2'].forEach((selector) => {
    const box = $(selector);
    box.innerHTML = '';
    const frag = document.createDocumentFragment();
    D.GROUPS.forEach((group, idx) => {
      const btn = el('button', 'tab');
      btn.type = 'button';
      btn.dataset.group = group[0];
      btn.setAttribute('role', 'tab');
      btn.textContent = `${group[2]} ${S.lang === 'hi' ? group[4] : group[3]}`;
      btn.onclick = () => selectGroup(group[0]);
      btn.onkeydown = (e) => {
        const tabs = [...box.querySelectorAll('[role="tab"]')];
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          tabs[nextIdx].focus();
          selectGroup(D.GROUPS[nextIdx][0]);
        }
      };
      frag.appendChild(btn);
    });
    box.appendChild(frag);
  });
  syncTabs(true);
}

/**
 * Update selected state, roving tabindex, and optional localized labels on tab buttons.
 * @param {boolean} [relabelText=false] refresh button text in active language
 */
function syncTabs(relabelText) {
  ['#tabs', '#tabs2'].forEach((selector) => {
    const buttons = $(selector).querySelectorAll('[role="tab"]');
    buttons.forEach((btn) => {
      const groupId = btn.dataset.group;
      const isSelected = groupId === S.group;
      btn.classList.toggle('on', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (relabelText) {
        const entry = groupEntry(groupId);
        btn.textContent = `${entry[2]} ${S.lang === 'hi' ? entry[4] : entry[3]}`;
      }
    });
  });
}

/** Render the predicted heatmap strip and 6-slot daily plan timeline. */
function renderPlan() {
  if (!S.air) return;
  const A = S.air;
  const g = S.group;
  const box = $('#timeline');
  box.innerHTML = '';
  $('#predStrip').innerHTML =
    `<div class="pred-h"><b>${t('predT')}</b><span>★ ${A.best.time.slice(11, 16)} · AQI ${A.best.aqi} &nbsp; ▲ ${A.peak.time.slice(11, 16)} · AQI ${A.peak.aqi}</span></div>${heatHtml(g)}`;
  const frag = document.createDocumentFragment();
  const rowsToReveal = [];
  planItems().forEach((item, idx) => {
    const row = el(
      'div',
      'tl',
      `<time>${item.time}</time><div><h3>${escapeHtml(item.title)} <span class="zchip" style="--z:${D.ZCOL[item.zone]};--z-tx:${zoneTextColor(item.zone)}">AQI ${item.aqi} · ${D.ZONE[S.lang][item.zone]}</span>${item.tmr ? ` <span class="zchip">${t('tmr')}</span>` : ''}</h3><p>${escapeHtml(item.text)}</p>${item.tip ? `<p class="tip">${escapeHtml(item.tip)}</p>` : ''}</div><div class="btns"></div>`
    );
    const gb = el('button', 'btn', `<span aria-hidden="true">📅</span> ${t('cal')}`);
    gb.type = 'button';
    gb.onclick = () => {
      window.open(gcalUrl(item), '_blank', 'noopener');
      gb.classList.add('done', 'pop');
      gb.textContent = '✓ ' + t('cal');
    };
    const cb = el('button', 'btn ghost', '.ics');
    cb.type = 'button';
    cb.setAttribute('aria-label', `${t('cal')} .ics · ${item.title}`);
    cb.onclick = () => downloadIcs([item], `smogsafe-${idx + 1}.ics`);
    $('.btns', row).append(gb, cb);
    frag.appendChild(row);
    rowsToReveal.push(row);
  });
  box.appendChild(frag);
  scheduleAnim('plan', 80, () => {
    rowsToReveal.forEach((row, idx) => {
      row.style.transitionDelay = `${idx * 60}ms`;
      row.classList.add('in');
    });
  });
}

/* ---- modal ---- */
/** Render an array of strings as escaped HTML list items. */
function listHtml(arr) {
  return arr.map((x) => `<li>${escapeHtml(x)}</li>`).join('');
}

/** Populate the detailed-plan modal body for the current city and group. */
function renderModal() {
  const A = S.air;
  const g = S.group;
  const L = S.lang;
  const ai = S.aiBy[L] || localAi(L);
  const lists = safetyLists(g, L);
  const z0 = zoneOf(A.aqi, g);
  const date = formatFullDate(L);
  const bl = blocks(g, L)
    .map(
      (b) =>
        `<div class="blk" style="--z:${D.ZCOL[b.zone]}"><b>${pad(b.from)}:00 – ${pad(b.to)}:00</b><span class="zchip" style="--z:${D.ZCOL[b.zone]};--z-tx:${zoneTextColor(b.zone)}">${D.ZONE[L][b.zone]} · AQI ${b.min === b.max ? b.min : b.min + '–' + b.max}</span><p>${escapeHtml(b.text)}</p></div>`
    )
    .join('');
  const sm = planItems()
    .map(
      (it) =>
        `<div class="blk" style="--z:${D.ZCOL[it.zone]}"><b>${it.time} · ${escapeHtml(it.title)}</b><span class="zchip" style="--z:${D.ZCOL[it.zone]};--z-tx:${zoneTextColor(it.zone)}">AQI ${it.aqi}</span><p>${escapeHtml(it.text)}</p>${it.tip ? `<p class="tip">${escapeHtml(it.tip)}</p>` : ''}</div>`
    )
    .join('');
  $('#mBody').innerHTML = `<span class="kicker">${t('modalK')}</span><h2 id="modalTitle">${groupLabel(g, L)} · ${escapeHtml(S.city.name)}</h2><p class="muted">${date}</p>
  <div class="stats"><div><small>${t('now')}</small><b style="color:${zoneTextColor(z0)}">${A.aqi}</b><span>${D.ZONE[L][z0]}</span></div><div><small>${t('bestL')}</small><b>${A.best.time.slice(11, 16)}</b><span>AQI ${A.best.aqi}</span></div><div><small>${t('worstL')}</small><b>${A.peak.time.slice(11, 16)}</b><span>AQI ${A.peak.aqi}</span></div></div>
  ${heatHtml(g)}
  <div class="ai-box"><h3>${escapeHtml(ai.title)}</h3><p class="muted">${escapeHtml(ai.body)}</p>${ai.tips && ai.tips.length ? `<ul>${listHtml(ai.tips)}</ul>` : ''}</div>
  <h3 class="mh">${t('hourly')}</h3><div class="blks">${bl}</div><h3 class="mh">${t('sched')}</h3><div class="blks">${sm}</div>
  <div class="grid-2"><div class="do"><h3><span aria-hidden="true">✓</span> ${t('dos')}</h3><ul>${listHtml(lists.dos)}</ul></div><div class="dont"><h3><span aria-hidden="true">✕</span> ${t('donts')}</h3><ul>${listHtml(lists.donts)}</ul></div></div>`;
  $('#mBody').scrollTop = 0;
}

/** Open the detailed-plan modal and move keyboard focus inside it. */
function openModal() {
  if (!S.air) return;
  lastFocusedEl = document.activeElement;
  renderModal();
  const modal = $('#modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('#mClose').focus();
}

/** Close the detailed-plan modal and restore focus to its trigger element. */
function closeModal() {
  const modal = $('#modal');
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
}

/**
 * Handle Escape and Tab focus trapping while the modal dialog is open.
 * @param {KeyboardEvent} e keyboard event
 */
function trapModalFocus(e) {
  const modal = $('#modal');
  if (!modal.classList.contains('open')) return;
  if (e.key === 'Escape') {
    closeModal();
    return;
  }
  if (e.key !== 'Tab') return;
  const focusables = [
    ...modal.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ];
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/* ---- pdf (always Hindi + English) ---- */
/**
 * Render one bilingual column (English or Hindi) for printable PDF export.
 * @param {string} lang language code
 * @param {boolean} isDetailed true for detailed hourly breakdown, false for short summary
 * @returns {string}
 */
function renderPrintColumn(lang, isDetailed) {
  const A = S.air;
  const g = S.group;
  const T2 = T[lang];
  const ai = S.aiBy[lang] || localAi(lang);
  const lists = safetyLists(g, lang);
  const items = planItems(lang);
  const z0 = zoneOf(A.aqi, g);
  const date = formatFullDate(lang);
  const rows = items
    .map(
      (it) =>
        `<tr><td class="t">${it.time}</td><td><b>${escapeHtml(it.title)}</b> <span class="z" style="background:${D.ZCOL[it.zone]}">AQI ${it.aqi} · ${D.ZONE[lang][it.zone]}</span><br>${escapeHtml(it.text)}${isDetailed && it.tip ? `<br><i>${escapeHtml(it.tip)}</i>` : ''}</td></tr>`
    )
    .join('');
  const bl = isDetailed
    ? `<h3>${T2.hourly}</h3><table>${blocks(g, lang)
        .map(
          (b) =>
            `<tr><td class="t">${pad(b.from)}:00–${pad(b.to)}:00</td><td><span class="z" style="background:${D.ZCOL[b.zone]}">${D.ZONE[lang][b.zone]} · AQI ${b.min === b.max ? b.min : b.min + '–' + b.max}</span><br>${escapeHtml(b.text)}</td></tr>`
        )
        .join('')}</table>`
    : '';
  const limit = isDetailed ? 99 : 3;
  return `<div class="col"><h1>SmogSafe · ${T2.pdfT}</h1><p>${escapeHtml(S.city.name)} · ${date}<br><b>${groupLabel(g, lang)}</b> · <span class="z" style="background:${D.COLORS[tier(A.aqi)]}">AQI ${A.aqi} · ${D.CAT[lang][tier(A.aqi)]}</span> <span class="z" style="background:${D.ZCOL[z0]}">${D.ZONE[lang][z0]}</span></p>
  <p>★ ${T2.bestL}: <b>${A.best.time.slice(11, 16)}</b> (AQI ${A.best.aqi}) &nbsp; ▲ ${T2.worstL}: <b>${A.peak.time.slice(11, 16)}</b> (AQI ${A.peak.aqi})</p>
  <p class="box"><b>${escapeHtml(ai.title)}</b><br>${escapeHtml(ai.body)}</p>${isDetailed && ai.tips && ai.tips.length ? `<ul>${listHtml(ai.tips)}</ul>` : ''}
  <h3>${T2.sched}</h3><table>${rows}</table>${bl}<h3>✓ ${T2.dos}</h3><ul>${listHtml(lists.dos.slice(0, limit))}</ul><h3>✕ ${T2.donts}</h3><ul>${listHtml(lists.donts.slice(0, limit))}</ul></div>`;
}

/**
 * Print a bilingual short or detailed plan via a temporary hidden iframe.
 * @param {boolean} isDetailed true for detailed plan, false for short plan
 */
function printDoc(isDetailed) {
  if (!S.air) return;
  const css =
    '@page{margin:10mm}body{font-family:Arial,"Noto Sans Devanagari",sans-serif;color:#12332c;font-size:11px;margin:0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}h1{font-size:16px;color:#0f9d6a;margin:0 0 6px}h3{font-size:12px;margin:10px 0 4px;color:#0f9d6a}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #ddd;padding:5px 4px;vertical-align:top}td.t{width:62px;font-weight:bold;color:#0f9d6a}ul{margin:0;padding-left:16px}li{margin-bottom:2px}.z{display:inline-block;padding:1px 7px;border-radius:9px;color:#fff;font-size:10px;font-weight:bold}.box{background:#eef8f3;padding:6px 8px;border-radius:6px}.foot{margin-top:10px;color:#777;font-size:9px;text-align:center}.col{break-inside:auto}';
  const html = `<html><head><meta charset="utf-8"><title>SmogSafe ${isDetailed ? 'detailed' : 'short'} plan</title><style>${css}</style></head><body><div class="grid">${renderPrintColumn('en', isDetailed)}${renderPrintColumn('hi', isDetailed)}</div><p class="foot">${APP_CREDIT} · ${T.en.disc} / ${T.hi.disc}</p></body></html>`;
  const frame = el('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
  document.body.appendChild(frame);
  frame.contentDocument.open();
  frame.contentDocument.write(html);
  frame.contentDocument.close();
  setTimeout(() => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch (_) {
      toast(t('retry'));
    }
    setTimeout(() => frame.remove(), PRINT_CLEANUP_MS);
  }, PRINT_DELAY_MS);
}

/* ---- guidance: Gemini, cached per day; local fallback always works ---- */
/**
 * Compose deterministic local guidance when the AI endpoint is unavailable or loading.
 * @param {string} lang language code
 * @returns {{title:string, body:string, action:string, tips:string[]}}
 */
function localAi(lang) {
  const A = S.air;
  const g = S.group;
  const z = zoneOf(A.aqi, g);
  const bt = A.best.time.slice(11, 16);
  const pt = A.peak.time.slice(11, 16);
  const bz = zoneOf(A.best.aqi, g);
  const lists = safetyLists(g, lang);
  const hi = lang === 'hi';
  return {
    title: hi ? `${groupLabel(g, lang)} के लिए आज का अनुमान` : `Today's forecast for ${groupLabel(g, lang)}`,
    body: hi
      ? `अभी AQI ${A.aqi} है (${D.ZONE[lang][z]})। आज सबसे साफ़ समय ${bt} (AQI ${A.best.aqi}) और सबसे खराब ${pt} (AQI ${A.peak.aqi}) रहने का अनुमान है।`
      : `AQI is ${A.aqi} now (${D.ZONE[lang][z]}). Today the cleanest time is ${bt} (AQI ${A.best.aqi}) and the worst is ${pt} (AQI ${A.peak.aqi}).`,
    action: D.BLOCK[g][lang][z],
    tips: [`${bt}: ${D.SLOTZ[lang][1][bz]}`, lists.dos[3] || lists.dos[0], lists.dos[lists.dos.length - 1]].filter(
      Boolean
    )
  };
}

/**
 * Render an AI or fallback guidance payload into the guidance card.
 * @param {{title:string, body:string, action?:string, tips?:string[]}} ai guidance object
 */
function showAi(ai) {
  $('#aiTitle').textContent = ai.title;
  $('#aiBody').textContent = ai.body;
  $('#aiAct').textContent = ai.action || '';
  $('#aiTips').innerHTML = (ai.tips || []).map((x) => `<li>${escapeHtml(x)}</li>`).join('');
}

/** Request server-side Gemini guidance for the active city/group/language with daily caching. */
async function loadAi() {
  if (!S.air) return;
  const currentTok = ++S.aiTok;
  const card = $('#aiCard');
  const g = S.group;
  const L = S.lang;
  const id = `${S.city.lat.toFixed(2)}_${S.city.lon.toFixed(2)}`;
  const key = `ss_ai_${dayKey()}_${id}_${g}_${L}`;
  if (S.aiCtx !== id + g) {
    S.aiBy = {};
    S.aiCtx = id + g;
  }
  const finish = (ai) => {
    S.aiBy[L] = ai;
    card.classList.remove('load');
    showAi(ai);
    if ($('#modal').classList.contains('open')) renderModal();
  };
  const hit = readJson(key);
  if (hit && hit.title) {
    finish(hit);
    return;
  }
  card.classList.add('load');
  showAi(localAi(L));
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
    const A = S.air;
    const grp = groupEntry(g);
    const response = await fetch('/api/guidance', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city: S.city.name,
        country: countryEntry(S.country, 'en').en,
        aqi: A.aqi,
        pm25: A.pols.pm25,
        pm10: A.pols.pm10,
        no2: A.pols.no2,
        temperature: A.temp,
        profile: grp[1],
        language: L,
        best: A.best.time.slice(11, 16),
        bestAqi: A.best.aqi,
        peak: A.peak.time.slice(11, 16),
        peakAqi: A.peak.aqi
      })
    });
    clearTimeout(timer);
    const json = await response.json();
    if (currentTok !== S.aiTok) return;
    if (!response.ok || !json.guidance || !json.guidance.title || !json.guidance.body) {
      throw new Error('incomplete guidance');
    }
    const ai = {
      title: json.guidance.title,
      body: json.guidance.body,
      action: json.guidance.action || '',
      tips: (json.guidance.tips || []).slice(0, 3)
    };
    if (!ai.tips.length) ai.tips = localAi(L).tips;
    store.set(key, JSON.stringify(ai));
    finish(ai);
  } catch (_) {
    if (currentTok === S.aiTok) finish(localAi(L));
  }
}

/* ---------- tree + daily card ---------- */
/** Read the stored array of tree-pledge date strings (YYYY-MM-DD). */
function pledges() {
  try {
    return JSON.parse(store.get('ss_trees', '[]'));
  } catch (_) {
    return [];
  }
}

/**
 * Count consecutive tree-pledge days ending today or yesterday.
 * @param {string[]} list date keys
 * @returns {number}
 */
function streakOf(list) {
  let n = 0;
  const d = new Date();
  if (!list.includes(dayKey(d))) d.setDate(d.getDate() - 1);
  while (list.includes(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/**
 * Map total pledge days to a growth stage index (0–5).
 * @param {number} total total pledged days
 * @returns {number}
 */
function stageOf(total) {
  const idx = TREE_STAGE_DAYS.findIndex((threshold) => total >= threshold);
  return idx === -1 ? 0 : TREE_STAGE_DAYS.length - idx;
}

/**
 * Update the tree SVG growth scale, streak badge, and pledge button state.
 * @param {boolean} [grow=false] trigger pop animation on button
 */
function renderTree(grow) {
  const list = pledges();
  const stage = stageOf(list.length);
  const done = list.includes(dayKey());
  const scale = TREE_SCALES[stage];
  const g = $('#treeG');
  g.style.transform = `scale(${scale})`;
  g.classList.toggle('sway', stage > 0);
  $('#streak').textContent = `🔥 ${streakOf(list)} ${t('streak')}`;
  $('#treeMsg').textContent = `${D.TREE[S.lang][stage]} · ${done ? t('planted') : t('seed')}`;
  const btn = $('#plantBtn');
  btn.disabled = done;
  if (grow) btn.classList.add('pop');
}

/**
 * Word-wrap text (splitting long words by character) to fit within `maxWidth` pixels.
 * @param {CanvasRenderingContext2D} ctx canvas context configured with target font
 * @param {string} text input string
 * @param {number} maxWidth line width limit in pixels
 * @returns {string[]}
 */
function wrapLines(ctx, text, maxWidth) {
  const out = [];
  let line = '';
  String(text)
    .split(/\s+/)
    .forEach((word) => {
      if (!word) return;
      let parts = [word];
      if (ctx.measureText(word).width > maxWidth) {
        parts = [];
        let cur = '';
        for (const ch of word) {
          if (ctx.measureText(cur + ch).width > maxWidth) {
            parts.push(cur);
            cur = ch;
          } else {
            cur += ch;
          }
        }
        parts.push(cur);
      }
      parts.forEach((part) => {
        const candidate = line ? line + ' ' + part : part;
        if (ctx.measureText(candidate).width > maxWidth && line) {
          out.push(line);
          line = part;
        } else {
          line = candidate;
        }
      });
    });
  if (line) out.push(line);
  return out;
}

/** Build the PNG download filename for today's share card. */
function cardFileName() {
  return `smogsafe-${S.city.name.toLowerCase().replace(/\W+/g, '-')}-${dayKey()}.png`;
}

/**
 * Measure wrapped lines and compute vertical coordinates so the share card fits its content.
 * @param {CanvasRenderingContext2D} ctx 2D drawing context
 * @param {string} lang card language code
 * @param {number} dayIndex deterministic daily index
 * @returns {object}
 */
function measureCardLayout(ctx, lang, dayIndex) {
  ctx.font = `800 46px ${CARD_FONT}`;
  const motiLines = wrapLines(ctx, D.MOTI[lang][dayIndex % 12], CARD_MAX_TEXT_W).slice(0, 3);
  ctx.font = `700 36px ${CARD_FONT}`;
  const tipLines = wrapLines(ctx, D.TIP[lang][(dayIndex + 5) % 12], CARD_MAX_TEXT_W).slice(0, 2);
  let thoughtLines = [];
  if (S.cthought) {
    ctx.font = `italic 600 36px ${CARD_FONT}`;
    thoughtLines = wrapLines(ctx, S.cthought, CARD_THOUGHT_MAX_W).slice(0, 8);
  }
  const boxH = thoughtLines.length ? thoughtLines.length * 48 + (S.cname ? 100 : 70) : 0;
  const afterMoti = CARD_MOTI_TOP + motiLines.length * CARD_MOTI_LINE_H;
  const tipTop = afterMoti + 44;
  const afterTip = tipTop + tipLines.length * CARD_TIP_LINE_H;
  const boxTop = thoughtLines.length ? afterTip + 26 : 0;
  const contentBottom = thoughtLines.length ? boxTop + boxH : afterTip;
  const height = Math.max(CARD_MIN_HEIGHT, Math.round(contentBottom + 120));
  return { motiLines, tipLines, thoughtLines, boxH, tipTop, boxTop, height };
}

/**
 * Draw the gradient backdrop, glow circles, and city/date header on the share card.
 * @param {CanvasRenderingContext2D} ctx 2D drawing context
 * @param {object} th theme definition
 * @param {string} acc accent colour hex
 * @param {string} lang card language code
 * @param {number} height computed card height
 */
function drawCardBackdrop(ctx, th, acc, lang, height) {
  const grad = ctx.createLinearGradient(0, 0, CARD_WIDTH, height);
  th.bg.forEach((stop, idx) => grad.addColorStop(idx / 2, stop));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CARD_WIDTH, height);

  ctx.fillStyle = acc + '2e';
  ctx.beginPath();
  ctx.arc(CARD_WIDTH - 110, 200, 290, 0, 7);
  ctx.fill();
  ctx.fillStyle = acc + '1f';
  ctx.beginPath();
  ctx.arc(90, height - 240, 330, 0, 7);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = acc;
  ctx.font = `800 44px ${CARD_FONT}`;
  ctx.fillText('SmogSafe', CARD_MARGIN_X, 100);
  const date = new Date().toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  ctx.fillStyle = th.mu;
  ctx.font = `600 34px ${CARD_FONT}`;
  ctx.fillText(date, CARD_MARGIN_X, 150);
  ctx.fillStyle = th.tx;
  ctx.font = `800 52px ${CARD_FONT}`;
  ctx.fillText(`📍 ${S.city.name}`, CARD_MARGIN_X, 215);
  if (S.cname && !S.cthought) {
    ctx.fillStyle = acc;
    ctx.font = `700 36px ${CARD_FONT}`;
    ctx.fillText(`✦ ${S.cname}`, CARD_MARGIN_X, 268);
  }
}

/**
 * Draw the centered AQI arc gauge and category label on the share card.
 * @param {CanvasRenderingContext2D} ctx 2D drawing context
 * @param {object} th theme definition
 * @param {string} arcCol tier colour for gauge arc
 * @param {string} textCol accessible colour for AQI text
 * @param {number} tierIdx AQI category index
 * @param {string} lang card language code
 */
function drawCardGauge(ctx, th, arcCol, textCol, tierIdx, lang) {
  const cx = CARD_WIDTH / 2;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.strokeStyle = th.tx + '26';
  ctx.beginPath();
  ctx.arc(cx, CARD_GAUGE_Y, CARD_GAUGE_R, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();
  ctx.strokeStyle = arcCol;
  ctx.beginPath();
  ctx.arc(
    cx,
    CARD_GAUGE_Y,
    CARD_GAUGE_R,
    Math.PI * 0.75,
    Math.PI * (0.75 + (1.5 * Math.min(S.air.aqi, AQI_MAX_SCALE)) / AQI_MAX_SCALE)
  );
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = textCol;
  ctx.font = `800 110px ${CARD_FONT}`;
  ctx.fillText(S.air.aqi, cx, 480);
  ctx.fillStyle = th.mu;
  ctx.font = `700 26px ${CARD_FONT}`;
  ctx.fillText('US AQI', cx, 525);
  ctx.fillStyle = textCol;
  ctx.font = `800 46px ${CARD_FONT}`;
  ctx.fillText(D.CAT[lang][tierIdx], cx, 625);
  ctx.fillStyle = th.tx + '33';
  ctx.fillRect(cx - 60, 660, 120, 5);
}

/**
 * Draw the optional user quote box and tree emblem on the share card.
 * @param {CanvasRenderingContext2D} ctx 2D drawing context
 * @param {object} th theme definition
 * @param {string} acc accent colour hex
 * @param {object} layout measured card coordinates
 */
function drawCardThoughtAndTree(ctx, th, acc, layout) {
  if (layout.thoughtLines.length) {
    ctx.fillStyle = th.tx + '14';
    ctx.strokeStyle = acc;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(CARD_MARGIN_X, layout.boxTop, CARD_BOX_W, layout.boxH, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.font = `800 90px ${CARD_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('“', 92, layout.boxTop + 80);
    ctx.textAlign = 'center';
    ctx.fillStyle = th.tx;
    ctx.font = `italic 600 36px ${CARD_FONT}`;
    layout.thoughtLines.forEach((line, idx) =>
      ctx.fillText(line, CARD_WIDTH / 2 + 20, layout.boxTop + 62 + idx * 48)
    );
    if (S.cname) {
      ctx.fillStyle = acc;
      ctx.font = `700 32px ${CARD_FONT}`;
      ctx.fillText(`— ${S.cname}`, CARD_WIDTH / 2, layout.boxTop + layout.boxH - 26);
    }
  }

  const stage = stageOf(pledges().length);
  const scale = TREE_CARD_SCALES[stage];
  ctx.save();
  ctx.translate(930, 560);
  ctx.scale(scale * 0.8, scale * 0.8);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(-8, -50, 16, 50);
  [
    ['#27ae60', -38, -70, 30],
    ['#27ae60', 38, -70, 30],
    ['#2ecc71', 0, -95, 44],
    ['#58d68d', 0, -130, 28]
  ].forEach(([fill, cx, cy, r]) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 7);
    ctx.fill();
  });
  ctx.restore();
}

/** Render the shareable daily status PNG card onto `#card`. */
async function drawCard() {
  if (!S.air) return;
  const L = S.cardLang;
  if (L === 'hi' || /[^\x00-\x7F]/.test(S.cname + S.cthought)) {
    try {
      await document.fonts.load('700 40px "Noto Sans Devanagari"');
    } catch (_) {
      /* fallback font */
    }
  }
  const canvas = $('#card');
  const ctx = canvas.getContext('2d');
  const k = tier(S.air.aqi);
  const col = D.COLORS[k];
  const th = D.THEMES.find((q) => q.id === S.theme) || D.THEMES[0];
  const acc = th.acc || col;
  const aqiCardColor = th.id === 'light' ? D.COLORS_TX.light[k] : col;

  const layout = measureCardLayout(ctx, L, dayNum());
  if (canvas.width !== CARD_WIDTH || canvas.height !== layout.height) {
    canvas.width = CARD_WIDTH;
    canvas.height = layout.height;
  }

  drawCardBackdrop(ctx, th, acc, L, layout.height);
  drawCardGauge(ctx, th, col, aqiCardColor, k, L);

  /* the motivational line is fixed and is never replaced by the user's thought */
  ctx.fillStyle = th.tx;
  ctx.font = `800 46px ${CARD_FONT}`;
  layout.motiLines.forEach((line, idx) =>
    ctx.fillText(line, CARD_WIDTH / 2, CARD_MOTI_TOP + idx * CARD_MOTI_LINE_H)
  );
  ctx.fillStyle = acc;
  ctx.font = `700 36px ${CARD_FONT}`;
  layout.tipLines.forEach((line, idx) =>
    ctx.fillText(line, CARD_WIDTH / 2, layout.tipTop + idx * CARD_TIP_LINE_H)
  );

  drawCardThoughtAndTree(ctx, th, acc, layout);

  ctx.textAlign = 'left';
  ctx.fillStyle = th.mu;
  ctx.font = `600 28px ${CARD_FONT}`;
  ctx.fillText(APP_CREDIT, CARD_MARGIN_X, layout.height - 44);
  canvas.setAttribute('aria-label', `${S.city.name} US AQI ${S.air.aqi} (${D.CAT[L][k]})`);
}

/** Build the share-card colour theme swatch buttons once. */
function initSwatches() {
  const box = $('#swatches');
  box.innerHTML = '';
  const frag = document.createDocumentFragment();
  D.THEMES.forEach((th) => {
    const btn = el('button', 'sw');
    btn.type = 'button';
    btn.dataset.themeId = th.id;
    btn.title = th.id;
    btn.setAttribute('aria-label', th.id);
    btn.style.background =
      th.id === 'aqi'
        ? `conic-gradient(${D.COLORS.join(',')})`
        : `linear-gradient(135deg,${th.bg[0]},${th.bg[2]} 60%,${th.acc})`;
    btn.onclick = () => {
      S.theme = th.id;
      store.set('ss_ctheme', th.id);
      syncSwatches();
      drawCard();
    };
    frag.appendChild(btn);
  });
  box.appendChild(frag);
  syncSwatches();
}

/** Synchronize `.on` class and `aria-pressed` state on theme swatches. */
function syncSwatches() {
  $('#swatches')
    .querySelectorAll('.sw')
    .forEach((btn) => {
      const active = btn.dataset.themeId === S.theme;
      btn.classList.toggle('on', active);
      btn.setAttribute('aria-pressed', String(active));
    });
}

/** Share the generated daily status PNG via Web Share API, falling back to download. */
async function shareCard() {
  const canvas = $('#card');
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const filename = cardFileName();
  const file = new File([blob], filename, { type: 'image/png' });
  const text = `${S.city.name} AQI ${S.air.aqi} · ${D.MOTI[S.cardLang][dayNum() % 12]}`;
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title: 'SmogSafe' });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  saveBlob(filename, blob);
  toast(tc('saved'));
}

/* ---------- background ---------- */
/** Start the reduced-motion-aware ambient background particle canvas. */
function startBackground() {
  const canvas = $('#bg');
  const ctx = canvas.getContext('2d');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const particles = Array.from({ length: BG_PARTICLE_COUNT }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 20 + Math.random() * 60,
    vx: (Math.random() - 0.5) * 0.00018,
    vy: -0.00006 - Math.random() * 0.0001
  }));
  const sprite = document.createElement('canvas');
  sprite.width = BG_SPRITE_SIZE;
  sprite.height = BG_SPRITE_SIZE;
  const sctx = sprite.getContext('2d');
  let spriteColor = '';
  let W = 0;
  let H = 0;
  let rafId = 0;
  let lastTime = 0;

  function ensureSprite(col) {
    if (col === spriteColor) return;
    spriteColor = col;
    sctx.clearRect(0, 0, BG_SPRITE_SIZE, BG_SPRITE_SIZE);
    const grad = sctx.createRadialGradient(
      BG_SPRITE_CENTER,
      BG_SPRITE_CENTER,
      0,
      BG_SPRITE_CENTER,
      BG_SPRITE_CENTER,
      BG_SPRITE_CENTER
    );
    grad.addColorStop(0, col + '33');
    grad.addColorStop(1, col + '00');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, BG_SPRITE_SIZE, BG_SPRITE_SIZE);
  }

  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
  }

  function frame(now) {
    rafId = 0;
    if (document.hidden || motionQuery.matches) return;
    const dt = lastTime ? Math.min(BG_MAX_FRAME_MS, now - lastTime) : 16;
    lastTime = now;
    ctx.clearRect(0, 0, W, H);
    ensureSprite(S.aqiColor || BG_DEFAULT_COLOR);
    particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -0.1) {
        p.y = 1.1;
        p.x = Math.random();
      }
      const size = p.r * 2;
      ctx.drawImage(sprite, p.x * W - p.r, p.y * H - p.r, size, size);
    });
    rafId = requestAnimationFrame(frame);
  }

  function syncRun() {
    if (document.hidden || motionQuery.matches) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', syncRun);
  motionQuery.addEventListener('change', syncRun);
  syncRun();
}

/* ---------- init ---------- */
/** Observe `.reveal` sections and fade them in once they intersect the viewport. */
function reveal() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((node) => io.observe(node));
}

/** Populate the green-habit marquee ticker in the active language. */
function ticker() {
  $('#ticker').textContent =
    `🌍 ${D.MOTI[S.lang][dayNum() % 12]}   ·   🌱 ${D.TIP[S.lang][(dayNum() + 5) % 12]}   ·   `.repeat(3);
}

/** Re-apply UI text, combobox values, tabs, and guidance after a language toggle. */
function relabel() {
  applyI18n();
  $('#countryIn').value = countryEntry(S.country).label;
  $('#cityIn').value = S.city.name;
  syncTabs(true);
  ticker();
  renderAll(false);
  if (S.air) loadAi();
}

/** Restore persisted theme, age group, and last selected location from localStorage. */
function loadSavedState() {
  const theme = store.get('ss_theme', 'dark');
  document.documentElement.dataset.theme = theme;
  $('#themeBtn').setAttribute('aria-pressed', String(theme === 'light'));
  S.group = store.get('ss_group', 'adults');
  try {
    const savedLoc = JSON.parse(store.get('ss_loc', 'null'));
    if (savedLoc && savedLoc.c && D.ISO.includes(savedLoc.c)) {
      S.country = savedLoc.c;
      S.city = { name: savedLoc.n, lat: savedLoc.lat, lon: savedLoc.lon };
    }
  } catch (_) {
    /* keep default city */
  }
}

/** Use browser geolocation and reverse-geocoding to pick the user's current city. */
function requestUserLocation() {
  if (!navigator.geolocation) return toast(t('noLoc'));
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      let name = t('yourLoc');
      try {
        const rev = await fetchJson(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        name = rev.city || rev.locality || name;
        if (rev.countryCode && D.ISO.includes(rev.countryCode)) {
          S.country = rev.countryCode;
          $('#countryIn').value = countryEntry(S.country).label;
          loadCities(S.country);
        }
      } catch (_) {
        /* keep default city/country label */
      }
      chooseCity(name, lat, lon);
    },
    () => toast(t('noLoc')),
    { timeout: GEO_TIMEOUT_MS }
  );
}

/** Bind all header, plan, modal, card-editor, and geolocation DOM event handlers. */
function bindUiEvents() {
  $('#langBtn').onclick = () => {
    S.lang = S.lang === 'en' ? 'hi' : 'en';
    S.cardLang = S.lang;
    store.set('ss_lang', S.lang);
    relabel();
  };
  $('#themeBtn').onclick = () => {
    const next = themeMode() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('ss_theme', next);
    $('#themeBtn').setAttribute('aria-pressed', String(next === 'light'));
    if (S.air) {
      syncThemeColors();
      renderPlan();
      if ($('#modal').classList.contains('open')) renderModal();
    }
  };
  $('#cardLang').onclick = () => {
    S.cardLang = S.cardLang === 'en' ? 'hi' : 'en';
    $('#cardLang').textContent = S.cardLang.toUpperCase();
    $('#cardLang').setAttribute('aria-pressed', String(S.cardLang === 'hi'));
    drawCard();
  };
  $('#liveBtn').onclick = () => loadAir(true);
  $('#allGcal').onclick = () => {
    if (S.air) window.open(gcalUrl(planItems()[0], true), '_blank', 'noopener');
  };
  $('#allIcs').onclick = () => {
    if (S.air) downloadIcs(planItems(), `smogsafe-${dayKey()}.ics`);
  };
  $('#pdfShort').onclick = () => printDoc(false);
  $('#pdfLong').onclick = () => printDoc(true);
  $('#detailBtn').onclick = openModal;
  $('#mClose').onclick = closeModal;
  $('#mShort').onclick = () => printDoc(false);
  $('#mLong').onclick = () => printDoc(true);
  $('#modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', trapModalFocus);

  const nm = $('#cardName');
  const tx = $('#cardThought');
  nm.value = S.cname;
  tx.value = S.cthought;
  $('#thoughtCnt').textContent = `${tx.value.length}/${MAX_THOUGHT_LEN}`;
  let drawTimer;
  const onCardTextInput = () => {
    S.cname = nm.value.slice(0, MAX_NAME_LEN).trim();
    S.cthought = tx.value.slice(0, MAX_THOUGHT_LEN).trim();
    store.set('ss_cname', S.cname);
    store.set('ss_cthought', S.cthought);
    $('#thoughtCnt').textContent = `${tx.value.length}/${MAX_THOUGHT_LEN}`;
    clearTimeout(drawTimer);
    drawTimer = setTimeout(drawCard, CARD_INPUT_DEBOUNCE_MS);
  };
  nm.oninput = onCardTextInput;
  tx.oninput = onCardTextInput;

  $('#plantBtn').onclick = () => {
    const list = pledges();
    if (!list.includes(dayKey())) {
      list.push(dayKey());
      store.set('ss_trees', JSON.stringify(list));
    }
    renderTree(true);
    drawCard();
    toast('🌳 ' + t('planted'));
  };
  $('#shareBtn').onclick = () => S.air && shareCard();
  $('#dlBtn').onclick = () => S.air && $('#card').toBlob((blob) => saveBlob(cardFileName(), blob));
  $('#locateBtn').onclick = requestUserLocation;
}

/** Application entry point executed on DOMContentLoaded. */
function init() {
  loadSavedState();
  applyI18n();
  initTabs();
  ticker();

  const countryIn = makeCombo(
    $('#countryCombo'),
    (q) => ({
      items: countries()
        .filter((c) => !q || c.label.toLowerCase().includes(q) || c.en.toLowerCase().includes(q))
        .map((c) => ({ label: c.label, code: c.code }))
    }),
    (item) => chooseCountry(item.code)
  );
  makeCombo(
    $('#cityCombo'),
    (q) => ({
      items: S.cities
        .filter((c) => !q || c.toLowerCase().includes(q))
        .slice(0, MAX_CITY_RESULTS)
        .map((c) => ({ label: c })),
      hint: q.length < 2 ? t('typeMore') : '',
      search: async (query) => {
        try {
          return (await geocode(query, S.country)).map((r) => ({
            label: r.name,
            lat: r.latitude,
            lon: r.longitude
          }));
        } catch (_) {
          return [];
        }
      }
    }),
    (item) => chooseCity(item.label, item.lat, item.lon)
  );

  $('#countryCombo').addEventListener('restore', () => {
    countryIn.value = countryEntry(S.country).label;
  });
  $('#cityCombo').addEventListener('restore', () => {
    $('#cityIn').value = S.city.name;
  });
  $('#countryIn').value = countryEntry(S.country).label;
  $('#cityIn').value = S.city.name;
  loadCities(S.country);

  initSwatches();
  bindUiEvents();
  renderTree();
  reveal();
  startBackground();
  loadAir();
  loadBoard();
}

document.addEventListener('DOMContentLoaded', init);
