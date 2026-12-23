/* ═══ MYO — NEUROMOTOR LAB: how the nervous system learns, controls and adapts movement, measured and modelled ═══
   Your nervous system · today's state of the nervous system for learning, speed and heavy work, from finger tapping,
                  reaction time, jump height, bar speed, HRV and sleep against your own baseline, and where each lift is in
                  its nerves-first, muscle-later adaptation.
   Capture      · the phone's motion sensors in the hand, on the bar or strapped to a limb: reps counted as you move, each
                  rep's speed, range, tempo and smoothness, speed loss across the set, consistency, and a guess at the
                  movement family. A demo set runs without sensors.
   Learn        · a tracker for any movement skill: stage of learning (Fitts and Posner), learning curve (exponential law
                  of practice), retention checks, and a practice plan set by stage and today's state (practice order,
                  feedback, focus of attention, spacing, sleep, interference, fatigue, mental rehearsal).
   Adaptation model · the two-state model of motor adaptation (Smith, Ghazizadeh and Shadmehr 2006) as a live simulator,
                  and a one-rate model fitted to your own practice scores.
   Muscle and force · EMG and force-plate files (CSV or text: time plus channels): RMS envelopes, onsets, co-contraction,
                  median-frequency fatigue, left-right balance; countermovement-jump height by impulse, peak force and
                  power, time to take-off and modified RSI. Demo recordings included.
   Sensing and Myo Chip · the movement loop from brain to muscle to motion and back, what Myo reads at each link today,
                  and where the Myo Chip (a needle-free, skin-worn concept: sensing only, in design) fits.
   Saves only its own data (s.neuromotor). Estimates for training, not a diagnosis. Myo never stimulates nerves or muscles. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const fmt = (k) => (OS.fmtDate ? OS.fmtDate(k) : k);
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  const f0 = (x) => (num(x) == null ? '–' : String(Math.round(x)));
  const f1 = (x) => (num(x) == null ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const f2 = (x) => (num(x) == null ? '–' : (+x).toFixed(2));
  const r2 = (x) => (num(x) == null ? null : Math.round(x * 100) / 100);
  const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
  const sdev = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const median = (a) => { if (!a.length) return NaN; const b = Array.from(a).sort((x, y) => x - y), h = b.length >> 1; return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; };
  const cvPct = (a) => (a.length > 1 && mean(a) ? (sdev(a) / Math.abs(mean(a))) * 100 : null);
  const G0 = 9.80665;
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const TABS = [['today', 'Your nervous system'], ['capture', 'Capture'], ['learn', 'Learn a movement'], ['model', 'Adaptation model'], ['signals', 'Muscle and force'], ['sense', 'Sensing and Myo Chip'], ['how', 'How it works']];
  const chipOn = () => !!OS.views.chip && !(OS.OMITTED || []).includes('chip');   // the Myo Chip appears only in builds that carry the Myo chip page
  const NX = { tab: 'today', cap: null, capName: '', sk: null, preset: 'overnight', P: { af: 0.59, bf: 0.21, as: 0.992, bs: 0.02, rd: 0.97 }, sig: null };

  /* ── stored data ── */
  function ensure(s) {
    if (!s.neuromotor || typeof s.neuromotor !== 'object') s.neuromotor = {};
    const N = s.neuromotor;
    ['sets', 'skills', 'signals'].forEach((k) => { if (!Array.isArray(N[k])) N[k] = []; });
    if (s.sample && !N.seeded) {
      N.seeded = true;
      const k = (n) => dayKey(addDays(new Date(), n));
      const sc = [[-20, 30, 42], [-17, 30, 51], [-14, 36, 57], [-10, 36, 61, 1], [-7, 40, 69], [-3, 40, 74, 0, 1], [-1, 40, 77, 1, 1]];
      N.skills.push({ id: 'sk-sample', name: 'Power clean', kind: 'closed', start: k(-20), sessions: sc.map(([d, n, score, ret, dual]) => ({ id: uid(), d: k(d), n, score, ret: !!ret, dual: !!dual })) });
      const A = analyse(demoSamples(7), 'demo'); if (A.ok) N.sets.push(setRecord(A, 'Back squat', k(-1), 'demo'));
    }
    return N;
  }

  /* ── signal helpers ── */
  function lpfb(x, fc, fs) {   // first-order low-pass forwards then backwards: no phase lag
    const n = x.length, y = new Float64Array(n); if (!n) return y;
    const a = 1 - Math.exp((-2 * Math.PI * fc) / fs); let v = x[0];
    for (let i = 0; i < n; i++) { v += a * (x[i] - v); y[i] = v; }
    v = y[n - 1]; for (let i = n - 1; i >= 0; i--) { v += a * (y[i] - v); y[i] = v; }
    return y;
  }
  const hpfb = (x, fc, fs) => { const l = lpfb(x, fc, fs); return Float64Array.from(x, (v, i) => v - l[i]); };
  function cumint(x, dt) { const y = new Float64Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s += x[i] * dt; y[i] = s; } return y; }
  function peakdet(x, delta) {   // alternating maxima and minima that stand out by at least delta
    const mx = [], mn = []; let hi = -Infinity, lo = Infinity, hiI = 0, loI = 0, lookMax = true;
    for (let i = 0; i < x.length; i++) {
      const v = x[i];
      if (v > hi) { hi = v; hiI = i; }
      if (v < lo) { lo = v; loI = i; }
      if (lookMax) { if (v < hi - delta) { mx.push(hiI); lo = v; loI = i; lookMax = false; } }
      else if (v > lo + delta) { mn.push(loI); hi = v; hiI = i; lookMax = true; }
    }
    // the last turning point is never confirmed by a later reversal, and a set that starts at the bottom (a deadlift)
    // has no minimum before the first maximum: keep both when the signal moved far enough
    if (lookMax && mn.length && hi - x[mn[mn.length - 1]] >= delta && hiI > mn[mn.length - 1]) mx.push(hiI);
    else if (!lookMax && mx.length && x[mx[mx.length - 1]] - lo >= delta && loI > mx[mx.length - 1]) mn.push(loI);
    if (mx.length && (!mn.length || mn[0] > mx[0])) { let j = 0; for (let i = 1; i < mx[0]; i++) if (x[i] < x[j]) j = i; if (x[mx[0]] - x[j] >= delta && j < mx[0]) mn.unshift(j); }
    return { mx, mn };
  }
  function pca3(x, y, z) {   // main direction of a 3-axis signal (power iteration on the covariance)
    const mx = mean(x), my = mean(y), mz = mean(z); let c = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my, d = z[i] - mz; c[0] += a * a; c[1] += a * b; c[2] += a * d; c[3] += b * b; c[4] += b * d; c[5] += d * d; }
    let e = [0.577, 0.577, 0.577];
    for (let k = 0; k < 40; k++) { const v = [c[0] * e[0] + c[1] * e[1] + c[2] * e[2], c[1] * e[0] + c[3] * e[1] + c[4] * e[2], c[2] * e[0] + c[4] * e[1] + c[5] * e[2]], m = Math.hypot(...v); if (!m) return [0, 0, 1]; e = v.map((q) => q / m); }
    return e;
  }
  function resample(S, fs) {
    const t0 = S[0].t, T = (S[S.length - 1].t - t0) / 1000, n = Math.floor(T * fs) + 1, out = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + (i * 1000) / fs;
      while (j < S.length - 2 && S[j + 1].t < t) j++;
      const a = S[j], b = S[j + 1] || a, f = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
      const L = (k) => (a[k] == null || b[k] == null ? null : a[k] + (b[k] - a[k]) * f);
      out.push({ ax: L('ax'), ay: L('ay'), az: L('az'), lx: L('lx'), ly: L('ly'), lz: L('lz'), gx: L('gx'), gy: L('gy'), gz: L('gz') });
    }
    return out;
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

  /* ── movement capture: reps, speed, range, tempo and smoothness from the phone's motion sensors ── */
  const ZONES = [[1.3, 'Starting strength', 'very light and very fast'], [1.0, 'Speed-strength', 'light and fast'], [0.75, 'Strength-speed', 'moderate and fast'], [0.5, 'Accelerative strength', 'fairly heavy'], [0, 'Absolute strength', 'heavy and slow']];
  const zoneOf = (v) => ZONES.find((z) => v >= z[0]) || ZONES[ZONES.length - 1];
  const vlBand = (v) => (v == null ? ['muted', 'Needs 3 or more reps'] : v <= 10 ? ['good', 'Low fatigue'] : v <= 20 ? ['good', 'Moderate: the usual strength target'] : v <= 30 ? ['warn', 'High fatigue'] : ['warn', 'Very high: close to failure']);
  function guess(x) {
    if (x.peakG > 2.2 && x.vertical) return ['jump', 'Jumps or hops', 'Big landing impacts on an up-and-down path'];
    if (x.per && x.per < 1.0 && x.rom < 0.2 && x.perCv != null && x.perCv < 15) return ['gait', 'Walking or running steps', 'Short, very regular cycles'];
    if (x.gyro != null && x.gyro > 2.5 && x.rom > 0.35) return ['swing', 'A swing (kettlebell, bat or club)', 'Large arcs with fast turning'];
    if (x.gyro != null && x.gyro > 1.0 && x.vertical) return ['curl', 'A curl or raise', 'The phone turns as it rises and falls, as the forearm does'];
    if (x.vertical) return ['vert', 'A vertical push or pull', 'An up-and-down path: squat, deadlift, press, pull-up or push-up'];
    return ['horiz', 'A horizontal push or pull', 'Mostly forwards and back: rows, or presses on a cable or machine'];
  }
  function analyse(raw, src) {
    const S = (raw || []).filter((r) => r && Number.isFinite(r.t) && Number.isFinite(r.ax) && Number.isFinite(r.ay) && Number.isFinite(r.az));
    for (let i = S.length - 1; i > 0; i--) if (S[i].t <= S[i - 1].t) S.splice(i, 1);
    if (S.length < 30) return { ok: false, why: 'Too little motion data was recorded.' };
    const dur = (S[S.length - 1].t - S[0].t) / 1000;
    if (dur < 3) return { ok: false, why: 'Record for at least 3 seconds.' };
    const fs = 50, dt = 1 / fs, R = resample(S, fs), n = R.length;
    const hasLin = R.every((r) => r.lx != null && r.ly != null && r.lz != null), col = (k) => Float64Array.from(R, (r) => r[k] || 0);
    const ax = col('ax'), ay = col('ay'), az = col('az');
    let gyro = null;
    if (R.every((r) => r.gx != null)) { let q = 0; R.forEach((r) => { q += (r.gx ** 2 + r.gy ** 2 + r.gz ** 2) * (Math.PI / 180) ** 2; }); gyro = Math.sqrt(q / n); }
    let gx, gy, gz, lx, ly, lz;
    if (hasLin) { lx = col('lx'); ly = col('ly'); lz = col('lz'); gx = lpfb(ax.map((v, i) => v - lx[i]), 0.5, fs); gy = lpfb(ay.map((v, i) => v - ly[i]), 0.5, fs); gz = lpfb(az.map((v, i) => v - lz[i]), 0.5, fs); }
    else {
      // no separate gravity from the phone: if it hardly turns, gravity is the average reading (a set starts and ends at rest); otherwise a slow low-pass
      if (gyro == null || gyro < 0.6) { const m = [mean(ax), mean(ay), mean(az)]; gx = new Float64Array(n).fill(m[0]); gy = new Float64Array(n).fill(m[1]); gz = new Float64Array(n).fill(m[2]); }
      else { gx = lpfb(ax, 0.3, fs); gy = lpfb(ay, 0.3, fs); gz = lpfb(az, 0.3, fs); }
      lx = ax.map((v, i) => v - gx[i]); ly = ay.map((v, i) => v - gy[i]); lz = az.map((v, i) => v - gz[i]);
    }
    const av = new Float64Array(n); let vv = 0, hh = 0, peakA = 0;
    for (let i = 0; i < n; i++) {
      const g = Math.hypot(gx[i], gy[i], gz[i]) || 1, d = (lx[i] * gx[i] + ly[i] * gy[i] + lz[i] * gz[i]) / g, m2 = lx[i] ** 2 + ly[i] ** 2 + lz[i] ** 2;
      av[i] = d; vv += d * d; hh += Math.max(0, m2 - d * d); peakA = Math.max(peakA, Math.sqrt(m2));
    }
    const vShare = vv / ((vv + hh) || 1), vertical = vShare >= 0.55;
    let a = av;
    if (!vertical) { const e = pca3(lx, ly, lz); a = Float64Array.from(lx, (v, i) => v * e[0] + ly[i] * e[1] + lz[i] * e[2]); }
    a = lpfb(a, 6, fs); const am = mean(a); a = a.map((v) => v - am);
    const v = hpfb(cumint(a, dt), 0.1, fs), p = hpfb(cumint(v, dt), 0.1, fs);
    const sorted = Array.from(p).sort((x, y) => x - y), rng95 = sorted[Math.floor((n - 1) * 0.95)] - sorted[Math.floor((n - 1) * 0.05)];
    if (!(rng95 > 0.02)) return { ok: false, why: 'Hardly any movement was found. Hold the phone firmly and move through your full range.' };
    const { mx, mn } = peakdet(p, 0.3 * rng95);
    const ext = [...mx.map((i) => [i, 1]), ...mn.map((i) => [i, -1])].sort((x, y) => x[0] - y[0]);
    // the filtered position's peaks drift a little early or late: move each turning point into the pause there (still
    // stretches of at least 0.2 s at low speed), or, with no pause, to where speed crosses zero
    const QA = 0.3, minRun = Math.round(0.2 * fs), quiet = (i) => Math.abs(a[i]) < QA;
    ext.forEach((e, k) => {
      const lo = Math.max(1, k ? Math.round((ext[k - 1][0] + e[0]) / 2) : e[0] - 30), hi = Math.min(n - 1, k < ext.length - 1 ? Math.round((e[0] + ext[k + 1][0]) / 2) : e[0] + 30);
      let run = null, vMax = 0; for (let i = lo; i <= hi; i++) vMax = Math.max(vMax, Math.abs(v[i]));
      for (let i = lo; i <= hi; i++) {
        if (!quiet(i)) continue; let j = i, vr = Math.abs(v[i]); while (j < hi && quiet(j + 1)) { j++; vr = Math.max(vr, Math.abs(v[j])); }
        if (j - i + 1 >= minRun && vr < 0.25 * vMax) { const mid = Math.round((i + j) / 2); if (run == null || Math.abs(mid - e[0]) < Math.abs(run - e[0])) run = mid; }
        i = j;
      }
      if (run != null) { e[0] = run; return; }
      let bestI = -1, bestD = Infinity, minI = e[0], minV = Infinity;
      for (let i = lo; i <= hi; i++) {
        if (Math.abs(v[i]) < minV) { minV = Math.abs(v[i]); minI = i; }
        if ((e[1] === 1 ? v[i - 1] > 0 && v[i] <= 0 : v[i - 1] < 0 && v[i] >= 0) && Math.abs(i - e[0]) < bestD) { bestD = Math.abs(i - e[0]); bestI = i; }
      }
      e[0] = bestI >= 0 ? bestI : minI;
    });
    const ph = [];
    for (let k = 1; k < ext.length; k++) if (ext[k - 1][1] !== ext[k][1]) ph.push({ i0: ext[k - 1][0], i1: ext[k][0], up: ext[k - 1][1] === -1, amp: Math.abs(p[ext[k][0]] - p[ext[k - 1][0]]) });
    if (!ph.length) return { ok: false, why: 'No full repetitions were found. Do at least three reps through your full range.' };
    const medAmp = median(ph.map((x) => x.amp)), good = ph.filter((x) => x.amp >= 0.45 * medAmp);
    // one phase: integrate the acceleration with zero speed at both ends (the turning points), then trim the still part
    function phase(i0, i1) {
      const L = i1 - i0; if (L < 5) return null;
      // still stretches at either end are held at zero speed; the moving part between them is integrated
      let s0 = 0, s1 = L;
      if (quiet(i0)) { while (s0 < L && quiet(i0 + s0 + 1)) s0++; if (s0 + 1 < minRun / 2) s0 = 0; }
      if (quiet(i1)) { while (s1 > s0 && quiet(i0 + s1 - 1)) s1--; if (L - s1 + 1 < minRun / 2) s1 = L; }
      if (s1 - s0 < 5) { s0 = 0; s1 = L; }
      const vel = new Float64Array(L + 1), M = s1 - s0; let s = 0;
      for (let i = s0 + 1; i <= s1; i++) { s += ((a[i0 + i - 1] + a[i0 + i]) / 2) * dt; vel[i] = s; }
      const end = vel[s1]; for (let i = s0; i <= s1; i++) vel[i] -= (end * (i - s0)) / M;
      const sg = Math.sign(mean(vel)) || 1; for (let i = 0; i <= L; i++) vel[i] *= sg;
      let disp = 0, pk = 0; for (let i = 0; i <= L; i++) { disp += vel[i] * dt; if (vel[i] > pk) pk = vel[i]; }
      if (!(pk > 0) || !(disp > 0)) return null;
      let first = 0, last = L; while (first < L && vel[first] < 0.05 * pk) first++; while (last > first && vel[last] < 0.05 * pk) last--;
      const T = Math.max(dt, (last - first) * dt), sm = lpfb(vel, 5, fs);
      const mxs = []; for (let i = Math.max(1, first); i < Math.min(L, last + 1); i++) if (sm[i] > sm[i - 1] && sm[i] >= sm[i + 1] && sm[i] > 0.4 * pk) mxs.push(i);
      // a second speed peak after a clear dip (at least 15% of the smaller peak and 8% of the top speed) = slowed mid-way
      let peaks = mxs.length ? 1 : 0, prev = mxs[0];
      for (let k = 1; k < mxs.length; k++) { let lo = Infinity; for (let i = prev; i <= mxs[k]; i++) lo = Math.min(lo, sm[i]); const small = Math.min(sm[prev], sm[mxs[k]]); if (small - lo >= Math.max(0.15 * small, 0.08 * pk)) { peaks++; prev = mxs[k]; } else if (sm[mxs[k]] > sm[prev]) prev = mxs[k]; }
      let dj = 0; for (let i = first + 1; i < last; i++) { const j = (sm[i + 1] - 2 * sm[i] + sm[i - 1]) / (dt * dt); dj += j * j * dt; }
      const ldlj = dj > 0 ? -Math.log((T ** 3 / (pk * pk)) * dj) : null;
      return { T, mcv: disp / T, pv: pk, rom: disp, peaks, ldlj, t: (i0 + first) * dt };
    }
    let workUp = true;
    if (!vertical) { const d = (up) => median(good.filter((x) => x.up === up).map((x) => x.i1 - x.i0)); const du = d(true), dd = d(false); workUp = !(dd < du); }
    const work = good.filter((x) => x.up === workUp), back = good.filter((x) => x.up !== workUp);
    const reps = work.map((w) => {
      const P = phase(w.i0, w.i1); if (!P || P.rom < 0.03) return null;
      const b = back.find((x) => x.i1 === w.i0) || back.find((x) => x.i0 === w.i1), Q = b ? phase(b.i0, b.i1) : null;
      return { mcv: P.mcv, pv: P.pv, rom: P.rom, con: P.T, ecc: Q ? Q.T : null, peaks: P.peaks, ldlj: P.ldlj, t: P.t };
    }).filter(Boolean);
    if (!reps.length) return { ok: false, why: 'No full repetitions were found. Do at least three reps through your full range.' };
    const mcvs = reps.map((r) => r.mcv), best = Math.max(...mcvs.slice(0, 3)), lastV = mcvs[mcvs.length - 1];
    const gaps = reps.slice(1).map((r, k) => r.t - reps[k].t), per = gaps.length ? median(gaps) : null;
    const rom = median(reps.map((r) => r.rom)), fam = guess({ vertical, peakG: peakA / G0, per, perCv: cvPct(gaps), gyro, rom });
    const eccs = reps.map((r) => r.ecc).filter((x) => x != null);
    return {
      ok: true, src, dur, n: reps.length, vertical, vShare, reps, mcv: mean(mcvs), best, last: lastV, rom,
      vloss: reps.length >= 3 ? clamp(((best - lastV) / best) * 100, 0, 100) : null,
      romCv: cvPct(reps.map((r) => r.rom)), conCv: cvPct(reps.map((r) => r.con)), con: median(reps.map((r) => r.con)), ecc: eccs.length ? median(eccs) : null,
      hitches: reps.filter((r) => r.peaks >= 2).length, per, gyro, fam
    };
  }
  function setRecord(A, name, d, src) {
    return {
      id: uid(), d, at: new Date().toISOString(), name: (name || '').slice(0, 60) || A.fam[1], src, n: A.n, mcv: r2(A.mcv), best: r2(A.best), vloss: A.vloss == null ? null : Math.round(A.vloss),
      rom: r2(A.rom), con: r2(A.con), ecc: r2(A.ecc), romCv: A.romCv == null ? null : Math.round(A.romCv), hitches: A.hitches, vertical: A.vertical, fam: A.fam[1],
      reps: A.reps.map((r) => [r2(r.mcv), r2(r.rom), r2(r.con), r2(r.ecc), r.peaks])
    };
  }
  // a demo set: eight squats with speed falling from 0.66 to 0.47 m/s and a sticking point on the last two reps
  function demoSamples(seed = 3) {
    const r = rng(seed), fs = 60, dt = 1 / fs, ROM = 0.55, pos = [0];
    const still = (sec) => { for (let i = 0; i < sec * fs; i++) pos.push(pos[pos.length - 1]); };
    still(1.5);
    [0.66, 0.65, 0.63, 0.6, 0.57, 0.54, 0.5, 0.47].forEach((m, k) => {
      const top = pos[pos.length - 1], Ne = Math.round(1.5 * fs);
      for (let i = 1; i <= Ne; i++) pos.push(top - (ROM * (1 - Math.cos((Math.PI * i) / Ne))) / 2);
      still(0.25);
      const N = Math.round((ROM / m) * fs), prof = [];
      for (let i = 0; i <= N; i++) { const u = i / N; prof.push(Math.sin(Math.PI * u) * (k >= 6 ? 1 - 0.55 * Math.exp(-(((u - 0.5) / 0.09) ** 2)) : 1)); }
      let tot = 0; for (let i = 1; i <= N; i++) tot += (prof[i - 1] + prof[i]) / 2;
      const base = pos[pos.length - 1]; let acc = 0;
      for (let i = 1; i <= N; i++) { acc += (prof[i - 1] + prof[i]) / 2; pos.push(base + (ROM * acc) / tot); }
      still(0.6);
    });
    still(1.5);
    const n = pos.length, U = [0.12, 0.31, 0.94], un = Math.hypot(...U), u = U.map((x) => x / un), out = [];
    for (let i = 0; i < n; i++) {
      const acc = (pos[Math.min(n - 1, i + 1)] - 2 * pos[i] + pos[Math.max(0, i - 1)]) / (dt * dt), lin = u.map((q) => q * acc + gauss(r) * 0.06);
      out.push({ t: (i * 1000) / fs, ax: u[0] * G0 + lin[0], ay: u[1] * G0 + lin[1], az: u[2] * G0 + lin[2], lx: lin[0], ly: lin[1], lz: lin[2], gx: gauss(r) * 3, gy: gauss(r) * 3, gz: gauss(r) * 3 });
    }
    return out;
  }

  /* ── the nervous system today: signs against your own baseline ── */
  function readiness(s) {
    const today = dayKey(), F = s.fn && Array.isArray(s.fn.tests) ? s.fn.tests : [], vt = s.vitals || {}, N = ensure(s), out = [];
    const ago = (d) => (d ? daysBetween(d, today) : 99);
    const judge = (row, ch, warnPct, lowPct) => Object.assign(row, { chg: ch, lv: ch >= -warnPct ? 1 : ch >= -lowPct ? 0.5 : 0, st: ch >= -warnPct ? 'good' : 'warn', label: ch >= -warnPct ? (ch > warnPct ? 'Better than usual' : 'Near your usual') : ch >= -lowPct ? 'A little below your usual' : 'Well below your usual' });
    function fromList(key, name, unit, go, how, L, higher, warnPct, lowPct) {
      const row = { k: key, name, unit, go, how };
      if (!L.length) return Object.assign(row, { miss: true });
      const last = L[L.length - 1], prev = L.slice(0, -1).slice(-10).map((x) => x.v), base = prev.length >= 2 ? median(prev) : null;
      Object.assign(row, { v: last.v, d: last.d, base });
      if (ago(last.d) > 1) return Object.assign(row, { st: 'muted', label: 'Not today', old: true });
      if (base == null || !base) return Object.assign(row, { st: 'muted', label: 'Baseline still building' });
      return judge(row, ((higher ? last.v - base : base - last.v) / base) * 100, warnPct, lowPct);
    }
    const tests = (t) => F.filter((x) => x && x.t === t && num(x.v) != null && x.d).map((x) => ({ v: +x.v, d: x.d })).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    out.push(fromList('tap', 'Finger tapping speed', 'taps / 10 s', 'function', 'The 10-second tapping test in Human function', tests('tap'), true, 5, 10));
    out.push(fromList('rt', 'Reaction time', 'ms', 'function', 'The reaction test in Human function', tests('rt'), false, 5, 10));
    const jumps = ((s.motion && s.motion.log) || []).filter((l) => l && l.test === 'cmj' && l.src !== 'demo' && l.data && l.data.best && num(l.data.best.h)).map((l) => ({ v: l.data.best.h * 100, d: l.d })).sort((a, b) => (a.d < b.d ? -1 : 1));
    out.push(fromList('jump', 'Jump height', 'cm', 'motion', 'A countermovement jump in Motion lab', jumps, true, 5, 10));
    const sets = N.sets.filter((x) => x.src !== 'demo' && num(x.best)), lastSet = sets[sets.length - 1];
    if (lastSet) {
      const same = sets.filter((x) => x.name === lastSet.name).map((x) => ({ v: +x.best, d: x.d }));
      const row = fromList('bar', `Bar speed, ${lastSet.name}`, 'm/s', null, 'Capture a set on this page, at a load you have used before', same, true, 6, 12);
      row.v = r2(row.v); if (row.base) row.base = r2(row.base); out.push(row);
    } else out.push({ k: 'bar', name: 'Bar speed', unit: 'm/s', go: null, how: 'Capture a set on this page, at a load you have used before', miss: true });
    const hrv = num(vt.hrv), hb = num(vt.hrvBase);
    if (hrv) { const row = { k: 'hrv', name: 'Heart rate variability', unit: 'ms', go: 'wearables', v: hrv, base: hb, d: today }; out.push(hb ? judge(row, ((hrv - hb) / hb) * 100, 5, 15) : Object.assign(row, { st: 'muted', label: 'Baseline still building' })); }
    else out.push({ k: 'hrv', name: 'Heart rate variability', unit: 'ms', go: 'wearables', how: 'A ring, strap or watch', miss: true });
    const sl = num(vt.sleepH);
    if (sl) out.push({ k: 'sleep', name: 'Sleep last night', unit: 'h', go: 'sleep', v: sl, d: today, lv: sl >= 7 ? 1 : sl >= 6 ? 0.5 : 0, st: sl >= 7 ? 'good' : 'warn', label: sl >= 7 ? '7 hours or more' : sl >= 6 ? 'Under 7 hours' : 'Under 6 hours' });
    else out.push({ k: 'sleep', name: 'Sleep last night', unit: 'h', go: 'sleep', how: 'A wearable, or log it on the Sleep page', miss: true });
    const m = out.filter((x) => x.lv != null), score = m.length ? mean(m.map((x) => x.lv)) : null;
    const state = score == null ? null : score >= 0.8 ? 'go' : score >= 0.55 ? 'steady' : 'rest';
    return { rows: out, n: m.length, score, state };
  }
  const STATE = {
    go: ['good', 'Ready to learn and go fast', ['A good day for new or hard skills and for fast, explosive work: your nervous system looks fresh.', 'Move every rep with full intent, as fast as you can, and end the set when bar speed has dropped 10 to 20%.', 'Do skill practice first in the session, before tiring conditioning work.']],
    steady: ['warn', 'Practise, don’t max', ['Practise technique at moderate loads; leave maximal attempts and brand-new complex skills for a fresher day.', 'End sets at about 10% speed loss.', 'Keep sessions short: practice done while tired is learned less well, and the effect lasts.']],
    rest: ['warn', 'Recover and keep it light', ['Easy aerobic work, mobility or a walk; no maximal or high-skill work today.', 'Mental rehearsal (imagining the movement in detail, at its real speed) keeps a skill going without load.', 'Sleep 7 to 9 hours tonight: the brain stores much of the day’s practice during sleep.']]
  };
  function liftPhases(s) {
    const H = (s.training && s.training.hist) || {}, today = dayKey(), out = [];
    Object.entries(H).forEach(([name, arr]) => {
      const L = (Array.isArray(arr) ? arr : []).filter((h) => h && h.d).sort((a, b) => (a.d < b.d ? -1 : 1)); if (!L.length) return;
      const first = num(L[0].best), last = num(L[L.length - 1].best);
      out.push({ name, wk: Math.max(0, daysBetween(L[0].d, today) / 7), n: L.length, gain: first && last && L.length > 1 ? ((last - first) / first) * 100 : null });
    });
    return out.sort((a, b) => b.n - a.n).slice(0, 6);
  }
  const phaseOf = (wk) => (wk < 4 ? ['Mostly your nervous system', 'Coordination, recruiting more motor units and firing them faster.'] : wk < 8 ? ['Nervous system and muscle', 'Nerve gains level off as muscle growth starts to count.'] : ['Muscle growth adds more', 'Most new strength now comes from bigger muscle fibres; skill still matters on new variations.']);

  /* ── learning a movement skill ── */
  const STAGES = {
    new: ['muted', 'Not started', 'Log your first practice session.'],
    cognitive: ['warn', 'Working it out', 'You think about each step; errors are big and so are the gains.'],
    associative: ['muted', 'Refining', 'Fewer errors, the movement is linking up; fine-tuning now.'],
    autonomous: ['good', 'Automatic', 'Steady even while you talk or count; gains are small now.']
  };
  function stage(sk) {
    const S = (sk && sk.sessions) || []; if (!S.length) return 'new';
    const lv = mean(S.slice(-3).map((x) => +x.score || 0)), dual = !!S[S.length - 1].dual;
    return lv >= 85 && dual ? 'autonomous' : lv >= 60 || (S.length >= 6 && lv >= 50) ? 'associative' : 'cognitive';
  }
  // exponential law of practice: score = A − (A − s0)·e^(−n/τ), fitted by a grid over A and τ (s0 solved exactly)
  function fitCurve(sk) {
    const y = ((sk && sk.sessions) || []).map((x) => num(x.score)).filter((x) => x != null); if (y.length < 4) return null;
    let best = null; const top = Math.max(...y);
    for (let A = Math.ceil(top); A <= 100; A++) for (let k = 0; k < 40; k++) {
      const tau = 0.5 * Math.pow(60, k / 39), e = y.map((_, n) => Math.exp(-n / tau));
      let num1 = 0, den = 0; y.forEach((v, n) => { num1 += e[n] * (v - A * (1 - e[n])); den += e[n] * e[n]; });
      const s0 = den ? num1 / den : y[0]; let sse = 0; y.forEach((v, n) => { const f = A - (A - s0) * e[n]; sse += (v - f) ** 2; });
      if (!best || sse < best.sse) best = { A, tau, s0, sse };
    }
    const nNear = best.tau * Math.log(20), left = Math.max(0, Math.ceil(nNear - (y.length - 1)));
    return { ...best, rmse: Math.sqrt(best.sse / y.length), left, f: (n) => best.A - (best.A - best.s0) * Math.exp(-n / best.tau) };
  }
  function retention(sk) {
    const S = (sk && sk.sessions) || [], out = [];
    S.forEach((x, i) => { if (x.ret && i > 0 && num(x.score) != null && num(S[i - 1].score) != null) out.push({ d: x.d, gap: daysBetween(S[i - 1].d, x.d), diff: x.score - S[i - 1].score }); });
    return out;
  }
  function plan(st, rd) {
    const tired = rd && rd.state === 'rest', mid = rd && rd.state === 'steady', L = [];
    if (tired) L.push(['Today', 'Your signs say recover. Keep it to 10 easy minutes or mental rehearsal only: practice under fatigue is learned less well, and the effect lasts.']);
    else if (mid) L.push(['Today', 'A moderate day: a short, focused session at a level you can mostly succeed at.']);
    if (st === 'cognitive' || st === 'new') L.push(
      ['Practice order', 'Blocked: repeat one version of the movement until it starts to feel familiar, then add small variations.'],
      ['Feedback', 'Get feedback (a coach, video or Myo’s capture) on about half your attempts, not every one, and fade it as you improve: too much feedback becomes a crutch.'],
      ['Focus', 'Think about the effect of the movement, not your body: “push the floor away”, “drive the bar to the ceiling”, not “straighten your knees”.'],
      ['Session', 'Short and frequent: 15 to 30 minutes, 3 or 4 days a week, with rests between sets so each attempt is your best.']);
    else if (st === 'associative') L.push(
      ['Practice order', 'Mix it up: switch between variations (loads, speeds, targets) instead of repeating one. It feels harder today and sticks better later.'],
      ['Feedback', 'A summary every 5 attempts, or only when an error is outside your tolerance (for example, more than 10% off).'],
      ['Challenge', 'Aim for about 70 to 80% success: hard enough to make errors, easy enough to learn from them.'],
      ['Check', 'Start one session a week with a retention check: your first few tries, no warm-up, a day or more after the last session.']);
    else L.push(
      ['Practice order', 'Random and game-like: unpredictable order, real speed, real pressure.'],
      ['Feedback', 'Let yourself choose when you want feedback; check video now and then for drift.'],
      ['Push', 'Add a second task (talking, counting, reacting to a signal) or time pressure to make the skill robust.'],
      ['Keep', 'One or two short sessions a week keep an automatic skill; more practice now goes into speed and power.']);
    L.push(['Sleep', 'Sleep 7 to 9 hours the night after practice: the brain stores much of a new movement during sleep.'],
      ['Interference', 'Don’t practise a conflicting version of the same movement straight after (for example a new and an old technique): give it about 6 hours.'],
      ['Fatigue', 'Practise skills before hard conditioning, not after.']);
    return L;
  }

  /* ── adaptation model ── */
  const PRESETS = {
    overnight: ['A night off', 'Practise 120 tries, sleep on it, then practise again the next day.'],
    savings: ['Learn, unlearn, relearn', 'Learn, practise the opposite until it seems gone, then learn again.'],
    recovery: ['Hidden, not erased', 'Learn, practise the opposite until performance is back to zero, then keep moving with no feedback.'],
    interfere: ['Two conflicting versions', 'Learn version A, then straight away the opposite version B, then test A the next day.']
  };
  function schedule(k) {
    if (k === 'overnight') return [{ k: 'p', n: 120, f: 1 }, { k: 'b', days: 1 }, { k: 'p', n: 60, f: 1 }];
    if (k === 'savings') return [{ k: 'p', n: 150, f: 1 }, { k: 'p', n: 15, f: -1 }, { k: 'p', n: 100, f: 1 }];
    if (k === 'recovery') return [{ k: 'p', n: 150, f: 1 }, { k: 'p', n: 80, f: -1, stopAt: 0 }, { k: 'c', n: 60 }];
    if (k === 'interfere') return [{ k: 'p', n: 120, f: 1 }, { k: 'p', n: 120, f: -1 }, { k: 'b', days: 1 }, { k: 'p', n: 30, f: 1 }];
    return [];
  }
  // x = fast + slow; each try, both learn from the error (target − x) and keep a share of what they had.
  // 'c' tries give no error to learn from (no feedback), so both processes only fade.
  function twoState(sched, P) {
    let xf = 0, xs = 0, blk = 0; const pts = [];
    for (const b of sched) {
      if (b.k === 'b') { xf = 0; xs *= Math.pow(P.rd, b.days); pts.push({ gap: b.days, xf, xs, x: xf + xs }); continue; }
      for (let i = 0; i < b.n; i++) {
        const x = xf + xs; if (b.stopAt != null && i > 0 && (b.f < 0 ? x <= b.stopAt : x >= b.stopAt)) break;
        const e = b.k === 'c' ? 0 : b.f - x;
        pts.push({ xf, xs, x, f: b.k === 'c' ? null : b.f, blk }); xf = P.af * xf + P.bf * e; xs = P.as * xs + P.bs * e;
      }
      blk++;
    }
    return pts;
  }
  function keptAfter(pts) {   // share of the best total adaptation still there on the first try after the last break
    const iGap = pts.map((p) => !!p.gap).lastIndexOf(true); if (iGap < 1) return null;
    const peak = Math.max(...pts.slice(0, iGap).filter((p) => !p.gap).map((p) => p.x)), after = pts[iGap + 1];
    return peak > 0 && after ? (after.x / peak) * 100 : null;
  }
  function triesTo(pts, blk, frac) { const B = pts.filter((p) => p.blk === blk && !p.gap); const i = B.findIndex((p) => p.x >= frac * (B[0].f || 1)); return i < 0 ? null : i; }
  // one-rate fit to your own practice: next = (score + β·(100 − score))·ρ^days
  function fitOneRate(sk) {
    const S = ((sk && sk.sessions) || []).filter((x) => num(x.score) != null); if (S.length < 4) return null;
    let best = null;
    for (let bi = 0; bi <= 40; bi++) for (let ri = 0; ri <= 25; ri++) {
      const beta = 0.01 + (0.6 * bi) / 40, rho = 0.95 + (0.05 * ri) / 25; let x = +S[0].score, sse = 0;
      for (let k = 1; k < S.length; k++) { x = (x + beta * (100 - x)) * Math.pow(rho, Math.max(0, daysBetween(S[k - 1].d, S[k].d))); sse += (S[k].score - x) ** 2; }
      if (!best || sse < best.sse) best = { beta, rho, sse };
    }
    const last = +S[S.length - 1].score, ahead = (gap) => { let x = last; const o = []; for (let k = 0; k < 4; k++) { x = (x + best.beta * (100 - x)) * Math.pow(best.rho, gap); o.push(x); } return o; };
    return { ...best, rmse: Math.sqrt(best.sse / (S.length - 1)), n: S.length, last, daily: ahead(1), every3: ahead(3), weekly: ahead(7) };
  }

  /* ── muscle (EMG) and force files ── */
  function biquad(type, fc, fs, Q = Math.SQRT1_2) {
    const w = (2 * Math.PI * fc) / fs, c = Math.cos(w), sn = Math.sin(w), al = sn / (2 * Q), a0 = 1 + al;
    let b = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === 'hp' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [al, 0, -al];
    return [b[0] / a0, b[1] / a0, b[2] / a0, (-2 * c) / a0, (1 - al) / a0];
  }
  function filt(x, k) { const [b0, b1, b2, a1, a2] = k, y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } return y; }
  const filtfilt = (x, k) => filt(filt(x, k).reverse(), k).reverse();
  function movRms(x, w) { const n = x.length, c = new Float64Array(n + 1), y = new Float64Array(n), h = w >> 1; for (let i = 0; i < n; i++) c[i + 1] = c[i] + x[i] * x[i]; for (let i = 0; i < n; i++) { const a = Math.max(0, i - h), b = Math.min(n, i + h + 1); y[i] = Math.sqrt((c[b] - c[a]) / (b - a)); } return y; }
  function power(re) {   // radix-2 FFT → power spectrum (first half)
    const n = re.length, r = Float64Array.from(re), im = new Float64Array(n);
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { const t = r[i]; r[i] = r[j]; r[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, vr = r[q] * cr - im[q] * ci, vi = r[q] * ci + im[q] * cr; r[q] = r[p] - vr; im[q] = im[p] - vi; r[p] += vr; im[p] += vi; const nc = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nc; } }
    }
    const P = new Float64Array(n >> 1); for (let i = 0; i < P.length; i++) P[i] = r[i] * r[i] + im[i] * im[i]; return P;
  }
  function parseTable(text) {
    const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim() && !/^\s*[#;%]/.test(l));
    if (lines.length < 3) return { ok: false, why: 'The file has fewer than 3 rows of data.' };
    // separator: the first that splits the header and the first data rows into the same number (2 or more) of fields;
    // semicolons go before commas so files with decimal commas ("1,25;3,50") read correctly
    const probe = lines.slice(1, 6), cnt = (l, c) => (c === ' ' ? l.trim().split(/\s+/) : l.split(c)).length;
    const fits = (c, rows) => { const k = cnt(rows[0], c); return k > 1 && rows.every((l) => cnt(l, c) === k); };
    const cands = ['\t', ';', ',', ' '], sep = cands.find((c) => fits(c, [lines[0], ...probe])) || cands.find((c) => fits(c, probe)) || ',';
    const split = (l) => (sep === ' ' ? l.trim().split(/\s+/) : l.split(sep)).map((x) => x.trim().replace(/^"|"$/g, ''));
    const toNum = (x) => { const v = parseFloat(sep === ';' || sep === '\t' ? x.replace(',', '.') : x); return Number.isFinite(v) ? v : NaN; };
    const first = split(lines[0]), header = first.some((x) => x !== '' && Number.isNaN(toNum(x))), w = cnt(probe[0], sep);
    const body = header ? lines.slice(1) : lines, names = header && first.length === w ? first.map((x, i) => x || `Column ${i + 1}`) : Array.from({ length: w }, (_, i) => `Column ${i + 1}`);
    if (body.length * w > 4e6) return { ok: false, why: 'The file is too large (over 4 million values). Export a shorter section.' };
    const cols = names.map(() => new Float64Array(body.length)); let rows = 0;
    body.forEach((l) => { const c = split(l); if (c.length < w) return; for (let j = 0; j < w; j++) cols[j][rows] = toNum(c[j]); rows++; });
    return { ok: true, names, cols: cols.map((c) => c.slice(0, rows)), rows };
  }
  function inspect(T, fsGiven) {
    let tcol = -1, fs = num(fsGiven);
    const c0 = T.cols[0], d = []; for (let i = 1; i < Math.min(c0.length, 2000); i++) d.push(c0[i] - c0[i - 1]);
    const md = median(d), steady = d.length > 5 && md > 0 && d.every((x) => Math.abs(x - md) <= md * 0.05 + 1e-9);
    if (/time|^t$|^sec|^ms|frame/i.test(T.names[0]) || steady) {
      tcol = 0;
      if (!fs && md > 0) { fs = 1 / md; if (/\bms\b|millisec|\(ms\)/i.test(T.names[0]) || fs < 20) fs *= 1000; fs = Math.round(fs * 100) / 100; if (/frame/i.test(T.names[0])) fs = null; }
    }
    const ch = T.names.map((name, i) => {
      if (i === tcol) return null;
      const x = T.cols[i], fin = Array.from(x.slice(0, 5000)).filter(Number.isFinite); if (!fin.length) return null;
      const m = mean(fin), mn = Math.min(...fin);
      const kind = /force|fz|grf|newton|\(n\)|load|kgf/i.test(name) ? 'force' : /emg|muscle|rms|µv|uv|mv/i.test(name) ? 'emg' : mn >= 0 && m > 150 ? 'force' : 'emg';
      return { i, name, kind };
    }).filter(Boolean);
    return { tcol, fs, ch };
  }
  function emgAnalyse(raw, fs, name) {
    const x0 = Float64Array.from(raw, (v) => (Number.isFinite(v) ? v : 0)), n = x0.length;
    if (n < fs) return { ok: false, name, why: 'Shorter than one second.' };
    const fin = Array.from(x0), mn = Math.min(...fin);
    let ac = 0, a0 = 0; const m0 = mean(fin); for (let i = 1; i < n; i++) { ac += (x0[i] - m0) * (x0[i - 1] - m0); a0 += (x0[i] - m0) ** 2; }
    const envOnly = mn >= 0 && a0 > 0 && ac / a0 > 0.95;
    let env, filtered = null;
    if (envOnly) env = lpfb(x0, 6, fs);
    else {
      let y = x0.map((v) => v - m0);
      if (fs >= 500) { y = filtfilt(y, biquad('hp', 20, fs)); y = filtfilt(y, biquad('lp', Math.min(450, fs * 0.45), fs)); }
      else if (fs >= 100) y = filtfilt(y, biquad('hp', 10, fs));
      filtered = y; env = movRms(y, Math.max(3, Math.round(0.1 * fs)));
    }
    const peak = Math.max(...env), win = Math.max(4, Math.round(0.5 * fs));
    let bI = 0, bM = Infinity; for (let i = 0; i + win <= n; i += Math.max(1, win >> 2)) { let s = 0; for (let j = i; j < i + win; j++) s += env[j]; if (s / win < bM) { bM = s / win; bI = i; } }
    // onset: 3 standard deviations above the quietest half-second, and at least a tenth of the way from there to the peak
    const base = Array.from(env.slice(bI, bI + win)), bMean = mean(base), thr = bMean + Math.max(3 * sdev(base), 0.1 * (peak - bMean));
    const bursts = []; let st = -1;
    for (let i = 0; i <= n; i++) { const on = i < n && env[i] > thr; if (on && st < 0) st = i; else if (!on && st >= 0) { if (i - st >= 0.03 * fs) bursts.push([st, i]); st = -1; } }
    const merged = []; bursts.forEach((b) => { const L = merged[merged.length - 1]; if (L && b[0] - L[1] < 0.1 * fs) L[1] = b[1]; else merged.push([...b]); });
    const B = merged.filter((b) => b[1] - b[0] >= 0.1 * fs);
    const activeMean = B.length ? mean(B.map((b) => mean(Array.from(env.slice(b[0], b[1]))))) : mean(Array.from(env));
    const mdf = [];
    if (filtered && fs >= 500) {
      let N = 256; while (N * 2 <= 0.5 * fs) N *= 2;
      // median frequency of each burst: Hann windows, half-overlapped across the burst, power averaged (Welch)
      const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1))), df = fs / N, lo = Math.ceil(20 / df), hi = Math.min(N / 2 - 1, Math.floor(Math.min(450, fs / 2) / df));
      B.filter((b) => b[1] - b[0] >= N).forEach((b) => {
        const P = new Float64Array(N >> 1); let segs = 0;
        for (let s0 = b[0]; s0 + N <= b[1]; s0 += N >> 1) { const Q = power(Float64Array.from({ length: N }, (_, i) => filtered[s0 + i] * hann[i])); for (let k = 0; k < P.length; k++) P[k] += Q[k]; segs++; }
        let tot = 0; for (let k = lo; k <= hi; k++) tot += P[k]; if (!tot) return;
        let c = 0, k = lo; for (; k <= hi; k++) { c += P[k]; if (c >= tot / 2) break; }
        mdf.push({ t: (b[0] + b[1]) / 2 / fs, f: k * df, segs });
      });
    }
    let slope = null, change = null;
    if (mdf.length >= 3) {
      const tx = mdf.map((q) => q.t / 60), fy = mdf.map((q) => q.f), mt = mean(tx), mf = mean(fy); let sxy = 0, sxx = 0;
      tx.forEach((t, i) => { sxy += (t - mt) * (fy[i] - mf); sxx += (t - mt) ** 2; });
      slope = sxx ? sxy / sxx : 0; const fA = mf + slope * (tx[0] - mt), fB = mf + slope * (tx[tx.length - 1] - mt); change = fA ? ((fB - fA) / fA) * 100 : null;
    }
    const pts = 480, step = Math.max(1, Math.floor(n / pts)), trace = []; for (let i = 0; i < n; i += step) { let m = 0; for (let j = i; j < Math.min(n, i + step); j++) m = Math.max(m, env[j]); trace.push(peak ? (m / peak) * 100 : 0); }
    return { ok: true, kind: 'emg', name, fs, dur: n / fs, envOnly, peak, activeMean, activePct: peak ? (activeMean / peak) * 100 : null, onset: B.length ? B[0][0] / fs : null, bursts: B.map((b) => [b[0] / fs, b[1] / fs]), mdf, slope, change, trace, env, n };
  }
  function coContraction(A, B) {   // Falconer and Winter: 2 × shared area ÷ total area, on envelopes scaled to their own peak
    const n = Math.min(A.env.length, B.env.length); let sh = 0, tot = 0;
    for (let i = 0; i < n; i++) { const a = A.env[i] / A.peak, b = B.env[i] / B.peak; sh += Math.min(a, b); tot += a + b; }
    return tot ? (2 * sh * 100) / tot : null;
  }
  const sideKey = (name) => {
    const s = String(name).replace(/\([^)]*\)|\[[^\]]*\]/g, ' '), m = s.match(/(^|[\s_\-])(left|right|l|r)([\s_\-]|$)/i); if (!m) return null;
    const k = s.replace(m[0], ' ').replace(/[\s_\-]+/g, ' ').trim();   // keeps acronyms such as EMG as written
    return k ? [k.charAt(0).toUpperCase() + k.slice(1), /^l/i.test(m[2]) ? 'L' : 'R'] : null;
  };
  function cmjForce(raw, fs, unit) {
    let F = Float64Array.from(raw, (v) => (Number.isFinite(v) ? v : 0)); if (unit === 'kg') F = F.map((v) => v * G0);
    if (fs >= 200) F = filtfilt(F, biquad('lp', 50, fs));
    const n = F.length; if (n < 2 * fs) return { ok: false, why: 'The force recording is shorter than 2 seconds.' };
    const q = Math.round(fs), lim = Math.min(n - q, Math.round(3 * fs)); let s0 = 0, sBest = Infinity;
    for (let i = 0; i <= lim; i += Math.max(1, q >> 3)) { const w = Array.from(F.slice(i, i + q)), sdv = sdev(w); if (mean(w) > 200 && sdv < sBest) { sBest = sdv; s0 = i; } }
    if (!Number.isFinite(sBest)) return { ok: false, why: 'No standing body weight was found (at least 200 N in the first seconds). If the file is in kilograms, choose kilograms.' };
    const W = Array.from(F.slice(s0, s0 + q)), BW = mean(W), sq = Math.max(2, sdev(W)), m = BW / G0, dt = 1 / fs, fl = Math.max(20, 0.05 * BW);
    let on = -1; const need = Math.max(2, Math.round(0.02 * fs));
    for (let i = s0 + q, run = 0; i < n; i++) { run = Math.abs(F[i] - BW) > Math.max(5 * sq, 10) ? run + 1 : 0; if (run >= need) { on = Math.max(0, i - need + 1 - Math.round(0.03 * fs)); break; } }
    if (on < 0) return { ok: false, why: 'No movement was found after standing still.' };
    let to = -1; for (let i = on, run = 0; i < n; i++) { run = F[i] < fl ? run + 1 : 0; if (run >= Math.round(0.06 * fs)) { to = i - run + 1; break; } }
    if (to < 0) return { ok: false, why: 'No take-off was found: the file needs standing still, a jump and the landing.' };
    let land = -1; for (let i = to; i < n; i++) if (F[i] > fl) { land = i; break; }
    let v = 0, z = 0, zMin = 0, pkF = 0, pkP = 0, rfd = 0; const vs = [0], w20 = Math.max(1, Math.round(0.02 * fs));
    for (let i = on + 1; i <= to; i++) { v += (((F[i - 1] + F[i]) / 2 - BW) / m) * dt; z += v * dt; zMin = Math.min(zMin, z); vs.push(v); pkF = Math.max(pkF, F[i]); pkP = Math.max(pkP, F[i] * v); if (i - w20 >= on) rfd = Math.max(rfd, (F[i] - F[i - w20]) / (w20 * dt)); }
    if (!(v > 0.3)) return { ok: false, why: 'The take-off speed came out too low: check the units and that the file starts with standing still.' };
    const hImp = (v * v) / (2 * G0), ft = land > to ? (land - to) / fs : null, hFt = ft ? (G0 * ft * ft) / 8 : null, ttt = (to - on) / fs;
    let landPk = 0; if (land > 0) for (let i = land; i < Math.min(n, land + Math.round(0.5 * fs)); i++) landPk = Math.max(landPk, F[i]);
    const pts = 480, step = Math.max(1, Math.floor(n / pts)), trace = []; for (let i = 0; i < n; i += step) trace.push(F[i] / BW);
    return { ok: true, kind: 'force', BW, mass: m, on: on / fs, to: to / fs, land: land > 0 ? land / fs : null, vto: v, hImp, hFt, ft, ttt, mrsi: hImp / ttt, pkF, pkFrel: pkF / BW, pkP: pkP / m, rfd, depth: -zMin, landRel: landPk ? landPk / BW : null, trace, dur: n / fs, step: step / fs };
  }
  function demoEmg() {
    const fs = 1000, T = 18, n = fs * T, r = rng(11), reps = [2.2, 4.8, 7.4, 10.0, 12.6, 15.2];
    // the quadriceps drive each rep (the right side a little less); the hamstrings switch on later and briefly, near the bottom
    const act = (t, amp, lag, wid) => { let a = 0.03; reps.forEach((c) => { const u = (t - c - lag) / wid; if (Math.abs(u) < 2.5) a += amp * Math.exp(-u * u); }); return a; };
    const chan = (amp, lag, wid, f0, f1, seed) => {
      const rr = rng(seed), y = new Float64Array(n); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, k = biquad('bp', f0, fs, 0.8);
      for (let i = 0; i < n; i++) {
        if (i % 100 === 0) k = biquad('bp', f0 + ((f1 - f0) * i) / n, fs, 0.8);
        const v = gauss(rr), o = k[0] * v + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2; x2 = x1; x1 = v; y2 = y1; y1 = o;
        y[i] = o * 260 * act(i / fs, amp, lag, wid) + gauss(r) * 3;
      }
      return y;
    };
    const t = Float64Array.from({ length: n }, (_, i) => i / fs);
    return { name: 'Demo: three muscles, six squats (1000 Hz)', T: { names: ['Time (s)', 'Quadriceps left (µV)', 'Quadriceps right (µV)', 'Hamstrings left (µV)'], cols: [t, chan(1.0, 0, 0.55, 125, 92, 21), chan(0.8, 0.02, 0.55, 122, 95, 22), chan(0.4, 0.45, 0.3, 110, 100, 23)], rows: n } };
  }
  function demoForce() {
    // stand, unweight (a smooth dip), then brake and push in one smooth hump that ends at zero force: take-off at 2.6 m/s
    const fs = 1000, m = 80, BW = m * G0, r = rng(5), F = [];
    const quiet = (sec) => { for (let i = 0; i < sec * fs; i++) F.push(BW + gauss(r) * 3); };
    quiet(1.5);
    const Tu = 0.35, A1 = 5, T2 = 0.45, kk = 4, vTo = 2.6, v1 = (-2 * A1 * Tu) / Math.PI, A2 = ((vTo - v1 + (G0 * T2) / (kk + 1)) * Math.PI) / (2 * T2), acc = [];
    for (let i = 1; i <= Tu * fs; i++) acc.push(-A1 * Math.sin((Math.PI * i) / (Tu * fs)));
    for (let i = 1; i <= T2 * fs; i++) { const u = i / (T2 * fs); acc.push(A2 * Math.sin(Math.PI * u) - G0 * u ** kk); }
    acc.forEach((a) => F.push(Math.max(0, m * (G0 + a) + gauss(r) * 3)));
    let vel = 0; acc.forEach((a) => { vel += a / fs; });
    for (let i = 0; i < ((2 * vel) / G0) * fs; i++) F.push(Math.abs(gauss(r)) * 2);
    for (let i = 0; i < 0.6 * fs; i++) { const t = i / fs, tau = 0.04; F.push(BW * (1 + 2.2 * (t / tau) * Math.exp(1 - t / tau)) + BW * 0.15 * Math.exp(-t / 0.15) * Math.sin(t * 25) + gauss(r) * 4); }
    quiet(1.2);
    const t = Float64Array.from({ length: F.length }, (_, i) => i / fs);
    return { name: 'Demo: countermovement jump on a force plate (1000 Hz)', T: { names: ['Time (s)', 'Force (N)'], cols: [t, Float64Array.from(F)], rows: F.length } };
  }
  function runSignals(src) {
    const T = src.T, I = inspect(T, src.fsOverride), kinds = src.kinds || {};
    const ch = I.ch.map((c) => ({ ...c, kind: kinds[c.i] || c.kind }));
    const res = [];
    if (!I.fs) return { ...src, I, ch, res, why: 'Myo couldn’t find a time column. Type the sample rate in hertz.' };
    ch.forEach((c) => { if (c.kind === 'emg') res.push(emgAnalyse(T.cols[c.i], I.fs, c.name)); else if (c.kind === 'force') res.push({ ...cmjForce(T.cols[c.i], I.fs, src.unit || 'N'), name: c.name }); });
    const E = res.filter((x) => x.ok && x.kind === 'emg'), cc = [];
    for (let i = 0; i < Math.min(E.length, 4); i++) for (let j = i + 1; j < Math.min(E.length, 4); j++) cc.push([E[i].name, E[j].name, coContraction(E[i], E[j])]);
    const sides = []; const byK = {}; E.forEach((e) => { const k = sideKey(e.name); if (k) { const g = k[0].toLowerCase(); (byK[g] = byK[g] || { name: k[0] })[k[1]] = e; } });
    Object.values(byK).forEach((o) => { if (o.L && o.R) { const L = o.L.activeMean, R = o.R.activeMean; sides.push([o.name, ((L - R) / Math.max(L, R)) * 100, o.L.name, o.R.name]); } });
    return { ...src, I, ch, res, cc, sides };
  }

  /* ── charts ── */
  function repBars(R, best) {
    const W = 340, H = 160, l = 30, rr = 38, top = 14, bot = 22, mx = Math.max(0.2, ...R.map((x) => x[0] || 0)) * 1.15, slot = (W - l - rr) / R.length, bw = Math.min(26, slot - 4);
    const y = (v) => top + (1 - v / mx) * (H - top - bot), base = H - bot;
    const ref = [[0.9, '−10%'], [0.8, '−20%']].filter(() => best).map(([k, t]) => `<line class="nml-ref" x1="${l}" x2="${W - rr}" y1="${y(best * k).toFixed(1)}" y2="${y(best * k).toFixed(1)}"/><text class="nml-ax" x="${W - rr + 4}" y="${(y(best * k) + 3.5).toFixed(1)}">${t}</text>`).join('');
    const bars = R.map((x, i) => { const v = x[0] || 0, cx = l + slot * i + (slot - bw) / 2, yy = y(v), h = Math.max(1, base - yy), rad = Math.min(4, bw / 2, h);
      return `<g><title>Rep ${i + 1}: ${f2(v)} m/s${x[4] >= 2 ? ', slowed mid-rep' : ''}</title><path class="nml-bar${x[4] >= 2 ? ' nml-bar-hitch' : ''}" d="M${cx.toFixed(1)} ${base} V${(yy + rad).toFixed(1)} Q${cx.toFixed(1)} ${yy.toFixed(1)} ${(cx + rad).toFixed(1)} ${yy.toFixed(1)} H${(cx + bw - rad).toFixed(1)} Q${(cx + bw).toFixed(1)} ${yy.toFixed(1)} ${(cx + bw).toFixed(1)} ${(yy + rad).toFixed(1)} V${base}Z"/><text class="nml-ax" x="${(cx + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${i + 1}</text></g>`; }).join('');
    const ends = R.length ? [0, R.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => `<text class="nml-val" x="${(l + slot * i + slot / 2).toFixed(1)}" y="${(y(R[i][0] || 0) - 4).toFixed(1)}" text-anchor="middle">${f2(R[i][0])}</text>`).join('') : '';
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mean speed of each rep, in metres per second, ${R.length} reps"><line class="nml-base" x1="${l}" x2="${W - rr}" y1="${base}" y2="${base}"/><text class="nml-ax" x="2" y="${top + 8}">m/s</text>${ref}${bars}${ends}</svg>`;
  }
  function curveChart(sk, fit) {
    const S = sk.sessions.filter((x) => num(x.score) != null), W = 340, H = 150, l = 28, r = 10, t = 10, b = 22, N = Math.max(S.length, fit ? S.length + fit.left : 0, 2);
    const x = (i) => l + (i / Math.max(1, N - 1)) * (W - l - r), y = (v) => t + (1 - v / 100) * (H - t - b);
    const grid = [0, 50, 100].map((v) => `<line class="nml-grid" x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}"/><text class="nml-ax" x="${l - 4}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('');
    const fitP = fit ? `<path class="nml-fit" d="${Array.from({ length: N * 4 }, (_, k) => { const i = (k / (N * 4 - 1)) * (N - 1); return `${k ? 'L' : 'M'}${x(i).toFixed(1)} ${y(clamp(fit.f(i), 0, 100)).toFixed(1)}`; }).join(' ')}"/>` : '';
    const dots = S.map((s, i) => `<g><title>${esc(fmt(s.d))}: ${f0(s.score)}${s.ret ? ' (retention check)' : ''}</title><circle class="nml-dot${s.ret ? ' nml-dot-ret' : ''}" cx="${x(i).toFixed(1)}" cy="${y(s.score).toFixed(1)}" r="4.5"/></g>`).join('');
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Practice scores by session${fit ? ', with the fitted learning curve' : ''}">${grid}${fitP}${dots}<text class="nml-ax" x="${W - r}" y="${H - 6}" text-anchor="end">sessions →</text></svg>`;
  }
  function modelChart(pts) {
    const W = 340, H = 170, l = 26, r = 8, t = 10, b = 20, gapW = 14, tries = pts.filter((p) => !p.gap).length, gaps = pts.filter((p) => p.gap).length, per = (W - l - r - gaps * gapW) / Math.max(1, tries - 1);
    const lo = Math.min(-0.2, ...pts.map((p) => Math.min(p.x, p.xf, p.xs, p.f == null ? 0 : p.f))) - 0.05, hi = 1.05, y = (v) => t + ((hi - v) / (hi - lo)) * (H - t - b);
    let xc = l; const X = []; pts.forEach((p) => { if (p.gap) { xc += gapW; X.push(null); } else { X.push(xc); xc += per; } });
    const line = (k) => { let d = '', pen = false; pts.forEach((p, i) => { if (p.gap) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X[i].toFixed(1)} ${y(p[k]).toFixed(1)} `; pen = true; }); return d; };
    const target = (() => { let d = ''; pts.forEach((p, i) => { if (p.gap || p.f == null) return; const prev = pts[i - 1]; d += `${!prev || prev.gap || prev.f !== p.f ? 'M' : 'L'}${X[i].toFixed(1)} ${y(p.f).toFixed(1)} `; }); return d; })();
    const gapsSvg = pts.map((p, i) => (p.gap ? (() => { const xs = (X[i - 1] || l) + gapW / 2; return `<line class="nml-gapln" x1="${xs.toFixed(1)}" x2="${xs.toFixed(1)}" y1="${t}" y2="${H - b}"/><text class="nml-ax" x="${xs.toFixed(1)}" y="${H - 6}" text-anchor="middle">${p.gap}d</text>`; })() : '')).join('');
    return `<svg class="nml-chart nml-model" viewBox="0 0 ${W} ${H}" role="img" aria-label="Simulated adaptation over practice tries: total, fast process and slow process">
      <line class="nml-grid" x1="${l}" x2="${W - r}" y1="${y(0)}" y2="${y(0)}"/><text class="nml-ax" x="${l - 4}" y="${y(0) + 3}" text-anchor="end">0</text><text class="nml-ax" x="${l - 4}" y="${y(1) + 3}" text-anchor="end">1</text>${lo <= -1 ? `<text class="nml-ax" x="${l - 4}" y="${y(-1) + 3}" text-anchor="end">−1</text>` : ''}
      <path class="nml-target" d="${target}"/>${gapsSvg}<path class="nml-ln c3" d="${line('xs')}"/><path class="nml-ln c2" d="${line('xf')}"/><path class="nml-ln c1" d="${line('x')}"/></svg>`;
  }
  function traceChart(series, labels, marks, yMax, unit) {
    const W = 340, H = 150, l = 30, r = 8, t = 10, b = 20, n = Math.max(...series.map((s) => s.length), 2), hi = yMax || Math.max(1, ...series.flat()), y = (v) => t + (1 - clamp(v, 0, hi) / hi) * (H - t - b), x = (i) => l + (i / (n - 1)) * (W - l - r);
    const paths = series.map((s, k) => `<path class="nml-ln c${k + 1}" d="${s.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')}"/>`).join('');
    const mk = (marks || []).map(([i, txt]) => `<line class="nml-gapln" x1="${x(i).toFixed(1)}" x2="${x(i).toFixed(1)}" y1="${t}" y2="${H - b}"/><text class="nml-ax" x="${(x(i) + 3).toFixed(1)}" y="${t + 9}">${esc(txt)}</text>`).join('');
    return `<svg class="nml-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(labels.join(', '))}"><line class="nml-base" x1="${l}" x2="${W - r}" y1="${y(0)}" y2="${y(0)}"/><text class="nml-ax" x="${l - 4}" y="${y(hi) + 3}" text-anchor="end">${esc(String(Math.round(hi * 10) / 10))}</text><text class="nml-ax" x="${l - 4}" y="${y(0) + 3}" text-anchor="end">0</text><text class="nml-ax" x="2" y="${H - 6}">${esc(unit || '')}</text>${mk}${paths}</svg>`;
  }
  const legend = (L) => `<ul class="nml-legend">${L.map((x, i) => `<li><i class="c${i + 1}"></i>${esc(x)}</li>`).join('')}</ul>`;

  /* ── page parts ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const go = (route, text) => (route && OS.views[route] ? `<a class="linklike" href="#${route}">${esc(text)}</a>` : esc(text));
  const kv = (rows) => `<dl class="nml-kv">${rows.filter(Boolean).map(([k, v, note]) => `<div><dt>${esc(k)}</dt><dd class="num">${v}</dd>${note ? `<dd class="fine">${note}</dd>` : ''}</div>`).join('')}</dl>`;

  function todayTab(s) {
    const N = ensure(s), RD = readiness(s), st = RD.state ? STATE[RD.state] : null, lifts = liftPhases(s), lastSet = N.sets[N.sets.length - 1];
    const rows = RD.rows.map((x) => `<li class="nml-sig"><span class="nml-sig-n"><b>${esc(x.name)}</b><span class="fine">${x.miss ? esc(x.how || '') : `${x.v != null ? `${esc(String(x.k === 'bar' ? f2(x.v) : x.k === 'jump' || x.k === 'sleep' ? f1(x.v) : f0(x.v)))} ${esc(x.unit)}` : ''}${x.base ? ` · usual ${esc(String(x.k === 'bar' ? f2(x.base) : x.k === 'jump' ? f1(x.base) : f0(x.base)))}` : ''}${x.d && x.old ? ` · ${esc(fmt(x.d))}` : ''}`}</span></span>
      ${x.miss ? `<span>${x.go ? go(x.go, 'Measure') : x.k === 'bar' ? '<button class="linklike" data-act="nml-tab" data-t="capture">Capture</button>' : ''}</span>` : pill(x.st || 'muted', x.label || '')}</li>`).join('');
    const top = card('Your nervous system today', RD.n ? `${RD.n} of ${RD.rows.length} signs measured today` : 'No signs measured today', `
      ${st ? `<div class="nml-state"><b>${esc(st[1])}</b> ${pill(st[0], RD.n < 3 ? 'Few signs: a rough read' : `From ${RD.n} signs`)}</div><ul class="nml-adv">${st[2].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="small">Measure two or three of the signs below today and Myo will say whether your nervous system is ready to learn, go fast or recover.</p>'}
      <ul class="nml-sigs">${rows}</ul>
      <p class="fine">Signs against your own usual (the median of your last 10), not a measurement of your brain. One low result can be chance: act when two or more point the same way.</p>`);
    const ph = lifts.length ? card('Where each lift is in its adaptation', 'From your Training log', `<ul class="nml-lifts">${lifts.map((L) => { const P = phaseOf(L.wk); return `<li><span class="nml-sig-n"><b>${esc(L.name)}</b><span class="fine">${f0(L.wk)} week${Math.round(L.wk) === 1 ? '' : 's'} of logs${L.gain != null ? ` · best ${L.gain >= 0 ? '+' : ''}${f0(L.gain)}%` : ''}</span></span>${pill(L.wk < 4 ? 'good' : 'muted', P[0])}</li>`; }).join('')}</ul>
      <p class="small">In the first weeks of a new lift, most strength comes from the nervous system: better coordination, more motor units recruited, faster firing, less braking from opposing muscles. Muscle growth takes over from about week 6 to 8. In the nerve phase, practise the lift often at moderate loads and move each rep with full intent.</p>`) : card('Your lifts', '', `<p class="small">Log workouts in ${go('training', 'Training')} and Myo shows where each lift is: nerve-driven early gains or muscle growth.</p>`);
    const recent = card('Lately', '', `<ul class="nml-lifts">
      <li><span class="nml-sig-n"><b>Last captured set</b><span class="fine">${lastSet ? `${esc(lastSet.name)} · ${lastSet.n} reps · ${f2(lastSet.mcv)} m/s average · ${lastSet.vloss == null ? 'speed loss –' : `${lastSet.vloss}% speed loss`} · ${esc(fmt(lastSet.d))}${lastSet.src === 'demo' ? ' (demo)' : ''}` : 'None yet'}</span></span><button class="linklike" data-act="nml-tab" data-t="capture">Capture</button></li>
      <li><span class="nml-sig-n"><b>Skills you’re learning</b><span class="fine">${N.skills.length ? N.skills.map((k) => `${esc(k.name)} (${esc(STAGES[stage(k)][1].toLowerCase())})`).join(' · ') : 'None yet'}</span></span><button class="linklike" data-act="nml-tab" data-t="learn">Open</button></li></ul>`);
    return `<div class="nml">${top}${ph}${recent}</div>`;
  }

  function captureTab(s) {
    const N = ensure(s), C = NX.cap, names = [...new Set([...Object.keys((s.training && s.training.hist) || {}), ...N.sets.map((x) => x.name)])].slice(0, 30);
    let live = '';
    if (C && C.phase === 'count') live = `<div class="nml-live"><b class="nml-big num">${C.count}</b><span>Get ready…</span><button class="btn ghost" data-act="nml-cap-cancel">Cancel</button></div>`;
    else if (C && C.phase === 'rec') live = `<div class="nml-live"><b class="nml-big num" id="nml-reps">0</b><span id="nml-live-t">reps · 0 s</span><button class="btn bk-stop" data-act="nml-cap-stop">Stop</button></div><p class="fine" id="nml-live-note">${C.note ? esc(C.note) : 'Move now. Myo counts as you go and stops by itself after 90 seconds.'}</p>`;
    const A = C && C.phase === 'done' ? C.res : null;
    const res = A ? (A.ok ? resultCard(A, C.src) : card('No result', '', `<p class="small">${esc(A.why)}</p><div class="row"><button class="btn" data-act="nml-cap-clear">Try again</button></div>`)) : '';
    const intro = card('Capture a set', 'Phone motion sensors', `
      <ol class="bk-how"><li>Hold the phone firmly against the bar or dumbbell, in your hand, or strap it to your forearm or thigh. Keep it still in your grip.</li><li>Tap Start, wait for three beeps, then do your set.</li><li>Tap Stop when you rack the weight. Myo counts reps and measures each one.</li></ol>
      <div class="form-grid"><label class="field"><span>Exercise (optional)</span><input data-change="nml-cap-name" list="nml-names" maxlength="60" value="${esc(NX.capName)}" placeholder="Back squat"></label></div>
      <datalist id="nml-names">${names.map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
      ${live || `<div class="row"><button class="btn bk-start" data-act="nml-cap-go">${icon('play', 14)} Start</button><button class="btn ghost" data-act="nml-cap-demo">Run a demo set</button></div>`}
      <p class="fine">Motion data stays on this phone. It needs a phone with motion sensors and, on iPhone, your permission.</p>`);
    const hist = N.sets.length ? card('Saved sets', `${N.sets.length}`, `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Exercise</th><th class="num">Reps</th><th class="num">m/s</th><th class="num">Speed loss</th><th class="num">Range</th><th></th></tr></thead><tbody>${N.sets.slice(-10).reverse().map((x) => `<tr><td>${esc(fmt(x.d))}</td><td>${esc(x.name)}${x.src === 'demo' ? ' <span class="fine">demo</span>' : ''}</td><td class="num">${x.n}</td><td class="num">${f2(x.mcv)}</td><td class="num">${x.vloss == null ? '–' : `${x.vloss}%`}</td><td class="num">${x.rom == null ? '–' : `${f0(x.rom * 100)} cm`}</td><td><button class="linklike" data-act="nml-set-del" data-id="${esc(x.id)}" aria-label="Delete this set">Delete</button></td></tr>`).join('')}</tbody></table></div>`) : '';
    return `<div class="nml">${intro}${res}${hist}</div>`;
  }
  function resultCard(A, src) {
    const z = zoneOf(A.mcv), vl = vlBand(A.vloss), R = A.reps.map((r) => [r.mcv, r.rom, r.con, r.ecc, r.peaks]);
    return card(`${A.n} rep${A.n === 1 ? '' : 's'}${src === 'demo' ? ' (demo)' : ''}`, A.fam ? `Looks like: ${esc(A.fam[1].toLowerCase())}` : '', `
      ${repBars(R, A.best)}${A.hitches ? legend(['Smooth rep', 'Slowed mid-way']) : ''}
      ${kv([
        ['Average speed', `${f2(A.mcv)} m/s`, A.vertical ? `${esc(z[1])} zone (${esc(z[2])}) on the common speed zones for barbell lifts` : 'Along the main direction of movement'],
        ['Speed loss', A.vloss == null ? '–' : `${f0(A.vloss)}%`, `${pill(vl[0], vl[1])} Fastest of the first 3 reps to the last`],
        ['Range', `${f0(A.rom * 100)} cm`, A.romCv == null ? '' : `Varies ${f0(A.romCv)}% rep to rep${A.romCv <= 8 ? ': consistent' : A.romCv <= 15 ? '' : ': inconsistent depth'}`],
        ['Tempo', `${A.ecc == null ? '–' : f1(A.ecc)} s down · ${f1(A.con)} s up`, A.conCv == null ? '' : `Up phase varies ${f0(A.conCv)}%`],
        ['Smoothness', A.hitches ? `${A.hitches} rep${A.hitches === 1 ? '' : 's'} slowed mid-way` : 'One smooth push per rep', A.hitches ? 'A dip in speed partway up: a sticking point, often where fatigue or technique breaks first.' : '']
      ])}
      <p class="fine">${esc(A.fam ? A.fam[2] : '')}. Myo guesses the movement family from the phone’s motion, not the exact exercise. Speeds from a phone are estimates: within about 0.1 m/s of a lab device for steady lifts, less accurate if the phone turns in your hand.</p>
      <div class="row"><button class="btn" data-act="nml-cap-save">Save set</button><button class="btn ghost" data-act="nml-cap-clear">Discard</button></div>`);
  }

  function learnTab(s) {
    const N = ensure(s), RD = readiness(s); if (NX.sk && !N.skills.some((k) => k.id === NX.sk)) NX.sk = null;
    const sk = N.skills.find((k) => k.id === NX.sk) || N.skills[0];
    const add = `<form data-submit="nml-sk-add" class="row nml-add"><label class="field"><span>A movement you’re learning</span><input name="name" maxlength="60" required placeholder="Power clean, golf swing, handstand"></label><label class="field"><span>Kind</span><select name="kind"><option value="closed">Same every time (a lift, a throw, a shot)</option><option value="open">Reacting to others (sport, martial arts)</option></select></label><button class="btn">Add</button></form>`;
    if (!sk) return `<div class="nml">${card('Learn a movement', '', `<p class="small">Track any movement you want to learn or improve. Log each practice session with a score out of 100 (the share of good attempts, or your coach’s rating) and Myo shows your stage of learning, your learning curve, whether it holds between sessions, and how to practise next.</p>${add}`)}${neural()}</div>`;
    const stg = stage(sk), S = STAGES[stg], fit = fitCurve(sk), ret = retention(sk), last = sk.sessions[sk.sessions.length - 1];
    const chips = N.skills.length > 1 ? `<div class="seg kt-tabs" role="group" aria-label="Your skills">${N.skills.map((k) => `<button class="${k.id === sk.id ? 'on' : ''}" data-act="nml-sk-pick" data-id="${esc(k.id)}" aria-pressed="${k.id === sk.id}">${esc(k.name)}</button>`).join('')}</div>` : '';
    const sum = card(esc(sk.name), `${sk.sessions.length} session${sk.sessions.length === 1 ? '' : 's'}`, `
      <div class="nml-state"><b>${esc(S[1])}</b> ${pill(S[0], `Stage: ${stg === 'new' ? 'not started' : stg}`)}</div><p class="small">${esc(S[2])}</p>
      ${sk.sessions.length ? curveChart(sk, fit) : ''}
      ${kv([
        last ? ['Last score', `${f0(last.score)}`, `${esc(fmt(last.d))}${last.n ? ` · ${last.n} attempts` : ''}`] : null,
        fit ? ['Where your curve levels off', `about ${f0(fit.A)}`, fit.left ? `About ${fit.left} more session${fit.left === 1 ? '' : 's'} to get most of the way there. Then change the task (load, speed, a harder version) to keep learning.` : 'You’re near the top of this curve: make the task harder to keep improving.'] : ['Learning curve', '–', 'Appears after 4 sessions with a score.'],
        ret.length ? ['Retention checks', `${ret.filter((x) => x.diff >= -5).length} of ${ret.length} held`, ret.slice(-1).map((x) => `Last: ${x.diff >= 0 ? '+' : ''}${f0(x.diff)} after ${x.gap} day${x.gap === 1 ? '' : 's'} away. ${x.diff >= -5 ? 'It held: that’s learning, not just a good day.' : 'Some faded: shorten the gap or add a session.'}`).join('')] : ['Retention checks', 'none yet', 'Tick “retention check” when a session starts with cold first tries a day or more after the last one.']
      ])}`);
    const pl = card('How to practise next', RD.state ? `Today: ${esc(STATE[RD.state][1].toLowerCase())}` : 'Today: not measured', `<dl class="nml-plan">${plan(stg, RD).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`);
    const log = card('Log a practice session', '', `<form data-submit="nml-ses-add" class="form-grid nml-ses"><input type="hidden" name="id" value="${esc(sk.id)}">
      <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}" max="${dayKey()}" required></label>
      <label class="field"><span>Attempts</span><input name="n" type="number" min="1" max="2000" step="1" inputmode="numeric"></label>
      <label class="field"><span>Score (0 to 100)</span><input name="score" type="number" min="0" max="100" step="1" required inputmode="numeric"></label>
      <label class="bk-ok"><input type="checkbox" name="dual"> I could do it while talking or counting backwards</label>
      <label class="bk-ok"><input type="checkbox" name="ret"> Retention check: first tries, no warm-up, a day or more since the last session</label>
      <button class="btn">Save session</button></form>
      <p class="fine">Score: the share of attempts that met your standard, or a coach’s rating out of 100. Use the same standard every time.</p><p class="row"><button class="linklike" data-act="nml-sk-del" data-id="${esc(sk.id)}">Delete ${esc(sk.name)}</button></p>`);
    const list = sk.sessions.length ? card('Sessions', '', `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th class="num">Score</th><th class="num">Attempts</th><th>Notes</th><th></th></tr></thead><tbody>${sk.sessions.slice().reverse().map((x) => `<tr><td>${esc(fmt(x.d))}</td><td class="num">${f0(x.score)}</td><td class="num">${x.n || '–'}</td><td class="fine">${[x.ret && 'retention check', x.dual && 'with a second task'].filter(Boolean).join(' · ')}</td><td><button class="linklike" data-act="nml-ses-del" data-sk="${esc(sk.id)}" data-id="${esc(x.id)}" aria-label="Delete this session">Delete</button></td></tr>`).join('')}</tbody></table></div>
      `) : '';
    return `<div class="nml">${chips}${sum}${pl}${log}${list}${card('Add another movement', '', add)}${neural()}</div>`;
  }
  function neural() {
    return card('Getting stronger through the nervous system', '', `<ul class="bk-how">
      <li><b>Intent.</b> Trying to move a load as fast as possible, even a heavy one that moves slowly, trains the nervous system to fire muscles harder and sooner.</li>
      <li><b>Stop before you slow down a lot.</b> Ending sets at 10 to 20% speed loss gave similar or better strength and power than grinding to 40%, with less fatigue.</li>
      <li><b>Practise the lift.</b> Frequent, crisp, submaximal sets build the coordination that drives the first weeks of strength gains.</li>
      <li><b>Cross-education.</b> Training one arm or leg also makes the untrained one stronger (on average about 8 to 12%): useful when one side is injured.</li>
      <li><b>Mental practice.</b> Vividly imagining a movement improves skill, and in studies it raised strength modestly; physical practice is much stronger.</li></ul>`);
  }

  function modelTab(s) {
    const N = ensure(s), P = NX.P, k = NX.preset;
    let chart = '', note = '';
    const pts = twoState(schedule(k), P), blk = (b) => pts.filter((p) => !p.gap && p.blk === b), pct = (x) => `${f0(x * 100)}%`;
    chart = modelChart(pts);
    if (k === 'overnight') {
      const A0 = blk(0), B1 = blk(1), end = A0[A0.length - 1].x, next = B1[0].x, back = B1.findIndex((p) => p.x >= end - 0.01);
      note = `By the end of the first session the model reaches <b>${pct(end)}</b> of the target. The next day it starts at <b>${pct(next)}</b>: the fast process is gone and only the slow one held. It is back where it ended ${back < 0 ? 'later in the session' : `within <b>${back + 1}</b> tries`}. That first-tries dip is normal, which is why retention checks use your first tries of the day.`;
    } else if (k === 'savings') { const a = triesTo(pts, 0, 0.5), b = triesTo(pts, 2, 0.5); note = `Reaching half of the target took <b>${a == null ? '–' : a + 1}</b> tries the first time and <b>${b == null ? '–' : b + 1}</b> after unlearning. The movement looked gone, but the slow process still held most of it: relearning is faster (“savings”).`; }
    else if (k === 'recovery') {
      const B1 = blk(1), C2 = blk(2), reb = C2.length ? Math.max(...C2.map((p) => p.x)) : 0;
      note = `The opposite practice brought performance back to zero in <b>${B1.length}</b> tries, but only because the fast process was pulling one way and the slow one the other. With no feedback the fast one fades first, and <b>${pct(reb)}</b> of the target comes back by itself (“spontaneous recovery”). The old learning was hidden, not erased.`;
    } else { const K = keptAfter(pts); note = `Learning the opposite version straight after wiped out most of version A: the next day this model keeps <b>${f0(Math.max(0, K))}%</b> of it${K < 0 ? ' (it even pulls the wrong way)' : ''}. Leave about 6 hours, or a night’s sleep, between conflicting versions.`; }
    const fitSk = N.skills.find((x) => x.id === NX.sk && x.sessions.length >= 4) || N.skills.find((x) => x.sessions.length >= 4), F = fitSk ? fitOneRate(fitSk) : null, noFade = F && F.rho >= 0.998;
    const yours = card('Your own learning rate', fitSk ? esc(fitSk.name) : '', F ? `${kv([
      ['Learning per session', `${f0(F.beta * 100)}%`, 'Of the gap to a perfect score closed by each session'],
      ['Kept per day', noFade ? 'no fading seen yet' : `${f1(F.rho * 100)}%`, noFade ? 'Your scores haven’t dropped between sessions. Retention checks after longer gaps show how much fades.' : 'Of your level carried over to the next day'],
      ['Fit', `± ${f0(F.rmse)} points`, `From ${F.n} sessions`]
    ])}<p class="small">${noFade ? `If you keep practising, this one-rate model expects your score after 4 more sessions to be about <b>${f0(F.daily[3])}</b>.` : `If you keep practising, this one-rate model expects your score after 4 more sessions to be about <b>${f0(F.daily[3])}</b> practising daily, <b>${f0(F.every3[3])}</b> every 3 days and <b>${f0(F.weekly[3])}</b> once a week.`}</p><p class="fine">A simple model fitted to your own scores; it gets better with more sessions and retention checks.</p>` : `<p class="small">Log at least 4 practice sessions with a score in ${'<button class="linklike" data-act="nml-tab" data-t="learn">Learn a movement</button>'} and Myo fits your own learning and forgetting rates.</p>`);
    const sl = (key, label, lo, hi, st, fmtv) => `<label class="field nml-sl"><span>${label} <b class="num">${fmtv(P[key])}</b></span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${P[key]}" data-change="nml-p" data-k="${key}"></label>`;
    return `<div class="nml">${card('How the nervous system adapts', '', `<p class="small">When a movement meets a new demand (a heavier load, a new technique, a changed surface), the nervous system corrects for the error on every try. Research shows at least two processes doing this at once: a <b>fast</b> one that learns quickly and forgets within minutes to hours, and a <b>slow</b> one that learns slowly and holds for days. What you can do is the sum of both. This simulator runs the published two-state model so you can see how practice schedules change what lasts.</p>`)}
      ${card('Try a schedule', '', `<div class="seg kt-tabs" role="group" aria-label="Schedules">${Object.entries(PRESETS).map(([key, [l]]) => `<button class="${k === key ? 'on' : ''}" data-act="nml-preset" data-k="${key}" aria-pressed="${k === key}">${esc(l)}</button>`).join('')}</div>
        <p class="small">${esc(PRESETS[k][1])}</p>${chart}${legend(['What you can do (total)', 'Fast process', 'Slow process'])}<p class="fine">Dashed line: the target (none during tries without feedback). Gaps: days off (the fast process resets; the slow one fades a little each day).</p><p class="small">${note}</p>
        <details class="nml-det"><summary>Change the model</summary>${sl('bf', 'Fast learning per try', 0.05, 0.5, 0.01, (v) => v.toFixed(2))}${sl('af', 'Fast memory per try', 0.3, 0.95, 0.01, (v) => v.toFixed(2))}${sl('bs', 'Slow learning per try', 0.005, 0.1, 0.005, (v) => v.toFixed(3))}${sl('as', 'Slow memory per try', 0.95, 0.999, 0.001, (v) => v.toFixed(3))}${sl('rd', 'Slow memory per day off', 0.85, 1, 0.005, (v) => v.toFixed(3))}<button class="btn ghost sm" data-act="nml-p-reset">Back to the published values</button></details>`)}
      ${yours}</div>`;
  }

  function signalsTab(s) {
    const N = ensure(s), X = NX.sig;
    const load = card('Muscle and force recordings', 'EMG and force plates', `<p class="small">Open a recording exported from any surface EMG system or force plate as CSV or text: a time column (or a sample rate) and one column per channel. Myo works out each muscle’s activity, timing, co-contraction and fatigue, and a countermovement jump from vertical force. The file is read on this device and not uploaded.</p>
      <div class="row"><label class="field bs-file"><span>Choose a file</span><input type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" data-change="nml-file"></label><button class="btn ghost" data-act="nml-demo" data-k="emg">Muscle demo</button><button class="btn ghost" data-act="nml-demo" data-k="force">Jump demo</button></div>`);
    let body = '';
    if (X) {
      if (X.error) body = card('Couldn’t read the file', '', `<p class="small">${esc(X.error)}</p>`);
      else {
        const cfg = `<div class="nml-cfg">${X.ch.map((c) => `<label class="field"><span>${esc(c.name)}</span><select data-change="nml-kind" data-i="${c.i}"><option value="emg" ${c.kind === 'emg' ? 'selected' : ''}>Muscle (EMG)</option><option value="force" ${c.kind === 'force' ? 'selected' : ''}>Vertical force</option><option value="skip" ${c.kind === 'skip' ? 'selected' : ''}>Leave out</option></select></label>`).join('')}
          <label class="field"><span>Sample rate (Hz)</span><input type="number" min="10" max="20000" step="1" value="${X.I.fs ? Math.round(X.I.fs) : ''}" data-change="nml-fs" inputmode="numeric"></label>
          ${X.ch.some((c) => c.kind === 'force') ? `<label class="field"><span>Force units</span><select data-change="nml-unit"><option value="N" ${X.unit !== 'kg' ? 'selected' : ''}>Newtons</option><option value="kg" ${X.unit === 'kg' ? 'selected' : ''}>Kilograms</option></select></label>` : ''}</div>`;
        const E = X.res.filter((r) => r.ok && r.kind === 'emg'), Fo = X.res.filter((r) => r.ok && r.kind === 'force'), bad = X.res.filter((r) => !r.ok);
        const emgCard = E.length ? card('Muscle activity', `${E.length} channel${E.length === 1 ? '' : 's'}`, `${traceChart(E.slice(0, 3).map((e) => e.trace), E.slice(0, 3).map((e) => e.name), [], 100, '% of peak')}${legend(E.slice(0, 3).map((e) => e.name))}
          <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Muscle</th><th class="num">Bursts</th><th class="num">First onset</th><th class="num">Active level</th><th class="num">Fatigue sign</th></tr></thead><tbody>${E.map((e) => `<tr><td>${esc(e.name)}${e.envOnly ? ' <span class="fine">already an envelope</span>' : ''}</td><td class="num">${e.bursts.length}</td><td class="num">${e.onset == null ? '–' : `${f2(e.onset)} s`}</td><td class="num">${f0(e.activePct)}% of peak</td><td class="num">${e.change == null ? '–' : `${e.change >= 0 ? '+' : ''}${f0(e.change)}%`}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Fatigue sign: the change in median frequency across the active bursts. A fall of more than about 8 to 10% during repeated efforts is the classic sign of muscle fatigue (the signal shifts to slower waves). Levels are % of each channel’s own peak in this file; for comparisons between days, record a maximal effort the same way.</p>
          ${X.cc && X.cc.length ? `<h3 class="nml-h3">Timing overlap</h3><ul class="nml-lifts">${X.cc.map(([a, b, v]) => `<li><span class="nml-sig-n"><b>${esc(a)} and ${esc(b)}</b><span class="fine">Co-contraction index</span></span><b class="num">${f0(v)}%</b></li>`).join('')}</ul><p class="fine">How much two muscles’ activity overlaps in time, each scaled to its own peak (0 = never on together, 100 = identical timing). It shows timing, not how hard each works: for that, record a maximal effort for each muscle. Opposing muscles overlap more when a movement is new, fast or unstable, and less as it becomes skilled.</p>` : ''}
          ${X.sides && X.sides.length ? `<h3 class="nml-h3">Left and right</h3><ul class="nml-lifts">${X.sides.map(([k, d]) => `<li><span class="nml-sig-n"><b>${esc(k)}</b><span class="fine">${d >= 0 ? 'Left' : 'Right'} works ${f0(Math.abs(d))}% harder</span></span>${pill(Math.abs(d) <= 10 ? 'good' : Math.abs(d) <= 20 ? 'muted' : 'warn', Math.abs(d) <= 10 ? 'Balanced' : Math.abs(d) <= 20 ? 'Some difference' : 'Large difference')}</li>`).join('')}</ul><p class="fine">Compares the active level of matching channels. Electrode placement changes EMG amplitude a lot, so confirm a difference with strength or jump tests before acting on it.</p>` : ''}`) : '';
        const forceCard = Fo.map((F) => card('Countermovement jump', esc(F.name), `${traceChart([F.trace], ['Force, multiples of body weight'], [[F.on / F.step, 'start'], [F.to / F.step, 'take-off']].concat(F.land ? [[F.land / F.step, 'landing']] : []), Math.max(2, ...F.trace) * 1.05, '× body weight')}
          ${kv([
            ['Jump height', `${f1(F.hImp * 100)} cm`, `From take-off speed ${f2(F.vto)} m/s (impulse)${F.hFt ? `; flight time ${Math.round(F.ft * 1000)} ms gives ${f1(F.hFt * 100)} cm` : ''}`],
            ['Body weight', `${f1(F.mass)} kg`, 'From the steadiest second of standing'],
            ['Peak force', `${f2(F.pkFrel)} × body weight`, `${f0(F.pkF)} N`],
            ['Peak power', `${f1(F.pkP)} W/kg`, ''],
            ['Time to take-off', `${Math.round(F.ttt * 1000)} ms`, `Countermovement depth ${f0(F.depth * 100)} cm`],
            ['Modified RSI', f2(F.mrsi), 'Jump height ÷ time to take-off: higher means a quicker, springier jump. A drop against your usual is a sign of neuromuscular fatigue.'],
            F.landRel ? ['Landing', `${f1(F.landRel)} × body weight`, 'Peak force in the first half-second after landing'] : null
          ])}`)).join('');
        body = card(esc(X.name), `${X.T.rows.toLocaleString('en-GB')} rows${X.I.fs ? ` · ${Math.round(X.I.fs)} Hz` : ''}`, `${cfg}${X.why ? `<p class="small">${esc(X.why)}</p>` : ''}${bad.map((b) => `<p class="small">${esc(b.name || 'A channel')}: ${esc(b.why)}</p>`).join('')}${E.length || Fo.length ? `<div class="row"><button class="btn" data-act="nml-sig-save">Save summary</button></div>` : ''}`) + emgCard + forceCard;
      }
    }
    const saved = N.signals.length ? card('Saved summaries', `${N.signals.length}`, `<ul class="nml-lifts">${N.signals.slice(-10).reverse().map((x) => `<li><span class="nml-sig-n"><b>${esc(x.name)}</b><span class="fine">${esc(fmt(x.d))} · ${esc(x.text)}</span></span><button class="linklike" data-act="nml-sig-del" data-id="${esc(x.id)}" aria-label="Delete this summary">Delete</button></li>`).join('')}</ul>`) : '';
    return `<div class="nml">${load}${body}${saved}</div>`;
  }

  function senseTab(s) {
    const N = ensure(s), F = (s.fn && s.fn.tests) || [], vt = s.vitals || {}, has = (b) => (b ? '<span class="nml-have" title="You have data here">●</span>' : '');
    const chipOk = chipOn();
    const L = [
      ['Brain: plan and choose', 'The motor cortex plans; the basal ganglia pick and reward; the cerebellum predicts and corrects errors.', [['bci', 'Brain signals (EEG) in BCI lab'], ['function', 'Reaction time and tapping'], ['neuro', 'Brain chemistry model']], F.some((x) => x.t === 'rt' || x.t === 'tap'), 'The ear dock is designed for ear EEG: sleep stages and drowsiness. Detailed brain signals stay with headsets in BCI lab.'],
      ['Spinal cord and nerves: send and reflex', 'Motor neurons carry the command; reflexes act in milliseconds without the brain.', [['motion', 'Drop jump and reactive strength'], ['function', 'Balance']], ((s.motion && s.motion.log) || []).length > 0, 'Not planned.'],
      ['Muscles: switch on', 'Motor units are recruited and fire faster as force rises; opposing muscles brake.', [['__signals', 'EMG files on this page'], ['bci', 'EMG through BCI lab hardware']], N.signals.length > 0, 'Designed for: surface muscle activity (EMG) from the limb dock.'],
      ['Force and power', 'What the muscles produce: force, rate of force development, power.', [['__signals', 'Force-plate files on this page'], ['motion', 'Jump height from video'], ['bodycheck', 'Grip strength']], ((s.motion && s.motion.log) || []).some((x) => x.test === 'cmj'), 'Not planned.'],
      ['Movement', 'The result: path, speed, range, timing and smoothness.', [['__capture', 'Phone motion sensors on this page'], ['ar', 'Camera form check (AR-Vision)'], ['motion', 'Camera motion lab'], ['bodyscan', '3D body shape']], N.sets.length > 0, 'Designed for: a motion sensor in the core for all-day activity and movement context.'],
      ['Senses: feed back', 'Muscle and joint sense, balance organs, vision and touch tell the brain what happened.', [['function', 'Single-leg balance'], ['senses', 'Vision and hearing checks']], F.some((x) => x.t === 'bal'), 'Not planned.'],
      ['Body state: ready or not', 'Sleep, the autonomic nervous system and fuel decide how well all of the above works today.', [['wearables', 'HRV, resting pulse, sleep'], ['stream', 'Live sensors'], ['record', 'Blood tests']], !!(num(vt.hrv) || num(vt.sleepH)), 'Designed for: heart rhythm (ECG) and HRV from the chest dock, skin temperature and bio-impedance.']
    ];
    const link = ([r, t]) => (r === '__signals' ? `<button class="linklike" data-act="nml-tab" data-t="signals">${esc(t)}</button>` : r === '__capture' ? `<button class="linklike" data-act="nml-tab" data-t="capture">${esc(t)}</button>` : OS.views[r] && !(OS.OMITTED || []).includes(r) ? `<a class="linklike" href="#${r}">${esc(t)}</a>` : '');
    const chain = card('The movement loop, and what Myo reads at each link', '', `<ol class="nml-chain">${L.map(([t, d, links, have, imp]) => `<li><div class="nml-chain-h"><b>${esc(t)}</b>${has(have)}</div><p class="small">${esc(d)}</p><p class="nml-chain-l">${links.map(link).filter(Boolean).join(' · ')}</p>${chipOk ? `<p class="fine">Myo Chip: ${esc(imp)}</p>` : ''}</li>`).join('')}</ol><p class="fine">● you already have data at this link. The loop runs both ways: every movement sends information back up, and that error signal is what the nervous system learns from.</p>`);
    const chip = chipOk ? card('The Myo Chip', 'Needle-free concept · in design', `<p class="small">The Myo Chip is a core product Myo is designing: one small sealed chip, about the size of a coin, that clicks into soft docks on the skin of the chest, behind the ear, on a limb and on the belly, and feeds this lab and the rest of Myo. Nothing goes under the skin: no needle, insertion or injection. For movement and the nervous system, the limb dock is designed for surface muscle activity (EMG) and motion, the chest dock for heart rhythm (ECG) and HRV, and the ear dock for sleep and drowsiness from ear EEG.</p>
      <ul class="bk-how"><li><b>Sensing only.</b> It reads; it never stimulates nerves or muscles and never delivers anything.</li><li><b>Not available.</b> It is a design, not a product. It is a concept. Each signal would have to be checked against a reference device before Myo shows it as a measurement.</li><li><b>Your data.</b> In the design, raw signals stay on the chip and in your app; Myo’s servers hold only the daily summaries you choose to sync, which you can download or delete.</li></ul>
      <p class="row"><a class="btn ghost sm" href="#chip">${icon('chip', 14)} See the Myo Chip design</a></p>`) : '';
    return `<div class="nml">${chain}${chip}</div>`;
  }

  const SRC = [
    ['Fitts PM, Posner MI. Human Performance. 1967', 'https://openlibrary.org/search?q=Fitts+Posner+Human+Performance'],
    ['Smith MA, Ghazizadeh A, Shadmehr R. Interacting adaptive processes with different timescales underlie short-term motor learning. PLoS Biol 2006', 'Smith Ghazizadeh Shadmehr interacting adaptive processes different timescales 2006'],
    ['Brashers-Krug T, Shadmehr R, Bizzi E. Consolidation in human motor memory. Nature 1996', 'Brashers-Krug Shadmehr Bizzi consolidation human motor memory 1996'],
    ['Walker MP et al. Practice with sleep makes perfect: sleep-dependent motor skill learning. Neuron 2002', 'Walker practice with sleep makes perfect sleep-dependent motor skill learning'],
    ['Heathcote A, Brown S, Mewhort DJ. The power law repealed: the case for an exponential law of practice. Psychon Bull Rev 2000', 'Heathcote power law repealed exponential law of practice'],
    ['Shea JB, Morgan RL. Contextual interference effects on the acquisition, retention, and transfer of a motor skill. J Exp Psychol 1979', 'Shea Morgan contextual interference acquisition retention transfer motor skill'],
    ['Winstein CJ, Schmidt RA. Reduced frequency of knowledge of results enhances motor skill learning. J Exp Psychol Learn Mem Cogn 1990', 'Winstein Schmidt reduced frequency knowledge of results motor skill learning'],
    ['Guadagnoli MA, Lee TD. Challenge point: a framework for conceptualizing the effects of various practice conditions in motor learning. J Mot Behav 2004', 'Guadagnoli Lee challenge point framework motor learning'],
    ['Wulf G. Attentional focus and motor learning: a review of 15 years. Int Rev Sport Exerc Psychol 2013', 'https://doi.org/10.1080/1750984X.2012.723728'],
    ['Branscheidt M et al. Fatigue induces long-lasting detrimental changes in motor-skill learning. eLife 2019', 'Branscheidt fatigue induces long-lasting detrimental changes motor-skill learning'],
    ['Driskell JE, Copper C, Moran A. Does mental practice enhance performance? J Appl Psychol 1994', 'https://doi.org/10.1037/0021-9010.79.4.481'],
    ['Moritani T, deVries HA. Neural factors versus hypertrophy in the time course of muscle strength gain. Am J Phys Med 1979', 'Moritani deVries neural factors versus hypertrophy time course muscle strength gain'],
    ['Carroll TJ, Riek S, Carson RG. Neural adaptations to resistance training: implications for movement control. Sports Med 2001', 'Carroll Riek Carson neural adaptations resistance training movement control'],
    ['Manca A et al. Cross-education of muscular strength following unilateral resistance training: a meta-analysis. Eur J Appl Physiol 2017', 'Manca cross-education muscular strength unilateral resistance training meta-analysis'],
    ['Ranganathan VK et al. From mental power to muscle power: gaining strength by using the mind. Neuropsychologia 2004', 'Ranganathan from mental power to muscle power gaining strength using the mind'],
    ['González-Badillo JJ, Sánchez-Medina L. Movement velocity as a measure of loading intensity in resistance training. Int J Sports Med 2010', 'Gonzalez-Badillo Sanchez-Medina movement velocity measure of loading intensity'],
    ['Sánchez-Medina L, González-Badillo JJ. Velocity loss as an indicator of neuromuscular fatigue during resistance training. Med Sci Sports Exerc 2011', 'Sanchez-Medina velocity loss indicator neuromuscular fatigue resistance training'],
    ['Pareja-Blanco F et al. Effects of velocity loss during resistance training on athletic performance, strength gains and muscle adaptations. Scand J Med Sci Sports 2017', 'Pareja-Blanco effects of velocity loss during resistance training athletic performance strength gains'],
    ['Balasubramanian S et al. On the analysis of movement smoothness. J Neuroeng Rehabil 2015', 'Balasubramanian analysis of movement smoothness 2015'],
    ['Claudino JG et al. The countermovement jump to monitor neuromuscular status: a meta-analysis. J Sci Med Sport 2017', 'Claudino countermovement jump monitor neuromuscular status meta-analysis'],
    ['Linthorne NP. Analysis of standing vertical jumps using a force platform. Am J Phys 2001', 'https://doi.org/10.1119/1.1396887'],
    ['Owen NJ et al. Development of a criterion method to determine peak mechanical power output in a countermovement jump. J Strength Cond Res 2014', 'Owen criterion method peak mechanical power output countermovement jump'],
    ['Ebben WP, Petushek EJ. Using the reactive strength index modified to evaluate plyometric performance. J Strength Cond Res 2010', 'Ebben Petushek reactive strength index modified plyometric performance'],
    ['Hermens HJ et al. Development of recommendations for SEMG sensors and sensor placement procedures (SENIAM). J Electromyogr Kinesiol 2000', 'Hermens development of recommendations SEMG sensors sensor placement procedures'],
    ['Hodges PW, Bui BH. A comparison of computer-based methods for the determination of onset of muscle contraction using electromyography. Electroencephalogr Clin Neurophysiol 1996', 'Hodges Bui comparison computer-based methods onset muscle contraction electromyography'],
    ['Falconer K, Winter DA. Quantitative assessment of co-contraction at the ankle joint in walking. Electromyogr Clin Neurophysiol 1985', 'Falconer Winter quantitative assessment co-contraction ankle joint walking'],
    ['De Luca CJ. The use of surface electromyography in biomechanics. J Appl Biomech 1997', 'https://doi.org/10.1123/jab.13.2.135']
  ];
  const srcLink = (x) => (/^https:/.test(x[1]) ? x[1] : `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(x[1])}`);
  function how() {
    return `<div class="nml">${card('How it works', '', `<ul class="bk-how">
      <li><b>Your nervous system today.</b> Finger tapping and reaction time (Human function), jump height (Motion lab), bar speed (Capture), HRV and sleep (wearables), each against your own median of the last 10. Near your usual counts as ready; 5 to 10% worse as a little low; more than 10% as well below (15% for HRV). Two or more signs together give the day’s advice.</li>
      <li><b>Capture.</b> The phone’s accelerometer and gyroscope at their own rate, resampled to 50 Hz. Gravity is separated from movement, and the movement is measured along gravity (or along its main direction for horizontal work). Turning points split the set into reps; each phase is integrated from zero speed to zero speed, so drift can’t build up. Speed loss is the fastest of the first three reps against the last. Speed zones are the common zones for barbell lifts; your own load-speed profile is more exact.</li>
      <li><b>Stages of learning.</b> Fitts and Posner’s three stages, read from your last three scores and whether you can do the movement with a second task. Learning curve: an exponential law of practice fitted to your scores.</li>
      <li><b>Adaptation model.</b> Smith, Ghazizadeh and Shadmehr’s two-state model: on each try both processes learn from the error and keep a share of what they had (fast: 0.21 and 0.59; slow: 0.02 and 0.992). Between days the fast process resets and the slow one keeps 97% a day: a simplification for showing schedules, not a fitted model of you. The model explains savings, spontaneous recovery and interference; it does not by itself explain why spreading practice over days helps, which comes mostly from consolidation during sleep. Your own rates come from a one-rate model fitted to your scores.</li>
      <li><b>Muscle (EMG).</b> Band-pass 20 to 450 Hz, full-wave RMS over 100 ms, onset at 3 standard deviations above the quietest half-second, bursts of at least 100 ms, median frequency of each burst’s middle half-second, co-contraction by Falconer and Winter’s index. Follow SENIAM for electrode placement.</li>
      <li><b>Force.</b> Body weight from the steadiest second of standing; movement starts when force leaves body weight by more than 5 standard deviations; take-off below 20 N. Speed by impulse and momentum, height from take-off speed, cross-checked with flight time.</li>
      ${chipOn() ? '<li><b>The Myo Chip.</b> A needle-free, skin-worn core Myo product, in design. It is not available, it senses only, and it never stimulates.</li>' : ''}
      <li><b>Not a diagnosis.</b> Training estimates. Pain, numbness, weakness on one side, or a sudden change in coordination need a clinician, and sudden ones need urgent care.</li></ul>`)}
      ${card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map((x) => `<li><a href="${esc(srcLink(x))}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}</div>`;
  }

  /* ── motion capture runtime ── */
  const A = {};
  const ac = () => { try { return A.ctx || (A.ctx = new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } };
  function tone(f, ms) { const c = ac(); if (!c) return; try { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + ms / 1000); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + ms / 1000 + 0.02); } catch { /* no sound */ } }
  async function lock() { try { if (navigator.wakeLock) A.wl = await navigator.wakeLock.request('screen'); } catch { A.wl = null; } }
  function unlock() { try { if (A.wl) A.wl.release(); } catch { /* released */ } A.wl = null; }
  function stopCap() {
    const C = NX.cap; if (!C) return;
    if (C.onm) window.removeEventListener('devicemotion', C.onm);
    [C.timer, C.liveT, C.noT, C.maxT].forEach((t) => t && clearTimeout(t)); if (C.liveT) clearInterval(C.liveT);
    C.onm = null; C.timer = C.liveT = C.noT = C.maxT = null; unlock();
  }
  function finishCap() {
    const C = NX.cap; if (!C) return; stopCap();
    C.res = analyse(C.S, C.src); C.phase = 'done'; tone(1320, 180); OS.render();
  }
  function beginRec() {
    const C = NX.cap; if (!C) return;
    C.phase = 'rec'; C.S = []; C.t0 = performance.now(); C.seen = false;
    C.onm = (e) => { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; C.seen = true; const l = e.acceleration, r = e.rotationRate; C.S.push({ t: performance.now(), ax: g.x, ay: g.y, az: g.z, lx: l && l.x != null ? l.x : null, ly: l && l.y != null ? l.y : null, lz: l && l.z != null ? l.z : null, gx: r && r.alpha != null ? r.alpha : null, gy: r && r.beta != null ? r.beta : null, gz: r && r.gamma != null ? r.gamma : null }); };
    window.addEventListener('devicemotion', C.onm);
    C.noT = setTimeout(() => { if (NX.cap === C && !C.seen) { stopCap(); C.phase = 'done'; C.res = { ok: false, why: 'No motion data arrived: this device has no motion sensors, or the browser blocks them. Try the demo set, or open Myo on your phone.' }; OS.render(); } }, 2500);
    C.maxT = setTimeout(() => { if (NX.cap === C && C.phase === 'rec') finishCap(); }, 90000);
    C.liveT = setInterval(() => {
      if (NX.cap !== C || C.phase !== 'rec') return;
      const t = (performance.now() - C.t0) / 1000, el = document.getElementById('nml-reps'), tl = document.getElementById('nml-live-t');
      let n = 0; if (C.S.length > 150) { const R = analyse(C.S, 'phone'); n = R.ok ? R.n : 0; }
      if (el) el.textContent = String(n); if (tl) tl.textContent = `rep${n === 1 ? '' : 's'} · ${Math.round(t)} s`;
    }, 700);
    tone(1320, 220); OS.render();
  }
  function countdown() {
    const C = NX.cap; if (!C) return;
    if (C.count <= 0) { beginRec(); return; }
    tone(880, 120); OS.render(); C.timer = setTimeout(() => { if (NX.cap !== C) return; C.count--; countdown(); }, 1000);
  }

  /* ── page ── */
  OS.register('neuromotor', {
    title: 'Neuromotor lab', icon: 'neural',
    render(s) {
      ensure(s);
      const body = { today: () => todayTab(s), capture: () => captureTab(s), learn: () => learnTab(s), model: () => modelTab(s), signals: () => signalsTab(s), sense: () => senseTab(s), how }[NX.tab] || (() => todayTab(s));
      return `${OS.ui.head('Nervous system and movement', 'Neuromotor lab', 'How your nervous system learns, controls and adapts movement: measured from your phone, wearables and recordings, modelled from the research, and turned into how to practise and train.')}
        <div class="seg kt-tabs" role="group" aria-label="Neuromotor lab">${TABS.map(([k, l]) => `<button class="${NX.tab === k ? 'on' : ''}" data-act="nml-tab" data-t="${k}" aria-pressed="${NX.tab === k}">${k === 'sense' && !chipOn() ? 'Sensing' : l}</button>`).join('')}</div>
        ${body()}`;
    },
    mount() {
      return () => { if (location.hash !== '#neuromotor' && NX.cap && (NX.cap.phase === 'rec' || NX.cap.phase === 'count')) { stopCap(); NX.cap = null; } };
    }
  });

  /* ── actions ── */
  OS.act('nml-tab', (el) => { NX.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.change('nml-cap-name', (el) => { NX.capName = String(el.value || '').trim().slice(0, 60); });
  OS.act('nml-cap-go', () => {
    const start = () => { stopCap(); NX.cap = { phase: 'count', count: 3, src: 'phone', S: [] }; lock(); countdown(); };
    ac();
    if (typeof DeviceMotionEvent === 'undefined') { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'This browser has no motion sensors. Open Myo on your phone, or try the demo set.' } }; OS.render(); return; }
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission().then((p) => { if (p === 'granted') start(); else { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'Motion access wasn’t allowed. Allow it when asked, or in Settings → Safari → Motion & Orientation Access.' } }; OS.render(); } })
        .catch(() => { NX.cap = { phase: 'done', src: 'phone', res: { ok: false, why: 'Motion access couldn’t be requested here.' } }; OS.render(); });
    } else start();
  });
  OS.act('nml-cap-stop', () => finishCap());
  OS.act('nml-cap-cancel', () => { stopCap(); NX.cap = null; OS.render(); });
  OS.act('nml-cap-clear', () => { stopCap(); NX.cap = null; OS.render(); });
  OS.act('nml-cap-demo', () => { stopCap(); NX.cap = { phase: 'done', src: 'demo', S: [], res: analyse(demoSamples(Math.floor(Math.random() * 1000) + 1), 'demo') }; OS.render(); });
  OS.act('nml-cap-save', () => {
    const C = NX.cap; if (!C || !C.res || !C.res.ok) return;
    const rec = setRecord(C.res, NX.capName || '', dayKey(), C.src);
    NX.cap = null;   // cleared first: the update below re-renders the page
    OS.update((s) => { const N = ensure(s); N.sets.push(rec); N.sets = N.sets.slice(-200); }, { keepSample: true });
    if (OS.logEvent && C.src !== 'demo') OS.logEvent('training', `${rec.name}: ${rec.n} reps captured`, `${f2(rec.mcv)} m/s average${rec.vloss == null ? '' : ` · ${rec.vloss}% speed loss`}`, { route: 'neuromotor' });
    OS.toast('Set saved.');
  });
  OS.act('nml-set-del', (el) => { OS.update((s) => { const N = ensure(s); N.sets = N.sets.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Set deleted.'); });
  OS.act('nml-sk-add', (f) => {
    const name = String(f.elements.name.value || '').trim().slice(0, 60); if (!name) return;
    const id = uid(); NX.sk = id;   // set first: the update below re-renders the page with the new skill open
    OS.update((s) => { ensure(s).skills.push({ id, name, kind: f.elements.kind.value === 'open' ? 'open' : 'closed', start: dayKey(), sessions: [] }); }, { keepSample: true });
    OS.toast(`${name} added.`);
  });
  OS.act('nml-sk-pick', (el) => { NX.sk = el.dataset.id; OS.render(); });
  OS.act('nml-sk-del', (el) => {
    const s0 = OS.state, sk = ensure(s0).skills.find((x) => x.id === el.dataset.id); if (!sk) return;
    if (!window.confirm(`Delete ${sk.name} and its ${sk.sessions.length} session${sk.sessions.length === 1 ? '' : 's'}?`)) return;
    OS.update((s) => { const N = ensure(s); N.skills = N.skills.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); NX.sk = null; OS.toast('Deleted.');
  });
  OS.act('nml-ses-add', (f) => {
    const E = f.elements, score = num(E.score.value), d = /^\d{4}-\d{2}-\d{2}$/.test(E.d.value) ? E.d.value : dayKey(), n = num(E.n.value);
    if (score == null || score < 0 || score > 100) { OS.toast('Type a score from 0 to 100.'); return; }
    OS.update((s) => {
      const sk = ensure(s).skills.find((x) => x.id === E.id.value); if (!sk) return;
      sk.sessions.push({ id: uid(), d, n: n && n > 0 ? Math.round(n) : null, score: Math.round(score), dual: !!E.dual.checked, ret: !!E.ret.checked });
      sk.sessions.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)); sk.sessions = sk.sessions.slice(-300);
    }, { keepSample: true });
    OS.toast('Session saved.');
  });
  OS.act('nml-ses-del', (el) => { OS.update((s) => { const sk = ensure(s).skills.find((x) => x.id === el.dataset.sk); if (sk) sk.sessions = sk.sessions.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Session deleted.'); });
  OS.act('nml-preset', (el) => { NX.preset = el.dataset.k; OS.render(); });
  OS.change('nml-p', (el) => { const v = parseFloat(el.value); if (Number.isFinite(v)) NX.P[el.dataset.k] = v; OS.render(); });
  OS.act('nml-p-reset', () => { NX.P = { af: 0.59, bf: 0.21, as: 0.992, bs: 0.02, rd: 0.97 }; OS.render(); });
  function setSig(src) { try { NX.sig = runSignals(src); } catch (e) { NX.sig = { error: 'Myo couldn’t analyse this file.' }; } OS.render(); }
  OS.change('nml-file', (el) => {
    const file = el.files && el.files[0]; if (!file) return;
    if (file.size > 60 * 1024 * 1024) { NX.sig = { error: 'The file is over 60 MB. Export a shorter section.' }; OS.render(); return; }
    const rd = new FileReader();
    rd.onload = () => { const T = parseTable(rd.result); if (!T.ok) { NX.sig = { error: T.why }; OS.render(); return; } setSig({ name: file.name, T, rows: T.rows, kinds: {}, unit: 'N' }); };
    rd.onerror = () => { NX.sig = { error: 'The file couldn’t be read.' }; OS.render(); };
    rd.readAsText(file);
  });
  OS.act('nml-demo', (el) => { const D = el.dataset.k === 'force' ? demoForce() : demoEmg(); setSig({ name: D.name, T: D.T, rows: D.T.rows, kinds: {}, unit: 'N', demo: true }); });
  OS.change('nml-kind', (el) => { const X = NX.sig; if (!X || !X.T) return; X.kinds = { ...(X.kinds || {}), [el.dataset.i]: el.value }; setSig(X); });
  OS.change('nml-fs', (el) => { const X = NX.sig; if (!X || !X.T) return; const v = num(el.value); X.fsOverride = v && v >= 10 && v <= 20000 ? v : null; setSig(X); });
  OS.change('nml-unit', (el) => { const X = NX.sig; if (!X || !X.T) return; X.unit = el.value === 'kg' ? 'kg' : 'N'; setSig(X); });
  OS.act('nml-sig-save', () => {
    const X = NX.sig; if (!X || !X.res) return;
    const E = X.res.filter((r) => r.ok && r.kind === 'emg'), Fo = X.res.filter((r) => r.ok && r.kind === 'force');
    const text = [E.length && `${E.length} muscle${E.length === 1 ? '' : 's'}${E.some((e) => e.change != null) ? `, fatigue sign ${E.filter((e) => e.change != null).map((e) => `${f0(e.change)}%`).join(' / ')}` : ''}`, ...Fo.map((F) => `jump ${f1(F.hImp * 100)} cm, mRSI ${f2(F.mrsi)}, peak ${f2(F.pkFrel)} × BW`)].filter(Boolean).join(' · ');
    OS.update((s) => { const N = ensure(s); N.signals.push({ id: uid(), d: dayKey(), name: X.name.slice(0, 80), text, demo: !!X.demo, jump: Fo[0] ? r2(Fo[0].hImp) : null, mrsi: Fo[0] ? r2(Fo[0].mrsi) : null }); N.signals = N.signals.slice(-100); }, { keepSample: true });
    OS.toast('Summary saved.');
  });
  OS.act('nml-sig-del', (el) => { OS.update((s) => { const N = ensure(s); N.signals = N.signals.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Deleted.'); });

  OS.neuromotor = {
    ensure, record: setRecord,   // Lift coach (js/liftcoach.js) saves its sets in the same place
    analyse, demoSamples, readiness, liftPhases, stage, fitCurve, retention, plan, twoState, schedule, keptAfter, triesTo, fitOneRate,
    parseTable, inspect, emg: emgAnalyse, coContraction, cmj: cmjForce, demoEmg, demoForce, runSignals, state: NX,
    // read-only views for the engines (Insights, Optimize, the learning model, Myo AI); demo data never counts.
    // Jump height in cm from force-plate files on this page and countermovement jumps in Motion lab, oldest first.
    jumps(s) {
      const N = s.neuromotor || {}, out = [];
      (N.signals || []).forEach((x) => { if (x && !x.demo && x.d && num(x.jump) && x.jump > 0) out.push({ d: x.d, v: r2(x.jump * 100), src: 'force file' }); });
      ((s.motion && s.motion.log) || []).forEach((l) => { if (l && l.test === 'cmj' && l.src !== 'demo' && l.d && l.data && l.data.best && num(l.data.best.h)) out.push({ d: String(l.d).slice(0, 10), v: r2(l.data.best.h * 100), src: 'Motion lab' }); });
      return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    },
    // the best bar speed of each captured set, for the lift captured most often (speeds of different lifts don't compare)
    barSpeeds(s) {
      const sets = ((s.neuromotor && s.neuromotor.sets) || []).filter((x) => x && x.src !== 'demo' && x.d && num(x.best)), n = {};
      sets.forEach((x) => { n[x.name] = (n[x.name] || 0) + 1; });
      const name = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      return name ? { name, list: sets.filter((x) => x.name === name).map((x) => ({ d: x.d, v: +x.best })).sort((a, b) => (a.d < b.d ? -1 : 1)) } : null;
    },
    status(s) {
      const RD = readiness(s), N = ensure(s);
      if (RD.state) return [`${STATE[RD.state][1]} · ${RD.n} sign${RD.n === 1 ? '' : 's'} today`, RD.state === 'go' ? 'good' : 'warn'];
      return N.skills.length ? [`Learning ${N.skills.map((k) => k.name).slice(0, 2).join(', ')}`, 'muted'] : ['Capture a set or track a skill', 'muted'];
    }
  };
})();
