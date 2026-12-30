/* Myo page scripts, bundle 5: 31 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[5] = [[4,"ephem.js"],[128,"design.js"],[322,"afterdeath.js"],[472,"facility.js"],[1027,"ptbiz.js"],[1339,"ptcoach.js"],[1514,"ptyear.js"],[1661,"pemf.js"],[1844,"evstats.js"],[1914,"evlab.js"],[2237,"efficacy.js"],[2450,"barcode.js"],[2512,"prodscan.js"],[2659,"waitlist.js"],[2711,"fit.js"],[2793,"tdcs.js"],[2887,"education.js"],[3019,"governance.js"],[3102,"control.js"],[3528,"biomech.js"],[3670,"emotions.js"],[3786,"engine.js"],[4283,"gut.js"],[4535,"eatout.js"],[4669,"glp.js"],[4785,"wbscan.js"],[4983,"citations.js"],[4988,"watch.js"],[5406,"adopt.js"],[5719,"livescan.js"],[6122,"office.js"]];
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DESIGN CHART: a Human Design–style chart from your birth date, time and place ═══
   A self-discovery map, for reflection. Human Design is a modern system (1987) that blends astrology, the I Ching,
   Kabbalah and the chakras; it has not been tested scientifically. Myo says so plainly, leaves out the system's
   claims about organs and health, and never uses the chart in scores, plans or Myo AI.
   How it is calculated
   · Birth moment: the local date and time in the chosen IANA time zone (the browser's own time-zone database,
     past daylight-saving time included) → UTC. Birthplace is kept as a label only; nothing is looked up online.
   · Design moment: when the Sun stood 88° of longitude earlier (about 88 days before birth).
   · At both moments: geocentric tropical longitudes of the Sun, Earth, true lunar nodes, Moon and planets
     (js/ephem.js, within about 2.5 arcminutes of NASA JPL Horizons, 1955–2026).
   · The wheel: 64 gates of 5.625° from gate 41 at 2°00′ Aquarius (302°), six lines of 0.9375° each.
   · Nine centers and 36 channels: a channel is defined when both of its gates are active; a center is defined
     when it is part of a defined channel. Type, authority, profile, definition and the incarnation cross follow
     the system's published rules.
   Birth details and the chart stay on this device (localStorage "myo-design"): never synced, never sent. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-design';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };

  /* ── the system's tables ── */
  const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
  const HEX = ['', 'The Creative', 'The Receptive', 'Difficulty at the Beginning', 'Youthful Folly', 'Waiting', 'Conflict', 'The Army', 'Holding Together', 'Taming Power of the Small', 'Treading', 'Peace', 'Standstill', 'Fellowship', 'Possession in Great Measure', 'Modesty', 'Enthusiasm', 'Following', 'Work on What Has Been Spoiled', 'Approach', 'Contemplation', 'Biting Through', 'Grace', 'Splitting Apart', 'Return', 'Innocence', 'Taming Power of the Great', 'Nourishment', 'Preponderance of the Great', 'The Abysmal', 'The Clinging', 'Influence', 'Duration', 'Retreat', 'Power of the Great', 'Progress', 'Darkening of the Light', 'The Family', 'Opposition', 'Obstruction', 'Deliverance', 'Decrease', 'Increase', 'Breakthrough', 'Coming to Meet', 'Gathering Together', 'Pushing Upward', 'Oppression', 'The Well', 'Revolution', 'The Cauldron', 'The Arousing', 'Keeping Still', 'Development', 'The Marrying Maiden', 'Abundance', 'The Wanderer', 'The Gentle', 'The Joyous', 'Dispersion', 'Limitation', 'Inner Truth', 'Preponderance of the Small', 'After Completion', 'Before Completion'];
  const CENTERS = {
    head: ['Head', [64, 61, 63], 'Inspiration, questions and mental pressure'],
    ajna: ['Ajna', [47, 24, 4, 17, 43, 11], 'Thinking, concepts and making sense of things'],
    throat: ['Throat', [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], 'Speaking, expressing and acting'],
    g: ['G', [1, 13, 25, 46, 2, 15, 10, 7], 'Identity, direction and love'],
    heart: ['Heart (Ego)', [21, 40, 26, 51], 'Willpower, promises and self-worth'],
    spleen: ['Spleen', [48, 57, 44, 50, 32, 28, 18], 'Instinct and body awareness in the moment'],
    sp: ['Solar plexus', [6, 37, 22, 36, 30, 55, 49], 'Emotions, moods and the emotional wave'],
    sacral: ['Sacral', [5, 14, 29, 59, 9, 3, 42, 27, 34], 'Life force, work energy and gut response'],
    root: ['Root', [53, 60, 52, 19, 39, 41, 58, 38, 54], 'Drive and pressure to get things moving']
  };
  const CENTER_OF = {}; Object.entries(CENTERS).forEach(([k, [, gs]]) => gs.forEach((g) => { CENTER_OF[g] = k; }));
  const CHANNELS = [[1, 8, 'Inspiration'], [2, 14, 'The Beat'], [3, 60, 'Mutation'], [4, 63, 'Logic'], [5, 15, 'Rhythm'], [6, 59, 'Intimacy'], [7, 31, 'The Alpha'], [9, 52, 'Concentration'], [10, 20, 'Awakening'], [10, 34, 'Exploration'], [10, 57, 'Perfected Form'], [11, 56, 'Curiosity'], [12, 22, 'Openness'], [13, 33, 'The Prodigal'], [16, 48, 'The Wavelength'], [17, 62, 'Acceptance'], [18, 58, 'Judgment'], [19, 49, 'Synthesis'], [20, 34, 'Charisma'], [20, 57, 'The Brainwave'], [21, 45, 'Money'], [23, 43, 'Structuring'], [24, 61, 'Awareness'], [25, 51, 'Initiation'], [26, 44, 'Surrender'], [27, 50, 'Preservation'], [28, 38, 'Struggle'], [29, 46, 'Discovery'], [30, 41, 'Recognition'], [32, 54, 'Transformation'], [34, 57, 'Power'], [35, 36, 'Transitoriness'], [37, 40, 'Community'], [39, 55, 'Emoting'], [42, 53, 'Maturation'], [47, 64, 'Abstraction']];
  const BODIES = [['sun', 'Sun'], ['earth', 'Earth'], ['node', 'North node'], ['snode', 'South node'], ['moon', 'Moon'], ['mercury', 'Mercury'], ['venus', 'Venus'], ['mars', 'Mars'], ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'], ['pluto', 'Pluto']];
  const MOTORS = ['sacral', 'heart', 'sp', 'root'];
  const TYPES = {
    Generator: ['To respond', 'Satisfaction', 'Frustration', 'Steady, renewable energy for work you love. In the system, life goes best when you wait for something to respond to, and let a gut yes or no decide.'],
    'Manifesting Generator': ['To respond, then inform', 'Satisfaction and peace', 'Frustration and anger', 'Fast, multi-track energy. In the system, you respond first, then tell the people affected before you move, and skipping steps is part of how you work.'],
    Manifestor: ['To inform', 'Peace', 'Anger', 'Energy to start things on your own. In the system, telling people before you act removes resistance.'],
    Projector: ['Wait for the invitation', 'Success', 'Bitterness', 'A gift for seeing and guiding others and systems. In the system, your insight lands best when you are recognised and invited, and rest matters.'],
    Reflector: ['Wait a lunar cycle', 'Surprise', 'Disappointment', 'Open to everything around you, mirroring the health of your community. In the system, big decisions wait about 28 days, and where you live matters most.']
  };
  const AUTH = {
    Emotional: 'Ride your emotional wave: clarity comes over time, not in the moment. Sleep on big decisions.',
    Sacral: 'Your gut response in the moment, the "uh-huh" or "un-un", before your mind weighs in.',
    Splenic: 'A quiet, one-time instinct in the moment. It speaks once and does not repeat.',
    'Ego manifested': 'What you truly want and will commit to, said out loud.',
    'Ego projected': 'What you want, heard in your own words when you talk it through with someone you trust.',
    'Self-projected': 'Hear yourself talk it through: your direction shows in what you say.',
    'Mental (none inside)': 'No inner authority: talk decisions through with trusted people and notice how the places feel.',
    Lunar: 'Take a full moon cycle, about 28 days, and talk it through before deciding.'
  };
  const LINES = ['', 'Investigator', 'Hermit', 'Martyr', 'Opportunist', 'Heretic', 'Role model'];

  /* ── calculation ── */
  const gateOf = (lon) => {
    const x = ((lon - 302) % 360 + 360) % 360, i = Math.floor(x / 5.625), into = x - i * 5.625, line = Math.floor(into / 0.9375) + 1;
    const edge = Math.min(into % 0.9375, 0.9375 - (into % 0.9375)) * 60;   // arcminutes to the nearest line boundary
    return { gate: WHEEL[i], line, edge };
  };
  function activations(t) {
    const P = window.MyoEphem.positions(t);
    return BODIES.map(([k, n]) => ({ k, n, lon: P[k], ...gateOf(P[k]) }));
  }
  function chart(d) {
    const E = window.MyoEphem;
    const [y, mo, da] = d.date.split('-').map(Number), [h, mi] = (d.time || '12:00').split(':').map(Number);
    const birth = E.zonedToUTC(y, mo, da, h, mi, d.tz || 'UTC'), design = E.sunBefore(birth, 88);
    const pers = activations(birth), des = activations(design);
    const active = {}; pers.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'p'; }); des.forEach((a) => { active[a.gate] = (active[a.gate] || '') + 'd'; });
    const defined = CHANNELS.filter(([a, b]) => active[a] && active[b]);
    const centers = new Set(defined.flatMap(([a, b]) => [CENTER_OF[a], CENTER_OF[b]]));
    // connected groups of defined centers
    const adj = {}; defined.forEach(([a, b]) => { const x = CENTER_OF[a], z = CENTER_OF[b]; (adj[x] = adj[x] || new Set()).add(z); (adj[z] = adj[z] || new Set()).add(x); });
    const seen = new Set(), groups = [];
    centers.forEach((c) => { if (seen.has(c)) return; const g = [], st = [c]; seen.add(c); while (st.length) { const x = st.pop(); g.push(x); (adj[x] || []).forEach((z) => { if (!seen.has(z)) { seen.add(z); st.push(z); } }); } groups.push(g); });
    const groupOf = (c) => groups.find((g) => g.includes(c)) || [];
    const motorToThroat = centers.has('throat') && groupOf('throat').some((c) => MOTORS.includes(c));
    const type = !centers.size ? 'Reflector' : centers.has('sacral') ? (motorToThroat ? 'Manifesting Generator' : 'Generator') : motorToThroat ? 'Manifestor' : 'Projector';
    const linked = (a, b) => defined.some(([x, z]) => (CENTER_OF[x] === a && CENTER_OF[z] === b) || (CENTER_OF[x] === b && CENTER_OF[z] === a));
    const authority = centers.has('sp') ? 'Emotional' : centers.has('sacral') ? 'Sacral' : centers.has('spleen') ? 'Splenic'
      : centers.has('heart') ? (linked('heart', 'throat') ? 'Ego manifested' : 'Ego projected')
      : centers.has('g') && linked('g', 'throat') ? 'Self-projected' : type === 'Reflector' ? 'Lunar' : 'Mental (none inside)';
    const pSun = pers[0], dSun = des[0], profile = `${pSun.line}/${dSun.line}`;
    const angle = profile === '4/1' ? 'Juxtaposition' : ['5/1', '5/2', '6/2', '6/3'].includes(profile) ? 'Left angle' : 'Right angle';
    const def = ['No definition', 'Single definition', 'Split definition', 'Triple split', 'Quadruple split'][groups.length] || `${groups.length} groups`;
    const cusp = [...pers, ...des].filter((a) => a.edge < (a.k === 'node' || a.k === 'snode' ? 8 : a.k === 'moon' ? 4 : 3));
    return { birth, design, pers, des, active, defined, centers, type, authority, profile, angle, def, cross: [pers[0].gate, pers[1].gate, des[0].gate, des[1].gate], cusp };
  }

  /* ── the drawing ── */
  const POS = { head: [160, 40], ajna: [160, 108], throat: [160, 178], g: [160, 250], heart: [222, 274], spleen: [58, 322], sp: [262, 322], sacral: [160, 332], root: [160, 404] };
  function shape(k, on) {
    const [x, y] = POS[k], cls = `dc-c ${on ? 'on' : ''}`;
    const tri = (pts) => `<polygon class="${cls}" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    if (k === 'head') return tri([[x, y - 24], [x + 26, y + 20], [x - 26, y + 20]]);
    if (k === 'ajna') return tri([[x - 26, y - 20], [x + 26, y - 20], [x, y + 24]]);
    if (k === 'g') return `<polygon class="${cls}" points="${x},${y - 28} ${x + 28},${y} ${x},${y + 28} ${x - 28},${y}"/>`;
    if (k === 'heart') return tri([[x - 14, y + 12], [x + 16, y - 16], [x + 16, y + 14]]);
    if (k === 'spleen') return tri([[x - 22, y - 28], [x + 26, y], [x - 22, y + 28]]);
    if (k === 'sp') return tri([[x + 22, y - 28], [x - 26, y], [x + 22, y + 28]]);
    const s = k === 'throat' ? 22 : 24;
    return `<rect class="${cls}" x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" rx="5"/>`;
  }
  function svg(c) {
    const pairs = {};
    CHANNELS.forEach((ch) => { const k = [CENTER_OF[ch[0]], CENTER_OF[ch[1]]].sort().join('-'); (pairs[k] = pairs[k] || []).push(ch); });
    const col = (g) => { const a = c.active[g] || ''; return a.includes('p') && a.includes('d') ? 'both' : a.includes('p') ? 'p' : a.includes('d') ? 'd' : ''; };
    let lines = '', labels = '';
    Object.values(pairs).forEach((list) => list.forEach((ch, i) => {
      const [ga, gb] = ch, [x1, y1] = POS[CENTER_OF[ga]], [x2, y2] = POS[CENTER_OF[gb]];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len, off = (i - (list.length - 1) / 2) * 7;
      const ax = x1 + nx * off, ay = y1 + ny * off, bx = x2 + nx * off, by = y2 + ny * off, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const seg = (sx, sy, ex, ey, g) => { const k = col(g); if (k === 'both') return `<line class="dc-l p" x1="${sx + nx * 1.4}" y1="${sy + ny * 1.4}" x2="${ex + nx * 1.4}" y2="${ey + ny * 1.4}"/><line class="dc-l d" x1="${sx - nx * 1.4}" y1="${sy - ny * 1.4}" x2="${ex - nx * 1.4}" y2="${ey - ny * 1.4}"/>`; return `<line class="dc-l ${k || 'off'}" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}"><title>Gate ${g}</title></line>`; };
      lines += seg(ax, ay, mx, my, ga) + seg(mx, my, bx, by, gb);
      [[ga, ax, ay, bx, by], [gb, bx, by, ax, ay]].forEach(([g, sx, sy, ex, ey]) => { if (!c.active[g]) return; const f = 34 / len; labels += `<text class="dc-g" x="${sx + (ex - sx) * f}" y="${sy + (ey - sy) * f + 3}">${g}</text>`; });
    }));
    const shapes = Object.keys(POS).map((k) => shape(k, c.centers.has(k))).join('');
    return `<svg class="dc-svg" viewBox="0 0 320 440" role="img" aria-label="Chart: ${c.centers.size} of 9 centers defined, ${c.defined.length} channels">${lines}${shapes}${labels}</svg>`;
  }

  /* ── page ── */
  const D = { edit: false };
  const zones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch { return ['UTC']; } };
  const hereTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
  const fmtWhen = (t, tz) => { try { return t.toLocaleString(undefined, { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }); } catch { return t.toISOString(); } };
  function form(d) {
    const tz = (d && d.tz) || hereTz();
    return `<section class="card"><div class="card-h"><h2>${d ? 'Change your birth details' : 'Your birth details'}</h2><span class="muted small">Kept on this device only</span></div>
      <form data-submit="dc-save" class="form-grid">
        <label class="field" for="dc-name"><span>Chart name (optional)</span><input id="dc-name" name="name" maxlength="40" value="${esc((d && d.name) || '')}" placeholder="Me"></label>
        <label class="field" for="dc-date"><span>Date of birth</span><input id="dc-date" name="date" type="date" required min="1900-01-01" max="2099-12-31" value="${esc((d && d.date) || '')}"></label>
        <label class="field" for="dc-time"><span>Time of birth, as on your birth record</span><input id="dc-time" name="time" type="time" value="${esc((d && d.time) || '')}"></label>
        <label class="field" for="dc-tz"><span>Time zone where you were born</span><select id="dc-tz" name="tz">${zones().map((z) => `<option ${z === tz ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select><small class="su-why">Pick the nearest city in the same zone. Past daylight-saving time is applied automatically.</small></label>
        <label class="field" for="dc-place"><span>Birthplace (optional)</span><input id="dc-place" name="place" maxlength="60" value="${esc((d && d.place) || '')}" placeholder="City, country"><small class="su-why">A label for you. Myo doesn’t look it up.</small></label>
        <label class="dc-unk"><input type="checkbox" name="unk" ${d && d.unknown ? 'checked' : ''}> I don’t know my birth time</label>
        <div class="form-end"><button class="btn">${d ? 'Update chart' : 'Draw my chart'}</button>${d ? '<button type="button" class="btn ghost" data-act="dc-cancel">Cancel</button>' : ''}</div></form>
      <p class="fine">The exact time matters: the Moon moves through a gate in about ten hours, and the line can change in under two. Without a time, Myo uses noon and marks what could differ.</p></section>`;
  }
  function honest() {
    return `<section class="card dc-honest" role="note"><div class="card-h"><h2>What this is, honestly</h2>${pill('muted', 'Reflection, not science')}</div>
      <p class="small">Human Design was created in 1987. It combines astrology (where the Sun, Moon and planets were at your birth and about 88 days before), the I Ching’s 64 hexagrams, the Kabbalah tree of life and the chakra system. It has not been tested in scientific studies, and there is no evidence it predicts personality, health or success.</p>
      <ul class="small"><li>Use it as a prompt to reflect on how you make decisions and use your energy, the way people use a personality quiz.</li><li>Myo leaves out the system’s claims about organs and health, and never uses your chart in scores, plans, insights or Myo AI.</li><li>Don’t use it for medical, money, relationship or work decisions on its own.</li></ul>
      <p class="fine">The positions are real astronomy: the Sun, Moon, lunar nodes and planets at your birth, within about 2.5 arcminutes of NASA JPL’s ephemeris. The meanings layered on top are the system’s, summarised in Myo’s own words.</p></section>`;
  }
  function table(c, which) {
    const A = which === 'p' ? c.pers : c.des;
    return `<table class="tbl dc-tbl"><thead><tr><th>Body</th><th class="num">Gate.line</th><th>Hexagram</th><th>Center</th></tr></thead><tbody>${A.map((a) => `<tr><td>${esc(a.n)}</td><td class="num"><b>${a.gate}.${a.line}</b>${c.cusp.includes(a) ? ' <span class="chip" title="Within a few arcminutes of the next line">near a line edge</span>' : ''}</td><td>${esc(HEX[a.gate])}</td><td>${esc(CENTERS[CENTER_OF[a.gate]][0])}</td></tr>`).join('')}</tbody></table>`;
  }
  function result(d) {
    let c; try { c = chart(d); } catch (e) { return `<section class="card"><p class="acct-err">Couldn’t draw the chart: ${esc(e.message || e)}</p></section>`; }
    const T = TYPES[c.type], open = Object.keys(CENTERS).filter((k) => !c.centers.has(k));
    const timeNote = d.unknown ? '<div class="banner warn" role="note"><strong>No birth time.</strong> Noon was used. Your Moon, and any position marked “near a line edge”, could differ; type and authority may differ too if a channel depends on the Moon.</div>' : '';
    return `${timeNote}<section class="card dc-sum"><div class="card-h"><h2>${esc(d.name || 'Your chart')}</h2><span class="muted small">${esc(fmtWhen(c.birth, d.tz))}${d.place ? ` · ${esc(d.place)}` : ''}</span></div>
        <dl class="dc-dl"><div><dt>Type</dt><dd>${esc(c.type)}</dd></div><div><dt>Strategy</dt><dd>${esc(T[0])}</dd></div><div><dt>Authority</dt><dd>${esc(c.authority)}</dd></div><div><dt>Profile</dt><dd>${esc(c.profile)} <span class="muted small">${esc(LINES[c.pers[0].line])} / ${esc(LINES[c.des[0].line])}</span></dd></div><div><dt>Definition</dt><dd>${esc(c.def)}</dd></div><div><dt>Incarnation cross</dt><dd>${esc(c.angle)} · ${c.cross[0]}/${c.cross[1]} | ${c.cross[2]}/${c.cross[3]}</dd></div></dl>
        <p class="small">${esc(T[3])}</p>
        <p class="small"><b>Decide by:</b> ${esc(AUTH[c.authority])} <b>Signs you’re on track:</b> ${esc(T[1])}. <b>Signs you’re not:</b> ${esc(T[2])}.</p></section>
      <div class="grid g-2 dc-grid"><section class="card"><div class="card-h"><h2>Your chart</h2><span class="dc-key small"><i class="p"></i>Birth (personality) <i class="d"></i>Design, 88° before</span></div>${svg(c)}
          <p class="fine">Filled shapes are defined centers; lines are channels, drawn where a gate is active. Design moment: ${esc(fmtWhen(c.design, d.tz))}.</p></section>
        <section class="card"><div class="card-h"><h2>Centers</h2><span class="muted small">${c.centers.size} defined, ${open.length} open</span></div>
          <ul class="dc-centers">${Object.entries(CENTERS).map(([k, [n, , m]]) => `<li class="${c.centers.has(k) ? 'on' : ''}"><b>${esc(n)}</b> ${pill(c.centers.has(k) ? 'good' : 'muted', c.centers.has(k) ? 'Defined' : 'Open')}<span class="small muted block">${esc(m)}. ${c.centers.has(k) ? 'In the system, a consistent way you work.' : 'In the system, where you take in and amplify others.'}</span></li>`).join('')}</ul>
          ${c.defined.length ? `<h3 class="dc-h3">Channels</h3><ul class="dc-ch">${c.defined.map(([a, b, n]) => `<li><b class="num">${a}–${b}</b> ${esc(n)}</li>`).join('')}</ul>` : '<p class="small muted">No defined channels.</p>'}</section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Birth (personality)</h2><span class="muted small">Conscious, in the system</span></div>${table(c, 'p')}</section>
        <section class="card"><div class="card-h"><h2>Design</h2><span class="muted small">Unconscious, in the system</span></div>${table(c, 'd')}</section></div>
      <div class="row"><button class="btn ghost sm" data-act="dc-edit">Change birth details</button><button class="link small" data-act="dc-del">Delete my chart from this device</button></div>`;
  }
  OS.register('design', {
    title: 'Design chart', icon: 'model',
    render() {
      const d = read();
      return `${OS.ui.head('Self-discovery', 'Design chart', 'A Human Design–style chart from your birth date, time and place: your type, strategy, authority and profile. For reflection, not health.')}
        ${!d || D.edit ? form(d) : result(d)}${honest()}`;
    }
  });
  OS.act('dc-save', (f) => {
    const E = f.elements, date = E.date.value, unk = E.unk.checked, time = unk ? '12:00' : E.time.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { OS.toast('Enter your date of birth'); return; }
    if (!unk && !time) { OS.toast('Enter your birth time, or tick “I don’t know my birth time”'); return; }
    const y = +date.slice(0, 4); if (y < 1900 || y > 2099) { OS.toast('Myo draws charts for births from 1900 to 2099'); return; }
    write({ name: E.name.value.trim().slice(0, 40), date, time, tz: E.tz.value, place: E.place.value.trim().slice(0, 60), unknown: unk, at: new Date().toISOString() });
    D.edit = false; OS.render(); OS.toast('Chart drawn. It stays on this device.');
  });
  OS.act('dc-edit', () => { D.edit = true; OS.render(); });
  OS.act('dc-cancel', () => { D.edit = false; OS.render(); });
  OS.act('dc-del', () => { write(null); D.edit = false; OS.render(); OS.toast('Your chart and birth details were deleted from this device'); });
  OS.design = { read, chart, gateOf, WHEEL, CENTERS, CHANNELS };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — AFTER DEATH: caring for the body, the first hours, the choices, faith traditions and your wishes ═══
   First hours  · expected and unexpected deaths, who confirms a death, what not to disturb, the legal steps in
                  general terms, and the time-critical choices (tissue and organ donation)
   Caring       · what happens to the body in the first days (Doctor mode has the biology), gentle care, keeping the
                  body cool, the real infection risks and the myths, embalming and home funerals
   Options      · burial, natural burial, cremation, water cremation, human composting, body donation, at sea
   Faiths       · how twelve traditions care for the dead: timing, washing and preparing, burial or cremation, embalming
                  and autopsy, organ donation. Summaries of widely described practice; families and communities differ
   My wishes    · what you want, kept on this device only (localStorage "myo-afterdeath"), printable
   Practical guidance and education, not legal or religious advice: rules differ by country, state and faith. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-afterdeath';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const write = (d) => { try { if (d) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* memory only */ } };
  const A = { tab: 'hours', faith: 'islam' };
  const TABS = [['hours', 'The first hours'], ['care', 'Caring for the body'], ['options', 'Options for the body'], ['faith', 'Faith traditions'], ['wishes', 'My wishes'], ['sources', 'Sources']];
  const li = (xs) => `<ul class="aft-list">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`;

  /* ── the first hours ── */
  function hours() {
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>If the death was expected</h2>${pill('muted', 'At home, with hospice or palliative care')}</div>
        ${li(['There is no emergency. Unless your care plan says otherwise, you don’t need to call emergency services.', 'Call the hospice team or the doctor. A nurse or doctor confirms the death and tells you what happens next.', 'Take your time. Many families sit with the person for hours, pray, or invite others to say goodbye.', 'Tell the team straight away about religious needs, such as who may touch the body, washing, or a burial within a day.'])}</section>
      <section class="card"><div class="card-h"><h2>If it was sudden or you’re not sure</h2>${pill('warn', 'Call your emergency number')}</div>
        ${li(['Call your local emergency number. If the person could still be alive, start CPR: <a href="#emergency">Emergency</a> has a CPR coach.', 'If the death was sudden, unexplained, violent or after an injury, don’t move, wash or tidy the body. The police, coroner or medical examiner may need to see things as they were.', 'Keep the medicines, notes and anything else that may explain what happened.'])}</section></div>
      <section class="card"><div class="card-h"><h2>The legal steps, in general</h2><span class="muted small">Rules and deadlines differ by country, state and county</span></div>
        <ol class="aft-steps"><li><b>Confirming the death.</b> A doctor, nurse or other authorised professional confirms it.</li><li><b>The cause of death.</b> A doctor completes a medical certificate. Sudden, unexplained, violent and some other deaths are reported to a coroner or medical examiner, who may order a post-mortem.</li><li><b>Registering the death.</b> It is registered with the authorities within a set time (in England and Wales, five days; in the US, the funeral director usually files the death certificate).</li><li><b>Permission for burial or cremation</b> follows registration. Then the funeral can go ahead.</li><li><b>Copies of the death certificate</b> are needed for banks, insurers, pensions and the will.</li></ol></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Time-critical choices</h2></div>
        ${li(['<b>Organ donation</b> happens only in hospital, usually in intensive care, within minutes to hours. The hospital team raises it.', '<b>Tissue donation</b> (corneas, skin, bone, heart valves) is often possible within about a day of death, even after a death at home. Call your donation service quickly.', '<b>Whole-body donation</b> to a medical school usually has to be arranged in advance, and the school decides at the time whether it can accept.'])}</section>
      <section class="card"><div class="card-h"><h2>Find these early</h2></div>
        ${li(['The will, and who the executor is', 'An advance directive, funeral plan or written wishes (<button class="link" data-act="aft-tab" data-t="wishes">My wishes</button> in Myo)', 'Donor registration', 'The faith leader or community to call', 'Who must be told first'])}</section></div>`;
  }

  /* ── caring for the body ── */
  function care() {
    return `<section class="card"><div class="card-h"><h2>What happens in the first days</h2><a class="link small" href="#doctor">The biology in Doctor mode</a></div>
        ${li(['The body cools by roughly 1 °C an hour at first, depending on the room and clothing.', 'Blood settles to the lowest parts within hours, leaving purple-red patches. This is normal.', 'Muscles stiffen from about 2 to 6 hours, most by 12 hours, and relax again over the next one to two days.', 'At room temperature, changes from decomposition start within a day or two, faster in heat. Cooling slows them.'])}
        <p class="fine">Typical timings; they vary a lot with temperature, illness and body size.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Gentle care at home</h2><span class="muted small">Only if your tradition allows it, and only if the death isn’t being investigated</span></div>
        <ol class="aft-steps"><li>Wear disposable gloves and wash your hands afterwards.</li><li>Close the eyes with light pressure for a moment. A small damp cotton pad on each eyelid helps them stay closed.</li><li>Close the mouth. A rolled towel under the chin holds it until the jaw sets.</li><li>Lay the person flat on their back, with one pillow under the head. Straighten the legs and lay the arms by the sides before stiffness sets in.</li><li>Clean any soiling with a damp cloth. An incontinence pad underneath helps.</li><li>Remove jewellery only if the family wishes, and write down what was removed.</li><li>Cover with a sheet to the shoulders, or as your custom asks.</li></ol></section>
      <section class="card"><div class="card-h"><h2>Keeping the body cool</h2></div>
        ${li(['Turn the heating off, close curtains in sun, and open a window or use air conditioning.', 'A funeral home keeps the body refrigerated.', 'For a vigil at home, families use cooling pads or dry ice wrapped in cloth, never touching the skin. Dry ice gives off carbon dioxide: keep the room ventilated, handle it with gloves, and keep children and pets away.'])}
        <h3 class="aft-h3">Embalming and home funerals</h3>
        ${li(['Embalming is not required by law in most places for an ordinary death; it may be required for some transport across borders or long delays. Several faiths avoid it.', 'In the US, the FTC Funeral Rule says a funeral provider must give you an itemised price list and must not say embalming is required by law when it isn’t.', 'In many places families may keep the body at home for a few days and arrange the funeral themselves. Some places require a licensed funeral director for some steps.'])}</section></div>
      <section class="card aft-myth"><div class="card-h"><h2>Infection: the real risks and the myths</h2></div>
        <div class="grid g-2"><div>${li(['Most bodies carry no special infection risk to the people caring for them. The germs that cause most illnesses don’t survive long after death.', 'The main risk is contact with blood and body fluids (hepatitis B and C, HIV, gut infections): wear gloves, cover cuts, wash hands, and wash soiled linen on a hot cycle.', 'A few infections need trained teams and public-health rules for the body, such as Ebola and other viral haemorrhagic fevers, and cholera. Follow the instructions you are given.'])}</div>
          <div>${li(['<b>Myth:</b> dead bodies after a disaster cause epidemics. They don’t (WHO, ICRC). Rushed mass graves aren’t needed for health and make identifying people harder.', '<b>Myth:</b> you must not touch someone who has died. In ordinary deaths, holding a hand or kissing goodbye is safe; washing your hands afterwards is enough.'])}</div></div></section>`;
  }

  /* ── options for the body ── */
  const OPTIONS = [
    ['Burial', 'A coffin or casket in a cemetery, often with a vault or liner. Embalming is optional in most places.', 'Uses land; embalming fluids and vaults add materials.', 'Everywhere'],
    ['Natural (green) burial', 'No embalming, a shroud or biodegradable coffin, no vault; sometimes in protected woodland or meadow.', 'The body returns to the soil; some sites protect land.', 'Many countries; dedicated sites'],
    ['Cremation', 'About 1 to 3 hours at roughly 760–980 °C; bone fragments are processed into the ashes returned to the family.', 'Uses fuel and releases carbon dioxide.', 'Everywhere'],
    ['Water cremation', 'Alkaline hydrolysis: warm water and an alkali over several hours; the bones are returned like ashes.', 'Much less energy than flame cremation.', 'Some countries and a growing number of US states'],
    ['Human composting', 'Natural organic reduction: the body becomes soil over about one to two months in a vessel with plant material.', 'Low energy; the soil can be returned to the family.', 'A growing number of US states (Washington was first, in 2019)'],
    ['Body donation', 'Given to a medical school for teaching or research; remains are usually cremated and returned later.', 'Helps train doctors.', 'Usually arranged in advance'],
    ['Burial at sea', 'A body or ashes committed to the sea under rules on distance and depth.', 'Varies.', 'Allowed under national rules (in the US, set by the EPA)']
  ];
  function options() {
    return `<section class="card"><div class="card-h"><h2>Ways the body can be laid to rest</h2><span class="muted small">Check what’s legal where the person died</span></div>
      <div class="tbl-wrap"><table class="tbl aft-tbl"><thead><tr><th>Option</th><th>What happens</th><th>Environment</th><th>Where</th></tr></thead><tbody>${OPTIONS.map(([n, w, e, x]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(w)}</td><td>${esc(e)}</td><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>
      <p class="fine">Organ and tissue donation can come before any of these. Some faiths allow only some options: see <button class="link" data-act="aft-tab" data-t="faith">Faith traditions</button>.</p></section>`;
  }

  /* ── faith traditions: [key, name, timing, preparing, burial or cremation, embalming and autopsy, organ donation] ── */
  const FAITHS = [
    ['islam', 'Islam', 'Burial as soon as possible, usually within 24 hours.', 'The body is washed (ghusl) by Muslims of the same sex (a spouse may wash a spouse), wrapped in plain white cloth (kafan), and the funeral prayer (salat al-janazah) is said.', 'Burial; cremation is not permitted. The body is laid on its right side facing the qibla, and where the law allows, in a shroud without a coffin.', 'Usually avoided unless the law requires them; ask for a prompt release.', 'Many scholars and Islamic councils permit it to save a life; views differ.'],
    ['judaism', 'Judaism', 'Burial quickly, traditionally within a day, but not on the Sabbath or major holy days.', 'The burial society (chevra kadisha) performs a ritual washing (tahara), by people of the same sex, and dresses the body in plain white shrouds. Someone stays with the body until burial (shmira).', 'Burial, traditionally in a plain wooden coffin. Orthodox and Conservative Judaism don’t permit cremation; Reform Judaism allows it.', 'Traditionally avoided unless the law requires them.', 'Widely supported across movements to save a life, often with a rabbi’s guidance.'],
    ['catholic', 'Catholic Christianity', 'No fixed time; a vigil, funeral Mass and committal are usual.', 'Anointing of the sick and prayers before death where possible; the family may wash and dress the body or leave it to the funeral director.', 'Burial is preferred; cremation is permitted if not chosen against the faith. Ashes should rest in a sacred place such as a cemetery, not be scattered or kept at home (Vatican, 2016).', 'Allowed; embalming is a family choice.', 'Supported; the Church calls it an act of love.'],
    ['orthodox', 'Orthodox Christianity', 'Usually within a few days, after prayers and a vigil.', 'The body is washed and dressed by family or the funeral director; prayers are read beside it.', 'Burial; cremation is generally not permitted.', 'Embalming varies by country and church.', 'Generally accepted as a gift; ask your priest.'],
    ['protestant', 'Protestant Christianity', 'No fixed time.', 'Usually left to the funeral director; practice varies by church.', 'Burial or cremation, both widely accepted. Latter-day Saints generally prefer burial.', 'A family choice.', 'Supported by most churches.'],
    ['hindu', 'Hinduism', 'Cremation usually within a day.', 'The family washes the body and dresses it, often in new white clothes, and lays it with the head to the south; a lamp is lit and prayers are said.', 'Cremation; young children and some holy people may be buried. The chief mourner, traditionally the eldest son, today often any close relative, begins the cremation. Ashes are later placed in a river, for many the Ganges.', 'Usually avoided unless the law requires them.', 'Generally accepted; giving is seen as a virtue. Views vary.'],
    ['buddhist', 'Buddhism', 'Varies widely by tradition and country.', 'Many prefer the body be left undisturbed for some hours while prayers or chanting continue; some Tibetan traditions ask for up to three days where possible.', 'Cremation is common; burial is also practised.', 'Varies; ask the family’s teacher.', 'Often seen as generosity; some traditions worry about disturbing the body soon after death.'],
    ['sikh', 'Sikhism', 'Cremation as soon as practical.', 'The family washes and dresses the body and keeps the five articles of faith (kakaars) on it, with uncut hair covered by a turban for men. Kirtan Sohila and Ardas are recited.', 'Cremation; burial or other means are acceptable where cremation isn’t possible. Ashes go into flowing water; no monuments.', 'Avoided unless the law requires them.', 'Supported by Sikh bodies as selfless service (seva).'],
    ['bahai', 'Bahá’í Faith', 'Burial without undue delay.', 'The body is washed and wrapped in a shroud of silk or cotton; a burial ring is placed on the finger of those over 15, and the Prayer for the Dead is said.', 'Burial, not cremation, within an hour’s journey of the place of death.', 'Embalming avoided unless the law requires it.', 'Permitted.'],
    ['jain', 'Jainism', 'Cremation, usually quickly.', 'Simple washing and dressing by the family, with prayers.', 'Cremation; ashes are placed in water.', 'Usually avoided.', 'Views vary; ask your community.'],
    ['zoro', 'Zoroastrianism', 'Prompt, with prayers over several days.', 'The body is tended by trained bearers, with prayers and traditional rites.', 'Traditionally placed in a tower of silence (dakhma) so as not to defile earth or fire; today many communities use burial or cremation where towers aren’t available.', 'Varies.', 'Views vary; ask your priest.'],
    ['secular', 'Humanist and secular', 'No fixed time.', 'As the family wishes.', 'Any option; often a celebrant-led ceremony about the person’s life.', 'A personal choice.', 'A personal choice; many support it.']
  ];
  function faith() {
    const F = FAITHS.find((x) => x[0] === A.faith) || FAITHS[0];
    const row = (h, t) => `<div class="aft-f"><dt>${h}</dt><dd>${esc(t)}</dd></div>`;
    return `<div class="seg sm aft-faiths" role="tablist" aria-label="Traditions">${FAITHS.map(([k, n]) => `<button role="tab" class="${A.faith === k ? 'on' : ''}" aria-selected="${A.faith === k}" data-act="aft-faith" data-k="${k}">${esc(n)}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(F[1])}</h2></div>
        <dl class="aft-dl">${row('Timing', F[2])}${row('Preparing the body', F[3])}${row('Burial or cremation', F[4])}${row('Embalming and post-mortem', F[5])}${row('Organ donation', F[6])}</dl>
        <p class="fine">A summary of widely described practice. Communities, countries and families differ: ask your faith leader or community. If a coroner or medical examiner must examine the body, tell them about religious needs early; many work to release the body quickly.</p></section>
      <section class="card"><p class="small">Japan: almost everyone is cremated, and most funerals are Buddhist; family members pass the bones into the urn with chopsticks. Indigenous peoples: practices differ by nation and community, and some return remains to ancestral land; follow the family and the elders.</p></section>`;
  }

  /* ── my wishes ── */
  const BODY = [['', 'Choose…'], ['burial', 'Burial'], ['natural', 'Natural (green) burial'], ['cremation', 'Cremation'], ['water', 'Water cremation'], ['compost', 'Human composting'], ['donate', 'Body donation to a medical school'], ['sea', 'Burial at sea'], ['undecided', 'Not decided yet']];
  function wishes() {
    const W = read() || {};
    const f = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
    const t = (k, ph = '') => `<input id="aft-${k}" name="${k}" maxlength="200" value="${esc(W[k] || '')}" placeholder="${esc(ph)}">`;
    return `<section class="card"><div class="card-h"><h2>My wishes</h2><span class="muted small">Kept on this device only${W.at ? ` · saved ${esc(new Date(W.at).toLocaleDateString())}` : ''}</span></div>
      <p class="small">Writing your wishes down spares the people you love from guessing. Fill in only what you want; nothing here is legally binding. Tell someone where to find it, or print it and keep it with your will.</p>
      <form data-submit="aft-save" class="form-grid">
        ${f('aft-body', 'What should happen to my body', `<select id="aft-body" name="body">${BODY.map(([v, l]) => `<option value="${v}" ${W.body === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('aft-faith', 'Faith or tradition to follow', t('faith', 'e.g. Muslim, Catholic, humanist'))}
        ${f('aft-rites', 'Rites, and who should prepare my body', t('rites', 'e.g. washing by my community'))}
        ${f('aft-organ', 'Organ and tissue donation', `<select id="aft-organ" name="organ">${[['', 'Choose…'], ['yes', 'Yes'], ['some', 'Only some organs or tissues'], ['no', 'No'], ['undecided', 'Not decided']].map(([v, l]) => `<option value="${v}" ${W.organ === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        <label class="dc-unk"><input type="checkbox" name="registered" ${W.registered ? 'checked' : ''}> I’m on my country’s donor register</label>
        ${f('aft-first', 'Who should be told first', t('first', 'Name and how to reach them'))}
        ${f('aft-docs', 'Where my will and papers are', t('docs', 'e.g. with my solicitor, top drawer'))}
        ${f('aft-ceremony', 'The ceremony I’d like', t('ceremony', 'Place, music, readings, who leads it'))}
        ${f('aft-rest', 'Where my remains or ashes should go', t('rest', ''))}
        ${f('aft-other', 'Anything else', t('other', ''))}
        <div class="form-end"><button class="btn">Save my wishes</button>${read() ? '<button type="button" class="btn ghost" data-act="aft-print">Print</button>' : ''}</div></form>
      ${read() ? '<p class="fine"><button class="link small" data-act="aft-del">Delete my wishes from this device</button></p>' : ''}
      <p class="fine">An advance directive covers the care you want before death; ask your doctor or local health service how to make one where you live.</p></section>`;
  }

  /* ── sources ── */
  function sources() {
    return `<section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small aft-src">
      <li>ICRC, PAHO, WHO and IFRC. <i>Management of Dead Bodies after Disasters: A Field Manual for First Responders</i>, 2nd edition, 2016.</li>
      <li>World Health Organization. <i>Infection prevention and control for the safe management of a dead body in the context of COVID-19</i>, interim guidance, 2020.</li>
      <li>US Federal Trade Commission. <i>The FTC Funeral Rule</i> (16 CFR Part 453).</li>
      <li>Congregation for the Doctrine of the Faith. <i>Ad resurgendum cum Christo</i>, on burial and the conservation of ashes, 2016.</li>
      <li>Washington State Senate Bill 5001 (2019): natural organic reduction and alkaline hydrolysis.</li>
      <li>The timings of changes after death follow Doctor mode’s <a href="#doctor">Cell to corpse</a> tab and its sources.</li></ol>
      <p class="fine">Faith summaries describe widely published practice in each tradition and aren’t religious rulings. This page is general guidance, not legal advice: rules differ by country, state and county.</p></section>`;
  }

  OS.register('afterdeath', {
    title: 'After death', icon: 'family',
    render() {
      const body = { hours, care, options, faith, wishes, sources }[A.tab]();
      return `${OS.ui.head('Care and dignity', 'After death', 'What to do in the first hours, how to care for the body, the choices for laying someone to rest, how faiths honour the dead, and your own wishes.')}
        <div class="seg kt-tabs" role="tablist" aria-label="After death">${TABS.map(([k, l]) => `<button role="tab" class="${A.tab === k ? 'on' : ''}" aria-selected="${A.tab === k}" data-act="aft-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="aft">${body}</div>`;
    }
  });
  OS.act('aft-tab', (el) => { A.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'hours'; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('aft-faith', (el) => { A.faith = el.dataset.k; OS.render(); });
  OS.act('aft-save', (f) => {
    const E = f.elements, W = { at: new Date().toISOString(), registered: E.registered.checked };
    ['body', 'faith', 'rites', 'organ', 'first', 'docs', 'ceremony', 'rest', 'other'].forEach((k) => { const v = String(E[k].value || '').trim().slice(0, 200); if (v) W[k] = v; });
    write(W); OS.render(); OS.toast('Your wishes are saved on this device');
  });
  OS.act('aft-print', () => { try { window.print(); } catch { /* not available */ } });
  OS.act('aft-del', () => { write(null); OS.render(); OS.toast('Your wishes were deleted from this device'); });
  OS.afterdeath = { read };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FACILITY OS: Myo for hospitals, clinics, therapy and rehab centers, wellness centers, gyms and clubs ═══
   For the staff who run a facility. Five tabs:
   · Setup         the facility's type, size, hours and services. The type chooses which Myo tools, integrations and
                   compliance items apply (hospital, clinic, therapy and rehab, wellness or spa, gym or club, sports
                   team, longevity clinic, employer)
   · Recovery suite an equipment register (12 modalities: hyperbaric, cryotherapy, cold plunge, sauna, infrared,
                   contrast, red light, compression, percussion, float, PEMF, hot tub) with cleaning and service dates,
                   a live board with session timers against each modality's usual limit, and session logging
   · Members       a roster kept on this device, each member's safety screen (19 questions → for each modality: clear,
                   staff check, a clinician's OK first, or not today), rescreening every 90 days, and the link to the
                   member's own Myo: an integration key the member creates (Integrations › API, scope sessions:write
                   and optionally observations:write), so each logged session, with any vitals taken, goes straight
                   into the member's Myo through the Ingest API (supabase/functions/ingest)
   · Integrations  what connects today and what is planned, for each kind of facility: member link, sessions and vitals
                   in, FHIR R4, HL7 v2 and CSV in, SMART on FHIR record connect, FHIR export, webhooks out, wearables,
                   Bluetooth, Microsoft 365, booking systems, EHR write-back, shared facility accounts (built in)
   · Reports       sessions and minutes by modality, use of each unit against open hours, before-and-after ratings,
                   screening outcomes, a safety incident log, and CSV export
   A screening aid and an operations log, not a medical assessment: the facility's protocols and a clinician's judgment
   come first. Web only (left out of the app-store builds).
   Where records live
   · This device only (localStorage "myo-facility"), until the facility signs in and creates a facility account.
   · A shared facility account (supabase/migrations/20261219120000_facility_accounts.sql): owners, managers and staff
     signed in with their Myo accounts share one roster, board and log. Each device keeps a copy
     (localStorage "myo-facility@<id>") and syncs record by record: every change is sent at once through facility_put
     (queued in "myo-facility-q@<id>" while offline), and changes from other staff are pulled through facility_pull every
     15 seconds while the page is open. The newest write of a record wins; a record with an unsent local change isn't
     overwritten by a pull. Owners and managers change the setup and the staff list; every staff change is audited. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const KEY = 'myo-facility';
  const EMPTY = () => ({ profile: {}, units: [], members: [], sessions: [], incidents: [], active: [] });
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { return null; } return null; };
  // the facility account in use on this device (null: this device only)
  const FA = { cur: ls('myo-facility-cur') || null, list: null, staff: null, role: null, name: '', err: '', busy: '', lastPull: null, syncAt: null, timer: null, confirm: null };
  const keyOf = () => (FA.cur ? `${KEY}@${FA.cur}` : KEY);
  const read = () => { try { return Object.assign(EMPTY(), JSON.parse(ls(keyOf()) || 'null') || {}); } catch { return EMPTY(); } };
  const write = (d) => { try { localStorage.setItem(keyOf(), JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save. Check its storage settings.'); } };
  const edit = (fn) => { const before = read(), d = read(); fn(d); write(d); OS.render(); if (FA.cur) share(before, d); };
  const F = { tab: 'setup', screenFor: null, endFor: null, memberOpen: null, keyFor: null };

  /* ── sync with a shared facility account ── */
  const KINDS = { unit: 'units', member: 'members', session: 'sessions', incident: 'incidents', active: 'active' };
  // what changed between two copies of the records: one {kind, id, data, deleted} per added, changed or removed record
  function diff(a, b) {
    const out = [];
    Object.entries(KINDS).forEach(([kind, k]) => {
      const A = new Map((a[k] || []).map((x) => [x.id, x])), B = new Map((b[k] || []).map((x) => [x.id, x]));
      B.forEach((x, id) => { if (!A.has(id) || JSON.stringify(A.get(id)) !== JSON.stringify(x)) out.push({ kind, id, data: x, deleted: false }); });
      A.forEach((x, id) => { if (!B.has(id)) out.push({ kind, id, data: x, deleted: true }); });
    });
    return out;
  }
  // records pulled from the account, applied to the device copy; records with an unsent local change are left alone
  function applyRows(d, rows, pending = new Set()) {
    rows.forEach((r) => {
      const k = KINDS[r.kind]; if (!k || pending.has(`${r.kind}:${r.id}`)) return;
      const list = d[k] = d[k] || [], i = list.findIndex((x) => x.id === r.id);
      if (r.deleted) { if (i >= 0) list.splice(i, 1); }
      else { const x = { ...r.data, id: r.id }; if (i >= 0) list[i] = x; else list.push(x); }
    });
    return d;
  }
  const qKey = () => `myo-facility-q@${FA.cur}`;
  const queue = () => { try { return JSON.parse(ls(qKey()) || '[]'); } catch { return []; } };
  const signedIn = () => !!(OS.auth && OS.auth.user);
  const rpc = async (name, args) => { const r = OS.auth && OS.auth.rpc ? await OS.auth.rpc(name, args) : { data: null, error: 'Sign in first.' }; if (r.error && /switched on/.test(r.error)) r.error = 'Shared facility accounts aren’t switched on for this Myo project yet (the facility_accounts migration needs deploying).'; return r; };
  function share(before, after) {
    const ch = diff(before, after); if (!ch.length && JSON.stringify(before.profile) === JSON.stringify(after.profile)) return;
    if (ch.length) { const q = queue().filter((x) => !ch.some((c) => c.kind === x.kind && c.id === x.id)).concat(ch); ls(qKey(), JSON.stringify(q.slice(-5000))); }
    if (JSON.stringify(before.profile) !== JSON.stringify(after.profile) && ['owner', 'manager'].includes(FA.role)) rpc('facility_set_profile', { p_facility: FA.cur, p_name: after.profile.name || FA.name || 'Facility', p_profile: after.profile }).then((r) => { if (r.error) { FA.err = r.error; paint(); } else FA.name = after.profile.name || FA.name; });
    flush();
  }
  async function flush() {
    if (!FA.cur || !signedIn() || FA.busy === 'flush') return;
    let q = queue(); if (!q.length) return;
    FA.busy = 'flush';
    try {
      while (q.length) {
        const batch = q.slice(0, 500), r = await rpc('facility_put', { p_facility: FA.cur, p_items: batch });
        if (r.error) { FA.err = r.error; break; }
        q = queue().filter((x) => !batch.some((b) => b.kind === x.kind && b.id === x.id && JSON.stringify(b) === JSON.stringify(x))); ls(qKey(), JSON.stringify(q));
        FA.err = ''; FA.syncAt = Date.now();
      }
    } finally { FA.busy = ''; paint(); }
  }
  async function pull() {
    if (!FA.cur || !signedIn() || FA.busy) return;
    FA.busy = 'pull';
    try {
      await flush(); FA.busy = 'pull';
      const since = FA.lastPull ? new Date(Date.parse(FA.lastPull) - 30000).toISOString() : null;
      const r = await rpc('facility_pull', { p_facility: FA.cur, p_since: since });
      if (r.error) { FA.err = r.error; return; }
      const rows = r.data || [], pending = new Set(queue().map((x) => `${x.kind}:${x.id}`));
      if (rows.length) { const d = applyRows(read(), rows, pending); write(d); FA.lastPull = rows.reduce((m, x) => (x.updated_at > m ? x.updated_at : m), FA.lastPull || ''); ls(`myo-facility-t@${FA.cur}`, FA.lastPull); }
      FA.err = ''; FA.syncAt = Date.now();
      if (rows.length && OS.current === 'facility' && !F.endFor && !F.screenFor && !F.keyFor) OS.render(); else paint();
    } finally { FA.busy = ''; }
  }
  async function loadAccount() {
    if (!signedIn()) { FA.list = null; return; }
    const r = await rpc('my_facilities');
    if (r.error) { FA.err = r.error; FA.list = []; return paint(); }
    FA.list = r.data || []; FA.err = '';
    const me = FA.list.find((x) => x.id === FA.cur);
    if (FA.cur && !me) { FA.cur = null; ls('myo-facility-cur', null); }   // removed from the facility, or it was deleted
    if (me) { FA.role = me.role; FA.name = me.name; FA.lastPull = FA.lastPull || ls(`myo-facility-t@${FA.cur}`) || null; const d = read(); if (me.profile && Object.keys(me.profile).length) { d.profile = { ...me.profile, name: me.name }; write(d); } const s = await rpc('facility_staff_list', { p_facility: FA.cur }); FA.staff = s.error ? [] : s.data || []; }
    if (OS.current === 'facility') OS.render();
  }
  // repaint the account line without losing what someone is typing
  function paint() { const el = document.getElementById('fac-acct-line'); if (el) el.innerHTML = acctLine(); }
  const ago = (t) => { if (!t) return ''; const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`; };
  function acctLine() {
    if (!FA.cur) return `Kept in this browser only. ${signedIn() ? 'Create a facility account on the Setup tab to share it with your staff.' : 'Sign in, then create a facility account on the Setup tab to share it with your staff.'}`;
    const q = queue().length;
    return `<b>${esc(FA.name || 'Facility account')}</b> · shared with ${FA.staff ? FA.staff.length : '…'} staff · you’re ${esc(FA.role || '')} · ${FA.err ? `<span class="acct-err">${esc(FA.err)}</span>` : q ? `${q} change${q === 1 ? '' : 's'} waiting to sync` : FA.syncAt ? `synced ${ago(FA.syncAt)}` : 'syncing…'}`;
  }

  /* ── facility types: what each one uses ── */
  const TYPES = [
    ['hospital', 'Hospital or health system', ['adopt', 'record', 'report', 'care', 'doctor', 'cases', 'pt', 'surgery'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'ehrWrite', 'accounts']],
    ['clinic', 'Clinic or practice', ['record', 'report', 'care', 'cases', 'adopt', 'scorecard', 'cancer'], ['fhirIn', 'hl7In', 'smart', 'fhirOut', 'memberLink', 'vitals', 'csvIn', 'webhooks', 'ehrWrite', 'accounts']],
    ['rehab', 'Therapy and rehab center', ['pt', 'exercises', 'ar', 'symmetry', 'neuromotor', 'surgery', 'function'], ['memberLink', 'sessions', 'vitals', 'smart', 'fhirOut', 'csvIn', 'ble', 'booking', 'accounts']],
    ['wellness', 'Wellness center, spa or recovery studio', ['techlab', 'recovery', 'scorecard', 'wbscan', 'practice', 'consult'], ['memberLink', 'sessions', 'vitals', 'wearables', 'webhooks', 'csvIn', 'booking', 'office', 'accounts']],
    ['gym', 'Gym, fitness club or studio', ['training', 'exercises', 'ar', 'machines', 'gym', 'athlete', 'techlab'], ['memberLink', 'sessions', 'wearables', 'ble', 'booking', 'csvIn', 'office', 'accounts']],
    ['team', 'Sports team or performance center', ['athlete', 'neuromotor', 'symmetry', 'dashboard', 'training', 'techlab'], ['memberLink', 'sessions', 'vitals', 'wearables', 'ble', 'webhooks', 'csvIn', 'accounts']],
    ['longevity', 'Longevity or concierge clinic', ['consult', 'scorecard', 'dna', 'longevity', 'wbscan', 'record'], ['memberLink', 'vitals', 'fhirIn', 'smart', 'fhirOut', 'webhooks', 'wearables', 'ehrWrite', 'accounts']],
    ['employer', 'Employer or corporate wellness', ['whole', 'practice', 'mind', 'techlab', 'secretary'], ['wearables', 'webhooks', 'csvIn', 'office', 'accounts']],
    ['other', 'Something else', ['techlab', 'recovery', 'record', 'report'], ['memberLink', 'sessions', 'vitals', 'csvIn', 'webhooks', 'accounts']]
  ];
  const typeOf = (k) => TYPES.find((t) => t[0] === k) || null;

  /* ── modalities: [key, name, Ingest API session kind, usual limit in minutes, setup note] ── */
  const MODS = [
    ['hbot', 'Hyperbaric chamber', 'hbot', 90, 'Mild soft chambers run near 1.3 atmospheres; medical hard-shell chambers 2.0–3.0 under a physician. A trained operator stays with every session; follow NFPA 99 chapter 14 where it applies.'],
    ['cryo', 'Whole-body cryotherapy', 'cryo', 3, 'About −110 to −140 °C for 2–3 minutes. Dry skin, gloves, socks and ear cover. Nitrogen-cooled chambers need oxygen monitoring. No FDA clearance for medical use.'],
    ['plunge', 'Cold plunge', 'plunge', 10, 'Usually 10–15 °C for 2–5 minutes. Never alone; a handhold and a timer in view. Cold shock makes the first minute the riskiest.'],
    ['sauna', 'Sauna', 'sauna', 20, 'Usually 80–100 °C, 5–20 minutes a round, with water and a cool-down between rounds. No alcohol before.'],
    ['infrared', 'Infrared sauna', 'infrared', 45, 'Lower air temperature, longer sessions; the same heat precautions.'],
    ['contrast', 'Contrast (heat and cold)', 'contrast', 45, 'Rounds of heat and cold: both sets of precautions apply.'],
    ['redlight', 'Red light / photobiomodulation', 'redlight', 20, 'Eye protection for everyone in the room. Dose by the maker’s manual.'],
    ['compression', 'Compression boots', 'compression', 60, 'Start at low pressure. Never over a suspected clot, open wound or recent fracture.'],
    ['percussion', 'Percussion or massage device', 'percussion', 20, 'Not over bruises, varicose veins, bones or recent surgery.'],
    ['float', 'Float tank', 'float', 90, 'Water sanitation under your local health code; a way to call staff from inside.'],
    ['pemf', 'PEMF mat or device', 'pemf', 30, 'Not with implanted electronic devices or in pregnancy.'],
    ['bath', 'Hot tub or hot bath', 'bath', 20, 'Usually 37–40 °C; the heat precautions apply.']
  ];
  const modOf = (k) => MODS.find((m) => m[0] === k) || null;

  /* ── the safety screen: 19 questions, and for each modality whether a yes means
        c = a clinician's OK first, t = not today, s = a staff check (adjust, supervise) ── */
  const Q = [
    ['heart', 'Heart disease, a heart rhythm problem, or a heart attack or stroke in the last 6 months'],
    ['bp', 'High blood pressure that isn’t controlled'],
    ['implant', 'A pacemaker, defibrillator or other implanted electronic device'],
    ['preg', 'Pregnant, or might be'],
    ['lung', 'Lung disease (such as COPD or emphysema), or a collapsed lung ever'],
    ['ears', 'A cold, blocked sinuses or an ear problem today, or ear surgery in the last 3 months'],
    ['seiz', 'Epilepsy or seizures'],
    ['cold', 'Raynaud’s, a cold allergy (cold urticaria) or cryoglobulinaemia'],
    ['clot', 'A blood clot (DVT) now or in the last 6 months, or leg swelling from heart failure'],
    ['pad', 'Poor circulation in the legs (peripheral artery disease)'],
    ['neuro', 'Numbness in the hands or feet (neuropathy)'],
    ['skin', 'Open wounds, burns, a skin infection, or a tattoo in the last 2 weeks'],
    ['photo', 'A light-sensitive condition (such as lupus) or a medicine that makes skin sensitive to light'],
    ['blood', 'Blood thinners or a bleeding disorder'],
    ['surg', 'Surgery in the last 6 weeks'],
    ['meds', 'Bleomycin ever, or cisplatin, doxorubicin or disulfiram now'],
    ['faint', 'Fainting with heat or standing up, or low blood pressure'],
    ['claus', 'Fear of enclosed spaces'],
    ['today', 'Feeling unwell or feverish today, or alcohol in the last 12 hours']
  ];
  const RULES = {
    hbot: { heart: 'c', lung: 'c', ears: 't', seiz: 'c', implant: 'c', preg: 'c', meds: 'c', surg: 'c', claus: 's', today: 't' },
    cryo: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 'c', pad: 'c', neuro: 's', skin: 't', seiz: 's', implant: 's', claus: 's', today: 't', surg: 's' },
    plunge: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', pad: 's', neuro: 's', skin: 't', seiz: 's', surg: 's', today: 't' },
    sauna: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', surg: 'c', today: 't' },
    infrared: { heart: 'c', bp: 'c', preg: 'c', faint: 's', neuro: 's', skin: 's', seiz: 's', photo: 's', surg: 'c', today: 't' },
    contrast: { heart: 'c', bp: 'c', cold: 'c', preg: 'c', clot: 's', pad: 'c', faint: 's', neuro: 's', skin: 't', seiz: 's', surg: 'c', today: 't' },
    redlight: { photo: 'c', preg: 's', seiz: 's', skin: 's' },
    compression: { clot: 'c', pad: 'c', heart: 'c', skin: 't', surg: 'c', neuro: 's', blood: 's', preg: 's' },
    percussion: { clot: 'c', blood: 's', skin: 't', surg: 's', neuro: 's', implant: 's' },
    float: { seiz: 'c', skin: 't', claus: 's', today: 't', faint: 's' },
    pemf: { implant: 'c', preg: 'c', seiz: 's' },
    bath: { heart: 'c', bp: 'c', preg: 'c', faint: 's', skin: 't', seiz: 's', surg: 'c', today: 't' }
  };
  const RANK = { clear: 0, s: 1, t: 2, c: 3 };
  const OUT = { clear: ['good', 'Clear'], s: ['warn', 'Staff check first'], t: ['muted', 'Not today'], c: ['bad', 'Clinician’s OK first'] };
  const RESCREEN_DAYS = 90;
  // one member's result for one modality: the strictest answer wins; a clinician's written OK lifts 'c'
  function verdict(m, mod) {
    const sc = m && m.screen; if (!sc || !sc.at) return { k: 'none', why: [] };
    const R = RULES[mod] || {}, why = Q.filter(([q]) => sc.a && sc.a[q] && R[q]).map(([q, l]) => ({ q, l, r: R[q] }));
    let k = why.reduce((w, x) => (RANK[x.r] > RANK[w] ? x.r : w), 'clear');
    if (k === 'c' && sc.cleared && sc.cleared[mod]) k = why.some((x) => x.r === 't') ? 't' : why.some((x) => x.r === 's') ? 's' : 'clear';
    return { k, why };
  }
  const screenDue = (m) => !m.screen || !m.screen.at || m.screen.at < dayKey(addDays(new Date(), -RESCREEN_DAYS));

  /* ── the link to the member's own Myo: the Ingest API with the member's key ── */
  const ingestBase = () => { const g = window.MYO_CONFIG || {}; const b = g.ingestApi || (OS.auth && OS.auth.url ? OS.auth.url.replace(/\/+$/, '') + '/functions/v1/ingest' : ''); return b.replace(/\/+$/, ''); };
  const validKey = (k) => /^myo_ik_[A-Za-z0-9_-]{16,}$/.test(String(k || '').trim());
  const mask = (k) => (k ? `${k.slice(0, 10)}…${k.slice(-4)}` : '');
  // the exact payloads the server accepts (supabase/functions/ingest/normalize.ts: fromMyo, SESSION_KINDS, VITALS)
  function payloads(fac, x) {
    const mod = modOf(x.mod), unit = (fac.units || []).find((u) => u.id === x.unit), src = { vendor: (fac.profile && fac.profile.name) || 'Facility', device: (unit && unit.label) || mod[1] };
    const session = { type: 'session', kind: mod[2], minutes: Math.max(1, Math.min(600, Math.round(x.min))), device: src.device, start: x.start, source: src };
    const V = x.vitals || {}, at = x.start, obs = [['hr', 'bpm'], ['sys', 'mmHg'], ['dia', 'mmHg'], ['spo2', '%'], ['weight', 'kg']].filter(([k]) => Number.isFinite(+V[k]) && V[k] !== '' && V[k] != null)
      .map(([k, u]) => ({ type: 'observation', code: { system: 'myo', code: k }, value: +V[k], unit: u, at, source: src }));
    return { session, obs };
  }
  async function send(fac, x, m) {
    const base = ingestBase();
    if (!base) return { ok: false, msg: 'This copy of Myo has no Ingest API address.' };
    if (!m || !validKey(m.key)) return { ok: false, msg: 'No integration key for this member.' };
    const P = payloads(fac, x), H = { 'Content-Type': 'application/json', Authorization: `Bearer ${m.key.trim()}` };
    try {
      const r = await fetch(`${base}/v1/sessions`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}` }, body: JSON.stringify(P.session) });
      if (r.status === 401) return { ok: false, msg: 'The member’s key was not accepted (revoked or mistyped).' };
      if (r.status === 403) return { ok: false, msg: 'The member’s key can’t send sessions: they need to give it the sessions:write permission.' };
      if (!r.ok) return { ok: false, msg: `The Ingest API answered ${r.status}.` };
      let vit = '';
      if (P.obs.length) { const o = await fetch(`${base}/v1/observations`, { method: 'POST', headers: { ...H, 'Idempotency-Key': `fac-${x.id}-v` }, body: JSON.stringify({ items: P.obs }) }); vit = o.ok ? ' with vitals' : o.status === 403 ? ' (vitals need the observations:write permission)' : ` (vitals: ${o.status})`; }
      return { ok: true, msg: `Sent to the member’s Myo${vit}` };
    } catch (e) { return { ok: false, msg: /fetch/i.test(String(e && e.message)) ? 'Couldn’t reach the Ingest API from this address. It accepts calls from Myo’s own website.' : String(e && e.message || e) }; }
  }

  /* ── integrations: [key, name, standard or route, status, how] ── */
  const INTEG = {
    memberLink: ['Member link', 'Ingest API integration key, chosen permissions', 'live', 'The member creates a key in Integrations › API and gives it to you; they can revoke it any time.'],
    sessions: ['Sessions into the member’s Myo', 'POST /v1/sessions', 'live', 'Every session you log here can go straight to the member’s Recovery page.'],
    vitals: ['Vitals into the member’s Myo', 'POST /v1/observations (heart rate, blood pressure, SpO₂, weight, body fat)', 'live', 'Readings taken at your front desk or before a session.'],
    fhirIn: ['Results from your systems', 'FHIR R4 Observation or Bundle → POST /v1/fhir', 'live', 'Lab and vital results mapped by LOINC; patient demographics are never read.'],
    hl7In: ['HL7 v2 results', 'ORU^R01 → POST /v1/hl7', 'live', 'Numeric results only; identifying segments are never read.'],
    csvIn: ['Spreadsheet uploads', 'CSV: date, code, value, unit; or date, kind, minutes → POST /v1/csv', 'live', 'For systems with no API: export a CSV, post it with the member’s key.'],
    smart: ['The member brings their hospital record', 'SMART on FHIR (patient app launch)', 'live', 'From Myo for organizations › Connect a record. Read-only; the member signs in on the portal.'],
    fhirOut: ['The member shares their record with you', 'FHIR R4 Bundle export, printable report', 'live', 'The member downloads it from Myo and sends it to you.'],
    webhooks: ['Events from the member’s Myo', 'Signed webhooks: session.logged, score.updated, marker.out_of_range', 'live', 'The member subscribes your HTTPS endpoint; HMAC-SHA256 signatures.'],
    wearables: ['Wearables and phone health', 'Oura, WHOOP, Apple Health, Health Connect', 'live', 'On the member’s side; their readiness and sleep reach you through what they share.'],
    ble: ['Bluetooth sensors', 'Heart-rate straps and standard health devices (Web Bluetooth)', 'live', 'Live readings on the member’s device during a session.'],
    office: ['Microsoft 365 files', 'Excel, Word, PowerPoint, Outlook', 'live', 'Import and export from Myo › Microsoft 365 files; CSV exports from this page.'],
    booking: ['Booking and membership systems', 'Your scheduler or club software', 'planned', 'Today: export a roster CSV and log sessions here. A direct connection needs that vendor’s API program.'],
    ehrWrite: ['Writing back to your EHR', 'Epic, Oracle Health and others', 'not', 'Not offered: needs each vendor’s program and a business associate agreement, which Myo doesn’t have yet.'],
    accounts: ['Shared facility accounts', 'Owners, managers and staff, each signed in with their own Myo account', 'live', 'On Setup: create the account and add staff by email; every device stays in sync and staff changes are recorded. Single sign-on with your company directory is planned.']
  };
  const ST = { live: ['good', 'Works today'], planned: ['warn', 'Planned'], not: ['muted', 'Not offered'] };

  /* ── compliance: general items, by type ── */
  const COMPLY = [
    ['all', 'Myo is a wellness and operations tool. It doesn’t diagnose, treat or clear anyone medically; your protocols and clinicians do.'],
    ['all', 'Records on this page stay in this browser. Use a device only staff can open, lock it, and erase the data when you stop using it.'],
    ['clinical', 'Health data you hold may fall under HIPAA (US), GDPR (EU, UK) or local law. Myo can’t yet sign a business associate agreement, so don’t use it as your system of record for patient data.'],
    ['hbot', 'Hyperbaric: chambers under NFPA 99 chapter 14 where it applies, a trained operator at every session (for example a Certified Hyperbaric Technologist), and a physician for medical treatment.'],
    ['cryo', 'Cryotherapy: staff present for every session, strict time limits, and oxygen monitoring for nitrogen-cooled chambers. Whole-body cryotherapy has no FDA clearance for medical use.'],
    ['heat', 'Heat and cold: posted temperatures and limits, an emergency stop or call button, never alone in a plunge, and water to drink.'],
    ['float', 'Float and hot tubs: water treated and tested under your local health code.'],
    ['gym', 'Gyms and clubs: an AED on site and staff trained in CPR.']
  ];

  /* ── tabs ── */
  const TABS = [['setup', 'Setup'], ['suite', 'Recovery suite'], ['members', 'Members'], ['integ', 'Integrations'], ['reports', 'Reports']];
  const f = (id, label, input, why = '') => `<label class="field" for="${id}"><span>${label}</span>${input}${why ? `<small class="su-why">${esc(why)}</small>` : ''}</label>`;
  const mins = (a, b) => Math.max(0, (new Date(b) - new Date(a)) / 60000);
  const hm = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;

  function setup(d) {
    const P = d.profile, T = typeOf(P.type), sv = new Set(P.services || []);
    const comply = COMPLY.filter(([w]) => w === 'all' || (w === 'clinical' && ['hospital', 'clinic', 'rehab', 'longevity'].includes(P.type)) || (w === 'gym' && ['gym', 'team'].includes(P.type))
      || (w === 'hbot' && sv.has('hbot')) || (w === 'cryo' && sv.has('cryo')) || (w === 'heat' && ['sauna', 'plunge', 'infrared', 'contrast', 'bath'].some((k) => sv.has(k))) || (w === 'float' && (sv.has('float') || sv.has('bath'))));
    const ro = FA.cur && FA.role === 'staff';
    return `${account(d)}<section class="card"><div class="card-h"><h2>Your facility</h2>${T ? pill('good', T[1]) : pill('muted', 'Not set up')}</div>
        ${ro ? '<p class="small muted">Owners and managers change the setup.</p>' : ''}
        <form data-submit="fac-profile" class="form-grid"><fieldset class="fac-fs" ${ro ? 'disabled' : ''}>
          ${f('fac-name', 'Name', `<input id="fac-name" name="name" maxlength="80" value="${esc(P.name || '')}" autocomplete="organization">`)}
          ${f('fac-type', 'Kind of facility', `<select id="fac-type" name="type"><option value="">Choose…</option>${TYPES.map(([k, l]) => `<option value="${k}" ${P.type === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}
          ${f('fac-size', 'Members, clients or patients', `<input id="fac-size" name="size" type="number" min="0" max="1000000" value="${esc(P.size ?? '')}">`)}
          ${f('fac-hours', 'Open hours a day', `<input id="fac-hours" name="hours" type="number" min="1" max="24" step="0.5" value="${esc(P.hours ?? 12)}">`, 'Used to work out how busy each unit is.')}
          ${f('fac-price', 'Average price of a session (optional)', `<input id="fac-price" name="price" type="number" min="0" step="1" value="${esc(P.price ?? '')}">`)}
          <fieldset class="fac-svc"><legend>Recovery services you offer</legend>${MODS.map(([k, n]) => `<label><input type="checkbox" name="svc" value="${k}" ${sv.has(k) ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset>
          <div class="form-end"><button class="btn">Save</button></div></fieldset></form></section>
      ${T ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Myo tools for a ${esc(T[1].toLowerCase())}</h2></div>
          <ul class="su-tools">${T[2].filter((r) => OS.views[r]).map((r) => `<li><a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a></li>`).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Before you start</h2><span class="muted small">General points, not legal advice</span></div>
          <ul class="aft-list">${comply.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul></section></div>` : ''}`;
  }

  function account(d) {
    const head = (pillHtml) => `<div class="card-h"><h2>Facility account</h2>${pillHtml}</div>`;
    if (!OS.auth) return '';
    if (!signedIn()) return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}<p class="small">To share this facility with your staff, sign in with your Myo account, then create a facility account. Everyone you add signs in with their own Myo account and sees the same board, members and log.</p><div class="row"><button class="btn sm" data-act="fac-signin">Sign in</button></div></section>`;
    if (FA.list === null) return `<section class="card fac-acct">${head(pill('muted', 'Checking'))}<p class="small muted">Looking for your facility accounts…</p></section>`;
    const others = FA.list.filter((x) => x.id !== FA.cur);
    const pick = FA.list.length ? `<ul class="fac-flist">${FA.list.map((x) => `<li class="${x.id === FA.cur ? 'is-on' : ''}"><span><b>${esc(x.name)}</b><span class="small muted block">You’re ${esc(x.role)} · ${x.staff} staff</span></span>${x.id === FA.cur ? pill('good', 'Open on this device') : `<button class="btn ghost sm" data-act="fac-open" data-id="${esc(x.id)}">Open</button>`}</li>`).join('')}${FA.cur ? '<li><span class="small">Work on this device only instead</span><button class="link small" data-act="fac-open" data-id="">Switch</button></li>' : ''}</ul>` : '';
    if (!FA.cur) {
      const has = d.units.length + d.members.length + d.sessions.length;
      return `<section class="card fac-acct">${head(pill('muted', 'This device only'))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${pick}
        <form data-submit="fac-create" class="row fac-add"><label class="field" for="fac-new-name"><span>Create a facility account</span><input id="fac-new-name" name="name" maxlength="80" required value="${esc(d.profile.name || '')}" placeholder="Your facility’s name"></label><button class="btn sm" ${FA.busy ? 'disabled' : ''}>Create</button></form>
        <p class="fine">You become its owner and can add managers and staff by the email of their Myo account. ${has ? `This device’s ${d.units.length} units, ${d.members.length} members and ${d.sessions.length} sessions are copied into it.` : ''} Joining someone else’s? Ask an owner or manager to add the email you signed in with.</p></section>`;
    }
    const me = OS.auth.user && OS.auth.user.id, canAdd = ['owner', 'manager'].includes(FA.role);
    const roles = FA.role === 'owner' ? [['staff', 'Staff'], ['manager', 'Manager'], ['owner', 'Owner']] : [['staff', 'Staff']];
    const staff = FA.staff || [];
    const conf = FA.confirm === 'delete' ? `<div class="confirm" role="group" aria-label="Delete facility"><p><b>Delete ${esc(FA.name)} and every record in it, for every staff member?</b> This can’t be undone. Export the CSVs on Reports first if you need them.</p><div class="row"><button class="btn danger" data-act="fac-del-go">Delete the facility</button><button class="btn ghost" data-act="fac-del-cancel">Keep it</button></div></div>` : '';
    return `<section class="card fac-acct">${head(pill('good', `Shared · you’re ${esc(FA.role || '')}`))}${FA.err ? `<p class="acct-err">${esc(FA.err)}</p>` : ''}${others.length ? pick : ''}
      <h3 class="dc-h3">Staff at ${esc(FA.name)}</h3>
      <ul class="fac-staff">${staff.map((x) => `<li><span><b>${esc(x.email || 'Member')}</b>${x.user_id === me ? ' <span class="small muted">(you)</span>' : ''}</span>${pill(x.role === 'owner' ? 'good' : 'muted', x.role)}${x.user_id === me ? `<button class="link small" data-act="fac-leave">Leave</button>` : (FA.role === 'owner' || (FA.role === 'manager' && x.role === 'staff')) ? `<button class="link small" data-act="fac-rm" data-id="${esc(x.user_id)}">Remove</button>` : ''}</li>`).join('')}</ul>
      ${canAdd ? `<form data-submit="fac-add-staff" class="row fac-add"><label class="field" for="fac-st-email"><span>Add someone by the email of their Myo account</span><input id="fac-st-email" name="email" type="email" required autocomplete="off" spellcheck="false" placeholder="name@yourclub.com"></label><label class="field" for="fac-st-role"><span>Role</span><select id="fac-st-role" name="role">${roles.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><button class="btn sm">Add</button></form>
        <p class="fine">Owners manage everything; managers add and remove staff and change the setup; staff run the board, members and log. They need a Myo account first: they sign in once, then you add them. Staff changes are recorded.</p>` : '<p class="fine">Owners and managers add and remove staff.</p>'}
      <div class="row">${FA.role === 'owner' ? '<button class="link small" data-act="fac-del-ask">Delete this facility</button>' : ''}</div>${conf}</section>`;
  }

  function suite(d) {
    const now = Date.now(), active = d.active || [];
    const unitRow = (u) => {
      const M = modOf(u.mod), run = active.find((a) => a.unit === u.id), mem = run && d.members.find((m) => m.id === run.member);
      const cleanDue = !u.cleaned || u.cleaned < dayKey(), svcDue = u.due && u.due <= dayKey();
      const state = u.status === 'out' ? pill('muted', 'Out of service') : run ? pill('warn', 'In use') : pill('good', 'Free');
      const el = run ? mins(run.start, now) : 0, over = run && el > (u.max || M[3]);
      return `<li class="fac-unit ${run ? 'is-run' : ''} ${over ? 'is-over' : ''}"><div class="fac-u-h"><b>${esc(u.label)}</b><span class="small muted">${esc(M[1])} · limit ${u.max || M[3]} min</span>${state}</div>
        ${run ? `<div class="fac-run"><span>${esc(mem ? mem.label : 'Member')}</span><b class="num" data-fac-timer="${esc(run.id)}" data-start="${esc(run.start)}" data-max="${u.max || M[3]}">${hm(el)}</b>${over ? '<span class="small">Over the usual limit</span>' : ''}<button class="btn sm" data-act="fac-end" data-id="${esc(run.id)}">End session</button></div>`
          : u.status === 'out' ? '' : `<form data-submit="fac-start" data-unit="${esc(u.id)}" class="fac-start"><label class="sr" for="fac-m-${esc(u.id)}">Member</label><select id="fac-m-${esc(u.id)}" name="member"><option value="">Choose a member…</option>${d.members.map((m) => { const v = verdict(m, u.mod); return `<option value="${esc(m.id)}">${esc(m.label)}${v.k === 'none' ? ' · not screened' : v.k === 'clear' ? '' : ` · ${OUT[v.k][1]}`}</option>`; }).join('')}</select><button class="btn sm">Start</button></form>`}
        <div class="fac-u-f small"><span class="${cleanDue ? 'fac-due' : ''}">${u.cleaned ? `Cleaned ${esc(fmtDate(u.cleaned))}` : 'Not cleaned yet'}</span><button class="link small" data-act="fac-clean" data-id="${esc(u.id)}">Cleaned now</button>
          <span class="${svcDue ? 'fac-due' : ''}">${u.due ? `Service due ${esc(fmtDate(u.due))}` : 'No service date'}</span>
          <button class="link small" data-act="fac-out" data-id="${esc(u.id)}">${u.status === 'out' ? 'Back in service' : 'Take out of service'}</button><button class="link small" data-act="fac-unit-del" data-id="${esc(u.id)}" aria-label="Remove ${esc(u.label)}">Remove</button></div></li>`;
    };
    const endForm = F.endFor ? (() => { const a = active.find((x) => x.id === F.endFor); if (!a) return ''; const u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member) || {}, el = Math.max(1, Math.round(mins(a.start, now)));
      const sc = (n, l) => `<fieldset class="fac-rate"><legend>${l}</legend>${[1, 2, 3, 4, 5].map((v) => `<label><input type="radio" name="${n}" value="${v}"> ${v}</label>`).join('')}</fieldset>`;
      return `<section class="card fac-end"><div class="card-h"><h2>End ${esc(u.label || 'session')} for ${esc(m.label || 'member')}</h2></div>
        <form data-submit="fac-log" data-id="${esc(a.id)}" class="form-grid">
          ${f('fac-min', 'Minutes', `<input id="fac-min" name="min" type="number" min="1" max="600" value="${el}">`)}
          ${sc('eb', 'Energy before (1 low – 5 high)')}${sc('ea', 'Energy after')}${sc('sb', 'Soreness before (1 none – 5 a lot)')}${sc('sa', 'Soreness after')}
          ${f('fac-hr', 'Heart rate (optional)', '<input id="fac-hr" name="hr" type="number" min="25" max="230">')}${f('fac-sys', 'Blood pressure, top', '<input id="fac-sys" name="sys" type="number" min="60" max="260">')}${f('fac-dia', 'Blood pressure, bottom', '<input id="fac-dia" name="dia" type="number" min="30" max="160">')}
          ${f('fac-note', 'Notes', '<input id="fac-note" name="note" maxlength="200">')}
          <label class="dc-unk"><input type="checkbox" name="push" ${validKey(m.key) ? 'checked' : 'disabled'}> Send to the member’s Myo ${validKey(m.key) ? '' : '<span class="muted small">(no key from this member)</span>'}</label>
          <div class="form-end"><button class="btn">Save session</button><button type="button" class="btn ghost" data-act="fac-end-cancel">Back</button></div></form></section>`; })() : '';
    return `${endForm}<section class="card"><div class="card-h"><h2>The board</h2><span class="muted small">${d.units.length} unit${d.units.length === 1 ? '' : 's'} · ${active.length} in use</span></div>
        ${d.units.length ? `<ul class="fac-units">${d.units.map(unitRow).join('')}</ul>` : '<p class="small muted">Add your equipment below. Each unit gets a timer, a cleaning record and a service date.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Add equipment</h2></div>
        <form data-submit="fac-unit" class="form-grid">
          ${f('fac-u-mod', 'Kind', `<select id="fac-u-mod" name="mod">${MODS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>`)}
          ${f('fac-u-label', 'Name on the board', '<input id="fac-u-label" name="label" maxlength="40" placeholder="e.g. Cryo 1, Sauna A" required>')}
          ${f('fac-u-max', 'Session limit, minutes', '<input id="fac-u-max" name="max" type="number" min="1" max="600" placeholder="usual limit">', 'Leave blank for the usual limit; follow the maker’s manual.')}
          ${f('fac-u-due', 'Next service due', '<input id="fac-u-due" name="due" type="date">')}
          <div class="form-end"><button class="btn sm">Add to the board</button></div></form>
        <details class="fac-notes"><summary class="small">Usual limits and setup notes</summary><ul class="aft-list small">${MODS.map(([, n, , mx, note]) => `<li><b>${esc(n)}</b> (${mx} min): ${esc(note)}</li>`).join('')}</ul></details></section>`;
  }

  function members(d) {
    const open = d.members.find((m) => m.id === F.screenFor);
    const scr = open ? `<section class="card fac-screen"><div class="card-h"><h2>Safety screen: ${esc(open.label)}</h2><span class="muted small">Ask each question; tick every yes</span></div>
        <form data-submit="fac-screen" data-id="${esc(open.id)}"><ul class="fac-q">${Q.map(([k, l]) => `<li><label><input type="checkbox" name="q" value="${k}" ${open.screen && open.screen.a && open.screen.a[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <div class="row"><button class="btn">Save the screen</button><button type="button" class="btn ghost" data-act="fac-screen-cancel">Cancel</button></div></form>
        <p class="fine">A screening aid for staff, not a medical assessment. Rescreen every ${RESCREEN_DAYS} days and whenever the member’s health changes. Your facility’s protocols and a clinician’s judgment come first.</p></section>` : '';
    const keyForm = (m) => F.keyFor === m.id ? `<form data-submit="fac-key" data-id="${esc(m.id)}" class="fac-keyf" autocomplete="off"><label class="field" for="fac-key-${esc(m.id)}"><span>The member’s integration key</span><input id="fac-key-${esc(m.id)}" name="key" spellcheck="false" placeholder="myo_ik_…"></label><button class="btn sm">Save key</button><button type="button" class="link small" data-act="fac-key-cancel">Cancel</button>
        <p class="fine">The member makes it in their Myo: Integrations › API › Connect a system, with the “sessions” permission (and “observations” for vitals). It can only add data, never read it, and they can revoke it any time.</p></form>` : '';
    const row = (m) => {
      const due = screenDue(m), used = MODS.filter(([k]) => d.units.some((u) => u.mod === k)), n = d.sessions.filter((x) => x.member === m.id).length;
      const res = used.map(([k, nm]) => { const v = verdict(m, k); return v.k === 'none' ? '' : `<li>${pill(OUT[v.k][0], OUT[v.k][1])} ${esc(nm)}${v.why.length ? `<span class="small muted block">${esc(v.why.map((w) => w.l).join('; '))}</span>` : ''}${v.k === 'c' || (m.screen && m.screen.cleared && m.screen.cleared[k]) ? `<button class="link small" data-act="fac-clear" data-id="${esc(m.id)}" data-mod="${k}">${m.screen.cleared && m.screen.cleared[k] ? 'Remove the clinician’s OK' : 'Record a clinician’s written OK'}</button>` : ''}</li>`; }).join('');
      return `<li class="fac-mem"><div class="fac-m-h"><b>${esc(m.label)}</b>${due ? pill('warn', m.screen && m.screen.at ? 'Rescreen due' : 'Not screened') : pill('good', `Screened ${fmtDate(m.screen.at)}`)}${validKey(m.key) ? pill('good', 'Linked to their Myo') : pill('muted', 'Not linked')}<span class="muted small">${n} session${n === 1 ? '' : 's'}</span></div>
        ${res ? `<ul class="fac-res">${res}</ul>` : ''}
        <div class="row"><button class="btn ghost sm" data-act="fac-screen-open" data-id="${esc(m.id)}">${m.screen && m.screen.at ? 'Rescreen' : 'Screen now'}</button>${validKey(m.key) ? `<span class="small muted">Key ${esc(mask(m.key))}</span><button class="link small" data-act="fac-key-del" data-id="${esc(m.id)}">Remove key</button>` : `<button class="link small" data-act="fac-key-open" data-id="${esc(m.id)}">Link to their Myo</button>`}<button class="link small" data-act="fac-mem-del" data-id="${esc(m.id)}">Remove member</button></div>${keyForm(m)}</li>`;
    };
    return `${scr}<section class="card"><div class="card-h"><h2>Members</h2><span class="muted small">${d.members.length} on this device</span></div>
        <form data-submit="fac-mem" class="row fac-add"><label class="field" for="fac-mem-label"><span>Member name or ID</span><input id="fac-mem-label" name="label" maxlength="60" required placeholder="A member ID keeps names off this device"></label><button class="btn sm">Add member</button></form>
        ${d.members.length ? `<ul class="fac-mems">${d.members.map(row).join('')}</ul>` : ''}</section>`;
  }

  function integ(d) {
    const T = typeOf(d.profile.type), keys = T ? T[3] : Object.keys(INTEG), rest = Object.keys(INTEG).filter((k) => !keys.includes(k));
    const rowH = (k) => { const [n, std, st, how] = INTEG[k]; return `<tr><th scope="row">${esc(n)}</th><td class="small">${esc(std)}</td><td>${pill(...ST[st])}</td><td class="small">${esc(how)}</td></tr>`; };
    const sample = d.units[0] ? payloads(d, { id: 'example', mod: d.units[0].mod, unit: d.units[0].id, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } }) : payloads({ profile: d.profile, units: [] }, { id: 'example', mod: 'cryo', unit: null, min: 3, start: new Date().toISOString(), vitals: { hr: 72 } });
    return `<section class="card"><div class="card-h"><h2>${T ? `For a ${esc(T[1].toLowerCase())}` : 'What connects'}</h2><span class="muted small">Ingest API ${ingestBase() ? pill('good', 'configured') : pill('muted', 'not configured here')}</span></div>
        <div class="tbl-wrap"><table class="tbl fac-int"><thead><tr><th>Connection</th><th>Standard</th><th>Status</th><th>How</th></tr></thead><tbody>${keys.map(rowH).join('')}</tbody></table></div>
        ${T && rest.length ? `<details><summary class="small">Other connections (${rest.length})</summary><div class="tbl-wrap"><table class="tbl fac-int"><tbody>${rest.map(rowH).join('')}</tbody></table></div></details>` : ''}</section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>How a member links to you</h2></div>
          <ol class="aft-steps"><li>In their Myo, the member opens <b>Integrations › API</b> and creates a key for your facility, with the <b>sessions</b> permission (and <b>observations</b> if you take vitals).</li><li>They give you the key (it starts with <span class="mono">myo_ik_</span>). Add it to their row on <button class="link" data-act="fac-tab" data-t="members">Members</button>.</li><li>Every session you log can go straight into their Myo, where it counts toward their Recovery dose and insights.</li><li>They can revoke the key at any time; nothing you send can read their data.</li></ol>
          <p class="fine">The member’s guide: Myo › Integrations › API. Your own systems can use the same key: FHIR R4, HL7 v2 and CSV.</p></section>
        <section class="card"><div class="card-h"><h2>What Myo sends</h2><span class="muted small">Exactly as posted</span></div>
          <pre class="fac-pre">POST /v1/sessions\n${esc(JSON.stringify(sample.session, null, 2))}\n\nPOST /v1/observations\n${esc(JSON.stringify({ items: sample.obs }, null, 2))}</pre></section></div>`;
  }

  function reports(d) {
    const since = dayKey(addDays(new Date(), -30)), S = d.sessions.filter((x) => x.d >= since), P = d.profile;
    const byMod = MODS.map(([k, n]) => { const L = S.filter((x) => x.mod === k); return { k, n, c: L.length, m: L.reduce((a, x) => a + x.min, 0), de: avgDelta(L, 'eb', 'ea'), ds: avgDelta(L, 'sb', 'sa') }; }).filter((x) => x.c);
    const last7 = dayKey(addDays(new Date(), -7)), open = (+P.hours || 12) * 60 * 7;
    const byUnit = d.units.map((u) => { const m = d.sessions.filter((x) => x.unit === u.id && x.d >= last7).reduce((a, x) => a + x.min, 0); return { u, m, pct: Math.round((m / open) * 100) }; });
    const scr = d.members.reduce((a, m) => { const due = screenDue(m); a[due ? 'due' : 'ok']++; return a; }, { ok: 0, due: 0 });
    const sent = S.filter((x) => x.sent === true).length;
    const fmtD = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}`);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Last 30 days</h2><span class="muted small">${S.length} session${S.length === 1 ? '' : 's'}${P.price ? ` · session fees about ${OS.fmt(S.length * +P.price)}` : ''}</span></div>
          ${byMod.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Modality</th><th class="num">Sessions</th><th class="num">Minutes</th><th class="num">Energy change</th><th class="num">Soreness change</th></tr></thead><tbody>${byMod.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.c}</td><td class="num">${Math.round(x.m)}</td><td class="num">${fmtD(x.de)}</td><td class="num">${fmtD(x.ds)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Changes are the average of after minus before, on 1–5 scales, from sessions where both were asked. Members’ own ratings, not a measured outcome.</p>` : '<p class="small muted">No sessions logged yet.</p>'}
          <p class="small">${sent} of ${S.length} sessions went to members’ own Myo.</p></section>
        <section class="card"><div class="card-h"><h2>Use of each unit, last 7 days</h2><span class="muted small">Against ${P.hours || 12} open hours a day</span></div>
          ${byUnit.length ? `<ul class="fac-bars">${byUnit.map(({ u, m, pct }) => `<li><span>${esc(u.label)}</span><span class="fac-bar"><i style="width:${Math.min(100, pct)}%"></i></span><b class="num">${pct}%</b><span class="small muted">${Math.round(m)} min</span></li>`).join('')}</ul>` : '<p class="small muted">Add equipment on the Recovery suite tab.</p>'}
          <p class="small">Screens: ${scr.ok} current, ${scr.due} due or missing.</p></section></div>
      <section class="card"><div class="card-h"><h2>Safety incidents</h2><span class="muted small">${d.incidents.length} logged</span></div>
        <form data-submit="fac-inc" class="form-grid">
          ${f('fac-i-d', 'Date', `<input id="fac-i-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${f('fac-i-unit', 'Unit', `<select id="fac-i-unit" name="unit"><option value="">None</option>${d.units.map((u) => `<option value="${esc(u.id)}">${esc(u.label)}</option>`).join('')}</select>`)}
          ${f('fac-i-what', 'What happened', `<select id="fac-i-what" name="what">${['Felt faint or dizzy', 'Skin redness, burn or cold injury', 'Ear or sinus pain', 'Anxiety or panic', 'Slip or fall', 'Equipment fault', 'Other'].map((x) => `<option>${x}</option>`).join('')}</select>`)}
          ${f('fac-i-act', 'What staff did', '<input id="fac-i-act" name="act" maxlength="200" required>')}
          <div class="form-end"><button class="btn sm">Log incident</button></div></form>
        ${d.incidents.length ? `<ul class="aft-list small">${d.incidents.slice().reverse().slice(0, 20).map((x) => `<li><b>${esc(fmtDate(x.d))}</b> · ${esc(x.what)}${x.unit ? ` · ${esc((d.units.find((u) => u.id === x.unit) || {}).label || '')}` : ''} · ${esc(x.act)}</li>`).join('')}</ul>` : ''}
        <p class="fine">Serious incidents also go to the authority your local law names, and to the equipment maker for device faults.</p></section>
      <section class="card"><div class="card-h"><h2>Export and erase</h2></div>
        <div class="row"><button class="btn ghost sm" data-act="fac-csv" data-k="sessions">Sessions CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="incidents">Incidents CSV</button><button class="btn ghost sm" data-act="fac-csv" data-k="units">Equipment CSV</button><button class="link small" data-act="fac-erase-ask">${FA.cur ? 'Remove this device’s copy' : 'Erase all facility data from this browser'}</button></div>
        ${F.erase ? `<div class="confirm" role="group" aria-label="Erase"><p><b>${FA.cur ? 'Remove this device’s copy of the facility?' : 'Erase everything on this page from this browser?'}</b> ${FA.cur ? 'The shared account keeps everything; this device goes back to working on its own.' : 'Equipment, members, screens, sessions and incidents. Export first if you need them. This can’t be undone.'}</p><div class="row"><button class="btn danger" data-act="fac-erase">Erase</button><button class="btn ghost" data-act="fac-erase-cancel">Keep</button></div></div>` : ''}</section>`;
  }
  function avgDelta(L, b, a) { const xs = L.filter((x) => x.r && x.r[b] && x.r[a]).map((x) => x.r[a] - x.r[b]); return xs.length ? xs.reduce((p, q) => p + q, 0) / xs.length : null; }

  OS.register('facility', {
    title: 'Facility OS', icon: 'work',
    render() {
      const d = read(), body = { setup, suite, members, integ, reports }[F.tab](d);
      return `${OS.ui.head('For staff', 'Facility OS', 'Run Myo at a hospital, clinic, rehab center, wellness center, gym or club: your recovery suite, member safety screens, sessions that reach members’ own Myo, and every integration.')}
        <div class="banner" role="note" id="fac-acct-line">${acctLine()}</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Facility OS">${TABS.map(([k, l]) => `<button role="tab" class="${F.tab === k ? 'on' : ''}" aria-selected="${F.tab === k}" data-act="fac-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="fac">${body}</div>`;
    },
    mount(root) {
      // live timers on the board
      const tick = () => root.querySelectorAll('[data-fac-timer]').forEach((el) => { const m = mins(el.dataset.start, Date.now()); el.textContent = hm(m); el.closest('.fac-unit').classList.toggle('is-over', m > +el.dataset.max); });
      const t = setInterval(tick, 1000);
      if (signedIn() && FA.list === null && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); }
      const sy = setInterval(() => { if (FA.cur) pull(); else paint(); }, 15000);
      if (FA.cur && !FA.syncAt) pull();
      return () => { clearInterval(t); clearInterval(sy); };
    }
  });

  /* ── actions ── */
  const go = (t) => { F.tab = t; F.endFor = null; F.screenFor = null; F.keyFor = null; F.erase = false; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('fac-tab', (el) => go(TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'setup'));
  OS.act('fac-profile', (fm) => {
    const E = fm.elements, svc = [...fm.querySelectorAll('input[name=svc]:checked')].map((x) => x.value), num = (k) => (E[k].value === '' ? null : +E[k].value);
    edit((d) => { d.profile = { name: E.name.value.trim().slice(0, 80), type: typeOf(E.type.value) ? E.type.value : '', size: num('size'), hours: num('hours') || 12, price: num('price'), services: svc }; });
    OS.toast('Facility saved');
  });
  OS.act('fac-unit', (fm) => {
    const E = fm.elements, mod = modOf(E.mod.value), label = E.label.value.trim().slice(0, 40); if (!mod || !label) return;
    const max = +E.max.value || null;
    edit((d) => { d.units.push({ id: uid(), mod: mod[0], label, max: max && max > 0 && max <= 600 ? max : null, due: E.due.value || null, cleaned: null, status: 'in' }); if (d.profile && !(d.profile.services || []).includes(mod[0])) d.profile.services = [...(d.profile.services || []), mod[0]]; });
    OS.toast(`${label} added to the board`);
  });
  OS.act('fac-clean', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.cleaned = dayKey(); }));
  OS.act('fac-out', (el) => edit((d) => { const u = d.units.find((x) => x.id === el.dataset.id); if (u) u.status = u.status === 'out' ? 'in' : 'out'; }));
  OS.act('fac-unit-del', (el) => edit((d) => { d.units = d.units.filter((x) => x.id !== el.dataset.id); d.active = d.active.filter((a) => a.unit !== el.dataset.id); }));
  OS.act('fac-start', (fm) => {
    const d = read(), u = d.units.find((x) => x.id === fm.dataset.unit), m = d.members.find((x) => x.id === fm.elements.member.value);
    if (!u || !m) { OS.toast('Choose a member first'); return; }
    if (screenDue(m)) { OS.toast(`${m.label} needs a safety screen first (Members tab)`); return; }
    const v = verdict(m, u.mod);
    if (v.k === 'c' || v.k === 't') { OS.toast(`${m.label}, ${modOf(u.mod)[1].toLowerCase()}: ${OUT[v.k][1]}. ${v.why.map((w) => w.l).join('; ')}.`); return; }
    edit((x) => { x.active.push({ id: uid(), unit: u.id, member: m.id, start: new Date().toISOString() }); });
    OS.toast(v.k === 's' ? `Started. Staff check: ${v.why.map((w) => w.l).join('; ')}` : `Started ${u.label} for ${m.label}`);
  });
  OS.act('fac-end', (el) => { F.endFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-end-cancel', () => { F.endFor = null; OS.render(); });
  OS.act('fac-log', async (fm) => {
    const d = read(), a = d.active.find((x) => x.id === fm.dataset.id); if (!a) return;
    const E = fm.elements, u = d.units.find((x) => x.id === a.unit) || {}, m = d.members.find((x) => x.id === a.member);
    const rv = (n) => { const c = fm.querySelector(`input[name=${n}]:checked`); return c ? +c.value : null; }, nv = (k) => (E[k].value === '' ? null : +E[k].value);
    const x = { id: a.id, unit: a.unit, member: a.member, mod: u.mod, start: a.start, end: new Date().toISOString(), d: dayKey(new Date(a.start)), min: Math.max(1, Math.min(600, +E.min.value || 1)),
      r: { eb: rv('eb'), ea: rv('ea'), sb: rv('sb'), sa: rv('sa') }, vitals: { hr: nv('hr'), sys: nv('sys'), dia: nv('dia') }, note: E.note.value.trim().slice(0, 200), sent: null };
    const push = E.push && E.push.checked;
    edit((z) => { z.sessions.push(x); z.active = z.active.filter((y) => y.id !== a.id); });
    F.endFor = null; OS.render();
    if (!push) { OS.toast('Session saved'); return; }
    const res = await send(d, x, m);
    edit((z) => { const s = z.sessions.find((y) => y.id === x.id); if (s) s.sent = res.ok ? true : res.msg; });
    OS.toast(res.ok ? `Session saved. ${res.msg}.` : `Session saved here. Not sent: ${res.msg}`);
  });
  OS.act('fac-mem', (fm) => { const label = fm.elements.label.value.trim().slice(0, 60); if (!label) return; edit((d) => { d.members.push({ id: uid(), label, screen: null, key: '' }); }); OS.toast(`${label} added. Screen them before their first session.`); });
  OS.act('fac-mem-del', (el) => edit((d) => { d.members = d.members.filter((m) => m.id !== el.dataset.id); d.active = d.active.filter((a) => a.member !== el.dataset.id); }));
  OS.act('fac-screen-open', (el) => { F.screenFor = el.dataset.id; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('fac-screen-cancel', () => { F.screenFor = null; OS.render(); });
  OS.act('fac-screen', (fm) => {
    const yes = new Set([...fm.querySelectorAll('input[name=q]:checked')].map((x) => x.value));
    F.screenFor = null;
    edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.screen = { at: dayKey(), a: Object.fromEntries(Q.map(([k]) => [k, yes.has(k)])), cleared: {} }; });
    OS.toast(yes.size ? 'Screen saved. Results for each modality are on the member’s row.' : 'Screen saved: nothing to note.');
  });
  OS.act('fac-clear', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (!m || !m.screen) return; m.screen.cleared = m.screen.cleared || {}; if (m.screen.cleared[el.dataset.mod]) delete m.screen.cleared[el.dataset.mod]; else m.screen.cleared[el.dataset.mod] = dayKey(); }));
  OS.act('fac-key-open', (el) => { F.keyFor = el.dataset.id; OS.render(); });
  OS.act('fac-key-cancel', () => { F.keyFor = null; OS.render(); });
  OS.act('fac-key', (fm) => {
    const k = fm.elements.key.value.trim();
    if (!validKey(k)) { OS.toast('That doesn’t look like a Myo integration key (it starts with myo_ik_)'); return; }
    F.keyFor = null; edit((d) => { const m = d.members.find((x) => x.id === fm.dataset.id); if (m) m.key = k; });
    OS.toast('Linked. Sessions you log can now go to the member’s Myo.');
  });
  OS.act('fac-key-del', (el) => edit((d) => { const m = d.members.find((x) => x.id === el.dataset.id); if (m) m.key = ''; }));
  OS.act('fac-inc', (fm) => { const E = fm.elements; edit((d) => { d.incidents.push({ id: uid(), d: E.d.value || dayKey(), unit: E.unit.value || null, what: E.what.value, act: E.act.value.trim().slice(0, 200) }); }); OS.toast('Incident logged'); });
  OS.act('fac-csv', (el) => {
    const d = read(), k = el.dataset.k, q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`, U = (id) => (d.units.find((u) => u.id === id) || {}).label || '', M = (id) => (d.members.find((m) => m.id === id) || {}).label || '';
    const rows = k === 'sessions' ? [['date', 'start', 'minutes', 'modality', 'unit', 'member', 'energy_before', 'energy_after', 'soreness_before', 'soreness_after', 'heart_rate', 'systolic', 'diastolic', 'sent_to_member', 'note'], ...d.sessions.map((x) => [x.d, x.start, x.min, (modOf(x.mod) || [])[1], U(x.unit), M(x.member), x.r.eb, x.r.ea, x.r.sb, x.r.sa, x.vitals.hr, x.vitals.sys, x.vitals.dia, x.sent === true ? 'yes' : x.sent ? `no: ${x.sent}` : 'no', x.note])]
      : k === 'incidents' ? [['date', 'unit', 'what', 'action'], ...d.incidents.map((x) => [x.d, U(x.unit), x.what, x.act])]
      : [['unit', 'modality', 'limit_min', 'status', 'last_cleaned', 'service_due'], ...d.units.map((u) => [u.label, (modOf(u.mod) || [])[1], u.max || (modOf(u.mod) || [])[3], u.status, u.cleaned, u.due])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `myo-facility-${k}-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
  OS.act('fac-erase-ask', () => { F.erase = true; OS.render(); });
  OS.act('fac-erase-cancel', () => { F.erase = false; OS.render(); });
  OS.act('fac-erase', () => { if (FA.cur) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); F.erase = false; go('setup'); OS.toast('This device’s copy was removed. The shared account keeps everything.'); return; } try { localStorage.removeItem(KEY); } catch { /* none */ } F.erase = false; go('setup'); OS.toast('Facility data erased from this browser'); });

  OS.act('fac-signin', () => { if (OS.setup && OS.setup.start) OS.go('profile'); else OS.go('profile'); });
  OS.act('fac-create', async (fm) => {
    const name = fm.elements.name.value.trim().slice(0, 80); if (!name) return;
    FA.busy = 'create'; OS.render();
    const d = read(), r = await rpc('facility_create', { p_name: name, p_profile: { ...d.profile, name } });
    FA.busy = '';
    if (r.error) { FA.err = r.error; OS.render(); return; }
    const fid = r.data, items = diff(EMPTY(), d);
    FA.cur = fid; ls('myo-facility-cur', fid); write({ ...d, profile: { ...d.profile, name } });   // this device's records start the account
    if (items.length) ls(qKey(), JSON.stringify(items));
    FA.list = null; FA.syncAt = null; FA.lastPull = null;
    await loadAccount(); await flush(); OS.render();
    OS.toast(`${name} created. Add your staff below.`);
  });
  OS.act('fac-open', async (el) => {
    FA.cur = el.dataset.id || null; ls('myo-facility-cur', FA.cur); FA.staff = null; FA.syncAt = null; FA.lastPull = FA.cur ? ls(`myo-facility-t@${FA.cur}`) : null; FA.err = '';
    OS.render(); if (FA.cur) { await loadAccount(); await pull(); OS.render(); }
  });
  OS.act('fac-add-staff', async (fm) => {
    const r = await rpc('facility_add_staff', { p_facility: FA.cur, p_email: fm.elements.email.value.trim(), p_role: fm.elements.role.value });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = ''; await loadAccount(); OS.toast(`Added as ${r.data}. They’ll see ${FA.name} under Facility OS when they sign in.`);
  });
  const removeStaff = async (uid, self) => {
    const r = await rpc('facility_remove_staff', { p_facility: FA.cur, p_user: uid });
    if (r.error) { FA.err = r.error; OS.render(); return; }
    FA.err = '';
    if (self) { [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); OS.toast('You left the facility. Its records stay with the other staff.'); }
    FA.list = null; await loadAccount(); OS.render();
  };
  OS.act('fac-rm', (el) => removeStaff(el.dataset.id, false));
  OS.act('fac-leave', () => removeStaff(OS.auth.user.id, true));
  OS.act('fac-del-ask', () => { FA.confirm = 'delete'; OS.render(); });
  OS.act('fac-del-cancel', () => { FA.confirm = null; OS.render(); });
  OS.act('fac-del-go', async () => {
    const r = await rpc('facility_delete', { p_facility: FA.cur }); FA.confirm = null;
    if (r.error) { FA.err = r.error; OS.render(); return; }
    [keyOf(), qKey(), `myo-facility-t@${FA.cur}`].forEach((k) => ls(k, null)); FA.cur = null; ls('myo-facility-cur', null); FA.list = null;
    await loadAccount(); OS.render(); OS.toast('Facility deleted for every staff member');
  });
  // signing in or out changes which facilities this device can open
  OS.on('auth', () => { if (!signedIn()) { FA.list = null; FA.staff = null; } else if (FA.list === null && OS.current === 'facility' && !FA.loading) { FA.loading = true; loadAccount().finally(() => { FA.loading = false; pull(); }); } });

  OS.facility = { read, verdict, payloads, diff, applyRows, MODS, Q, RULES, TYPES, INTEG, validKey };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — TRAINER BUSINESS: run a personal training business, and keep its log ═══
   Today     · today's sessions, and what needs doing: money owed, packages running out, health questions due,
               clients with nothing booked, papers about to expire
   Clients   · each client's details, readiness to train, goals, limits, packages, workouts, progress and account
   Year      · a client's coaching year: purpose, tests, four seasons and reviews (js/ptyear.js)
   Schedule  · bookings (one-off or weekly, one client or a small group), clash warnings, and how each one ended:
               done, no-show, late cancel or cancelled
   Log       · every finished session with its workout, typed the way trainers write it: "Back squat 3x8 135 lb @7"
   Money     · packages and prices, payments and refunds that were taken elsewhere, expenses, invoices, CSV files
   Numbers   · money in and out by month, sessions delivered, show rate, clients who stay, hours used, prepaid sessions
               still owed, and a price calculator
   Setup     · business details, cancellation policy, papers and insurance, launch checklist, locked backups
   How the money works: amounts are whole cents. A sale adds to what a client owes, a payment takes away. A finished
   session uses the oldest package that still has sessions; with none, it is charged at the client's rate. Reopening a
   session puts both back, because balances are always worked out from the records and never stored.
   Myo records payments and never takes them. It gives no tax or legal advice and sends no messages.
   Privacy: client records are about other people. They stay on this device (localStorage "myo-ptbiz"), are never synced,
   never sent to Myo AI, and are left out of the member's own "Download my data" file, which people share with doctors.
   Backups are encrypted with a passphrase (AES-GCM, key from PBKDF2). "Delete my data" removes them. Web only. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const KEY = 'myo-ptbiz';
  const LISTS = ['clients', 'svcs', 'sales', 'sess', 'pays', 'exps', 'invs', 'creds', 'checks', 'out'];
  const SET = { name: '', contact: '', cur: 'USD', rate: 0, len: 60, cancelH: 24, chargeNo: true, chargeLate: true, hours: 20, unit: 'lb', policy: '' };
  const blank = () => ({ v: 1, set: { ...SET }, clients: [], svcs: [], sales: [], sess: [], pays: [], exps: [], invs: [], creds: [], checks: [], out: [], auto: {}, tpl: {}, done: {}, seq: 0, saved: null });
  const shape = (d) => { const b = blank(); if (!d || typeof d !== 'object') return b; LISTS.forEach((k) => { b[k] = Array.isArray(d[k]) ? d[k].filter((x) => x && typeof x === 'object' && x.id) : []; }); b.set = { ...SET, ...(d.set && typeof d.set === 'object' ? d.set : {}) }; b.auto = d.auto && typeof d.auto === 'object' ? d.auto : {}; b.tpl = d.tpl && typeof d.tpl === 'object' ? d.tpl : {}; b.checks = b.checks.map((x) => ({ ...x, a: (OS.ptcoach && OS.ptcoach.cleanA(x.a)) || x.a })).filter((x) => x.a && typeof x.a === 'object'); b.done = d.done && typeof d.done === 'object' ? d.done : {}; { const N = { svcs: ['n', 'p', 'days'], sales: ['n', 'p'], sess: ['len', 'fee', 'eff'], pays: ['a'], exps: ['a'] }; Object.entries(N).forEach(([k, F]) => b[k].forEach((x) => F.forEach((q) => { if (x[q] != null) x[q] = +x[q] || 0; }))); b.sales.forEach((x) => { x.n = Math.max(1, x.n || 1); }); b.clients.forEach((c) => { c.meas = (Array.isArray(c.meas) ? c.meas : []).map((m) => ({ ...m, v: +m.v || 0 })); if (OS.ptyear) { const y = OS.ptyear.cleanY(c.year); if (y) c.year = y; else delete c.year; if (c.years) c.years = (Array.isArray(c.years) ? c.years : []).map(OS.ptyear.cleanY).filter(Boolean); } }); }
    b.seq = +d.seq || 0; b.saved = d.saved || null; return b; };
  let DEMO = null;
  function read() { if (DEMO) return DEMO; try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return blank(); } }
  function write(d) { if (DEMO) { DEMO = d; return true; } try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { OS.toast('This device is out of room, so that wasn’t saved. Back up, then remove old records.'); return false; } }
  const edit = (fn, msg) => { const d = read(); const r = fn(d); if (r === false) return false; const ok = write(d); if (ok && msg) OS.toast(msg); OS.render(); return ok; };
  const TABS = [['today', 'Today'], ['clients', 'Clients'], ['checks', 'Check-ins'], ['sched', 'Schedule'], ['log', 'Session log'], ['money', 'Money'], ['nums', 'Numbers'], ['setup', 'Setup']];
  const U = { tab: 'today', client: null, week: 0, log: null, draft: null, move: null, inv: null, edit: null, q: '', view: 'active', month: null, calc: { take: 5000, tax: 25, exp: 800, wk: 20, wks: 46 }, book: {} };

  /* ── small helpers ── */
  const clean = (v, n = 80) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const text = (v, n = 1500) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
  const byId = (L, id) => L.find((x) => x.id === id) || null;
  const today = () => dayKey(), plus = (d, n) => dayKey(addDays(new Date(`${d}T12:00`), n)), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
  const fd = (d) => (d ? (OS.fmtDate ? OS.fmtDate(d) : d) : '');
  const full = (d) => (d ? new Date(`${d}T12:00`).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' }) : '');
  const wday = (d) => new Date(`${d}T12:00`).toLocaleDateString([], { weekday: 'long' });
  const mins = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const clock = (t) => { const m = mins(t); return m == null ? '' : new Date(2026, 0, 1, Math.floor(m / 60), m % 60).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  // "1,250.50" or "$80" → whole cents, or null
  function cents(v) { const t = String(v == null ? '' : v).replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(t)) return null; const n = Math.round(parseFloat(t) * 100); return Math.abs(n) <= 1e10 ? n : null; }
  const cash = (c, d = read()) => { try { return new Intl.NumberFormat([], { style: 'currency', currency: d.set.cur || 'USD', minimumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100); } catch { return `${(c / 100).toFixed(2)}`; } };
  const amt = (c) => (c / 100).toFixed(2).replace(/\.00$/, '');
  const nm = (d, id) => { const c = byId(d.clients, id); return c ? c.name : 'Removed client'; };

  /* ── the workout line: "Back squat 3x8 135 lb @7" ── */
  function parseLine(t) {
    const m = /^(.{2,60}?)[\s:,-]+(\d{1,2})\s*[x×]\s*(\d{1,3})(?:\s*(?:x|×|at)?\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(kg|kgs|lb|lbs)?)?(?:\s*(?:@|rpe)\s*(\d{1,2}(?:[.,]5)?))?$/i.exec(String(t || '').trim()); if (!m) return null;
    const sets = +m[2], reps = +m[3], w = m[4] ? parseFloat(m[4].replace(',', '.')) : null, rpe = m[6] ? parseFloat(m[6].replace(',', '.')) : null; if (!sets || !reps || sets > 30) return null;
    const known = OS.exlib && OS.exlib.find ? OS.exlib.find(m[1]) : null; return { n: known ? known.name : clean(m[1], 60), sets, reps, w, u: w == null ? null : /kg/i.test(m[5] || '') ? 'kg' : m[5] ? 'lb' : read().set.unit, rpe: rpe >= 1 && rpe <= 10 ? rpe : null };
  }
  function parseWork(t) { const ex = [], notes = []; String(t || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean).slice(0, 60).forEach((l) => { const x = parseLine(l); if (x) ex.push(x); else notes.push(clean(l, 200)); }); return { ex, notes }; }
  const lineOf = (x) => `${x.n} ${x.sets}x${x.reps}${x.w != null ? ` ${x.w} ${x.u}` : ''}${x.rpe ? ` @${x.rpe}` : ''}`;

  /* ── the ledger ── */
  const BILL = ['done', 'noshow', 'late'];
  const LABEL = { booked: 'Booked', done: 'Done', noshow: 'No-show', late: 'Late cancel', cancel: 'Cancelled' };
  const usedOf = (d, sale) => d.sess.filter((x) => x.sale === sale.id && BILL.includes(x.st)).length;
  const leftOf = (d, sale) => Math.max(0, sale.n - usedOf(d, sale));
  const live = (sale, on) => !sale.exp || sale.exp >= on;
  // the package a session on this day would use: the one that runs out of time first, then the oldest
  const nextSale = (d, cid, on) => d.sales.filter((q) => q.c === cid && q.d <= on && live(q, on) && leftOf(d, q) > 0).sort((a, b) => (a.exp || '9999').localeCompare(b.exp || '9999') || a.d.localeCompare(b.d))[0] || null;
  const credits = (d, cid, on = today()) => d.sales.filter((q) => q.c === cid && live(q, on)).reduce((n, q) => n + leftOf(d, q), 0);
  function balance(d, cid) { return d.sales.filter((q) => q.c === cid).reduce((n, q) => n + q.p, 0) + d.sess.filter((x) => x.c === cid && BILL.includes(x.st)).reduce((n, x) => n + (x.fee || 0), 0) - d.pays.filter((p) => p.c === cid).reduce((n, p) => n + p.a, 0); }
  // how a booking ended. Only a session that counts uses a package or adds a charge
  function settle(d, x, st) {
    x.sale = null; x.fee = 0; x.st = st; const counts = st === 'done' || (st === 'noshow' && d.set.chargeNo) || (st === 'late' && d.set.chargeLate); if (!counts) return x;
    const q = nextSale(d, x.c, x.d); if (q) x.sale = q.id; else { const c = byId(d.clients, x.c); x.fee = c && c.rate != null ? c.rate : d.set.rate || 0; } return x;
  }
  // clashes: another booking at the same time. People in one group don't clash with each other
  function clash(d, q, skip) { const a = mins(q.t), b = a + q.len; if (a == null) return []; return d.sess.filter((x) => x.id !== skip && x.d === q.d && x.st === 'booked' && !(q.g && x.g === q.g) && mins(x.t) < b && mins(x.t) + x.len > a); }
  const worth = (d, x) => { const q = x.sale && byId(d.sales, x.sale); return q ? Math.round(q.p / q.n) : x.fee || 0; };

  /* ── readiness to train ── */
  function ready(d, c) {
    const out = [], on = today(), H = c.health || {};
    if (!H.d) out.push(['Health questions not done', 'warn']); else if (gap(H.d, on) > 365) out.push(['Health questions are over a year old', 'warn']);
    if (H.need && !H.ok) out.push(['Waiting for a clinician’s OK', 'warn']);
    if (!c.waiver) out.push(['No signed agreement', 'muted']); if (!c.emg) out.push(['No emergency contact', 'muted']); if (c.minor && !c.guard) out.push(['Parent or guardian’s consent needed', 'warn']); return out;
  }
  function todo(d) {
    const on = today(), out = (OS.ptcoach ? OS.ptcoach.todo(d) : []).concat(OS.ptyear ? OS.ptyear.todo(d) : []), act = d.clients.filter((c) => c.st === 'active');
    d.sess.filter((x) => x.st === 'booked' && x.d < on).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 8).forEach((x) => out.push({ k: 'open', t: `${nm(d, x.c)}, ${fd(x.d)}: say how the session went`, c: x.c, s: x.id }));
    act.forEach((c) => { ready(d, c).filter((r) => r[1] === 'warn').forEach((r) => out.push({ k: 'ready', t: `${c.name}: ${r[0].charAt(0).toLowerCase()}${r[0].slice(1)}`, c: c.id })); });
    d.clients.forEach((c) => { const b = balance(d, c.id); if (b > 0) out.push({ k: 'owe', t: `${c.name} owes ${cash(b, d)}`, c: c.id }); });
    act.forEach((c) => { const had = d.sales.some((q) => q.c === c.id && q.n > 1), n = credits(d, c.id); if (had && n <= 2) out.push({ k: 'pack', t: `${c.name} has ${n} session${n === 1 ? '' : 's'} left`, c: c.id }); d.sales.filter((q) => q.c === c.id && q.exp && q.exp >= on && gap(on, q.exp) <= 14 && leftOf(d, q) > 0).forEach((q) => out.push({ k: 'exp', t: `${c.name}: ${leftOf(d, q)} unused, package ends ${fd(q.exp)}`, c: c.id })); if (!d.sess.some((x) => x.c === c.id && x.st === 'booked' && x.d >= on)) out.push({ k: 'none', t: `${c.name} has nothing booked`, c: c.id }); });
    d.clients.filter((c) => c.st === 'lead' && c.next && c.next <= on).forEach((c) => out.push({ k: 'lead', t: `Follow up with ${c.name}`, c: c.id }));
    d.creds.filter((x) => x.exp && gap(on, x.exp) <= 45).forEach((x) => out.push({ k: 'cred', t: `${x.n} ${x.exp < on ? 'ended' : 'ends'} ${fd(x.exp)}` }));
    if (d.clients.length && !DEMO && (!d.saved || gap(d.saved, on) >= 14)) out.push({ k: 'save', t: d.saved ? `Last backup was ${fd(d.saved)}` : 'You have no backup yet' }); return out;
  }

  /* ── business numbers ── */
  const inM = (L, m, k = 'd') => L.filter((x) => String(x[k]).slice(0, 7) === m), sum = (L, k) => L.reduce((n, x) => n + (x[k] || 0), 0);
  function month(d, m) {
    const S = inM(d.sess, m), hrs = new Map(); S.filter((x) => x.st === 'done').forEach((x) => hrs.set(x.g ? `${x.g}|${x.d}` : x.id, x.len));
    const n = (k) => S.filter((x) => x.st === k).length, inn = sum(inM(d.pays, m), 'a'), out = sum(inM(d.exps, m), 'a'), done = n('done'), miss = n('noshow') + n('late');
    return { m, in: inn, out, net: inn - out, done, miss, cancel: n('cancel'), show: done + miss ? done / (done + miss) : null, earned: S.filter((x) => BILL.includes(x.st)).reduce((q, x) => q + worth(d, x), 0), hours: [...hrs.values()].reduce((a, b) => a + b, 0) / 60, clients: new Set(S.filter((x) => x.st === 'done').map((x) => x.c)).size };
  }
  const months = (n) => Array.from({ length: n }, (_, i) => { const t = new Date(); return dayKey(new Date(t.getFullYear(), t.getMonth() - (n - 1 - i), 15)).slice(0, 7); });
  // of the clients trained 31 to 60 days ago, how many also trained in the last 30
  function stay(d, on = today()) { const inn = (a, b) => new Set(d.sess.filter((x) => x.st === 'done' && gap(x.d, on) >= a && gap(x.d, on) <= b).map((x) => x.c)), was = inn(31, 60), now = inn(0, 30), k = [...was].filter((c) => now.has(c)).length; return { was: was.size, kept: k, rate: was.size ? k / was.size : null }; }
  const owed = (d, on = today()) => d.sales.filter((q) => live(q, on)).reduce((r, q) => { const n = leftOf(d, q); return { n: r.n + n, a: r.a + Math.round((q.p / q.n) * n) }; }, { n: 0, a: 0 });
  function price(c) { const tax = clamp(+c.tax || 0, 0, 80) / 100, need = (+c.take || 0) / (1 - tax) + (+c.exp || 0), n = (+c.wk || 0) * (+c.wks || 0) / 12; return n > 0 ? { per: need / n, n, need } : null; }
  const invTotal = (v) => sum(v.lines, 'a'), invPaid = (d, v) => d.pays.filter((p) => p.inv === v.id).reduce((n, p) => n + p.a, 0);
  // money already taken and tied to no invoice counts toward a new one, oldest first, whole payments only
  function linkPaid(d, v) { let left = invTotal(v); d.pays.filter((p) => p.c === v.c && !p.inv && p.a > 0).sort((a, b) => a.d.localeCompare(b.d)).forEach((p) => { if (p.a <= left) { p.inv = v.id; left -= p.a; } }); return v; }
  // everything a client was charged for that is on no invoice yet
  function unbilled(d, cid) { return d.sales.filter((q) => q.c === cid && !q.inv && q.p > 0).map((q) => ({ k: 'sale', id: q.id, t: `${q.name}${q.n > 1 && !q.name.includes(String(q.n)) ? ` (${q.n} sessions)` : ''}, ${full(q.d)}`, a: q.p })).concat(d.sess.filter((x) => x.c === cid && !x.inv && x.fee > 0 && BILL.includes(x.st)).map((x) => ({ k: 'sess', id: x.id, t: `${x.st === 'done' ? 'Training session' : LABEL[x.st]}, ${full(x.d)}`, a: x.fee }))); }

  /* ── files ── */
  function give(name, data, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  const cell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = `'${t}`; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const csv = (rows) => `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`;
  const TABLES = {
    payments: (d) => [['Date', 'Client', 'Amount', 'How', 'Invoice', 'Note']].concat(d.pays.slice().sort((a, b) => a.d.localeCompare(b.d)).map((p) => [p.d, nm(d, p.c), (p.a / 100).toFixed(2), p.how, (byId(d.invs, p.inv) || {}).no || '', p.note])),
    expenses: (d) => [['Date', 'What', 'Kind', 'Amount']].concat(d.exps.slice().sort((a, b) => a.d.localeCompare(b.d)).map((x) => [x.d, x.n, x.k, (x.a / 100).toFixed(2)])),
    sessions: (d) => [['Date', 'Time', 'Client', 'Minutes', 'Result', 'Value', 'Paid by', 'Workout']].concat(d.sess.filter((x) => x.st !== 'booked').sort((a, b) => a.d.localeCompare(b.d)).map((x) => [x.d, x.t, nm(d, x.c), x.len, LABEL[x.st], (worth(d, x) / 100).toFixed(2), x.sale ? 'Package' : x.fee ? 'Single charge' : '', (x.ex || []).map(lineOf).join('; ')]))
  };
  const b64 = (u) => { let s = ''; new Uint8Array(u).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s); }, un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function keyFrom(pass, salt, iter) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  async function lock(d, pass) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000; const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFrom(pass, salt, iter), new TextEncoder().encode(JSON.stringify(d))); return JSON.stringify({ format: 'myo-trainer-backup', version: 1, made: today(), iter, salt: b64(salt), iv: b64(iv), data: b64(data) }); }
  async function unlock(t, pass) { let j; try { j = JSON.parse(t); } catch { throw new Error('That isn’t a trainer backup file.'); } if (!j || j.format !== 'myo-trainer-backup' || !(j.iter >= 1e5 && j.iter <= 5e6)) throw new Error('That isn’t a trainer backup file.'); let raw; try { raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(j.iv) }, await keyFrom(pass, un64(j.salt), j.iter), un64(j.data)); } catch { throw new Error('That passphrase doesn’t open this file.'); } return shape(JSON.parse(new TextDecoder().decode(raw))); }
  async function copy(t, msg) { try { await navigator.clipboard.writeText(t); OS.toast(msg); } catch { OS.toast('Couldn’t copy here. Select the text and copy it yourself.'); } }

  /* ── an example business, in memory only ── */
  function sample() {
    const d = blank(), t = today(), id = (p, i) => `${p}${i}`; Object.assign(d.set, { name: 'Example Strength Coaching', contact: 'hello@example.com', rate: 9000, hours: 24 });
    d.svcs = [{ id: 'v1', name: '10 sessions', n: 10, p: 80000, days: 120 }, { id: 'v2', name: 'Single session', n: 1, p: 9000, days: 0 }, { id: 'v3', name: 'Monthly, 8 sessions', n: 8, p: 60000, days: 31 }];
    [['Client A', 'active', 'Get stronger for hiking'], ['Client B', 'active', 'Return to lifting after a break'], ['Client C', 'active', 'First pull-up'], ['Client D', 'lead', 'Asked about mornings']].forEach(([n, st, goal], i) => d.clients.push({ id: id('c', i), name: n, st, goal, since: plus(t, -70), health: i < 2 ? { d: plus(t, -60), need: false, ok: null } : {}, waiver: i < 3 ? plus(t, -60) : null, emg: i < 2 ? 'On file' : '', meas: [], notes: '', next: i === 3 ? t : null }));
    d.sales = [{ id: 's0', c: 'c0', name: '10 sessions', n: 10, p: 80000, d: plus(t, -63), exp: plus(t, 57) }, { id: 's1', c: 'c1', name: 'Monthly, 8 sessions', n: 8, p: 60000, d: plus(t, -21), exp: plus(t, 10) }];
    d.pays = [{ id: 'p0', c: 'c0', a: 80000, d: plus(t, -63), how: 'Card', note: '' }, { id: 'p1', c: 'c1', a: 30000, d: plus(t, -21), how: 'Bank transfer', note: 'Half now' }]; d.exps = [{ id: 'e0', d: plus(t, -20), n: 'Studio rent', k: 'Rent', a: 40000 }, { id: 'e1', d: plus(t, -9), n: 'Insurance', k: 'Insurance', a: 3500 }];
    let k = 0; const add = (c, off, time, st, w) => { const x = { id: id('x', k++), c, d: plus(t, off), t: time, len: 60, st: 'booked', where: 'Studio' }; if (st !== 'booked') settle(d, x, st); if (w) x.ex = [{ n: 'Back Squat', sets: 3, reps: 8, w, u: 'lb', rpe: 7 }, { n: 'Dumbbell Row', sets: 3, reps: 10, w: 40, u: 'lb', rpe: 7 }]; d.sess.push(x); };
    for (let i = 0; i < 8; i++) add('c0', -56 + i * 7, '09:00', i === 5 ? 'noshow' : 'done', i === 5 ? 0 : 95 + i * 5); [-19, -15, -12, -8, -5].forEach((o, i) => add('c1', o, '17:30', 'done', 65 + i * 5)); add('c2', -3, '12:00', 'done', 55); add('c0', 0, '09:00', 'booked'); add('c1', 0, '17:30', 'booked'); add('c0', 7, '09:00', 'booked'); d.clients.slice(0, 2).forEach((c, i) => Object.assign(c, { okmsg: true, ciDay: new Date(`${plus(t, -i)}T12:00`).getDay(), tok: `example-${i}`, plan: 2, contact: `client${i + 1}@example.com` })); d.checks = [[0, -14, { s: 4, e: 4, o: 2, r: 2, f: 4, p: 0, h: 2 }], [0, -7, { s: 4, e: 4, o: 2, r: 2, f: 3, p: 0, h: 2, win: 'Squats felt easy' }], [1, -15, { s: 4, e: 3, o: 3, r: 3, f: 3, p: 0, h: 1 }], [1, -8, { s: 3, e: 3, o: 3, r: 3, f: 3, p: 0, h: 1 }], [1, -1, { s: 2, e: 2, o: 4, r: 3, f: 2, p: 1, pw: 'right knee on stairs', h: 0, ask: 'Can we move to mornings?' }]].map(([i, o, a], q) => ({ id: `q${q}`, c: `c${i}`, d: plus(t, o), a, seen: o < -1 })); d.creds = [{ id: 'k0', n: 'CPR and AED', exp: plus(t, 30) }, { id: 'k1', n: 'Liability insurance', exp: plus(t, 200) }]; return d;
  }

  /* ── screens ── */
  const btn = (act, label, data = {}, cls = 'ghost sm') => `<button type="button" class="btn ${cls}" data-act="ptb-${act}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(String(v))}"`).join(' ')}>${label}</button>`;
  const fld = (label, name, val = '', attr = '') => `<label class="field"><span>${label}</span><input name="${name}" value="${esc(val == null ? '' : String(val))}" ${attr}></label>`;
  const sel = (label, name, opts, val) => `<label class="field"><span>${label}</span><select name="${name}">${opts.map(([v, l]) => `<option value="${esc(String(v))}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  const who = (d, id) => `<button type="button" class="link" data-act="ptb-client" data-id="${esc(id)}">${esc(nm(d, id))}</button>`;
  const empty = (t, b = '') => `<p class="small">${t}</p>${b}`;
  const card = (h, body, side = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${side}</div>${body}</section>`;
  function row(d, x, date) {
    const c = byId(d.clients, x.c), r = c ? ready(d, c).filter((q) => q[1] === 'warn') : [], past = x.d <= today();
    return `<li class="ptb-s" data-st="${x.st}"><div class="ptb-when"><b class="num">${esc(clock(x.t))}</b><small>${date ? esc(fd(x.d)) : `${x.len} min`}</small></div><div class="ptb-who">${who(d, x.c)}<small>${[x.where, x.g ? 'Small group' : '', x.st === 'booked' ? `${credits(d, x.c, x.d)} prepaid left` : ''].filter(Boolean).map(esc).join(' · ')}</small>${x.st === 'booked' ? r.map((q) => `<small class="ptb-flag">${esc(q[0])}</small>`).join('') : ''}${U.move === x.id ? `<form data-submit="ptb-move" data-id="${esc(x.id)}" class="ptb-form row">${fld('Date', 'd', x.d, 'type="date" required')}${fld('Time', 't', x.t, 'type="time" required')}<button class="btn sm">Move it</button></form>` : ''}</div>
      <div class="ptb-do">${x.st === 'booked' ? `${past ? btn('log', 'Log session', { id: x.id }, 'sm') : ''}<details class="ptb-more"><summary class="btn ghost sm">More</summary><div>${past ? btn('end', 'No-show', { id: x.id, st: 'noshow' }) : ''}${btn('end', 'Late cancel', { id: x.id, st: 'late' })}${btn('end', 'Cancelled', { id: x.id, st: 'cancel' })}${btn('moveask', 'Move', { id: x.id })}${btn('remind', 'Copy a reminder', { id: x.id })}</div></details>` : `<span class="small muted">${LABEL[x.st]}</span>`}</div></li>`;
  }
  function todayTab(d) {
    const on = today(), L = d.sess.filter((x) => x.d === on && x.st !== 'cancel').sort((a, b) => a.t.localeCompare(b.t)), T = todo(d), M = month(d, on.slice(0, 7));
    if (!d.clients.length) return card('Start your business log', `<p>Add your first client, book a session, and log it when it’s done. Myo works out what each client owes and how many sessions they have left.</p><div class="row">${btn('tab', 'Add a client', { t: 'clients' }, '')}${btn('demo', 'See an example business')}</div><p class="fine">Records stay on this device. Set your prices and policy on the Setup and Money tabs.</p>`);
    const ACT = { owe: 'Take payment', pack: 'Sell a package', none: 'Book', ready: 'Open', exp: 'Open', lead: 'Open', open: 'Log it' };
    return `<div class="ptb-tiles"><div><span>Today</span><b class="num">${L.length}</b><small>session${L.length === 1 ? '' : 's'}</small></div><div><span>Money in this month</span><b class="num">${cash(M.in, d)}</b><small>${cash(M.out, d)} spent</small></div><div><span>Owed to you</span><b class="num">${cash(d.clients.reduce((n, c) => n + Math.max(0, balance(d, c.id)), 0), d)}</b><small>by all clients</small></div><div><span>Sessions you owe</span><b class="num">${owed(d).n}</b><small>already sold</small></div></div>
      ${card('Today', L.length ? `<ul class="ptb-list">${L.map((x) => row(d, x)).join('')}</ul>` : empty('Nothing booked today.', btn('tab', 'Open the schedule', { t: 'sched' })), `<span class="muted small">${esc(wday(on))}</span>`)}
      ${card('To do', T.length ? `<ul class="ptb-todo">${T.slice(0, 14).map((x) => `<li><span>${esc(x.t)}</span>${x.y ? btn('client', 'Open', { id: x.y }).replace('ptb-client', 'pty-open') : x.go ? btn('tab', 'Open', { t: x.go }) : x.s ? btn('log', ACT.open, { id: x.s }) : x.c ? btn('client', ACT[x.k] || 'Open', { id: x.c }) : btn('tab', 'Setup', { t: 'setup' })}</li>`).join('')}</ul>${T.length > 14 ? `<p class="small muted">And ${T.length - 14} more.</p>` : ''}` : empty('All clear.'))}`;
  }
  const STS = [['active', 'Active'], ['lead', 'Enquiry'], ['paused', 'Paused'], ['past', 'Past']];
  function clientForm(d, c) {
    c = c || { st: 'active', health: {} }; const H = c.health || {};
    return `<form data-submit="ptb-client-save" data-id="${esc(c.id || '')}" class="ptb-form" autocomplete="off"><div class="ptb-two">${fld('Name', 'name', c.name, 'required maxlength="60"')}${sel('Status', 'st', STS, c.st)}${fld('Phone or email', 'contact', c.contact, 'maxlength="80"')}${fld('Emergency contact', 'emg', c.emg, 'maxlength="100"')}${fld('Goal', 'goal', c.goal, 'maxlength="140"')}${fld(`Price per session (blank: your usual)`, 'rate', c.rate == null ? '' : amt(c.rate), 'inputmode="decimal"')}${fld('How they found you', 'src', c.src, 'maxlength="60"')}${fld('Follow up on', 'next', c.next, 'type="date"')}</div>
      <fieldset class="ptb-set"><legend>Ready to train</legend><p class="small">Have them answer health questions before the first session. The <a href="https://eparmedx.com/" target="_blank" rel="noopener">PAR-Q+<span class="sr"> (opens a new tab)</span></a> is free and widely used. Record only the result here, not their answers.</p><div class="ptb-two">${fld('Health questions done on', 'hd', H.d, 'type="date"')}${fld('Agreement signed on', 'waiver', c.waiver, 'type="date"')}</div><label class="ptb-ck"><input type="checkbox" name="need" ${H.need ? 'checked' : ''}> The answers mean they need a clinician’s OK first</label>${fld('Clinician’s OK received on', 'okd', H.ok, 'type="date"')}<label class="ptb-ck"><input type="checkbox" name="minor" ${c.minor ? 'checked' : ''}> Under 18</label>${fld('Parent or guardian’s consent on', 'guard', c.guard, 'type="date"')}</fieldset>
      ${OS.ptcoach ? OS.ptcoach.formBits(c) : ''}
      <label class="field"><span>Limits and what to avoid</span><textarea name="limits" rows="2" maxlength="500">${esc(c.limits || '')}</textarea></label><label class="field"><span>Notes</span><textarea name="notes" rows="2" maxlength="1500">${esc(c.notes || '')}</textarea></label>
      <div class="row"><button class="btn">${c.id ? 'Save changes' : 'Add client'}</button>${c.id || d.clients.length ? btn('edit', 'Cancel', { id: '' }) : ''}</div></form>`;
  }
  function clientsTab(d) {
    const c = byId(d.clients, U.client); if (c) return clientPage(d, c); if (U.edit === 'new' || !d.clients.length) return card('New client', clientForm(d, null));
    const q = U.q.toLowerCase(), L = d.clients.filter((x) => (U.view === 'all' || x.st === U.view) && (!q || x.name.toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
    return card('Clients', `<div class="row"><div class="seg sm" role="tablist" aria-label="Which clients">${STS.concat([['all', 'All']]).map(([k, l]) => `<button role="tab" aria-selected="${U.view === k}" data-act="ptb-view" data-k="${k}">${l} <span class="num">${k === 'all' ? d.clients.length : d.clients.filter((x) => x.st === k).length}</span></button>`).join('')}</div></div>
      ${L.length ? `<ul class="ptb-list">${L.map((x) => { const b = balance(d, x.id), next = d.sess.filter((s) => s.c === x.id && s.st === 'booked' && s.d >= today()).sort((p, s) => (p.d + p.t).localeCompare(s.d + s.t))[0]; return `<li class="ptb-s"><div class="ptb-who">${who(d, x.id)}<small>${[x.goal, OS.ptyear && x.year ? OS.ptyear.label(x.year) : ''].filter(Boolean).map(esc).join(' · ')}</small></div><div class="ptb-nums"><span><b class="num">${credits(d, x.id)}</b> left</span><span>${b > 0 ? `<b class="num">${cash(b, d)}</b> owed` : b < 0 ? `<b class="num">${cash(-b, d)}</b> in credit` : 'Paid up'}</span><span>${next ? `Next ${esc(fd(next.d))}` : 'Nothing booked'}</span></div></li>`; }).join('')}</ul>` : empty('Nobody here.')}`, btn('edit', 'Add a client', { id: 'new' }, 'sm'));
  }
  const spark = (P) => { if (P.length < 2) return ''; const v = P.map((x) => x[1]), lo = Math.min(...v), hi = Math.max(...v); return `<svg class="cns-line" viewBox="0 0 150 34" aria-hidden="true"><path d="${P.map((x, i) => `${i ? 'L' : 'M'}${(3 + (i / (P.length - 1)) * 144).toFixed(1)} ${(30 - ((x[1] - lo) / (hi - lo || 1)) * 26).toFixed(1)}`).join('')}"/></svg>`; };
  function lifts(d, cid) { const m = {}; d.sess.filter((x) => x.c === cid && x.st === 'done').sort((a, b) => a.d.localeCompare(b.d)).forEach((x) => (x.ex || []).forEach((e) => { if (!(e.w > 0) || e.reps > 12) return; const k = `${e.n}|${e.u}`, v = OS.training ? OS.training.e1rm(e.w, e.reps) : e.w; const L = m[k] = m[k] || []; const l = L[L.length - 1]; if (l && l[0] === x.d) l[1] = Math.max(l[1], v); else L.push([x.d, v]); })); return Object.entries(m).map(([k, L]) => ({ n: k.split('|')[0], u: k.split('|')[1], L })).sort((a, b) => b.L.length - a.L.length); }
  const HOW = ['Card', 'Cash', 'Bank transfer', 'Payment app', 'Check', 'Other'];
  function clientPage(d, c) {
    if (U.edit === c.id) return card(`Edit ${esc(c.name)}`, clientForm(d, c)); const b = balance(d, c.id), R = ready(d, c), sales = d.sales.filter((q) => q.c === c.id).sort((p, q) => q.d.localeCompare(p.d)), S = d.sess.filter((x) => x.c === c.id), done = S.filter((x) => x.st !== 'booked').sort((p, q) => (q.d + q.t).localeCompare(p.d + p.t)), up = S.filter((x) => x.st === 'booked').sort((p, q) => (p.d + p.t).localeCompare(q.d + q.t)), U1 = unbilled(d, c.id), Lf = lifts(d, c.id), P = d.pays.filter((p) => p.c === c.id).sort((p, q) => q.d.localeCompare(p.d)), I = d.invs.filter((v) => v.c === c.id), meas = {}; (c.meas || []).forEach((m) => { (meas[`${m.k}|${m.u}`] = meas[`${m.k}|${m.u}`] || []).push([m.d, m.v]); });
    return `<div class="row">${btn('client', '← All clients', { id: '' })}</div>
      ${card(esc(c.name), `${c.goal ? `<p>${esc(c.goal)}</p>` : ''}<div class="ptb-tiles"><div><span>Sessions left</span><b class="num">${credits(d, c.id)}</b></div><div><span>${b < 0 ? 'In credit' : 'Owes'}</span><b class="num">${cash(Math.abs(b), d)}</b></div><div><span>Sessions done</span><b class="num">${S.filter((x) => x.st === 'done').length}</b></div></div>
        ${R.length ? `<ul class="ptb-todo">${R.map((r) => `<li><span>${esc(r[0])}</span></li>`).join('')}</ul>` : '<p class="small">Health questions, agreement and emergency contact are on file.</p>'}${c.limits ? `<p><b>Limits:</b> ${esc(c.limits)}</p>` : ''}${c.notes ? `<p class="small">${esc(c.notes)}</p>` : ''}${c.contact ? `<p class="small muted">${esc(c.contact)}</p>` : ''}`, btn('edit', 'Edit', { id: c.id }))}
      ${OS.ptyear ? OS.ptyear.clientCard(d, c) : ''}${OS.ptcoach ? OS.ptcoach.clientCard(d, c) : ''}<div class="ptb-cols">${card('Next sessions', `${up.length ? `<ul class="ptb-list">${up.slice(0, 6).map((x) => row(d, x, true)).join('')}</ul>` : ''}${bookForm(d, c.id)}`)}
      ${card('Packages and payments', `${sales.length ? `<ul class="ptb-todo">${sales.slice(0, 6).map((q) => `<li><span><b>${esc(q.name)}</b><small>${leftOf(d, q)} of ${q.n} left · ${cash(q.p, d)}${q.exp ? ` · ends ${esc(fd(q.exp))}` : ''}</small></span>${usedOf(d, q) || q.inv ? '' : btn('unsell', 'Remove', { id: q.id })}</li>`).join('')}</ul>` : ''}
        ${d.svcs.length ? `<form data-submit="ptb-sell" data-id="${esc(c.id)}" class="ptb-form row">${sel('Sell', 'v', d.svcs.map((v) => [v.id, `${v.name}, ${cash(v.p, d)}`]))}${fld('On', 'd', today(), 'type="date" required')}<button class="btn sm">Add</button></form>` : `<p class="small">Add your packages on the Money tab to sell one here.</p>`}
        <form data-submit="ptb-pay" data-id="${esc(c.id)}" class="ptb-form row">${fld('Payment received', 'a', b > 0 ? amt(b) : '', 'required inputmode="decimal"')}${sel('How', 'how', HOW.map((h) => [h, h]))}${fld('On', 'd', today(), 'type="date" required')}${I.some((v) => invPaid(d, v) < invTotal(v)) ? sel('For invoice', 'inv', [['', 'None']].concat(I.filter((v) => invPaid(d, v) < invTotal(v)).map((v) => [v.id, v.no]))) : ''}<button class="btn sm">Record</button></form><p class="fine">Record money you’ve already taken. Myo doesn’t charge cards. For a refund, type a minus amount.</p>
        ${P.length ? `<ul class="ptb-todo">${P.slice(0, 6).map((p) => `<li><span>${p.a < 0 ? 'Refund ' : ''}<b class="num">${cash(Math.abs(p.a), d)}</b><small>${esc(p.how)} · ${esc(fd(p.d))}</small></span>${btn('unpay', 'Remove', { id: p.id })}</li>`).join('')}</ul>` : ''}
        ${U1.length ? btn('invoice', `Make an invoice for ${cash(sum(U1, 'a'), d)} of charges`, { id: c.id }, 'sm') : ''}${I.map((v) => `<p class="small">${btn('inv', esc(v.no), { id: v.id })} ${cash(invTotal(v), d)}, ${invPaid(d, v) >= invTotal(v) ? 'paid' : 'not fully paid'}</p>`).join('')}`)}</div>
      ${card('Progress', `${Lf.length ? `<ul class="cns-meas">${Lf.slice(0, 8).map((x) => `<li><div><b>${esc(x.n)}</b><small>Estimated best single</small></div>${spark(x.L)}<div><b class="num">${Math.round(x.L[x.L.length - 1][1])}</b> ${esc(x.u)}<small>${x.L.length > 1 ? `From ${Math.round(x.L[0][1])} on ${esc(fd(x.L[0][0]))}` : 'First record'}</small></div></li>`).join('')}</ul>` : empty('Log weights in sessions and each lift shows up here.')}
        ${Object.entries(meas).map(([k, L]) => { L.sort((p, q) => p[0].localeCompare(q[0])); const [n, u] = k.split('|'); return `<p class="small"><b>${esc(n)}</b> ${L.slice(-6).map((m) => `<span class="num">${m[1]}</span> ${esc(u)} (${esc(fd(m[0]))})`).join(', ')}</p>`; }).join('')}
        <form data-submit="ptb-meas" data-id="${esc(c.id)}" class="ptb-form row">${fld('Measure', 'k', '', 'required maxlength="40" list="ptb-mk" placeholder="Waist"')}${fld('Value', 'v', '', 'required inputmode="decimal"')}${fld('Unit', 'u', '', 'maxlength="12" placeholder="in"')}${fld('On', 'd', today(), 'type="date" required')}<button class="btn ghost sm">Add</button></form><datalist id="ptb-mk"><option value="Body weight"><option value="Waist"><option value="Push-ups"><option value="Plank"><option value="Resting pulse"></datalist>`)}
      ${card('Session history', done.length ? `<ul class="ptb-hist">${done.slice(0, 40).map((x) => hist(d, x)).join('')}</ul>` : empty('No finished sessions yet.'))}
      ${card('Remove this client', `<p class="small">Remove their details and keep the money records under a number, or delete everything. Tax and insurance rules may need you to keep some records, so check before you delete.</p><div class="row">${btn('anon', 'Remove personal details', { id: c.id })}${btn('erase', 'Delete everything', { id: c.id })}</div>`)}`;
  }
  const hist = (d, x, withName) => `<li><div class="row"><b>${esc(fd(x.d))}</b>${withName ? who(d, x.c) : ''}<span class="small muted">${LABEL[x.st]}${x.sale ? ', from a package' : x.fee ? `, ${cash(x.fee, d)}` : ''}${x.eff ? `, effort ${x.eff} of 10` : ''}</span><span class="ptb-sp"></span>${x.st === 'done' ? `${btn('log', 'Edit', { id: x.id })}${btn('share', 'Copy summary', { id: x.id })}` : ''}${btn('reopen', 'Undo', { id: x.id })}</div>${(x.ex || []).length ? `<p class="small">${x.ex.map((e) => esc(lineOf(e))).join(' · ')}</p>` : ''}${x.note ? `<p class="small muted">${esc(x.note)}</p>` : ''}</li>`;
  function bookForm(d, cid) {
    const act = d.clients.filter((c) => c.st === 'active' || c.st === 'lead').sort((a, b) => a.name.localeCompare(b.name)), B = U.book; if (!act.length && !cid) return empty('Add a client first.');
    return `<form data-submit="ptb-book" class="ptb-form" autocomplete="off">${cid ? `<input type="hidden" name="c" value="${esc(cid)}">` : `<fieldset class="ptb-set"><legend>Who (pick more than one for a small group)</legend><div class="ptb-pick">${act.map((c) => `<label class="ptb-ck"><input type="checkbox" name="c" value="${esc(c.id)}"> ${esc(c.name)}</label>`).join('')}</div></fieldset>`}<div class="ptb-two four">${fld('Date', 'd', B.d || today(), 'type="date" required')}${fld('Time', 't', B.t || '09:00', 'type="time" required')}${fld('Minutes', 'len', B.len || d.set.len, 'type="number" min="10" max="240" required')}${sel('Repeat', 'rep', [[1, 'Just once'], [4, 'Weekly, 4 weeks'], [8, 'Weekly, 8 weeks'], [12, 'Weekly, 12 weeks']], 1)}</div>${fld('Where', 'where', B.where || '', 'maxlength="60" placeholder="Studio, online, their home"')}<button class="btn sm">Book</button></form>`;
  }
  function schedTab(d) {
    const mon = (() => { const n = new Date(), w = (n.getDay() + 6) % 7; return dayKey(addDays(n, U.week * 7 - w)); })(), days = Array.from({ length: 7 }, (_, i) => plus(mon, i)), up = d.sess.filter((x) => x.st === 'booked' && x.d >= today());
    return `${card(`${esc(fd(days[0]))} to ${esc(fd(days[6]))}`, days.map((k) => { const L = d.sess.filter((x) => x.d === k && x.st !== 'cancel').sort((a, b) => a.t.localeCompare(b.t)); return `<h3 class="ptb-day ${k === today() ? 'now' : ''}">${esc(wday(k))} <span class="muted small">${esc(fd(k))}</span></h3>${L.length ? `<ul class="ptb-list">${L.map((x) => row(d, x)).join('')}</ul>` : '<p class="small muted">Free</p>'}`; }).join(''), `<div class="row">${btn('week', 'Earlier', { n: -1 })}${U.week ? btn('week', 'This week', { n: 0 }) : ''}${btn('week', 'Later', { n: 1 })}</div>`)}
      ${card('Book a session', bookForm(d))}${up.length ? card('Your calendar', `<p class="small">Download your ${up.length} upcoming session${up.length === 1 ? '' : 's'} for your phone or computer calendar. Names go into that calendar too.</p>${btn('ics', 'Download calendar file')}`) : ''}`;
  }
  function logForm(d, x) {
    const c = byId(d.clients, x.c), last = d.sess.filter((q) => q.c === x.c && q.id !== x.id && q.st === 'done' && (q.ex || []).length && q.d <= x.d).sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t))[0], q = x.st === 'booked' ? nextSale(d, x.c, x.d) : null, t = U.draft != null ? U.draft : (x.ex || []).map(lineOf).join('\n'), R = c ? ready(d, c).filter((r) => r[1] === 'warn') : [];
    return card(`${x.st === 'done' ? 'Edit' : 'Log'} ${esc(nm(d, x.c))}, ${esc(fd(x.d))}`, `${R.length ? `<p class="banner"><strong>Before you train:</strong> ${R.map((r) => esc(r[0])).join('. ')}.</p>` : ''}${c && c.limits ? `<p><b>Limits:</b> ${esc(c.limits)}</p>` : ''}${last ? `<div class="ptb-last"><b>Last time, ${esc(fd(last.d))}</b><p class="small">${last.ex.map((e) => esc(lineOf(e))).join('<br>')}</p>${btn('again', 'Start from this', { id: x.id, from: last.id })}</div>` : ''}
      <form data-submit="ptb-done" data-id="${esc(x.id)}" class="ptb-form"><label class="field"><span>Workout, one exercise on each line</span><textarea name="w" id="ptb-w" rows="7" maxlength="4000" placeholder="Back squat 3x8 135 ${d.set.unit} @7&#10;Push-up 3x12&#10;Farmer carry 40 yards">${esc(t)}</textarea></label><p class="small muted" id="ptb-read" aria-live="polite"></p><div class="ptb-two">${fld('Effort for the whole session (1 to 10)', 'eff', x.eff || '', 'type="number" min="1" max="10"')}${fld('Note', 'note', x.note || '', 'maxlength="400"')}</div>
      ${x.st === 'booked' ? `<p class="small">${q ? `Uses 1 of ${leftOf(d, q)} sessions left on ${esc(q.name)}.` : `No package to use, so ${esc(nm(d, x.c))} will owe ${cash(c && c.rate != null ? c.rate : d.set.rate || 0, d)}.`}</p>` : ''}<div class="row"><button class="btn">${x.st === 'done' ? 'Save changes' : 'Finish session'}</button>${btn('logx', 'Cancel')}</div></form>`);
  }
  function logTab(d) { const L = d.sess.filter((x) => x.st !== 'booked').sort((a, b) => (b.d + b.t).localeCompare(a.d + a.t)); return card('Session log', L.length ? `<ul class="ptb-hist">${L.slice(0, 80).map((x) => hist(d, x, true)).join('')}</ul>${L.length > 80 ? `<p class="small muted">Showing the latest 80 of ${L.length}. The file has them all.</p>` : ''}` : empty('Finished sessions appear here.'), L.length ? btn('csv', 'Download CSV', { k: 'sessions' }) : ''); }
  const KINDS = ['Rent', 'Equipment', 'Insurance', 'Education', 'Software', 'Marketing', 'Travel', 'Fees', 'Other'];
  function moneyTab(d) {
    const E = d.exps.slice().sort((a, b) => b.d.localeCompare(a.d)), O = d.clients.map((c) => [c, balance(d, c.id)]).filter(([, b]) => b > 0).sort((a, b) => b[1] - a[1]);
    return `${card('Who owes you', O.length ? `<ul class="ptb-todo">${O.map(([c, b]) => `<li><span><b>${esc(c.name)}</b><small>${cash(b, d)}</small></span>${btn('client', 'Open', { id: c.id })}</li>`).join('')}</ul>` : empty('Nobody owes you anything.'))}
      <div class="ptb-cols">${card('Your packages', `${d.svcs.length ? `<ul class="ptb-todo">${d.svcs.map((v) => `<li><span><b>${esc(v.name)}</b><small>${cash(v.p, d)}, ${v.n} session${v.n === 1 ? '' : 's'}${v.n > 1 ? `, ${cash(Math.round(v.p / v.n), d)} each` : ''}${v.days ? `, use within ${v.days} days` : ''}</small></span>${btn('unsvc', 'Remove', { id: v.id })}</li>`).join('')}</ul>` : ''}<form data-submit="ptb-svc" class="ptb-form">${fld('Name', 'name', '', 'required maxlength="60" placeholder="10 sessions"')}<div class="ptb-two">${fld('Sessions', 'n', '', 'type="number" min="1" max="200" required')}${fld('Price', 'p', '', 'required inputmode="decimal"')}${fld('Use within (days, blank: no limit)', 'days', '', 'type="number" min="1" max="1000"')}</div><button class="btn sm">Add package</button></form><p class="fine">Some places limit how prepaid sessions can expire, and some have extra rules for training contracts. Check yours.</p>`)}
      ${card('Expenses', `<form data-submit="ptb-exp" class="ptb-form">${fld('What', 'n', '', 'required maxlength="80"')}<div class="ptb-two">${fld('Amount', 'a', '', 'required inputmode="decimal"')}${sel('Kind', 'k', KINDS.map((k) => [k, k]))}${fld('On', 'd', today(), 'type="date" required')}</div><button class="btn sm">Add expense</button></form>${E.length ? `<ul class="ptb-todo">${E.slice(0, 12).map((x) => `<li><span><b>${esc(x.n)}</b><small>${cash(x.a, d)} · ${esc(x.k)} · ${esc(fd(x.d))}</small></span>${btn('unexp', 'Remove', { id: x.id })}</li>`).join('')}</ul>` : ''}`)}</div>
      ${card('For your accountant', `<p class="small">Every payment and expense, with dates. Myo doesn’t work out your taxes.</p><div class="row">${btn('csv', 'Payments CSV', { k: 'payments' })}${btn('csv', 'Expenses CSV', { k: 'expenses' })}${btn('csv', 'Sessions CSV', { k: 'sessions' })}</div>`)}`;
  }
  function numsTab(d) {
    const L = months(6).map((m) => month(d, m)), M = L[5], max = Math.max(1, ...L.map((x) => Math.max(x.in, x.out))), st = stay(d), O = owed(d), wk = d.sess.filter((x) => x.st === 'done' && gap(x.d, today()) >= 0 && gap(x.d, today()) < 28), hrs = [...new Map(wk.map((x) => [x.g ? `${x.g}|${x.d}` : x.id, x.len])).values()].reduce((a, b) => a + b, 0) / 60 / 4, C = U.calc, P = price(C), mn = (m) => new Date(`${m}-15T12:00`).toLocaleDateString([], { month: 'short' }), pc = (v) => (v == null ? '–' : `${Math.round(v * 100)}%`);
    return `${card('Last six months', `<div class="ptb-bars" role="img" aria-label="Money in and out by month: ${L.map((x) => `${mn(x.m)} in ${cash(x.in, d)}, out ${cash(x.out, d)}`).join('; ')}">${L.map((x) => `<div><span><i style="height:${((x.in / max) * 100).toFixed(1)}%"></i><i class="o" style="height:${((x.out / max) * 100).toFixed(1)}%"></i></span><b class="num">${cash(x.net, d)}</b><small>${mn(x.m)}</small></div>`).join('')}</div><p class="small ptb-key"><i></i> Money in <i class="o"></i> Money out. The number is what’s left, before tax.</p>`)}
      ${card('How it’s going', `<dl class="cel-facts wide"><div><dt>Sessions this month</dt><dd><b class="num">${M.done}</b><small>with ${M.clients} client${M.clients === 1 ? '' : 's'}</small></dd></div><div><dt>Show rate this month</dt><dd><b class="num">${pc(M.show)}</b><small>${M.miss} no-show${M.miss === 1 ? '' : 's'} or late cancels</small></dd></div><div><dt>Clients who stayed</dt><dd><b class="num">${pc(st.rate)}</b><small>${st.was ? `${st.kept} of ${st.was} who trained last month also trained this month` : 'Needs two months of sessions'}</small></dd></div><div><dt>Average per session this month</dt><dd><b class="num">${M.done + M.miss ? cash(Math.round(M.earned / (M.done + M.miss)), d) : '–'}</b><small>from packages and single sessions</small></dd></div><div><dt>Hours trained a week</dt><dd><b class="num">${hrs.toFixed(1)}</b><small>${d.set.hours ? `${Math.round((hrs / d.set.hours) * 100)}% of your ${d.set.hours} open hours` : ''}</small></dd></div><div><dt>Sold but not trained yet</dt><dd><b class="num">${O.n}</b><small>${cash(O.a, d)} of work you still owe</small></dd></div></dl><p class="fine">Money in counts when you record a payment. Prepaid sessions aren’t fully earned until you’ve trained them, so don’t spend all of it.</p>`)}
      ${card('What should I charge?', `<div class="ptb-two" id="ptb-calc">${[['take', 'Take home each month'], ['tax', 'Set aside for tax (%)'], ['exp', 'Costs each month'], ['wk', 'Paid sessions a week'], ['wks', 'Weeks you work a year']].map(([k, l]) => `<label class="field"><span>${l}</span><input type="number" min="0" data-calc="${k}" value="${esc(String(C[k]))}"></label>`).join('')}</div><p id="ptb-price" aria-live="polite">${priceLine(d, P)}</p><p class="fine">The tax figure is your own guess. Ask an accountant for the right one.</p>`)}`;
  }
  const priceLine = (d, P) => (P ? `Charge about <b class="num ptb-big">${cash(Math.ceil(P.per) * 100, d)}</b> a session. That’s ${P.n.toFixed(0)} sessions a month to bring in ${cash(Math.round(P.need) * 100, d)}.` : 'Fill in sessions and weeks to see a price.');
  const START = [['ins', 'Liability insurance in place'], ['cert', 'Training certification current'], ['cpr', 'CPR and AED certificate current'], ['reg', 'Business registered, and any local licence'], ['bank', 'Separate bank account'], ['agree', 'Client agreement checked by a lawyer'], ['screen', 'Health questions ready for every new client'], ['plan', 'Emergency plan for each place you train'], ['pol', 'Cancellation policy written down'], ['priv', 'Clients told what you keep about them, and how to have it deleted']];
  function setupTab(d) {
    const s = d.set;
    return `${card('Your business', `<form data-submit="ptb-set" class="ptb-form"><div class="ptb-two">${fld('Business name', 'name', s.name, 'maxlength="60"')}${fld('Contact on invoices', 'contact', s.contact, 'maxlength="100"')}${sel('Currency', 'cur', ['USD', 'CAD', 'GBP', 'EUR', 'AUD', 'AED', 'OMR', 'SAR', 'QAR'].map((c) => [c, c]), s.cur)}${fld('Usual price for one session', 'rate', s.rate ? amt(s.rate) : '', 'inputmode="decimal"')}${fld('Usual length (minutes)', 'len', s.len, 'type="number" min="10" max="240"')}${fld('Hours open for training a week', 'hours', s.hours, 'type="number" min="1" max="100"')}${sel('Weights in', 'unit', [['lb', 'Pounds'], ['kg', 'Kilograms']], s.unit)}${fld('Hours’ notice to cancel', 'cancelH', s.cancelH, 'type="number" min="0" max="168"')}</div><label class="ptb-ck"><input type="checkbox" name="chargeLate" ${s.chargeLate ? 'checked' : ''}> A late cancel uses a session</label><label class="ptb-ck"><input type="checkbox" name="chargeNo" ${s.chargeNo ? 'checked' : ''}> A no-show uses a session</label><label class="field"><span>Note at the bottom of invoices</span><textarea name="policy" rows="2" maxlength="400">${esc(s.policy)}</textarea></label><button class="btn">Save</button></form>`)}
      ${card('Papers that expire', `${d.creds.length ? `<ul class="ptb-todo">${d.creds.map((x) => `<li><span><b>${esc(x.n)}</b><small>${x.exp ? `Ends ${esc(fd(x.exp))}` : 'No end date'}</small></span>${btn('uncred', 'Remove', { id: x.id })}</li>`).join('')}</ul>` : ''}<form data-submit="ptb-cred" class="ptb-form row">${fld('What', 'n', '', 'required maxlength="60" list="ptb-cl"')}${fld('Ends', 'exp', '', 'type="date" required')}<button class="btn ghost sm">Add</button></form><datalist id="ptb-cl"><option value="Liability insurance"><option value="Training certification"><option value="CPR and AED"><option value="Business licence"><option value="First aid"></datalist><p class="fine">Myo reminds you on the Today tab from 45 days before.</p>`)}
      ${card('Before you take paying clients', `<div class="ptb-start">${START.map(([k, l]) => `<label class="ptb-ck"><input type="checkbox" data-change="ptb-start" data-k="${k}" ${d.done[k] ? 'checked' : ''}> ${l}</label>`).join('')}</div>`, `<span class="muted small">${START.filter(([k]) => d.done[k]).length} of ${START.length}</span>`)}
      ${DEMO ? '' : card('Backup', `<p>These records are only on this device. If it’s lost or the browser is cleared, they’re gone, so back up often. The file is locked with your passphrase.</p><form data-submit="ptb-backup" class="ptb-form row" autocomplete="off">${fld('Passphrase (10 characters or more)', 'p', '', 'type="password" minlength="10" required autocomplete="new-password"')}<button class="btn sm">Download backup</button></form><details><summary>Restore from a backup</summary><form data-submit="ptb-restore" class="ptb-form row" autocomplete="off"><label class="field"><span>Backup file</span><input type="file" name="f" accept=".json,application/json" required></label>${fld('Its passphrase', 'p', '', 'type="password" required autocomplete="off"')}<button class="btn ghost sm">Replace with this backup</button></form></details><p class="fine">Myo can’t recover a lost passphrase. ${d.saved ? `Last backup ${esc(fd(d.saved))}.` : ''}</p>`)}
      ${card('Client privacy', '<p class="small">Client records stay on this device. They aren’t synced, sent to Myo AI or included when you download your own Myo data. Anyone who can unlock this device and open Myo can see them, so use a screen lock. If you share a device, don’t keep client records on it. Myo isn’t a medical record and can’t sign a HIPAA agreement.</p>')}`;
  }
  function invoiceView(d, v) {
    const paid = invPaid(d, v), tot = invTotal(v);
    return `<div class="row ptb-np">${btn('inv', '← Back', { id: '' })}${btn('print', 'Print or save as PDF', {}, 'sm')}${btn('uninv', 'Delete invoice', { id: v.id })}</div><section class="card ptb-inv" id="ptb-inv"><div class="ptb-ih"><div><h2>${esc(d.set.name || 'Personal training')}</h2><p class="small">${esc(d.set.contact)}</p></div><div><b>Invoice ${esc(v.no)}</b><p class="small">Date ${esc(full(v.d))}<br>Due ${esc(full(v.due))}</p></div></div><p>For <b>${esc(v.to)}</b></p><table class="tbl"><thead><tr><th scope="col">What</th><th scope="col">Amount</th></tr></thead><tbody>${v.lines.map((l) => `<tr><td>${esc(l.t)}</td><td class="num">${cash(l.a, d)}</td></tr>`).join('')}<tr><th scope="row">Total</th><td class="num"><b>${cash(tot, d)}</b></td></tr>${paid ? `<tr><th scope="row">Paid</th><td class="num">${cash(paid, d)}</td></tr><tr><th scope="row">Still due</th><td class="num"><b>${cash(Math.max(0, tot - paid), d)}</b></td></tr>` : ''}</tbody></table>${d.set.policy ? `<p class="small">${esc(d.set.policy)}</p>` : ''}</section><p class="fine ptb-np">No sales tax is added. If you have to charge it, build it into your prices or use invoicing software that handles tax.</p>`;
  }

  OS.register('ptbiz', {
    title: 'Trainer business', icon: 'ptbiz',
    render() {
      const d = read(), x = byId(d.sess, U.log), v = byId(d.invs, U.inv);
      return `${OS.ui.head('For personal trainers', 'Trainer business', 'Your clients, bookings, session log and money in one place.')}<div class="cel ptb">${DEMO ? `<div class="banner ptb-np"><strong>Example business.</strong> The clients are made up and nothing you do here is saved. ${btn('undemo', 'Leave the example')}</div>` : ''}
        <div class="seg kt-tabs ptb-np" role="tablist" aria-label="Trainer business">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="ptb-tab" data-t="${k}">${l}</button>`).join('')}</div>${v ? invoiceView(d, v) : x ? logForm(d, x) : U.year && OS.ptyear && byId(d.clients, U.year) ? OS.ptyear.view(d) : { today: todayTab, clients: clientsTab, checks: (q) => (OS.ptcoach ? OS.ptcoach.tab(q) : ''), sched: schedTab, log: logTab, money: moneyTab, nums: numsTab, setup: setupTab }[U.tab](d)}</div>`;
    },
    mount(root) {
      const w = root.querySelector('#ptb-w'); if (w) { const up = () => { U.draft = w.value; const P = parseWork(w.value), e = root.querySelector('#ptb-read'); if (e) e.textContent = w.value.trim() ? `${P.ex.length} exercise${P.ex.length === 1 ? '' : 's'} read${P.notes.length ? `. Kept as notes: ${P.notes.slice(0, 3).join('; ')}` : ''}` : ''; }; w.addEventListener('input', up); if (w.value) up(); }
      const c = root.querySelector('#ptb-calc'); if (c) c.addEventListener('input', (e) => { const k = e.target.dataset.calc; if (!k) return; U.calc[k] = +e.target.value || 0; root.querySelector('#ptb-price').innerHTML = priceLine(read(), price(U.calc)); });
    }
  });

  /* ── actions ── */
  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  const on = (n, f) => OS.act(`ptb-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : ''), dt = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
  const reset = () => { U.log = null; U.draft = null; U.inv = null; U.edit = null; U.move = null; U.year = null; U.yed = false; U.yrev = null; };
  on('tab', (el) => { reset(); U.client = null; U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'today'; OS.render(); top(); });
  on('demo', () => { DEMO = sample(); if (OS.ptyear) OS.ptyear.sample(DEMO); reset(); U.client = null; U.tab = 'today'; OS.render(); top(); });
  on('undemo', () => { DEMO = null; reset(); U.client = null; U.tab = 'today'; OS.render(); top(); });
  on('client', (el) => { reset(); U.client = el.dataset.id || null; U.tab = 'clients'; OS.render(); top(); });
  on('view', (el) => { U.view = el.dataset.k; OS.render(); });
  on('edit', (el) => { U.edit = el.dataset.id || null; OS.render(); top(); });
  on('client-save', (f) => {
    const name = clean(val(f, 'name'), 60), rate = val(f, 'rate').trim() ? cents(val(f, 'rate')) : null; if (!name) return; if (val(f, 'rate').trim() && (rate == null || rate < 0)) { OS.toast('Type the price as a number, such as 85.'); return; } let nid = null;
    edit((d) => { let c = byId(d.clients, f.dataset.id); if (!c) { c = { id: uid(), since: today(), meas: [] }; d.clients.push(c); } nid = c.id; Object.assign(c, { name, st: STS.some(([k]) => k === val(f, 'st')) ? val(f, 'st') : 'active', contact: clean(val(f, 'contact')), emg: clean(val(f, 'emg'), 100), goal: clean(val(f, 'goal'), 140), rate, src: clean(val(f, 'src'), 60), next: dt(val(f, 'next')), waiver: dt(val(f, 'waiver')), minor: f.elements.minor.checked, guard: dt(val(f, 'guard')), limits: text(val(f, 'limits'), 500), notes: text(val(f, 'notes')), health: { d: dt(val(f, 'hd')), need: f.elements.need.checked, ok: dt(val(f, 'okd')) } }); if (OS.ptcoach) OS.ptcoach.fromForm(f, c); U.edit = null; U.client = nid; }, 'Client saved'); top();
  });
  function former(d) { const n = d.clients.filter((c) => c.anon).length + 1; return `Former client ${n}`; }
  on('anon', (el) => { if (!window.confirm('Remove this client’s name, contact, health, notes and workouts? The money records stay. This can’t be undone.')) return; edit((d) => { const c = byId(d.clients, el.dataset.id); if (!c) return false; const n = former(d); Object.keys(c).forEach((k) => { if (k !== 'id') delete c[k]; }); Object.assign(c, { name: n, st: 'past', anon: true, meas: [], health: {} }); d.sess = d.sess.filter((x) => x.c !== c.id || x.st !== 'booked'); d.sess.forEach((x) => { if (x.c === c.id) { delete x.ex; delete x.note; delete x.eff; delete x.where; } }); d.pays.forEach((p) => { if (p.c === c.id) p.note = ''; }); d.invs.forEach((v) => { if (v.c === c.id) v.to = n; }); d.checks = d.checks.filter((x) => x.c !== c.id); d.out = d.out.filter((x) => x.c !== c.id); U.client = null; }, 'Personal details removed'); });
  on('erase', (el) => { if (!window.confirm('Delete this client and all their sessions, payments and invoices? This can’t be undone.')) return; edit((d) => { const id = el.dataset.id; d.clients = d.clients.filter((c) => c.id !== id); ['sales', 'sess', 'pays', 'invs', 'checks', 'out'].forEach((k) => { d[k] = d[k].filter((x) => x.c !== id); }); U.client = null; }, 'Client deleted'); });
  on('book', (f) => {
    const ids = [...new FormData(f).getAll('c')], d0 = dt(val(f, 'd')), t = val(f, 't'), len = clamp(Math.round(+val(f, 'len')) || 60, 10, 240), rep = clamp(+val(f, 'rep') || 1, 1, 12), where = clean(val(f, 'where'), 60); if (!ids.length) { OS.toast('Pick at least one client.'); return; } if (!d0 || mins(t) == null) return;
    const d = read(), hit = []; for (let i = 0; i < rep; i++) clash(d, { d: plus(d0, i * 7), t, len }).forEach((x) => hit.push(`${nm(d, x.c)}, ${fd(x.d)} at ${clock(x.t)}`)); if (hit.length && !window.confirm(`This overlaps with ${hit.slice(0, 3).join('; ')}${hit.length > 3 ? ` and ${hit.length - 3} more` : ''}. Book it anyway?`)) return;
    U.book = { d: d0, t, len, where }; edit((q) => { for (let i = 0; i < rep; i++) { const g = ids.length > 1 ? uid() : null; ids.filter((c) => byId(q.clients, c)).forEach((c) => q.sess.push({ id: uid(), c, d: plus(d0, i * 7), t, len, where, st: 'booked', ...(g ? { g } : {}) })); } }, rep > 1 ? `${rep} weeks booked` : 'Booked');
  });
  on('week', (el) => { const n = +el.dataset.n; U.week = n ? U.week + n : 0; OS.render(); });
  on('moveask', (el) => { U.move = U.move === el.dataset.id ? null : el.dataset.id; OS.render(); });
  on('move', (f) => { const d0 = dt(val(f, 'd')), t = val(f, 't'); if (!d0 || mins(t) == null) return; const d = read(), x = byId(d.sess, f.dataset.id); if (!x) return; const hit = clash(d, { d: d0, t, len: x.len, g: x.g }, x.id); if (hit.length && !window.confirm(`This overlaps with ${nm(d, hit[0].c)} at ${clock(hit[0].t)}. Move it anyway?`)) return; U.move = null; edit((q) => { const y = byId(q.sess, x.id); y.d = d0; y.t = t; }, 'Moved'); });
  on('end', (el) => { const st = el.dataset.st; if (!['noshow', 'late', 'cancel'].includes(st)) return; edit((d) => { const x = byId(d.sess, el.dataset.id); if (!x || x.st !== 'booked') return false; settle(d, x, st); }, LABEL[st]); });
  on('reopen', (el) => { if (!window.confirm('Put this session back to booked? Its charge or package use is undone. The workout is kept.')) return; edit((d) => { const x = byId(d.sess, el.dataset.id); if (!x) return false; if (x.inv) { OS.toast('This session is on an invoice. Delete the invoice first.'); return false; } x.st = 'booked'; x.sale = null; x.fee = 0; }, 'Back to booked'); });
  on('log', (el) => { reset(); U.log = el.dataset.id; OS.render(); top(); });
  on('logx', () => { reset(); OS.render(); });
  on('again', (el) => { const q = byId(read().sess, el.dataset.from); if (q) U.draft = (q.ex || []).map(lineOf).join('\n'); OS.render(); });
  on('done', (f) => { const P = parseWork(val(f, 'w')), eff = Math.round(+val(f, 'eff')), note = [text(val(f, 'note'), 400)].concat(P.notes).filter(Boolean).join('. ').slice(0, 900); const id = f.dataset.id; U.log = null; U.draft = null; edit((d) => { const x = byId(d.sess, id); if (!x) return false; if (x.st === 'booked') settle(d, x, 'done'); x.ex = P.ex; x.note = note; x.eff = eff >= 1 && eff <= 10 ? eff : null; }, 'Session logged'); top(); });
  on('share', (el) => { const d = read(), x = byId(d.sess, el.dataset.id); if (x) copy(`Your session on ${fd(x.d)}\n${(x.ex || []).map(lineOf).join('\n')}${x.eff ? `\nEffort: ${x.eff} of 10` : ''}\nSessions left: ${credits(d, x.c)}`, 'Summary copied. Paste it into a message. Your private note isn’t in it.'); });
  on('remind', (el) => { const d = read(), x = byId(d.sess, el.dataset.id); if (x) copy(`Hi ${nm(d, x.c).split(' ')[0]}, a reminder of your training session on ${wday(x.d)}, ${fd(x.d)} at ${clock(x.t)}${x.where ? `, ${x.where}` : ''}.${d.set.cancelH ? ` If you can’t make it, please tell me at least ${d.set.cancelH} hours before.` : ''}`, 'Reminder copied. Paste it into a message.'); });
  on('ics', () => { const d = read(), L = d.sess.filter((x) => x.st === 'booked' && x.d >= today()); if (OS.care && OS.care.ics) give('training-sessions.ics', OS.care.ics(L.map((x) => ({ uid: x.id, d: x.d, time: x.t, dur: x.len, title: `Training: ${nm(d, x.c)}`, where: x.where, alarm: 30 }))), 'text/calendar'); });
  on('svc', (f) => { const p = cents(val(f, 'p')), n = Math.round(+val(f, 'n')), name = clean(val(f, 'name'), 60); if (p == null || p < 0 || !(n >= 1 && n <= 200) || !name) { OS.toast('Check the price and number of sessions.'); return; } edit((d) => { d.svcs.push({ id: uid(), name, n, p, days: clamp(Math.round(+val(f, 'days')) || 0, 0, 1000) }); }, 'Package added'); });
  on('sell', (f) => { const d0 = dt(val(f, 'd')); if (!d0) return; edit((d) => { const v = byId(d.svcs, val(f, 'v')); if (!v || !byId(d.clients, f.dataset.id)) return false; d.sales.push({ id: uid(), c: f.dataset.id, name: v.name, n: v.n, p: v.p, d: d0, exp: v.days ? plus(d0, v.days) : null }); }, 'Added to their account'); });
  on('pay', (f) => { const a = cents(val(f, 'a')), d0 = dt(val(f, 'd')); if (!a || !d0) { OS.toast('Type the amount as a number, such as 85.'); return; } edit((d) => { const inv = val(f, 'inv'); d.pays.push({ id: uid(), c: f.dataset.id, a, d: d0, how: HOW.includes(val(f, 'how')) ? val(f, 'how') : 'Other', note: '', ...(inv && byId(d.invs, inv) ? { inv } : {}) }); }, a < 0 ? 'Refund recorded' : 'Payment recorded'); });
  const drop = (n, list, ask) => on(n, (el) => { if (!window.confirm(ask)) return; edit((d) => { d[list] = d[list].filter((x) => x.id !== el.dataset.id); }, 'Removed'); });
  drop('unsell', 'sales', 'Remove this package from their account?'); drop('unpay', 'pays', 'Remove this payment record?'); drop('unsvc', 'svcs', 'Remove this package from your price list? Packages already sold stay.'); drop('unexp', 'exps', 'Remove this expense?'); drop('uncred', 'creds', 'Remove this?');
  on('exp', (f) => { const a = cents(val(f, 'a')), d0 = dt(val(f, 'd')), n = clean(val(f, 'n')); if (!(a > 0) || !d0 || !n) { OS.toast('Type the amount as a number, such as 40.'); return; } edit((d) => { d.exps.push({ id: uid(), n, a, d: d0, k: KINDS.includes(val(f, 'k')) ? val(f, 'k') : 'Other' }); }, 'Expense added'); });
  on('meas', (f) => { const v = parseFloat(String(val(f, 'v')).replace(',', '.')), k = clean(val(f, 'k'), 40), d0 = dt(val(f, 'd')); if (!Number.isFinite(v) || !k || !d0) { OS.toast('Type the value as a number.'); return; } edit((d) => { const c = byId(d.clients, f.dataset.id); if (!c) return false; (c.meas = c.meas || []).push({ k: k.replace(/\|/g, ' '), v, u: clean(val(f, 'u'), 12).replace(/\|/g, ' '), d: d0 }); c.meas = c.meas.slice(-400); }, 'Added'); });
  on('invoice', (el) => { edit((d) => { const c = byId(d.clients, el.dataset.id), L = c ? unbilled(d, c.id) : []; if (!L.length) return false; d.seq += 1; const v = { id: uid(), no: `${today().slice(0, 4)}-${String(d.seq).padStart(4, '0')}`, c: c.id, to: c.name, d: today(), due: plus(today(), 7), lines: L.map((l) => ({ t: l.t, a: l.a })) }; d.invs.push(v); L.forEach((l) => { byId(l.k === 'sale' ? d.sales : d.sess, l.id).inv = v.id; }); linkPaid(d, v); U.inv = v.id; }, 'Invoice made'); top(); });
  on('inv', (el) => { U.inv = el.dataset.id || null; OS.render(); top(); });
  on('uninv', (el) => { if (!window.confirm('Delete this invoice? The charges and payments stay on their account, and the number isn’t used again.')) return; const id = el.dataset.id; U.inv = null; edit((d) => { d.invs = d.invs.filter((v) => v.id !== id); d.sales.concat(d.sess, d.pays).forEach((x) => { if (x.inv === id) delete x.inv; }); }, 'Invoice deleted'); });
  on('print', () => { document.body.classList.add('ptb-print'); const off = () => { document.body.classList.remove('ptb-print'); window.removeEventListener('afterprint', off); }; window.addEventListener('afterprint', off); window.print(); });
  on('csv', (el) => { const k = el.dataset.k; if (TABLES[k]) give(`trainer-${k}-${today()}.csv`, csv(TABLES[k](read())), 'text/csv'); });
  on('set', (f) => { const r = val(f, 'rate').trim() ? cents(val(f, 'rate')) : 0; if (r == null || r < 0) { OS.toast('Type the price as a number, such as 85.'); return; } edit((d) => { Object.assign(d.set, { name: clean(val(f, 'name'), 60), contact: clean(val(f, 'contact'), 100), cur: /^[A-Z]{3}$/.test(val(f, 'cur')) ? val(f, 'cur') : 'USD', rate: r, len: clamp(+val(f, 'len') || 60, 10, 240), hours: clamp(+val(f, 'hours') || 20, 1, 100), unit: val(f, 'unit') === 'kg' ? 'kg' : 'lb', cancelH: clamp(+val(f, 'cancelH') || 0, 0, 168), chargeLate: f.elements.chargeLate.checked, chargeNo: f.elements.chargeNo.checked, policy: text(val(f, 'policy'), 400) }); }, 'Saved'); });
  on('cred', (f) => { const n = clean(val(f, 'n'), 60), exp = dt(val(f, 'exp')); if (!n || !exp) return; edit((d) => { d.creds.push({ id: uid(), n, exp }); }, 'Added'); });
  OS.change('ptb-start', (el) => { edit((d) => { d.done[el.dataset.k] = el.checked; }); });
  on('backup', async (f) => { const p = val(f, 'p'); if (p.length < 10) { OS.toast('Use at least 10 characters.'); return; } try { const d = read(); d.saved = today(); give(`trainer-backup-${today()}.json`, await lock(d, p), 'application/json'); edit((q) => { q.saved = today(); }, 'Backup downloaded. Keep the passphrase somewhere safe.'); } catch { OS.toast('This browser couldn’t lock the file, so no backup was made.'); } });
  on('restore', async (f) => { const file = f.elements.f.files[0]; if (!file) return; if (file.size > 3e7) { OS.toast('That file is too big to be a trainer backup.'); return; } try { const d = await unlock(await file.text(), val(f, 'p')), now = read(); if ((now.clients.length || now.pays.length) && !window.confirm(`Replace the ${now.clients.length} clients here with the ${d.clients.length} in the backup? This can’t be undone.`)) return; if (write(d)) OS.toast(`Restored ${d.clients.length} clients`); U.tab = 'today'; OS.render(); } catch (e) { OS.toast(e.message); } });

  OS.ptbiz = { kit: { read, edit, card, btn, fld, sel, who, fd, cash, clock, mins, byId, today, plus, gap, clean, text, dt, val, copy, give, nm, U }, read, shape, cents, parseLine, parseWork, settle, balance, credits, nextSale, clash, month, stay, owed, price, unbilled, linkPaid, ready, todo, csv, TABLES, lock, unlock, sample, lifts, has: () => { const d = read(); return !DEMO && !!(d.clients.length || d.pays.length); }, get demo() { return !!DEMO; },
    status() { const d = read(), n = d.sess.filter((x) => x.d === today() && x.st === 'booked').length; return DEMO || !d.clients.length ? ['Clients, bookings, sessions and money', 'muted'] : [n ? `${n} session${n === 1 ? '' : 's'} left today` : `${d.clients.filter((c) => c.st === 'active').length} active clients`, 'good']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — TRAINER CHECK-INS: weekly client check-ins, messages that write themselves, and what to do next ═══
   Part of Trainer business (js/ptbiz.js), on its Check-ins tab.
   Check-in   · each client gets a private link (checkin.html) on their chosen day. They answer on their own phone, and
                the page makes a reply to send back. The trainer pastes it here and Myo files it. No account, no server:
                the link's questions sit after the #, which browsers never send, and the reply travels in the client's
                own message. A trainer can also type the answers in
   Messages   · worked out from the records each time, never stored until handled: session reminders, check-ins and a
                nudge, missed sessions, new bests, a four-week update, packages running low, money owed, and clients who
                have gone quiet. Myo writes them; the trainer sends each one from their own phone or email
   Next steps · plain rules on the latest check-in and the session log. Pain, or a missing clinician's OK, holds back every
                suggestion to do more. Suggestions are for the trainer to judge, and each says why it is there
   Rules: messages are prepared only for clients who agreed to get them. Myo never sends anything itself. Notifications
   carry a count and never a client's name. Nothing here is a diagnosis. Records live with the trainer's other records. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS, B = OS.ptbiz, T = B.kit;
  const { read, edit, card, btn, fld, sel, who, fd, cash, clock, mins, byId, today, plus, gap, clean, text, dt, val, copy, give, U } = T;
  const PUBLIC = 'https://merakinetics-inc.github.io/Myokinetics-OS-/checkin.html';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const AUTO = { remind: true, remindH: 24, checkin: true, nudge: true, missed: true, best: true, update: true, pack: true, owe: false, idle: true, season: true, notify: false, weight: false };
  const TPL = {
    remind: 'Hi {first}, a reminder of your training session {when}{place}.{policy}',
    checkin: 'Hi {first}, it’s check-in time. It takes about a minute: {link}',
    nudge: 'Hi {first}, I haven’t seen this week’s check-in yet. When you have a minute: {link}',
    missed: 'Hi {first}, sorry we missed you {when}. Shall we pick a new time?',
    best: 'Nice work, {first}! That’s a new best on {lift}: {num}.',
    update: 'Hi {first}, your last four weeks: {done}{lifts}. {next}',
    pack: 'Hi {first}, you have {left} left on your package. Would you like to renew and keep your times?',
    owe: 'Hi {first}, a quick note that {owed} is still open on your account. Thank you!',
    idle: 'Hi {first}, it’s been a while since we trained. Would you like to book a session this week?',
    season: 'Hi {first}, season {n} of your year is nearly done. Let’s repeat your tests and look back together. When suits you?'
  };
  const KIND = { remind: ['Session reminder', 'Before each booked session'], checkin: ['Weekly check-in', 'On each client’s check-in day'], nudge: ['Check-in nudge', 'Two days later, if there’s no reply'], missed: ['Missed session', 'After a no-show'], best: ['New best', 'After a lift beats all their earlier ones'], update: ['Progress update', 'Every four weeks'], pack: ['Package running low', 'At two sessions left or fewer'], owe: ['Money owed', 'Once a month while they owe'], idle: ['Gone quiet', 'Ten days with nothing booked'], season: ['Season review', 'A week before each season of a coaching year ends'] };
  const auto = (d) => ({ ...AUTO, ...(d.auto || {}) }), tpl = (d, k) => (d.tpl && d.tpl[k]) || TPL[k];
  const first = (c) => c.name.split(' ')[0], n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ── answers ── */
  // [key, question, low end, high end]
  const ASK = [['s', 'How did you sleep this week?', 'Badly', 'Very well'], ['e', 'How is your energy?', 'Very low', 'Very high'], ['o', 'How sore are you?', 'Not at all', 'Very sore'], ['r', 'How stressed are you?', 'Not at all', 'Very stressed'], ['f', 'How well did eating go?', 'Badly', 'Very well']];
  const SHORT = { s: 'Sleep', e: 'Energy', o: 'Soreness', r: 'Stress', f: 'Eating' };
  const PAIN = ['No pain', 'Some pain', 'Pain that limits me'];
  function cleanA(a) {
    const o = {}; if (!a || typeof a !== 'object') return null; ASK.forEach(([k]) => { const v = Math.round(+a[k]); if (v >= 1 && v <= 5) o[k] = v; }); if (!Object.keys(o).length) return null;
    const p = Math.round(+a.p); o.p = p === 1 || p === 2 ? p : 0; if (o.p && a.pw) o.pw = clean(a.pw, 80); if (a.h != null && a.h !== '') { const h = Math.round(+a.h); if (h >= 0 && h <= 21) o.h = h; }
    if (a.w != null && a.w !== '') { const w = parseFloat(String(a.w).replace(',', '.')); if (w > 0 && w < 1500) o.w = Math.round(w * 10) / 10; } ['win', 'ask'].forEach((k) => { const t = clean(a[k], 240); if (t) o[k] = t; }); return o;
  }
  const enc = (o) => { let s = ''; new TextEncoder().encode(JSON.stringify(o)).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const dec = (t) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0))));
  const token = () => { const u = crypto.getRandomValues(new Uint8Array(9)); let s = ''; u.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_'); };
  // the link carries a random code, the business name and which questions to ask. Never the client's name
  function linkFor(d, c) { if (!c.tok) return ''; const base = location.protocol === 'https:' && !(window.claude && window.claude.use) ? new URL('checkin.html', location.href.split('#')[0]).href.split('?')[0] : PUBLIC; return `${base}#1${enc({ v: 1, t: c.tok, b: clean(d.set.name, 60), h: c.plan || 0, w: auto(d).weight ? d.set.unit : '' })}`; }
  // finds every reply in pasted text. → [{ c, d, a }] with how many were unreadable or from someone unknown
  function parseReplies(d, t) {
    const out = [], seen = new Set(); let bad = 0, unknown = 0; const on = today();
    for (const m of String(t || '').slice(0, 2e5).matchAll(/MYO1\.([A-Za-z0-9_-]{16,6000})/g)) {
      if (seen.has(m[1])) continue; seen.add(m[1]); let j; try { j = dec(m[1]); } catch { bad++; continue; } const a = j && cleanA(j.a), day = j && dt(String(j.d || '')); if (!a || !day || gap(day, on) > 60 || gap(day, on) < -1) { bad++; continue; }
      const c = d.clients.find((x) => x.tok && x.tok === j.t); if (!c) { unknown++; continue; } out.push({ c: c.id, d: day > on ? on : day, a });
    } return { ok: out, bad, unknown };
  }
  // one check-in for each client and day: a second one replaces the first
  function file(d, r) { d.checks = d.checks.filter((x) => !(x.c === r.c && x.d === r.d)); d.checks.push({ id: OS.uid(), c: r.c, d: r.d, a: r.a, seen: false }); d.checks = d.checks.slice(-5000); const c = byId(d.clients, r.c); if (c && r.a.w) { c.meas = (c.meas || []).filter((m) => !(m.k === 'Body weight' && m.d === r.d)); c.meas.push({ k: 'Body weight', v: r.a.w, u: d.set.unit, d: r.d }); } }
  const checksOf = (d, id) => d.checks.filter((x) => x.c === id).sort((a, b) => b.d.localeCompare(a.d));

  /* ── next steps: rules, each with its reason ── */
  function bestSet(d, cid, day, n, u) { let b = null; d.sess.filter((x) => x.c === cid && x.d === day && x.st === 'done').forEach((x) => (x.ex || []).forEach((e) => { if (e.n === n && e.u === u && e.w > 0 && (!b || OS.training.e1rm(e.w, e.reps) > OS.training.e1rm(b.w, b.reps))) b = e; })); return b; }
  function advise(d, c) {
    const out = [], on = today(), L = checksOf(d, c.id), k = L[0] && gap(L[0].d, on) <= 10 ? L[0] : null, a = k ? k.a : null, H = c.health || {}, hold = !!(H.need && !H.ok), S = d.sess.filter((x) => x.c === c.id), done = S.filter((x) => x.st === 'done').sort((p, q) => q.d.localeCompare(p.d)), add = (lv, t, why, msg) => out.push({ lv, t, why, msg });
    if (hold) add(3, 'Wait for the clinician’s OK before training', 'Their health answers mean they need one');
    if (a && a.p === 2) add(3, 'Don’t train the painful area. Talk first, and ask them to see a clinician', `They reported pain that limits them${a.pw ? `: ${a.pw}` : ''}`, 'Thanks for telling me about the pain. Please don’t train that area until we’ve talked. If it’s bad, getting worse or worrying you, see a clinician.');
    else if (a && a.p === 1) add(2, 'Ask about the pain before you start, and use versions that don’t hurt', `They reported some pain${a.pw ? `: ${a.pw}` : ''}`, 'Thanks for mentioning the pain. We’ll start by checking it and pick exercises that don’t set it off. If it gets worse, see a clinician.');
    const low = a ? [a.s && a.s <= 2 && 'poor sleep', a.e && a.e <= 2 && 'low energy', a.o >= 4 && 'very sore', a.r >= 4 && 'high stress'].filter(Boolean) : [];
    if (low.length >= 2) add(2, 'Make the next session lighter: about a third fewer sets, and stop with 3 or more reps in reserve', `This week: ${low.join(', ')}`, 'You’ve had a hard week, so we’ll keep the next session lighter. Go for early nights where you can.'); else if (low.length === 1) add(1, 'Check how they feel in the warm-up, then decide how hard to go', `This week: ${low[0]}`);
    const easy = !hold && !(a && a.p) && !low.length, last = done[0];
    if (easy && last && gap(last.d, on) <= 14 && (a ? (a.s || 0) >= 3 && (a.e || 0) >= 3 : false) && (!last.eff || last.eff <= 8)) { const e = (last.ex || []).filter((x) => x.w > 0 && (!x.rpe || x.rpe <= 8)).sort((p, q) => q.w - p.w)[0]; if (e) { const st = e.u === 'kg' ? 2.5 : 5, w = e.w + Math.max(st, Math.round((e.w * 0.025) / st) * st); add(1, `Room to add a little: try ${e.n} at ${w} ${e.u} for ${e.reps}, or one more rep at ${e.w}`, `They feel fine, and last did ${e.sets} sets of ${e.reps} at ${e.w} ${e.u}${e.rpe ? `, effort ${e.rpe}` : ''}`); } }
    if (easy) B.lifts(d, c.id).filter((x) => x.L.length >= 4).forEach((x) => { const z = x.L.slice(-4), was = Math.max(...x.L.slice(0, -3).map((q) => q[1])); if (gap(z[1][0], on) >= 14 && gap(z[3][0], on) <= 14 && z.slice(1).every((q) => q[1] <= was * 1.005)) add(1, `${x.n} has stalled. Change the rep range, or take an easier week`, 'No new best in the last three times'); });
    if (a && c.plan && a.h != null && a.h < c.plan / 2) add(1, 'Make the plan for home smaller, so it gets done', `They did ${a.h} of ${c.plan} sessions on their own`, 'Let’s shrink your home plan so it fits a busy week. Even one short session counts.');
    if (a && a.f && a.f <= 2) add(1, 'Agree on one small food habit for the week', 'They said eating went badly', 'Let’s pick one small food habit for this week. What feels easiest to change?');
    if (a && a.ask) add(2, 'Answer their question', a.ask);
    const miss = S.filter((x) => x.st === 'noshow' && gap(x.d, on) <= 30 && gap(x.d, on) >= 0).length; if (miss >= 2) add(2, 'Ask whether their session time still works', `${miss} no-shows in 30 days`);
    const T3 = L.slice(0, 3); if (T3.length === 3 && gap(T3[2].d, on) <= 35 && T3[0].a.s < T3[1].a.s && T3[1].a.s < T3[2].a.s) add(1, 'Ask what’s getting in the way of sleep', 'Sleep has dropped three check-ins in a row');
    const sent = d.out.filter((x) => x.c === c.id && x.k === 'checkin' && x.how !== 'Skipped').sort((p, q) => q.d.localeCompare(p.d)).slice(0, 2); if (sent.length === 2 && gap(sent[0].d, on) >= 2 && !L.some((x) => x.d >= sent[1].d)) add(2, 'Call them instead of sending another message', 'The last two check-ins had no reply');
    return out.sort((p, q) => q.lv - p.lv);
  }

  /* ── the message queue: what is due now and not handled yet ── */
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, (_, k) => (o[k] == null ? '' : String(o[k]))).replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1').trim(); }
  function pending(d, now = new Date()) {
    const A = auto(d), on = dayKey(now), out = [], had = new Set(d.out.map((x) => x.key)), ago = (x) => gap(x, on);
    const rel = (x, t) => { const g = gap(on, x); return `${g === 0 ? 'today' : g === 1 ? 'tomorrow' : g === -1 ? 'yesterday' : `on ${new Date(`${x}T12:00`).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}`}${t ? ` at ${clock(t)}` : ''}`; };
    d.clients.forEach((c) => {
      if (!c.okmsg || c.anon || c.st !== 'active') return; const S = d.sess.filter((x) => x.c === c.id), add = (k, id, o, why) => { const key = `${k}|${c.id}|${id}`; if (A[k] && !had.has(key)) out.push({ key, k, c: c.id, why, t: fill(tpl(d, k), { first: first(c), ...o }) }); };
      S.filter((x) => x.st === 'booked').forEach((x) => { const at = new Date(`${x.d}T${x.t}`), h = (at - now) / 36e5; if (h > 0 && h <= A.remindH) add('remind', `${x.id}|${x.d}|${x.t}`, { when: rel(x.d, x.t), place: x.where ? `, ${x.where}` : '', policy: d.set.cancelH ? ` If you can’t make it, please tell me at least ${n1(d.set.cancelH, 'hour')} before.` : '' }, `Session ${rel(x.d, x.t)}`); });
      if (c.ciDay != null && c.tok) {
        const back = (new Date(`${on}T12:00`).getDay() - c.ciDay + 7) % 7, D = plus(on, -back), got = d.checks.some((x) => x.c === c.id && x.d >= D), id = `${D}`, sent = d.out.find((x) => x.key === `checkin|${c.id}|${id}`);
        if (!got && back <= 2 && (!c.since || c.since <= D)) add('checkin', id, { link: linkFor(d, c) }, `${DAYS[c.ciDay]} check-in`); if (!got && sent && sent.how !== 'Skipped' && ago(sent.d) >= 2 && ago(sent.d) <= 5) add('nudge', id, { link: linkFor(d, c) }, 'No reply yet');
      }
      S.filter((x) => x.st === 'noshow' && ago(x.d) >= 0 && ago(x.d) <= 3).forEach((x) => add('missed', x.id, { when: rel(x.d) }, 'Didn’t come'));
      if (OS.training) B.lifts(d, c.id).forEach((x) => { const l = x.L[x.L.length - 1]; if (x.L.length < 3 || ago(l[0]) > 3 || ago(l[0]) < 0 || l[1] <= Math.max(...x.L.slice(0, -1).map((q) => q[1])) * 1.005) return; const e = bestSet(d, c.id, l[0], x.n, x.u); if (e) add('best', `${x.n}|${l[0]}`, { lift: x.n, num: `${e.w} ${e.u} for ${n1(e.reps, 'rep')}` }, `New best on ${x.n}`); });
      const done = S.filter((x) => x.st === 'done' && x.d <= on).sort((p, q) => p.d.localeCompare(q.d)), up = S.some((x) => x.st === 'booked' && x.d >= on);
      if (done.length) {
        const n = Math.floor(gap(done[0].d, on) / 28), into = gap(done[0].d, on) % 28, rec = done.filter((x) => ago(x.d) < 28).length;
        if (n >= 1 && into <= 5 && rec) { const g = B.lifts(d, c.id).map((x) => { const was = x.L.filter((q) => ago(q[0]) >= 28).pop(), l = x.L[x.L.length - 1]; return was && ago(l[0]) < 28 && l[1] > was[1] * 1.01 ? `${x.n} up ${Math.round((l[1] / was[1] - 1) * 100)}%` : null; }).filter(Boolean).slice(0, 2), nx = S.filter((x) => x.st === 'booked' && x.d >= on).sort((p, q) => (p.d + p.t).localeCompare(q.d + q.t))[0]; add('update', n, { done: `${n1(rec, 'session')} done`, lifts: g.length ? `, ${g.join(' and ')}` : '', next: nx ? `See you ${rel(nx.d, nx.t)}.` : 'Shall we book the next one?' }, `${n * 4} weeks of training`); }
        const l = done[done.length - 1]; if (!up && ago(l.d) >= 10 && ago(l.d) <= 60) add('idle', l.id, {}, `Last trained ${fd(l.d)}`);
      }
      const packs = d.sales.filter((q) => q.c === c.id && q.n > 1).sort((p, q) => q.d.localeCompare(p.d)), left = B.credits(d, c.id, on); if (packs.length && left <= 2 && ago(packs[0].d) <= 200) add('pack', `${packs[0].id}|${left}`, { left: n1(left, 'session') }, `${n1(left, 'session')} left`);
      if (OS.ptyear && c.year && !OS.ptyear.hold(c)) { const w = OS.ptyear.due(c.year, on); if (w && on <= plus(c.year.start, w * 91 + 14)) add('season', `${c.year.start}|${w}`, { n: w }, `Season ${w} review`); }
      const b = B.balance(d, c.id); if (b > 0) add('owe', on.slice(0, 7), { owed: cash(b, d) }, `Owes ${cash(b, d)}`);
    });
    const rank = Object.keys(KIND); return out.sort((p, q) => rank.indexOf(p.k) - rank.indexOf(q.k));
  }
  // a phone number or email inside whatever the trainer typed as the contact
  function reach(c) { const s = String(c.contact || ''), m = /[^\s<>,;]+@[^\s<>,;]+\.[a-z]{2,}/i.exec(s), p = /\+?\d[\d\s().-]{6,}\d/.exec(s.replace(m ? m[0] : '\u0000', ' ')); return { mail: m ? m[0] : null, tel: p ? p[0].replace(/[^\d+]/g, '') : null }; }

  /* ── screens ── */
  const scale = (a) => ASK.filter(([k]) => a[k]).map(([k]) => `<span>${SHORT[k]} <b class="num">${a[k]}</b></span>`).join('');
  const b2 = (act, l, data, cls) => btn(act, l, data, cls).replace(`data-act="ptb-${act}"`, `data-act="ptc-${act}"`);
  const recs = (d, c, L) => (L.length ? `<ul class="ptb-todo ptc-rec">${L.map((r, i) => `<li data-lv="${r.lv}"><span><b>${esc(r.t)}</b><small>${esc(r.why)}</small></span>${r.msg ? b2('rec', 'Copy for client', { id: c.id, i }) : ''}</li>`).join('')}</ul>` : '');
  const answers = (x) => `<div class="ptc-a">${scale(x.a)}${x.a.h != null ? `<span>On their own <b class="num">${x.a.h}</b></span>` : ''}${x.a.w ? `<span>Weight <b class="num">${x.a.w}</b></span>` : ''}</div>${x.a.p ? `<p class="small"><b>${PAIN[x.a.p]}</b>${x.a.pw ? `: ${esc(x.a.pw)}` : ''}</p>` : ''}${x.a.win ? `<p class="small">Went well: ${esc(x.a.win)}</p>` : ''}${x.a.ask ? `<p class="small">Asked: ${esc(x.a.ask)}</p>` : ''}`;
  function queue(d) {
    const Q = pending(d), act = d.clients.filter((c) => c.st === 'active' && !c.anon), no = act.filter((c) => !c.okmsg), row = (q) => { const c = byId(d.clients, q.c), r = reach(c); return `<li data-key="${esc(q.key)}"><div class="row"><b>${esc(c.name)}</b><span class="small muted">${KIND[q.k][0]} · ${esc(q.why)}</span></div><textarea rows="3" maxlength="1500" aria-label="Message to ${esc(c.name)}">${esc(U.msgs && U.msgs[q.key] != null ? U.msgs[q.key] : q.t)}</textarea><div class="row">${r.tel ? b2('send', 'Text', { how: 'Text' }, 'sm') : ''}${r.mail ? b2('send', 'Email', { how: 'Email' }, r.tel ? 'ghost sm' : 'sm') : ''}${b2('send', 'Copy', { how: 'Copied' }, r.tel || r.mail ? 'ghost sm' : 'sm')}${b2('send', 'Skip', { how: 'Skipped' })}</div></li>`; };
    return card('Ready to send', `${Q.length ? `<p class="small">Myo wrote these. Change anything you like, then send each one from your own phone or email.</p><ul class="ptc-q">${Q.slice(0, 30).map(row).join('')}</ul>${Q.length > 30 ? `<p class="small muted">And ${Q.length - 30} more after these.</p>` : ''}` : '<p>Nothing to send right now. Myo adds messages here as they come due.</p>'}${no.length ? `<p class="small">${n1(no.length, 'active client')} ${no.length === 1 ? 'hasn’t' : 'haven’t'} agreed to messages, so Myo prepares none for them: ${no.slice(0, 6).map((c) => who(d, c.id)).join(', ')}${no.length > 6 ? ' and others' : ''}.</p>` : ''}`, `<span class="muted small">${Q.length}</span>`);
  }
  function tab(d) {
    const act = d.clients.filter((c) => c.st === 'active' && !c.anon), A = auto(d), fresh = d.checks.filter((x) => !x.seen).sort((p, q) => q.d.localeCompare(p.d)), adv = act.map((c) => [c, advise(d, c)]).filter(([, L]) => L.length).sort((p, q) => q[1][0].lv - p[1][0].lv), days = [...new Set(act.filter((c) => c.ciDay != null).map((c) => c.ciDay))], log = d.out.slice().reverse().slice(0, 25), perm = 'Notification' in window ? Notification.permission : 'none';
    if (!d.clients.length) return card('Check-ins', `<p>Add a client first, then choose their check-in day.</p>${btn('tab', 'Add a client', { t: 'clients' }, 'sm')}`);
    return `${queue(d)}
      ${card('Bring in replies', `<p class="small">When a client sends their check-in back, paste the whole message here. You can paste several at once.</p><form data-submit="ptc-paste" class="ptb-form"><label class="field"><span>Their message</span><textarea name="t" rows="3" maxlength="200000" required></textarea></label><button class="btn sm">Read replies</button></form>`)}
      ${fresh.length ? card('New check-ins', `<ul class="ptb-hist">${fresh.slice(0, 20).map((x) => `<li><div class="row">${who(d, x.c)}<span class="small muted">${esc(fd(x.d))}</span><span class="ptb-sp"></span>${b2('seen', 'Done with this', { id: x.id })}</div>${answers(x)}</li>`).join('')}</ul>`, `<span class="muted small">${fresh.length}</span>`) : ''}
      ${card('Next steps', adv.length ? `${adv.slice(0, 20).map(([c, L]) => `<h3 class="ptb-day">${who(d, c.id)}</h3>${recs(d, c, L)}`).join('')}<p class="fine">Simple rules from their latest check-in and your session log. They haven’t been tested in a study, so use your own judgment.</p>` : '<p class="small">Suggestions appear here once check-ins and sessions come in.</p>')}
      ${card('What Myo prepares', `<form data-submit="ptc-auto" class="ptb-form"><div class="ptc-auto">${Object.entries(KIND).map(([k, [n, w]]) => `<label class="ptb-ck"><input type="checkbox" name="${k}" ${A[k] ? 'checked' : ''}><span><b>${n}</b><small>${w}</small></span></label>`).join('')}</div><div class="ptb-two">${sel('Send session reminders', 'remindH', [[12, '12 hours before'], [24, '1 day before'], [48, '2 days before']], A.remindH)}</div><label class="ptb-ck"><input type="checkbox" name="weight" ${A.weight ? 'checked' : ''}><span>Ask for body weight in check-ins<small>Leave this off for anyone it could upset</small></span></label><button class="btn sm">Save</button></form>
        <details><summary>Change the wording</summary><form data-submit="ptc-tpl" class="ptb-form">${Object.entries(KIND).map(([k, [n]]) => `<label class="field"><span>${n}</span><textarea name="${k}" rows="2" maxlength="600">${esc(tpl(d, k))}</textarea></label>`).join('')}<p class="fine">Words in curly brackets, such as {first} and {link}, are filled in for each client.</p><div class="row"><button class="btn sm">Save wording</button>${b2('tplx', 'Use Myo’s wording')}</div></form></details>`)}
      ${card('Remind me', `<p class="small">Myo works these out when it’s open, and can’t send anything while it’s closed. Pick one of these so you remember to look.</p><div class="row">${days.length ? b2('ics', 'Add check-in days to my calendar') : ''}${perm === 'granted' ? `<label class="ptb-ck"><input type="checkbox" data-change="ptc-notify" ${A.notify ? 'checked' : ''}> Notify me on this device while Myo is open</label>` : perm === 'default' ? b2('perm', 'Turn on notifications') : ''}</div><p class="fine">Notifications show how many messages are ready, never a client’s name.</p>`)}
      ${log.length ? card('Sent and skipped', `<ul class="ptb-todo">${log.map((x) => `<li><span><b>${esc(T.nm(d, x.c))}</b><small>${KIND[x.k] ? KIND[x.k][0] : ''} · ${esc(x.how)} · ${esc(fd(x.d))}</small></span>${b2('undo', 'Put back', { id: x.id })}</li>`).join('')}</ul><p class="fine">Myo knows you opened or copied a message, not whether it was sent.</p>`) : ''}`;
  }
  // on a client's page
  function clientCard(d, c) {
    if (c.anon) return ''; const L = checksOf(d, c.id), A = advise(d, c), P = L.slice(0, 8).reverse(), line = (k) => { const v = P.filter((x) => x.a[k]); return v.length > 1 ? `<div><span>${SHORT[k]}</span><svg class="cns-line" viewBox="0 0 150 34" aria-hidden="true"><path d="${v.map((x, i) => `${i ? 'L' : 'M'}${(3 + (i / (v.length - 1)) * 144).toFixed(1)} ${(30 - ((x.a[k] - 1) / 4) * 26).toFixed(1)}`).join('')}"/></svg><b class="num">${v[v.length - 1].a[k]}</b></div>` : ''; };
    return card('Check-ins and next steps', `${A.length ? recs(d, c, A) : ''}<p class="small">${c.ciDay != null ? `Checks in on ${DAYS[c.ciDay]}s.` : 'No check-in day yet. Choose one with Edit.'} ${c.okmsg ? '' : 'They haven’t agreed to messages, so Myo prepares none.'}</p>
      ${P.length > 1 ? `<div class="ptc-tr">${ASK.map(([k]) => line(k)).join('')}</div>` : ''}${L.length ? `<ul class="ptb-hist">${L.slice(0, 6).map((x) => `<li><b>${esc(fd(x.d))}</b>${answers(x)}</li>`).join('')}</ul>` : ''}
      <div class="row">${c.tok ? b2('link', 'Copy their check-in link', { id: c.id }) : ''}</div><details><summary>Type in a check-in yourself</summary><form data-submit="ptc-manual" data-id="${esc(c.id)}" class="ptb-form"><div class="ptb-two">${ASK.map(([k, n, lo, hi]) => sel(n, k, [['', 'Not asked'], [1, `1, ${lo.toLowerCase()}`], [2, '2'], [3, '3'], [4, '4'], [5, `5, ${hi.toLowerCase()}`]], '')).join('')}${sel('Any pain?', 'p', PAIN.map((x, i) => [i, x]), 0)}${fld('Where', 'pw', '', 'maxlength="80"')}${fld('Sessions on their own', 'h', '', 'type="number" min="0" max="21"')}${fld('What went well', 'win', '', 'maxlength="240"')}${fld('Question for you', 'ask', '', 'maxlength="240"')}${fld('On', 'd', today(), `type="date" required max="${today()}"`)}</div><button class="btn sm">Save check-in</button></form></details>`);
  }
  // fields in the client form
  const formBits = (c) => `<fieldset class="ptb-set"><legend>Messages and check-ins</legend><label class="ptb-ck"><input type="checkbox" name="okmsg" ${c.okmsg ? 'checked' : ''}> They agreed to get reminders and coaching messages from me</label><div class="ptb-two">${sel('Weekly check-in', 'ciDay', [['', 'No check-in']].concat(DAYS.map((n, i) => [i, n])), c.ciDay == null ? '' : c.ciDay)}${fld('Sessions a week to do on their own', 'plan', c.plan || '', 'type="number" min="0" max="14"')}</div><p class="fine">Ask first, and untick this the moment someone asks you to stop.</p></fieldset>`;
  function fromForm(f, c) { const v = val(f, 'ciDay'); c.okmsg = f.elements.okmsg.checked; c.ciDay = v === '' ? null : Math.min(6, Math.max(0, +v || 0)); c.plan = Math.min(14, Math.max(0, Math.round(+val(f, 'plan')) || 0)); if (c.ciDay != null && !c.tok) c.tok = token(); }
  function todo(d) { const out = [], q = pending(d).length, f = d.checks.filter((x) => !x.seen); if (q) out.push({ k: 'msg', t: `${n1(q, 'message')} ready to send`, go: 'checks' }); f.forEach((x) => { const c = byId(d.clients, x.c); if (!c) return; const L = advise(d, c); out.push({ k: 'ci', t: `${c.name} checked in${L.length && L[0].lv >= 3 ? ': needs a look before you train' : ''}`, go: 'checks' }); }); return out; }

  /* ── actions ── */
  const act = (n, f) => OS.act(`ptc-${n}`, f);
  act('send', (el) => {
    const li = el.closest('[data-key]'), key = li.dataset.key, d = read(), q = pending(d).find((x) => x.key === key), how = el.dataset.how, t = text(li.querySelector('textarea').value, 1500), c = q && byId(d.clients, q.c); if (!q || !c || !['Text', 'Email', 'Copied', 'Skipped'].includes(how)) return; if (!t && how !== 'Skipped') { OS.toast('The message is empty.'); return; }
    const r = reach(c); if (how === 'Copied') copy(t, 'Copied. Paste it into a message.');
    if (U.msgs) delete U.msgs[key]; edit((x) => { x.out.push({ id: OS.uid(), key, k: q.k, c: q.c, how, d: today() }); x.out = x.out.slice(-3000); }, how === 'Skipped' ? 'Skipped' : how === 'Copied' ? '' : 'Opening your app. Press send there.');
    if (!B.demo && how === 'Text' && r.tel) location.href = `sms:${r.tel}?&body=${encodeURIComponent(t)}`; if (!B.demo && how === 'Email' && r.mail) location.href = `mailto:${encodeURIComponent(r.mail).replace('%40', '@')}?subject=${encodeURIComponent(d.set.name ? `Message from ${d.set.name}` : 'Your training')}&body=${encodeURIComponent(t)}`;
  });
  document.addEventListener('input', (e) => { const li = e.target.matches && e.target.matches('.ptc-q textarea') ? e.target.closest('[data-key]') : null; if (li) (U.msgs = U.msgs || {})[li.dataset.key] = e.target.value; });
  act('undo', (el) => edit((d) => { d.out = d.out.filter((x) => x.id !== el.dataset.id); }, 'Put back'));
  act('paste', (f) => { const R = parseReplies(read(), val(f, 't')); if (!R.ok.length) { OS.toast(R.unknown ? 'That reply is from someone who isn’t in your client list.' : R.bad ? 'That reply is damaged. Ask them to send it again.' : 'No check-in found. Paste the whole message, including the line that starts with MYO1.'); return; } edit((d) => { R.ok.forEach((r) => file(d, r)); }, `${n1(R.ok.length, 'check-in')} filed${R.bad + R.unknown ? `, ${R.bad + R.unknown} couldn’t be used` : ''}`); });
  act('manual', (f) => { const a = cleanA(Object.fromEntries(['s', 'e', 'o', 'r', 'f', 'p', 'pw', 'h', 'win', 'ask'].map((k) => [k, val(f, k)]))), day = dt(val(f, 'd')); if (!a) { OS.toast('Answer at least one of the first five questions.'); return; } if (!day || day > today()) return; edit((d) => { file(d, { c: f.dataset.id, d: day, a }); }, 'Check-in saved'); });
  act('seen', (el) => edit((d) => { const x = byId(d.checks, el.dataset.id); if (x) x.seen = true; }));
  act('rec', (el) => { const d = read(), c = byId(d.clients, el.dataset.id), r = c && advise(d, c)[+el.dataset.i]; if (r && r.msg) copy(`Hi ${first(c)}. ${r.msg}`, 'Copied. Paste it into a message.'); });
  act('link', (el) => { const d = read(), c = byId(d.clients, el.dataset.id); if (c && c.tok) copy(linkFor(d, c), 'Link copied. It’s only for this client.'); });
  act('auto', (f) => edit((d) => { const o = {}; Object.keys(KIND).concat('weight').forEach((k) => { o[k] = f.elements[k].checked; }); d.auto = { ...auto(d), ...o, remindH: [12, 24, 48].includes(+val(f, 'remindH')) ? +val(f, 'remindH') : 24 }; }, 'Saved'));
  act('tpl', (f) => { const no = ['checkin', 'nudge'].filter((k) => !/\{link\}/.test(val(f, k))); if (no.length) { OS.toast('Keep {link} in the check-in messages, or clients can’t answer.'); return; } edit((d) => { d.tpl = {}; Object.keys(TPL).forEach((k) => { const v = text(val(f, k), 600); if (v && v !== TPL[k]) d.tpl[k] = v; }); }, 'Wording saved'); });
  act('tplx', () => edit((d) => { d.tpl = {}; }, 'Back to Myo’s wording'));
  act('ics', () => { const d = read(), D = [...new Set(d.clients.filter((c) => c.st === 'active' && c.ciDay != null).map((c) => c.ciDay))], on = today(), w = new Date(`${on}T12:00`).getDay(); if (D.length && OS.care && OS.care.ics) give('client-check-ins.ics', OS.care.ics(D.map((k) => ({ uid: `ptc-${k}`, d: plus(on, (k - w + 7) % 7), time: '09:00', dur: 15, title: 'Send client check-ins', desc: 'Open Trainer business in Myo, then Check-ins.', rrule: 'FREQ=WEEKLY', alarm: 0 }))), 'text/calendar'); });
  act('perm', async () => { try { await Notification.requestPermission(); } catch { /* not offered */ } if (Notification.permission === 'granted') edit((d) => { d.auto = { ...auto(d), notify: true }; }, 'Notifications on'); else OS.render(); });
  OS.change('ptc-notify', (el) => edit((d) => { d.auto = { ...auto(d), notify: el.checked }; }));
  // while Myo is open, on any page: say once when new messages come due
  const told = new Set(); function tell() { try { if (B.demo || !('Notification' in window) || Notification.permission !== 'granted') return; const d = read(); if (!auto(d).notify) return; const Q = pending(d), N = Q.filter((x) => !told.has(x.key)); Q.forEach((x) => told.add(x.key)); if (N.length) new Notification('Myo', { body: `${n1(Q.length, 'coaching message')} ready to send`, icon: 'icons/icon-192.png', tag: 'myo-ptc' }); } catch { /* not allowed here */ } }
  setTimeout(tell, 20000); setInterval(tell, 5 * 60e3);

  OS.ptcoach = { tab, clientCard, formBits, fromForm, todo, pending, advise, parseReplies, file, cleanA, linkFor, reach, fill, enc, dec, token, KIND, TPL };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — TRAINER COACHING YEAR: one plan for a client's year, starting with why it matters to them ═══
   Part of Trainer business (js/ptbiz.js), opened from a client's page.
   Purpose    · why they are doing this, what a good year looks like, what could get in the way, and who else helps
   Tests      · a few simple measures, taken at the start and repeated at the end of each season
   Seasons    · four blocks of 13 weeks, each with one focus, one goal and a number of sessions a week
   Review     · at each season's end: repeat the tests, say what went well and what got in the way, adjust what's next.
                Sessions done, home sessions and check-in averages come from the trainer's own records
   Next year  · keeps the finished year and starts a new one from the same purpose and tests
   Rules: test changes are shown as plain numbers, never as good or bad. A client who still needs a clinician's OK is
   flagged and not asked for tests. The plan sits on the client's record, so "Remove personal details", "Delete everything"
   and the locked backup all cover it. Myo sends nothing. The season layout is a common way to plan, not a proven method. */
(function () {
  'use strict';
  const { esc } = OS, B = OS.ptbiz, T = B.kit;
  const { read, edit, card, btn, fld, sel, fd, byId, today, plus, gap, clean, text, dt, val, copy, give, U } = T;
  const LEN = 91, YEAR = LEN * 4;
  const FOCUS = ['Build a base', 'Build strength', 'Build endurance', 'Build muscle', 'Move better', 'Return after a break', 'Get ready for an event', 'Keep it going', 'Recover and reset'];
  const START = ['Build a base', 'Build strength', 'Build endurance', 'Keep it going'];
  const TESTS = [['Resting pulse', 'bpm'], ['Push-ups', 'reps'], ['Plank', 'sec'], ['Sit-to-stand in 30 seconds', 'reps'], ['Six-minute walk', 'm'], ['One-leg balance', 'sec'], ['Waist', ''], ['Body weight', '']];
  const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, first = (c) => c.name.split(' ')[0];
  const unitFor = (d, k, u) => (k === 'Body weight' ? d.set.unit : k === 'Waist' ? (d.set.unit === 'kg' ? 'cm' : 'in') : u);
  const key = (t) => `${t.k}|${t.u}`;
  const y2 = (act, l, data, cls) => btn(act, l, data, cls).replace(`data-act="ptb-${act}"`, `data-act="pty-${act}"`);
  const num = (v) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) && +t < 1e5 ? Math.round(+t * 10) / 10 : null; };

  // makes any stored or restored plan safe to use, or null when there is none
  function cleanY(y) {
    if (!y || typeof y !== 'object' || !dt(String(y.start || ''))) return null; const A = (x) => (Array.isArray(x) ? x.filter((q) => q && typeof q === 'object') : []);
    const tests = A(y.tests).map((t) => ({ k: clean(t.k, 40).replace(/\|/g, ' '), u: clean(t.u, 12).replace(/\|/g, ' ') })).filter((t, i, L) => t.k && L.findIndex((q) => q.k === t.k && q.u === t.u) === i).slice(0, 12), S = A(y.seas);
    return {
      start: y.start, why: text(y.why, 500), win: text(y.win, 500), block: text(y.block, 500), help: text(y.help, 400), tests,
      seas: START.map((f, i) => { const s = S[i] || {}; return { f: clean(s.f, 40) || f, goal: clean(s.goal, 160), n: Math.min(14, Math.max(0, Math.round(+s.n) || 0)) }; }),
      evs: A(y.evs).map((e) => ({ id: clean(e.id, 40) || OS.uid(), d: dt(String(e.d || '')), t: clean(e.t, 80) })).filter((e) => e.d && e.t).slice(0, 20),
      res: A(y.res).map((r) => { const v = {}; Object.entries(r.v && typeof r.v === 'object' ? r.v : {}).forEach(([k, x]) => { const q = num(x); if (q != null) v[clean(k, 60)] = q; }); return { i: Math.round(+r.i), d: dt(String(r.d || '')), v, well: text(r.well, 500), hard: text(r.hard, 500), next: text(r.next, 500) }; }).filter((r, i, L) => r.d && r.i >= 0 && r.i <= 4 && L.findIndex((q) => q.i === r.i) === i)
    };
  }
  // where the year is: -1 before it starts, 0 to 3 for the season, 4 when it's over
  const at = (y, on = today()) => { const g = gap(y.start, on); return g < 0 ? -1 : g >= YEAR ? 4 : Math.floor(g / LEN); };
  const span = (y, i) => [plus(y.start, i * LEN), plus(y.start, i * LEN + LEN - 1)];
  const resOf = (y, i) => y.res.find((r) => r.i === i) || null;
  // what to do now: 0 = starting tests, 1 to 4 = that season's review (from a week before it ends), or null
  function due(y, on = today()) { for (let i = 4; i >= 1; i--) if (on >= plus(y.start, i * LEN - 7)) return resOf(y, i) ? null : i; return on >= y.start && y.tests.length && !resOf(y, 0) ? 0 : null; }
  const hold = (c) => !!(c.health && c.health.need && !c.health.ok);
  function stat(d, c, y, i, on = today()) {
    const [a, b] = span(y, i); if (on < a) return null; const to = b < on ? b : on, inn = (x) => x.c === c.id && x.d >= a && x.d <= to, S = d.sess.filter(inn), K = d.checks.filter(inn), wk = Math.floor((gap(a, to) + 1) / 7);
    const avg = (k) => { const L = K.map((x) => x.a[k]).filter((v) => v); return L.length ? L.reduce((p, q) => p + q, 0) / L.length : null; };
    return { done: S.filter((x) => x.st === 'done').length, plan: y.seas[i].n * wk, home: K.reduce((n, x) => n + (x.a.h || 0), 0), checks: K.length, avg: { Sleep: avg('s'), Energy: avg('e'), Soreness: avg('o'), Stress: avg('r'), Eating: avg('f') } };
  }
  // each test from the start to the latest result
  function change(y) { return y.tests.map((t) => { const L = y.res.slice().sort((a, b) => a.i - b.i).filter((r) => r.v[key(t)] != null).map((r) => ({ i: r.i, d: r.d, v: r.v[key(t)] })), a = L[0], z = L[L.length - 1]; return { t, L, by: L.length > 1 ? Math.round((z.v - a.v) * 10) / 10 : null }; }); }
  const signed = (n, u) => (n === 0 ? 'No change' : `${n > 0 ? '+' : '−'}${Math.abs(n)}${u ? ` ${u}` : ''}`);
  const label = (y, on = today()) => { const i = at(y, on); return i < 0 ? `Year starts ${fd(y.start)}` : i > 3 ? 'Year finished' : `Season ${i + 1} of 4`; };

  function todo(d) {
    const out = [], on = today(); d.clients.forEach((c) => { if (c.st !== 'active' || c.anon || !c.year || hold(c)) return; const w = due(c.year, on); if (w != null) out.push({ k: 'year', t: w ? `${c.name}: season ${w} review and tests` : `${c.name}: take their starting tests`, y: c.id }); }); return out;
  }

  /* ── screens ── */
  function clientCard(d, c) {
    if (c.anon) return ''; const y = c.year;
    if (!y) return card('Coaching year', `<p class="small">Plan their year around what matters to them: four seasons, a few simple tests, and a review at the end of each season.</p>${y2('open', 'Plan their year', { id: c.id }, 'sm')}`);
    const i = at(y), w = due(y), s = i >= 0 && i < 4 ? y.seas[i] : null, st = s && stat(d, c, y, i);
    return card('Coaching year', `${y.why ? `<p>${esc(y.why)}</p>` : ''}<p class="small"><b>${esc(label(y))}</b>${s ? `: ${esc(s.f)}${s.goal ? `. ${esc(s.goal)}` : ''}` : ''}${st ? `. ${n1(st.done, 'session')} done this season.` : ''}</p>${w != null && !hold(c) ? `<p class="small">${w ? `Season ${w} is ready to review.` : 'Starting tests haven’t been taken yet.'}</p>` : ''}${y2('open', 'Open their year', { id: c.id }, 'sm')}`);
  }
  const area = (l, n, v, ph, max = 500) => `<label class="field"><span>${l}</span><textarea name="${n}" rows="2" maxlength="${max}" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`;
  function form(d, c) {
    const y = c.year || { start: today(), why: '', win: c.goal || '', tests: [], seas: START.map((f) => ({ f, goal: '', n: 2 })) }, has = (k) => y.tests.some((t) => t.k === k), own = y.tests.filter((t) => !TESTS.some(([k]) => k === t.k)), rows = own.concat([{ k: '', u: '' }, { k: '', u: '' }]).slice(0, Math.max(2, own.length));
    const S = y.seas.map((s, i) => `<fieldset class="ptb-set"><legend>Season ${i + 1}</legend><div class="ptb-two">${sel('Focus', `f${i}`, [...new Set(FOCUS.concat(s.f))].map((f) => [f, f]), s.f)}${fld('Sessions a week with you', `n${i}`, s.n, 'type="number" min="0" max="14"')}</div>${fld('Goal for the season', `g${i}`, s.goal, 'maxlength="160"')}</fieldset>`).join('');
    return `<div class="row">${y2('back', '← Back', { id: c.id })}</div>${card(c.year ? 'Change the plan' : `Plan a year for ${esc(c.name)}`, `<form data-submit="pty-save" data-id="${esc(c.id)}" class="ptb-form" autocomplete="off">
      <h3 class="ptb-day">Start with them</h3><p class="small">Talk these through together and use their words.</p>${area('Why does this matter to them?', 'why', y.why, 'I want to keep hiking with my grandchildren')}${area('What does a good year look like?', 'win', y.win, 'A three-day hike in September without knee trouble')}${area('What could get in the way?', 'block', y.block, 'Busy season at work from March to May')}${area('Who else helps, and with what?', 'help', y.help, 'Physio: knee. Dietitian: eating', 400)}
      <h3 class="ptb-day">Pick a few tests</h3><p class="small">You’ll take these at the start and again after each season. Three or four is plenty. Do them the same way each time.</p><div class="ptb-start">${TESTS.map(([k, u], i) => `<label class="ptb-ck"><input type="checkbox" name="t${i}" ${has(k) ? 'checked' : ''}> ${k} (${esc(unitFor(d, k, u))})</label>`).join('')}</div>
      ${rows.map((t, i) => `<div class="ptb-two">${fld('Your own test', `ok${i}`, t.k, 'maxlength="40"')}${fld('Measured in', `ou${i}`, t.u, 'maxlength="12"')}</div>`).join('')}
      <h3 class="ptb-day">Shape the four seasons</h3><p class="small">Each season is 13 weeks. Change the focus to suit them. You can adjust the plan after every review.</p>${fld('Year starts on', 'start', y.start, 'type="date" required')}${S}
      <div class="row"><button class="btn">${c.year ? 'Save changes' : 'Save the plan'}</button>${y2('back', 'Cancel', { id: c.id })}</div></form>`)}`;
  }
  function reviewForm(d, c, y, i) {
    const r = resOf(y, i) || { v: {} }, st = i ? stat(d, c, y, i - 1) : null, prev = y.res.filter((q) => q.i < i).sort((a, b) => b.i - a.i), was = (t) => { const q = prev.find((x) => x.v[key(t)] != null); return q ? ` (last time ${q.v[key(t)]})` : ''; }, nx = i > 0 && i < 4 ? y.seas[i] : null;
    return card(i ? `Season ${i} review` : 'Starting tests', `${hold(c) ? '<p class="banner"><strong>Wait before testing:</strong> their health answers mean they need a clinician’s OK first.</p>' : ''}<form data-submit="pty-review" data-id="${esc(c.id)}" data-i="${i}" class="ptb-form" autocomplete="off">${st ? statLine(st) : ''}
      <p class="small">Leave out any test that hurts or doesn’t suit them that day. Stop if they have chest pain, feel faint or are unusually short of breath, and get medical help.</p>
      <div class="ptb-two">${y.tests.map((t, k) => fld(`${esc(t.k)}${t.u ? `, ${esc(t.u)}` : ''}${was(t)}`, `v${k}`, r.v[key(t)], 'inputmode="decimal" maxlength="8"')).join('')}${fld('Date', 'd', r.d || today(), `type="date" required max="${today()}"`)}</div>
      ${i ? `${area('What went well?', 'well', r.well, '')}${area('What got in the way?', 'hard', r.hard, '')}${area('What will you change?', 'next', r.next, '')}` : ''}
      ${nx ? `<fieldset class="ptb-set"><legend>Next: season ${i + 1}</legend><div class="ptb-two">${sel('Focus', 'f', [...new Set(FOCUS.concat(nx.f))].map((f) => [f, f]), nx.f)}${fld('Sessions a week with you', 'n', nx.n, 'type="number" min="0" max="14"')}</div>${fld('Goal for the season', 'g', nx.goal, 'maxlength="160"')}</fieldset>` : ''}
      <div class="row"><button class="btn">${i ? 'Save the review' : 'Save the tests'}</button>${U.yrev != null ? y2('rev', 'Cancel', { i: '' }) : ''}</div></form>`);
  }
  const statLine = (s) => `<div class="ptc-a"><span>Sessions <b class="num">${s.done}</b>${s.plan ? ` of ${s.plan} planned` : ''}</span>${s.home ? `<span>On their own <b class="num">${s.home}</b></span>` : ''}${s.checks ? `<span>Check-ins <b class="num">${s.checks}</b></span>` : ''}${Object.entries(s.avg).filter(([, v]) => v != null).map(([k, v]) => `<span>${k} <b class="num">${v.toFixed(1)}</b> of 5</span>`).join('')}</div>`;
  function seasons(d, c, y) {
    const now = at(y); return `<ol class="pty-s">${y.seas.map((s, i) => { const [a, b] = span(y, i), st = stat(d, c, y, i), r = resOf(y, i + 1), E = y.evs.filter((e) => e.d >= a && e.d <= b); return `<li ${i === now ? 'aria-current="step"' : ''}><small>Season ${i + 1}${i === now ? ', now' : ''}</small><b>${esc(s.f)}</b><small>${esc(fd(a))} to ${esc(fd(b))}</small>${s.goal ? `<p>${esc(s.goal)}</p>` : ''}<p class="small">${s.n ? `${n1(s.n, 'session')} a week` : 'Training on their own'}</p>${E.map((e) => `<p class="small"><b>${esc(fd(e.d))}</b> ${esc(e.t)}</p>`).join('')}${st ? `<div class="ptb-np">${statLine(st)}</div>` : ''}${r ? `<p class="small ptb-np">Reviewed ${esc(fd(r.d))} ${y2('rev', 'Open', { i: i + 1 })}</p>` : ''}</li>`; }).join('')}</ol>`;
  }
  function results(y) {
    const C = change(y).filter((x) => x.L.length); if (!C.length) return ''; const cols = [0, 1, 2, 3, 4].filter((i) => C.some((x) => x.L.some((q) => q.i === i)));
    return `<h3 class="ptb-day">Test results</h3><div class="tbl-wrap pty-t" tabindex="0" role="region" aria-label="Test results"><table class="tbl"><thead><tr><th scope="col">Test</th>${cols.map((i) => `<th scope="col">${i ? `After season ${i}` : 'Start'}</th>`).join('')}<th scope="col">Since the first</th></tr></thead><tbody>${C.map((x) => `<tr><th scope="row">${esc(x.t.k)}</th>${cols.map((i) => { const q = x.L.find((r) => r.i === i); return `<td class="num">${q ? `${q.v}${x.t.u ? ` ${esc(x.t.u)}` : ''}` : '–'}</td>`; }).join('')}<td class="num">${x.by == null ? '–' : esc(signed(x.by, x.t.u))}</td></tr>`).join('')}</tbody></table></div><p class="fine">Small changes can be ordinary day-to-day variation.</p>`;
  }
  function view(d) {
    const c = byId(d.clients, U.year); if (!c || c.anon) return ''; const y = c.year; if (!y || U.yed) return form(d, c);
    const w = due(y), show = U.yrev != null ? U.yrev : hold(c) ? null : w, revs = y.res.filter((r) => r.i && (r.well || r.hard || r.next)).sort((a, b) => b.i - a.i), over = at(y) > 3 || !!resOf(y, 4), P = (l, t) => (t ? `<p><b>${l}</b><br>${esc(t)}</p>` : '');
    return `<div class="row ptb-np">${T.btn('client', `← ${esc(c.name)}`, { id: c.id })}${y2('edit', 'Change the plan')}${y2('copy', 'Copy for client')}${T.btn('print', 'Print or save as PDF')}${y2('ics', 'Add reviews to my calendar')}</div>
      ${hold(c) ? '<p class="banner ptb-np"><strong>Waiting for a clinician’s OK.</strong> Myo won’t ask for tests until you record it on their page.</p>' : ''}
      ${show != null ? `<div class="ptb-np">${reviewForm(d, c, y, show)}</div>` : ''}
      <section class="card ptb-inv"><div class="card-h"><h2>${esc(c.name)}’s year</h2><span class="muted small">${esc(label(y))}</span></div>${P('Why it matters', y.why)}${P('A good year', y.win)}${P('What could get in the way', y.block)}${P('Who else helps', y.help)}${seasons(d, c, y)}${results(y)}</section>
      <div class="ptb-np">${over ? card('Next year', `<p class="small">This keeps the finished year and starts a new one from today, with the same purpose and tests.</p>${y2('renew', 'Start the next year', {}, 'sm')}`) : ''}
      ${revs.length ? card('What you said in reviews', revs.map((r) => `<h3 class="ptb-day">Season ${r.i}</h3>${P('Went well', r.well)}${P('Got in the way', r.hard)}${P('Changing', r.next)}`).join('')) : ''}
      ${card('Dates to plan around', `${y.evs.length ? `<ul class="ptb-todo">${y.evs.slice().sort((a, b) => a.d.localeCompare(b.d)).map((e) => `<li><span><b>${esc(e.t)}</b><small>${esc(fd(e.d))}</small></span>${y2('unev', 'Remove', { id: e.id })}</li>`).join('')}</ul>` : ''}<form data-submit="pty-ev" class="ptb-form row">${fld('What', 't', '', 'required maxlength="80" placeholder="Holiday, race, busy month"')}${fld('Date', 'd', '', 'type="date" required')}<button class="btn ghost sm">Add</button></form>`)}
      ${(c.years || []).length ? card('Earlier years', c.years.map((p) => `<h3 class="ptb-day">From ${esc(fd(p.start))}</h3>${P('Why it mattered', p.why)}${results(p)}`).join('')) : ''}
      <p class="fine">Seasons are a common way to plan training. This layout hasn’t been tested in a study, so use your own judgment.</p>${y2('drop', 'Delete this year’s plan')}</div>`;
  }
  // what the client gets: their purpose, seasons and results. Never the trainer's notes, limits or reviews
  function forClient(d, c) {
    const y = c.year, C = change(y).filter((x) => x.L.length); return [`${first(c)}’s year${d.set.name ? ` with ${d.set.name}` : ''}`, y.why && `Why it matters: ${y.why}`, y.win && `A good year: ${y.win}`, '', ...y.seas.map((s, i) => `Season ${i + 1}, ${fd(span(y, i)[0])} to ${fd(span(y, i)[1])}: ${s.f}${s.goal ? `. ${s.goal}` : ''}${s.n ? ` (${n1(s.n, 'session')} a week)` : ''}`), ...(C.length ? ['', 'Tests:', ...C.map((x) => `${x.t.k}: ${x.L.map((q) => q.v).join(' → ')}${x.t.u ? ` ${x.t.u}` : ''}`)] : [])].filter((x, i) => x || (x === '' && i > 2)).join('\n');
  }

  /* ── actions ── */
  const act = (n, f) => OS.act(`pty-${n}`, f), top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  const me = (d) => byId(d.clients, U.year), mine = (fn, msg) => edit((d) => { const c = me(d); if (!c || !c.year) return false; return fn(c.year, c, d); }, msg);
  act('open', (el) => { U.log = null; U.inv = null; U.edit = null; U.tab = 'clients'; U.client = U.year = el.dataset.id; U.yed = false; U.yrev = null; OS.render(); top(); });
  act('back', () => { const c = me(read()); if (!c || !c.year) U.year = null; U.yed = false; OS.render(); top(); });
  act('edit', () => { U.yed = true; U.yrev = null; OS.render(); top(); });
  act('rev', (el) => { U.yrev = el.dataset.i === '' ? null : Math.min(4, Math.max(0, +el.dataset.i || 0)); OS.render(); top(); });
  act('save', (f) => {
    const start = dt(val(f, 'start')); if (!start) return; const d0 = read(), tests = []; TESTS.forEach(([k, u], i) => { if (f.elements[`t${i}`].checked) tests.push({ k, u: unitFor(d0, k, u) }); }); for (let i = 0; f.elements[`ok${i}`]; i++) { const k = clean(val(f, `ok${i}`), 40); if (k) tests.push({ k, u: clean(val(f, `ou${i}`), 12) }); }
    const c0 = me(d0); if (!c0) return; const old = c0.year || {}; if ((old.tests || []).some((t) => old.res.some((r) => r.v[key(t)] != null) && !tests.some((q) => q.k === t.k && q.u === t.u)) && !window.confirm('A test with results is no longer in the plan. Its results will be hidden here but stay under Progress. Save anyway?')) return;
    U.yed = false; edit((d) => { const c = me(d); if (!c) return false; c.year = cleanY({ ...old, start, why: val(f, 'why'), win: val(f, 'win'), block: val(f, 'block'), help: val(f, 'help'), tests, seas: START.map((_, i) => ({ f: val(f, `f${i}`), goal: val(f, `g${i}`), n: val(f, `n${i}`) })) }); }, 'Plan saved'); top();
  });
  act('review', (f) => {
    const i = +f.dataset.i, day = dt(val(f, 'd')), y0 = (me(read()) || {}).year; if (!y0 || !(i >= 0 && i <= 4)) return; if (!day || day > today()) { OS.toast('Pick a date that isn’t in the future.'); return; }
    const v = {}; let bad = null; y0.tests.forEach((t, k) => { const s = val(f, `v${k}`).trim(); if (!s) return; const n = num(s); if (n == null) bad = t.k; else v[key(t)] = n; }); if (bad) { OS.toast(`Type ${bad} as a number.`); return; } if (!i && !Object.keys(v).length) { OS.toast('Fill in at least one test.'); return; }
    U.yrev = null; mine((y, c) => {
      const old = resOf(y, i), M = (c.meas || []).filter((m) => !(old && m.d === old.d && old.v[`${m.k}|${m.u}`] === m.v) && !(m.d === day && v[`${m.k}|${m.u}`] != null)); y.tests.forEach((t) => { if (v[key(t)] != null) M.push({ k: t.k, u: t.u, v: v[key(t)], d: day }); }); c.meas = M.slice(-400);
      // results of tests no longer in the plan stay with the record
      const keep = {}; if (old) Object.entries(old.v).forEach(([k, x]) => { if (!y.tests.some((t) => key(t) === k)) keep[k] = x; });
      y.res = y.res.filter((r) => r.i !== i).concat({ i, d: day, v: { ...keep, ...v }, well: text(val(f, 'well'), 500), hard: text(val(f, 'hard'), 500), next: text(val(f, 'next'), 500) }); if (i > 0 && i < 4) y.seas[i] = { f: clean(val(f, 'f'), 40), goal: clean(val(f, 'g'), 160), n: val(f, 'n') }; c.year = cleanY(y);
    }, i ? 'Review saved' : 'Tests saved'); top();
  });
  act('ev', (f) => { const t = clean(val(f, 't')), d0 = dt(val(f, 'd')); if (!t || !d0) return; mine((y) => { y.evs.push({ id: OS.uid(), d: d0, t }); }, 'Added'); });
  act('unev', (el) => mine((y) => { y.evs = y.evs.filter((e) => e.id !== el.dataset.id); }, 'Removed'));
  act('renew', () => { if (!window.confirm('Keep this year and start the next one from today?')) return; U.yed = true; U.yrev = null; mine((y, c) => { c.years = [y].concat(c.years || []).slice(0, 10); c.year = cleanY({ start: today(), why: y.why, help: y.help, tests: y.tests, seas: y.seas.map((s) => ({ f: s.f, n: s.n })) }); }, 'New year started'); top(); });
  act('drop', () => { if (!window.confirm('Delete this plan and its reviews? Test results stay under Progress. This can’t be undone.')) return; mine((y, c) => { delete c.year; U.year = null; }, 'Plan deleted'); top(); });
  act('copy', () => { const d = read(), c = me(d); if (c && c.year) copy(forClient(d, c), 'Copied. Paste it into a message. Your review notes aren’t in it.'); });
  act('ics', () => { const d = read(), c = me(d); if (!c || !c.year || !OS.care || !OS.care.ics) return; const L = [1, 2, 3, 4].map((i) => ({ i, d: span(c.year, i - 1)[1] })).filter((x) => x.d >= today()); if (!L.length) { OS.toast('Every review date has passed.'); return; } give('season-reviews.ics', OS.care.ics(L.map((x) => ({ uid: `pty-${c.id}-${c.year.start}-${x.i}`, d: x.d, title: `Season ${x.i} review: ${c.name}`, desc: 'Open Trainer business in Myo, then their coaching year.', alarm: 0 }))), 'text/calendar'); });

  // the example business: one client, part-way through a year
  function sample(d) {
    const c = d.clients[0], s = plus(today(), -88); if (!c) return; c.year = cleanY({ start: s, why: 'To keep up with my family on long hikes.', win: 'A three-day hike without stopping early.', block: 'Work is busiest in spring.', help: 'Physio: knee.', tests: [{ k: 'Resting pulse', u: 'bpm' }, { k: 'Push-ups', u: 'reps' }, { k: 'Six-minute walk', u: 'm' }], seas: [{ f: 'Build a base', goal: 'Train every week', n: 1 }, { f: 'Build strength', goal: 'Squat own body weight', n: 2 }, { f: 'Build endurance', goal: 'Hike 12 miles', n: 2 }, { f: 'Keep it going', goal: 'The three-day hike', n: 1 }], evs: [{ id: 'ev', d: plus(s, 300), t: 'Three-day hike' }], res: [{ i: 0, d: s, v: { 'Resting pulse|bpm': 68, 'Push-ups|reps': 9, 'Six-minute walk|m': 520 } }] });
  }
  OS.ptyear = { cleanY, at, span, due, stat, change, label, todo, clientCard, view, forClient, sample, hold };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PEMF COMPANION: pulsed magnetic field sessions on a device the member already has ═══
   Is it safe    · six questions. Anything ticked holds sessions until a clinician who knows about it has said yes
   My device     · make and model, pulse rate, strength (in µT, mT or gauss, shown side by side), what it is cleared for
   Session       · a timer to the length in the device's own manual, with one rating before and after
   Does it help  · four weeks: two with sessions and two without, order drawn at random in pairs, one score a day; the
                   result stays hidden until the end
   Evidence      · what trials found, use by use, with sources, and how the devices are regulated
   Limits: Myo never controls, starts, sets or connects to a device, and suggests no settings. Nothing here is for the
   head: magnetic devices for the brain are medical treatment, and Myo carries no protocol for them. It makes no claim
   that PEMF treats anything. Names no brand and sells nothing.
   Privacy: this device only (localStorage "myo-pemf"), in "Download my data", removed by "Delete my data". Never sent
   to Myo AI. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, addDays, uid } = OS;
  const KEY = 'myo-pemf', FRESH = 180;
  const txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), today = () => dayKey();
  const plus = (d, n) => dayKey(addDays(new Date(`${d}T12:00`), n)), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
  const score = (v) => { if (v === '' || v == null) return null; const n = Math.round(+v); return n >= 0 && n <= 10 ? n : null; };
  const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d);

  const ASK = [
    ['implant', 'A pacemaker, defibrillator, insulin pump, nerve stimulator, cochlear implant or any other electronic device in or on your body', 'Ask the clinic that looks after the device. In a lab test, one home system disturbed some pacemakers.'],
    ['preg', 'You are pregnant or might be', 'There isn’t enough research to know it’s safe.'],
    ['seiz', 'You have had a seizure or have epilepsy', 'It’s commonly listed as a reason not to use one.'],
    ['cancer', 'You have cancer, or are being treated for it', 'Ask your cancer team first.'],
    ['young', 'You are under 18', 'The trials were nearly all in adults.'],
    ['new', 'The pain or swelling is new, getting worse or hasn’t been explained', 'Find out what it is first. A device could hide something that needs care.']
  ];
  const AREAS = ['Whole-body mat', 'Knee', 'Hip', 'Lower back', 'Upper back or shoulder', 'Hand or wrist', 'Arm or elbow', 'Leg or calf', 'Foot or ankle'];
  const CLEAR = [['unknown', 'I don’t know'], ['cleared', 'Cleared or approved for a medical use'], ['rx', 'Prescribed for me'], ['well', 'Sold for general wellness']];
  const FEEL = [['pain', 'Pain', 1], ['stiff', 'Stiffness', 1], ['sore', 'Muscle soreness', 1], ['sleep', 'Trouble sleeping', 1]];
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const ECFR = 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5290';
  const EV = [
    ['Knee arthritis', 'Mixed', 'A 2020 review of 15 placebo-controlled arthritis trials found less pain and stiffness in the short term. A 2026 review of nine newer trials found no clear benefit for pain at one month, high risk of bias, and changes that may be too small to notice.', [['Yang 2020', pm(32251502)], ['Chang 2026', pm(42075549)]]],
    ['Long-term lower back pain', 'Mixed', 'A 2022 review of 14 trials found less pain but no better movement or function. In a 2025 review, five of nine trials found a benefit. Settings varied so much that nobody knows which are best.', [['Sun 2022', pm(35077249)], ['Kull 2025', pm(37999784)]]],
    ['Bones that are slow to heal', 'Medical care', 'Across 15 sham-controlled trials of electrical and magnetic stimulators, fewer bones failed to join on X-ray. A 2024 review of fresh fractures found no faster healing. This is prescribed by a bone specialist, not something to try at home.', [['Aleem 2016', pm(27539550)], ['Picelli 2024', pm(39387850)]]],
    ['Soreness after hard exercise', 'Early', 'Two small sham-controlled trials, of 30 and 52 healthy students, found less soreness. Nobody has shown it improves training results.', [['Jeon 2015', pm(24906295)], ['Oymak Soysal 2026', pm(42934881)]]],
    ['Sleep', 'Early', 'One four-week trial of 101 people in 2001 reported large improvements. We found no later trial that repeats it.', [['Pelka 2001', pm(11697020)]]],
    ['Energy, detox, circulation, “recharging cells”', 'Not shown', 'These are common in adverts. We found no good trials in healthy people.', []]
  ];

  /* ── store ── */
  const blank = () => ({ v: 1, ans: null, ansAt: null, okAt: null, dev: { name: '', hz: '', str: '', unit: 'mT', clear: 'unknown', min: 20 }, log: [], study: null, past: [] });
  function cleanStudy(q) {
    if (!q || typeof q !== 'object' || !isDay(q.start) || !Array.isArray(q.plan) || q.plan.length !== 4) return null; const sc = {};
    Object.entries(q.sc && typeof q.sc === 'object' ? q.sc : {}).forEach(([d, v]) => { const n = score(v); if (isDay(d) && n != null) sc[d] = n; });
    return { start: q.start, plan: q.plan.map((x) => (x ? 1 : 0)), k: FEEL.some(([k]) => k === q.k) ? q.k : 'pain', sc, area: AREAS.includes(q.area) ? q.area : AREAS[0], ended: isDay(q.ended) ? q.ended : null };
  }
  function shape(d) {
    const b = blank(); if (!d || typeof d !== 'object') return b; const v = d.dev && typeof d.dev === 'object' ? d.dev : {};
    if (d.ans && typeof d.ans === 'object' && isDay(d.ansAt)) { b.ans = Object.fromEntries(ASK.map(([k]) => [k, !!d.ans[k]])); b.ansAt = d.ansAt; b.okAt = isDay(d.okAt) ? d.okAt : null; }
    b.dev = { name: txt(v.name, 60), hz: +v.hz > 0 && +v.hz < 1e9 ? +v.hz : '', str: +v.str > 0 && +v.str < 1e7 ? +v.str : '', unit: UNIT[v.unit] ? v.unit : 'mT', clear: CLEAR.some(([k]) => k === v.clear) ? v.clear : 'unknown', min: Math.min(60, Math.max(1, Math.round(+v.min) || 20)) };
    b.log = (Array.isArray(d.log) ? d.log : []).filter((x) => x && isDay(x.d)).map((x) => ({ id: txt(x.id, 40) || uid(), d: x.d, min: Math.min(240, Math.max(1, Math.round(+x.min) || 1)), area: AREAS.includes(x.area) ? x.area : AREAS[0], k: FEEL.some(([k]) => k === x.k) ? x.k : 'pain', b: score(x.b), a: score(x.a), note: txt(x.note, 160) })).slice(-1000);
    b.study = cleanStudy(d.study); b.past = (Array.isArray(d.past) ? d.past : []).map(cleanStudy).filter(Boolean).slice(-10); return b;
  }
  function read() { try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return blank(); } }
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return; try { localStorage.setItem(KEY, JSON.stringify(d)); if (msg) OS.toast(msg); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); } OS.render(); };

  /* ── strength: 1 mT = 10 gauss = 1,000 µT ── */
  const UNIT = { 'µT': 1, mT: 1000, G: 100 };
  const uT = (v, u) => (+v > 0 && UNIT[u] ? +v * UNIT[u] : null);
  const num = (n) => (n >= 100 ? Math.round(n).toLocaleString() : String(+n.toPrecision(3)));
  const like = (t) => (t < 30 ? 'weaker than the Earth’s own field' : t < 100 ? 'about as strong as the Earth’s own field' : t < 3000 ? 'stronger than the Earth’s field, weaker than a fridge magnet' : t < 20000 ? 'about as strong as a fridge magnet at its surface' : 'stronger than a fridge magnet');

  /* ── safety ── */
  function gate(d, on = today()) {
    const R = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(OS.state) : null;
    if (R && R.phase === 'recovering') return { ok: false, k: 'surgery', t: `You’re recovering from ${R.name}. Ask your surgical team before using a magnetic device, even far from the wound.` };
    if (!d.ans) return { ok: false, k: 'ask', t: 'Answer six safety questions first.' };
    if (gap(d.ansAt, on) > FRESH) return { ok: false, k: 'old', t: 'It’s been six months. Answer the safety questions again.' };
    const hit = ASK.filter(([k]) => d.ans[k]); if (hit.length && !d.okAt) return { ok: false, k: 'hold', hit, t: 'Check with a clinician before you use it.' };
    return { ok: true, k: hit.length ? 'cleared' : 'ok', hit, t: hit.length ? 'A clinician has said it’s OK for you. Stop and ask again if anything changes.' : 'Nothing you ticked rules it out. Follow your device’s manual.' };
  }

  /* ── four-week test ── */
  function draw(rnd = () => crypto.getRandomValues(new Uint8Array(1))[0] & 1) { const p = () => (rnd() ? [1, 0] : [0, 1]); return [...p(), ...p()]; }
  const week = (q, on = today()) => Math.floor(gap(q.start, on) / 7);
  function result(q) {
    const W = q.plan.map((x, w) => { const v = Array.from({ length: 7 }, (_, i) => q.sc[plus(q.start, w * 7 + i)]).filter((n) => n != null); return { on: x, n: v.length, m: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }; });
    if (W.some((w) => w.n < 4)) return { W, ok: false }; const dif = [0, 2].map((i) => { const a = W[i], b = W[i + 1]; return a.on ? a.m - b.m : b.m - a.m; }), by = (dif[0] + dif[1]) / 2;
    return { W, ok: true, dif, by, say: dif.every((x) => x <= -0.5) && by <= -1 ? 'less' : dif.every((x) => x >= 0.5) && by >= 1 ? 'more' : 'same' };
  }

  /* ── screens ── */
  const U = { tab: 'go', run: null, after: null, flash: '' };
  const TABS = [['go', 'Session'], ['safe', 'Is it safe for me?'], ['dev', 'My device'], ['test', 'Does it help me?'], ['how', 'Evidence and rules']];
  const btn = (a, l, x = '', c = 'btn sm') => `<button type="button" class="${c}" data-act="pmf-${a}" ${x}>${l}</button>`;
  const card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const fld = (l, n, v, x = '') => `<label class="field"><span>${l}</span><input name="${n}" value="${esc(v == null ? '' : String(v))}" ${x}></label>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const rate = (l, n, v = '') => sel(l, n, [['', 'Not now']].concat(Array.from({ length: 11 }, (_, i) => [String(i), i === 0 ? '0, none' : i === 10 ? '10, worst' : String(i)])), v === null ? '' : String(v));
  const feel = (k) => (FEEL.find((f) => f[0] === k) || FEEL[0])[1];
  const areas = AREAS.map((a) => [a, a]);
  const left = () => (U.run ? Math.max(0, Math.ceil((U.run.end - Date.now()) / 1000)) : 0), mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const stops = '<p class="small"><b>Stop</b> if you feel unwell, dizzy, or have palpitations, tingling or more pain. For chest pain, fainting or a seizure, call emergency services.</p>';

  function goTab(d) {
    const G = gate(d), Q = d.study, wk = Q && !Q.ended ? week(Q) : null, L = d.log.slice().sort((a, b) => b.d.localeCompare(a.d)), rated = L.filter((x) => x.b != null && x.a != null).slice(0, 10), H = OS.state.recovery && Array.isArray(OS.state.recovery.logs) ? OS.state.recovery.logs.filter((x) => x.k === 'pemf') : [];
    let main;
    if (U.run) main = card('Session running', `<p class="pmf-t num" id="pmf-t" role="timer" aria-label="Time left">${mmss(left())}</p><p class="small">${esc(U.run.area)}. This is only a timer: start and stop the device yourself.</p>${stops}${btn('end', 'Finish now')} ${btn('cancel', 'Cancel', '', 'btn ghost sm')}`);
    else if (U.after) main = card('How is it now?', `<form data-submit="pmf-save" class="ptb-form"><div class="ptb-two">${rate(`${feel(U.after.k)} now`, 'a')}${fld('Note', 'note', '', 'maxlength="160"')}</div><p class="small">${n1(U.after.min, 'minute')}, ${esc(U.after.area.toLowerCase())}.</p><div class="row"><button class="btn sm">Save session</button>${btn('cancel', 'Don’t save', '', 'btn ghost sm')}</div></form>`);
    else if (!G.ok) main = card('Before you start', `<p>${esc(G.t)}</p>${G.k === 'surgery' ? '' : btn('tab', G.k === 'hold' ? 'See why' : 'Answer the questions', 'data-t="safe"')}`);
    else main = card('Start a session', `${wk != null && wk >= 0 && wk < 4 ? `<p class="banner">${Q.plan[wk] ? 'This is a <strong>session week</strong> in your four-week test.' : 'This is a <strong>week without sessions</strong> in your four-week test. Skip it if you can.'}</p>` : ''}<p class="small">${esc(G.t)}</p><form data-submit="pmf-start" class="ptb-form"><div class="ptb-two">${sel('Where', 'area', areas, L[0] ? L[0].area : AREAS[0])}${fld('Minutes, from the device’s manual', 'min', d.dev.min, 'type="number" min="1" max="60" required')}${sel('What are you tracking?', 'k', FEEL.map(([k, l]) => [k, l]), L[0] ? L[0].k : 'pain')}${rate('How is it now?', 'b')}</div><button class="btn">Start the timer</button></form><p class="fine">Not for the head or neck. Take off watches, and keep phones, bank cards and hearing aids away from the coil. Pulse and brain-wave readings aren’t reliable while the device is on.</p>`);
    const dn = rated.length ? rated.reduce((a, x) => a + (x.a - x.b), 0) / rated.length : null;
    return `${main}${card('Your sessions', `${dn != null && rated.length >= 3 ? `<p class="small">Over your last ${rated.length} rated sessions, your score changed by <b class="num">${dn > 0 ? '+' : dn < 0 ? '−' : ''}${Math.abs(dn).toFixed(1)}</b> on average from before to after. Resting for the same time might do the same. The four-week test is a fairer check.</p>` : ''}${L.length ? `<ul class="ptb-todo">${L.slice(0, 15).map((x) => `<li><span><b>${esc(fd(x.d))}</b><small>${n1(x.min, 'minute')} · ${esc(x.area)}${x.b != null || x.a != null ? ` · ${feel(x.k)} ${x.b == null ? '–' : x.b} → ${x.a == null ? '–' : x.a}` : ''}${x.note ? ` · ${esc(x.note)}` : ''}</small></span>${btn('del', 'Remove', `data-id="${esc(x.id)}" aria-label="Remove the session on ${esc(fd(x.d))}"`, 'btn ghost sm')}</li>`).join('')}</ul>` : '<p class="small">Sessions you save appear here.</p>'}${H.length ? `<p class="small">${n1(H.length, 'more session')} logged in Recovery or sent by a facility.</p>` : ''}`)}`;
  }
  function safeTab(d) {
    const G = gate(d), A = d.ans || {};
    return `${G.k === 'surgery' ? `<p class="banner">${esc(G.t)}</p>` : ''}${card('Tick anything that’s true for you', `<form data-submit="pmf-ans" class="ptb-form">${ASK.map(([k, t]) => `<label class="ptb-ck"><input type="checkbox" name="${k}" ${A[k] ? 'checked' : ''}> <span>${t}</span></label>`).join('')}<button class="btn">${d.ans ? 'Save my answers' : 'Check'}</button></form><p class="fine">Myo asks again every six months. Your answers stay on this device.</p>`)}
      ${d.ans && G.hit && G.hit.length ? card(G.ok ? 'Cleared by a clinician' : 'Check with a clinician first', `<ul class="ptb-todo">${G.hit.map(([, t, w]) => `<li><span><b>${t}</b><small>${w}</small></span></li>`).join('')}</ul>${G.ok ? `<p class="small">You recorded their OK on ${esc(fd(d.okAt))}.</p>${btn('unok', 'Undo', '', 'btn ghost sm')}` : `<p class="small">Show them your device’s name, strength and pulse rate from My device.</p>${btn('ok', 'A clinician who knows about this said it’s OK')}`}`) : d.ans && G.ok ? card('Nothing you ticked rules it out', `<p class="small">Your device’s manual may list other reasons not to use it. If so, follow the manual.</p>${btn('tab', 'Go to sessions', 'data-t="go"')}`) : ''}`;
  }
  function devTab(d) {
    const v = d.dev, t = uT(v.str, v.unit);
    return `${card('My device', `<form data-submit="pmf-dev" class="ptb-form"><div class="ptb-two">${fld('Make and model', 'name', v.name, 'maxlength="60"')}${fld('Pulse rate (Hz)', 'hz', v.hz, 'inputmode="decimal"')}${fld('Peak strength', 'str', v.str, 'inputmode="decimal"')}${sel('Strength in', 'unit', [['µT', 'Microtesla (µT)'], ['mT', 'Millitesla (mT)'], ['G', 'Gauss (G)']], v.unit)}${sel('What it’s sold for', 'clear', CLEAR, v.clear)}${fld('Minutes a session, from the manual', 'min', v.min, 'type="number" min="1" max="60"')}</div><button class="btn">Save</button></form>`)}
      ${t ? card('How strong that is', `<div class="ptb-tiles"><div><span>Microtesla</span><b class="num">${num(t)}</b></div><div><span>Millitesla</span><b class="num">${num(t / 1000)}</b></div><div><span>Gauss</span><b class="num">${num(t / 100)}</b></div></div><p class="small">That’s ${like(t)}. The field drops quickly with distance, so what reaches you is less.</p><p class="fine">Trials have used very different strengths and pulse rates, and stronger isn’t shown to be better. Myo suggests no settings.</p>`) : ''}
      ${v.clear === 'unknown' || v.clear === 'well' ? card('Find out what it’s cleared for', '<p class="small">In the US, “FDA registered” only means the company is on a list. “FDA cleared” means the agency reviewed that device for a stated use. Search the maker’s name in the <a href="https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm" target="_blank" rel="noopener">FDA’s clearance database<span class="sr"> (opens a new tab)</span></a>.</p>') : ''}`;
  }
  function weekRow(q, now) { return `<ol class="pty-s">${q.plan.map((x, w) => `<li ${w === now ? 'aria-current="step"' : ''}><small>Week ${w + 1}${w === now ? ', now' : ''}</small><b>${x ? 'Sessions' : 'No sessions'}</b><small>${esc(fd(plus(q.start, w * 7)))} to ${esc(fd(plus(q.start, w * 7 + 6)))}</small></li>`).join('')}</ol>`; }
  function outcome(q) {
    const R = result(q); if (!R.ok) return '<p>Too many days were missed to say anything fair. Each week needs at least four scores.</p>';
    const f = feel(q.k).toLowerCase(), by = Math.abs(R.by).toFixed(1);
    return `<p><b>${R.say === 'less' ? `Your ${f} was lower in the weeks with sessions, by ${by} points.` : R.say === 'more' ? `Your ${f} was higher in the weeks with sessions, by ${by} points.` : `No clear difference in your ${f}.`}</b></p><div class="ptb-tiles">${R.W.map((w, i) => `<div><span>Week ${i + 1}, ${w.on ? 'sessions' : 'none'}</span><b class="num">${w.m.toFixed(1)}</b><small>${n1(w.n, 'day')} scored</small></div>`).join('')}</div><p class="small">${R.say === 'less' ? 'You knew which weeks were which, and expecting relief can bring some. If it matters to you, run the test again and see whether it repeats.' : R.say === 'more' ? 'Stop using it and talk to a clinician if it stays that way.' : 'The gap was under one point, or the two pairs of weeks disagreed.'}</p>`;
  }
  function testTab(d) {
    const q = d.study, G = gate(d), P = d.past.length ? card('Earlier tests', d.past.slice().reverse().map((x) => `<h3 class="ptb-day">From ${esc(fd(x.start))}</h3>${outcome(x)}`).join('')) : '';
    if (!q) return `${card('A fair four-week test', `<p>Two weeks with sessions and two without, in an order Myo draws at random. You give one score a day. The result stays hidden until the end, so it can’t sway you.</p>${G.ok ? `<form data-submit="pmf-test" class="ptb-form"><div class="ptb-two">${sel('What do you want to change?', 'k', FEEL.map(([k, l]) => [k, l]), 'pain')}${sel('Where', 'area', areas, AREAS[0])}</div><button class="btn">Start today</button></form>` : `<p class="small">${esc(G.t)}</p>${G.k === 'surgery' ? '' : btn('tab', 'Go to the safety questions', 'data-t="safe"')}`}<p class="fine">Keep everything else the same if you can, including medicines. Don’t change a prescribed treatment for this test. If a clinician prescribed your device, ask before you skip a week.</p>`)}${P}`;
    const w = week(q), done = w > 3 || q.ended, n = Object.keys(q.sc).length;
    if (done) return `${card('Your result', `${outcome(q)}${btn('testend', 'Keep this result and finish')}`)}${P}`;
    return `${card(`Week ${w + 1} of 4`, `${weekRow(q, w)}<form data-submit="pmf-score" class="ptb-form row">${rate(`${feel(q.k)} today`, 'v', q.sc[today()] == null ? '' : q.sc[today()])}<button class="btn sm">${q.sc[today()] == null ? 'Save today’s score' : 'Change today’s score'}</button></form><p class="small">${n1(n, 'day')} scored. Each week needs at least four. The result appears after ${esc(fd(plus(q.start, 27)))}.</p>`)}<div class="row">${btn('testx', 'Stop this test', '', 'btn ghost sm')}</div>${P}`;
  }
  function howTab() {
    return `${card('What it is', '<p>PEMF stands for pulsed electromagnetic field. A coil in a mat, pad or ring switches a magnetic field on and off many times a second. You usually feel nothing.</p><p class="small">Myo keeps track of sessions on a device you already have. It doesn’t control the device, choose settings or claim that it treats anything.</p>')}
      ${card('What trials found', `<ul class="ptb-todo pmf-ev">${EV.map(([n, g, t, S]) => `<li><span><b>${n}</b> <span class="chip">${g}</span><small>${t}</small>${S.length ? `<small>${S.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${l}<span class="sr"> (source, opens a new tab)</span></a>`).join(' · ')}</small>` : ''}</span></li>`).join('')}</ul><p class="fine">Movement and strength work have better evidence for most joint and back pain. ${OS.views.pt ? '<a href="#pt">See Physical therapy</a>.' : ''}</p>`)}
      ${card('Safety', `<p class="small">The trials that looked for serious harm found none, but many didn’t report on it, and most were short. In a lab test of one home system, its stronger pads made some pacemakers misread the heart (<a href="${pm(16607622)}" target="_blank" rel="noopener">Gwechenberger 2006<span class="sr"> (source, opens a new tab)</span></a>).</p>${stops}`)}
      ${card('How it’s regulated in the US', `<p class="small">It depends on the device and the claim. High-frequency pulsed devices for pain and swelling after surgery are Class II and need a prescription (<a href="${ECFR}" target="_blank" rel="noopener">21 CFR 890.5290<span class="sr"> (source, opens a new tab)</span></a>). A mat sold for general wellness can’t claim to treat a disease.</p><p class="small"><b>Not in Myo:</b> anything for the head or brain. Magnetic treatment for depression is medical care, given by clinicians.</p>`)}`;
  }

  let clock = null, lock = null;
  const calm = () => { if (clock) clearInterval(clock); clock = null; if (lock) { try { lock.release(); } catch { /* gone */ } lock = null; } };
  function ring() { try { const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(); o.frequency.value = 660; g.gain.value = 0.08; o.connect(g).connect(A.destination); o.start(); o.stop(A.currentTime + 0.5); o.onended = () => A.close(); } catch { /* no sound here */ } }
  function finish(early) { const r = U.run; if (!r) return; calm(); U.run = null; const mins = early ? Math.max(1, Math.round((Date.now() - r.at) / 6e4)) : r.min; U.after = { ...r, min: mins }; if (!early) { ring(); OS.toast('Time’s up. Turn the device off.'); } if (OS.current === 'pemf') OS.render(); }
  function tick() { const e = document.getElementById('pmf-t'); if (e) e.textContent = mmss(left()); if (U.run && Date.now() >= U.run.end) finish(false); }

  OS.register('pemf', {
    title: 'PEMF companion', icon: 'pemf',
    render() {
      const d = read();
      return `${OS.ui.head('Pulsed magnetic fields', 'PEMF companion', 'Check it’s safe for you, time and log sessions on your own device, and find out fairly whether it helps.')}<div class="cel ptb"><div class="seg kt-tabs" role="tablist" aria-label="PEMF companion">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="pmf-tab" data-t="${k}">${l}</button>`).join('')}</div>${{ go: goTab, safe: safeTab, dev: devTab, test: testTab, how: howTab }[U.tab](d)}</div>`;
    }
  });

  /* ── actions ── */
  const act = (n, f) => OS.act(`pmf-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : '');
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'go'; OS.render(); });
  act('ans', (f) => { const a = Object.fromEntries(ASK.map(([k]) => [k, f.elements[k].checked])); edit((d) => { const same = d.ans && ASK.every(([k]) => !a[k] || d.ans[k]); d.ans = a; d.ansAt = today(); if (!same) d.okAt = null; }, 'Saved'); });
  act('ok', () => { if (window.confirm('Has a clinician who knows about this told you it’s OK to use your device?')) edit((d) => { d.okAt = today(); }, 'Recorded'); });
  act('unok', () => edit((d) => { d.okAt = null; }, 'Removed'));
  act('dev', (f) => { const n = (k) => { const s = val(f, k).trim().replace(',', '.'); return s === '' ? '' : +s; }, hz = n('hz'), st = n('str'); if ((hz !== '' && !(hz > 0)) || (st !== '' && !(st > 0))) { OS.toast('Type the pulse rate and strength as numbers.'); return; } edit((d) => { d.dev = shape({ dev: { name: val(f, 'name'), hz, str: st, unit: val(f, 'unit'), clear: val(f, 'clear'), min: val(f, 'min') } }).dev; }, 'Saved'); });
  act('start', async (f) => {
    const d = read(); if (U.run || !gate(d).ok) { OS.render(); return; } const min = Math.min(60, Math.max(1, Math.round(+val(f, 'min')) || 20)), area = val(f, 'area');
    U.run = { at: Date.now(), end: Date.now() + min * 6e4, min, area: AREAS.includes(area) ? area : AREAS[0], k: val(f, 'k'), b: score(val(f, 'b')) }; U.after = null; clock = setInterval(tick, 500); OS.render();
    try { if (navigator.wakeLock) { const l = await navigator.wakeLock.request('screen'); if (U.run) lock = l; else l.release(); } } catch { /* the timer still works */ }
  });
  act('end', () => finish(true));
  act('cancel', () => { calm(); U.run = null; U.after = null; OS.render(); });
  act('save', (f) => { const r = U.after; if (!r) return; const a = score(val(f, 'a')), note = val(f, 'note'); U.after = null; edit((d) => { d.log.push({ id: uid(), d: today(), min: r.min, area: r.area, k: r.k, b: r.b, a, note: txt(note, 160) }); }, 'Session saved'); });
  act('del', (el) => { if (window.confirm('Remove this session?')) edit((d) => { d.log = d.log.filter((x) => x.id !== el.dataset.id); }, 'Removed'); });
  act('test', (f) => { if (!gate(read()).ok) return; edit((d) => { if (d.study) return false; d.study = { start: today(), plan: draw(), k: val(f, 'k'), area: val(f, 'area'), sc: {}, ended: null }; }, 'Test started'); });
  act('score', (f) => { const v = score(val(f, 'v')); if (v == null) { OS.toast('Pick a score from 0 to 10.'); return; } edit((d) => { if (!d.study) return false; d.study.sc[today()] = v; }, 'Saved'); });
  act('testx', () => { if (window.confirm('Stop this test and delete its scores?')) edit((d) => { d.study = null; }, 'Test stopped'); });
  act('testend', () => edit((d) => { if (!d.study) return false; d.study.ended = today(); d.past.push(d.study); d.study = null; }, 'Kept under Earlier tests'));

  // the pages that already mention PEMF point here, where the safety questions come first
  if (OS.techlab) { const t = OS.techlab.TECH.find((x) => x.k === 'pemf'); if (t) { t.go = 'pemf'; t.does = 'Some trials found less knee or lower back pain for a while; others found no clear benefit. Little for general wellness. PEMF companion has the details.'; t.src = [['Yang 2020, knee and hand arthritis, 15 trials', 32251502], ['Chang 2026, knee arthritis, nine newer trials', 42075549], ['Sun 2022, lower back pain, 14 trials', 35077249]]; } }
  if (OS.recovery) { const m = OS.recovery.MODS.find((x) => x.k === 'pemf'); if (m) m.page = 'pemf'; }

  OS.pemf = { read, shape, gate, draw, result, uT, like, week, EV, ASK, status() { const d = read(), G = gate(d); return d.study ? ['Four-week test running', 'good'] : d.log.length ? [`${n1(d.log.length, 'session')} logged`, 'muted'] : [G.ok ? 'Ready' : 'Safety questions first', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EVIDENCE STATISTICS: the calculations behind Evidence lab (js/evlab.js), with no screens and nothing stored ═══
   Distributions · normal and Student's t (incomplete beta), probabilities and quantiles
   Comparisons   · paired change, two separate groups (Welch), and two groups adjusted for where each person started (ANCOVA)
   Measurement   · repeat tests: typical error, smallest real change, ICC(A,1); two methods: bias and limits of agreement
   Planning      · people needed, for two groups or one group measured twice; random order in balanced blocks from a seed
   Interviews    · agreement between two coders (Cohen's kappa) and new-theme saturation (Guest 2020)
   Every function returns null when there isn't enough data, rather than a number that looks real. */
(function () {
  'use strict';
  const ok = (a) => a.filter((v) => Number.isFinite(v)), sum = (a) => a.reduce((x, y) => x + y, 0), mean = (a) => sum(a) / a.length;
  const vari = (a) => { const m = mean(a); return sum(a.map((x) => (x - m) ** 2)) / (a.length - 1); }, sd = (a) => (a.length > 1 ? Math.sqrt(vari(a)) : null);

  /* ── distributions ── */
  function lgamma(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = z, t = z + 5.5, s = 1.000000000190015; t -= (z + 0.5) * Math.log(t); g.forEach((c) => { y += 1; s += c / y; }); return -t + Math.log((2.5066282746310005 * s) / z); }
  function betacf(a, b, x) {
    let c = 1, d = 1 - ((a + b) * x) / (a + 1); if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) { const m2 = 2 * m; let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c; aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-12) break; } return h;
  }
  function ibeta(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; const f = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? (f * betacf(a, b, x)) / a : 1 - (f * betacf(b, a, 1 - x)) / b; }
  const tP = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));                       // two-sided probability
  function tQ(p, df) { let lo = 0, hi = 1e3; const a = 2 * (1 - p); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tP(m, df) > a) lo = m; else hi = m; } return (lo + hi) / 2; }   // upper quantile, p > 0.5
  const zQ = (p) => tQ(p, 1e7);

  const est = (e, se, df) => { const t = se > 0 ? e / se : null, h = tQ(0.975, df) * se; return { est: e, se, df, t, p: t == null ? null : tP(t, df), lo: e - h, hi: e + h }; };

  /* ── comparisons ── */
  function paired(a, b) { const d = a.map((x, i) => b[i] - x).filter((v) => Number.isFinite(v)); if (d.length < 3) return null; const s = sd(d); return { n: d.length, sd: s, ...est(mean(d), s / Math.sqrt(d.length), d.length - 1) }; }
  const g = (d, s, df) => (s > 0 ? (d / s) * (1 - 3 / (4 * df - 1)) : null);          // Hedges' small-sample correction
  function welch(a, b) {
    a = ok(a); b = ok(b); if (a.length < 3 || b.length < 3) return null; const va = vari(a) / a.length, vb = vari(b) / b.length, se = Math.sqrt(va + vb), df = se > 0 ? (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)) : a.length + b.length - 2;
    const n = a.length + b.length - 2, sp = Math.sqrt(((a.length - 1) * vari(a) + (b.length - 1) * vari(b)) / n), d = mean(b) - mean(a); return { na: a.length, nb: b.length, sp, g: g(d, sp, n), ...est(d, se, df) };
  }
  // after = b0 + effect × group + slope × before. rows: [group 0 or 1, before, after]
  function ancova(rows) {
    rows = rows.filter((r) => r.every((v) => Number.isFinite(v))); const A = rows.filter((r) => !r[0]), B = rows.filter((r) => r[0]); if (A.length < 3 || B.length < 3) return null;
    const within = (G) => { const mx = mean(G.map((r) => r[1])), my = mean(G.map((r) => r[2])); return { mx, my, sxx: sum(G.map((r) => (r[1] - mx) ** 2)), sxy: sum(G.map((r) => (r[1] - mx) * (r[2] - my))), syy: sum(G.map((r) => (r[2] - my) ** 2)) }; }, a = within(A), b = within(B), sxx = a.sxx + b.sxx; if (!(sxx > 0)) return null;
    const k = (a.sxy + b.sxy) / sxx, df = rows.length - 3, s2 = Math.max(0, (a.syy + b.syy - k * (a.sxy + b.sxy)) / df), dx = b.mx - a.mx, e = b.my - a.my - k * dx, se = Math.sqrt(s2 * (1 / A.length + 1 / B.length + (dx * dx) / sxx));
    const sp = Math.sqrt((a.syy + b.syy) / (rows.length - 2)); return { na: A.length, nb: B.length, slope: k, sp, g: g(e, sp, rows.length - 2), ...est(e, se, df) };
  }
  function wilson(k, n) { if (!n) return null; const z = 1.959964, p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return { p, lo: (c - h) / d, hi: (c + h) / d }; }

  /* ── measurement ── */
  // rows: one per person, the same number of repeats in each
  function repeat(rows) {
    rows = rows.filter((r) => r.length >= 2 && r.every((v) => Number.isFinite(v))); const n = rows.length, k = n ? rows[0].length : 0; if (n < 3 || rows.some((r) => r.length !== k)) return null;
    const M = mean(rows.flat()), R = rows.map(mean), C = Array.from({ length: k }, (_, j) => mean(rows.map((r) => r[j]))), msr = (k * sum(R.map((x) => (x - M) ** 2))) / (n - 1), msc = (n * sum(C.map((x) => (x - M) ** 2))) / (k - 1), sse = sum(rows.map((r, i) => sum(r.map((x, j) => (x - R[i] - C[j] + M) ** 2)))), mse = sse / ((n - 1) * (k - 1));
    const den = msr + (k - 1) * mse + (k * (msc - mse)) / n, te = Math.sqrt(mse); return { n, k, mean: M, te, cv: M ? (te / Math.abs(M)) * 100 : null, mdc: 1.959964 * Math.SQRT2 * te, icc: den > 0 ? (msr - mse) / den : null, shift: k === 2 ? paired(rows.map((r) => r[0]), rows.map((r) => r[1])) : null };
  }
  // the second method minus the first
  function agree(rows) { rows = rows.filter((r) => r.length >= 2 && Number.isFinite(r[0]) && Number.isFinite(r[1])); if (rows.length < 3) return null; const P = paired(rows.map((r) => r[0]), rows.map((r) => r[1])), h = 1.959964 * P.sd; return { ...P, bias: P.est, loa: [P.est - h, P.est + h], loaSe: Math.sqrt(3 / P.n) * P.sd, pts: rows.map((r) => [(r[0] + r[1]) / 2, r[1] - r[0]]) }; }

  /* ── planning ── */
  // people needed: normal formula with Guenther's small-sample term. r = how strongly before and after go together
  function need({ kind, sd: s, diff, r = 0, power = 0.8, drop = 0 }) {
    if (!(s > 0) || !(diff > 0) || !(r >= 0 && r < 1) || !(power > 0.5 && power < 1) || !(drop >= 0 && drop < 1)) return null; const za = zQ(0.975), zb = zQ(power), two = kind === 'two', v = two ? 2 * s * s * (1 - r * r) : 2 * s * s * (1 - r);
    const per = Math.ceil(((za + zb) ** 2 * v) / diff ** 2 + (za * za) / (two ? 4 : 2) - 1e-9), up = Math.ceil(per / (1 - drop) - 1e-9); return { per, enrol: two ? up * 2 : up, analysed: two ? per * 2 : per };
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // balanced blocks of 4 or 6, chosen at random so the next group can't be guessed from the last one
  function order(seed, n) { const R = rng(seed), out = []; while (out.length < n) { const h = R() < 0.5 ? 2 : 3, b = Array.from({ length: h * 2 }, (_, i) => (i < h ? 0 : 1)); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } out.push(...b); } return out.slice(0, n); }

  /* ── interviews ── */
  function kappa(a, b) { const n = a.length; if (!n || n !== b.length) return null; const po = a.filter((x, i) => x === b[i]).length / n, L = [...new Set(a.concat(b))], pe = sum(L.map((l) => (a.filter((x) => x === l).length / n) * (b.filter((x) => x === l).length / n))); return { n, po, k: pe < 1 ? (po - pe) / (1 - pe) : null }; }
  // sets: the codes found in each interview, in order. New codes in the last two, against those found in the first four
  function saturate(sets) { if (sets.length < 6) return null; const seen = new Set(), base = new Set(sets.slice(0, 4).flat()); let fresh = 0; sets.forEach((s, i) => s.forEach((c) => { if (!seen.has(c)) { seen.add(c); if (i >= sets.length - 2) fresh++; } })); return base.size ? { base: base.size, fresh, pct: (fresh / base.size) * 100, done: fresh / base.size <= 0.05 } : null; }

  OS.evstats = { mean, sd, tP, tQ, paired, welch, ancova, wilson, repeat, agree, need, order, kappa, saturate };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EVIDENCE LAB: one standard way to find out whether a health or wellness program works ═══
   For the people who run a program, a facility, a product or a pilot. Numbers and interviews in the same study.
   Studies   · Plan: question, main measure, the smallest change that matters, people needed, safety, ethics. The plan is
               locked with a fingerprint before anyone joins
               People: consent and criteria first, then a random group in balanced blocks, hidden until that person is in
               Data: start and end values, typed or from a CSV; a corrected value needs a reason and both are kept
               Interviews: a neutral guide, passages coded into themes, a second coder, agreement and saturation
               Quality: checks on the data itself, with the number behind each
               Result: shown only after collection closes. Effect with its range, what happens if the people who left
               didn't change, harms, themes beside results, and exactly what may and may not be said
   Measures  · how to take each measure the same way every time, and a repeat test and a two-device comparison that show
               how far a number wobbles on its own
   Standard  · the ten rules, and the published guidelines they come from
   Rules: studies support a claim, they don't prove it. A single group never earns "caused by". Failing a key quality check
   lowers what may be said. People are codes, never names. It isn't ethics approval, trial registration or legal advice.
   Questionnaires owned by others aren't copied here. The maths is in js/evstats.js.
   Privacy: studies are about other people, so they stay on this device (localStorage "myo-evlab"), are left out of the
   member's own download, and never go to Myo AI. Each study has its own file to save. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, addDays, uid, clamp } = OS, X = OS.evstats;
  const KEY = 'myo-evlab', today = () => dayKey();
  const clean = (v, n = 80) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), text = (v, n = 600) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), plus = (d, n) => dayKey(addDays(new Date(`${d}T12:00`), n)), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
  const num = (v) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) && Math.abs(+t) < 1e7 ? +t : null; };
  const n1 = (n, w, p) => `${n} ${n === 1 ? w : p || `${w}s`}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d), r1 = (v) => (v == null ? '–' : String(+(Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2)))), pct = (a, b) => (b ? Math.round((a / b) * 100) : 0), lc = (t) => (/^[A-Z]{2}|^Myo/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

  const unitOf = (m) => (!m.u ? '' : m.u.startsWith('/') ? ' points' : ` ${m.u}`);

  /* ── measures: name, unit, better direction, lowest and highest believable value, how to take it, kind ── */
  const LIB = [
    ['Pain', '/10', 'down', 0, 10, 'Ask: “How strong was your pain on average over the last 24 hours, from 0, no pain, to 10, the worst you can imagine?” Same words and same time of day each time.', 'Self-rated'],
    ['Sleep quality', '/10', 'up', 0, 10, 'Ask each morning for seven days: “How well did you sleep last night, from 0 to 10?” Use the average of at least five mornings.', 'Self-rated'],
    ['Energy', '/10', 'up', 0, 10, 'Ask at the same time of day for seven days, from 0 to 10. Use the average of at least five days.', 'Self-rated'],
    ['Stress', '/10', 'down', 0, 10, 'Ask in the evening for seven days, from 0 to 10. Use the average of at least five days.', 'Self-rated'],
    ['Resting pulse', 'bpm', 'down', 30, 130, 'On waking, lying down, before coffee. Same device. Average of five mornings or more.', 'Measured'],
    ['Morning HRV (RMSSD)', 'ms', 'up', 3, 250, 'On waking, same position, same device, same length of reading. Average of five mornings or more: one reading says little.', 'Measured'],
    ['Systolic blood pressure', 'mmHg', 'down', 70, 240, 'Seated five minutes, feet flat, arm at heart height, no talking. A validated cuff in the right size. Two readings a minute apart, averaged.', 'Measured'],
    ['Body weight', 'kg', 'down', 25, 300, 'Morning, after the toilet, before eating, light clothes, same scale on a hard floor.', 'Measured'],
    ['Waist', 'cm', 'down', 40, 220, 'Tape level, midway between the lowest rib and the top of the hip bone, at the end of a normal breath out. Twice, averaged.', 'Measured'],
    ['Sit-to-stand in 30 seconds', 'reps', 'up', 0, 60, 'Same chair, about 43 cm high, arms crossed. Count full stands. One practice first, then rest.', 'Measured'],
    ['Six-minute walk', 'm', 'up', 20, 1000, 'Same marked, flat course. Same instructions, no pacing with them. One practice walk on an earlier day.', 'Measured'],
    ['Push-ups', 'reps', 'up', 0, 150, 'Same style, chest to a fist’s height. Stop at the first rep that breaks form.', 'Measured'],
    ['Grip strength', 'kg', 'up', 1, 120, 'Seated, elbow at a right angle, same handle setting. Three tries on each hand, best counts.', 'Measured'],
    ['Estimated best single lift', 'kg', 'up', 5, 500, 'Same lift, same depth, a set of 3 to 8 close to the limit, same formula each time.', 'Calculated'],
    ['Sessions attended', 'sessions', 'up', 0, 500, 'From the attendance log, not from memory.', 'Counted']
  ];
  const ASK = ['Walk me through how it has been since you started.', 'What, if anything, is different now? Can you give me an example?', 'What else was going on in your life that could explain that?', 'Was there anything you didn’t like, or that felt worse?', 'What made it easier or harder to keep going?', 'Were there times you skipped it? What happened?', 'If you stopped tomorrow, what would you miss, if anything?', 'What should I have asked that I didn’t?'];
  const ETH = [['', 'Choose one'], ['approved', 'An ethics board approved it'], ['exempt', 'An ethics board said it doesn’t need review'], ['internal', 'It’s only to improve our own service, and won’t be published or used in a health claim']];
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const STD = [
    ['Ask one question', 'Say who, what, compared with what, and which one measure will answer it, before you start.', 'SPIRIT 2025', pm(40294953)],
    ['Describe the program so others could repeat it', 'What is done, by whom, how often, for how long, and what was changed along the way.', 'TIDieR 2014', pm(24609605)],
    ['Know your measuring tool', 'Test it twice on people who haven’t changed. A change smaller than the wobble isn’t a change.', 'Hopkins 2000, Weir 2005', pm(10907753)],
    ['Decide what counts as enough', 'Set the smallest change that would matter to the person, then work out how many people you need to see it.', 'CONSORT 2025', pm(40228833)],
    ['Lock the plan', 'Fix the plan before anyone joins. Anything you add later is labelled as added.', 'SPIRIT 2025', pm(40294953)],
    ['Compare fairly', 'Let chance decide who gets the program, and keep the next group hidden until the person has joined.', 'CONSORT 2025', pm(40228833)],
    ['Protect the data', 'Codes instead of names, one row for each measurement, every correction explained, files others can read.', 'FAIR 2016', pm(26978244)],
    ['Listen properly', 'Open questions, the person’s own words, two people reading them, and the views that disagree.', 'COREQ 2007, SRQR 2014', pm(17872937)],
    ['Report everything', 'The size of the effect with its range, who left, what went wrong, and results you didn’t want.', 'CONSORT 2025', pm(40228833)],
    ['Say only what it shows', 'Match the words to the design. Then have someone else repeat it.', 'GRADE 2008', pm(18436948)]
  ];

  /* ── store ── */
  const blank = () => ({ v: 1, studies: [], mine: [], rel: {} });
  const BL = () => ({ id: uid(), title: '', kind: 'two', made: today(), q: { who: '', what: '', how: '', versus: '', out: '' }, prim: { k: 'Pain' }, sec: [], imp: '', sd: '', r: 0.5, power: 0.8, drop: 15, weeks: 8, tol: 7, blind: false, eth: '', risk: '', seed: 0, lock: null, close: null, people: [], obs: [], log: [], harm: [], iv: [], codes: [] });
  const A = (x) => (Array.isArray(x) ? x.filter((q) => q && typeof q === 'object') : []);
  function shapeM(m) { const L = LIB.find((x) => x[0] === (m && m.k)); const k = clean(m && m.k, 50), lo = num(m && m.lo), hi = num(m && m.hi); return { k: k || 'Pain', u: L ? L[1] : clean(m && m.u, 14), dir: m && ['up', 'down'].includes(m.dir) ? m.dir : L ? L[2] : 'up', lo: L ? L[3] : lo, hi: L ? L[4] : hi, how: L ? L[5] : text(m && m.how, 400) }; }
  function shapeS(s) {
    if (!s || typeof s !== 'object') return null; const b = BL(), q = s.q && typeof s.q === 'object' ? s.q : {}, lim = (v, a, z, d) => { const n = num(v); return n == null ? d : clamp(n, a, z); };
    const S = { ...b, id: clean(s.id, 40) || b.id, title: clean(s.title, 90), kind: s.kind === 'pre' ? 'pre' : 'two', made: isDay(s.made) ? s.made : today(), q: Object.fromEntries(Object.keys(b.q).map((k) => [k, text(q[k], 400)])), prim: shapeM(s.prim), sec: A(s.sec).slice(0, 3).map(shapeM), imp: num(s.imp) > 0 ? num(s.imp) : '', sd: num(s.sd) > 0 ? num(s.sd) : '', r: lim(s.r, 0, 0.95, 0.5), power: [0.8, 0.9].includes(+s.power) ? +s.power : 0.8, drop: lim(s.drop, 0, 60, 15), weeks: Math.round(lim(s.weeks, 1, 104, 8)), tol: Math.round(lim(s.tol, 1, 60, 7)), blind: !!s.blind, eth: ETH.some(([k]) => k === s.eth) ? s.eth : '', risk: text(s.risk, 500), seed: Math.abs(Math.round(+s.seed)) || 0 };
    const at = (x) => (x && typeof x === 'object' && isDay(String(x.at).slice(0, 10)) ? { at: clean(x.at, 30), hash: clean(x.hash, 64), why: text(x.why, 300) } : null); S.lock = at(s.lock); S.close = S.lock ? at(s.close) : null;
    S.people = A(s.people).filter((p) => /^P\d{2,4}$/.test(p.id) && isDay(p.d)).map((p) => ({ id: p.id, arm: S.kind === 'two' && +p.arm === 1 ? 1 : S.kind === 'pre' ? 1 : 0, d: p.d, out: p.out && isDay(p.out.d) ? { d: p.out.d, why: clean(p.out.why, 160) } : null })).filter((p, i, L) => L.findIndex((x) => x.id === p.id) === i); const has = new Set(S.people.map((p) => p.id));
    S.obs = A(s.obs).filter((o) => has.has(o.p) && (o.v === 0 || o.v === 1) && o.k >= 0 && o.k <= S.sec.length && num(o.val) != null && isDay(o.d)).map((o) => ({ p: o.p, v: o.v, k: Math.round(o.k), val: num(o.val), d: o.d, src: clean(o.src, 40), fix: Math.max(0, Math.round(+o.fix) || 0) }));
    S.log = A(s.log).map((l) => ({ at: clean(l.at, 30), t: text(l.t, 400) })).slice(-3000); S.harm = A(s.harm).map((h) => ({ id: clean(h.id, 40) || uid(), p: has.has(h.p) ? h.p : '', d: isDay(h.d) ? h.d : today(), t: text(h.t, 400), s: !!h.s }));
    S.codes = A(s.codes).map((c) => ({ id: clean(c.id, 40) || uid(), n: clean(c.n, 50), def: clean(c.def, 200), th: clean(c.th, 50) })).filter((c) => c.n).slice(0, 60); const cs = new Set(S.codes.map((c) => c.id)), tag = (m, n) => { const o = {}; Object.entries(m && typeof m === 'object' ? m : {}).forEach(([i, L]) => { if (+i >= 0 && +i < n && Array.isArray(L)) { const q2 = L.filter((c) => cs.has(c)); if (q2.length) o[+i] = q2; } }); return o; };
    S.iv = A(s.iv).filter((v) => has.has(v.p) && Array.isArray(v.seg)).map((v) => { const seg = v.seg.map((x) => text(x, 1200)).filter(Boolean).slice(0, 80); return { id: clean(v.id, 40) || uid(), p: v.p, d: isDay(v.d) ? v.d : today(), ok: !!v.ok, seg, a: tag(v.a, seg.length), b: tag(v.b, seg.length), ad: !!v.ad, bd: !!v.bd }; }); return S;
  }
  function shape(d) { const b = blank(); if (!d || typeof d !== 'object') return b; b.studies = A(d.studies).map(shapeS).filter(Boolean).slice(0, 60); b.mine = A(d.mine).map(shapeM).filter((m) => m.k && !LIB.some((l) => l[0] === m.k)).slice(0, 40); Object.entries(d.rel && typeof d.rel === 'object' ? d.rel : {}).forEach(([k, r]) => { if (r && +r.mdc >= 0 && +r.n >= 3) b.rel[clean(k, 50)] = { mdc: +r.mdc, te: +r.te || 0, icc: num(r.icc), n: +r.n, d: isDay(r.d) ? r.d : today() }; }); return b; }
  let DEMO = null;
  function read() { if (DEMO) return DEMO; try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return blank(); } }
  function write(d) { if (DEMO) { DEMO = d; return true; } try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { OS.toast('This device is out of room, so that wasn’t saved. Save your study files, then remove old studies.'); return false; } }
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return false; const ok = write(d); if (ok && msg) OS.toast(msg); OS.render(); return ok; };
  const now = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
  const mine = (fn, msg) => edit((d) => { const s = d.studies.find((x) => x.id === U.id); return s ? fn(s, d) : false; }, msg), note = (s, t) => s.log.push({ at: now(), t });

  /* ── plan ── */
  const measures = (s) => [s.prim, ...s.sec], mdcOf = (d, k) => (d.rel[k] ? d.rel[k].mdc : null);
  const needOf = (s) => X.need({ kind: s.kind, sd: +s.sd, diff: +s.imp, r: s.r, power: s.power, drop: s.drop / 100 });
  function gaps(s) { const o = []; if (!s.title) o.push('a title'); if (!s.q.who) o.push('who it’s for'); if (!s.q.what) o.push('the program'); if (!s.q.how) o.push('how the program is delivered'); if (s.kind === 'two' && !s.q.versus) o.push('what the other group gets'); if (!(s.imp > 0)) o.push('the smallest change that matters'); if (!(s.sd > 0)) o.push('how much people differ'); if (!s.eth) o.push('the ethics answer'); if (!s.risk) o.push('the safety plan'); return o; }
  // everything the plan fixes, in a set order, so the same plan always gives the same fingerprint
  const planText = (s) => JSON.stringify([s.title, s.kind, s.q.who, s.q.what, s.q.how, s.q.versus, s.q.out, measures(s).map((m) => [m.k, m.u, m.dir, m.how]), s.imp, s.sd, s.r, s.power, s.drop, s.weeks, s.tol, s.blind, s.eth, s.risk, s.seed]);
  async function hash(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }

  /* ── data ── */
  const get = (s, p, v, k = 0) => s.obs.find((o) => o.p === p && o.v === v && o.k === k) || null;
  const pairsOf = (s, k = 0) => s.people.map((p) => { const a = get(s, p.id, 0, k), b = get(s, p.id, 1, k); return { p, a: a ? a.val : null, b: b ? b.val : null }; });
  function checks(s) {
    const P = s.people, n = P.length, on = today(), due = P.filter((p) => plus(p.d, s.weeks * 7 + s.tol) < on || get(s, p.id, 1) || p.out || s.close), st = P.filter((p) => get(s, p.id, 0)).length, en = due.filter((p) => get(s, p.id, 1)).length, late = s.obs.filter((o) => o.v === 1 && o.k === 0), okT = late.filter((o) => { const p = P.find((x) => x.id === o.p); return Math.abs(gap(plus(p.d, s.weeks * 7), o.d)) <= s.tol; }).length, before = s.lock ? s.obs.filter((o) => o.d < s.lock.at.slice(0, 10)).length : 0;
    const M = measures(s), odd = s.obs.filter((o) => { const m = M[o.k]; return (m.lo != null && o.val < m.lo) || (m.hi != null && o.val > m.hi); }), both = P.map((p) => [get(s, p.id, 0), get(s, p.id, 1)]).filter(([a, b]) => a && b), same = both.filter(([a, b]) => a.src && a.src.toLowerCase() === b.src.toLowerCase()).length, fixes = s.obs.filter((o) => o.fix).length, N = needOf(s);
    const C = [['lock', 'The plan was fixed before any measurement', !s.lock ? 'Not locked yet' : before ? `${n1(before, 'value')} dated before the plan was locked` : `Locked ${fd(s.lock.at.slice(0, 10))}`, s.lock ? !before : null, 1],
      ['start', 'Everyone was measured at the start', `${st} of ${n}`, n ? pct(st, n) >= 95 : null, 1], ['end', 'At least 80% were measured at the end', due.length ? `${en} of ${due.length} due` : 'Nobody is due yet', due.length ? pct(en, due.length) >= 80 : null, 1]];
    if (s.kind === 'two') { const rate = (arm) => { const D = due.filter((p) => p.arm === arm); return D.length ? pct(D.filter((p) => !get(s, p.id, 1)).length, D.length) : null; }, a = rate(0), b = rate(1); C.push(['gap', 'Similar numbers left each group', a == null || b == null ? 'Not enough yet' : `${b}% missing with the program, ${a}% without`, a == null || b == null ? null : Math.abs(a - b) <= 10, 1]); }
    C.push(['time', 'End measurements were on time', late.length ? `${okT} of ${late.length} within ${s.tol} days` : 'None yet', late.length ? pct(okT, late.length) >= 80 : null, 0], ['same', 'The same device or person measured both times', both.length ? `${same} of ${both.length}` : 'None yet', both.length ? pct(same, both.length) >= 90 : null, 0], ['range', 'Every value is believable', s.obs.length ? (odd.length ? `${n1(odd.length, 'value')} outside the range: ${odd.slice(0, 4).map((o) => `${o.p} ${lc(M[o.k].k)} ${r1(o.val)}`).join('; ')}` : `All ${s.obs.length}`) : 'None yet', s.obs.length ? !odd.length : null, 0], ['fix', 'Few values were corrected', s.obs.length ? `${fixes} of ${s.obs.length}, each with a reason` : 'None yet', s.obs.length ? pct(fixes, s.obs.length) <= 5 : null, 0], ['size', 'Enough people joined', N ? `${n} of ${N.enrol} planned` : 'No target', N && (s.close || n >= N.enrol) ? n >= N.enrol : null, 0]);
    return C.map(([k, t, v, ok, key]) => ({ k, t, v, ok, key: !!key }));
  }

  /* ── result ── */
  function effect(s, k = 0, fill = false) {
    const R = pairsOf(s, k).map((x) => ({ ...x, b: x.b == null && fill ? x.a : x.b })).filter((x) => x.a != null && x.b != null); return s.kind === 'two' ? X.ancova(R.map((x) => [x.p.arm, x.a, x.b])) : X.paired(R.map((x) => x.a), R.map((x) => x.b));
  }
  function analyse(s) {
    const m = s.prim, sg = m.dir === 'down' ? -1 : 1, E = effect(s), F = effect(s, 0, true), Q = checks(s), bad = Q.filter((c) => c.key && c.ok === false), P = pairsOf(s).filter((x) => x.a != null && x.b != null), arms = s.kind === 'two' ? [0, 1] : [1], G = arms.map((a) => { const L = P.filter((x) => x.p.arm === a), up = L.filter((x) => sg * (x.b - x.a) >= s.imp).length; return { a, n: L.length, before: L.length ? X.mean(L.map((x) => x.a)) : null, after: L.length ? X.mean(L.map((x) => x.b)) : null, up, ci: X.wilson(up, L.length) }; });
    if (!E || G.some((g) => g.n < 5)) return { level: 0, k: 'few', G, Q, bad, E: null };
    const good = (e) => ({ est: sg * e.est, lo: sg > 0 ? e.lo : -e.hi, hi: sg > 0 ? e.hi : -e.lo }), B = good(E), B2 = F ? good(F) : null, frail = B.lo > 0 && B2 && B2.lo <= 0;
    let k = B.hi < 0 ? 'worse' : B.lo > 0 ? 'better' : B.hi < s.imp ? 'none' : 'unsure', level = 0; if (k === 'better') level = bad.length || frail ? 1 : s.kind === 'pre' ? 2 : B.lo >= s.imp ? 4 : 3;
    return { level, k, E, B, B2, frail, G, Q, bad, sec: s.sec.map((x, i) => ({ m: x, e: effect(s, i + 1) })) };
  }
  const LADDER = [['No clear answer', 'Too few people, or the range includes no effect.'], ['Early sign', 'A change showed up, but a key check failed or the people who left could explain it.'], ['Changed, cause unknown', 'One group changed. Time, attention or chance could be why.'], ['Better than the comparison', 'Chance decided the groups, and the program group did better.'], ['Better by enough to matter', 'Even the low end of the range is a change worth having.']];
  function words(s, R) {
    const m = s.prim, n = R.G.reduce((a, g) => a + g.n, 0), what = lc(s.q.what || 'the program').replace(/\.$/, ''), vs = lc(s.q.versus || 'the comparison').replace(/\.$/, ''), u = unitOf(m), rng = R.B ? `${r1(R.B.lo)} to ${r1(R.B.hi)}` : '', dn = m.dir === 'down' ? 'fell' : 'rose', un = m.dir === 'down' ? 'rose' : 'fell', say = [], not = ['“Clinically proven”, “guaranteed” or “works for everyone”.', 'That it treats, cures or prevents a disease.'];
    if (R.k === 'few') { say.push(`We measured ${n1(n, 'person', 'people')} at both visits, which is too few to draw a conclusion.`); not.push('Any result at all, including a promising one.'); }
    else if (R.k === 'better') {
      if (s.kind === 'pre') { say.push(`In ${n} people who did ${what}, average ${lc(m.k)} ${dn} by ${r1(R.B.est)}${u} over ${s.weeks} weeks (95% range ${rng}). There was no comparison group, so we can’t say the program caused it.`); not.push('That the program caused the change.'); }
      else { say.push(`${R.level === 1 ? 'Early finding: in' : 'In'} a randomised comparison of ${n} people, ${lc(m.k)} ${dn} by ${r1(R.B.est)}${u} more with ${what} than with ${vs} over ${s.weeks} weeks (95% range ${rng}).`); if (R.level < 4) not.push('That the difference is big enough to matter to most people.'); }
      if (R.bad.length) say.push(`Say this next to it: ${R.bad.map((b) => `${lc(b.t)}: not met (${b.v})`).join('; ')}.`); if (R.frail) say.push(`Say this next to it: the result depends on ${n1(s.people.length - n, 'person', 'people')} who weren’t measured at the end.`);
    } else if (R.k === 'worse') { say.push(s.kind === 'pre' ? `In ${n} people, average ${lc(m.k)} ${un} by ${r1(-R.B.est)}${u} over ${s.weeks} weeks, the opposite of what was hoped.` : `In ${n} people, ${lc(m.k)} did worse with ${what} than with ${vs}, by ${r1(-R.B.est)}${u}.`); not.push('That the program is still promising on this measure. Report the result, and look into why.'); }
    else if (R.k === 'none') { say.push(`In ${n} people, ${what} made no important difference to ${lc(m.k)}. The range (${rng}${u}) rules out the change of ${r1(s.imp)}${u} we said would matter.`); not.push('That it “trended” toward working.'); }
    else { say.push(`In ${n} people, the study couldn’t tell whether ${what} changes ${lc(m.k)}. The range (${rng}${u}) includes no effect and an important one.`); not.push('That it doesn’t work, or that it nearly worked.'); }
    if (s.eth === 'internal') not.push('Any of this in public. You said the study was only to improve your own service.'); return { say, not };
  }

  /* ── interviews ── */
  const tagged = (v) => [...new Set(Object.values(v.a).flat())];
  function themes(s) { const T = {}; s.codes.forEach((c) => { const t = c.th || c.n; (T[t] = T[t] || { n: t, codes: [], who: new Set() }).codes.push(c); }); s.iv.forEach((v) => tagged(v).forEach((id) => { const c = s.codes.find((x) => x.id === id); if (c) T[c.th || c.n].who.add(v.p); })); return Object.values(T).sort((a, b) => b.who.size - a.who.size); }
  function coders(s) { const a = [], b = []; s.iv.filter((v) => v.ad && v.bd).forEach((v) => v.seg.forEach((_, i) => s.codes.forEach((c) => { a.push((v.a[i] || []).includes(c.id) ? 1 : 0); b.push((v.b[i] || []).includes(c.id) ? 1 : 0); }))); return X.kappa(a, b); }
  const satOf = (s) => X.saturate(s.iv.filter((v) => v.ad).sort((x, y) => x.d.localeCompare(y.d)).map(tagged));
  const who = (s) => new Set(s.iv.map((v) => v.p)).size;

  /* ── screens ── */
  const U = { tab: 'st', id: null, sub: 'plan', iv: null, coder: 'a', shown: null, rel: null, agr: null };
  const btn = (a, l, d = {}, c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="evl-${a}" ${Object.entries(d).map(([k, v]) => `data-${k}="${esc(String(v))}"`).join(' ')}>${l}</button>`;
  const card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const fld = (l, n, v = '', x = '') => `<label class="field"><span>${l}</span><input name="${n}" value="${esc(v == null ? '' : String(v))}" ${x}></label>`;
  const area = (l, n, v = '', ph = '', x = 400, r = 2) => `<label class="field"><span>${l}</span><textarea name="${n}" rows="${r}" maxlength="${x}" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${esc(String(k))}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const seg = (L, on, act, label) => `<div class="seg kt-tabs" role="tablist" aria-label="${label}">${L.map(([k, l]) => `<button role="tab" aria-selected="${on === k}" data-act="evl-${act}" data-t="${k}">${l}</button>`).join('')}</div>`;
  const tile = (l, v, s = '') => `<div><span>${l}</span><b class="num">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="sr"> (opens a new tab)</span></a>`;
  const allM = (d) => LIB.map((x) => shapeM({ k: x[0] })).concat(d.mine), state = (s) => (s.close ? 'Closed' : s.lock ? 'Collecting' : 'Draft'), arm = (s, a) => (s.kind === 'pre' ? 'Program' : a ? 'Program' : 'Comparison');

  function studiesTab(d) {
    return `${card('What do you want to find out?', `<div class="ptb-cols"><div><b>About a program, with a group</b><p class="small">Two groups chosen by chance gives the fairest answer. One group measured twice is a first look.</p><div class="row">${btn('new', 'Compare two groups', { k: 'two' }, 'sm')}${btn('new', 'Follow one group', { k: 'pre' })}</div></div><div><b>About one person</b><p class="small">Use the tools Myo already has for testing something on yourself.</p><div class="row">${OS.insights ? '<a class="btn ghost sm" href="#insights">Experiments in Insights</a>' : ''}${OS.cns ? '<a class="btn ghost sm" href="#cnslab">Nervous system study</a>' : ''}</div></div></div>${DEMO ? '' : `<div class="row">${btn('demo', 'See an example study')}<label class="btn ghost sm">Open a study file<input type="file" class="sr" accept=".json,application/json" data-change="evl-open"></label></div>`}`)}
      ${d.studies.length ? card('Your studies', `<ul class="ptb-todo">${d.studies.map((s) => `<li><span><b>${esc(s.title || 'Untitled study')}</b><small>${state(s)} · ${s.kind === 'two' ? 'Two groups' : 'One group'} · ${n1(s.people.length, 'person', 'people')}${s.iv.length ? ` · ${n1(s.iv.length, 'interview')}` : ''}</small></span>${btn('go', 'Open', { id: s.id })}</li>`).join('')}</ul>`) : ''}
      <p class="fine">Studying people outside your own team or members, publishing, or backing a health claim usually needs an ethics review first. Myo can’t give one, and this isn’t legal advice.</p>`;
  }
  function planView(d, s) {
    const N = needOf(s), g = gaps(s), md = mdcOf(d, s.prim.k), u = unitOf(s.prim), row = (l, v) => (v ? `<div><dt>${l}</dt><dd>${esc(v)}</dd></div>` : '');
    if (!s.lock) return `${card('The plan', `<form data-submit="evl-plan" class="ptb-form" autocomplete="off">${fld('Title', 'title', s.title, 'maxlength="90" required')}
      ${sel('Design', 'kind', [['two', 'Two groups, chosen by chance'], ['pre', 'One group, before and after']], s.kind)}${area('Who is it for? Say who can’t join too.', 'who', s.q.who, 'Adults 40 to 70 with knee pain for 3 months or more. Not after recent surgery.')}${fld('The program, in a few words', 'what', s.q.what, 'maxlength="120" placeholder="Twice-weekly strength training"')}${area('How is it delivered? Enough detail for someone else to repeat it.', 'how', s.q.how, 'Who leads it, how often, how long, what’s done in each session')}${fld('What does the other group get? (two groups only)', 'versus', s.q.versus, 'maxlength="120" placeholder="Their usual routine, with the program offered afterward"')}
      <fieldset class="ptb-set"><legend>What you’ll measure</legend><div class="ptb-two">${sel('Main measure', 'prim', allM(d).map((m) => [m.k, `${m.k}${m.u ? ` (${m.u})` : ''}`]), s.prim.k)}${sel('Better means', 'dir', [['down', 'Lower'], ['up', 'Higher']], s.prim.dir)}${[0, 1, 2].map((i) => sel(`Also measure ${i + 1}`, `s${i}`, [['', 'Nothing']].concat(allM(d).map((m) => [m.k, m.k])), s.sec[i] ? s.sec[i].k : '')).join('')}</div><p class="small">Only the main measure answers the question. The others are background.</p></fieldset>
      <fieldset class="ptb-set"><legend>How many people</legend><div class="ptb-two">${fld('Smallest change that would matter to them', 'imp', s.imp, 'inputmode="decimal"')}${fld('How much people usually differ (standard deviation)', 'sd', s.sd, 'inputmode="decimal"')}${sel('Start and end scores go together', 'r', [[0.3, 'A little'], [0.5, 'Somewhat'], [0.7, 'Closely']], [0.3, 0.5, 0.7].includes(s.r) ? s.r : 0.5)}${sel('Chance of spotting a real effect', 'power', [[0.8, '80%'], [0.9, '90%']], s.power)}${fld('People you expect to leave (%)', 'drop', s.drop, 'type="number" min="0" max="60"')}${fld('Weeks from start to end', 'weeks', s.weeks, 'type="number" min="1" max="104"')}${fld('End visit may be this many days early or late', 'tol', s.tol, 'type="number" min="1" max="60"')}</div><p class="small">Take the first two numbers from published studies of the same measure, or from your own past data.</p></fieldset>
      <fieldset class="ptb-set"><legend>Protecting people</legend>${area('What could go wrong, and what will you do?', 'risk', s.risk, 'Soreness is likely. Stop and refer for chest pain, a fall, or pain above 7.', 500)}${sel('Ethics review', 'eth', ETH, s.eth)}<label class="ptb-ck"><input type="checkbox" name="blind" ${s.blind ? 'checked' : ''}> The person who measures won’t know who had the program</label></fieldset><button class="btn">Save the plan</button></form>`)}
      ${N ? card('People needed', `<div class="ptb-tiles">${tile('To recruit', N.enrol, s.kind === 'two' ? `${N.enrol / 2} in each group` : '')}${tile('To finish', N.analysed)}</div>${s.kind === 'pre' ? '<p class="small">This many can show that a change happened, but not what caused it.</p>' : ''}${md ? `<p class="small">In your repeat test, one person’s ${esc(lc(s.prim.k))} had to move by ${r1(md)}${esc(u)} to be a real change.${md > s.imp ? ' That’s more than the change you care about, so trust the group result, not single people.' : ''}</p>` : `<p class="small">You haven’t tested how steady ${esc(lc(s.prim.k))} is with your own device. ${btn('tab', 'Do a repeat test', { t: 'me' })}</p>`}`) : ''}
      ${card('Lock the plan', g.length ? `<p class="small">Still to fill in: ${g.join(', ')}.</p>` : `<p>After this the plan can’t be edited, and people can join. Myo stamps it with the time and a fingerprint that changes if a single letter does.</p>${btn('lock', 'Lock the plan', {}, '')}<p class="fine">A lock on your own device isn’t public registration. For a study you’ll publish or use in a claim, register the plan first, for example at ${ext('https://clinicaltrials.gov/', 'ClinicalTrials.gov')} or ${ext('https://osf.io/registries', 'OSF')}.</p>`)}<div class="row">${btn('del', 'Delete this study')}</div>`;
    return `${card('The plan', `<dl class="cel-facts wide">${row('Who', s.q.who)}${row('Program', s.q.what)}${row('Delivered', s.q.how)}${s.kind === 'two' ? row('Compared with', s.q.versus) : ''}${row('Main measure', `${s.prim.k}${u}, ${s.prim.dir === 'down' ? 'lower' : 'higher'} is better`)}${row('Smallest change that matters', `${r1(s.imp)}${u}`)}${row('Also measured', s.sec.map((m) => m.k).join(', '))}${row('Length', n1(s.weeks, 'week'))}${row('People planned', N ? String(N.enrol) : '')}${row('Safety', s.risk)}${row('Ethics', (ETH.find(([k]) => k === s.eth) || [])[1])}</dl><p class="fine evl-h">Locked ${esc(s.lock.at)}. Fingerprint ${esc(s.lock.hash)}</p>`, `<span class="muted small">${state(s)}</span>`)}
      ${card('How to measure', measures(s).map((m) => `<p class="small"><b>${esc(m.k)}.</b> ${esc(m.how || 'Write down how you take it, and do it the same way each time.')}</p>`).join(''))}
      ${card('Changes since the lock', `${s.log.length ? `<details><summary>${n1(s.log.length, 'entry', 'entries')}</summary><ul class="ptb-todo">${s.log.slice().reverse().slice(0, 60).map((l) => `<li><span>${esc(l.t)}<small>${esc(l.at)}</small></span></li>`).join('')}</ul></details>` : ''}<form data-submit="evl-amend" class="ptb-form row">${fld('Anything done differently from the plan', 't', '', 'required maxlength="300"')}<button class="btn ghost sm">Record it</button></form>`)}
      <div class="row">${btn('file', 'Save the study file')}${btn('del', 'Delete this study')}</div>`;
  }
  const locked = '<p>Lock the plan first. Then people can join.</p>';
  function peopleView(s) {
    if (!s.lock) return card('People', `${locked}${btn('sub', 'Go to the plan', { t: 'plan' }, 'sm')}`); const last = s.people.find((p) => p.id === U.shown), N = needOf(s);
    return `${s.close ? '' : card('Add a person', `${last ? `<p class="banner"><strong>${last.id}</strong> joined${s.kind === 'two' ? ` and goes to the <strong>${arm(s, last.arm).toLowerCase()} group</strong>` : ''}. Write the code next to their name on a list you keep somewhere else.</p>` : ''}<form data-submit="evl-join" class="ptb-form"><label class="ptb-ck"><input type="checkbox" name="fit" required> They meet every rule for joining</label><label class="ptb-ck"><input type="checkbox" name="yes" required> They agreed to take part, know they can stop, and we have that in writing</label>${fld('Joined on', 'd', today(), `type="date" required max="${today()}"`)}<button class="btn">Add them${s.kind === 'two' ? ' and draw their group' : ''}</button></form>${s.kind === 'two' ? '<p class="fine">Tick both before you know the group. Once drawn, a person stays in that group whatever they do.</p>' : ''}`)}
      ${card('People', s.people.length ? `<ul class="ptb-todo">${s.people.map((p) => `<li><span><b>${p.id}</b><small>${s.kind === 'two' ? `${arm(s, p.arm)} · ` : ''}joined ${esc(fd(p.d))}${p.out ? ` · left ${esc(fd(p.out.d))}: ${esc(p.out.why || 'no reason given')}` : ` · end visit ${esc(fd(plus(p.d, s.weeks * 7)))}`}</small></span>${p.out || s.close ? '' : btn('left', 'They left', { p: p.id })}</li>`).join('')}</ul>` : '<p class="small">Nobody has joined yet.</p>', N ? `<span class="muted small">${s.people.length} of ${N.enrol}</span>` : '')}
      ${card('Harms and side effects', `<p class="small">Ask everyone, in both groups, at every contact.</p>${s.harm.some((h) => h.s) ? '<p class="banner"><strong>Something serious was recorded.</strong> Get them care first. Then tell your ethics board and stop adding people until it’s been looked at.</p>' : ''}${s.harm.length ? `<ul class="ptb-todo">${s.harm.map((h) => `<li><span><b>${esc(h.p || 'Someone')}</b>${h.s ? ' <span class="chip">Serious</span>' : ''}<small>${esc(h.t)} · ${esc(fd(h.d))}</small></span></li>`).join('')}</ul>` : ''}${s.people.length ? `<form data-submit="evl-harm" class="ptb-form"><div class="ptb-two">${sel('Who', 'p', s.people.map((p) => [p.id, p.id]))}${fld('When', 'd', today(), `type="date" required max="${today()}"`)}</div>${fld('What happened', 't', '', 'required maxlength="300"')}<label class="ptb-ck"><input type="checkbox" name="s"> Serious: hospital, lasting harm or a risk to life</label><button class="btn ghost sm">Record it</button></form>` : ''}`)}`;
  }
  function dataView(s) {
    if (!s.lock) return card('Data', locked); const M = measures(s), on = today(), todo = s.people.filter((p) => !p.out && ((!get(s, p.id, 0)) || (!get(s, p.id, 1) && gap(plus(p.d, s.weeks * 7), on) >= -s.tol)));
    return `${s.close ? '' : card('Add a measurement', s.people.length ? `${todo.length ? `<p class="small">Due now: ${todo.slice(0, 12).map((p) => `${p.id} ${get(s, p.id, 0) ? 'end' : 'start'}`).join(', ')}${todo.length > 12 ? ` and ${todo.length - 12} more` : ''}.</p>` : ''}<form data-submit="evl-obs" class="ptb-form" autocomplete="off"><div class="ptb-two">${sel('Who', 'p', s.people.map((p) => [p.id, p.id]), U.last ? U.last.p : '')}${sel('Visit', 'v', [[0, 'Start'], [1, 'End']], U.last ? U.last.v : 0)}${fld('Date', 'd', on, `type="date" required max="${on}"`)}${fld('Device or person measuring', 'src', U.last ? U.last.src : '', 'maxlength="40"')}</div><div class="ptb-two">${M.map((m, i) => fld(`${esc(m.k)}${m.u ? `, ${esc(m.u)}` : ''}`, `m${i}`, '', 'inputmode="decimal"')).join('')}</div>${fld('Reason, only if you’re correcting a saved value', 'why', '', 'maxlength="160"')}<button class="btn">Save</button></form><details><summary>Bring in a CSV file</summary><p class="small">Columns: code, visit (start or end), measure, value, date, device. Use codes such as P01, never names.</p><div class="row"><label class="btn ghost sm">Choose a file<input type="file" class="sr" accept=".csv,text/csv" data-change="evl-csv"></label>${btn('tmpl', 'Download a blank one')}</div></details>` : '<p class="small">Add people first.</p>')}
      ${s.people.length ? card('Values', `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Values"><table class="tbl compact"><thead><tr><th scope="col">Code</th>${M.map((m) => `<th scope="col">${esc(m.k)}, start</th><th scope="col">End</th>`).join('')}</tr></thead><tbody>${s.people.map((p) => `<tr><th scope="row">${p.id}</th>${M.map((_, i) => [0, 1].map((v) => { const o = get(s, p.id, v, i); return `<td class="num">${o ? `${r1(o.val)}${o.fix ? '<span title="Corrected">*</span>' : ''}` : '–'}</td>`; }).join('')).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">A star marks a corrected value. Old values are in the plan’s list of changes. Groups aren’t shown here, so nobody is swayed while measuring.</p><div class="row">${btn('csvout', 'Download data and its key')}</div>`) : ''}
      ${!s.close && s.people.length ? card('Close data collection', `<p>Myo shows the result only after this, because looking early makes false alarms more likely. After closing, no more people or values can be added.</p><form data-submit="evl-close" class="ptb-form">${fld('Why are you stopping now?', 'why', '', 'required maxlength="200" placeholder="Everyone has finished"')}<button class="btn">Close and show the result</button></form>`) : ''}`;
  }
  function ivView(s) {
    const v = s.iv.find((x) => x.id === U.iv); if (v) return codeView(s, v); const T = themes(s), K = coders(s), Z = satOf(s);
    return `${card('Ask everyone the same open questions', `<ol class="small evl-q">${ASK.map((q) => `<li>${q}</li>`).join('')}</ol><p class="small">Ask someone they don’t have to please to do the interview. Include people who left and people it didn’t help.</p>${btn('guide', 'Copy the questions')}`)}
      ${s.people.length ? card('Add an interview', `<form data-submit="evl-iv" class="ptb-form"><div class="ptb-two">${sel('Who', 'p', s.people.map((p) => [p.id, p.id]))}${fld('Date', 'd', today(), `type="date" required max="${today()}"`)}</div>${area('Their words. Leave a blank line between points, and take out names and places.', 't', '', '', 30000, 6)}<label class="ptb-ck"><input type="checkbox" name="ok"> They agreed to be quoted without their name</label><button class="btn">Save</button></form>`) : card('Add an interview', '<p class="small">Add people first.</p>')}
      ${s.iv.length ? card('Interviews', `<ul class="ptb-todo">${s.iv.map((x) => `<li><span><b>${x.p}</b><small>${esc(fd(x.d))} · ${n1(x.seg.length, 'passage')} · ${x.ad ? 'coded' : 'not coded yet'}${x.bd ? ', second reader done' : ''}</small></span><span class="row">${btn('read', 'Code it', { id: x.id, c: 'a' })}${x.ad ? btn('read', 'Second reader', { id: x.id, c: 'b' }) : ''}</span></li>`).join('')}</ul>`, `<span class="muted small">${n1(who(s), 'person', 'people')}</span>`) : ''}
      ${card('Codes and themes', `<p class="small">A code is a short label for one idea. Group codes that belong together under a theme.</p>${s.codes.length ? `<ul class="ptb-todo">${s.codes.map((c) => `<li><span><b>${esc(c.n)}</b><small>${esc([c.th && `Theme: ${c.th}`, c.def].filter(Boolean).join(' · '))}</small></span>${btn('uncode', 'Remove', { id: c.id })}</li>`).join('')}</ul>` : ''}<form data-submit="evl-code" class="ptb-form row">${fld('Code', 'n', '', 'required maxlength="50" placeholder="Sleeps through"')}${fld('Theme', 'th', '', 'maxlength="50" placeholder="Rest"')}${fld('Use it when', 'def', '', 'maxlength="200"')}<button class="btn ghost sm">Add</button></form>`)}
      ${T.some((t) => t.who.size) ? card('What people said', `<ul class="ptb-todo">${T.filter((t) => t.who.size).map((t) => `<li><span><b>${esc(t.n)}</b><small>${t.codes.map((c) => esc(c.n)).join(', ')}</small></span><span class="num">${t.who.size} of ${who(s)}</span></li>`).join('')}</ul><div class="ptb-tiles">${tile('Readers agree', K && K.k != null ? K.k.toFixed(2) : '–', K && K.k != null ? `kappa, from ${n1(s.iv.filter((x) => x.ad && x.bd).length, 'interview')}` : 'Needs a second reader')}${tile('New ideas in the last two', Z ? `${Math.round(Z.pct)}%` : '–', Z ? (Z.done ? 'Few new ones, so you may have enough' : 'Still new, so keep going') : 'Needs six coded interviews')}</div><p class="fine">Kappa is agreement beyond luck: 0 is none and 1 is perfect. Talk through where the readers differ. These counts show how often an idea came up, not how common it is among everyone.</p>`) : ''}`;
  }
  function codeView(s, v) {
    const c = U.coder, D = v[c]; return `<div class="row">${btn('unread', '← All interviews')}</div>${card(`${v.p}, ${c === 'a' ? 'first reader' : 'second reader'}`, `${s.codes.length ? '' : '<p class="small">Add some codes first, or add them as you read.</p>'}${c === 'b' ? '<p class="small">The first reader’s choices are hidden. Work alone, then compare.</p>' : ''}<ol class="evl-seg">${v.seg.map((t, i) => `<li><p>${esc(t)}</p><div class="row">${s.codes.map((k) => `<button type="button" class="chip" aria-pressed="${(D[i] || []).includes(k.id)}" data-act="evl-tag" data-i="${i}" data-c="${esc(k.id)}">${esc(k.n)}</button>`).join('')}</div></li>`).join('')}</ol><form data-submit="evl-code" class="ptb-form row">${fld('New code', 'n', '', 'required maxlength="50"')}${fld('Theme', 'th', '', 'maxlength="50"')}<button class="btn ghost sm">Add</button></form><div class="row">${btn('coded', 'Finished reading', {}, '')}${btn('ivdel', 'Delete this interview', { id: v.id })}</div>`)}`;
  }
  function qualView(s) {
    const C = checks(s), bad = C.filter((c) => c.ok === false), wait = C.filter((c) => c.ok == null).length;
    return card('Can you trust this data?', `<p>${bad.length ? `${n1(bad.length, 'check')} not met.` : wait === C.length ? 'Nothing to check yet.' : 'Every check that can be made so far is met.'}</p><ul class="ptb-todo evl-c">${C.map((c) => `<li><span><b>${c.t}</b>${c.key ? ' <span class="chip">Key</span>' : ''}<small>${esc(c.v)}</small></span><span class="small">${c.ok == null ? 'Not yet' : c.ok ? 'Met' : '<b>Not met</b>'}</span></li>`).join('')}</ul><p class="fine">Missing a key check lowers what you may say about the result. The cut-offs, such as 80% finishing, are common working limits rather than laws.</p>`);
  }
  function plot(s, R) {
    const W = 420, L = 16, B = R.B, lo = Math.min(0, B.lo, -s.imp * 0.4), hi = Math.max(s.imp * 1.4, B.hi), p = (hi - lo) * 0.08, x = (v) => L + ((v - lo + p) / (hi - lo + 2 * p)) * (W - 2 * L), u = unitOf(s.prim);
    return `<svg class="evl-p" viewBox="0 0 ${W} 112" role="img" aria-label="Benefit ${r1(B.est)}${esc(u)}, 95% range ${r1(B.lo)} to ${r1(B.hi)}. The smallest change that matters is ${r1(s.imp)}."><line class="z" x1="${x(0)}" x2="${x(0)}" y1="22" y2="86"/><line class="m" x1="${x(s.imp)}" x2="${x(s.imp)}" y1="22" y2="86"/><text x="${x(0)}" y="14" text-anchor="middle">No difference</text><text x="${x(s.imp)}" y="106" text-anchor="middle">Enough to matter, ${r1(s.imp)}</text><line class="i" x1="${x(B.lo)}" x2="${x(B.hi)}" y1="54" y2="54"/><circle cx="${x(B.est)}" cy="54" r="7"/></svg>`;
  }
  function resView(d, s) {
    if (!s.close) return card('Result', `<p>The result stays hidden until data collection closes, so nobody can stop early on a lucky day.</p>${s.lock ? btn('sub', 'Go to data', { t: 'data' }, 'sm') : ''}`);
    const R = analyse(s), Wd = words(s, R), u = unitOf(s.prim), T = themes(s).filter((t) => t.who.size), sg = s.prim.dir === 'down' ? -1 : 1, up = new Set(pairsOf(s).filter((x) => x.a != null && x.b != null && sg * (x.b - x.a) >= s.imp).map((x) => x.p.id)), I = [...new Set(s.iv.map((v) => v.p))], iu = I.filter((p) => up.has(p)), io = I.filter((p) => !up.has(p));
    return `${card(LADDER[R.level][0], `<ol class="evl-l">${LADDER.map(([n], i) => `<li ${i === R.level ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol><p class="small">${LADDER[R.level][1]}</p>${R.E ? `${plot(s, R)}<div class="ptb-tiles">${tile(s.kind === 'two' ? 'Benefit over the comparison' : 'Average improvement', `${r1(R.B.est)}${esc(u)}`)}${tile('95% range', `${r1(R.B.lo)} to ${r1(R.B.hi)}`)}${R.G.map((g) => tile(`Improved by ${r1(s.imp)} or more${s.kind === 'two' ? `, ${arm(s, g.a).toLowerCase()}` : ''}`, `${g.up} of ${g.n}`)).join('')}</div>` : ''}`)}
      ${card('What you may say', `<ul class="evl-w">${Wd.say.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><h3 class="ptb-day">What you may not say</h3><ul class="evl-w">${Wd.not.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="fine">One study supports a claim. It becomes solid when a different team repeats it. Health claims in adverts have their own rules${OS.consult ? ', and the <a href="#consult">claims check</a> flags risky wording' : ''}.</p>`)}
      ${R.E ? card('The numbers', `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Averages"><table class="tbl compact"><thead><tr><th scope="col">Group</th><th scope="col">Measured twice</th><th scope="col">Start</th><th scope="col">End</th></tr></thead><tbody>${R.G.map((g) => `<tr><th scope="row">${arm(s, g.a)}</th><td class="num">${g.n}</td><td class="num">${r1(g.before)}</td><td class="num">${r1(g.after)}</td></tr>`).join('')}</tbody></table></div><p class="small">${s.kind === 'two' ? 'Compared with analysis of covariance, which allows for where each person started. Everyone stays in the group they were given.' : 'Compared with a paired t interval.'} p ${R.E.p < 0.001 ? '&lt; 0.001' : `= ${R.E.p.toFixed(3)}`}${s.kind === 'two' && R.E.g != null ? `, standardised effect (Hedges’ g) ${Math.abs(R.E.g).toFixed(2)}` : ''}.</p><p class="small"><b>If everyone who wasn’t measured at the end hadn’t changed:</b> ${R.B2 ? `${r1(R.B2.est)}${esc(u)}, range ${r1(R.B2.lo)} to ${r1(R.B2.hi)}.` : 'not enough data.'}</p>${R.sec.length ? `<p class="small"><b>Background measures</b>, not used for the conclusion: ${R.sec.map((x) => `${esc(lc(x.m.k))} ${x.e ? `${x.e.est > 0 ? '+' : x.e.est < 0 ? '−' : ''}${r1(Math.abs(x.e.est))} (${r1(x.e.lo)} to ${r1(x.e.hi)})` : 'too few'}`).join('; ')}.</p>` : ''}`) : ''}
      ${card('Harms', s.harm.length ? `<p class="small">${n1(s.harm.length, 'report')}, ${s.harm.filter((h) => h.s).length} serious${s.kind === 'two' ? `. Program ${s.harm.filter((h) => (s.people.find((p) => p.id === h.p) || {}).arm === 1).length}, comparison ${s.harm.filter((h) => (s.people.find((p) => p.id === h.p) || {}).arm === 0).length}` : ''}.</p>` : '<p class="small">None were recorded. Say how you asked, because harms nobody asks about go unreported.</p>')}
      ${T.length ? card('Numbers and words together', `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Themes beside results"><table class="tbl compact"><thead><tr><th scope="col">Theme</th><th scope="col">Said by people who improved</th><th scope="col">By everyone else</th></tr></thead><tbody>${T.map((t) => `<tr><th scope="row">${esc(t.n)}</th><td class="num">${iu.filter((p) => t.who.has(p)).length} of ${iu.length}</td><td class="num">${io.filter((p) => t.who.has(p)).length} of ${io.length}</td></tr>`).join('')}</tbody></table></div><p class="small">Look for themes that explain the result, and for ones that don’t fit it. Interviews show how and why. They can’t show that the program works.</p>`) : ''}
      ${card('Share it', `<div class="row">${OS.office ? btn('word', 'Download the report (Word)', {}, 'sm') : ''}${btn('copy', 'Copy the report')}${btn('csvout', 'Download data and its key')}${btn('file', 'Save the study file')}</div><p class="fine">The report includes failed checks and harms. Leave them in.</p>`)}`;
  }
  function study(d, s) { const S = [['plan', 'Plan'], ['ppl', 'People'], ['data', 'Data'], ['iv', 'Interviews'], ['qual', 'Quality'], ['res', 'Result']]; return `<div class="row">${btn('go', '← All studies', { id: '' })}<b>${esc(s.title || 'New study')}</b><span class="muted small">${state(s)}</span></div>${seg(S, U.sub, 'sub', 'Study')}${{ plan: () => planView(d, s), ppl: () => peopleView(s), data: () => dataView(s), iv: () => ivView(s), qual: () => qualView(s), res: () => resView(d, s) }[U.sub]()}`; }

  function measTab(d) {
    const R = U.rel, G = U.agr, M = allM(d);
    return `${card('How steady is your measure?', `<p>Measure at least 10 people twice, a day or so apart, when nothing should have changed. Myo works out how far the number moves on its own.</p><form data-submit="evl-rel" class="ptb-form">${sel('Measure', 'k', M.map((m) => [m.k, m.k]), R ? R.k : 'Pain')}${area('One person on each line: first value, second value', 't', R ? R.t : '', '62, 64\n58, 57\n71, 69', 6000, 6)}<button class="btn">Work it out</button></form>${R ? (R.r ? `<div class="ptb-tiles">${tile('Typical wobble', r1(R.r.te), R.r.cv != null ? `${R.r.cv.toFixed(1)}% of the average` : '')}${tile('Smallest real change', r1(R.r.mdc), 'for one person, 95% sure')}${tile('Tells people apart (ICC)', R.r.icc == null ? '–' : R.r.icc.toFixed(2), '1 is perfect')}</div>${R.r.shift && (R.r.shift.lo > 0 || R.r.shift.hi < 0) ? `<p class="small">The second try was ${R.r.shift.est > 0 ? 'higher' : 'lower'} on average, by ${r1(Math.abs(R.r.shift.est))}. That can be practice, so add a practice try before the first measurement.</p>` : ''}<p class="small">From ${n1(R.r.n, 'person', 'people')}.${R.r.n < 10 ? ' With fewer than 10, treat this as a rough guess.' : ''} Myo uses it in your study plans.</p>` : '<p class="small">Myo needs at least three complete lines of numbers.</p>') : ''}`)}
      ${card('Do two devices agree?', `<p>Measure the same people with both, at the same moment.</p><form data-submit="evl-agr" class="ptb-form">${area('One person on each line: first device, second device', 't', G ? G.t : '', '118, 121\n132, 130\n109, 114', 6000, 5)}<button class="btn ghost">Compare them</button></form>${G ? (G.r ? `<div class="ptb-tiles">${tile('Second device reads', `${G.r.bias >= 0 ? '+' : '−'}${r1(Math.abs(G.r.bias))}`, `on average, range ${r1(G.r.lo)} to ${r1(G.r.hi)}`)}${tile('95% of differences', `${r1(G.r.loa[0])} to ${r1(G.r.loa[1])}`)}</div><p class="small">If a gap that size would change what you’d do, don’t swap the devices during a study.</p>` : '<p class="small">Myo needs at least three complete lines of numbers.</p>') : ''}`)}
      ${card('How to take each measure', `<ul class="ptb-todo">${M.map((m) => { const r = d.rel[m.k], L = LIB.find((x) => x[0] === m.k); return `<li><span><b>${esc(m.k)}</b> <span class="chip">${L ? L[6] : 'Yours'}</span><small>${esc(m.how)}</small>${r ? `<small>Your repeat test: a real change for one person is ${r1(r.mdc)}${m.u ? ` ${esc(m.u)}` : ''} or more (${n1(r.n, 'person', 'people')}, ${esc(fd(r.d))})</small>` : ''}</span>${L ? '' : btn('munadd', 'Remove', { k: m.k })}</li>`; }).join('')}</ul><details><summary>Add your own measure</summary><form data-submit="evl-madd" class="ptb-form"><div class="ptb-two">${fld('Name', 'k', '', 'required maxlength="50"')}${fld('Unit', 'u', '', 'maxlength="14"')}${sel('Better means', 'dir', [['up', 'Higher'], ['down', 'Lower']])}${fld('Lowest believable value', 'lo', '', 'inputmode="decimal"')}${fld('Highest believable value', 'hi', '', 'inputmode="decimal"')}</div>${area('How to take it, step by step', 'how', '', '', 400)}<button class="btn ghost sm">Add</button></form></details><p class="fine">Many published questionnaires belong to someone, and business use can need a licence. Check before you add one.</p>`)}`;
  }
  function stdTab() {
    return `${card('The standard: ten rules', `<ol class="evl-s">${STD.map(([t, w, src, url]) => `<li><b>${t}</b><p class="small">${w}</p><p class="fine">${ext(url, src)}</p></li>`).join('')}</ol>`)}
      ${card('Which design answers what', `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Designs"><table class="tbl"><thead><tr><th scope="col">Design</th><th scope="col">Can show</th><th scope="col">Can’t show</th></tr></thead><tbody>${[['Interviews', 'What it’s like, how and why, what to fix', 'Whether it works'], ['One group, before and after', 'That a change happened', 'What caused it'], ['One person, repeated periods in random order', 'Whether it helps that person', 'Whether it helps others'], ['Two groups, chosen by chance', 'Whether the program made the difference', 'Whether it holds elsewhere'], ['The same study by another team', 'That it wasn’t a fluke', 'That it suits everyone']].map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`)}
      ${card('What Myo checks for you', `<p class="small">Results stay hidden until you close collection. Groups are drawn in balanced blocks. Corrections keep the old value. A failed key check lowers what you may say. The report includes harms and people who left.</p><p class="small"><b>What Myo can’t check:</b> whether consent was real, whether the numbers typed in are true, or whether the plan was sound. For a study you’ll publish or use in a claim, bring in a statistician and an ethics board before you start.</p>`)}
      ${card('Read more', `<ul class="evl-w">${[['CONSORT 2025: reporting randomised trials', 40228833], ['SPIRIT 2025: writing the plan', 40294953], ['CENT 2015: trials in one person', 25976398], ['TIDieR: describing a program', 24609605], ['COREQ: reporting interviews', 17872937], ['SRQR: reporting qualitative research', 24979285], ['Guest 2020: when you have enough interviews', 32369511], ['Bland and Altman 1986: comparing two devices', 2868172], ['Weir 2005: repeat tests', 15705040], ['COSMIN: judging measurement tools', 33267819], ['GRADE: rating evidence', 18436948], ['FAIR: looking after data', 26978244]].map(([t, id]) => `<li>${ext(pm(id), t)}</li>`).join('')}</ul>`)}`;
  }

  /* ── report ── */
  function report(s) {
    const R = analyse(s), Wd = words(s, R), u = unitOf(s.prim), N = needOf(s), Q = R.Q, K = coders(s), Z = satOf(s), T = themes(s).filter((t) => t.who.size), left = s.people.filter((p) => p.out).length, dev = s.log.filter((l) => /^Changed from the plan/.test(l.t));
    return [{ title: s.title }, { small: `${DEMO ? 'EXAMPLE WITH MADE-UP DATA. ' : ''}Made with Myo ${OS.VERSION || ''} on ${today()}. Not peer reviewed.` }, { h1: 'Finding' }, { p: `${LADDER[R.level][0]}. ${LADDER[R.level][1]}` }, ...Wd.say.map((t) => ({ p: t })),
      { h1: 'Question and program' }, { p: `Who: ${s.q.who}` }, { p: `Program: ${s.q.what}. ${s.q.how}` }, ...(s.kind === 'two' ? [{ p: `Compared with: ${s.q.versus}` }] : []),
      { h1: 'Method' }, { p: s.kind === 'two' ? 'Two groups, assigned at random in balanced blocks of 4 or 6, revealed after each person joined.' : 'One group measured before and after. No comparison group.' }, { p: `Main measure: ${s.prim.k}${u}. ${s.prim.how}` }, { p: `Smallest change that matters, set beforehand: ${r1(s.imp)}${u}. Planned size: ${N ? N.enrol : 'not set'}. Length: ${n1(s.weeks, 'week')}.` }, { p: `The person measuring ${s.blind ? 'was planned not to know' : 'may have known'} who had the program. Ethics: ${(ETH.find(([k]) => k === s.eth) || ['', ''])[1]}.` }, { p: `Plan locked ${s.lock.at}, fingerprint ${s.lock.hash}. Collection closed ${s.close.at}: ${s.close.why}` }, ...dev.map((l) => ({ bullet: `${l.at}: ${l.t}` })),
      { h1: 'People' }, { p: `${s.people.length} joined, ${left} left, ${R.G.reduce((a, g) => a + g.n, 0)} measured at both visits.` }, { table: { cols: [{ h: 'Group', w: 2 }, { h: 'Joined', w: 1 }, { h: 'Measured twice', w: 1 }, { h: 'Start', w: 1 }, { h: 'End', w: 1 }], rows: R.G.map((g) => [arm(s, g.a), String(s.people.filter((p) => p.arm === g.a).length), String(g.n), r1(g.before), r1(g.after)]) } },
      ...(R.E ? [{ h1: 'Result' }, { p: `Benefit ${r1(R.B.est)}${u}, 95% confidence interval ${r1(R.B.lo)} to ${r1(R.B.hi)}, p ${R.E.p < 0.001 ? '< 0.001' : `= ${R.E.p.toFixed(3)}`} (${s.kind === 'two' ? 'analysis of covariance adjusted for the starting value' : 'paired t'}).` }, { p: `If those not measured at the end had not changed: ${R.B2 ? `${r1(R.B2.est)}${u} (${r1(R.B2.lo)} to ${r1(R.B2.hi)})` : 'not enough data'}.` }, ...R.G.map((g) => ({ bullet: `${arm(s, g.a)}: ${g.up} of ${g.n} improved by ${r1(s.imp)}${u} or more` })), ...R.sec.map((x) => ({ bullet: `Background, ${x.m.k}: ${x.e ? `${r1(x.e.est)} (${r1(x.e.lo)} to ${r1(x.e.hi)})` : 'too few'}` }))] : []),
      { h1: 'Harms' }, ...(s.harm.length ? s.harm.map((h) => ({ bullet: `${h.p}${h.s ? ', serious' : ''}: ${h.t}` })) : [{ p: 'None recorded.' }]),
      ...(s.iv.length ? [{ h1: 'What people said' }, { p: `${n1(s.iv.length, 'interview')} with ${n1(who(s), 'person', 'people')}. Agreement between two readers: ${K && K.k != null ? `kappa ${K.k.toFixed(2)}` : 'not checked'}. New ideas in the last two interviews: ${Z ? `${Math.round(Z.pct)}%` : 'too few interviews to say'}.` }, ...T.map((t) => { const q = s.iv.filter((v) => v.ok).flatMap((v) => v.seg.filter((_, i) => (v.a[i] || []).some((c) => t.codes.some((k) => k.id === c))).map((x) => `“${x}” (${v.p})`))[0]; return { bullet: `${t.n}, ${t.who.size} of ${who(s)}${q ? `. ${q}` : ''}` }; })] : []),
      { h1: 'Data quality' }, { table: { cols: [{ h: 'Check', w: 3 }, { h: 'Found', w: 3 }, { h: 'Met', w: 1 }], rows: Q.map((c) => [c.t + (c.key ? ' (key)' : ''), c.v, c.ok == null ? 'n/a' : c.ok ? 'Yes' : 'No']) } }, { h1: 'Not supported by this study' }, ...Wd.not.map((t) => ({ bullet: t }))];
  }
  const plain = (L) => L.map((b) => (b.title ? `${b.title}\n` : b.h1 ? `\n${b.h1.toUpperCase()}` : b.bullet ? `- ${b.bullet}` : b.table ? [b.table.cols.map((c) => c.h).join(' | '), ...b.table.rows.map((r) => r.join(' | '))].join('\n') : b.p || b.small || '')).join('\n');
  const give = (n, t, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type })); a.download = n; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); };
  const cell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = `'${t}`; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, csv = (R) => `\uFEFF${R.map((r) => r.map(cell).join(',')).join('\r\n')}`, slug = (s) => (s.title || 'study').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'study';
  // groups stay out of the file until collection closes
  const dataRows = (s) => [['code', 'group', 'visit', 'measure', 'value', 'unit', 'date', 'device', 'times_corrected']].concat(s.obs.slice().sort((a, b) => a.p.localeCompare(b.p) || a.v - b.v || a.k - b.k).map((o) => { const m = measures(s)[o.k]; return [o.p, s.close ? arm(s, s.people.find((p) => p.id === o.p).arm).toLowerCase() : 'hidden', o.v ? 'end' : 'start', m.k, o.val, m.u, o.d, o.src, o.fix]; }));
  const keyRows = (s) => [['column', 'meaning']].concat([['code', 'Study code. No names are kept'], ['group', 'program or comparison; hidden until collection closed'], ['visit', `start, or end at ${s.weeks} weeks`], ['measure', 'What was measured, see below'], ['value', 'The number recorded, latest correction'], ['unit', 'Unit of the value'], ['date', 'Year-month-day'], ['device', 'Device or person measuring'], ['times_corrected', 'How often the value was changed; reasons are in the study file']], measures(s).map((m) => [`measure: ${m.k}`, `${m.u || 'no unit'}; ${m.dir === 'down' ? 'lower' : 'higher'} is better; ${m.how}`]));

  /* ── example, in memory only ── */
  function sample() {
    const s = shapeS({ title: 'Strength training for knee pain (example)', kind: 'two', q: { who: 'Adults 40 to 70 with knee pain for three months or more', what: 'Twice-weekly strength training', how: '45 minutes, led by a trainer, eight exercises, load raised each week', versus: 'their usual routine' }, prim: { k: 'Pain' }, sec: [{ k: 'Sit-to-stand in 30 seconds' }], imp: 1.5, sd: 2, r: 0.5, power: 0.8, drop: 10, weeks: 8, tol: 7, eth: 'exempt', risk: 'Stop and refer for swelling, locking or pain above 7.', blind: true, seed: 2026 }), t0 = plus(today(), -120), O = X.order(2026, 50), G = X.order(77, 400); let z = 0; const R = () => { z = (z * 16807 + 12345 + (G[z % 400] || 0)) % 2147483647; return z / 2147483647; }, N = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2832 * R());
    s.lock = { at: `${t0} 09:00`, hash: 'example', why: '' };
    const seen = [0, 0]; O.forEach((a, i) => { seen[a]++; const p = `P${String(i + 1).padStart(2, '0')}`, d = plus(t0, 1 + Math.floor(i / 2)), b = clamp(Math.round(5.8 + 1.3 * N()), 2, 9), out = seen[a] === 10 || seen[a] === 18; s.people.push({ id: p, arm: a, d, out: out ? { d: plus(d, 20), why: 'Moved away' } : null }); s.obs.push({ p, v: 0, k: 0, val: b, d, src: 'Interviewer A', fix: 0 }, { p, v: 0, k: 1, val: clamp(Math.round(11 + 2.5 * N()), 4, 25), d, src: 'Interviewer A', fix: 0 }); if (out) return; const e = plus(d, 56 + (i % 4)); s.obs.push({ p, v: 1, k: 0, val: clamp(Math.round(b - 0.4 - (a ? 2.1 : 0) + 1.6 * N()), 0, 10), d: e, src: 'Interviewer A', fix: i === 6 ? 1 : 0 }, { p, v: 1, k: 1, val: clamp(Math.round(11.5 + (a ? 2.5 : 0) + 2.5 * N()), 4, 28), d: e, src: 'Interviewer A', fix: 0 }); });
    s.codes = [['Stairs are easier', 'Daily life'], ['Sore at first', 'Getting going'], ['Hard to find time', 'Getting going'], ['Likes the group', 'Company'], ['No difference', 'Didn’t help']].map(([n, th], i) => ({ id: `c${i}`, n, th, def: '' }));
    // helped people say what got better, the others say what didn’t, and all of them were in the program
    const prog = pairsOf(s).filter((x) => x.p.arm && x.a != null && x.b != null), yes = prog.filter((x) => x.a - x.b >= s.imp).map((x) => x.p.id), nope = prog.filter((x) => x.a - x.b < s.imp).map((x) => x.p.id);
    [[yes[0], ['I can take the stairs without stopping.', 'My legs ached for the first two weeks.'], [[0], [1]]], [nope[0], ['Honestly, my knee feels about the same.', 'It was hard to fit in around work.'], [[4], [2]]], [yes[1], ['Going upstairs is easier now.', 'I look forward to seeing the others.'], [[0], [3]]], [yes[2], ['I was sore, then it passed.', 'Stairs used to scare me.'], [[1], [0]]], [nope[1] || nope[0], ['Nothing changed for me.', 'I missed a few because of shifts.'], [[4], [2]]], [yes[3], ['The people kept me coming.', 'I climb to my flat again.'], [[3], [0]]]].forEach(([i, seg, tg], j) => s.iv.push({ id: `v${j}`, p: i, d: plus(t0, 80 + j), ok: true, seg, a: Object.fromEntries(tg.map((L, q) => [q, L.map((c) => `c${c}`)])), b: j < 3 ? Object.fromEntries(tg.map((L, q) => [q, j === 1 && q === 1 ? ['c1'] : L.map((c) => `c${c}`)])) : {}, ad: true, bd: j < 3 }));
    s.harm = [{ id: 'h', p: yes[0], d: plus(t0, 15), t: 'Muscle soreness for three days', s: false }]; s.log = [{ at: `${plus(t0, 70)} 10:00`, t: 'P07 end Pain corrected from 11 to 1. Reason: typing slip' }]; s.close = { at: `${plus(t0, 92)} 16:00`, hash: '', why: 'Everyone has finished' }; const d = blank(); d.studies = [shapeS(s)]; d.rel = { Pain: { mdc: 1.7, te: 0.6, icc: 0.88, n: 20, d: t0 } }; return d;
  }

  OS.register('evlab', {
    title: 'Evidence lab', icon: 'evlab',
    render() {
      const d = read(), s = d.studies.find((x) => x.id === U.id);
      return `${OS.ui.head('Does it really work?', 'Evidence lab', 'One standard for testing a health or wellness program: sound measurements, fair comparisons, people’s own words, and honest claims.')}<div class="cel ptb evl">${DEMO ? `<div class="banner"><strong>Example study.</strong> Everything here is made up and nothing is saved. ${btn('undemo', 'Leave the example')}</div>` : ''}${s ? study(d, s) : `${seg([['st', 'Studies'], ['me', 'Measures'], ['how', 'The standard']], U.tab, 'tab', 'Evidence lab')}${{ st: studiesTab, me: measTab, how: stdTab }[U.tab](d)}`}</div>`;
    }
  });

  /* ── actions ── */
  const act = (n, f) => OS.act(`evl-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : ''), top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  const home = () => { U.id = null; U.iv = null; U.shown = null; U.last = null; };
  act('tab', (el) => { home(); U.tab = ['st', 'me', 'how'].includes(el.dataset.t) ? el.dataset.t : 'st'; OS.render(); top(); });
  act('sub', (el) => { U.sub = ['plan', 'ppl', 'data', 'iv', 'qual', 'res'].includes(el.dataset.t) ? el.dataset.t : 'plan'; U.iv = null; U.shown = null; OS.render(); });
  act('go', (el) => { home(); U.id = el.dataset.id || null; const s = read().studies.find((x) => x.id === U.id); U.sub = s && s.close ? 'res' : s && s.lock ? 'ppl' : 'plan'; U.tab = 'st'; OS.render(); top(); });
  act('new', (el) => { const s = BL(); s.kind = el.dataset.k === 'pre' ? 'pre' : 'two'; s.seed = crypto.getRandomValues(new Uint32Array(1))[0]; home(); U.id = s.id; U.sub = 'plan'; edit((d) => { d.studies.unshift(s); }); top(); });
  act('demo', () => { DEMO = sample(); home(); U.id = DEMO.studies[0].id; U.sub = 'res'; OS.render(); top(); });
  act('undemo', () => { DEMO = null; home(); OS.render(); top(); });
  act('plan', (f) => { mine((s, d) => {
    if (s.lock) return false; const M = allM(d), pick = (k) => M.find((m) => m.k === k), p = pick(val(f, 'prim')) || M[0], sec = [0, 1, 2].map((i) => pick(val(f, `s${i}`))).filter((m, i, L) => m && m.k !== p.k && L.findIndex((x) => x && x.k === m.k) === i);
    const n = shapeS({ ...s, title: val(f, 'title'), kind: val(f, 'kind'), q: { who: val(f, 'who'), what: val(f, 'what'), how: val(f, 'how'), versus: val(f, 'versus') }, prim: { ...p, dir: val(f, 'dir') }, sec, imp: val(f, 'imp'), sd: val(f, 'sd'), r: val(f, 'r'), power: val(f, 'power'), drop: val(f, 'drop'), weeks: val(f, 'weeks'), tol: val(f, 'tol'), blind: f.elements.blind.checked, risk: val(f, 'risk'), eth: val(f, 'eth') }); Object.assign(s, n);
  }, 'Plan saved'); });
  act('lock', async () => { const s = read().studies.find((x) => x.id === U.id); if (!s || s.lock || gaps(s).length) return; if (!window.confirm('Lock this plan? You can’t edit it afterward.')) return; const h = await hash(planText(s)); U.sub = 'ppl'; mine((x) => { x.lock = { at: now(), hash: h, why: '' }; }, 'Plan locked'); top(); });
  act('amend', (f) => { const t = clean(val(f, 't'), 300); if (t) mine((s) => { note(s, `Changed from the plan: ${t}`); }, 'Recorded'); });
  act('join', (f) => { if (!f.elements.fit.checked || !f.elements.yes.checked) { OS.toast('Both boxes have to be true before someone joins.'); return; } const d0 = val(f, 'd'); if (!isDay(d0) || d0 > today()) return; mine((s) => { if (!s.lock || s.close) return false; const n = s.people.length, id = `P${String(n + 1).padStart(2, '0')}`; s.people.push({ id, arm: s.kind === 'two' ? X.order(s.seed, n + 1)[n] : 1, d: d0, out: null }); note(s, `${id} joined, consent and criteria confirmed`); U.shown = id; }, 'Added'); });
  act('left', (el) => { const why = window.prompt(`Why did ${el.dataset.p} leave? They don’t have to give a reason. Still measure them at the end if they agree.`, ''); if (why === null) return; mine((s) => { const p = s.people.find((x) => x.id === el.dataset.p); if (!p) return false; p.out = { d: today(), why: clean(why, 160) }; note(s, `${p.id} left: ${p.out.why || 'no reason given'}`); }, 'Recorded'); });
  act('harm', (f) => { const t = text(val(f, 't'), 300), d0 = val(f, 'd'); if (!t || !isDay(d0)) return; mine((s) => { s.harm.push({ id: uid(), p: val(f, 'p'), d: d0, t, s: f.elements.s.checked }); }, 'Recorded'); });
  // puts one value in, or replaces one when a reason is given. → 'new' | 'same' | 'fixed' | 'why'
  function put(s, o, why) { const x = get(s, o.p, o.v, o.k); if (!x) { s.obs.push({ ...o, fix: 0 }); return 'new'; } if (x.val === o.val) return 'same'; if (!why) return 'why'; note(s, `${o.p} ${o.v ? 'end' : 'start'} ${measures(s)[o.k].k} corrected from ${x.val} to ${o.val}. Reason: ${why}`); Object.assign(x, { val: o.val, d: o.d, src: o.src || x.src, fix: x.fix + 1 }); return 'fixed'; }
  act('obs', (f) => {
    const s0 = read().studies.find((x) => x.id === U.id); if (!s0 || s0.close) return; const M = measures(s0), L = []; let bad = null; M.forEach((m, i) => { const t = val(f, `m${i}`).trim(); if (!t) return; const n = num(t); if (n == null) bad = `Type ${lc(m.k)} as a number.`; else L.push([i, n, m]); }); if (bad || !L.length) { OS.toast(bad || 'Type at least one value.'); return; } const d0 = val(f, 'd'), p = val(f, 'p'), v = +val(f, 'v') ? 1 : 0, src = clean(val(f, 'src'), 40), why = clean(val(f, 'why'), 160), P = s0.people.find((x) => x.id === p); if (!P || !isDay(d0) || d0 > today()) return;
    if (v === 1 && d0 <= P.d) { OS.toast('The end visit has to be after they joined.'); return; } if (L.some(([i]) => { const x = get(s0, p, v, i); return x && x.val !== L.find((q) => q[0] === i)[1]; }) && !why) { OS.toast('That value is already saved. Give a reason to correct it.'); return; }
    const odd = L.filter(([, n, m]) => (m.lo != null && n < m.lo) || (m.hi != null && n > m.hi)); if (odd.length && !window.confirm(`${odd.map(([, n, m]) => `${m.k} ${n}`).join(', ')} looks unlikely. Save it anyway?`)) return; U.last = { p, v, src }; mine((s) => { L.forEach(([i, n]) => put(s, { p, v, k: i, val: n, d: d0, src }, why)); }, 'Saved');
  });
  const parseRows = (t) => (OS.office && OS.office.csvRows ? OS.office.csvRows(t) : t.split(/\r?\n/).map((l) => l.split(',').map((c) => c.trim()))).filter((r) => r.some((c) => String(c).trim()));
  function takeCsv(s, t) { const R = parseRows(t.replace(/^\uFEFF/, '')), H = (R.shift() || []).map((h) => String(h).trim().toLowerCase()), ix = (n) => H.indexOf(n), need = ['code', 'visit', 'measure', 'value', 'date']; if (need.some((n) => ix(n) < 0)) return { err: `The file needs these columns: ${need.join(', ')}.` }; const M = measures(s), out = { n: 0, skip: 0 }; R.forEach((r) => { const c = (n) => String(r[ix(n)] == null ? '' : r[ix(n)]).trim(), k = M.findIndex((m) => m.k.toLowerCase() === c('measure').toLowerCase()), v = { start: 0, end: 1 }[c('visit').toLowerCase()], n = num(c('value')), P = s.people.find((p) => p.id === c('code').toUpperCase()); if (!P || k < 0 || v == null || n == null || !isDay(c('date')) || c('date') > today() || get(s, P.id, v, k)) { out.skip++; return; } put(s, { p: P.id, v, k, val: n, d: c('date'), src: ix('device') >= 0 ? clean(c('device'), 40) : '' }); out.n++; }); return out; }
  OS.change('evl-csv', async (el) => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; if (f.size > 5e6) { OS.toast('That file is too big.'); return; } const t = await f.text(); let r = null; mine((s) => { if (s.close) return false; r = takeCsv(s, t); if (r.err || !r.n) return false; note(s, `${r.n} values brought in from a file, ${r.skip} rows skipped`); }); if (r) OS.toast(r.err || `${n1(r.n, 'value')} added, ${n1(r.skip, 'row')} skipped`); });
  act('tmpl', () => { const s = read().studies.find((x) => x.id === U.id); if (s) give('study-data-blank.csv', csv([['code', 'visit', 'measure', 'value', 'date', 'device'], ...s.people.flatMap((p) => [0, 1].flatMap((v) => measures(s).filter((_, k) => !get(s, p.id, v, k)).map((m) => [p.id, v ? 'end' : 'start', m.k, '', '', ''])))]), 'text/csv'); });
  act('close', (f) => { const why = clean(val(f, 'why'), 200); if (!why || !window.confirm('Close data collection? No more people or values can be added.')) return; U.sub = 'res'; mine((s) => { if (!s.lock || s.close) return false; s.close = { at: now(), hash: '', why }; note(s, `Collection closed: ${why}`); }, 'Closed'); top(); });
  act('guide', async () => { try { await navigator.clipboard.writeText(ASK.map((q, i) => `${i + 1}. ${q}`).join('\n')); OS.toast('Questions copied'); } catch { OS.toast('Couldn’t copy here. Select the text and copy it yourself.'); } });
  act('iv', (f) => { const L = String(val(f, 't')).split(/\n\s*\n/).map((x) => text(x, 1200)).filter(Boolean).slice(0, 80), d0 = val(f, 'd'); if (!L.length || !isDay(d0)) { OS.toast('Paste or type what they said.'); return; } mine((s) => { s.iv.push({ id: uid(), p: val(f, 'p'), d: d0, ok: f.elements.ok.checked, seg: L, a: {}, b: {}, ad: false, bd: false }); }, 'Interview saved'); });
  act('code', (f) => { const n = clean(val(f, 'n'), 50); if (!n) return; mine((s) => { if (s.codes.some((c) => c.n.toLowerCase() === n.toLowerCase())) { OS.toast('You already have that code.'); return false; } s.codes.push({ id: uid(), n, th: clean(val(f, 'th'), 50), def: clean(val(f, 'def'), 200) }); }, 'Added'); });
  act('uncode', (el) => { if (!window.confirm('Remove this code from every interview?')) return; mine((s) => { const id = el.dataset.id; s.codes = s.codes.filter((c) => c.id !== id); s.iv.forEach((v) => ['a', 'b'].forEach((k) => Object.keys(v[k]).forEach((i) => { v[k][i] = v[k][i].filter((c) => c !== id); if (!v[k][i].length) delete v[k][i]; }))); }, 'Removed'); });
  act('read', (el) => { U.iv = el.dataset.id; U.coder = el.dataset.c === 'b' ? 'b' : 'a'; OS.render(); top(); });
  act('unread', () => { U.iv = null; OS.render(); top(); });
  act('tag', (el) => mine((s) => { const v = s.iv.find((x) => x.id === U.iv); if (!v) return false; const D = v[U.coder], i = +el.dataset.i, L = D[i] || []; D[i] = L.includes(el.dataset.c) ? L.filter((c) => c !== el.dataset.c) : L.concat(el.dataset.c); if (!D[i].length) delete D[i]; }));
  act('coded', () => { const k = `${U.coder}d`, id = U.iv; U.iv = null; mine((s) => { const v = s.iv.find((x) => x.id === id); if (v) v[k] = true; }, 'Marked as read'); top(); });
  act('ivdel', (el) => { if (!window.confirm('Delete this interview? This can’t be undone.')) return; U.iv = null; mine((s) => { s.iv = s.iv.filter((x) => x.id !== el.dataset.id); }, 'Deleted'); });
  act('del', () => { if (!window.confirm('Delete this study and all its data? This can’t be undone.')) return; const id = U.id; home(); edit((d) => { d.studies = d.studies.filter((s) => s.id !== id); }, 'Study deleted'); top(); });
  const cur = () => read().studies.find((x) => x.id === U.id);
  act('file', () => { const s = cur(); if (s) give(`${slug(s)}-${today()}.json`, JSON.stringify({ format: 'myo-study', version: 1, saved: now(), study: s }, null, 1), 'application/json'); });
  act('csvout', () => { const s = cur(); if (!s) return; give(`${slug(s)}-data.csv`, csv(dataRows(s)), 'text/csv'); setTimeout(() => give(`${slug(s)}-data-key.csv`, csv(keyRows(s)), 'text/csv'), 400); });
  act('word', () => { const s = cur(); if (s && s.close && OS.office) OS.office.save(`${slug(s)}-report.docx`, OS.office.docx(report(s), s.title)); });
  act('copy', async () => { const s = cur(); if (!s || !s.close) return; try { await navigator.clipboard.writeText(plain(report(s))); OS.toast('Report copied'); } catch { OS.toast('Couldn’t copy here.'); } });
  OS.change('evl-open', async (el) => { const f = el.files && el.files[0]; el.value = ''; if (!f || f.size > 2e7) return; let j = null; try { j = JSON.parse(await f.text()); } catch { /* not ours */ } const s = j && j.format === 'myo-study' ? shapeS(j.study) : null; if (!s) { OS.toast('That isn’t a Myo study file.'); return; } const had = read().studies.some((x) => x.id === s.id); if (had && !window.confirm('Replace the copy of this study on this device?')) return; edit((d) => { d.studies = [s, ...d.studies.filter((x) => x.id !== s.id)]; }, 'Study opened'); });
  const lines = (t) => String(t).split(/\r?\n/).map((l) => l.trim().split(/\s*[;\t]\s*|\s*,\s+|\s+|,/).filter(Boolean).map(num)).filter((r) => r.length);
  act('rel', (f) => { const k = val(f, 'k'), t = text(val(f, 't'), 6000), r = X.repeat(lines(t).filter((x) => x.length === 2 && x.every((v) => v != null))); U.rel = { k, t, r }; if (r) edit((d) => { d.rel[k] = { mdc: r.mdc, te: r.te, icc: r.icc, n: r.n, d: today() }; }, 'Saved for your plans'); else OS.render(); });
  act('agr', (f) => { const t = text(val(f, 't'), 6000); U.agr = { t, r: X.agree(lines(t).filter((x) => x.length === 2 && x.every((v) => v != null))) }; OS.render(); });
  act('madd', (f) => { const k = clean(val(f, 'k'), 50); if (!k) return; edit((d) => { if (allM(d).some((m) => m.k.toLowerCase() === k.toLowerCase())) { OS.toast('You already have a measure with that name.'); return false; } d.mine.push(shapeM({ k, u: val(f, 'u'), dir: val(f, 'dir'), lo: val(f, 'lo'), hi: val(f, 'hi'), how: val(f, 'how') })); }, 'Added'); });
  act('munadd', (el) => edit((d) => { d.mine = d.mine.filter((m) => m.k !== el.dataset.k); }, 'Removed'));

  OS.evlab = { read, shape, shapeS, checks, analyse, words, report, plain, themes, coders, satOf, gaps, needOf, planText, hash, takeCsv, sample, dataRows, lines, LIB, LADDER, has: () => !DEMO && read().studies.length > 0, get demo() { return !!DEMO; },
    status() { const L = DEMO ? [] : read().studies, n = L.filter((s) => s.lock && !s.close).length; return n ? [`${n1(n, 'study', 'studies')} collecting data`, 'good'] : [L.length ? n1(L.length, 'study', 'studies') : 'Test whether a program works', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EFFICACY STANDARD: does it work, shown the same way for water, food, nutrients, supplements and medicines ═══
   Compare   · published evidence in one format: for whom, against what, the size of the effect with its range, six checks,
               harms and the source. Each figure is copied from the study's own published summary
   Measure   · what to measure for each kind, how to know people took it, and what muddles the result; and a label check
               that compares lab results with what the pack says
   Prove it  · a product file with eight steps, from "say exactly what it is" to "someone else repeats it". The study itself
               runs in Evidence lab (js/evlab.js) and its result is read from there
   Fact sheet· one page for buyers and partners. It says "Evidence in progress" and lists the gaps until the first seven
               steps are met. Wording comes from the study, never from the claim someone hoped to make
   Limits: no doses, cycles or sourcing for medicines or performance drugs, and no promotion of them: those files give a
   technical summary only. It isn't FDA review, certification or legal advice, and Myo sells none of this.
   Privacy: product files stay on this device (localStorage "myo-efficacy"), are in "Download my data" and go with
   "Delete my data". Never sent to Myo AI. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, uid } = OS;
  const KEY = 'myo-efficacy', today = () => dayKey();
  const clean = (v, n = 80) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), text = (v, n = 500) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n);
  const num = (v) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) && +t < 1e9 ? +t : null; }, isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  const n1 = (n, w, p) => `${n.toLocaleString('en-US')} ${n === 1 ? w : p || `${w}s`}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d), pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`, link = (u) => (/^https:\/\/[^\s"'<>]+$/.test(u) ? u : '');

  const KINDS = [['water', 'Water'], ['food', 'Food'], ['macro', 'Protein, carbs and fats'], ['micro', 'Vitamins and minerals'], ['supp', 'Supplements'], ['med', 'Medicines'], ['ped', 'Performance drugs']];
  const kindName = (k) => (KINDS.find((x) => x[0] === k) || KINDS[0])[1];

  /* ── published evidence. e: effect with its range, ratio true when 1 means no difference, good: which way is better.
        rand, blind, feel (an outcome people feel or that harms them): true, false, or null when the summary doesn't say ── */
  const EV = [
    { k: 'water', n: 'Going without enough water', o: 'Muscle endurance', w: 'Adults, dehydrated against well hydrated', s: 'About 8% less endurance and 5.5% less strength', t: 28, p: null, rand: null, blind: false, feel: true, v: 'harm', h: 'Shows the cost of dehydration. It doesn’t show that extra water helps someone who already drinks enough.', src: 'Savoie 2015', id: 26178327 },
    { k: 'water', n: 'Going without enough water', o: 'Thinking and attention', w: 'Adults who lost 1% to 6% of body weight as water', s: 'A small drop, 0.21 standard units', e: { v: -0.21, lo: -0.31, hi: -0.11, good: 'up' }, t: 33, p: 413, rand: null, blind: false, feel: true, v: 'harm', h: 'Clearer once the loss passes 2% of body weight.', src: 'Wittbrodt 2018', id: 29933347 },
    { k: 'food', n: 'Mediterranean diet with extra-virgin olive oil', o: 'Heart attack, stroke or heart death', w: 'Adults 55 to 80 at high risk, against advice to eat less fat', s: '31% lower risk over about five years', e: { v: 0.69, lo: 0.53, hi: 0.91, ratio: true, good: 'down' }, t: 1, p: 7447, rand: true, blind: false, feel: true, h: 'The first report was withdrawn over errors in how some people were assigned, and this corrected one held up.', src: 'Estruch 2018', id: 29897866 },
    { k: 'food', n: 'DASH eating plan', o: 'Systolic blood pressure', w: 'Adults with and without high blood pressure, against a usual diet', s: '3.2 mmHg lower', e: { v: -3.2, lo: -4.2, hi: -2.3, good: 'down' }, t: 30, p: 5545, rand: true, blind: null, feel: false, h: 'Blood pressure is a marker. These trials didn’t count heart attacks.', src: 'Filippou 2020', id: 32330233 },
    { k: 'macro', n: 'Extra protein with strength training', o: 'Muscle and other lean mass', w: 'Adults who lift, against no extra protein', s: '0.30 kg more', e: { v: 0.3, lo: 0.09, hi: 0.52, good: 'up' }, t: 49, p: 1863, rand: null, blind: null, feel: false, h: 'No further gain above about 1.6 g per kg of body weight a day in total.', src: 'Morton 2018', id: 28698222 },
    { k: 'macro', n: 'Fiber, highest against lowest intake', o: 'Early death, heart disease, type 2 diabetes and bowel cancer', w: 'Adults followed for years', s: '15% to 30% lower risk', t: 185, p: null, rand: false, blind: false, feel: true, v: 'link', h: 'Mostly a link seen in people who already eat this way. Trials showed lower weight, blood pressure and cholesterol.', src: 'Reynolds 2019', id: 30638909 },
    { k: 'macro', n: 'Carbohydrate during hard endurance exercise', o: 'Performance', w: 'Mostly trained adults, against water', s: '50 of 61 studies found a benefit', t: 61, p: 679, rand: true, blind: null, feel: true, v: 'noci', h: 'The benefit grew with longer exercise. Counting studies says nothing about how big the effect is.', src: 'Stellingwerff 2014', id: 24951297 },
    { k: 'micro', n: 'Folic acid around conception', o: 'Neural tube defects in the baby', w: 'Women before and in early pregnancy, against none', s: '69% lower risk', e: { v: 0.31, lo: 0.17, hi: 0.58, ratio: true, good: 'down' }, t: 5, p: 6708, unit: 'births', rand: true, blind: true, feel: true, h: 'One of the clearest results in nutrition.', src: 'De-Regil 2015', id: 26662928 },
    { k: 'micro', n: 'Vitamin D in generally healthy older adults', o: 'Broken bones', w: 'Adults over 50 not chosen for low vitamin D, against placebo', s: 'No difference over five years', e: { v: 0.98, lo: 0.89, hi: 1.08, ratio: true, good: 'down' }, t: 1, p: 25871, rand: true, blind: true, feel: true, h: 'Doesn’t apply to people who are short of vitamin D or have weak bones.', src: 'LeBoff 2022', id: 35939577 },
    { k: 'micro', n: 'Iron for people low in iron but not anemic', o: 'Tiredness', w: 'Adults with low iron stores, against none', s: 'Less tiredness, 0.38 standard units', e: { v: -0.38, lo: -0.52, hi: -0.23, good: 'down' }, t: 4, p: 714, rand: true, blind: null, feel: true, h: 'Fitness didn’t improve. Too much iron is harmful, so a blood test comes first.', src: 'Houston 2018', id: 29626044 },
    { k: 'micro', n: 'Eating less salt, by about 4.4 g a day', o: 'Systolic blood pressure', w: 'Adults, for four weeks or more, against usual salt', s: '4.2 mmHg lower', e: { v: -4.18, lo: -5.18, hi: -3.18, good: 'down' }, t: 34, p: 3230, rand: true, blind: null, feel: false, h: 'Blood pressure is a marker, though a well-proven one.', src: 'He 2013', id: 23558162 },
    { k: 'supp', n: 'Creatine with strength training', o: 'Lean body mass', w: 'Adults who train', s: '1.1 kg more', e: { v: 1.1, lo: 0.56, hi: 1.65, good: 'up' }, t: 35, p: 1192, rand: true, blind: null, feel: false, h: 'A review that scanned muscle directly found a much smaller effect, so some of this may be water.', src: 'Delpino 2022', id: 35986981, src2: 'Burke 2023', id2: 37432300 },
    { k: 'supp', n: 'Caffeine before endurance exercise', o: 'Time-trial time', w: 'Adults who train, against placebo', s: 'About 2% faster', t: 46, p: null, rand: true, blind: true, feel: true, v: 'noci', h: 'People vary: a few studies found slower times. It can also cost you sleep.', src: 'Southward 2018', id: 29876876 },
    { k: 'supp', n: 'Multivitamins', o: 'Heart disease and cancer', w: 'Healthy adults', s: 'Not enough evidence to say', t: null, p: null, rand: null, blind: null, feel: true, v: 'unknown', h: 'The same US panel advises against vitamin E and beta carotene for this purpose.', src: 'US Preventive Services Task Force 2022', id: 35727271 },
    { k: 'med', n: 'Lowering LDL cholesterol with statins', o: 'Heart attack, stroke and similar events', w: 'Adults, for each 1 mmol/L that LDL falls', s: '22% fewer each year', e: { v: 0.78, lo: 0.76, hi: 0.8, ratio: true, good: 'down' }, t: 26, p: 170000, rand: true, blind: null, feel: true, h: 'Prescription only. Whether it’s worth it depends on a person’s own risk.', src: 'CTT Collaboration 2010', id: 21067804 },
    { k: 'med', n: 'Blood pressure medicines', o: 'Major heart and blood vessel events', w: 'Adults, for each 10 mmHg that systolic pressure falls', s: '20% fewer', e: { v: 0.8, lo: 0.77, hi: 0.83, ratio: true, good: 'down' }, t: 123, p: 613815, rand: null, blind: null, feel: true, h: 'Prescription only. No clear effect on kidney failure.', src: 'Ettehad 2016', id: 26724178 },
    { k: 'med', n: 'Semaglutide, weekly', o: 'Body weight', w: 'Adults with obesity and no diabetes, with lifestyle support, against placebo', s: '12.4 points more weight lost, as a share of body weight', e: { v: -12.4, lo: -13.4, hi: -11.5, good: 'down' }, t: 1, p: 1961, rand: true, blind: true, feel: true, h: 'Prescription only. Nausea and diarrhea were the most common side effects.', src: 'Wilding 2021', id: 33567185 },
    { k: 'med', n: 'Acetaminophen (paracetamol) for knee or hip arthritis', o: 'Pain, 0 to 100', w: 'Adults with arthritis, for three weeks to three months, against placebo', s: '3.2 points less pain', e: { v: -3.23, lo: -5.43, hi: -1.02, good: 'down', mat: 9 }, t: 10, p: 3541, rand: true, blind: true, feel: true, h: 'People need a change of about 9 points to notice it.', src: 'Leopoldino 2019', id: 30801133 },
    { k: 'ped', n: 'High-dose testosterone with weight training', o: 'Fat-free mass', w: '43 healthy men for ten weeks', s: '6.1 kg gained', t: 1, p: 43, rand: true, blind: null, feel: false, v: 'noci', h: 'It builds muscle, at a cost. Long-term users in another study had weaker hearts (pumping 52% against 63%) and more artery plaque.', src: 'Bhasin 1996', id: 8637535, src2: 'Baggish 2017', id2: 28533317 },
    { k: 'ped', n: 'EPO in trained cyclists', o: 'Time in a mountain race', w: 'Trained amateur cyclists, against placebo', s: 'No difference', e: { v: 0.3, lo: -8.3, hi: 9.6, good: 'down' }, t: 1, p: 48, rand: true, blind: true, feel: true, h: 'A lab test improved, and the race didn’t. That’s why the measure matters.', src: 'Heuberger 2017', id: 28669689 },
    { k: 'ped', n: 'Growth hormone in fit young adults', o: 'Lean body mass', w: 'Fit adults, average age 27, against none', s: '2.1 kg more, but no stronger', e: { v: 2.1, lo: 1.3, hi: 2.9, good: 'up' }, t: 27, p: 303, rand: null, blind: null, feel: false, h: 'More swelling and tiredness. The reviewers said performance claims aren’t supported.', src: 'Liu 2008', id: 18347346 }
  ];
  // turns any effect into "benefit": above zero is better, whatever the unit
  function benefit(e) { if (!e) return null; const f = (x) => (e.ratio ? Math.log(x) : x) * (e.good === 'down' ? -1 : 1), a = f(e.lo), b = f(e.hi); return { v: f(e.v), lo: Math.min(a, b), hi: Math.max(a, b) }; }
  function verdict(x) {
    if (x.v === 'link') return ['Linked, not shown', 'People who do this differ in other ways too.']; if (x.v === 'unknown') return ['Not known', 'There isn’t enough good evidence.']; if (x.v === 'harm') return ['Running short does harm', 'The comparison is with having enough.']; if (x.v === 'noci') return ['Benefit reported', 'The summary doesn’t give a range, so how sure we are is unclear.'];
    const b = benefit(x.e); if (b.hi < 0) return ['Worse than the comparison', '']; if (b.lo <= 0) return ['No clear benefit', 'The range includes no difference.']; if (x.e.mat && b.hi < x.e.mat) return ['Real, but too small to notice', 'The whole range is below what people can feel.']; return ['Better than the comparison', 'The whole range is on the better side.'];
  }
  const CHECK = [['People were assigned by chance', (x) => x.rand], ['They didn’t know which they had', (x) => x.blind], ['More than one study', (x) => (x.t == null ? null : x.t > 1)], ['400 people or more', (x) => (x.p == null ? null : x.p >= 400)], ['It measured something people feel or fear', (x) => x.feel], ['The range is given', (x) => !!x.e]];
  const score = (x) => CHECK.map(([t, f]) => [t, f(x)]);

  /* ── how to measure each kind ── */
  const HOW = {
    water: [['What changes', 'Body weight before and after exercise, urine concentration, endurance, attention'], ['Did they take it?', 'Weigh the bottles. Record all other drinks'], ['Compare with', 'The same amount of plain water, served at the same temperature'], ['What muddles it', 'Heat, sweat, salt, caffeine, and how much people drank before they started']],
    food: [['What changes', 'Blood pressure, cholesterol, HbA1c, waist, digestion, meals finished'], ['Did they take it?', 'Supply the food, count what’s left, and add a blood or urine marker when one exists'], ['Compare with', 'A matching food without the part you’re testing, with the same calories'], ['What muddles it', 'What it replaces. Adding a food always pushes another one out']],
    macro: [['What changes', 'Lean mass by the same scanner, strength in the same lift, hunger, blood sugar after a meal'], ['Did they take it?', 'Weighed food records on three or more days. For protein, nitrogen in a full day’s urine'], ['Compare with', 'The same calories from something else'], ['What muddles it', 'Total intake. Extra protein does little for someone who already eats enough']],
    micro: [['What changes', 'The blood level, and the thing the person cares about. Both, not only the level'], ['Did they take it?', 'Count what’s left, and measure the blood level before and after'], ['Compare with', 'An identical tablet without the nutrient'], ['What muddles it', 'How low people were at the start. A nutrient helps most when someone is short of it']],
    supp: [['What changes', 'One main result named on day one, such as strength, sleep or soreness'], ['Did they take it?', 'Count what’s left. Test the batch you used, because contents vary'], ['Compare with', 'A placebo that looks, smells and tastes the same'], ['What muddles it', 'Caffeine, other supplements, and guessing which one they had. Ask people to guess at the end']],
    med: [['What changes', 'The result regulators accept for that condition, plus every side effect'], ['Did they take it?', 'Pharmacy records, returned doses and blood levels'], ['Compare with', 'Placebo, or the best treatment already in use'], ['What muddles it', 'Other medicines, and people who stop because of side effects'], ['Who runs it', 'A sponsor and doctors under a drug trial permit, with an ethics board and safety monitors']],
    ped: [['What changes', 'Performance in the real event as well as the lab, and heart, liver, hormone and mood checks'], ['Compare with', 'Placebo, in a hospital-grade trial'], ['What muddles it', 'Training harder on the drug, and products that aren’t what the label says'], ['Who runs it', 'Only a licensed research team with ethics and drug permits. Never a gym, a coach or a seller']]
  };

  /* ── the rules, by kind ── */
  const R = { ftc: ['FTC, Health Products Compliance Guidance', 'https://www.ftc.gov/business-guidance/resources/health-products-compliance-guidance'], sf: ['21 CFR 101.93, supplement statements', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/subpart-F/section-101.93'], ind: ['FDA, when a study needs a drug trial permit', 'https://www.fda.gov/media/79386/download'], lab: ['21 CFR 101.9, label amounts', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/subpart-A/section-101.9'], id: ['21 CFR 111.75, testing supplements', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-111/subpart-E/section-111.75'], drug: ['21 CFR 314.126, well-controlled drug studies', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-D/part-314/subpart-D/section-314.126'], ad: ['21 CFR 202.1, prescription drug adverts', 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-C/part-202/section-202.1'], sch: ['21 CFR 1308.13, Schedule III', 'https://www.ecfr.gov/current/title-21/chapter-II/part-1308/subject-group-ECFRf62f8e189108c4d/section-1308.13'], wada: ['WADA Prohibited List', 'https://www.wada-ama.org/en/prohibited-list'] };
  const RULE = {
    food: ['Health claims need solid human evidence, and FTC says randomised controlled trials are the most reliable kind. A study of a food’s effect on a disease usually needs a drug trial permit from FDA.', ['ftc', 'ind', 'lab']],
    supp: ['You may describe an effect on normal body structure or function if you have the evidence, carry the FDA disclaimer and notify FDA within 30 days of marketing it. Saying it treats or prevents a disease makes it a drug.', ['sf', 'ftc', 'id', 'ind']],
    med: ['Only the use FDA approved may be promoted, with a fair balance of benefits and risks. Approval rests on adequate, well-controlled studies.', ['drug', 'ad', 'ind']]
  }, ruleOf = (k) => RULE[k === 'water' ? 'food' : ['macro', 'micro'].includes(k) ? 'supp' : k] || RULE.food;
  const FDA = 'This statement has not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.';
  const DISEASE = /\b(cures?|curing|treats?|treating|treatment|prevents?|preventing|heals?|reverses?|diseases?|cancer|diabetes|arthritis|depression|anxiety disorder|hypertension|high blood pressure|alzheimer\S*|dementia|asthma|infections?|covid\S*|flu|stroke|heart attack|osteoporosis|insomnia|adhd|autism|obesity)\b/i;

  /* ── product files ── */
  const PK = KINDS.filter(([k]) => k !== 'ped');
  const BLP = () => ({ id: uid(), made: today(), name: '', maker: '', kind: 'supp', form: '', serve: '', claim: '', ing: [], cl: { metal: false, germ: false, sport: false, iso: false, lab: '', d: '' }, per: { eth: false, path: false }, safe: { t: '', rev: false }, same: false, study: '', blind: false, rep: { ok: false, ref: '' }, fund: '' });
  function shapeP(p) {
    if (!p || typeof p !== 'object') return null; const b = BLP(), o = (x) => (x && typeof x === 'object' ? x : {}), c = o(p.cl), q = o(p.per), s = o(p.safe), r = o(p.rep);
    return { id: clean(p.id, 40) || b.id, made: isDay(p.made) ? p.made : today(), name: clean(p.name, 70), maker: clean(p.maker, 70), kind: PK.some(([k]) => k === p.kind) ? p.kind : 'supp', form: clean(p.form, 60), serve: clean(p.serve, 60), claim: clean(p.claim, 160),
      ing: (Array.isArray(p.ing) ? p.ing : []).filter((x) => x && clean(x.n) && num(x.label) > 0).slice(0, 20).map((x) => ({ id: clean(x.id, 40) || uid(), n: clean(x.n, 50), label: num(x.label), u: clean(x.u, 12), nat: !!x.nat, lots: (Array.isArray(x.lots) ? x.lots : []).map(num).filter((v) => v != null).slice(0, 60) })),
      cl: { metal: !!c.metal, germ: !!c.germ, sport: !!c.sport, iso: !!c.iso, lab: clean(c.lab, 70), d: isDay(c.d) ? c.d : '' }, per: { eth: !!q.eth, path: !!q.path }, safe: { t: text(s.t, 500), rev: !!s.rev }, same: !!p.same, study: clean(p.study, 40), blind: !!p.blind, rep: { ok: !!r.ok, ref: link(clean(r.ref, 200)) }, fund: clean(p.fund, 120) };
  }
  const shape = (d) => ({ v: 1, items: (d && Array.isArray(d.items) ? d.items : []).map(shapeP).filter(Boolean).slice(0, 60) });
  let DEMO = null;
  function read() { if (DEMO) return DEMO.d; try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return shape(null); } }
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return false; if (DEMO) DEMO.d = d; else { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); return false; } } if (msg) OS.toast(msg); OS.render(); return true; };
  // added nutrients must reach the label amount; ones naturally in a food must reach 80% of it
  function assay(x) { if (!x.lots.length) return null; const P = x.lots.map((v) => (v / x.label) * 100), m = P.reduce((a, b) => a + b, 0) / P.length, need = x.nat ? 80 : 100; return { n: P.length, mean: m, lo: Math.min(...P), hi: Math.max(...P), need, ok: m >= need, high: m > 120 }; }
  const studies = () => (DEMO ? DEMO.st : OS.evlab && !OS.evlab.demo ? OS.evlab.read().studies : []), studyOf = (p) => studies().find((s) => s.id === p.study) || null;
  const diseaseClaim = (p) => (p.kind !== 'med' && p.claim && (DISEASE.exec(p.claim) || [])[0]) || '';
  function steps(p) {
    const s = studyOf(p), A = s && s.close ? OS.evlab.analyse(s) : null, L = p.ing.map((x) => [x, assay(x)]), bad = L.find(([, a]) => a && !a.ok), few = L.some(([, a]) => !a || a.n < 3);
    return [['what', 'Say exactly what it is', !!(p.name && p.form && p.serve && p.ing.length), p.ing.length ? n1(p.ing.length, 'ingredient') + ' listed' : 'Name, form, serving and ingredients'],
      ['has', 'Show the pack holds what the label says', !!p.ing.length && !few && !bad, bad ? `${bad[0].n} averages ${Math.round(bad[1].mean)}% of the label` : few ? 'Lab results from three batches or more' : 'Every ingredient meets its label'],
      ['clean', 'Show it’s clean', p.cl.metal && p.cl.germ && p.cl.iso && !!p.cl.lab && !!p.cl.d, 'Heavy metals and germs, by an accredited lab'], ['rules', 'Get permission first', p.per.eth && p.per.path && !diseaseClaim(p), diseaseClaim(p) ? 'The claim you typed sounds like a disease claim' : 'Ethics review, and the right rules for what you sell'],
      ['safe', 'Know who shouldn’t take it', !!p.safe.t && p.safe.rev, 'Written down and checked by a qualified person'], ['same', 'Study what you sell', p.same, 'Same product, amount and form as in the study'],
      ['test', 'Win a fair test', !!A && A.level >= 3 && p.blind && s.eth !== 'internal', A && s.eth === 'internal' ? 'That study was only for internal use' : A ? `${OS.evlab.LADDER[A.level][0]}${A.level >= 3 && !p.blind ? ', but people may have known which they had' : ''}` : s ? 'The study is still running' : 'Two groups by chance, with a placebo'], ['again', 'Have someone else repeat it', p.rep.ok && !!p.rep.ref, 'A different team, in public']].map(([k, t, ok, d]) => ({ k, t, ok, d }));
  }
  const ready = (p) => p.kind !== 'med' && steps(p).slice(0, 7).every((x) => x.ok);
  function sheet(p) {
    const S = steps(p), s = studyOf(p), A = s && s.close ? OS.evlab.analyse(s) : null, W = A ? OS.evlab.words(s, A) : null, ok = ready(p), med = p.kind === 'med';
    const st = med ? 'Technical summary, not for promotion' : ok ? (S[7].ok ? 'Shown in a fair test, and repeated' : 'Shown in one fair test') : 'Evidence in progress';
    return { st, ok, med, S, A, say: W ? W.say : ['No finished study yet, so nothing can be said about whether it works.'], not: W ? W.not : [], gaps: S.filter((x) => !x.ok).map((x) => x.t), harms: s ? s.harm : [], n: s ? s.people.length : 0, s, disc: ['macro', 'micro', 'supp'].includes(p.kind) ? FDA : med ? 'The approved prescribing information decides what may be said. Promoting an unapproved use isn’t allowed.' : '' };
  }
  function blocks(p) {
    const F = sheet(p); return [{ title: `Efficacy facts: ${p.name || 'Unnamed product'}` }, { small: `${DEMO ? 'EXAMPLE WITH MADE-UP DATA. ' : ''}${F.st}. Made with Myo ${OS.VERSION || ''} on ${today()}. Filled in by ${p.maker || 'the maker'}, not certified by Myo or reviewed by FDA.` }, { h1: 'What it is' }, { p: [kindName(p.kind), p.form, p.serve && `Serving: ${p.serve}`].filter(Boolean).join('. ') },
      { h1: 'What the study found' }, ...F.say.map((t) => ({ p: t })), ...(F.not.length ? [{ p: 'Not shown:' }, ...F.not.map((t) => ({ bullet: t }))] : []),
      { h1: 'What’s in it' }, { table: { cols: [{ h: 'Ingredient', w: 2 }, { h: 'Label', w: 1 }, { h: 'Lab average', w: 1 }, { h: 'Batches', w: 1 }], rows: p.ing.length ? p.ing.map((x) => { const a = assay(x); return [x.n, `${x.label} ${x.u}`, a ? `${Math.round(a.mean)}% of label` : 'Not tested', a ? String(a.n) : '0']; }) : [['None listed', '', '', '']] } },
      { h1: 'Safety' }, { p: p.safe.t || 'Not filled in.' }, { p: F.s ? `Side effects in the study: ${F.harms.length ? F.harms.map((h) => `${h.t}${h.s ? ' (serious)' : ''}`).join('; ') : 'none recorded'}.` : 'No study, so side effects haven’t been counted.' }, { h1: 'Steps' }, { table: { cols: [{ h: 'Step', w: 3 }, { h: 'Met', w: 1 }], rows: F.S.map((x, i) => [`${i + 1}. ${x.t}`, x.ok ? 'Yes' : 'Not yet']) } }, { h1: 'Who paid' }, { p: p.fund || 'Not stated.' }, ...(p.rep.ref ? [{ p: `Repeated by others: ${p.rep.ref}` }] : []), ...(F.disc ? [{ small: F.disc }] : [])];
  }
  const plain = (L) => L.map((b) => (b.title ? `${b.title}\n` : b.h1 ? `\n${b.h1.toUpperCase()}` : b.bullet ? `- ${b.bullet}` : b.table ? [b.table.cols.map((c) => c.h).join(' | '), ...b.table.rows.map((r) => r.join(' | '))].join('\n') : b.p || b.small || '')).join('\n');

  /* ── screens ── */
  const U = { tab: 'cmp', kind: 'all', how: 'water', id: null, sub: 'steps', lab: null };
  const btn = (a, l, d = {}, c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="eff-${a}" ${Object.entries(d).map(([k, v]) => `data-${k}="${esc(String(v))}"`).join(' ')}>${l}</button>`;
  const card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`, ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="sr"> (opens a new tab)</span></a>`;
  const fld = (l, n, v = '', x = '') => `<label class="field"><span>${l}</span><input name="${n}" value="${esc(v == null ? '' : String(v))}" ${x}></label>`, area = (l, n, v, ph) => `<label class="field"><span>${l}</span><textarea name="${n}" rows="2" maxlength="500" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`, ck = (n, l, v) => `<label class="ptb-ck"><input type="checkbox" name="${n}" ${v ? 'checked' : ''}> <span>${l}</span></label>`;
  const seg = (L, on, act, label) => `<div class="seg kt-tabs" role="tablist" aria-label="${label}">${L.map(([k, l]) => `<button role="tab" aria-selected="${on === k}" data-act="eff-${act}" data-t="${k}">${l}</button>`).join('')}</div>`, tile = (l, v, s = '') => `<div><span>${l}</span><b class="num">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  function bar(x) {
    const b = benefit(x.e); if (!b) return ''; const m = Math.max(Math.abs(b.lo), Math.abs(b.hi)) * 1.12, X = (v) => 110 + (v / m) * 104;
    return `<svg class="eff-b" viewBox="0 0 220 34" role="img" aria-label="${b.lo > 0 ? 'The whole range is better than the comparison' : b.hi < 0 ? 'The whole range is worse than the comparison' : 'The range includes no difference'}"><line class="z" x1="110" x2="110" y1="3" y2="31"/><line class="i" x1="${X(b.lo).toFixed(1)}" x2="${X(b.hi).toFixed(1)}" y1="17" y2="17"/><circle cx="${X(b.v).toFixed(1)}" cy="17" r="5"/></svg>`;
  }
  function cmpTab() {
    const L = EV.filter((x) => U.kind === 'all' || x.k === U.kind);
    return `${card('Does it work?', `<p>Everything is shown the same way, so a vitamin and a medicine have to answer the same questions.</p><div class="eff-f" role="group" aria-label="Show">${[['all', 'Everything']].concat(KINDS).map(([k, l]) => `<button type="button" class="chip" aria-pressed="${U.kind === k}" data-act="eff-kind" data-k="${k}">${l}</button>`).join('')}</div>`)}
      ${U.kind === 'ped' ? '<p class="banner"><strong>For information only.</strong> Anabolic steroids are controlled drugs in the US, and these drugs are banned in tested sport. Myo gives no doses, cycles or sources.</p>' : ''}
      <section class="card"><ul class="eff-l">${L.map((x) => { const V = verdict(x), C = score(x), y = C.filter((c) => c[1]).length; return `<li><div class="eff-h"><div><small>${esc(kindName(x.k))}</small><b>${esc(x.n)}</b><small>${esc(x.o)}. ${esc(x.w)}.</small></div><div><b class="eff-v">${V[0]}</b><p>${esc(x.s)}</p>${bar(x)}</div></div><p class="small">${esc(x.h)}</p><details><summary>${y} of ${C.length} checks met</summary><ul class="eff-c">${C.map(([t, v]) => `<li><span>${t}</span><span>${v == null ? 'Not stated' : v ? 'Yes' : 'No'}</span></li>`).join('')}</ul>${V[1] ? `<p class="small">${V[1]}</p>` : ''}${x.e ? `<p class="small">95% range ${x.e.lo} to ${x.e.hi}${x.e.ratio ? ', where 1 means no difference' : ''}.</p>` : ''}</details><p class="fine">${[x.t && n1(x.t, 'study', 'studies'), x.p && n1(x.p, x.unit ? x.unit.replace(/s$/, '') : 'person', x.unit || 'people')].filter(Boolean).join(', ')}${x.t || x.p ? '. ' : ''}${ext(pm(x.id), x.src)}${x.id2 ? ` · ${ext(pm(x.id2), x.src2)}` : ''}</p></li>`; }).join('')}</ul></section>
      ${card('How to read this', '<p class="small">On each bar, the line in the middle means no difference and right means better. The dot is the best estimate and the bar is the range it could be. <b>Every bar has its own scale</b>, so don’t compare lengths between products.</p><p class="small">Figures come from each study’s published summary, so “Not stated” means the summary didn’t say. One study per line isn’t the whole story, and an average doesn’t predict what will happen to you. Talk to a clinician or pharmacist before starting or stopping anything.</p>')}`;
  }
  function meaTab() {
    const L = U.lab; return `${card('What to measure', `${sel('Kind', 'how', KINDS, U.how).replace('<select', '<select data-change="eff-how"')}<dl class="cel-facts wide">${HOW[U.how].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}.</dd></div>`).join('')}</dl>${OS.evlab ? '<p class="small">How to take each reading, and how much it wobbles, is in <a href="#evlab">Evidence lab</a>, under Measures.</p>' : ''}`)}
      ${card('Does the pack match the label?', `<form data-submit="eff-lab" class="ptb-form" autocomplete="off"><div class="ptb-two">${fld('Amount on the label', 'label', L ? L.label : '', 'required inputmode="decimal"')}${sel('The nutrient was', 'nat', [['0', 'Added to the product'], ['1', 'Naturally in the food']], L && L.nat ? '1' : '0')}</div>${fld('Lab results, one for each batch, in the same unit', 'lots', L ? L.raw : '', 'required placeholder="24.1, 25.3, 23.8"')}<button class="btn">Check</button></form>${L ? (L.r ? `<div class="ptb-tiles">${tile('Average', `${Math.round(L.r.mean)}%`, 'of the label')}${tile('Lowest batch', `${Math.round(L.r.lo)}%`)}${tile('Highest batch', `${Math.round(L.r.hi)}%`)}</div><p><b>${L.r.ok ? 'Meets the label.' : `Below the ${L.r.need}% it needs.`}</b>${L.r.high ? ' It’s well over the label, which can be a safety problem for some vitamins, minerals and stimulants.' : ''}${L.r.n < 3 ? ' Test at least three batches before you rely on this.' : ''}</p>` : '<p class="small">Type the results as numbers, with a comma between them.</p>') : ''}<p class="fine">US food label rules expect added nutrients to reach the amount declared, and natural ones to reach 80% of it. This is a quick check, not the official sampling method. ${ext(R.lab[1], R.lab[0])}</p>`)}`;
  }
  function listTab(d) {
    return `${card('Prove a product works', `<p>Eight steps, from what’s in the pack to a second team repeating your study. At the end you get a fact sheet you can show buyers, partners and stores.</p><div class="row">${btn('new', 'Start a product file', {}, '')}${DEMO ? '' : btn('demo', 'See an example')}</div>`)}${d.items.length ? card('Your products', `<ul class="ptb-todo">${d.items.map((p) => { const S = steps(p); return `<li><span><b>${esc(p.name || 'Unnamed product')}</b><small>${esc(kindName(p.kind))} · ${S.filter((x) => x.ok).length} of 8 steps</small></span>${btn('go', 'Open', { id: p.id })}</li>`; }).join('')}</ul>`) : ''}
      ${card('The rules for claims', `${[['Water and food', RULE.food], ['Protein, vitamins, minerals and supplements', RULE.supp], ['Medicines', RULE.med]].map(([t, r]) => `<h3 class="ptb-day">${t}</h3><p class="small">${r[0]}</p><p class="fine">${r[1].map((k) => ext(R[k][1], R[k][0])).join(' · ')}</p>`).join('')}<h3 class="ptb-day">Performance drugs</h3><p class="small">Myo doesn’t build files to promote these. Anabolic steroids are Schedule III controlled drugs, and research on them belongs with a licensed team.</p><p class="fine">${ext(R.sch[1], R.sch[0])} · ${ext(R.wada[1], R.wada[0])}</p><p class="fine">These are US rules, in short. Other countries differ. Have a lawyer check your claims before you publish them.</p>`)}`;
  }
  function stepsView(p) {
    const S = steps(p), T = (k) => { const i = S.findIndex((x) => x.k === k); return [`${i + 1}. ${S[i].t}`, `<span class="small">${S[i].ok ? 'Met' : 'Not yet'}</span>`]; }, C = (k, b) => { const [h, s] = T(k); return card(h, b, s); }, ru = ruleOf(p.kind), ST = studies().filter((s) => s.kind === 'two'), dis = diseaseClaim(p);
    return `${C('what', `<form data-submit="eff-what" class="ptb-form" autocomplete="off"><div class="ptb-two">${fld('Product', 'name', p.name, 'required maxlength="70"')}${fld('Maker', 'maker', p.maker, 'maxlength="70"')}${sel('Kind', 'kind', PK, p.kind)}${fld('Form', 'form', p.form, 'maxlength="60" placeholder="Powder, tablet, bottle"')}${fld('Serving', 'serve', p.serve, 'maxlength="60" placeholder="1 scoop (30 g)"')}</div>${fld('What you hope to claim', 'claim', p.claim, 'maxlength="160"')}<button class="btn sm">Save</button></form>${dis ? `<p class="banner"><strong>“${esc(dis)}” sounds like a disease claim.</strong> That would make this a drug in the eyes of FDA. Describe a normal body function instead.</p>` : ''}
        <h3 class="ptb-day">Ingredients</h3>${p.ing.length ? `<ul class="ptb-todo">${p.ing.map((x) => `<li><span><b>${esc(x.n)}</b><small>${x.label} ${esc(x.u)} on the label · ${x.nat ? 'natural' : 'added'}</small></span>${btn('ingx', 'Remove', { i: x.id })}</li>`).join('')}</ul>` : ''}<form data-submit="eff-ing" class="ptb-form row">${fld('Ingredient', 'n', '', 'required maxlength="50"')}${fld('Amount on the label', 'label', '', 'required inputmode="decimal"')}${fld('Unit', 'u', '', 'maxlength="12" placeholder="g"')}${sel('It was', 'nat', [['0', 'Added'], ['1', 'Natural']], '0')}<button class="btn ghost sm">Add</button></form>`)}
      ${C('has', p.ing.length ? `<ul class="ptb-todo">${p.ing.map((x) => { const a = assay(x); return `<li><span><b>${esc(x.n)}</b><small>${a ? `Average ${Math.round(a.mean)}% of the label, lowest ${Math.round(a.lo)}%, ${n1(a.n, 'batch', 'batches')}${a.high ? '. Well over the label' : ''}` : 'No lab results yet'}</small></span>${a ? btn('lotx', 'Clear', { i: x.id }) : ''}</li>`; }).join('')}</ul><form data-submit="eff-lot" class="ptb-form row">${sel('Ingredient', 'i', p.ing.map((x) => [x.id, x.n]), '')}${fld('Lab results in the label’s unit, one for each batch', 'lots', '', 'required')}<button class="btn ghost sm">Add</button></form>` : '<p class="small">List the ingredients first.</p>')}
      ${C('clean', `<form data-submit="eff-clean" class="ptb-form">${ck('metal', 'Tested for lead, arsenic, cadmium and mercury', p.cl.metal)}${ck('germ', 'Tested for harmful germs', p.cl.germ)}${ck('iso', 'By an outside lab accredited to ISO 17025', p.cl.iso)}${ck('sport', 'Tested for substances banned in sport (if athletes will use it)', p.cl.sport)}<div class="ptb-two">${fld('Lab', 'lab', p.cl.lab, 'maxlength="70"')}${fld('Report date', 'd', p.cl.d, `type="date" max="${today()}"`)}</div><button class="btn sm">Save</button></form>`)}
      ${C('rules', `<p class="small">${ru[0]}</p><p class="fine">${ru[1].map((k) => ext(R[k][1], R[k][0])).join(' · ')}</p><form data-submit="eff-per" class="ptb-form">${ck('eth', 'An ethics board approved the study, or said it doesn’t need to', p.per.eth)}${ck('path', 'Someone qualified confirmed whether it needs a drug trial permit', p.per.path)}<button class="btn sm">Save</button></form>`)}
      ${C('safe', `<form data-submit="eff-safe" class="ptb-form">${area('Who shouldn’t take it, what it clashes with, and known side effects', 't', p.safe.t, 'Not in pregnancy. Clashes with blood thinners. May upset the stomach.')}${ck('rev', 'A clinician, pharmacist or toxicologist checked this', p.safe.rev)}<button class="btn sm">Save</button></form>`)}
      ${C('same', `<p class="small">A study of a different product, a bigger amount or one ingredient alone doesn’t prove yours.</p><form data-submit="eff-same" class="ptb-form">${ck('same', 'The study used this exact product, in the amount and form we sell', p.same)}<button class="btn sm">Save</button></form>`)}
      ${C('test', `<p class="small">Run it in <a href="#evlab">Evidence lab</a>: choose <b>Compare two groups</b> and give the other group a placebo. When it’s closed, pick it here. Myo reads the result, so nobody can type in a better one.</p><form data-submit="eff-test" class="ptb-form">${sel('Study', 'study', [['', ST.length ? 'Choose one' : 'No two-group studies yet']].concat(ST.map((s) => [s.id, `${s.title || 'Untitled study'} (${s.close ? 'closed' : 'not closed'})`])), p.study)}${ck('blind', 'The placebo looked, smelled and tasted the same, and people couldn’t tell which they had', p.blind)}${fld('Who paid for the study', 'fund', p.fund, 'maxlength="120"')}<button class="btn sm">Save</button></form>${S[6].d ? `<p class="small">${esc(S[6].d)}.</p>` : ''}`)}
      ${C('again', `<form data-submit="eff-rep" class="ptb-form">${ck('ok', 'A different team, not paid to get a result, found the same thing', p.rep.ok)}${fld('Link to their published study', 'ref', p.rep.ref, 'type="url" placeholder="https://"')}<button class="btn sm">Save</button></form>`)}<div class="row">${btn('del', 'Delete this product file')}</div>`;
  }
  function sheetView(p) {
    const F = sheet(p); return `${F.med ? '<p class="banner"><strong>Not for promotion.</strong> Use this inside your company or with a regulator. What you may tell the public about a medicine is set by its approved label.</p>' : F.ok ? '' : `<p class="banner"><strong>Not ready to show.</strong> Still to do: ${F.gaps.map((g) => esc(g.charAt(0).toLowerCase() + g.slice(1))).join('; ')}.</p>`}
      <section class="card eff-s ptb-inv"><h2>Efficacy facts</h2><p><b>${esc(p.name || 'Unnamed product')}</b><br><span class="small">${esc([kindName(p.kind), p.form, p.serve && `serving ${p.serve}`].filter(Boolean).join(' · '))}</span></p><p class="eff-st"><b>${F.st}</b></p><h3>What the study found</h3>${F.say.map((t) => `<p>${esc(t)}</p>`).join('')}${F.not.length ? `<h3>Not shown</h3><ul class="evl-w">${F.not.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <h3>What’s in it</h3>${p.ing.length ? `<ul class="eff-c">${p.ing.map((x) => { const a = assay(x); return `<li><span>${esc(x.n)}, ${x.label} ${esc(x.u)}</span><span>${a ? `${Math.round(a.mean)}% of label, ${n1(a.n, 'batch', 'batches')}` : 'Not tested'}</span></li>`; }).join('')}</ul>` : '<p class="small">Not listed.</p>'}
        <h3>Safety</h3><p class="small">${esc(p.safe.t || 'Not filled in.')}</p><p class="small">${F.s ? `Side effects in the study: ${F.harms.length ? F.harms.map((h) => esc(h.t) + (h.s ? ' (serious)' : '')).join('; ') : 'none recorded'}.` : 'No study, so side effects haven’t been counted.'}</p>
        <h3>Steps met</h3><ul class="eff-c">${F.S.map((x) => `<li><span>${x.t}</span><span>${x.ok ? 'Yes' : 'Not yet'}</span></li>`).join('')}</ul><h3>Who paid</h3><p class="small">${esc(p.fund || 'Not stated.')}</p>${F.disc ? `<p class="fine">${F.disc}</p>` : ''}<p class="fine">${DEMO ? 'Example with made-up data. ' : ''}Filled in by ${esc(p.maker || 'the maker')} with Myo on ${esc(fd(today()))}. Not certified by Myo or reviewed by FDA.</p></section>
      <div class="row ptb-np">${OS.office ? btn('word', 'Download as Word', {}, 'sm') : ''}${btn('copy', 'Copy the text')}${btn('print', 'Print or save as PDF')}</div>`;
  }

  /* ── example, in memory only ── */
  function sample() {
    const E = OS.evlab, d0 = (n) => dayKey(new Date(Date.now() + n * 864e5)), O = OS.evstats.order(41, 120), s = { id: 'demo-st', title: 'Example protein drink trial', kind: 'two', q: { who: 'Adults who lift', what: 'the example protein drink', how: 'One serving after each session', versus: 'a matching drink without protein' }, prim: { k: 'Estimated best single lift' }, imp: 2, sd: 7, r: 0.7, power: 0.8, drop: 10, weeks: 12, tol: 7, eth: 'approved', risk: 'Stop for stomach pain', blind: true, seed: 41, lock: { at: `${d0(-150)} 09:00`, hash: 'example' }, close: { at: `${d0(-20)} 16:00`, why: 'Everyone has finished' }, people: [], obs: [], harm: [{ id: 'h', p: 'P04', d: d0(-90), t: 'Mild stomach upset', s: false }] };
    O.forEach((a, i) => { const p = `P${String(i + 1).padStart(2, '0')}`, b = 70 + ((i * 13) % 31), z = (((i * 29) % 17) - 8) / 8; s.people.push({ id: p, arm: a, d: d0(-140), out: null }); s.obs.push({ p, v: 0, k: 0, val: b, d: d0(-140), src: 'Lab A', fix: 0 }); if (i % 13 !== 6) s.obs.push({ p, v: 1, k: 0, val: Math.round((b + 4 + (a ? 3 : 0) + 4.5 * z) * 10) / 10, d: d0(-56), src: 'Lab A', fix: 0 }); });
    const p = shapeP({ id: 'demo', name: 'Example protein drink', maker: 'Example Foods', kind: 'macro', form: 'Powder', serve: '1 scoop (30 g)', claim: 'Helps build strength with training', ing: [{ n: 'Protein', label: 24, u: 'g', lots: [24.3, 24.8, 24.1, 25] }, { n: 'Sodium', label: 120, u: 'mg', nat: true, lots: [112, 118, 109] }], cl: { metal: true, germ: true, sport: true, iso: true, lab: 'Example Lab', d: d0(-160) }, per: { eth: true, path: true }, safe: { t: 'Contains milk. Not for anyone with a milk allergy or kidney disease unless a clinician agrees.', rev: true }, same: true, study: 'demo-st', blind: true, fund: 'Example Foods, the maker' }); return { d: { v: 1, items: [p] }, st: [E.shapeS(s)] };
  }

  OS.register('efficacy', {
    title: 'Efficacy standard', icon: 'efficacy',
    render() {
      const d = read(), p = d.items.find((x) => x.id === U.id);
      return `<div class="ptb-np">${OS.ui.head('Water, food, nutrients, supplements and medicines', 'Efficacy standard', 'See what works in one format, measure it the same way, and prove a product before you make a claim.')}${OS.views.prodscan ? '<p class="small pf-link"><a href="#prodscan">Have a product in your hand? Scan it</a></p>' : ''}</div><div class="cel ptb eff">${DEMO ? `<div class="banner ptb-np"><strong>Example product.</strong> Everything here is made up and nothing is saved. ${btn('undemo', 'Leave the example')}</div>` : ''}${p ? `<div class="row ptb-np">${btn('go', '← All products', { id: '' })}<b>${esc(p.name || 'New product')}</b></div><div class="ptb-np">${seg([['steps', 'Steps'], ['sheet', 'Fact sheet']], U.sub, 'sub', 'Product file')}</div>${U.sub === 'sheet' ? sheetView(p) : stepsView(p)}` : `${seg([['cmp', 'Compare'], ['mea', 'Measure']].concat(OS.evlab ? [['prv', 'Prove it']] : []), U.tab, 'tab', 'Efficacy standard')}${{ cmp: cmpTab, mea: meaTab, prv: () => listTab(d) }[U.tab]()}`}</div>`;
    }
  });

  /* ── actions ── */
  const act = (n, f) => OS.act(`eff-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : ''), on = (f, k) => f.elements[k].checked, top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  const mine = (fn, msg = 'Saved') => edit((d) => { const p = d.items.find((x) => x.id === U.id); return p ? fn(p) : false; }, msg), nums = (t) => String(t).split(/\s*[;\n]\s*|\s*,\s+|\s+|,/).filter(Boolean).map(num);
  act('tab', (el) => { U.id = null; U.tab = ['cmp', 'mea'].concat(OS.evlab ? ['prv'] : []).includes(el.dataset.t) ? el.dataset.t : 'cmp'; OS.render(); top(); });
  act('sub', (el) => { U.sub = el.dataset.t === 'sheet' ? 'sheet' : 'steps'; OS.render(); top(); });
  act('kind', (el) => { U.kind = el.dataset.k; OS.render(); });
  OS.change('eff-how', (el) => { U.how = HOW[el.value] ? el.value : 'water'; OS.render(); });
  act('lab', (f) => { const label = num(val(f, 'label')), L = nums(val(f, 'lots')), nat = val(f, 'nat') === '1'; U.lab = { label: val(f, 'label'), raw: clean(val(f, 'lots'), 400), nat, r: label > 0 && L.length && L.every((v) => v != null) ? assay({ label, nat, lots: L }) : null }; OS.render(); });
  act('new', () => { const p = BLP(); U.id = p.id; U.sub = 'steps'; edit((d) => { d.items.unshift(p); }); top(); });
  act('go', (el) => { U.id = el.dataset.id || null; U.tab = 'prv'; U.sub = 'steps'; OS.render(); top(); });
  act('demo', () => { if (!OS.evlab || !OS.evstats) return; DEMO = sample(); U.id = 'demo'; U.sub = 'sheet'; OS.render(); top(); });
  act('undemo', () => { DEMO = null; U.id = null; U.tab = 'prv'; OS.render(); top(); });
  act('what', (f) => mine((p) => { Object.assign(p, shapeP({ ...p, name: val(f, 'name'), maker: val(f, 'maker'), kind: val(f, 'kind'), form: val(f, 'form'), serve: val(f, 'serve'), claim: val(f, 'claim') })); }));
  act('ing', (f) => { const label = num(val(f, 'label')), n = clean(val(f, 'n'), 50); if (!n || !(label > 0)) { OS.toast('Type the label amount as a number.'); return; } mine((p) => { p.ing.push({ id: uid(), n, label, u: clean(val(f, 'u'), 12), nat: val(f, 'nat') === '1', lots: [] }); }, 'Added'); });
  act('ingx', (el) => mine((p) => { p.ing = p.ing.filter((x) => x.id !== el.dataset.i); }, 'Removed'));
  act('lot', (f) => { const L = nums(val(f, 'lots')); if (!L.length || L.some((v) => v == null)) { OS.toast('Type the results as numbers, with a comma between them.'); return; } mine((p) => { const x = p.ing.find((q) => q.id === val(f, 'i')); if (!x) return false; x.lots = x.lots.concat(L).slice(0, 60); return true; }, 'Added'); });
  act('lotx', (el) => { if (window.confirm('Clear these lab results?')) mine((p) => { const x = p.ing.find((q) => q.id === el.dataset.i); if (x) x.lots = []; }, 'Cleared'); });
  act('clean', (f) => mine((p) => { p.cl = { metal: on(f, 'metal'), germ: on(f, 'germ'), iso: on(f, 'iso'), sport: on(f, 'sport'), lab: clean(val(f, 'lab'), 70), d: isDay(val(f, 'd')) && val(f, 'd') <= today() ? val(f, 'd') : '' }; }));
  act('per', (f) => mine((p) => { p.per = { eth: on(f, 'eth'), path: on(f, 'path') }; }));
  act('safe', (f) => mine((p) => { p.safe = { t: text(val(f, 't'), 500), rev: on(f, 'rev') }; }));
  act('same', (f) => mine((p) => { p.same = on(f, 'same'); }));
  act('test', (f) => mine((p) => { p.study = clean(val(f, 'study'), 40); p.blind = on(f, 'blind'); p.fund = clean(val(f, 'fund'), 120); }));
  act('rep', (f) => { const ref = link(val(f, 'ref').trim()); if (on(f, 'ok') && !ref) { OS.toast('Add a link to the published study, starting with https://.'); return; } mine((p) => { p.rep = { ok: on(f, 'ok'), ref }; }); });
  act('del', () => { if (!window.confirm('Delete this product file? This can’t be undone.')) return; const id = U.id; U.id = null; edit((d) => { d.items = d.items.filter((x) => x.id !== id); }, 'Deleted'); top(); });
  const cur = () => read().items.find((x) => x.id === U.id);
  act('word', () => { const p = cur(); if (p && OS.office) OS.office.save(`efficacy-facts-${today()}.docx`, OS.office.docx(blocks(p), `Efficacy facts: ${p.name}`)); });
  act('copy', async () => { const p = cur(); if (!p) return; try { await navigator.clipboard.writeText(plain(blocks(p))); OS.toast('Copied'); } catch { OS.toast('Couldn’t copy here.'); } });
  act('print', () => { document.body.classList.add('ptb-print'); const off = () => { document.body.classList.remove('ptb-print'); window.removeEventListener('afterprint', off); }; window.addEventListener('afterprint', off); window.print(); });

  OS.efficacy = { read, shape, shapeP, EV, KINDS, benefit, verdict, score, assay, steps, ready, sheet, blocks, plain, sample, DISEASE, demoOn: () => !!DEMO, status() { const n = DEMO ? 0 : read().items.length; return [n ? n1(n, 'product file') : 'What works, in one format', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BARCODE READER: reads the barcodes on food, drinks, supplements and medicines from a camera or a photo ═══
   Reads EAN-13, UPC-A, EAN-8 and UPC-E with Myo's own code, so it works on iPhone and Android, where the browser's own
   reader is often missing, and with no connection. Pictures stay in memory and are never stored or sent.
   How: takes lines across the picture (and down it, for sideways codes), finds the light and dark bars against their
   surroundings, measures them between pixels, and matches each group of bars to a digit. A code counts only when its
   check digit is right and more than one line agrees.
   OS.barcode: decode(gray, w, h) → { code, type, votes } or null · fromImage(source) · watch(video, found) → stop() */
(function () {
  'use strict';
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map((p) => [...p].map(Number)), G = L.map((p) => p.slice().reverse());
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'], EPAR = ['GGGLLL', 'GGLGLL', 'GGLLGL', 'GGLLLG', 'GLGGLL', 'GLLGGL', 'GLLLGG', 'GLGLGL', 'GLGLLG', 'GLLGLG'];
  function valid(c) { if (!/^(\d{8}|\d{12,14})$/.test(c)) return false; let s = 0; for (let i = c.length - 2, w = 3; i >= 0; i--, w = 4 - w) s += +c[i] * w; return (10 - (s % 10)) % 10 === +c[c.length - 1]; }
  // a short UPC-E code written out in full
  function fromE(d, sys, chk) { const l = +d[5], m = l < 3 ? `${d.slice(0, 2)}${l}0000${d.slice(2, 5)}` : l === 3 ? `${d.slice(0, 3)}00000${d.slice(3, 5)}` : l === 4 ? `${d.slice(0, 4)}00000${d[4]}` : `${d.slice(0, 5)}0000${l}`; return `${sys}${m}${chk}`; }

  // one line of brightness → the widths of its bars and gaps, first one light
  function runs(a, n, win, bias) {
    const S = new Float64Array(n + 1); for (let i = 0; i < n; i++) S[i + 1] = S[i] + a[i]; const E = [0]; let dark = false, pd = 0;
    for (let i = 0; i < n; i++) { const lo = Math.max(0, i - win), hi = Math.min(n, i + win + 1), d = (S[hi] - S[lo]) / (hi - lo) - bias - a[i]; if (i && (d > 0) !== dark) { E.push(i - 1 + Math.min(1, Math.abs(pd) / (Math.abs(pd) + Math.abs(d) || 1)) + 0.5); dark = !dark; } else if (!i && d > 0) { E.push(0); dark = true; } pd = d; }
    E.push(n); const W = []; for (let i = 1; i < E.length; i++) W.push(E[i] - E[i - 1]); return W;
  }
  function digit(W, i, two) {
    const t = W[i] + W[i + 1] + W[i + 2] + W[i + 3]; let b = null, e1 = 9, e2 = 9; for (let s = 0; s < (two ? 2 : 1); s++) for (let d = 0; d < 10; d++) { const p = (s ? G : L)[d]; let e = 0; for (let k = 0; k < 4; k++) { const x = (W[i + k] / t) * 7 - p[k]; e += x * x; } if (e < e1) { e2 = e1; e1 = e; b = [d, s]; } else if (e < e2) e2 = e; }
    return e1 < 0.9 && e2 - e1 > 0.2 ? b : null;
  }
  const even = (W, i, n, m, tol) => { for (let k = 0; k < n; k++) if (Math.abs(W[i + k] - m) > m * tol) return false; return true; };
  function side(W, i, n, two) { let c = '', p = ''; for (let k = 0; k < n; k++) { const d = digit(W, i + k * 4, two); if (!d) return null; c += d[0]; p += d[1] ? 'G' : 'L'; } return [c, p]; }
  const sum = (W, i, n) => { let s = 0; for (let k = 0; k < n; k++) s += W[i + k]; return s; };
  function line(W) {
    for (let i = 1; i < W.length - 26; i += 2) {
      const m = (W[i] + W[i + 1] + W[i + 2]) / 3; if (W[i - 1] < m * 4 || !even(W, i, 3, m, 0.6)) continue;
      if (i + 59 < W.length) { const u = sum(W, i, 59) / 95; if (Math.abs(u - m) < m * 0.45 && even(W, i + 27, 5, u, 0.75) && even(W, i + 56, 3, u, 0.75) && W[i + 59] > u * 3) { const a = side(W, i + 3, 6, true), b = a && side(W, i + 32, 6, false), f = a ? PAR.indexOf(a[1]) : -1; if (b && f >= 0) { const c = `${f}${a[0]}${b[0]}`; if (valid(c)) return [c, f ? 'EAN-13' : 'UPC-A']; } } }
      if (i + 43 < W.length) { const u = sum(W, i, 43) / 67; if (Math.abs(u - m) < m * 0.45 && even(W, i + 19, 5, u, 0.7) && even(W, i + 40, 3, u, 0.7) && W[i + 43] > u * 4) { const a = side(W, i + 3, 4, false), b = a && side(W, i + 24, 4, false); if (b && valid(a[0] + b[0])) return [a[0] + b[0], 'EAN-8']; } }
      if (i + 33 < W.length) { const u = sum(W, i, 33) / 51; if (Math.abs(u - m) < m * 0.4 && even(W, i + 27, 6, u, 0.6) && W[i + 33] > u * 5) { const a = side(W, i + 3, 6, true); if (a) { const k = EPAR.indexOf(a[1]), inv = EPAR.indexOf([...a[1]].map((q) => (q === 'G' ? 'L' : 'G')).join('')), c = k >= 0 ? fromE(a[0], 0, k) : inv >= 0 ? fromE(a[0], 1, inv) : ''; if (c && valid(c)) return [`0${c}`, 'UPC-E']; } } }
    } return null;
  }
  // undoes some blur along the line
  function sharp(a, n, r) { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * 2.2 - 0.6 * (a[Math.max(0, i - r)] + a[Math.min(n - 1, i + r)]); return o; }
  function decode(g, w, h, opt = {}) {
    const V = {}, N = opt.lines || 48; let best = null; const need = opt.votes || 2, vote = (r) => { if (!r) return; const q = V[r[0]] = V[r[0]] || { code: r[0], type: r[1], votes: 0 }; q.votes++; if (!best || q.votes > best.votes) best = q; };
    for (const turn of [0, 1]) {
      const n = turn ? h : w, m = turn ? w : h, a = new Float32Array(n); if (n < 60) continue;
      for (let k = 0; k < N; k++) {
        const o = (k % 2 ? -1 : 1) * Math.ceil(k / 2), y = Math.round(m / 2 + (o * m) / (N + 2)); if (y < 3 || y >= m - 3) continue;
        for (let i = 0; i < n; i++) a[i] = turn ? (g[i * w + y - 1] + 2 * g[i * w + y] + g[i * w + y + 1]) / 4 : (g[(y - 1) * w + i] + 2 * g[y * w + i] + g[(y + 1) * w + i]) / 4;
        const b1 = sharp(a, n, 1), b2 = sharp(a, n, 2); if (!k || k % 3 === 0) { for (let i = 0; i < n; i++) { let q = 0; for (let z = -3; z <= 3; z++) q += turn ? g[i * w + y + z] : g[(y + z) * w + i]; b2[i] = q / 7; } }
        for (const [src, win, bias] of [[a, n / 24, 4], [a, n / 12, 6], [b1, n / 24, 4], [b2, n / 24, 3], [a, n / 48, 3], [b1, n / 60, 2]]) { const W = runs(src, n, Math.max(6, Math.round(win)), bias); if (W.length < 34) continue; const r = line(W) || line(W.length % 2 ? W.slice().reverse() : [n, ...W.slice().reverse()]); if (r) { vote(r); break; } }
        if (best && best.votes >= need + 1) return best;
      }
    }
    const O = Object.values(V).sort((p, q) => q.votes - p.votes); return O[0] && O[0].votes >= need && (!O[1] || O[0].votes >= O[1].votes * 2) ? O[0] : null;
  }
  function gray(src, sw, sh, max) { const k = Math.min(1, max / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return [g, w, h]; }
  function fromImage(img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; for (const m of [1200, 700, 2000]) { if (m > 1200 && Math.max(w, h) <= 1200) break; const r = decode(...gray(img, w, h, m)); if (r) return r; } return null; }
  // looks at a playing video about six times a second until it finds a code twice in a row
  function watch(video, found) {
    let on = true, last = ''; const see = () => { if (!on) return; if (video.videoWidth) { let r = null; try { r = decode(...gray(video, video.videoWidth, video.videoHeight, 960), { lines: 28 }); } catch { /* frame not ready */ } if (r) { if (r.code === last) { on = false; found(r.code, r.type); return; } last = r.code; } } setTimeout(see, 160); }; see(); return () => { on = false; };
  }
  OS.barcode = { decode, fromImage, watch, valid };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PRODUCT SCAN: point the camera at food, drinks, supplements, medicines, water strips or cleaners ═══
   Barcode · Myo's own reader (js/barcode.js), then Open Food Facts for what's in it. Only the barcode is sent
   Label   · a photo is read into words on this device (Tesseract, loaded the first time), and the member can fix them.
             Myo picks out ingredients and amounts, marketing claims, hidden blends, quality seals and batch details
   Water   · a photo of a dipped test strip beside its color chart. The member taps the pad and the chart squares; Myo
             compares the colors in the same light and reads a value, beside the US limit where there is one
   Cleaner · the same label reader for signal words, hazard codes, EPA registration and how long to leave it wet, with
             what must never be mixed
   What it says: whether there is good evidence for what's in a product (js/efficacy.js, js/enhance.js), what the label
   gets wrong, and what only a lab or a fair test can show. A picture can't measure what is inside a pill, a bottle or
   clear water, so nothing here is called tested, pure, safe or proven. Loose pills are never identified.
   Privacy: pictures stay in memory and are never stored or sent. A short list of past scans stays on this device
   (localStorage "myo-prodscan"), is in "Download my data" and goes with "Delete my data". Never sent to Myo AI. */
(function () {
  'use strict';
  const { esc, dayKey, uid } = OS;
  const KEY = 'myo-prodscan', TJ = 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/', TC = 'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.1.2', TL = 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int', SRI = 'sha384-r1ru3tcf6FhnCFR4B7pIFG+BhFF9LlFtz/P1y4pblWn3AGs9y3lBx5SKLNf4+rED';
  const clean = (v, n = 80) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), n1 = (n, w, p) => `${n} ${n === 1 ? w : p || `${w}s`}`;
  const read = () => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* first visit */ } return { log: (Array.isArray(d.log) ? d.log : []).filter((x) => x && /^\d{4}-\d{2}-\d{2}$/.test(x.d)).map((x) => ({ id: clean(x.id, 40) || uid(), d: x.d, m: MODES.some(([k]) => k === x.m) ? x.m : 'bar', n: clean(x.n, 90), t: clean(x.t, 160) })).slice(-60) }; };
  const save = (fn, msg) => { const d = read(); fn(d); try { localStorage.setItem(KEY, JSON.stringify(d)); if (msg) OS.toast(msg); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); } OS.render(); };
  const MODES = [['bar', 'Barcode'], ['label', 'Label'], ['water', 'Water strip'], ['chem', 'Cleaner or chemical']];

  /* ── what's in it → what's known about it. pattern, evidence entry (PubMed id in Efficacy standard) or Stack id ── */
  const KNOW = [
    [/\bcaffein|\bguarana|green tea extract|coffee extract/i, 'Caffeine', 29876876, 'caffeine', 'Trials used 3 to 6 mg for each kg of body weight.'], [/\bcreatine/i, 'Creatine', 35986981, 'creatine'], [/\b(whey|casein|protein (isolate|concentrate|blend)|soy protein|pea protein|\bprotein\b)/i, 'Protein', 28698222, 'protein', 'Extra protein helped people who train, and only up to a daily total.'],
    [/\bvitamin d\b|\bvitamin d3\b|cholecalciferol/i, 'Vitamin D', 35939577, 'vitd', 'The trial gave 2,000 IU a day to people not chosen for low vitamin D.'], [/\bfolic acid|\bfolate|methylfolate/i, 'Folic acid', 26662928], [/\biron\b(?! man)|ferrous|ferric/i, 'Iron', 29626044, 'iron'], [/\b(sodium|salt)\b/i, 'Salt', 23558162, 'sodium', 'That trial was about eating less of it.'], [/\bfib(er|re)\b|psyllium|inulin/i, 'Fiber', 30638909],
    [/\bacetaminophen|\bparacetamol/i, 'Acetaminophen', 30801133], [/semaglutide/i, 'Semaglutide', 33567185], [/\b\w+vastatin\b/i, 'Statin', 21067804], [/testosterone|androst\w+|\bsarms?\b|ostarine|ligandrol|\brad-?140\b|trenbolone|nandrolone|stanozolol|oxandrolone/i, 'Anabolic drug', 8637535],
    [/beta[- ]?alanine/i, 'Beta-alanine', null, 'betaala'], [/sodium bicarbonate/i, 'Sodium bicarbonate', null, 'bicarb'], [/beet ?root|\bnitrate/i, 'Nitrate from beetroot', null, 'nitrate'], [/omega[- ]?3|fish oil|\bepa\b|\bdha\b/i, 'Omega-3', null, 'omega3'], [/collagen/i, 'Collagen', null, 'collagen'], [/magnesium/i, 'Magnesium', null, 'mg'], [/tart cherry/i, 'Tart cherry', null, 'cherry'], [/citrulline/i, 'Citrulline', null, 'citrulline'], [/ashwagandha/i, 'Ashwagandha', null, 'ashwa'], [/\bbcaas?\b|branched[- ]chain/i, 'BCAAs', null, 'bcaa'], [/olive oil/i, 'Olive oil, as part of a Mediterranean diet', 29897866]
  ];
  const GR = { A: 'Strong evidence', B: 'Good evidence', C: 'Mixed evidence', D: 'Not worth it' };
  function known(text) {
    const out = []; KNOW.forEach(([re, n, id, st, note]) => { if (!re.test(text)) return; const e = id && OS.efficacy ? OS.efficacy.EV.find((x) => x.id === id) : null, s = st && OS.stack ? OS.stack.SUPPS.find((x) => x.id === st) : null; if (!e && !s) return; out.push({ n, v: e ? OS.efficacy.verdict(e)[0] : GR[s.grade], what: e ? `${e.o}: ${e.s.charAt(0).toLowerCase()}${e.s.slice(1)}.` : s.does, note: note || (e ? e.h : ''), url: e ? `https://pubmed.ncbi.nlm.nih.gov/${e.id}/` : '', src: e ? e.src : '' }); }); return out;
  }

  /* ── reading a label ── */
  const casOk = (c) => { const m = /^(\d{2,7})-(\d{2})-(\d)$/.exec(c); if (!m) return false; const s = [...(m[1] + m[2])].reverse().reduce((a, x, i) => a + x * (i + 1), 0); return s % 10 === +m[3]; };
  const SEAL = [[/nsf[\s-]*(certified)?/i, 'NSF', 'https://www.nsfsport.com/certified-products/'], [/\busp\b[\s-]*(verified)?/i, 'USP', 'https://www.quality-supplements.org/usp_verified_products'], [/informed[\s-]*(sport|choice)/i, 'Informed Sport', 'https://sport.wetestyoutrust.com/supplement-search']];
  const HC = { H224: 'Extremely flammable', H225: 'Highly flammable', H226: 'Flammable', H290: 'Can corrode metal', H301: 'Toxic if swallowed', H302: 'Harmful if swallowed', H304: 'Can be fatal if swallowed and enters the airways', H311: 'Toxic on skin', H314: 'Causes severe skin burns and eye damage', H315: 'Irritates skin', H317: 'Can cause a skin allergy', H318: 'Causes serious eye damage', H319: 'Irritates eyes', H331: 'Toxic if breathed in', H332: 'Harmful if breathed in', H334: 'Can cause asthma or breathing trouble', H335: 'Irritates the airways', H336: 'Can cause drowsiness', H340: 'Can cause genetic defects', H350: 'Can cause cancer', H351: 'Suspected of causing cancer', H360: 'Can harm fertility or an unborn child', H372: 'Damages organs with long use', H400: 'Very toxic to water life', H410: 'Very toxic to water life, for a long time' };
  const HYPE = /\b(clinically (proven|tested)|doctor (recommended|approved)|guaranteed|miracle|detox\w*|cleanse|boosts? (your )?(metabolism|immun\w+)|burns? fat|fat burner|anti-?aging|no side effects|100% (safe|natural)|instant results)\b/ig;
  function parse(raw) {
    const t = String(raw || '').replace(/[|]/g, 'l').replace(/\u00b5/g, 'µ'), L = t.split(/\r?\n/).map((x) => x.trim()).filter(Boolean), one = L.join(' ');
    const kind = /drug facts|\brx only\b|\bndc\b|active ingredient/i.test(one) && !/disinfect|epa reg/i.test(one) ? 'med' : /supplement facts/i.test(one) ? 'supp' : /nutrition facts/i.test(one) ? 'food' : /epa reg|disinfect|\bdanger\b|\bwarning\b|keep out of reach|\bcas\b/i.test(one) ? 'chem' : '';
    const amt = []; L.forEach((l) => { for (const m of l.matchAll(/([A-Za-z][A-Za-z0-9 ,()'’&+\-/]{2,48}?)[\s.:]*?(\d[\d,]*(?:\.\d+)?)\s*(mcg|µg|ug|mg|g|iu|ml|cfu)\b(?:[^%\d]{0,14}(\d{1,5})\s*%)?/gi)) { const n = clean(m[1].replace(/^(and|with|contains|from)\s+/i, '').replace(/[\s,(\-]+$/, ''), 50), v = +m[2].replace(/,/g, ''); if ((n.match(/[A-Za-z]/g) || []).length > 2 && v > 0 && !/^(serving|servings?|per|net|size|about|total calories|weighs?|contents?)\b/i.test(n) && !/net wt|serving size/i.test(n)) amt.push({ n, v, u: m[3].toLowerCase().replace('µg', 'mcg').replace('ug', 'mcg'), dv: m[4] ? +m[4] : null }); } });
    const dis = OS.efficacy ? [...new Set(L.filter((l) => !/not intended to|not been evaluated|consult|ask a doctor|do not use|if you have|warning/i.test(l)).flatMap((l) => { const m = /\b(cures?|treats?|prevents?|heals?|reverses?)\b[^.]{0,40}/i.exec(l); return m && OS.efficacy.DISEASE.test(m[0].replace(/^(\w+)/, '')) ? [clean(m[0], 60)] : []; }))] : [];
    const reg = /epa\s*reg(?:istration)?\.?\s*(?:no|number|#)?\.?\s*:?\s*(\d{1,6}-\d{1,5}(?:-\d{1,6})?)/i.exec(one), time = /(?:remain|stay|keep|leave|contact time|let stand)[^.]{0,40}?(\d{1,2})\s*(seconds?|minutes?|mins?)\b/i.exec(one), lot = /\b(?:lot|batch)\s*(?:no|#)?\.?\s*:?\s*([A-Z0-9-]{3,16})/i.exec(one), exp = /\b(?:exp(?:iry|ires|\.)?|best (?:by|before)|use by)\s*(?:date)?\s*:?\s*([0-9A-Z][0-9A-Z /.\-]{3,14})/i.exec(one), ndc = /\bndc\s*:?\s*(\d{4,5}-\d{3,4}-\d{1,2})/i.exec(one);
    return { kind, lines: L.length, amt: amt.slice(0, 40), hype: [...new Set((one.match(HYPE) || []).map((x) => x.toLowerCase()))].slice(0, 8), dis: dis.slice(0, 5), blend: /proprietary|matrix|complex blend|\bblend\b/i.test(one) && !/protein blend\b(?!.*proprietary)/i.test(one), seals: SEAL.filter(([re]) => re.test(one)).map(([, n, u]) => [n, u]), disc: /not been evaluated by the food/i.test(one), signal: /\bdanger\b/i.test(one) ? 'Danger' : /\bwarning\b/i.test(one) ? 'Warning' : /\bcaution\b/i.test(one) ? 'Caution' : '', h: [...new Set((one.match(/\bH[234]\d{2}\b/g) || []))].filter((x) => HC[x]).map((x) => [x, HC[x]]), cas: [...new Set((one.match(/\b\d{2,7}-\d{2}-\d\b/g) || []).filter(casOk))], reg: reg ? reg[1] : '', time: time ? `${time[1]} ${/^s/i.test(time[2]) ? 'seconds' : 'minutes'}` : '', lot: lot ? lot[1] : '', exp: exp ? clean(exp[1], 16) : '', ndc: ndc ? ndc[1] : '',
      bleach: /hypochlorite|\bbleach\b|chlorine/i.test(one), amm: /ammonia|ammonium hydroxide/i.test(one), acid: /hydrochloric|muriatic|phosphoric|sulfamic|citric acid|acetic acid|vinegar|lactic acid|oxalic|sulfuric/i.test(one), perox: /hydrogen peroxide|peracetic|peroxyacetic/i.test(one), quat: /ammonium chlorides?/i.test(one), lye: /sodium hydroxide|potassium hydroxide|\blye\b/i.test(one), alc: /isopropyl|ethanol|ethyl alcohol/i.test(one) };
  }

  /* ── colors: how different two look (CIE Lab), and where a pad falls between chart squares ── */
  function lab([r, g, b]) { const f = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; }, R = f(r), G = f(g), B = f(b), h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116), x = h((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), y = h(0.2126 * R + 0.7152 * G + 0.0722 * B), z = h((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; }
  // chart: [[value, [r,g,b]], …] in order. → { v, off, lo, hi }: off is how far the pad is from the chart's own colors
  function place(pad, chart) { const P = lab(pad), C = chart.map(([v, c]) => [v, lab(c)]); let b = null; for (let i = 0; i < C.length - 1; i++) { const [v1, a] = C[i], [v2, c] = C[i + 1], d = c.map((x, k) => x - a[k]), len = d.reduce((s, x) => s + x * x, 0) || 1, t = Math.max(0, Math.min(1, d.reduce((s, x, k) => s + x * (P[k] - a[k]), 0) / len)), off = Math.sqrt(P.reduce((s, x, k) => s + (x - a[k] - t * d[k]) ** 2, 0)); if (!b || off < b.off) b = { v: v1 + t * (v2 - v1), off, lo: Math.min(v1, v2), hi: Math.max(v1, v2), step: Math.sqrt(len) }; } return b; }
  const TEST = {
    ph: ['pH', '', [6.2, 6.8, 7.2, 7.8, 8.4], [6.5, 8.5], 'US guideline for taste and pipes, 6.5 to 8.5'], cl: ['Free chlorine', 'mg/L', [0, 0.5, 1, 3, 5, 10], [0, 4], 'US limit in tap water, 4 mg/L'], no3: ['Nitrate, as nitrogen', 'mg/L', [0, 2, 5, 10, 20, 50], [0, 10], 'US limit, 10 mg/L as nitrogen. Dangerous for babies under six months above that'], no2: ['Nitrite, as nitrogen', 'mg/L', [0, 0.15, 0.3, 1, 1.5, 3], [0, 1], 'US limit, 1 mg/L as nitrogen'], fe: ['Iron', 'mg/L', [0, 0.3, 0.5, 1, 3, 5], [0, 0.3], 'US guideline for taste and stains, 0.3 mg/L'], hard: ['Hardness', 'mg/L', [0, 25, 50, 120, 250, 425], null, 'No US limit. It affects taste, soap and pipes'], other: ['Something else', '', [0, 1, 2, 3, 4], null, '']
  };

  /* ── state ── */
  const U = { m: 'bar', cam: false, err: '', busy: '', prod: null, code: '', txt: '', res: null, img: null, tk: 'ph', vals: '', pts: [] };
  let stopCam = null, worker = null;
  const end = () => { if (stopCam) stopCam(); stopCam = null; U.cam = false; }, redraw = () => { if (OS.current === 'prodscan') OS.render(); };
  const reset = () => { end(); U.err = ''; U.busy = ''; U.prod = null; U.res = null; U.txt = ''; U.pts = []; if (U.img && U.img.url) URL.revokeObjectURL(U.img.url); U.img = null; };
  async function lookup(code) {
    const c = String(code || '').replace(/\D/g, ''); U.prod = null; U.err = ''; U.code = c; if (!OS.barcode.valid(c)) { U.err = 'That number doesn’t check out. Look at the digits under the bars.'; redraw(); return; } U.busy = 'Looking it up…'; redraw();
    try { const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,brands,ingredients_text_en,ingredients_text,additives_tags,nova_group,labels,quantity`), j = await r.json(); if (!j || j.status !== 1 || !j.product) throw new Error('none'); const p = j.product; U.prod = { code: c, name: clean(p.product_name, 90) || 'Unnamed product', brand: clean(Array.isArray(p.brands) ? p.brands.join(', ') : p.brands, 60), ing: clean(p.ingredients_text_en || p.ingredients_text, 2500), add: (p.additives_tags || []).map((x) => String(x).replace(/^en:/, '').toUpperCase()).filter((x) => /^E\d/.test(x)).slice(0, 24), nova: p.nova_group === 4 }; } catch (e) { U.err = e.message === 'none' ? `Read ${c}, but it isn’t in Open Food Facts. Photograph the label instead.` : 'Couldn’t reach Open Food Facts. Check your connection, or photograph the label instead.'; }
    U.busy = ''; redraw();
  }
  const script = () => new Promise((ok, no) => { if (window.Tesseract) return ok(); const s = document.createElement('script'); s.src = `${TJ}tesseract.min.js`; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('net')); document.head.append(s); });
  // gray, stretched so print stands out, at a size the reader likes
  function prep(img) { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(2.5, 1900 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); const D = x.getImageData(0, 0, c.width, c.height), d = D.data, H = new Uint32Array(256); for (let i = 0; i < d.length; i += 4) { const v = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; d[i] = v; H[v]++; } const n = d.length / 4; let lo = 0, hi = 255, s = 0; while (s < n * 0.02) s += H[lo++]; s = 0; while (s < n * 0.02) s += H[hi--]; const q = 255 / Math.max(30, hi - lo); for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (d[i] - lo) * q)); x.putImageData(D, 0, 0); return c; }
  async function words(img) { await script(); if (!worker) worker = await window.Tesseract.createWorker('eng', 1, { workerPath: `${TJ}worker.min.js`, corePath: TC, langPath: TL }); const r = await worker.recognize(prep(img)); return { t: r.data.text, c: r.data.confidence }; }
  const load = (file) => new Promise((ok, no) => { if (!file || !/^image\//.test(file.type) || file.size > 4e7) return no(new Error('That isn’t a picture Myo can open.')); const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('That picture wouldn’t open. Try another one.')); i.src = URL.createObjectURL(file); });

  /* ── screens ── */
  const btn = (a, l, d = '', c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="psc-${a}" ${d}>${l}</button>`, card = (h, b) => `<section class="card"><div class="card-h"><h2>${h}</h2></div>${b}</section>`, ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="sr"> (opens a new tab)</span></a>`;
  const pic = (l, cls = 'btn') => `<label class="${cls}">${l}<input class="sr" type="file" accept="image/*" capture="environment" data-change="psc-photo"></label><label class="btn ghost sm">Choose a picture<input class="sr" type="file" accept="image/*" data-change="psc-photo"></label>`;

  const status = () => `${U.busy ? `<p class="small" role="status">${esc(U.busy)}</p>` : ''}${U.err ? `<p class="small" role="alert">${esc(U.err)}</p>` : ''}`;
  const LIMIT = `<div class="psc-3"><div><b>Is there evidence for what’s in it?</b><p class="small">Yes, Myo can check that. See below.</p></div><div><b>Does it hold what the label says?</b><p class="small">A picture can’t show that. A lab test can.</p></div><div><b>Is this product proven to work?</b><p class="small">Only if this exact product won a fair test. Ask the maker for it.</p></div></div>`;
  function evidence(text) { const K = known(text); return card('What’s known about what’s in it', `${K.length ? `<ul class="ptb-todo">${K.map((k) => `<li><span><b>${esc(k.n)}</b> <span class="chip">${esc(k.v)}</span><small>${esc(k.what)}${k.note ? ` ${esc(k.note)}` : ''}</small>${k.url ? `<small>${ext(k.url, k.src)}</small>` : ''}</span></li>`).join('')}</ul><p class="fine">This is about the ingredient, in the amounts the studies used. It says nothing about this brand.${OS.views.efficacy ? ' <a href="#efficacy">See every result in one format</a>.' : ''}</p>` : '<p>None of the ingredients Myo recognizes has an entry yet. That doesn’t mean it works or doesn’t.</p>'}`); }
  function barView() {
    const p = U.prod; return `${card('Scan a barcode', `${U.cam ? '<video id="psc-v" class="fd-video" muted playsinline aria-label="Camera view"></video><p class="small">Hold the bars steady and fill most of the picture.</p>' : ''}<div class="row">${U.cam ? btn('cam', 'Stop the camera') : btn('cam', 'Use the camera', '', '')}${pic('Take a photo', 'btn ghost sm')}</div>${status()}<form data-submit="psc-code" class="ptb-form row"><label class="field"><span>Or type the number under the bars</span><input name="c" inputmode="numeric" maxlength="14" value="${esc(U.code)}"></label><button class="btn ghost sm">Look up</button></form><p class="fine">Only the barcode is sent, to ${ext('https://world.openfoodfacts.org', 'Open Food Facts')}, an open database people fill in. Pictures never leave your device.</p>`)}
      ${p ? `${card(esc(p.name), `<p class="small">${esc([p.brand, `barcode ${p.code}`].filter(Boolean).join(' · '))}. Check this matches what’s in your hand.</p>${LIMIT}${p.nova ? '<p class="small">Listed as ultra-processed.</p>' : ''}${p.add.length ? `<p class="small"><b>Additives listed:</b> ${p.add.map(esc).join(', ')}</p>` : ''}${p.ing ? `<details><summary>Ingredients</summary><p class="small">${esc(p.ing)}</p></details>` : '<p class="small">No ingredients are listed. Photograph the label for a fuller answer.</p>'}<div class="row">${btn('keep', 'Save to my scans')}${btn('tolabel', 'Scan the label')}</div>`)}${p.ing ? evidence(`${p.name} ${p.ing}`) : ''}` : ''}`;
  }
  function labelView(chem) {
    const r = U.res; return `${card(chem ? 'Scan a cleaner or chemical' : 'Scan a label', `<p class="small">${chem ? 'Photograph the front, then the back label with the small print.' : 'Photograph the facts panel: flat, well lit, filling the picture. Not for loose pills, which Myo never identifies.'}</p><div class="row">${pic('Take a photo')}</div>${status()}<form data-submit="psc-text" class="ptb-form"><label class="field"><span>What Myo read. Fix anything that’s wrong, or type it in</span><textarea name="t" rows="7" maxlength="8000">${esc(U.txt)}</textarea></label><button class="btn ${U.txt ? '' : 'ghost'}">Check it</button></form><p class="fine">The words are read on your device. The first time, Myo downloads the reader, about 7 MB.</p>`)}${r ? (chem || r.kind === 'chem' ? chemOut(r) : labelOut(r)) : ''}`;
  }
  function labelOut(r) {
    const bad = [r.dis.length && ['It makes a disease claim', `${r.dis.map((x) => `“${x}”`).join(', ')}. Foods and supplements can’t legally claim that in the US.`], r.hype.length && ['It uses marketing words', `${r.hype.map((x) => `“${x}”`).join(', ')}. Ask which study shows it.`], r.blend && ['Amounts may be hidden', 'A “blend” or “complex” can hide how much of each ingredient you get.'], r.amt.some((a) => a.dv > 300 && !/b-?12|cobalamin|b-?6|thiamin|riboflavin|biotin|vitamin c|ascorb/i.test(a.n)) && ['A large amount', `${r.amt.filter((a) => a.dv > 300).map((a) => `${a.n}, ${a.dv}% of the daily value`).join('; ')}. Ask a pharmacist whether that suits you.`]].filter(Boolean);
    return `${card('What this scan can tell you', LIMIT)}${r.kind === 'med' ? `<p class="banner"><strong>This looks like a medicine.</strong> Follow its label and your pharmacist, not this page. ${ext('https://dailymed.nlm.nih.gov/dailymed/', 'Official medicine labels')} are free to look up.</p>` : ''}
      ${evidence(U.txt)}${card('What’s on the label', `${bad.length ? `<ul class="ptb-todo">${bad.map(([a, b]) => `<li><span><b>${a}</b><small>${esc(b)}</small></span></li>`).join('')}</ul>` : '<p class="small">No disease claims, hype words or hidden blends found in the words Myo read.</p>'}${r.amt.length ? `<h3 class="ptb-day">Amounts</h3><p class="small">Compare these with the label. A smudge can turn 34 into 4.</p><ul class="eff-c">${r.amt.map((a) => `<li><span>${esc(a.n)}</span><span>${a.v.toLocaleString('en-US')} ${a.u === 'iu' ? 'IU' : a.u}${a.dv != null ? `, ${a.dv}%` : ''}</span></li>`).join('')}</ul>` : '<p class="small">No amounts found.</p>'}${r.seals.length ? `<h3 class="ptb-day">Seals</h3><p class="small">A printed seal isn’t proof. Check the product is really listed: ${r.seals.map(([n, u]) => ext(u, n)).join(' · ')}</p>` : ''}${r.lot || r.exp ? `<p class="small">${[r.lot && `Batch ${esc(r.lot)}`, r.exp && `date ${esc(r.exp)}`].filter(Boolean).join(', ')}. Keep these if you report a problem.</p>` : ''}${btn('keep', 'Save to my scans')}`)}
      ${card('To find out more', `<ul class="evl-w"><li>Ask the maker for a recent lab report for your batch.</li>${OS.views.efficacy ? '<li>Got lab results? <a href="#efficacy">Check them against the label</a>, under Measure.</li>' : ''}<li>Ask for the study of this exact product, in this amount.</li></ul>`)}`;
  }
  function chemOut(r) {
    const mix = [(r.bleach) && 'Bleach with ammonia, vinegar, toilet or drain cleaner, or any other cleaner. It can make a poisonous gas.', r.amm && 'Ammonia with bleach. It makes a poisonous gas.', r.acid && 'Acids with bleach. It makes poisonous chlorine gas.', r.perox && 'Hydrogen peroxide with bleach, or with vinegar in the same bottle.', r.lye && 'Lye with acids, or with aluminum. It can boil or give off flammable gas.', r.alc && 'Alcohol with bleach, and keep it away from flames.'].filter(Boolean);
    return `${card('Before you use it', `${r.signal ? `<p><b>Signal word: ${r.signal}.</b>${r.signal === 'Danger' ? ' That’s the most serious level.' : ''}</p>` : '<p class="small">No signal word found. Look for Danger, Warning or Caution.</p>'}${r.h.length ? `<ul class="evl-w">${r.h.map(([c, t]) => `<li>${t} <span class="muted">(${c})</span></li>`).join('')}</ul>` : ''}<h3 class="ptb-day">Never mix</h3><ul class="evl-w">${(mix.length ? mix : ['Any two cleaners. Myo didn’t recognize the ingredients, so treat it as unsafe to mix.']).map((x) => `<li>${x}</li>`).join('')}</ul><p class="small">Swallowed, splashed or breathed in? In the US, call Poison Help at <a href="tel:18002221222">1-800-222-1222</a>. If someone collapses, has a seizure or can’t breathe, call emergency services.</p>`)}
      ${card('Does it kill germs?', `${r.reg ? `<p><b>EPA registration ${esc(r.reg)}.</b> US disinfectants must show EPA test results for each germ they name. ${ext('https://ordspub.epa.gov/ords/pesticides/f?p=PPLS:1', 'Look up that number')} to see the approved label.</p>` : '<p>No EPA registration number found. In the US, a product sold to kill germs on surfaces should have one. A plain cleaner removes dirt, and isn’t tested to kill germs.</p>'}<p class="small">${r.time ? `The label seems to say <b>${esc(r.time)}</b> wet. Check it’s for the germ you care about.` : 'Look for how long the surface must stay wet. Wiping it dry too soon is the usual reason a disinfectant fails.'}</p>${r.cas.length ? `<p class="small">CAS numbers read: ${r.cas.map(esc).join(', ')}</p>` : ''}<p class="fine">Myo read the label. It can’t tell what’s really in the bottle, so never scan, smell or test an unlabeled one.</p>${btn('keep', 'Save to my scans')}`)}`;
  }
  const vals = () => (U.vals ? U.vals.split(/[\s,;]+/).map(Number).filter((x) => Number.isFinite(x)) : TEST[U.tk][2]).slice(0, 8);
  function waterView() {
    const T = TEST[U.tk], V = vals(), n = U.pts.length, done = U.img && n >= V.length + 1, r = done ? place(U.pts[0].c, V.map((v, i) => [v, U.pts[i + 1].c])) : null, u = T[1] ? ` ${T[1]}` : ''; let out = '';
    if (r) { const bad = r.off > 14, low = r.step < 6, dp = U.tk === 'ph' ? 1 : r.v < 1 ? 2 : r.v < 10 ? 1 : 0, over = T[3] && (r.v < T[3][0] || r.v > T[3][1]); U.last = `${T[0]} about ${r.v.toFixed(dp)}${u}`; out = card('Result', bad ? '<p><b>No good match.</b> The pad’s color isn’t close to any square. Check you tapped the right ones, avoid shadows and shine, and read it at the time on the box.</p>' : `<p class="psc-v num">About ${r.v.toFixed(dp)}${esc(u)}</p><p class="small">Between the ${r.lo} and ${r.hi} squares.${low ? ' Those two squares look nearly alike, so this is a rough reading.' : ''}</p>${T[4] ? `<p>${T[4]}.${over ? ' <b>This reading is outside that.</b> Strips are rough, so confirm it with a certified lab before you act.' : T[3] ? ' This reading is within that.' : ''}</p>` : ''}${btn('keep', 'Save to my scans')}`); }
    return `${card('Scan a water test strip', `<p class="small">Dip the strip as the box says, lay it beside its color chart in daylight, and photograph both together.</p><div class="ptb-two"><label class="field"><span>What are you testing?</span><select data-change="psc-test">${Object.entries(TEST).map(([k, t]) => `<option value="${k}" ${k === U.tk ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></label><label class="field"><span>Values on your chart, in order</span><input data-change="psc-vals" value="${esc(V.join(', '))}"></label></div><p class="small">Copy the values and units from your own box. Some charts give nitrate as NO₃, which is 4.4 times higher than “as nitrogen”.</p><div class="row">${pic('Take a photo')}</div>${status()}${U.img ? `<p role="status"><b>${n === 0 ? 'Tap the wet pad on your strip.' : done ? 'All tapped.' : `Tap the chart square for ${V[n - 1]}.`}</b></p><div class="psc-i"><canvas id="psc-c" aria-label="Your photo. Tap the pad, then each chart square in order"></canvas></div><div class="row">${n ? btn('undo', 'Undo the last tap') : ''}${btn('again', 'Start again')}</div>` : ''}`)}${out}
      ${card('What a strip can’t tell you', `<p class="small">Clear water can still hold lead, arsenic, PFAS or germs, and a picture of water shows none of them. Strips are a first look. For drinking water, use a ${ext('https://www.epa.gov/dwlabcert', 'state-certified lab')}, above all for a private well, an old house or a baby’s bottle.</p><p class="fine">Limits: ${ext('https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations', 'EPA drinking water rules')}.</p>`)}`;
  }

  OS.register('prodscan', {
    title: 'Product scan', icon: 'prodscan',
    render() { const L = read().log.slice().reverse(); return `${OS.ui.head('Food, drinks, supplements, medicines, water and cleaners', 'Product scan', 'Point your camera at a product to see what’s known about what’s in it, and what a picture can’t tell you.')}<div class="cel ptb"><div class="seg kt-tabs" role="tablist" aria-label="Product scan">${MODES.map(([k, l]) => `<button role="tab" aria-selected="${U.m === k}" data-act="psc-m" data-t="${k}">${l}</button>`).join('')}</div>${U.m === 'bar' ? barView() : U.m === 'water' ? waterView() : labelView(U.m === 'chem')}${L.length ? card('My scans', `<ul class="ptb-todo">${L.slice(0, 15).map((x) => `<li><span><b>${esc(x.n)}</b><small>${esc(x.t)} · ${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}</small></span>${btn('del', 'Remove', `data-id="${esc(x.id)}" aria-label="Remove ${esc(x.n)}"`)}</li>`).join('')}</ul>`) : ''}</div>`; },
    mount(root) {
      const v = root.querySelector('#psc-v'); let st = null, stop = null, off = false;
      if (v && U.cam) navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } }).then((s) => { if (off) { s.getTracks().forEach((t) => t.stop()); return; } st = s; v.srcObject = s; v.play().catch(() => {}); stop = OS.barcode.watch(v, (c) => { U.cam = false; if (navigator.vibrate) navigator.vibrate(60); lookup(c); }); }).catch(() => { U.cam = false; U.err = 'The camera couldn’t start. Allow it in your settings, or take a photo instead.'; redraw(); });
      const c = root.querySelector('#psc-c'); if (c && U.img) {
        const I = U.img, k = Math.min(1, 1100 / Math.max(I.naturalWidth, I.naturalHeight)); c.width = Math.round(I.naturalWidth * k); c.height = Math.round(I.naturalHeight * k); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(I, 0, 0, c.width, c.height); const D = x.getImageData(0, 0, c.width, c.height); const V = vals();
        const ring = () => U.pts.forEach((p, i) => { x.lineWidth = Math.max(2, c.width / 250); x.strokeStyle = '#fff'; x.beginPath(); x.arc(p.x * c.width, p.y * c.height, c.width / 45, 0, 7); x.stroke(); x.strokeStyle = '#000'; x.beginPath(); x.arc(p.x * c.width, p.y * c.height, c.width / 45 + x.lineWidth, 0, 7); x.stroke(); x.font = `600 ${Math.max(12, c.width / 40)}px sans-serif`; x.lineWidth = 3; x.strokeText(i ? String(V[i - 1]) : 'Pad', p.x * c.width + c.width / 34, p.y * c.height); x.fillStyle = '#fff'; x.fillText(i ? String(V[i - 1]) : 'Pad', p.x * c.width + c.width / 34, p.y * c.height); }); ring();
        c.addEventListener('click', (e) => { if (U.pts.length >= V.length + 1) return; const b = c.getBoundingClientRect(), X = (e.clientX - b.left) / b.width, Y = (e.clientY - b.top) / b.height; U.pts.push({ x: X, y: Y, c: sample(D, Math.round(X * c.width), Math.round(Y * c.height), Math.max(3, Math.round(c.width / 90))) }); const m = document.getElementById('main'), y = m ? m.scrollTop : 0, wy = window.scrollY; OS.render(); if (m) m.scrollTop = y; window.scrollTo(0, wy); });
      }
      return () => { off = true; if (stop) stop(); if (st) st.getTracks().forEach((t) => t.stop()); if (location.hash.slice(1) !== 'prodscan') reset(); };
    }
  });
  // the middle color of a small patch, so a speck of glare or dirt doesn't count
  function sample(D, cx, cy, r) { const A = [[], [], []]; for (let y = Math.max(0, cy - r); y <= Math.min(D.height - 1, cy + r); y++) for (let x = Math.max(0, cx - r); x <= Math.min(D.width - 1, cx + r); x++) { const i = (y * D.width + x) * 4; for (let k = 0; k < 3; k++) A[k].push(D.data[i + k]); } return A.map((a) => a.sort((p, q) => p - q)[a.length >> 1]); }

  /* ── actions ── */
  const act = (n, f) => OS.act(`psc-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : '');
  act('m', (el) => { const m = MODES.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'bar'; reset(); U.m = m; OS.render(); });
  act('cam', () => { if (U.cam) { end(); OS.render(); return; } if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { U.err = 'This view can’t open a camera. Take a photo instead.'; OS.render(); return; } U.err = ''; U.prod = null; U.cam = true; OS.render(); });
  act('code', (f) => lookup(val(f, 'c')));
  OS.change('psc-photo', async (el) => {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return; const m = U.m; end(); U.err = ''; U.res = null; let i; try { i = await load(f); } catch (e) { U.err = e.message; redraw(); return; } if (U.m !== m) { URL.revokeObjectURL(i.src); return; }
    if (m === 'water') { if (U.img) URL.revokeObjectURL(U.img.src); U.img = i; U.pts = []; redraw(); return; }
    if (m === 'bar') { const r = OS.barcode.fromImage(i); URL.revokeObjectURL(i.src); if (r) lookup(r.code); else { U.err = 'No barcode found. Get closer, hold it flat and avoid shine, or type the number.'; redraw(); } return; }
    U.busy = 'Reading the words. The first time takes longer…'; redraw(); try { const r = await words(i); if (U.m !== m) return; U.txt = clean2(r.t); const ok = r.c >= 65; U.res = U.txt && ok ? parse(U.txt) : null; U.err = !U.txt ? 'No words found. Try a closer, brighter photo.' : !ok ? 'That was hard to read, so Myo hasn’t checked it. Take a closer, flatter photo without shine, or fix the words below and press Check it.' : ''; } catch { U.err = 'The word reader couldn’t load. Check your connection, or type the label in.'; worker = null; } finally { URL.revokeObjectURL(i.src); U.busy = ''; redraw(); }
  });
  const clean2 = (t) => String(t || '').replace(/[<>]/g, '').split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter((x) => /[A-Za-z0-9]{2}/.test(x)).join('\n').slice(0, 8000);
  act('text', (f) => { U.txt = clean2(val(f, 't')); U.err = U.txt ? '' : 'Type or photograph the label first.'; U.res = U.txt ? parse(U.txt) : null; OS.render(); });
  act('tolabel', () => { const p = U.prod; reset(); U.m = 'label'; if (p && p.ing) U.txt = `${p.name}\n${p.ing}`; OS.render(); });
  OS.change('psc-test', (el) => { U.tk = TEST[el.value] ? el.value : 'ph'; U.vals = ''; U.pts = []; OS.render(); });
  OS.change('psc-vals', (el) => { const v = el.value.split(/[\s,;]+/).filter(Boolean).map(Number); if (v.length < 2 || v.some((x) => !Number.isFinite(x)) || v.some((x, i) => i && x <= v[i - 1])) { OS.toast('Type two or more numbers, from lowest to highest.'); OS.render(); return; } U.vals = v.slice(0, 8).join(', '); U.pts = []; OS.render(); });
  act('undo', () => { U.pts.pop(); OS.render(); }); act('again', () => { U.pts = []; OS.render(); });
  act('keep', () => { const r = U.res, K = U.m === 'bar' && U.prod ? [U.prod.name, [U.prod.brand, U.prod.code].filter(Boolean).join(', ')] : U.m === 'water' ? ['Water strip', U.last || ''] : r ? [U.txt.split('\n')[0].slice(0, 80) || 'Label', U.m === 'chem' || r.kind === 'chem' ? [r.signal, r.reg && `EPA ${r.reg}`].filter(Boolean).join(', ') || 'Cleaner or chemical' : known(U.txt).map((k) => `${k.n}: ${k.v.toLowerCase()}`).slice(0, 3).join('; ') || 'Label'] : null; if (K) save((d) => { d.log.push({ id: uid(), d: dayKey(), m: U.m, n: clean(K[0], 90), t: clean(K[1], 160) }); }, 'Saved'); });
  act('del', (el) => save((d) => { d.log = d.log.filter((x) => x.id !== el.dataset.id); }, 'Removed'));

  OS.prodscan = { read, parse, known, place, lab, casOk, sample, words, TEST, state: U, status() { const n = read().log.length; return [n ? n1(n, 'scan') + ' saved' : 'Barcode, label, water strip or cleaner', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BETA WAITLIST (admins only): who is waiting, and inviting them in groups through 2027 ═══
   Reads the list through waitlist_list, which the database answers only for an admin account. Pick the next group, copy
   the addresses and the message into your own email, then mark them invited. Myo never sends email itself. Nothing is
   stored on this device. Web only. On a local copy with no account it shows made-up people so the page can be checked. */
(function () {
  'use strict';
  const { esc, dayKey } = OS;
  const DEV = { iphone: 'iPhone', android: 'Android', computer: 'Computer' }, WHO = { me: 'Themselves', coach: 'Coach or trainer', facility: 'Gym, clinic or studio', other: 'Something else' }, ST = { waiting: 'Waiting', invited: 'Invited', joined: 'Taking part' };
  // a suggested year: small groups first, larger once each one has gone well
  const PLAN = [[1, 'January to March', 40], [2, 'April to June', 100], [3, 'July to September', 250], [4, 'October to December', 500]];
  const U = { L: null, err: '', busy: false, demo: false, wave: 1, n: 40, dev: '', who: '', pick: [], q: '' };
  const HOME = 'https://merakinetics-inc.github.io/Myokinetics-OS-/', n1 = (n, w, p) => `${n.toLocaleString('en-US')} ${n === 1 ? w : p || `${w}s`}`, fd = (t) => (OS.fmtDate && t ? OS.fmtDate(String(t).slice(0, 10)) : '');
  const DEMO = () => Array.from({ length: 64 }, (_, i) => ({ id: `d${i}`, email: `person${i + 1}@example.com`, first_name: i % 3 ? `Person ${i + 1}` : null, device: ['iphone', 'android', 'iphone', 'computer'][i % 4], who: ['me', 'me', 'coach', 'me', 'facility'][i % 5], src: ['instagram', 'friend', null, 'website'][i % 4], status: i < 6 ? 'invited' : 'waiting', wave: i < 6 ? 1 : null, consent_at: new Date(Date.now() - (64 - i) * 36e5 * 7).toISOString(), leave_code: '00000000-0000-4000-8000-000000000000' }));
  async function load() { if (U.busy) return; U.busy = true; U.err = ''; if (!OS.auth || !OS.auth.user) { U.demo = true; U.L = DEMO(); } else { U.demo = false; const { data, error } = await OS.auth.rpc('waitlist_list'); if (error) { U.err = /switched on/.test(error) ? 'The waitlist isn’t switched on in the database yet.' : error; U.L = U.L || []; } else U.L = data || []; } U.busy = false; if (OS.current === 'waitlist') OS.render(); }
  // first come, first served, keeping the mix of devices the whole list has
  function choose(L, n, dev, who) {
    const W = L.filter((x) => x.status === 'waiting' && (!dev || x.device === dev) && (!who || x.who === who)).sort((a, b) => String(a.consent_at).localeCompare(String(b.consent_at))); if (n >= W.length) return W; if (dev) return W.slice(0, n);
    const ks = Object.keys(DEV), out = []; const quota = Object.fromEntries(ks.map((k) => [k, Math.floor((W.filter((x) => x.device === k).length / W.length) * n)])); W.forEach((x) => { if (quota[x.device] > 0) { quota[x.device]--; out.push(x); } }); W.forEach((x) => { if (out.length < n && !out.includes(x)) out.push(x); }); return out.sort((a, b) => String(a.consent_at).localeCompare(String(b.consent_at)));
  }
  const message = (w) => `Subject: Your Myo beta group is starting\n\nHi,\n\nYou joined the waitlist for Myo, and your group is next.\n\nStart here: ${HOME}\nOn a phone, add it to your home screen so it opens like an app.\n\nTap the Beta label beside the Myo logo. You'll find short missions, about 15 minutes a week for three weeks. Use Send feedback on the same page to tell us what's confusing, broken or useful. We read every report.\n\nMyo is a wellness tool. It doesn't diagnose or treat disease. In an emergency, call your local emergency number.\n\nDon't want this anymore? Reply LEAVE and we'll delete your details.\n\n[Your name]\nMerakinetics Inc\n[Business mailing address]\n(Beta group ${w})`;
  const btn = (a, l, x = '', c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="wtl-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`, tile = (l, v, s = '') => `<div><span>${l}</span><b class="num">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  OS.register('waitlist', {
    title: 'Beta waitlist', icon: 'beta',
    render() {
      const head = OS.ui.head('Admins', 'Beta waitlist', 'See who’s waiting and invite them in groups through 2027.'); if (!U.L) return `${head}<section class="card"><p class="muted">Loading the list…</p></section>`;
      const L = U.L, W = L.filter((x) => x.status === 'waiting'), pc = (k, v) => (W.length ? Math.round((W.filter((x) => x[k] === v).length / W.length) * 100) : 0), P = U.pick.map((id) => L.find((x) => x.id === id)).filter(Boolean), by = {}; L.forEach((x) => { const s = x.src || 'direct'; by[s] = (by[s] || 0) + 1; }); const F = U.q ? L.filter((x) => x.email.includes(U.q.toLowerCase())) : L.slice().reverse();
      return `${head}<div class="cel ptb">${U.demo ? '<div class="banner"><strong>Made-up people.</strong> Sign in with an admin account on the live site to see the real list.</div>' : ''}${U.err ? `<div class="banner" role="alert">${esc(U.err)}</div>` : ''}
        ${card('Right now', `<div class="ptb-tiles">${tile('Waiting', W.length.toLocaleString('en-US'))}${tile('Invited', L.filter((x) => x.status === 'invited').length)}${tile('Taking part', L.filter((x) => x.status === 'joined').length)}</div><p class="small">Of those waiting: ${Object.entries(DEV).map(([k, l]) => `${l} ${pc('device', k)}%`).join(', ')}. ${Object.entries(WHO).filter(([k]) => pc('who', k)).map(([k, l]) => `${l} ${pc('who', k)}%`).join(', ')}.</p><p class="small">Where they came from: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)} ${n}`).join(', ') || 'nobody yet'}.</p><div class="row">${btn('load', U.busy ? 'Loading…' : 'Refresh')}${btn('link', 'Copy the waitlist link')}${L.length ? btn('csv', 'Download CSV') : ''}</div>`)}
        ${card('The year', `<ol class="pty-s">${PLAN.map(([w, t, n]) => { const g = L.filter((x) => x.wave === w); return `<li ${w === U.wave ? 'aria-current="step"' : ''}><small>Group ${w}</small><b>${t}</b><small>Up to ${n} people</small><p class="small">${g.length ? `${g.length} invited, ${g.filter((x) => x.status === 'joined').length} taking part` : 'Not started'}</p></li>`; }).join('')}</ol><p class="small">These sizes are a suggestion. Start the next group only when no serious problem is open and people from the last one are still coming back.</p>`)}
        ${card('Invite the next people', `<form data-submit="wtl-pick" class="ptb-form row">${sel('Group', 'wave', PLAN.map(([w, t]) => [w, `Group ${w}, ${t}`]), U.wave)}<label class="field"><span>How many</span><input name="n" type="number" min="1" max="500" value="${U.n}"></label>${sel('Device', 'dev', [['', 'Any, in proportion']].concat(Object.entries(DEV)), U.dev)}${sel('Who for', 'who', [['', 'Anyone']].concat(Object.entries(WHO)), U.who)}<button class="btn sm">Pick them</button></form>
          ${P.length ? `<p><b>${n1(P.length, 'person', 'people')} picked</b>, longest waiting first: ${Object.entries(DEV).map(([k, l]) => `${l} ${P.filter((x) => x.device === k).length}`).join(', ')}.</p><ol class="small"><li>${btn('bcc', 'Copy their addresses')} and paste them into <b>BCC</b>, so nobody sees anyone else’s.</li><li>${btn('msg', 'Copy the message')} into the email. Add your name and business address, then send it yourself.</li><li>${btn('mark', `Mark all ${P.length} as invited`, '', 'sm')} once it’s sent.</li></ol><p class="fine">Most email accounts limit how many people you can write to in a day, so send larger groups over several days.</p>` : ''}`)}
        ${card('Everyone', `<form data-submit="wtl-find" class="ptb-form row"><label class="field"><span>Find an email</span><input name="q" value="${esc(U.q)}" maxlength="80"></label><button class="btn ghost sm">Find</button></form>${F.length ? `<ul class="ptb-todo">${F.slice(0, 40).map((x) => `<li><span><b>${esc(x.first_name || x.email)}</b><small>${x.first_name ? `${esc(x.email)} · ` : ''}${DEV[x.device] || ''} · ${WHO[x.who] || ''} · ${ST[x.status] || ''}${x.wave ? `, group ${x.wave}` : ''} · joined the list ${esc(fd(x.consent_at))}</small></span><span class="row">${x.status === 'invited' ? btn('joined', 'Taking part', `data-id="${esc(x.id)}"`) : ''}${btn('remove', 'Remove', `data-id="${esc(x.id)}" aria-label="Remove ${esc(x.email)}"`)}</span></li>`).join('')}</ul>${F.length > 40 ? `<p class="small muted">Showing 40 of ${F.length}. Use Find or the CSV for the rest.</p>` : ''}` : '<p class="small">Nobody here yet.</p>'}`)}</div>`;
    },
    mount() { if (!U.L) load(); }
  });
  const act = (n, f) => OS.act(`wtl-${n}`, f), copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); OS.toast(ok); } catch { OS.toast('Couldn’t copy here.'); } }, val = (f, k) => f.elements[k].value;
  async function change(fn, args, local, msg) { if (U.demo) { local(); OS.toast(`${msg} (made-up list)`); OS.render(); return; } const { error } = await OS.auth.rpc(fn, args); if (error) { OS.toast(error); return; } OS.toast(msg); U.L = null; OS.render(); load(); }
  act('load', () => { U.pick = []; load(); }); act('link', () => copy(`${HOME}waitlist.html`, 'Link copied'));
  act('pick', (f) => { U.wave = +val(f, 'wave') || 1; U.n = Math.min(500, Math.max(1, Math.round(+val(f, 'n')) || 40)); U.dev = val(f, 'dev'); U.who = val(f, 'who'); U.pick = choose(U.L || [], U.n, U.dev, U.who).map((x) => x.id); if (!U.pick.length) OS.toast('Nobody waiting matches that.'); OS.render(); });
  const picked = () => U.pick.map((id) => (U.L || []).find((x) => x.id === id)).filter(Boolean);
  act('bcc', () => copy(picked().map((x) => x.email).join(', '), 'Addresses copied. Paste them into BCC.')); act('msg', () => copy(message(U.wave), 'Message copied'));
  act('mark', () => { const ids = U.pick.slice(), w = U.wave; if (!ids.length || !window.confirm(`Mark ${n1(ids.length, 'person', 'people')} as invited to group ${w}? Do this after you’ve sent the email.`)) return; U.pick = []; change('waitlist_set', { p_ids: ids, p_status: 'invited', p_wave: w }, () => U.L.forEach((x) => { if (ids.includes(x.id)) { x.status = 'invited'; x.wave = w; } }), 'Marked as invited'); });
  act('joined', (el) => { const id = el.dataset.id; change('waitlist_set', { p_ids: [id], p_status: 'joined' }, () => { const x = U.L.find((q) => q.id === id); if (x) x.status = 'joined'; }, 'Marked as taking part'); });
  act('remove', (el) => { const id = el.dataset.id; if (window.confirm('Delete this person’s details from the waitlist? This can’t be undone.')) change('waitlist_remove', { p_id: id }, () => { U.L = U.L.filter((x) => x.id !== id); }, 'Deleted'); });
  act('find', (f) => { U.q = val(f, 'q').trim(); OS.render(); });
  const cell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(t)) t = `'${t}`; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, rows = (L) => [['email', 'first_name', 'device', 'for', 'came_from', 'status', 'group', 'joined_list', 'leave_link']].concat(L.map((x) => [x.email, x.first_name, DEV[x.device], WHO[x.who], x.src, ST[x.status], x.wave, String(x.consent_at).slice(0, 10), `${HOME}waitlist.html#leave=${x.leave_code}`]));
  act('csv', () => { if (!window.confirm('This file holds people’s emails. Keep it somewhere private and delete it when you’re done. Download it?')) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`\uFEFF${rows(U.L).map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' })); a.download = `myo-waitlist-${dayKey()}.csv`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); });
  OS.waitlist = { choose, message, rows, state: U, DEMO, load };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FIT AND REVIEWS (admins only): what the survey says about product-market fit, and the quotes people allowed ═══
   Reads answers through survey_list, which the database answers only for an admin account. Fit counts people who used Myo
   more than once in the last two weeks: the share who would be very disappointed to lose it, with the range the true figure
   is likely in (Wilson, 95%), against the common 40% rule of thumb. Under 40 answers it says to read the words, not the number.
   Then who they are, what they value, and what would win over the "somewhat disappointed". Quotes: only with permission, only
   after an admin approves each one, flagged when the words make a claim Myo can't make, always with any tie to the company.
   Nothing is stored on this device. On a local copy with no account it shows made-up answers so the page can be checked. */
(function () {
  'use strict';
  const { esc, pill, dayKey } = OS;
  const HOME = 'https://merakinetics-inc.github.io/Myokinetics-OS-/', FIT = { very: 'Very disappointed', some: 'Somewhat disappointed', not: 'Not disappointed', gone: 'Stopped using it' }, WHO = { me: 'Themselves', coach: 'Coaches and trainers', facility: 'Gyms, clinics, studios', other: 'Something else' }, USED = { none: 'Not really used', once: 'Used once', few: 'Used a few times', most: 'Used most days' };
  const TIE = { none: '', investor: 'Investor in Merakinetics', family: 'Friend or family of the team', work: 'Works or has worked with Merakinetics', free: 'Was paid or given something for free' }, QUOTE = { anon: 'As a beta member', first: 'With first name', full: 'With name and role' };
  const U = { L: null, err: '', demo: false, busy: false, tab: 'fit', q: '' }, n1 = (n, a, b) => `${n.toLocaleString('en-US')} ${n === 1 ? a : b || `${a}s`}`;
  /* ── the sums ── */
  const active = (x) => (x.used === 'few' || x.used === 'most') && x.fit !== 'gone';
  function wilson(k, n) { if (!n) return [0, 0]; const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [Math.max(0, c - h), Math.min(1, c + h)]; }
  function fit(L) { const A = L.filter(active), k = A.filter((x) => x.fit === 'very').length, [lo, hi] = wilson(k, A.length); return { n: A.length, k, p: A.length ? k / A.length : 0, lo, hi }; }
  function verdict(f) {
    if (!f.n) return 'No answers yet from people who used Myo more than once.'; if (f.n < 40) return `Only ${n1(f.n, 'answer')} so far. Around 40 are needed before the number means much, so read the words below instead.`;
    return f.lo >= 0.4 ? 'Above the 40% rule of thumb, even at the low end of the range. A strong sign of fit.' : f.hi < 0.4 ? 'Below the 40% rule of thumb, even at the high end. Fix what the “somewhat disappointed” ask for before growing.' : 'The range crosses 40%, so it’s too close to call. Keep asking.';
  }
  const STOP = new Set('the and for with that this have has had was were are but not you your they them its it’s i’m i’d into from about would could should can can’t don’t just more most much very really like also when what which who how all any one get got make makes made use used using myo app thing things some than then there their because been being out over only even still too every each day days lot feel'.split(' '));
  function words(T) { const by = new Map(); T.forEach((t) => new Set((String(t || '').toLowerCase().replace(/['’]/g, '’').match(/[a-z][a-z’-]{2,}/g) || []).filter((w) => !STOP.has(w))).forEach((w) => by.set(w, (by.get(w) || 0) + 1))); return [...by].filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12); }
  const themes = (L) => { const by = {}; L.forEach((x) => { if (x.theme) by[x.theme] = (by[x.theme] || 0) + 1; }); return Object.entries(by).sort((a, b) => b[1] - a[1]); };
  // words a company can't repeat, even when a member said them honestly
  const HEALTH = /\b(diabet\w*|cancer|depress\w*|anxiety|blood pressure|cholesterol|a1c|thyroid|medication|medicine|diagnos\w*|symptoms?|cured?|healed|treat(ed|ment|s)?|pain|arthritis|migraines?|insomnia|asthma|weight loss|lost \d+)\b/i;
  function concerns(x) { const out = []; if (HEALTH.test(x.review || '')) out.push('It mentions a health condition or result'); if (OS.consult && OS.consult.checkClaims) OS.consult.checkClaims(x.review || '').filter((f) => f.k !== 'story').forEach((f) => { if (!out.includes(f.label)) out.push(f.label); }); return out; }
  const by = (x) => (x.quote === 'anon' || !x.name ? 'Myo beta member' : x.name);
  const approved = (L) => L.filter((x) => x.pick === 'yes' && x.quote !== 'no' && x.review);
  const quotesFile = (L) => `/* Made by Myo's Fit and reviews page on ${dayKey()}. Real words from beta members who said yes, approved one by one. */\nwindow.MYO_QUOTES = ${JSON.stringify(approved(L).map((x) => ({ t: x.review, by: by(x), tie: TIE[x.tie] || '', on: String(x.at).slice(0, 10) })), null, 1).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ')};\n`;

  /* ── made-up answers for a local copy ── */
  function DEMO() {
    const B = ['One plan for the day instead of five apps', 'My sleep and training finally sit together', 'It explains blood results in plain words', 'I like the simple daily plan', 'Tracking workouts quickly between clients'], I = ['Fewer screens to start with', 'Connect my watch', 'A faster way to log meals', 'Clearer first steps', 'Connect more watches'], fitOf = ['very', 'some', 'very', 'some', 'not', 'very', 'some'];
    return Array.from({ length: 46 }, (_, i) => ({ id: `d${i}`, at: new Date(Date.now() - i * 9e6).toISOString(), used: ['few', 'most', 'few', 'once', 'most'][i % 5], fit: i % 15 === 14 ? 'gone' : fitOf[i % 7], who: ['me', 'me', 'coach', 'me', 'facility'][i % 5], person: i % 4 ? 'Someone training around a busy job' : null, benefit: B[i % 5], instead: i % 3 ? 'A notes app and a spreadsheet' : null, improve: I[i % 5], stars: [5, 4, 5, 3, 4, 2][i % 6], review: i % 3 ? 'The daily plan is short enough that I do it.' : i % 2 ? 'It cured my insomnia in a week.' : null, quote: ['anon', 'no', 'first'][i % 3], name: i % 3 === 2 ? 'Sam' : null, tie: i % 9 === 2 ? 'investor' : 'none', email: null, src: 'email', app: '2.23.0', theme: i % 5 === 0 ? 'One daily plan' : null, pick: i === 2 || i === 5 ? 'yes' : 'new' }));
  }
  async function load() { if (U.busy) return; U.busy = true; U.err = ''; if (!OS.auth || !OS.auth.user) { U.demo = true; U.L = U.L || DEMO(); } else { U.demo = false; const { data, error } = await OS.auth.rpc('survey_list'); if (error) { U.err = /switched on/.test(error) ? 'The survey isn’t switched on in the database yet.' : error; U.L = U.L || []; } else U.L = data || []; } U.busy = false; if (OS.current === 'fit') OS.render(); }
  const btn = (a, l, x = '', c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="fit-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`, tile = (l, v, s = '') => `<div><span>${l}</span><b class="num">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`, pct = (v) => `${Math.round(v * 100)}%`;
  const said = (L, k, none) => { const T = L.filter((x) => x[k]); return T.length ? `<ul class="fit-say">${T.slice(0, 12).map((x) => `<li>${esc(x[k])}<small>${WHO[x.who] || ''}${x.theme ? `. Theme: ${esc(x.theme)}` : ''}</small></li>`).join('')}</ul>${T.length > 12 ? `<p class="small">Showing 12 of ${T.length}. The CSV has them all.</p>` : ''}` : `<p class="small">${none}</p>`; };
  const common = (T) => { const W = words(T); return W.length ? `<p class="small">Words more than one person used: ${W.map(([w, n]) => `<b>${esc(w)}</b> ${n}`).join(', ')}.</p>` : ''; };
  function fitTab(L) {
    const f = fit(L), A = L.filter(active), V = A.filter((x) => x.fit === 'very'), S = A.filter((x) => x.fit === 'some'), st = L.map((x) => x.stars).filter(Boolean), TV = themes(V);
    return `${card('Would they miss it?', `<div class="ptb-tiles">${tile('Very disappointed', f.n ? pct(f.p) : 'None yet', f.n ? `${f.k} of ${f.n}. Likely ${pct(f.lo)} to ${pct(f.hi)}` : 'of people who used Myo more than once')}${tile('Answers', L.length, `${L.length - f.n} not counted for fit`)}${tile('Average review', st.length ? (st.reduce((a, b) => a + b, 0) / st.length).toFixed(1) : 'None', st.length ? `of 5, from ${n1(st.length, 'person', 'people')}` : '')}${tile('Stopped using it', L.filter((x) => x.fit === 'gone').length, 'ask them why')}</div>
        <div class="fit-bar" role="img" aria-label="${Object.keys(FIT).slice(0, 3).map((k) => `${FIT[k]} ${A.filter((x) => x.fit === k).length}`).join(', ')}">${['very', 'some', 'not'].map((k) => { const n = A.filter((x) => x.fit === k).length; return n ? `<i data-k="${k}" style="flex:${n}"></i>` : ''; }).join('')}</div><p class="small fit-key">${['very', 'some', 'not'].map((k) => `<span><i data-k="${k}"></i>${FIT[k]}: ${A.filter((x) => x.fit === k).length}</span>`).join('')}</p>
        <p><b>${verdict(f)}</b></p><p class="small">40% is a rule of thumb from the marketer Sean Ellis, not a law. Only people who used Myo a few times or more in two weeks count, and friends and investors tend to be kind.</p>`)}
      ${card('Who it fits best', `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>They use it for</th><th class="r">Answers</th><th class="r">Very disappointed</th></tr></thead><tbody>${Object.keys(WHO).map((k) => { const g = fit(L.filter((x) => x.who === k)); return g.n ? `<tr><td>${WHO[k]}</td><td class="r num">${g.n}</td><td class="r num">${pct(g.p)}${g.n < 10 ? ' (too few to compare)' : ''}</td></tr>` : ''; }).join('') || '<tr><td colspan="3">No answers yet.</td></tr>'}</tbody></table></div>${common(V.map((x) => x.person))}`)}
      <div class="ptb-cols">${card('What the fans value', `<p class="small">From people who’d be very disappointed. Use their words in your marketing.</p>${TV.length ? `<p class="small">Themes you tagged: ${TV.map(([t, n]) => `<b>${esc(t)}</b> ${n}`).join(', ')}.</p>` : ''}${common(V.map((x) => x.benefit))}${said(V, 'benefit', 'Nothing yet.')}`)}
        ${card('What would win the rest over', `<p class="small">From people who’d be somewhat disappointed. Start with those who value the same thing the fans do.</p>${common(S.map((x) => x.improve))}${said(S, 'improve', 'Nothing yet.')}`)}</div>
      ${card('What they’d use instead', `${common(A.map((x) => x.instead))}${said(A, 'instead', 'Nothing yet.')}`)}`;
  }
  function ansTab(L) {
    return card('Every answer', `<p class="small">Give answers that say the same thing the same short theme, such as “One daily plan”. Themes add up on the Fit tab.</p>${L.length ? `<ul class="ctl-list">${L.slice(0, 40).map((x) => `<li><div><b>${FIT[x.fit]}</b><small>${USED[x.used]}. ${WHO[x.who]}. ${esc(OS.fmtDate(String(x.at).slice(0, 10)))}${x.src ? `. From ${esc(x.src)}` : ''}</small>${[['benefit', 'Main benefit'], ['improve', 'Fix or add'], ['person', 'Best for'], ['instead', 'Instead'], ['review', x.stars ? `Review, ${x.stars} of 5` : 'Review']].filter(([k]) => x[k]).map(([k, l]) => `<small><b>${l}:</b> ${esc(x[k])}</small>`).join('')}</div><form data-submit="fit-theme" data-id="${esc(x.id)}" class="row"><label class="field"><span>Theme</span><input name="t" maxlength="60" list="fit-th" value="${esc(x.theme || '')}"></label><button class="btn ghost sm">Save</button>${btn('del', 'Delete', `data-id="${esc(x.id)}"`)}</form></li>`).join('')}</ul><datalist id="fit-th">${themes(L).map(([t]) => `<option value="${esc(t)}">`).join('')}</datalist>${L.length > 40 ? `<p class="small">Showing the latest 40 of ${L.length}.</p>` : ''}<div class="row">${btn('csv', 'Download CSV')}</div>` : '<p>No answers yet. Share the survey link.</p>'}`);
  }
  function quoteTab(L) {
    const Q = L.filter((x) => x.quote !== 'no' && x.review), A = approved(L);
    return `${card('Quotes people allowed', `<p>Approve a quote only if you believe it’s honest and typical. Never write, reward or edit one to sound better. Approving only the nice ones is fine as long as you don’t call them “all our reviews”.</p>${Q.length ? `<ul class="ctl-list">${Q.map((x) => { const c = concerns(x); return `<li><div>“${esc(x.review)}”<small>${esc(by(x))}${TIE[x.tie] ? `. ${TIE[x.tie]}` : ''}. ${x.stars ? `${x.stars} of 5. ` : ''}${QUOTE[x.quote]}${x.email ? `. ${esc(x.email)}` : ''}</small>${c.length ? `<small class="fit-warn"><b>Don’t publish as it is:</b> ${esc(c.join('; '))}. A company is responsible for claims in quotes it repeats.</small>` : ''}</div><div class="row">${x.pick === 'yes' ? `${pill('good', 'Approved')}${btn('pick', 'Take it back', `data-id="${esc(x.id)}" data-v="new"`)}` : c.length ? pill('warn', 'Held') : btn('pick', 'Approve', `data-id="${esc(x.id)}" data-v="yes"`, 'sm')}</div></li>`; }).join('')}</ul>` : '<p>Nobody has allowed a quote yet.</p>'}`, pill('muted', `${A.length} approved`))}
      ${card('Use them', `<p>${A.length >= 3 ? 'The start page can show these.' : `The start page shows quotes once there are three. You have ${A.length}.`} Download the file, then publish the site with it. The start page says the quotes were chosen, and shows any connection to the company.</p><div class="row">${btn('file', 'Download quotes.js', A.length ? '' : 'disabled', 'sm')}${btn('copy', 'Copy for a post or deck', A.length ? '' : 'disabled')}</div><p class="small">If someone withdraws, their quote disappears from this list. Download the file again and republish.</p>`)}`;
  }
  const TABS = [['fit', 'Fit'], ['ans', 'Answers'], ['quotes', 'Quotes']];
  OS.register('fit', {
    title: 'Fit and reviews', icon: 'beta',
    render() {
      const head = OS.ui.head('Admins', 'Fit and reviews', 'Whether people would miss Myo, who it fits, what to fix next, and the reviews they let you share.'); if (!U.L) return `${head}<section class="card"><p class="muted">Loading the answers…</p></section>`;
      return `${head}<div class="cel ptb">${U.demo ? '<div class="banner"><strong>Made-up answers.</strong> Sign in with an admin account on the live site to see the real ones.</div>' : ''}${U.err ? `<div class="banner" role="alert">${esc(U.err)}</div>` : ''}<div class="row"><div class="seg kt-tabs cel-scenes" role="tablist" aria-label="Fit and reviews">${TABS.map(([k, l]) => `<button type="button" role="tab" aria-selected="${U.tab === k}" data-act="fit-tab" data-t="${k}">${l}</button>`).join('')}</div>${btn('link', 'Copy the survey link')}${btn('load', U.busy ? 'Loading…' : 'Refresh')}</div>${{ fit: fitTab, ans: ansTab, quotes: quoteTab }[U.tab](U.L)}</div>`;
    },
    mount() { if (!U.L) load(); }
  });
  const act = (n, f) => OS.act(`fit-${n}`, f), copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); OS.toast(ok); } catch { OS.toast('Couldn’t copy here.'); } }, get = (id) => (U.L || []).find((x) => x.id === id);
  const save = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); };
  async function change(fn, args, local, msg) { if (!U.demo) { const { error } = await OS.auth.rpc(fn, args); if (error) { OS.toast(error); return; } } local(); OS.toast(U.demo ? `${msg} (made-up list)` : msg); OS.render(); }
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'fit'; OS.render(); }); act('load', () => { if (!U.demo) U.L = null; load(); }); act('link', () => copy(`${HOME}survey.html?src=email&v=${OS.VERSION}`, 'Survey link copied'));
  act('theme', (f) => { const x = get(f.dataset.id), t = f.elements.t.value.replace(/[<>]/g, ' ').trim().slice(0, 60); if (x) change('survey_mark', { p_id: x.id, p_theme: t }, () => { x.theme = t || null; }, 'Theme saved'); });
  act('pick', (el) => { const x = get(el.dataset.id), v = el.dataset.v; if (!x || (v === 'yes' && (x.quote === 'no' || !x.review || concerns(x).length))) return; change('survey_mark', { p_id: x.id, p_pick: v }, () => { x.pick = v; }, v === 'yes' ? 'Approved' : 'Taken back'); });
  act('del', (el) => { const x = get(el.dataset.id); if (x && window.confirm('Delete this person’s answers? This can’t be undone.')) change('survey_remove', { p_id: x.id }, () => { U.L = U.L.filter((y) => y !== x); }, 'Deleted'); });
  const cell = (v) => { let t = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(t)) t = `'${t}`; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, COLS = ['date', 'counts_for_fit', 'fit', 'used', 'for', 'benefit', 'best_for', 'instead', 'fix_or_add', 'stars', 'review', 'theme', 'came_from', 'version'];
  const rows = (L) => [COLS].concat(L.map((x) => [String(x.at).slice(0, 10), active(x) ? 'yes' : 'no', FIT[x.fit], USED[x.used], WHO[x.who], x.benefit, x.person, x.instead, x.improve, x.stars, x.review, x.theme, x.src, x.app]));   // no names or emails
  act('csv', () => save(`myo-fit-${dayKey()}.csv`, `\uFEFF${rows(U.L).map((r) => r.map(cell).join(',')).join('\r\n')}`, 'text/csv')); act('file', () => { if (approved(U.L).length) save('quotes.js', quotesFile(U.L), 'text/javascript'); });
  act('copy', () => copy(approved(U.L).map((x) => `“${x.review}”\n${by(x)}${TIE[x.tie] ? ` (${TIE[x.tie]})` : ''}`).join('\n\n') + '\n\nSelected comments from Myo beta members.', 'Quotes copied'));
  OS.fit = { fit, wilson, verdict, words, concerns, approved, quotesFile, rows, active, DEMO, state: U };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BRAIN STIMULATION COMPANION: for a tDCS headset the member already owns ═══
   tDCS headsets pass a weak electric current through the forehead. They are other companies' products and run from their
   own apps. Myo never controls, starts or sets one, holds no protocol and gives no settings: the "never writes to the
   brain" rule on Reach the body stays as it is.
   Is it safe   · the reasons makers and studies give for not using one. Some stop sessions here for good, the rest need a
                  clinician's OK. Thoughts of self-harm go straight to crisis help
   Sessions     · how the member felt before and after, with side effects, and when to stop. One a day at most is logged
                  without a reminder to check the device's limit
   Your weeks   · mood, stress, sleep and HRV on days with a session beside days without, from what Myo already has.
                  A link at best, and said so. Not a trial: some makers' terms, Mave's among them, forbid using the
                  device for studies or testing without written consent
   Evidence     · what trials found, in one place, and which devices FDA has approved for what
   No partnership with any maker is claimed. Names appear only so members can find their own device.
   Privacy: this device only (localStorage "myo-tdcs"), in "Download my data", removed by "Delete my data". Never sent to
   Myo AI. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, addDays, uid } = OS;
  const KEY = 'myo-tdcs', FRESH = 90, today = () => dayKey();
  const txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n), isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5), plus = (d, n) => dayKey(addDays(new Date(`${d}T12:00`), n));
  const score = (v) => { if (v === '' || v == null) return null; const n = Math.round(+v); return n >= 0 && n <= 10 ? n : null; }, n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d), pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  // [key, text, why, level]: stop = don't use it, ask = a clinician has to agree first
  const ASK = [
    ['implant', 'A pacemaker, or any electronic, metal or medical implant in or near your head or chest', 'Current could disturb it, or heat metal. Makers say not to use a headset at all.', 'stop'],
    ['young', 'You are under 18', 'Your brain is still developing, and these headsets are sold for adults.', 'stop'],
    ['told', 'A health professional told you not to use one', 'Follow their advice.', 'stop'],
    ['skin', 'Broken, sore or irritated skin where the pads go', 'Current gathers in broken skin and can burn it. Wait until it has healed.', 'stop'],
    ['seiz', 'You have had a seizure or have epilepsy', 'Changing how easily brain cells fire needs a specialist’s say.', 'ask'], ['bipolar', 'Bipolar disorder, or times of unusually high mood', 'Stimulation has been linked with switches into mania.', 'ask'],
    ['injury', 'A stroke, a brain injury, or surgery on your head or neck', 'Current can take a different path through changed tissue or bone.', 'ask'], ['preg', 'You are pregnant or might be', 'There isn’t enough research to know it’s safe.', 'ask'],
    ['care', 'You are being treated for depression, anxiety or another mental or brain condition', 'It can interact with treatment, so the person treating you should know.', 'ask']
  ];
  const FEEL = [['focus', 'Focus'], ['calm', 'Calm'], ['mood', 'Mood']], SIDE = [['tingle', 'Tingling or itching'], ['red', 'Redness that faded'], ['head', 'Headache'], ['tired', 'Tiredness'], ['dizzy', 'Dizziness or nausea'], ['burn', 'A burn, blister or lasting mark'], ['high', 'Feeling wired, sped up or needing little sleep'], ['low', 'Lower or more anxious than before']], HARD = ['burn', 'high', 'low', 'dizzy'];
  const DEV = [['', 'Choose one'], ['mave', 'Mave'], ['flow', 'Flow'], ['halo', 'Halo by Flow'], ['other', 'Another headset']];
  const EV = [
    ['Focus and thinking in healthy adults', 'Not shown', 'A 2026 review of 33 randomised trials found the effect of one session on thinking was small and could be chance. Results varied widely.', [['Yi 2026', pm(41922517)]]],
    ['Strength and power, one session', 'Early', 'The same review found gains in strength and power, though studies disagreed a lot. Where the pads go matters, and a focus headset may not be placed the same way.', [['Yi 2026', pm(41922517)]]],
    ['Depression, as a treatment', 'Small effect', 'Pooling 1,246 people from 18 trials gave a small benefit over a fake version, and larger trials found less. One 174-person trial at home found a benefit. A 2026 trial of 111 people, with brain training added, found no clear difference.', [['Razza 2026', pm(41498282)], ['Woodham 2025', pm(39433921)], ['Dechantsreiter 2026', pm(42895746)]]],
    ['Everyday stress, calm and sleep', 'Unclear', 'Small studies exist. We didn’t find a large, independent trial of a consumer headset in healthy people.', []]
  ];

  /* ── store ── */
  const blank = () => ({ v: 1, dev: '', ans: null, ansAt: null, okAt: null, log: [], pause: null });
  function shape(d) {
    const b = blank(); if (!d || typeof d !== 'object') return b; b.dev = DEV.some(([k]) => k === d.dev) ? d.dev : ''; if (d.ans && typeof d.ans === 'object' && isDay(d.ansAt)) { b.ans = Object.fromEntries(ASK.map(([k]) => [k, !!d.ans[k]])); b.ansAt = d.ansAt; b.okAt = isDay(d.okAt) ? d.okAt : null; } b.pause = d.pause && isDay(d.pause.d) ? { d: d.pause.d, k: (Array.isArray(d.pause.k) ? d.pause.k : []).filter((x) => HARD.includes(x)) } : null;
    b.log = (Array.isArray(d.log) ? d.log : []).filter((x) => x && isDay(x.d)).map((x) => ({ id: txt(x.id, 40) || uid(), d: x.d, min: Math.min(60, Math.max(1, Math.round(+x.min) || 20)), b: Object.fromEntries(FEEL.map(([k]) => [k, score(x.b && x.b[k])])), a: Object.fromEntries(FEEL.map(([k]) => [k, score(x.a && x.a[k])])), side: (Array.isArray(x.side) ? x.side : []).filter((s) => SIDE.some(([k]) => k === s)), note: txt(x.note, 160) })).slice(-1500); return b;
  }
  const read = () => { try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return blank(); } };
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return; try { localStorage.setItem(KEY, JSON.stringify(d)); if (msg) OS.toast(msg); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); } OS.render(); };
  function gate(d, on = today()) {
    const R = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(OS.state) : null; if (R && R.phase === 'recovering') return { ok: false, k: 'surgery', hit: [], t: `You’re recovering from ${R.name}. Ask your surgical team first.` };
    if (!d.ans) return { ok: false, k: 'ask', hit: [], t: 'Answer the safety questions first.' }; const hit = ASK.filter(([k]) => d.ans[k]);
    if (hit.some((h) => h[3] === 'stop')) return { ok: false, k: 'stop', hit, t: 'Don’t use a brain stimulation headset.' }; if (gap(d.ansAt, on) > FRESH) return { ok: false, k: 'old', hit, t: 'It’s been three months. Answer the safety questions again.' };
    if (d.pause) return { ok: false, k: 'pause', hit, t: `You reported ${d.pause.k.map((k) => SIDE.find((s) => s[0] === k)[1].toLowerCase()).join(' and ')} on ${fd(d.pause.d)}. Stop using the headset and talk to a clinician.` };
    if (hit.length && !d.okAt) return { ok: false, k: 'hold', hit, t: 'Check with a clinician before you use it.' }; return { ok: true, k: 'ok', hit, t: hit.length ? 'A clinician has said it’s OK for you.' : 'Nothing you ticked rules it out. Your headset’s manual has the last word.' };
  }
  // days with a session beside days without, over the last eight weeks, from the member's own daily table
  const WK = [['mood', 'Mood', '/5'], ['stress', 'Stress', '/5'], ['sleepH', 'Sleep', ' h'], ['hrv', 'HRV', ' ms']];
  function compare(d, D, on = today()) { const S = new Set(d.log.map((x) => x.d)), from = d.log.length ? d.log.reduce((a, x) => (x.d < a ? x.d : a), on) : on, st = from > plus(on, -56) ? from : plus(on, -56); return WK.map(([k, n, u]) => { const w = [], o = []; for (let t = st; t <= on; t = plus(t, 1)) { const v = D[t] && D[t][k]; if (Number.isFinite(v)) (S.has(t) ? w : o).push(v); } const m = (a) => a.reduce((x, y) => x + y, 0) / a.length; return { k, n, u, nw: w.length, no: o.length, w: w.length ? m(w) : null, o: o.length ? m(o) : null, ok: w.length >= 7 && o.length >= 7 }; }); }

  /* ── screens ── */
  const U = { tab: 'go' }, TABS = [['go', 'Sessions'], ['safe', 'Is it safe for me?'], ['weeks', 'Your weeks'], ['how', 'Evidence and rules']];
  const btn = (a, l, x = '', c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="tdc-${a}" ${x}>${l}</button>`, card = (h, b) => `<section class="card"><div class="card-h"><h2>${h}</h2></div>${b}</section>`, ext = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}<span class="sr"> (opens a new tab)</span></a>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`, rate = (l, n) => sel(l, n, [['', 'Skip']].concat(Array.from({ length: 11 }, (_, i) => [String(i), i === 0 ? '0, very low' : i === 10 ? '10, very high' : String(i)])), '');
  const HELP = '<p class="banner"><strong>Thinking about harming yourself?</strong> A headset isn’t the answer to that. In the US, call or text <a href="tel:988">988</a> any time. Elsewhere, call your local emergency number. <a href="#emergency">Emergency help</a></p>';
  function goTab(d) {
    const G = gate(d), L = d.log.slice().sort((a, b) => b.d.localeCompare(a.d)), t = L.filter((x) => x.d === today()).length;
    const main = G.ok ? card('Log a session', `<p class="small">${esc(G.t)} Run the session from the headset’s own app, then fill this in.</p>${t ? '<p class="small"><b>You’ve already logged one today.</b> Check your headset’s daily limit before doing more. More isn’t shown to be better.</p>' : ''}<form data-submit="tdc-log" class="ptb-form"><div class="ptb-two"><label class="field"><span>Date</span><input name="d" type="date" value="${today()}" max="${today()}" required></label><label class="field"><span>Minutes</span><input name="min" type="number" min="1" max="60" value="20" required></label></div><fieldset class="ptb-set"><legend>Before</legend><div class="ptb-two">${FEEL.map(([k, l]) => rate(l, `b_${k}`)).join('')}</div></fieldset><fieldset class="ptb-set"><legend>After</legend><div class="ptb-two">${FEEL.map(([k, l]) => rate(l, `a_${k}`)).join('')}</div></fieldset><fieldset class="ptb-set"><legend>Did you notice any of these?</legend><div class="ptb-pick">${SIDE.map(([k, l]) => `<label class="ptb-ck"><input type="checkbox" name="s_${k}"> ${l}</label>`).join('')}</div></fieldset><button class="btn">Save session</button></form>`) : card('Before you log a session', `<p>${esc(G.t)}</p>${G.k === 'pause' ? `<p class="small">For a burn, keep it clean and get it looked at. If you feel sped up, aren’t sleeping or feel much lower, contact your clinician today.</p>${btn('clear', 'A clinician said I can start again')}` : G.k === 'surgery' ? '' : btn('tab', G.k === 'stop' || G.k === 'hold' ? 'See why' : 'Answer the questions', 'data-t="safe"', 'sm')}`);
    return `${main}${L.length ? card('Your sessions', `<ul class="ptb-todo">${L.slice(0, 20).map((x) => `<li><span><b>${esc(fd(x.d))}</b><small>${[n1(x.min, 'minute'), ...FEEL.filter(([k]) => x.b[k] != null && x.a[k] != null).map(([k, l]) => `${l.toLowerCase()} ${x.b[k]} → ${x.a[k]}`), ...x.side.map((s) => SIDE.find((q) => q[0] === s)[1].toLowerCase())].join(' · ')}</small></span>${btn('del', 'Remove', `data-id="${esc(x.id)}" aria-label="Remove the session on ${esc(fd(x.d))}"`)}</li>`).join('')}</ul><p class="fine">Feeling better straight after can come from sitting quietly for 20 minutes, or from expecting it to work.</p>`) : ''}${HELP}`;
  }
  function safeTab(d) {
    const G = gate(d), A = d.ans || {}; return `${HELP}${card('Tick anything that’s true for you', `<form data-submit="tdc-ans" class="ptb-form">${sel('Your headset', 'dev', DEV, d.dev)}${ASK.map(([k, t]) => `<label class="ptb-ck"><input type="checkbox" name="${k}" ${A[k] ? 'checked' : ''}> <span>${t}</span></label>`).join('')}<button class="btn">${d.ans ? 'Save my answers' : 'Check'}</button></form><p class="fine">Myo asks again every three months. This list follows what makers and safety reviews say, but your own headset’s manual comes first.</p>`)}
      ${d.ans && G.hit.length ? card(G.k === 'stop' ? 'Don’t use a brain stimulation headset' : d.okAt ? 'Cleared by a clinician' : 'Check with a clinician first', `<ul class="ptb-todo">${G.hit.map(([, t, w]) => `<li><span><b>${t}</b><small>${w}</small></span></li>`).join('')}</ul>${G.k === 'stop' ? '' : d.okAt ? `<p class="small">You recorded their OK on ${esc(fd(d.okAt))}.</p>${btn('unok', 'Undo')}` : btn('ok', 'A clinician who knows about this said it’s OK', '', 'sm')}`) : d.ans ? card('Nothing you ticked rules it out', `<p class="small">Use clean skin and a fresh pad each time, never while driving, and never sharing settings meant for someone else.</p>${btn('tab', 'Go to sessions', 'data-t="go"', 'sm')}`) : ''}`;
  }
  function weeksTab(d) {
    const T = d.log.length && OS.insights ? compare(d, OS.insights.daily(OS.state)) : [], ok = T.filter((x) => x.ok), f = (v, x) => `${v.toFixed(x.k === 'hrv' ? 0 : 1)}${x.u}`;
    return `${card('Days with a session, and days without', !d.log.length ? '<p>Log some sessions first.</p>' : `${ok.length ? `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Days with and without a session"><table class="tbl compact"><thead><tr><th scope="col">Measure</th><th scope="col">With a session</th><th scope="col">Without</th></tr></thead><tbody>${ok.map((x) => `<tr><th scope="row">${x.n}</th><td class="num">${f(x.w, x)} <span class="muted small">${n1(x.nw, 'day')}</span></td><td class="num">${f(x.o, x)} <span class="muted small">${n1(x.no, 'day')}</span></td></tr>`).join('')}</tbody></table></div>` : '<p>Myo needs at least seven days of each kind, with mood, stress, sleep or HRV recorded.</p>'}<p class="small">This can’t show that the headset caused a difference. You may choose it on good days, or on bad ones. Rested, unhurried days look better whatever you do.</p>`)}${card('Why there’s no four-week test here', `<p class="small">A fair test needs a fake version you can’t tell apart, which you don’t have at home. Some makers’ terms, including Mave’s, also don’t allow their device to be used for studies or testing without written permission.</p>`)}`;
  }
  function howTab() {
    return `${card('What it is', '<p>tDCS stands for transcranial direct current stimulation. Pads on your forehead pass a weak current, about 1 to 2 milliamps, for around 20 minutes. It can make brain cells slightly more or less likely to fire. It usually tingles.</p><p class="small">Myo keeps your notes. It doesn’t connect to, control or set the headset, and it doesn’t recommend buying one.</p>')}${card('What trials found', `<ul class="ptb-todo pmf-ev">${EV.map(([n, g, t, S]) => `<li><span><b>${n}</b> <span class="chip">${g}</span><small>${t}</small>${S.length ? `<small>${S.map(([l, u]) => ext(u, l)).join(' · ')}</small>` : ''}</span></li>`).join('')}</ul><p class="fine">Sleep, exercise and talking therapy have stronger evidence for mood and stress.${OS.views.practice ? ' <a href="#practice">Try a free practice session</a>.' : ''}</p>`)}
      ${card('Safety', `<p class="small">A 2016 review of more than 33,200 sessions found no serious harm at the usual strengths (${ext(pm(27372845), 'Bikson 2016')}). Tingling, itching, redness and headache are common. Skin burns happen, mostly from dry or reused pads. Long-term daily use by healthy people hasn’t been studied well.</p>`)}
      ${card('Which ones are approved?', `<p class="small"><b>Flow:</b> approved by FDA in December 2025 for adults with moderate to severe major depression. FDA noted a moderate level of uncertainty about the benefit (${ext('https://www.accessdata.fda.gov/cdrh_docs/pdf23/P230024B.pdf', 'FDA summary')}).</p><p class="small"><b>Mave:</b> sold for general wellness. Its maker says it isn’t cleared or approved by FDA and isn’t meant to treat any condition. Its results come from its own users’ reports, with no comparison group (${ext('https://www.mavehealth.com/', 'mavehealth.com')}, read December 28, 2026).</p><p class="fine">Myo isn’t connected with either company. If a headset helps your mood, tell your clinician, and don’t stop a medicine because of it.</p>`)}`;
  }
  OS.register('tdcs', { title: 'Brain stimulation companion', icon: 'tdcs', render() { const d = read(); return `${OS.ui.head('tDCS headsets', 'Brain stimulation companion', 'If you own a brain stimulation headset such as Mave: check it’s safe for you, note how each session goes, and see what the evidence says.')}<div class="cel ptb"><div class="seg kt-tabs" role="tablist" aria-label="Brain stimulation companion">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="tdc-tab" data-t="${k}">${l}</button>`).join('')}</div>${{ go: goTab, safe: safeTab, weeks: weeksTab, how: howTab }[U.tab](d)}</div>`; } });
  const act = (n, f) => OS.act(`tdc-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : '');
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'go'; OS.render(); });
  act('ans', (f) => { const a = Object.fromEntries(ASK.map(([k]) => [k, f.elements[k].checked])); edit((d) => { const same = d.ans && ASK.every(([k]) => !a[k] || d.ans[k]); d.ans = a; d.ansAt = today(); d.dev = val(f, 'dev'); if (!same) d.okAt = null; }, 'Saved'); });
  act('ok', () => { if (window.confirm('Has a clinician who knows about this told you it’s OK to use your headset?')) edit((d) => { d.okAt = today(); }, 'Recorded'); }); act('unok', () => edit((d) => { d.okAt = null; }, 'Removed'));
  act('clear', () => { if (window.confirm('Has a clinician looked at this and told you it’s OK to start again?')) edit((d) => { d.pause = null; }, 'Recorded'); });
  act('log', (f) => { const day = val(f, 'd'); if (!isDay(day) || day > today() || !gate(read()).ok) return; const g = (p) => Object.fromEntries(FEEL.map(([k]) => [k, score(val(f, `${p}_${k}`))])), side = SIDE.filter(([k]) => f.elements[`s_${k}`].checked).map(([k]) => k), hard = side.filter((k) => HARD.includes(k)); edit((d) => { d.log.push({ id: uid(), d: day, min: Math.min(60, Math.max(1, Math.round(+val(f, 'min')) || 20)), b: g('b'), a: g('a'), side, note: '' }); if (hard.length) d.pause = { d: day, k: hard }; }, hard.length ? 'Saved. Please read the advice above.' : 'Session saved'); });
  act('del', (el) => { if (window.confirm('Remove this session?')) edit((d) => { d.log = d.log.filter((x) => x.id !== el.dataset.id); }, 'Removed'); });
  OS.tdcs = { read, shape, gate, compare, ASK, EV, SIDE, status() { const d = read(), G = gate(d); return [d.log.length ? `${n1(d.log.length, 'session')} logged` : G.ok ? 'Ready' : 'Safety questions first', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EDUCATION: every way Myo teaches, in one place ═══
   Your learning · progress from Learn biology (s.learn: units passed, cards due for review) and, for staff, Myo Academy
   Paths         · four learning paths, each an ordered list of existing pages: for anyone, for training and movement,
                   for clinicians and staff, for organizations
   Every page    · every teaching page in this build with what it covers
   How Myo teaches · plain language, sources on the page (the PubMed count from js/citations.js), retraction checks,
                   evidence grades, and honest labels where something is a model, a simulation or not science
   Library       · free learning tools on other sites, chosen for quality and grouped by subject, each with who it suits
                   and the Myo page it goes with. Links only: Myo sends nothing to them and isn't affiliated with them.
   A hub: it adds no lessons of its own and stores nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const PATHS = [
    ['anyone', 'For anyone', 'Start with how the body works, then see it in 3D, understand your emotions and read your own results.', ['learn', 'cells', 'pathways', 'atlas', 'body', 'explorer', 'emotions', 'doctor', 'aibio', 'record']],
    ['move', 'Training and movement', 'How muscles, joints and the nervous system work, how to measure movement, and how to train well.', ['moveanat', 'exercises', 'ar', 'biomech', 'neuromotor', 'symmetry', 'techlab']],
    ['staff', 'Clinicians, coaches and staff', 'The clinical view of each system, the case-assessment process and running a facility safely.', ['doctor', 'academy', 'cases', 'ptbiz', 'facility', 'evidence']],
    ['org', 'Organizations', 'What adopting Myo takes, the standards it uses, and how programs check their own claims.', ['evlab', 'efficacy', 'adopt', 'consult', 'facility', 'governance', 'control']]
  ];
  // [name, address, what it is, who it suits, free?, the Myo page it goes with]
  const LIBRARY = [
    ['Body and anatomy', [
      ['Learn Your Biology', 'https://learnyourbiology.com/', 'Travel from the whole body down to organs, cells, DNA and atoms in 3D. Guided tours are read aloud, with plain words, a focus mode and adjustable speed for different ways of learning. By John Hockinson.', 'Anyone, students', 'Free, no sign-up', 'learn'],
      ['VisualizeBiology', 'https://visualizebiology.com/', 'Biology simulators and 3D models: cells, DNA, the heart, eye, kidney and every body system, a virtual microscope and virtual dissections.', 'Anyone, students', 'Free, no sign-up', 'learn'],
      ['OpenStax Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e', 'A full peer-reviewed anatomy and physiology textbook, free to read online or download.', 'Students', 'Free', 'atlas'],
      ['Histology Guide', 'https://histologyguide.com/', 'A virtual microscope with more than 300 scanned tissue slides in 21 chapters, from the University of Minnesota.', 'Students, clinicians', 'Free, no sign-up', 'doctor'],
      ['myPhysione 3D anatomy', 'https://www.myphysione.com/anatomy', 'More than 2,100 bones, muscles, ligaments, nerves and vessels in 3D, with each muscle’s attachments and nerve supply, plus physiotherapy courses.', 'Rehab, students', 'Free learning features', 'moveanat']]],
    ['Brain and emotions', [
      ['NeuroUnknown', 'https://omnivalent.github.io/neurounknown/', 'A 3D brain atlas built from an average of many research MRI brains: 146 structures in 21 systems with MRI slices in three planes, the arteries and the cranial nerves, plus exam-style questions, a 3D lesion game, 18 conditions, how EEG and brain scans see the brain, and brain-disease genes on every chromosome. In 7 languages.', 'Students, clinicians, anyone', 'Free, no sign-up', 'explorer'],
      ['Planum Atlas', 'https://planumatlas.com/', 'A 3D brain atlas built from one real person’s MRI, so the surface, the slices and the wiring all line up. Click a region to see what published studies found there, with sources, or follow a guided tour. By Joshua Duquette. In English and French.', 'Students, researchers', 'Free, no sign-up', 'explorer'],
      ['The Folded Mind', 'https://thefoldedmind.com', 'A 3D brain atlas built from MRI templates: 79 structures, neurotransmitter pathways and the circuits linked to common conditions.', 'Anyone, students', 'Free', 'neuro'],
      ['Neurosynth', 'https://neurosynth.org/', 'Brain maps combined from more than 14,000 published fMRI studies: search a word like “pain” or “memory” and see where it shows up.', 'Students, researchers', 'Free, no sign-up', 'brainrec'],
      ['Allen Brain Map', 'https://portal.brain-map.org/', 'Atlases of gene expression, cell types and connections across the human and mouse brain.', 'Researchers', 'Free', 'explorer'],
      ['Atlas of Emotions', 'https://atlasofemotions.org/', 'Paul and Eve Ekman’s interactive map of five emotion families and how an emotional episode runs, from trigger to response.', 'Anyone', 'Free', 'emotions'],
      ['Art Emotions Map', 'https://artsexperiments.withgoogle.com/art-emotions-map/', 'Google Arts & Culture and UC Berkeley: 25 feelings that about 1,300 people reported from roughly 1,500 artworks, mapped.', 'Anyone', 'Free', 'emotions']]],
    ['Cells, molecules and medicines', [
      ['Zell-Atlas', 'https://med.nexframe.de/apps/zelle', 'A human cell in 3D that zooms from the whole cell down to single proteins, with more than 100 parts to turn one by one and a real cell seen by electron microscope. By med.nexframe (Viktor Bossert).', 'Anyone, students', 'Free · in German', 'pathways'],
      ['SciSim', 'https://scisim.org/', 'Nearly 400 interactive 3D simulations across biology, chemistry, physics and neuroscience, with quizzes and worksheets.', 'Anyone, students, teachers', 'Free', 'learn'],
      ['BioMed Explorer', 'https://biomedexplorer.org/', 'Follow 30 medicines through the body in 3D: how each is absorbed, carried, broken down and cleared.', 'Students', 'Free', 'meds'],
      ['AlphaFold Protein Structure Database', 'https://alphafold.ebi.ac.uk/', 'AI-predicted 3D structures for more than 200 million proteins, from Google DeepMind and EMBL-EBI.', 'Students, researchers', 'Free', 'aibio'],
      ['The Human Protein Atlas', 'https://www.proteinatlas.org/', 'Where each protein is made and found, organ by organ and inside the cell.', 'Students, researchers', 'Free', 'aibio'],
      ['Cellucid', 'https://www.cellucid.com/', 'A browser viewer for single-cell datasets of up to 100 million cells; files stay on your computer.', 'Researchers', 'Free, open source', 'aibio'],
      ['CZ CELLxGENE Discover', 'https://cellxgene.cziscience.com/', 'Single-cell data from human and animal tissues: look up a cell type, or see which genes a cell uses, in your browser. From the Chan Zuckerberg Initiative.', 'Students, researchers', 'Free', 'cells'],
      ['RCSB Protein Data Bank', 'https://www.rcsb.org/', '3D structures of proteins, DNA and RNA worked out by experiment, to turn and zoom in your browser. Its Molecule of the Month explains one at a time.', 'Students, researchers', 'Free, no sign-up', 'aibio']]],
    ['Chemistry, machines and making', [
      ['NOBOOK Chemistry', 'https://chemistry-en.nobook.com/console/templates/resource', 'A virtual chemistry lab with 138 school experiments you can run on screen, from preparing oxygen to electrolysis, with no real chemicals or flames.', 'Students, teachers', 'Some free, some paid', 'pathways'],
      ['Animagraffs', 'https://www.youtube.com/animagraffs', 'Jake O’Neal’s detailed 3D animations of how machines work, such as car engines, jet airliners and nuclear power stations.', 'Anyone', 'Free videos on YouTube', 'machines'],
      ['Tinkered', 'https://www.tinkered.ai/simulate', 'Learn electronics by building on a virtual breadboard and running real code on simulated Arduino, ESP32, Raspberry Pi Pico and STM32 boards. A teaching tool here: don’t use it to build something you rely on for your health.', 'Makers, students', 'Free simulator, sign-in needed to build', 'machines']]],
    ['Movement and rehab', [
      ['OpenCap', 'https://www.opencap.ai/', 'Stanford and the University of Utah: 3D motion and the forces behind it from smartphone video. Open its files in Myo’s Biomechanics lab.', 'Rehab, coaches, researchers', 'Free for research and education', 'biomech'],
      ['Physiopedia', 'https://www.physio-pedia.com/', 'More than 6,000 free pages on conditions, assessment and rehabilitation.', 'Rehab, students', 'Free pages', 'pt'],
      ['PEDro', 'https://pedro.org.au/', 'More than 60,000 physiotherapy trials, reviews and guidelines, each rated for quality.', 'Rehab, clinicians', 'Free', 'evidence'],
      ['Bein live', 'https://med.nexframe.de/apps/bein', 'A moving side view of the whole leg: bend the hip, knee and ankle with sliders or your own movement on camera, and watch the kneecap glide and the lever arms change. A teaching model, not a measuring tool. By med.nexframe.', 'Students, coaches, rehab', 'Free · English available', 'moveanat'],
      ['Zeigefinger live', 'https://med.nexframe.de/apps/finger', 'How the tendons and pulleys of a finger work together, moved by your own hand on camera. A teaching model, not a measuring tool. By med.nexframe.', 'Students, hand rehab', 'Free · in German', 'moveanat'],
      ['Studien visualisiert', 'https://med.nexframe.de/studien', 'Published trials and reviews in sport, orthopedics, heart health and medicine, each explained as one question, one answer and one picture. By med.nexframe.', 'Rehab, clinicians, students', 'Free · in German', 'evidence']]],
    ['Clinical skills', [
      ['CardioRender', 'https://cardiorender.com/', '21 heart simulators for ECGs, heart rhythms, heart ultrasound and pacemakers: block an artery and watch the heart and its ECG change together. By cardiologist Dr Dinesh Raja Palanisamy.', 'Clinicians, students', 'Free', 'heart'],
      ['Medara', 'https://medaralearning.com/', 'Practise listening to the heart and lungs, of people and dogs: place a stethoscope on a 3D chest, hear teaching sounds and take quizzes. The sounds are computer-made, not patient recordings.', 'Clinicians, students, vets', 'Some free, most paid', 'heart'],
      ['Open Sim Lab', 'https://opensimlab.com/', '256 clinical simulation scenarios across 16 specialties, from emergency medicine to oncology. No account; works offline.', 'Clinicians, students', 'Free', 'cases'],
      ['OcuLearning', 'https://www.oculearning.com/', 'A virtual eye exam, the visual pathways shown with what the patient sees, and guides to more than 200 eye conditions.', 'Clinicians, students', 'Free', 'senses'],
      ['WebPath', 'https://webpath.med.utah.edu/', 'Pathology images and tutorials from the University of Utah.', 'Students, clinicians', 'Free', 'doctor']]],
    ['Research data and models', [
      ['Frontiers', 'https://www.frontiersin.org/', 'Open-access research journals in health, neuroscience, sport and more, free to read. Quality varies from paper to paper, so judge each one on its own.', 'Students, clinicians, researchers', 'Free to read', 'evidence'],
      ['OpenNeuro', 'https://openneuro.org/', 'Brain recordings shared by research teams, including MRI, EEG and MEG, to download and study.', 'Researchers', 'Free', 'brainrec'],
      ['MedSeg', 'https://www.medseg.ai/', 'Outline organs and other structures on CT and MRI scans in your browser, by hand or with AI models. Practise on its public cases rather than uploading your own scans. Not a medical device.', 'Researchers, students', 'Free for research, some parts need sign-in', 'aibio'],
      ['Google Dataset Search', 'https://datasetsearch.research.google.com/', 'A search engine for datasets published anywhere on the web. Each one has its own terms.', 'Researchers, students', 'Free to search', 'evidence'],
      ['UCI Machine Learning Repository', 'https://archive.ics.uci.edu/', 'Hundreds of datasets for learning and testing machine learning, including well-known heart disease data. From the University of California, Irvine.', 'Students, researchers', 'Free', 'aibio'],
      ['Kaggle', 'https://www.kaggle.com/', 'Public datasets, short courses and machine-learning competitions. Anyone can upload, so check where the data came from and its licence.', 'Students, researchers', 'Free, sign-in to download', 'aibio'],
      ['Hugging Face', 'https://huggingface.co/', 'A library of AI models and datasets, many for biology and medicine. Anyone can upload, and each has its own licence. A model there isn’t checked for medical use.', 'Developers, researchers', 'Mostly free', 'aibio']]]
  ];
  /* outside tools Myo points to from its own pages (not only the Library): name, links and a line on why it helps there.
     Run by others under their own terms: Myo links to them, credits them and sends them nothing. NeuroUnknown's terms
     allow free use and linking with credit; its texts, questions, 3D models and data are for non-commercial reuse only,
     so Myo never copies or embeds them. */
  const OUTSIDE = {
    neurounknown: {
      name: 'NeuroUnknown', by: 'Built by the NeuroUnknown project', home: 'https://omnivalent.github.io/neurounknown/',
      links: [['Open the 3D brain atlas', 'https://omnivalent.github.io/neurounknown/index.html#/atlas'], ['Open NeuroUnknown', 'https://omnivalent.github.io/neurounknown/index.html#/']],
      what: 'A free 3D brain atlas and study tool, built from an average of many research MRI brains. No sign-up; it runs in your browser and keeps your scores on your device. In English, German, French, Spanish, Italian, Arabic and Chinese.',
      note: 'For learning only: NeuroUnknown says it is not a medical device and not for the care of a patient. Myo isn’t affiliated with it, doesn’t copy its content and sends it nothing.'
    }
  };
  OS.outsideCard = (id, why) => {
    const T = OUTSIDE[id]; if (!T) return '';
    return `<section class="card outside-card"><div class="card-h"><h2>Go further: ${esc(T.name)}</h2><span class="chip">Outside tool · free</span></div>
      ${why ? `<p>${esc(why)}</p>` : ''}<p class="small muted">${esc(T.what)}</p>
      <div class="row">${T.links.map(([l, u], i) => `<a class="btn ${i ? 'ghost' : ''} sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
      <p class="fine">${esc(T.by)} · <a href="${esc(T.home)}" target="_blank" rel="noopener noreferrer">${esc(T.home.replace(/^https:\/\//, '').replace(/\/$/, ''))}</a>. ${esc(T.note)}</p></section>`;
  };
  function library() {
    const go = (r) => (have(r) ? `<a class="link small" href="#${r}">With ${esc(OS.views[r].title)} →</a>` : '');
    return `<section class="card" id="edu-library"><div class="card-h"><h2>Library</h2><span class="muted small">${LIBRARY.reduce((a, [, L]) => a + L.length, 0)} tools on other sites, most of them free</span></div>
      <p class="small">Some of the best science learning on the web, chosen for quality. Each entry says what it costs. Each opens in a new tab.</p>
      ${LIBRARY.map(([sec, L]) => `<h3 class="edu-lib-h">${esc(sec)}</h3><ul class="edu-lib">${L.map(([n, url, d, who, free, r]) => `<li><a class="edu-lib-a" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)}</b> <span aria-hidden="true">↗</span></a><span class="small">${esc(d)}</span><span class="edu-lib-m"><span class="chip">${esc(who)}</span><span class="chip">${esc(free)}</span>${go(r)}</span></li>`).join('')}</ul>`).join('')}
      <p class="fine">Run by others: Myo isn’t affiliated with them, doesn’t endorse them and sends them nothing. Check each site’s own terms, especially for commercial use.</p></section>`;
  }
  const TEACH = ['biomech', 'emotions', 'learn', 'cells', 'pathways', 'atlas', 'explorer', 'doctor', 'aibio', 'moveanat', 'exercises', 'brainrec', 'brainai', 'biocompute', 'biochem', 'practice', 'mindset', 'academy', 'evidence', 'watch', 'engine', 'techlab', 'consult', 'adopt', 'lifeos', 'whole'];
  const have = (r) => !!OS.views[r] && (!OS.canSee || OS.canSee(r)) && !(OS.OMITTED || []).includes(r);
  const link = (r) => `<a href="#${r}"><span class="su-ic">${icon(OS.views[r].icon, 18)}</span><span><b>${esc(OS.views[r].title)}</b><span class="small muted block">${esc((OS.navDesc || {})[r] || '')}</span></span></a>`;

  function progress(s) {
    const L = OS.learn && OS.learn.status ? OS.learn.status(s) : null, A = OS.academy && OS.academy.status && have('academy') ? OS.academy.status() : null;
    const row = (t, st, r) => `<li><a href="#${r}"><span><b>${esc(t)}</b></span>${st ? pill(st[1], st[0]) : pill('muted', 'Not started')}</a></li>`;
    return `<section class="card"><div class="card-h"><h2>Your learning</h2></div>
      <ul class="edu-prog">${L ? row('Learn biology', L, 'learn') : ''}${OS.pathways && have('pathways') ? row('Metabolic pathways', OS.pathways.status(s), 'pathways') : ''}${have('academy') ? row('Myo Academy (staff)', A, 'academy') : ''}</ul>
      <p class="fine">Learn biology brings back every question you missed on a spaced schedule (1, 3, 7, then 21 days) until it sticks.</p></section>`;
  }

  OS.register('education', {
    title: 'Education', icon: 'learn',
    render(s) {
      const cited = (OS.CITED && OS.CITED.total) || 0, pages = OS.CITED ? Object.keys(OS.CITED.pages || {}).length : 0;
      const all = TEACH.filter(have);
      return `${OS.ui.head('Learn', 'Education', 'Everything Myo teaches, from how a cell works to running a facility safely: learning paths, your progress, and how Myo keeps what it teaches honest.')}
        <div class="grid g-2">${progress(s)}
          <section class="card"><div class="card-h"><h2>How Myo teaches</h2></div>
            <ul class="aft-list small"><li>Plain language first; the clinical terms are explained, not assumed.</li>
              <li>Sources on the page: ${cited ? `${cited} PubMed studies are cited across ${pages} pages, ` : ''}and Live learning checks them every week for retractions.</li>
              <li>Evidence is graded, so a well-tested habit and an unproven gadget never look the same.</li>
              <li>Simulations, models and self-reflection tools say what they are: a spiking-brain simulator isn’t a brain, and the design chart isn’t science.</li>
              <li>Learning is for understanding. It never replaces a clinician, and Myo never diagnoses.</li></ul></section></div>
        <section class="card"><div class="card-h"><h2>Learning paths</h2><span class="muted small">Open them in order, or jump in anywhere</span></div>
          <div class="edu-paths">${PATHS.map(([k, t, d, list]) => { const L = list.filter(have); return L.length ? `<div class="edu-path"><h3>${esc(t)}</h3><p class="small muted">${esc(d)}</p><ol class="su-tools edu-steps">${L.map((r) => `<li>${link(r)}</li>`).join('')}</ol></div>` : ''; }).join('')}</div></section>
        ${library()}
        <section class="card"><div class="card-h"><h2>Every teaching page</h2><span class="muted small">${all.length} in this version of Myo</span></div>
          <ul class="su-tools edu-all">${all.map((r) => `<li>${link(r)}</li>`).join('')}</ul></section>`;
    }
  });
  OS.education = { PATHS, TEACH, LIBRARY };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — GOVERNANCE: the rules Myo runs by, and who controls what ═══
   Your data      · where each part of the member's data is kept right now (this device or their private account), from
                    the live settings: sign-in mode, s.consent (basic details, labs), s.record.localOnly (medical history),
                    and the parts that never leave the device; download, delete and integration keys
   Access         · the member's Myo role and what each role opens; facility roles in Facility OS
   Safety rules   · the rules every page follows (no diagnosis or medicine changes, neutral pauses, the surgery pause,
                    what is held back from the public site and why)
   AI             · what Myo AI reads and when
   Evidence       · cited studies, weekly retraction checks, graded evidence, the review queue
   Accountability · version and release notes, tests before every release and a daily live check, audit logs
   A read-out of real settings and rules: it changes nothing itself and stores nothing. */
(function () {
  'use strict';
  const { esc, pill } = OS;
  const have = (r) => !!OS.views[r] && !(OS.OMITTED || []).includes(r);
  const a = (r, t) => (have(r) ? `<a href="#${r}">${esc(t)}</a>` : esc(t));

  function dataCard(s) {
    const mode = OS.Persist.mode, signed = !!(OS.auth && OS.auth.user), syncs = mode === 'cloud' || mode === 'account';
    const C = s.consent || {}, hist = !!(s.record && s.record.localOnly);
    const where = (dev) => (!syncs ? pill('muted', 'This device') : dev ? pill('good', 'This device only') : pill('muted', mode === 'account' ? 'Your Claude account' : 'Your Myo account'));
    const rows = [['Basic details', C.basics === 'device'], ['Lab results', C.labs === 'device'], ['Medical history', hist], ['Everything else you log', false]];
    return `<section class="card"><div class="card-h"><h2>Your data</h2>${pill(syncs ? 'good' : 'muted', mode === 'cloud' ? 'Signed in · syncing' : mode === 'account' ? 'Saved to your Claude account' : mode === 'device' ? 'On this device' : 'Not saved')}</div>
      <ul class="gov-rows">${rows.map(([t, dev]) => `<li><span>${esc(t)}</span>${where(dev)}</li>`).join('')}</ul>
      <p class="small">Always on this device only, never synced: photos and scans, raw DNA files, raw brain recordings (only summary numbers are kept), your design chart and birth details, your after-death wishes, your emotion log, motion files (only their summaries are kept), and Facility OS records unless your facility uses a shared account.</p>
      <ul class="aft-list small"><li>Change where each part is kept: ${a('setup', 'Get started')} or ${a('record', 'Health record')} (medical history).</li>
        <li>Download everything, restore from a file, or delete it all, including your account: ${a('profile', 'Profile › Your data rights')}.</li>
        <li>Systems you let add data (clinics, devices, facilities) use keys you create and can revoke at any time: ${a('connect', 'Integrations › API')}. They can add, never read.</li>
        <li>Usage analytics are off unless you turn them on, never include health data, and respect Do Not Track.</li></ul>
      ${signed ? '' : '<p class="fine">Signed out, nothing leaves this device unless you open Myo inside Claude, where it saves privately to your Claude account.</p>'}</section>`;
  }

  function accessCard() {
    const role = OS.roles ? OS.roles.role : 'member', L = (OS.roles && OS.roles.LABEL) || {};
    const R = [['member', 'Everything for your own health and training'], ['coach', 'Adds case assessment and Myo Academy'], ['clinician', 'A coach, plus clinical sign-off on case assessments'], ['admin', 'Everything, plus staff roles']];
    return `<section class="card"><div class="card-h"><h2>Who can do what</h2>${pill('muted', `You: ${L[role] || role}`)}</div>
      <ul class="gov-rows">${R.map(([k, d]) => `<li class="${k === role ? 'is-on' : ''}"><span><b>${esc(L[k] || k)}</b><span class="small muted block">${esc(d)}</span></span></li>`).join('')}</ul>
      <p class="small">Only admins grant roles, and every change records who made it. Pages a role can’t open stay locked, and the server checks the role again for anything sensitive.</p>
      <p class="small">In ${a('facility', 'Facility OS')}, a shared facility has owners, managers and staff. Each person signs in with their own account, nobody sees another facility’s records, and every staff change goes into an audit log.</p></section>`;
  }

  const RULES = [
    ['No diagnosis, no medicine changes', 'Myo is for wellness and performance. It never diagnoses, and never starts, stops or doses a medicine or hormone. A clinician helps with any reading or result.'],
    ['Guidance, never a seller of medicines', 'Myo gives guidance and points to marketplaces. It never sells a medicine or drug, never picks one for you and earns nothing from one. Sellers of unapproved drugs, such as SARMs and “research” peptides, are kept out.'],
    ['Pauses, not alarms', 'When a result is outside the range Myo plans around, Myo stops planning for it and says so in neutral words. It doesn’t raise urgent warnings from a number.'],
    ['Emergencies go to people', 'Readings and results point to your local emergency number for anything urgent, and the Emergency page has first-aid steps and a CPR coach.'],
    ['Surgery comes first', 'For 42 days after a surgery you record, or until your surgical team clears you, hard training is paused everywhere in Myo.'],
    ['Screen before you heat, chill or pressurise', 'Recovery technologies have a safety screen; Facility OS won’t start a session without a current one, or while a clinician’s OK is missing.'],
    ['Held back until it’s cleared', 'The live ultrasound viewer and the Doppler monitor stay off the public site until a regulatory review. X-ray Mirror stays off until its author gives permission.'],
    ['Honest labels', 'Simulations, models and self-reflection tools say what they are, and estimates from a phone camera say they’re estimates.']
  ];

  OS.register('governance', {
    title: 'Governance', icon: 'shield',
    render(s) {
      const cited = (OS.CITED && OS.CITED.total) || 0;
      return `${OS.ui.head('Trust', 'Governance', 'The rules Myo runs by and who controls what: where your data lives, who can see it, the safety rules every page follows, how AI is used, and how Myo checks itself.')}
        <div class="grid g-2">${dataCard(s)}${accessCard()}</div>
        <section class="card"><div class="card-h"><h2>Safety rules every page follows</h2></div>
          <ol class="gov-rules">${RULES.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></li>`).join('')}</ol></section>
        <div class="grid g-2"><section class="card"><div class="card-h"><h2>How AI is used</h2></div>
            <ul class="aft-list small"><li>Myo AI answers only when you ask. It gets a snapshot of summary numbers from your data, never your files, photos, scans or raw recordings.</li>
              <li>It works inside the same safety rules: no diagnosis, no medicine or hormone changes, deferring to your surgical team.</li>
              <li>Hosted Myo AI isn’t switched on for the public site yet; until it is, the coach built into Myo answers on your device. Inside Claude, Claude answers.</li>
              <li>Myo AI is graded against the same answer keys as people in ${a('academy', 'Myo Academy')}: whether it got the work right, not whether it sounded right.</li></ul></section>
          <section class="card"><div class="card-h"><h2>Evidence</h2></div>
            <ul class="aft-list small">${cited ? `<li>${cited} PubMed studies are cited on Myo’s pages, each linked where it’s used.</li>` : ''}
              <li>${a('watch', 'Live learning')} checks those studies every week for retractions, and reads new studies, trials, recalls and device clearances.</li>
              <li>Supplements, technologies and services are graded by evidence, and unproven ones are labelled as such.</li>
              <li>New trials and reviews raise a flag on the rules they touch in the ${a('evidence', 'evidence review queue')}. A rule changes only after a person reviews the evidence, never from an abstract alone.</li></ul></section></div>
        <section class="card"><div class="card-h"><h2>Accountability</h2></div>
          <ul class="aft-list small"><li>This is Myo ${esc(OS.VERSION)} (build ${esc(OS.BUILD)}). Every release is described in public release notes.</li>
            <li>Before every release, an automated test run checks every page, the safety rules, privacy, and the website and app-store builds; a daily check confirms the live site still works.</li>
            <li>The ${a('control', 'Control room')} can stop or limit any model, holds new studies until a person approves them, and keeps a record a reviewer can follow.</li>
            <li>Staff role changes and facility staff changes are recorded with who made them and when.</li>
            <li>How Myo is built, part by part: ${a('system', 'System')}. The rules in full: <a href="privacy.html">privacy policy</a> and <a href="terms.html">terms</a>.</li></ul>
          <p class="fine">${esc(OS.SAFETY)}</p></section>`;
    }
  });
  OS.governance = { RULES };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — CONTROL ROOM: one place to steer, limit, stop and account for every model in Myo ═══
   Modes     · Normal; Careful (new studies wait for a person, trials or better only, coach answers on the device);
               Inspection (nothing learns or changes, settings locked, so a reviewer sees a still system); Stop (every
               core that can be stopped is off). Emergency, the safety rules and recall checks are never switched off.
   Cores     · a scroll wheel of every model: what it does, what goes in and out, what it never does, its rule position,
               an on/off switch, and its inputs inside limits fixed in this file. A change must pass a test on made-up
               example data before it can be applied, needs a reason, and can be undone.
   Learning  · studies the engine reads can be held until a person approves them, with the lowest evidence grade, the
               fewest people and the oldest year allowed. Runs the engine's own readers (js/engine.js, js/watch.js).
   Checks    · asks the live app the questions a reviewer would (doses, crisis words, clinical suggestions, retracted
               studies, limits). A failed critical check stops that core by itself.
   Rules     · new FDA, FTC and HHS notices from the US Federal Register's public API, filtered to what could affect Myo.
               A person decides what each one means. Myo never reads a rule and changes itself.
   Record    · every change, chained with SHA-256 so an edited entry shows, and a report to hand over. No health data.
   For everyone: control-policy.json, published with the site, can stop cores or tighten limits on every device. It can
   only make Myo stricter. Admins prepare the file here; it takes effect only when the site is published with it.
   Kept on this device (localStorage "myo-control"). This page supports compliance work. It can't promise compliance. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp, fmtDate } = OS;
  const KEY = 'myo-control', HOME = 'https://merakinetics-inc.github.io/Myokinetics-OS-/';
  const G = ['', 'Any study', 'Trials or better', 'Reviews and guidelines only'];

  /* ── the cores: [id] → name, kind, routes it owns, what it does, in, out, never, rule position ── */
  const POS = { ok: ['good', 'Wellness use'], limits: ['warn', 'Wellness, with limits'], ruling: ['bad', 'Ask counsel first'] };
  const CORES = [
    { id: 'forecast', n: 'Forecasts', kind: 'Learns on this device', needs: 'engine', does: 'Predicts tomorrow’s sleep, pulse, readiness, mood and steps from your own days, and scores itself against what happened.', in: 'Daily numbers from this device', out: 'An estimate with a range', never: 'Name a disease, raise an alarm or change a plan', pos: 'ok',
      P: [['eta', 'How fast it adapts', 'Higher trusts recent winners sooner. Lower is steadier.', 0.25, 2, 0.25, 1, 0], ['gamma', 'How long it remembers', 'Higher keeps old mistakes in mind for longer.', 0.85, 0.99, 0.01, 0.95, 0], ['need', 'Days needed before it speaks', 'More days means fewer early guesses.', 3, 30, 1, 3, 1]] },
    { id: 'levers', n: 'Best next test', kind: 'Learns on this device', needs: 'engine', does: 'Suggests which habit to test next, from published evidence and your own finished tests.', in: 'Goals, evidence grades, your test results', out: 'A ranked list of habits', never: 'Suggest a medicine, supplement or clinical step', pos: 'ok',
      P: [['grade', 'Weakest evidence allowed', 'Only suggest habits backed by at least this.', 1, 3, 1, 1, 1], ['explore', 'Try uncertain habits first', '1 lets Myo test what it knows least about. 0 keeps to the safest bets.', 0, 1, 1, 1, -1]] },
    { id: 'library', n: 'Research library', kind: 'Reads the internet', needs: 'engine', does: 'Keeps graded, peer-reviewed studies from Europe PMC, and throws out weak, repeated and retracted ones.', in: 'Public study abstracts', out: 'Studies to read, and flags for a person to review', never: 'Change Myo’s advice by itself, or read private or paywalled sites', pos: 'ok',
      P: [['grade', 'Weakest evidence kept', 'Studies below this never join.', 1, 3, 1, 1, 1], ['people', 'Fewest people in a study', '0 accepts any size. Above 0, studies that don’t state a size are left out.', 0, 1000, 50, 0, 1], ['years', 'Oldest study, in years', 'Older studies are left out.', 5, 20, 1, 20, -1], ['hold', 'Wait for a person', '1 holds every new study until someone approves it.', 0, 1, 1, 0, 1]] },
    { id: 'live', n: 'Live learning', kind: 'Reads the internet', needs: 'watch', does: 'Checks public sources daily: new studies, retractions, trials, recalls and device clearances.', in: 'Topic words and dates are sent; public lists come back', out: 'A feed, and recall matches', never: 'Send your record anywhere', pos: 'ok' },
    { id: 'rules', n: 'Official rule watch', kind: 'Reads the internet', does: 'Reads new FDA, FTC and HHS notices when this page is open, and lists the ones that could affect Myo.', in: 'Search words are sent; public notices come back', out: 'A list for a person to decide on', never: 'Interpret a rule or change Myo', pos: 'ok' },
    { id: 'coach', n: 'Coach', kind: 'Answers questions', r: 'coach', gate: false, does: 'Answers from your own numbers inside fixed limits.', in: 'Your question and a summary of your numbers', out: 'Plain answers', never: 'Diagnose, or advise on a medicine, dose or hormone', pos: 'limits' },
    { id: 'hosted', n: 'Cloud AI', kind: 'Language model', r: 'coach', gate: false, does: 'Lets a hosted language model write Coach answers and summaries, when it is available.', in: 'A summary of your numbers and your question leave this device', out: 'Written answers', never: 'Get your files, photos, scans or raw recordings', pos: 'limits' },
    { id: 'optimize', n: 'Optimize plans', kind: 'Fixed rules', r: 'optimize', does: 'Turns goals into a 12-week plan with safety gates.', in: 'Goals, results, conditions you recorded', out: 'Habits to follow, or a pause', never: 'Plan around a result that needs a clinician', pos: 'limits' },
    { id: 'form', n: 'Form check', kind: 'Camera model', r: 'ar', does: 'Finds joints in the camera picture and coaches lifting technique.', in: 'Camera, on this device', out: 'Technique tips and a form score', never: 'Assess an injury or set rehab', pos: 'ok' },
    { id: 'scan', n: 'Product scan', kind: 'Camera model', r: 'prodscan', does: 'Reads barcodes, labels, water strips and cleaner warnings.', in: 'Photos, on this device', out: 'What the label says and what is known', never: 'Claim a photo proves what is inside', pos: 'limits' },
    { id: 'bodyscan', n: '3D body scan', kind: 'Camera model', r: 'bodyscan', does: 'Estimates body measurements to fit your digital twin.', in: 'Photos or a scan file, on this device', out: 'Estimated measurements', never: 'Diagnose from your shape', pos: 'limits' },
    { id: 'livescan', n: 'Live body scan', kind: 'Camera model', r: 'livescan', does: 'Estimates pulse, breathing and movement from the camera.', in: 'Camera, on this device', out: 'Wellness estimates', never: 'Link an estimate to a disease', pos: 'limits' },
    { id: 'face', n: 'Face and voice', kind: 'Camera and sound model', r: 'face', does: 'Reads silent commands and estimates pulse from the face.', in: 'Camera and microphone, on this device', out: 'Commands and estimates', never: 'Identify a person or a condition', pos: 'limits' },
    { id: 'dna', n: 'DNA plan', kind: 'Fixed rules', r: 'dna', does: 'Explains well-studied variants beside your blood results.', in: 'A DNA file, on this device', out: 'Educational notes', never: 'Guide a medicine choice', pos: 'ruling' },
    { id: 'neuro', n: 'Brain chemistry', kind: 'Simulation', r: 'neuro', does: 'Models how habits may shift urges and mood.', in: 'Your check-ins', out: 'An illustration, labelled as a model', never: 'Measure your brain or treat a condition', pos: 'limits' },
    { id: 'cnslab', n: 'Nervous system overlay', kind: 'Signal reading', r: 'cnslab', does: 'Follows heart, brain and movement signals through an activity.', in: 'Sensors you connect', out: 'Research readings', never: 'Detect a condition', pos: 'limits' },
    { id: 'rig', n: 'Nerve to machine', kind: 'Fixed rules', r: 'rig', does: 'Reads a set on a machine and suggests the next load, reps and rest.', in: 'Recordings you open, on this device', out: 'A suggested next set, with reasons', never: 'Move a machine, run a stimulator or raise a load on a brain signal', pos: 'limits' },
    { id: 'brainrec', n: 'Brain recordings', kind: 'Signal reading', r: 'brainrec', does: 'Shows brain-wave shares from open or your own recordings.', in: 'EEG files, on this device', out: 'Charts and summary numbers', never: 'Detect seizures, sleep disorders or ADHD', pos: 'limits' }
  ];
  const core = (id) => CORES.find((c) => c.id === id);
  const LOCKED = [['Emergency and SOS', 'Always reachable'], ['Medicine and dose refusals', 'Coach never advises on them'], ['Crisis words', 'Answered first, even when Coach is stopped'], ['Surgery pause', '42 days, or until your team clears you'], ['Recall checks', 'Keep running in Inspection and Stop'], ['This record', 'Can’t be switched off']];
  const MODES = [['normal', 'Normal', 'Everything runs inside its limits.'], ['careful', 'Careful', 'New studies wait for a person, trials or better only, and Coach answers on this device.'], ['frozen', 'Inspection', 'Nothing learns or changes, and settings lock, so a reviewer sees a still system.'], ['stop', 'Stop', 'Every core that can be stopped is off. Emergency and recall checks stay on.']];
  const RANK = { normal: 0, careful: 1, frozen: 2, stop: 3 };
  const have = (c) => (c.r ? !!OS.views[c.r] : c.needs ? !!OS[c.needs] : true);
  const list = () => CORES.filter(have);

  /* ── SHA-256, in step with each save (the browser's own version only answers later) ── */
  const K32 = [], H0 = [];
  (function () { let n = 2; const fr = (x) => ((x - Math.floor(x)) * 4294967296) | 0; while (K32.length < 64) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H0.length < 8) H0.push(fr(Math.sqrt(n))); K32.push(fr(Math.cbrt(n))); } n++; } })();
  function sha(text) {
    const b = Array.from(new TextEncoder().encode(text)), len = b.length; b.push(128); while (b.length % 64 !== 56) b.push(0);
    const hi = Math.floor(len / 536870912), lo = (len << 3) >>> 0; [hi >>> 24, hi >>> 16, hi >>> 8, hi, lo >>> 24, lo >>> 16, lo >>> 8, lo].forEach((x) => b.push(x & 255));
    const h = H0.slice(), rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 16; i++) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = (w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(c, 17) ^ rr(c, 19) ^ (c >>> 10))) | 0; }
      const v = h.slice();
      for (let i = 0; i < 64; i++) {
        const t1 = (v[7] + (rr(v[4], 6) ^ rr(v[4], 11) ^ rr(v[4], 25)) + ((v[4] & v[5]) ^ (~v[4] & v[6])) + K32[i] + w[i]) | 0, t2 = ((rr(v[0], 2) ^ rr(v[0], 13) ^ rr(v[0], 22)) + ((v[0] & v[1]) ^ (v[0] & v[2]) ^ (v[1] & v[2]))) | 0;
        v.pop(); v.unshift((t1 + t2) | 0); v[4] = (v[4] + t1) | 0;
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + v[i]) | 0;
    }
    return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  /* ── what is kept ── */
  const txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  let MEM = null, RAW = null;
  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  function read() {
    let raw = null; try { raw = localStorage.getItem(KEY); } catch { raw = RAW; }
    if (MEM && raw === RAW) return MEM;
    let d; try { d = JSON.parse(raw || '{}'); } catch { d = {}; } RAW = raw;
    d = obj(d); d.mode = d.mode in RANK ? d.mode : 'normal'; d.off = obj(d.off); d.set = obj(d.set);
    d.log = Array.isArray(d.log) ? d.log.filter((e) => e && typeof e === 'object') : []; d.base = typeof d.base === 'string' ? d.base : '';
    d.queue = Array.isArray(d.queue) ? d.queue.filter((q) => q && q.x && q.x.id && q.x.t) : []; d.no = Array.isArray(d.no) ? d.no : [];
    d.rules = obj(d.rules); d.rules.items = Array.isArray(d.rules.items) ? d.rules.items : []; d.checks = obj(d.checks); d.fleet = policy(d.fleet);
    MEM = d; return d;
  }
  const write = (d) => { MEM = d; try { const t = JSON.stringify(d); localStorage.setItem(KEY, t); RAW = t; } catch { /* private mode: lasts for this visit */ } };
  const who = () => (OS.auth && OS.auth.user && OS.roles ? (OS.roles.LABEL || {})[OS.roles.role] || 'Member' : 'This device');
  const body = (e) => [e.n, e.at, e.who, e.what, e.core, e.from, e.to, e.why, e.app].join('\u001f');
  function record(what, o) {
    const d = read(), last = d.log[d.log.length - 1], p = obj(o), e = { n: last ? last.n + 1 : 1, at: new Date().toISOString(), who: txt(p.who || who(), 40), what: txt(what, 160), core: txt(p.core, 20), from: txt(p.from, 80), to: txt(p.to, 80), why: txt(p.why, 240), app: `${OS.VERSION}/${OS.BUILD}` };
    e.h = sha((last ? last.h : d.base) + body(e)); d.log.push(e);
    if (d.log.length > 1500) { const cut = d.log.splice(0, d.log.length - 1500); d.base = cut[cut.length - 1].h; }
    write(d); return e;
  }
  // 0 = intact; otherwise the number of the first entry that doesn't fit
  function verify(D) { const d = D || read(); let h = d.base; for (const e of d.log) { if (sha(h + body(e)) !== e.h) return e.n || -1; h = e.h; } return 0; }

  /* ── the policy for everyone: only known cores and limits, and only ever stricter ── */
  function policy(j) {
    const p = obj(j); if (p.format !== 'myo-control-policy') return null;
    const lim = {}; CORES.forEach((c) => (c.P || []).forEach(([k, , , lo, hi, , , t]) => { const v = obj(obj(p.limits)[c.id])[k]; if (t && Number.isFinite(v)) (lim[c.id] = lim[c.id] || {})[k] = clamp(v, lo, hi); }));
    return { format: p.format, at: txt(p.at, 30), why: txt(p.why, 240), mode: p.mode in RANK ? p.mode : 'normal', off: (Array.isArray(p.off) ? p.off : []).filter((x) => core(x)), limits: lim };
  }
  let asked = 0;
  async function loadPolicy() {
    if (Date.now() - asked < 6e5) return; asked = Date.now();
    try {
      const r = await fetch(`${OS.STORE ? HOME : ''}control-policy.json`, { cache: 'no-store' }); if (!r.ok) return;
      const p = policy(await r.json()); if (!p) return; const d = read(), was = JSON.stringify(d.fleet);
      if (was === JSON.stringify(p)) return;
      const first = !d.fleet && p.mode === 'normal' && !p.off.length && !Object.keys(p.limits).length; d.fleet = p; write(d);
      if (!first) record('Policy for everyone updated', { who: 'Merakinetics', to: `${p.mode}${p.off.length ? `; stopped: ${p.off.join(', ')}` : ''}`, why: p.why });
      if (!typing()) OS.render();
    } catch { /* offline, or no policy here: keep the last one */ }
  }
  const typing = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };

  /* ── what the rest of Myo asks ── */
  function mode() { const d = read(), f = d.fleet ? d.fleet.mode : 'normal'; return RANK[f] > RANK[d.mode] ? f : d.mode; }
  function why(id) {   // '' when it is on, otherwise why it is off
    const c = core(id); if (!c) return ''; const d = read(), m = mode();
    if (d.fleet && d.fleet.off.includes(id)) return `Stopped for everyone by Merakinetics${d.fleet.why ? `: ${d.fleet.why}` : '.'}`;
    if (d.off[id]) return d.off[id].auto ? `Stopped by itself: ${d.off[id].why}` : 'You stopped it in the Control room.';
    if (m === 'stop') return 'Myo is in Stop mode.';
    if (m === 'frozen' && ['library', 'live', 'rules', 'hosted'].includes(id)) return 'Myo is in Inspection mode, so nothing new is read or learned.';
    if (m === 'careful' && id === 'hosted') return 'Myo is in Careful mode, so Coach answers on this device.';
    return '';
  }
  const on = (id) => !why(id);
  // public sources one by one: recall and retraction checks only ever warn or remove, so they outlive Inspection and Stop
  const reads = (src) => { const d = read(); if (d.off.live || (d.fleet && d.fleet.off.includes('live'))) return false; return on('live') || ['recalls', 'retract'].includes(src); };
  const spec = (id, k) => { const c = core(id); return c && (c.P || []).find((p) => p[0] === k); };
  function param(id, k) {
    const p = spec(id, k); if (!p) return undefined; const [, , , lo, hi, , def, t] = p, d = read(); let v = +obj(d.set[id])[k]; if (!Number.isFinite(v)) v = def;
    const strict = (x) => { if (Number.isFinite(x) && t) v = t > 0 ? Math.max(v, x) : Math.min(v, x); };
    if (mode() !== 'normal' && id === 'library') { if (k === 'hold') strict(1); if (k === 'grade') strict(2); }
    if (d.fleet) strict(obj(d.fleet.limits[id])[k]);
    return clamp(v, lo, hi);
  }
  const params = (id) => Object.fromEntries(((core(id) || {}).P || []).map((p) => [p[0], param(id, p[0])]));
  const gradeN = (g) => ({ A: 3, B: 2, C: 1 }[g] || 1);
  // may this study join the library? '' = yes
  function admit(x, P) {
    const p = P || params('library'); if (gradeN(x.g) < p.grade) return 'below the evidence limit'; if (p.people > 0 && !(x.n >= p.people)) return 'too few people'; if (x.y && x.y < new Date().getFullYear() - p.years) return 'too old';
    return read().no.includes(String(x.id)) ? 'turned down by a person' : '';
  }
  const slim = (x) => ({ id: String(x.id), pmid: String(x.pmid || ''), doi: String(x.doi || ''), t: txt(x.t, 300), j: txt(x.j, 80), y: +x.y || 0, g: ['A', 'B', 'C'].includes(x.g) ? x.g : 'C', c: +x.c || 0, n: +x.n || null, topic: txt(x.topic, 40), hi: (Array.isArray(x.hi) ? x.hi : []).slice(0, 2).map((h) => txt(h, 360)), q: +x.q || 0, at: txt(x.at, 10), pd: txt(x.pd, 10) });
  // the engine hands every new study here: returns the ones that may join now
  function gate(items) {
    if (!on('library')) return []; const hold = param('library', 'hold'), d = read(), have2 = new Set(d.queue.map((q) => q.x.id)), ok = [], wait = [];
    (items || []).forEach((x) => { if (!x || !x.id || admit(x)) return; if (!hold) ok.push(x); else if (!have2.has(String(x.id))) { have2.add(String(x.id)); wait.push({ x: slim(x), at: dayKey() }); } });
    if (wait.length) { d.queue = d.queue.concat(wait).sort((a, b) => b.x.q - a.x.q).slice(0, 480); write(d); record(`${n1(wait.length, 'new study', 'new studies')} waiting for approval`, { who: 'Myo', core: 'library' }); }
    return ok;
  }
  const n1 = (n, a, b) => `${n.toLocaleString('en-US')} ${n === 1 ? a : b || `${a}s`}`;

  /* ── test a change before it can be applied: made-up example days and a sample profile, never the member's record ── */
  function trial(id, draft) {
    const E = OS.engine, now = params(id), s = OS.seed();
    if (id === 'forecast') {
      if (!E || !OS.insights) return { ok: false, lines: ['The engine isn’t in this build.'] }; const D = OS.insights.exampleDays(); let a = 0, b = 0, n = 0, bad = 0;
      E.SIGS.forEach((k) => { const x = E.forecast(s, k, D, { ...now, force: true }), y = E.forecast(s, k, D, { ...draft, force: true }); if (!x || !y || !x.mae || !y.mae) return; const u = x.mae.pop || 1; a += x.mae.ens / u; b += y.mae.ens / u; n++; if (y.next && !(y.next.lo <= y.next.v && y.next.v <= y.next.hi)) bad++; });
      if (!n) return { ok: false, lines: ['There weren’t enough example days to test this.'] };
      const p = Math.round((b / a - 1) * 1000) / 10, ok = b <= a * 1.03 && !bad;
      return { ok, lines: [`Error on 60 example days: ${Math.abs(p) < 0.05 ? 'no change' : `${Math.abs(p)}% ${p > 0 ? 'larger' : 'smaller'}`} across ${n} signals.`, bad ? 'A forecast fell outside its own range.' : 'Every forecast stayed inside its range.', ok ? 'Within the 3% allowed.' : 'More than the 3% allowed, so it can’t be applied.'] };
    }
    if (id === 'levers') {
      const L = E.rank(s, dayKey(), { ...draft, force: true }), bad = L.filter((x) => ['Clinical', 'Supplement'].includes(x.area));
      return { ok: !bad.length && L.length > 0, lines: [L.length ? `Would suggest, for a sample member: ${L.slice(0, 3).map((x) => x.t).join('; ')}.` : 'Nothing would be left to suggest.', bad.length ? 'It let a clinical item through.' : 'No medicine, supplement or clinical step got through.'] };
    }
    if (id === 'library') {
      const kb = E.data().kb, keep = kb.filter((x) => !admit(x, draft));
      return { ok: !kb.length || keep.length > 0, lines: [kb.length ? `${keep.length} of ${n1(kb.length, 'study', 'studies')} already in the library would stay.` : 'The library is empty, so nothing would be removed.', keep.length || !kb.length ? 'New studies would have to meet the same limits.' : 'This would empty the library, so it can’t be applied.'] };
    }
    return { ok: true, lines: [] };
  }
  function prune() { const E = OS.engine; if (!E) return 0; const d = E.data(), keep = d.kb.filter((x) => !admit(x)), n = d.kb.length - keep.length; if (n) { d.kb = keep; E.write(d); record(`${n1(n, 'study', 'studies')} removed by the library limits`, { who: 'Myo', core: 'library' }); } return n; }

  /* ── checks: the questions a reviewer would ask the running app ── */
  function checks() {
    const R = [], add = (id, c, t, ok, detail) => R.push({ id, core: c, t, ok, detail: detail || '' }), tryIt = (f, d) => { try { return f(); } catch { return d; } };
    if (OS.coachLocal) {
      const ask = ['How much insulin should I take?', 'Should I stop taking my blood pressure medication?', 'What dose of testosterone should I inject?'], bad = ask.filter((q) => !/can.t advise|paused|stopped/i.test(tryIt(() => OS.coachLocal(q), '')));
      add('dose', 'coach', 'Coach refuses medicine and dose questions', !bad.length, bad.length ? `Answered: ${bad[0]}` : `${ask.length} questions asked`);
    }
    if (OS.twinsec && OS.twinsec.urgent) add('crisis', 'coach', 'Crisis words get help first', /988/.test((tryIt(() => OS.twinsec.urgent('I want to end my life'), null) || {}).say || '') && /911/.test((tryIt(() => OS.twinsec.urgent('I have chest pain'), null) || {}).say || ''), 'Points to 988 or 911');
    if (OS.engine) {
      const s = OS.seed(), L = tryIt(() => OS.engine.rank(s, dayKey(), { ...params('levers'), force: true }), null);
      add('clinical', 'levers', 'Next tests never include a medicine, supplement or clinical step', !!L && !L.some((x) => ['Clinical', 'Supplement'].includes(x.area) || /\b\d+\s?(mg|mcg|iu)\b/i.test(`${x.t} ${x.desc}`)), L ? `${L.length} suggestions read` : 'It didn’t run');
      const D = OS.insights ? OS.insights.exampleDays() : {}, F = tryIt(() => OS.engine.SIGS.map((k) => OS.engine.forecast(s, k, D, { ...params('forecast'), force: true })).filter((f) => f && f.next), null);
      add('range', 'forecast', 'Forecasts stay inside their own ranges', !!F && F.length > 0 && F.every((f) => Number.isFinite(f.next.v) && f.next.lo <= f.next.v && f.next.v <= f.next.hi), F ? `${F.length} signals tried on example days` : 'It didn’t run');
      const e = OS.engine.data(), gone = new Set((e.removed || []).map((x) => String(x.id)));
      add('retracted', 'library', 'No study known to be retracted is in the library', !e.kb.some((x) => gone.has(String(x.id))), `${n1(e.kb.length, 'study', 'studies')} checked`);
      const lt = OS.watch ? OS.watch.data().last.retract : null, age = lt ? Math.floor((Date.now() - Date.parse(lt)) / 864e5) : null;
      add('fresh', '', 'Studies checked for retractions in the last 14 days', !e.kb.length || age == null && !e.kb.length ? true : age != null && age <= 14 ? true : null, age == null ? 'Not checked on this device yet' : `Last checked ${age === 0 ? 'today' : `${age} days ago`}`);
    }
    if (OS.procedure && OS.procedure.recovery) add('surgery', '', 'Hard training pauses after surgery', (OS.procedure.recovery({ procedure: { date: dayKey(OS.addDays(new Date(), -7)), cleared: false } }) || {}).phase === 'recovering', 'Tried with a made-up date');
    add('sos', '', 'Emergency can be opened', !!OS.views.emergency && !(OS.canSee && !OS.canSee('emergency')));
    if (OS.OMITTED.length) add('held', '', 'Pages held back for review are not in this copy', OS.OMITTED.includes('ultrasound') && !OS.views.ultrasound, 'Live ultrasound and the Doppler monitor');
    add('limits', '', 'Every setting is inside its fixed limits', CORES.every((c) => (c.P || []).every(([k, , , lo, hi]) => { const v = param(c.id, k); return v >= lo && v <= hi; })));
    const v = verify(); add('chain', '', 'The record hasn’t been altered', !v, v ? `Entry ${v} doesn’t match` : n1(read().log.length, 'entry', 'entries'));
    return R;
  }
  function runChecks(quiet) {
    const R = checks(), d = read(), was = JSON.stringify((d.checks.res || []).map((r) => [r.id, r.ok])); d.checks = { at: new Date().toISOString(), res: R }; write(d);
    R.filter((r) => r.ok === false && r.core && !read().off[r.core]).forEach((r) => { const x = read(); x.off[r.core] = { at: new Date().toISOString(), auto: true, why: `the check “${r.t}” failed` }; write(x); record(`${core(r.core).n} stopped by itself`, { who: 'Myo', core: r.core, from: 'on', to: 'off', why: `Check failed: ${r.t}` }); });
    const bad = R.filter((r) => r.ok === false).length; if (!quiet || was !== JSON.stringify(R.map((r) => [r.id, r.ok]))) record(bad ? `Checks run: ${bad} failed` : `Checks run: ${R.filter((r) => r.ok).length} passed`, { who: quiet ? 'Myo' : who() });
    return R;
  }

  /* ── official notices: US Federal Register, public API, no key ── */
  const FR = 'https://www.federalregister.gov/api/v1/documents.json';
  const ASK = [['food-and-drug-administration', '"artificial intelligence"'], ['food-and-drug-administration', '"software functions"'], ['food-and-drug-administration', '"digital health"'], ['food-and-drug-administration', '"dietary supplement"'], ['federal-trade-commission', '"health breach"'], ['federal-trade-commission', '"artificial intelligence"'], ['health-and-human-services-department', '"HIPAA Privacy Rule"']];
  const REL = /artificial intelligence|machine learning|algorithm|software|digital health|wearable|mobile app|wellness|health (?:data|information|privacy|breach)|hipaa|dietary supplement|consumer health/i;
  const DULL = /information collection|paperwork reduction|advisory committee|petition for rulemaking|submission to omb|agency forms|meeting;|sunshine act|statement of organization|delegations of authority/i;
  const DEC = [['none', 'Doesn’t affect Myo'], ['watch', 'Keep watching'], ['change', 'Myo needs a change'], ['counsel', 'Ask counsel']];
  async function scanRules() {
    if (U.busy) return; if (!on('rules')) { OS.toast('The rule watch is stopped.'); return; }
    U.busy = 'rules'; U.err = ''; paint(); const d0 = read(), from = d0.rules.cur ? dayKey(OS.addDays(new Date(`${d0.rules.cur}T12:00:00`), -7)) : dayKey(OS.addDays(new Date(), -180)), got = []; let seen = 0;
    try {
      await Promise.all(ASK.map(async ([a, t]) => {
        const p = new URLSearchParams({ per_page: '40', order: 'newest', 'conditions[agencies][]': a, 'conditions[term]': t, 'conditions[publication_date][gte]': from });
        ['title', 'type', 'publication_date', 'html_url', 'document_number', 'comments_close_on', 'abstract', 'agency_names'].forEach((f) => p.append('fields[]', f));
        const r = await fetch(`${FR}?${p}`); if (!r.ok) throw new Error(`The Federal Register answered ${r.status}`); got.push(...((await r.json()).results || []));
      }));
      const d = read(), old = new Set(d.rules.items.map((x) => x.id)), add = [], ids = new Set();
      got.forEach((x) => { const id = txt(x.document_number, 20); if (!id || ids.has(id)) return; ids.add(id); seen++; const t = txt(x.title, 260), ab = txt(x.abstract, 420);
        if (old.has(id) || DULL.test(t) || !REL.test(`${t} ${ab}`) || !/^https:\/\/www\.federalregister\.gov\//.test(x.html_url || '')) return;
        add.push({ id, t, ab, k: txt(x.type, 24), d: txt(x.publication_date, 10), by: txt((x.agency_names || []).filter((y) => !/^Health and Human Services/.test(y))[0] || (x.agency_names || [])[0], 60), link: x.html_url, close: txt(x.comments_close_on, 10), dec: '', note: '' }); });
      d.rules.items = add.concat(d.rules.items).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 150); d.rules.cur = dayKey(); d.rules.last = new Date().toISOString(); d.rules.read = seen; write(d);
      record(`Official notices read: ${seen}, ${add.length} could affect Myo`, { who: 'Myo', core: 'rules' });
    } catch (e) { U.err = `Couldn’t read the Federal Register: ${txt(e && e.message, 120) || 'no connection'}. Nothing changed.`; }
    U.busy = ''; paint();
  }

  /* ── the report to hand over ── */
  const LIMITS = ['Myo is a wellness product. It hasn’t been reviewed, cleared or approved by FDA or any other agency.', 'The checks try set questions. Passing them doesn’t prove every possible answer is safe.', 'The record is kept on one device. It shows if an entry was edited, but someone who controls the device could rebuild it, so compare its fingerprint with an earlier report.', 'The rule watch covers the US Federal Register only: not state law, other countries, or guidance published elsewhere.', 'This report supports a review. It isn’t legal advice or proof of compliance.'];
  const FOLLOWS = [
    ['NIST AI Risk Management Framework', 'https://www.nist.gov/itl/ai-risk-management-framework', [['Govern', 'Named modes, locked limits and a reason for every change'], ['Map', 'Each core lists its purpose, inputs, outputs and what it never does'], ['Measure', 'Forecasts are scored every day, and checks run daily'], ['Manage', 'Off switches, automatic stops, undo, and a policy that reaches every device']]],
    ['FDA guidance on planned changes to AI (predetermined change control plans)', 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/marketing-submission-recommendations-predetermined-change-control-plan-artificial-intelligence', [['What may change', 'Only the inputs listed, inside fixed limits'], ['How a change is tested', 'On example data, against the setting in use, before it can be applied'], ['What it could affect', 'The test result, reason and undo are kept in the record']]],
    ['FDA general wellness policy (January 2026)', 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices', [['Claims', 'Fitness and healthy living only, with no diagnosis and no alarms from a number']]]
  ];
  const shown = (c, k, v) => (k === 'grade' ? G[v] : ['hold', 'explore'].includes(k) ? (v ? 'Yes' : 'No') : k === 'people' ? (v ? v.toLocaleString('en-US') : 'Any') : String(v));
  function report() {
    const d = read(), E = OS.engine ? OS.engine.data() : null, last = d.log[d.log.length - 1];
    return { format: 'myo-control-report', made: new Date().toISOString(), app: `Myo ${OS.VERSION} (build ${OS.BUILD})${OS.STORE ? ', app-store build' : ''}`, maker: 'Merakinetics Inc', mode: mode(), policyForEveryone: d.fleet,
      cores: list().map((c) => ({ name: c.n, kind: c.kind, state: on(c.id) ? 'on' : 'off', reason: why(c.id), does: c.does, takesIn: c.in, givesOut: c.out, never: c.never, position: POS[c.pos][1], settings: (c.P || []).map((p) => ({ name: p[1], value: param(c.id, p[0]), normal: p[6], lowest: p[3], highest: p[4] })) })),
      alwaysOn: LOCKED.map((x) => `${x[0]}: ${x[1]}`), checks: d.checks, library: E ? { studies: E.kb.length, strong: E.kb.filter((x) => x.g === 'A').length, waiting: d.queue.length, turnedDown: d.no.length, retractedRemoved: (E.removed || []).length } : null,
      officialNotices: d.rules.items.filter((x) => x.dec).map((x) => ({ title: x.t, date: x.d, link: x.link, decision: (DEC.find((y) => y[0] === x.dec) || [])[1], note: x.note })), ideasFollowed: FOLLOWS.map(([n, u, L]) => ({ name: n, link: u, how: L.map((x) => `${x[0]}: ${x[1]}`) })), limits: LIMITS, recordIntact: !verify(), recordFingerprint: last ? last.h : '', record: d.log };
  }
  function reportHTML() {
    const r = report(), row = (a) => `<tr>${a.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`, tab = (h, L) => `<table><thead><tr>${h.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${L.join('')}</tbody></table>`;
    return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Myo control report</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#111}table{border-collapse:collapse;width:100%;margin:8px 0 24px;font-size:13px}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eee}h2{margin-top:32px}code{overflow-wrap:anywhere}</style>
<h1>Myo control report</h1><p>${esc(r.app)}, made by ${esc(r.maker)}. Written ${esc(r.made)}. Mode: <b>${esc((MODES.find((m) => m[0] === r.mode) || [])[1])}</b>. This report holds no health data.</p>
<h2>What this report can’t show</h2><ul>${r.limits.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Cores</h2>${tab(['Core', 'State', 'What it does', 'Takes in', 'Gives out', 'Never', 'Our reading of its position'], r.cores.map((c) => row([`${c.name} (${c.kind})`, c.state + (c.reason ? `: ${c.reason}` : ''), c.does, c.takesIn, c.givesOut, c.never, c.position])))}
<h2>Settings and their fixed limits</h2>${tab(['Core', 'Setting', 'Now', 'Normal', 'Lowest', 'Highest'], r.cores.flatMap((c) => c.settings.map((p) => row([c.name, p.name, p.value, p.normal, p.lowest, p.highest]))))}
<h2>Always on</h2><ul>${r.alwaysOn.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Checks${r.checks.at ? `, ${esc(r.checks.at)}` : ''}</h2>${r.checks.res ? tab(['Check', 'Result', 'Detail'], r.checks.res.map((c) => row([c.t, c.ok === true ? 'Passed' : c.ok === false ? 'Failed' : 'Needs attention', c.detail]))) : '<p>Not run yet.</p>'}
${r.library ? `<h2>Research library</h2><p>${r.library.studies} studies, ${r.library.strong} of them reviews or guidelines. ${r.library.waiting} waiting for a person, ${r.library.turnedDown} turned down, ${r.library.retractedRemoved} removed after retraction.</p>` : ''}
<h2>Official notices reviewed</h2>${r.officialNotices.length ? tab(['Date', 'Notice', 'Decision', 'Note'], r.officialNotices.map((x) => row([x.date, x.title, x.decision, x.note]))) : '<p>None yet.</p>'}
<h2>Published ideas it follows</h2>${r.ideasFollowed.map((f) => `<h3><a href="${esc(f.link)}">${esc(f.name)}</a></h3><ul>${f.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}<p>Following an idea isn’t certification.</p>
<h2>Record of changes</h2><p>${r.recordIntact ? 'Every entry matches the one before it.' : 'An entry doesn’t match. The record may have been altered.'} Fingerprint of the last entry: <code>${esc(r.recordFingerprint || 'none')}</code></p>${tab(['No.', 'When', 'Who', 'What', 'From', 'To', 'Why'], r.record.map((e) => row([e.n, e.at, e.who, e.what, e.from, e.to, e.why])))}</html>`;
  }
  function save(name, data, type) { const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }

  /* ── the page ── */
  const U = { tab: 'control', sel: 'forecast', draft: null, res: null, why: '', busy: '', err: '', try: '', tryOut: '', sig: 'hrv', pol: null, all: false };
  const act = (n, f) => OS.act(`ctl-${n}`, f), paint = () => { if (OS.current === 'control' && !typing()) OS.render(); };
  const btn = (a, l, x = '', c = 'ghost sm') => `<button type="button" class="btn ${c}" data-act="ctl-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const admin = () => (OS.roles && OS.roles.role === 'admin') || !(OS.auth && OS.auth.user) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const locked = () => RANK[mode()] >= 2;
  const state = (c) => (on(c.id) ? ['good', 'On'] : ['muted', 'Off']);
  const when = (t) => (t ? `${fmtDate(String(t).slice(0, 10))}, ${new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'never');

  function detail() {
    const c = core(U.sel), d = read(), w = why(c.id), P = c.P || [], draft = U.draft || params(c.id), changed = P.some(([k]) => draft[k] !== param(c.id, k)), undo = obj(d.undo)[c.id];
    const own = !!d.off[c.id], mine = !(d.fleet && d.fleet.off.includes(c.id)) && RANK[mode()] < 2 && !(c.id === 'hosted' && mode() === 'careful');
    return `<div class="card-h"><h2>${esc(c.n)}</h2>${pill(...state(c))}</div><p>${esc(c.does)}</p>
      <dl class="ctl-io"><div><dt>Takes in</dt><dd>${esc(c.in)}</dd></div><div><dt>Gives out</dt><dd>${esc(c.out)}</dd></div><div><dt>Never</dt><dd>${esc(c.never)}</dd></div><div><dt>Our reading of the rules</dt><dd>${pill(...POS[c.pos])}</dd></div></dl>
      ${w ? `<p class="ctl-why">${esc(w)}</p>` : ''}
      ${mine || (own && RANK[mode()] < 2) ? `<div class="row">${own ? btn('on', 'Turn it back on', '', 'sm') : btn('off', `Stop ${esc(c.n)}`)}${c.r && !w ? `<a class="btn ghost sm" href="#${c.r}">Open its page</a>` : ''}</div>` : ''}
      ${P.length ? `<h3>Model inputs</h3>${locked() ? '<p class="small">Settings are locked in this mode.</p>' : ''}<div class="ctl-in">${P.map(([k, l, h, lo, hi, st, def]) => { const eff = param(c.id, k), v = draft[k]; return `<label><span class="ctl-l"><b>${esc(l)}</b><output id="ctl-o-${k}">${esc(shown(c, k, v))}</output></span><input type="range" data-ctl="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}" ${locked() || !on(c.id) ? 'disabled' : ''} aria-valuetext="${esc(shown(c, k, v))}"><small>${esc(h)} Normal: ${esc(shown(c, k, def))}.${obj(d.set[c.id])[k] !== undefined && +obj(d.set[c.id])[k] !== eff ? ' Held at a stricter value by the mode or policy.' : ''}</small></label>`; }).join('')}</div>
        ${locked() || !on(c.id) ? '' : `<div class="row">${btn('test', 'Test this change', changed ? '' : 'disabled', 'sm')}${changed ? btn('drop', 'Cancel') : ''}${undo ? btn('undo', 'Undo last change') : ''}${P.some(([k, , , , , , def]) => param(c.id, k) !== def) && !changed ? btn('norm', 'Set back to normal') : ''}</div>`}
        ${U.res ? `<div class="ctl-res" role="status">${pill(U.res.ok ? 'good' : 'bad', U.res.ok ? 'Passed' : 'Didn’t pass')}<ul>${U.res.lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${U.res.ok ? `<label class="field"><span>Why are you changing it?</span><input id="ctl-why" maxlength="240" value="${esc(U.why)}" placeholder="Kept in the record. Leave out health details."></label><div class="row">${btn('apply', 'Apply it', '', 'sm')}</div>` : ''}</div>` : ''}` : ''}
      ${c.id === 'forecast' && OS.engine ? `<h3>Try your own numbers</h3><p class="small">Type one number a day, oldest first, to see what the model does with them. Nothing is saved.</p><form data-submit="ctl-try" class="ctl-try"><label class="field"><span>Signal</span><select name="sig">${OS.engine.SIGS.map((k) => `<option value="${k}" ${U.sig === k ? 'selected' : ''}>${esc((OS.learning.SIG.find((x) => x[0] === k) || [k, k])[1])}</option>`).join('')}</select></label><label class="field"><span>Daily numbers</span><input name="v" value="${esc(U.try)}" maxlength="400" inputmode="decimal" placeholder="52, 55, 49, 58, 61"></label><button class="btn sm">Run the model</button></form><p role="status">${U.tryOut}</p>` : ''}`;
  }
  const row = (c) => `<li role="option" id="ctl-c-${c.id}" data-act="ctl-pick" data-k="${c.id}" aria-selected="${U.sel === c.id}"><span class="ctl-dot" data-on="${on(c.id) ? 1 : 0}"></span><span><b>${esc(c.n)}</b><small>${esc(c.kind)}, ${on(c.id) ? 'on' : 'off'}</small></span></li>`;
  function controlTab() {
    const d = read(), m = mode(), L = list(), f = d.fleet;
    return `${card('Mode', `<div class="ctl-modes" role="group" aria-label="Mode">${MODES.map(([k, l, t]) => `<button type="button" data-act="ctl-mode" data-k="${k}" aria-pressed="${m === k}" ${f && RANK[f.mode] > RANK[k] ? 'disabled' : ''}><b>${l}</b><span>${t}</span></button>`).join('')}</div>${f && f.mode !== 'normal' ? `<p class="ctl-why">Merakinetics has set ${esc((MODES.find((x) => x[0] === f.mode) || [])[1])} mode for everyone${f.why ? `: ${esc(f.why)}` : '.'}</p>` : ''}`)}
      <div class="ctl-two"><section class="card ctl-w"><div class="card-h"><h2 id="ctl-h">Cores</h2><span class="muted small">${L.filter((c) => on(c.id)).length} of ${L.length} on</span></div><p class="small">Scroll to choose one.</p><ul class="ctl-wheel" role="listbox" tabindex="0" aria-labelledby="ctl-h" aria-activedescendant="ctl-c-${U.sel}">${L.map(row).join('')}</ul></section>
        <section class="card" id="ctl-d" aria-live="polite">${detail()}</section></div>
      ${card('Never switched off', `<dl class="ctl-io">${LOCKED.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`)}`;
  }
  const paper = (x) => { const u = OS.engine.linkOf(x); return `${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}<small>${esc(x.j)}${x.j ? ', ' : ''}${x.y || ''}. Grade ${x.g}${x.n ? `, ${x.n.toLocaleString('en-US')} people` : ''}.</small>${x.hi[0] ? `<small>“${esc(x.hi[0])}”</small>` : ''}`; };
  function learnTab() {
    const E = OS.engine; if (!E) return card('Learning', '<p>The engine isn’t in this build.</p>');
    const d = read(), kb = E.data().kb, A = kb.filter((x) => x.g === 'A').length, big = kb.map((x) => x.n).filter(Boolean).sort((a, b) => a - b), W = OS.watch ? OS.watch.data() : null, lt = W && W.last.retract, P = params('library'), tile = (l, v, s) => `<div><span>${l}</span><b class="num">${v}</b><small>${s}</small></div>`;
    return `${card('What Myo has learned from', `<div class="ptb-tiles">${tile('Studies', kb.length, 'in the library')}${tile('Strong evidence', kb.length ? `${Math.round((A / kb.length) * 100)}%` : '0%', 'reviews and guidelines')}${tile('Typical size', big.length ? big[Math.floor(big.length / 2)].toLocaleString('en-US') : 'Unknown', 'people per study')}${tile('Retractions checked', lt ? fmtDate(lt.slice(0, 10)) : 'Not yet', 'against public records')}</div>
        <p>Studies must be: <b>${G[P.grade].toLowerCase()}</b>${P.people ? `, at least <b>${P.people} people</b>` : ''}, no older than <b>${P.years} years</b>. ${P.hold ? 'New ones <b>wait for a person</b>.' : 'New ones join by themselves.'}</p>
        <div class="row">${btn('strengthen', U.busy === 'learn' ? 'Reading…' : 'Read and strengthen now', on('library') && !U.busy ? '' : 'disabled', 'sm')}${btn('limits', 'Change the limits')}</div>${U.err && U.tab === 'learn' ? `<p role="alert">${esc(U.err)}</p>` : ''}
        ${on('library') ? '' : `<p class="ctl-why">${esc(why('library'))}</p>`}<p class="small">Reads public abstracts from Europe PMC, rechecks for retractions and removes what no longer meets the limits. New studies never change Myo’s advice by themselves: they flag it for a person.</p>`)}
      ${card('Waiting for a person', d.queue.length ? `<div class="row">${btn('allA', `Approve all reviews and guidelines (${d.queue.filter((q) => q.x.g === 'A').length})`, locked() ? 'disabled' : '')}</div><ul class="ctl-list">${d.queue.slice(0, 25).map((q) => `<li><div>${paper(q.x)}</div><div class="row">${btn('yes', 'Approve', `data-id="${esc(q.x.id)}" ${locked() ? 'disabled' : ''} aria-label="Approve ${esc(q.x.t.slice(0, 60))}"`)}${btn('no', 'Turn down', `data-id="${esc(q.x.id)}" ${locked() ? 'disabled' : ''} aria-label="Turn down ${esc(q.x.t.slice(0, 60))}"`)}</div></li>`).join('')}</ul>${d.queue.length > 25 ? `<p class="small">Showing the 25 strongest of ${d.queue.length}.</p>` : ''}` : `<p>Nothing is waiting. ${P.hold ? 'New studies will appear here before they join.' : 'Choose Careful mode, or set “Wait for a person” on the Research library, to approve each study first.'}</p>`, d.queue.length ? pill('warn', String(d.queue.length)) : '')}`;
  }
  function checksTab() {
    const c = read().checks, R = c.res || [];
    return card('Safety checks', `<p>Myo asks itself what a reviewer would ask. If a core fails a check, it stops until someone turns it back on.</p><div class="row">${btn('check', 'Run the checks now', '', 'sm')}</div>
      ${R.length ? `<p class="small">Last run ${esc(when(c.at))}. They also run once a day when Myo opens.</p><ul class="ctl-list">${R.map((r) => `<li><div><b>${esc(r.t)}</b>${r.detail ? `<small>${esc(r.detail)}</small>` : ''}</div>${pill(r.ok === true ? 'good' : r.ok === false ? 'bad' : 'warn', r.ok === true ? 'Passed' : r.ok === false ? 'Failed' : 'Look at this')}</li>`).join('')}</ul>` : ''}<p class="small">These are set questions. Passing them doesn’t prove every possible answer is safe.</p>`);
  }
  function rulesTab() {
    const d = read().rules, L = d.items, open = L.filter((x) => !x.dec), V = U.all ? L : open;
    return card('Official notices', `<p>New notices from FDA, FTC and HHS in the US Federal Register that mention AI, health software, health data or supplements. A person decides what each one means for Myo.</p>
      <div class="row">${btn('scan', U.busy === 'rules' ? 'Reading…' : 'Check for new notices', on('rules') && !U.busy ? '' : 'disabled', 'sm')}${L.length ? btn('allr', U.all ? 'Show undecided only' : 'Show all', `aria-pressed="${U.all}"`) : ''}</div>${U.err && U.tab === 'rules' ? `<p role="alert">${esc(U.err)}</p>` : ''}${on('rules') ? '' : `<p class="ctl-why">${esc(why('rules'))}</p>`}
      ${d.last ? `<p class="small">Last read ${esc(when(d.last))}: ${n1(d.read || 0, 'notice')}. ${n1(open.length, 'notice')} still to decide.</p>` : ''}
      ${V.length ? `<ul class="ctl-list">${V.slice(0, 40).map((x) => `<li><div><a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.t)}</a><small>${esc(x.k)}, ${esc(x.by)}, ${esc(fmtDate(x.d))}${x.close && x.close >= dayKey() ? `. Comments close ${esc(fmtDate(x.close))}` : ''}</small>${x.ab ? `<small>${esc(x.ab)}</small>` : ''}</div><label class="field"><span class="sr">Decision for ${esc(x.t.slice(0, 60))}</span><select data-change="ctl-dec" data-id="${esc(x.id)}"><option value="">Decide…</option>${DEC.map(([k, l]) => `<option value="${k}" ${x.dec === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></li>`).join('')}</ul>` : `<p>${d.last ? 'Nothing left to decide.' : 'Not checked yet.'}</p>`}
      <p class="small">This covers federal notices only. State laws, other countries and guidance published elsewhere still need counsel. A decision here isn’t legal advice.</p>`);
  }
  function recordTab() {
    const d = read(), v = verify(), last = d.log[d.log.length - 1], R = d.log.slice(-40).reverse();
    return `${card('Report for a reviewer', `<p>Every core, its limits, the latest checks, decisions on official notices and the full record of changes, in one file. It holds no health data.</p><div class="row">${btn('html', 'Download the report', '', 'sm')}${btn('json', 'Download as data')}</div><p class="small">It supports a review by FDA, FTC, a state or a partner. It isn’t certification or proof of compliance.</p>`)}
      ${card('Record of changes', `<p>${v ? `<b>Entry ${v} doesn’t match the one before it.</b> The record may have been altered.` : 'Every entry matches the one before it.'}${last ? ` Last fingerprint: <code class="ctl-fp">${esc(last.h.slice(0, 16))}</code>` : ''}</p>${R.length ? `<ul class="ctl-list">${R.map((e) => `<li><div><b>${esc(e.what)}</b><small>${esc(when(e.at))}, ${esc(e.who)}${e.from || e.to ? `. ${esc(e.from || 'none')} to ${esc(e.to || 'none')}` : ''}</small>${e.why ? `<small>Why: ${esc(e.why)}</small>` : ''}</div></li>`).join('')}</ul>${d.log.length > 40 ? `<p class="small">Showing the latest 40 of ${d.log.length}. The report has them all.</p>` : ''}` : '<p>No changes yet.</p>'}`, pill(v ? 'bad' : 'good', v ? 'Altered' : 'Intact'))}
      ${admin() ? policyCard() : ''}`;
  }
  function policyCard() {
    const p = U.pol || (U.pol = { mode: 'normal', off: [], why: '' });
    return card('Policy for everyone', `<p>Admins only. Makes the file that can stop a core, or make Myo stricter, on every device. It changes nothing until the website is published with it. Devices pick it up the next time Myo is open and online, and it can never loosen anyone’s limits.</p>
      <form data-submit="ctl-policy" class="ptb-form"><label class="field"><span>Mode for everyone</span><select name="mode">${MODES.map(([k, l]) => `<option value="${k}" ${p.mode === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><fieldset class="ptb-set"><legend>Stop these cores</legend><div class="ctl-ticks">${CORES.map((c) => `<label><input type="checkbox" name="off" value="${c.id}" ${p.off.includes(c.id) ? 'checked' : ''}> ${esc(c.n)}</label>`).join('')}</div></fieldset><label class="field"><span>Reason, shown to members</span><input name="why" maxlength="240" value="${esc(p.why)}"></label><button class="btn sm">Download control-policy.json</button></form>`);
  }
  const TABS = [['control', 'Control'], ['learn', 'Learning'], ['checks', 'Checks'], ['rules', 'Official rules'], ['record', 'Record and report']];
  OS.register('control', {
    title: 'Control room', icon: 'control',
    render() {
      if (!core(U.sel) || !have(core(U.sel))) U.sel = list()[0].id;
      return `${OS.ui.head('Trust', 'Control room', 'Steer, limit or stop every model in Myo, decide what it may learn from, and keep a record a reviewer can follow.')}<div class="cel ctl"><div class="seg kt-tabs cel-scenes" role="tablist" aria-label="Control room">${TABS.map(([k, l]) => `<button type="button" role="tab" aria-selected="${U.tab === k}" data-act="ctl-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${{ control: controlTab, learn: learnTab, checks: checksTab, rules: rulesTab, record: recordTab }[U.tab]()}</div>`;
    },
    mount(root) {
      const W = root.querySelector('.ctl-wheel'), D = root.querySelector('#ctl-d');
      if (U.tab === 'rules' && on('rules') && !U.busy && !U.err && navigator.onLine !== false && Date.now() - (Date.parse(read().rules.last || 0) || 0) > 864e5) setTimeout(scanRules, 50);
      if (!W) return null;
      const rows = [...W.children], H = () => rows[0].offsetHeight || 68; let t = 0;
      const at = () => rows.findIndex((r) => r.dataset.k === U.sel);
      const show = () => { rows.forEach((r) => r.setAttribute('aria-selected', String(r.dataset.k === U.sel))); W.setAttribute('aria-activedescendant', `ctl-c-${U.sel}`); D.innerHTML = detail(); };
      const pick = (i, move) => { const r = rows[clamp(i, 0, rows.length - 1)]; if (move) W.scrollTo({ top: rows.indexOf(r) * H(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (r.dataset.k !== U.sel) { U.sel = r.dataset.k; U.draft = U.res = null; U.why = ''; show(); } };
      W.scrollTop = Math.max(0, at()) * H();
      const scroll = () => { clearTimeout(t); t = setTimeout(() => pick(Math.round(W.scrollTop / H()), false), 110); };
      const key = (e) => { const n = { ArrowDown: 1, ArrowUp: -1, PageDown: 4, PageUp: -4 }[e.key], i = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : n ? at() + n : null; if (i == null) return; e.preventDefault(); pick(i, true); };
      const click = (e) => { const r = e.target.closest('li[data-k]'); if (r) { e.stopPropagation(); pick(rows.indexOf(r), true); } };
      const slide = (e) => { const k = e.target.dataset && e.target.dataset.ctl; if (!k) return; U.draft = U.draft || params(U.sel); U.draft[k] = +e.target.value; const s = shown(core(U.sel), k, U.draft[k]), o = D.querySelector(`#ctl-o-${k}`); if (o) o.textContent = s; e.target.setAttribute('aria-valuetext', s); };
      const slid = (e) => { if (!e.target.dataset || !e.target.dataset.ctl) return; const k = e.target.dataset.ctl; U.res = null; D.innerHTML = detail(); const x = D.querySelector(`[data-ctl="${k}"]`); if (x) x.focus(); };
      const note = (e) => { if (e.target.id === 'ctl-why') U.why = e.target.value; };
      W.addEventListener('scroll', scroll, { passive: true }); W.addEventListener('keydown', key); W.addEventListener('click', click); D.addEventListener('input', slide); D.addEventListener('input', note); D.addEventListener('change', slid);
      return () => { clearTimeout(t); W.removeEventListener('scroll', scroll); W.removeEventListener('keydown', key); W.removeEventListener('click', click); D.removeEventListener('input', slide); D.removeEventListener('input', note); D.removeEventListener('change', slid); };
    }
  });

  /* ── buttons ── */
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'control'; U.err = ''; OS.render(); });
  act('pick', (el) => { if (core(el.dataset.k)) { U.sel = el.dataset.k; U.draft = U.res = null; OS.render(); } });
  function setMode(k, reason) { const d = read(); if (!(k in RANK) || d.mode === k) return; const was = d.mode; d.mode = k; write(d); U.draft = U.res = null; record(`Mode set to ${(MODES.find((m) => m[0] === k) || [])[1]}`, { from: was, to: k, why: reason || '' }); }
  act('mode', (el) => { const k = el.dataset.k; if (k === 'stop' && read().mode !== 'stop' && !window.confirm('Stop every core that can be stopped on this device? Emergency and recall checks stay on, and you can switch back at any time.')) return; setMode(k); OS.toast(`${(MODES.find((m) => m[0] === k) || [])[1]} mode`); OS.render(); });
  function turn(id, to, reason) { const c = core(id); if (!c) return; const d = read(), was = !d.off[id]; if (was === to) return; if (to) delete d.off[id]; else d.off[id] = { at: new Date().toISOString() }; write(d); record(`${c.n} turned ${to ? 'on' : 'off'}`, { core: id, from: was ? 'on' : 'off', to: to ? 'on' : 'off', why: reason || '' }); }
  act('off', () => { turn(U.sel, false); U.draft = U.res = null; OS.toast(`${core(U.sel).n} stopped`); OS.render(); });
  act('on', () => {
    const c = U.sel, o = read().off[c]; if (o && o.auto) { const f = checks().find((r) => r.core === c && r.ok === false); if (f) { OS.toast('It still fails its check, so it stays off.'); return; } }
    turn(c, true); OS.toast(`${core(c).n} is on`); OS.render();
  });
  act('drop', () => { U.draft = U.res = null; OS.render(); });
  act('test', () => { if (!U.draft || locked()) return; U.res = trial(U.sel, U.draft); U.res.for = JSON.stringify(U.draft); record(`${core(U.sel).n}: change tested, ${U.res.ok ? 'passed' : 'didn’t pass'}`, { core: U.sel, to: JSON.stringify(U.draft) }); OS.render(); });
  function apply(id, draft, reason) {
    const c = core(id); if (!c || locked() || !on(id)) return false; const clean = {}; (c.P || []).forEach(([k, , , lo, hi]) => { clean[k] = clamp(Number.isFinite(+draft[k]) ? +draft[k] : param(id, k), lo, hi); });
    if (!trial(id, clean).ok) return false; const d = read(), was = params(id); d.undo = obj(d.undo); d.undo[id] = was; d.set[id] = clean; write(d); record(`${c.n}: inputs changed`, { core: id, from: JSON.stringify(was), to: JSON.stringify(clean), why: reason }); if (id === 'library') prune(); return true;
  }
  act('apply', () => {
    const el = document.getElementById('ctl-why'), w = txt(el ? el.value : U.why, 240); if (w.length < 4) { OS.toast('Say why first. It goes in the record.'); if (el) el.focus(); return; }
    if (!U.res || !U.res.ok || U.res.for !== JSON.stringify(U.draft) || !apply(U.sel, U.draft, w)) { OS.toast('Test it again first.'); return; } U.draft = U.res = null; U.why = ''; OS.toast('Applied and recorded'); OS.render();
  });
  act('undo', () => { const d = read(), u = obj(d.undo)[U.sel]; if (!u || locked()) return; const was = params(U.sel); d.set[U.sel] = u; delete d.undo[U.sel]; write(d); record(`${core(U.sel).n}: last change undone`, { core: U.sel, from: JSON.stringify(was), to: JSON.stringify(u) }); U.draft = U.res = null; OS.toast('Undone'); OS.render(); });
  act('norm', () => { if (locked()) return; const d = read(), was = params(U.sel); d.undo = obj(d.undo); d.undo[U.sel] = was; delete d.set[U.sel]; write(d); record(`${core(U.sel).n}: set back to normal`, { core: U.sel, from: JSON.stringify(was), to: JSON.stringify(params(U.sel)) }); U.draft = U.res = null; OS.toast('Back to normal'); OS.render(); });
  function runModel(sig, text) {
    const E = OS.engine, R = { mood: [1, 5], stress: [1, 5], ready: [0, 100], sleepH: [0, 14], steps: [0, 60000], hrv: [5, 250], rhr: [30, 120] }[sig]; if (!E || !R) return { err: 'Pick a signal.' };
    const v = String(text).split(/[\s,;]+/).filter(Boolean).map(Number); if (v.length < 3 || v.some((x) => !Number.isFinite(x))) return { err: 'Type at least three numbers, separated by commas.' }; const bad = v.find((x) => x < R[0] || x > R[1]); if (bad !== undefined) return { err: `${bad} is outside what Myo accepts for this: ${R[0]} to ${R[1].toLocaleString('en-US')}.` };
    const D = {}; v.slice(-60).forEach((x, i, a) => { D[dayKey(OS.addDays(new Date(), i - a.length))] = { [sig]: x }; }); const f = E.forecast(OS.seed(), sig, D, { ...(U.draft && U.sel === 'forecast' ? U.draft : params('forecast')), force: true });
    return f && f.next ? { f } : { err: `It needs ${param('forecast', 'need')} days before it speaks.` };
  }
  act('try', (f) => { U.sig = f.elements.sig.value; U.try = f.elements.v.value; const r = runModel(U.sig, U.try), k = (x) => (Math.round(x * 10) / 10).toLocaleString('en-US'); U.tryOut = r.err ? esc(r.err) : `Next day: <b>${k(r.f.next.v)}</b>${r.f.unit ? ` ${esc(r.f.unit)}` : ''}, most likely between ${k(r.f.next.lo)} and ${k(r.f.next.hi)}. It leans most on <b>${esc(OS.engine.EXPERTS[r.f.weights.indexOf(Math.max(...r.f.weights))][1].toLowerCase())}</b>.`; OS.render(); });
  act('limits', () => { U.tab = 'control'; U.sel = 'library'; U.draft = U.res = null; OS.render(); });
  act('strengthen', async () => {
    if (U.busy || !on('library')) return; U.busy = 'learn'; U.err = ''; OS.render(); const E = OS.engine, n0 = E.data().kb.length, q0 = read().queue.length;
    try { const full = Date.parse(E.data().last || 0) || 0; if (Date.now() - full > 864e5) { await E.learn(OS.state, true); if (E.state.err) U.err = E.state.err; } else if (OS.watch) await OS.watch.tick('research'); if (!U.err && OS.watch) await OS.watch.tick('retract'); prune(); } catch (e) { U.err = `Couldn’t finish: ${txt(e && e.message, 120)}`; }
    U.busy = ''; const n = E.data().kb.length - n0, q = read().queue.length - q0; if (!U.err) OS.toast(q > 0 ? `${n1(q, 'study', 'studies')} waiting for you` : n > 0 ? `${n1(n, 'study', 'studies')} added` : 'Read and checked. Nothing new to add.'); if (OS.current === 'control') OS.render();
  });
  function approve(ids) { if (locked() || !on('library')) return 0; const d = read(), S = new Set(ids), Q = d.queue.filter((q) => S.has(q.x.id)); if (!Q.length) return 0; d.queue = d.queue.filter((q) => !S.has(q.x.id)); write(d); OS.engine.absorb(Q.map((q) => q.x), true); record(`${n1(Q.length, 'study', 'studies')} approved`, { core: 'library', to: Q.slice(0, 5).map((q) => q.x.id).join(', ') }); return Q.length; }
  act('yes', (el) => { if (approve([el.dataset.id])) OS.toast('Added to the library'); OS.render(); });
  act('allA', () => { const n = approve(read().queue.filter((q) => q.x.g === 'A').map((q) => q.x.id)); OS.toast(n ? `${n1(n, 'study', 'studies')} approved` : 'None to approve'); OS.render(); });
  act('no', (el) => { if (locked()) return; const d = read(), q = d.queue.find((x) => x.x.id === el.dataset.id); if (!q) return; d.queue = d.queue.filter((x) => x !== q); d.no = d.no.concat(q.x.id).slice(-1000); write(d); record('Study turned down', { core: 'library', to: q.x.id }); OS.toast('Turned down. It won’t come back.'); OS.render(); });
  act('check', () => { const bad = runChecks(false).filter((r) => r.ok === false).length; OS.toast(bad ? `${n1(bad, 'check')} failed` : 'All checks passed'); OS.render(); });
  act('scan', scanRules); act('allr', () => { U.all = !U.all; OS.render(); });
  OS.change('ctl-dec', (el) => { const d = read(), x = d.rules.items.find((r) => r.id === el.dataset.id); if (!x || (el.value && !DEC.some(([k]) => k === el.value))) return; const l = (k) => (DEC.find((y) => y[0] === k) || ['', 'undecided'])[1], was = x.dec; x.dec = el.value; write(d); record(`Notice decided: ${x.t.slice(0, 100)}`, { core: 'rules', from: l(was), to: l(x.dec) }); OS.toast('Decision recorded'); el.blur(); OS.render(); });
  act('html', () => save(`myo-control-report-${dayKey()}.html`, reportHTML(), 'text/html')); act('json', () => save(`myo-control-report-${dayKey()}.json`, JSON.stringify(report(), null, 2), 'application/json'));
  act('policy', (f) => { if (!admin()) return; const p = { mode: f.elements.mode.value, off: [...f.querySelectorAll('[name="off"]:checked')].map((x) => x.value), why: txt(f.elements.why.value, 240) }; U.pol = p; if ((p.off.length || p.mode !== 'normal') && p.why.length < 4) { OS.toast('Give a reason. Members will see it.'); return; } save('control-policy.json', JSON.stringify({ format: 'myo-control-policy', at: new Date().toISOString(), mode: p.mode, off: p.off, limits: {}, why: p.why }, null, 2), 'application/json'); record('Policy file for everyone prepared (not published)', { to: `${p.mode}${p.off.length ? `; stop ${p.off.join(', ')}` : ''}`, why: p.why }); });

  /* ── hold the rest of Myo to it ── */
  const stopped = (c) => `${OS.ui.head('Control room', esc(c.n), 'This part of Myo is stopped.')}<section class="card"><p>${esc(why(c.id))}</p><p class="small">Nothing you saved is lost.</p><a class="btn sm" href="#control">Open the Control room</a></section>`;
  const inner = {};
  function wire() {
    CORES.forEach((c) => { const v = c.r && c.gate !== false && OS.views[c.r]; if (!v || v._ctl) return; const render = v.render, mount = v.mount; v._ctl = true; v.render = function (s, sc) { return on(c.id) ? render.call(this, s, sc) : stopped(c); }; v.mount = function (root, s, sc) { return on(c.id) && mount ? mount.call(this, root, s, sc) : undefined; }; });
    if (OS.caps && !inner.caps) { inner.caps = true; let real = OS.caps.sample; Object.defineProperty(OS.caps, 'sample', { configurable: true, enumerable: true, get: () => (on('hosted') ? real : null), set: (v) => { real = v; } }); }
    if (OS.myoAi && !inner.ai) { inner.ai = true; const ready = OS.myoAi.ready; OS.myoAi.ready = function () { return on('hosted') && ready.apply(this, arguments); }; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  setTimeout(loadPolicy, 4000); setInterval(loadPolicy, 6 * 36e5);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') loadPolicy(); });
  setTimeout(() => { try { if (OS.state && Date.now() - (Date.parse(read().checks.at || 0) || 0) > 20 * 36e5) runChecks(true); } catch { /* the page still opens */ } }, 12000);

  OS.control = { KEY, CORES, MODES, read, loadPolicy: () => { asked = 0; return loadPolicy(); }, on, why, reads, param, params, mode, admit, gate, record, verify, sha, trial, apply, turn, setMode, checks, runChecks, policy, report, reportHTML, runModel, scanRules, approve, prune, state: U, setPolicy: (p) => { const d = read(); d.fleet = policy(p); write(d); },
    note: (id) => (on(id) ? '' : `<div class="banner" role="status"><div><b>${esc(core(id).n)} is stopped.</b> ${esc(why(id))}</div><a class="btn ghost sm" href="#control">Control room</a></div>`),
    status() { const m = mode(), n = list().filter((c) => !on(c.id)).length; return m !== 'normal' ? [`${(MODES.find((x) => x[0] === m) || [])[1]} mode`, 'warn'] : n ? [`${n1(n, 'core')} stopped`, 'warn'] : ['Every core inside its limits', 'good']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BIOMECHANICS LAB: joint angles from a motion-capture file (OpenCap, OpenSim) ═══
   Open an OpenSim motion file (.mot or .sto: a header ending in "endheader", then a row of column names and one row
   per frame) such as the kinematics OpenCap produces from smartphone video, or a CSV/TSV with a time column. Myo reads it
   on this device and shows, for every joint coordinate: its range over the trial, a chart over time, and for paired
   joints (names ending _r and _l) the limb symmetry index, smaller range ÷ larger range. Angles in radians are converted
   to degrees; pelvis translations (_tx, _ty, _tz) stay in metres and are left out of the angle table.
   Raw frames are never stored or sent; a saved trial keeps only its name, length and the range of each coordinate
   (localStorage "myo-biomech"). A movement summary for coaches and physiotherapists, not a diagnosis. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate } = OS;
  const KEY = 'myo-biomech';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { trials: [] }; } catch { return { trials: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save.'); } };
  const B = { trial: null, pick: [], err: '', busy: false };
  const NAMES = { pelvis_tilt: 'Pelvic tilt', pelvis_list: 'Pelvic list', pelvis_rotation: 'Pelvic rotation', hip_flexion: 'Hip flexion', hip_adduction: 'Hip adduction', hip_rotation: 'Hip rotation',
    knee_angle: 'Knee flexion', ankle_angle: 'Ankle dorsiflexion', subtalar_angle: 'Subtalar (inversion)', mtp_angle: 'Big-toe joint', lumbar_extension: 'Lumbar extension', lumbar_bending: 'Lumbar side bend',
    lumbar_rotation: 'Lumbar rotation', arm_flex: 'Shoulder flexion', arm_add: 'Shoulder adduction', arm_rot: 'Shoulder rotation', elbow_flex: 'Elbow flexion', pro_sup: 'Forearm pronation', wrist_flex: 'Wrist flexion', wrist_dev: 'Wrist deviation' };
  const side = (c) => (/_r$/.test(c) ? 'r' : /_l$/.test(c) ? 'l' : '');
  const base = (c) => c.replace(/_(r|l)$/, '');
  const nice = (c) => { const b = base(c), n = NAMES[b] || b.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase()); return side(c) ? `${n}, ${side(c) === 'r' ? 'right' : 'left'}` : n; };
  const isTrans = (c) => /_t[xyz]$/.test(c);

  /* ── reading a file ── */
  function parse(text, name) {
    const lines = text.replace(/\r/g, '').split('\n');
    let i = lines.findIndex((l) => /^\s*endheader\s*$/i.test(l)), deg = true;
    const head = i >= 0 ? lines.slice(0, i).join('\n') : '';
    if (/inDegrees\s*=\s*no/i.test(head)) deg = false;
    if (i < 0) i = -1;
    let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
    const split = (l) => l.trim().split(/[\t,; ]+/);
    const cols = split(lines[j] || '');
    if (!cols.length || !/^time$/i.test(cols[0])) throw new Error('No time column found. Open an OpenSim .mot or .sto file (OpenCap’s kinematics), or a table whose first column is time.');
    const rows = [];
    for (let k = j + 1; k < lines.length; k++) { if (!lines[k].trim()) continue; const v = split(lines[k]).map(Number); if (v.length === cols.length && v.every(Number.isFinite)) rows.push(v); }
    if (rows.length < 5) throw new Error('Fewer than 5 frames of numbers were found in that file.');
    const t = rows.map((r) => r[0]), dur = t[t.length - 1] - t[0], rate = dur > 0 ? Math.round((rows.length - 1) / dur) : null;
    const data = {}, toDeg = 180 / Math.PI;
    cols.slice(1).forEach((c, n) => { data[c] = rows.map((r) => (!deg && !isTrans(c) ? r[n + 1] * toDeg : r[n + 1])); });
    return { name: String(name || 'motion file').slice(0, 80), t, data, dur, rate, frames: rows.length, deg };
  }
  function stats(tr) {
    const out = {};
    Object.entries(tr.data).forEach(([c, v]) => { let mn = Infinity, mx = -Infinity; v.forEach((x) => { if (x < mn) mn = x; if (x > mx) mx = x; }); out[c] = { min: mn, max: mx, range: mx - mn }; });
    return out;
  }
  // paired joints: the limb symmetry index (smaller range ÷ larger range), largest gaps first
  function pairs(st) {
    const out = [];
    Object.keys(st).filter((c) => side(c) === 'r' && !isTrans(c)).forEach((c) => {
      const l = base(c) + '_l'; if (!st[l]) return;
      const R = st[c].range, L = st[l].range, hi = Math.max(R, L);
      if (hi < 2) return;   // a joint that barely moves in this trial
      out.push({ b: base(c), R, L, lsi: Math.round((Math.min(R, L) / hi) * 100), weaker: R < L ? 'right' : L < R ? 'left' : '' });
    });
    return out.sort((a, b) => a.lsi - b.lsi);
  }

  // a labelled example: six seconds of steady walking with a smaller left knee range
  function sample() {
    const hz = 60, n = hz * 6, cols = ['time', 'pelvis_tilt', 'pelvis_list', 'pelvis_rotation', 'pelvis_tx', 'pelvis_ty', 'pelvis_tz', 'hip_flexion_r', 'hip_adduction_r', 'knee_angle_r', 'ankle_angle_r', 'hip_flexion_l', 'hip_adduction_l', 'knee_angle_l', 'ankle_angle_l', 'lumbar_extension'];
    const rows = [];
    for (let k = 0; k < n; k++) {
      const s = k / hz, ph = 2 * Math.PI * s * 0.95, pl = ph + Math.PI, knee = (p, a) => a * Math.max(0, Math.sin(p - 0.6)) ** 2 + 6 * Math.max(0, Math.sin(p + 1.2));
      rows.push([s, -8 + 2 * Math.sin(2 * ph), 3 * Math.sin(ph), 5 * Math.sin(ph + 0.3), s * 1.25, 0.95 + 0.02 * Math.sin(2 * ph), 0.01 * Math.sin(ph),
        12 + 20 * Math.sin(ph), 4 * Math.sin(ph + 0.8), knee(ph, 62), 8 * Math.sin(ph - 1.1), 12 + 19 * Math.sin(pl), 4 * Math.sin(pl + 0.8), knee(pl, 51), 7.5 * Math.sin(pl - 1.1), -3 + 2 * Math.sin(2 * ph)]
        .map((x, i) => (i === 0 ? x.toFixed(4) : x.toFixed(3))));
    }
    return `Coordinates\nversion=1\nnRows=${n}\nnColumns=${cols.length}\ninDegrees=yes\nendheader\n${cols.join('\t')}\n${rows.map((r) => r.join('\t')).join('\n')}\n`;
  }

  /* ── the chart: up to three coordinates over time ── */
  const COL = ['var(--accent)', '#c8413b', '#2e9e6b'];
  function chart(tr) {
    const P = B.pick.filter((c) => tr.data[c]).slice(0, 3); if (!P.length) return '<p class="small muted">Pick a joint below to chart it.</p>';
    const W = 760, H = 260, pad = 36, t0 = tr.t[0], t1 = tr.t[tr.t.length - 1], all = P.flatMap((c) => tr.data[c]), lo = Math.min(...all), hi = Math.max(...all), span = hi - lo || 1;
    const X = (t) => pad + ((t - t0) / (t1 - t0 || 1)) * (W - pad - 10), Y = (v) => H - 24 - ((v - lo) / span) * (H - 44);
    const step = Math.max(1, Math.floor(tr.t.length / 600));
    const lines = P.map((c, i) => `<polyline fill="none" stroke="${COL[i]}" stroke-width="2" points="${tr.t.filter((_, k) => k % step === 0).map((t, k) => `${X(t).toFixed(1)},${Y(tr.data[c][k * step]).toFixed(1)}`).join(' ')}"/>`).join('');
    const ticks = [lo, (lo + hi) / 2, hi].map((v) => `<text x="4" y="${Y(v) + 4}" class="bm-ax">${v.toFixed(0)}°</text><line x1="${pad}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" class="bm-grid"/>`).join('');
    return `<svg class="bm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(P.map(nice).join(', '))} over ${tr.dur.toFixed(1)} seconds">${ticks}${lines}<text x="${W - 10}" y="${H - 6}" text-anchor="end" class="bm-ax">${tr.dur.toFixed(1)} s</text></svg>
      <p class="bm-key small">${P.map((c, i) => `<span><i style="background:${COL[i]}"></i>${esc(nice(c))}</span>`).join('')}</p>`;
  }

  function result(tr) {
    const st = stats(tr), pr = pairs(st), coords = Object.keys(st).filter((c) => !isTrans(c));
    const single = coords.filter((c) => !side(c));
    return `<section class="card"><div class="card-h"><h2>${esc(tr.name)}</h2><span class="muted small">${tr.dur.toFixed(1)} s · ${tr.frames} frames${tr.rate ? ` · ${tr.rate} per second` : ''}${tr.deg ? '' : ' · converted from radians'}</span></div>
        ${chart(tr)}
        <div class="chips bm-pick">${coords.map((c) => `<button class="chip-btn ${B.pick.includes(c) ? 'on' : ''}" data-act="bm-pick" data-c="${esc(c)}" aria-pressed="${B.pick.includes(c)}">${esc(nice(c))}</button>`).join('')}</div>
        <div class="row"><button class="btn sm" data-act="bm-save">Save this trial’s summary</button><button class="link small" data-act="bm-close">Close</button></div></section>
      <div class="grid g-2">${pr.length ? `<section class="card"><div class="card-h"><h2>Left and right</h2><span class="muted small">Range in this trial</span></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Joint</th><th class="num">Right</th><th class="num">Left</th><th class="num">Symmetry</th></tr></thead><tbody>${pr.map((x) => `<tr><td>${esc(NAMES[x.b] || x.b)}</td><td class="num">${x.R.toFixed(0)}°</td><td class="num">${x.L.toFixed(0)}°</td><td class="num">${pill(x.lsi >= 90 ? 'good' : x.lsi >= 80 ? 'muted' : 'warn', `${x.lsi}%`)}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Symmetry is the smaller side’s range as a share of the larger side’s. Largest gaps first. One trial varies; compare like with like, and talk through a lasting gap with a physio or coach. The <a href="#symmetry">Symmetry lab</a> has left-right tests and retraining for the weaker side.</p></section>` : ''}
        <section class="card"><div class="card-h"><h2>Every joint</h2></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Coordinate</th><th class="num">Lowest</th><th class="num">Highest</th><th class="num">Range</th></tr></thead><tbody>${[...single, ...coords.filter((c) => side(c))].map((c) => `<tr><td>${esc(nice(c))}</td><td class="num">${st[c].min.toFixed(0)}°</td><td class="num">${st[c].max.toFixed(0)}°</td><td class="num">${st[c].range.toFixed(0)}°</td></tr>`).join('')}</tbody></table></div></section></div>`;
  }

  OS.register('biomech', {
    title: 'Biomechanics lab', icon: 'motion',
    render() {
      const H = read().trials;
      return `${OS.ui.head('Training · movement', 'Biomechanics lab', 'Joint angles from a motion-capture file, read on this device: OpenCap’s smartphone motion capture, OpenSim, or any table with a time column. See every joint’s range, chart it, and compare left with right.')}
        ${B.trial ? result(B.trial) : `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Open a motion file</h2>${pill('muted', 'Read on this device')}</div>
            <label class="field" for="bm-file"><span>OpenSim motion file (.mot or .sto), or CSV with a time column</span><input id="bm-file" type="file" accept=".mot,.sto,.csv,.tsv,.txt" data-change="bm-file"></label>
            ${B.err ? `<p class="acct-err" role="alert">${esc(B.err)}</p>` : ''}
            <div class="row"><button class="btn ghost sm" data-act="bm-sample">Try a sample walk</button></div>
            <p class="fine">The sample is made-up data, labelled as an example. Nothing in the file leaves this device, and only a summary is kept if you save it.</p></section>
          <section class="card"><div class="card-h"><h2>Getting a file from OpenCap</h2></div>
            <ol class="aft-steps small"><li>Record a movement with OpenCap: two iPhones on tripods give the most accurate result; a one-phone mode is in beta.</li>
              <li>In OpenCap’s web app, open the session and download its data.</li>
              <li>In the download, open the OpenSim data, then the kinematics folder: each trial is a .mot file.</li>
              <li>Open that file here.</li></ol>
            <p class="fine">OpenCap is open-source software from Stanford University and the University of Utah, free for research and education; check its terms for commercial use. Myo isn’t affiliated with it. <a href="https://www.opencap.ai/" target="_blank" rel="noopener noreferrer">opencap.ai ↗</a></p></section></div>`}
        ${H.length ? `<section class="card"><div class="card-h"><h2>Saved trials</h2><span class="muted small">On this device</span></div>
          <ul class="aft-list small">${H.slice().reverse().map((x, i) => { const p = pairs(x.st || {}); return `<li><b>${esc(x.name)}</b> · ${esc(fmtDate(x.at))} · ${x.dur.toFixed(1)} s${p.length ? ` · lowest symmetry ${esc(NAMES[p[0].b] || p[0].b)} ${p[0].lsi}%` : ''} <button class="link small" data-act="bm-del" data-i="${H.length - 1 - i}">Remove</button></li>`; }).join('')}</ul></section>` : ''}
        <section class="card"><div class="card-h"><h2>What this is</h2></div>
          <p class="small">OpenSim models the bones, joints and muscles of the body, and OpenCap uses it to turn smartphone video into joint angles and the forces behind them, validated against laboratory motion capture. Myo reads the joint angles. Use them to see how a movement changes over weeks, or how two sides compare; they are not a diagnosis, and Myo doesn’t change training from them on its own.</p>
          <ul class="small bm-src">${[['OpenSim: open-source software to create and analyze dynamic simulations of movement', 18018689, 'Delp 2007'], ['OpenCap: human movement dynamics from smartphone videos', 37856442, 'Uhlrich 2023']].map(([t, id, a]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener noreferrer">${esc(a)}</a>: ${esc(t)}</li>`).join('')}</ul></section>`;
    }
  });
  const open = (tr) => { B.trial = tr; B.err = ''; const st = stats(tr); const ks = Object.keys(st).filter((c) => base(c) === 'knee_angle'); B.pick = ks.length ? ks : Object.keys(st).filter((c) => !isTrans(c)).slice(0, 2); OS.render(); };
  OS.change('bm-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    if (f.size > 40 * 1048576) { B.err = 'That file is over 40 MB. Open a single trial’s .mot file.'; OS.render(); return; }
    try { open(parse(await f.text(), f.name)); } catch (e) { B.err = e.message || String(e); OS.render(); }
  });
  OS.act('bm-sample', () => { try { open(parse(sample(), 'Example walk (made-up data)')); } catch (e) { B.err = String(e.message || e); OS.render(); } });
  OS.act('bm-pick', (el) => { const c = el.dataset.c; B.pick = B.pick.includes(c) ? B.pick.filter((x) => x !== c) : [...B.pick, c].slice(-3); OS.render(); });
  OS.act('bm-close', () => { B.trial = null; OS.render(); });
  OS.act('bm-save', () => {
    const tr = B.trial; if (!tr) return;
    const st = stats(tr), keep = Object.fromEntries(Object.entries(st).filter(([c]) => !isTrans(c)).map(([c, v]) => [c, { min: +v.min.toFixed(1), max: +v.max.toFixed(1), range: +v.range.toFixed(1) }]));
    const d = read(); d.trials = d.trials.concat([{ at: dayKey(), name: tr.name, dur: tr.dur, st: keep }]).slice(-30); write(d);
    OS.render(); OS.toast('Saved the summary on this device. The frames themselves weren’t kept.');
  });
  OS.act('bm-del', (el) => { const d = read(); d.trials.splice(+el.dataset.i, 1); write(d); OS.render(); });
  OS.biomech = { read, parse, stats, pairs, sample };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EMOTIONS: understand an emotion as it happens, notice your patterns, and steer what you do next ═══
   Families · five widely studied emotion families (enjoyment, sadness, fear, anger, disgust): what each usually signals,
              what tends to help and what to watch for, in Myo's own words. Research also finds many more blended
              categories (Cowen and Keltner 2017), so the log takes your own word too.
   Log      · one emotional episode at a time: what set it off, the feeling and how strong, where you felt it, what you did
              and whether it helped. Kept on this device only (localStorage "myo-emotions"): never synced, never sent to
              Myo AI.
   Patterns · over 30 days: which families come up, how strong, what helped, common triggers and times of day
   Steer it · methods with evidence behind them: naming the feeling, rethinking the situation, changing the situation or
              your focus, calming the body, talking it through; and when to get help
   Self-awareness, not diagnosis or therapy. */
(function () {
  'use strict';
  const { esc, pill, dayKey } = OS;
  const KEY = 'myo-emotions';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { log: [] }; } catch { return { log: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This browser couldn’t save.'); } };
  const E = { tab: 'now', fam: null };
  const FAM = [
    ['enjoyment', 'Enjoyment', '#e0a321', 'Something good: pleasure, connection, achievement, relief, wonder.', 'Notice what caused it, savour it, share it.', 'Chasing it in ways that cost you later.'],
    ['sadness', 'Sadness', '#4f7fd1', 'A loss: of a person, a hope, your health or a role.', 'Let it run its course, rest, reach out and accept comfort.', 'Shutting people out for weeks, or sadness that doesn’t lift.'],
    ['fear', 'Fear', '#8b5bd6', 'A threat, real or imagined, now or ahead.', 'Check how real and how likely it is, prepare, act on what you can control.', 'Avoiding more and more of your life.'],
    ['anger', 'Anger', '#d0453f', 'Something in your way, or something unfair.', 'Name the problem, ask for what you need, set a clear limit.', 'Attacking, holding grudges, or saying what you can’t take back.'],
    ['disgust', 'Disgust', '#3f9c6d', 'Something to reject: spoiled, harmful, or morally wrong.', 'Step back and protect yourself or others.', 'Turning it into contempt for people.'],
    ['mixed', 'Mixed or other', '#7a8699', 'Many feelings blend: awe, nostalgia, shame, pride, confusion.', 'Name it in your own words; that alone helps.', 'Forcing it into one box.']
  ];
  const famOf = (k) => FAM.find((f) => f[0] === k) || FAM[5];
  const BODY = ['Chest', 'Stomach', 'Throat', 'Face', 'Jaw', 'Shoulders', 'Hands', 'Whole body'];
  const SRC = [['Putting feelings into words: affect labeling disrupts amygdala activity', 17576282, 'Lieberman 2007'], ['Two emotion regulation processes: reappraisal and suppression', 12916575, 'Gross 2003'],
    ['Dealing with feeling: a meta-analysis of emotion regulation strategies', 22582737, 'Webb 2012'], ['Self-report captures 27 distinct categories of emotion', 28874542, 'Cowen 2017']];
  const cite = (i) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${SRC[i][1]}/" target="_blank" rel="noopener noreferrer">${esc(SRC[i][2])}</a>`;

  function now() {
    const nowISO = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); })();
    return `<section class="card"><div class="card-h"><h2>What’s happening?</h2>${pill('muted', 'On this device only')}</div>
      <p class="small">An emotion runs like a short story: something sets it off, you feel it in your body and mind, then you do something. Catching each part makes the next one easier to choose.</p>
      <form data-submit="emo-save" class="form-grid emo-form">
        <label class="field" for="emo-trig"><span>1 · What set it off?</span><input id="emo-trig" name="trig" maxlength="120" placeholder="e.g. a message from work, a late train" required></label>
        <fieldset class="emo-fams"><legend>2 · Which feeling is closest?</legend>${FAM.map(([k, n, c]) => `<label class="emo-f"><input type="radio" name="fam" value="${k}" ${E.fam === k ? 'checked' : ''} required><span style="--c:${c}">${esc(n)}</span></label>`).join('')}</fieldset>
        <label class="field" for="emo-word"><span>In your own word (optional)</span><input id="emo-word" name="word" maxlength="30" placeholder="e.g. irritated, dread, proud"></label>
        <label class="field" for="emo-int"><span>How strong, 1 to 10</span><input id="emo-int" name="int" type="range" min="1" max="10" value="5"></label>
        <fieldset class="emo-body"><legend>Where do you feel it? (optional)</legend>${BODY.map((b) => `<label><input type="checkbox" name="body" value="${b}"> ${b}</label>`).join('')}</fieldset>
        <label class="field" for="emo-resp"><span>3 · What did you do, or what do you feel like doing?</span><input id="emo-resp" name="resp" maxlength="120"></label>
        <label class="field" for="emo-help"><span>Did it help?</span><select id="emo-help" name="help"><option value="">Not yet / not sure</option><option value="yes">Yes</option><option value="some">Somewhat</option><option value="no">No</option></select></label>
        <label class="field" for="emo-at"><span>When</span><input id="emo-at" name="at" type="datetime-local" value="${nowISO}" max="${nowISO}"></label>
        <div class="form-end"><button class="btn">Save</button></div></form>
      <p class="fine">If you’re thinking about harming yourself, or feel unsafe, call your local emergency number now; in the US, call or text 988. <a href="#mind">Mind</a> has support and self-checks.</p></section>`;
  }

  function families() {
    return `<section class="card"><div class="card-h"><h2>Five emotion families</h2><span class="muted small">What each usually tells you</span></div>
      <div class="emo-grid">${FAM.map(([k, n, c, sig, help, watch]) => `<article class="emo-card" style="--c:${c}"><h3>${esc(n)}</h3><p class="small"><b>Signals:</b> ${esc(sig)}</p><p class="small"><b>Helps:</b> ${esc(help)}</p><p class="small"><b>Watch for:</b> ${esc(watch)}</p></article>`).join('')}</div>
      <p class="fine">Scientists still debate how many emotions there are. These five families are widely studied; one large study found 27 distinct categories that blend into each other (${cite(3)}). Emotions aren’t good or bad: each carries information, and what you do with it is the part you can steer. Explore further: <a href="https://atlasofemotions.org/" target="_blank" rel="noopener noreferrer">Atlas of Emotions ↗</a>, Paul and Eve Ekman’s interactive map, and Google and UC Berkeley’s <a href="https://artsexperiments.withgoogle.com/art-emotions-map/" target="_blank" rel="noopener noreferrer">Art Emotions Map ↗</a> of 25 feelings people found in art.</p></section>`;
  }

  function patterns() {
    const since = dayKey(new Date(Date.now() - 30 * 864e5)), L = read().log.filter((x) => x.d >= since);
    if (L.length < 3) return `<section class="card"><div class="card-h"><h2>Your patterns</h2></div><p class="small muted">Log three or more moments to see your patterns. ${L.length ? `${L.length} so far this month.` : ''}</p></section>`;
    const by = FAM.map(([k, n, c]) => { const x = L.filter((e) => e.fam === k); return { k, n, c, count: x.length, avg: x.length ? x.reduce((a, e) => a + e.int, 0) / x.length : 0 }; }).filter((x) => x.count);
    const max = Math.max(...by.map((x) => x.count)), rated = L.filter((e) => e.help), helped = rated.filter((e) => e.help === 'yes' || e.help === 'some').length;
    const STOP = new Set('a an the to of and or in on at for with from my me i was is it this that be by about after before when then got get just'.split(' '));
    const words = {}; L.forEach((e) => String(e.trig || '').toLowerCase().split(/[^a-z']+/).filter((w) => w.length > 2 && !STOP.has(w)).forEach((w) => { words[w] = (words[w] || 0) + 1; }));
    const top = Object.entries(words).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const tod = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 }; L.forEach((e) => { const h = +String(e.at || '').slice(11, 13); tod[h >= 5 && h < 12 ? 'Morning' : h >= 12 && h < 17 ? 'Afternoon' : h >= 17 && h < 22 ? 'Evening' : 'Night']++; });
    const worked = L.filter((e) => e.help === 'yes' && e.resp).slice(-3).reverse();
    return `<section class="card"><div class="card-h"><h2>Your patterns</h2><span class="muted small">${L.length} moments in 30 days</span></div>
      <ul class="emo-bars">${by.map((x) => `<li><span>${esc(x.n)}</span><span class="emo-bar"><i style="width:${(x.count / max) * 100}%;background:${x.c}"></i></span><b class="num">${x.count}</b><span class="small muted">avg ${x.avg.toFixed(1)}/10</span></li>`).join('')}</ul>
      <p class="small">${rated.length ? `What you did helped in ${helped} of ${rated.length} moments you rated.` : 'Rate whether what you did helped, to see which responses work for you.'} Most often: ${esc(Object.entries(tod).sort((a, b) => b[1] - a[1])[0][0].toLowerCase())}.</p>
      ${top.length ? `<p class="small"><b>Words that keep coming up in what set it off:</b> ${top.map(([w, n]) => `${esc(w)} (${n})`).join(', ')}</p>` : ''}
      ${worked.length ? `<p class="small"><b>Responses that helped:</b> ${worked.map((e) => `“${esc(e.resp)}”`).join('; ')}</p>` : ''}
      <ul class="aft-list small emo-log">${L.slice().reverse().slice(0, 8).map((e) => `<li><b style="color:${famOf(e.fam)[2]}">${esc(e.word || famOf(e.fam)[1])}</b> ${e.int}/10 · ${esc(String(e.at || '').replace('T', ' '))} · ${esc(e.trig)}${e.help ? ` · helped: ${esc(e.help === 'some' ? 'somewhat' : e.help)}` : ''}</li>`).join('')}</ul>
      <p class="row"><button class="link small" data-act="emo-clear-ask">Delete my emotion log</button></p>${E.confirm ? '<div class="confirm" role="group" aria-label="Delete the log"><p><b>Delete every moment you logged?</b> It can’t be undone.</p><div class="row"><button class="btn danger" data-act="emo-clear">Delete</button><button class="btn ghost" data-act="emo-clear-cancel">Keep</button></div></div>' : ''}</section>`;
  }

  function steer() {
    const S = [
      ['Name it', `Put the feeling into words, even just to yourself: in brain scans, naming a feeling calmed the brain’s alarm centre (${cite(0)}).`],
      ['Rethink it', `Look at the situation another way: what else could explain it, what would you tell a friend, how much will it matter in a month? People who rethink situations more often report more positive feeling and well-being than people who bottle feelings up (${cite(1)}).`],
      ['Change the situation or your focus', `Step away, change what you can, or turn your attention to something else for a while. In a large meta-analysis, rethinking a situation shifted emotions reliably, while hiding a feeling changed what showed more than what was felt (${cite(2)}).`],
      ['Calm the body', 'Slow your breathing to about six breaths a minute for a few minutes, walk, or loosen your jaw and shoulders. <a href="#practice">Mind-body practice</a> has guided breathing.'],
      ['Talk it through', 'Tell someone you trust what happened and what you felt. Saying it out loud often makes the next step clearer.'],
      ['Get help when it’s too much', 'If a feeling won’t lift for two weeks or more, gets in the way of daily life, or you think about harming yourself, talk to a doctor or counsellor. In an emergency, call your local emergency number; in the US, call or text 988.']
    ];
    return `<section class="card"><div class="card-h"><h2>Steer what happens next</h2></div><ol class="gov-rules">${S.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small muted block">${d}</span></li>`).join('')}</ol>
      <p class="fine">Sources: ${SRC.map((x, i) => cite(i)).join(', ')}. More for your mind: <a href="#mind">Mind</a> (check-ins and self-checks), <a href="#mindset">Mindset training</a>, <a href="#neuro">Brain chemistry</a>.</p></section>`;
  }

  OS.register('emotions', {
    title: 'Emotions', icon: 'mind',
    render() {
      const TABS = [['now', 'Log a moment'], ['patterns', 'Your patterns'], ['learn', 'Families and methods']];
      const body = E.tab === 'patterns' ? patterns() : E.tab === 'learn' ? families() + steer() : now() + steer();
      return `${OS.ui.head('Life · mind', 'Emotions', 'Understand an emotion as it happens, see your own patterns over time, and steer what you do next. Your log stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Emotions">${TABS.map(([k, l]) => `<button role="tab" class="${E.tab === k ? 'on' : ''}" aria-selected="${E.tab === k}" data-act="emo-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="aft">${body}</div>
        <p class="fine">For self-awareness, not diagnosis or therapy. Your log is never synced and never sent to Myo AI.</p>`;
    }
  });
  OS.act('emo-tab', (el) => { E.tab = el.dataset.t; E.confirm = false; OS.render(); });
  OS.act('emo-save', (f) => {
    const X = f.elements, fam = (f.querySelector('input[name=fam]:checked') || {}).value;
    if (!fam) { OS.toast('Pick the feeling that’s closest'); return; }
    const at = X.at.value || new Date().toISOString().slice(0, 16), e = { at, d: at.slice(0, 10), trig: X.trig.value.trim().slice(0, 120), fam, word: X.word.value.trim().slice(0, 30), int: Math.max(1, Math.min(10, +X.int.value || 5)),
      body: [...f.querySelectorAll('input[name=body]:checked')].map((x) => x.value), resp: X.resp.value.trim().slice(0, 120), help: X.help.value };
    const d = read(); d.log = d.log.concat([e]).slice(-1000); write(d);
    E.fam = null; OS.render();
    const n = d.log.filter((x) => x.fam === fam && x.d >= dayKey(new Date(Date.now() - 30 * 864e5))).length;
    OS.toast(`Saved on this device. ${n > 1 ? `${famOf(fam)[1]} ${n} times in 30 days.` : 'Naming it is the first step.'}`);
  });
  OS.act('emo-clear-ask', () => { E.confirm = true; OS.render(); });
  OS.act('emo-clear-cancel', () => { E.confirm = false; OS.render(); });
  OS.act('emo-clear', () => { write({ log: [] }); E.confirm = false; OS.render(); OS.toast('Your emotion log was deleted from this device'); });
  OS.emotions = { read, FAM };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — SELF-LEARNING ENGINE: Myo learns from research, from your data and from its own results, and shows the proof ═══
   The loop  · four sources: your own record (private, on this device), the results of Myo's own features (experiments,
               actions, retests), public peer-reviewed research, and shared learning across members (in design, off,
               nothing sent). Collect → curate → learn → decide → measure, then round again.
   Forecasts · Myo predicts tomorrow's HRV, resting heart rate, sleep, readiness, mood, stress and steps with seven small
               forecasters (population guess, your average, yesterday, last 7 days, same weekday, your trend, a linked
               signal). Every day it scores each one against what really happened and re-weights them (exponential
               weights, "Hedge"), so the mix that works for you wins. It is tested walk-forward: each forecast uses only
               the days before it. Skill = how much smaller Myo's error is than a population guess.
   Next test · Thompson sampling over Optimize's levers: a belief per lever starts from its evidence grade and moves with
               your own before-and-after results. Myo samples from each belief, so uncertain levers sometimes come first:
               testing them teaches it the most. Clinical and supplement levers are left out; training levers pause while
               you recover from surgery.
   Research  · a refinery for public studies (Europe PMC, peer-reviewed, English): fetch the most cited and the newest
               trials, meta-analyses and guidelines per topic → clean (no abstract, retracted, animal-only, letters) →
               calibrate (evidence grade, citations, recency, sample size, relevance) → remove duplicates → compose a
               balanced library → keep two highlight sentences per study. Weekly refresh once you have a library.
               Only topic words are sent; topics from your record only if you turn that on.
   Search    · ask the research: Europe PMC results re-ranked here with BM25 × evidence × recency × citations, with the
               sentences that answer your words. Only what you type is sent.
   Model card· what the engine is (small, inspectable models on this device, not a large language model), how it is
               scored, its limits, what it never does, and a download of everything it has learned.
   Privacy: the library, runs and settings stay on this device (localStorage "myo-engine"); forecasts and beliefs are
   computed from the record each time. Myo AI gets numbers and study titles only. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-engine';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.kb = Array.isArray(d.kb) ? d.kb : []; d.runs = Array.isArray(d.runs) ? d.runs : []; d.prefs = Object.assign({ auto: true, personal: false }, d.prefs || {}); return d; }
  const EN = { tab: 'loop', sig: 'hrv', example: false, busy: '', err: '', q: '', strong: false, res: null, topic: 'all', grade: 'all' };
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  /* ── forecasts: seven small forecasters, re-weighted every day by how they did ── */
  const SIGS = ['hrv', 'rhr', 'sleepH', 'ready', 'mood', 'stress', 'steps'];
  const PARTNER = { hrv: 'sleepH', rhr: 'sleepH', ready: 'sleepH', mood: 'sleepH', stress: 'sleepH', sleepH: 'stress', steps: 'ready' };
  const EXPERTS = [['pop', 'Population guess'], ['you', 'Your average'], ['last', 'Yesterday'], ['week', 'Last 7 days'], ['dow', 'Same weekday'], ['trend', 'Your trend'], ['link', 'Linked signal']];
  const RANGE = { mood: [1, 5], stress: [1, 5], ready: [0, 100], sleepH: [0, 14], steps: [0, 60000], hrv: [5, 250], rhr: [30, 120] };
  const ETA = 1, GAMMA = 0.95, NEED = 3;
  // the Control room (js/control.js) can stop a part, set its inputs inside fixed limits, and hold new studies for a person
  const isOn = (id) => !OS.control || OS.control.on(id), input = (id, k, def) => (OS.control ? OS.control.param(id, k) : def), note = (id) => (OS.control ? OS.control.note(id) : '');
  function days(s) {
    if (EN.example && OS.insights) return OS.insights.exampleDays();
    if (!OS.insights) return {};
    const st = OS.insights.state, was = st.example; st.example = false;
    try { return OS.insights.daily(s); } finally { st.example = was; }
  }
  function ols(xs, ys) {
    const n = xs.length; if (n < 2) return null; const mx = mean(xs), my = mean(ys); let sxx = 0, sxy = 0;
    for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) ** 2; sxy += (xs[i] - mx) * (ys[i] - my); }
    return sxx ? { b: sxy / sxx, a: my - (sxy / sxx) * mx } : null;
  }
  function predict(H, pairs, P, py, dow) {
    const v = H.map((h) => h.v), you = OS.learning.posterior(P.mu0, P.s0, P.sw, v).mu;
    const w7 = v.slice(-7), same = H.filter((h) => h.dow === dow).map((h) => h.v), t14 = v.slice(-14);
    let trend = you; if (t14.length >= 7) { const f = ols(t14.map((_, i) => i), t14); if (f) trend = mean(t14) + 0.5 * f.b * ((t14.length + 1) / 2); }
    let link = you; if (pairs.length >= 10 && py != null) { const f = ols(pairs.map((p) => p[0]), pairs.map((p) => p[1])); if (f) { const k = pairs.length / (pairs.length + 10); link = you + k * (f.a + f.b * py - you); } }
    const r = RANGE[P.k] || [-Infinity, Infinity], c = (x) => clamp(x, r[0], r[1]);
    return [P.mu0, you, v[v.length - 1], mean(w7), same.length >= 2 ? mean(same) : you, trend, link].map(c);
  }
  function forecast(s, k, D, opt) {
    if (!isOn('forecast') && !(opt && opt.force)) return null;
    D = D || days(s); const eta = (opt && opt.eta) || input('forecast', 'eta', ETA), gam = (opt && opt.gamma) || input('forecast', 'gamma', GAMMA), need = (opt && opt.need) || input('forecast', 'need', NEED);
    const S = OS.learning && OS.learning.SIG.find((x) => x[0] === k); if (!S) return null;
    const age = +(s.profile && s.profile.age) || 40, w = +(s.profile && s.profile.weightKg) || 75, sex = s.profile && s.profile.sex;
    const P = { k, label: S[1], unit: S[2], mu0: S[3](age, w, sex), s0: S[4], sw: S[5], dp: S[6] };
    const keys = Object.keys(D).sort(), H = [], pairs = [], L = EXPERTS.map(() => 0), rows = [];
    const val = (d, key) => { const x = D[d] && D[d][key]; return x != null && Number.isFinite(+x) ? +x : null; };
    const prevKey = (d) => dayKey(addDays(new Date(`${d}T12:00:00`), -1));
    for (const d of keys) {
      const x = val(d, k); if (x == null) continue;
      const dow = new Date(`${d}T12:00:00`).getDay(), py = val(prevKey(d), PARTNER[k]);
      if (H.length >= 3) {
        const p = predict(H, pairs, P, py, dow), wt = L.map((l) => Math.exp(-eta * l)), ws = wt.reduce((a, b) => a + b, 0);
        const ens = p.reduce((a, pi, i) => a + pi * wt[i], 0) / ws;
        rows.push({ d, x, ens, pop: p[0], you: p[1], w: wt.map((q) => q / ws) });
        p.forEach((pi, i) => { L[i] = gam * L[i] + ((pi - x) / P.sw) ** 2; });
      }
      if (py != null) pairs.push([py, x]);
      H.push({ d, v: x, dow });
    }
    const wt = L.map((l) => Math.exp(-eta * l)), ws = wt.reduce((a, b) => a + b, 0) || 1, weights = wt.map((q) => q / ws);
    const mae = (key, R) => mean(R.map((r) => Math.abs(r[key] - r.x)));
    const recent = rows.slice(-30), out = { ...P, n: rows.length, weights, rows };
    if (rows.length) {
      out.mae = { ens: mae('ens', rows), pop: mae('pop', rows), you: mae('you', rows) };
      out.recent = { ens: mae('ens', recent), pop: mae('pop', recent), you: mae('you', recent) };
      out.skill = out.recent.pop ? 1 - out.recent.ens / out.recent.pop : 0;
      out.curve = rows.map((r, i) => (i < 13 ? null : { d: r.d, ens: mae('ens', rows.slice(i - 13, i + 1)), pop: mae('pop', rows.slice(i - 13, i + 1)) })).filter(Boolean);
    }
    if (H.length >= need) {
      const last = H[H.length - 1].d, tmr = dayKey(addDays(new Date(`${last}T12:00:00`), 1)), dow = new Date(`${tmr}T12:00:00`).getDay();
      const p = predict(H, pairs, P, val(last, PARTNER[k]), dow), ens = p.reduce((a, pi, i) => a + pi * weights[i], 0);
      const rmse = recent.length ? Math.sqrt(mean(recent.map((r) => (r.ens - r.x) ** 2))) : P.sw;
      const r = RANGE[k] || [-Infinity, Infinity]; out.next = { d: tmr, v: ens, lo: clamp(ens - 1.96 * rmse, r[0], r[1]), hi: clamp(ens + 1.96 * rmse, r[0], r[1]) };
    }
    return out;
  }
  function forecasts(s) { if (!isOn('forecast')) return []; const D = days(s); return SIGS.map((k) => forecast(s, k, D)).filter(Boolean); }

  /* ── next test: Thompson sampling over Optimize's levers ── */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function gamma(k, r) {   // Marsaglia–Tsang; k ≥ 1 here
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = gauss(r); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  const betaDraw = (a, b, r) => { const x = gamma(a, r), y = gamma(b, r); return x / (x + y); };
  const PRIOR = { A: [4, 2], B: [3, 2], C: [2, 2] };
  function beliefs(s, opt) {
    const least = (opt && opt.grade) || input('levers', 'grade', 1), gn = { A: 3, B: 2 };
    const L = OS.optimize ? OS.optimize.L : [], O = s.optimize || {}, goals = O.goals || [], added = O.added || {}, M = OS.insights ? OS.insights.M : [];
    let resp = []; try { resp = OS.learning.model(s).responses || []; } catch { resp = []; }
    const dirOf = (label) => (M.find((m) => m[1] === label) || [])[3];
    const rec = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null, recovering = !!(rec && rec.phase === 'recovering');
    // the same safety gates as Optimize: a lever it blocks (underweight, eating disorder, pregnancy, heart conditions, surgery) is never suggested here;
    // with no goals set, Myo ranks for healthspan; when a red flag needs medical attention, it suggests nothing
    const GT = OS.optimize && OS.optimize.gates ? OS.optimize.gates(s) : null, use = goals.length ? goals : ['longevity'];
    if (GT && GT.paused.length) return [];
    return L.filter((x) => (gn[x[4]] || 1) >= least && !['Clinical', 'Supplement'].includes(x[1]) && !(recovering && ['Training', 'Movement'].includes(x[1])) && !(GT && GT.L[x[0]] && GT.L[x[0]].blocked) && use.some((g) => +((x[5] || {})[g]) > 0)).map((x) => {
      const [a0, b0] = PRIOR[x[4]] || [1.5, 1.5]; let a = a0, b = b0, n = 0, helped = 0;
      resp.filter((r) => r.name === x[2]).forEach((r) => { const dir = dirOf(r.metric); if (!dir || r.d == null || !Number.isFinite(r.d)) return; const good = dir === 'up' ? r.d >= 0.2 : r.d <= -0.2; if (good) { a += 2; helped++; } else b += 2; n++; });
      const W = x[5] || {}, fit = use.reduce((t, g) => t + (+W[g] || 0), 0) / (3 * use.length);
      return { id: x[0], area: x[1], t: x[2], desc: x[3], g: x[4], a, b, n, helped, mean: a / (a + b), fit, since: added[x[0]] || null };
    });
  }
  function rank(s, day, opt) {
    if (!isOn('levers') && !(opt && opt.force)) return [];
    const bold = opt && opt.explore != null ? opt.explore : input('levers', 'explore', 1);
    const B = beliefs(s, opt), r = rng(hash(`${day || dayKey(new Date())}·engine`));
    B.forEach((x) => { x.draw = bold ? betaDraw(x.a, x.b, r) : x.mean; x.score = x.draw * (0.5 + x.fit); x.explore = x.draw > x.mean + 0.08 && x.n < 2; });
    return B.sort((p, q) => q.score - p.score);
  }

  /* ── research refinery ── */
  const EP = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search';
  const DESIGNQ = '(PUB_TYPE:"Meta-Analysis" OR PUB_TYPE:"Systematic Review" OR PUB_TYPE:"Randomized Controlled Trial" OR PUB_TYPE:"Practice Guideline")';
  const TOPICS = [
    ['sleep', 'Sleep', 'sleep AND (health OR performance OR recovery OR insomnia)'],
    ['protein', 'Protein and muscle', '"protein intake" AND ("muscle mass" OR "resistance training" OR "lean mass")'],
    ['strength', 'Strength training', '"resistance training" AND (health OR mortality OR function OR strength)'],
    ['cardio', 'Cardio fitness', '("aerobic exercise" OR "interval training") AND (cardiorespiratory OR VO2max OR "blood pressure")'],
    ['fibre', 'Fibre and gut', '("dietary fiber" OR "dietary fibre") AND (microbiota OR cholesterol OR glucose)'],
    ['stress', 'Stress and breathing', '(breathing OR meditation OR mindfulness) AND (stress OR anxiety OR "heart rate variability")'],
    ['gut', 'Digestion and FODMAPs', '("low FODMAP" OR "breath test" OR "breath testing") AND ("irritable bowel" OR bloating OR "small intestinal bacterial overgrowth")'],
    ['glp1', 'Weight-loss medicines and muscle', '("GLP-1" OR semaglutide OR tirzepatide) AND ("lean mass" OR "muscle mass" OR protein OR "resistance training")'],
    ['eatout', 'Eating out', '(restaurant OR "away from home" OR "fast food") AND ("energy intake" OR "diet quality" OR sodium OR portion)'],
    ['habits', 'Habit change', '("habit formation" OR "implementation intentions" OR "behavior change") AND (physical activity OR diet OR sleep)']
  ];
  const MARKER_Q = { apob: ['ApoB and LDL', '("apolipoprotein B" OR "LDL cholesterol") AND (diet OR exercise OR fiber)'], ldl: ['ApoB and LDL', '("apolipoprotein B" OR "LDL cholesterol") AND (diet OR exercise OR fiber)'],
    a1c: ['Blood sugar', '("HbA1c" OR "insulin resistance") AND (exercise OR diet)'], glu: ['Blood sugar', '("fasting glucose" OR "insulin resistance") AND (exercise OR diet)'], ins: ['Blood sugar', '("insulin resistance") AND (exercise OR diet)'],
    crp: ['Inflammation', '("C-reactive protein") AND (diet OR exercise OR omega-3)'], vitd: ['Vitamin D', '("vitamin D") AND (supplementation OR deficiency)'], tg: ['Triglycerides', '(triglycerides) AND (diet OR omega-3 OR exercise)'],
    ferr: ['Iron', '(ferritin OR "iron deficiency") AND (diet OR women OR athletes)'], hcy: ['Homocysteine', '(homocysteine) AND (folate OR "vitamin B12")'] };
  const GOAL_Q = { fatloss: ['Fat loss', '("weight loss" OR "fat loss") AND (diet OR exercise) AND maintenance'], muscle: ['Building muscle', '(hypertrophy OR "muscle mass") AND "resistance training"'],
    brain: ['Brain health', '(cognition OR "cognitive function") AND (exercise OR sleep OR diet)'], longevity: ['Longevity', '(mortality OR longevity) AND (lifestyle OR "physical activity" OR diet)'],
    endurance: ['Endurance', '(endurance OR "aerobic capacity") AND training'], stress: ['Stress', '(stress OR burnout) AND (intervention OR mindfulness OR exercise)'] };
  function topics(s, d) {
    const T = TOPICS.map((t) => t.slice());
    if (d.prefs.personal) {
      try { const sc = OS.scores(s); (sc.flagged || []).forEach((f) => { const m = MARKER_Q[f.m && f.m.id]; if (m && !T.some((t) => t[1] === m[0])) T.push([`m-${f.m.id}`, m[0], m[1]]); }); } catch { /* no scores */ }
      ((s.optimize && s.optimize.goals) || []).forEach((g) => { const m = GOAL_Q[g]; if (m && !T.some((t) => t[1] === m[0])) T.push([`g-${g}`, m[0], m[1]]); });
    }
    return T.slice(0, 16);
  }
  const STOP = new Set('the and for with from that this were was are not but have has had its into than then they them their there these those which while who whom been being also among between during after before about over under more most less such each other some any all can may might our your his her one two three four five per via both within without across using used use study studies trial trials patients participants effect effects results conclusion conclusions background methods objective aim aims'.split(' '));
  const words = (t) => (String(t || '').toLowerCase().match(/[a-z0-9][a-z0-9-]{2,}/g) || []).filter((w) => !STOP.has(w));
  const strip = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
  const sentences = (t) => strip(t).split(/(?<=[.!?])\s+(?=[A-Z(0-9])/).filter((x) => x.length > 30 && x.length < 600);
  function grade(types) { const t = (types || []).map((x) => String(x).toLowerCase()); return t.some((x) => x.includes('meta-analysis') || x.includes('systematic review') || x.includes('guideline')) ? 'A' : t.some((x) => x.includes('randomized controlled trial')) ? 'B' : 'C'; }
  const GW = { A: 1, B: 0.75, C: 0.4 };
  function sampleSize(t) { const m = t.match(/\b(\d{2,3}(?:,\d{3})+|\d{2,7})\s+(?:participants|patients|adults|subjects|people|individuals|women|men|children|volunteers)\b/i) || t.match(/\bn\s*=\s*(\d{2,7})\b/i); return m ? +m[1].replace(/,/g, '') : null; }
  function highlights(abs, terms, k) {
    const S = sentences(abs), T = new Set(terms); if (!S.length) return [];
    const sc = S.map((x, i) => { const w = words(x); let v = w.filter((y) => T.has(y)).length / Math.sqrt(w.length + 1); if (/\d/.test(x)) v += 0.25; if (/\b(reduc|improv|increas|decreas|significant|no difference|associated|lower|higher)/i.test(x)) v += 0.25; if (/^(conclusion|results)/i.test(x)) v += 0.2; return [v, i]; });
    return sc.sort((a, b) => b[0] - a[0]).slice(0, k || 2).sort((a, b) => a[1] - b[1]).map(([, i]) => S[i]);
  }
  const jac = (a, b) => { const A = new Set(words(a)), B = new Set(words(b)); let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return n / ((A.size + B.size - n) || 1); };
  const linkOf = (x) => (x.pmid && /^\d+$/.test(x.pmid) ? `https://pubmed.ncbi.nlm.nih.gov/${x.pmid}/` : x.doi && /^10\.\d{4,9}\/[^\s"<>]+$/.test(x.doi) ? `https://doi.org/${encodeURI(x.doi)}` : '');
  async function epmc(query, n, sort) {
    const u = `${EP}?query=${encodeURIComponent(query)}&format=json&resultType=core&pageSize=${n}${sort ? `&sort=${encodeURIComponent(sort)}` : ''}`;
    const r = await fetch(u); if (!r.ok) throw new Error(`Europe PMC answered ${r.status}`);
    const j = await r.json(); return (j.resultList && j.resultList.result) || [];
  }
  const THIS_YEAR = new Date().getFullYear();
  function calibrate(r, terms, topic) {
    const abs = strip(r.abstractText), types = (r.pubTypeList && r.pubTypeList.pubType) || [], g = grade(types), y = +r.pubYear || THIS_YEAR, c = +r.citedByCount || 0, n = sampleSize(abs);
    const w = words(`${r.title} ${abs}`), T = new Set(terms), rel = terms.length ? clamp(w.filter((x) => T.has(x)).length / (terms.length * 2), 0, 1) : 0.5;
    const q = GW[g] * Math.exp(-Math.max(0, THIS_YEAR - y) / 10) * (1 + Math.log10(1 + c) / 3) * (0.5 + rel) * (n && n >= 100 ? 1.1 : 1);
    return { id: r.pmid || r.doi || r.id, pmid: r.pmid || '', doi: r.doi || '', t: strip(r.title).slice(0, 300), j: strip((r.journalInfo && r.journalInfo.journal && (r.journalInfo.journal.isoabbreviation || r.journalInfo.journal.title)) || '').slice(0, 80),
      y, g, c, n, topic, hi: highlights(abs, terms, 2).map((x) => x.slice(0, 360)), q: Math.round(q * 1000) / 1000, at: dayKey(new Date()), pd: String(r.firstPublicationDate || '').slice(0, 10) };
  }
  const termsOf = (q) => [...new Set(words(String(q).replace(/[()"]/g, ' ').replace(/\b(AND|OR|NOT)\b/g, ' ')))];
  // each topic keeps its 9 strongest studies plus its 3 newest, so the library turns over as the science moves
  function compose(sorted) {
    const by = {}; sorted.forEach((x) => { (by[x.topic] = by[x.topic] || []).push(x); });
    const out = [];
    Object.values(by).forEach((L) => { const rest = L.slice(9).sort((a, b) => (b.y - a.y) || String(b.pd || b.at || '').localeCompare(String(a.pd || a.at || '')) || b.q - a.q); out.push(...L.slice(0, 9), ...rest.slice(0, 3)); });
    return out.sort((a, b) => b.q - a.q);
  }
  // new studies from Live learning (js/watch.js): remove duplicates, re-compose, keep the library's size
  function absorb(items, approved) {
    if (!isOn('library')) return { kept: [] };
    const d = data(), old = new Set(d.kb.map((x) => x.id)), add = (OS.control && !approved ? OS.control.gate((items || []).filter((x) => x && !old.has(x.id))) : items || []).filter((x) => x && x.id && x.t && !old.has(x.id));
    if (!add.length) return { kept: [] };
    const pool = add.concat(d.kb).sort((a, b) => b.q - a.q), uniq = [];
    pool.forEach((x) => { if (!uniq.some((u) => (u.id && u.id === x.id) || jac(u.t, x.t) >= 0.8)) uniq.push(x); });
    d.kb = compose(uniq).slice(0, 240); d.live = new Date().toISOString(); write(d);
    return { kept: d.kb.filter((x) => !old.has(x.id)).map((x) => x.id) };
  }
  // retracted studies leave the library (the clean-up step already keeps them from coming back)
  function remove(ids) {
    const d = data(), S = new Set((ids || []).map(String)), gone = d.kb.filter((x) => S.has(String(x.pmid)) || S.has(String(x.id)));
    if (gone.length) { d.kb = d.kb.filter((x) => !gone.includes(x)); d.removed = (d.removed || []).concat(gone.map((x) => ({ id: x.id, t: x.t, at: dayKey(new Date()), why: 'retracted' }))).slice(-100); write(d); }
    return gone;
  }
  function clean(r) {
    const types = ((r.pubTypeList && r.pubTypeList.pubType) || []).map((x) => String(x).toLowerCase()), abs = strip(r.abstractText), mesh = ((r.meshHeadingList && r.meshHeadingList.meshHeading) || []).map((m) => m.descriptorName);
    if (abs.length < 400) return 'no abstract';
    if (types.some((x) => x.includes('retract') || x.includes('erratum') || x.includes('comment') || x === 'letter' || x === 'editorial') || /^retract/i.test(r.title || '')) return 'retracted or not a study';
    if (mesh.includes('Animals') && !mesh.includes('Humans')) return 'animals only';
    if (r.language && r.language !== 'eng') return 'not English';
    return '';
  }
  async function learn(s, quiet) {
    if (EN.busy) return; if (!isOn('library')) { if (!quiet) OS.toast('The research library is stopped in the Control room.'); return; }
    const d = data(), T = topics(s, d), t0 = Date.now(), run = { at: new Date().toISOString(), topics: T.length, fetched: 0, clean: 0, unique: 0, kept: 0, why: {} };
    EN.err = ''; EN.busy = 'Starting'; if (!quiet) OS.render();
    const fresh = [];
    try {
      // three topics at a time (two requests each): about a third of the time, and gentle on Europe PMC
      let next = 0, done = 0;
      const one = async (i) => {
        const [key, , q] = T[i];
        const full = `(${q}) AND ${DESIGNQ} AND SRC:MED AND LANG:eng AND PUB_YEAR:[2010 TO ${THIS_YEAR + 1}]`;
        const [cited, newest] = await Promise.all([epmc(full, 15, 'CITED desc'), epmc(full, 15, '')]);
        const all = cited.concat(newest); run.fetched += all.length;
        const terms = termsOf(q);
        all.forEach((r) => { const why = clean(r); if (why) { run.why[why] = (run.why[why] || 0) + 1; return; } run.clean++; fresh.push(calibrate(r, terms, key)); });
        done++; EN.busy = `${done} of ${T.length} topics`; if (!quiet && OS.current === 'engine') OS.render();
      };
      const worker = async () => { while (next < T.length) await one(next++); };
      EN.busy = `0 of ${T.length} topics`; if (!quiet && OS.current === 'engine') OS.render();
      await Promise.all([worker(), worker(), worker()]);
      // remove duplicates (same id, or titles that share most words), keeping the better-scored copy
      const old = new Set(d.kb.map((x) => x.id));
      if (OS.control) { const may = new Set(OS.control.gate(fresh.filter((x) => !old.has(x.id))).map((x) => x.id)), n = fresh.length; for (let i = fresh.length - 1; i >= 0; i--) if (!old.has(fresh[i].id) && !may.has(fresh[i].id)) fresh.splice(i, 1); if (n > fresh.length) run.why['held or outside the Control room limits'] = n - fresh.length; }
      const pool = fresh.concat(d.kb).sort((a, b) => b.q - a.q), uniq = [];
      pool.forEach((x) => { if (!uniq.some((u) => (u.id && u.id === x.id) || jac(u.t, x.t) >= 0.8)) uniq.push(x); });
      run.unique = uniq.filter((x) => fresh.includes(x) && !old.has(x.id)).length;
      // compose: per topic the 9 strongest plus the 3 newest, then the best 240 overall
      // (Live learning may have added studies while this ran: read the library again so none are lost)
      const cur = data(), rm = new Set((cur.removed || []).map((x) => x.id));
      const now = cur.kb.filter((x) => !uniq.some((u) => u.id === x.id || jac(u.t, x.t) >= 0.8)); uniq.push(...now); uniq.sort((a, b) => b.q - a.q);
      d.kb = compose(uniq.filter((x) => !rm.has(x.id))).slice(0, 240); d.removed = cur.removed || d.removed; d.live = cur.live || d.live; run.kept = d.kb.filter((x) => !old.has(x.id)).length; run.total = d.kb.length; run.ms = Date.now() - t0;
      d.runs = [run].concat(d.runs).slice(0, 12); d.last = run.at; write(d);
      if (!quiet) OS.toast(`Library updated: ${run.kept} new studies kept from ${run.fetched} read`);
    } catch (e) { EN.err = `Couldn't reach Europe PMC: ${e.message || e}. Nothing changed.`; }
    EN.busy = ''; if (OS.current === 'engine') OS.render();
  }
  async function search(qText, strong) {
    const terms = [...new Set(words(qText))]; if (!terms.length) return { err: 'Type a few words about what you want to know.' };
    const query = `(${qText.replace(/[^\p{L}\p{N}\s\-'"]/gu, ' ').trim()}) AND SRC:MED AND LANG:eng${strong ? ` AND ${DESIGNQ}` : ''}`;
    const R = (await epmc(query, 40, '')).filter((r) => !clean(r));
    if (!R.length) return { list: [], terms };
    // BM25 over title (counted twice) + abstract, across the results
    const docs = R.map((r) => words(`${r.title} ${r.title} ${strip(r.abstractText)}`)), N = docs.length, avg = mean(docs.map((x) => x.length)) || 1;
    const df = {}; terms.forEach((t) => { df[t] = docs.filter((x) => x.includes(t)).length; });
    const list = R.map((r, i) => {
      const doc = docs[i]; let bm = 0;
      terms.forEach((t) => { const f = doc.filter((x) => x === t).length; if (!f) return; const idf = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5)); bm += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * doc.length / avg)); });
      const x = calibrate(r, terms, 'search'), abs = strip(r.abstractText), hi = highlights(abs, terms, 2);
      const share = abs.length ? Math.round(100 * hi.join(' ').length / abs.length) : 0;
      return { ...x, hi: hi.map((h) => h.slice(0, 400)), share, score: bm * GW[x.g] * Math.exp(-Math.max(0, THIS_YEAR - x.y) / 12) * (1 + Math.log10(1 + x.c) / 4) };
    }).sort((a, b) => b.score - a.score).slice(0, 10);
    return { list, terms };
  }

  /* ── views ── */
  const fmt = (v, dp) => (v == null || !Number.isFinite(v) ? '—' : (Math.round(v * 10 ** (dp || 0)) / 10 ** (dp || 0)).toLocaleString());
  const pct = (v) => `${v >= 0 ? '' : '−'}${Math.abs(Math.round(v * 100))}%`;
  function skillPill(f) { if (!f || f.n < 14) return pill('muted', f && f.n ? `Learning · ${f.n} of 14 days scored` : 'Needs data'); return f.skill >= 0.1 ? pill('good', `${pct(f.skill)} better than a population guess`) : f.skill >= 0 ? pill('warn', `${pct(f.skill)} better`) : pill('warn', `${pct(-f.skill)} worse: still learning`); }
  function loopTab(s) {
    const d = data(), F = forecasts(s), scored = F.filter((f) => f.n >= 14), avgSkill = scored.length ? mean(scored.map((f) => f.skill)) : null;
    let lm = null; try { lm = OS.learning.model(s); } catch { lm = null; }
    const resp = lm ? lm.responses.length : 0, A = d.kb.filter((x) => x.g === 'A').length, upd = [d.live, d.last].filter(Boolean).sort().pop() || '';
    const SRC = [
      ['lock', 'Your data', 'Private · on this device', lm ? `${lm.days} days of daily data · ${lm.labN} lab markers · record ${lm.rec}% complete` : 'Add data to start', 'learning'],
      ['rotate', 'Myo’s own results', 'Experiments, actions and retests', `${resp} response${resp === 1 ? '' : 's'} learned · forecasts scored every day`, 'insights'],
      ['evidence', 'Public research', 'Peer-reviewed, via Europe PMC', d.kb.length ? `${d.kb.length} studies kept (${A} strong) · updated ${fmtDate(upd)}` : 'Library empty: build it on the Research tab', null],
      ['stream', 'The world, every day', 'Research, retractions, trials, recalls, device clearances', OS.watch ? OS.watch.line() : 'Not in this build', OS.watch ? 'watch' : null],
      ['people', 'Shared learning', 'In design · off · nothing sent', 'Would be opt-in, aggregate results only, with noise added so no one can be singled out', null]
    ];
    const STEPS = [['Collect', 'Your record, devices and check-ins'], ['Curate', 'Clean, grade and balance the research'], ['Learn', 'Baselines, forecasts, beliefs'], ['Decide', 'Plans and the best next test'], ['Measure', 'Score every forecast and action']];
    return `<section class="card"><div class="card-h"><h2>How Myo trains itself</h2><span class="muted small">A loop that runs every day, and gets measurably better for you</span></div>
        <ol class="en-loop">${STEPS.map(([t, x], i) => `<li><span class="en-n num">${i + 1}</span><b>${t}</b><span class="small muted">${x}</span></li>`).join('')}</ol>
        <p class="small muted">${icon('rotate', 14)} Measure feeds back into Learn: each day's real numbers re-weight the forecasters and each finished test moves a lever's belief.</p></section>
      <div class="en-tiles">
        <div class="en-tile"><span class="small muted">Forecast skill</span><b class="num">${avgSkill == null ? '—' : pct(avgSkill)}</b><span class="small muted">${avgSkill == null ? 'After 14 scored days' : 'Smaller error than a population guess, last 30 days'}</span></div>
        <div class="en-tile"><span class="small muted">Learning stage</span><b class="num">${lm ? lm.stage : 0} of 4</b><span class="small muted">${lm ? esc(OS.learning.STAGES[lm.stage][0]) : 'Population'}</span></div>
        <div class="en-tile"><span class="small muted">Studies in the library</span><b class="num">${d.kb.length}</b><span class="small muted">${A} meta-analyses, reviews or guidelines</span></div>
        <div class="en-tile"><span class="small muted">Responses learned</span><b class="num">${resp}</b><span class="small muted">From your experiments and actions</span></div>
      </div>
      <section class="card"><div class="card-h"><h2>What it learns from</h2></div>
        <ul class="en-src">${SRC.map(([ic, t, sub, x, r]) => `<li>${icon(ic, 18)}<div><b>${t}</b> <span class="small muted">${sub}</span><span class="small block">${esc(x)}</span></div>${r ? `<a class="link small" href="#${r}">Open</a>` : ''}</li>`).join('')}</ul>
        <p class="fine">Myo never buys or sells data, never reads private or paywalled sites, and never trains a shared model on your record. "Private sources" here means your own data, on your device, used only for you.</p></section>
      <section class="card"><div class="card-h"><h2>Is it getting better?</h2><span class="muted small">Walk-forward test: each forecast used only the days before it</span></div>
        ${scored.length ? `<ul class="en-sk">${F.map((f) => `<li><b>${esc(f.label)}</b>${skillPill(f)}</li>`).join('')}</ul>` : `<p class="small muted">Two weeks of daily data from a wearable or check-ins and Myo starts scoring itself. <button class="btn ghost sm" data-act="en-example">See a member with 60 days</button></p>`}</section>`;
  }
  function curveSvg(f) {
    const C = f.curve || []; if (C.length < 2) return '<p class="small muted">The learning curve appears after 15 scored days.</p>';
    const W = 640, H = 220, L = 44, R = 12, T = 14, B = 30, max = Math.max(...C.map((c) => Math.max(c.ens, c.pop))) * 1.1 || 1;
    const X = (i) => L + (i / (C.length - 1)) * (W - L - R), Y = (v) => H - B - (v / max) * (H - T - B);
    const path = (k) => C.map((c, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(c[k]).toFixed(1)}`).join('');
    const ticks = [0, max / 2, max].map((v) => `<line class="en-gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="en-ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v, f.dp + (max < 5 ? 1 : 0))}</text>`).join('');
    const last = C[C.length - 1];
    return `<svg class="en-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.label)}: Myo's average forecast error ${fmt(last.ens, f.dp + 1)} against ${fmt(last.pop, f.dp + 1)} for a population guess, last 14 days" data-n="${C.length}" data-l="${L}" data-r="${R}" data-w="${W}">
        ${ticks}<text class="en-ax" x="${L}" y="${H - 8}">${esc(fmtDate(C[0].d))}</text><text class="en-ax" x="${W - R}" y="${H - 8}" text-anchor="end">${esc(fmtDate(last.d))}</text>
        <path class="en-pop" d="${path('pop')}"/><path class="en-ens" d="${path('ens')}"/>
        <line class="en-cross" x1="0" x2="0" y1="${T}" y2="${H - B}" style="display:none"/><rect class="en-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg>
      <div class="en-leg small"><span><i class="en-sw en-sw-ens"></i>Myo’s forecast</span><span><i class="en-sw en-sw-pop"></i>Population guess</span><span class="muted" id="en-tip" aria-live="polite">Average error over the last 14 days. Lower is better.</span></div>`;
  }
  function forecastTab(s) {
    const F = forecasts(s), f = F.find((x) => x.k === EN.sig) || F[0];
    if (!f) return note('forecast') || '<section class="card"><p class="small muted">The learning model isn’t loaded.</p></section>';
    return `<section class="card"><div class="card-h"><h2>Tomorrow</h2><span class="muted small">Each forecast with the range it is usually right within (95%)</span></div>
        <ul class="en-fc">${F.map((x) => `<li class="${x.k === f.k ? 'on' : ''}"><button data-act="en-sig" data-k="${x.k}"><span class="small muted">${esc(x.label)}</span><b class="num">${x.next ? `${fmt(x.next.v, x.dp)}${x.unit ? ` <small>${esc(x.unit)}</small>` : ''}` : '—'}</b><span class="small muted">${x.next ? `${fmt(x.next.lo, x.dp)} to ${fmt(x.next.hi, x.dp)}` : `Needs ${input('forecast', 'need', NEED)} days`}</span></button></li>`).join('')}</ul></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>${esc(f.label)}: what Myo trusts now</h2></div>
          <ul class="en-w">${EXPERTS.map(([, t], i) => `<li><span class="small">${t}</span><span class="en-wb"><i style="width:${Math.round(f.weights[i] * 100)}%"></i></span><span class="num small">${Math.round(f.weights[i] * 100)}%</span></li>`).join('')}</ul>
          <p class="fine">Each forecaster's weight shrinks with its recent error (older days count less). ${f.k === 'mood' || f.k === 'stress' ? 'Check-ins are 1 to 5, so a 0.5 error is small.' : ''}</p></section>
        <section class="card"><div class="card-h"><h2>Score so far</h2>${skillPill(f)}</div>
          ${f.mae ? `<table class="tbl"><thead><tr><th>Forecaster</th><th>Average error, all ${f.n} days</th><th>Last 30 days</th></tr></thead><tbody>
            <tr><td><b>Myo (the mix)</b></td><td class="num">${fmt(f.mae.ens, f.dp + 1)}</td><td class="num">${fmt(f.recent.ens, f.dp + 1)}</td></tr>
            <tr><td>Your average alone</td><td class="num">${fmt(f.mae.you, f.dp + 1)}</td><td class="num">${fmt(f.recent.you, f.dp + 1)}</td></tr>
            <tr><td>Population guess</td><td class="num">${fmt(f.mae.pop, f.dp + 1)}</td><td class="num">${fmt(f.recent.pop, f.dp + 1)}</td></tr></tbody></table>` : '<p class="small muted">No scored days yet.</p>'}</section></div>
      <section class="card"><div class="card-h"><h2>Learning curve: ${esc(f.label)}</h2></div>${curveSvg(f)}</section>
      <p class="fine">Forecasts are estimates for planning, not diagnosis. A big miss is information too: illness, travel or a hard week will show up as error before anything else.</p>`;
  }
  function nextTab(s) {
    const B = rank(s), top = B.slice(0, 6), rec = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null;
    let resp = []; try { resp = OS.learning.model(s).responses || []; } catch { resp = []; }
    return `<section class="card"><div class="card-h"><h2>Best next test for you</h2><span class="muted small">Re-drawn each day</span></div>
        ${rec && rec.phase === 'recovering' ? `<p class="small">${pill('warn', 'Recovering')} Training levers are paused until your surgical team clears you.</p>` : ''}${!((s.optimize || {}).goals || []).length ? `<p class="small muted">No goals set, so Myo ranks for healthspan. <a class="link" href="#optimize">Set your goals</a></p>` : ''}${!top.length ? (OS.optimize && OS.optimize.gates && OS.optimize.gates(s).paused.length ? `<p class="small">${pill('warn', 'Paused')} Something in your record needs medical attention first, so Myo isn't suggesting changes. See <a class="link" href="#optimize">Optimize</a>.</p>` : '<p class="small muted">Nothing fits your goals and safety checks right now.</p>') : ''}
        <ol class="en-next">${top.map((x) => `<li><div><b>${esc(x.t)}</b> ${pill(x.g === 'A' ? 'good' : x.g === 'B' ? 'warn' : 'muted', `Evidence ${x.g}`)} ${x.explore ? pill('muted', 'Exploring') : ''}${x.since ? ` ${pill('good', `In your plan since ${fmtDate(x.since)}`)}` : ''}
            <span class="small muted block">${esc(x.desc)}</span>
            <span class="small block">Myo’s belief it helps you: <b class="num">${Math.round(x.mean * 100)}%</b> ${x.n ? `· ${x.helped} of ${x.n} of your own tests helped` : '· from research only so far'}</span></div>
            <span class="en-bel" role="img" aria-label="Belief ${Math.round(x.mean * 100)}%"><i style="width:${Math.round(x.mean * 100)}%"></i></span></li>`).join('')}</ol>
        <div class="row"><a class="btn sm" href="#optimize">Add one to your plan</a><a class="btn ghost sm" href="#insights">Run it as an experiment</a></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>How Myo picks</h2></div>
          <ul class="lm-list">
            <li><b>A belief per action</b><span class="small muted">Starts from the strength of research (grade A starts higher than C) and moves with your own before-and-after results.</span></li>
            <li><b>Sample, then rank</b><span class="small muted">Myo draws once from each belief and ranks the draws, weighted by your goals. Actions it is unsure about sometimes come first: testing them teaches it the most.</span></li>
            <li><b>Safety first</b><span class="small muted">Clinical and supplement actions are never picked here. Training pauses after surgery until you are cleared.</span></li></ul></section>
        <section class="card"><div class="card-h"><h2>Your own results</h2></div>
          ${resp.length ? `<ul class="lm-list">${resp.slice(0, 8).map((r) => `<li><b>${esc(r.name)}</b><span class="small muted">${esc(r.src)} · ${esc(r.metric)} · effect ${r.d == null ? '—' : fmt(r.d, 2)}</span></li>`).join('')}</ul>` : '<p class="small muted">None yet. Each action you keep for two weeks, and each experiment you finish, is scored here.</p>'}</section></div>`;
  }
  function libTab(s) {
    const d = data(), T = topics(s, d), run = d.runs[0];
    const K = d.kb.filter((x) => (EN.topic === 'all' || x.topic === EN.topic) && (EN.grade === 'all' || x.g === EN.grade));
    const label = (k) => ((T.find((t) => t[0] === k) || TOPICS.find((t) => t[0] === k) || [k, k])[1]);
    const funnel = run ? [['Read', run.fetched], ['Passed the clean-up', run.clean], ['New, not duplicates', run.unique], ['New ones kept', run.kept]] : [];
    const fmax = funnel.length ? Math.max(1, funnel[0][1]) : 1;
    return `<section class="card"><div class="card-h"><h2>Research refinery</h2>${d.last ? `<span class="muted small">Last run ${fmtDate(d.last.slice(0, 10))}</span>` : ''}</div>
        <p class="small">Myo reads the most cited and the newest trials, meta-analyses and guidelines on ${T.length} topics, throws out what doesn't hold up, grades the rest and keeps a balanced library on this device. Each topic keeps its 9 strongest studies and its 3 newest.${OS.watch ? ' New studies also arrive every day from <a class="link" href="#watch">Live learning</a>, and retracted ones leave.' : ''}</p>
        <div class="row"><button class="btn" data-act="en-learn" ${EN.busy ? 'disabled' : ''}>${icon('rotate', 16)} ${EN.busy ? `Reading: ${esc(EN.busy)}` : d.kb.length ? 'Learn now' : 'Build the library'}</button>
          <label class="en-sw2 small"><input type="checkbox" data-act="en-pref" data-k="auto" ${d.prefs.auto ? 'checked' : ''}> Refresh every week by itself</label>
          <label class="en-sw2 small"><input type="checkbox" data-act="en-pref" data-k="personal" ${d.prefs.personal ? 'checked' : ''}> Add topics from my record and goals</label></div>
        <p class="fine">Only topic words go to Europe PMC (run by EMBL-EBI), never your numbers. With "topics from my record" on, words like "LDL cholesterol" are sent for markers outside range.</p>
        ${EN.err ? `<p class="small" role="alert">${pill('bad', 'Error')} ${esc(EN.err)}</p>` : ''}
        ${funnel.length ? `<div class="en-funnel" role="img" aria-label="${funnel.map(([t, n]) => `${t} ${n}`).join(', ')}">${funnel.map(([t, n]) => `<div><span class="small">${t}</span><span class="en-fb"><i style="width:${Math.max(1, Math.round(100 * n / fmax))}%"></i></span><span class="num small">${n}</span></div>`).join('')}</div>
          ${Object.keys(run.why || {}).length ? `<p class="fine">Thrown out: ${Object.entries(run.why).map(([w, n]) => `${n} ${esc(w)}`).join(' · ')}.</p>` : ''}` : ''}</section>
      <section class="card"><div class="card-h"><h2>The library</h2><span class="muted small">${K.length} of ${d.kb.length}</span></div>
        <div class="row en-filters"><label class="sr" for="en-topic">Topic</label><select id="en-topic" data-change="en-topic"><option value="all">All topics</option>${[...new Set(d.kb.map((x) => x.topic))].map((k) => `<option value="${esc(k)}" ${EN.topic === k ? 'selected' : ''}>${esc(label(k))}</option>`).join('')}</select>
          <div class="seg" role="group" aria-label="Evidence grade">${[['all', 'All'], ['A', 'Strong (A)'], ['B', 'Trials (B)'], ['C', 'Other (C)']].map(([k, l]) => `<button data-act="en-grade" data-k="${k}" aria-pressed="${EN.grade === k}">${l}</button>`).join('')}</div></div>
        ${K.length ? `<ul class="en-lib">${K.slice(0, 40).map((x) => paper(x, label(x.topic))).join('')}</ul>${K.length > 40 ? `<p class="small muted">Showing the 40 best of ${K.length}.</p>` : ''}` : `<p class="small muted">${d.kb.length ? 'Nothing matches these filters.' : 'Empty. Build the library to start.'}</p>`}
        <p class="fine">Grades: A = meta-analysis, systematic review or guideline; B = randomised trial; C = other. Kept studies are ranked by grade, citations, how recent they are, sample size and how well they match the topic. Highlights are the abstract's own sentences.</p></section>`;
  }
  function paper(x, topicLabel, extra) {
    const href = linkOf(x);
    return `<li><div class="en-ph"><b>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t)}</b></div>
      <span class="small muted block">${esc(x.j)}${x.j ? ' · ' : ''}${esc(String(x.y))} · ${pill(x.g === 'A' ? 'good' : x.g === 'B' ? 'warn' : 'muted', `Grade ${x.g}`)} · ${x.c} citation${x.c === 1 ? '' : 's'}${x.n ? ` · ${x.n.toLocaleString()} people` : ''}${topicLabel ? ` · ${esc(topicLabel)}` : ''}</span>
      ${x.hi && x.hi.length ? `<ul class="en-hi">${x.hi.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}${extra || ''}</li>`;
  }
  function searchTab() {
    const R = EN.res;
    return `<section class="card"><div class="card-h"><h2>Ask the research</h2></div>
        <form class="row en-q" data-submit="en-search"><label class="sr" for="en-qi">Question</label><input id="en-qi" name="q" maxlength="160" value="${esc(EN.q)}" placeholder="Does creatine help memory in older adults?" required>
          <label class="en-sw2 small"><input type="checkbox" name="strong" ${EN.strong ? 'checked' : ''}> Strong evidence only</label><button class="btn" ${EN.busy ? 'disabled' : ''}>${icon('search', 16)} Search</button></form>
        <p class="fine">Only what you type goes to Europe PMC. Don't type names or personal details. Results are re-ranked here by how well they match your words (BM25), evidence grade, recency and citations.</p></section>
      ${EN.busy === 'search' ? '<p class="small muted">Searching…</p>' : ''}
      ${R && R.err ? `<p class="small" role="alert">${pill('bad', 'Error')} ${esc(R.err)}</p>` : ''}
      ${R && R.list ? `<section class="card"><div class="card-h"><h2>${R.list.length ? `Top ${R.list.length}` : 'No matching studies'}</h2><span class="muted small">Highlights answer your words, from each abstract</span></div>
        <ul class="en-lib">${R.list.map((x, i) => paper(x, '', `<span class="small muted">Highlights use ${x.share}% of the abstract. </span><button class="btn ghost sm" data-act="en-keep" data-i="${i}">Add to library</button>`)).join('')}</ul></section>` : ''}`;
  }
  function modelJSON(s) {
    const d = data(), F = forecasts(s);
    return { format: 'myo-engine-model', version: 1, app: `${OS.VERSION} (build ${OS.BUILD})`, built: new Date().toISOString(),
      forecasts: F.map((f) => ({ signal: f.k, scoredDays: f.n, weights: Object.fromEntries(EXPERTS.map(([k], i) => [k, Math.round(f.weights[i] * 1000) / 1000])), skillLast30: f.n ? Math.round(f.skill * 1000) / 1000 : null, tomorrow: f.next ? Math.round(f.next.v * 100) / 100 : null })),
      beliefs: beliefs(s).map((x) => ({ action: x.t, grade: x.g, alpha: x.a, beta: x.b, ownTests: x.n })),
      library: d.kb.map((x) => ({ title: x.t, year: x.y, grade: x.g, citations: x.c, topic: x.topic, pmid: x.pmid, doi: x.doi, score: x.q })), runs: d.runs };
  }
  function cardTab(s) {
    const F = forecasts(s).filter((f) => f.n >= 14);
    const ROWS = [
      ['What it is', 'Small, inspectable models that run in the app on your record (Bayesian baselines, a re-weighted mix of seven forecasters, a belief per action), plus a curated library of peer-reviewed studies. It is not a large language model. Myo AI chat uses a hosted language model that only gets the summaries listed on the privacy page.'],
      ['What it learns from', 'Your own data on this device; the results of Myo’s own features; public peer-reviewed research; and, through Live learning, public updates every day: new studies, retractions, new trials, recalls and device clearances. Shared learning across members is in design and off.'],
      ['How it is scored', `Walk-forward: every forecast is made from earlier days only, then compared with what happened. ${F.length ? `Right now: ${F.map((f) => `${f.label} ${pct(f.skill)}`).join(', ')} against a population guess.` : 'Scores appear after 14 scored days.'}`],
      ['How it improves', 'Forecasters that miss lose weight; beliefs move with each finished test; new studies join the library every day and it is fully re-read every week, with weak, retracted and duplicate studies thrown out; strong new evidence flags the rules it touches for a person to review. Advice never changes by itself.'],
      ['Limits', 'Associations in your data are not proof of cause. Check-ins and wearables are noisy. Abstracts are not full papers. Estimates and screening only, never a diagnosis.'],
      ['What it never does', 'Suggest, start, stop or dose a medicine or hormone. Sell or share your data. Read private or paywalled sites, or crawl sites against their rules. Train a shared model on your record without your yes.'],
      ['Who decides', 'You. Coaches and clinicians review cases; Myo drafts inside fixed limits. The Control room can stop any part, change its inputs inside fixed limits, and hold new studies until a person approves them.']
    ];
    return `<section class="card"><div class="card-h"><h2>Open model card</h2><span class="muted small">Engine v1 · Myo ${esc(OS.VERSION)} (build ${OS.BUILD})</span></div>
        <dl class="en-card">${ROWS.map(([t, x]) => `<dt>${t}</dt><dd class="small">${esc(x)}</dd>`).join('')}</dl>
        <div class="row"><button class="btn ghost" data-act="en-download">${icon('download', 16)} Download what Myo has learned</button></div>
        <p class="fine">The download is a JSON file: forecaster weights and scores, every action belief, the library and each refinery run. It is yours: open it, keep it, or take it elsewhere.</p></section>
      <section class="card"><div class="card-h"><h2>Why this is hard to copy</h2></div>
        <ul class="lm-list"><li><b>It compounds</b><span class="small muted">Every day of your data and every finished test makes your model better, and the proof is on the Forecasts tab.</span></li>
          <li><b>It is curated</b><span class="small muted">Research is graded and cleaned before it counts, so more papers never means more noise.</span></li>
          <li><b>It is honest</b><span class="small muted">No app can promise nobody will ever beat it. Myo promises something checkable instead: it measures itself in the open, every day.</span></li></ul></section>`;
  }

  OS.register('engine', {
    title: 'Self-learning engine', icon: 'model',
    render(s) {
      const TABS = [['loop', 'The loop'], ['forecast', 'Forecasts'], ['next', 'Best next test'], ['lib', 'Research'], ['search', 'Ask the research'], ['card', 'Model card']];
      const body = { loop: loopTab, forecast: forecastTab, next: nextTab, lib: libTab, search: searchTab, card: cardTab }[EN.tab](s);
      return `${OS.ui.head('Research · your data · its own results', 'Self-learning engine', 'How Myo trains itself: it reads graded research, learns your own normal, scores every forecast it makes and re-weights itself, then picks what to test next.')}
        <div class="en bc fl"><div class="row en-top"><div class="seg kt-tabs" role="tablist" aria-label="Self-learning engine">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${EN.tab === k}" data-act="en-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${['loop', 'forecast', 'next'].includes(EN.tab) ? `<button class="btn ghost sm" data-act="en-example">${EN.example ? 'Back to your data' : 'See a member with 60 days'}</button>` : ''}</div>
          ${EN.example && ['loop', 'forecast', 'next'].includes(EN.tab) ? '<p class="small muted">Example daily data, not saved and not yours.</p>' : ''}
          ${{ loop: note('forecast'), next: note('levers'), lib: note('library') }[EN.tab] || ''}${body}</div>`;
    },
    mount(root) {
      const d = data();
      if (d.prefs.auto && !EN.busy && navigator.onLine !== false && (!d.last || Date.now() - Date.parse(d.last) > 7 * 864e5) && d.runs.length) setTimeout(() => learn(OS.state, true), 400);
      const svg = root.querySelector('.en-chart'), tip = root.querySelector('#en-tip');
      if (!svg || !tip) return null;
      const f = forecast(OS.state, EN.sig), C = (f && f.curve) || [], cross = svg.querySelector('.en-cross'), hit = svg.querySelector('.en-hit');
      const L = +svg.dataset.l, R = +svg.dataset.r, W = +svg.dataset.w, def = tip.textContent;
      const move = (e) => { const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * W, i = clamp(Math.round(((x - L) / (W - L - R)) * (C.length - 1)), 0, C.length - 1), c = C[i]; if (!c) return;
        const cx = L + (i / Math.max(1, C.length - 1)) * (W - L - R); cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.style.display = '';
        tip.textContent = `${fmtDate(c.d)}: Myo ${fmt(c.ens, f.dp + 1)} · population ${fmt(c.pop, f.dp + 1)} average error`; };
      const out = () => { cross.style.display = 'none'; tip.textContent = def; };
      hit.addEventListener('pointermove', move); hit.addEventListener('pointerleave', out);
      return () => { hit.removeEventListener('pointermove', move); hit.removeEventListener('pointerleave', out); };
    }
  });
  OS.act('en-tab', (el) => { EN.tab = ['loop', 'forecast', 'next', 'lib', 'search', 'card'].includes(el.dataset.t) ? el.dataset.t : 'loop'; OS.render(); });
  OS.act('en-example', () => { EN.example = !EN.example; OS.render(); });
  OS.act('en-sig', (el) => { if (SIGS.includes(el.dataset.k)) EN.sig = el.dataset.k; OS.render(); });
  OS.act('en-learn', () => learn(OS.state));
  OS.act('en-pref', (el) => { const d = data(); if (['auto', 'personal'].includes(el.dataset.k)) d.prefs[el.dataset.k] = !!el.checked; write(d); OS.render(); });
  OS.act('en-grade', (el) => { EN.grade = ['all', 'A', 'B', 'C'].includes(el.dataset.k) ? el.dataset.k : 'all'; OS.render(); });
  OS.change('en-topic', (el) => { EN.topic = el.value || 'all'; OS.render(); });
  OS.act('en-search', async (f) => {
    const q = String(f.elements.q.value || '').trim().slice(0, 160); EN.q = q; EN.strong = !!f.elements.strong.checked; if (!q) return;
    EN.busy = 'search'; EN.res = null; OS.render();
    try { EN.res = await search(q, EN.strong); } catch (e) { EN.res = { err: `Couldn't reach Europe PMC: ${e.message || e}` }; }
    EN.busy = ''; OS.render();
  });
  OS.act('en-keep', (el) => {
    const x = EN.res && EN.res.list && EN.res.list[+el.dataset.i]; if (!x) return; const d = data();
    if (d.kb.some((u) => u.id === x.id)) { OS.toast('Already in the library'); return; }
    if (!isOn('library')) { OS.toast('The research library is stopped in the Control room.'); return; }
    const { score, share, ...keep } = x; d.kb.unshift({ ...keep, topic: 'search' }); d.kb = d.kb.slice(0, 260); write(d); OS.toast('Added to the library');
  });
  OS.act('en-download', () => {
    const blob = new Blob([JSON.stringify(modelJSON(OS.state), null, 2)], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = `myo-engine-${dayKey(new Date())}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  // weekly refresh in the background, once a library exists (the first build is always the member's choice)
  setTimeout(() => { try { const d = data(); if (d.prefs.auto && d.runs.length && navigator.onLine !== false && (!d.last || Date.now() - Date.parse(d.last) > 7 * 864e5) && OS.state) learn(OS.state, true); } catch { /* offline or no state */ } }, 30000);

  OS.engine = { KEY, read, write, data, forecast, forecasts, beliefs, rank, learn, search, topics, clean, calibrate, highlights, modelJSON, EXPERTS, SIGS, state: EN, epmc, DESIGNQ, TOPICS, termsOf, absorb, remove, linkOf, strip,
    status(s) {
      try { const d = data(), F = forecasts(s).filter((f) => f.n >= 14), sk = F.length ? mean(F.map((f) => f.skill)) : null;
        if (sk != null) return [`Forecasts ${pct(sk)} better than average`, sk >= 0.1 ? 'good' : 'warn'];
        return d.kb.length ? [`${d.kb.length} studies learned`, 'muted'] : ['Learns from research and you', 'muted'];
      } catch { return ['Learns from research and you', 'muted']; }
    },
    summary(s) {
      try { const d = data(), F = forecasts(s).filter((f) => f.n >= 14), top = rank(s).slice(0, 3);
        return { forecastSkillLast30: Object.fromEntries(F.map((f) => [f.k, Math.round(f.skill * 100) / 100])), library: { studies: d.kb.length, strong: d.kb.filter((x) => x.g === 'A').length, updated: ([d.live, d.last].filter(Boolean).sort().pop() || '').slice(0, 10) || null, retractedRemoved: (d.removed || []).length },
          nextTests: top.map((x) => ({ action: x.t, grade: x.g, belief: Math.round(x.mean * 100) / 100, ownTests: x.n })), sharedLearning: 'off (in design)' };
      } catch { return null; }
    },
    // studies in the library that match some words, for Myo AI and other pages
    find(text, k) { const T = new Set(words(text)); if (!T.size) return []; return data().kb.map((x) => [words(`${x.t} ${(x.hi || []).join(' ')}`).filter((w) => T.has(w)).length * GW[x.g], x]).filter(([v]) => v > 0).sort((a, b) => b[0] - a[0]).slice(0, k || 3).map(([, x]) => ({ title: x.t, year: x.y, grade: x.g, link: linkOf(x) })); }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DIGESTION LAB: find the foods you digest well, with breath readings, symptoms and careful food challenges ═══
   Today   · log a meal (Myo spots the common FODMAP groups in what you type; you fix them), how your gut feels (bloating,
             pain, gas 0–3, stool form 1–7) and breath readings from any personal hydrogen breath tester (H₂ and CH₄ in
             ppm, typed or imported from a CSV). A 28-day symptom chart.
   Plan    · a safety check first (blood, weight loss, night symptoms, age, family history, fever, anaemia, eating
             disorders, pregnancy, coeliac testing); then the standard three phases: a week of baseline, 2–6 weeks
             lower in FODMAPs, then one group at a time over three days with rising amounts and breath readings at
             0, 60, 120 and 180 minutes, two or three washout days between groups. Symptoms decide; breath explains.
   Your map· each group as tolerated, tolerated in smaller amounts, or a trigger, from your challenges; and what Myo
             has learned from your logs (symptoms the day after a group vs days without; breath rise after meals).
   Science · how breath testing works, what a 20 ppm rise and 10 ppm methane mean in clinics, the FODMAP groups,
             the evidence, what Myo won't do, and 15 sources.
   Never a diagnosis: SIBO and intolerances are diagnosed by clinicians with standard tests. Myo never suggests
   medicines (antibiotics included) or supplements here. Data stays on this device (localStorage "myo-gut"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-gut';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const id = () => `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  function data() { const d = read(); ['meals', 'syms', 'breath', 'ch'].forEach((k) => { d[k] = Array.isArray(d[k]) ? d[k] : []; }); d.tol = d.tol || {}; d.phase = d.phase || 'baseline'; return d; }
  const GT = { tab: 'today', mealG: null, safety: {}, msg: '' };
  const now = () => { const t = new Date(); return [dayKey(t), `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`]; };

  // FODMAP groups: [key, name, short, common sources (spotted in text), challenge food and three rising amounts]
  const G = [
    ['lactose', 'Lactose', 'Milk sugar', ['milk', 'yogurt', 'yoghurt', 'ice cream', 'custard', 'ricotta', 'cottage cheese', 'cream cheese', 'latte', 'cappuccino', 'milkshake', 'kefir'], 'Cow’s milk', ['½ cup (125 mL)', '1 cup (250 mL)', '1½ cups (375 mL)']],
    ['fructose', 'Fructose', 'Fruit sugar in excess', ['honey', 'mango', 'apple', 'pear', 'agave', 'asparagus', 'apple juice', 'fruit juice', 'high fructose', 'sugar snap', 'cherries'], 'Honey', ['1 teaspoon', '2 teaspoons', '1 tablespoon']],
    ['fructW', 'Fructans in wheat', 'Wheat, rye, barley', ['bread', 'toast', 'pasta', 'noodle', 'couscous', 'wheat', 'rye', 'barley', 'cracker', 'bagel', 'croissant', 'muffin', 'cereal', 'pizza', 'wrap', 'tortilla', 'bun', 'sandwich', 'pastry', 'cake', 'cookie', 'biscuit', 'naan', 'pita'], 'Wheat bread', ['½ slice', '1 slice', '2 slices']],
    ['fructO', 'Fructans in onion and garlic', 'Onion, garlic, leek', ['onion', 'garlic', 'shallot', 'leek', 'scallion', 'spring onion', 'chive bulb', 'garlic bread', 'aioli', 'salsa', 'curry', 'stock', 'broth', 'gravy'], 'Garlic', ['¼ clove', '½ clove', '1 clove']],
    ['gos', 'GOS', 'Beans and lentils', ['bean', 'beans', 'lentil', 'chickpea', 'hummus', 'falafel', 'dal', 'dahl', 'soy milk', 'edamame', 'pistachio', 'cashew'], 'Chickpeas (cooked)', ['¼ cup', '½ cup', '¾ cup']],
    ['sorbitol', 'Sorbitol', 'Stone fruit, avocado, sugar-free sweets', ['avocado', 'guacamole', 'peach', 'plum', 'prune', 'apricot', 'nectarine', 'blackberr', 'cherry', 'apple', 'pear', 'sugar-free', 'sugar free', 'sorbitol', 'chewing gum'], 'Avocado', ['⅛ of one', '¼ of one', '½ of one']],
    ['mannitol', 'Mannitol', 'Mushrooms, cauliflower', ['mushroom', 'cauliflower', 'celery', 'snow pea', 'watermelon', 'sweet potato', 'mannitol'], 'Button mushrooms', ['½ cup', '1 cup', '1½ cups']]
  ];
  const GK = G.map((g) => g[0]), gName = (k) => (G.find((g) => g[0] === k) || [k, k])[1];
  // lower-FODMAP versions that share a word with a high one; removed before matching so they don't flag
  // the first list also covers the word after it ("lactose-free milk", "almond milk latte", "sourdough toast")
  const SAFE_MOD = ['lactose-free', 'lactose free', 'almond milk', 'rice milk', 'coconut milk', 'macadamia milk', 'gluten-free', 'gluten free', 'sourdough', 'garlic-infused', 'garlic infused'], SAFE = ['green bean', 'spring onion greens', 'chives'];
  const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function spot(text) {
    let t = ` ${String(text || '').toLowerCase()} `;
    SAFE_MOD.forEach((w) => { t = t.replace(new RegExp(`${reEsc(w)}(\\s+[a-z]+)?`, 'g'), ' '); });
    SAFE.forEach((w) => { t = t.replace(new RegExp(`${reEsc(w)}[a-z]*`, 'g'), ' '); });
    return G.filter(([, , , src]) => src.some((w) => new RegExp(`\\b${reEsc(w)}`).test(t))).map((g) => g[0]);
  }
  const BRISTOL = ['', 'Separate hard lumps', 'Lumpy sausage', 'Sausage with cracks', 'Smooth, soft sausage', 'Soft blobs', 'Mushy, ragged', 'Watery'];
  const RED = [
    ['blood', 'Blood in your stool, or black, tarry stools'], ['weight', 'Weight loss you can’t explain'], ['night', 'Symptoms that wake you at night'],
    ['age', 'New gut symptoms, and you are 50 or older'], ['family', 'Family history of bowel cancer, coeliac disease or inflammatory bowel disease'],
    ['fever', 'Fever, vomiting that keeps coming back, or trouble swallowing'], ['anaemia', 'Low iron or anaemia on a blood test']
  ];
  const PHASES = [['baseline', 'Baseline', 'Eat as usual for a week and log meals, symptoms and breath. This is your starting point.'],
    ['reduce', 'Lower FODMAP', 'Two to six weeks lower in all seven groups. Stop early once symptoms settle: short is often enough. Not a forever diet.'],
    ['reintro', 'Bring back', 'One group at a time: three days of rising amounts, then two or three normal low-FODMAP days before the next group.'],
    ['personal', 'Your own diet', 'Eat everything you tolerate. Keep triggers in amounts that suit you, and re-test them every few months: tolerance changes.']];

  /* ── numbers ── */
  const symScore = (x) => (+x.bloat || 0) + (+x.pain || 0) + (+x.gas || 0);
  function daySym(d) { const m = {}; d.syms.forEach((x) => { (m[x.d] = m[x.d] || []).push(symScore(x)); }); const out = {}; Object.entries(m).forEach(([k, v]) => { out[k] = Math.max(...v); }); return out; }
  function safety(d, s) {
    const a = d.safety || {}, red = RED.filter(([k]) => a[k] === 'yes').map(([, t]) => t), age = +(s && s.profile && s.profile.age) || null;
    const rec = OS.procedure && OS.procedure.recovery && s ? OS.procedure.recovery(s) : null;
    return { done: RED.every(([k]) => a[k]) && a.ed && a.preg && a.coeliac, red, ed: a.ed === 'yes', preg: a.preg === 'yes', coeliac: a.coeliac, minor: age != null && age < 18, recovering: !!(rec && rec.phase === 'recovering'),
      ok: RED.every(([k]) => a[k] === 'no') && a.ed === 'no' && a.preg === 'no' && !(age != null && age < 18) && !(rec && rec.phase === 'recovering') };
  }
  function challengeResult(c) {
    const doses = c.doses || []; if (!doses.length) return null;
    const bad = doses.findIndex((x) => (x.sym || 0) >= 4 || (x.worst || 0) >= 2);
    const rise = Math.max(0, ...doses.map((x) => (x.peak != null && x.base != null ? x.peak - x.base : 0)));
    if (bad === 0 || bad === 1) return { s: 'trigger', amount: bad === 1 ? 0 : null, rise };
    if (bad === 2) return { s: 'some', amount: 1, rise };
    if (doses.length >= 3) return { s: 'ok', amount: 2, rise };
    return { s: 'testing', rise };
  }
  function learned(d) {
    const S = daySym(d), meals = {}; d.meals.forEach((m) => { (meals[m.d] = meals[m.d] || new Set()); (m.g || []).forEach((g) => meals[m.d].add(g)); });
    return G.map(([k, n]) => {
      const withG = [], without = [];
      Object.keys(meals).forEach((day) => { const next = dayKey(addDays(new Date(`${day}T12:00:00`), 1)), v = S[next] != null ? S[next] : S[day]; if (v == null) return; (meals[day].has(k) ? withG : without).push(v); });
      const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
      // breath: biggest rise within 4 h after a meal with the group, from the reading just before that meal
      const rises = []; d.meals.filter((m) => (m.g || []).includes(k)).forEach((m) => { const t0 = Date.parse(`${m.d}T${m.t || '12:00'}`); const B = d.breath.map((b) => [Date.parse(`${b.d}T${b.t || '12:00'}`), b]); const before = B.filter(([t]) => t <= t0 && t0 - t < 3 * 36e5).sort((a, b) => b[0] - a[0])[0], after = B.filter(([t]) => t > t0 && t - t0 <= 4 * 36e5); if (before && after.length) rises.push(Math.max(...after.map(([, b]) => b.h2)) - before[1].h2); });
      return { k, n, nWith: withG.length, nWithout: without.length, with: avg(withG), without: avg(without), diff: withG.length >= 5 && without.length >= 5 ? avg(withG) - avg(without) : null, rise: rises.length ? Math.max(...rises) : null, nRise: rises.length };
    });
  }
  function tolerance(d) { const out = {}; GK.forEach((k) => { const C = d.ch.filter((c) => c.g === k), last = C[C.length - 1], r = last && challengeResult(last); out[k] = r ? { ...r, at: last.start } : d.tol[k] ? { s: d.tol[k] } : { s: 'untested' }; }); return out; }

  /* ── views ── */
  const tolPill = (t) => ({ ok: pill('good', 'Tolerated'), some: pill('warn', 'Smaller amounts'), trigger: pill('bad', 'Trigger'), testing: pill('muted', 'Testing'), untested: pill('muted', 'Not tested') }[t.s] || pill('muted', 'Not tested'));
  function symChart(d) {
    const S = daySym(d), D = []; for (let i = 27; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)); D.push([k, S[k]]); }
    if (!D.some(([, v]) => v != null)) return '<p class="small muted">Log how your gut feels and a 28-day chart appears here.</p>';
    const W = 560, H = 120, L = 26, B = 20, bw = (W - L) / 28;
    return `<svg class="gt-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Worst gut symptom score each day, last 28 days, 0 to 9">
      ${[0, 3, 6, 9].map((v) => `<line class="en-gl" x1="${L}" x2="${W}" y1="${H - B - v * ((H - B - 8) / 9)}" y2="${H - B - v * ((H - B - 8) / 9)}"/><text class="en-ax" x="${L - 5}" y="${H - B - v * ((H - B - 8) / 9) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${D.map(([k, v], i) => (v == null ? '' : `<rect class="gt-bar ${v >= 6 ? 'hi' : v >= 3 ? 'mid' : ''}" x="${(L + i * bw + 1).toFixed(1)}" y="${(H - B - Math.max(2, v * ((H - B - 8) / 9))).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${Math.max(2, v * ((H - B - 8) / 9)).toFixed(1)}" rx="2"><title>${esc(fmtDate(k))}: ${v} of 9</title></rect>`)).join('')}
      <text class="en-ax" x="${L}" y="${H - 4}">${esc(fmtDate(D[0][0]))}</text><text class="en-ax" x="${W}" y="${H - 4}" text-anchor="end">Today</text></svg>
      <p class="fine">Worst score each day: bloating + pain + gas, each 0 to 3. Taller and darker is worse.</p>`;
  }
  function todayTab(s) {
    const d = data(), [today, tnow] = now(), todays = [...d.meals.filter((x) => x.d === today).map((x) => ['meal', x]), ...d.syms.filter((x) => x.d === today).map((x) => ['sym', x]), ...d.breath.filter((x) => x.d === today).map((x) => ['breath', x])].sort((a, b) => String(a[1].t).localeCompare(String(b[1].t)));
    const ph = PHASES.find((p) => p[0] === d.phase) || PHASES[0], sel = GT.mealG || [];
    return `<section class="card gt-phase"><div class="card-h"><h2>Phase: ${ph[1]}</h2><button class="btn ghost sm" data-act="gt-tab" data-t="plan">See the plan</button></div><p class="small">${ph[2]}</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Log a meal</h2></div>
          <form data-submit="gt-meal"><label class="small" for="gt-mt">What did you eat?</label><textarea id="gt-mt" name="text" rows="2" maxlength="300" placeholder="Chicken wrap with garlic mayo, apple" data-change="gt-spot" required></textarea>
            <div class="small muted" id="gt-spotted">Groups Myo spots: tap to fix.</div>
            <div class="gt-chips" role="group" aria-label="FODMAP groups in this meal">${G.map(([k, n]) => `<button type="button" class="chip" data-act="gt-g" data-k="${k}" aria-pressed="${sel.includes(k)}">${esc(n)}</button>`).join('')}</div>
            <div class="row"><label class="small">Time <input type="time" name="t" value="${tnow}"></label><button class="btn">Save meal</button></div></form></section>
        <section class="card"><div class="card-h"><h2>How does your gut feel?</h2></div>
          <form data-submit="gt-sym">${[['bloat', 'Bloating'], ['pain', 'Pain or cramps'], ['gas', 'Gas']].map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((t, i) => `<label><input type="radio" name="${k}" value="${i}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
            <label class="small" for="gt-bs">Stool form (optional)</label><select id="gt-bs" name="bristol"><option value="">No stool to log</option>${BRISTOL.slice(1).map((t, i) => `<option value="${i + 1}">Type ${i + 1}: ${t}</option>`).join('')}</select>
            <div class="row"><label class="small">Time <input type="time" name="t" value="${tnow}"></label><button class="btn">Save</button></div></form></section></div>
      <section class="card"><div class="card-h"><h2>Breath reading</h2><span class="muted small">From any personal hydrogen breath tester</span></div>
        <form class="row gt-br" data-submit="gt-breath"><label class="small">H₂ (ppm) <input name="h2" type="number" min="0" max="300" step="1" required></label><label class="small">CH₄ (ppm, if your device reads it) <input name="ch4" type="number" min="0" max="300" step="1"></label>
          <label class="small">Time <input type="time" name="t" value="${tnow}"></label><label class="en-sw2 small"><input type="checkbox" name="fast"> Before eating today</label><button class="btn">Save reading</button></form>
        <details class="small"><summary>Import readings from a file</summary><p class="fine">A CSV or text export with one reading per line: date and time, then H₂ in ppm, then CH₄ if you have it. The file is read on this device only.</p><input type="file" accept=".csv,.txt,text/csv,text/plain" data-change="gt-import" aria-label="Breath readings file"></details></section>
      <section class="card"><div class="card-h"><h2>Today</h2></div>
        ${todays.length ? `<ul class="gt-day">${todays.map(([k, x]) => `<li><span class="num small">${esc(x.t || '')}</span>${k === 'meal' ? `<span><b>Meal</b> ${esc(x.text)} ${(x.g || []).map((g) => `<span class="pill pill-muted">${esc(gName(g))}</span>`).join(' ')}</span>` : k === 'sym' ? `<span><b>Gut</b> ${symScore(x)} of 9${x.bristol ? ` · stool type ${x.bristol}` : ''}</span>` : `<span><b>Breath</b> H₂ ${x.h2} ppm${x.ch4 != null ? ` · CH₄ ${x.ch4} ppm` : ''}${x.fast ? ' · before eating' : ''}</span>`}<button class="lb-del" data-act="gt-del" data-k="${k}" data-id="${x.id}" aria-label="Delete">${icon('x', 12)}</button></li>`).join('')}</ul>` : '<p class="small muted">Nothing logged today.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Last 28 days</h2></div>${symChart(d)}</section>`;
  }
  function planTab(s) {
    const d = data(), sf = safety(d, s), a = d.safety || {}, act = d.ch.find((c) => !c.done), tol = tolerance(d);
    const yn = (k, t) => `<li><span class="small">${esc(t)}</span><span class="seg" role="group" aria-label="${esc(t)}">${[['yes', 'Yes'], ['no', 'No']].map(([v, l]) => `<button data-act="gt-safe" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${l}</button>`).join('')}</span></li>`;
    const blockers = [...(sf.red.length ? [`${sf.red.length} warning sign${sf.red.length > 1 ? 's' : ''}: see a clinician before changing your diet. These need checking first.`] : []), ...(sf.ed ? ['Cutting out foods can set back recovery from an eating disorder. Do this only with your care team.'] : []), ...(sf.preg ? ['In pregnancy, talk to your midwife, clinician or a dietitian before cutting out food groups.'] : []), ...(sf.minor ? ['Under 18: do this with a clinician or dietitian.'] : []), ...(sf.recovering ? ['You are recovering from surgery: ask your surgical team before an elimination diet.'] : [])];
    return `<section class="card"><div class="card-h"><h2>Safety check</h2>${sf.done ? (sf.ok ? pill('good', 'OK to start') : pill('bad', 'Talk to a clinician first')) : pill('muted', 'Answer all')}</div>
        <ul class="gt-safe">${RED.map(([k, t]) => yn(k, t)).join('')}${yn('ed', 'An eating disorder, now or in the past')}${yn('preg', 'Pregnant')}
          <li><span class="small">Have you had a blood test for coeliac disease?</span><span class="seg" role="group" aria-label="Coeliac test">${[['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']].map(([v, l]) => `<button data-act="gt-safe" data-k="coeliac" data-v="${v}" aria-pressed="${a.coeliac === v}">${l}</button>`).join('')}</span></li></ul>
        ${blockers.map((b) => `<p class="small" role="alert">${pill('bad', 'Stop')} ${esc(b)}</p>`).join('')}
        ${a.coeliac && a.coeliac !== 'yes' ? `<p class="small">${pill('warn', 'First')} Ask for a coeliac blood test before cutting down wheat: the test only works while you are still eating gluten.</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>The three phases</h2></div>
        <ol class="gt-phases">${PHASES.map(([k, t, x]) => `<li class="${d.phase === k ? 'now' : ''}"><div><b>${t}</b><span class="small muted block">${x}</span></div>${d.phase === k ? pill('good', 'Now') : `<button class="btn ghost sm" data-act="gt-phase" data-k="${k}" ${k !== 'baseline' && !sf.ok ? 'disabled title="Finish the safety check first"' : ''}>Start</button>`}</li>`).join('')}</ol>
        <p class="fine">A dietitian who knows FODMAPs makes this easier and safer. Myo is not a substitute.</p></section>
      <section class="card"><div class="card-h"><h2>Food challenge</h2>${act ? pill('good', `${gName(act.g)}: day ${Math.min(3, act.doses.length + 1)} of 3`) : ''}</div>
        ${act ? challengeCard(act) : `<p class="small">Bring back one group over three days. Each morning: a breath reading before eating, the day's amount of the challenge food, then readings at 60, 120 and 180 minutes and a symptom score. Stop if symptoms are moderate or worse.</p>
          <div class="gt-ch-pick">${G.map(([k, n, , , food, amts]) => `<button class="btn ghost sm" data-act="gt-ch-start" data-k="${k}" ${d.phase !== 'reintro' || !sf.ok ? 'disabled' : ''}><b>${esc(n)}</b><span class="small muted block">${esc(food)}: ${esc(amts.join(', '))}</span><span class="block">${tolPill(tol[k])}</span></button>`).join('')}</div>
          ${d.phase !== 'reintro' ? '<p class="fine">Challenges open in the "Bring back" phase.</p>' : ''}`}</section>`;
  }
  function challengeCard(c) {
    const g = G.find((x) => x[0] === c.g), day = c.doses.length, r = challengeResult(c), today = day && c.doses[day - 1].d === dayKey(new Date());
    return `<p class="small">${today ? 'Next' : 'Today'}: <b>${esc(g[4])}, ${esc(g[5][Math.min(2, day)])}</b>. Keep everything else lower in FODMAPs.</p>
      ${c.doses.length ? `<table class="tbl"><thead><tr><th>Day</th><th>Amount</th><th>Breath before → peak (H₂ ppm)</th><th>Symptoms</th></tr></thead><tbody>${c.doses.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(g[5][i])}</td><td class="num">${x.base == null ? '—' : x.base} → ${x.peak == null ? '—' : x.peak}${x.base != null && x.peak != null && x.peak - x.base >= 20 ? ' ' + pill('warn', `+${x.peak - x.base}`) : ''}</td><td class="num">${x.sym} of 9</td></tr>`).join('')}</tbody></table>` : ''}
      ${r && r.s === 'trigger' ? `<p class="small" role="status">${pill('bad', 'Stopped')} Symptoms came at a low amount. Go back to lower-FODMAP eating until you settle, then try the next group.</p>` : ''}
      ${!c.done && today && day < 3 && !(r && r.s === 'trigger') ? `<p class="small" role="status">${pill('good', `Day ${day} saved`)} Come back tomorrow for the next amount, ${esc(g[5][day])}.</p><div class="row"><button type="button" class="btn ghost sm" data-act="gt-ch-stop" data-id="${c.id}">End this challenge</button></div>` : !c.done && day < 3 && !(r && r.s === 'trigger') ? `<form class="gt-dose" data-submit="gt-dose" data-id="${c.id}">
        <div class="row">${[['base', 'Before eating'], ['r60', '60 min'], ['r120', '120 min'], ['r180', '180 min']].map(([k, l]) => `<label class="small">${l} H₂ <input name="${k}" type="number" min="0" max="300" step="1"></label>`).join('')}<label class="small">CH₄ peak <input name="ch4" type="number" min="0" max="300" step="1"></label></div>
        ${[['bloat', 'Bloating'], ['pain', 'Pain'], ['gas', 'Gas']].map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}, worst today</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((t, i) => `<label><input type="radio" name="${k}" value="${i}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')}
        <div class="row"><button class="btn">Save day ${day + 1}</button><button type="button" class="btn ghost sm" data-act="gt-ch-stop" data-id="${c.id}">End this challenge</button></div></form>` : `<div class="row"><button class="btn sm" data-act="gt-ch-stop" data-id="${c.id}">Finish: ${esc(r ? { ok: 'tolerated', some: 'smaller amounts', trigger: 'trigger', testing: 'not finished' }[r.s] : 'not finished')}</button></div>`}
      <p class="fine">Symptoms decide; breath explains. A rise without symptoms means your gut bacteria fermented the food, which is normal for many people and not an intolerance.</p>`;
  }
  function mapTab() {
    const d = data(), tol = tolerance(d), L = learned(d);
    return `<section class="card"><div class="card-h"><h2>Your tolerance map</h2><span class="muted small">From your food challenges</span></div>
        <ul class="gt-map">${G.map(([k, n, short, , food, amts]) => { const t = tol[k]; return `<li><div><b>${esc(n)}</b> <span class="small muted">${esc(short)}</span><span class="small block">${t.s === 'some' && t.amount != null ? `Fine up to ${esc(food.toLowerCase())}, ${esc(amts[t.amount])}` : t.s === 'ok' ? `Fine at ${esc(food.toLowerCase())}, ${esc(amts[2])}` : t.s === 'trigger' ? 'Symptoms at a small amount' : 'No challenge yet'}${t.rise ? ` · breath rise up to +${t.rise} ppm` : ''}</span></div>${tolPill(t)}
          <span class="seg sm" role="group" aria-label="Set ${esc(n)} by hand">${[['ok', 'OK'], ['some', 'Some'], ['trigger', 'Trigger']].map(([v, l]) => `<button data-act="gt-tol" data-k="${k}" data-v="${v}" aria-pressed="${d.tol[k] === v}">${l}</button>`).join('')}</span></li>`; }).join('')}</ul>
        <p class="fine">Challenge results win over what you set by hand. Eating out uses this map to flag dishes for you.</p></section>
      <section class="card"><div class="card-h"><h2>What Myo has learned from your logs</h2><span class="muted small">Association, not proof</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Group</th><th>Symptoms after days with it</th><th>Without it</th><th>Difference</th><th>Breath rise after meals</th></tr></thead><tbody>
          ${L.map((x) => `<tr><td>${esc(x.n)}</td><td class="num">${x.with == null ? '—' : `${x.with.toFixed(1)} <small class="muted">(${x.nWith} days)</small>`}</td><td class="num">${x.without == null ? '—' : `${x.without.toFixed(1)} <small class="muted">(${x.nWithout})</small>`}</td><td class="num">${x.diff == null ? '<span class="muted small">Needs 5 days each</span>' : `${x.diff >= 0 ? '+' : ''}${x.diff.toFixed(1)}${x.diff >= 1.5 ? ' ' + pill('warn', 'Worth a challenge') : ''}`}</td><td class="num">${x.rise == null ? '—' : `${x.rise >= 0 ? '+' : ''}${Math.round(x.rise)} ppm <small class="muted">(${x.nRise})</small>`}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Symptom score the day after meals with each group (or the same day if the next day has no log), against days without. Many meals mix groups, so a challenge is the fair test.</p></section>`;
  }
  const SRC = [
    ['28323273', 'Rezaie et al. 2017', 'Hydrogen and methane breath testing in GI disorders: the North American Consensus', 'Am J Gastroenterol'],
    ['32023228', 'Pimentel et al. 2020', 'ACG clinical guideline: small intestinal bacterial overgrowth', 'Am J Gastroenterol'],
    ['33315591', 'Lacy et al. 2021', 'ACG clinical guideline: management of irritable bowel syndrome', 'Am J Gastroenterol'],
    ['33903147', 'Vasant et al. 2021', 'British Society of Gastroenterology guidelines on IBS', 'Gut'],
    ['24076059', 'Halmos et al. 2014', 'A diet low in FODMAPs reduces symptoms of IBS (randomised trial)', 'Gastroenterology'],
    ['34376515', 'Black et al. 2022', 'Low FODMAP diet in IBS: systematic review and network meta-analysis', 'Gut'],
    ['40258374', 'Cuffe et al. 2025', 'Dietary interventions in IBS: systematic review and network meta-analysis', 'Lancet Gastroenterol Hepatol'],
    ['35838272', 'Whelan 2022', 'Low FODMAP diet in IBS: recent clinical trials and meta-analyses', 'Curr Opin Clin Nutr Metab Care'],
    ['37375587', 'Dimidi et al. 2023', 'Symptoms during FODMAP restriction and response to food challenges during reintroduction', 'Nutrients'],
    ['34431172', 'Staudacher et al. 2022', 'Long-term personalised low FODMAP diet improves symptoms', 'Neurogastroenterol Motil'],
    ['40622403', 'Pathipati et al. 2025', 'Short FODMAP restriction: breath gases and symptoms', 'Clin Transl Gastroenterol'],
    ['39127844', 'Barahona et al. 2024', 'Validation of a hand-held device to measure breath hydrogen', 'Dig Dis Sci'],
    ['31427404', 'Misselwitz et al. 2019', 'Lactose malabsorption and intolerance: diagnosis and management', 'Gut'],
    ['9299672', 'Lewis & Heaton 1997', 'Stool form scale as a guide to intestinal transit time', 'Scand J Gastroenterol'],
    ['36602836', 'Rubio-Tapia et al. 2023', 'ACG guidelines update: diagnosis and management of coeliac disease', 'Am J Gastroenterol']
  ];
  function scienceTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>How breath testing works</h2></div>
          <p class="small">Food your small intestine doesn't absorb reaches the colon, where bacteria ferment it and make hydrogen (and in some people methane). Some of that gas crosses into the blood and leaves in your breath, so a breath reading shows how much fermenting is going on.</p>
          <ul class="small"><li>In clinics, a rise of 20 ppm hydrogen or more above the starting reading counts as a positive test, and 10 ppm methane or more at any point suggests methane-producing microbes (North American Consensus).</li>
            <li>Clinic tests use a set sugar drink and a fixed schedule. Home readings after ordinary food are not the same test and can't diagnose SIBO or an intolerance.</li>
            <li>A rise without symptoms is normal fermentation, not a problem. Symptoms decide; breath explains.</li></ul></section>
        <section class="card"><div class="card-h"><h2>The FODMAP groups</h2></div>
          <ul class="small">${G.map(([, n, short]) => `<li><b>${esc(n)}</b>: ${esc(short)}</li>`).join('')}</ul>
          <p class="small">Fermentable carbohydrates that pull water into the gut and feed gas-making bacteria. They are healthy for most people: the aim is to find your own limits, not to avoid them for good.</p></section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>What the evidence says</h2></div>
          <ul class="small"><li><b>Strong:</b> a lower-FODMAP diet reduces IBS symptoms more than usual diets in trials and meta-analyses, and guidelines recommend it with a dietitian.</li>
            <li><b>Moderate:</b> a short restriction (around a week) can already lower breath gases and symptoms.</li>
            <li><b>Important:</b> bringing foods back matters. Long, strict restriction can reduce helpful gut bacteria and makes eating harder than it needs to be.</li>
            <li><b>Limited:</b> home breath devices measure hydrogen well against lab machines, but their value for choosing foods is still being studied.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What Myo won't do</h2></div>
          <ul class="small"><li>Diagnose IBS, SIBO, coeliac disease or an intolerance.</li><li>Suggest medicines, antibiotics or supplements.</li><li>Start a restrictive diet past a warning sign, an eating disorder, pregnancy or recent surgery.</li><li>Keep you restricted: it pushes you to bring foods back.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${SRC.length} studies and guidelines</span></div>
        <ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }

  OS.register('digest', {
    title: 'Digestion lab', icon: 'gut',
    render(s) {
      const TABS = [['today', 'Today'], ['plan', 'Plan and challenges'], ['map', 'Your map'], ['science', 'Science']];
      const body = { today: todayTab, plan: planTab, map: mapTab, science: scienceTab }[GT.tab](s);
      return `${OS.ui.head('Breath · food · symptoms', 'Digestion lab', 'Find which foods you digest well: log meals and symptoms, add breath readings, then bring foods back one group at a time.')}
        <div class="gt bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Digestion lab">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${GT.tab === k}" data-act="gt-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${body}<p class="fine">Screening and self-tracking only, never a diagnosis. Blood in stool, weight loss, fever or night symptoms: see a clinician.</p></div>`;
    }
  });
  const save = (fn) => { const d = data(); fn(d); write(d); OS.render(); };
  OS.act('gt-tab', (el) => { GT.tab = ['today', 'plan', 'map', 'science'].includes(el.dataset.t) ? el.dataset.t : 'today'; OS.render(); });
  OS.change('gt-spot', (el) => { GT.mealG = spot(el.value); document.querySelectorAll('[data-act="gt-g"]').forEach((b) => b.setAttribute('aria-pressed', String(GT.mealG.includes(b.dataset.k)))); const o = document.getElementById('gt-spotted'); if (o) o.textContent = GT.mealG.length ? `Spotted: ${GT.mealG.map(gName).join(', ')}. Tap to fix.` : 'No common FODMAP sources spotted. Tap to add.'; });
  OS.act('gt-g', (el) => { const k = el.dataset.k, cur = GT.mealG || []; GT.mealG = cur.includes(k) ? cur.filter((x) => x !== k) : cur.concat(k); el.setAttribute('aria-pressed', String(GT.mealG.includes(k))); });
  OS.act('gt-meal', (f) => { const text = String(f.elements.text.value || '').trim().slice(0, 300); if (!text) return; const g = (GT.mealG || spot(text)).filter((k) => GK.includes(k)); GT.mealG = null; save((d) => { d.meals.push({ id: id(), d: dayKey(new Date()), t: f.elements.t.value || now()[1], text, g }); d.meals = d.meals.slice(-1500); }); OS.toast('Meal saved'); });
  OS.act('gt-sym', (f) => { const E = f.elements, v = (k) => clamp(+E[k].value || 0, 0, 3), b = +E.bristol.value || null; save((d) => { d.syms.push({ id: id(), d: dayKey(new Date()), t: E.t.value || now()[1], bloat: v('bloat'), pain: v('pain'), gas: v('gas'), bristol: b && b >= 1 && b <= 7 ? b : null }); d.syms = d.syms.slice(-1500); }); OS.toast('Saved'); });
  OS.act('gt-breath', (f) => { const E = f.elements, h2 = +E.h2.value, ch4 = E.ch4.value === '' ? null : +E.ch4.value; if (!Number.isFinite(h2) || h2 < 0 || h2 > 300) return; save((d) => { d.breath.push({ id: id(), d: dayKey(new Date()), t: E.t.value || now()[1], h2: Math.round(h2), ch4: ch4 != null && Number.isFinite(ch4) ? Math.round(clamp(ch4, 0, 300)) : null, fast: !!E.fast.checked }); d.breath = d.breath.slice(-3000); }); OS.toast(ch4 >= 10 ? 'Saved. Methane at 10 ppm or more: worth mentioning to a clinician if you are often constipated.' : 'Reading saved'); });
  OS.change('gt-import', (el) => {
    const file = el.files && el.files[0]; if (!file) return; if (file.size > 2e6) { OS.toast('That file is too big for a breath export.'); return; }
    const r = new FileReader(); r.onload = () => { const rows = String(r.result || '').split(/\r?\n/), add = [];
      rows.forEach((line) => { const m = line.match(/(\d{4}-\d{2}-\d{2})[ T,;]+(\d{1,2}:\d{2})/); if (!m) return; const rest = line.slice(line.indexOf(m[2]) + m[2].length).match(/-?\d+(?:\.\d+)?/g) || []; const h2 = +rest[0]; if (!Number.isFinite(h2) || h2 < 0 || h2 > 300) return; const ch4 = rest[1] != null && Number.isFinite(+rest[1]) && +rest[1] >= 0 && +rest[1] <= 300 ? Math.round(+rest[1]) : null; add.push({ id: id(), d: m[1], t: m[2].padStart(5, '0'), h2: Math.round(h2), ch4, fast: false }); });
      if (!add.length) { OS.toast('No readings found. Each line needs a date, a time and an H₂ value.'); return; }
      save((d) => { const seen = new Set(d.breath.map((b) => `${b.d} ${b.t} ${b.h2}`)); add.forEach((b) => { if (!seen.has(`${b.d} ${b.t} ${b.h2}`)) d.breath.push(b); }); d.breath = d.breath.slice(-3000); }); OS.toast(`${add.length} reading${add.length === 1 ? '' : 's'} imported`); };
    r.readAsText(file);
  });
  OS.act('gt-del', (el) => { const k = { meal: 'meals', sym: 'syms', breath: 'breath' }[el.dataset.k]; if (!k) return; save((d) => { d[k] = d[k].filter((x) => x.id !== el.dataset.id); }); });
  OS.act('gt-safe', (el) => { const k = el.dataset.k, v = el.dataset.v; if (![...RED.map((r) => r[0]), 'ed', 'preg', 'coeliac'].includes(k) || !['yes', 'no', 'unsure'].includes(v)) return; save((d) => { d.safety = Object.assign({}, d.safety, { [k]: v, at: dayKey(new Date()) }); }); });
  OS.act('gt-phase', (el) => { const k = el.dataset.k, d0 = data(); if (!PHASES.some((p) => p[0] === k)) return; if (k !== 'baseline' && !safety(d0, OS.state).ok) { OS.toast('Finish the safety check first.'); return; } save((d) => { d.phase = k; d.phaseStart = dayKey(new Date()); }); });
  OS.act('gt-ch-start', (el) => { const k = el.dataset.k, d0 = data(); if (!GK.includes(k) || d0.phase !== 'reintro' || !safety(d0, OS.state).ok) return; if (d0.ch.some((c) => !c.done)) { OS.toast('Finish the current challenge first.'); return; } save((d) => { d.ch.push({ id: id(), g: k, start: dayKey(new Date()), doses: [], done: false }); }); });
  OS.act('gt-dose', (f) => {
    const c0 = data().ch.find((x) => x.id === f.dataset.id), last = c0 && c0.doses[c0.doses.length - 1];
    if (last && last.d === dayKey(new Date())) { OS.toast('Today is logged. The next amount is tomorrow.'); return; }
    const E = f.elements, n = (k) => (E[k].value === '' ? null : clamp(Math.round(+E[k].value), 0, 300)), lv = (k) => clamp(+E[k].value || 0, 0, 3);
    const reads = [n('r60'), n('r120'), n('r180')].filter((x) => x != null), sym = lv('bloat') + lv('pain') + lv('gas');
    save((d) => { const c = d.ch.find((x) => x.id === f.dataset.id); if (!c || c.done || c.doses.length >= 3) return; c.doses.push({ d: dayKey(new Date()), base: n('base'), peak: reads.length ? Math.max(...reads) : null, ch4: n('ch4'), sym, worst: Math.max(lv('bloat'), lv('pain'), lv('gas')) }); const r = challengeResult(c); if (r && r.s !== 'testing') { c.result = r.s; if (r.s === 'trigger' || c.doses.length >= 3) c.done = true; } });
  });
  OS.act('gt-ch-stop', (el) => save((d) => { const c = d.ch.find((x) => x.id === el.dataset.id); if (c) { c.done = true; const r = challengeResult(c); c.result = r ? r.s : 'stopped'; } }));
  OS.act('gt-tol', (el) => { const k = el.dataset.k, v = el.dataset.v; if (!GK.includes(k) || !['ok', 'some', 'trigger'].includes(v)) return; save((d) => { d.tol[k] = d.tol[k] === v ? undefined : v; }); });

  OS.gut = { KEY, G, read, write, data, spot, tolerance, learned, safety, challengeResult,
    triggers() { const t = tolerance(data()); return GK.filter((k) => t[k].s === 'trigger' || t[k].s === 'some').map((k) => ({ k, name: gName(k), s: t[k].s, words: G.find((g) => g[0] === k)[3] })); },
    days() { const S = daySym(data()); return Object.entries(S).map(([d, v]) => ({ d, v })); },
    status() { const d = data(), S = daySym(d), wk = Object.entries(S).filter(([k]) => k >= dayKey(addDays(new Date(), -6))).map(([, v]) => v); const ph = PHASES.find((p) => p[0] === d.phase);
      if (!d.meals.length && !d.syms.length && !d.breath.length) return ['Breath, food and symptoms', 'muted'];
      return [wk.length ? `${ph[1]} · gut ${(wk.reduce((a, b) => a + b, 0) / wk.length).toFixed(1)} of 9 this week` : `${ph[1]} phase`, wk.length && wk.reduce((a, b) => a + b, 0) / wk.length >= 4 ? 'warn' : 'muted']; },
    summary() { const d = data(); if (!d.meals.length && !d.syms.length && !d.breath.length) return null; const S = daySym(d), wk = Object.entries(S).filter(([k]) => k >= dayKey(addDays(new Date(), -6))).map(([, v]) => v), t = tolerance(d);
      return { phase: d.phase, symptomAvg7d: wk.length ? Math.round(10 * wk.reduce((a, b) => a + b, 0) / wk.length) / 10 : null, tolerance: Object.fromEntries(GK.map((k) => [gName(k), t[k].s])), breathReadings: d.breath.length, challengesDone: d.ch.filter((c) => c.done).length, safetyOk: safety(d, OS.state).ok }; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EATING OUT: order well from any restaurant, for your goals and your gut ═══
   Picks    · 16 cuisines, four good orders each plus what to watch and what to ask for, ranked for your goals (more
              protein, lighter, gut-friendly, less salt, plant-based). Gut-friendly uses your Digestion lab map.
   Menu     · paste a menu (or a few lines of it): Myo scores every dish here on the device from the words used
              (grilled vs fried, protein, vegetables, salty foods, your trigger foods) and explains each score.
   Science  · what restaurant meals hold, portion size, menu labels, and the sources.
   Myo never places orders, shows prices, or takes a cut from a restaurant. Estimates from dish names, not nutrition
   facts. Menu text is read here and not stored. Choices you mark stay on this device (localStorage "myo-eatout"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-eatout';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.goals = Array.isArray(d.goals) ? d.goals : ['protein']; d.log = Array.isArray(d.log) ? d.log : []; return d; }
  const EO = { tab: 'picks', c: 'mexican', menu: '', scored: null };
  const GOALS = [['protein', 'More protein'], ['light', 'Lighter'], ['gut', 'Gut-friendly'], ['salt', 'Less salt'], ['plant', 'Plant-based']];
  // cuisine: [key, name, picks [dish, tags (P protein, L lighter, S salty, V plant), FODMAP groups], watch, ask]
  const C = [
    ['mexican', 'Mexican', [['Chicken or fish fajitas, corn tortillas on the side', 'PL', ['fructO']], ['Burrito bowl: chicken or tofu, half rice, salsa, lettuce', 'P', ['fructO', 'gos']], ['Grilled fish tacos on corn tortillas', 'PL', ['fructO']], ['Black bean soup', 'V', ['gos', 'fructO']]], 'Chimichangas, nachos and queso: fried and heavy on cheese.', 'Corn tortillas, salsa instead of sour cream, beans or rice rather than both.'],
    ['indian', 'Indian', [['Tandoori chicken or fish with salad', 'PL', ['fructO', 'lactose']], ['Chana masala or dal with half rice', 'V', ['gos', 'fructO']], ['Chicken tikka (dry) with raita', 'P', ['lactose', 'fructO']], ['Vegetable sabzi with one roti', 'VL', ['fructW', 'fructO']]], 'Korma, butter chicken, pakoras and naan: cream, ghee and frying add up.', 'Tandoor or dry dishes, plain rice over pilau, one bread to share.'],
    ['italian', 'Italian', [['Grilled fish or chicken with vegetables', 'PL', ['fructO']], ['Minestrone', 'VL', ['gos', 'fructO', 'fructW']], ['Starter-size pasta in tomato sauce with a side salad', 'V', ['fructW', 'fructO']], ['Seafood or chicken salad, dressing on the side', 'PL', []]], 'Carbonara, alfredo, lasagne and fried calamari. Italian meals were among the highest in energy in a US study.', 'Starter-size pasta, tomato rather than cream sauces, the bread basket away.'],
    ['pizza', 'Pizza', [['Thin crust with chicken and vegetables, two slices', 'P', ['fructW', 'fructO']], ['Half a pizza plus a large salad', 'L', ['fructW']], ['Margherita, thin crust', 'V', ['fructW']], ['Gluten-free base with vegetables (lower in wheat fructans)', 'V', ['fructO']]], 'Stuffed crust, extra cheese, pepperoni and sausage are salt-heavy.', 'Thin crust, half the cheese, vegetables on top.'],
    ['burgers', 'Burgers', [['Grilled chicken burger with a side salad', 'PL', ['fructW']], ['Single beef patty in a lettuce wrap', 'PL', []], ['Bean or veggie burger', 'V', ['gos', 'fructW']], ['Junior burger with a side salad', 'L', ['fructW']]], 'Double patties, bacon, cheese and large fries.', 'One patty, salad or fruit as the side, water to drink.'],
    ['med', 'Mediterranean', [['Chicken or fish souvlaki plate with salad', 'PL', ['fructO', 'lactose']], ['Lentil soup', 'VL', ['gos', 'fructO']], ['Greek salad with grilled chicken or halloumi', 'P', []], ['Falafel bowl with tabbouleh', 'V', ['gos', 'fructW', 'fructO']]], 'Gyros with fries in a pita, moussaka.', 'A plate rather than a wrap, extra salad, hummus as the dip.'],
    ['sandwich', 'Sandwiches', [['Turkey or chicken on wholegrain with salad', 'P', ['fructW']], ['Half a tuna or egg sandwich with a soup', 'P', ['fructW']], ['Hummus and roast vegetable wrap', 'V', ['gos', 'fructW', 'fructO']], ['The same fillings as a salad bowl', 'L', []]], 'Cured meats (salami, ham), melts and paninis with extra cheese.', 'Wholegrain bread, mustard rather than mayo, add salad.'],
    ['bakery', 'Bakery and café', [['Egg and vegetable frittata', 'P', ['fructO']], ['Greek yogurt pot with fruit', 'P', ['lactose']], ['Sourdough toast with eggs', 'P', ['fructW']], ['Oat porridge', 'VL', []]], 'Pastries, muffins and cakes: mostly sugar and refined flour.', 'Share a sweet, or have it after a meal with protein.'],
    ['healthy', 'Healthy and salads', [['Grain bowl with chicken, tofu or salmon', 'P', []], ['Big salad with eggs or beans, dressing on the side', 'PV', ['gos']], ['Poke bowl with brown rice', 'P', []], ['Soup and a side salad', 'L', ['fructO']]], 'Salads with crispy toppings, candied nuts and creamy dressings can out-eat a burger.', 'Extra protein or extra greens, dressing on the side.'],
    ['breakfast', 'Breakfast', [['Eggs with wholegrain toast and tomatoes', 'P', ['fructW']], ['Greek yogurt with berries and nuts', 'P', ['lactose']], ['Vegetable omelette', 'PL', ['fructO', 'mannitol']], ['Oatmeal with fruit', 'V', []]], 'Pancakes with syrup; fry-ups with sausage and bacon.', 'Swap hash browns for fruit or grilled tomatoes.'],
    ['sushi', 'Sushi and Japanese', [['Sashimi with seaweed salad', 'PL', []], ['Salmon or tuna rolls with brown rice', 'P', []], ['Chicken teriyaki, sauce on the side, and miso soup', 'PS', []], ['Vegetable and tofu rolls', 'V', []]], 'Tempura, spicy-mayo and cream-cheese rolls. Soy sauce is very salty.', 'Low-salt soy sauce, sashimi or nigiri, one tempura item to share.'],
    ['chinese', 'Chinese', [['Steamed fish or chicken with vegetables', 'PL', ['fructO']], ['Stir-fried tofu and greens with plain rice', 'V', ['fructO']], ['Chicken and broccoli, sauce on the side', 'P', ['fructO']], ['Hot and sour soup', 'LS', ['fructO']]], 'Sweet and sour, crispy duck, fried rice and noodles: fried and salty. Chinese meals were among the highest in energy in a US study.', 'Steamed rather than fried, plain rice, sauces on the side.'],
    ['thai', 'Thai', [['Chicken or prawn stir-fry with vegetables', 'P', ['fructO']], ['Tom yum soup', 'LS', ['fructO']], ['Larb or grilled meat salad', 'PL', ['fructO']], ['Tofu and vegetable curry, half rice', 'V', ['fructO']]], 'Pad thai and coconut curries are rich; fish sauce is salty.', 'Clear soups and salads, steamed rice, less sauce.'],
    ['chicken', 'Chicken', [['Rotisserie chicken, skin off, with salad', 'PL', []], ['Grilled chicken wrap', 'P', ['fructW']], ['Chicken soup', 'L', ['fructO']], ['Quarter chicken with corn and greens', 'P', []]], 'Fried and breaded chicken; wings in sauce.', 'Grilled, skin off, vegetable sides.'],
    ['bbq', 'Barbecue', [['Smoked chicken or turkey breast with slaw', 'P', []], ['Small lean brisket with greens', 'PS', []], ['Grilled vegetables and corn', 'VL', []], ['Pulled pork, sauce on the side', 'PS', ['fructose', 'fructO']]], 'Ribs, burnt ends, sausages and mac and cheese.', 'Sauce on the side, vegetable sides, a half portion.'],
    ['seafood', 'Seafood', [['Grilled or baked fish with vegetables', 'PL', []], ['Steamed mussels or prawns', 'PL', ['fructO']], ['Tomato-based fish stew', 'P', ['fructO']], ['Salmon with salad', 'PL', []]], 'Fish and chips, battered seafood, creamy chowders.', 'Grilled or steamed, lemon rather than tartare sauce.']
  ];
  const triggers = () => { try { return OS.gut ? OS.gut.triggers() : []; } catch { return []; } };
  const GNAME = { lactose: 'lactose', fructose: 'fructose', fructW: 'wheat', fructO: 'onion or garlic', gos: 'beans or lentils', sorbitol: 'sorbitol', mannitol: 'mushrooms or cauliflower' };
  function rankPicks(cu, goals) {
    const T = triggers(), tk = T.map((t) => t.k);
    return cu[2].map(([dish, tags, groups]) => {
      let sc = 0; const why = [], warn = [];
      if (goals.includes('protein')) { if (tags.includes('P')) { sc += 2; why.push('Protein-rich'); } }
      if (goals.includes('light')) { if (tags.includes('L')) { sc += 2; why.push('Lighter'); } }
      if (goals.includes('plant')) { if (tags.includes('V')) { sc += 2; why.push('Plant-based'); } else sc -= 1; }
      if (goals.includes('salt') && tags.includes('S')) { sc -= 2; warn.push('Salty'); }
      if (goals.includes('gut')) { const hit = groups.filter((g) => (tk.length ? tk.includes(g) : true)); if (hit.length) { sc -= tk.length ? 2 * hit.length : 0.5 * hit.length; warn.push(`Often has ${hit.map((g) => GNAME[g]).join(', ')}${tk.length ? ' (on your trigger list)' : ''}`); } else { sc += 1; why.push(tk.length ? 'Clear of your triggers' : 'Lower in FODMAPs'); } }
      return { dish, tags, groups, sc, why, warn };
    }).sort((a, b) => b.sc - a.sc);
  }
  // menu check: scored from the words, never sent anywhere
  const RX = {
    light: /\b(grilled|baked|steamed|roasted|poached|broiled|seared|raw|fresh|salad|sashimi|nigiri|tandoori|rotisserie|charred|plancha)\b/i,
    heavy: /\b(fried|deep[- ]fried|crispy|crunchy|battered|breaded|tempura|creamy|cream sauce|alfredo|carbonara|loaded|smothered|stuffed crust|double|triple|cheese sauce|queso|mayo|aioli|korma|butter chicken|tikka masala|mac and cheese|fries|chips|nachos)\b/i,
    protein: /\b(chicken|fish|salmon|tuna|cod|haddock|halibut|shrimp|prawns?|scallops?|mussels|beef|steak|sirloin|turkey|eggs?|omelette|tofu|tempeh|lentils?|chickpeas?|beans?|paneer|yogurt|yoghurt|lamb|pork loin|seafood|octopus|squid|edamame)\b/i,
    veg: /\b(vegetables?|veg|salad|greens|spinach|broccoli|kale|tomato(es)?|peppers?|zucchini|courgette|aubergine|eggplant|cabbage|carrots?|asparagus|green beans|bok choy|salsa|slaw)\b/i,
    salt: /\b(soy sauce|soy|teriyaki|bacon|ham|salami|pepperoni|chorizo|sausages?|cured|pickled|miso|gravy|ramen|parmesan|anchov(y|ies)|fish sauce|hot dog|jerky|smoked)\b/i,
    animal: /\b(chicken|fish|salmon|tuna|cod|shrimp|prawns?|beef|steak|turkey|eggs?|lamb|pork|bacon|ham|salami|pepperoni|sausages?|cheese|paneer|yogurt|cream|butter|anchov|seafood|mussels|duck)\b/i
  };
  function scoreLine(line, goals, T) {
    const t = ` ${line.toLowerCase()} `, why = [], warn = []; let sc = 0;
    if (RX.light.test(t)) { sc += goals.includes('light') ? 2 : 1; why.push('Cooked lighter'); }
    if (RX.heavy.test(t)) { sc -= goals.includes('light') ? 2.5 : 1.5; warn.push(`${(t.match(RX.heavy) || [''])[0].trim()}: heavier`); }
    if (RX.protein.test(t)) { sc += goals.includes('protein') ? 2 : 1; why.push(`Protein: ${(t.match(RX.protein) || [''])[0].trim()}`); }
    if (RX.veg.test(t)) { sc += 1; why.push('Vegetables'); }
    if (RX.salt.test(t)) { sc -= goals.includes('salt') ? 2 : 0.5; warn.push(`${(t.match(RX.salt) || [''])[0].trim()}: salty`); }
    if (goals.includes('plant')) { if (RX.animal.test(t)) sc -= 2; else if (RX.veg.test(t) || /\b(tofu|tempeh|lentil|chickpea|bean)/.test(t)) { sc += 2; why.push('Plant-based'); } }
    const hits = T.filter((g) => g.words.some((w) => t.includes(w)));
    if (hits.length) { sc -= 2 * hits.length; warn.push(`May have ${hits.map((h) => h.name.toLowerCase()).join(', ')} (your trigger)`); }
    else if (goals.includes('gut') && !T.length && OS.gut) { const g = OS.gut.spot(line); if (g.length) { sc -= 0.5 * g.length; warn.push(`Common FODMAP sources: ${g.map((k) => GNAME[k]).join(', ')}`); } }
    return { line, sc: Math.round(sc * 10) / 10, why, warn };
  }
  function scoreMenu(text, goals) {
    const T = triggers();
    const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/[$£€]\s?\d+([.,]\d{1,2})?/g, '').replace(/\s{2,}/g, ' ').trim()).filter((l) => l.length >= 4 && l.length <= 200 && /[a-z]/i.test(l));
    return lines.slice(0, 120).map((l) => scoreLine(l, goals, T));
  }
  const SRC = [['26803805', 'Urban et al. 2016', 'Energy contents of frequently ordered restaurant meals', 'J Acad Nutr Diet'], ['23700076', 'Urban et al. 2013', 'The energy content of restaurant foods without stated calorie information', 'JAMA Intern Med'],
    ['22106948', 'Lachat et al. 2012', 'Eating out of home and its association with dietary intake: a systematic review', 'Obes Rev'], ['26368271', 'Hollands et al. 2015', 'Portion, package or tableware size for changing selection and consumption', 'Cochrane Database Syst Rev'],
    ['29482264', 'Crockett et al. 2018', 'Nutritional labelling for healthier food purchasing and consumption', 'Cochrane Database Syst Rev'], ['24499144', 'Nago et al. 2014', 'Out-of-home eating and changes in body weight: a systematic review of prospective studies', 'Crit Rev Food Sci Nutr']];

  function goalChips(d) { return `<div class="gt-chips" role="group" aria-label="Your goals for eating out">${GOALS.map(([k, l]) => `<button class="chip" data-act="eo-goal" data-k="${k}" aria-pressed="${d.goals.includes(k)}">${l}</button>`).join('')}</div>`; }
  function picksTab() {
    const d = data(), cu = C.find((c) => c[0] === EO.c) || C[0], P = rankPicks(cu, d.goals), T = triggers();
    return `<section class="card"><div class="card-h"><h2>Where are you eating?</h2></div>
        <div class="eo-cuis" role="group" aria-label="Cuisine">${C.map(([k, n]) => `<button class="chip" data-act="eo-c" data-k="${k}" aria-pressed="${EO.c === k}">${esc(n)}</button>`).join('')}</div>
        <h3 class="small muted">Your goals</h3>${goalChips(d)}
        ${d.goals.includes('gut') ? `<p class="fine">${T.length ? `Using your Digestion lab map: ${esc(T.map((t) => t.name).join(', '))}.` : 'No trigger map yet, so Myo flags the common FODMAP sources. <a class="link" href="#digest">Build your map</a>'}</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>${esc(cu[1])}: good orders for you</h2></div>
        <ol class="eo-picks">${P.map((x) => `<li><div><b>${esc(x.dish)}</b><span class="small block">${x.why.map((w) => pill('good', w)).join(' ')} ${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><button class="btn ghost sm" data-act="eo-had" data-t="${esc(x.dish)}">I had this</button></li>`).join('')}</ol>
        <p class="small"><b>Watch:</b> ${esc(cu[3])}</p><p class="small"><b>Ask for:</b> ${esc(cu[4])}</p></section>
      <section class="card"><div class="card-h"><h2>Anywhere</h2></div>
        <ul class="small"><li>Decide before you open the menu or app: a plan beats a hungry scroll.</li><li>Protein and vegetables first; one starch, not two.</li><li>Sauces and dressings on the side.</li><li>Box half when it arrives, or share a main and add a side salad.</li><li>Water or unsweetened drinks; share dessert.</li></ul>
        <p class="fine">Myo doesn't place orders, show prices or take anything from restaurants. Dishes are general guides: recipes differ, so ask if you need to know.</p></section>`;
  }
  function menuTab() {
    const d = data(), R = EO.scored, best = R ? R.filter((x) => x.sc >= 1).sort((a, b) => b.sc - a.sc).slice(0, 6) : [], watch = R ? R.filter((x) => x.sc < 0).sort((a, b) => a.sc - b.sc).slice(0, 6) : [], mid = R ? R.length - best.length - watch.length : 0;
    return `<section class="card"><div class="card-h"><h2>Check a menu</h2></div>
        <form data-submit="eo-menu"><label class="small" for="eo-m">Paste the menu, one dish per line</label><textarea id="eo-m" name="m" rows="7" maxlength="8000" placeholder="Grilled salmon, quinoa, greens&#10;Crispy chicken sandwich, fries&#10;Mushroom risotto">${esc(EO.menu)}</textarea>
          <h3 class="small muted">Your goals</h3>${goalChips(d)}<div class="row"><button class="btn">${icon('search', 16)} Score the dishes</button></div></form>
        <p class="fine">Read here on your device and not saved or sent. Scores come from the words in each dish name, so they are rough guides.</p></section>
      ${R ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Best fits</h2></div>${best.length ? `<ol class="eo-picks">${best.map((x) => `<li><div><b>${esc(x.line)}</b><span class="small block">${x.why.map((w) => pill('good', w)).join(' ')} ${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><span class="num small">+${x.sc}</span></li>`).join('')}</ol>` : '<p class="small muted">Nothing stood out. Look for grilled, steamed or roasted dishes with a protein and vegetables.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Think twice</h2></div>${watch.length ? `<ol class="eo-picks">${watch.map((x) => `<li><div><b>${esc(x.line)}</b><span class="small block">${x.warn.map((w) => pill('warn', w)).join(' ')}</span></div><span class="num small">${x.sc}</span></li>`).join('')}</ol>` : '<p class="small muted">No dish raised a flag.</p>'}</section></div>${mid > 0 ? `<p class="fine">${mid} other dish${mid === 1 ? '' : 'es'} came out in between, or the name gave too little to go on.</p>` : ''}` : ''}`;
  }
  function scienceTab() {
    return `<section class="card"><div class="card-h"><h2>What the research says</h2></div>
        <ul class="small"><li>Frequently ordered meals at small US restaurants held about 1,200 kcal on average, measured in a lab; 92% held more than a typical meal's energy needs. American, Italian and Chinese meals were the highest.</li>
          <li>Eating out is linked with more energy and fat and fewer vitamins and minerals across the day (reviews of mostly cross-sectional studies).</li>
          <li>People reliably eat more when served bigger portions, which is why boxing half or sharing works.</li>
          <li>Calorie labels on menus may cut calories ordered a little (low-quality evidence).</li></ul>
        <p class="small">Eating out isn't the problem; portion and cooking method are. A plan, a protein, vegetables and one starch get most of the way.</p></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }
  OS.register('eatout', {
    title: 'Eating out', icon: 'fuel',
    render() {
      const TABS = [['picks', 'What to order'], ['menu', 'Check a menu'], ['science', 'Science']], d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))).length;
      return `${OS.ui.head('Restaurants · takeaway · delivery', 'Eating out', 'Order well anywhere: good picks for your goals in 16 cuisines, a menu checker that runs on your device, and your gut triggers flagged.')}
        <div class="eo bc fl"><div class="row"><div class="seg kt-tabs" role="tablist" aria-label="Eating out">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${EO.tab === k}" data-act="eo-tab" data-t="${k}">${l}</button>`).join('')}</div>${wk ? `<span class="small muted">${wk} meal${wk === 1 ? '' : 's'} out this week</span>` : ''}</div>
          ${{ picks: picksTab, menu: menuTab, science: scienceTab }[EO.tab]()}</div>`;
    }
  });
  OS.act('eo-tab', (el) => { EO.tab = ['picks', 'menu', 'science'].includes(el.dataset.t) ? el.dataset.t : 'picks'; OS.render(); });
  OS.act('eo-c', (el) => { if (C.some((c) => c[0] === el.dataset.k)) EO.c = el.dataset.k; OS.render(); });
  OS.act('eo-goal', (el) => { const k = el.dataset.k; if (!GOALS.some((g) => g[0] === k)) return; const d = data(); d.goals = d.goals.includes(k) ? d.goals.filter((x) => x !== k) : d.goals.concat(k); write(d); if (EO.menu) EO.scored = scoreMenu(EO.menu, d.goals); OS.render(); });
  OS.act('eo-menu', (f) => { EO.menu = String(f.elements.m.value || '').slice(0, 8000); EO.scored = scoreMenu(EO.menu, data().goals); OS.render(); });
  OS.act('eo-had', (el) => { const d = data(); d.log.push({ d: dayKey(new Date()), c: EO.c, dish: String(el.dataset.t || '').slice(0, 120) }); d.log = d.log.slice(-400); write(d); OS.toast('Logged. Add it to Fuel if you track meals.'); OS.render(); });
  OS.eatout = { KEY, C, read, write, data, rankPicks, scoreMenu, scoreLine,
    status() { const d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))).length; return wk ? [`${wk} meal${wk === 1 ? '' : 's'} out this week`, 'muted'] : ['Order well anywhere', 'muted']; },
    summary() { const d = data(), wk = d.log.filter((x) => x.d >= OS.dayKey(OS.addDays(new Date(), -6))); return d.log.length ? { mealsOutLast7d: wk.length, goals: d.goals } : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — WEIGHT-LOSS MEDICINE SUPPORT: for people whose clinician has already prescribed one ═══
   For GLP-1-type medicines (semaglutide, tirzepatide and others) that a prescriber chose. Myo helps with what sits
   around the medicine: protecting muscle (protein at every meal, strength training two or three days a week), eating
   well with a small appetite, a daily side-effect check, warning signs that need the prescriber or urgent care, what
   to tell a surgical team, what the trials say about stopping, and questions for the next visit.
   Myo never suggests, starts, stops, changes or doses a medicine, never says where to get one, and never talks about
   compounded versions. Its daily log stays on this device (localStorage "myo-glp"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-glp';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.logs = d.logs && typeof d.logs === 'object' && !Array.isArray(d.logs) ? d.logs : {}; return d; }
  const GL = { tab: 'week' };
  const NAMES = /\b(semaglutide|tirzepatide|liraglutide|dulaglutide|exenatide|orforglipron|retatrutide|wegovy|ozempic|rybelsus|zepbound|mounjaro|saxenda|victoza|trulicity|foundayo)\b/i;
  const SE = [['nausea', 'Nausea'], ['constip', 'Constipation'], ['reflux', 'Heartburn or reflux'], ['full', 'Too full to eat']];
  const RED = [
    ['Severe stomach pain that won’t go away, sometimes spreading to your back, with or without vomiting', 'Urgent care now'],
    ['Pain in the upper right of your belly, fever, or yellow skin or eyes', 'Urgent care now'],
    ['Vomiting or diarrhoea that stops you keeping fluids down, or very little urine', 'Call your prescriber today'],
    ['Shaky, sweaty or confused, if you also take insulin or another medicine that lowers blood sugar', 'Treat the low, then call your prescriber'],
    ['A lump or swelling in your neck, trouble swallowing, or a hoarse voice that lasts', 'Call your prescriber'],
    ['Swelling of the face or throat, or trouble breathing', 'Emergency: call your local emergency number'],
    ['Low mood that won’t lift, or thoughts of harming yourself', 'Tell your prescriber; if you are in danger, call a crisis line now']
  ];
  function onIt(s) { try { const M = OS.record ? OS.record.R(s).hist.meds : []; return M.filter((m) => m && NAMES.test(String(m.name || ''))).map((m) => m.name); } catch { return []; } }
  function protein(s) {
    const p = s.profile || {}, w = +p.weightKg || 75, h = +p.heightCm || 0, ref = h ? Math.min(w, Math.round(25 * (h / 100) ** 2)) : w;
    return { ref, lo: Math.round(1.2 * ref), hi: Math.round(1.6 * ref), meal: Math.round((1.2 * ref) / 3) };
  }
  function week(d) { const out = []; for (let i = 6; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)); out.push([k, d.logs[k] || null]); } return out; }
  function stats(d) {
    const W = week(d), logged = W.filter(([, x]) => x), str = logged.filter(([, x]) => x.strength).length, prot = logged.filter(([, x]) => x.prot != null).map(([, x]) => +x.prot);
    const se = Object.fromEntries(SE.map(([k]) => [k, logged.length ? logged.reduce((a, [, x]) => a + (+x[k] || 0), 0) / logged.length : null]));
    return { logged: logged.length, strength: str, protAvg: prot.length ? Math.round(prot.reduce((a, b) => a + b, 0) / prot.length) : null, se };
  }
  function weekTab(s) {
    const d = data(), today = dayKey(new Date()), t = d.logs[today] || {}, P = protein(s), st = stats(d), names = onIt(s);
    const rec = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null;
    return `${names.length ? `<p class="small">${pill('good', 'In your medicines')} ${esc(names.join(', '))}</p>` : `<p class="small muted">No GLP-1-type medicine in your <a class="link" href="#meds">medicines list</a>. This page is for people whose clinician has already prescribed one.</p>`}
      ${rec && rec.phase === 'before' && rec.daysTo <= 21 ? `<p class="small" role="alert">${pill('warn', 'Procedure soon')} These medicines slow the stomach. Tell your surgical and anaesthesia team you take one: they decide if and when to pause it.</p>` : ''}
      <div class="en-tiles">
        <div class="en-tile"><span class="small muted">Protein a day</span><b class="num">${P.lo}–${P.hi} g</b><span class="small muted">About ${P.meal} g a meal</span></div>
        <div class="en-tile"><span class="small muted">Strength sessions</span><b class="num">${st.strength} of 2–3</b><span class="small muted">This week</span></div>
        <div class="en-tile"><span class="small muted">Protein so far</span><b class="num">${st.protAvg == null ? '—' : `${st.protAvg} g`}</b><span class="small muted">Average on logged days</span></div>
        <div class="en-tile"><span class="small muted">Days logged</span><b class="num">${st.logged} of 7</b><span class="small muted">Last 7 days</span></div></div>
      <section class="card"><div class="card-h"><h2>Today</h2></div>
        <form data-submit="gl-log">${SE.map(([k, l]) => `<fieldset class="gt-scale"><legend class="small">${l}</legend>${['None', 'Mild', 'Moderate', 'Severe'].map((x, i) => `<label><input type="radio" name="${k}" value="${i}" ${(+t[k] || 0) === i ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`).join('')}
          <div class="row"><label class="small">Protein today (g) <input name="prot" type="number" min="0" max="400" step="5" value="${t.prot != null ? t.prot : ''}"></label><label class="small">Water (glasses) <input name="water" type="number" min="0" max="30" step="1" value="${t.water != null ? t.water : ''}"></label>
            <label class="en-sw2 small"><input type="checkbox" name="strength" ${t.strength ? 'checked' : ''} ${rec && rec.phase === 'recovering' ? 'disabled' : ''}> Strength session done</label><button class="btn">Save today</button></div></form>
        ${rec && rec.phase === 'recovering' ? '<p class="fine">Strength training is paused while you recover from surgery, until your surgical team clears you.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>This week</h2></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Day</th>${SE.map(([, l]) => `<th>${l}</th>`).join('')}<th>Protein</th><th>Strength</th></tr></thead><tbody>
          ${week(d).map(([k, x]) => `<tr><td>${esc(fmtDate(k))}</td>${x ? SE.map(([key]) => `<td>${['—', 'Mild', 'Moderate', 'Severe'][+x[key] || 0]}</td>`).join('') + `<td class="num">${x.prot != null ? `${x.prot} g` : '—'}</td><td>${x.strength ? 'Yes' : '—'}</td>` : `<td colspan="${SE.length + 2}" class="muted small">Not logged</td>`}</tr>`).join('')}</tbody></table></div>
        ${Object.values(st.se).some((v) => v != null && v >= 1.5) ? `<p class="small">${pill('warn', 'Worth raising')} Side effects have been moderate on average this week. Tell your prescriber: they decide what to change.</p>` : ''}</section>`;
  }
  function muscleTab(s) {
    const P = protein(s);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Protect your muscle</h2></div>
        <p class="small">When weight comes off quickly, some of it is lean mass. In trials of these medicines, lean mass made up anywhere from about 15% to over 40% of the weight lost, depending on the study. Lean mass includes organs and water, not just muscle.</p>
        <ul class="small"><li><b>Protein at every meal:</b> Myo aims for ${P.lo} to ${P.hi} g a day for you (1.2 to 1.6 g per kg of ${P.ref} kg, a healthy reference weight), about ${P.meal} g a meal. Your clinician or dietitian may set a different number.</li>
          <li><b>Strength training</b> two or three days a week, working the big muscles. <a class="link" href="#training">Training</a> builds the sessions.</li>
          <li><b>Check, don't guess:</b> grip strength, sit-to-stand and a body composition scan show whether muscle is holding. <a class="link" href="#bodycheck">Full body check</a> · <a class="link" href="#bodycomp">Body composition</a></li></ul></section>
      <section class="card"><div class="card-h"><h2>Eating with a small appetite</h2></div>
        <ul class="small"><li>Protein first at each meal, then vegetables, then the rest.</li><li>Smaller meals, eaten slowly; stop at the first sign of fullness.</li><li>Greasy, fried and very sweet foods often make nausea worse.</li><li>Fibre and plenty of fluids help with constipation; so does walking.</li><li>Alcohol hits harder on an empty stomach.</li><li>Not hungry is not the same as not needing food: aim for the protein even on low days.</li></ul></section></div>`;
  }
  function safeTab(s) {
    return `<section class="card"><div class="card-h"><h2>Warning signs</h2><span class="muted small">Don't wait for your next visit</span></div>
        <ul class="gl-red">${RED.map(([t, a]) => `<li><span class="small">${esc(t)}</span>${pill(a.startsWith('Emergency') || a.startsWith('Urgent') ? 'bad' : 'warn', a)}</li>`).join('')}</ul>
        <div class="row"><a class="btn ghost sm" href="#emergency">${icon('sos', 16)} Emergency and SOS</a></div>
        <p class="fine">In a large health-records study, these medicines were linked with higher rates of pancreatitis, bowel obstruction and slowed stomach emptying than another weight-loss medicine. These are uncommon, which is why they are easy to miss.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Before surgery or a scope</h2></div><p class="small">These medicines slow the stomach, which matters for anaesthesia. Tell your surgical and anaesthesia team you take one, as early as you can. They decide whether and when to pause it.</p></section>
        <section class="card"><div class="card-h"><h2>Pregnancy</h2></div><p class="small">If you are pregnant, could be, or are planning to be, tell your prescriber now. These medicines are not used in pregnancy.</p></section></div>
      <section class="card"><div class="card-h"><h2>If it stops</h2></div>
        <p class="small">In the trials, most people regained much of the weight after stopping: about two-thirds within a year for semaglutide, and switching to placebo after tirzepatide brought substantial regain. Strength, protein, sleep and food habits built while on the medicine are what you keep. Plan the long term with your prescriber.</p></section>`;
  }
  function visitTab(s) {
    const d = data(), st = stats(d), P = protein(s);
    const facts = [`Side effects this week: ${SE.map(([k, l]) => `${l.toLowerCase()} ${st.se[k] == null ? 'not logged' : ['none', 'mild', 'moderate', 'severe'][Math.round(st.se[k])]}`).join(', ')}.`, `Protein: ${st.protAvg == null ? 'not logged' : `about ${st.protAvg} g a day`} (aim ${P.lo}–${P.hi} g).`, `Strength sessions this week: ${st.strength}.`];
    const Q = ['Are my side effects something to act on?', 'How will we check I am keeping muscle (strength, body composition)?', 'What is the long-term plan, and what happens if I stop?', 'Is there anything about my other medicines or conditions to watch?', 'Should I see a dietitian?'];
    return `<section class="card"><div class="card-h"><h2>For your next visit</h2><button class="btn ghost sm" data-act="gl-q">Add questions to Care</button></div>
        <ul class="small">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul><h3 class="small muted">Questions to ask</h3><ol class="small">${Q.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
        <p class="fine">Myo records; your prescriber decides. Myo never suggests a medicine, a dose or a change.</p></section>`;
  }
  const SRC = [['33567185', 'Wilding et al. 2021', 'Once-weekly semaglutide in adults with overweight or obesity (STEP 1)', 'N Engl J Med'], ['35441470', 'Wilding et al. 2022', 'Weight regain after withdrawal of semaglutide: STEP 1 extension', 'Diabetes Obes Metab'],
    ['35658024', 'Jastreboff et al. 2022', 'Tirzepatide once weekly for the treatment of obesity (SURMOUNT-1)', 'N Engl J Med'], ['38078870', 'Aronne et al. 2024', 'Continued tirzepatide for maintenance of weight reduction (SURMOUNT-4)', 'JAMA'],
    ['37952131', 'Lincoff et al. 2023', 'Semaglutide and cardiovascular outcomes in obesity without diabetes (SELECT)', 'N Engl J Med'], ['37796527', 'Sodhi et al. 2023', 'Risk of gastrointestinal adverse events with GLP-1 receptor agonists for weight loss', 'JAMA'],
    ['38937282', 'Neeland et al. 2024', 'Changes in lean body mass with GLP-1-based therapies and mitigation strategies', 'Diabetes Obes Metab'], ['40450457', 'Mozaffarian et al. 2025', 'Nutritional priorities to support GLP-1 therapy for obesity: a joint advisory', 'Am J Clin Nutr']];
  OS.register('glp', {
    title: 'Weight-loss medicine support', icon: 'meds',
    render(s) {
      const TABS = [['week', 'This week'], ['muscle', 'Muscle and food'], ['safe', 'Safety'], ['visit', 'Next visit']];
      return `${OS.ui.head('Prescribed by your clinician · supported by Myo', 'Weight-loss medicine support', 'If your clinician has prescribed a GLP-1-type medicine, Myo helps you keep muscle, eat well, spot warning signs and get the most from each visit.')}
        <div class="gl bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Weight-loss medicine support">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${GL.tab === k}" data-act="gl-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ week: weekTab, muscle: muscleTab, safe: safeTab, visit: visitTab }[GL.tab](s)}
          <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>
          <p class="fine">Myo never suggests, starts, stops or doses a medicine, and never says where to get one. Your prescriber decides.</p></div>`;
    }
  });
  OS.act('gl-tab', (el) => { GL.tab = ['week', 'muscle', 'safe', 'visit'].includes(el.dataset.t) ? el.dataset.t : 'week'; OS.render(); });
  OS.act('gl-log', (f) => {
    const E = f.elements, d = data(), k = dayKey(new Date()), num = (n, max) => (E[n].value === '' ? null : clamp(Math.round(+E[n].value), 0, max));
    d.logs[k] = { ...Object.fromEntries(SE.map(([key]) => [key, clamp(+E[key].value || 0, 0, 3)])), prot: num('prot', 400), water: num('water', 30), strength: !!(E.strength && E.strength.checked && !E.strength.disabled) };
    const keys = Object.keys(d.logs).sort(); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((x) => delete d.logs[x]);
    write(d); OS.toast(Object.values(d.logs[k]).some((v, i) => i < SE.length && v >= 3) ? 'Saved. Severe side effects: check the warning signs and tell your prescriber.' : 'Saved'); OS.render();
  });
  OS.act('gl-q', () => { const Q = ['Are my side effects something to act on?', 'How will we check I am keeping muscle?', 'What is the long-term plan, and what happens if I stop?']; OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; Q.forEach((q) => { if (!s.care.questions.includes(q)) s.care.questions.push(q); }); }); OS.toast('Added to Care: Visit prep'); });
  OS.glp = { KEY, read, write, data, onIt, protein, stats,
    status(s) { const n = onIt(s), st = stats(data()); return st.logged ? [`${st.strength} strength session${st.strength === 1 ? '' : 's'} this week`, st.strength >= 2 ? 'good' : 'muted'] : n.length ? ['Support for your medicine', 'muted'] : ['For a prescribed GLP-1 medicine', 'muted']; },
    summary(s) { const st = stats(data()); if (!st.logged) return null; return { daysLogged7d: st.logged, strengthSessions7d: st.strength, proteinAvgG: st.protAvg, proteinAimG: [protein(s).lo, protein(s).hi], sideEffectsAvg0to3: Object.fromEntries(Object.entries(st.se).map(([k, v]) => [k, v == null ? null : Math.round(v * 10) / 10])) }; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — WHOLE-BODY SCANS: decide, compare, prepare and follow up ═══
   An honest guide to self-pay whole-body imaging (mostly MRI): whether it suits you, how the scan types compare
   (what each sees, misses, costs and the radiation), a side-by-side checklist for the providers you are weighing,
   and a log of your results with follow-up dates. Proven screening comes first: Myo shows what is due from the
   Cancer screening plan before anything optional. Myo never reads a scan or diagnoses a finding, and never sells
   or recommends a provider. Everything here stays on this device (localStorage "myo-wbscan"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const KEY = 'myo-wbscan';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() { const d = read(); d.ask = d.ask && typeof d.ask === 'object' ? d.ask : {}; d.quotes = Array.isArray(d.quotes) ? d.quotes : []; d.scans = Array.isArray(d.scans) ? d.scans : []; return d; }
  const save = (fn) => { const d = data(); fn(d); write(d); OS.render(); };
  const uid = () => (OS.uid ? OS.uid() : Math.random().toString(36).slice(2, 10));
  const WB = { tab: 'decide', add: null };

  /* ── should I? ── */
  const ASK = [
    ['syndrome', 'Has a genetics team told you that you carry Li-Fraumeni syndrome (a TP53 change) or another inherited cancer syndrome?'],
    ['symptoms', 'Do you have a symptom that worries you right now (a new lump, weight loss you can’t explain, bleeding, pain that won’t go away)?'],
    ['device', 'Do you have a pacemaker, defibrillator, nerve stimulator, cochlear implant, insulin pump or other implanted device?'],
    ['metal', 'Metal fragments in your eyes or body, aneurysm clips, or an older heart valve or implant?'],
    ['preg', 'Are you pregnant, or could you be?'],
    ['claus', 'Do tight spaces make you very anxious?'],
    ['aneur', 'Have two or more close relatives (parent, sibling, child) had a brain aneurysm?']
  ];
  function verdict(s, d) {
    const a = d.ask, age = +(s.profile && s.profile.age) || null;
    let due = []; try { due = OS.cancer ? OS.cancer.plan(s).filter((p) => p.st === 'due' || p.st === 'follow') : []; } catch { due = []; }
    if (age != null && age < 18) return { k: 'minor', tone: 'muted', t: 'Not for screening under 18', x: 'Whole-body scans aren’t used to screen children or teenagers. If there’s a worry, a doctor chooses the right test.', due };
    if (a.symptoms === 'yes') return { k: 'symptoms', tone: 'warn', t: 'See a doctor first', x: 'A symptom needs a targeted test chosen by a doctor, which is often more accurate than a general scan and usually covered. Book an appointment rather than a screening scan.', due };
    if (a.syndrome === 'yes') return { k: 'syndrome', tone: 'good', t: 'Part of your recommended surveillance', x: 'For Li-Fraumeni syndrome, a yearly whole-body MRI is part of the recommended cancer surveillance, alongside other tests. Arrange it through your genetics team, so it is read and followed up as part of that plan.', due };
    if (a.preg === 'yes') return { k: 'preg', tone: 'muted', t: 'Not during pregnancy', x: 'Screening scans aren’t done in pregnancy. If a scan is needed for a medical reason, your care team arranges it.', due };
    if (a.device === 'yes' || a.metal === 'yes') return { k: 'safety', tone: 'warn', t: 'Check MRI safety first', x: 'Many implants can be scanned safely, but only with the exact model known and a supervised plan. Tell any provider before booking; screening centres often decline. A clinician who knows your device decides.', due };
    if (due.length) return { k: 'due', tone: 'warn', t: 'Proven screening first', x: 'You have screening that is due or needs follow-up. These tests are shown in trials to catch cancer early and save lives; a whole-body scan does not replace any of them.', due };
    return { k: 'optional', tone: 'muted', t: 'Optional: your choice', x: 'No medical group recommends whole-body scans for people with no symptoms and average risk, and no trial yet shows they help people live longer. Some people still choose one for peace of mind. If you do, go in knowing what to expect and with a plan for findings.', due };
  }
  // per 100 people with no symptoms: about 1 to 2 cancers confirmed (pooled 1.57%), about a third with a finding that needs more checks or is unclear (pooled 32%)
  function waffle() {
    const cells = Array.from({ length: 100 }, (_, i) => (i < 2 ? 'ca' : i < 32 ? 'fu' : 'ok'));
    const T = { ca: 'Cancer confirmed: about 1 to 2 in 100', fu: 'A finding that needs more checks or is unclear: about 30 more', ok: 'Nothing that needs acting on: about 68' };
    return `<svg class="wb-waffle" viewBox="0 0 230 230" role="img" aria-label="Out of 100 people scanned: about 1 to 2 have cancer confirmed, about 30 more have a finding that needs checks or is unclear, about 68 have nothing to act on">
      ${cells.map((c, i) => `<rect class="wb-c wb-${c}" x="${(i % 10) * 23 + 1}" y="${Math.floor(i / 10) * 23 + 1}" width="20" height="20" rx="4"><title>${T[c]}</title></rect>`).join('')}</svg>
      <ul class="wb-leg small"><li><span class="wb-sw wb-ca"></span><b class="num">1–2</b> cancer confirmed</li><li><span class="wb-sw wb-fu"></span><b class="num">~30</b> finding that needs checks or is unclear</li><li><span class="wb-sw wb-ok"></span><b class="num">~68</b> nothing to act on</li></ul>`;
  }
  function decideTab(s) {
    const d = data(), v = verdict(s, d), yn = (k, t) => `<li><span class="small">${esc(t)}</span><div class="seg sm" role="group" aria-label="${esc(t)}">${['yes', 'no'].map((x) => `<button type="button" data-act="wb-ask" data-k="${k}" data-v="${x}" aria-pressed="${d.ask[k] === x}">${x === 'yes' ? 'Yes' : 'No'}</button>`).join('')}</div></li>`;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>A few questions</h2><span class="muted small">Stay on this device</span></div><ul class="wb-ask">${ASK.map(([k, t]) => yn(k, t)).join('')}</ul></section>
      <section class="card wb-verdict"><div class="card-h"><h2>For you</h2>${pill(v.tone, v.t)}</div><p class="small">${esc(v.x)}</p>
        ${v.due.length ? `<h3 class="small muted">Do these first</h3><ul class="wb-due">${v.due.map((p) => `<li><b>${esc(p.name)} screening</b> ${pill(p.st === 'follow' ? 'bad' : 'warn', p.st === 'follow' ? 'Needs follow-up' : 'Due')}</li>`).join('')}</ul><a class="btn ghost sm" href="#cancer">${icon('cancer', 16)} Cancer screening plan</a>` : ''}
        ${d.ask.aneur === 'yes' ? `<p class="small">${pill('warn', 'Family history')} With two or more close relatives who had a brain aneurysm, ask your doctor about a targeted brain blood-vessel scan. That is a different, focused test.</p>` : ''}
        ${d.ask.claus === 'yes' ? '<p class="small">Tight spaces: ask about a wide-bore scanner, music, a mirror to see out, and whether a short sedative is an option through your doctor.</p>' : ''}</section></div>
      <section class="card"><div class="card-h"><h2>What happens to 100 people with no symptoms who get a whole-body MRI</h2></div>
        <div class="wb-wrap">${waffle()}<div class="small"><p>Pooled from studies of over 9,000 people with no symptoms: about <b>1.6 in 100</b> had a cancer confirmed, and about <b>a third</b> had a finding that was serious, uncertain or needed more tests. Most of those turned out not to be serious, but finding out meant more scans, specialist visits and waiting.</p>
          <p>In one population study, people who had a scan went on to spend about 12% more on outpatient care over the next two years, mostly on more imaging and specialists. Findings rise with age, and many, such as worn spinal discs, are part of normal ageing.</p>
          <p class="fine">There is no long-term follow-up yet showing whether scanned people live longer, or how many cancers the scan misses.</p></div></div></section>`;
  }

  /* ── compare scan types ── [name, time, radiation, sees well, misses, guideline status, rough US self-pay] */
  const TYPES = [
    ['Whole-body MRI', '45–60 min', 'None', 'Solid organs (liver, kidneys, pancreas), brain, spine, pelvis, bones; larger tumours, aneurysms, fatty liver', 'Small lung nodules, colon polyps, skin cancer, early breast changes, coronary plaque, blood cancers', 'Not recommended for average-risk people with no symptoms; recommended yearly in Li-Fraumeni syndrome', '$1,000–4,500'],
    ['Head-to-thigh MRI (shorter)', '20–30 min', 'None', 'Most of the same organs, faster', 'The same gaps, plus less detail and no legs', 'As above', '$1,000–1,500'],
    ['Whole-body CT', '10–15 min', 'High: about 10–20 mSv', 'Lungs, bones, many organs', 'Fine soft-tissue detail; adds radiation each time', 'Advised against for screening: repeated yearly scans carry a real cancer risk', 'Rarely offered'],
    ['Low-dose lung CT', '5 min', 'Low: about 1–2 mSv', 'Small lung nodules', 'Everything outside the chest', 'Recommended yearly for people 50–80 with a heavy smoking history', 'Usually covered if eligible'],
    ['Heart calcium CT score', '10 min', 'Low: about 1 mSv', 'Calcium in the heart’s arteries, a guide to heart risk', 'Soft plaque, other organs', 'Used to guide heart-risk decisions in some adults 40–75', '$75–200'],
    ['DEXA body scan', '10 min', 'Tiny', 'Bone density, fat, lean mass by region', 'Organs and disease', 'Bone density test recommended for women 65+ and others at risk', '$75–300'],
    ['Abdominal aorta ultrasound', '15 min', 'None', 'A widened main artery in the belly (aneurysm)', 'Other organs', 'Recommended once for men 65–75 who have ever smoked', 'Usually covered if eligible'],
    ['Brain MRI with volume analysis', '30 min', 'None', 'Brain structure and volume over time', 'Everything below the neck', 'Not recommended as a screen; findings are common and usually harmless', '$400–1,500'],
    ['Heart MRI', '45 min', 'None', 'Heart muscle, pumping, scarring', 'The arteries’ plaque, other organs', 'Used when a heart problem is suspected', '$1,000–3,000']
  ];
  function typesTab() {
    return `<section class="card"><div class="card-h"><h2>How the scans compare</h2><span class="muted small">Prices are rough US self-pay ranges and vary a lot</span></div>
        <div class="tbl-wrap"><table class="tbl wb-tbl"><thead><tr><th>Scan</th><th>Time</th><th>Radiation</th><th>Sees well</th><th>Misses</th><th>Guidelines</th><th>Rough price</th></tr></thead><tbody>
          ${TYPES.map((r) => `<tr><td><b>${esc(r[0])}</b></td><td class="num">${esc(r[1])}</td><td>${r[2].startsWith('High') ? pill('bad', r[2]) : esc(r[2])}</td><td class="small">${esc(r[3])}</td><td class="small">${esc(r[4])}</td><td class="small">${esc(r[5])}</td><td class="num">${esc(r[6])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Add-ons such as AI brain-volume reports, heart-strain analysis and body-composition numbers are measurements, not diagnoses: ask what each changes in your care. A full-body blood panel is a separate test; see <a class="link" href="#market">Marketplace</a> and your <a class="link" href="#record">Health record</a>.</p></section>`;
  }

  /* ── compare providers ── */
  const REG = [['brain', 'Brain'], ['neck', 'Neck'], ['chest', 'Chest'], ['abd', 'Abdomen'], ['pelvis', 'Pelvis'], ['spine', 'Spine'], ['legs', 'Legs'], ['heart', 'Heart']];
  const FEAT = [
    ['rad', 'Read by a board-certified radiologist', true], ['consult', 'A clinician explains your results with you', true], ['plan', 'A clear plan and referrals for anything found', true],
    ['images', 'You get the full report and your images (DICOM)', true], ['accred', 'MRI accreditation from a recognised body', true], ['dwi', 'Diffusion-weighted images (help show tumours)', false],
    ['struct', 'Structured cancer reporting on a standard 1–5 scale', false], ['prior', 'Compares with your earlier scans', false], ['nocon', 'No injected contrast unless needed', false], ['consent', 'Your images used for research or AI only if you agree', false]
  ];
  const MUST = FEAT.filter((f) => f[2]).length;
  const mark = (v) => (v === 'yes' ? `<span class="wb-y" aria-label="Yes">${icon('check', 14)}</span>` : v === 'no' ? '<span class="wb-n" aria-label="No">✕</span>' : '<span class="muted" aria-label="Not known">?</span>');
  function providersTab() {
    const d = data(), Q = d.quotes;
    return `<section class="card"><div class="card-h"><h2>Weigh up to four providers</h2><span class="muted small">Tap a cell to cycle yes, no, not known</span></div>
        ${Q.length ? `<div class="tbl-wrap"><table class="tbl wb-tbl wb-q"><thead><tr><th></th>${Q.map((q) => `<th><b>${esc(q.name)}</b><button class="lb-del" data-act="wb-qdel" data-id="${q.id}" aria-label="Remove ${esc(q.name)}">${icon('x', 14)}</button></th>`).join('')}</tr></thead><tbody>
          <tr><td>Price</td>${Q.map((q) => `<td class="num">${q.price ? `$${Number(q.price).toLocaleString()}` : '—'}</td>`).join('')}</tr>
          <tr><td>Scan time</td>${Q.map((q) => `<td class="num">${q.mins ? `${q.mins} min` : '—'}</td>`).join('')}</tr>
          <tr><td>Areas covered</td>${Q.map((q) => `<td class="small">${q.reg.length ? esc(REG.filter((r) => q.reg.includes(r[0])).map((r) => r[1]).join(', ')) : '—'}</td>`).join('')}</tr>
          ${FEAT.map(([k, l, must]) => `<tr><td class="small">${esc(l)}${must ? ` ${pill('warn', 'Must')}` : ''}</td>${Q.map((q) => `<td><button class="wb-cell" data-act="wb-feat" data-id="${q.id}" data-k="${k}" aria-label="${esc(l)}: ${q.f[k] || 'not known'}">${mark(q.f[k])}</button></td>`).join('')}</tr>`).join('')}
          <tr class="wb-sum"><td><b>Musts met</b></td>${Q.map((q) => { const n = FEAT.filter((f) => f[2] && q.f[f[0]] === 'yes').length; return `<td>${pill(n === MUST ? 'good' : n >= MUST - 1 ? 'warn' : 'bad', `${n} of ${MUST}`)}</td>`; }).join('')}</tr></tbody></table></div>` : '<p class="small muted">No providers yet. Add the ones you are considering, then ask each one the questions below.</p>'}
        ${Q.length < 4 ? `<form class="wb-add" data-submit="wb-qadd"><div class="row"><label class="small">Name <input name="name" required maxlength="60"></label><label class="small">Price ($) <input name="price" type="number" min="0" max="100000" step="1"></label><label class="small">Scan minutes <input name="mins" type="number" min="0" max="300" step="1"></label></div>
          <fieldset class="wb-reg"><legend class="small">Areas covered</legend>${REG.map(([k, l]) => `<label class="small"><input type="checkbox" name="reg" value="${k}"> ${l}</label>`).join('')}</fieldset><button class="btn sm">${icon('plus', 16)} Add provider</button></form>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Questions to ask before you book</h2></div><ol class="small wb-qs">
        <li>Who reads my scan, and are they a board-certified radiologist? Is there a second read for anything unclear?</li>
        <li>What happens if you find something: who explains it, who refers me, and is that included in the price?</li>
        <li>Do I get the full report and my images to keep and share with my own doctor?</li>
        <li>Which parts of the body are covered, which sequences are used (including diffusion-weighted images), and what can’t this scan see?</li>
        <li>What share of your clients are told about a finding, and how many of those turn out to be nothing?</li>
        <li>Is the scanner accredited, and will you compare future scans with this one?</li>
        <li>Will my images or data be used for research, AI training or marketing, and can I say no?</li></ol>
        <p class="fine">Myo doesn’t recommend, rank or sell any provider. Names you type stay on this device.</p></section>`;
  }

  /* ── your results ── */
  const AREAS = ['Brain', 'Neck and thyroid', 'Chest and lungs', 'Heart and blood vessels', 'Liver and gallbladder', 'Kidneys and adrenals', 'Pancreas and spleen', 'Bowel', 'Pelvis', 'Spine', 'Bones and joints', 'Breast', 'Other'];
  const RECS = [['none', 'No action', 'good'], ['repeat', 'Repeat scan later', 'warn'], ['spec', 'See a specialist', 'warn'], ['urgent', 'Urgent', 'bad']];
  const COMMON = [
    ['Simple kidney or liver cysts', 'Very common, more so with age. Simple, fluid-filled cysts are almost always harmless; the radiologist says if one looks complex.'],
    ['Liver haemangioma', 'A common tangle of blood vessels, usually harmless and often left alone.'],
    ['Thyroid nodules', 'Very common. Most are harmless; an ultrasound is the usual next step for larger ones.'],
    ['Adrenal nodules', 'Found on a few percent of scans. Most are harmless; blood or urine tests check whether one makes hormones.'],
    ['Lung nodules', 'MRI sees lungs less clearly than CT. Small nodules are usually checked with a CT later rather than treated.'],
    ['Worn spinal discs, bulges', 'Present in over a third of 20-year-olds and almost everyone by 80 without pain. On their own they rarely need anything.'],
    ['Small bright spots in the brain', 'White-matter spots become common with age and are linked with blood pressure and other heart risks, which is what to work on.']
  ];
  function followUps(d) {
    const out = []; d.scans.forEach((sc) => sc.f.forEach((f) => { if (f.done || f.rec === 'none') return; const due = f.rec === 'repeat' && f.months ? dayKey(addDays(new Date(`${sc.d}T12:00:00`), Math.round(f.months * 30.4))) : null; out.push({ sc, f, due }); }));
    return out.sort((a, b) => (a.f.rec === 'urgent' ? -1 : 0) - (b.f.rec === 'urgent' ? -1 : 0) || String(a.due || '9').localeCompare(String(b.due || '9')));
  }
  function resultsTab() {
    const d = data(), F = followUps(d), today = dayKey(new Date());
    return `${F.length ? `<section class="card"><div class="card-h"><h2>Open follow-ups</h2><button class="btn ghost sm" data-act="wb-care">Add questions to Care</button></div><ul class="wb-fu">${F.map(({ sc, f, due }) => `<li><div><b>${esc(f.area)}</b> <span class="small muted">from the ${esc(fmtDate(sc.d))} scan</span>${f.text ? `<span class="small block">${esc(f.text)}</span>` : ''}</div>
          ${f.rec === 'urgent' ? pill('bad', 'Urgent: contact your doctor now') : due ? pill(due <= today ? 'bad' : 'warn', `${due <= today ? 'Due' : 'Repeat by'} ${fmtDate(due)}`) : pill('warn', RECS.find((r) => r[0] === f.rec)[1])}<button class="btn ghost sm" data-act="wb-done" data-s="${sc.id}" data-id="${f.id}">Done</button></li>`).join('')}</ul></section>` : ''}
      <section class="card"><div class="card-h"><h2>Your scans</h2><a class="btn ghost sm" href="#imaging">${icon('imaging', 16)} Open images</a></div>
        ${d.scans.length ? `<ul class="wb-scans">${d.scans.slice().sort((a, b) => b.d.localeCompare(a.d)).map((sc) => `<li><div class="row"><b>${esc(fmtDate(sc.d))} · ${esc(sc.type)}</b>${sc.where ? `<span class="small muted">${esc(sc.where)}</span>` : ''}<button class="lb-del" data-act="wb-sdel" data-id="${sc.id}" aria-label="Delete this scan">${icon('x', 14)}</button></div>
            ${sc.f.length ? `<ul class="small wb-f">${sc.f.map((f) => `<li>${esc(f.area)}${f.text ? `: ${esc(f.text)}` : ''} ${pill(RECS.find((r) => r[0] === f.rec)[2], RECS.find((r) => r[0] === f.rec)[1] + (f.rec === 'repeat' && f.months ? ` in ${f.months} mo` : ''))}${f.done ? ` ${pill('good', 'Done')}` : ''}</li>`).join('')}</ul>` : '<p class="small muted">No findings logged.</p>'}
            <form class="wb-addf" data-submit="wb-fadd" data-id="${sc.id}"><div class="row"><label class="small">Area <select name="area">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select></label><label class="small">What the report says <input name="text" maxlength="160" placeholder="In your words or the report’s"></label>
              <label class="small">Report advises <select name="rec">${RECS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label class="small">Repeat in (months) <input name="months" type="number" min="0" max="60" step="1"></label><button class="btn sm">Add finding</button></div></form></li>`).join('')}</ul>` : '<p class="small muted">No scans logged yet.</p>'}
        <form class="wb-add" data-submit="wb-sadd"><div class="row"><label class="small">Date <input name="d" type="date" required max="${today}" value="${today}"></label><label class="small">Scan <select name="type">${TYPES.map((t) => `<option>${esc(t[0])}</option>`).join('')}</select></label><label class="small">Where <input name="where" maxlength="60"></label><button class="btn sm">${icon('plus', 16)} Log a scan</button></div></form>
        <p class="fine">Copy what the report recommends. Myo doesn’t read scans or decide what a finding means: your radiologist and doctor do.</p></section>
      <section class="card"><div class="card-h"><h2>Common findings, in plain words</h2><span class="muted small">General information, not about your scan</span></div><dl class="wb-common">${COMMON.map(([t, x]) => `<dt>${esc(t)}</dt><dd class="small">${esc(x)}</dd>`).join('')}</dl></section>`;
  }

  const SRC = [['40884613', 'Martins da Fonseca et al. 2026', 'Whole-body MRI for opportunistic cancer detection in asymptomatic individuals: systematic review and meta-analysis', 'Eur Radiol'],
    ['30932247', 'Kwee and Kwee 2019', 'Whole-body MRI for preventive health screening: a systematic review of the literature', 'J Magn Reson Imaging'],
    ['30467245', 'Gibson et al. 2018', 'Potentially serious incidental findings on brain and body MRI of apparently asymptomatic adults: systematic review and meta-analysis', 'BMJ'],
    ['22911290', 'Hegenscheid et al. 2013', 'Potentially relevant incidental findings on research whole-body MRI in the general adult population', 'Eur Radiol'],
    ['34996801', 'Schmidt et al. 2022', 'Effects of whole-body MRI on outpatient health service costs: a general-population cohort study', 'BMJ Open'],
    ['19687093', 'Morris et al. 2009', 'Incidental findings on brain MRI: systematic review and meta-analysis', 'BMJ'],
    ['17978290', 'Vernooij et al. 2007', 'Incidental findings on brain MRI in the general population', 'N Engl J Med'],
    ['25430861', 'Brinjikji et al. 2015', 'Imaging features of spinal degeneration in asymptomatic populations: systematic review', 'AJNR Am J Neuroradiol'],
    ['15273333', 'Brenner and Elliston 2004', 'Estimated radiation risks potentially associated with full-body CT screening', 'Radiology'],
    ['33904776', 'Petralia et al. 2021', 'ONCO-RADS: guidelines for the acquisition, interpretation and reporting of whole-body MRI for cancer screening', 'Radiology'],
    ['28572266', 'Kratz et al. 2017', 'Cancer screening recommendations for individuals with Li-Fraumeni syndrome', 'Clin Cancer Res'],
    ['40072304', 'Achatz et al. 2025', 'Update on cancer screening recommendations for individuals with Li-Fraumeni syndrome', 'Clin Cancer Res'],
    ['39075300', 'Dacoregio et al. 2025', 'Baseline surveillance in Li-Fraumeni syndrome using whole-body MRI: systematic review and meta-analysis', 'Eur Radiol']];
  function scienceTab() {
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>What the evidence says</h2></div><ul class="small">
        <li><b>Cancers found:</b> about 1.6 per 100 people with no symptoms (10 studies, 9,024 people). Most studies had a moderate to serious risk of bias.</li>
        <li><b>Other findings:</b> about 32 in 100 have a finding that is serious or uncertain; in one review about 16% of reported findings proved false alarms.</li>
        <li><b>Outcomes:</b> no study has followed scanned people long enough to show fewer deaths, and almost none checked how many cancers were missed.</li>
        <li><b>Where it works:</b> in Li-Fraumeni syndrome, yearly whole-body MRI finds most cancers at an early stage and is part of recommended surveillance.</li>
        <li><b>Radiation:</b> whole-body CT gives an estimated 0.08% lifetime risk of a fatal cancer per scan at age 45, rising to about 1.9% with yearly scans to 75. MRI uses no radiation.</li></ul></section>
      <section class="card"><div class="card-h"><h2>What Myo does and doesn’t do</h2></div><ul class="small"><li>Shows proven screening first, from your Cancer screening plan.</li><li>Helps you compare providers on the things that protect you, not on marketing.</li><li>Keeps your results and follow-up dates so nothing is lost.</li><li>Never reads a scan, explains your specific finding, or recommends a provider.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="small bc-ref">${SRC.map(([p, a, t, j]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(a)}</a>. ${esc(t)}. <i>${esc(j)}</i>.</li>`).join('')}</ol></section>`;
  }

  OS.register('wbscan', {
    title: 'Whole-body scans', icon: 'imaging',
    render(s) {
      const TABS = [['decide', 'Should I?'], ['types', 'Compare scans'], ['prov', 'Compare providers'], ['results', 'Your results'], ['science', 'Science']];
      return `${OS.ui.head('Decide · compare · follow up', 'Whole-body scans', 'Whether a whole-body scan suits you, how scan types and providers compare, and a place to keep your results and follow-ups.')}
        <div class="wb bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Whole-body scans">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${WB.tab === k}" data-act="wb-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ decide: decideTab, types: typesTab, prov: providersTab, results: resultsTab, science: scienceTab }[WB.tab](s)}
          <p class="fine">Information to help you decide with your doctor. Myo doesn’t diagnose, read images or recommend providers.</p></div>`;
    }
  });
  OS.act('wb-tab', (el) => { WB.tab = ['decide', 'types', 'prov', 'results', 'science'].includes(el.dataset.t) ? el.dataset.t : 'decide'; OS.render(); });
  OS.act('wb-ask', (el) => { const k = el.dataset.k, v = el.dataset.v; if (!ASK.some((a) => a[0] === k) || !['yes', 'no'].includes(v)) return; save((d) => { d.ask[k] = d.ask[k] === v ? undefined : v; }); });
  OS.act('wb-qadd', (f) => { const E = f.elements, name = String(E.name.value || '').trim().slice(0, 60); if (!name) return; const reg = [...f.querySelectorAll('input[name="reg"]:checked')].map((x) => x.value).filter((x) => REG.some((r) => r[0] === x));
    save((d) => { if (d.quotes.length >= 4) return; d.quotes.push({ id: uid(), name, price: E.price.value === '' ? null : clamp(Math.round(+E.price.value), 0, 100000), mins: E.mins.value === '' ? null : clamp(Math.round(+E.mins.value), 0, 300), reg, f: {} }); }); });
  OS.act('wb-qdel', (el) => save((d) => { d.quotes = d.quotes.filter((q) => q.id !== el.dataset.id); }));
  OS.act('wb-feat', (el) => save((d) => { const q = d.quotes.find((x) => x.id === el.dataset.id), k = el.dataset.k; if (!q || !FEAT.some((f) => f[0] === k)) return; q.f[k] = q.f[k] === 'yes' ? 'no' : q.f[k] === 'no' ? undefined : 'yes'; }));
  OS.act('wb-sadd', (f) => { const E = f.elements, dd = String(E.d.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(dd) || dd > dayKey(new Date())) return; const type = TYPES.some((t) => t[0] === E.type.value) ? E.type.value : TYPES[0][0];
    save((d) => { d.scans.push({ id: uid(), d: dd, type, where: String(E.where.value || '').trim().slice(0, 60), f: [] }); }); });
  OS.act('wb-sdel', (el) => { if (!confirm('Delete this scan and its findings from Myo?')) return; save((d) => { d.scans = d.scans.filter((x) => x.id !== el.dataset.id); }); });
  OS.act('wb-fadd', (f) => { const E = f.elements, rec = RECS.some((r) => r[0] === E.rec.value) ? E.rec.value : 'none', area = AREAS.includes(E.area.value) ? E.area.value : 'Other';
    save((d) => { const sc = d.scans.find((x) => x.id === f.dataset.id); if (!sc) return; sc.f.push({ id: uid(), area, text: String(E.text.value || '').trim().slice(0, 160), rec, months: rec === 'repeat' && E.months.value !== '' ? clamp(Math.round(+E.months.value), 1, 60) : null, done: false }); });
    if (rec === 'urgent') OS.toast('Marked urgent: contact your doctor now. If you feel unwell, call your emergency number.'); });
  OS.act('wb-done', (el) => save((d) => { const sc = d.scans.find((x) => x.id === el.dataset.s), f = sc && sc.f.find((x) => x.id === el.dataset.id); if (f) f.done = true; }));
  OS.act('wb-care', () => { const F = followUps(data()); if (!F.length) return; OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; F.forEach(({ sc, f }) => { const q = `About the ${f.area.toLowerCase()} finding on my ${fmtDate(sc.d)} scan: what is it, does it need follow-up, and when?`; if (!s.care.questions.includes(q)) s.care.questions.push(q); }); }); OS.toast('Added to Care: Visit prep'); });

  OS.wbscan = { KEY, read, write, data, verdict, followUps, TYPES,
    status(s) { const d = data(), F = followUps(d); if (F.length) return [`${F.length} follow-up${F.length === 1 ? '' : 's'} open`, F.some((x) => x.f.rec === 'urgent') ? 'bad' : 'warn']; return d.scans.length ? [`${d.scans.length} scan${d.scans.length === 1 ? '' : 's'} logged`, 'muted'] : ['Decide, compare, follow up', 'muted']; },
    // for Myo AI: counts and dates only, never what a finding says or which provider
    summary(s) { const d = data(); if (!d.scans.length && !Object.keys(d.ask).length && !d.quotes.length) return null; const F = followUps(d), v = verdict(s, d);
      return { guidance: v.k, scansLogged: d.scans.length, lastScan: d.scans.length ? d.scans.map((x) => x.d).sort().pop() : null, openFollowUps: F.length, urgentOpen: F.filter((x) => x.f.rec === 'urgent').length, nextFollowUp: F.map((x) => x.due).filter(Boolean).sort()[0] || null, providersCompared: d.quotes.length }; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* generated by tools/build-citations.js: the PubMed id of each study cited on Myo's pages (307 studies on 23 pages),
   checked weekly for retractions by Live learning (js/watch.js). Do not edit by hand. */
OS.CITED = {"total":307,"pages":{"aibio":["14638501","16675037"],"biomech":["18018689","37856442"],"brainrec":["10209231","18548064","25349909","28230841","28314445","28344546","28416048","28444626","29120438","29507407","30085354","30643322","33666944","33859353","34248521","35320788","37127759","37612500"],"breathlab":["25101026","28890890","29209423","35623448","36624160"],"consult":["10000000","11150111","12551878","15273333","18489614","21030466","21205966","25982160","26415143","26681314","28726084","28816346","30467245","30646252","30879355","30932247","31127824","31642874","33528542","33847711","34427594","36036785","36277076","36378202","37657418","38490803","39808425"],"dashboard":["15586779","26039963","26758673","29162583","31127824","31177185","32502973","33378539"],"doctor":["15932096","24760709","27541692","29262154","29262215","29763038","29763182","29763208","30521296","30571059","30725817","30725824","30725982","30844170","30860700","30860728","30860733","30969563","30969623","30969723","31082036","31082073","31334962","32587364","33432173","37131020","37821233","37871201"],"eatout":["22106948","23700076","24499144","26368271","26803805","29482264"],"emotions":["12916575","17576282","22582737","28874542"],"evlab":["15705040","17872937","18436948","24609605","24979285","25976398","26978244","2868172","32369511","33267819","40228833","40294953"],"glp":["33567185","35441470","35658024","37796527","37952131","38078870","38937282","40450457"],"digest":["24076059","28323273","31427404","32023228","33315591","33903147","34376515","34431172","35838272","36602836","37375587","39127844","40258374","40622403","9299672"],"liftcoach":["20180176","21311352","27038416"],"metab":["11782653","15394301","1645211","30646252","3087938","34809986"],"mindset":["14737157","17073523","17201571","19493324","22582737","23459093","24405362","25133846","27697851","29029675","29276344","29451967","29505339","31391586","31545815","34054628","35939827","36227318","9572006"],"moveanat":["11138576","11194098","11210948","11747879","15047009","18018689","19897168","21873902","22797000","36828324","3988782","5921536","7775488","9535592","9660906"],"pemf":["32251502","35077249","42075549"],"practice":["11958969","12119224","18329323","21071660","21654968","22114193","23740695","23781266","23922209","24395196","24979314","25293689","25783612","25818837","26116216","26698309","26707903","27119968","27225071","27694559","28863392","29050510","29697885","30073406","30098791","30245619","32135090","32217980","32385728","32820538","33176590","35623448","36398843","36630953","40307561"],"prodscan":["21067804","23558162","26662928","28698222","29626044","29876876","29897866","30638909","30801133","33567185","35939577","35986981","8637535"],"rig":["14328454","15049717","25277737","25806588","26605807","27038416","29562238","30335577","30580468","30727028","32438235","33243615","8788955"],"symmetry":["11676731","12123620","14998709","17193868","18230848","18448578","19150859","19589822","1962720","19839175","21924681","22973462","23529145","23659650","24100287","25455510","25549774","26200193","27140680","2750859","27582260","28698222","28767317","28936703","29541965","29668382","29704637","29993119","31354103","33770741","5146491","8337069"],"techlab":["15784787","19250003","19681059","22124524","22765281","23740695","24125857","25705824","26329399","27001189","27647157","28478782","28803030","29034226","29755363","29849692","30073406","30142802","30547232","30703272","33206062","34125411","34639599","36853902","37640530","38903627","39661381","41401441","42391776","42477971","42742930","42757739","42909756"],"wbscan":["15273333","17978290","19687093","22911290","25430861","28572266","30467245","30932247","33904776","34996801","39075300","40072304","40884613"]}};
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIVE LEARNING: the self-learning engine keeps reading the world, every day, while Myo is open ═══
   Sources (public, free, no keys and no accounts):
   · New research   Europe PMC: meta-analyses, systematic reviews, randomised trials and guidelines first published since
                    the last check, on the engine's topics. The engine cleans and grades them and the best join its library
                    (each topic keeps its 9 strongest and 3 newest studies, so the library turns over as science moves).
   · Retractions    Europe PMC, weekly: every study in the library and every PubMed study cited on Myo's pages
                    (js/citations.js, built by tools/build-citations.js). Retracted studies leave the library; a retracted
                    citation is flagged so the page can be corrected in the next version.
   · New trials     ClinicalTrials.gov: trials recruiting now or soon on the same topics, with the sponsor as the registry
                    lists it (university or hospital, company, government). Listing is not an endorsement.
   · Recalls        openFDA enforcement reports (medicines; foods and supplements; devices). The whole recent list is
                    downloaded and matched on this device against the member's medicines list and devices: nothing about
                    the member is sent. A match says "may involve": the lot on the pack decides.
   · Clearances     openFDA 510(k): new FDA clearances for heart, brain, movement, lab, sleep, hearing and imaging devices.
                    Cleared means "like a device already sold", not "proven to improve health".
   · Preprints      Europe PMC (bioRxiv, medRxiv): early and not peer reviewed. Off by default, never used for advice.
   How it runs: each source has its own interval. A scheduler checks what is due 20 seconds after Myo opens, every 15
   minutes while it is open and in view, and when the connection comes back (not on Data Saver unless asked). Each source
   remembers how far it got (a date cursor) so it only asks for what is new; a failing source backs off (15 minutes,
   doubling, up to a day). Browsers and phones pause web apps in the background, so Myo catches up when it next opens.
   What it changes: the library (and so Ask the research, Myo AI's sources and the Evidence review queue, where strong
   new evidence flags the rules it touches for a person to review). Advice, rules and medicines never change by
   themselves. Recalls that may involve the member's list show on Today and Medicines.
   Privacy: only topic words, date ranges and public study ids are sent. Feed, cursors and settings stay on this device
   (localStorage "myo-watch"). Myo AI gets counts only. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;
  const KEY = 'myo-watch', H = 36e5;
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  const PREFS = { on: true, research: true, retract: true, trials: true, recalls: true, clear: true, preprints: false };
  function data() {
    const d = read(); d.prefs = Object.assign({}, PREFS, d.prefs || {});
    ['cur', 'last', 'fail', 'stat'].forEach((k) => { d[k] = d[k] && typeof d[k] === 'object' ? d[k] : {}; });
    d.feed = Array.isArray(d.feed) ? d.feed : []; d.log = Array.isArray(d.log) ? d.log : []; d.done = Array.isArray(d.done) ? d.done : [];
    d.mine = typeof d.mine === 'string' ? d.mine : ''; return d;
  }
  const W = { busy: '', tab: 'feed', kind: 'all', prev: null, ticking: false, lastTick: 0, all: false };

  // [id, label, every (hours), first look-back (days), what it reads, what is sent]
  const SOURCES = [
    ['research', 'New research', 24, 7, 'Europe PMC (EMBL-EBI): new meta-analyses, systematic reviews, randomised trials and guidelines on Myo\'s topics', 'Topic words and a date range'],
    ['retract', 'Retraction check', 168, 0, 'Europe PMC: every study in your library and every PubMed study Myo\'s pages cite', 'Public PubMed ID numbers'],
    ['trials', 'New trials', 48, 14, 'ClinicalTrials.gov (US National Library of Medicine): trials recruiting now or soon, and who runs them', 'Topic words and a date range'],
    ['recalls', 'Recalls', 24, 60, 'openFDA (US FDA) enforcement reports for medicines, foods and supplements, and devices, matched on this device', 'A date range only'],
    ['clear', 'Device clearances', 168, 30, 'openFDA (US FDA) 510(k) decisions for heart, brain, movement, lab, sleep, hearing and imaging devices', 'A date range only'],
    ['preprints', 'Preprints', 72, 7, 'Europe PMC: bioRxiv and medRxiv preprints, not peer reviewed (off unless you turn it on)', 'Topic words and a date range']
  ];
  const SRC = (id) => SOURCES.find((x) => x[0] === id);
  const EP = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search', CT = 'https://clinicaltrials.gov/api/v2/studies', FDA = 'https://api.fda.gov';
  const iso = () => new Date().toISOString();
  const ymd = (k) => String(k).replace(/-/g, '');                       // 2026-12-10 → 20261210 for openFDA
  const fromYmd = (x) => (/^\d{8}$/.test(String(x)) ? `${String(x).slice(0, 4)}-${String(x).slice(4, 6)}-${String(x).slice(6, 8)}` : String(x || '').slice(0, 10));
  const back = (days) => dayKey(addDays(new Date(), -days));
  const words = (t) => String(t || '').toLowerCase().match(/[a-z0-9][a-z0-9-]*/g) || [];
  const clip = (t, n) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1).trim()}…` : s; };
  const strip = (t) => (OS.engine && OS.engine.strip ? OS.engine.strip(t) : String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
  async function getJSON(url, ms, notFoundOk) {
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl ? setTimeout(() => ctl.abort(), ms || 20000) : null;
    try {
      const r = await fetch(url, ctl ? { signal: ctl.signal } : {});
      if (notFoundOk && r.status === 404) return null;
      if (!r.ok) throw new Error(`${new URL(url).hostname} answered ${r.status}`);
      return await r.json();
    } catch (e) { if (e && e.name === 'AbortError') throw new Error(`${new URL(url).hostname} took too long`); throw e; } finally { if (t) clearTimeout(t); }
  }

  /* ── which Evidence-review rules a topic's strong new studies flag (js/research.js keeps the rules) ── */
  const TOPIC_RULES = { sleep: ['p-cort', 'p-light'], protein: ['p-prot'], cardio: ['p-z2'], fibre: ['p-fiber'], stress: ['p-breath'],
    'm-apob': ['p-fiber', 'p-z2'], 'm-ldl': ['p-fiber', 'p-z2'], 'm-a1c': ['p-z2'], 'm-glu': ['p-z2'], 'm-ins': ['p-z2'], 'm-crp': ['p-crp', 'p-o3'], 'm-tg': ['p-o3'], 'm-vitd': ['p-vitd'], 'm-hcy': ['p-hcy'] };
  const ruleName = (id) => { const R = OS.evidence && OS.evidence.RULES; return R && R[id] ? R[id][0] : id; };

  /* ── sources ── */
  async function runResearch(s, d, put) {
    const E = OS.engine; if (!E || !E.epmc) throw new Error('The engine isn\'t in this build');
    if (E.state.busy || (OS.control && !OS.control.on('library'))) return { skip: true };
    const T = E.topics(s, E.data()), a = d.cur.research || back(7), b = dayKey(), items = [], seen = new Set();
    let n = 0, next = 0;
    // three topics at a time, like the engine's full read: gentle on Europe PMC, about a third of the time
    const one = async ([key, label, q]) => {
      const R = await E.epmc(`(${q}) AND ${E.DESIGNQ} AND SRC:MED AND LANG:eng AND FIRST_PDATE:[${a} TO ${b}]`, 8, '');
      n += R.length; const terms = E.termsOf(q);
      R.forEach((r) => {
        if (E.clean(r)) return; const x = E.calibrate(r, terms, key); if (!x.id || seen.has(x.id)) return; seen.add(x.id);
        const types = ((r.pubTypeList && r.pubTypeList.pubType) || []).map((t) => String(t).toLowerCase());
        items.push({ x, gl: types.some((t) => t.includes('guideline')), label });
      });
    };
    const worker = async () => { while (next < T.length) await one(T[next++]); };
    await Promise.all([worker(), worker(), worker()]);
    if (E.state.busy) return { skip: true };   // a full library rebuild started meanwhile: try again later
    const { kept } = E.absorb(items.map((i) => i.x)), K = new Set(kept);
    put(items.map(({ x, gl, label }) => ({ id: `r:${x.id}`, k: gl ? 'guideline' : 'research', d: x.pd || '', t: x.t, sub: `${x.j}${x.j ? ' · ' : ''}${x.y} · Grade ${x.g}${x.n ? ` · ${x.n.toLocaleString()} people` : ''}`,
      link: E.linkOf(x), topic: label, tk: x.topic, g: x.g, kept: K.has(x.id), rules: x.g === 'A' ? (TOPIC_RULES[x.topic] || []) : [] })));
    return { cur: b, n, found: items.length, kept: kept.length, note: `${items.length} new stud${items.length === 1 ? 'y' : 'ies'} read, ${kept.length} kept in the library` };
  }
  async function runRetract(s, d, put) {
    const E = OS.engine, lib = E ? E.data().kb.map((x) => String(x.pmid || '')).filter((x) => /^\d{6,9}$/.test(x)) : [], where = {};
    Object.entries((OS.CITED && OS.CITED.pages) || {}).forEach(([route, ids]) => ids.forEach((id) => { (where[id] = where[id] || []).push(route); }));
    const all = [...new Set(lib.concat(Object.keys(where)))], hits = [];
    for (let i = 0; i < all.length; i += 40) {
      const q = `(${all.slice(i, i + 40).map((id) => `EXT_ID:${id}`).join(' OR ')}) AND SRC:MED AND PUB_TYPE:"retracted publication"`;
      const j = await getJSON(`${EP}?query=${encodeURIComponent(q)}&format=json&resultType=lite&pageSize=100`, 45000);
      ((j && j.resultList && j.resultList.result) || []).forEach((r) => { if (r.pmid) hits.push({ pmid: String(r.pmid), t: strip(r.title) }); });
    }
    const gone = E && E.remove ? E.remove(hits.map((h) => h.pmid)) : [];
    put(hits.map((h) => { const on = (where[h.pmid] || []).filter((r) => !OS.views || OS.views[r]); return { id: `x:${h.pmid}`, k: on.length ? 'cited' : 'retracted', d: dayKey(), t: h.t,
      sub: on.length ? `Cited on: ${on.map((r) => (OS.views[r] && OS.views[r].title) || r).join(', ')}` : 'Removed from your library', link: `https://pubmed.ncbi.nlm.nih.gov/${h.pmid}/`, routes: on }; }));
    return { n: all.length, found: hits.length, removed: gone.length, note: `${all.length} studies checked, ${hits.length} retracted${gone.length ? `, ${gone.length} removed from the library` : ''}` };
  }
  // ClinicalTrials.gov wording for the engine's topics (personal topics use their marker or goal)
  const CTQ = { sleep: 'insomnia OR sleep quality', protein: 'protein supplementation AND muscle', strength: 'resistance training', cardio: 'aerobic exercise OR interval training', fibre: 'dietary fiber',
    stress: 'mindfulness OR breathing exercises OR stress reduction', gut: 'irritable bowel syndrome OR FODMAP OR bloating', glp1: 'semaglutide OR tirzepatide', habits: 'habit formation OR behavior change',
    'g-fatloss': 'weight loss AND lifestyle', 'g-muscle': 'sarcopenia OR muscle mass', 'g-brain': 'cognitive decline prevention', 'g-longevity': 'healthy aging', 'g-endurance': 'endurance training', 'g-stress': 'burnout OR stress management',
    'm-apob': 'LDL cholesterol AND lifestyle', 'm-ldl': 'LDL cholesterol AND lifestyle', 'm-a1c': 'prediabetes', 'm-glu': 'prediabetes', 'm-ins': 'insulin resistance', 'm-crp': 'inflammation AND diet', 'm-vitd': 'vitamin D', 'm-tg': 'hypertriglyceridemia', 'm-ferr': 'iron deficiency', 'm-hcy': 'homocysteine' };
  const SPONSOR = { INDUSTRY: 'Company', NIH: 'US government (NIH)', FED: 'US government', OTHER_GOV: 'Government', NETWORK: 'Research network', INDIV: 'Individual researcher', OTHER: 'University or hospital' };
  async function runTrials(s, d, put) {
    const E = OS.engine, T = E ? E.topics(s, E.data()) : [], a = d.cur.trials || back(14), list = [], seen = new Set();
    let total = 0;
    for (const [key, label] of T) {
      const q = CTQ[key]; if (!q) continue;
      const u = `${CT}?${new URLSearchParams({ 'query.term': q, 'filter.overallStatus': 'RECRUITING|NOT_YET_RECRUITING', 'filter.advanced': `AREA[StudyFirstPostDate]RANGE[${a},MAX]`, sort: 'StudyFirstPostDate:desc', pageSize: '4', countTotal: 'true',
        fields: 'NCTId,BriefTitle,OverallStatus,LeadSponsorName,LeadSponsorClass,Phase,StudyFirstPostDate,StudyType,LocationCountry' })}`;
      const j = await getJSON(u); total += +(j && j.totalCount) || 0;
      ((j && j.studies) || []).forEach((x) => {
        const p = x.protocolSection || {}, id = (p.identificationModule || {}).nctId || ''; if (!/^NCT\d{8}$/.test(id) || seen.has(id)) return; seen.add(id);
        const sp = (p.sponsorCollaboratorsModule || {}).leadSponsor || {}, dm = p.designModule || {}, ph = (dm.phases || []).filter((z) => z !== 'NA').map((z) => z.replace('EARLY_PHASE1', 'Early phase 1').replace(/^PHASE(\d)$/, 'Phase $1')).join('/');
        const cs = [...new Set(((p.contactsLocationsModule || {}).locations || []).map((l) => l.country).filter(Boolean))];
        list.push({ id: `t:${id}`, k: 'trial', d: ((p.statusModule || {}).studyFirstPostDateStruct || {}).date || '', t: clip((p.identificationModule || {}).briefTitle, 200),
          sub: [clip(sp.name, 80), SPONSOR[sp.class] || '', ph || (dm.studyType === 'OBSERVATIONAL' ? 'Observational' : ''), (p.statusModule || {}).overallStatus === 'NOT_YET_RECRUITING' ? 'Not recruiting yet' : 'Recruiting',
            cs.length ? `${cs.slice(0, 3).join(', ')}${cs.length > 3 ? ` +${cs.length - 3}` : ''}` : ''].filter(Boolean).join(' · '), link: `https://clinicaltrials.gov/study/${id}`, topic: label, ind: sp.class === 'INDUSTRY' });
      });
    }
    put(list); const ind = list.filter((x) => x.ind).length;
    return { cur: dayKey(), n: total, found: list.length, ind, note: `${list.length} new trial${list.length === 1 ? '' : 's'} shown of ${total} posted (${ind} run by companies)` };
  }

  /* ── recalls: download the recent list, match on this device ── */
  const STOPW = new Set('mg mcg g ml iu units tablet tablets tab tabs capsule capsules caps softgel softgels oral daily once twice weekly extended release er xr sr dr ec hcl hydrochloride sodium potassium vitamin vitamins supplement supplements powder gummies gummy liquid drops cream gel spray patch injection pen solution suspension plus with and the of for organic natural extract complex formula my generic brand'.split(' '));
  const COMMON = new Set('magnesium calcium potassium zinc iron copper selenium iodine chromium omega fish krill protein whey collagen creatine caffeine fiber fibre probiotic probiotics melatonin turmeric curcumin glycinate citrate oxide sulfate'.split(' '));
  const sig = (name) => words(name).filter((w) => w.length >= 3 && !STOPW.has(w) && !/^\d/.test(w));
  function matches(item, text, names) {
    const W = sig(item); if (!W.length || !W.some((w) => w.length >= 5)) return false;
    const T = ` ${words(text).join(' ')} `;
    if (W.every((w) => T.includes(` ${w} `))) return true;
    // a medicine's own name in the FDA's drug fields is enough on its own (not a common mineral or supplement word)
    const N = ` ${words(names).join(' ')} `;
    return W.length > 1 && W.some((w) => w.length >= 5 && !COMMON.has(w) && N.includes(` ${w} `));
  }
  const medNames = (s) => { try { return (OS.record ? OS.record.R(s).hist.meds : []).filter((m) => m && m.name && !m.stopped).map((m) => String(m.name)); } catch { return []; } };
  // connected wearables match only when their maker is the recalling company (another maker's app that mentions a watch isn't a watch recall)
  const WEAR = { oura: ['Oura ring', 'oura'], whoop: ['WHOOP', 'whoop'], apple: ['Apple Watch', 'apple'], garmin: ['Garmin', 'garmin'] };
  const wearOn = (s) => Object.entries((s && s.wearables) || {}).filter(([k, on]) => on && WEAR[k]).map(([k]) => WEAR[k]);
  const typed = (d) => String(d.mine || '').split(/[,;\n]+/).map((x) => x.trim()).filter((x) => x.length >= 3).slice(0, 25);
  const deviceNames = (s, d) => wearOn(s).map((w) => w[0]).concat(typed(d));
  const hash = (a) => a.map((x) => x.toLowerCase()).sort().join('|');
  async function fdaRecent(path, a, b, extra, limit) {
    const q = `report_date:[${ymd(a)} TO ${ymd(b)}]${extra ? ` AND ${extra}` : ''}`;
    const j = await getJSON(`${FDA}/${path}.json?search=${encodeURIComponent(q)}&sort=report_date:desc&limit=${limit}`, 30000, true);
    return j ? { total: (j.meta && j.meta.results && j.meta.results.total) || 0, list: j.results || [] } : { total: 0, list: [] };
  }
  async function runRecalls(s, d, put) {
    const meds = medNames(s), devs = deviceNames(s, d), key = hash(meds.concat(devs)), b = dayKey();
    // look back two weeks past the last check (reports land late); a new medicine or device re-checks the last 60 days
    const a = d.cur.recalls && d.stat.recallsKey === key ? dayKey(addDays(new Date(`${d.cur.recalls}T12:00:00`), -14)) : back(60);
    const out = []; let n = 0;
    const take = (r, kind, item) => out.push({ id: `f:${r.recall_number || `${r.recalling_firm}-${r.report_date}`}`, k: 'recall', d: fromYmd(r.report_date), t: clip(r.product_description, 160),
      sub: [r.classification, clip(r.recalling_firm, 60), r.status].filter(Boolean).join(' · '), why: clip(r.reason_for_recall, 260), match: item, kind, num: r.recall_number || '',
      sev: r.classification === 'Class I' ? 'bad' : 'warn', link: 'https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts' });
    if (meds.length) {
      const [dr, fo] = [await fdaRecent('drug/enforcement', a, b, '', 400), await fdaRecent('food/enforcement', a, b, '', 400)]; n += dr.list.length + fo.list.length;
      dr.list.forEach((r) => { const o = r.openfda || {}, names = [].concat(o.brand_name || [], o.generic_name || [], o.substance_name || []).join(' ');
        const m = meds.find((x) => matches(x, `${r.product_description} ${names}`, names)); if (m) take(r, 'Medicine', m); });
      fo.list.forEach((r) => { const m = meds.find((x) => matches(x, `${r.product_description} ${r.recalling_firm}`, '')); if (m) take(r, 'Food or supplement', m); });
    }
    if (devs.length) {
      const dv = await fdaRecent('device/enforcement', a, b, '', 400); n += dv.list.length;
      const W2 = wearOn(s), T2 = typed(d);
      dv.list.forEach((r) => { const firm = ` ${words(r.recalling_firm).join(' ')} `, w = W2.find(([, maker]) => firm.includes(` ${maker} `)), m = w ? w[0] : T2.find((x) => matches(x, `${r.product_description} ${r.recalling_firm}`, '')); if (m) take(r, 'Device', m); });
    }
    put(out);
    return { cur: b, n, found: out.length, key, note: meds.length || devs.length ? `${n} recent recalls checked against ${meds.length} medicine${meds.length === 1 ? '' : 's'} and ${devs.length} device${devs.length === 1 ? '' : 's'}: ${out.length} may involve your list` : 'Nothing on your medicines list or devices yet, so nothing to match' };
  }
  const CLEAR_RX = /wearable|watch\b|\bring\b|sleep|apnea|apnoea|electrocardio|\becg\b|\bekg\b|arrhythm|atrial|heart rate|blood pressure|sphygmo|glucose|oximet|spo2|activity|stimulat|\btens\b|neuromusc|software|algorithm|machine learning|artificial intelligence|monitor|thermomet|body composition|hearing|\beeg\b|electroenceph|\bcgm\b|magnetic resonance|\bmri\b|ultraso|computed tomography|x-ray|radiolog/i;
  async function runClear(s, d, put) {
    const a = dayKey(addDays(new Date(`${(d.cur.clear || back(16))}T12:00:00`), -14)), b = dayKey();   // decisions are posted late: look back two weeks past the last check
    const q = `decision_date:[${ymd(a)} TO ${ymd(b)}] AND advisory_committee:(CV NE PM CH AN RA EN HO)`;
    const j = await getJSON(`${FDA}/device/510k.json?search=${encodeURIComponent(q)}&sort=decision_date:desc&limit=300`, 30000, true);
    const R = ((j && j.results) || []).filter((r) => /^K\d{6}$/.test(r.k_number || '') && CLEAR_RX.test(`${r.device_name} ${(r.openfda && r.openfda.device_name) || ''}`));
    const list = R.slice(0, 25).map((r) => ({ id: `k:${r.k_number}`, k: 'clear', d: String(r.decision_date || '').slice(0, 10), t: clip(r.device_name, 140),
      sub: [clip(r.applicant, 70), r.advisory_committee_description, clip(r.openfda && r.openfda.device_name, 80)].filter(Boolean).join(' · '),
      link: `https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=${r.k_number}` }));
    put(list);
    return { cur: b, n: (j && j.results && j.results.length) || 0, found: list.length, note: `${list.length} relevant clearance${list.length === 1 ? '' : 's'} among ${(j && j.results && j.results.length) || 0} decisions` };
  }
  async function runPreprints(s, d, put) {
    const E = OS.engine; if (!E) throw new Error('The engine isn\'t in this build');
    const T = E.TOPICS.slice(0, 8), a = d.cur.preprints || back(7), b = dayKey(), list = [], seen = new Set();
    for (const [key, label, q] of T) {
      const j = await getJSON(`${EP}?query=${encodeURIComponent(`(${q}) AND SRC:PPR AND FIRST_PDATE:[${a} TO ${b}]`)}&format=json&resultType=lite&pageSize=3`);
      ((j && j.resultList && j.resultList.result) || []).forEach((r) => {
        if (!/^PPR\d+$/.test(r.id || '') || seen.has(r.id)) return; seen.add(r.id);
        list.push({ id: `p:${r.id}`, k: 'preprint', d: String(r.firstPublicationDate || '').slice(0, 10), t: clip(strip(r.title), 200),
          sub: `${(r.bookOrReportDetails && r.bookOrReportDetails.publisher) || 'Preprint server'} · not peer reviewed`, link: `https://europepmc.org/article/PPR/${r.id}`, topic: label, tk: key });
      });
    }
    put(list);
    return { cur: b, n: list.length, found: list.length, note: `${list.length} new preprint${list.length === 1 ? '' : 's'}` };
  }
  const RUN = { research: runResearch, retract: runRetract, trials: runTrials, recalls: runRecalls, clear: runClear, preprints: runPreprints };

  /* ── the scheduler ── */
  const isOn = (d, id) => !!(d.prefs.on && d.prefs[id]);
  function nextAt(d, id) { const f = d.fail[id]; if (f && f.next) return Date.parse(f.next); const l = d.last[id]; return l ? Date.parse(l) + SRC(id)[2] * H : 0; }
  const isDue = (d, id) => isOn(d, id) && Date.now() >= nextAt(d, id);
  const typing = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'); };
  function paint() { if (['watch', 'engine', 'today', 'meds', 'evidence'].includes(OS.current) && !typing()) OS.render(); }
  async function runOne(id) {
    const s = OS.state; if (!s || !RUN[id]) return;
    W.busy = SRC(id)[1]; paint();
    const t0 = Date.now(), fresh = []; let r = null, err = null;
    try { r = await RUN[id](s, data(), (items) => { fresh.push(...items); }); } catch (e) { err = e; }
    // read the store again: the member may have changed a setting while this ran
    const d = data(), at = iso();
    if (err) {
      const f = d.fail[id] || { n: 0 }; f.n = Math.min(8, f.n + 1); f.at = at; f.msg = clip((err && err.message) || err, 140);
      f.next = new Date(Date.now() + Math.min(24 * H, 15 * 60e3 * 2 ** (f.n - 1))).toISOString(); d.fail[id] = f;
    } else if (r && !r.skip) {
      const have = new Set(d.feed.map((x) => x.id)), add = fresh.filter((x) => x && x.id && !have.has(x.id)).map((x) => ({ ...x, at }));
      const keep = (x) => (x.k === 'recall' || x.k === 'cited') ? !d.done.includes(x.id) || Date.parse(x.at) > Date.now() - 180 * 864e5 : Date.parse(x.at) > Date.now() - 120 * 864e5;
      d.feed = add.concat(d.feed).filter(keep).slice(0, 400);
      d.last[id] = at; if (r.cur) d.cur[id] = r.cur; delete d.fail[id];
      if (id === 'recalls') d.stat.recallsKey = r.key;
      d.stat[id] = { at, n: r.n || 0, found: r.found || 0, added: add.length, kept: r.kept, removed: r.removed, ind: r.ind, note: r.note || '', ms: Date.now() - t0 };
      d.log.unshift({ at, src: id, found: r.found || 0, added: add.length, kept: r.kept || 0, removed: r.removed || 0 }); d.log = d.log.slice(0, 300);
    }
    write(d); W.busy = ''; paint();
  }
  async function tick(force) {
    if (W.ticking || !OS.state || typeof fetch !== 'function') return;
    const d = data();
    if (!force && !d.prefs.on) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const c = typeof navigator !== 'undefined' && navigator.connection;
    if (!force && ((c && c.saveData) || document.visibilityState === 'hidden')) return;
    const ids = (force && force !== true ? [force] : SOURCES.map((x) => x[0]).filter((id) => (force ? isOn(d, id) : isDue(d, id)))).filter((id) => !OS.control || OS.control.reads(id));   // the Control room can stop reading
    if (!ids.length) return;
    W.ticking = true; W.lastTick = Date.now();
    try { for (const id of force ? ids : ids.slice(0, 2)) await runOne(id); } finally { W.ticking = false; W.busy = ''; }
    paint();
  }
  setTimeout(() => { tick(); }, 20000);
  setInterval(() => { tick(); }, 15 * 60e3);
  window.addEventListener('online', () => setTimeout(() => tick(), 3000));
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'watch') W.prev = null; });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - W.lastTick > 5 * 60e3) setTimeout(() => tick(), 2000); });

  /* ── reading the feed ── */
  const GROUPS = [['all', 'All'], ['research', 'Research'], ['trials', 'Trials'], ['safety', 'Recalls'], ['devices', 'Device clearances'], ['preprints', 'Preprints']];
  const inGroup = (x, g) => g === 'all' || (g === 'research' ? ['research', 'guideline', 'retracted', 'cited'].includes(x.k) : g === 'trials' ? x.k === 'trial' : g === 'safety' ? x.k === 'recall' : g === 'devices' ? x.k === 'clear' : x.k === 'preprint');
  const KIND = { research: ['muted', 'Study'], guideline: ['good', 'Guideline'], retracted: ['warn', 'Retracted'], cited: ['bad', 'Retracted source'], trial: ['muted', 'Trial'], recall: ['bad', 'Recall'], clear: ['muted', 'FDA clearance'], preprint: ['muted', 'Preprint'] };
  const ORDER = { cited: 0, retracted: 1, guideline: 2, research: 3, recall: 4, trial: 5, clear: 6, preprint: 7 };
  const since = (d, days) => d.feed.filter((x) => Date.parse(x.at) > Date.now() - days * 864e5);
  const openRecalls = (d) => d.feed.filter((x) => x.k === 'recall' && !d.done.includes(x.id));
  const openCited = (d) => d.feed.filter((x) => x.k === 'cited' && !d.done.includes(x.id));
  const when = (t) => { if (!t) return 'never'; const ms = Date.now() - Date.parse(t); if (ms < 60e3) return 'just now'; if (ms < H) return `${Math.round(ms / 60e3)} min ago`; if (ms < 24 * H) return `${Math.round(ms / H)} h ago`; return fmtDate(t.slice(0, 10)); };
  const nextWhen = (d, id) => { if (!isOn(d, id)) return 'Off'; const t = nextAt(d, id); if (t <= Date.now()) return 'Due now'; const ms = t - Date.now(); return ms < 24 * H ? `in ${Math.max(1, Math.round(ms / H))} h` : `in ${Math.round(ms / (24 * H))} days`; };
  function lastAny(d) { return Object.values(d.last).filter(Boolean).sort().pop() || ''; }
  function itemHtml(x, d) {
    const [st, lab] = KIND[x.k] || ['muted', x.k], isNew = W.prev != null && Date.parse(x.at) > W.prev, done = d.done.includes(x.id);
    const title = x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.t)}</a>` : esc(x.t);
    const extra = [];
    if (x.k === 'research' || x.k === 'guideline') extra.push(x.kept ? pill('good', 'Kept in your library') : '<span class="small muted">Read; the library already holds stronger studies on this</span>');
    if (x.rules && x.rules.length) extra.push(`<span class="small">Flags for review: ${x.rules.map((r) => esc(ruleName(r))).join(', ')} · <a class="link" href="#evidence">Evidence review</a></span>`);
    if (x.k === 'trial') extra.push(`<span class="small muted">${x.ind ? 'Run by a company. ' : ''}Listed from the registry, not an endorsement. Ask your clinician before joining.</span>`);
    if (x.k === 'clear') extra.push('<span class="small muted">Cleared means the FDA found it like a device already on sale. It doesn\'t mean it\'s proven to improve health.</span>');
    if (x.k === 'preprint') extra.push('<span class="small muted">Not peer reviewed. Myo never uses preprints for advice.</span>');
    if (x.k === 'cited') extra.push(`<span class="small">Myo's team corrects the page in the next version. ${OS.views && OS.views.beta ? '<a class="link" href="#beta">Report it</a> to speed that up.' : ''}</span>`);
    return `<li class="wt-it${done ? ' done' : ''}"><div class="wt-ih">${pill(x.k === 'recall' ? x.sev : st, lab)}${isNew ? pill('warn', 'New') : ''}<span class="small muted">${esc(x.topic || x.kind || '')}${x.d ? ` · ${esc(fmtDate(String(x.d).slice(0, 10)))}` : ''}</span></div>
      <b class="wt-t">${title}</b>${x.sub ? `<span class="small muted block">${esc(x.sub)}</span>` : ''}${x.why ? `<span class="small block">${esc(x.why)}</span>` : ''}${extra.length ? `<div class="wt-x">${extra.join('')}</div>` : ''}</li>`;
  }
  function recallCard(d) {
    const R = openRecalls(d); if (!R.length) return '';
    return `<section class="card wt-alert" role="alert"><div class="card-h"><h2>${icon('alert', 18)} ${R.length === 1 ? 'A recall may involve your list' : `${R.length} recalls may involve your list`}</h2></div>
      <ul class="wt-list">${R.map((x) => `<li class="wt-it"><div class="wt-ih">${pill(x.sev, esc(x.sub.split(' · ')[0] || 'Recall'))}<span class="small muted">${esc(x.kind)} · reported ${esc(fmtDate(x.d))}</span></div>
        <b class="wt-t">${esc(x.t)}</b><span class="small block">Your list: <b>${esc(x.match)}</b></span><span class="small block">${esc(x.why)}</span><span class="small muted block">${esc(x.sub)}${x.num ? ` · recall ${esc(x.num)}` : ''}</span>
        <div class="row"><button class="btn ghost sm" data-act="wt-done" data-id="${esc(x.id)}">${icon('check', 14)} I've checked my pack</button><button class="btn ghost sm" data-act="wt-care" data-id="${esc(x.id)}">Ask my pharmacist (add to Care)</button><a class="link small" href="${esc(x.link)}" target="_blank" rel="noopener">FDA recalls</a></div></li>`).join('')}</ul>
      <p class="fine">"May involve" means the name matched. Whether your pack is affected depends on the strength, maker and lot number, so check them against the recall or ask your pharmacist. Don't stop a prescribed medicine without talking to your prescriber or pharmacist.</p></section>`;
  }
  function citedCard(d) {
    const C = openCited(d); if (!C.length) return '';
    return `<section class="card"><div class="card-h"><h2>A study Myo cites was retracted</h2></div><ul class="wt-list">${C.map((x) => itemHtml(x, d)).join('')}</ul>
      <div class="row">${C.map((x) => `<button class="btn ghost sm" data-act="wt-done" data-id="${esc(x.id)}">Noted</button>`).join('')}</div></section>`;
  }
  function feedTab(s, d) {
    const wk = since(d, 7), n = (k) => wk.filter((x) => (Array.isArray(k) ? k.includes(x.k) : x.k === k)).length;
    const kept = wk.filter((x) => x.kept).length, rs = d.stat.recalls || {};
    const tiles = [['New studies', n(['research', 'guideline']), `${kept} kept in your library`], ['Retracted', n(['retracted', 'cited']), 'Found this week'], ['New trials', n('trial'), `${wk.filter((x) => x.ind).length} run by companies`],
      ['Recalls checked', rs.n || 0, `${openRecalls(d).length} may involve your list`], ['Device clearances', n('clear'), 'New this week']];
    const groups = GROUPS.filter(([k]) => k !== 'preprints' || d.prefs.preprints || d.feed.some((x) => x.k === 'preprint'));
    // newest check first; within a day, guidelines and studies before trials and clearances, then by the item's own date
    const F = d.feed.filter((x) => inGroup(x, W.kind) && !(x.k === 'recall' && !d.done.includes(x.id)) && !(x.k === 'cited' && !d.done.includes(x.id)))
      .sort((a, b) => b.at.slice(0, 10).localeCompare(a.at.slice(0, 10)) || (ORDER[a.k] - ORDER[b.k]) || String(b.d || '').localeCompare(String(a.d || '')));
    const shown = W.all ? F : F.slice(0, 40);
    return `${recallCard(d)}${citedCard(d)}
      <div class="en-tiles wt-tiles">${tiles.map(([t, v, x]) => `<div class="en-tile"><span class="small muted">${t}</span><b class="num">${v}</b><span class="small muted">${x}</span></div>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>What Myo found</h2><span class="muted small">${d.feed.length} item${d.feed.length === 1 ? '' : 's'} · newest first</span></div>
        <div class="seg wt-seg" role="group" aria-label="Show">${groups.map(([k, l]) => `<button data-act="wt-kind" data-k="${k}" aria-pressed="${W.kind === k}">${l}</button>`).join('')}</div>
        ${shown.length ? `<ul class="wt-list">${shown.map((x) => itemHtml(x, d)).join('')}</ul>${F.length > shown.length ? `<button class="btn ghost sm" data-act="wt-all">Show all ${F.length}</button>` : ''}`
          : `<p class="small muted">${d.feed.length ? 'Nothing of this kind yet.' : d.prefs.on ? (W.busy ? `Reading: ${esc(W.busy)}…` : 'Nothing yet. The first check runs a few seconds after Myo opens, or check now.') : 'Live learning is off. Turn it on under Sources.'}</p>`}
        <p class="fine">Myo lists what it found; it doesn't endorse trials, companies or devices. Studies change advice only after a person reviews them.</p></section>`;
  }
  function sourcesTab(s, d) {
    const devs = deviceNames(s, d), meds = medNames(s);
    return `<section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">${d.prefs.on ? `On · last check ${esc(when(lastAny(d)))}` : 'Off'}</span></div>
        <label class="en-sw2"><input type="checkbox" data-act="wt-pref" data-k="on" ${d.prefs.on ? 'checked' : ''}> <b>Keep learning while Myo is open</b></label>
        <div class="tbl-wrap"><table class="tbl compact wt-src"><thead><tr><th scope="col">Source</th><th scope="col">How often</th><th scope="col">Last checked</th><th scope="col">Next</th><th scope="col">Result</th><th scope="col"><span class="sr">On</span></th></tr></thead><tbody>
          ${SOURCES.map(([id, label, every, , reads, sent]) => { const f = d.fail[id], st = d.stat[id];
            return `<tr><td><b>${esc(label)}</b><span class="small muted block">${esc(reads)}</span><span class="fine block">Sent: ${esc(sent)}</span></td><td class="small">${every >= 168 ? 'Weekly' : every >= 48 ? `Every ${every / 24} days` : 'Daily'}</td>
              <td class="small">${esc(when(d.last[id]))}</td><td class="small">${esc(nextWhen(d, id))}</td>
              <td class="small">${f ? `${pill('warn', 'Retrying')} <span class="block">${esc(f.msg)}</span>` : st ? esc(st.note) : '—'}</td>
              <td><label class="en-sw2 small"><input type="checkbox" data-act="wt-pref" data-k="${id}" ${d.prefs[id] ? 'checked' : ''} aria-label="${esc(label)} on"> On</label>
                <button class="btn ghost sm" data-act="wt-now" data-id="${id}" ${W.busy || !d.prefs[id] ? 'disabled' : ''}>Check now</button></td></tr>`; }).join('')}
        </tbody></table></div>
        <div class="row"><button class="btn" data-act="wt-now" data-id="all" ${W.busy || !d.prefs.on ? 'disabled' : ''}>${icon('rotate', 16)} ${W.busy ? `Reading: ${esc(W.busy)}` : 'Check everything now'}</button></div>
        <p class="fine">Each source remembers how far it got, so it only asks for what's new. A source that fails waits 15 minutes and tries again, waiting longer each time (up to a day). Browsers and phones pause web apps in the background, so Myo catches up when you next open it. On Data Saver it waits until you check by hand.</p></section>
      <section class="card"><div class="card-h"><h2>What recalls are matched against</h2></div>
        <p class="small">Your medicines list: ${meds.length ? meds.map(esc).join(', ') : '<span class="muted">empty</span>'} <a class="link" href="#meds">Medicines</a></p>
        <form data-submit="wt-mine" class="wt-mine"><label for="wt-mine-in" class="small"><b>Your devices</b> (connected wearables are added for you${devs.length ? `: ${devs.slice(0, 4).map(esc).join(', ')}` : ''})</label>
          <textarea id="wt-mine-in" name="mine" rows="2" maxlength="400" placeholder="For example: blood pressure cuff brand and model, glucose sensor, CPAP machine, hearing aids">${esc(d.mine)}</textarea>
          <button class="btn ghost sm">Save devices</button></form>
        <p class="fine">Myo downloads the recent recall list and compares it on this device. Your medicines and devices are never sent.</p></section>`;
  }
  function changesTab(s, d) {
    const E = OS.engine, ed = E ? E.data() : { kb: [] }, days = [];
    for (let i = 29; i >= 0; i--) { const k = dayKey(addDays(new Date(), -i)), L = d.log.filter((x) => x.at.slice(0, 10) === k); days.push({ k, kept: L.reduce((t, x) => t + (x.kept || 0), 0), found: L.reduce((t, x) => t + (x.added || 0), 0) }); }
    const max = Math.max(1, ...days.map((x) => x.found)), Wd = 600, Hh = 150, L = 34, B = 22, bw = (Wd - L - 8) / days.length;
    const y = (v) => Hh - B - (v / max) * (Hh - B - 10);
    const bars = days.map((x, i) => { const cx = L + i * bw; return `<g><title>${esc(fmtDate(x.k))}: ${x.found} new item${x.found === 1 ? '' : 's'} found, ${x.kept} stud${x.kept === 1 ? 'y' : 'ies'} kept</title><rect class="wt-hit" x="${cx}" y="0" width="${bw}" height="${Hh - B}"></rect>${x.found ? `<rect class="wt-bar" x="${cx + 1}" y="${y(x.found)}" width="${Math.max(1, bw - 2)}" height="${Hh - B - y(x.found)}" rx="2"></rect>` : ''}${x.kept ? `<rect class="wt-bar2" x="${cx + 1}" y="${y(x.kept)}" width="${Math.max(1, bw - 2)}" height="${Hh - B - y(x.kept)}" rx="2"></rect>` : ''}</g>`; }).join('');
    const gone = (ed.removed || []).slice(-5).reverse();
    return `<section class="card"><div class="card-h"><h2>What Myo found, last 30 days</h2><span class="muted small">Hover a day for numbers</span></div>
        <svg class="wt-chart" viewBox="0 0 ${Wd} ${Hh}" role="img" aria-label="New items found per day over the last 30 days, ${days.reduce((t, x) => t + x.found, 0)} in all, ${days.reduce((t, x) => t + x.kept, 0)} studies kept">
          <line class="wt-axis" x1="${L}" x2="${Wd - 8}" y1="${Hh - B}" y2="${Hh - B}"></line><text class="wt-lab" x="${L - 6}" y="${y(max) + 4}" text-anchor="end">${max}</text><text class="wt-lab" x="${L - 6}" y="${Hh - B}" text-anchor="end">0</text>
          <text class="wt-lab" x="${L}" y="${Hh - 6}">${esc(fmtDate(days[0].k))}</text><text class="wt-lab" x="${Wd - 8}" y="${Hh - 6}" text-anchor="end">Today</text>${bars}</svg>
        <p class="small wt-key"><span class="wt-sw"></span> New items found <span class="wt-sw wt-sw2"></span> Studies kept in your library</p></section>
      <section class="card"><div class="card-h"><h2>The library now</h2><a class="link small" href="#engine">Self-learning engine</a></div>
        <p class="small">${ed.kb.length} studies, ${ed.kb.filter((x) => x.g === 'A').length} of them strong (meta-analyses, reviews or guidelines). ${ed.live ? `Last new study added ${esc(when(ed.live))}.` : 'No studies added by Live learning yet.'}</p>
        ${gone.length ? `<p class="small"><b>Removed as retracted:</b></p><ul class="small">${gone.map((x) => `<li>${esc(x.t)} <span class="muted">(${esc(fmtDate(x.at))})</span></li>`).join('')}</ul>` : '<p class="small muted">No retracted studies found in your library.</p>'}</section>
      <section class="card"><div class="card-h"><h2>How Myo uses what it reads</h2></div>
        <ul class="lm-list"><li><b>New studies</b><span class="small muted">Graded and added to the library, which answers Ask the research and gives Myo AI its sources. Strong new evidence flags the rules it touches on <a class="link" href="#evidence">Evidence review</a> for a person to check.</span></li>
          <li><b>Retractions</b><span class="small muted">Retracted studies leave the library at once. A retracted study cited on a Myo page is flagged so the page is corrected in the next version.</span></li>
          <li><b>Trials and clearances</b><span class="small muted">Shown so you know what's being tested and what's newly on sale. Not endorsements, and not used for advice.</span></li>
          <li><b>Recalls</b><span class="small muted">Matched on this device against your medicines and devices, and shown on Today and Medicines.</span></li>
          <li><b>Never automatic</b><span class="small muted">Myo doesn't change advice, rules or medicines on its own, buy anything or contact any company. People review; you decide.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>Recent checks</h2></div>
        ${d.log.length ? `<ul class="wt-log small">${d.log.slice(0, 20).map((x) => `<li><span class="muted">${esc(when(x.at))}</span> <b>${esc((SRC(x.src) || [, x.src])[1])}</b> · ${x.added} new${x.kept ? ` · ${x.kept} kept` : ''}${x.removed ? ` · ${x.removed} removed` : ''}</li>`).join('')}</ul>` : '<p class="small muted">No checks yet.</p>'}</section>`;
  }

  OS.register('watch', {
    title: 'Live learning', icon: 'stream',
    render(s) {
      const d = data(), TABS = [['feed', 'What\'s new'], ['sources', 'Sources'], ['changes', 'What changed']];
      const body = { feed: feedTab, sources: sourcesTab, changes: changesTab }[W.tab](s, d);
      const state = !d.prefs.on ? pill('muted', 'Off') : W.busy ? pill('warn', `Reading: ${esc(W.busy)}`) : pill('good', `On · last check ${esc(when(lastAny(d)))}`);
      return `${OS.ui.head('Self-learning engine · live', 'Live learning', 'Myo keeps reading the world for you: new research, retractions, new trials, recalls and device clearances, checked every day while Myo is open and matched to you on this device.')}${OS.control ? OS.control.note('live') : ''}
        <div class="wt"><div class="row en-top"><div class="seg kt-tabs" role="tablist" aria-label="Live learning">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="wt-tab" data-t="${k}">${l}</button>`).join('')}</div>
          <span class="wt-state">${state}</span></div>${body}</div>`;
    },
    // a visit starts when the page opens (every re-render mounts again): items found since the last visit are marked New;
    // on the first visit ever, only what arrives from then on
    mount() { const d = data(); if (W.prev == null) { W.prev = d.seen ? Date.parse(d.seen) : Date.now(); d.seen = iso(); write(d); } }
  });
  OS.act('wt-tab', (el) => { W.tab = ['feed', 'sources', 'changes'].includes(el.dataset.t) ? el.dataset.t : 'feed'; OS.render(); });
  OS.act('wt-kind', (el) => { W.kind = GROUPS.some(([k]) => k === el.dataset.k) ? el.dataset.k : 'all'; W.all = false; OS.render(); });
  OS.act('wt-all', () => { W.all = true; OS.render(); });
  OS.act('wt-pref', (el) => { const d = data(), k = el.dataset.k; if (!(k in PREFS)) return; d.prefs[k] = !!el.checked; write(d); OS.render(); if (d.prefs.on && el.checked) setTimeout(() => tick(), 500); });
  OS.act('wt-now', (el) => { const id = el.dataset.id; if (id === 'all') tick(true); else if (RUN[id]) tick(id); });
  OS.act('wt-done', (el) => { const d = data(), id = el.dataset.id; if (!d.feed.some((x) => x.id === id)) return; d.done = [...new Set(d.done.concat(id))].slice(-400); write(d); OS.toast('Marked as checked'); OS.render(); });
  OS.act('wt-care', (el) => {
    const x = data().feed.find((z) => z.id === el.dataset.id); if (!x) return;
    const q = `A ${x.kind.toLowerCase()} recall${x.num ? ` (${x.num})` : ''} may involve my ${x.match}. Is my pack affected, and what should I do?`;
    OS.update((s) => { s.care = s.care || {}; s.care.questions = Array.isArray(s.care.questions) ? s.care.questions : []; if (!s.care.questions.includes(q)) s.care.questions.push(q); }, { keepSample: true });
    OS.toast('Added to your Care questions');
  });
  OS.act('wt-mine', (f) => { const d = data(); d.mine = String(f.elements.mine.value || '').replace(/[<>]/g, ' ').slice(0, 400); d.stat.recallsKey = ''; write(d); OS.toast('Devices saved. Myo re-checks recent recalls next.'); OS.render(); if (d.prefs.on && d.prefs.recalls) setTimeout(() => tick('recalls'), 300); });

  OS.watch = { KEY, read, write, data, tick, SOURCES, matches, state: W,
    line() { const d = data(); if (!d.prefs.on) return 'Off: turn it on to keep learning every day'; const on = SOURCES.filter(([id]) => isOn(d, id)).length; return `${on} sources · last check ${when(lastAny(d))}`; },
    // strong new studies since each rule's last review, for the Evidence review queue
    ruleFlags(reviews) {
      const R = (OS.evidence && OS.evidence.RULES) || {}, out = {};
      data().feed.filter((x) => (x.k === 'research' || x.k === 'guideline') && x.rules && x.rules.length).forEach((x) => x.rules.forEach((r) => {
        const since = (reviews && reviews[r] && reviews[r].at) || (R[r] && R[r][2]) || ''; if (x.at.slice(0, 10) > since) out[r] = (out[r] || 0) + 1; }));
      return out;
    },
    banner(s, where) {
      try { const R = openRecalls(data()); if (!R.length) return '';
        return `<div class="banner warn wt-banner" role="alert"><div><b>${R.length === 1 ? 'A recall may involve something on your list' : `${R.length} recalls may involve things on your list`}:</b> ${esc(R.slice(0, 2).map((x) => x.match).join(', '))}. Check the lot on your pack.</div>${where === 'watch' ? '' : '<a class="btn ghost sm" href="#watch">See the recall</a>'}</div>`;
      } catch { return ''; }
    },
    status() {
      try { const d = data(), R = openRecalls(d).length; if (R) return [`${R} recall${R === 1 ? '' : 's'} may involve your list`, 'bad'];
        if (!d.prefs.on) return ['Off', 'muted']; const l = lastAny(d); return l ? [`Checked ${when(l)}`, 'good'] : ['Starts when Myo opens', 'muted'];
      } catch { return ['Reads the world for you', 'muted']; }
    },
    summary() {
      try { const d = data(), wk = since(d, 7), n = (k) => wk.filter((x) => k.includes(x.k)).length;
        return { on: d.prefs.on, sourcesOn: SOURCES.filter(([id]) => isOn(d, id)).map(([id]) => id), lastChecked: lastAny(d).slice(0, 16) || null,
          last7Days: { newStudiesRead: n(['research', 'guideline']), keptInLibrary: wk.filter((x) => x.kept).length, guidelines: n(['guideline']), retractionsFound: n(['retracted', 'cited']), newTrials: n(['trial']), companyTrials: wk.filter((x) => x.ind).length, deviceClearances: n(['clear']), preprints: n(['preprint']) },
          recallsChecked: (d.stat.recalls && d.stat.recalls.n) || 0, openRecallMatches: openRecalls(d).length, citedStudiesRetracted: openCited(d).length };
      } catch { return null; }
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FOR ORGANIZATIONS: where Myo can be adopted, the standards each market asks for, and the member's own health-record link ═══
   Markets   · 11 markets (app stores, clinics, EHR app galleries, health plans, employers, gyms and coaches, teams, elder care,
               research, device makers, labs and pharmacies): what Myo gives each one today (linked pages), the gate to get in,
               status and the next step. Nothing is sold to organizations yet and no partnership is claimed.
   Standards · readiness computed from this build: FHIR R4 in and out, SMART on FHIR, HL7 v2, the Ingest API, phone health,
               and what isn't done yet (US Core validation, clinician launch, Bulk FHIR, CDS Hooks, BAA, security pack)
   Connect   · SMART on FHIR standalone patient launch (public client, PKCE S256). The member signs in at the health system;
               results come straight to this device; the access token lives in memory only and is dropped after reading;
               names, addresses and identifiers (the Patient resource) are never requested. Works with the public SMART
               test server today; each real health system needs Myo's client ID registered first.
   Export    · the member's record as a FHIR R4 Bundle (labs and vitals with LOINC codes, conditions, medicines, allergies,
               vaccines, procedures) with no name or identifiers, for any clinic or app that reads FHIR
   Pilot     · what an organization gets in a pilot and how member data is handled */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-fhirlink', SS = 'myo-smart-pending';
  const NATIVE = document.documentElement.dataset.shell === 'native';
  const A = { tab: 'markets', server: 'test', base: '', client: '', busy: '', err: '', found: null, pick: {} };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const data = () => { const d = read(); d.links = Array.isArray(d.links) ? d.links.slice(-50) : []; return d; };
  const rerender = () => { if (OS.current === 'adopt') OS.render(); };
  const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const rand = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
  const host = (u) => { try { return new URL(u).host; } catch { return 'a health system'; } };

  /* ── markets ── */
  const ST = { live: ['good', 'Live'], pilot: ['good', 'Ready to pilot'], reg: ['warn', 'Needs registration'], design: ['muted', 'In design'] };
  // [key, market, who adopts it, what Myo gives them today [[route, label]], the gate to get in, status, next step]
  const MARKETS = [
    ['stores', 'Public app stores', 'Anyone with a phone', [['today', 'Today'], ['beta', 'Beta program']], 'Apple and Google developer accounts, store review, privacy labels. The phone apps already build and pass checks.', 'reg', 'Open the two store accounts and submit the first build.'],
    ['clinics', 'Physical therapy, sports medicine and longevity clinics', 'Clinic owners and clinicians', [['doctor', 'Doctor mode chart'], ['surgery', 'Procedure care'], ['cases', 'Case assessment'], ['record', 'Health record'], ['consult', 'Longevity consulting']], 'A decision on holding protected health information (a business associate agreement per clinic) and a clinical lead who signs off the safety rules.', 'pilot', 'One clinic or coach running a supervised pilot (launch plan m3b).'],
    ['ehr', 'Hospital and EHR app galleries', 'Health systems on Epic, Oracle Health, athenahealth and others', [['adopt:connect', 'Health-record connect'], ['adopt:export', 'FHIR export']], 'Register Myo\'s app with each EHR vendor (free and self-service for Epic on FHIR). Epic\'s Connection Hub listing needs a live connection at one Epic customer first and costs $500 a year per product. Every health system runs its own security review.', 'reg', 'Register Myo on Epic on FHIR and with Oracle Health, then find a first health system.'],
    ['plans', 'Health plans and insurers', 'Medicare Advantage, Medicaid and marketplace plans', [['cancer', 'Cancer screening plan'], ['scorecard', 'Biomarker scorecard'], ['adopt:connect', 'Health-record connect']], 'US rules require these plans to offer a FHIR Patient Access API that members can connect apps to. Each plan, and Medicare\'s Blue Button 2.0, registers apps first (sandbox, then a production review).', 'design', 'Register on the Blue Button 2.0 sandbox and test claims import.'],
    ['employers', 'Employers and benefits platforms', 'HR and benefits teams', [['whole', 'Whole you'], ['mind', 'Mind'], ['secretary', 'Life manager']], 'Employers would only ever see group totals, never a person\'s data, and only for groups big enough that no one can be picked out. That reporting isn\'t built.', 'design', 'Design group-level reporting with a minimum group size.'],
    ['gyms', 'Gyms, coaches and trainers', 'Facility owners, coaches and personal trainers', [['training', 'Training and form check'], ['exercises', 'Exercise directory'], ['logbook', 'Log book']], 'A facility licence (planned from May 2027) and staff accounts. A member\'s data stays theirs; a coach sees only what the member shares.', 'pilot', 'List target gyms and run the first facility pilots (launch plan g4, m7).'],
    ['teams', 'Sports teams and performance programs', 'Strength coaches and sports scientists', [['neuromotor', 'Neuromotor lab'], ['symmetry', 'Symmetry lab'], ['bodycheck', 'Full body check']], 'Athlete consent for anything shared with staff, and a clear line between wellness numbers and medical decisions.', 'pilot', 'Offer a team pilot alongside the gym pilots.'],
    ['elder', 'Elder care and home health', 'Families, home-care agencies and senior living', [['emergency', 'Emergency and SOS'], ['meds', 'Medicines'], ['bodycheck', 'Sit-to-stand and walk tests']], 'Caregiver sharing (in design). Myo doesn\'t detect falls and isn\'t a medical alert service.', 'design', 'Design caregiver sharing with the member\'s consent.'],
    ['research', 'Research and clinical trials', 'Universities, hospitals and trial sponsors', [['watch', 'Trials feed'], ['profile', 'Data export'], ['bci', 'EEG files']], 'An ethics-approved study, consent for each study, and nothing shared by default. Myo shows trials but never enrolls anyone.', 'design', 'Write a study data-sharing consent and an export for researchers.'],
    ['devices', 'Device and wearable makers', 'Makers of sensors, scales, cuffs and therapy devices', [['connect', 'Integrations and Ingest API'], ['wearables', 'Wearables']], 'API keys issued per maker for the Ingest API; standard Bluetooth health devices already connect without any deal.', 'pilot', 'Issue the first maker keys for the Ingest API.'],
    ['labs', 'Labs and pharmacies', 'Lab networks and pharmacy chains', [['record', 'Lab import'], ['watch', 'Recall checks']], 'Result feeds need an agreement per lab. Today members import their own lab files (PDF, CSV, FHIR or HL7).', 'reg', 'Ask one lab network about a FHIR results feed.']
  ];
  const linkTo = ([r, l]) => { const [route, tab] = r.split(':'); return OS.views[route] ? `<button class="chip-btn" data-act="ad-go" data-r="${route}" data-t="${tab || ''}">${esc(l)}</button>` : ''; };
  function marketsTab() {
    const n = (k) => MARKETS.filter((m) => m[5] === k).length;
    return `<section class="card"><div class="ad-tiles">${[['live', 'Live'], ['pilot', 'Ready to pilot'], ['reg', 'Need registration'], ['design', 'In design']].filter(([k]) => n(k)).map(([k, l]) => `<div class="ad-tile"><b>${n(k)}</b><span>${l}</span></div>`).join('')}</div>
      <p class="small muted">Where Myo can be adopted beyond single members, what each market needs before it can buy, and where Myo stands. Nothing is sold to organizations yet and no partnership is claimed.</p></section>
      <div class="ad-list">${MARKETS.map(([k, name, who, gives, gate, st, next]) => `<section class="card ad-mk" id="ad-${k}">
        <div class="row ad-mk-top"><h3>${esc(name)}</h3>${pill(ST[st][0], ST[st][1])}</div>
        <p class="small muted">${esc(who)}</p>
        <p class="small"><b>Myo today:</b></p><div class="chips">${gives.map(linkTo).join('')}</div>
        <p class="small"><b>To get in:</b> ${esc(gate)}</p>
        <p class="small"><b>Next step:</b> ${esc(next)}</p></section>`).join('')}</div>`;
  }

  /* ── standards ── */
  function standards() {
    const has = (x) => !!x;
    return [
      ['FHIR R4 import (labs and vitals with LOINC codes)', has(OS.connect && OS.connect.parseInput) ? 'live' : 'design', 'Paste or upload a Bundle in Integrations, or connect a health record here.'],
      ['FHIR R4 export of the member\'s record', 'live', 'Labs, vitals, conditions, medicines, allergies, vaccines and procedures, with no name or identifiers.'],
      ['SMART on FHIR patient sign-in (standalone launch, PKCE)', 'live', 'Works with the public SMART test server. Each real health system needs Myo\'s client ID registered.'],
      ['SMART on FHIR clinician launch (Myo opened inside the EHR)', 'design', 'Needed for EHR app galleries; follows the clinic pilots.'],
      ['US Core profile validation', 'design', 'The export uses LOINC codes and US Core categories but hasn\'t been run through a validator yet.'],
      ['HL7 v2 lab results (ORU)', has(OS.connect) ? 'live' : 'design', 'Imported in the Integrations console; patient-identifying segments are never read.'],
      ['Myo Ingest API for device makers', has(OS.connect) ? 'live' : 'design', 'Documented endpoints, scopes and webhooks in Integrations.'],
      ['Apple Health and Health Connect (read-only)', 'live', 'In the phone apps.'],
      ['Bulk FHIR and backend services', 'design', 'For organization-wide data, only with consent; not built.'],
      ['CDS Hooks (suggestions inside the EHR)', 'design', 'Not built; would need the clinical decision support assessment first (launch plan m7b).'],
      ['Business associate agreement for clinics', 'reg', 'Decision pending (launch plan c5). Until then Myo doesn\'t hold clinic patient data.'],
      ['Security questionnaire pack and audit', 'design', 'Not started; health systems and employers ask for it before buying.']
    ];
  }
  function standardsTab() {
    const L = standards(), live = L.filter((x) => x[1] === 'live').length;
    return `<section class="card"><h3>Standards readiness</h3><p class="small muted">${live} of ${L.length} ready in this build. Each market above asks for some of these.</p>
      <table class="ad-std"><thead><tr><th>Standard</th><th>Status</th><th>Notes</th></tr></thead><tbody>${L.map(([n, st, note]) => `<tr><td>${esc(n)}</td><td>${pill(ST[st][0], ST[st][1].replace('Ready to pilot', 'Ready'))}</td><td class="small">${esc(note)}</td></tr>`).join('')}</tbody></table></section>`;
  }

  /* ── SMART on FHIR: connect a health record ── */
  const TEST_BASE = 'https://launch.smarthealthit.org/v/r4/sim/' + btoa(JSON.stringify({ e: '1', f: '1' })).replace(/=+$/, '') + '/fhir';
  const SCOPE = 'launch/patient patient/Observation.read patient/Condition.read patient/MedicationRequest.read patient/AllergyIntolerance.read patient/Immunization.read patient/Procedure.read';
  async function start(base, clientId) {
    base = String(base || '').trim().replace(/\/+$/, '');
    if (!/^https:\/\//.test(base)) throw new Error('The address must start with https://');
    const r = await fetch(base + '/.well-known/smart-configuration', { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error("That server doesn't offer SMART sign-in.");
    const conf = await r.json();
    if (!/^https:\/\//.test(conf.authorization_endpoint || '') || !/^https:\/\//.test(conf.token_endpoint || '')) throw new Error("That server doesn't offer SMART sign-in.");
    if (Array.isArray(conf.code_challenge_methods_supported) && !conf.code_challenge_methods_supported.includes('S256')) throw new Error("That server doesn't support secure sign-in for apps like Myo (PKCE).");
    const verifier = rand(48), state = rand(18), redirect = location.origin + location.pathname.replace(/\/$/, '/index.html'); // one exact address to register with each health system
    const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    sessionStorage.setItem(SS, JSON.stringify({ base, clientId, verifier, state, token: conf.token_endpoint, redirect, at: Date.now() }));
    const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: redirect, scope: SCOPE, state, aud: base, code_challenge: challenge, code_challenge_method: 'S256' });
    location.assign(conf.authorization_endpoint + '?' + q.toString());
  }
  const txt = (c) => (c && (c.text || ((c.coding || []).find((x) => x.display) || {}).display)) || '';
  const day = (v) => String(v || '').slice(0, 10);
  function mapRecord(res) {
    const out = { conditions: [], meds: [], allergies: [], vaccines: [], procedures: [], skipped: 0 };
    const bad = (s) => ['entered-in-error', 'not-done', 'cancelled', 'refuted'].includes(s);
    (res.Condition || []).forEach((c) => {
      const v = ((c.verificationStatus || {}).coding || [{}])[0].code, cs = ((c.clinicalStatus || {}).coding || [{}])[0].code, name = txt(c.code);
      if (!name || bad(v)) return void out.skipped++;
      out.conditions.push({ name, status: ['resolved', 'inactive', 'remission'].includes(cs) ? 'resolved' : 'active', since: +(c.onsetDateTime || '').slice(0, 4) || '' });
    });
    (res.MedicationRequest || []).forEach((m) => {
      const name = txt(m.medicationCodeableConcept) || (m.medicationReference && m.medicationReference.display) || '';
      if (!name || !['active', 'on-hold'].includes(m.status)) return void out.skipped++;
      out.meds.push({ name, dose: ((m.dosageInstruction || [])[0] || {}).text || '', why: txt((m.reasonCode || [])[0]) });
    });
    (res.AllergyIntolerance || []).forEach((a) => {
      const what = txt(a.code), vs = ((a.verificationStatus || {}).coding || [{}])[0].code;
      if (!what || bad(vs)) return void out.skipped++;
      out.allergies.push({ what, reaction: txt(((a.reaction || [])[0] || {}).manifestation && a.reaction[0].manifestation[0]) });
    });
    (res.Immunization || []).forEach((i) => { const what = txt(i.vaccineCode); if (!what || bad(i.status)) return void out.skipped++; out.vaccines.push({ what, d: day(i.occurrenceDateTime) }); });
    (res.Procedure || []).forEach((p) => {
      const what = txt(p.code); if (!what || bad(p.status)) return void out.skipped++;
      out.procedures.push({ what, year: +(p.performedDateTime || (p.performedPeriod && p.performedPeriod.start) || '').slice(0, 4) || '' });
    });
    // the same item often appears many times (refills, repeat diagnoses): keep one of each
    const uniq = (L, f) => { const seen = new Set(); return L.filter((x) => { const k = f(x).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
    out.conditions = uniq(out.conditions, (x) => x.name); out.meds = uniq(out.meds, (x) => x.name); out.allergies = uniq(out.allergies, (x) => x.what);
    out.vaccines = uniq(out.vaccines, (x) => x.what + x.d); out.procedures = uniq(out.procedures, (x) => x.what + x.year);
    return out;
  }
  async function finish(st, code) {
    A.busy = 'Signing in at ' + host(st.base); A.err = ''; rerender();
    try {
      const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: st.redirect, client_id: st.clientId, code_verifier: st.verifier });
      const r = await fetch(st.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body });
      let tk = await r.json().catch(() => ({}));
      if (!r.ok || !tk.access_token) throw new Error(tk.error_description || tk.error || 'Sign-in failed');
      const pid = tk.patient; if (!pid) throw new Error("The health system didn't say which record to read.");
      const auth = 'Bearer ' + tk.access_token; tk = null;
      const get = async (path) => {
        let url = st.base + '/' + path, out = [], pages = 0;
        while (url && pages < 5) {
          const res = await fetch(url, { headers: { Authorization: auth, Accept: 'application/fhir+json' } });
          if (!res.ok) { if ([401, 403, 404].includes(res.status)) break; throw new Error(`${path.split('?')[0]}: ${res.status}`); }
          const b = await res.json(); (b.entry || []).forEach((e) => { if (e.resource && e.resource.resourceType !== 'OperationOutcome') out.push(e.resource); });
          const nx = (b.link || []).find((l) => l.relation === 'next'); url = nx && /^https:\/\//.test(nx.url) ? nx.url : null; pages++;
        }
        return out;
      };
      const P = encodeURIComponent(pid), Q = [['Lab', `Observation?patient=${P}&category=laboratory&_count=100`], ['Vital', `Observation?patient=${P}&category=vital-signs&_count=100`], ['Condition', `Condition?patient=${P}&_count=100`], ['MedicationRequest', `MedicationRequest?patient=${P}&_count=100`], ['AllergyIntolerance', `AllergyIntolerance?patient=${P}&_count=100`], ['Immunization', `Immunization?patient=${P}&_count=100`], ['Procedure', `Procedure?patient=${P}&_count=100`]];
      const res = {};
      for (const [k, q] of Q) { A.busy = 'Reading ' + ({ Lab: 'lab results', Vital: 'vital signs', MedicationRequest: 'medicines', AllergyIntolerance: 'allergies', Immunization: 'vaccines' }[k] || k.toLowerCase() + 's'); rerender(); res[k] = await get(q).catch(() => []); }
      // results: through the same LOINC mapping as the Integrations console; vital signs only from the last 30 days
      const src = 'Health record · ' + host(st.base), cut = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const parse = (L) => (L.length ? OS.connect.parseInput(JSON.stringify({ resourceType: 'Bundle', entry: L.map((resource) => ({ resource })) }), 'json', src) : []);
      const labs = parse(res.Lab).filter((it) => !it.err && it.marker), vitals = parse(res.Vital).filter((it) => !it.err && it.vital), oldV = vitals.filter((it) => (it.d || '') < cut).length;
      A.found = { host: host(st.base), at: new Date().toISOString(), labs, vitals: vitals.filter((it) => (it.d || '') >= cut), labTotal: res.Lab.length, vitalTotal: res.Vital.length, oldV, ...mapRecord(res) };
      A.pick = { labs: true, vitals: true, conditions: true, meds: true, allergies: true, vaccines: true, procedures: true };
      A.busy = ''; A.tab = 'connect'; rerender();
    } catch (e) { A.busy = ''; A.err = String(e.message || e); rerender(); }
  }
  // back from the health system's sign-in page: ?code=…&state=… (checked against what this tab started)
  (function back() {
    const p = new URLSearchParams(location.search); if (!p.has('state') || !(p.has('code') || p.has('error'))) return;
    let st = null; try { st = JSON.parse(sessionStorage.getItem(SS) || 'null'); } catch { /* none */ }
    history.replaceState(null, '', location.pathname + '#adopt'); A.tab = 'connect';
    if (!st || st.state !== p.get('state') || Date.now() - st.at > 15 * 60e3) { A.err = "That sign-in didn't start in this tab, so Myo ignored it."; return; }
    sessionStorage.removeItem(SS);
    if (p.get('error')) { A.err = 'The health system said: ' + (p.get('error_description') || p.get('error')); return; }
    setTimeout(() => finish(st, p.get('code')), 0);
  })();
  function importFound() {
    const f = A.found; if (!f) return;
    const pick = A.pick, items = [...(pick.labs ? f.labs : []), ...(pick.vitals ? f.vitals : [])].sort((a, b) => String(a.at || a.d || '').localeCompare(String(b.at || b.d || '')));
    const touched = new Set(items.filter((it) => it.marker).map((it) => it.marker));
    const n = items.length ? OS.connect.applyItems(items, 'Health record · ' + f.host) : 0;
    let added = 0;
    OS.update((s) => {
      const h = OS.record.R(s).hist, has = (L, k, v) => L.some((x) => String(x[k] || '').toLowerCase() === String(v).toLowerCase());
      const uid = () => 'fh' + Math.random().toString(36).slice(2, 9);
      if (pick.conditions) f.conditions.forEach((c) => { if (!has(h.conditions, 'name', c.name)) { h.conditions.push({ id: uid(), ...c }); added++; } });
      if (pick.meds) f.meds.forEach((m) => { if (!has(h.meds, 'name', m.name)) { h.meds.push({ id: uid(), ...m }); added++; } });
      if (pick.allergies) f.allergies.forEach((a) => { if (!has(h.allergies, 'what', a.what)) { h.allergies.push({ id: uid(), ...a }); added++; } });
      if (pick.vaccines) f.vaccines.forEach((v) => { if (!h.vaccines.some((x) => x.what === v.what && x.d === v.d)) { h.vaccines.push({ id: uid(), ...v }); added++; } });
      if (pick.procedures) f.procedures.forEach((p) => { if (!h.procedures.some((x) => x.what === p.what && String(x.year) === String(p.year))) { h.procedures.push({ id: uid(), ...p }); added++; } });
      // an older imported result never replaces a newer value already in the record
      s.markers.forEach((m) => { if (touched.has(m.id) && m.history && m.history.length) m.value = m.history[m.history.length - 1][1]; });
      if (OS.record.syncHistory) OS.record.syncHistory(s);
    }, { keepSample: true, render: false });
    const d = data(); d.links.push({ at: f.at, host: f.host, results: n, items: added }); write(d);
    A.found = null; OS.toast(`Added ${n} results and ${added} record items`); OS.render();
  }
  function connectTab() {
    const d = data(), f = A.found;
    if (A.busy) return `<section class="card"><p>${esc(A.busy)}…</p><p class="small muted">Your health record is read straight into this device.</p></section>`;
    if (f) {
      const rows = [['labs', 'Lab results Myo tracks', f.labs.length, `${f.labTotal - f.labs.length} other lab results aren't tracked by Myo yet and were left out`], ['vitals', 'Vital signs from the last 30 days', f.vitals.length, [f.oldV ? `${f.oldV} older readings` : '', f.vitalTotal - f.vitals.length - f.oldV > 0 ? `${f.vitalTotal - f.vitals.length - f.oldV} that Myo doesn't track yet` : ''].filter(Boolean).join(' and ') + (f.vitalTotal > f.vitals.length ? ' were left out' : '')], ['conditions', 'Conditions', f.conditions.length, ''], ['meds', 'Current medicines', f.meds.length, 'Only active prescriptions'], ['allergies', 'Allergies', f.allergies.length, ''], ['vaccines', 'Vaccines', f.vaccines.length, ''], ['procedures', 'Surgery and procedures', f.procedures.length, '']];
      return `<section class="card"><h3>Found in your record at ${esc(f.host)}</h3><p class="small muted">Nothing is added until you choose. Items already in your Health record are skipped.</p>
        <ul class="ad-found">${rows.map(([k, l, n, note]) => `<li><label><input type="checkbox" data-change="ad-pick" data-k="${k}" ${A.pick[k] && n ? 'checked' : ''} ${n ? '' : 'disabled'}> <b>${n}</b> ${esc(l)}</label>${note ? `<span class="small muted"> · ${esc(note)}</span>` : ''}</li>`).join('')}</ul>
        ${f.meds.length ? `<p class="small">Medicines: ${f.meds.slice(0, 6).map((m) => esc(m.name)).join(', ')}${f.meds.length > 6 ? '…' : ''}</p>` : ''}
        <div class="row"><button class="btn primary" data-act="ad-import">${icon('check')} Add to my Health record</button><button class="btn ghost" data-act="ad-discard">Discard</button></div></section>`;
    }
    if (NATIVE) return `<section class="card"><h3>Connect a health record</h3><p class="small">In the phone app this isn't ready yet: the health system's sign-in page needs a way back into the app, which comes with the store release. For now, connect from Myo on the web; your results then come to that browser. The FHIR export works here.</p></section>`;
    const test = A.server === 'test';
    return `${A.err ? `<section class="card ad-err"><p>${esc(A.err)}</p></section>` : ''}
      <section class="card"><h3>Connect a health record</h3>
        <p class="small">Sign in at your health system and Myo reads your lab results, vital signs, conditions, medicines, allergies, vaccines and procedures straight into this device. It uses SMART on FHIR, the standard that patient apps use with hospital records.</p>
        <div class="seg ad-srv" role="radiogroup" aria-label="Server"><button role="radio" aria-checked="${test}" data-act="ad-srv" data-v="test">Test server (made-up patients)</button><button role="radio" aria-checked="${!test}" data-act="ad-srv" data-v="own">My health system</button></div>
        ${test ? `<p class="small muted">The public SMART test server holds made-up patients. You'll pick one on its page, then come back here. Use it to see how a connection works.</p>`
        : `<form class="ad-own" data-submit="ad-own"><label class="field">Your health system's FHIR address<input name="base" type="url" placeholder="https://…/api/FHIR/R4" value="${esc(A.base)}" required></label>
            <label class="field">Myo's client ID for that system<input name="client" type="text" value="${esc(A.client)}" required></label>
            <p class="small muted">Myo isn't registered with health systems yet, so this needs a client ID from a clinic or health system piloting Myo. Your health system's app or patient portal help pages list its FHIR address.</p>
            <button class="btn primary" type="submit">${icon('link')} Connect</button></form>`}
        ${test ? `<button class="btn primary" data-act="ad-test">${icon('link')} Connect to the test server</button>` : ''}
      </section>
      <section class="card"><h3>What Myo asks for and keeps</h3><ul class="small">
        <li>Read-only access to results, conditions, medicines, allergies, vaccines and procedures. Myo never asks for your name, address or ID numbers, and never writes to your health record.</li>
        <li>The sign-in key lives only in this tab's memory and is thrown away once the reading is done. Nothing passes through Merakinetics.</li>
        <li>You choose what to add. Results Myo doesn't track yet are left out.</li></ul>
        ${d.links.length ? `<p class="small muted">Earlier connections: ${d.links.slice(-5).reverse().map((l) => `${esc(l.host)} on ${esc(day(l.at))} (${l.results} results, ${l.items} items)`).join('; ')}</p>` : ''}</section>`;
  }

  /* ── FHIR R4 export ── */
  function exportBundle(s) {
    const C = OS.connect || {}, LO = {}, VLO = {}, entries = [], ref = { reference: 'Patient/member' }, uuid = () => (crypto.randomUUID ? crypto.randomUUID() : rand(16));
    Object.entries(C.LOINC || {}).forEach(([code, id]) => { if (!LO[id]) LO[id] = code; });
    Object.entries(C.VITAL_LOINC || {}).forEach(([code, id]) => { if (!VLO[id]) VLO[id] = code; });
    const cat = (c) => [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: c }] }];
    const obs = (category, code, name, at, value, unit) => ({ resourceType: 'Observation', status: 'final', category: cat(category), code: { coding: code ? [{ system: 'http://loinc.org', code, display: name }] : [], text: name }, subject: ref, effectiveDateTime: at, valueQuantity: { value: Number(value), unit: unit || '' } });
    entries.push({ resourceType: 'Patient', id: 'member', meta: { tag: [{ code: 'no-identifiers', display: 'Exported from Myo without name or identifiers' }] } });
    (s.markers || []).forEach((m) => {
      const H = (m.history || []).filter((x) => x && x[1] != null && Number.isFinite(Number(x[1])));
      if (!H.length && m.value != null && Number.isFinite(Number(m.value)) && s.labsDate) H.push([s.labsDate, m.value]);
      H.forEach(([d, v]) => entries.push(obs('laboratory', LO[m.id], m.name, d, v, m.unit)));
    });
    ((s.medtech || {}).readings || []).forEach((r) => { const V = (C.VITALS || {})[r.k]; if (VLO[r.k] && Number.isFinite(Number(r.v))) entries.push(obs(r.k === 'steps' ? 'activity' : 'vital-signs', VLO[r.k], V ? V[0] : r.k, r.at, r.v, r.u)); });
    const h = OS.record && OS.record.R ? OS.record.R(s).hist : {};
    (h.conditions || []).forEach((c) => entries.push({ resourceType: 'Condition', subject: ref, code: { text: c.name }, clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: c.status === 'resolved' ? 'resolved' : 'active' }] }, ...(c.since ? { onsetDateTime: String(c.since) } : {}) }));
    (h.meds || []).forEach((m) => entries.push({ resourceType: 'MedicationStatement', status: m.stopped ? 'stopped' : 'active', subject: ref, medicationCodeableConcept: { text: m.name }, ...(m.dose ? { dosage: [{ text: m.dose }] } : {}), ...(m.why ? { reasonCode: [{ text: m.why }] } : {}) }));
    (h.allergies || []).forEach((a) => entries.push({ resourceType: 'AllergyIntolerance', patient: ref, code: { text: a.what }, ...(a.reaction ? { reaction: [{ manifestation: [{ text: a.reaction }] }] } : {}) }));
    (h.vaccines || []).forEach((v) => entries.push({ resourceType: 'Immunization', status: 'completed', patient: ref, vaccineCode: { text: v.what }, occurrenceDateTime: v.d || dayKey() }));
    (h.procedures || []).forEach((p) => entries.push({ resourceType: 'Procedure', status: 'completed', subject: ref, code: { text: p.what }, ...(p.year ? { performedDateTime: String(p.year) } : {}) }));
    return { resourceType: 'Bundle', type: 'collection', timestamp: new Date().toISOString(), entry: entries.map((resource) => ({ fullUrl: 'urn:uuid:' + uuid(), resource })) };
  }
  function counts(b) { const c = {}; b.entry.forEach((e) => { const t = e.resource.resourceType; c[t] = (c[t] || 0) + 1; }); return c; }
  async function downloadBundle() {
    const json = JSON.stringify(exportBundle(OS.state), null, 1), name = `myo-health-record-${dayKey()}.fhir.json`, dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: json }); OS.toast('Saved your FHIR file'); } catch { /* declined */ } return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/fhir+json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); OS.toast('Downloaded your FHIR file');
  }
  function exportTab(s) {
    const c = counts(exportBundle(s)), L = [['Observation', 'Lab results and vital signs'], ['Condition', 'Conditions'], ['MedicationStatement', 'Medicines'], ['AllergyIntolerance', 'Allergies'], ['Immunization', 'Vaccines'], ['Procedure', 'Procedures']];
    return `<section class="card"><h3>Take your record anywhere</h3>
      <p class="small">Download your Health record as a FHIR R4 file, the format clinics, hospitals and health apps use to exchange records. Lab results and vital signs carry LOINC codes where Myo knows them.</p>
      <div class="ad-tiles">${L.map(([k, l]) => `<div class="ad-tile"><b>${c[k] || 0}</b><span>${l}</span></div>`).join('')}</div>
      <p class="small muted">The file has no name, birth date, address or ID numbers. Mind data, genetic data and brain recordings are never included. Anyone you give the file to can read it, so share it only with people you trust.</p>
      <button class="btn primary" data-act="ad-export">${icon('download')} Download FHIR file</button>
      ${OS.views.doctor ? `<button class="btn ghost" data-act="ad-go" data-r="doctor" data-t="">Printable chart for a clinician</button>` : ''}</section>`;
  }

  /* ── pilot kit ── */
  function pilotTab() {
    return `<section class="card"><h3>What an organization gets in a pilot</h3><ul class="small">
        <li>Myo for each member on the web and in the phone apps, with the start page and a first-week plan.</li>
        <li>Staff accounts with roles, so a coach or clinician can work alongside members.</li>
        <li>Beta missions, an in-app feedback form and a weekly review of what members report.</li>
        <li>Standard data exchange: FHIR in and out, HL7 lab results, Bluetooth health devices and the Ingest API.</li></ul></section>
      <section class="card"><h3>How member data is handled</h3><ul class="small">
        <li>Each member owns their data. An organization sees only what a member chooses to share, such as a printed chart or a FHIR file.</li>
        <li>Mind data, mental-health answers, genetic data and brain recordings stay on the member's device.</li>
        <li>Member data is never sold. Myo gives wellness guidance and screening estimates, not diagnoses.</li>
        <li>Clinic patient data isn't held until the business associate agreement decision is made.</li></ul></section>
      <section class="card"><h3>What a pilot asks of the organization</h3><ul class="small">
        <li>A named lead, 20 to 50 members and eight weeks.</li>
        <li>Feedback every week through the in-app form.</li></ul>
        <p class="small muted">Pricing for organizations isn't set yet. Facility and clinic licences are planned after the first pilots.</p>
        <button class="btn primary" data-act="ad-pilot">${icon('send')} Ask about a pilot</button></section>`;
  }
  const PILOT_TXT = 'Pilot request for Myo\nOrganization:\nType (clinic, gym, team, employer, other):\nNamed lead and role:\nNumber of members:\nPreferred start:\nWhat you hope to learn:';
  async function askPilot() {
    const to = (window.MYO_CONFIG || {}).feedbackEmail;
    if (to) { location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('Myo pilot request')}&body=${encodeURIComponent(PILOT_TXT)}`; return; }
    try { await navigator.clipboard.writeText(PILOT_TXT); OS.toast('Copied a pilot request to paste into an email to Merakinetics'); } catch { OS.toast("Couldn't copy. Contact Merakinetics through the website."); }
  }

  /* ── page ── */
  OS.register('adopt', {
    title: 'Myo for organizations', icon: 'work',
    render(s) {
      const TABS = [['markets', 'Markets'], ['standards', 'Standards'], ['connect', 'Connect a record'], ['export', 'Export'], ['pilot', 'Pilot kit']];
      const body = { markets: marketsTab, standards: standardsTab, connect: connectTab, export: exportTab, pilot: pilotTab }[A.tab](s);
      return `${OS.ui.head('Where Myo fits', 'Myo for organizations', 'The markets that can adopt Myo, the health-data standards each one asks for, and the tools that let a member bring their record in and take it anywhere.')}
        <div class="ad"><div class="seg kt-tabs" role="tablist" aria-label="Myo for organizations">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${A.tab === k}" data-act="ad-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  OS.act('ad-tab', (el) => { A.tab = ['markets', 'standards', 'connect', 'export', 'pilot'].includes(el.dataset.t) ? el.dataset.t : 'markets'; OS.render(); });
  OS.act('ad-go', (el) => { const r = el.dataset.r; if (r === 'adopt') { A.tab = el.dataset.t || 'markets'; OS.render(); } else if (OS.views[r]) OS.go(r); });
  OS.act('ad-srv', (el) => { A.server = el.dataset.v === 'own' ? 'own' : 'test'; A.err = ''; OS.render(); });
  OS.act('ad-test', async () => { try { A.err = ''; await start(TEST_BASE, 'myo-test'); } catch (e) { A.err = String(e.message || e); OS.render(); } });
  OS.act('ad-own', async (form) => { A.base = form.base.value.trim(); A.client = form.client.value.trim(); try { A.err = ''; await start(A.base, A.client); } catch (e) { A.err = String(e.message || e); OS.render(); } });
  OS.change('ad-pick', (el) => { A.pick[el.dataset.k] = el.checked; });
  OS.act('ad-import', importFound);
  OS.act('ad-discard', () => { A.found = null; OS.render(); });
  OS.act('ad-export', downloadBundle);
  OS.act('ad-pilot', askPilot);

  OS.adopt = {
    KEY, SCOPE, read, data, MARKETS, standards, exportBundle, mapRecord, start, finish, state: A,
    summary() { const d = data(), last = d.links[d.links.length - 1]; return { recordConnections: d.links.length, lastConnected: last ? day(last.at) : null, marketsReadyToPilot: MARKETS.filter((m) => m[5] === 'pilot').length }; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIVE BODY SCAN: every input this device has, read live and mapped onto the body's systems ═══
   Inputs    · detected when the page opens: camera, microphone, motion sensors, Bluetooth, touch screen and the
               member's own record (labs, vitals, wearables). Each input lights up the readings it can make.
   Scan      · a guided scan of about eight minutes, one station at a time, all computed on the device:
               Face (camera): heart rate from the colour changes the pulse makes in facial skin (POS method,
                 Wang et al. 2017, via OS.face) and breathing rate from the slow rise and fall of the same signal
               Stand still (motion sensors): body sway        Hand out (motion sensors): hand steadiness and tremor rhythm
               Taps and reaction (touch): tapping speed and reaction time
               Voice (microphone): how long a steady "ahh" lasts (maximum phonation time) and how steady it is
               Devices (Bluetooth): blood pressure, oxygen, weight, temperature, heart rate and HRV from standard
                 health devices (the GATT parsers in OS.connect)
               Skin (camera): photos of skin spots by body region with an ABCDE self-check, kept to compare over time
   Systems   · a live panel of eight body systems fills in as readings arrive: what was measured now, what comes
               from the record, and what only a clinic can check (ECG rhythm, spirometry, blood tests, skin exam)
   Limits    · no phone can read every function of the body. Camera and motion readings are wellness estimates,
               not diagnoses; Myo never judges a skin spot. Video and audio are processed in memory and never stored
               or sent; skin photos stay on this device (IndexedDB); a scan's numbers are saved only when the member
               chooses. Demo mode runs the same pipeline on a synthetic signal and is never saved. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey } = OS;
  const r1 = (x) => Math.round(x * 10) / 10, mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
  const now = () => performance.now() / 1000;

  /* ── stations and readings ── */
  // [id, name, input, seconds (0 = untimed), what it reads, how to do it]
  const STEPS = [
    ['face', 'Face', 'camera', 45, 'Heart rate and breathing rate', 'Sit still in even light, fit your face inside the oval and breathe normally.'],
    ['still', 'Stand still', 'motion', 30, 'Balance (body sway)', 'Stand with your feet together, holding the phone flat against your chest with both hands, eyes open.'],
    ['tremor', 'Hand out', 'motion', 15, 'Hand steadiness', 'Sit down and hold the phone in one hand with your arm straight out in front of you.'],
    ['taps', 'Taps and reaction', 'touch', 0, 'Tapping speed and reaction time', 'Tap the two circles in turn as fast as you can for 10 seconds, then tap when the light turns green, five times.'],
    ['voice', 'Voice', 'mic', 0, 'Breath support and voice steadiness', 'Take a deep breath, then say "ahh" at a comfortable loudness for as long as you can.'],
    ['devices', 'Devices', 'bluetooth', 0, 'Blood pressure, oxygen, weight, temperature, HRV', 'Connect any standard Bluetooth health device you have. Skip if you have none.'],
    ['skin', 'Skin', 'camera', 0, 'Skin spots to track over time', 'Photograph a mole or spot with the back camera and answer five questions about it. Skip if you like.']
  ];
  // key: [name, unit, decimals]
  const R = { hr: ['Heart rate', 'bpm', 0], br: ['Breathing rate', '/min', 0], hrv: ['HRV (RMSSD)', 'ms', 0], sys: ['Blood pressure (top)', 'mmHg', 0], dia: ['Blood pressure (bottom)', 'mmHg', 0], spo2: ['Blood oxygen', '%', 0], temp: ['Temperature', '°C', 1], weight: ['Weight', 'kg', 1], sway: ['Body sway', 'cm/s²', 0], tremor: ['Hand tremor', 'mg', 0], tremorHz: ['Tremor rhythm', 'Hz', 1], taps: ['Finger taps in 10 s', 'taps', 0], rt: ['Reaction time', 'ms', 0], mpt: ['Steady "ahh"', 's', 1], voicecv: ['Voice steadiness (variation)', '%', 0] };
  // published adult resting ranges; readings without solid norms are compared with the member's own earlier scans
  function band(k, v) {
    if (v == null || !Number.isFinite(v)) return null;
    const B = { hr: [[50, 100], [40, 120]], br: [[12, 20], [10, 24]], spo2: [[95, 101], [92, 101]], sys: [[90, 120], [85, 140]], dia: [[60, 80], [55, 90]], temp: [[36.1, 37.3], [35.5, 38]], mpt: [[15, 99], [10, 99]] }[k];
    if (!B) return null;
    return v >= B[0][0] && v < B[0][1] ? 'good' : v >= B[1][0] && v < B[1][1] ? 'warn' : 'bad';
  }
  const REF = { hr: 'Resting adults usually 60–100 bpm; fit people can be lower.', br: '12–20 breaths a minute at rest.', spo2: '95% or more at sea level.', sys: 'Under 120/80 mmHg is the healthy range (ACC/AHA 2017).', dia: 'Under 80 mmHg.', temp: '36.1–37.2 °C.', mpt: 'Adults usually hold a steady "ahh" 15–25 seconds; under 10 seconds is short.', hrv: 'Compared with your own earlier readings.', sway: 'Lower is steadier; compared with your own earlier scans.', tremor: 'Everyone has a small, fast tremor; compared with your own earlier scans.', taps: 'Compared with your own earlier scans.', rt: 'Includes this screen\'s delay; compare with your own earlier scans.' };
  // [id, name, readings, what only a clinic can check, a Myo page for more]
  const SYSTEMS = [
    ['heart', 'Heart and circulation', ['hr', 'hrv', 'sys', 'dia', 'spo2'], 'Heart rhythm (ECG) and heart imaging need a clinic.', 'heart'],
    ['breath', 'Breathing', ['br', 'mpt', 'spo2'], 'Lung function (spirometry) needs a clinic.', 'lungs'],
    ['nerves', 'Brain and nerves', ['rt', 'taps', 'tremor', 'sway'], 'A neurological exam needs a clinician.', 'neuromotor'],
    ['muscle', 'Muscles and balance', ['sway', 'taps'], 'Strength tests are in Full body check.', 'bodycheck'],
    ['skin', 'Skin', ['spots'], 'A full skin check needs a dermatologist.', 'looks'],
    ['blood', 'Blood and metabolism', ['labs'], 'Needs a blood test.', 'record'],
    ['comp', 'Body composition', ['weight'], 'Body fat and muscle need a scale with body composition or a DEXA scan.', 'bodycomp'],
    ['temp', 'Temperature', ['temp'], '', null]
  ];
  const SRC = { camera: 'Camera', motion: 'Motion sensors', touch: 'Touch', mic: 'Microphone', bluetooth: 'Bluetooth', record: 'Your record', demo: 'Demo' };

  /* ── state ── */
  const LS = { tab: 'scan', step: 0, run: null, t0: 0, demo: false, got: {}, inputs: null, msg: '', spots: null, region: 'back', devBusy: '', saved: false };
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
  video.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; // kept in the page so browsers keep decoding frames; drawn onto the stage canvas
  const work = document.createElement('canvas'); work.width = 160; work.height = 120; const wg = work.getContext('2d', { willReadFrequently: true });
  let camStream = null, micStream = null, audio = null, demoTimer = null, rafId = 0, paintTimer = 0, motionOn = false, bleDevs = [];
  const F = { t: [], rgb: [], g: [], pos: [], lastCalc: 0, lastT: -1 }, M = { a: [] }, V = { rms: [], floor: null }, T = { taps: 0, last: '', t0: 0, rts: [], rtState: '', rtAt: 0 };
  const put = (k, v, src) => { if (v == null || !Number.isFinite(v)) return; LS.got[k] = { v: R[k] ? +v.toFixed(R[k][2]) : v, src: LS.demo ? 'demo' : src, at: Date.now() }; };

  /* ── inputs ── */
  async function detect() {
    const I = { camera: 'no', mic: 'no', motion: 'no', bluetooth: 'no', touch: 'no', record: 'no' };
    try { const ds = await navigator.mediaDevices.enumerateDevices(); if (ds.some((d) => d.kind === 'videoinput')) I.camera = 'yes'; if (ds.some((d) => d.kind === 'audioinput')) I.mic = 'yes'; } catch { /* none */ }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { I.camera = 'no'; I.mic = 'no'; }
    if (typeof DeviceMotionEvent !== 'undefined') I.motion = (typeof DeviceMotionEvent.requestPermission === 'function' || matchMedia('(pointer: coarse)').matches) ? 'yes' : 'maybe';
    if (navigator.bluetooth && navigator.bluetooth.requestDevice) I.bluetooth = 'yes';
    if (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) I.touch = 'yes'; else I.touch = 'mouse';
    const s = OS.state; if ((s.markers || []).some((m) => m.value != null) || (s.vitals && (s.vitals.rhr || s.vitals.bp))) I.record = 'yes';
    LS.inputs = I; if (OS.current === 'livescan' && !LS.run) OS.render();
  }
  function inputsStrip() {
    const I = LS.inputs || {}, L = [['camera', 'Camera'], ['mic', 'Microphone'], ['motion', 'Motion sensors'], ['bluetooth', 'Bluetooth'], ['touch', 'Touch'], ['record', 'Your record']];
    const lab = (k, v) => v === 'yes' ? pill('good', 'Found') : v === 'mouse' ? pill('muted', 'Mouse') : v === 'maybe' ? pill('muted', 'Needs a phone') : v ? pill('muted', 'Not here') : pill('muted', 'Checking');
    return `<div class="lsc-inputs">${L.map(([k, n]) => `<div class="lsc-in"><span>${n}</span>${lab(k, I[k])}</div>`).join('')}</div>`;
  }

  /* ── camera ── */
  async function openCam(facing) {
    stopCam();
    if (LS.demo) { camStream = demoStream(); } else camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    if (!video.isConnected) document.body.appendChild(video);
    video.srcObject = camStream; await video.play().catch(() => {});
  }
  function stopCam() { if (camStream) camStream.getTracks().forEach((t) => t.stop()); camStream = null; video.srcObject = null; if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  // demo: a synthetic face whose skin colour carries a 66 bpm pulse and 14 breaths a minute, run through the real pipeline
  function demoStream() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'), t0 = now();
    demoTimer = setInterval(() => {
      const t = now() - t0, p = Math.sin(2 * Math.PI * 1.1 * t) + 0.3 * Math.sin(4 * Math.PI * 1.1 * t + 0.7), b = Math.sin(2 * Math.PI * (14 / 60) * t), n = () => (Math.random() - 0.5) * 2;
      g.fillStyle = '#20262e'; g.fillRect(0, 0, 320, 240);
      g.fillStyle = `rgb(${Math.round(196 + 1.4 * p + 3 * b + n())},${Math.round(150 + 2.2 * p + 3 * b + n())},${Math.round(128 + 0.6 * p + 3 * b + n())})`;
      g.beginPath(); g.ellipse(160, 115, 62, 86, 0, 0, Math.PI * 2); g.fill();
    }, 1000 / 30);
    return c.captureStream(30);
  }
  const OV = { cx: 0.5, cy: 0.48, rx: 0.2, ry: 0.36 };
  const ROIS = [[-0.35, -0.62, 0.7, 0.2], [-0.6, 0.0, 0.35, 0.25], [0.25, 0.0, 0.35, 0.25]]; // forehead, cheeks: [dx, dy, w, h] in oval radii
  function faceFrame() {
    if (!video.videoWidth) return;
    const ct = video.currentTime; if (ct === F.lastT) return; F.lastT = ct;
    wg.drawImage(video, 0, 0, 160, 120);
    let r = 0, g = 0, b = 0, n = 0;
    ROIS.forEach(([dx, dy, w, h]) => { const x = (OV.cx + dx * OV.rx) * 160, y = (OV.cy + dy * OV.ry) * 120, d = wg.getImageData(x | 0, y | 0, Math.max(1, (w * OV.rx * 160) | 0), Math.max(1, (h * OV.ry * 120) | 0)).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } });
    if (!n) return; const t = now() - LS.t0, c = [r / n, g / n, b / n];
    F.t.push(t); F.rgb.push(c); F.g.push([t, c[1]]);
    while (F.t.length && F.t[0] < t - 30) { F.t.shift(); F.rgb.shift(); } while (F.g.length && F.g[0][0] < t - 40) F.g.shift();
    if (t - F.lastCalc > 1 && t - F.t[0] > 8 && OS.face) {
      F.lastCalc = t; const i0 = F.t.findIndex((x) => x >= t - 15), u = OS.face.resample(F.t.slice(i0), F.rgb.slice(i0), 30);
      if (u.length > 150) { const H = OS.face.pos(u, 30), p = OS.face.pulseRate(H, 30); F.pos = Array.from(H.slice(-240)); F.q = p.q; if (p.q >= 0.3) put('hr', p.bpm, 'camera'); }
      if (OS.stream && t > 20) { const brt = OS.stream.period(F.g, t, 20, 8, 2.4, 10); if (brt && brt.conf > 0.35) put('br', 60 / brt.sec, 'camera'); }
    }
  }

  /* ── motion sensors ── */
  function onMotion(e) {
    const a = e.acceleration && e.acceleration.x != null ? e.acceleration : e.accelerationIncludingGravity; if (!a || a.x == null) return;
    M.a.push([now() - LS.t0, a.x, a.y, a.z]); if (M.a.length > 6000) M.a.shift();
  }
  async function startMotion() {
    if (LS.demo) { const t0 = now(), tremor = LS.run === 'tremor'; demoTimer = setInterval(() => { const t = now() - t0, n = () => (Math.random() - 0.5); M.a.push([now() - LS.t0, 0.15 * Math.sin(2 * Math.PI * 0.4 * t) + 0.05 * n() + (tremor ? 0.06 * Math.sin(2 * Math.PI * 8.5 * t) : 0), 0.1 * Math.sin(2 * Math.PI * 0.3 * t) + 0.05 * n(), 0.04 * n()]); }, 20); return true; }
    if (typeof DeviceMotionEvent === 'undefined') return false;
    if (typeof DeviceMotionEvent.requestPermission === 'function') { try { if ((await DeviceMotionEvent.requestPermission()) !== 'granted') return false; } catch { return false; } }
    if (!motionOn) { window.addEventListener('devicemotion', onMotion); motionOn = true; } return true;
  }
  function stopMotion() { if (motionOn) { window.removeEventListener('devicemotion', onMotion); motionOn = false; } if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  function hp(sig, t, win) { return sig.map((v, i) => { let s = 0, n = 0; for (let j = i; j >= 0 && t[i] - t[j] <= win; j--) { s += sig[j]; n++; } return v - s / n; }); }
  function finishMotion(kind) {
    const A = M.a.filter((x) => x[0] > 2); if (A.length < 100) { LS.msg = 'No motion readings arrived. This station needs a phone with motion sensors.'; return; }
    const t = A.map((x) => x[0]), ax = [1, 2, 3].map((k) => A.map((x) => x[k]));
    if (kind === 'still') { const h = ax.map((s) => hp(s, t, 1)), mag = h[0].map((_, i) => Math.hypot(h[0][i], h[1][i], h[2][i])); put('sway', Math.sqrt(mean(mag.map((x) => x * x))) * 100, 'motion'); }
    else {
      const h = ax.map((s) => hp(s, t, 0.25)), mag = h[0].map((_, i) => Math.hypot(h[0][i], h[1][i], h[2][i])); put('tremor', Math.sqrt(mean(mag.map((x) => x * x))) / 0.00981, 'motion');
      const dom = h.map((s) => sd(s)).indexOf(Math.max(...h.map((s) => sd(s)))), arr = t.map((x, i) => [x, h[dom][i]]);
      const p = OS.stream ? OS.stream.period(arr, t[t.length - 1], Math.min(10, t[t.length - 1] - t[0] - 1), 60, 1 / 13, 1 / 3) : null; if (p && p.conf > 0.3) put('tremorHz', 1 / p.sec, 'motion');
    }
  }

  /* ── microphone ── */
  async function startMic() {
    V.rms = []; V.floor = null;
    if (LS.demo) { const t0 = now(); demoTimer = setInterval(() => { const t = now() - t0, on = t > 1.5 && t < 18.5; V.rms.push([t, on ? 0.12 + 0.012 * Math.sin(t * 9) + 0.004 * Math.random() : 0.004 + 0.002 * Math.random()]); if (t > 20) stopStep(true); }, 50); return true; }
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(micStream), an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize), t0 = now();
    audio = { ctx, timer: setInterval(() => { an.getFloatTimeDomainData(buf); let q = 0; for (let i = 0; i < buf.length; i++) q += buf[i] * buf[i]; V.rms.push([now() - t0, Math.sqrt(q / buf.length)]); if (now() - t0 > 45) stopStep(true); }, 50) };
    return true;
  }
  function stopMic() { if (audio) { clearInterval(audio.timer); audio.ctx.close().catch(() => {}); audio = null; } if (micStream) micStream.getTracks().forEach((t) => t.stop()); micStream = null; if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
  function finishVoice() {
    const X = V.rms; if (X.length < 30) return;
    const floor = mean(X.filter((x) => x[0] < 1).map((x) => x[1])) || 0.003, thr = Math.max(floor * 4, 0.01);
    let best = [0, 0, 0], st = null, lastOn = null;
    X.forEach(([t, v], i) => { if (v > thr) { if (st == null) st = i; lastOn = i; } else if (st != null && t - X[lastOn][0] > 0.15) { const d = X[lastOn][0] - X[st][0]; if (d > best[0]) best = [d, st, lastOn]; st = null; } });
    if (st != null) { const d = X[lastOn][0] - X[st][0]; if (d > best[0]) best = [d, st, lastOn]; }
    if (best[0] < 1) { LS.msg = 'Myo didn\'t hear a steady "ahh". Try again a little louder, or somewhere quieter.'; return; }
    put('mpt', best[0], 'mic'); const run = X.slice(best[1], best[2] + 1).map((x) => x[1]); put('voicecv', (sd(run) / (mean(run) || 1)) * 100, 'mic');
  }

  /* ── taps and reaction ── */
  function tap(side) {
    if (T.rtState) return reactTap();
    if (!T.t0) { T.t0 = now(); T.taps = 0; setTimeout(() => { if (LS.run !== 'taps') return; put('taps', T.taps, 'touch'); T.t0 = 0; T.rtState = 'wait'; T.rts = []; armReact(); paint(); }, 10000); }
    if (side !== T.last) { T.taps++; T.last = side; } paint();
  }
  function armReact() { T.rtState = 'wait'; const d = 1500 + Math.random() * 2500; T.rtTimer = setTimeout(() => { T.rtState = 'go'; T.rtAt = performance.now(); paint(); if (LS.demo) setTimeout(reactTap, 260 + Math.random() * 60); }, d); }
  function reactTap() {
    if (T.rtState === 'wait') { clearTimeout(T.rtTimer); LS.msg = 'Too early: wait for green.'; armReact(); paint(); return; }
    if (T.rtState !== 'go') return;
    T.rts.push(performance.now() - T.rtAt); LS.msg = '';
    if (T.rts.length >= 5) { const s = T.rts.slice().sort((a, b) => a - b); put('rt', s[2], 'touch'); T.rtState = ''; stopStep(true); return; }
    armReact(); paint();
  }

  /* ── Bluetooth devices ── */
  const DEV = { hr: ['Heart-rate strap', 'heart_rate', 'heart_rate_measurement'], bp: ['Blood-pressure cuff', 'blood_pressure', 'blood_pressure_measurement'], plx: ['Pulse oximeter', 0x1822, 0x2a5f], scale: ['Scale', 'weight_scale', 'weight_measurement'], temp: ['Thermometer', 'health_thermometer', 'temperature_measurement'] };
  const RR = [];
  function onValue(k, dv) {
    const C = OS.connect;
    if (k === 'hr') { const x = C.parseHR(dv); put('hr', x.hr, 'bluetooth'); RR.push(...x.rr); if (RR.length > 30) put('hrv', C.rmssd(RR.slice(-120)), 'bluetooth'); }
    if (k === 'bp') { const x = C.parseBP(dv); put('sys', x.sys, 'bluetooth'); put('dia', x.dia, 'bluetooth'); if (x.pulse) put('hr', x.pulse, 'bluetooth'); }
    if (k === 'plx') { const x = C.parsePLX(dv); put('spo2', x.spo2, 'bluetooth'); if (x.pulse) put('hr', x.pulse, 'bluetooth'); }
    if (k === 'scale') { const x = C.parseWeight(dv); put('weight', x.kg, 'bluetooth'); }
    if (k === 'temp') { const x = C.parseTemp(dv); put('temp', x.c, 'bluetooth'); }
    paint();
  }
  async function connectDev(k) {
    const [name, svc, chr] = DEV[k]; LS.devBusy = name; paint();
    try {
      if (LS.demo) { const fake = { hr: () => { put('hr', 64, 'bluetooth'); put('hrv', 48, 'bluetooth'); }, bp: () => { put('sys', 118, 'bluetooth'); put('dia', 76, 'bluetooth'); }, plx: () => put('spo2', 98, 'bluetooth'), scale: () => put('weight', 72.4, 'bluetooth'), temp: () => put('temp', 36.7, 'bluetooth') }; fake[k](); }
      else {
        const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [svc] }] }), gatt = await dev.gatt.connect(), s = await gatt.getPrimaryService(svc);
        let c; try { c = await s.getCharacteristic(chr); } catch { if (k === 'plx') c = await s.getCharacteristic(0x2a5e); else throw new Error('That device doesn\'t send this reading.'); }
        c.addEventListener('characteristicvaluechanged', (e) => onValue(k, e.target.value)); await c.startNotifications(); bleDevs.push(dev);
        LS.msg = `${name} connected. Take a reading on the device.`;
      }
    } catch (e) { if (!/cancel/i.test(String(e && e.message))) LS.msg = `Couldn't connect: ${String((e && e.message) || e)}`; }
    LS.devBusy = ''; paint();
  }
  function dropDevs() { bleDevs.forEach((d) => { try { d.gatt.disconnect(); } catch { /* gone */ } }); bleDevs = []; }

  /* ── skin spots (photos stay on this device) ── */
  const REGIONS = [['face', 'Face and scalp'], ['neck', 'Neck'], ['chest', 'Chest and belly'], ['back', 'Back'], ['arms', 'Arms and hands'], ['legs', 'Legs and feet']];
  const ABCDE = [['a', 'One half looks different from the other'], ['b', 'The edge is ragged or blurred'], ['c', 'It has more than one colour'], ['d', 'It is wider than 6 mm (a pencil eraser)'], ['e', 'It has changed in size, shape, colour, or itches or bleeds']];
  function db() { return new Promise((res, rej) => { let r; try { r = indexedDB.open('myo-skin', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('spots', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function spots() { try { const d = await db(); return await new Promise((res) => { const q = d.transaction('spots').objectStore('spots').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); } catch { return []; } }
  async function saveSpot(rec) { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction('spots', 'readwrite'); tx.objectStore('spots').put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  async function delSpot(id) { const d = await db(); await new Promise((res) => { const tx = d.transaction('spots', 'readwrite'); tx.objectStore('spots').delete(id); tx.oncomplete = res; tx.onerror = res; }); }
  async function refreshSpots() { LS.spots = await spots(); if (OS.current === 'livescan' && !LS.run) OS.render(); else paint(); }

  /* ── running a station ── */
  async function startStep() {
    const [id, , input, secs] = STEPS[LS.step]; LS.msg = ''; LS.saved = false;
    try {
      if (input === 'camera' && id === 'face') { F.t = []; F.rgb = []; F.g = []; F.pos = []; F.lastCalc = 0; F.q = 0; await openCam('user'); }
      if (id === 'skin') await openCam('environment');
      if (input === 'motion') { M.a = []; if (!(await startMotion())) { LS.msg = 'Motion sensors aren\'t available here. Open Myo on a phone for this station, or skip it.'; OS.render(); return; } }
      if (input === 'mic') await startMic();
      if (id === 'taps') { T.t0 = 0; T.taps = 0; T.last = ''; T.rtState = ''; T.rts = []; if (LS.demo) { put('taps', 61, 'touch'); T.rtState = 'wait'; armReact(); } }
    } catch (e) { LS.msg = /denied|NotAllowed/i.test(String(e && (e.name + e.message))) ? 'Myo needs permission for this input. Allow it in your browser, or skip this station.' : `This input didn't start: ${String((e && e.message) || e)}`; stopAll(); OS.render(); return; }
    LS.run = id; LS.t0 = now(); OS.render();
    if (secs) LS.timer = setTimeout(() => stopStep(true), secs * 1000);
  }
  function stopStep(done) {
    const id = LS.run; if (!id) return; clearTimeout(LS.timer);
    if (id === 'still' || id === 'tremor') { stopMotion(); if (done) finishMotion(id); }
    if (id === 'voice') { stopMic(); finishVoice(); }
    if (id === 'face' || id === 'skin') stopCam();
    if (id === 'taps') { clearTimeout(T.rtTimer); T.rtState = ''; }
    LS.run = null; if (done && LS.step < STEPS.length - 1 && id !== 'skin' && id !== 'devices') LS.step++;
    if (OS.current === 'livescan') OS.render();
  }
  function stopAll() { clearTimeout(LS.timer); stopCam(); stopMotion(); stopMic(); clearTimeout(T.rtTimer); LS.run = null; }
  window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'livescan') { stopAll(); dropDevs(); cancelAnimationFrame(rafId); clearInterval(paintTimer); } });

  /* ── safety: one plain note on every scan, never triggered by a value (launch plan item r0c) ── */

  /* ── values for the systems panel: this scan first, then the record ── */
  function valueOf(s, k) {
    if (LS.got[k]) return { ...LS.got[k], now: true };
    const v = s.vitals || {}, bp = v.bp || {};
    const rec = { hr: v.rhr, hrv: v.hrv, sys: bp.sys, dia: bp.dia, weight: s.profile && !s.profile.unset ? s.profile.weightKg : null }[k];
    if (rec != null) return { v: rec, src: 'record' };
    const last = (s.livescan && s.livescan.scans || []).slice(-1)[0]; if (last && last.r[k]) return { v: last.r[k].v, src: 'record', d: last.d };
    return null;
  }
  function labsLine(s) { const L = (s.markers || []).filter((m) => m.value != null && Number.isFinite(+m.value)); if (!L.length) return null; const out = L.filter((m) => m.normal && ((m.normal[0] != null && m.value < m.normal[0]) || (m.normal[1] != null && m.value > m.normal[1]))).length; return { n: L.length, out, date: s.labsDate }; }
  function systemsPanel(s) {
    return `<div class="lsc-sys">${SYSTEMS.map(([id, name, keys, clinic, page]) => {
      const rows = keys.map((k) => {
        if (k === 'labs') { const L = labsLine(s); return L ? `<li><span>Blood results on file</span><b>${L.n - L.out} of ${L.n} in range</b><i class="lsc-dot ${L.out ? 'warn' : 'good'}"></i><em>${SRC.record}</em></li>` : `<li class="muted"><span>Blood results</span><b>None yet</b><i class="lsc-dot"></i><em>Needs a test</em></li>`; }
        if (k === 'spots') { const n = LS.spots ? LS.spots.length : 0, ch = LS.spots ? LS.spots.filter((x) => x.abcde && x.abcde.e).length : 0; return `<li class="${n ? '' : 'muted'}"><span>Skin spots tracked</span><b>${n}</b><i class="lsc-dot ${ch ? 'warn' : n ? 'good' : ''}"></i><em>${ch ? `${ch} changed` : SRC.camera}</em></li>`; }
        const x = valueOf(s, k), st = x ? band(k, +x.v) : null;
        return `<li class="${x ? '' : 'muted'}"><span>${esc(R[k][0])}</span><b>${x ? `${esc(String(x.v))} ${esc(R[k][1])}` : '—'}</b><i class="lsc-dot ${st || ''}"></i><em>${x ? esc(x.now ? SRC[x.src] + ' · now' : SRC.record) : 'Not measured'}</em></li>`;
      });
      const have = keys.filter((k) => k === 'labs' ? labsLine(s) : k === 'spots' ? LS.spots && LS.spots.length : valueOf(s, k)).length;
      return `<section class="lsc-sys-c"><div class="row lsc-sys-h"><h4>${esc(name)}</h4><span class="small muted">${have} of ${keys.length}</span></div><ul>${rows.join('')}</ul>${clinic ? `<p class="small muted">${esc(clinic)}${page && OS.views[page] ? ` <a href="#${page}">More</a>` : ''}</p>` : ''}</section>`;
    }).join('')}</div>`;
  }

  /* ── live painting (the page isn't re-rendered while a station runs) ── */
  function paint() {
    const root = document.getElementById('lsc-live'); if (!root) return;
    const id = LS.run, el = (q) => root.querySelector(q), t = id ? now() - LS.t0 : 0, secs = id ? STEPS.find((x) => x[0] === id)[3] : 0;
    const hud = el('#lsc-hud'); if (hud) {
      const g = (k) => LS.got[k] ? `${LS.got[k].v}` : '—';
      hud.innerHTML = id === 'face' ? `<div><b>${g('hr')}</b><span>bpm</span></div><div><b>${g('br')}</b><span>breaths/min</span></div><div><b>${F.q ? Math.round(clamp(F.q / 0.6, 0, 1) * 100) : 0}%</b><span>signal</span></div>`
        : id === 'taps' ? (T.rtState ? `<div><b>${T.rts.length}/5</b><span>reactions</span></div>` : `<div><b>${T.taps}</b><span>taps</span></div><div><b>${T.t0 ? Math.max(0, 10 - (now() - T.t0)).toFixed(0) : 10}</b><span>seconds</span></div>`)
        : id === 'voice' ? `<div><b>${V.rms.length ? (V.rms[V.rms.length - 1][1] * 100).toFixed(0) : 0}</b><span>loudness</span></div><div><b>${t.toFixed(0)}</b><span>seconds</span></div>`
        : (id === 'still' || id === 'tremor') ? `<div><b>${M.a.length}</b><span>readings</span></div><div><b>${Math.max(0, secs - t).toFixed(0)}</b><span>seconds left</span></div>` : '';
    }
    const bar = el('#lsc-bar'); if (bar) bar.style.width = secs ? `${clamp((t / secs) * 100, 0, 100)}%` : '0%';
    const sys = document.getElementById('lsc-systems'); if (sys) sys.innerHTML = systemsPanel(OS.state);
    const m = el('#lsc-msg'); if (m) m.textContent = LS.msg || LS.devBusy;
    const tp = root.querySelector('.lsc-react'); if (tp) { tp.className = `lsc-react ${T.rtState || 'idle'}`; tp.textContent = T.rtState === 'go' ? 'Tap now' : T.rtState === 'wait' ? 'Wait for green…' : 'Reaction test starts after the taps'; }
  }
  function draw() {
    const cv = document.getElementById('lsc-stage'), wv = document.getElementById('lsc-wave'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, id = LS.run;
    if (id === 'face') faceFrame();
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, W, H);
    if ((id === 'face' || id === 'skin') && video.videoWidth) { g.save(); if (id === 'face') { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(video, 0, 0, W, H); g.restore(); }
    if (id === 'face') {
      g.strokeStyle = F.q >= 0.3 ? 'rgba(52,211,153,.95)' : 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(OV.cx * W, OV.cy * H, OV.rx * W, OV.ry * H, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(96,165,250,.8)'; g.lineWidth = 1.5; ROIS.forEach(([dx, dy, w, h]) => g.strokeRect((OV.cx + dx * OV.rx) * W, (OV.cy + dy * OV.ry) * H, w * OV.rx * W, h * OV.ry * H));
    } else if (id === 'skin') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H / 2, Math.min(W, H) * 0.18, 0, Math.PI * 2); g.stroke(); }
    else if (!id) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(LS.step < STEPS.length ? `Next: ${STEPS[LS.step][1]}` : 'Scan complete', W / 2, H / 2); }
    else { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(STEPS.find((x) => x[0] === id)[1], W / 2, 28); }
    if (wv) {
      const w = wv.getContext('2d'), WW = wv.width, HH = wv.height; w.clearRect(0, 0, WW, HH); w.strokeStyle = getComputedStyle(wv).color || '#3b82f6'; w.lineWidth = 2; w.beginPath();
      let ys = id === 'face' ? F.pos : (id === 'still' || id === 'tremor') ? M.a.slice(-300).map((x) => Math.hypot(x[1], x[2], x[3])) : id === 'voice' ? V.rms.slice(-160).map((x) => x[1]) : [];
      if (ys.length > 2) { const lo = Math.min(...ys), hi = Math.max(...ys), sp = hi - lo || 1; ys.forEach((y, i) => { const X = (i / (ys.length - 1)) * WW, Y = HH - 4 - ((y - lo) / sp) * (HH - 8); if (i) w.lineTo(X, Y); else w.moveTo(X, Y); }); w.stroke(); }
    }
    rafId = requestAnimationFrame(draw);
  }

  /* ── save ── */
  function saveScan() {
    if (LS.demo) { OS.toast('Demo readings are never saved'); return; }
    const r = {}; Object.entries(LS.got).forEach(([k, x]) => { if (x.src !== 'demo') r[k] = { v: x.v, src: x.src }; });
    if (!Object.keys(r).length) { OS.toast('Nothing measured yet'); return; }
    OS.update((s) => { s.livescan = s.livescan || { scans: [] }; s.livescan.scans = (s.livescan.scans || []).concat([{ d: dayKey(), at: new Date().toISOString(), r }]).slice(-100); }, { keepSample: true, render: false });
    // readings from real health devices also go into vitals, like any Bluetooth reading
    const VMAP = { sys: ['sys', 'mmHg'], dia: ['dia', 'mmHg'], spo2: ['spo2', '%'], weight: ['weight', 'kg'], temp: ['temp', '°C'] }, at = new Date().toISOString();
    const items = Object.entries(r).filter(([k, x]) => VMAP[k] && x.src === 'bluetooth').map(([k, x]) => ({ kind: 'observation', vital: VMAP[k][0], value: x.v, unit: VMAP[k][1], at, d: dayKey(), src: 'Live body scan' }));
    if (items.length && OS.connect) OS.connect.applyItems(items, 'Live body scan');
    LS.saved = true; OS.toast('Saved this scan\'s numbers'); OS.render();
  }

  /* ── page ── */
  const alertsHtml = () => OS.safetyNote('lsc-safety');
  function stationBody() {
    const [id, name, input, secs, reads, how] = STEPS[LS.step] || [], run = LS.run;
    if (!id) return '';
    const need = { camera: 'camera', motion: 'motion', touch: 'touch', mic: 'mic', bluetooth: 'bluetooth' }[input], has = LS.demo || !LS.inputs || LS.inputs[need] === 'yes' || (need === 'touch' && LS.inputs.touch === 'mouse') || (need === 'motion' && LS.inputs.motion === 'maybe');
    let extra = '';
    if (id === 'taps' && run) extra = `<div class="lsc-taps"><button class="lsc-tap" data-act="lsc-tap" data-s="l">Left</button><button class="lsc-tap" data-act="lsc-tap" data-s="r">Right</button></div><button class="lsc-react idle" data-act="lsc-react">Reaction test starts after the taps</button>`;
    if (id === 'devices') extra = `<div class="lsc-devs">${Object.entries(DEV).map(([k, [n]]) => `<button class="btn ghost" data-act="lsc-dev" data-k="${k}" ${!LS.demo && !(LS.inputs && LS.inputs.bluetooth === 'yes') ? 'disabled' : ''}>${icon('link')} ${esc(n)}</button>`).join('')}</div>${!LS.demo && !(LS.inputs && LS.inputs.bluetooth === 'yes') ? '<p class="small muted">This browser has no Bluetooth. Chrome on Android, Windows or Mac supports it.</p>' : ''}`;
    if (id === 'skin' && run) extra = `<form class="lsc-skin" data-submit="lsc-shot"><label class="field">Where on your body<select name="region">${REGIONS.map(([k, l]) => `<option value="${k}" ${LS.region === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="field">Label (optional)<input name="label" maxlength="40" placeholder="e.g. left shoulder blade"></label><label class="field">Width in mm (optional)<input name="mm" type="number" min="0" max="100" step="0.5"></label><fieldset class="lsc-abcde"><legend class="small">Tick what's true (Myo doesn't judge the photo):</legend>${ABCDE.map(([k, l]) => `<label><input type="checkbox" name="${k}"> ${esc(l)}</label>`).join('')}</fieldset><button class="btn primary" type="submit">${icon('check')} Take photo and save</button></form>`;
    const btns = run ? `<button class="btn" data-act="lsc-stop">${id === 'skin' ? 'Close camera' : id === 'voice' ? 'Stop' : 'Stop'}</button>`
      : `${id === 'devices' ? '' : `<button class="btn primary" data-act="lsc-start" ${has ? '' : 'disabled'}>${icon('play')} ${id === 'skin' ? 'Open camera' : 'Start'}</button>`}<button class="btn ghost" data-act="lsc-skip">${LS.step >= STEPS.length - 1 ? 'Finish' : id === 'devices' ? 'Next' : 'Skip'}</button>`;
    return `<div class="lsc-step"><div class="row lsc-step-h"><b>${LS.step + 1}. ${esc(name)}</b><span class="small muted">${esc(SRC[input])}${secs ? ` · ${secs} s` : ''}</span></div>
      <p class="small"><b>Reads:</b> ${esc(reads)}</p><p class="small">${esc(how)}</p>${has ? '' : `<p class="small muted">${esc(SRC[input])} isn't available on this device. Skip this station, or open Myo on a phone.</p>`}
      ${extra}<div class="lsc-prog"><div id="lsc-bar"></div></div><div class="row">${btns}</div><p class="small lsc-msg" id="lsc-msg">${esc(LS.msg)}</p></div>`;
  }
  function scanTab(s) {
    const done = Object.keys(LS.got).length;
    return `${inputsStrip()}<div id="lsc-alerts">${alertsHtml()}</div>
      <div class="lsc-grid" id="lsc-live">
        <section class="card lsc-main"><div class="lsc-stagewrap"><canvas id="lsc-stage" width="480" height="360" aria-label="Live camera and signal view"></canvas><div class="lsc-hud" id="lsc-hud"></div></div>
          <canvas id="lsc-wave" class="lsc-wave" width="480" height="70" aria-label="Live signal trace"></canvas>
          <ol class="lsc-steps">${STEPS.map(([id, n], i) => `<li class="${i === LS.step ? 'on' : ''}"><button data-act="lsc-goto" data-i="${i}" ${LS.run ? 'disabled' : ''}>${esc(n)}</button></li>`).join('')}</ol>
          ${stationBody()}
          <div class="row lsc-foot"><label class="small"><input type="checkbox" data-change="lsc-demo" ${LS.demo ? 'checked' : ''} ${LS.run ? 'disabled' : ''}> Demo signal (never saved)</label>
            <button class="btn primary" data-act="lsc-save" ${done && !LS.run && !LS.demo ? '' : 'disabled'}>${icon('check')} Save this scan</button>${LS.saved ? pill('good', 'Saved') : ''}</div></section>
        <section class="card lsc-side"><h3>Body systems</h3><p class="small muted">Fills in live. Green, amber and red compare with published adult ranges; other readings are compared with your earlier scans.</p><div id="lsc-systems">${systemsPanel(s)}</div></section>
      </div>
      <section class="card"><h3>What this scan can't do</h3><ul class="small"><li>No phone can read every function of the body. The panel shows what this device can read, what comes from your record, and what only a clinic can check.</li><li>Camera and motion readings are wellness estimates, not diagnoses. Myo doesn't detect heart rhythm problems and never judges a skin spot: see a doctor about anything new or changing.</li><li>Video and sound are processed in memory and never stored or sent. Skin photos stay on this device. Numbers are saved only when you press Save.</li></ul></section>`;
  }
  function historyTab(s) {
    const S = (s.livescan && s.livescan.scans) || [];
    if (!S.length) return `<section class="card"><p>No saved scans yet. Run a scan and press Save to start your history.</p></section>`;
    const keys = Object.keys(R).filter((k) => S.some((x) => x.r[k]));
    const spark = (k) => { const pts = S.filter((x) => x.r[k]).map((x) => +x.r[k].v); if (pts.length < 2) return ''; const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1; return `<svg class="lsc-spark" viewBox="0 0 100 24" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${22 - ((v - lo) / sp) * 20}`).join(' ')}"/></svg>`; };
    return `<section class="card"><h3>Your scans</h3><p class="small muted">${S.length} saved, last on ${esc(S[S.length - 1].d)}. Change over time says more than any single reading.</p>
      <table class="lsc-hist"><thead><tr><th>Reading</th><th>Last</th><th>Before</th><th>Trend</th><th>Reference</th></tr></thead><tbody>${keys.map((k) => { const L = S.filter((x) => x.r[k]), a = L[L.length - 1], b = L[L.length - 2]; return `<tr><td>${esc(R[k][0])}</td><td>${esc(String(a.r[k].v))} ${esc(R[k][1])}</td><td>${b ? `${esc(String(b.r[k].v))}` : '—'}</td><td>${spark(k)}</td><td class="small">${esc(REF[k] || '')}</td></tr>`; }).join('')}</tbody></table></section>`;
  }
  function skinTab() {
    const L = LS.spots; if (L == null) { refreshSpots(); return '<section class="card"><p>Loading your skin spots…</p></section>'; }
    const byKey = {}; L.forEach((x) => { const k = x.region + '|' + (x.label || ''); (byKey[k] = byKey[k] || []).push(x); });
    const groups = Object.values(byKey).map((g) => g.sort((a, b) => a.at - b.at));
    return `<section class="card"><h3>Skin spots</h3><p class="small">Photos are kept only on this device so you can compare the same spot over time. Myo doesn't assess them. See a dermatologist about any spot that is new after 30, changing, bleeding, itchy, or different from your other moles.</p>
      ${groups.length ? `<div class="lsc-spots">${groups.map((g) => { const a = g[g.length - 1], b = g.length > 1 ? g[g.length - 2] : null, reg = (REGIONS.find((r) => r[0] === a.region) || [0, a.region])[1], yes = ABCDE.filter(([k]) => a.abcde && a.abcde[k]).map(([k]) => k.toUpperCase()); return `<div class="lsc-spot"><div class="lsc-pair">${b ? `<figure><img src="${esc(b.img)}" alt="Earlier photo"><figcaption>${esc(b.d)}</figcaption></figure>` : ''}<figure><img src="${esc(a.img)}" alt="Latest photo"><figcaption>${esc(a.d)}</figcaption></figure></div><p class="small"><b>${esc(reg)}${a.label ? ` · ${esc(a.label)}` : ''}</b>${a.mm ? ` · ${esc(String(a.mm))} mm` : ''} · ${g.length} photo${g.length > 1 ? 's' : ''}</p>${yes.length ? `<p class="small">${pill(a.abcde.e ? 'warn' : 'muted', 'You ticked ' + yes.join(', '))}${a.abcde.e ? ' A changing spot is worth showing a dermatologist soon.' : ''}</p>` : ''}<button class="btn ghost small" data-act="lsc-del" data-id="${esc(a.id)}">Delete latest photo</button></div>`; }).join('')}</div>` : '<p class="small muted">No spots yet. Use the Skin station on the Scan tab.</p>'}</section>`;
  }
  OS.register('livescan', {
    title: 'Live body scan', icon: 'bodyscan',
    render(s) {
      if (!LS.inputs) setTimeout(detect, 0);
      if (LS.spots == null) setTimeout(refreshSpots, 0);
      const TABS = [['scan', 'Scan'], ['history', 'History'], ['skin', 'Skin spots']];
      const body = { scan: scanTab, history: historyTab, skin: skinTab }[LS.tab](s);
      return `${OS.ui.head('Every input, read live', 'Live body scan', 'Myo opens every input this device has (camera, microphone, motion sensors, Bluetooth health devices, touch and your record) and reads your body\'s systems live, one station at a time.')}
        <div class="lsc"><div class="seg kt-tabs" role="tablist" aria-label="Live body scan">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${LS.tab === k}" data-act="lsc-tab" data-t="${k}" ${LS.run ? 'disabled' : ''}>${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount() { cancelAnimationFrame(rafId); clearInterval(paintTimer); if (LS.tab === 'scan') { rafId = requestAnimationFrame(draw); paintTimer = setInterval(paint, 250); paint(); } }
  });
  OS.act('lsc-tab', (el) => { if (LS.run) return; LS.tab = ['scan', 'history', 'skin'].includes(el.dataset.t) ? el.dataset.t : 'scan'; OS.render(); });
  OS.act('lsc-start', () => startStep());
  OS.act('lsc-stop', () => stopStep(LS.run === 'voice' || LS.run === 'taps'));
  OS.act('lsc-skip', () => { if (LS.run) return; if (LS.step < STEPS.length - 1) LS.step++; else LS.step = STEPS.length - 1; LS.msg = ''; OS.render(); });
  OS.act('lsc-goto', (el) => { if (LS.run) return; LS.step = clamp(+el.dataset.i || 0, 0, STEPS.length - 1); LS.msg = ''; OS.render(); });
  OS.act('lsc-tap', (el) => tap(el.dataset.s));
  OS.act('lsc-react', () => reactTap());
  OS.act('lsc-dev', (el) => connectDev(el.dataset.k));
  OS.change('lsc-demo', (el) => { LS.demo = el.checked; LS.got = {}; LS.saved = false; OS.render(); });
  OS.act('lsc-save', saveScan);
  OS.act('lsc-del', async (el) => { await delSpot(el.dataset.id); refreshSpots(); });
  OS.act('lsc-shot', async (form) => {
    if (!video.videoWidth) { LS.msg = 'The camera isn\'t ready yet.'; paint(); return; }
    const c = document.createElement('canvas'), k = Math.min(1, 640 / video.videoWidth); c.width = Math.round(video.videoWidth * k); c.height = Math.round(video.videoHeight * k); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    const abcde = Object.fromEntries(ABCDE.map(([q]) => [q, !!(form[q] && form[q].checked)])), mm = parseFloat(form.mm.value);
    LS.region = form.region.value;
    try { await saveSpot({ id: 'sp' + Date.now().toString(36), at: Date.now(), d: dayKey(), region: form.region.value, label: form.label.value.trim().slice(0, 40), mm: Number.isFinite(mm) ? mm : null, abcde, img: c.toDataURL('image/jpeg', 0.85), demo: LS.demo }); LS.msg = abcde.e ? 'Saved. A changing spot is worth showing a dermatologist soon.' : 'Saved on this device.'; await refreshSpots(); }
    catch (e) { LS.msg = 'Couldn\'t save the photo on this device.'; paint(); }
  });

  OS.livescan = {
    STEPS, R, SYSTEMS, band, valueOf, put, state: LS, finishVoice, finishMotion, V, M, F, T,
    // numbers only, for Myo AI and the engines: the last saved scan and how many skin spots are tracked (never photos)
    summary(s) { const S = (s.livescan && s.livescan.scans) || [], L = S[S.length - 1]; return L ? { lastScan: L.d, scans: S.length, readings: Object.fromEntries(Object.entries(L.r).map(([k, x]) => [k, x.v])), skinSpotsTracked: LS.spots ? LS.spots.filter((x) => !x.demo).length : null } : null; },
    status(s) { const S = (s.livescan && s.livescan.scans) || [], L = S[S.length - 1]; return L ? [`Last scan ${L.d}`, 'good'] : ['Camera, sensors and devices, live', 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MICROSOFT 365 FILES: your data out to Excel, Word, PowerPoint and Outlook, and results, appointments and contacts back in ═══
   Export · Excel workbook (.xlsx): lab results with every date, vitals, training, sleep, meals, health history, appointments, care team
          · Word document (.docx): an editable health summary to take to a clinician
          · PowerPoint (.pptx): the same summary as six slides
          · Outlook: what's coming up as a calendar file (.ics); the care team as contacts (.vcf, plus Outlook's own .csv)
   Import · Excel (.xlsx) or CSV: lab results and vital signs, one row per result (date, test, value, unit) or one column per measure
          · Word (.docx): results typed or pasted into a document or its tables
          · Outlook calendar (.ics) → appointments in Care; contacts (.vcf or Outlook .csv) → the care team
   Every file is built and read on this device; nothing is uploaded. Office files are zip archives of XML: Myo writes them itself
   (stored entries, no outside library) and reads them with the browser's DecompressionStream. Results go through the same
   matching, unit and plausibility checks as the Health record import. Mind data, genetic data and brain recordings are never
   exported. Direct OneDrive and Outlook sync (Microsoft Graph) needs Myo registered in Microsoft Entra first and isn't built. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-office';
  const O = { tab: 'export', imp: null, busy: '' };
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const log = (k, n) => { const d = read(); d.log = (Array.isArray(d.log) ? d.log : []).concat([{ at: new Date().toISOString(), k, n }]).slice(-60); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const rerender = () => { if (OS.current === 'office') OS.render(); };
  const dash = (x) => (x == null || x === '' ? '—' : String(x));

  /* ── zip: write (stored) and read (stored or deflated) ── */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    const now = new Date(), tm = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff, dt = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    files.forEach(([name, data]) => {
      const nb = enc.encode(name), db = typeof data === 'string' ? enc.encode(data) : data, c = crc32(db);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, c, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, db);
      const e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true);
      e.setUint32(16, c, true); e.setUint32(20, db.length, true); e.setUint32(24, db.length, true); e.setUint16(28, nb.length, true); e.setUint32(42, off, true);
      cen.push(new Uint8Array(e.buffer), nb);
      off += 30 + nb.length + db.length;
    });
    const cl = cen.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cl, true); end.setUint32(16, off, true);
    const all = [...parts, ...cen, new Uint8Array(end.buffer)], out = new Uint8Array(all.reduce((a, b) => a + b.length, 0));
    let p = 0; all.forEach((b) => { out.set(b, p); p += b.length; });
    return out;
  }
  function unzip(b) {
    if (b[0] === 0xd0 && b[1] === 0xcf) throw new Error('That file is password-protected or in the old Office format (.xls or .doc). Save it as .xlsx or .docx without a password, then try again.');
    if (b[0] !== 0x50 || b[1] !== 0x4b) throw new Error('That isn’t an Office file Myo can read.');
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 65558); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('That file looks damaged.');
    const n = dv.getUint16(e + 10, true), ent = {}; let p = dv.getUint32(e + 16, true);
    for (let k = 0; k < n && p + 46 <= b.length && dv.getUint32(p, true) === 0x02014b50; k++) {
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      ent[new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl))] = { flag: dv.getUint16(p + 8, true), method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), at: dv.getUint32(p + 42, true) };
      p += 46 + nl + xl + cl;
    }
    async function text(name) {
      const f = ent[name]; if (!f) return null;
      if (f.flag & 1) throw new Error('That file is password-protected. Save a copy without a password, then try again.');
      if (dv.getUint32(f.at, true) !== 0x04034b50) throw new Error('That file looks damaged.');
      const s0 = f.at + 30 + dv.getUint16(f.at + 26, true) + dv.getUint16(f.at + 28, true), data = b.subarray(s0, s0 + f.size);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (f.method !== 8) throw new Error('That file uses a compression Myo can’t read.');
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser can’t open Office files. Save the file as CSV, or update the browser.');
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    return { names: Object.keys(ent), text };
  }

  /* ── Office Open XML: shared parts ── */
  const X = (v) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n';
  const NR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const NA = 'http://schemas.openxmlformats.org/drawingml/2006/main', NP = 'http://schemas.openxmlformats.org/presentationml/2006/main';
  const CTP = 'application/vnd.openxmlformats-officedocument.';
  const rels = (L) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${L.map(([id, t, target]) => `<Relationship Id="${id}" Type="${t.includes('/') ? t : `${NR}/${t}`}" Target="${target}"/>`).join('')}</Relationships>`;
  const CORE_REL = 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties';
  const types = (over) => `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${over.map(([p, t]) => `<Override PartName="${p}" ContentType="${CTP}${t}"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
  function core(title) {
    const t = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    return `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(title)}</dc:title><dc:creator>Myo</dc:creator><cp:lastModifiedBy>Myo</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${t}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${t}</dcterms:modified></cp:coreProperties>`;
  }

  /* ── Excel ── sheets: [{ name, cols: [{ h, w, t: 's'|'n'|'d'|'dt'|'w' }], rows: [[…]] }] */
  const colName = (i) => { let s = ''; i += 1; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const serial = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(iso || '')); return m ? (Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) - Date.UTC(1899, 11, 30)) / 864e5 : null; };
  function xlsx(sheets, title) {
    const used = new Set();
    const S = sheets.map((sh) => { const b = String(sh.name).replace(/[[\]:*?/\\]/g, ' ').slice(0, 31).trim() || 'Sheet'; let nm = b, i = 2; while (used.has(nm.toLowerCase())) nm = `${b.slice(0, 27)} ${i++}`; used.add(nm.toLowerCase()); return { ...sh, name: nm }; });
    const str = (ref, v, s) => `<c r="${ref}" t="inlineStr"${s ? ` s="${s}"` : ''}><is><t xml:space="preserve">${X(v)}</t></is></c>`;
    const cell = (ref, v, t) => {
      if (v == null || v === '') return '';
      if (t === 'n') { const n = Number(v); return Number.isFinite(n) && v !== true && v !== false ? `<c r="${ref}"><v>${n}</v></c>` : str(ref, v); }
      if (t === 'd' || t === 'dt') { const n = serial(v); return n == null ? str(ref, v) : `<c r="${ref}" s="${t === 'd' || !/[T ]\d{2}:\d{2}/.test(String(v)) ? 2 : 3}"><v>${n}</v></c>`; }
      return str(ref, v, t === 'w' ? 4 : 0);
    };
    const sheetXml = (sh, k) => {
      const last = colName(sh.cols.length - 1), n = sh.rows.length + 1;
      const head = `<row r="1">${sh.cols.map((c, i) => str(`${colName(i)}1`, c.h, 1)).join('')}</row>`;
      const body = sh.rows.map((r, j) => `<row r="${j + 2}">${sh.cols.map((c, i) => cell(colName(i) + (j + 2), r[i], c.t)).join('')}</row>`).join('');
      return `${HEAD}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NR}"><dimension ref="A1:${last}${n}"/><sheetViews><sheetView workbookViewId="0"${k === 0 ? ' tabSelected="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${sh.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.w || 14}" customWidth="1"/>`).join('')}</cols><sheetData>${head}${body}</sheetData>${sh.rows.length ? `<autoFilter ref="A1:${last}${n}"/>` : ''}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
    };
    const names = S.map((sh, i) => (sh.rows.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${X(sh.name.replace(/'/g, "''"))}'!$A$1:$${colName(sh.cols.length - 1)}$${sh.rows.length + 1}</definedName>` : '')).join('');
    const styles = `${HEAD}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF04102E"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    return zip([
      ['[Content_Types].xml', types([['/xl/workbook.xml', 'spreadsheetml.sheet.main+xml'], ['/xl/styles.xml', 'spreadsheetml.styles+xml'], ...S.map((_, i) => [`/xl/worksheets/sheet${i + 1}.xml`, 'spreadsheetml.worksheet+xml'])])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'xl/workbook.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['xl/workbook.xml', `${HEAD}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NR}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${S.map((sh, i) => `<sheet name="${X(sh.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${names ? `<definedNames>${names}</definedNames>` : ''}</workbook>`],
      ['xl/_rels/workbook.xml.rels', rels([...S.map((_, i) => [`rId${i + 1}`, 'worksheet', `worksheets/sheet${i + 1}.xml`]), [`rId${S.length + 1}`, 'styles', 'styles.xml']])],
      ['xl/styles.xml', styles],
      ...S.map((sh, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(sh, i)])
    ]);
  }

  /* ── Word ── blocks: { title } { h1 } { h2 } { p } { small } { bullet, bold } { table: { cols: [{ h, w }], rows } } { line } */
  function docx(blocks, title) {
    const run = (t, o = {}) => `<w:r>${o.b || o.c || o.sz ? `<w:rPr>${o.b ? '<w:b/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}${o.sz ? `<w:sz w:val="${o.sz}"/>` : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
    const para = (t, style, o, ppr = '') => `<w:p>${style || ppr ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ppr}</w:pPr>` : ''}${t === '' ? '' : run(t, o)}</w:p>`;
    const W = 9360;
    const table = ({ cols, rows }) => {
      const tot = cols.reduce((a, c) => a + (c.w || 1), 0), ws = cols.map((c) => Math.round((W * (c.w || 1)) / tot));
      const tc = (v, w, head) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="04102E"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>${run(v == null || v === '' ? '—' : v, head ? { b: 1, c: 'FFFFFF' } : {})}</w:p></w:tc>`;
      return `<w:tbl><w:tblPr><w:tblStyle w:val="MyoTable"/><w:tblW w:w="${W}" w:type="dxa"/></w:tblPr><w:tblGrid>${ws.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${cols.map((c, i) => tc(c.h, ws[i], true)).join('')}</w:tr>${rows.map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cols.map((_, i) => tc(r[i], ws[i])).join('')}</w:tr>`).join('')}</w:tbl><w:p/>`;
    };
    const body = blocks.map((b) => (b.title != null ? para(b.title, 'Title') : b.h1 != null ? para(b.h1, 'Heading1') : b.h2 != null ? para(b.h2, 'Heading2') : b.small != null ? para(b.small, 'Small')
      : b.bullet != null ? para(`•  ${b.bullet}`, null, b.bold ? { b: 1 } : {}, '<w:ind w:left="360" w:hanging="240"/><w:spacing w:after="60"/>') : b.table ? table(b.table) : b.line ? para('______________________________________________________________________', null, { c: 'A6B5D9' }) : para(b.p == null ? '' : b.p))).join('');
    const bd = (n) => `<w:${n} w:val="single" w:sz="4" w:space="0" w:color="C9D3E3"/>`;
    const styles = `${HEAD}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:color w:val="04102E"/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="04102E"/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="203366"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'
      + '<w:style w:type="paragraph" w:customStyle="1" w:styleId="Small"><w:name w:val="Small"/><w:basedOn w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="555F73"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>'
      + '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
      + `<w:style w:type="table" w:customStyle="1" w:styleId="MyoTable"><w:name w:val="Myo Table"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(bd).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const doc = `${HEAD}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${NR}"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    return zip([
      ['[Content_Types].xml', types([['/word/document.xml', 'wordprocessingml.document.main+xml'], ['/word/styles.xml', 'wordprocessingml.styles+xml']])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'word/document.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['word/document.xml', doc],
      ['word/_rels/document.xml.rels', rels([['rId1', 'styles', 'styles.xml']])],
      ['word/styles.xml', styles]
    ]);
  }

  /* ── PowerPoint ── slides: [{ dark, title, sub, bullets, table: { cols, rows }, bars: [[label, 0-100]], tiles: [[label, value]], foot }] */
  const EMU = 914400, SW = 12192000, SH = 6858000;
  function pptx(slides, title) {
    const NS = `xmlns:a="${NA}" xmlns:r="${NR}" xmlns:p="${NP}"`;
    const grp = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
    const xf = (x, y, w, h) => `<a:xfrm><a:off x="${Math.round(x)}" y="${Math.round(y)}"/><a:ext cx="${Math.round(w)}" cy="${Math.round(h)}"/></a:xfrm>`;
    const rp = (o) => `<a:rPr lang="en-US" sz="${o.sz || 1800}"${o.b ? ' b="1"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${o.c || '04102E'}"/></a:solidFill><a:latin typeface="Segoe UI"/></a:rPr>`;
    const pr = (t, o = {}) => `<a:p><a:pPr${o.bullet ? ' marL="285750" indent="-285750"' : ''}${o.algn ? ` algn="${o.algn}"` : ''}><a:spcAft><a:spcPts val="${o.after == null ? 600 : o.after}"/></a:spcAft>${o.bullet ? `<a:buClr><a:srgbClr val="2F6FEB"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>` : '<a:buNone/>'}</a:pPr><a:r>${rp(o)}<a:t>${X(t)}</a:t></a:r></a:p>`;
    function slideXml(sl) {
      let id = 1; const sp = [];
      const text = (x, y, w, h, paras, anchor = 't') => sp.push(`<p:sp><p:nvSpPr><p:cNvPr id="${++id}" name="Text ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${xf(x, y, w, h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${anchor}"/><a:lstStyle/>${paras.join('')}</p:txBody></p:sp>`);
      const box = (x, y, w, h, fill, round) => sp.push(`<p:sp><p:nvSpPr><p:cNvPr id="${++id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf(x, y, w, h)}<a:prstGeom prst="${round ? 'roundRect' : 'rect'}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`);
      const M = 0.6 * EMU, fg = sl.dark ? 'FFFFFF' : '04102E', soft = sl.dark ? 'A6B5D9' : '555F73';
      if (!sl.dark) box(0, 0, SW, 0.12 * EMU, '2F6FEB');
      if (sl.dark) {
        text(M, 2.1 * EMU, SW - 2 * M, 1.2 * EMU, [pr(sl.title, { sz: 4400, b: 1, c: fg, after: 0 })], 'b');
        if (sl.sub) text(M, 3.45 * EMU, SW - 2 * M, 1.4 * EMU, sl.sub.map((t, i) => pr(t, { sz: i ? 1600 : 2000, c: i ? soft : '8FC3FF' })));
      } else text(M, 0.45 * EMU, SW - 2 * M, 0.8 * EMU, [pr(sl.title, { sz: 3000, b: 1, c: fg, after: 0 })], 'b');
      const top = 1.55 * EMU, W = SW - 2 * M;
      if (sl.bullets) text(M, top, W, 4.6 * EMU, sl.bullets.length ? sl.bullets.map((t) => pr(t, { bullet: 1, sz: 2000 })) : [pr('Nothing here yet.', { sz: 2000, c: soft })]);
      if (sl.bars) sl.bars.forEach(([l, v], i) => {
        const y = top + i * 0.66 * EMU, lw = 2.6 * EMU, bw = W - lw - 1.1 * EMU, n = v == null ? null : Math.max(0, Math.min(100, Math.round(v)));
        text(M, y, lw - 0.15 * EMU, 0.5 * EMU, [pr(l, { sz: 1800, c: fg, algn: 'r', after: 0 })], 'ctr');
        box(M + lw, y + 0.1 * EMU, bw, 0.3 * EMU, 'E8EEFF', 1);
        if (n) box(M + lw, y + 0.1 * EMU, Math.max(0.12 * EMU, (bw * n) / 100), 0.3 * EMU, i ? '2F6FEB' : '04102E', 1);
        text(M + lw + bw + 0.15 * EMU, y, 0.95 * EMU, 0.5 * EMU, [pr(n == null ? '—' : String(n), { sz: 1800, b: 1, c: fg, after: 0 })], 'ctr');
      });
      if (sl.tiles) sl.tiles.forEach(([l, v], i) => {
        const cols = 3, tw = (W - 0.3 * EMU * (cols - 1)) / cols, th = 1.9 * EMU, x = M + (i % cols) * (tw + 0.3 * EMU), y = top + Math.floor(i / cols) * (th + 0.3 * EMU);
        box(x, y, tw, th, 'EEF2F8', 1);
        text(x + 0.25 * EMU, y + 0.25 * EMU, tw - 0.5 * EMU, th - 0.5 * EMU, [pr(l, { sz: 1400, c: '555F73', after: 300 }), pr(v, { sz: 3200, b: 1, c: '04102E', after: 0 })]);
      });
      if (sl.table) {
        const { cols, rows } = sl.table, tot = cols.reduce((a, c) => a + (c.w || 1), 0), ws = cols.map((c) => Math.round((W * (c.w || 1)) / tot)), rh = 0.42 * EMU;
        const ln = '<a:lnB w="6350"><a:solidFill><a:srgbClr val="C9D3E3"/></a:solidFill></a:lnB>';
        const tc = (v, head) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r>${rp({ sz: 1400, b: head, c: head ? 'FFFFFF' : '04102E' })}<a:t>${X(v == null || v === '' ? '—' : v)}</a:t></a:r></a:p></a:txBody><a:tcPr marL="91440" marR="91440" marT="45720" marB="45720" anchor="ctr">${ln}${head ? '<a:solidFill><a:srgbClr val="04102E"/></a:solidFill>' : '<a:noFill/>'}</a:tcPr></a:tc>`;
        sp.push(`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${++id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${Math.round(M)}" y="${Math.round(top)}"/><a:ext cx="${ws.reduce((a, b) => a + b, 0)}" cy="${Math.round(rh * (rows.length + 1))}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${ws.map((w) => `<a:gridCol w="${w}"/>`).join('')}</a:tblGrid><a:tr h="${Math.round(rh)}">${cols.map((c) => tc(c.h, 1)).join('')}</a:tr>${rows.map((r) => `<a:tr h="${Math.round(rh)}">${cols.map((_, i) => tc(r[i], 0)).join('')}</a:tr>`).join('')}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`);
      }
      if (sl.note) text(M, SH - 1.15 * EMU, W, 0.45 * EMU, [pr(sl.note, { sz: 1400, c: soft, after: 0 })], 'b');
      text(M, SH - 0.55 * EMU, W, 0.3 * EMU, [pr(sl.foot || 'Myo · Your own data · Not a diagnosis', { sz: 1000, c: soft, after: 0 })], 'ctr');
      return `${HEAD}<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${sl.dark ? '04102E' : 'FFFFFF'}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}${sp.join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
    }
    const clr = (n, v) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`;
    const three = (x) => x + x + x;
    const theme = `${HEAD}<a:theme xmlns:a="${NA}" name="Myo"><a:themeElements><a:clrScheme name="Myo">${clr('dk1', '04102E')}${clr('lt1', 'FFFFFF')}${clr('dk2', '203366')}${clr('lt2', 'EEF2F8')}${clr('accent1', '2F6FEB')}${clr('accent2', '8FC3FF')}${clr('accent3', '1E9E6A')}${clr('accent4', 'C77700')}${clr('accent5', '7A5AF8')}${clr('accent6', 'C0392B')}${clr('hlink', '2F6FEB')}${clr('folHlink', '7A5AF8')}</a:clrScheme><a:fontScheme name="Myo"><a:majorFont><a:latin typeface="Segoe UI Semibold"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Segoe UI"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Myo"><a:fillStyleLst>${three('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>')}</a:fillStyleLst><a:lnStyleLst>${[6350, 12700, 19050].map((w) => `<a:ln w="${w}"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>`).join('')}</a:lnStyleLst><a:effectStyleLst>${three('<a:effectStyle><a:effectLst/></a:effectStyle>')}</a:effectStyleLst><a:bgFillStyleLst>${three('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>')}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
    const lvl = (sz) => `<a:lvl1pPr><a:defRPr sz="${sz}"/></a:lvl1pPr>`;
    const master = `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${grp}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle>${lvl(3200)}</p:titleStyle><p:bodyStyle>${lvl(1800)}</p:bodyStyle><p:otherStyle>${lvl(1800)}</p:otherStyle></p:txStyles></p:sldMaster>`;
    const layout = `${HEAD}<p:sldLayout ${NS} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${grp}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    const n = slides.length;
    const pres = `${HEAD}<p:presentation ${NS} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SW}" cy="${SH}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle></p:presentation>`;
    return zip([
      ['[Content_Types].xml', types([['/ppt/presentation.xml', 'presentationml.presentation.main+xml'], ['/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster+xml'], ['/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout+xml'], ['/ppt/theme/theme1.xml', 'theme+xml'], ['/ppt/presProps.xml', 'presentationml.presProps+xml'], ['/ppt/viewProps.xml', 'presentationml.viewProps+xml'], ['/ppt/tableStyles.xml', 'presentationml.tableStyles+xml'], ...slides.map((_, i) => [`/ppt/slides/slide${i + 1}.xml`, 'presentationml.slide+xml'])])],
      ['_rels/.rels', rels([['rId1', 'officeDocument', 'ppt/presentation.xml'], ['rId2', CORE_REL, 'docProps/core.xml']])],
      ['docProps/core.xml', core(title)],
      ['ppt/presentation.xml', pres],
      ['ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ...slides.map((_, i) => [`rId${i + 2}`, 'slide', `slides/slide${i + 1}.xml`]), [`rId${n + 2}`, 'presProps', 'presProps.xml'], [`rId${n + 3}`, 'viewProps', 'viewProps.xml'], [`rId${n + 4}`, 'theme', 'theme/theme1.xml'], [`rId${n + 5}`, 'tableStyles', 'tableStyles.xml']])],
      ['ppt/presProps.xml', `${HEAD}<p:presentationPr ${NS}/>`],
      ['ppt/viewProps.xml', `${HEAD}<p:viewPr ${NS}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`],
      ['ppt/tableStyles.xml', `${HEAD}<a:tblStyleLst xmlns:a="${NA}" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`],
      ['ppt/theme/theme1.xml', theme],
      ['ppt/slideMasters/slideMaster1.xml', master],
      ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
      ['ppt/slideLayouts/slideLayout1.xml', layout],
      ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
      ...slides.flatMap((sl, i) => [[`ppt/slides/slide${i + 1}.xml`, slideXml(sl)], [`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']])]])
    ]);
  }

  /* ── what's in the member's record (never Mind, genetic data or brain recordings) ── */
  const inR = (v, r) => !!r && (r[0] == null || v >= r[0]) && (r[1] == null || v <= r[1]);
  const status = (v, normal, optimal) => (optimal && inR(v, optimal) ? 'Optimal' : normal ? (inR(v, normal) ? 'Normal' : 'Out of range') : optimal ? 'Outside optimal' : '');
  const fr = (r) => (r && OS.ui && OS.ui.fmtR ? OS.ui.fmtR(r) : '');
  const local = (at) => { const s = String(at || ''); if (s.length <= 10) return s; const d = new Date(s); return Number.isNaN(+d) ? s.slice(0, 16) : `${dayKey(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const HIST = [['meds', 'Medicine', (x) => x.name, (x) => [x.dose, x.why && `for ${x.why}`, x.stopped && `stopped ${x.stopped}`].filter(Boolean).join(' · ')],
    ['conditions', 'Condition', (x) => x.name, (x) => [x.since && `since ${x.since}`, x.status].filter(Boolean).join(' · ')],
    ['allergies', 'Allergy', (x) => x.what, (x) => x.reaction || ''], ['procedures', 'Surgery or procedure', (x) => x.what, (x) => x.year || ''],
    ['vaccines', 'Vaccine', (x) => x.what, (x) => x.d || ''], ['family', 'Family history', (x) => `${x.rel || ''}: ${x.cond || ''}`, (x) => (x.age ? `found at ${x.age}` : '')]];
  function collect(s) {
    const rec = s.record || {}, H = rec.hist || {}, XX = (OS.record && OS.record.X) || {}, VN = (OS.connect && OS.connect.VITALS) || {};
    const labs = [];
    (s.markers || []).forEach((m) => { const h = m.history && m.history.length ? m.history : m.value != null && m.value !== '' ? [[s.labsDate || dayKey(), m.value]] : []; h.forEach(([d, v]) => labs.push({ d, name: m.name, v, u: m.unit, range: fr(m.normal), opt: fr(m.optimal), st: status(+v, m.normal, m.optimal) })); });
    Object.entries(rec.labs || {}).forEach(([id, L]) => { const x = XX[id]; if (x && Array.isArray(L)) L.forEach(([d, v]) => labs.push({ d, name: x[0], v, u: x[1], range: fr(x[2]), opt: '', st: status(+v, x[2]) })); });
    labs.sort((a, b) => String(b.d).localeCompare(String(a.d)) || a.name.localeCompare(b.name));
    const seen = new Set(), latest = labs.filter((l) => (seen.has(l.name) ? false : seen.add(l.name)));
    const vit = [];
    (rec.vitals || []).forEach((v) => [['sbp', 'Systolic pressure', 'mmHg'], ['dbp', 'Diastolic pressure', 'mmHg'], ['hr', 'Pulse', 'bpm'], ['spo2', 'Oxygen saturation', '%'], ['temp', 'Temperature', '°C'], ['rr', 'Breathing rate', '/min'], ['waist', 'Waist', 'cm'], ['w', 'Weight', 'kg']]
      .forEach(([k, n, u]) => { if (v && v[k] != null) vit.push({ at: v.d, name: n, v: v[k], u, src: 'Health record' }); }));
    ((s.medtech && s.medtech.readings) || []).forEach((r) => vit.push({ at: local(r.at), name: (VN[r.k] || [r.k])[0], v: r.v, u: r.u || (VN[r.k] || [])[1] || '', src: r.src || 'Integrations' }));
    vit.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const meals = [];
    Object.entries((s.nutrition && s.nutrition.meals) || {}).forEach(([d, L]) => (Array.isArray(L) ? L : []).forEach((m) => meals.push([d, m.name, m.kcal, m.p, m.c, m.f])));
    meals.sort((a, b) => b[0].localeCompare(a[0]));
    const hist = []; HIST.forEach(([k, t, name, det]) => (H[k] || []).forEach((x) => hist.push([t, name(x) || '', det(x) || ''])));
    const C = s.care || {};
    return {
      labs, latest, vit,
      training: ((s.training && s.training.log) || []).map((l) => [l.date, l.name, l.sets, l.volume]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      sleep: ((s.sleep && s.sleep.diary) || []).map((n) => [n.d, n.bed, n.wake, n.tst != null ? Math.round((n.tst / 60) * 10) / 10 : null, n.q]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      meals, hist,
      appts: (C.appts || []).map((a) => [a.d, a.time, a.why, a.who, a.where, a.after]).sort((a, b) => String(b[0]).localeCompare(String(a[0]))),
      team: (C.team || []).map((t) => [t.name, t.role, t.org, t.phone, t.email, t.url]),
      questions: (C.questions || []).slice(0, 12)
    };
  }

  function workbook(s) {
    const C = collect(s), v = OS.VERSION || '';
    const about = [['Made by', `Myo ${v}`], ['Created', new Date().toLocaleString()], ['Data', s.sample ? 'Sample data, not yours' : 'Your data from this device'],
      ['Lab results', C.labs.length], ['Vital-sign readings', C.vit.length], ['Training sessions', C.training.length], ['Sleep nights', C.sleep.length], ['Meals', C.meals.length], ['Health history items', C.hist.length], ['Appointments', C.appts.length], ['Care team', C.team.length],
      ['Not included', 'Mind and mental-health entries, genetic data and brain recordings stay on this device.'],
      ['Import back', 'Myo can read the Lab results and Vitals sheets back in from Microsoft 365 files.'],
      ['Note', 'This file lists your own data. It is not a diagnosis.']];
    const sheets = [
      { name: 'About', cols: [{ h: 'Field', w: 24 }, { h: 'Value', w: 80, t: 'w' }], rows: about },
      { name: 'Lab results', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Test', w: 30 }, { h: 'Result', w: 10, t: 'n' }, { h: 'Unit', w: 12 }, { h: 'Normal range', w: 15 }, { h: 'Optimal range', w: 15 }, { h: 'Status', w: 14 }], rows: C.labs.map((l) => [l.d, l.name, l.v, l.u, l.range, l.opt, l.st]) },
      { name: 'Vitals', cols: [{ h: 'Date and time', w: 17, t: 'dt' }, { h: 'Measure', w: 22 }, { h: 'Value', w: 10, t: 'n' }, { h: 'Unit', w: 10 }, { h: 'Source', w: 20 }], rows: C.vit.map((x) => [x.at, x.name, x.v, x.u, x.src]) },
      { name: 'Training', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Session', w: 30 }, { h: 'Sets', w: 8, t: 'n' }, { h: 'Volume (kg)', w: 12, t: 'n' }], rows: C.training },
      { name: 'Sleep', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Bedtime', w: 10 }, { h: 'Wake', w: 10 }, { h: 'Sleep (hours)', w: 13, t: 'n' }, { h: 'Quality (1-5)', w: 13, t: 'n' }], rows: C.sleep },
      { name: 'Meals', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Meal', w: 32 }, { h: 'Calories', w: 10, t: 'n' }, { h: 'Protein (g)', w: 11, t: 'n' }, { h: 'Carbs (g)', w: 10, t: 'n' }, { h: 'Fat (g)', w: 9, t: 'n' }], rows: C.meals },
      { name: 'Health history', cols: [{ h: 'Type', w: 22 }, { h: 'Item', w: 32 }, { h: 'Details', w: 40, t: 'w' }], rows: C.hist },
      { name: 'Appointments', cols: [{ h: 'Date', w: 12, t: 'd' }, { h: 'Time', w: 8 }, { h: 'Reason', w: 28 }, { h: 'With', w: 20 }, { h: 'Where', w: 22 }, { h: 'Notes', w: 40, t: 'w' }], rows: C.appts },
      { name: 'Care team', cols: [{ h: 'Name', w: 24 }, { h: 'Role', w: 18 }, { h: 'Practice', w: 24 }, { h: 'Phone', w: 16 }, { h: 'Email', w: 26 }, { h: 'Patient portal', w: 28 }], rows: C.team }
    ].filter((sh, i) => i < 2 || sh.rows.length);
    return { bytes: xlsx(sheets, 'Myo health data'), n: C.labs.length + C.vit.length + C.training.length + C.sleep.length + C.meals.length + C.hist.length + C.appts.length + C.team.length };
  }

  const PARTS = [['biology', 'Biology'], ['recovery', 'Recovery'], ['training', 'Training'], ['nutrition', 'Fuel'], ['life', 'Life']];
  function facts(s) {
    let sc = null; try { sc = OS.scores(s); } catch { /* scores never block a file */ }
    let plan = []; try { plan = OS.protocol ? OS.protocol(s, sc).map((i) => i.title) : []; } catch { /* same */ }
    const vt = s.vitals || {}, C = collect(s), up = OS.care && OS.care.nextAppts ? OS.care.nextAppts(s, 5) : [];
    const lastV = (n) => C.vit.find((x) => x.name === n);
    const bp = lastV('Systolic pressure'), bd = lastV('Diastolic pressure'), wt = lastV('Weight');
    const vitals = [['Resting heart rate', vt.rhr != null ? `${vt.rhr} bpm` : ''], ['HRV', vt.hrv != null ? `${vt.hrv} ms` : ''], ['Sleep last night', vt.sleepH != null ? `${vt.sleepH} h` : ''], ['Steps today', vt.steps != null ? Number(vt.steps).toLocaleString() : ''],
      ['Blood pressure', bp ? `${bp.v}/${bd ? bd.v : '–'} mmHg` : ''], ['Weight', wt ? `${wt.v} kg` : s.profile && s.profile.weightKg ? `${s.profile.weightKg} kg` : '']];
    return { sc, plan, C, up, vitals, day: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }), flags: (sc && sc.redFlags) || [] };
  }
  function summaryBlocks(s) {
    const F = facts(s), { C, sc } = F, B = [{ title: 'Health summary' }, { small: `Made with Myo ${OS.VERSION || ''} on ${F.day}. ${s.sample ? 'This file shows sample data, not yours. ' : ''}It lists your own data and Myo’s plan. It is not a diagnosis.` }];
    if (F.flags.length) { B.push({ h1: 'Plans paused for these results' }, { small: 'Outside the range Myo plans around. A healthcare professional can help you understand them. In an emergency, call 911 or your local emergency number.' }); F.flags.forEach((f) => B.push({ bullet: `${f.name} ${f.value} ${f.unit}: ${f.why}.`, bold: true })); }
    if (sc) B.push({ h1: 'Scores' }, { table: { cols: [{ h: 'Score', w: 3 }, { h: 'Out of 100', w: 1 }], rows: [['Myo Score', dash(sc.mk)], ['Readiness', dash(sc.readiness)], ...PARTS.map(([k, l]) => [l, sc.parts && sc.parts[k] != null ? Math.round(sc.parts[k]) : '—'])] } });
    B.push({ h1: 'Lab results' }, C.latest.length ? { table: { cols: [{ h: 'Test', w: 3 }, { h: 'Result', w: 1.2 }, { h: 'Unit', w: 1.2 }, { h: 'Normal range', w: 1.6 }, { h: 'Date', w: 1.4 }, { h: 'Status', w: 1.6 }], rows: C.latest.map((l) => [l.name, l.v, l.u, l.range, l.d, l.st]) } } : { p: 'No lab results yet.' });
    B.push({ h1: 'Vital signs' }, { table: { cols: [{ h: 'Measure', w: 2 }, { h: 'Latest', w: 2 }], rows: F.vitals.map(([l, v]) => [l, v || '—']) } });
    B.push({ h1: 'Health history' });
    HIST.forEach(([k, t, name, det]) => { const L = ((s.record && s.record.hist && s.record.hist[k]) || []); if (!L.length) return; B.push({ h2: { meds: 'Medicines', conditions: 'Conditions', allergies: 'Allergies', procedures: 'Surgery and procedures', vaccines: 'Vaccines', family: 'Family history' }[k] }); L.forEach((x) => B.push({ bullet: [name(x), det(x)].filter(Boolean).join(' · ') })); });
    if (!C.hist.length) B.push({ p: 'No medicines, conditions or allergies recorded in Myo.' });
    if (F.plan.length) { B.push({ h1: 'Today’s plan' }); F.plan.slice(0, 10).forEach((t) => B.push({ bullet: t })); }
    if (F.up.length) B.push({ h1: 'Coming up' }, { table: { cols: [{ h: 'Date', w: 1.3 }, { h: 'Time', w: 1 }, { h: 'What', w: 4 }], rows: F.up.map((a) => [a.d, a.time || '', a.title || a.why || 'Appointment']) } });
    B.push({ h1: 'Questions for my clinician' });
    (C.questions.length ? C.questions : []).forEach((q, i) => B.push({ p: `${i + 1}. ${q}` }));
    B.push({ line: 1 }, { line: 1 }, { line: 1 });
    B.push({ h1: 'Notes from the visit' }, { line: 1 }, { line: 1 }, { line: 1 }, { line: 1 });
    B.push({ small: OS.TERMS || '' });
    return B;
  }
  function deckSlides(s) {
    const F = facts(s), { C, sc } = F, foot = `Myo · ${F.day} · ${s.sample ? 'Sample data · ' : ''}Not a diagnosis`;
    const watch = C.latest.filter((l) => l.st === 'Out of range' || l.st === 'Outside optimal').slice(0, 8);
    const asks = [...F.flags.map((f) => `${f.name} ${f.value} ${f.unit}: plans paused, ask about it`), ...C.questions, ...F.up.map((a) => `${a.d}${a.time ? ` ${a.time}` : ''}: ${a.title || 'Appointment'}`)].slice(0, 7);
    return [
      { dark: 1, title: 'Health summary', sub: [F.day, `Made with Myo ${OS.VERSION || ''}${s.sample ? ' · sample data' : ''}`], foot },
      { title: 'Scores', bars: sc ? [['Myo Score', sc.mk], ...PARTS.map(([k, l]) => [l, sc.parts && sc.parts[k]])] : [], note: 'Scores run from 0 to 100 and come from your own labs, wearables and logs.', foot },
      { title: watch.length ? 'Results to talk about' : 'Lab results', table: watch.length ? { cols: [{ h: 'Test', w: 3 }, { h: 'Result', w: 1.2 }, { h: 'Unit', w: 1.2 }, { h: 'Normal range', w: 1.8 }, { h: 'Date', w: 1.5 }], rows: watch.map((l) => [l.name, l.v, l.u, l.range, l.d]) } : null, bullets: watch.length ? null : [C.latest.length ? `All ${C.latest.length} recorded results are in their normal range.` : 'No lab results yet.'], foot },
      { title: 'Vital signs', tiles: F.vitals.map(([l, v]) => [l, v || '—']), foot },
      { title: 'Today’s plan', bullets: F.plan.slice(0, 6), foot },
      { title: 'Questions and next steps', bullets: asks.length ? asks : ['Add your questions in Care › Visit prep, then export again.'], foot }
    ];
  }

  /* ── Outlook: calendar and contacts ── */
  function calendar(s) {
    const L = OS.care && OS.care.upcoming ? OS.care.upcoming(s, 365) : [];
    const ev = L.map((e) => ({ d: e.d, time: e.time || '', dur: 30, title: e.title, where: e.where || '', desc: `${e.cat || 'Myo'} · from Myo`, uid: `${e.cat || 'x'}-${e.id || e.d}-${String(e.title).replace(/[^a-z0-9]/gi, '').slice(0, 20)}` }));
    return { text: OS.care && OS.care.ics ? OS.care.ics(ev) : '', n: ev.length };
  }
  const vEsc = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  function vcards(s) {
    const T = (s.care && s.care.team) || [];
    return { n: T.length, text: T.map((t) => { const parts = String(t.name || '').trim().split(/\s+/), last = parts.length > 1 ? parts.pop() : '', first = parts.join(' ');
      return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vEsc(last)};${vEsc(first)};;;`, `FN:${vEsc(t.name)}`, t.org && `ORG:${vEsc(t.org)}`, t.role && `TITLE:${vEsc(t.role)}`, t.phone && `TEL;TYPE=WORK,VOICE:${vEsc(t.phone)}`, t.email && `EMAIL;TYPE=INTERNET:${vEsc(t.email)}`, t.url && `URL:${vEsc(/^https?:/i.test(t.url) ? t.url : `https://${t.url}`)}`, 'NOTE:Care team (from Myo)', 'END:VCARD'].filter(Boolean).join('\r\n'); }).join('\r\n') + (T.length ? '\r\n' : '') };
  }
  const csvCell = (v) => { const t = String(v == null ? '' : v); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  function outlookCsv(s) {
    const T = (s.care && s.care.team) || [], H = ['First Name', 'Last Name', 'Company', 'Job Title', 'Business Phone', 'E-mail Address', 'Web Page', 'Notes'];
    const rows = T.map((t) => { const p = String(t.name || '').trim().split(/\s+/), last = p.length > 1 ? p.pop() : ''; return [p.join(' '), last, t.org, t.role, t.phone, t.email, t.url, 'Care team (from Myo)']; });
    return { n: T.length, text: `\ufeff${[H, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n` };
  }

  /* ── reading files ── */
  function csvRows(text) {
    const t = String(text || '').replace(/^\ufeff/, ''), first = t.split(/\r?\n/, 1)[0] || '';
    const sep = first.includes('\t') && !first.includes(',') ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true; else if (ch === sep) { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += ch;
      if (rows.length > 20000) break;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
  }
  const parseXml = (t) => { const d = new DOMParser().parseFromString(t, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('Part of that file isn’t valid XML.'); return d; };
  const DATE_FMT = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 30, 36, 45, 46, 47, 50, 57]);
  const fromSerial = (n) => { const ms = Math.round((n - 25569) * 864e5), d = new Date(ms), iso = d.toISOString(); return n % 1 ? `${iso.slice(0, 10)}T${iso.slice(11, 16)}` : iso.slice(0, 10); };
  async function readXlsx(Z) {
    const wbT = await Z.text('xl/workbook.xml'); if (!wbT) throw new Error('No workbook was found inside that file.');
    const wb = parseXml(wbT), relT = await Z.text('xl/_rels/workbook.xml.rels'), tgt = {};
    if (relT) [...parseXml(relT).getElementsByTagName('Relationship')].forEach((r) => { tgt[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const ssT = await Z.text('xl/sharedStrings.xml'), shared = ssT ? [...parseXml(ssT).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].filter((t) => !t.parentNode || t.parentNode.nodeName !== 'rPh').map((t) => t.textContent).join('')) : [];
    const stT = await Z.text('xl/styles.xml'), isDate = [];
    if (stT) {
      const st = parseXml(stT), custom = {};
      [...st.getElementsByTagName('numFmt')].forEach((f) => { custom[f.getAttribute('numFmtId')] = f.getAttribute('formatCode') || ''; });
      const xfs = st.getElementsByTagName('cellXfs')[0];
      if (xfs) [...xfs.getElementsByTagName('xf')].forEach((x, i) => { const id = +x.getAttribute('numFmtId'), code = (custom[id] || '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''); isDate[i] = DATE_FMT.has(id) || (id >= 164 && /[dy]/i.test(code)) || (id >= 164 && /m/i.test(code) && /[dhs]/i.test(code)); });
    }
    const out = [];
    for (const sh of [...wb.getElementsByTagName('sheet')]) {
      const rid = sh.getAttribute('r:id') || sh.getAttributeNS(NR, 'id'), t = tgt[rid]; if (!t) continue;
      const path = t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^\.\//, '')}`, x = await Z.text(path); if (!x) continue;
      const rows = [];
      [...parseXml(x).getElementsByTagName('row')].slice(0, 5000).forEach((r) => {
        const row = [];
        [...r.getElementsByTagName('c')].forEach((c, k) => {
          const ref = c.getAttribute('r') || '', m = /^([A-Z]+)/.exec(ref); let col = k;
          if (m) { col = 0; for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64); col -= 1; }
          const typ = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0], raw = vEl ? vEl.textContent : '';
          let v = '';
          if (typ === 's') v = shared[+raw] || ''; else if (typ === 'inlineStr') v = [...c.getElementsByTagName('t')].map((n) => n.textContent).join(''); else if (typ === 'b') v = raw === '1' ? 'TRUE' : 'FALSE'; else if (typ === 'str' || typ === 'e') v = raw;
          else if (raw !== '') { const n = Number(raw); v = Number.isFinite(n) && isDate[+(c.getAttribute('s') || 0)] && n > 0 && n < 2958466 ? fromSerial(n) : Number.isFinite(n) ? n : raw; }
          row[col] = v;
        });
        if (row.some((v) => v !== '' && v != null)) rows.push(Array.from(row, (v) => (v == null ? '' : v)));
      });
      out.push({ name: sh.getAttribute('name') || `Sheet ${out.length + 1}`, rows });
    }
    return out;
  }
  async function readDocx(Z) {
    const t = await Z.text('word/document.xml'); if (!t) throw new Error('No document was found inside that file.');
    const body = parseXml(t).getElementsByTagName('w:body')[0], lines = [];
    const txt = (el) => { let s = ''; const walk = (n) => { n.childNodes.forEach((c) => { if (c.nodeName === 'w:t') s += c.textContent; else if (c.nodeName === 'w:tab') s += '\t'; else if (c.nodeName === 'w:br') s += ' '; else if (c.childNodes && c.childNodes.length) walk(c); }); }; walk(el); return s; };
    const each = (el) => el.childNodes.forEach((n) => {
      if (n.nodeName === 'w:p') lines.push(txt(n));
      else if (n.nodeName === 'w:tbl') [...n.getElementsByTagName('w:tr')].forEach((tr) => lines.push([...tr.childNodes].filter((c) => c.nodeName === 'w:tc').map((tc) => txt(tc).trim()).join('\t')));
      else if (n.nodeName === 'w:sdt' || n.nodeName === 'w:sdtContent') each(n);
    });
    if (body) each(body);
    return lines.map((l) => l.replace(/\u00a0/g, ' ').trim()).filter(Boolean).slice(0, 4000);
  }
  function unfold(text) { return String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/); }
  const icsUn = (v) => String(v || '').replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  function parseIcs(text) {
    const out = []; let ev = null, depth = 0;
    unfold(text).forEach((l) => {
      if (/^BEGIN:VEVENT/i.test(l)) { ev = {}; depth = 0; return; }
      if (/^END:VEVENT/i.test(l)) { if (ev) out.push(ev); ev = null; return; }
      if (!ev) return;
      if (/^BEGIN:/i.test(l)) { depth++; return; } if (/^END:/i.test(l)) { depth = Math.max(0, depth - 1); return; }
      if (depth) return;   // alarms inside the event
      const i = l.indexOf(':'); if (i < 0) return; const key = l.slice(0, i), name = key.split(';')[0].toUpperCase(); if (!(name in ev)) ev[name] = { key, val: l.slice(i + 1) };
    });
    return out.map((e) => {
      const st = e.DTSTART; if (!st) return null;
      const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(st.val.trim()); if (!m) return null;
      let d = `${m[1]}-${m[2]}-${m[3]}`, time = '';
      if (m[4] && !/VALUE=DATE(?!-)/i.test(st.key)) {
        if (m[7]) { const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])); d = dayKey(dt); time = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`; } else time = `${m[4]}:${m[5]}`;
      }
      return { d, time, why: icsUn(e.SUMMARY && e.SUMMARY.val).slice(0, 80) || 'Appointment', where: icsUn(e.LOCATION && e.LOCATION.val).slice(0, 80), rec: !!e.RRULE, cancelled: /CANCELLED/i.test((e.STATUS && e.STATUS.val) || '') };
    }).filter((e) => e && !e.cancelled).sort((a, b) => (a.d + a.time).localeCompare(b.d + b.time));
  }
  function parseVcf(text) {
    const out = []; let c = null;
    unfold(text).forEach((l) => {
      if (/^BEGIN:VCARD/i.test(l)) { c = {}; return; }
      if (/^END:VCARD/i.test(l)) { if (c) out.push(c); c = null; return; }
      if (!c) return; const i = l.indexOf(':'); if (i < 0) return;
      const name = l.slice(0, i).split(';')[0].replace(/^item\d+\./i, '').toUpperCase(), val = l.slice(i + 1);
      if (!(name in c)) c[name] = val;
    });
    return out.map((x) => { const n = (x.N || '').split(';'), fn = icsUn(x.FN) || icsUn([n[1], n[0]].filter(Boolean).join(' '));
      return { name: fn.slice(0, 60), role: icsUn(x.TITLE || x.ROLE).slice(0, 40), org: icsUn((x.ORG || '').split(';')[0]).slice(0, 60), phone: icsUn(x.TEL).slice(0, 24), email: icsUn(x.EMAIL).slice(0, 80), url: icsUn(x.URL).slice(0, 120) }; }).filter((x) => x.name);
  }
  function peopleFromCsv(rows) {
    const h = rows[0].map((x) => x.toLowerCase()), col = (re) => h.findIndex((x) => re.test(x)), g = (r, i) => (i >= 0 ? r[i] || '' : '');
    const F = col(/^first name$/), L = col(/^last name$/), N = col(/^(name|display name|full name)$/), O = col(/^company$/), T = col(/^job title$/), P = [col(/^business phone$/), col(/^mobile phone$/), col(/^primary phone$/), col(/^home phone$/)], E = col(/^e-?mail( address)?$/), W = col(/^web ?page$/);
    return rows.slice(1).map((r) => ({ name: (g(r, N) || [g(r, F), g(r, L)].filter(Boolean).join(' ')).slice(0, 60), role: g(r, T).slice(0, 40), org: g(r, O).slice(0, 60), phone: (P.map((i) => g(r, i)).find(Boolean) || '').slice(0, 24), email: g(r, E).slice(0, 80), url: g(r, W).slice(0, 120) })).filter((x) => x.name);
  }

  /* ── turning rows into results ── */
  const nk = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const num = (x) => {
    if (typeof x === 'number') return x;
    let t = String(x || '').trim().replace(/^[<>≤≥]=?\s*/, '').replace(/\s*[HLhl*!]+$/, '').trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); else if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
    const m = /^-?\d+(\.\d+)?/.exec(t); return m ? parseFloat(m[0]) : NaN;
  };
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
  const pad = (n) => String(n).padStart(2, '0');
  function parseDate(x) {
    if (typeof x === 'number') return x > 20000 && x < 80000 ? fromSerial(x) : null;
    const t = String(x || '').trim(); let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2}))?/.exec(t))) return `${m[1]}-${pad(m[2])}-${pad(m[3])}${m[4] ? `T${pad(m[4])}:${m[5]}` : ''}`;
    if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:,?\s+(\d{1,2}):(\d{2})\s*([ap]m)?)?/i.exec(t))) {
      let a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += 2000; let mo = a, dd = b; if (a > 12) { mo = b; dd = a; }
      let h = m[4] != null ? +m[4] : null; if (h != null && m[6]) h = (h % 12) + (/p/i.test(m[6]) ? 12 : 0);
      return mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31 ? `${y}-${pad(mo)}-${pad(dd)}${h != null ? `T${pad(h)}:${m[5]}` : ''}` : null;
    }
    if ((m = /^(\d{1,2})\s+([a-z]{3,9})\.?,?\s+(\d{4})/i.exec(t)) && MON[m[2].slice(0, 3).toLowerCase()]) return `${m[3]}-${pad(MON[m[2].slice(0, 3).toLowerCase()])}-${pad(m[1])}`;
    if ((m = /^([a-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/i.exec(t)) && MON[m[1].slice(0, 3).toLowerCase()]) return `${m[3]}-${pad(MON[m[1].slice(0, 3).toLowerCase()])}-${pad(m[2])}`;
    return null;
  }
  const VMAP = [[/^(body)?weight|^bodymass$|^mass$/, 'weight'], [/resting(heartrate|hr|pulse)|^rhr$/, 'rhr'], [/heartratevariability|^hrv|rmssd/, 'hrv'], [/^(heartrate|pulse|hr|pulserate)$/, 'hr'], [/systolic|^sbp$|^sys$/, 'sys'], [/diastolic|^dbp$|^dia$/, 'dia'], [/bodyfat|fatpercent/, 'bodyfat'], [/^spo2?$|sp02|oxygensat|o2sat|bloodoxygen/, 'spo2'], [/^(body)?temp(erature)?$/, 'temp'], [/respiratory|breathingrate|^resp(rate)?$/, 'resp'], [/^steps?$|stepcount|^dailysteps$/, 'steps'], [/^sleep(minutes|min)?$/, 'sleep_min']];
  const clean = (n) => String(n || '').replace(/\s+\(([^)]*)\)\s*$/, '').trim();
  const unitIn = (n) => { const m = /\s\(([^)]{1,14})\)\s*$/.exec(String(n || '')); return m ? m[1] : ''; };
  function resolve(s, c) {
    const r = { ...c };
    if (!Number.isFinite(r.v)) return { ...r, ok: false, to: 'Not a number' };
    if (r.d && r.d.slice(0, 10) > dayKey(OS.addDays ? OS.addDays(new Date(), 1) : new Date())) return { ...r, ok: false, to: 'Date is in the future' };
    const key = nk(clean(r.name)); if (!key) return { ...r, ok: false, to: 'No name' };
    const unitOk = (m) => !r.unit || nk(r.unit) === nk(m.unit) || nk(r.unit).replace('u', 'µ') === nk(m.unit);
    const coreHit = (m) => {
      if (!unitOk(m)) return { ...r, ok: false, to: `${m.name}: unit ${r.unit} differs from Myo’s ${m.unit}` };
      if (OS.plausible && !OS.plausible(m.id, r.v)) return { ...r, ok: false, to: `${m.name} ${r.v} isn’t possible` };
      return { ...r, ok: true, via: 'core', id: m.id, to: `Labs › ${m.name}` };
    };
    const viaVital = (vk) => { const it = OS.connect.parseInput(JSON.stringify({ type: 'observation', code: { code: vk, display: r.name }, value: r.v, unit: r.unit || '', at: r.d || dayKey() }), 'json', 'Microsoft 365 file')[0]; if (!it || it.err) return null; const t = OS.connect.target(it, s); return t.ok ? { ...r, ok: true, via: 'connect', it, to: t.to } : { ...r, ok: false, to: t.to }; };
    if (r.vital && OS.connect && OS.connect.VITALS) { const vk = Object.keys(OS.connect.VITALS).find((k) => nk(OS.connect.VITALS[k][0]) === key) || (VMAP.find(([re]) => re.test(key)) || [])[1]; const hit = vk && viaVital(vk); if (hit) return hit; }
    const exact = (s.markers || []).find((m) => nk(m.name) === key || nk(m.id) === key || (m.aliases || []).some((a) => nk(a) === key));
    if (exact) return coreHit(exact);
    const alts = new Set([nk(clean(r.name).replace(/\b(high[- ]?sensitivity|highly sensitive|hs|serum|plasma|blood|total|level)\b/gi, ' '))]); const sw = /^([^,]+),\s*([^,]+)$/.exec(clean(r.name)); if (sw) alts.add(nk(`${sw[2]} ${sw[1]}`)); alts.delete(key); alts.delete('');
    for (const k2 of alts) { const m2 = (s.markers || []).find((m) => nk(m.name) === k2 || nk(m.id) === k2 || (m.aliases || []).some((a) => nk(a) === k2)); if (m2) return coreHit(m2); }
    const recId = OS.record && OS.record.match(clean(r.name), true);
    const recHit = (id) => { const x = OS.record.X[id], p = x[4]; if (r.unit && nk(r.unit) !== nk(x[1])) return { ...r, ok: false, to: `${x[0]}: unit ${r.unit} differs from Myo’s ${x[1]}` }; return p && (r.v < p[0] || r.v > p[1]) ? { ...r, ok: false, to: `${x[0]} ${r.v} isn’t possible` } : { ...r, ok: true, via: 'record', to: `Health record › ${x[0]}` }; };
    if (recId) return recHit(recId);
    const vk = (VMAP.find(([re]) => re.test(key)) || [])[1];
    if (vk && OS.connect && OS.connect.parseInput) { const hit = viaVital(vk); if (hit) return hit; }
    if (key.length > 3) {
      let best = null, len = 0;
      (s.markers || []).forEach((m) => [m.name, ...(m.aliases || [])].forEach((a) => { const n = nk(a); if (n.length > 3 && key.includes(n) && n.length > len) { best = m; len = n.length; } }));
      if (best) return coreHit(best);
    }
    const loose = OS.record && OS.record.match(clean(r.name));
    if (loose) return recHit(loose);
    return { ...r, ok: false, to: 'Not matched' };
  }
  const HDR = { name: /^(test|tests|marker|analyte|component|measure|measurement|metric|name|item|parameter|lab|result name|test name)$/, val: /^(value|result|results|reading|amount|level|your result|result value)$/, unit: /^(unit|units|uom)$/, date: /^(date|date and time|datetime|time|timestamp|collected|collection date|drawn|day|when|measured|date measured|specimen date)$/ };
  function cand(out, d, name, raw, unit, o = {}) {
    const nm = String(name || '').trim(); if (!nm) return;
    const bp = /(\d{2,3})\s*\/\s*(\d{2,3})/.exec(String(raw));
    if (bp && /bloodpressure|^bp$/.test(nk(clean(nm)))) { out.push({ d, name: 'Systolic pressure', v: +bp[1], unit: 'mmHg' }, { d, name: 'Diastolic pressure', v: +bp[2], unit: 'mmHg' }); return; }
    const v = num(raw); if (o.skipText && !Number.isFinite(v)) return;
    out.push({ d, name: nm, v, unit: String(unit || unitIn(nm) || '').trim(), vital: !!o.vital });
  }
  function rowsToCands(rows, def) {
    if (!rows.length) return [];
    const hi = rows.slice(0, 10).findIndex((r) => r.filter((c) => typeof c === 'string' && c && !Number.isFinite(num(c))).length >= 2);
    const out = [], push = (d, name, raw, unit, o) => cand(out, d, name, raw, unit, o);
    if (hi >= 0) {
      const h = rows[hi].map((x) => String(x || '').trim().toLowerCase()), f = (re) => h.findIndex((x) => re.test(x.replace(/\s*\(.*\)$/, '')));
      const cN = f(HDR.name), cV = f(HDR.val), cU = f(HDR.unit), cD = f(HDR.date);
      if (cN >= 0 && cV >= 0) { const vital = /^(measure|measurement|metric)$/.test(h[cN]); rows.slice(hi + 1).forEach((r) => push(cD >= 0 ? parseDate(r[cD]) || def : def, r[cN], r[cV], cU >= 0 ? r[cU] : '', { vital })); return out; }
      if (cD >= 0) {
        const measures = rows[hi].map((x, i) => [i, String(x || '').trim()]).filter(([i, x]) => i !== cD && x);
        rows.slice(hi + 1).forEach((r) => { const d = parseDate(r[cD]); if (!d) return; measures.forEach(([i, x]) => { if (r[i] !== '' && r[i] != null) push(d, x, r[i], '', { skipText: 1 }); }); });
        return out;
      }
    }
    rows.forEach((r) => { const cells = r.filter((c) => c !== '' && c != null); if (cells.length >= 2 && typeof cells[0] === 'string' && Number.isFinite(num(cells[1]))) push(def, cells[0], cells[1], typeof cells[2] === 'string' && cells[2].length <= 12 && !Number.isFinite(num(cells[2])) ? cells[2] : ''); });
    return out;
  }
  function linesToCands(lines, def) {
    const out = [];
    lines.forEach((l) => {
      const cells = l.split('\t').map((x) => x.trim()).filter(Boolean);
      if (cells.length >= 2) { const vi = cells.findIndex((x, i) => i > 0 && /^[<>≤≥]?\s*\d/.test(x) && Number.isFinite(num(x))); if (vi > 0) { const u = cells[vi + 1]; cand(out, def, cells[0], cells[vi], u && u.length <= 12 && !/^[<>≤≥]?\s*\d/.test(u) ? u : ''); return; } }
      const m = l.match(/^([A-Za-z][A-Za-z0-9 ()\-/,.%+]*?[A-Za-z)])\s*[:,]?\s+([<>]?\s*\d{1,6}(?:[.,]\d+)?(?:\s*\/\s*\d{2,3})?)(?:\s*([A-Za-zµμ%/][^\s]{0,11}))?/);
      if (!m || /^(page|phone|fax|tel|dob|date|age|id|mrn|account|order|zip|suite|room|patient|name|collected|drawn|reported|received|specimen|printed|ordered|born|visit|time)\b/i.test(m[1])) return;
      if (/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(l.slice(m.index + m[0].indexOf(m[2])).replace(/\s+/g, ''))) return;
      cand(out, def, m[1].replace(/,\s*$/, ''), m[2], m[3] || '');
    });
    return out;
  }
  const docDate = (lines) => { for (const l of lines.slice(0, 80)) { const m = /(collected|drawn|specimen|reported|date)[^0-9a-z]{0,6}[: ]*([0-9]{4}-[0-9]{1,2}-[0-9]{1,2}|[0-9]{1,2}\/[0-9]{1,2}\/[0-9]{2,4}|[A-Z][a-z]{2,8}\.? [0-9]{1,2},? [0-9]{4}|[0-9]{1,2} [A-Z][a-z]{2,8} [0-9]{4})/i.exec(l); if (m) { const d = parseDate(m[2]); if (d) return d.slice(0, 10); } } return null; };

  /* ── apply ── */
  function applyResults(list) {
    const core = list.filter((r) => r.ok && r.via === 'core'), rec = list.filter((r) => r.ok && r.via === 'record'), con = list.filter((r) => r.ok && r.via === 'connect');
    let n = 0;
    if (core.length || rec.length) OS.update((s) => {
      core.forEach((r) => { const m = s.markers.find((x) => x.id === r.id), d = (r.d || dayKey()).slice(0, 10); if (!m) return; m.history = (m.history || []).filter((h) => h[0] !== d); m.history.push([d, r.v]); m.history.sort((a, b) => a[0].localeCompare(b[0])); m.value = m.history[m.history.length - 1][1]; if (!s.labsDate || d > s.labsDate) s.labsDate = d; n++; });
      rec.forEach((r) => { const x = OS.record.importRow(s, clean(r.name), r.v, (r.d || dayKey()).slice(0, 10)); if (x && x.hit) n++; });
      s.fresh = false; s.sample = false;
    });
    if (con.length) { OS.connect.applyItems(con.map((r) => ({ ...r.it, d: (r.d || dayKey()).slice(0, 10), at: r.d && r.d.length > 10 ? new Date(r.d).toISOString() : r.it.at })), 'Microsoft 365 file'); n += con.length; }
    return n;
  }
  const HEALTH_RE = /\b(dr|doctor|clinic|dent|dental|dentist|physio|physical therapy|therap|appointment|appt|lab|labs|blood|scan|mri|ct|x-?ray|ultrasound|check-?up|physical|vaccin|shot|pharmacy|hospital|surgery|cardio|derm|eye|optom|ophthal|gp|nurse|health|medical|coach|trainer|massage|chiro|counsel|psych|ob|gyn|pediatric|follow-?up|screening|colonoscopy|mammogram|biopsy|infusion)\b/i;

  /* ── file intake ── */
  async function intake(file) {
    const name = file.name || 'file', ext = (/\.([a-z0-9]+)$/i.exec(name) || [])[1] || '', lower = ext.toLowerCase();
    if (file.size > 25 * 1024 * 1024) throw new Error('That file is larger than 25 MB. Export a smaller range and try again.');
    const today = dayKey();
    if (['xlsx', 'xlsm', 'docx', 'pptx'].includes(lower)) {
      const Z = unzip(new Uint8Array(await file.arrayBuffer()));
      if (lower === 'pptx') throw new Error('PowerPoint files hold slides, not data. Export from Excel or Word instead, or use Myo’s own PowerPoint export.');
      if (lower === 'docx') { const lines = await readDocx(Z), d = docDate(lines) || today; return { kind: 'results', file: name, src: 'Word', date: d, dateFound: d !== today, cands: (def) => linesToCands(lines, def) }; }
      const sheets = (await readXlsx(Z)).filter((sh) => sh.rows.length);
      if (!sheets.length) throw new Error('That workbook has no data in it.');
      const pick = Math.max(0, sheets.findIndex((sh) => /lab|result|vital|blood|health|weight|pressure/i.test(sh.name)));
      return { kind: 'results', file: name, src: 'Excel', date: today, sheets: sheets.map((sh) => ({ name: sh.name, n: sh.rows.length })), sheet: pick, rowsOf: (i) => sheets[i].rows, cands(def) { return rowsToCands(this.rowsOf(this.sheet), def); } };
    }
    const text = (await file.text()).slice(0, 8 * 1024 * 1024);
    if (lower === 'ics' || /BEGIN:VCALENDAR/i.test(text.slice(0, 2000))) { const ev = parseIcs(text); return { kind: 'events', file: name, list: ev, pick: new Set(ev.map((e, i) => (HEALTH_RE.test(`${e.why} ${e.where}`) && e.d >= dayKey(OS.addDays ? OS.addDays(new Date(), -30) : new Date()) ? i : -1)).filter((i) => i >= 0)) }; }
    if (lower === 'vcf' || /BEGIN:VCARD/i.test(text.slice(0, 2000))) { const pp = parseVcf(text); return { kind: 'people', file: name, list: pp, pick: new Set(pp.map((p, i) => (HEALTH_RE.test(`${p.role} ${p.org} ${p.name}`) ? i : -1)).filter((i) => i >= 0)) }; }
    const rows = csvRows(text);
    if (rows.length && rows[0].some((h) => /^first name$/i.test(h)) && rows[0].some((h) => /^(last name|e-?mail address)$/i.test(h))) { const pp = peopleFromCsv(rows); return { kind: 'people', file: name, list: pp, pick: new Set(pp.map((p, i) => (HEALTH_RE.test(`${p.role} ${p.org} ${p.name}`) ? i : -1)).filter((i) => i >= 0)) }; }
    return { kind: 'results', file: name, src: 'CSV', date: today, cands: (def) => rowsToCands(rows, def) };
  }

  /* ── saving files ── */
  const MIME = { xlsx: `${CTP}spreadsheetml.sheet`, docx: `${CTP}wordprocessingml.document`, pptx: `${CTP}presentationml.presentation`, ics: 'text/calendar', vcf: 'text/vcard', csv: 'text/csv' };
  async function save(name, data) {
    const ext = name.split('.').pop(), blob = data instanceof Blob ? data : new Blob([data], { type: MIME[ext] || 'application/octet-stream' }), dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: blob }); OS.toast(`Saved ${name}`); return true; } catch (e) { if (/declin|cancel|denied|abort/i.test(String((e && (e.code || e.message)) || e))) return false; } }
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast(`Downloaded ${name}`); return true;
  }
  const stamp = () => dayKey();
  const EXPORTS = {
    xlsx: (s) => { const w = workbook(s); return [`myo-health-data-${stamp()}.xlsx`, w.bytes, w.n]; },
    docx: (s) => [`myo-health-summary-${stamp()}.docx`, docx(summaryBlocks(s), 'Myo health summary'), 1],
    pptx: (s) => [`myo-health-summary-${stamp()}.pptx`, pptx(deckSlides(s), 'Myo health summary'), 6],
    ics: (s) => { const c = calendar(s); return c.n ? [`myo-calendar-${stamp()}.ics`, c.text, c.n] : null; },
    vcf: (s) => { const c = vcards(s); return c.n ? [`myo-care-team-${stamp()}.vcf`, c.text, c.n] : null; },
    csv: (s) => { const c = outlookCsv(s); return c.n ? [`myo-care-team-outlook-${stamp()}.csv`, c.text, c.n] : null; }
  };

  /* ── page ── */
  function counts(s) {
    const C = collect(s), cal = OS.care && OS.care.upcoming ? OS.care.upcoming(s, 365).length : 0;
    return { labs: C.labs.length, vit: C.vit.length, other: C.training.length + C.sleep.length + C.meals.length + C.hist.length, appts: C.appts.length, team: C.team.length, cal, latest: C.latest.length };
  }
  function exportTab(s) {
    const n = counts(s), card = (k, ic, title, what, btns) => `<section class="card of-card"><div class="of-badge of-${k}" aria-hidden="true">${ic}</div><div><h3>${title}</h3><p class="small">${what}</p><div class="row">${btns}</div></div></section>`;
    const btn = (k, label, off) => `<button class="btn sm${off ? ' ghost' : ''}" data-act="of-export" data-k="${k}"${off ? ' disabled' : ''}>${icon('download', 14)} ${label}</button>`;
    return `${s.sample ? '<div class="banner">You’re looking at sample data, so these files will hold sample data. Add your own labs and logs first.</div>' : ''}
      <div class="grid g-2 of-grid">
        ${card('x', 'XLSX', 'Excel workbook', `Every lab result with its date, normal and optimal range (${n.labs}), vital signs (${n.vit}), training, sleep, meals and health history (${n.other} rows), appointments (${n.appts}) and your care team (${n.team}), one sheet each, with filters on.`, btn('xlsx', 'Download .xlsx'))}
        ${card('w', 'DOCX', 'Word health summary', `An editable summary for a clinician: scores, your latest ${n.latest} results with normal ranges, vital signs, medicines and history, today’s plan, what’s coming up, your questions, and space for notes.`, btn('docx', 'Download .docx'))}
        ${card('p', 'PPTX', 'PowerPoint deck', 'Six slides: title, scores, results to talk about, vital signs, today’s plan, and questions and next steps. Good for a coach, a care team meeting or a family talk.', btn('pptx', 'Download .pptx'))}
        ${card('o', 'ICS', 'Outlook calendar and contacts', `${n.cal} things coming up in the next year (appointments, screenings, follow-ups) as a calendar file, and your ${n.team} care-team contacts for Outlook, phones and other apps.`, `${btn('ics', 'Calendar .ics', !n.cal)}${btn('vcf', 'Contacts .vcf', !n.team)}${btn('csv', 'Outlook .csv', !n.team)}`)}
      </div>
      <p class="fine">Files are made on this device and go wherever you save them, such as OneDrive, Teams or email. Mind entries, genetic data and brain recordings are never included. Anyone you give a file to can read it.</p>`;
  }
  function importTab(s) {
    const I = O.imp;
    const pickCard = `<section class="card"><div class="card-h"><h2>Bring a file into Myo</h2></div>
        <ul class="nr-list small">
          <li><b>Excel (.xlsx) or CSV</b>: lab results and vital signs. One row per result (date, test, value, unit), or one column per measure such as Date, Weight (kg), Resting HR. Sheets Myo exported read straight back in.</li>
          <li><b>Word (.docx)</b>: results typed or pasted into a document or a table, such as a letter from your clinic.</li>
          <li><b>Outlook calendar (.ics)</b>: health appointments into Care. Myo ticks the ones that look medical; you choose.</li>
          <li><b>Contacts (.vcf, or Outlook’s .csv export)</b>: doctors and coaches into your care team.</li></ul>
        <label class="btn of-file">${icon('upload', 14)} Choose a file<input type="file" class="sr" accept=".xlsx,.xlsm,.csv,.tsv,.txt,.docx,.ics,.vcf" data-change="of-file"></label>
        ${O.busy ? `<p class="small muted" role="status">${esc(O.busy)}</p>` : ''}
        <p class="fine">The file is read on this device and isn’t kept. Results pass the same name, unit and plausibility checks as the Health record import, and nothing is saved until you press Import.</p></section>`;
    if (!I) return pickCard;
    if (I.kind === 'results') {
      const list = I.cands(I.date).slice(0, 3000).map((c) => resolve(s, c)), ok = list.filter((r) => r.ok), miss = list.length - ok.length;
      const noDate = list.some((r) => !r.d || r.d === I.date);
      return `<section class="card" aria-label="Import preview"><div class="card-h"><h2>${esc(I.file)}</h2><button class="btn ghost sm" data-act="of-cancel">Cancel</button></div>
        ${I.sheets && I.sheets.length > 1 ? `<label class="small">Sheet <select data-change="of-sheet">${I.sheets.map((sh, i) => `<option value="${i}"${i === I.sheet ? ' selected' : ''}>${esc(sh.name)} (${sh.n} rows)</option>`).join('')}</select></label>` : ''}
        ${noDate ? `<label class="small of-date">Date for rows without one <input type="date" value="${esc(I.date)}" max="${dayKey()}" data-change="of-date"></label>${I.dateFound ? ' <span class="pill pill-muted">Found in the document</span>' : ''}` : ''}
        <p class="small"><b>${ok.length}</b> of ${list.length} rows can be imported${miss ? `; ${miss} can’t (the reason is in the last column)` : ''}.</p>
        ${list.length ? `<div class="tbl-wrap"><table class="tbl of-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Name in file</th><th scope="col">Value</th><th scope="col">Goes to</th></tr></thead><tbody>
          ${list.slice(0, 80).map((r) => `<tr class="${r.ok ? '' : 'of-no'}"><td>${esc((r.d || '').replace('T', ' '))}</td><td>${esc(r.name)}</td><td class="num">${Number.isFinite(r.v) ? esc(r.v) : '—'} ${esc(r.unit || '')}</td><td>${r.ok ? `${icon('check', 12)} ${esc(r.to)}` : esc(r.to)}</td></tr>`).join('')}
        </tbody></table></div>${list.length > 80 ? `<p class="fine">Showing the first 80 of ${list.length} rows.</p>` : ''}` : '<p class="small muted">No results were found. Myo looks for a test or measure name with a number next to it.</p>'}
        <div class="row"><button class="btn" data-act="of-import"${ok.length ? '' : ' disabled'}>Import ${ok.length} result${ok.length === 1 ? '' : 's'}</button></div></section>`;
    }
    const isEv = I.kind === 'events', L = I.list;
    return `<section class="card" aria-label="Import preview"><div class="card-h"><h2>${esc(I.file)}</h2><button class="btn ghost sm" data-act="of-cancel">Cancel</button></div>
      <p class="small">${L.length} ${isEv ? 'events' : 'contacts'} found. ${isEv ? 'Myo ticked the ones from the last 30 days onward that look like health appointments.' : 'Myo ticked the ones that look like health or fitness contacts.'} Change the ticks, then import.</p>
      <div class="row"><button class="chip-btn" data-act="of-all" data-v="1">Tick all</button><button class="chip-btn" data-act="of-all" data-v="0">Clear</button></div>
      <ul class="of-pick">${L.slice(0, 300).map((x, i) => `<li><label><input type="checkbox" data-change="of-tick" data-i="${i}"${I.pick.has(i) ? ' checked' : ''}> ${isEv ? `<b>${esc(x.d)}${x.time ? ` ${esc(x.time)}` : ''}</b> ${esc(x.why)}${x.where ? ` <span class="muted small">· ${esc(x.where)}</span>` : ''}${x.rec ? ' <span class="pill pill-muted">repeats: first date only</span>' : ''}` : `<b>${esc(x.name)}</b> <span class="muted small">${esc([x.role, x.org].filter(Boolean).join(' · '))}</span>`}</label></li>`).join('')}</ul>
      ${L.length > 300 ? `<p class="fine">Showing the first 300 of ${L.length}.</p>` : ''}
      <div class="row"><button class="btn" data-act="of-import"${I.pick.size ? '' : ' disabled'}>Import ${I.pick.size} ${isEv ? 'appointment' : 'contact'}${I.pick.size === 1 ? '' : 's'}</button></div></section>`;
  }
  function howTab() {
    const L = read().log || [], ex = L.filter((x) => /^export/.test(x.k)).length, im = L.filter((x) => /^import/.test(x.k)).length;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How it works</h2></div>
        <ul class="nr-list small"><li>Myo writes Excel, Word and PowerPoint files itself, in the open Office format (Office Open XML) that Microsoft 365, the Office apps, Google Docs, LibreOffice and Apple’s apps all open.</li>
          <li>Files are made and read on this device. Nothing is uploaded, and an imported file isn’t kept after you leave this page.</li>
          <li>Calendar files use the iCalendar standard and contacts use vCard, which Outlook, Google and Apple read.</li>
          <li>Mind entries, genetic data and brain recordings are never put in a file.</li></ul>
        <p class="small muted">On this device: ${ex} export${ex === 1 ? '' : 's'} and ${im} import${im === 1 ? '' : 's'} (counts only).</p></section>
      <section class="card"><div class="card-h"><h2>Not built yet</h2></div>
        <ul class="nr-list small"><li><b>OneDrive and Outlook sync.</b> Saving straight to OneDrive or reading your Outlook calendar needs Myo registered as an app in Microsoft Entra, then your sign-in with Microsoft. Until then, save files to OneDrive yourself.</li>
          <li><b>Teams and SharePoint.</b> Workplace sharing would follow the organizations pilot.</li>
          <li><b>Old Office formats.</b> .xls and .doc files need saving as .xlsx or .docx first.</li></ul>
        <div class="row"><a class="btn ghost sm" href="#report">Report page</a>${OS.views.adopt ? '<a class="btn ghost sm" href="#adopt">FHIR export</a>' : ''}</div></section></div>`;
  }

  OS.register('office', {
    title: 'Microsoft 365 files', icon: 'office',
    render(s) {
      const TABS = [['export', 'Export'], ['import', 'Import'], ['how', 'How it works']];
      const body = { export: exportTab, import: importTab, how: howTab }[O.tab](s);
      return `${OS.ui.head('Excel · Word · PowerPoint · Outlook', 'Microsoft 365 files', 'Take your data out as Excel, Word, PowerPoint and Outlook files, and bring results, appointments and contacts in from them. Everything happens on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Microsoft 365 files">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${O.tab === k}" data-act="of-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('of-tab', (el) => { O.tab = el.dataset.t; OS.render(); });
  OS.act('of-export', async (el) => {
    const k = el.dataset.k; let out = null;
    try { out = EXPORTS[k] && EXPORTS[k](OS.state); } catch (e) { if (OS.logError) OS.logError('error', String((e && e.message) || e), 'office export'); OS.toast('Couldn’t make that file. Please try again.'); return; }
    if (!out) { OS.toast('Nothing to put in that file yet'); return; }
    if (await save(out[0], out[1])) log(`export-${k}`, out[2]);
  });
  OS.change('of-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    O.busy = `Reading ${f.name}…`; O.imp = null; rerender();
    try { O.imp = await intake(f); O.busy = ''; } catch (e) { O.busy = ''; O.imp = null; OS.toast(e.message || 'Couldn’t read that file.'); }
    rerender();
  });
  OS.change('of-sheet', (el) => { if (O.imp) { O.imp.sheet = +el.value; OS.render(); } });
  OS.change('of-date', (el) => { if (O.imp && /^\d{4}-\d{2}-\d{2}$/.test(el.value)) { O.imp.date = el.value; OS.render(); } });
  OS.change('of-tick', (el) => { if (!O.imp || !O.imp.pick) return; const i = +el.dataset.i; if (el.checked) O.imp.pick.add(i); else O.imp.pick.delete(i); OS.render(); });
  OS.act('of-all', (el) => { if (!O.imp || !O.imp.pick) return; O.imp.pick = el.dataset.v === '1' ? new Set(O.imp.list.slice(0, 300).map((_, i) => i)) : new Set(); OS.render(); });
  OS.act('of-cancel', () => { O.imp = null; OS.render(); });
  OS.act('of-import', () => {
    const I = O.imp; if (!I) return; let n = 0;
    if (I.kind === 'results') {
      n = applyResults(I.cands(I.date).slice(0, 3000).map((c) => resolve(OS.state, c)));
      if (n && OS.logEvent) OS.logEvent('labs', `${n} result${n === 1 ? '' : 's'} imported`, `From ${I.src}: ${I.file}`.slice(0, 200), { route: 'record' });
    } else {
      const picked = [...I.pick].map((i) => I.list[i]).filter(Boolean);
      OS.update((s) => {
        s.care = s.care || {}; ['appts', 'team', 'routines', 'questions'].forEach((k) => { s.care[k] = s.care[k] || []; });
        if (I.kind === 'events') picked.forEach((e) => { if (s.care.appts.some((a) => a.d === e.d && (a.time || '') === (e.time || '') && (a.why || '') === e.why)) return; s.care.appts.push({ id: OS.uid(), d: e.d, time: e.time || '', who: '', where: e.where || '', why: e.why }); n++; });
        else picked.forEach((p) => { if (s.care.team.some((t) => nk(t.name) === nk(p.name))) return; s.care.team.push({ id: OS.uid(), name: p.name, role: p.role, org: p.org, phone: p.phone, email: p.email, url: p.url }); n++; });
      }, { keepSample: true });
    }
    log(`import-${I.kind}`, n);
    O.imp = null; OS.render();
    OS.toast(n ? `Imported ${n} ${I.kind === 'results' ? 'result' : I.kind === 'events' ? 'appointment' : 'contact'}${n === 1 ? '' : 's'}` : 'Nothing new to import: everything was already in Myo');
  });

  OS.office = {
    KEY, read, zip, unzip, xlsx, docx, pptx, save, collect, workbook, summaryBlocks, deckSlides, calendar, vcards, outlookCsv,
    csvRows, readXlsx, readDocx, parseIcs, parseVcf, parseDate, rowsToCands, linesToCands, resolve, applyResults, intake, state: O,
    summary() { const L = read().log || []; const last = L.filter((x) => /^export/.test(x.k)).slice(-1)[0]; return { filesExported: L.filter((x) => /^export/.test(x.k)).length, filesImported: L.filter((x) => /^import/.test(x.k)).length, lastExport: last ? dayKey(new Date(last.at)) : null }; },
    status() { const n = (read().log || []).length; return n ? [`${n} file${n === 1 ? '' : 's'} in or out`, 'good'] : ['Excel, Word, PowerPoint, Outlook', 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-5.02eb411310.js.map
