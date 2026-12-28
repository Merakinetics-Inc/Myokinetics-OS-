/* ═══ MYO — NERVOUS SYSTEM OVERLAY: a research layer that stays with you through any activity ═══
   Overlay    · a small panel on every page while a session runs. A nervous system lights up only where a sensor is
                reading it: brain (EEG headset through OS.neural, js/bci.js), the nerve supply to the heart (beat-to-beat
                timing from a chest strap, js/strap.js), and movement (this phone's motion sensors), plus a reaction
                check, effort ratings and marks. Three phases: baseline, activity, recovery
   Sessions   · one row a second, reviewed as a timeline, saved only when the member saves it, exported as CSV or JSON
   Adaptation · each measure over weeks, for the nervous system and every other system Myo has numbers for: is a change
                bigger than the usual wobble (typical error), and do two measures move together (Spearman, shuffled)
   Study      · a self-experiment set before it starts: two conditions in random order within pairs, one main outcome,
                the result hidden until every session is in, then an exact paired randomisation test
   Methods    · what each number is, what it can't show, sources, and the rules for studying other people
   Most of the nervous system can't be measured from outside, and the overlay says which parts have no sensor.
   Numbers only: never good or bad colours, never an alarm, no diagnosis (r0c). Myo never stimulates anything.
   Privacy: saved sessions stay on this device (localStorage "myo-cnslab"), are in "Download my data" and go with
   "Delete my data". Raw EEG is never stored here. Myo AI gets none of it. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp, uid } = OS;
  const KEY = 'myo-cnslab';
  const blank = () => ({ sessions: [], study: null, past: [], code: '' });
  let MEM = null;
  function read() { if (MEM) return MEM; let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* first visit */ } const b = blank(); return { sessions: Array.isArray(d.sessions) ? d.sessions : b.sessions, study: d.study && typeof d.study === 'object' ? d.study : null, past: Array.isArray(d.past) ? d.past : [], code: typeof d.code === 'string' ? d.code : '' }; }
  function save(fn) {
    const d = read(); fn(d); d.sessions = d.sessions.slice(-400);
    d.sessions.slice(0, -40).forEach((x) => { delete x.rows; });   // the 40 newest keep their timeline, older ones their numbers
    try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; return true; } catch { MEM = d; OS.toast('This device is out of room. Export your sessions, then delete some.'); return false; }
  }
  const TABS = [['live', 'Live'], ['sessions', 'Sessions'], ['adapt', 'Adaptation'], ['study', 'Study'], ['how', 'Methods']];
  const PH = [['base', 'Baseline'], ['act', 'Activity'], ['rec', 'Recovery']], phName = (k) => (PH.find((p) => p[0] === k) || PH[0])[1];
  const U = { tab: 'live', open: null, act: '', a: 'rm', b: 'w_sleepH', lag: 0, seen: new Set(), small: null, err: '' };
  const has = (r) => !!OS.views[r];
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null), med = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const ok = (v) => v != null && Number.isFinite(+v), rd = (v, n = 0) => (ok(v) ? +(+v).toFixed(n) : null);
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  const SRC = {
    hrv: ['Shaffer and Ginsberg, “An overview of heart rate variability metrics and norms”, Frontiers in Public Health 2017', 'https://pubmed.ncbi.nlm.nih.gov/29034226/', 'What RMSSD is, and why LF/HF isn’t a simple balance score'],
    dfa: ['Rogers and colleagues, a new detection method for the aerobic threshold from heart rate variability, Frontiers in Physiology 2021', 'https://pubmed.ncbi.nlm.nih.gov/33519504/', 'DFA alpha 1 near 0.75 around the first ventilatory threshold'],
    dfaq: ['Comment on DFA alpha 1 during exercise, European Journal of Applied Physiology 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12423231/', 'Methods matter, and fixed cut-offs are debated'],
    hrr: ['Cole and colleagues, heart-rate recovery after exercise, New England Journal of Medicine 1999', 'https://pubmed.ncbi.nlm.nih.gov/10536127/', 'The first minute’s fall reflects the vagus nerve switching back on'],
    eeg: ['Snyder and colleagues, movement artifact in EEG during treadmill walking, Frontiers in Human Neuroscience 2015', 'https://pubmed.ncbi.nlm.nih.gov/26648858/', 'Walking alone makes EEG-like signals with no brain involved'],
    mu: ['Del Vecchio and colleagues, motor units after four weeks of strength training, Journal of Physiology 2019', 'https://pubmed.ncbi.nlm.nih.gov/30727028/', 'Early strength gains came with more output from the spinal cord to the muscle'],
    te: ['Hopkins, “Measures of reliability in sports medicine and science”, Sports Medicine 2000', 'https://pubmed.ncbi.nlm.nih.gov/10907753/', 'Typical error: how much a number wobbles on its own'],
    sc: ['Tate and colleagues, the SCRIBE 2016 statement on single-case studies, Physical Therapy 2016', 'https://pubmed.ncbi.nlm.nih.gov/27371692/', 'What to report when one person is the study']
  };
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">source<span class="sr"> (opens a new tab)</span></a></sup>`;

  /* ── signal maths ── */
  // a beat is kept when it is within 20% of the median of the five beats around it
  function flags(rr) { return rr.map((v, i) => { const m = med(rr.slice(Math.max(0, i - 2), i + 3)); return v > 270 && v < 2200 && Math.abs(v - m) <= 0.2 * m; }); }
  function hrvOf(rr) {
    const f = flags(rr), d = []; for (let i = 1; i < rr.length; i++) if (f[i] && f[i - 1]) d.push((rr[i] - rr[i - 1]) ** 2);
    return { rm: d.length >= 20 ? Math.sqrt(mean(d)) : null, clean: rr.length ? f.filter(Boolean).length / rr.length : null, n: rr.length };
  }
  // short-term scaling exponent: boxes of 4 to 16 beats, each with its own straight line taken out
  function dfa1(rr0) {
    const f = flags(rr0), rr = rr0.filter((_, i) => f[i]); if (rr.length < 100 || rr.length / rr0.length < 0.95) return null;
    const m = mean(rr), y = []; let c = 0; rr.forEach((v) => { c += v - m; y.push(c); });
    const X = [], Y = [];
    for (let n = 4; n <= 16; n++) {
      let s = 0, k = 0; const boxes = Math.floor(y.length / n), mx = (n - 1) / 2, sxx = (n * (n * n - 1)) / 12;
      [0, y.length - boxes * n].forEach((off) => { for (let b = 0; b < boxes; b++) { const st = off + b * n; let my = 0, sxy = 0; for (let i = 0; i < n; i++) my += y[st + i]; my /= n; for (let i = 0; i < n; i++) sxy += (i - mx) * (y[st + i] - my); const sl = sxy / sxx; for (let i = 0; i < n; i++) { s += (y[st + i] - my - sl * (i - mx)) ** 2; k++; } } });
      if (s > 0) { X.push(Math.log(n)); Y.push(0.5 * Math.log(s / k)); }
    }
    if (X.length < 8) return null; const a = mean(X), b = mean(Y); return X.reduce((q, x, i) => q + (x - a) * (Y[i] - b), 0) / X.reduce((q, x) => q + (x - a) ** 2, 0);
  }
  // a climbing or falling pulse pushes DFA alpha 1 up on its own, so it is read only while the pulse is steady
  const steady = (rr) => { if (rr.length < 40) return false; const k = Math.floor(rr.length / 4), a = med(rr.slice(0, k)), b = med(rr.slice(-k)); return Math.abs(a - b) / Math.max(a, b) < 0.06; };
  // movements a minute from the strongest repeat between 0.6 and 4 a second. buf: [seconds, size of movement]
  function cadence(buf) {
    if (buf.length < 60) return null; const t1 = buf[buf.length - 1][0], t0 = Math.max(buf[0][0], t1 - 8); if (t1 - t0 < 5) return null;
    const fs = 25, n = Math.floor((t1 - t0) * fs), x = []; let j = 0; for (let i = 0; i < n; i++) { const t = t0 + i / fs; while (j < buf.length - 1 && buf[j + 1][0] <= t) j++; x.push(buf[j][1]); }
    const m = mean(x), v = x.map((q) => q - m), e = v.reduce((q, z) => q + z * z, 0); if (e / n < 0.02) return null;
    const r = []; for (let L = 0; L <= Math.floor(fs / 0.6); L++) { let q = 0; for (let i = L; i < n; i++) q += v[i] * v[i - L]; r[L] = (q / e) * (n / (n - L)); }
    let best = null; for (let L = Math.ceil(fs / 4); L < r.length - 1; L++) if (r[L] > r[L - 1] && r[L] >= r[L + 1] && r[L] > 0.45 && (!best || r[L] > r[best] + 0.08)) best = L;
    return best ? (60 * fs) / best : null;
  }
  const ranks = (a) => { const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) r[o[k][1]] = (i + j + 1) / 2; i = j; } return r; };
  const pearson = (a, b) => { const x = mean(a), y = mean(b); let s = 0, p = 0, q = 0; a.forEach((v, i) => { s += (v - x) * (b[i] - y); p += (v - x) ** 2; q += (b[i] - y) ** 2; }); return p && q ? s / Math.sqrt(p * q) : 0; };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function together(a, b) {
    const x = ranks(a), y = ranks(b), r = pearson(x, y), R = rng(17), N = 2000; let k = 1;
    for (let i = 0; i < N; i++) { const z = y.slice(); for (let j = z.length - 1; j > 0; j--) { const q = Math.floor(R() * (j + 1)); [z[j], z[q]] = [z[q], z[j]]; } if (Math.abs(pearson(x, z)) >= Math.abs(r) - 1e-12) k++; }
    return { r, p: k / (N + 1), n: a.length };
  }
  // change between the first and the last few values, against the wobble between neighbouring values
  function change(v) {
    if (v.length < 6) return null; const k = Math.min(3, Math.floor(v.length / 2)), d = v.slice(1).map((x, i) => x - v[i]), m = mean(d), te = Math.sqrt(d.reduce((q, x) => q + (x - m) ** 2, 0) / (d.length - 1)) / Math.SQRT2;
    const from = mean(v.slice(0, k)), to = mean(v.slice(-k)), need = 1.96 * te * Math.sqrt(2 / k); return { from, to, d: to - from, need, real: Math.abs(to - from) > need, k };
  }
  // exact test for pairs run in random order: flip the sign of every pair in every possible way
  function pairTest(d) { const n = d.length; if (!n || n > 14) return null; const obs = Math.abs(mean(d)); let k = 0; const N = 2 ** n; for (let m = 0; m < N; m++) { let s = 0; for (let i = 0; i < n; i++) s += m & (1 << i) ? -d[i] : d[i]; if (Math.abs(s / n) >= obs - 1e-9) k++; } return { diff: mean(d), p: k / N, n }; }

  /* ── the running session ── */
  let S = null, tick = 0, wl = null, offEeg = null; const MO = { on: false, buf: [], g: null, at: 0 }, EEG = { at: 0, rel: null, eng: null, good: 0 };
  const sec = () => (S ? (Date.now() - S.t0) / 1000 : 0);
  function onMotion(e) {
    const a = e.acceleration, G = e.accelerationIncludingGravity; let m = null;
    if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z); else if (G && G.x != null) { const v = [G.x, G.y, G.z]; MO.g = MO.g ? MO.g.map((q, i) => q * 0.96 + v[i] * 0.04) : v; m = Math.hypot(...v.map((q, i) => q - MO.g[i])); }
    if (m == null) return; const t = performance.now() / 1000; MO.at = t; MO.buf.push([t, m]); if (MO.buf.length > 1400) MO.buf = MO.buf.slice(-900);
  }
  async function motionOn() {
    if (MO.on) return true; if (typeof DeviceMotionEvent === 'undefined') throw new Error('This device has no motion sensor Myo can read. Open Myo on your phone.');
    if (typeof DeviceMotionEvent.requestPermission === 'function' && (await DeviceMotionEvent.requestPermission()) !== 'granted') throw new Error('Motion access wasn’t allowed.');
    window.addEventListener('devicemotion', onMotion); MO.on = true; return true;
  }
  function motionOff() { window.removeEventListener('devicemotion', onMotion); MO.on = false; MO.buf = []; MO.at = 0; MO.g = null; }
  function eegOn() { if (!OS.neural || offEeg) return; offEeg = OS.neural.on('features', (m) => { EEG.at = Date.now(); EEG.rel = m.rel; EEG.eng = m.engagement; const q = m.quality || []; EEG.good = q.length ? q.filter((x) => x === 'good').length / q.length : 0; EEG.demo = !!(OS.neural.session && OS.neural.session.src === 'demo'); }); }

  /* demo: made-up signals with the shape of a real session, always labelled and never saved */
  const DEMO = { base: [62, 0.05, 0.34, 0.2], act: [138, 3.4, 0.2, 0.34], rec: [84, 0.2, 0.31, 0.23] };
  function demoStep(t) {
    const X = S.demo, R = X.R, g = DEMO[S.ph]; X.hr += (g[0] - X.hr) * (S.ph === 'rec' ? 0.028 : 0.05); X.mv += (g[1] - X.mv) * 0.3; X.al += (g[2] - X.al) * 0.1; X.be += (g[3] - X.be) * 0.1;
    while (X.next <= t) { const vag = clamp((150 - X.hr) / 90, 0.04, 1); X.walk = X.walk * 0.95 + (R() - 0.5) * 46 * vag * vag; const rr = 60000 / X.hr + Math.sin(X.next * 1.55) * 14 * vag + X.walk + (R() - 0.5) * (12 + 34 * vag); X.next += rr / 1000; X.beats.push([X.next, rr]); }
    X.beats = X.beats.filter((b) => b[0] > t - 180);
    return { hr: Math.round(X.hr), rr: (w) => X.beats.filter((b) => b[0] > t - w).map((b) => b[1]), mv: Math.max(0, X.mv * (0.85 + 0.3 * R())), cad: S.ph === 'act' ? 158 + R() * 5 : null, eeg: { al: X.al + (R() - 0.5) * 0.03, be: X.be + (R() - 0.5) * 0.03, th: 0.18 + R() * 0.02, eng: X.be / (0.19 + X.al), good: 1 } };
  }
  function sample(t) {
    if (S.demo) return demoStep(t);
    const st = OS.strap, now = performance.now() / 1000, live = MO.on && now - MO.at < 3, w = live ? MO.buf.filter((b) => b[0] > now - 2) : [], fresh = EEG.rel && Date.now() - EEG.at < 3000;
    return { hr: st && st.hr ? st.hr : null, rr: (q) => (st && st.on ? st.beats(q).map((b) => b[1]) : []), mv: w.length > 5 ? Math.sqrt(mean(w.map((b) => b[1] ** 2))) : null, cad: live ? cadence(MO.buf) : null, eeg: fresh ? { al: EEG.rel.alpha, be: EEG.rel.beta, th: EEG.rel.theta, eng: EEG.eng, good: EEG.good } : null };
  }
  const MOVING = 1.5;   // m/s²: above this, scalp signals are treated as movement, not brain
  function step(at) {
    if (!S) return; const t = at == null ? Math.round(sec()) : at, q = sample(at == null ? sec() : at), h = hrvOf(q.rr(60)), r2 = q.rr(120), a1 = steady(r2) ? dfa1(r2) : null, E = q.eeg;
    const eq = !E ? null : E.good < 0.5 ? 0 : q.mv != null && q.mv > MOVING ? 0 : 1;
    const row = { t, ph: S.ph, hr: q.hr, rm: q.hr ? rd(h.rm, 1) : null, a1: q.hr ? rd(a1, 2) : null, cl: h.n ? rd(h.clean * 100) : null, mv: rd(q.mv, 2), cad: rd(q.cad), al: E ? rd(E.al, 3) : null, be: E ? rd(E.be, 3) : null, th: E ? rd(E.th, 3) : null, eng: E ? rd(E.eng, 2) : null, eq, rpe: S.rpe };
    if (E && !S.demo && EEG.demo) { row.al = row.be = row.th = row.eng = null; row.eq = null; S.eegDemo = true; }   // a demo headset never enters a real session
    S.rows.push(row); if (S.rows.length > 4 * 3600) finish('time');
    if (!S.demo) { const n = ((OS.state.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo'); if (n.length > S.sets) mark(`Set saved: ${n[n.length - 1].name || 'lift'}`); S.sets = n.length; }
    if (at == null) paint();
  }
  const newId = () => (uid ? uid() : Math.random().toString(36).slice(2, 10));
  function start(name, demo, slot) {
    if (S) return; eegOn(); U.err = '';
    S = { id: newId(), at: new Date().toISOString(), d: dayKey(), t0: Date.now(), name: String(name || 'Activity').replace(/[<>]/g, '').trim().slice(0, 60) || 'Activity', ph: 'base', phs: [['base', 0]], rows: [], marks: [], rts: [], rpe: null, slot: slot || null, sets: ((OS.state.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo').length };
    if (demo) S.demo = { R: rng(11), hr: 64, mv: 0.05, al: 0.33, be: 0.2, walk: 0, next: 0, beats: [] };
    if (demo) { S.t0 -= 150000; for (let i = 0; i < 150; i++) step(i); }   // the demo opens with its baseline already recorded
    U.small = matchMedia('(max-width: 700px)').matches; clearInterval(tick); tick = setInterval(() => step(), 1000);
    awake();
    window.addEventListener('beforeunload', warn); dock(); step();
  }
  function awake() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { if (S) wl = w; else w.release(); }).catch(() => {}); } catch { /* not offered */ } }
  const warn = (e) => { if (S && !S.demo) { e.preventDefault(); e.returnValue = ''; } };
  function phase(p) { if (!S || S.ph === p) return; S.ph = p; S.phs.push([p, Math.round(sec())]); dock(); if (OS.current === 'cnslab') OS.render(); }
  function mark(label) { if (!S) return; const t = Math.round(sec()); S.marks.push([t, String(label || 'Mark').replace(/[<>]/g, '').slice(0, 60)]); if (OS.neural && OS.neural.session) OS.neural.mark(label || 'mark'); }
  function finish() {
    if (!S) return; clearInterval(tick); tick = 0; stopRT(); window.removeEventListener('beforeunload', warn); try { if (wl) wl.release(); } catch { /* released */ } wl = null; motionOff();
    const R = { ...pack(S), rows: S.rows, unsaved: true }; const demo = !!S.demo; S = null; LAST = { ...R, demo }; dock(); U.tab = 'sessions'; U.open = 'last'; if (OS.current === 'cnslab') OS.render(); else OS.go('cnslab');
  }
  let LAST = null;

  /* numbers for one session */
  function summary(X) {
    const by = (p) => X.rows.filter((r) => r.ph === p), col = (L, k, f = () => true) => L.filter((r) => ok(r[k]) && f(r)).map((r) => r[k]), B = by('base'), A = by('act'), C = by('rec'), brain = (r) => r.eq === 1;
    const s = { dur: X.rows.length ? X.rows[X.rows.length - 1].t : 0, bhr: rd(med(col(B, 'hr'))), rm: rd(med(col(B, 'rm')), 1), bal: rd(med(col(B, 'al', brain)), 3), ahr: rd(mean(col(A, 'hr'))), phr: col(A, 'hr').length ? Math.max(...col(A, 'hr')) : null, arm: rd(med(col(A, 'rm')), 1), a1: rd(med(col(A, 'a1')), 2), amv: rd(mean(col(A, 'mv')), 2), cad: rd(med(col(A, 'cad'))), aeng: rd(med(col(A, 'eng', brain)), 2), rrm: rd(med(col(C.filter((r) => r.t > (C[0] ? C[0].t : 0) + 60), 'rm')), 1), rpe: col(X.rows, 'rpe').length ? Math.max(...col(X.rows, 'rpe')) : null };
    // how far the pulse falls in the first minute of recovery
    if (C.length && A.length) { const t0 = C[0].t, end = col(A.filter((r) => r.t > t0 - 11), 'hr'), one = col(C.filter((r) => Math.abs(r.t - t0 - 60) <= 5), 'hr'); if (end.length >= 5 && one.length >= 5) s.hrr = rd(mean(end) - mean(one)); }
    const rt = (f) => med(X.rts.filter(f).map((r) => r.ms)); s.rt0 = rd(rt((r) => r.ph === 'base')); s.rt1 = rd(rt((r) => r.ph !== 'base'));
    return s;
  }
  // every five seconds is enough to store
  function thin(rows) { const out = [], num = ['hr', 'rm', 'a1', 'cl', 'mv', 'cad', 'al', 'be', 'th', 'eng', 'rpe']; for (let i = 0; i < rows.length;) { const g = [rows[i]]; let j = i + 1; while (j < rows.length && rows[j].ph === g[0].ph && Math.floor(rows[j].t / 5) === Math.floor(g[0].t / 5)) g.push(rows[j++]); const o = { t: g[0].t, ph: g[0].ph }; num.forEach((k) => { const v = g.filter((r) => ok(r[k])).map((r) => r[k]); if (v.length) o[k] = rd(mean(v), ['al', 'be', 'th'].includes(k) ? 3 : 2); }); const e = g.filter((r) => r.eq != null); if (e.length) o.eq = e.every((r) => r.eq === 1) ? 1 : 0; out.push(o); i = j; } return out; }
  // what else was true that day, so other systems can be set beside the nervous system
  function context(s) { const o = {}; try { (OS.twinlive ? OS.twinlive.signals(s) : []).forEach((x) => { if (!x.live && !x.old && ok(x.raw)) o[x.k] = x.raw; }); } catch { /* none */ } return o; }
  const pack = (X) => ({ id: X.id, at: X.at, d: X.d, name: X.name, phs: X.phs, marks: X.marks, rts: X.rts, slot: X.slot, sum: summary(X), ctx: X.demo ? {} : context(OS.state) });

  /* ── reaction check: five taps, inside the overlay ── */
  let RT = null;
  function stopRT() { if (RT) { clearTimeout(RT.to); RT = null; } }
  function rtStart() { if (!S || RT) return; RT = { n: 0, ms: [], st: 'wait' }; rtNext(); }
  function rtNext() { if (!RT) return; RT.st = 'wait'; dock(); RT.to = setTimeout(() => { if (!RT) return; RT.st = 'go'; dock(); requestAnimationFrame(() => { if (RT) RT.at = performance.now(); }); RT.to = setTimeout(() => { if (RT && RT.st === 'go') { RT.miss = (RT.miss || 0) + 1; if (RT.miss > 2) { stopRT(); OS.toast('Reaction check stopped'); dock(); } else rtNext(); } }, 3000); }, 1200 + Math.random() * 2200); }
  function rtTap() {
    if (!RT) return; clearTimeout(RT.to); if (RT.st === 'wait') { RT.early = true; dock(); RT.to = setTimeout(() => { if (RT) { RT.early = false; rtNext(); } }, 700); return; }
    const ms = performance.now() - (RT.at || performance.now()); if (RT.at && ms >= 100) { RT.ms.push(ms); RT.n++; } RT.at = 0;
    if (RT.n >= 5) { const v = Math.round(med(RT.ms)); S.rts.push({ t: Math.round(sec()), ph: S.ph, ms: v }); mark(`Reaction ${v} ms`); stopRT(); dock(); paint(); } else rtNext();
  }

  /* ── the picture: a neutral figure whose nerves light only where something is being read ── */
  const PARTS = [['brain', 'Brain surface', 'EEG headset'], ['vagus', 'Nerves to the heart', 'Chest strap'], ['cord', 'Spinal cord', 'No sensor for home use'], ['motor', 'Movement nerves', 'Seen only through movement'], ['muscle', 'Muscle signals', 'EMG file in the Neuromotor lab'], ['touch', 'Touch and body sense', 'No sensor'], ['gut', 'Gut nerves', 'No sensor']];
  function body() {
    const arm = (m) => `<g transform="${m}"><path data-p="motor" d="M100 104C122 108 140 118 146 146C150 172 156 196 162 222"/><path data-p="touch" d="M100 108C120 114 132 124 138 148C142 174 148 198 153 224M162 222l6 14M162 222l1 16M162 222l-4 15"/><path data-p="motor" d="M100 214C112 226 120 246 121 276C122 312 121 344 122 392"/><path data-p="touch" d="M100 218C108 232 113 250 114 280C115 314 114 346 115 392M122 392l12 8M122 392l5 11"/><g data-p="touch"><path d="M100 132C114 134 122 140 126 150M100 150C112 152 120 158 124 168M100 168C110 170 117 175 121 184"/></g></g>`;
    return `<svg class="cns-body" viewBox="0 0 200 420" role="img" aria-label="Nervous system: parts being read are lit"><path class="cns-skin" d="M100 10c17 0 28 13 28 31 0 13-5 23-12 29v14c22 5 40 12 46 34 6 26 14 62 20 100 3 14 0 24-6 24s-9-8-11-18c-6-30-12-52-19-70 1 24-2 40-3 56 4 40 3 74 0 104l-4 72c-1 14 4 24-12 24s-14-10-15-22l-9-118c-1-9-5-9-6 0l-9 118c-1 12 1 22-15 22s-11-10-12-24l-4-72c-3-30-4-64 0-104-1-16-4-32-3-56-7 18-13 40-19 70-2 10-5 18-11 18s-9-10-6-24c6-38 14-74 20-100 6-22 24-29 46-34V70c-7-6-12-16-12-29 0-18 11-31 28-31z"/>
      ${arm('')}${arm('matrix(-1 0 0 1 200 0)')}
      <path data-p="cord" d="M100 62V214"/><path data-p="gut" d="M100 176c-14 6-16 18-4 22s20 10 6 18-18 2-14 12"/><path data-p="vagus" d="M97 58C90 84 88 100 93 122"/><path class="cns-heart" data-p="vagus" d="M94 122c-9-10-20 2-8 13l9 9 9-9c12-11 1-23-10-13z"/>
      <g data-p="brain"><path d="M100 18c-14-1-22 9-21 21 1 10 9 15 21 15s20-5 21-15c1-12-7-22-21-21z"/><path d="M100 19v34M88 26c6 2 6 8 1 10M84 38c6-1 10 3 8 9M112 26c-6 2-6 8-1 10M116 38c-6-1-10 3-8 9"/></g></svg>`;
  }
  function states() {
    const r = S && S.rows[S.rows.length - 1], o = {}; PARTS.forEach(([k]) => { o[k] = 'none'; }); if (!r) return o;
    if (r.eq === 1) o.brain = 'live'; else if (r.eq === 0) o.brain = 'noisy'; if (r.hr) o.vagus = 'live'; if (r.mv != null) o.motor = 'some'; return o;
  }
  const CH = [['hr', 'Pulse', 'bpm', 0], ['rm', 'Beat-to-beat (RMSSD)', 'ms', 0], ['a1', 'DFA alpha 1', '', 2], ['mv', 'Movement', 'm/s²', 1], ['cad', 'Rhythm', 'a minute', 0], ['al', 'Alpha waves', '%', 0], ['be', 'Beta waves', '%', 0]];
  const cv = (k, v) => (ok(v) ? (k === 'al' || k === 'be' ? Math.round(v * 100) : (+v).toFixed((CH.find((c) => c[0] === k) || [0, 0, 0, 0])[3])) : '–');
  const why = { hr: 'Connect a strap', rm: 'Needs a strap and about a minute', a1: 'Needs two steady minutes', mv: 'Turn on motion', cad: 'Shows when you repeat a movement', al: 'Needs an EEG headset', be: 'Needs an EEG headset' };
  function spark(k, w = 96, h = 22, n = 120) {
    const L = S.rows.slice(-n); n = Math.max(20, L.length); const v = L.map((r) => ((k === 'al' || k === 'be') && r.eq !== 1 ? null : r[k])), g = v.filter(ok); if (g.length < 2) return ''; const lo = Math.min(...g), hi = Math.max(...g), sp = hi - lo || 1; let d = '', pen = false;
    v.forEach((y, i) => { if (!ok(y)) { pen = false; return; } d += `${pen ? 'L' : 'M'}${((i / (n - 1)) * w).toFixed(1)} ${(h - 2 - ((y - lo) / sp) * (h - 4)).toFixed(1)}`; pen = true; }); return `<path d="${d}"/>`;
  }
  function console_(big) {
    const nx = { base: ['act', 'Start activity'], act: ['rec', 'Start recovery'], rec: [null, ''] }[S.ph];
    if (RT) return `<button type="button" class="cns-rt" data-cns="rt-tap" data-st="${RT.early ? 'early' : RT.st}">${RT.early ? 'Too soon' : RT.st === 'go' ? 'Tap!' : 'Wait for the colour'}<small>${RT.n} of 5</small></button><button type="button" class="cns-b" data-cns="rt-stop">Stop the check</button>`;
    return `<div class="cns-main"><div class="cns-fig" data-cns-fig>${body()}</div><div class="cns-ch">${CH.map(([k, n, u]) => `<div data-ch="${k}"><span>${n}</span><b class="num" data-cv="${k}">–</b><em>${u}</em><svg viewBox="0 0 96 22" preserveAspectRatio="none" aria-hidden="true" data-sp="${k}"></svg><small data-why="${k}">${why[k]}</small></div>`).join('')}</div></div>
      <p class="cns-note" data-cns-note></p>
      <label class="cns-eff">Effort <input type="range" min="0" max="10" step="1" value="${S.rpe == null ? 0 : S.rpe}" data-cns-rpe aria-label="Effort from 0 to 10"><b class="num" data-cns-rpev>${S.rpe == null ? '–' : S.rpe}</b></label>
      <div class="cns-btns">${nx[0] ? `<button type="button" class="cns-b main" data-cns="phase" data-p="${nx[0]}">${nx[1]}</button>` : ''}<button type="button" class="cns-b" data-cns="mark">Mark</button><button type="button" class="cns-b" data-cns="rt">Reactions</button><button type="button" class="cns-b ${nx[0] ? '' : 'main'}" data-cns="finish">Finish</button></div>`;
  }
  const head = () => `<div class="cns-top"><i aria-hidden="true"></i><b>${esc(S.name)}</b>${S.demo ? '<span class="cns-demo">Demo</span>' : ''}<span data-cns-ph>${phName(S.ph)}</span><span class="num" data-cns-t>0:00</span>`;
  const HIDE = new Set(['cnslab', 'emergency', 'mode', 'glance']);
  function dock() {
    let p = document.getElementById('cns-ov'); const show = !!S && !HIDE.has(OS.current);
    if (!show) { if (p) p.remove(); } else {
      if (!p) { p = document.createElement('section'); p.id = 'cns-ov'; p.setAttribute('aria-label', 'Nervous system overlay'); p.addEventListener('click', click); p.addEventListener('input', input); document.body.append(p); }
      const f = document.activeElement && p.contains(document.activeElement) ? document.activeElement.dataset.cns : null;
      p.className = `cns${U.small && !RT ? ' small' : ''}`; p.innerHTML = `${head()}<button type="button" class="cns-x" data-cns="size" aria-expanded="${!U.small}" aria-label="${U.small ? 'Open the overlay' : 'Make the overlay small'}">${U.small ? '▴' : '▾'}</button></div>${U.small && !RT ? `<div class="cns-mini">${[['hr', 'bpm'], ['rm', 'ms'], ['mv', 'm/s²']].map(([k, u]) => `<span><b class="num" data-cv="${k}">–</b> ${u}</span>`).join('')}<button type="button" class="cns-b" data-cns="mark">Mark</button></div>` : console_()}`;
      if (f) { const b = p.querySelector(`[data-cns="${f}"]`); if (b) b.focus(); }
    }
    const q = document.getElementById('cns-page'); if (q && S) q.innerHTML = `${head()}</div>${console_(true)}`;
    paint();
  }
  const each = (q, f) => document.querySelectorAll(`#cns-ov ${q}, #cns-page ${q}`).forEach(f);
  function paint() {
    if (!S) return; const r = S.rows[S.rows.length - 1] || {}, st = states();
    each('[data-cns-t]', (e) => { e.textContent = mmss(sec()); }); each('[data-cns-ph]', (e) => { e.textContent = phName(S.ph); });
    each('[data-cv]', (e) => { const k = e.dataset.cv; e.textContent = cv(k, (k === 'al' || k === 'be') && r.eq !== 1 ? null : r[k]); });
    each('[data-why]', (e) => { const k = e.dataset.why, miss = !ok(r[k]) || ((k === 'al' || k === 'be') && r.eq !== 1); e.hidden = !miss; e.textContent = (k === 'al' || k === 'be') && r.eq === 0 ? 'Too much movement or noise' : why[k]; });
    each('[data-sp]', (e) => { e.innerHTML = spark(e.dataset.sp); });
    each('[data-cns-fig]', (e) => { e.style.setProperty('--beat', `${r.hr ? (60 / r.hr).toFixed(2) : 1.2}s`); e.style.setProperty('--go', `${clamp(2.4 - (r.mv || 0) * 0.45, 0.5, 2.4).toFixed(2)}s`); e.querySelectorAll('[data-p]').forEach((x) => { if (x.dataset.s !== st[x.dataset.p]) x.dataset.s = st[x.dataset.p]; }); });
    const n = Object.values(st).filter((x) => x !== 'none').length;
    each('[data-cns-note]', (e) => { e.textContent = S.demo ? 'Made-up signals. Nothing here is you.' : S.eegDemo ? 'The EEG demo signal is left out of this session.' : `${n} of ${PARTS.length} parts have a signal. The rest stay dark: nothing is reading them.`; });
  }
  function click(e) {
    const b = e.target.closest('[data-cns]'); if (!b) return; const k = b.dataset.cns;
    if (k === 'rt-tap') return; if (k === 'size') { U.small = !U.small; dock(); } else if (k === 'phase') phase(b.dataset.p); else if (k === 'mark') { mark('Mark'); OS.toast(`Marked at ${mmss(sec())}`); } else if (k === 'rt') { U.small = false; rtStart(); } else if (k === 'rt-stop') { stopRT(); dock(); } else if (k === 'finish') finish();
  }
  function input(e) { if (e.target.matches('[data-cns-rpe]') && S) { S.rpe = +e.target.value; each('[data-cns-rpev]', (x) => { x.textContent = S.rpe; }); } }
  document.addEventListener('pointerdown', (e) => { if (RT && e.target.closest && e.target.closest('[data-cns="rt-tap"]')) { e.preventDefault(); rtTap(); } });
  document.addEventListener('keydown', (e) => { if (RT && !e.repeat && (e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('[data-cns="rt-tap"]')) { e.preventDefault(); rtTap(); } });

  /* ── measures over time, across the body's systems ── */
  const MEAS = [['rm', 'Beat-to-beat variation at baseline', 'ms', 1], ['bhr', 'Pulse at baseline', 'bpm', 0], ['hrr', 'Pulse fall in the first minute of recovery', 'beats', 0], ['ahr', 'Average pulse in the activity', 'bpm', 0], ['a1', 'DFA alpha 1 in the activity', '', 2], ['rt0', 'Reaction time at baseline', 'ms', 0], ['rt1', 'Reaction time after', 'ms', 0], ['bal', 'Alpha share at baseline', '', 2], ['aeng', 'Beta against alpha and theta in the activity', '', 2], ['amv', 'Movement in the activity', 'm/s²', 2], ['rpe', 'Highest effort', 'of 10', 0]];
  const daily = (L) => { const m = {}; L.forEach((x) => { if (x && x.d && ok(x.v)) (m[x.d] = m[x.d] || []).push(+x.v); }); return Object.keys(m).sort().map((d) => ({ d, v: mean(m[d]) })); };
  function series(s, act) {
    const D = read().sessions.filter((x) => !act || x.name === act), out = [], add = (k, sys, n, u, L, dp = 1) => { const P = daily(L); if (P.length) out.push({ k, sys, n, u, P, dp }); };
    MEAS.forEach(([k, n, u, dp]) => add(k, 'Nervous system', n, u, D.map((x) => ({ d: x.d, v: x.sum[k] })), dp));
    const W = s.wear || {}, p = OS.wear ? OS.wear.primaryOf(W) : null, days = p && W[p] && W[p].via !== 'sample' ? W[p].days || [] : [];
    [['hrv', 'Nervous system', 'Overnight HRV', 'ms'], ['rhr', 'Heart', 'Resting pulse', 'bpm'], ['resp', 'Lungs', 'Breathing asleep', 'a minute'], ['sleepH', 'Sleep', 'Sleep', 'hours'], ['tempDev', 'Immune', 'Temperature from usual', '°C'], ['steps', 'Activity', 'Steps', ''], ['strain', 'Activity', 'Strain', 'of 21']].forEach(([k, sys, n, u]) => add(`w_${k}`, sys, n, u, days.map((x) => ({ d: x.d, v: x[k] }))));
    if (!s.sample) {
      try { const J = OS.neuromotor.jumps(s), B = OS.neuromotor.barSpeeds(s); add('jump', 'Muscle', 'Jump height', 'cm', J); if (B) add('bar', 'Muscle', `Best bar speed, ${B.name}`, 'm/s', B.list, 2); } catch { /* none */ }
      try { const T = OS.training.ensure(s), H = T.hist || {}, nm = Object.keys(H).sort((a, b) => H[b].length - H[a].length)[0]; if (nm) add('e1', 'Muscle', `Estimated best, ${nm}`, H[nm][0].unit || '', H[nm].map((x) => ({ d: x.d, v: x.best }))); } catch { /* none */ }
      [['crp', 'Immune', 'CRP', 'mg/L'], ['ferr', 'Blood', 'Ferritin', 'ng/mL'], ['hgb', 'Blood', 'Hemoglobin', 'g/dL'], ['glu', 'Metabolism', 'Fasting glucose', 'mg/dL'], ['cort', 'Hormones', 'Cortisol', 'µg/dL']].forEach(([k, sys, n, u]) => { try { add(`l_${k}`, sys, n, u, OS.record.historyOf(s, k).map(([d, v]) => ({ d, v }))); } catch { /* none */ } });
      try { const C = ((s.bodycomp || {}).scans || []).filter((x) => !x.sample); add('wt', 'Body', 'Weight', 'kg', C.map((x) => ({ d: String(x.d || '').slice(0, 10), v: x.w }))); } catch { /* none */ }
    }
    return out;
  }
  const plus = (d, n) => dayKey(OS.addDays(new Date(`${d}T12:00`), n));
  function align(A, B, lag) { const m = Object.fromEntries(A.P.map((x) => [x.d, x.v])), a = [], b = []; B.P.forEach((x) => { const v = m[plus(x.d, lag)]; if (v != null) { a.push(v); b.push(x.v); } }); return [a, b]; }
  const line = (P, w = 150, h = 34) => { if (P.length < 2) return ''; const v = P.map((x) => x.v), lo = Math.min(...v), hi = Math.max(...v), t0 = +new Date(P[0].d), t1 = +new Date(P[P.length - 1].d) || t0 + 1; return `<svg class="cns-line" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${P.map((x, i) => `${i ? 'L' : 'M'}${(3 + ((+new Date(x.d) - t0) / (t1 - t0 || 1)) * (w - 6)).toFixed(1)} ${(h - 4 - ((x.v - lo) / (hi - lo || 1)) * (h - 8)).toFixed(1)}`).join('')}"/></svg>`; };

  /* ── a session as a timeline ── */
  function timeline(X) {
    const rows = X.rows || [], T = Math.max(60, rows.length ? rows[rows.length - 1].t : 60), W = 760, x = (t) => 124 + (t / T) * (W - 136), L = CH.map((c) => [c, rows.filter((r) => ok(r[c[0]]) && (!['al', 'be'].includes(c[0]) || r.eq === 1))]).filter(([, r]) => r.length > 1), H = 26 + L.length * 58 + 22;
    if (!L.length) return '<p class="small">No sensor sent anything in this session, so there is no timeline. Marks, effort and reaction checks are still below.</p>';
    const ph = X.phs.map(([p, t], i) => { const e = i + 1 < X.phs.length ? X.phs[i + 1][1] : T; return `<rect class="cns-p-${p}" x="${x(t)}" y="22" width="${Math.max(1, x(e) - x(t))}" height="${H - 44}"/><text x="${x(t) + 5}" y="15">${x(e) - x(t) > 58 ? phName(p) : ''}</text>`; }).join('');
    const ln = L.map(([[k, n, u, dp], R], i) => { const v = R.map((r) => r[k]), lo = Math.min(...v), hi = Math.max(...v), y0 = 26 + i * 58, y = (q) => y0 + 48 - ((q - lo) / (hi - lo || 1)) * 40; let d = '', pt = -99; const gap = rows.length > 2 && rows[1].t - rows[0].t > 2 ? 16 : 4; R.forEach((r) => { d += `${r.t - pt > gap ? 'M' : 'L'}${x(r.t).toFixed(1)} ${y(r[k]).toFixed(1)}`; pt = r.t; }); const f = (q) => (k === 'al' || k === 'be' ? `${Math.round(q * 100)}%` : (+q).toFixed(dp)); return `<g><text class="n" x="0" y="${y0 + 18}">${esc(n.replace(' (RMSSD)', ''))}</text><text x="0" y="${y0 + 33}">${f(lo)} to ${f(hi)}${u && u !== '%' ? ` ${u}` : ''}</text><path d="${d}"/></g>`; }).join('');
    const mk = X.marks.map(([t, l]) => `<g class="cns-mk"><line x1="${x(t)}" x2="${x(t)}" y1="22" y2="${H - 22}"/><title>${esc(l)} at ${mmss(t)}</title></g>`).join('');
    return `<div class="cns-scroll"><svg class="cns-tl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Timeline of ${esc(X.name)}: ${L.map(([c]) => c[1]).join(', ')}">${ph}${mk}${ln}${[0, 0.25, 0.5, 0.75, 1].map((q) => `<text x="${x(q * T)}" y="${H - 6}" text-anchor="${q === 1 ? 'end' : q ? 'middle' : 'start'}">${mmss(q * T)}</text>`).join('')}</svg></div>`;
  }
  const FACT = [['dur', 'Length', '', (v) => mmss(v)], ['bhr', 'Baseline pulse', 'bpm'], ['rm', 'Baseline RMSSD', 'ms'], ['ahr', 'Average pulse, activity', 'bpm'], ['phr', 'Highest pulse', 'bpm'], ['a1', 'DFA alpha 1, activity', ''], ['hrr', 'Pulse fall in one minute', 'beats'], ['rrm', 'RMSSD after the first minute of recovery', 'ms'], ['cad', 'Movement rhythm', 'a minute'], ['bal', 'Baseline alpha share', '', (v) => `${Math.round(v * 100)}%`], ['rt0', 'Reaction, baseline', 'ms'], ['rt1', 'Reaction, after', 'ms'], ['rpe', 'Highest effort', 'of 10']];
  const facts = (x) => `<dl class="cel-facts wide cns-facts">${FACT.filter(([k]) => ok(x[k])).map(([k, n, u, f]) => `<div><dt>${n}</dt><dd><b class="num">${f ? f(x[k]) : x[k]}</b> ${u}</dd></div>`).join('')}</dl>`;
  const COLS = ['t', 'ph', 'hr', 'rm', 'a1', 'cl', 'mv', 'cad', 'al', 'be', 'th', 'eng', 'eq', 'rpe'], HEAD = ['time_s', 'phase', 'pulse_bpm', 'rmssd_ms_60s', 'dfa_alpha1_120s', 'clean_beats_pct', 'movement_ms2', 'rhythm_per_min', 'eeg_alpha_share', 'eeg_beta_share', 'eeg_theta_share', 'eeg_beta_over_alpha_theta', 'eeg_usable', 'effort_0_10'];
  const csv = (X) => [HEAD.concat('mark').join(',')].concat((X.rows || []).map((r, i, R) => COLS.map((k) => (r[k] == null ? '' : r[k])).concat(`"${X.marks.filter(([t]) => t >= r.t && (i + 1 >= R.length || t < R[i + 1].t)).map((m) => m[1].replace(/"/g, "'").replace(/^[=+\-@]/, "'$&")).join('; ')}"`).join(','))).join('\r\n');
  function give(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  const pack2 = () => { const D = read(); return { format: 'myo-cns-study', version: 1, app: OS.VERSION, participant: D.code || 'P01', exported: dayKey(), dictionary: Object.fromEntries(COLS.map((k, i) => [k, HEAD[i]])), measures: Object.fromEntries(MEAS.map(([k, n, u]) => [k, `${n}${u ? `, ${u}` : ''}`])), study: D.study, pastStudies: D.past, sessions: D.sessions }; };

  /* ── pages ── */
  function sensors() {
    const st = OS.strap, N = OS.neural && OS.neural.session, wb = typeof navigator !== 'undefined' && navigator.bluetooth, ws = navigator.serial, eeg = N && N.src !== 'demo' && N.src !== 'file';
    const row = (ic, t, d, on, act) => `<li class="cns-sen"><span>${icon(ic, 20)}</span><div><b>${t}</b><small>${d}</small></div>${on ? pill('good', 'Connected') : act}</li>`;
    return `<ul class="cns-sens">${row('heart', 'Chest strap', 'Pulse and the timing of every beat. It shows how the nerves to your heart are working.', st && st.on, st && st.ok ? `<button class="btn ghost sm" data-act="cns-strap" ${st.state === 'connecting' ? 'disabled' : ''}>${st.state === 'connecting' ? 'Connecting…' : 'Connect'}</button>` : '<span class="small muted">Needs Chrome or Edge on a computer or Android</span>')}
      ${row('wearable', 'Motion', 'This phone in a pocket, on an arm or on the bar. It shows the movement your nerves produce.', MO.on, '<button class="btn ghost sm" data-act="cns-motion">Turn on</button>')}
      ${OS.neural ? row('cns', 'EEG headset', 'Brain waves from the scalp, only while you are fairly still. Movement hides them.', eeg, `${wb ? '<button class="btn ghost sm" data-act="cns-eeg" data-k="muse">Muse</button>' : ''}${ws ? '<button class="btn ghost sm" data-act="cns-eeg" data-k="cyton">OpenBCI</button>' : ''}${!wb && !ws ? '<span class="small muted">Needs Chrome or Edge on a computer</span>' : ''}`) : ''}</ul>`;
  }
  const nextSlot = () => { const T = read().study; return T && !T.done && !T.stop ? T.order.findIndex((_, i) => !read().sessions.some((x) => x.slot && x.slot.id === T.id && x.slot.i === i)) : -1; };
  function liveTab() {
    if (S) return `<section class="cns cns-page" id="cns-page" aria-label="Live nervous system">${''}</section><section class="card"><p class="small">This stays with you. Open any page in Myo and it follows as a small panel, so you can lift, breathe, train a skill or rest while it records.</p><div class="row">${['liftcoach', 'training', 'breathlab', 'neuromotor', 'practice', 'symmetry'].filter(has).map((r) => `<a class="btn ghost sm" href="#${r}">${esc(OS.views[r].title)}</a>`).join('')}</div></section>${partsCard()}`;
    const D = read(), i = nextSlot(), T = D.study, names = [...new Set(D.sessions.map((x) => x.name).concat(['Strength training', 'Running', 'Walking', 'Skill practice', 'Slow breathing', 'Focused work', 'Rest']))].slice(0, 14);
    return `<section class="card"><div class="card-h"><h2>Start a session</h2></div>
        <p>Sit still for a few minutes first, do your activity, then rest. Myo compares the three.</p>${U.err ? `<p class="banner" role="alert">${esc(U.err)}</p>` : ''}
        ${sensors()}
        <form data-submit="cns-start" class="cns-form" autocomplete="off"><label class="field"><span>What are you doing?</span><input name="name" maxlength="60" list="cns-names" placeholder="Strength training" value="${esc(U.name || '')}"></label><datalist id="cns-names">${names.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
          ${i >= 0 ? `<label class="cns-ck"><input type="checkbox" name="study" checked> Count this for “${esc(T.q)}”. Today is <b>${esc(T.order[i] ? T.b : T.a)}</b></label>` : ''}
          <div class="row"><button class="btn">Start</button><button type="button" class="btn ghost" data-act="cns-demo">See a demo</button></div></form>
        <p class="fine">You can start with one sensor, or none and use only the reaction check and effort. Keep Myo open with the screen on, because phones pause the sensors when it’s off. Stop and rest if you feel unwell.</p></section>${partsCard()}`;
  }
  const partsCard = () => `<section class="card"><div class="card-h"><h2>What can be read, and what can’t</h2></div><p class="small">No device outside a research lab or hospital can record the whole nervous system. The overlay lights a part only when a sensor is reading it.</p><ul class="cns-parts">${PARTS.map(([k, n, w]) => `<li><b>${n}</b><span class="small muted">${w}</span></li>`).join('')}</ul></section>`;
  function one(X, un) {
    return `<section class="card"><div class="card-h"><h2>${esc(X.name)}</h2><span class="muted small">${esc(OS.fmtDate ? OS.fmtDate(X.d) : X.d)}</span></div>${X.demo ? '<p class="banner">Demo with made-up signals. It can’t be saved.</p>' : ''}
      ${hiddenSlot(X) ? `<p class="small">This session belongs to your study “${esc(read().study.q)}”. Its main outcome stays hidden until every session is in, so it can’t sway you.</p>` : ''}${X.rows ? timeline(X) : '<p class="small">The timeline was cleared to save room. The numbers are kept.</p>'}${facts(hiddenSlot(X) ? { ...X.sum, [read().study.out]: null } : X.sum)}
      ${X.marks.length ? `<p class="small"><b>Marks:</b> ${X.marks.slice(0, 30).map(([t, l]) => `${mmss(t)} ${esc(l)}`).join(' · ')}</p>` : ''}
      <div class="row">${un ? `${X.demo ? '' : '<button class="btn" data-act="cns-save">Save session</button>'}<button class="btn ghost" data-act="cns-drop">${X.demo ? 'Close the demo' : 'Discard'}</button>` : `<button class="btn ghost sm" data-act="cns-back">All sessions</button>${X.rows ? `<button class="btn ghost sm" data-act="cns-csv" data-id="${esc(X.id)}">Download CSV</button>` : ''}<button class="btn ghost sm" data-act="cns-del" data-id="${esc(X.id)}">Delete</button>`}</div>
      <p class="fine">Numbers to compare with your own other days. They aren’t a diagnosis, and one session shows little on its own.</p></section>`;
  }
  const hiddenSlot = (X) => { const T = read().study; return !!(T && !T.done && !T.stop && X.slot && X.slot.id === T.id); };
  function sessionsTab() {
    const D = read(), L = D.sessions.slice().reverse(); if (U.open === 'last' && LAST) return one(LAST, true); const X = D.sessions.find((x) => x.id === U.open); if (X) return one(X);
    return `${LAST ? '<section class="card"><p>You have a finished session that isn’t saved.</p><button class="btn sm" data-act="cns-open" data-id="last">Review it</button></section>' : ''}<section class="card"><div class="card-h"><h2>Your sessions</h2><span class="muted small">${L.length}</span></div>
      ${L.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Date</th><th scope="col">Activity</th><th scope="col">Length</th><th scope="col">Baseline RMSSD</th><th scope="col">Average pulse</th><th scope="col">One-minute fall</th></tr></thead><tbody>${L.slice(0, 60).map((x) => { const h = hiddenSlot(x) ? D.study.out : '', c = (k, u) => (h === k ? 'Hidden' : ok(x.sum[k]) ? `${x.sum[k]} ${u}` : '–'); return `<tr><td>${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}</td><th scope="row"><button class="link" data-act="cns-open" data-id="${esc(x.id)}">${esc(x.name)}</button></th><td class="num">${mmss(x.sum.dur)}</td><td class="num">${c('rm', 'ms')}</td><td class="num">${c('ahr', 'bpm')}</td><td class="num">${c('hrr', '')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>No sessions saved yet. Start one on the Live tab.</p>'}</section>
      ${L.length ? `<section class="card"><div class="card-h"><h2>Take your data out</h2></div><p class="small">One file with every session, the study plan and a list of what each column means. It carries a code, never your name.</p><form data-submit="cns-export" class="cns-form row"><label class="field"><span>Participant code</span><input name="code" maxlength="20" value="${esc(D.code || 'P01')}"></label><button class="btn sm">Download JSON</button></form></section>` : ''}`;
  }
  function adaptTab(s) {
    const D = read(), acts = [...new Set(D.sessions.map((x) => x.name))], V = series(s, U.act), hide = D.study && !D.study.done && !D.study.stop ? D.study.out : null, vis = V.filter((x) => x.k !== hide);
    const A = vis.find((x) => x.k === U.a) || vis.find((x) => x.sys === 'Nervous system') || vis[0], B = vis.find((x) => x.k === U.b && x !== A) || vis.find((x) => x !== A);
    let pair = ''; if (A && B) {
      U.seen.add([A.k, B.k, U.lag].join('|')); const [a, b] = align(A, B, U.lag), n = a.length, opt = (x, y) => vis.filter((q) => q !== y).map((q) => `<option value="${q.k}" ${q === x ? 'selected' : ''}>${esc(q.sys)}: ${esc(q.n)}</option>`).join('');
      const R = n >= 8 ? together(a, b) : null, z = R ? Math.abs(R.r) : 0;
      pair = `<section class="card"><div class="card-h"><h2>Do two measures move together?</h2></div><div class="cns-form row"><label class="field"><span>This</span><select data-change="cns-a">${opt(A, null)}</select></label><label class="field"><span>With this</span><select data-change="cns-b">${opt(B, A)}</select></label><label class="field"><span>Compared</span><select data-change="cns-lag">${[[0, 'On the same day'], [1, 'The day after'], [2, 'Two days after'], [3, 'Three days after']].map(([v, l]) => `<option value="${v}" ${U.lag === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
        ${R ? `<p><b>${R.p < 0.05 ? (R.r > 0 ? 'They tended to rise and fall together' : 'When one was higher, the other tended to be lower') : 'No clear link in these days'}.</b> Strength <b class="num">${R.r.toFixed(2)}</b> (0 is none, 1 or −1 is perfect) over <b class="num">${n}</b> days. A link this strong turned up in <b class="num">${R.p < 0.001 ? 'under 0.1' : (R.p * 100).toFixed(R.p < 0.01 ? 1 : 0)}%</b> of random shuffles.</p>` : `<p>These two share ${n} day${n === 1 ? '' : 's'}. Myo needs at least 8 before it says anything.</p>`}
        <p class="fine">You have looked at ${U.seen.size} combination${U.seen.size === 1 ? '' : 's'} since opening Myo. Look at 20 and one will seem linked by luck. Neighbouring days also resemble each other, which makes links look stronger than they are. Treat this as an idea to test on the Study tab.</p></section>`;
    }
    const sys = [...new Set(vis.map((x) => x.sys))];
    return `<section class="card"><div class="card-h"><h2>How your body is adapting</h2></div><p>Each line is one measure over time. Myo compares your first and latest values with how much that number wobbles anyway.${cite('te')}</p>
        ${acts.length > 1 ? `<label class="field cns-one"><span>Sessions to include</span><select data-change="cns-act"><option value="">Every activity</option>${acts.map((a) => `<option ${U.act === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></label><p class="fine">Compare like with like: a run and a heavy lift load the nervous system differently.</p>` : ''}
        ${hide ? `<p class="small">Your study’s main outcome is left out here until the study ends.</p>` : ''}
        ${sys.length ? sys.map((g) => `<h3 class="edu-lib-h">${esc(g)}</h3><ul class="cns-meas">${vis.filter((x) => x.sys === g).map((x) => { const C = change(x.P.map((p) => p.v)), l = x.P[x.P.length - 1].v, f = (v) => (+v).toFixed(x.dp); return `<li><div><b>${esc(x.n)}</b><small>${x.P.length} day${x.P.length === 1 ? '' : 's'}</small></div>${line(x.P)}<div><b class="num">${f(l)}</b> ${esc(x.u)}<small>${C ? (C.real ? `Changed by ${C.d > 0 ? '+' : '−'}${f(Math.abs(C.d))}, more than its usual wobble` : `Within its usual wobble (±${f(C.need)})`) : 'Needs 6 days'}</small></div></li>`; }).join('')}</ul>`).join('') : '<p class="small">Nothing to show yet. Save a few sessions, or connect a wearable, and each system appears here.</p>'}</section>${pair}`;
  }
  function studyResult(T) {
    const D = read().sessions, val = (i) => { const x = D.find((q) => q.slot && q.slot.id === T.id && q.slot.i === i); return x && ok(x.sum[T.out]) ? +x.sum[T.out] : null; }, d = []; let lost = 0;
    for (let i = 0; i < T.order.length; i += 2) { const p = val(i), q = val(i + 1); if (p == null || q == null) { lost++; continue; } d.push(T.order[i] ? p - q : q - p); } return { ...(pairTest(d) || { n: 0 }), lost, d };
  }
  const mOf = (k) => MEAS.find((m) => m[0] === k) || MEAS[0];
  function resultHtml(T) {
    const R = studyResult(T), m = mOf(T.out); if (!R.n) return '<p class="small">No complete pairs with the main outcome, so there is no result.</p>';
    return `<p><b>${R.p < 0.05 ? `${esc(T.b)} differed from ${esc(T.a)}` : 'No clear difference'}.</b> ${esc(m[1])} was <b class="num">${Math.abs(R.diff).toFixed(m[3] + 1)}</b> ${esc(m[2])} ${R.diff >= 0 ? 'higher' : 'lower'} on average with ${esc(T.b)}, over ${R.n} pairs. If the condition made no difference, a gap this big would come up <b class="num">${(R.p * 100).toFixed(1)}%</b> of the time.</p>${R.lost ? `<p class="small">${R.lost} pair${R.lost === 1 ? '' : 's'} left out because a session or its main outcome was missing.</p>` : ''}${T.stop ? '<p class="small">Stopped early, so treat this as a hint, not a finding.</p>' : ''}<p class="fine">This is a result for one person. It doesn’t show what would happen for anyone else.</p>`;
  }
  function studyTab() {
    const D = read(), T = D.study, past = D.past.slice().reverse().map((q) => `<section class="card"><div class="card-h"><h2>${esc(q.q)}</h2><span class="muted small">Finished</span></div>${resultHtml(q)}</section>`).join('');
    if (T) {
      const done = T.order.map((_, i) => D.sessions.find((x) => x.slot && x.slot.id === T.id && x.slot.i === i)), n = done.filter(Boolean).length, m = mOf(T.out), full = n === T.order.length;
      return `<section class="card"><div class="card-h"><h2>${esc(T.q)}</h2><span class="muted small">${n} of ${T.order.length} sessions</span></div><dl class="cel-facts wide"><div><dt>Comparing</dt><dd>${esc(T.a)} with ${esc(T.b)}</dd></div><div><dt>Main outcome</dt><dd>${esc(m[1])}</dd></div><div><dt>Set on</dt><dd>${esc(OS.fmtDate ? OS.fmtDate(T.made) : T.made)}</dd></div></dl>
        <ol class="cns-order">${T.order.map((c, i) => `<li class="${done[i] ? 'on' : ''}">${done[i] || i === n || full ? esc(c ? T.b : T.a) : 'Sealed'}${done[i] ? '<span class="sr"> done</span>' : ''}</li>`).join('')}</ol>
        ${full || T.stop ? `${resultHtml(T)}<button class="btn sm" data-act="cns-st-end">File this study</button>` : `<p class="small">The result stays hidden until every session is in. Looking early makes luck look like an effect.</p><div class="row"><button class="btn sm" data-act="cns-tab" data-t="live">Do the next session</button><button class="btn ghost sm" data-act="cns-st-stop">Stop early</button></div>`}</section>${past}`;
    }
    return `<section class="card"><div class="card-h"><h2>Test one idea on yourself</h2></div><p>Set the question before you collect anything. Myo puts the two conditions in random order, two by two, and shows the answer only at the end.${cite('sc')}</p>
        <form data-submit="cns-study" class="cns-form" autocomplete="off"><label class="field"><span>Your question</span><input name="q" required maxlength="120" placeholder="Does slow breathing before lifting change how fast my pulse recovers?"></label><div class="cns-two"><label class="field"><span>Condition A</span><input name="a" required maxlength="40" placeholder="Usual warm-up"></label><label class="field"><span>Condition B</span><input name="b" required maxlength="40" placeholder="Warm-up plus 5 min breathing"></label></div>
          <div class="cns-two"><label class="field"><span>Main outcome</span><select name="out">${MEAS.map(([k, n]) => `<option value="${k}" ${k === 'hrr' ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label class="field"><span>How many pairs of sessions</span><select name="n">${[6, 7, 8, 9, 10, 12].map((n) => `<option value="${n}" ${n === 8 ? 'selected' : ''}>${n} pairs, ${n * 2} sessions</option>`).join('')}</select></label></div><button class="btn">Set the study</button></form>
        <p class="fine">Fewer than 6 pairs can’t rule out luck. Test everyday things like warm-ups, timing and rest. Don’t use this to start, stop or change a medicine, or to train through an injury.</p></section>${past}`;
  }
  function howTab() {
    const R = [['Pulse', 'Beats a minute from the strap.', 'Rises with effort, heat, stress and caffeine alike.'], ['Beat-to-beat (RMSSD)', `How much time varies from one beat to the next, over the last 60 seconds. Mostly the vagus nerve at work.${cite('hrv')}`, 'Falls close to zero in hard exercise in everyone. Compare rest with rest.'], ['DFA alpha 1', `How the pattern of beats is organised over 4 to 16 beats, over two minutes. Often drops near 0.75 around the first breathing threshold.${cite('dfa')}`, `Missed beats and a changing pulse both spoil it, so Myo shows it only when 95% of beats are clean and your pulse is steady. Cut-offs are debated.${cite('dfaq')}`], ['Pulse fall', `The drop in the first minute of recovery, as the vagus nerve switches back on.${cite('hrr')}`, 'Needs you to stop the same way each time.'], ['Movement and rhythm', 'How strongly and how regularly the phone moves.', 'Shows what nerves and muscles produced together. It can’t separate them.'], ['Alpha and beta waves', 'Each band’s share of the scalp signal.', `Walking alone makes EEG-like signals,${cite('eeg')} so Myo leaves out seconds with movement or poor contact. It can’t read thoughts or deep brain areas.`], ['Reaction check', 'The middle of five taps.', 'Screens add their own delay. Use the same device each time.']];
    return `<section class="card"><div class="card-h"><h2>What each number is</h2></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Measure</th><th scope="col">What it is</th><th scope="col">Its limit</th></tr></thead><tbody>${R.map((r) => `<tr><th scope="row">${r[0]}</th><td class="small">${r[1]}</td><td class="small">${r[2]}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it can’t show</h2></div><p class="small">In four weeks of strength training, researchers found people got stronger partly because the spinal cord sent more output to the muscle.${cite('mu')} They needed dozens of electrodes on one muscle to see it. Myo can’t record that. It can show the results around it: steadier baselines, faster recovery, quicker reactions, better bar speed. Those fit with nervous system adaptation, and with fitness, practice and sleep too.</p></section>
      <section class="card"><div class="card-h"><h2>Studying other people</h2></div><ul class="nr-list"><li>Adults only, and only people who agreed after reading what you collect and why.</li><li>Use a code, never a name. One person for each Myo profile.</li><li>Get an ethics review before you collect anything you plan to publish or use in a product claim.</li><li>This is a wellness tool. It hasn’t been tested against laboratory equipment, so say that in anything you write.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}<span class="sr"> (opens a new tab)</span></a> <span class="muted small">· ${esc(d)}</span></li>`).join('')}</ol><p class="fine">Saved sessions stay on this device. Nothing is sent to your account, to us or to Myo AI. Raw brain signals aren’t stored here. Myo reads the nervous system and never stimulates it.</p></section>`;
  }
  OS.register('cnslab', {
    title: 'Nervous system overlay', icon: 'cns',
    render(s) {
      return `${OS.ui.head('Myo · Research', 'Nervous system overlay', 'Follow your nervous system through any activity, and see how it adapts alongside the rest of your body.')}
        <div class="cel cns-wrap"><div class="seg kt-tabs" role="tablist" aria-label="Nervous system overlay">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="cns-tab" data-t="${k}">${l}</button>`).join('')}</div>${{ live: liveTab, sessions: sessionsTab, adapt: adaptTab, study: studyTab, how: howTab }[U.tab](s)}</div>`;
    },
    mount(root) { const p = root.querySelector('#cns-page'); if (p) { p.addEventListener('click', click); p.addEventListener('input', input); dock(); } const n = root.querySelector('input[name="name"]'); if (n) n.addEventListener('input', () => { U.name = n.value; }); }
  });
  // leaving with nothing recording lets the headset and the motion sensor go
  OS.on('route', (n) => { dock(); if (S || n === 'cnslab') return; if (MO.on) motionOff(); const N = OS.neural && OS.neural.session; if (N && n !== 'bci' && N.src !== 'demo' && N.src !== 'file') OS.neural.stop(false); });
  document.addEventListener('visibilitychange', () => { if (S && !document.hidden) { awake(); step(); } });
  const redraw = () => { if (OS.current === 'cnslab' && !S) OS.render(); };
  OS.act('cns-tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'live'; U.open = null; OS.render(); });
  OS.act('cns-start', (f) => { const x = new FormData(f), i = nextSlot(), T = read().study; start(x.get('name'), false, x.get('study') && i >= 0 ? { id: T.id, i } : null); OS.render(); });
  OS.act('cns-demo', () => { start('Demo run', true); OS.render(); });
  OS.act('cns-strap', () => { const p = OS.strap.connect(); U.err = ''; redraw(); p.catch((e) => { U.err = e.message; }).finally(redraw); });
  OS.act('cns-motion', () => { U.err = ''; motionOn().then(() => { redraw(); setTimeout(() => { if (MO.on && !MO.at) { motionOff(); U.err = 'No motion arrived. Open Myo on your phone to use its sensors.'; redraw(); } }, 2500); }).catch((e) => { U.err = e.message; redraw(); }); });
  OS.act('cns-eeg', (el) => { U.err = ''; Promise.resolve(OS.neural.start(el.dataset.k)).then(() => { eegOn(); redraw(); }).catch((e) => { U.err = (e && e.message) || 'The headset didn’t connect.'; redraw(); }); });
  OS.act('cns-open', (el) => { U.open = el.dataset.id; OS.render(); });
  OS.act('cns-back', () => { U.open = null; OS.render(); });
  OS.act('cns-save', () => { if (!LAST || LAST.demo) return; const { unsaved, demo, ...x } = LAST; void unsaved; void demo; x.rows = thin(x.rows); if (save((d) => { d.sessions.push(x); })) { LAST = null; U.open = x.id; OS.toast('Session saved on this device'); } OS.render(); });
  OS.act('cns-drop', () => { LAST = null; U.open = null; U.tab = 'live'; OS.render(); });
  OS.act('cns-del', (el) => { const X = read().sessions.find((x) => x.id === el.dataset.id); if (!X || !window.confirm(`Delete “${X.name}”? This can’t be undone.`)) return; save((d) => { d.sessions = d.sessions.filter((x) => x.id !== X.id); }); U.open = null; OS.render(); });
  OS.act('cns-csv', (el) => { const X = read().sessions.find((x) => x.id === el.dataset.id); if (X) give(`myo-nervous-system-${X.d}.csv`, csv(X), 'text/csv'); });
  OS.act('cns-export', (f) => { const c = String(new FormData(f).get('code') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20) || 'P01'; save((d) => { d.code = c; }); give(`myo-cns-${c}-${dayKey()}.json`, JSON.stringify(pack2(), null, 1), 'application/json'); });
  [['cns-a', 'a'], ['cns-b', 'b'], ['cns-act', 'act']].forEach(([n, k]) => OS.change(n, (el) => { U[k] = el.value; OS.render(); })); OS.change('cns-lag', (el) => { U.lag = +el.value || 0; OS.render(); });
  OS.act('cns-study', (f) => { const x = new FormData(f), t = (k, n) => String(x.get(k) || '').replace(/[<>]/g, '').trim().slice(0, n), n = clamp(+x.get('n') || 8, 6, 12), order = []; if (!t('q', 120) || !t('a', 40) || !t('b', 40)) return; for (let i = 0; i < n; i++) { const z = Math.random() < 0.5 ? 0 : 1; order.push(z, 1 - z); } save((d) => { d.study = { id: newId(), q: t('q', 120), a: t('a', 40), b: t('b', 40), out: mOf(x.get('out'))[0], order, made: dayKey() }; }); OS.toast('Study set'); OS.render(); });
  OS.act('cns-st-stop', () => { if (!window.confirm('Stop this study early? You’ll see the result so far, marked as stopped early.')) return; save((d) => { d.study.stop = true; }); OS.render(); });
  OS.act('cns-st-end', () => { save((d) => { d.past.push({ ...d.study, done: true }); d.past = d.past.slice(-20); d.study = null; }); OS.render(); });

  OS.cns = { holds: () => !!S || location.hash.slice(1) === 'cnslab', read, start, finish, phase, mark, hrvOf, dfa1, steady, cadence, together, change, pairTest, summary, thin, csv, pack: pack2, series, studyResult, states, step, get session() { return S; }, get last() { return LAST; }, get running() { return !!S && !S.demo; },
    status() { if (S) return [`Recording ${S.name}`, 'good']; const n = read().sessions.length; return [n ? `${n} session${n === 1 ? '' : 's'} saved` : 'Follow your nervous system through any activity', 'muted']; } };
})();
