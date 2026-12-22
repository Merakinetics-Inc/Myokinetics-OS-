/* ═══ MYO — METABOLIC TEST: what a breath-by-breath test says about your engine and your fuel ═══
   A metabolic (VO₂max) test measures the oxygen you use and the carbon dioxide you make, breath by breath. This page
   reads the data file or the report from any analyser and works out, on this device:
   Results  · VO₂max, the two breathing thresholds, where fat use peaks, oxygen per heartbeat, resting calories
   Fuel     · fat and carbohydrate burned at any pulse, and what a session of any length costs
   Zones    · three training zones set by the member's own thresholds instead of 220 minus age
   Add      · a CSV or text export from the analyser, or the numbers typed from the report
   Method   · the published equations, what they can't tell, sources
   Methods: fat and carbohydrate from Péronnet and Massicotte (1991); resting calories from Weir (1949); first threshold
   as the bend in CO₂ against O₂ (V-slope, Beaver 1986); second as the bend in breathing against CO₂; VO₂max as the
   highest 30-second average. Myo's own code; it works with files from any maker and is affiliated with none.
   Privacy: tests stay on this device (localStorage "myo-metab"), are in "Download my data" and go with "Delete my data".
   Only a VO₂max the member chooses to use across Myo joins their record. Fitness information, not a heart or lung test. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;
  const KEY = 'myo-metab';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { tests: Array.isArray(d && d.tests) ? d.tests : [] }; } catch { return { tests: [] }; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify({ tests: d.tests.slice(-24) })); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const MB = { tab: 'res', id: null, ex: false, hr: null, min: 45, err: '', msg: '' };
  const TABS = [['res', 'Results'], ['fuel', 'Fuel'], ['zones', 'Zones'], ['add', 'Add a test'], ['how', 'How it works']];
  const SRC = {
    beaver: ['A new method for detecting anaerobic threshold by gas exchange', 3087938, 'Beaver 1986'],
    peronnet: ['Table of nonprotein respiratory quotient: an update', 1645211, 'Péronnet 1991'],
    weir: ['New methods for calculating metabolic rate with special reference to protein metabolism', 15394301, 'Weir 1949'],
    achten: ['Determination of the exercise intensity that elicits maximal fat oxidation', 11782653, 'Achten 2002'],
    mandsager: ['Association of cardiorespiratory fitness with long-term mortality among adults undergoing exercise treadmill testing', 30646252, 'Mandsager 2018'],
    friend: ['Updated reference standards for cardiorespiratory fitness measured with cardiopulmonary exercise testing: data from the FRIEND registry', 34809986, 'Kaminsky 2022']
  };
  const cite = (...k) => `<span class="mtb-cite">${k.map((x) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${SRC[x][1]}/" target="_blank" rel="noopener" title="${esc(SRC[x][0])}">${esc(SRC[x][2])}</a>`).join(' ')}</span>`;
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ── the science: litres a minute in, grams and kilocalories a minute out ── */
  // energy per gram is set so the total matches the measured energy of a litre of oxygen (4.69 kcal burning fat, 5.05
  // burning carbohydrate); carbohydrate is counted as glucose, as in the equations
  const KF = 9.42, KC = 3.71;
  // above a ratio of 1 the extra CO₂ comes from buffering acid, not from fuel, so everything counts as carbohydrate
  function fuel(vo2, vco2) {
    const rer = vco2 / vo2;
    if (rer >= 1) { const kcal = 5.05 * vo2; return { rer, fat: 0, carb: kcal / KC, fatK: 0, carbK: kcal, kcal }; }
    const fat = Math.max(0, 1.6946 * vo2 - 1.7012 * vco2), carb = Math.max(0, 4.585 * vco2 - 3.2255 * vo2);
    return { rer, fat, carb, fatK: fat * KF, carbK: carb * KC, kcal: fat * KF + carb * KC };
  }
  const restKcal = (vo2, vco2) => (3.941 * vo2 + 1.106 * vco2) * 1440;
  // one bend in a straight line: least squares on [1, x, max(0, x − c)], trying every point as the bend
  function bend(x, y) {
    const n = x.length; if (n < 10) return null;
    const fit = (cols) => {
      const m = cols.length, A = cols.map((a) => cols.map((b) => a.reduce((s, v, i) => s + v * b[i], 0)).concat(a.reduce((s, v, i) => s + v * y[i], 0)));
      for (let i = 0; i < m; i++) { let p = i; for (let j = i + 1; j < m; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; if (Math.abs(A[p][i]) < 1e-12) return null; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < m; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k <= m; k++) A[j][k] -= f * A[i][k]; } }
      const b = A.map((row, i) => row[m] / row[i]); let sse = 0;
      for (let i = 0; i < n; i++) { const e = y[i] - cols.reduce((s, c, k) => s + c[i] * b[k], 0); sse += e * e; }
      return { b, sse };
    };
    const one = x.map(() => 1), base = fit([one, x]); let best = null;
    const lo = Math.max(3, Math.floor(n * 0.2)), hi = n - lo;
    for (let i = lo; i < hi; i++) { const F = fit([one, x, x.map((v) => Math.max(0, v - x[i]))]); if (F && (!best || F.sse < best.sse)) best = { ...F, at: x[i] }; }
    if (!best || !base) return null;
    // the bend counts only when the line steepens and two lines fit clearly better than one
    return best.b[2] > 0.08 * Math.abs(best.b[1]) && best.sse < base.sse * 0.75 ? { at: best.at, before: best.b[1], after: best.b[1] + best.b[2] } : null;
  }
  // rows: {t seconds, hr, vo2, vco2 (L/min), ve (L/min)} → averages over `sec` seconds
  function bins(rows, sec) {
    const out = [], by = new Map();
    rows.forEach((r) => { const k = Math.floor(r.t / sec); if (!by.has(k)) by.set(k, []); by.get(k).push(r); });
    [...by.keys()].sort((a, b) => a - b).forEach((k) => { const g = by.get(k), av = (f) => { const v = g.map((r) => r[f]).filter((z) => Number.isFinite(z)); return v.length ? mean(v) : null; }; const vo2 = av('vo2'), vco2 = av('vco2'); if (vo2 && vco2) out.push({ t: (k + 0.5) * sec, vo2, vco2, hr: av('hr'), ve: av('ve') }); });
    return out;
  }
  function analyse(rows, kg, type) {
    const B = bins(rows, 10), W = bins(rows, 30);
    if (B.length < 3) throw new Error('That file has too little data: a test needs at least a few minutes of oxygen and carbon dioxide readings.');
    if (type === 'rest') {
      const v = mean(B.map((b) => b.vo2)), c = mean(B.map((b) => b.vco2));
      return { type, rmr: Math.round(restKcal(v, c)), rer: +(c / v).toFixed(2), restHr: B.some((b) => b.hr) ? Math.round(mean(B.map((b) => b.hr).filter(Boolean))) : null, mins: Math.round((B[B.length - 1].t - B[0].t) / 60) };
    }
    const pk = W.slice().sort((a, b) => b.vo2 - a.vo2)[0] || B[B.length - 1], peakL = pk.vo2;
    // only the rising part of the test: warm-up from the lowest point, up to the peak
    const end = B.reduce((m, b, i) => (b.vo2 > B[m].vo2 ? i : m), 0); let start = 0; for (let i = 0; i <= end * 0.4; i++) if (B[i].vo2 < B[start].vo2) start = i;
    const R = B.slice(start, end + 1).sort((a, b) => a.vo2 - b.vo2);
    const hrAt = (v) => { const N = R.filter((b) => b.hr && Math.abs(b.vo2 - v) <= peakL * 0.08); return N.length ? Math.round(mean(N.map((b) => b.hr))) : null; };
    const withVe = R.filter((b) => b.ve);
    let v2 = null; const b2 = withVe.length > 12 ? bend(withVe.map((b) => b.vco2), withVe.map((b) => b.ve)) : null;
    if (b2) { const n = withVe.reduce((m, b) => (Math.abs(b.vco2 - b2.at) < Math.abs(m.vco2 - b2.at) ? b : m)); v2 = n.vo2 > peakL * 0.6 ? n.vo2 : null; }
    const low = v2 ? R.filter((b) => b.vo2 <= v2) : R.filter((b) => b.vo2 <= peakL * 0.9), b1 = low.length > 10 ? bend(low.map((b) => b.vo2), low.map((b) => b.vco2)) : null;
    const v1 = b1 && b1.at < (v2 || peakL) * 0.97 ? b1.at : null;
    const F = R.map((b) => ({ ...b, ...fuel(b.vo2, b.vco2) })), smooth = F.map((b, i) => mean(F.slice(Math.max(0, i - 2), i + 3).map((z) => z.fat))), mi = smooth.reduce((m, v, i) => (v > smooth[m] ? i : m), 0);
    const hrs = B.map((b) => b.hr).filter(Boolean), step = Math.max(1, Math.floor(F.length / 60));
    return { type: 'ex', kg, peakL: +peakL.toFixed(2), vo2max: kg ? r1((peakL * 1000) / kg) : null, hrMax: hrs.length ? Math.round(Math.max(...hrs)) : null, rerMax: +(pk.vco2 / pk.vo2).toFixed(2),
      vt1: v1 ? { hr: hrAt(v1), pct: Math.round((v1 / peakL) * 100) } : null, vt2: v2 ? { hr: hrAt(v2), pct: Math.round((v2 / peakL) * 100) } : null,
      fatMax: smooth[mi] > 0.05 ? { hr: F[mi].hr ? hrAt(F[mi].vo2) : null, g: +smooth[mi].toFixed(2), pct: Math.round((F[mi].vo2 / peakL) * 100) } : null,
      o2pulse: pk.hr ? r1((peakL * 1000) / pk.hr) : null, mins: Math.round((B[B.length - 1].t - B[0].t) / 60),
      pts: F.filter((b, i) => i % step === 0).map((b) => [b.hr ? Math.round(b.hr) : null, +b.vo2.toFixed(3), +b.vco2.toFixed(3)]) };
  }

  /* ── reading a file from any analyser: comma, semicolon or tab; one or two header rows; L, mL or mL/kg ── */
  function parseFile(text, kg) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
    const D = [';', '\t', ','].map((c) => [c, lines.slice(0, 40).reduce((m, l) => Math.max(m, l.split(c).length), 0)]).sort((a, b) => b[1] - a[1])[0][0];
    const cells = lines.map((l) => l.split(D).map((x) => x.trim().replace(/^"|"$/g, '')));
    const nm = (x) => String(x || '').toLowerCase().replace(/[₂²]/g, '2').replace(/v[̇'’]|v̇/g, 'v').replace(/\s+/g, ' ');
    const isV = (x) => /(^|[^a-z])v ?\.?o2/.test(nm(x)) && !/(max|peak|pred|%|\/hr|pulse)/.test(nm(x)), isC = (x) => /v ?\.?co2/.test(nm(x)) && !/(ve ?\/|\/ ?v|%)/.test(nm(x));
    const h = cells.findIndex((row) => row.some(isV) && row.some(isC));
    if (h < 0) throw new Error('Myo couldn’t find oxygen (VO2) and carbon dioxide (VCO2) columns in that file. Export the breath-by-breath or averaged data as CSV, or type the numbers from the report below.');
    const units = cells[h + 1] && cells[h + 1].some((c) => /ml|l\/|bpm|min/i.test(c)) ? cells[h + 1] : [], head = cells[h].map((c, i) => `${nm(c)} ${nm(units[i])}`);
    const num = (x) => { if (x == null) return null; let z = String(x).trim(); if (D !== ',' && /^-?\d+,\d+$/.test(z)) z = z.replace(',', '.'); const v = parseFloat(z); return Number.isFinite(v) ? v : null; };
    const time = (x) => { const p = String(x || '').trim().split(':').map(Number); return p.length > 1 && p.every(Number.isFinite) ? p.reduce((a, b) => a * 60 + b, 0) : num(x); };
    const find = (f) => head.findIndex(f), perKg = (x) => /kg/.test(x);
    const iv = [find((x) => isV(x) && !perKg(x)), find((x) => isV(x))].find((i) => i >= 0), ic = [find((x) => isC(x) && !perKg(x)), find((x) => isC(x))].find((i) => i >= 0);
    const it = find((x) => /^(t|time|elapsed|duration|ex time|time_s|seconds)\b/.test(x)), ih = find((x) => /(^hr\b|heart|bpm|pulse rate)/.test(x) && !/\/ ?hr/.test(x)), ie = find((x) => /^(ve|v\.e|v e|minute vent|ventilation)\b/.test(x) && !/\//.test(x.split(' ')[0]));
    const body = cells.slice(h + 1), scale = (i) => {
      const v = body.map((r) => num(r[i])).filter((z) => z != null && z > 0), mx = v.length ? Math.max(...v) : 0;
      if (perKg(head[i]) || (mx >= 12 && mx < 110)) { if (!kg) throw new Error('That file gives oxygen per kilogram. Add your weight in your profile first.'); return kg / 1000; }
      return mx >= 110 ? 0.001 : 1;
    };
    const sv = scale(iv), sc = scale(ic), tmax = it >= 0 ? Math.max(...body.map((r) => time(r[it]) || 0)) : 0, tm = it >= 0 && tmax < 60 && body.length > 40 && !String((body[1] || [])[it]).includes(':') ? 60 : 1;
    const rows = body.map((r, i) => ({ t: it >= 0 ? (time(r[it]) || 0) * tm : i * 5, vo2: (num(r[iv]) || 0) * sv, vco2: (num(r[ic]) || 0) * sc, hr: ih >= 0 ? num(r[ih]) || null : null, ve: ie >= 0 ? num(r[ie]) || null : null })).filter((r) => r.vo2 > 0.08 && r.vo2 < 9 && r.vco2 > 0.05 && r.vco2 < 11);
    if (rows.length < 12) throw new Error('That file has too few usable readings.');
    return rows;
  }

  /* ── an example test so the page can be explored before a real one (labelled everywhere) ── */
  function example(kg = 82) {
    const rows = []; let a = 9; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647 - 0.5; };
    for (let t = 0; t <= 720; t += 5) {
      const v = 0.9 + 3.04 * (t / 720), c = 0.72 + 0.87 * (Math.min(v, 2.1) - 0.9) + 1.15 * Math.max(0, Math.min(v, 3.2) - 2.1) + 1.6 * Math.max(0, v - 3.2), c2 = 0.72 + 0.87 * 1.2 + 1.15 * 1.1;
      rows.push({ t, vo2: v + rnd() * 0.05, vco2: c + rnd() * 0.05, ve: 3 + 26 * c + 20 * Math.max(0, c - c2) + rnd() * 1.5, hr: Math.round(94 + 92 * ((v - 0.9) / 3.04) + rnd() * 2) });
    }
    return { id: 'example', d: dayKey(), src: 'Example', ...analyse(rows, kg, 'ex') };
  }

  /* ── reading back a test: fuel at any pulse ── */
  function fuelAt(T, hr) {
    const P = (T.pts || []).filter((p) => p[0]).sort((a, b) => a[0] - b[0]); if (P.length < 4) return null;
    const near = P.map((p) => [Math.abs(p[0] - hr), p]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
    return fuel(mean(near.map((p) => p[1])), mean(near.map((p) => p[2])));
  }
  function zones(T) {
    if (!T.vt1 || !T.vt1.hr) return null;
    const a = T.vt1.hr, b = T.vt2 && T.vt2.hr, m = T.hrMax;
    return [['Easy', `Below ${a}`, 'You can talk in full sentences. Builds endurance with little fatigue: most weekly minutes belong here.'],
      ['Steady', b ? `${a} to ${b}` : `Above ${a}`, 'Short sentences only. Tempo work and race pace for longer events.'],
      ['Hard', b ? `Above ${b}${m ? ` (up to ${m})` : ''}` : 'Needs your second threshold', 'A few words at a time. Intervals: a small share of the week, with easy days around them.']];
  }

  /* ── pieces ── */
  const all = () => read().tests.slice().sort((a, b) => a.d.localeCompare(b.d));
  const current = () => { const L = all().filter((t) => t.type !== 'rest'); if (MB.ex || !L.length) return MB.ex ? example(OS.state.profile && OS.state.profile.weightKg) : null; return L.find((t) => t.id === MB.id) || L[L.length - 1]; };
  const exTag = (T) => (T.id === 'example' ? '<span class="chip">Example, not your data</span>' : `<span class="muted small">${esc(fmtDate ? fmtDate(T.d) : T.d)} · ${esc(T.src || 'Test')}</span>`);
  const tile = (l, v, u, note) => `<div class="mtb-t"><span>${esc(l)}</span><b class="num">${v == null ? '—' : esc(v)}</b><small>${esc(u || '')}</small>${note ? `<em>${note}</em>` : ''}</div>`;
  const empty = () => `<section class="card"><div class="card-h"><h2>No metabolic test yet</h2></div>
      <p>A metabolic test is the mask test on a treadmill or bike. It takes about 10 to 15 minutes and shows how much oxygen you can use, where your body switches from mostly fat to mostly carbohydrate, and the pulse where training gets hard. Gyms, universities, sports clinics and some health clubs offer it.</p>
      <div class="row"><button class="btn" data-act="mtb-tab" data-t="add">${icon('upload', 16)} Add my test</button><button class="btn ghost" data-act="mtb-example">See an example</button></div>
      <p class="fine">A maximal test pushes you to your limit. If you have heart, lung or blood-pressure problems, chest pain, or you are pregnant or recovering from surgery, ask your clinician first.</p></section>`;

  // two lines in one unit: energy from fat and from carbohydrate, a minute, against pulse
  function chart(T) {
    const P = (T.pts || []).filter((p) => p[0]).sort((a, b) => a[0] - b[0]); if (P.length < 6) return '';
    // one point for every three beats, each averaged with its neighbours, so the line shows the trend and not single breaths
    const G = new Map(); P.forEach((p) => { const k = Math.round(p[0] / 3) * 3; if (!G.has(k)) G.set(k, []); G.get(k).push(p); });
    const Q = [...G.keys()].sort((a, b) => a - b).map((k) => [k, mean(G.get(k).map((z) => z[1])), mean(G.get(k).map((z) => z[2]))]); if (Q.length < 5) return '';
    const S = Q.map((p, i) => { const g = Q.slice(Math.max(0, i - 1), i + 2), F = fuel(mean(g.map((z) => z[1])), mean(g.map((z) => z[2]))); return [p[0], F.fatK, F.carbK]; });
    const W = 640, H = 250, L = 38, Rr = 104, Tt = 14, B = 30, x0 = S[0][0], x1 = S[S.length - 1][0], ym = Math.ceil(Math.max(...S.map((p) => Math.max(p[1], p[2]))) / 5) * 5, X = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - Rr), Y = (v) => H - B - (v / ym) * (H - B - Tt);
    const path = (k) => S.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join(''), e = S[S.length - 1];
    const mark = (hr, t, dy) => (hr && hr > x0 && hr < x1 ? `<line x1="${X(hr)}" x2="${X(hr)}" y1="${Tt}" y2="${H - B}" class="mtb-th"/><text x="${X(hr) + 4}" y="${Tt + dy}" class="mtb-tl">${t}</text>` : '');
    const ticks = []; for (let h = Math.ceil(x0 / 20) * 20; h <= x1; h += 20) ticks.push(h);
    const grid = []; for (let v = 0; v <= ym; v += ym > 15 ? 5 : 2.5) grid.push(v);
    return `<figure class="mtb-fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Energy from fat and from carbohydrate against pulse. The fuel table on this page has the same numbers." data-mtb-chart="${esc(JSON.stringify({ S: S.map((p) => [p[0], +p[1].toFixed(1), +p[2].toFixed(1)]), L, W, Rr, x0, x1 }))}">
        ${grid.map((v) => `<line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" class="mtb-g"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="mtb-ax">${v}</text>`).join('')}
        ${ticks.map((h) => `<text x="${X(h)}" y="${H - 10}" text-anchor="middle" class="mtb-ax">${h}</text>`).join('')}
        ${mark(T.fatMax && T.fatMax.hr, 'Most fat', 10)}${mark(T.vt1 && T.vt1.hr, 'Threshold 1', 24)}${mark(T.vt2 && T.vt2.hr, 'Threshold 2', 10)}
        <path d="${path(1)}" class="mtb-l1"/><path d="${path(2)}" class="mtb-l2"/>
        <circle cx="${X(e[0])}" cy="${Y(e[1])}" r="4" class="mtb-d1"/><circle cx="${X(e[0])}" cy="${Y(e[2])}" r="4" class="mtb-d2"/>
        <text x="${X(e[0]) + 9}" y="${Y(e[1]) + 4}" class="mtb-dl">Fat</text><text x="${X(e[0]) + 9}" y="${Y(e[2]) + 4}" class="mtb-dl">Carbohydrate</text>
        <line class="mtb-x" y1="${Tt}" y2="${H - B}" visibility="hidden"/></svg><div class="mtb-tip" hidden></div>
      <figcaption class="fine">Kilocalories a minute, by pulse (beats a minute)</figcaption></figure>`;
  }

  function resTab(s) {
    const T = current(), rest = all().filter((t) => t.type === 'rest').slice(-1)[0]; if (!T && !rest) return empty();
    let out = '';
    if (T) {
      const L = OS.longevity, sex = s.profile && s.profile.sex, age = s.profile && s.profile.age, fa = L && T.vo2max && sex ? L.fitnessAge(sex, T.vo2max) : null, used = s.longevity && +s.longevity.vo2 === T.vo2max;
      out += `<section class="card"><div class="card-h"><h2>Your engine</h2>${exTag(T)}</div>
        <div class="mtb-ts">${tile('VO₂max', T.vo2max, 'mL/kg/min', fa && age ? `typical at age ${Math.round(fa)}` : '')}${tile('Threshold 1', T.vt1 && T.vt1.hr, 'beats a minute', T.vt1 ? `${T.vt1.pct}% of your maximum` : 'not clear in this test')}${tile('Threshold 2', T.vt2 && T.vt2.hr, 'beats a minute', T.vt2 ? `${T.vt2.pct}% of your maximum` : 'not clear in this test')}${tile('Most fat used at', T.fatMax && T.fatMax.hr, 'beats a minute', T.fatMax && T.fatMax.g ? `${T.fatMax.g} g of fat a minute` : '')}${tile('Highest pulse', T.hrMax, 'beats a minute')}${T.o2pulse ? tile('Oxygen a heartbeat', T.o2pulse, 'mL at your peak') : ''}</div>
        <ul class="small bc-ref">
          <li><b>VO₂max</b> is the most oxygen you can use. Higher fitness goes with longer life in large studies.${cite('mandsager')}${fa && age ? ` Yours is typical of someone aged ${Math.round(fa)}${age > fa + 0.5 ? `, ${Math.round(age - fa)} years younger than you` : ''}.${cite('friend')}` : ''}</li>
          <li><b>Threshold 1</b> is where breathing first picks up. Below it you can go for hours.${cite('beaver')}</li>
          <li><b>Threshold 2</b> is where breathing runs away from you. Above it the clock is ticking.</li>
          ${T.rerMax && T.rerMax < 1.05 ? '<li>Your breathing ratio stayed under 1.05 at the end, so you may not have reached your true maximum. Treat VO₂max as a minimum.</li>' : ''}</ul>
        ${T.id !== 'example' && T.vo2max ? `<div class="row"><button class="btn ${used ? 'ghost' : ''} sm" data-act="mtb-use" ${used ? 'disabled' : ''}>${used ? `${icon('check', 15)} Used across Myo` : 'Use this VO₂max across Myo'}</button><span class="fine">Longevity, Full body check, Optimize and your twin will use it instead of an estimate.</span></div>` : ''}</section>`;
    }
    if (rest) out += `<section class="card"><div class="card-h"><h2>At rest</h2><span class="muted small">${esc(rest.d)} · ${esc(rest.src)}</span></div>
        <div class="mtb-ts">${tile('Resting calories', rest.rmr ? rest.rmr.toLocaleString() : null, 'kcal a day')}${rest.rer ? tile('Breathing ratio', rest.rer, 'CO₂ ÷ O₂', rest.rer <= 0.8 ? 'mostly fat' : rest.rer >= 0.9 ? 'mostly carbohydrate' : 'a mix') : ''}${rest.restHr ? tile('Pulse', rest.restHr, 'beats a minute') : ''}</div>
        <p class="small">What your body burns lying still all day, before moving or eating.${cite('weir')} The ratio at rest changes with your last meals, so it says what you burned that morning, not what kind of body you have.</p></section>`;
    const E = all().filter((t) => t.type !== 'rest');
    if (E.length > 1) out += `<section class="card"><div class="card-h"><h2>Test to test</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Your metabolic tests over time</caption><thead><tr><th scope="col">Date</th><th scope="col">VO₂max</th><th scope="col">Threshold 1</th><th scope="col">Threshold 2</th><th scope="col">Most fat at</th><th scope="col"><span class="sr">Open</span></th></tr></thead><tbody>${E.slice().reverse().map((t) => `<tr><th scope="row">${esc(t.d)}</th><td class="num">${t.vo2max == null ? '—' : t.vo2max}</td><td class="num">${(t.vt1 && t.vt1.hr) || '—'}</td><td class="num">${(t.vt2 && t.vt2.hr) || '—'}</td><td class="num">${(t.fatMax && t.fatMax.hr) || '—'}</td><td><button class="link small" data-act="mtb-open" data-id="${esc(t.id)}">Open</button></td></tr>`).join('')}</tbody></table></div><p class="fine">Compare tests done on the same machine, at the same time of day, with similar meals before. Different analysers can differ by several percent.</p></section>`;
    if (T && T.id !== 'example') out += `<div class="row"><button class="btn ghost sm danger-t" data-act="mtb-del" data-id="${esc(T.id)}">Delete this test</button></div>`;
    return out;
  }
  function fuelTab() {
    const T = current(); if (!T) return empty();
    const P = (T.pts || []).filter((p) => p[0]); if (P.length < 6) return `<section class="card"><div class="card-h"><h2>Fuel needs the data file</h2></div><p>This test was typed from a report. Add the analyser’s data file and Myo can work out fat and carbohydrate at every pulse.</p><div class="row"><button class="btn" data-act="mtb-tab" data-t="add">Add the file</button></div></section>`;
    const lo = Math.min(...P.map((p) => p[0])), hi = Math.max(...P.map((p) => p[0])), hr = Math.max(lo, Math.min(hi, MB.hr || (T.fatMax && T.fatMax.hr) || Math.round((lo + hi) / 2))); MB.hr = hr;
    const rows = []; for (let h = Math.ceil(lo / 10) * 10; h <= hi; h += 10) rows.push([h, fuelAt(T, h)]);
    return `<section class="card"><div class="card-h"><h2>What you burn, and where</h2>${exTag(T)}</div>${chart(T)}
        <p class="small">The harder you work, the more of your energy comes from carbohydrate. Fat use climbs, peaks, then falls away.${cite('achten', 'peronnet')}</p></section>
      <section class="card"><div class="card-h"><h2>Plan a session</h2></div>
        <div class="mtb-plan"><label>Pulse <b class="num" id="mtb-hrv">${hr}</b><input type="range" min="${lo}" max="${hi}" value="${hr}" data-change="mtb-plan" data-k="hr" id="mtb-hr"></label><label>Minutes <input type="number" min="5" max="600" step="5" value="${MB.min}" data-change="mtb-plan" data-k="min" id="mtb-min"></label></div>
        <div id="mtb-plan-out">${planOut(T, hr)}</div>
        <p class="fine">For steady work at one pulse. On long sessions pulse drifts up and fuel shifts toward fat. More fat burned in a session does not by itself mean more fat lost: that depends on food and activity across the week.</p></section>
      <section class="card"><details><summary><b>The same numbers as a table</b></summary><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Fuel by pulse</caption><thead><tr><th scope="col">Pulse</th><th scope="col">Calories a minute</th><th scope="col">Fat, g a minute</th><th scope="col">Carbohydrate, g a minute</th><th scope="col">Share from fat</th></tr></thead><tbody>${rows.map(([h, F]) => `<tr><th scope="row">${h}</th><td class="num">${r1(F.kcal)}</td><td class="num">${F.fat.toFixed(2)}</td><td class="num">${F.carb.toFixed(2)}</td><td class="num">${Math.round((F.fatK / F.kcal) * 100)}%</td></tr>`).join('')}</tbody></table></div></details></section>`;
  }
  function planOut(T, hr) {
    const F = fuelAt(T, hr), m = MB.min; if (!F) return '';
    return `<div class="mtb-ts">${tile('Energy', Math.round(F.kcal * m).toLocaleString(), 'kcal')}${tile('Carbohydrate', Math.round(F.carb * m), 'grams')}${tile('Fat', Math.round(F.fat * m), 'grams')}${tile('Share from fat', `${Math.round((F.fatK / F.kcal) * 100)}%`, 'of the energy')}</div>`;
  }
  function zonesTab(s) {
    const T = current(); if (!T) return empty();
    const Z = zones(T), R = OS.procedure ? OS.procedure.recovery(s) : null, paused = R && R.phase === 'recovering', age = s.profile && s.profile.age;
    if (!Z) return `<section class="card"><div class="card-h"><h2>No thresholds in this test</h2></div><p>Myo couldn’t see a clear first threshold. If your report gives one, add the test again and type the pulse at each threshold.</p><div class="row"><button class="btn" data-act="mtb-tab" data-t="add">Add from the report</button></div></section>`;
    return `${paused ? `<div class="banner warn" role="status">Hard training is paused while you recover from ${esc(R.name)}. Stay with what your surgical team allows; these zones will be here when they clear you.</div>` : ''}
      <section class="card"><div class="card-h"><h2>Your three zones</h2>${exTag(T)}</div>
        <ol class="mtb-z">${Z.map(([n, r, d], i) => `<li data-z="${i + 1}"><b>${n}</b><span class="num">${esc(r)}</span><p class="small">${esc(d)}</p></li>`).join('')}</ol>
        ${age && T.hrMax ? `<p class="small">The usual shortcut, 220 minus age, would put your highest pulse at ${220 - age}. Your test reached ${T.hrMax}.</p>` : ''}
        <div class="row"><a class="btn ghost sm" href="#training">Open Training</a><a class="btn ghost sm" href="#twinlive">Watch my pulse live</a></div>
        <p class="fine">Retest after 8 to 12 weeks of regular training: thresholds move before VO₂max does.</p></section>`;
  }
  function addTab(s) {
    const kg = s.profile && s.profile.weightKg;
    const f = (id, l, u, extra = '') => `<label class="field" for="mtb-${id}"><span>${l} <em>${u}</em></span><input id="mtb-${id}" name="${id}" type="number" step="any" ${extra}></label>`;
    return `${MB.err ? `<div class="banner warn" role="alert">${esc(MB.err)}</div>` : ''}
      <section class="card"><div class="card-h"><h2>From the analyser’s file</h2></div>
        <p class="small">Ask the test center for the data export: a CSV or text file with a row every breath or every few seconds. Myo needs oxygen (VO₂) and carbon dioxide (VCO₂); pulse, breathing (VE) and time make it more useful. The file is read on this device and only the results are kept.</p>
        <div class="mtb-up"><label class="field" for="mtb-type"><span>What kind of test?</span><select id="mtb-type"><option value="ex">Exercise test, getting harder</option><option value="rest">Resting test, lying still</option></select></label>
        <label class="btn">${icon('upload', 16)} Choose the file<input type="file" class="sr" accept=".csv,.txt,.tsv,text/csv,text/plain" data-change="mtb-file"></label></div>
        <p class="fine">${kg ? `Uses your weight from your profile: ${kg} kg.` : 'Add your weight in your <a href="#profile">profile</a> first, so Myo can work out oxygen per kilogram.'}</p></section>
      <section class="card"><div class="card-h"><h2>From the printed report</h2></div>
        <form data-submit="mtb-save" class="mtb-form" autocomplete="off">
          <label class="field" for="mtb-d"><span>Test date</span><input id="mtb-d" name="d" type="date" value="${dayKey()}" max="${dayKey()}" required></label>
          ${f('vo2max', 'VO₂max', 'mL/kg/min', 'min="10" max="95"')}${f('vt1', 'Pulse at threshold 1', 'VT1 or aerobic threshold', 'min="50" max="220"')}${f('vt2', 'Pulse at threshold 2', 'VT2, RCP or anaerobic threshold', 'min="60" max="230"')}${f('hrMax', 'Highest pulse', 'bpm', 'min="80" max="235"')}${f('fat', 'Pulse where fat use peaks', 'FatMax', 'min="50" max="220"')}${f('rmr', 'Resting calories', 'kcal a day', 'min="600" max="5000"')}
          <div class="row"><button class="btn" type="submit">Save</button></div></form>
        <p class="fine">Fill in only what your report shows.</p></section>`;
  }
  function howTab() {
    return `<section class="card"><div class="card-h"><h2>How Myo reads it</h2></div><ul class="small bc-ref">
        <li><b>Fuel.</b> Burning fat uses more oxygen for each carbon dioxide than burning carbohydrate, so the two gases together show the mix.${cite('peronnet')} Once you make more carbon dioxide than you use oxygen, Myo counts everything as carbohydrate, because the extra comes from buffering acid.</li>
        <li><b>Threshold 1.</b> The point where carbon dioxide starts to climb faster than oxygen.${cite('beaver')} Myo looks for one clear bend and says nothing if there isn’t one.</li>
        <li><b>Threshold 2.</b> The point where breathing starts to climb faster than carbon dioxide.</li>
        <li><b>VO₂max.</b> The highest 30-second average.</li>
        <li><b>Resting calories.</b> Weir’s equation, scaled to a day.${cite('weir')}</li></ul></section>
      <section class="card"><div class="card-h"><h2>What it can’t tell you</h2></div><ul class="small bc-ref">
        <li>It is a fitness reading. It does not check for heart or lung disease; a hospital exercise test with an ECG and a doctor does that.</li>
        <li>Two people can place a threshold a few beats apart from the same data. Use a range, not a single beat.</li>
        <li>Meals, coffee, sleep, heat and the machine all move the numbers.</li>
        <li>A mask test measures; a watch estimates. If they disagree, trust the mask.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([t, p, l]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">${esc(t)}</a> <span class="muted small">${esc(l)}</span></li>`).join('')}</ol>
        <p class="fine">Works with exports from any metabolic analyser. Myo isn’t affiliated with any maker. Your tests stay on this device unless you choose to use a VO₂max across Myo.</p></section>`;
  }

  OS.register('metab', {
    title: 'Metabolic test', icon: 'flame',
    render(s) {
      const T = current(), body = { res: resTab, fuel: fuelTab, zones: zonesTab, add: addTab, how: howTab }[MB.tab](s);
      return `${OS.ui.head('Body · breath and fuel', 'Metabolic test', 'Your VO₂max, thresholds and fuel use from a breath-by-breath test, read on this device.', T && T.id === 'example' ? '<button class="btn ghost sm" data-act="mtb-example">Close the example</button>' : '')}
        <div class="seg kt-tabs" role="tablist" aria-label="Metabolic test">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${MB.tab === k}" class="${MB.tab === k ? 'on' : ''}" data-act="mtb-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}`;
    },
    mount(root) {
      const svg = root.querySelector('[data-mtb-chart]'), sl = root.querySelector('#mtb-hr'), off = [];
      if (sl) { const f = () => setPlan('hr', sl.value); sl.addEventListener('input', f); off.push(() => sl.removeEventListener('input', f)); }
      if (svg) {
        const C = JSON.parse(svg.dataset.mtbChart), tip = svg.parentElement.querySelector('.mtb-tip'), ln = svg.querySelector('.mtb-x');
        const mv = (e) => {
          const b = svg.getBoundingClientRect(), vx = ((e.clientX - b.left) / b.width) * C.W, hr = C.x0 + ((vx - C.L) / (C.W - C.L - C.Rr)) * (C.x1 - C.x0); if (hr < C.x0 - 2 || hr > C.x1 + 2) return lv();
          const p = C.S.reduce((m, q) => (Math.abs(q[0] - hr) < Math.abs(m[0] - hr) ? q : m)), px = C.L + ((p[0] - C.x0) / (C.x1 - C.x0)) * (C.W - C.L - C.Rr);
          ln.setAttribute('x1', px); ln.setAttribute('x2', px); ln.setAttribute('visibility', 'visible');
          tip.innerHTML = `<b>${p[0]} bpm</b><span><i class="mtb-k1"></i>Fat ${p[1]} kcal/min</span><span><i class="mtb-k2"></i>Carbohydrate ${p[2]} kcal/min</span>`; tip.hidden = false; tip.style.left = `${Math.min(74, Math.max(2, (px / C.W) * 100))}%`;
        };
        const lv = () => { tip.hidden = true; ln.setAttribute('visibility', 'hidden'); };
        svg.addEventListener('pointermove', mv); svg.addEventListener('pointerleave', lv); off.push(() => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerleave', lv); });
      }
      return () => off.forEach((f) => f());
    }
  });
  function setPlan(k, v) {
    if (k === 'hr') MB.hr = +v; else MB.min = Math.max(5, Math.min(600, +v || 45));
    const T = current(), o = document.getElementById('mtb-plan-out'), h = document.getElementById('mtb-hrv'); if (h) h.textContent = MB.hr; if (o && T) o.innerHTML = planOut(T, MB.hr);
  }
  OS.change('mtb-plan', (el) => setPlan(el.dataset.k, el.value));
  OS.act('mtb-tab', (el) => { MB.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'res'; MB.err = ''; OS.render(); });
  OS.act('mtb-example', () => { MB.ex = !MB.ex; MB.hr = null; if (MB.ex) MB.tab = 'res'; OS.render(); });
  OS.act('mtb-open', (el) => { MB.id = el.dataset.id; MB.hr = null; OS.render(); });
  OS.act('mtb-del', (el) => { const d = read(); d.tests = d.tests.filter((t) => t.id !== el.dataset.id); write(d); MB.id = null; OS.render(); OS.toast('Test deleted from this device'); });
  OS.act('mtb-use', () => { const T = current(); if (!T || T.id === 'example' || !T.vo2max || !OS.longevity) return; OS.update((s) => { OS.longevity.ensure(s).vo2 = T.vo2max; }); OS.toast(`VO₂max ${T.vo2max} is now used across Myo`); });
  function keep(T) { const d = read(); d.tests.push(T); write(d); MB.ex = false; MB.id = T.type === 'rest' ? MB.id : T.id; MB.hr = null; MB.tab = 'res'; MB.err = ''; OS.render(); OS.toast('Test saved on this device'); }
  OS.change('mtb-file', (el) => {
    const f = el.files && el.files[0], type = (document.getElementById('mtb-type') || {}).value === 'rest' ? 'rest' : 'ex'; el.value = ''; if (!f) return;
    if (f.size > 12e6) { MB.err = 'That file is too large for a metabolic test export.'; OS.render(); return; }
    f.text().then((t) => { const kg = OS.state.profile && +OS.state.profile.weightKg || null; keep({ id: `t${Date.now()}`, d: dayKey(new Date(f.lastModified || Date.now())), src: 'Analyser file', ...analyse(parseFile(t, kg), kg, type) }); })
      .catch((e) => { MB.err = (e && e.message) || 'Myo couldn’t read that file.'; OS.render(); });
  });
  OS.act('mtb-save', (form) => {
    const fd = new FormData(form), n = (k) => { const v = parseFloat(fd.get(k)); return Number.isFinite(v) ? v : null; }, vo2max = n('vo2max'), a = n('vt1'), b = n('vt2'), hrMax = n('hrMax'), fat = n('fat'), rmr = n('rmr');
    if ([vo2max, a, b, hrMax, fat, rmr].every((v) => v == null)) { MB.err = 'Add at least one number from the report.'; OS.render(); return; }
    if ((a && b && a >= b) || (b && hrMax && b > hrMax)) { MB.err = 'Check the pulses: threshold 1 should be below threshold 2, and both below your highest pulse.'; OS.render(); return; }
    const d = String(fd.get('d') || dayKey()), pct = (h) => (h && hrMax ? Math.round((h / hrMax) * 100) : null), id = `t${Date.now()}`;
    if (rmr) { const D = read(); D.tests.push({ id: `${id}r`, d, src: 'Report', type: 'rest', rmr: Math.round(rmr) }); write(D); }
    if ([vo2max, a, b, hrMax, fat].some((v) => v != null)) keep({ id, d, src: 'Report', type: 'ex', vo2max, hrMax, vt1: a ? { hr: a, pct: pct(a) } : null, vt2: b ? { hr: b, pct: pct(b) } : null, fatMax: fat ? { hr: fat } : null, pts: [] });
    else { MB.tab = 'res'; MB.err = ''; OS.render(); OS.toast('Test saved on this device'); }
  });

  OS.metab = { read, fuel, bend, analyse, parseFile, example, fuelAt, zones, restKcal,
    status() { const L = all().filter((t) => t.type !== 'rest'), T = L[L.length - 1]; return T ? [`VO₂max ${T.vo2max == null ? '—' : T.vo2max} · ${T.d}`, 'good'] : ['VO₂max, thresholds and fuel from a mask test', 'muted']; } };
})();
