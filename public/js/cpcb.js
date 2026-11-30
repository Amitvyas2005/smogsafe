/**
 * India CPCB AQI, computed from pollutant concentrations.
 * Works in the browser (window.CPCB) and in Node (module.exports) so the same
 * code can be unit tested.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CPCB = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** CPCB breakpoint concentrations, per pollutant, in µg/m³ (CO in mg/m³). */
  const BREAKPOINTS = {
    pm25: [0, 30, 60, 90, 120, 250],
    pm10: [0, 50, 100, 250, 350, 430],
    no2: [0, 40, 80, 180, 280, 400],
    o3: [0, 50, 100, 168, 208, 748],
    so2: [0, 40, 80, 380, 800, 1600],
    co: [0, 1, 2, 10, 17, 34]
  };

  /** AQI values that correspond to each breakpoint band. */
  const AQI_SCALE = [0, 50, 100, 200, 300, 400, 500];

  /** Pollutants measured over 8 hours rather than 24. */
  const EIGHT_HOUR = ['co', 'o3'];

  /**
   * Convert one pollutant concentration into its CPCB sub-index.
   * @param {string} key pollutant id, one of the BREAKPOINTS keys
   * @param {number} value concentration in µg/m³ (CO in µg/m³, converted internally)
   * @returns {number|null} sub-index, or null when the value is unusable
   */
  function subIndex(key, value) {
    const bp = BREAKPOINTS[key];
    if (!bp || value === null || value === undefined) return null;
    const v = Number(value);
    if (!Number.isFinite(v) || v < 0) return null;
    for (let i = 1; i < bp.length; i++) {
      if (v <= bp[i]) {
        const span = bp[i] - bp[i - 1];
        const range = AQI_SCALE[i] - AQI_SCALE[i - 1];
        return Math.round((range / span) * (v - bp[i - 1]) + AQI_SCALE[i - 1]);
      }
    }
    return AQI_SCALE[AQI_SCALE.length - 1];
  }

  /**
   * CPCB AQI for a set of concentrations: the worst sub-index wins.
   * CPCB requires at least three pollutants, one of which must be PM2.5 or PM10.
   * @param {object} pols concentrations in µg/m³ keyed by pm25, pm10, no2, o3, so2, co
   * @returns {{aqi:number, dominant:string}|null}
   */
  function aqi(pols) {
    if (!pols) return null;
    const values = {
      pm25: pols.pm25,
      pm10: pols.pm10,
      no2: pols.no2,
      o3: pols.o3,
      so2: pols.so2,
      co: pols.co === null || pols.co === undefined ? null : Number(pols.co) / 1000
    };
    const present = Object.keys(values).filter(
      (k) => values[k] !== null && values[k] !== undefined && Number.isFinite(Number(values[k]))
    );
    const hasParticulate =
      (values.pm25 !== null && values.pm25 !== undefined) ||
      (values.pm10 !== null && values.pm10 !== undefined);
    if (present.length < 3 || !hasParticulate) return null;

    let worst = 0;
    let dominant = null;
    present.forEach((k) => {
      const sub = subIndex(k, values[k]);
      if (sub !== null && (dominant === null || sub > worst)) {
        worst = sub;
        dominant = k;
      }
    });
    return dominant !== null ? { aqi: worst, dominant } : null;
  }

  return { BREAKPOINTS, AQI_SCALE, EIGHT_HOUR, subIndex, aqi };
});
