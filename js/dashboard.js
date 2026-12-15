/* ═══ MYO — HEALTH DASHBOARD: your body today on one screen ═══
   One page that brings together what other pages already hold, laid out like a monitoring screen:
   · Vitals           · latest heart rate, HRV against your baseline, blood pressure, blood oxygen, breathing rate and
                        steps, each with where and when it was measured (device readings from Connect and Live sensors,
                        Health record vitals, ring or strap nights)
   · Training load    · six weeks of logged training volume and this week against the four-week average (the acute:
                        chronic ratio), with the debate about it stated plainly (Gabbett 2016; Impellizzeri 2020)
   · Body             · the twin hologram (js/twinsec.js) lit where Myo has data, with one number per body system
   · Sleep            · hours, the device's sleep score and deep / REM / light per night from a ring or strap. Consumer
                        devices estimate stages with modest accuracy (Chinoy 2021); 7 hours or more (Watson 2015)
   · Glucose          · the latest day of sensor readings imported through Connect (js/connect.js): average,
                        variability (CV, consensus target 36% or less: Danne 2017), time in 70–180 mg/dL (Battelino
                        2019) and in 70–140 mg/dL, where healthy adults spend most of the day (Shah 2019). Fasting
                        glucose and HbA1c from labs when there is no sensor
   · Biomarker trends · lab history for apoB, hs-CRP, HbA1c, vitamin D, testosterone and cortisol
   · Readiness        · Myo's readiness estimate (js/core.js scores) broken into what moved it
   · What stands out  · plain on-device rules over the above, each with its source and a link; Myo AI only on tap
   Values outside the range Myo plans around show the neutral "plans paused" wording (launch plan r0c): no urgent cards,
   no thresholds. Not a medical device and not a diagnosis.
   "Show example data" fills empty panels with values marked "example"; it lives in memory only and is never saved or
   sent. This page stores nothing. Charts use the first three slots of a colour-blind-checked palette. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, fmtDate, clamp } = OS;
  const D = { example: false };
  const num = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
  const r1 = (x) => Math.round(x * 10) / 10;
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const has = (r) => !!(OS.views && OS.views[r]);
  const safe = (f, d) => { try { return f(); } catch { return d; } };
  const today = () => dayKey();
  const shift = (k, n) => dayKey(addDays(new Date(k + 'T12:00:00'), n));
  const ago = (k) => (!k ? '' : k === today() ? 'today' : k === shift(today(), -1) ? 'yesterday' : fmtDate(k));
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const SRC = {
    gabbett: ['Gabbett 2016, Br J Sports Med', 26758673], impell: ['Impellizzeri 2020, Int J Sports Physiol Perform', 32502973],
    chinoy: ['Chinoy 2021, Sleep', 33378539], ohayon: ['Ohayon 2004, Sleep', 15586779], watson: ['Watson 2015, Sleep', 26039963],
    danne: ['Danne 2017, Diabetes Care', 29162583], battelino: ['Battelino 2019, Diabetes Care', 31177185], shah: ['Shah 2019, J Clin Endocrinol Metab', 31127824]
  };
  const cite = (...ks) => ks.map((k) => `<a href="${pm(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join(' · ');

  /* ── the numbers (pure, tested in tools/test.mjs) ─────────────────── */
  // six 7-day windows ending today; this week against the average of the last four (the "coupled" ratio)
  function trainingLoad(log, end) {
    const T = end || today(), rows = (log || []).filter((r) => r && r.date && num(r.volume) != null);
    const weeks = [];
    for (let w = 5; w >= 0; w--) {
      const to = shift(T, -7 * w), from = shift(T, -7 * w - 6), inW = rows.filter((r) => r.date >= from && r.date <= to);
      weeks.push({ from, to, vol: inW.reduce((a, r) => a + Number(r.volume), 0), n: inW.length });
    }
    const first = rows.map((r) => r.date).sort()[0] || null;
    const acute = weeks[5].vol, chronic = (weeks[2].vol + weeks[3].vol + weeks[4].vol + weeks[5].vol) / 4;
    const ratio = first && first <= shift(T, -21) && chronic > 0 ? Math.round((acute / chronic) * 100) / 100 : null;   // three weeks of logs first
    const band = ratio == null ? null : ratio < 0.8 ? 'low' : ratio <= 1.3 ? 'steady' : ratio <= 1.5 ? 'rising' : 'sharp';
    return { weeks, acute, chronic: Math.round(chronic), ratio, band, first };
  }
  // ring or strap nights → hours and stage totals (light = asleep − deep − REM); stages only when they add up
  function nights(days) {
    return (days || []).filter((x) => x && x.d && num(x.sleepH) != null).slice(-7).map((x) => {
      const t = Number(x.sleepH), dp = num(x.deepH), rm = num(x.remH), ok = dp != null && rm != null && dp + rm <= t + 0.05;
      return { d: x.d, t: r1(t), deep: ok ? r1(dp) : null, rem: ok ? r1(rm) : null, light: ok ? r1(Math.max(0, t - dp - rm)) : null, score: num(x.sleepScore) };
    });
  }
  function glucoseStats(vals) {
    const v = (vals || []).map(Number).filter((x) => Number.isFinite(x)), n = v.length; if (!n) return null;
    const m = mean(v), sd = n > 1 ? Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1)) : 0;
    const share = (f) => Math.round((v.filter(f).length / n) * 100);
    return { n, mean: Math.round(m), sd: r1(sd), cv: r1((sd / m) * 100), tir: share((x) => x >= 70 && x <= 180), t140: share((x) => x >= 70 && x <= 140),
      below: share((x) => x < 70), above: share((x) => x > 180), min: Math.min(...v), max: Math.max(...v) };
  }
  const toMg = (v, u) => (/mmol/i.test(u || '') ? v * 18.016 : v);
  // the latest day of sensor readings (local time), with the hour of each reading
  function glucoseDay(readings) {
    const g = (readings || []).filter((r) => r && r.k === 'glucose' && r.at && num(r.v) != null).map((r) => {
      const dt = new Date(r.at); return Number.isNaN(dt.getTime()) ? null : { day: dayKey(dt), h: dt.getHours() + dt.getMinutes() / 60, v: Math.round(toMg(Number(r.v), r.u)), src: r.src || '' };
    }).filter((r) => r && r.v >= 20 && r.v <= 600);
    if (!g.length) return null;
    const day = g.map((r) => r.day).sort().pop(), rows = g.filter((r) => r.day === day).sort((a, b) => a.h - b.h);
    return { day, rows, src: rows[0].src, ...glucoseStats(rows.map((r) => r.v)) };
  }
  // the same arithmetic as the readiness score in js/core.js, kept apart so the page can show what moved it
  function readinessParts(v) {
    const vt = v || {}, hrv = num(vt.hrv), rhr = num(vt.rhr), sl = num(vt.sleepH), ss = num(vt.sleepScore);
    if (hrv == null && rhr == null && sl == null) return null;
    const hb = num(vt.hrvBase) ?? hrv, rb = num(vt.rhrBase) ?? rhr;
    const parts = [
      ['HRV against your baseline', hrv != null && hb ? (hrv / hb - 1) * 60 : null, hrv != null ? `${hrv} ms, baseline ${hb} ms` : 'no HRV yet'],
      ['Resting heart rate against your baseline', rhr != null && rb != null ? (rb - rhr) * 2.5 : null, rhr != null ? `${rhr} bpm, baseline ${rb} bpm` : 'no resting heart rate yet'],
      ['Sleep against 7 hours', sl != null ? (sl - 7) * 8 : null, sl != null ? `${sl} h` : 'no sleep hours yet'],
      ['Sleep score against 80', ss != null ? (ss - 80) * 0.5 : null, ss != null ? `${ss} of 100` : 'no sleep score yet']
    ];
    const raw = 70 + parts.reduce((a, p) => a + (p[1] || 0), 0);
    return { base: 70, parts: parts.map(([n, x, t]) => ({ n, x: x == null ? null : r1(x), t })), total: Math.round(clamp(raw, 0, 100)), capped: raw > 100 || raw < 0 };
  }

  /* ── example data (memory only, marked on screen) ─────────────────── */
  function exNights() {
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const w = Math.sin(i * 1.7), t = r1(7.2 + 0.5 * w);
      out.push({ d: shift(today(), -i), sleepH: t, deepH: r1(1.3 + 0.2 * Math.cos(i)), remH: r1(1.7 + 0.2 * Math.sin(i * 0.9)), sleepScore: Math.round(80 + 6 * w), spo2: 96 + (i % 3), resp: r1(14.2 + 0.4 * Math.cos(i)) });
    }
    return out;
  }
  function exGlucose() {
    const d = shift(today(), -1), out = [], meal = (h, at, amp) => (h < at ? 0 : amp * ((h - at) / 0.75) * Math.exp(1 - (h - at) / 0.75));
    for (let q = 0; q < 96; q++) {
      const h = q / 4, v = 86 + meal(h, 7.75, 38) + meal(h, 12.75, 30) + meal(h, 19.25, 42) + 3 * Math.sin(q * 1.3);
      out.push({ k: 'glucose', at: `${d}T${String(Math.floor(h)).padStart(2, '0')}:${String((q % 4) * 15).padStart(2, '0')}:00`, v: Math.round(v), u: 'mg/dL', src: 'Example' });
    }
    return out;
  }
  function exLog() {
    const out = [];
    for (let i = 41; i >= 1; i--) if (i % 7 === 1 || i % 7 === 3 || i % 7 === 5) out.push({ date: shift(today(), -i), name: 'Example session', volume: Math.round(7600 + (41 - i) * 40 + (i % 5) * 150), sets: 20 });
    return out;
  }

  /* ── gather ───────────────────────────────────────────────────────── */
  const wearDays = (s) => safe(() => { const W = s.wear; const p = W && OS.wear ? OS.wear.primaryOf(W) : null; return p ? W[p].days : []; }, []);
  function gather(s, sc) {
    const ex = D.example, v = s.vitals || {}, M = ((s.medtech && s.medtech.readings) || []), RV = ((s.record && s.record.vitals) || []);
    const realDays = wearDays(s), realN = nights(realDays), stagesReal = realN.some((n) => n.deep != null);
    const days = !stagesReal && ex ? exNights() : realDays, N = !stagesReal && ex ? nights(days) : realN;
    const realG = glucoseDay(M), G = realG || (ex ? glucoseDay(exGlucose()) : null);
    const realLog = (s.training && s.training.log) || [], L = trainingLoad(realLog.length || !ex ? realLog : exLog());
    const flags = new Set(safe(() => OS.redFlags(s).map((f) => f.id), []));
    const lastR = (ks) => M.filter((r) => ks.includes(r.k) && num(r.v) != null && r.at).sort((a, b) => String(a.at).localeCompare(String(b.at))).pop() || null;
    const lastV = (k) => RV.filter((r) => num(r[k]) != null && r.d).sort((a, b) => String(a.d).localeCompare(String(b.d))).pop() || null;
    const lastW = (k) => [...days].reverse().find((x) => num(x[k]) != null) || null;
    const T = [];
    const hr = lastR(['hr']);
    if (hr) T.push({ k: 'hr', n: 'Heart rate', v: Math.round(hr.v), u: 'bpm', sub: `${hr.src || 'Device'} · ${ago(dayKey(new Date(hr.at)))}`, fl: ['hr'] });
    else if (num(v.rhr) != null) T.push({ k: 'hr', n: 'Resting heart rate', v: Math.round(v.rhr), u: 'bpm', sub: num(v.rhrBase) != null ? `Baseline ${v.rhrBase} bpm` : 'Latest night', fl: ['rhr'] });
    else T.push(ex ? { k: 'hr', n: 'Heart rate', v: 62, u: 'bpm', sub: 'Example', ex: true } : { k: 'hr', n: 'Heart rate', v: null, u: 'bpm', sub: 'No reading yet' });
    if (num(v.hrv) != null) T.push({ k: 'hrv', n: 'HRV', v: Math.round(v.hrv), u: 'ms', sub: num(v.hrvBase) != null ? `Baseline ${v.hrvBase} ms` : 'Latest night', trend: (v.hrvTrend || []).filter((x) => num(x) != null) });
    else T.push(ex ? { k: 'hrv', n: 'HRV', v: 64, u: 'ms', sub: 'Example', ex: true } : { k: 'hrv', n: 'HRV', v: null, u: 'ms', sub: 'Connect a ring or strap' });
    const bpR = v.bp && num(v.bp.sys) != null ? { sys: v.bp.sys, dia: v.bp.dia, d: v.bp.at ? dayKey(new Date(v.bp.at)) : null, src: 'Device' } : null;
    const bpV = lastV('sbp'), bp = bpR && (!bpV || (bpR.d || '') >= bpV.d) ? bpR : bpV ? { sys: bpV.sbp, dia: bpV.dbp, d: bpV.d, src: 'Health record' } : null;
    if (bp) T.push({ k: 'bp', n: 'Blood pressure', v: `${Math.round(bp.sys)}/${bp.dia != null ? Math.round(bp.dia) : '–'}`, u: 'mmHg', sub: `${bp.src}${bp.d ? ` · ${ago(bp.d)}` : ''}`, fl: ['bp'] });
    else T.push(ex ? { k: 'bp', n: 'Blood pressure', v: '118/76', u: 'mmHg', sub: 'Example', ex: true } : { k: 'bp', n: 'Blood pressure', v: null, u: 'mmHg', sub: 'No reading yet' });
    const ox = lastR(['spo2']), oxV = lastV('spo2'), oxW = lastW('spo2');
    const oxB = ox ? { v: ox.v, d: dayKey(new Date(ox.at)), src: ox.src || 'Device' } : oxV ? { v: oxV.spo2, d: oxV.d, src: 'Health record' } : oxW ? { v: oxW.spo2, d: oxW.d, src: stagesReal || realDays.length ? 'Night average' : 'Example', ex: !realDays.length } : null;
    if (oxB) T.push({ k: 'spo2', n: 'Blood oxygen', v: Math.round(oxB.v), u: '%', sub: `${oxB.src} · ${ago(oxB.d)}`, ex: oxB.ex, fl: ['spo2'] });
    else T.push({ k: 'spo2', n: 'Blood oxygen', v: null, u: '%', sub: 'No reading yet' });
    const br = lastR(['rr', 'resp']), brV = lastV('rr'), brW = lastW('resp');
    const brB = br ? { v: br.v, d: dayKey(new Date(br.at)), src: br.src || 'Device' } : brV ? { v: brV.rr, d: brV.d, src: 'Health record' } : brW ? { v: brW.resp, d: brW.d, src: realDays.length ? 'Night average' : 'Example', ex: !realDays.length } : null;
    if (brB) T.push({ k: 'rr', n: 'Breathing rate', v: r1(brB.v), u: '/min', sub: `${brB.src} · ${ago(brB.d)}`, ex: brB.ex, fl: ['rr', 'resp'] });
    else T.push({ k: 'rr', n: 'Breathing rate', v: null, u: '/min', sub: 'No reading yet' });
    T.push(num(v.steps) != null ? { k: 'steps', n: 'Steps today', v: Math.round(v.steps).toLocaleString(), u: '', sub: 'Phone or wearable' } : { k: 'steps', n: 'Steps today', v: null, u: '', sub: 'No count yet' });
    T.forEach((t) => { t.paused = (t.fl || []).some((id) => flags.has(id)); });
    const mk = (id) => (s.markers || []).find((m) => m.id === id) || null;
    const hist = (id) => safe(() => (OS.record ? OS.record.historyOf(s, id) : (mk(id) && mk(id).history) || []), []);
    const B = [['apob'], ['crp'], ['a1c'], ['vitd'], ['tt'], ['cort']].map(([id]) => {
      const m = mk(id); if (!m) return null; const H = hist(id).filter((h) => num(h[1]) != null), last = H.length ? H[H.length - 1] : OS.hasValue(m) ? [s.labsDate || null, Number(m.value)] : null;
      return last ? { id, n: m.name, u: m.unit, H, last, paused: flags.has(id) } : null;
    }).filter(Boolean);
    const R = readinessParts(v), dates = [realDays.length ? realDays[realDays.length - 1].d : null, realG ? realG.day : null, realLog.map((r) => r.date).sort().pop() || null, s.labsDate || null, ...M.map((r) => (r.at ? dayKey(new Date(r.at)) : null))].filter(Boolean).sort();
    return { T, N, stagesReal, stagesEx: !stagesReal && ex && N.length > 0, G, gEx: !realG && !!G, L, lEx: !realLog.length && ex, B, R, ready: sc ? sc.readiness : null, latest: dates.pop() || null, flags: [...flags], mk };
  }

  /* ── what stands out (plain rules, each with its source) ─────────── */
  function standouts(s, X) {
    const out = [], v = s.vitals || {}, hrv = num(v.hrv), hb = num(v.hrvBase), sl = num(v.sleepH);
    if (X.flags.length) out.push({ ic: 'pause', t: `Myo has paused plans for ${X.flags.length} result${X.flags.length > 1 ? 's' : ''}`, d: `${OS.PAUSE_WHY}. A healthcare professional can help you understand them.`, go: 'record', gl: 'Open Health record' });
    const P = safe(() => (OS.procedure ? OS.procedure.recovery(s) : null), null);
    if (P && P.phase === 'recovering') out.push({ ic: 'pause', t: `Hard training paused after surgery (day ${P.daysSince || 0} of ${OS.procedure.RECOVER_DAYS})`, d: 'Training keeps your weights where they are until you record that your surgical team has cleared you.', go: has('surgery') ? 'surgery' : 'training', gl: has('surgery') ? 'Open Procedure care' : 'Open Training' });
    if (hrv != null && hb) {
      const pct = Math.round((hrv / hb - 1) * 100);
      if (pct >= 5) out.push({ ic: 'heart', t: `HRV is ${pct}% above your baseline`, d: `${sl != null ? `With ${sl} hours of sleep, today` : 'Today'} suits the session you planned.`, go: 'training', gl: 'Open Training', src: 'From your ring or strap' });
      else if (pct <= -10) out.push({ ic: 'heart', t: `HRV is ${-pct}% below your baseline`, d: 'Lower HRV is common after hard days, short sleep, alcohol or illness. An easier session or a rest day is a reasonable choice today.', go: has('recovery') ? 'recovery' : 'training', gl: has('recovery') ? 'Open Recovery' : 'Open Training', src: 'From your ring or strap' });
    }
    if (sl != null && sl < 7) out.push({ ic: 'sleep', t: `${sl} hours of sleep last night`, d: 'Adults do best with at least 7 hours a night.', go: 'sleep', gl: 'Open Sleep', cite: cite('watson') });
    if (X.L.ratio != null && !X.lEx) {
      if (X.L.band === 'sharp' || X.L.band === 'rising') out.push({ ic: 'training', t: `This week's training is ${X.L.ratio}× your four-week average`, d: 'Raising load gradually is a common coaching rule. Studies disagree on whether this ratio predicts injury, so use it as a prompt to check how you feel.', go: 'training', gl: 'Open Training', cite: cite('gabbett', 'impell') });
      else if (X.L.band === 'low') out.push({ ic: 'training', t: `A lighter week: ${X.L.ratio}× your four-week average`, d: 'Fine for a planned easier week. If it wasn’t planned, Training can rebuild the plan around your week.', go: 'training', gl: 'Open Training' });
    }
    if (X.G && !X.gEx) {
      if (X.G.cv > 36) out.push({ ic: 'fuel', t: `Glucose varied more than the consensus target on ${ago(X.G.day)}`, d: `Variability (CV) was ${X.G.cv}%; the international consensus aims for 36% or less. Food shows which meals came before the biggest rises.`, go: 'food', gl: 'Open Food', cite: cite('danne') });
      else out.push({ ic: 'fuel', t: `Glucose stayed in 70–140 mg/dL for ${X.G.t140}% of ${ago(X.G.day)}`, d: 'In a multicentre study, healthy adults spent a median 96% of the day in that range.', go: 'food', gl: 'Open Food', cite: cite('shah') });
    }
    const moved = X.B.filter((b) => b.H.length >= 2).map((b) => ({ b, ch: (b.H[b.H.length - 1][1] - b.H[0][1]) / Math.abs(b.H[0][1] || 1) })).sort((a, c) => Math.abs(c.ch) - Math.abs(a.ch))[0];
    if (moved && Math.abs(moved.ch) >= 0.05) { const b = moved.b; out.push({ ic: 'biology', t: `${b.n} moved from ${b.H[0][1]} to ${b.last[1]} ${b.u} over ${b.H.length} tests`, d: 'Health record shows the range Myo plans around for it and what your plan does about it.', go: 'record', gl: 'Open Health record', src: 'From your lab results' }); }
    if (s.labsDate && num(s.retestDays)) {
      const due = shift(s.labsDate, Number(s.retestDays)), left = Math.round((new Date(due + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
      if (left <= 21) out.push({ ic: 'calendar', t: left < 0 ? `Your lab check was due ${fmtDate(due)}` : `Your next lab check is due ${fmtDate(due)}`, d: `Myo re-tests your markers every ${s.retestDays} days so the trends above stay current.`, go: has('care') ? 'care' : 'record', gl: has('care') ? 'Open Care and calendar' : 'Open Health record' });
    }
    return out.slice(0, 6);
  }

  /* ── drawing ──────────────────────────────────────────────────────── */
  const exMark = (on) => (on ? '<span class="dsh-exm">example</span>' : '');
  function tile(t) {
    const sp = t.trend && t.trend.length > 1 ? OS.spark(t.trend, 96, 24) : '';
    return `<div class="dsh-t${t.ex ? ' ex' : ''}${t.v == null ? ' none' : ''}"><span class="dsh-tl">${esc(t.n)}${exMark(t.ex)}</span>
      <b class="num">${t.v == null ? '—' : esc(String(t.v))}${t.v != null && t.u ? `<small>${esc(t.u)}</small>` : ''}</b>${sp}
      <span class="dsh-ts">${t.paused ? `${icon('pause', 12)} ${esc(OS.PAUSE_WHY)}` : esc(t.sub)}</span></div>`;
  }
  function vitalsCard(X) {
    return `<section class="card" id="dsh-vitals"><div class="card-h"><h2>${icon('heart', 16)} Vitals</h2><span class="muted small">Latest readings</span></div>
      <div class="dsh-vt">${X.T.map(tile).join('')}</div>
      <p class="fine">Each reading says where and when it was taken. Add one in <a href="#record">Health record</a>${has('connect') ? ' or connect a device in <a href="#connect">Connect</a>' : ''}.</p></section>`;
  }
  function loadCard(X) {
    const L = X.L, W = L.weeks, max = Math.max(1, ...W.map((w) => w.vol)), top = Math.ceil(max / 5000) * 5000, H = 104, y0 = 118, bw = 30;
    const bars = W.map((w, i) => {
      const h = (w.vol / top) * H, x = 44 + i * 42, cur = i === W.length - 1;
      return `<g><rect x="${x}" y="${y0 - Math.max(h, w.vol ? 2 : 0)}" width="${bw}" height="${Math.max(h, w.vol ? 2 : 0)}" rx="4" fill="var(--accent)" opacity="${cur ? 1 : 0.5}"/>
        <rect x="${x - 6}" y="8" width="${bw + 12}" height="${y0 - 8}" fill="transparent"><title>${fmtDate(w.from)}–${fmtDate(w.to)}: ${w.vol.toLocaleString()} lb across ${w.n} session${w.n === 1 ? '' : 's'}</title></rect>
        ${cur && w.vol ? `<text x="${x + bw / 2}" y="${y0 - h - 6}" text-anchor="middle" class="dsh-lab">${(w.vol / 1000).toFixed(1)}k</text>` : ''}
        <text x="${x + bw / 2}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${cur ? 'This wk' : esc(fmtDate(w.from))}</text></g>`;
    }).join('');
    const axis = [0, top / 2, top].map((v) => `<line x1="40" x2="296" y1="${y0 - (v / top) * H}" y2="${y0 - (v / top) * H}" stroke="var(--line)"/><text x="36" y="${y0 - (v / top) * H + 4}" text-anchor="end" class="dsh-ax">${v ? `${v / 1000}k` : '0'}</text>`).join('');
    const word = { low: 'Lighter than usual', steady: 'Steady build', rising: 'Rising', sharp: 'Sharp rise' }[L.band] || '';
    const any = W.some((w) => w.vol);
    return `<section class="card" id="dsh-load"><div class="card-h"><h2>${icon('training', 16)} Training load${exMark(X.lEx)}</h2>
        <span class="dsh-big"><b class="num">${L.ratio == null ? '—' : `${L.ratio}×`}</b><small>${L.ratio == null ? (any ? 'needs 3 weeks of logs' : 'no sessions yet') : `this week vs 4-week average · ${esc(word)}`}</small></span></div>
      ${any ? `<svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Training volume for the last six weeks">${axis}${bars}</svg>
      <details class="dsh-num"><summary>Numbers</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Week</th><th>Sessions</th><th>Volume (lb)</th></tr></thead><tbody>${W.map((w) => `<tr><td>${esc(fmtDate(w.from))}–${esc(fmtDate(w.to))}</td><td class="num">${w.n}</td><td class="num">${w.vol.toLocaleString()}</td></tr>`).join('')}</tbody></table></div></details>`
        : `<p class="small muted">Log sessions on <a href="#training">Training</a> and this shows six weeks of volume.</p>`}
      <p class="fine">Volume is weight × reps from your Training log. The ratio compares this week with the average of the last four; 0.8–1.3 is the band coaches often aim for, though studies disagree on whether it predicts injury (${cite('gabbett', 'impell')}).</p></section>`;
  }
  const STG = [['deep', 'Deep', 'var(--dsh-s1)'], ['rem', 'REM', 'var(--dsh-s2)'], ['light', 'Light', 'var(--dsh-s3)']];
  function sleepCard(s, X) {
    const v = s.vitals || {}, N = X.N, last = N[N.length - 1], st = N.filter((n) => n.deep != null);
    let chart = '';
    if (st.length) {
      const top = Math.max(9, Math.ceil(Math.max(...st.map((n) => n.t)))), H = 104, y0 = 118, bw = 26, gap = (256 - bw * st.length) / Math.max(1, st.length);
      const bars = st.map((n, i) => {
        const x = 44 + i * (bw + gap) + gap / 2; let y = y0;
        const segs = STG.map(([k, l, c]) => { const h = (n[k] / top) * H; y -= h; const r = `<rect x="${x.toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${bw}" height="${Math.max(0, h - 2).toFixed(1)}" rx="${k === 'light' ? 4 : 1.5}" fill="${c}"><title>${esc(fmtDate(n.d))} · ${l} ${n[k]} h</title></rect>`; return r; }).join('');
        return `<g>${segs}<text x="${(x + bw / 2).toFixed(1)}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${esc(fmtDate(n.d).replace(/^\w+ /, ''))}</text><text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="dsh-lab">${n.t}</text></g>`;
      }).join('');
      const seven = y0 - (7 / top) * H;
      const axis = `<line x1="40" x2="300" y1="${y0}" y2="${y0}" stroke="var(--line)"/><line x1="40" x2="300" y1="${seven}" y2="${seven}" stroke="var(--muted)" stroke-dasharray="3 4"/><text x="36" y="${seven + 4}" text-anchor="end" class="dsh-ax">7 h</text>`;
      chart = `<svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Deep, REM and light sleep for the last ${st.length} nights">${axis}${bars}</svg>
        <div class="dsh-legend">${STG.map(([, l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}<span><i class="dash"></i>7 hours</span></div>
        <details class="dsh-num"><summary>Numbers</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Night</th><th>Asleep</th><th>Deep</th><th>REM</th><th>Light</th></tr></thead><tbody>${st.map((n) => `<tr><td>${esc(fmtDate(n.d))}</td><td class="num">${n.t} h</td><td class="num">${n.deep} h</td><td class="num">${n.rem} h</td><td class="num">${n.light} h</td></tr>`).join('')}</tbody></table></div></details>`;
    }
    const hrs = last ? last.t : num(v.sleepH), score = last && last.score != null ? last.score : num(v.sleepScore);
    const split = last && last.deep != null ? `${Math.round((last.deep / last.t) * 100)}% deep · ${Math.round((last.rem / last.t) * 100)}% REM` : '';
    return `<section class="card" id="dsh-sleep"><div class="card-h"><h2>${icon('sleep', 16)} Sleep${exMark(X.stagesEx)}</h2>${has('sleep') ? '<a class="link small" href="#sleep">Open Sleep</a>' : ''}</div>
      <div class="dsh-row"><div class="hstat"><span>Last night</span><b>${hrs == null ? '—' : `${hrs} h`}</b></div><div class="hstat"><span>Device sleep score</span><b>${score == null ? '—' : score}</b></div>${split ? `<div class="hstat"><span>Stages</span><b class="dsh-sm">${esc(split)}</b></div>` : ''}</div>
      ${chart || `<p class="small muted">${hrs == null ? 'No sleep yet. ' : ''}Connect a ring or strap in <a href="#wearables">Wearables</a> to see deep, REM and light sleep each night.</p>`}
      <p class="fine">Rings and straps estimate stages from movement and heart rate; agreement with a sleep lab is modest, so watch the trend more than one night (${cite('chinoy')}). Adults need at least 7 hours (${cite('watson')}); how much is deep and REM changes with age (${cite('ohayon')}).</p></section>`;
  }
  function glucoseCard(X) {
    const G = X.G, mk = X.mk;
    if (!G) {
      const g = mk('glu'), a = mk('a1c');
      return `<section class="card" id="dsh-glu"><div class="card-h"><h2>${icon('fuel', 16)} Glucose</h2></div>
        <div class="dsh-row">${g && OS.hasValue(g) ? `<div class="hstat"><span>Fasting glucose (lab)</span><b>${esc(String(g.value))} <small>${esc(g.unit)}</small></b></div>` : ''}${a && OS.hasValue(a) ? `<div class="hstat"><span>HbA1c (lab)</span><b>${esc(String(a.value))} <small>${esc(a.unit)}</small></b></div>` : ''}</div>
        <p class="small muted">No glucose sensor readings yet. ${has('connect') ? 'Import a sensor export in <a href="#connect">Connect</a> to see your day, ' : ''}or tap <b>Show example data</b> above to see what this panel shows.</p></section>`;
    }
    const lo = 50, hi = Math.max(200, Math.ceil(G.max / 25) * 25), X0 = 40, W = 256, y0 = 118, H = 104;
    const px = (h) => X0 + (h / 24) * W, py = (v) => y0 - ((clamp(v, lo, hi) - lo) / (hi - lo)) * H;
    const path = G.rows.map((r, i) => `${i ? 'L' : 'M'}${px(r.h).toFixed(1)} ${py(r.v).toFixed(1)}`).join(' ');
    const band = `<rect x="${X0}" y="${py(140).toFixed(1)}" width="${W}" height="${(py(70) - py(140)).toFixed(1)}" fill="var(--accent)" opacity=".08"/>`;
    const grid = [70, 140, 180].map((v) => `<line x1="${X0}" x2="${X0 + W}" y1="${py(v).toFixed(1)}" y2="${py(v).toFixed(1)}" stroke="var(--line)"${v === 180 ? ' stroke-dasharray="3 4"' : ''}/><text x="${X0 - 4}" y="${(py(v) + 4).toFixed(1)}" text-anchor="end" class="dsh-ax">${v}</text>`).join('');
    const xt = [0, 6, 12, 18, 24].map((h) => `<text x="${px(h).toFixed(1)}" y="${y0 + 15}" text-anchor="middle" class="dsh-ax">${String(h % 24).padStart(2, '0')}:00</text>`).join('');
    const hours = Array.from({ length: 24 }, (_, h) => { const in1 = G.rows.filter((r) => r.h >= h && r.h < h + 1); return in1.length ? `<rect x="${px(h).toFixed(1)}" y="8" width="${(W / 24).toFixed(1)}" height="${y0 - 8}" fill="transparent"><title>${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00 · average ${Math.round(mean(in1.map((r) => r.v)))} mg/dL</title></rect>` : ''; }).join('');
    return `<section class="card" id="dsh-glu"><div class="card-h"><h2>${icon('fuel', 16)} Glucose${exMark(X.gEx)}</h2><span class="muted small">${esc(ago(G.day))} · ${G.n} sensor readings</span></div>
      <svg class="dsh-chart" viewBox="0 0 300 140" role="img" aria-label="Glucose sensor readings across ${esc(ago(G.day))}">${band}${grid}${xt}<path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${hours}</svg>
      <div class="dsh-row"><div class="hstat"><span>Average</span><b>${G.mean} <small>mg/dL</small></b></div><div class="hstat"><span>Variability (CV)</span><b>${G.cv}%</b></div><div class="hstat"><span>In 70–140</span><b>${G.t140}%</b></div><div class="hstat"><span>In 70–180</span><b>${G.tir}%</b></div></div>
      <details class="dsh-num"><summary>Numbers</summary><p class="small">Lowest ${G.min} · highest ${G.max} mg/dL · below 70: ${G.below}% · above 180: ${G.above}% of readings.</p></details>
      <p class="fine">The shaded band is 70–140 mg/dL, where healthy adults spent a median 96% of the day in a multicentre study (${cite('shah')}). 70–180 and a CV of 36% or less are the consensus targets for sensor users (${cite('battelino', 'danne')}). Wellness tracking, not a diagnosis.</p></section>`;
  }
  function bioCard(X) {
    if (!X.B.length) return `<section class="card" id="dsh-bio"><div class="card-h"><h2>${icon('biology', 16)} Biomarker trends</h2></div><p class="small muted">Add lab results in <a href="#record">Health record</a> and their trends show here.</p></section>`;
    const tileB = (b) => {
      const vals = b.H.map((h) => h[1]), first = b.H[0], ch = b.H.length > 1 ? r1(b.last[1] - first[1]) : null;
      return `<div class="dsh-b"><span class="dsh-tl">${esc(b.n)}</span><b class="num">${esc(String(b.last[1]))}<small>${esc(b.u)}</small></b>
        ${vals.length > 1 ? OS.spark(vals, 110, 26) : ''}
        <span class="dsh-ts">${b.paused ? `${icon('pause', 12)} ${esc(OS.PAUSE_WHY)}` : ch == null ? `One result${b.last[0] ? `, ${esc(fmtDate(b.last[0]))}` : ''}` : `${ch > 0 ? 'Up' : ch < 0 ? 'Down' : 'No change'}${ch ? ` ${Math.abs(ch)}` : ''} since ${esc(new Date(first[0] + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', year: 'numeric' }))} · ${b.H.length} tests`}</span></div>`;
    };
    return `<section class="card" id="dsh-bio"><div class="card-h"><h2>${icon('biology', 16)} Biomarker trends</h2><a class="link small" href="#record">Open Health record</a></div>
      <div class="dsh-bt">${X.B.map(tileB).join('')}</div>
      <p class="fine">From your lab results. Whether a change is good depends on the marker: Health record shows the range Myo plans around for each.</p></section>`;
  }
  // one number per body system around the hologram; a chip scrolls to the panel that shows it
  function bodyCard(s, X) {
    const Bd = safe(() => OS.twinsec.body(s), null), v = s.vitals || {}, mk = X.mk, val = (id) => { const m = mk(id); return m && OS.hasValue(m) ? `${m.value}${m.unit === '%' ? '' : ' '}${m.unit}` : null; };
    const hrT = X.T.find((t) => t.k === 'hr'), oxT = X.T.find((t) => t.k === 'spo2');
    const C = [
      ['nerve', 'Brain and sleep', num(v.hrv) != null ? `HRV ${Math.round(v.hrv)} ms` : num(v.sleepH) != null ? `${v.sleepH} h sleep` : null, 'dsh-sleep'],
      ['hormone', 'Hormones', val('cort') ? `Cortisol ${val('cort')}` : val('tsh') ? `TSH ${val('tsh')}` : null, 'dsh-bio'],
      ['lung', 'Lungs', oxT && oxT.v != null && !oxT.ex ? `SpO₂ ${oxT.v}%` : null, 'dsh-vitals'],
      ['vessel', 'Heart', hrT && hrT.v != null && !hrT.ex ? `${hrT.v} bpm` : val('apob') ? `apoB ${val('apob')}` : null, 'dsh-vitals'],
      ['muscle', 'Muscles', X.L.ratio != null && !X.lEx ? `Load ${X.L.ratio}×` : null, 'dsh-load'],
      ['digest', 'Metabolism', X.G && !X.gEx ? `Glucose ${X.G.mean} mg/dL` : val('a1c') ? `HbA1c ${val('a1c')}` : null, 'dsh-glu'],
      ['immune', 'Immune', val('crp') ? `hs-CRP ${val('crp')}` : null, 'dsh-bio'],
      ['kidney', 'Kidneys', val('egfr') ? `eGFR ${val('egfr')}` : null, null],
      ['bone', 'Bone and nutrients', val('vitd') ? `Vitamin D ${val('vitd')}` : null, 'dsh-bio']
    ];
    const col = (L) => L.map(([k, n, t, to]) => {
      const ly = Bd && Bd.layers.find((l) => l.k === k), c = ly ? ly.c : 'var(--accent)', inner = `<i style="background:${c}"></i><span>${esc(n)}</span><b>${t ? esc(t) : 'No data yet'}</b>`;
      return to ? `<button type="button" class="dsh-chip${t ? '' : ' none'}" data-act="dsh-go" data-t="${to}">${inner}</button>` : `<a class="dsh-chip${t ? '' : ' none'}" href="#${ly && has(ly.go) ? ly.go : 'record'}">${inner}</a>`;
    }).join('');
    const lit = Bd ? Bd.layers.filter((l) => l.on).length : 0;
    return `<section class="card dsh-body" id="dsh-body" aria-label="Your body today">
      <div class="card-h"><h2>${icon('twin', 16)} Your body today</h2><span class="dsh-lit">${Bd ? `${lit} of ${Bd.layers.length} systems lit` : ''}</span></div>
      <div class="dsh-fig"><div class="dsh-col">${col(C.slice(0, 4))}</div>${Bd ? Bd.html : '<div class="dsh-holo-none" aria-hidden="true"></div>'}<div class="dsh-col">${col(C.slice(4))}</div></div>
      <p class="dsh-tag">Lit where Myo has your data · a planning model, not a medical image</p></section>`;
  }
  function readyCard(X) {
    const R = X.R;
    if (!R) return `<section class="card" id="dsh-ready"><div class="card-h"><h2>${icon('score', 16)} Readiness</h2></div><p class="small muted">Readiness needs HRV, resting heart rate or sleep. Connect a ring or strap in <a href="#wearables">Wearables</a>.</p></section>`;
    const mx = Math.max(10, ...R.parts.map((p) => Math.abs(p.x || 0)));
    return `<section class="card" id="dsh-ready"><div class="card-h"><h2>${icon('score', 16)} Readiness</h2><span class="muted small">Myo's estimate for today</span></div>
      <div class="dsh-rd">${OS.ring(X.ready, 112, 10, 'Readiness')}<div class="dsh-rdn"><b class="num">${X.ready ?? '—'}</b><span>of 100</span></div></div>
      <ul class="dsh-parts"><li class="base"><span>Starting point</span><b class="num">70</b></li>${R.parts.map((p) => `<li${p.x == null ? ' class="none"' : ''}><span>${esc(p.n)}<small>${esc(p.t)}</small></span>
        <i class="dsh-pb" aria-hidden="true"><i style="${p.x == null ? '' : `${p.x >= 0 ? 'left:50%' : `right:50%`};width:${((Math.abs(p.x) / mx) * 50).toFixed(1)}%`}" class="${p.x >= 0 ? 'up' : 'dn'}"></i></i>
        <b class="num">${p.x == null ? '—' : `${p.x >= 0 ? '+' : '−'}${Math.abs(p.x)}`}</b></li>`).join('')}</ul>
      <p class="fine">${R.capped ? 'The total is kept between 0 and 100. ' : ''}An estimate from your own numbers to help plan training, not a medical measure.</p></section>`;
  }
  function standoutCard(s, X) {
    const L = standouts(s, X);
    return `<section class="card" id="dsh-ins"><div class="card-h"><h2>${icon('insights', 16)} What stands out</h2>${has('coach') ? `<a class="btn ghost sm" href="#coach">${icon('coach', 14)} Ask Myo AI</a>` : ''}</div>
      ${L.length ? `<ul class="dsh-ins">${L.map((x) => `<li><span class="dsh-ic">${icon(x.ic, 16)}</span><div><b>${esc(x.t)}</b><p class="small">${esc(x.d)}</p><p class="fine">${x.cite ? `Source: ${x.cite}` : x.src ? esc(x.src) : ''}${has(x.go) ? `${x.cite || x.src ? ' · ' : ''}<a href="#${x.go}">${esc(x.gl)}</a>` : ''}</p></div></li>`).join('')}</ul>`
        : '<p class="small muted">Nothing stands out yet. As your ring, training log, labs and glucose sensor fill in, Myo points out what changed.</p>'}
      <p class="fine">Plain rules over your own numbers, worked out on this device. Nothing here is sent to Myo AI unless you open it and ask.</p></section>`;
  }

  OS.register('dashboard', {
    title: 'Health dashboard', icon: 'dashboard',
    render(s, sc) {
      const X = gather(s, sc);
      const right = `<div class="hstat"><span>Readiness</span><b>${X.ready ?? '—'}</b></div><div class="hstat"><span>Latest data</span><b class="dsh-sm">${X.latest ? esc(ago(X.latest)) : 'none yet'}</b></div>
        <button class="btn ghost sm" data-act="dsh-ex" aria-pressed="${D.example}">${icon(D.example ? 'x' : 'eye', 15)} ${D.example ? 'Hide example data' : 'Show example data'}</button>`;
      return `${OS.ui.head('Your body today', 'Health dashboard', 'Vitals, sleep, glucose, training load, biomarkers and readiness on one screen, from the data Myo already holds. Every number says where it came from.', right)}
        ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
        ${D.example ? `<div class="banner" role="note"><div><strong>Example data is filling the empty panels.</strong> Values marked “example” aren’t yours. They aren’t saved or sent anywhere.</div></div>` : ''}
        <div class="dsh-grid">
          <div class="stack dsh-c2">${bodyCard(s, X)}${loadCard(X)}</div>
          <div class="stack dsh-c1">${vitalsCard(X)}${glucoseCard(X)}</div>
          <div class="stack dsh-c3">${sleepCard(s, X)}${bioCard(X)}</div>
        </div>
        <div class="grid g-2-1 dsh-foot">${standoutCard(s, X)}${readyCard(X)}</div>
        <p class="fine">Myo is a wellness app: this dashboard isn’t a medical device and doesn’t diagnose. Values outside the range Myo plans around pause plans for them, in neutral words. This page stores nothing of its own.</p>`;
    }
  });

  OS.act('dsh-ex', () => { D.example = !D.example; OS.render(); });
  OS.act('dsh-go', (el) => { const t = document.getElementById(el.dataset.t); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); t.classList.add('dsh-flash'); setTimeout(() => t.classList.remove('dsh-flash'), 1200); } });

  OS.dashboard = {
    trainingLoad, nights, glucoseStats, glucoseDay, readinessParts, standouts: (s) => standouts(s, gather(s, safe(() => OS.scores(s), null))),
    status(s) { const sc = safe(() => OS.scores(s), null), r = sc ? sc.readiness : null; return [r == null ? 'Vitals, sleep, glucose and training on one screen' : `Readiness ${r} · vitals, sleep and labs`, r == null ? 'muted' : 'good']; }
  };
})();
