'use strict';
/**
 * Pure, DOM-free helpers shared by the UI.
 * Works in the browser (window.SmogUtils) and in Node (module.exports) so it can be unit tested.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SmogUtils = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** Upper US AQI bound of each of the first five category tiers. */
  const AQI_TIER_LIMITS = [50, 100, 150, 200, 300];
  /** Upper US AQI bounds of the "low" and "moderate" 3-tier safety levels. */
  const AQI_SAFETY_CUTOFFS = [100, 200];
  const MS_PER_DAY = 864e5;

  /**
   * Zero-pad a number to two digits.
   * @param {number} n numeric value
   * @returns {string}
   */
  const pad = (n) => String(n).padStart(2, '0');

  /**
   * Map a US AQI value to its 0–5 category tier index.
   * @param {number} aqi US AQI value
   * @returns {number}
   */
  function tier(aqi) {
    const idx = AQI_TIER_LIMITS.findIndex((limit) => aqi <= limit);
    return idx === -1 ? 5 : idx;
  }

  /**
   * Map US AQI to a 3-tier safety level.
   * @param {number} aqi US AQI value
   * @returns {0|1|2} 0: low, 1: moderate, 2: high
   */
  const safetyLevel = (aqi) => (aqi <= AQI_SAFETY_CUTOFFS[0] ? 0 : aqi <= AQI_SAFETY_CUTOFFS[1] ? 1 : 2);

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
   * Escape HTML special characters before template interpolation.
   * @param {*} value any value; null and undefined become an empty string
   * @returns {string}
   */
  const escapeHtml = (value) =>
    String(value === undefined || value === null ? '' : value).replace(
      /[&<>"]/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]
    );

  /**
   * Escape special characters for RFC 5545 iCalendar text fields.
   * @param {*} str value to escape
   * @returns {string}
   */
  const escapeIcs = (str) =>
    String(str).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  return { AQI_TIER_LIMITS, AQI_SAFETY_CUTOFFS, MS_PER_DAY, pad, tier, safetyLevel, dayKey, dayNum, escapeHtml, escapeIcs };
});
