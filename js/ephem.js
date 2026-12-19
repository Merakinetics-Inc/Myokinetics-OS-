/* ═══ MYO — EPHEMERIS: where the Sun, Moon, lunar node and planets were, seen from Earth, at any moment ═══
   Geocentric ecliptic longitudes for the equinox of date (tropical zodiac), from the low-precision orbital
   elements and perturbation terms in Paul Schlyter's "How to compute planetary positions" (public method),
   with the true lunar node from Meeus, Astronomical Algorithms (2nd ed.), chapter 47. Accuracy is about one to
   two arcminutes for the Sun, Moon and planets between 1900 and 2100 (Pluto a few arcminutes), checked against
   NASA JPL Horizons (tools/test.mjs). Runs on the device; used by the Design chart (js/design.js).
   Usage: MyoEphem.positions(dateUTC) → { sun, earth, moon, node, snode, mercury, venus, mars, jupiter, saturn,
   uranus, neptune, pluto } in degrees 0–360; MyoEphem.sunBefore(dateUTC, arc) → the moment the Sun stood
   `arc` degrees earlier on the ecliptic. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180;
  const sin = (x) => Math.sin(x * RAD), cos = (x) => Math.cos(x * RAD);
  const norm = (x) => ((x % 360) + 360) % 360;
  const atan2 = (y, x) => norm(Math.atan2(y, x) / RAD);
  // days from 2000 Jan 0.0 UT (Schlyter's day number)
  const dayNo = (t) => t.getTime() / 86400000 + 2440587.5 - 2451543.5;

  // eccentric anomaly by iteration; M and the result in degrees
  function kepler(M, e) {
    let E = M + (e / RAD) * sin(M) * (1 + e * cos(M));
    for (let i = 0; i < 12; i++) { const dE = (E - (e / RAD) * sin(E) - M) / (1 - e * cos(E)); E -= dE; if (Math.abs(dE) < 1e-7) break; }
    return E;
  }
  // heliocentric (or geocentric, for the Moon) ecliptic rectangular coordinates from orbital elements
  function rect(el) {
    const E = kepler(norm(el.M), el.e);
    const xv = el.a * (cos(E) - el.e), yv = el.a * Math.sqrt(1 - el.e * el.e) * sin(E);
    const v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), u = v + el.w;
    return { x: r * (cos(el.N) * cos(u) - sin(el.N) * sin(u) * cos(el.i)), y: r * (sin(el.N) * cos(u) + cos(el.N) * sin(u) * cos(el.i)), z: r * sin(u) * sin(el.i), r, v };
  }
  const ELEMENTS = {
    mercury: (d) => ({ N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d }),
    venus: (d) => ({ N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d }),
    mars: (d) => ({ N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d }),
    jupiter: (d) => ({ N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d }),
    saturn: (d) => ({ N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d }),
    uranus: (d) => ({ N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d }),
    neptune: (d) => ({ N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d })
  };

  function sun(d) {
    const w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d, M = norm(356.047 + 0.9856002585 * d);
    const E = kepler(M, e), xv = cos(E) - e, yv = Math.sqrt(1 - e * e) * sin(E);
    const v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), lon = norm(v + w);
    return { lon, r, x: r * cos(lon), y: r * sin(lon), M, L: norm(M + w) };
  }
  function moon(d, S) {
    const el = { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d };
    const p = rect(el);
    let lon = atan2(p.y, p.x);
    const Mm = norm(el.M), Ms = S.M, Lm = norm(el.M + el.w + el.N), D = norm(Lm - S.L), F = norm(Lm - el.N);
    lon += -1.274 * sin(Mm - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * D) - 0.057 * sin(Mm - 2 * D + Ms)
      + 0.053 * sin(Mm + 2 * D) + 0.046 * sin(2 * D - Ms) + 0.041 * sin(Mm - Ms) - 0.035 * sin(D) - 0.031 * sin(Mm + Ms)
      - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mm - 4 * D);
    return norm(lon);
  }
  // the Moon's true ascending node (Meeus 47.7 and the periodic terms that follow it)
  function trueNode(t) {
    const T = (t.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
    const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    const mean = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T;
    return norm(mean - 1.4979 * sin(2 * (D - F)) - 0.15 * sin(M) - 0.1226 * sin(2 * D) + 0.1176 * sin(2 * F) - 0.0801 * sin(2 * (Mp - F)));
  }
  function pluto(d) {
    const S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
    const lon = 238.9508 + 0.00400703 * d - 19.799 * sin(P) + 19.848 * cos(P) + 0.897 * sin(2 * P) - 4.956 * cos(2 * P) + 0.61 * sin(3 * P) + 1.211 * cos(3 * P)
      - 0.341 * sin(4 * P) - 0.19 * cos(4 * P) + 0.128 * sin(5 * P) - 0.034 * cos(5 * P) - 0.038 * sin(6 * P) + 0.031 * cos(6 * P) + 0.02 * sin(S - P) - 0.01 * cos(S - P);
    const lat = -3.9082 - 5.453 * sin(P) - 14.975 * cos(P) + 3.527 * sin(2 * P) + 1.673 * cos(2 * P) - 1.051 * sin(3 * P) + 0.328 * cos(3 * P) + 0.179 * sin(4 * P)
      - 0.292 * cos(4 * P) + 0.019 * sin(5 * P) + 0.1 * cos(5 * P) - 0.031 * sin(6 * P) - 0.026 * cos(6 * P) + 0.011 * cos(S - P);
    const r = 40.72 + 6.68 * sin(P) + 6.9 * cos(P) - 1.18 * sin(2 * P) - 0.03 * cos(2 * P) + 0.15 * sin(3 * P) - 0.14 * cos(3 * P);
    // the linear term already carries precession (checked against JPL Horizons, 1955–2026)
    return { x: r * cos(lat) * cos(lon), y: r * cos(lat) * sin(lon), z: r * sin(lat) };
  }
  function planet(k, d) {
    if (k === 'pluto') return pluto(d);
    const p = rect(ELEMENTS[k](d));
    if (k === 'jupiter' || k === 'saturn' || k === 'uranus') {
      const Mj = norm(ELEMENTS.jupiter(d).M), Ms = norm(ELEMENTS.saturn(d).M), Mu = norm(ELEMENTS.uranus(d).M);
      const lat = Math.asin(p.z / p.r) / RAD;
      let lon = atan2(p.y, p.x);
      if (k === 'jupiter') lon += -0.332 * sin(2 * Mj - 5 * Ms - 67.6) - 0.056 * sin(2 * Mj - 2 * Ms + 21) + 0.042 * sin(3 * Mj - 5 * Ms + 21) - 0.036 * sin(Mj - 2 * Ms) + 0.022 * cos(Mj - Ms) + 0.023 * sin(2 * Mj - 3 * Ms + 52) - 0.016 * sin(Mj - 5 * Ms - 69);
      if (k === 'saturn') lon += 0.812 * sin(2 * Mj - 5 * Ms - 67.6) - 0.229 * cos(2 * Mj - 4 * Ms - 2) + 0.119 * sin(Mj - 2 * Ms - 3) + 0.046 * sin(2 * Mj - 6 * Ms - 69) + 0.014 * sin(Mj - 3 * Ms + 32);
      if (k === 'uranus') lon += 0.04 * sin(Ms - 2 * Mu + 6) + 0.035 * sin(Ms - 3 * Mu + 33) - 0.015 * sin(Mj - Mu + 20);
      return { x: p.r * cos(lat) * cos(lon), y: p.r * cos(lat) * sin(lon), z: p.r * sin(lat) };
    }
    return p;
  }
  const BODIES = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  function positions(t) {
    const d = dayNo(t), S = sun(d), out = { sun: S.lon, earth: norm(S.lon + 180) };
    out.moon = moon(d, S);
    out.node = trueNode(t); out.snode = norm(out.node + 180);
    BODIES.forEach((k) => { const p = planet(k, d); out[k] = atan2(p.y + S.y, p.x + S.x); });
    return out;
  }
  const sunAt = (t) => sun(dayNo(t)).lon;
  // the moment the Sun was `arc` degrees of longitude earlier (Human Design's design moment: 88°, about 88 days)
  function sunBefore(t, arc = 88) {
    const target = norm(sunAt(t) - arc);
    let ms = t.getTime() - arc * 1.0146 * 86400000;
    for (let i = 0; i < 40; i++) {
      const diff = ((sunAt(new Date(ms)) - target + 540) % 360) - 180;   // degrees ahead of the target
      if (Math.abs(diff) < 1e-6) break;
      ms -= (diff / 0.9856) * 86400000;
    }
    return new Date(ms);
  }
  // local wall time in an IANA time zone → the UTC instant (the browser's own time-zone database, including past daylight time)
  function zonedToUTC(y, mo, da, h, mi, tz) {
    const guess = Date.UTC(y, mo - 1, da, h, mi);
    const off = (ms) => {
      const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms));
      const g = (k) => +p.find((x) => x.type === k).value;
      return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second')) - ms;
    };
    let ms = guess - off(guess);
    ms = guess - off(ms);
    return new Date(ms);
  }
  root.MyoEphem = { positions, sunBefore, zonedToUTC, norm, dayNo };
})(typeof window !== 'undefined' ? window : globalThis);
