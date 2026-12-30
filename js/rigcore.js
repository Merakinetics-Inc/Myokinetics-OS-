/* ═══ MYO — MACHINE ENGINE: the calculations and rules behind Nerve to machine (js/rig.js), with no screens and nothing stored ═══
   Recordings  · one file format for a machine and body sensors on one clock (time_s, force_left_n, force_right_n, position_m
                 or angle_rad, emg*_uv, eeg*_uv, ecog*_uv or
                 lfp*_uv, meg*_ft, hbo*_um), clock matching from shared marks, load cell calibration
   A set       · reps found from position, then speed, force, work, power, time under tension, left-right share, force by
                 part of the range, muscle signal per rep
   Brain and nerve · steady-hold test (force steadiness, muscle-to-force delay, coherence between brain and muscle signals
                 with a corrected 95% limit), motor unit firing from a decomposed high-density file, voluntary activation
   Next set    · decide(): load, reps, rest and bias from the set, the goal and today's state, with its reasons
   Safety      · RIGHTS (what each signal may ask for), validate() for messages and gate(), the reference for the check the
                 machine itself must run. The gate is a design reference, not certified safety software.
   Numbers marked "start" are starting values to be tested on the first machines, not proven thresholds. */
(function () {
  'use strict';
  const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : NaN; };
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - m) ** 2; return Math.sqrt(s / (a.length - 1)); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), fin = (v) => typeof v === 'number' && Number.isFinite(v);
  const pct = (a, p) => { const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
  const maxOf = (a) => { let m = -Infinity; for (let i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; };

  /* ── the machines. assist: the stack helps the lift, so less of it is harder. drive: who changes the load ── */
  const MACHINES = [
    { id: 'aps', n: 'APS Machine', what: 'Assisted Pistol Squat Machine', assist: true, first: 'ecc', turn: false, drive: 'manual', minRom: 0.1, bias: ['Side', 'Lowering speed', 'Part of the range'],
      need: [['Force', 'A load cell under each foot position, and one in line with the assist cable', false], ['Position', 'LiDAR is on the parts list. Add an encoder on the stack for clean speed', true], ['Load in use', 'Magnet and Hall sensor on the stack pin', false], ['Screen', 'On the parts list', true], ['Controller, clock and radio', 'Real-time controller with a shared sync line', false]] },
    { id: 'iso', n: 'ISO Flow', what: 'Isometric Flow Machine, for rotational core holds and controlled turns', iso: true, assist: false, first: 'con', turn: true, drive: 'manual', minRom: 0.3, bias: ['Turning direction', 'Angle of the hold', 'Return speed'],
      need: [['Torque', 'A torque sensor at the pivot, or a load cell in the bar at a known distance', false], ['Angle', 'An absolute encoder at the pivot', false], ['Load in use', 'Magnet and Hall sensor on the stack pin', false], ['Screen', 'On the parts list', true], ['Controller, clock and radio', 'The same board as the APS Machine', false]] },
    { id: 'free', n: 'Dumbbells or a rack', what: 'Free weights, including Dumbbell Hangers', assist: false, first: 'ecc', turn: false, drive: 'manual', minRom: 0.1, bias: ['Side', 'Lowering speed'],
      need: [['Force', 'A force plate under the feet, or work it out from the weight and its motion', false], ['Position', 'A bar sensor or a camera', false]] },
    { id: 'apex', n: 'AHT Apex', what: 'Powered suit, prototype concept', assist: true, first: 'ecc', turn: false, drive: 'motor', minRom: 0.1, bias: ['Side', 'Joint', 'Lowering', 'Part of the range'],
      need: [['Joint torque and angle', 'In the suit design', true], ['Muscle sleeves', 'In the suit design, 8 channels each', true], ['Safety controllers', 'In the suit design. The suit can refuse any request', true]] }
  ];
  const machine = (id) => MACHINES.find((m) => m.id === id) || MACHINES[0];

  /* ── goals: speed-loss stop (%), rest (s), reps, slowest useful lowering (s). All start values ── */
  const GOALS = [
    { id: 'strength', n: 'Strength', vl: 20, rest: 180, reps: 5, ecc: 2 }, { id: 'muscle', n: 'Muscle size', vl: 30, rest: 120, reps: 10, ecc: 2 },
    { id: 'power', n: 'Speed and power', vl: 10, rest: 180, reps: 4, ecc: 1 }, { id: 'skill', n: 'Control and technique', vl: 10, rest: 90, reps: 6, ecc: 3 }
  ];
  const goal = (id) => GOALS.find((g) => g.id === id) || GOALS[0];

  /* ── what each signal may ask for. Anything not listed is refused. A brain signal can stop a set and nothing else ── */
  const RIGHTS = { machine: ['stop', 'easier', 'harder', 'rest'], member: ['stop', 'easier', 'harder', 'rest'], emg: ['stop', 'easier', 'rest'], motion: ['stop', 'easier'], heart: ['stop', 'easier', 'rest'], eeg: ['stop'], implant: ['stop'], wrist: ['stop', 'easier', 'rest'], meg: [], light: [], sound: [], lab: [], stim: [] };
  const BCI = ['eeg', 'ear', 'meg', 'light', 'sound', 'wrist', 'implant'];   // kinds a brain or nerve message may carry

  /* ── filters and spectrum ── */
  function lp(x, fc, fs) {   // second-order Butterworth, run forwards and backwards so nothing shifts in time
    if (fc >= fs * 0.45) return Float64Array.from(x);
    const k = Math.tan((Math.PI * fc) / fs), q = Math.SQRT2, a0 = 1 + q * k + k * k, b0 = (k * k) / a0, b1 = 2 * b0, a1 = (2 * (k * k - 1)) / a0, a2 = (1 - q * k + k * k) / a0;
    const run = (u) => { const y = new Float64Array(u.length); let x1 = u[0], x2 = u[0], y1 = u[0], y2 = u[0]; for (let i = 0; i < u.length; i++) { const v = b0 * u[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = u[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    return run(run(Float64Array.from(x)).reverse()).reverse();
  }
  function fft(re, im) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const a = (-2 * Math.PI) / L, h = L >> 1; for (let s = 0; s < n; s += L) for (let k = 0; k < h; k++) { const c = Math.cos(a * k), d = Math.sin(a * k), p = s + k, q = p + h, xr = re[q] * c - im[q] * d, xi = re[q] * d + im[q] * c; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; } }
  }
  // magnitude-squared coherence, separate Hann windows of about a second; the limit is corrected for every frequency looked at
  function coherence(a, b, fs, lo = 13, hi = 32) {
    let N = 64; while (N * 2 <= fs * 1.1) N *= 2; const L = Math.floor(Math.min(a.length, b.length) / N);
    if (L < 20) return { ok: false, why: 'A steady hold of at least 20 seconds is needed.' };
    const H = N / 2 + 1, pa = new Float64Array(H), pb = new Float64Array(H), cr = new Float64Array(H), ci = new Float64Array(H);
    for (let s = 0; s < L; s++) {
      const f = (x) => { const r = new Float64Array(N), i = new Float64Array(N); let m = 0; for (let k = 0; k < N; k++) m += x[s * N + k]; m /= N; for (let k = 0; k < N; k++) r[k] = (x[s * N + k] - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (N - 1))); fft(r, i); return [r, i]; };
      const [ar, ai] = f(a), [br, bi] = f(b);
      for (let k = 0; k < H; k++) { pa[k] += ar[k] ** 2 + ai[k] ** 2; pb[k] += br[k] ** 2 + bi[k] ** 2; cr[k] += ar[k] * br[k] + ai[k] * bi[k]; ci[k] += ai[k] * br[k] - ar[k] * bi[k]; }
    }
    const df = fs / N, C = [], all = []; let pk = null;
    for (let k = 1; k < H && k * df <= 60; k++) { const v = pa[k] && pb[k] ? (cr[k] ** 2 + ci[k] ** 2) / (pa[k] * pb[k]) : 0, q = { f: k * df, v }; all.push(q); if (q.f >= lo && q.f <= hi) { C.push(q); if (!pk || v > pk.v) pk = q; } }
    const limit = 1 - Math.pow(0.05 / C.length, 1 / (L - 1));
    return { ok: true, L, limit, peak: pk, linked: pk.v > limit, all };
  }

  /* ── recordings ── */
  const COLS = [[/^time_s$/, 't'], [/^force_left_n$/, 'L'], [/^force_right_n$/, 'R'], [/^force_n$/, 'F'], [/^torque_nm$/, 'F', true], [/^position_m$/, 'x'], [/^angle_rad$/, 'x', true], [/^emg\w*_uv$/, 'emg'], [/^eeg\w*_uv$/, 'brain'], [/^meg\w*_ft$/, 'brain'], [/^(ecog|lfp|seeg)\w*_uv$/, 'brain'], [/^hbo\w*_um$/, 'light']];
  const HEAD_ISO = 'time_s,torque_nm,angle_rad,emg_oblique_uv,eeg_cz_uv';
  const HEAD = 'time_s,force_left_n,force_right_n,position_m,emg_quad_uv,eeg_cz_uv';
  function recording(T) {   // T: { names, cols } from a table reader
    const D = { emg: [], brain: [], light: [], turn: false }, extra = [], seen = {};
    for (let i = 0; i < T.names.length; i++) {
      const nm = T.names[i].trim().toLowerCase(), m = COLS.find(([r]) => r.test(nm)); if (!m) { extra.push(T.names[i]); continue; }
      if (['emg', 'brain', 'light'].includes(m[1])) D[m[1]].push({ n: nm.replace(/_(uv|ft|um)$/, '').replace(/_/g, ' '), y: T.cols[i] }); else { if (seen[m[1]]) return { ok: false, why: `Two columns hold the same thing: ${nm}.` }; seen[m[1]] = 1; D[m[1]] = T.cols[i]; if (m[2]) D.turn = true; }
    }
    if (!D.t) return { ok: false, why: 'There is no time_s column. Use the column names in the template, units included.' };
    if (!!D.L !== !!D.R) return { ok: false, why: 'Force from one side only. Add the other side, or name the column force_n.' };
    const n = D.t.length; if (n < 50) return { ok: false, why: 'The recording is too short.' };
    let worst = 0; for (let i = 1; i < n; i++) { const d = D.t[i] - D.t[i - 1]; if (!(d > 0)) return { ok: false, why: `Time stops or runs backwards at row ${i + 2}.` }; if (d > worst) worst = d; }
    const fs0 = (n - 1) / (D.t[n - 1] - D.t[0]);
    if (worst > Math.max(0.1, 5 / fs0)) return { ok: false, why: `There is a gap of ${worst.toFixed(2)} seconds in the recording.` };
    if (fs0 < 50) return { ok: false, why: `Only ${Math.round(fs0)} readings a second. At least 50 are needed, and 1,000 for muscle signals.` };
    const fs = Math.abs(fs0 - Math.round(fs0)) < 0.5 ? Math.round(fs0) : fs0, m = Math.floor((D.t[n - 1] - D.t[0]) * fs) + 1, t0 = D.t[0]; let bad = null;
    const even = (y, nm) => { const o = new Float64Array(m); let j = 0; for (let i = 0; i < m; i++) { const t = t0 + i / fs; while (j < n - 2 && D.t[j + 1] < t) j++; const u = clamp((t - D.t[j]) / (D.t[j + 1] - D.t[j]), 0, 1), v = y[j] * (1 - u) + y[j + 1] * u; if (!Number.isFinite(v)) { bad = bad || nm; o[i] = 0; } else o[i] = v; } return o; };
    ['L', 'R', 'F', 'x'].forEach((k) => { if (D[k]) D[k] = even(D[k], k === 'x' ? 'position' : 'force'); }); D.emg.forEach((c) => { c.y = even(c.y, c.n); }); D.brain.concat(D.light).forEach((c) => { c.y = even(c.y, c.n); });
    if (bad) return { ok: false, why: `Some ${bad} readings are missing or not numbers.` };
    if (D.L) D.F = D.L.map((v, i) => v + D.R[i]);
    if (!D.F) return { ok: false, why: 'There is no force column. Position alone can’t show force or tension.' };
    delete D.t; return Object.assign(D, { ok: true, fs, n: m, dur: m / fs, extra });
  }
  // two recorders, the same events marked on both: clock b = rate × clock a + shift
  function align(a, b) {
    if (a.length !== b.length || a.length < 3) return { ok: false, why: 'Mark the same three or more events on both recorders.' };
    const ma = mean(a), mb = mean(b); let sxy = 0, sxx = 0; a.forEach((v, i) => { sxy += (v - ma) * (b[i] - mb); sxx += (v - ma) ** 2; }); if (!sxx) return { ok: false, why: 'The marks are all at the same time.' };
    const rate = sxy / sxx, shift = mb - rate * ma, off = maxOf(a.map((v, i) => Math.abs(b[i] - rate * v - shift))) * 1000;
    return { ok: true, rate, shift, off, ppm: (rate - 1) * 1e6, good: off <= 5 && Math.abs(rate - 1) < 0.01 };
  }
  // load cell check: known forces against readings, worst error as a share of the largest known force
  function calibrate(known, read) {
    if (known.length !== read.length || new Set(known).size < 3) return { ok: false, why: 'Use at least three different known loads, zero included.' };
    const mk = mean(known), mr = mean(read); let sxy = 0, sxx = 0; read.forEach((v, i) => { sxy += (v - mr) * (known[i] - mk); sxx += (v - mr) ** 2; }); if (!sxx) return { ok: false, why: 'The readings never change.' };
    const gain = sxy / sxx, zero = mk - gain * mr, err = (maxOf(known.map((k, i) => Math.abs(gain * read[i] + zero - k))) / maxOf(known)) * 100;
    return { ok: true, gain, zero, err, pass: err <= 2 };
  }

  /* ── one set ── */
  function turns(x, thr) {   // alternating lows and highs that differ by at least thr
    const P = []; let lo = 0, hi = 0, dir = 0;
    for (let i = 1; i < x.length; i++) {
      if (x[i] > x[hi]) hi = i; if (x[i] < x[lo]) lo = i;
      if (dir >= 0 && x[hi] - x[i] >= thr) { P.push([hi, 1]); lo = i; hi = i; dir = -1; } else if (dir <= 0 && x[i] - x[lo] >= thr) { P.push([lo, 0]); hi = i; lo = i; dir = 1; }
    }
    if (dir > 0) P.push([hi, 1]); else if (dir < 0) P.push([lo, 0]); return P;
  }
  function analyse(D, o = {}) {
    if (!D.x) return { ok: false, why: 'There is no position column, so reps and speed can’t be found.' };
    const fs = D.fs, x = lp(D.x, 6, fs), F = lp(D.F, 20, fs), n = x.length, v = new Float64Array(n); for (let i = 1; i < n - 1; i++) v[i] = ((x[i + 1] - x[i - 1]) * fs) / 2;
    const span = pct(x, 0.98) - pct(x, 0.02), minRom = o.minRom || (D.turn ? 0.3 : 0.1); if (span < minRom) return { ok: false, why: 'Nothing moved far enough to count as a rep.' };
    const P = turns(x, Math.max(minRom, span * 0.4)), first = o.first || 'ecc', reps = [];
    const move = (a, b) => { let pk = 0; for (let i = a; i <= b; i++) pk = Math.max(pk, Math.abs(v[i])); let s = a, e = b; while (s < e && Math.abs(v[s]) < pk * 0.05) s++; while (e > s && Math.abs(v[e]) < pk * 0.05) e--; return { s, e, pk, t: (e - s) / fs, d: Math.abs(x[e] - x[s]) }; };
    const avg = (y, a, b) => { let s = 0; for (let i = a; i <= b; i++) s += y[i]; return s / (b - a + 1); };
    for (let i = 0; i < P.length - 1; i++) {
      if (P[i][1] !== 0) continue; const c = move(P[i][0], P[i + 1][0]); if (!(c.t > 0)) continue;
      const pair = first === 'ecc' ? (i > 0 ? [P[i - 1][0], P[i][0]] : null) : i + 2 < P.length ? [P[i + 1][0], P[i + 2][0]] : null, e = pair ? move(...pair) : null;
      let work = 0; for (let k = c.s + 1; k <= c.e; k++) work += ((F[k] + F[k - 1]) / 2) * (x[k] - x[k - 1]);
      const lo = x[P[i][0]], rom = x[P[i + 1][0]] - lo, th = [[0, 0], [0, 0], [0, 0]]; for (let k = c.s; k <= c.e; k++) { const q = clamp(Math.floor(((x[k] - lo) / rom) * 3), 0, 2); th[q][0] += F[k]; th[q][1]++; }
      const r = { s: c.s, e: c.e, a: Math.min(c.s, e ? e.s : c.s), z: Math.max(c.e, e ? e.e : c.e), v: c.d / c.t, pv: c.pk, rom, con: c.t, ecc: e ? e.t : null, F: avg(F, c.s, c.e), eF: e ? avg(F, e.s, e.e) : null, pF: maxOf(F.subarray(c.s, c.e + 1)), work, power: work / c.t, thirds: th.map((q) => (q[1] ? q[0] / q[1] : null)) };
      if (D.L) { r.L = avg(D.L, c.s, c.e); r.R = avg(D.R, c.s, c.e); } reps.push(r);
    }
    if (!reps.length) return { ok: false, why: 'No complete rep was found.' };
    const vs = reps.map((r) => r.v), best = maxOf(vs), a = reps[0].a, z = maxOf(reps.map((r) => r.z)), top = maxOf(F.subarray(a, z + 1)), eccs = reps.filter((r) => r.ecc != null).map((r) => r.ecc); let tut = 0, imp = 0; for (let i = a; i <= z; i++) if (F[i] > top * 0.1) { tut += 1 / fs; imp += F[i] / fs; }
    const S = { ok: true, n: reps.length, reps, x, F, fs, turn: !!D.turn, v: mean(vs), best, first: vs[0], vloss: reps.length > 1 ? ((best - vs[vs.length - 1]) / best) * 100 : null, F0: mean(reps.map((r) => r.F)), pF: maxOf(reps.map((r) => r.pF)), work: reps.reduce((s, r) => s + r.work, 0), power: mean(reps.map((r) => r.power)), tut, imp, rom: mean(reps.map((r) => r.rom)), romCv: reps.length > 1 ? (sd(reps.map((r) => r.rom)) / mean(reps.map((r) => r.rom))) * 100 : null, con: mean(reps.map((r) => r.con)), ecc: eccs.length ? mean(eccs) : null, eccLoad: null, imb: null, weak: null, emg: [] };
    const ef = reps.filter((r) => r.eF != null); if (ef.length) S.eccLoad = (mean(ef.map((r) => r.eF)) / mean(ef.map((r) => r.F))) * 100;
    const T3 = [0, 1, 2].map((k) => mean(reps.map((r) => r.thirds[k]).filter(fin))); S.thirds = T3.map((q) => (q / S.F0) * 100);
    if (D.L) { const l = mean(reps.map((r) => r.L)), r = mean(reps.map((q) => q.R)), b = Math.max(l, r); S.L = l; S.R = r; S.imb = b > 0 ? (Math.abs(l - r) / b) * 100 : null; S.weak = l < r ? 'left' : 'right'; }
    const E = o.emg; if (E) D.emg.forEach((c) => {
      const A = E(c.y, fs, c.n); if (!A.ok) return; const ref = (o.ref || {})[c.n], per = reps.map((r) => (avg(A.env, r.s, r.e) / (ref || A.peak)) * 100), k = Math.min(2, per.length >> 1);
      S.emg.push({ n: c.n, per, ref: !!ref, mean: mean(per), rise: k ? (mean(per.slice(-k)) / mean(per.slice(0, k)) - 1) * 100 : null, mdf: A.change, env: A.env });
    });
    return S;
  }
  // straight-line force and speed: needs three loads that are clearly apart
  function profile(pts) {
    const p = pts.filter((q) => q.F > 0 && q.v > 0); if (p.length < 3) return { ok: false, why: 'Three sets at clearly different loads are needed.' };
    const f = p.map((q) => q.F), v = p.map((q) => q.v), mf = mean(f), mv = mean(v); if (maxOf(f) < 1.2 * -maxOf(f.map((q) => -q))) return { ok: false, why: 'The loads are too close together. Spread them out by at least 20%.' };
    let sxy = 0, sxx = 0, syy = 0; p.forEach((q) => { sxy += (q.v - mv) * (q.F - mf); sxx += (q.v - mv) ** 2; syy += (q.F - mf) ** 2; }); const b = sxx ? sxy / sxx : 0; if (!(b < 0)) return { ok: false, why: 'Speed didn’t fall as force rose, so these sets don’t describe a limit. Lift each rep as fast as you can.' };
    const F0 = mf - b * mv, V0 = -F0 / b; return { ok: true, F0, V0, P: (F0 * V0) / 4, r2: (sxy * sxy) / (sxx * syy), pts: p };
  }

  /* ── the steady hold, motor units and lab tests ── */
  function hold(D, emg) {
    const fs = D.fs, F = lp(D.F, 15, fs), pk = pct(F, 0.98); if (!(pk > 0)) return { ok: false, why: 'No force was recorded.' };
    let bs = 0, be = 0, s = -1; for (let i = 0; i <= F.length; i++) { const on = i < F.length && F[i] > pk * 0.7; if (on && s < 0) s = i; else if (!on && s >= 0) { if (i - s > be - bs) { bs = s; be = i; } s = -1; } }
    const a = bs + Math.round(fs), z = be - Math.round(fs * 0.5); if ((z - a) / fs < 5) return { ok: false, why: 'Hold steadily for at least 5 seconds, or 20 to look for a brain-to-muscle link.' };
    const P = F.slice(a, z), k5 = Math.max(1, Math.round(P.length / 5)), out = { ok: true, dur: (z - a) / fs, full: (be - bs) / fs, fade: (1 - mean(P.slice(-k5)) / mean(P.slice(0, k5))) * 100, imp: mean(F.subarray(bs, be)) * ((be - bs) / fs), angle: D.x ? mean(D.x.subarray(a, z)) : null, F: mean(P), cv: (sd(P) / mean(P)) * 100, peak: pk, delay: null, links: [], linkWhy: '', light: [], lightWhy: '' };
    // light sensors follow blood oxygen, which lags by seconds: the end of the hold against quiet time before it
    if ((D.light || []).length) { if (bs < 5 * fs || out.dur < 15) out.lightWhy = 'Light sensors need 5 quiet seconds first and a hold of at least 15.'; else D.light.forEach((c) => out.light.push({ n: c.n, by: mean(c.y.subarray(z - Math.round(8 * fs), z)) - mean(c.y.subarray(0, bs - Math.round(0.5 * fs))) })); }
    const q = Math.round(fs * 0.5); if (emg && D.emg.length && a > 2 * q) {   // muscle switches on, then force rises
      const A = emg(D.emg[0].y, fs, D.emg[0].n), base = Array.from(D.F.slice(0, q)), thr = mean(base) + Math.max(3 * sd(base), pk * 0.02); let f = -1; for (let i = q; i < a; i++) if (D.F[i] > thr) { f = i; break; }
      if (A.ok && fs >= 500 && A.onset != null && f > 0) { const d = f / fs - A.onset; if (d > 0 && d < 0.3) out.delay = d * 1000; }
    }
    if (D.brain.length && D.emg.length) {
      if (fs < 200) out.linkWhy = 'At least 200 readings a second are needed to compare brain and muscle signals.';
      else D.brain.forEach((b) => D.emg.forEach((m) => { const c = coherence(b.y.slice(a, z), m.y.slice(a, z).map(Math.abs), fs); if (c.ok) out.links.push({ b: b.n, m: m.n, ...c }); else out.linkWhy = c.why; }));
      // several pairs looked at: share the 5% between them
      const k = out.links.length; if (k > 1) out.links.forEach((c) => { const bins = c.all.filter((r) => r.f >= 13 && r.f <= 32).length; c.limit = 1 - Math.pow(0.05 / (bins * k), 1 / (c.L - 1)); c.linked = c.peak.v > c.limit; });
    } else out.linkWhy = 'The file needs a brain channel and a muscle channel on the same clock.';
    return out;
  }
  // spikes: [[unit, seconds]]. D (optional) adds the force at which each unit starts, as a share of peak force or a stored maximum
  function units(spikes, D, max) {
    const by = {}; spikes.forEach(([u, t]) => { if (fin(t)) (by[u] = by[u] || []).push(t); }); const F = D && D.F ? lp(D.F, 15, D.fs) : null, top = max || (F ? maxOf(F) : null), out = [];
    Object.entries(by).forEach(([id, raw]) => { const t = raw.slice().sort((p, q) => p - q), g = t.slice(1).map((q, i) => q - t[i]).filter((q) => q > 0.02 && q < 0.25); if (g.length < 10) return; let st = null; for (let i = 0; i + 2 < t.length; i++) if (t[i + 1] - t[i] < 0.25 && t[i + 2] - t[i + 1] < 0.25) { st = t[i]; break; }
      const i = F && st != null ? Math.round(st * D.fs) : -1; out.push({ id, n: t.length, rate: 1 / mean(g), cv: (sd(g) / mean(g)) * 100, at: i >= 0 && i < F.length ? (F[i] / top) * 100 : null }); });
    out.sort((p, q) => (p.at == null ? 0 : p.at - q.at)); return { ok: out.length > 0, why: 'No unit fired steadily enough to read.', list: out, rate: out.length ? mean(out.map((u) => u.rate)) : null };
  }
  const activation = (sup, rest) => (rest > 0 && sup >= 0 && sup <= rest ? (1 - sup / rest) * 100 : null);   // twitch interpolation

  /* ── the next set. c: { S, goal, mach, load, unit, target, today (earlier sets at this exercise and side), ready, hold, pain, off, stim, max } ── */
  function decide(c) {
    const S = c.S, both = (c.side || 'both') === 'both', G = goal(c.goal), M = machine(c.mach), why = [], bias = [], inc = c.unit === 'kg' ? 2.5 : 5, load = +c.load || 0, target = +c.target || G.reps, word = M.assist ? 'assistance' : 'load', same = { stop: false, load, reps: target, rest: G.rest, dir: 0, why, bias };
    if (c.hold) return { stop: true, why: ['Training is paused while you recover from surgery.'], bias, dir: 0 };
    if (c.pain) return { stop: true, why: ['You marked pain. Leave this exercise for today, and get it checked if it’s sharp, new or doesn’t settle.'], bias, dir: 0 };
    if (c.off) return { stop: true, off: true, why: [c.off], bias, dir: 0 };
    const past = (c.today || []).filter((q) => !(q.stim || []).length && q.load === load), ref = past.length ? maxOf(past.map((q) => q.first)) : null, rec = ref ? (S.first / ref) * 100 : null, short = S.n < target, lost = S.vloss;
    // rest: longer when the first rep hadn't come back, or on a low day
    let rest = G.rest; if (rec != null && rec < 95) { rest *= 1.25; why.push(`Your first rep was ${Math.round(100 - rec)}% slower than your best start today at this ${word}, so rest longer.`); } if (c.ready === 'rest') { rest *= 1.25; why.push('Your nervous system signs are low today: longer rest, and nothing gets harder.'); }
    same.rest = clamp(Math.round(rest / 15) * 15, 45, 300);
    if (lost != null && lost > G.vl + 10 || short) { same.dir = -1; why.push(short ? `You did ${S.n} of ${target} reps, so the next set is easier.` : `Speed fell ${Math.round(lost)}%, well past the ${G.vl}% stop for this goal, so the next set is easier.`); }
    else if (lost != null && lost > G.vl) why.push(`Speed fell ${Math.round(lost)}%, past the ${G.vl}% stop for this goal. Keep the ${word} and stop a rep sooner.`), same.reps = Math.max(1, target - 1);
    else {
      const no = c.ready === 'rest' ? '' : (c.stim || []).length ? `This set followed ${c.stim.join(' and ')}, so it can’t show you’re ready for more.` : both && S.imb != null && S.imb > 15 ? `Left and right differ by ${Math.round(S.imb)}%. Even that out first.` : S.romCv != null && S.romCv > 10 ? 'Your range changed from rep to rep. Make it steady first.' : rec != null && rec < 95 ? '' : lost == null ? 'One rep isn’t enough to judge speed loss.' : null;
      if (no === null && lost <= G.vl / 2) { same.dir = 1; why.push(`All ${S.n} reps done with only ${Math.max(0, Math.round(lost))}% speed loss, so there is room to make it harder.`); } else if (no) why.push(no); else if (no === null) why.push(`Speed loss of ${Math.round(lost)}% is where this goal wants it. Repeat the set.`);
    }
    // turn "harder" or "easier" into a number: with an assisting stack, less weight is harder
    if (same.dir && load > 0) {
      const sign = same.dir * (M.assist ? -1 : 1), stepBy = Math.max(inc, Math.round((load * (same.dir > 0 ? 0.025 : 0.05)) / inc) * inc);
      let nx = Math.max(0, load + sign * stepBy); const cap = +c.max || 0;
      if (same.dir > 0 && (stepBy / load) * 100 > 10) { nx = load; same.reps = target + 1; why.push(`The smallest step is more than 10%, so add a rep before changing the ${word}.`); }
      if (cap && (M.assist ? nx < cap : nx > cap)) { nx = cap === load || (M.assist ? load < cap : load > cap) ? load : cap; why.push(`Held at your own ${M.assist ? 'lowest assistance' : 'highest load'}, ${cap} ${c.unit}.`); }
      same.load = nx;
    }
    // bias loading: which side, which phase, which part of the range
    if (both && S.imb != null && S.imb > 10) bias.push(['Side', `Your ${S.weak} side gave ${Math.round(S.imb)}% less force. Start with it, and add one set for that side only if you see this on another day too.`]);
    if (c.other && c.other.F0 > 0) { const d = (1 - Math.min(S.F0, c.other.F0) / Math.max(S.F0, c.other.F0)) * 100; if (d > 10) bias.push([M.id === 'iso' ? 'Turning direction' : 'Side', `The ${S.F0 < c.other.F0 ? c.side : c.other.side} side gave ${Math.round(d)}% less force at the same setting. Start with it next time.`]); }
    if (S.ecc != null && S.ecc < G.ecc * 0.75 && c.goal !== 'power') bias.push(['Lowering', `You lowered in ${S.ecc.toFixed(1)} seconds. Aim for about ${G.ecc}.`]);
    if (c.goal === 'muscle' && S.thirds && S.thirds[0] < 85) bias.push(['Part of the range', 'Force was lowest at the bottom, where the working muscle is longest. Pause there for a second instead of bouncing.']);
    const rise = S.emg.filter((e) => e.rise != null && e.rise > 15 && lost > 10); if (rise.length) why.push(`The muscle signal rose while speed fell (${rise.map((e) => e.n).join(', ')}), a usual sign of fatigue.`);
    same.ratio = S.tut > 0 ? same.rest / S.tut : null; return same;
  }

  /* ── the next hold on an isometric machine. c: { H, goal, load, unit, target (seconds), ready, hold, pain, off, stim, max, side, other } ── */
  function decideHold(c) {
    const H = c.H, G = goal(c.goal), why = [], bias = [], inc = c.unit === 'kg' ? 2.5 : 5, load = +c.load || 0, t = +c.target || 20, out = { stop: false, load, sec: t, rest: G.rest, dir: 0, why, bias };
    if (c.hold) return { stop: true, why: ['Training is paused while you recover from surgery.'], bias, dir: 0 };
    if (c.pain) return { stop: true, why: ['You marked pain. Leave this exercise for today, and get it checked if it’s sharp, new or doesn’t settle.'], bias, dir: 0 };
    if (c.off) return { stop: true, off: true, why: [c.off], bias, dir: 0 };
    const low = c.ready === 'rest', kept = H.full >= t * 0.95; if (low) { out.rest = Math.min(300, Math.round((G.rest * 1.25) / 15) * 15); why.push('Your nervous system signs are low today: longer rest, and nothing gets harder.'); }
    if (H.full < t * 0.8) { out.dir = -1; why.push(`You held for ${Math.round(H.full)} of ${t} seconds, so the next hold is lighter.`); }
    else if (!kept) why.push(`You held for ${Math.round(H.full)} of ${t} seconds. Repeat it and aim for the full time.`);
    else if (H.cv > 5 || H.fade > 10) why.push(H.fade > 10 ? `Your push faded ${Math.round(H.fade)}% by the end. Keep it even before going heavier.` : `Your push wavered by ${H.cv.toFixed(1)}%. Make it steady before going heavier.`);
    else if ((c.stim || []).length) why.push(`This hold followed ${c.stim.join(' and ')}, so it can’t show you’re ready for more.`);
    else if (!low) { out.dir = 1; why.push(`You held the full ${t} seconds, steadily, so there is room to make it harder.`); }
    if (out.dir && load > 0) { const by = Math.max(inc, Math.round((load * 0.05) / inc) * inc), cap = +c.max || 0; if (out.dir > 0 && by / load > 0.1) { out.sec = t + 5; why.push('The smallest step is more than 10%, so hold 5 seconds longer first.'); } else out.load = Math.max(0, load + out.dir * by); if (cap && out.dir > 0 && out.load > cap) { out.load = Math.max(cap, load); why.push(`Held at your own highest load, ${cap} ${c.unit}.`); } }
    else if (out.dir > 0) out.sec = t + 5; else if (out.dir < 0) out.sec = Math.max(5, Math.round(H.full));
    if (c.other && c.other.F > 0) { const d = (1 - Math.min(H.F, c.other.F) / Math.max(H.F, c.other.F)) * 100; if (d > 10) bias.push(['Turning direction', `Turning ${H.F < c.other.F ? c.side : c.other.side} gave ${Math.round(d)}% less torque at the same setting. Start with that direction next time.`]); }
    bias.push(['Angle of the hold', 'A hold builds the most strength near the angle you hold at. Use a second angle on another day to cover more of the turn.']); out.ratio = H.full > 0 ? out.rest / H.full : null; return out;
  }

  /* ── messages between a machine, its sensors and Myo ── */
  const TYPES = { 'mk.hello': ['machine', 'fw', 'cal_day'], 'mk.frame': ['fs', 'x', 'fl', 'fr'], 'mk.state': ['phase', 'load', 'estop', 'fault'], 'sig.emg': ['fs', 'ch'], 'sig.brain': ['fs', 'ch', 'kind'], 'sig.intent': ['kind', 'cls', 'conf'], 'sig.heart': ['bpm'], 'sig.mark': ['label'], 'myo.request': ['ask', 'by'], 'myo.plan': ['load', 'reps', 'rest_s'] };
  function validate(m) {
    if (!m || typeof m !== 'object') return 'not a message'; if (m.v !== 1) return 'unknown version'; if (!Object.prototype.hasOwnProperty.call(TYPES, m.type)) return 'unknown type'; if (!Number.isInteger(m.seq) || m.seq < 0) return 'bad sequence number'; if (!Number.isInteger(m.t_us) || m.t_us < 0) return 'bad time';
    const b = m.body; if (!b || typeof b !== 'object') return 'no body'; const miss = TYPES[m.type].find((k) => b[k] === undefined); if (miss) return `missing ${miss}`;
    if (m.type === 'mk.frame') { if (!(b.fs >= 50 && b.fs <= 4000)) return 'bad sample rate'; const n = Array.isArray(b.x) ? b.x.length : 0; if (!n || n > 4000 || ![b.x, b.fl, b.fr].every((q) => Array.isArray(q) && q.length === n && q.every(fin))) return 'bad samples'; }
    if ((m.type === 'sig.brain' || m.type === 'sig.intent') && !BCI.includes(b.kind)) return 'unknown kind of interface'; if (m.type === 'sig.intent' && !(b.conf >= 0 && b.conf <= 1 && typeof b.cls === 'string')) return 'bad intent';
    if (m.type === 'sig.heart' && !(b.bpm > 25 && b.bpm < 240)) return 'bad pulse'; if (m.type === 'myo.request' && !['stop', 'easier', 'harder', 'rest'].includes(b.ask)) return 'unknown request'; return '';
  }
  // a decoded intention, from any interface: stop is passed on, everything else is only recorded. Easy to trigger on purpose
  const intent = (b) => { const by = b.kind === 'ear' ? 'eeg' : b.kind; return b.cls === 'stop' && b.conf >= 0.5 && (RIGHTS[by] || []).includes('stop') ? { ask: 'stop', by } : null; };
  /* The check the machine runs on every request. q: { ask, by, load, seq, t }  s: { now, last, load, phase, estop, fault, ok (the
     member agreed), assist, drive, helped (set followed stimulation) }  lim: { machine, member }. Stop always wins. */
  function gate(q, s, lim = {}) {
    const no = (why) => ({ do: 'refuse', load: s.load, why }); if (!q || !Object.prototype.hasOwnProperty.call(RIGHTS, q.by)) return no('Unknown source'); if (!RIGHTS[q.by].includes(q.ask)) return no(`${q.by} may not ask for ${q.ask}`);
    if (q.ask === 'stop') return { do: 'stop', load: s.load, why: 'Stop always wins' };
    if (s.estop) return no('Stop button is pressed'); if (s.fault) return no('The machine reports a fault'); if (!s.ok) return no('The member hasn’t agreed');
    if (!(s.now - q.t >= 0 && s.now - q.t <= 500)) return no('Too old'); if (!(q.seq > s.last)) return no('Repeated or out of order'); if (q.ask === 'rest') return { do: 'show', load: s.load, why: 'Rest shown' };
    if (!fin(q.load) || q.load < 0) return no('Not a load'); const harder = s.assist ? q.load < s.load : q.load > s.load; if (q.load === s.load) return no('Already set'); if (harder !== (q.ask === 'harder')) return no('The request and the load disagree');
    if (harder && s.helped) return no('Never harder after stimulation'); if (s.phase !== 'rest' && (harder || s.drive !== 'motor')) return no('Only between sets');
    let v = q.load, lim2 = ''; if (harder) { const step = s.load * 0.1; if (Math.abs(v - s.load) > step + 1e-9) { v = s.load + (s.assist ? -step : step); lim2 = 'Limited to a 10% step'; } if (fin(lim.member) && (s.assist ? v < lim.member : v > lim.member)) { v = lim.member; lim2 = 'Held at the member’s limit'; } if ((s.assist ? v >= s.load : v <= s.load)) return no('Already at the member’s limit'); }
    if (fin(lim.machine) && v > lim.machine) { v = lim.machine; lim2 = 'Held at the machine’s rating'; }
    return { do: s.drive === 'motor' ? 'drive' : 'show', load: v, why: lim2 || 'Allowed' };
  }

  /* ── made-up recordings, for the demo and the tests ── */
  function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const norm = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  function demoSet(o = {}) {   // squat-like: down, up, short pause. Each lift is a little slower than the last
    const fs = o.fs || 1000, N = o.reps || 6, rom = o.rom || 0.45, base = o.F || 780, left = o.left == null ? 0.46 : o.left, loss = o.loss == null ? 0.16 : o.loss, seg = [], r = rng(o.seed || 7); seg.push([1, 0]);
    for (let i = 0; i < N; i++) { const up = (o.con || 0.9) / (1 - (loss * i) / Math.max(1, N - 1)); seg.push([o.ecc || 1.7, -1], [0.15, 0], [up, 1], [0.6, 0]); } seg.push([0.6, 0]);
    const n = Math.round(seg.reduce((s, q) => s + q[0], 0) * fs), x = new Float64Array(n), act = new Float64Array(n); let i = 0, p = rom, rep = 0;
    seg.forEach(([T, d]) => { const k = Math.round(T * fs), p0 = p; for (let j = 0; j < k && i < n; j++, i++) { const u = j / k; x[i] = p0 + d * rom * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)); act[i] = d > 0 ? 0.6 + 0.04 * rep : d < 0 ? 0.3 : 0.08; } if (d) p = p0 + d * rom; if (d > 0) rep++; }); while (i < n) { x[i] = p; act[i++] = 0.08; }
    const xs = lp(x, 8, fs), F = new Float64Array(n), L = new Float64Array(n), R = new Float64Array(n), y = new Float64Array(n); let h1 = 0, h0 = 0; const as = lp(act, 5, fs);
    for (let j = 0; j < n; j++) { const a = j && j < n - 1 ? (xs[j + 1] - 2 * xs[j] + xs[j - 1]) * fs * fs : 0; F[j] = base + (base / 9.81) * a + norm(r) * 2; L[j] = F[j] * left; R[j] = F[j] - L[j]; const w = norm(r); h1 = 0.75 * h1 + 0.25 * w; h0 = 0.95 * h0 + 0.05 * h1; y[j] = (h1 - h0) * 600 * as[j] + norm(r) * 2; }
    return { ok: true, fs, n, dur: n / fs, x: xs, F, L, R, emg: [{ n: 'thigh', y }], brain: [], turn: false, extra: [] };
  }
  function demoTurn() { const D = demoHold({ seed: 9 }), n = 24 * D.fs; ['F'].forEach((k) => { D[k] = D[k].slice(0, n).map((v) => v * 0.2); }); return { ...D, n, dur: 24, x: new Float64Array(n).fill(0.35), turn: true, emg: [{ n: 'side of the trunk', y: D.emg[0].y.slice(0, n) }], brain: [] }; }
  function demoHold(o = {}) {   // a 40-second push with a shared 21 Hz rhythm in the brain and muscle signals
    const fs = 1000, n = 44 * fs, r = rng(o.seed || 5), link = o.link == null ? 1 : o.link, F = new Float64Array(n), e = new Float64Array(n), b = new Float64Array(n); let q1 = 0, q2 = 0; const k = 2 * Math.cos((2 * Math.PI * 21) / fs) * 0.985, k2 = -0.985 * 0.985;
    for (let i = 0; i < n; i++) { const t = i / fs, s = k * q1 + k2 * q2 + norm(r); q2 = q1; q1 = s; const on = t < 2 ? 0 : 1, f = t < 2.06 ? 0 : 1 - Math.exp(-(t - 2.06) / 0.25); F[i] = f * 300 + Math.sin(2 * Math.PI * 0.7 * t) * 4 * f + norm(r) * 0.6; e[i] = norm(r) * (on * 60 * Math.max(0.1, 1 + link * 0.05 * s) + 2); b[i] = link * s * 0.06 + norm(r) * 12; }
    return { ok: true, fs, n, dur: 44, F, emg: [{ n: 'thigh', y: e }], brain: [{ n: 'eeg cz', y: b }], turn: false, extra: [] };
  }
  function demoUnits() { const r = rng(3), S = []; [[2.3, 14], [2.5, 12.5], [2.8, 11], [3.1, 9.5]].forEach(([t0, hz], u) => { for (let t = t0; t < 40; t += (1 / hz) * (1 + 0.12 * norm(r))) S.push([`unit ${u + 1}`, t]); }); return S; }

  OS.rigcore = { MACHINES, GOALS, RIGHTS, BCI, TYPES, intent, HEAD, HEAD_ISO, machine, goal, lp, coherence, recording, align, calibrate, analyse, profile, hold, units, activation, decide, decideHold, demoTurn, validate, gate, demoSet, demoHold, demoUnits, mean };
})();
