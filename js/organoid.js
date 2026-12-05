/* ═══ MYO — ORGANOID ENGINE + BIOCOMPUTE API (OS.biocompute) ═══
   Engine  · a simulated brain organoid on an 8-electrode array: 160 Izhikevich neurons (80% excitatory), placed in a
             disc, wired by distance with 1–4 ms delays, short-term synaptic depression (so network bursts start and
             stop the way they do in cultures), and reward-modulated plasticity (STDP eligibility traces turned into
             weight changes only when simulated dopamine is present, after Izhikevich 2007). Spikes near an electrode
             are detected on it; charge-balanced biphasic current pulses excite neurons near the stimulated electrode.
             Time runs in 1 ms steps; raw traces are synthesised at 30 kHz only when a page asks for them.
   Array   · four organoids of different culture age; older ones need more current to respond, as reported for
             living organoids. Every number here comes from the model, never from living tissue.
   API     · OS.biocompute: devices(), open() → session (info, stimulate, reward, record, trace, run, on/off, close),
             registerAdapter() for in-vitro lab platforms only. See the page's "Biocompute API" tab.
   Boundaries: stimulation reaches simulated neurons only. Myo drives no stimulator, and adapters for anything
   attached to a person are refused. Not affiliated with any biocomputing company. */
(function (root) {
  'use strict';

  /* ── seeded randomness ── */
  function rng(seed) {
    let a = seed >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let spare = null;
    r.gauss = () => { if (spare != null) { const s = spare; spare = null; return s; } let u = 0, v = 0; while (u === 0) u = r(); v = r(); const m = Math.sqrt(-2 * Math.log(u)); spare = m * Math.sin(2 * Math.PI * v); return m * Math.cos(2 * Math.PI * v); };
    return r;
  }

  /* ── the array: four simulated organoids ── */
  const ORGS = [
    { id: 1, name: 'Organoid 1', day: 24, wE: 1.04, stim: 1.3, amp50: 2.5, seed: 101 },
    { id: 2, name: 'Organoid 2', day: 47, wE: 1.0, stim: 1.0, amp50: 3.5, seed: 202 },
    { id: 3, name: 'Organoid 3', day: 71, wE: 0.97, stim: 0.78, amp50: 4.5, seed: 303 },
    { id: 4, name: 'Organoid 4', day: 96, wE: 0.94, stim: 0.6, amp50: 7, seed: 404 }
  ];
  const N = 160, NE = 128, NEL = 8, FS = 30000;
  let WE = 3.3, STIM = 34, LR = 0.01;
  const LIMITS = { amp: [0.5, 15], phase: [50, 500], charge: 4, pulses: [1, 50], freq: [1, 50], window: [50, 1000], record: [10, 60000], trace: [5, 500] };
  // charge per phase in nC = µA × µs / 1000; 15 µA × 266 µs ≈ 4 nC

  function build(org) {
    const R = rng(org.seed);
    const nx = new Float32Array(N), ny = new Float32Array(N);
    for (let i = 0; i < N; i++) { let x, y; do { x = R() * 2 - 1; y = R() * 2 - 1; } while (x * x + y * y > 1); nx[i] = x; ny[i] = y; }
    const ex = [], ey = [];
    for (let e = 0; e < NEL; e++) { const a = (e / NEL) * 2 * Math.PI - Math.PI / 2; ex.push(0.58 * Math.cos(a)); ey.push(0.58 * Math.sin(a)); }
    // Izhikevich parameters: regular-spiking excitatory, fast-spiking inhibitory (2003)
    const A = new Float32Array(N), B = new Float32Array(N), C = new Float32Array(N), D = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r = R();
      if (i < NE) { A[i] = 0.02; B[i] = 0.2; C[i] = -65 + 15 * r * r; D[i] = 8 - 6 * r * r; } else { A[i] = 0.02 + 0.08 * r; B[i] = 0.25 - 0.05 * r; C[i] = -65; D[i] = 2; }
    }
    // synapses by distance
    const pre = [], post = [], w = [], del = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      if (i === j) continue;
      const d = Math.hypot(nx[i] - nx[j], ny[i] - ny[j]), p = (i < NE ? 0.32 : 0.5) * Math.exp(-d / 0.55);
      if (R() < p) { pre.push(i); post.push(j); w.push(i < NE ? (2 + 3 * R()) * WE * org.wE : -(5 + 4 * R())); del.push(1 + Math.min(3, Math.floor(d * 2.2))); }
    }
    const S = pre.length;
    const syn = { pre: Int32Array.from(pre), post: Int32Array.from(post), w: Float32Array.from(w), w0: Float32Array.from(w), del: Int8Array.from(del), c: new Float32Array(S) };
    const out = Array.from({ length: N }, () => []), inc = Array.from({ length: N }, () => []);
    for (let s = 0; s < S; s++) { out[syn.pre[s]].push(s); if (syn.pre[s] < NE) inc[syn.post[s]].push(s); }
    syn.out = out.map((a) => Int32Array.from(a)); syn.inc = inc.map((a) => Int32Array.from(a));
    // what each electrode sees and stimulates
    const det = Array.from({ length: N }, () => []), cpl = Array.from({ length: NEL }, () => new Float32Array(N));
    for (let i = 0; i < N; i++) for (let e = 0; e < NEL; e++) {
      const d = Math.hypot(nx[i] - ex[e], ny[i] - ey[e]);
      if (d < 0.3) det[i].push([e, -(55 + 70 * R()) * Math.exp(-d / 0.25)]);
      cpl[e][i] = Math.exp(-d / 0.2);
    }
    return { org, R, nx, ny, ex, ey, A, B, C, D, syn, det, cpl };
  }

  /* ── one running organoid ── */
  function Organoid(id, seed) {
    const org = ORGS.find((o) => o.id === id) || ORGS[0], G = build(org), R = seed != null ? rng(seed) : G.R;
    const v = new Float32Array(N).fill(-65), u = new Float32Array(N), res = new Float32Array(N).fill(1);
    for (let i = 0; i < N; i++) u[i] = G.B[i] * v[i];
    const ring = Array.from({ length: 8 }, () => new Float32Array(N));   // delayed synaptic input
    const xpre = new Float32Array(N), ypost = new Float32Array(N);
    const M = { org, G, t: 0, da: 0, plastic: true, noiseE: 2.2, noiseI: 1.6, drive: 0, stimQ: new Float32Array(N), spikes: [], keep: 6000, listeners: null, onSpike: null, stimLog: [], lastSpike: new Int32Array(NEL).fill(-1e9) };

    M.step = function () {
      const t = M.t, slot = t & 7, I = ring[slot], S = G.syn;
      const fired = [];
      for (let i = 0; i < N; i++) {
        let cur = I[i] + (i < NE ? M.noiseE : M.noiseI) * R.gauss() + M.stimQ[i];
        let vi = v[i], ui = u[i];
        vi += 0.5 * (0.04 * vi * vi + 5 * vi + 140 - ui + cur); vi += 0.5 * (0.04 * vi * vi + 5 * vi + 140 - ui + cur);
        ui += G.A[i] * (G.B[i] * vi - ui);
        if (vi >= 30) { vi = G.C[i]; ui += G.D[i]; fired.push(i); }
        v[i] = vi; u[i] = ui; I[i] = 0; M.stimQ[i] = 0;
        res[i] += (1 - res[i]) / 600;                     // depression recovers over ~0.6 s
        xpre[i] *= 0.951; ypost[i] *= 0.951;              // 20 ms STDP traces
      }
      for (let k = 0; k < fired.length; k++) {
        const i = fired[k], o = S.out[i], use = 0.22 * res[i];
        for (let q = 0; q < o.length; q++) { const s = o[q]; ring[(t + S.del[s]) & 7][S.post[s]] += S.w[s] * res[i]; }
        res[i] -= use;
        if (M.plastic) {
          if (i < NE) for (let q = 0; q < o.length; q++) { const s = o[q]; S.c[s] -= 1.05 * ypost[S.post[s]]; }
          const n = S.inc[i]; for (let q = 0; q < n.length; q++) { const s = n[q]; S.c[s] += 1.0 * xpre[S.pre[s]]; }
        }
        xpre[i] += 1; ypost[i] += 1;
        const dl = G.det[i];
        for (let q = 0; q < dl.length; q++) {
          const [e, amp] = dl[q];
          if (t - M.lastSpike[e] < 1) continue;           // one detection per electrode per ms
          M.lastSpike[e] = t;
          const sp = { t, e, amp: Math.round(amp * (0.85 + 0.3 * R())), n: i };
          M.spikes.push(sp); if (M.onSpike) M.onSpike(sp);
        }
      }
      if (M.plastic) {
        const c = S.c, w = S.w, da = M.da;
        if (t % 10 === 0) {                                // every 10 ms: decay eligibility (τ 1 s), apply dopamine
          const k = Math.pow(Math.E, -10 / 1000), lr = LR * da * 10;
          for (let s = 0; s < c.length; s++) {
            if (S.pre[s] >= NE) continue;
            if (da > 0.002) { let nw = w[s] + lr * c[s]; if (nw < 0) nw = 0; else if (nw > 26) nw = 26; w[s] = nw; }
            c[s] *= k;
          }
        }
        M.da *= 0.995;                                     // dopamine clears with τ ≈ 200 ms
      }
      if (M.spikes.length > M.keep * 2) M.spikes = M.spikes.slice(-M.keep);
      M.t = t + 1;
      return fired.length;
    };
    M.run = function (ms) { for (let k = 0; k < ms; k++) M.step(); };
    // a charge-balanced biphasic pulse on electrode e: drive proportional to charge per phase, falling off with distance
    M.pulse = function (e, ampUA, phaseUS) {
      const q = (ampUA * phaseUS) / 1000, cp = G.cpl[e];     // nC
      for (let i = 0; i < N; i++) M.stimQ[i] += STIM * org.stim * q * cp[i];
      M.stimLog.push({ t: M.t, e, amp: ampUA, phase: phaseUS }); if (M.stimLog.length > 400) M.stimLog.shift();
    };
    M.reward = function (dose) { M.da += 0.5 * dose; };
    M.since = function (t0, t1) { const out = []; const sp = M.spikes; for (let k = sp.length - 1; k >= 0; k--) { const s = sp[k]; if (s.t < t0) break; if (s.t < t1) out.push(s); } return out.reverse(); };
    M.meanW = function () { const S = G.syn; let a = 0, n = 0; for (let s = 0; s < S.w.length; s++) if (S.pre[s] < NE) { a += S.w[s]; n++; } return a / n; };
    M.reset = function () { G.syn.w.set(G.syn.w0); G.syn.c.fill(0); M.da = 0; };
    M.run(400);                                            // settle the initial transient
    M.spikes = []; M.stimLog = []; M.t0 = M.t;
    return M;
  }

  /* ── synthesise 30 kHz raw signal for one electrode over [t0, t1) ms from detected spikes ── */
  function synth(M, e, t0, t1) {
    const n = Math.max(1, Math.round((t1 - t0) * FS / 1000)), x = new Float32Array(n), R = rng((M.org.seed * 31 + e * 7 + t0) | 0);
    for (let k = 0; k < n; k++) x[k] = 4 * R.gauss();
    const sp = M.since(t0 - 2, t1);
    for (const s of sp) {
      if (s.e !== e) continue;
      const off = (s.t - t0) * FS / 1000 + R() * 30;
      for (let k = Math.max(0, Math.floor(off)); k < Math.min(n, off + 75); k++) {
        const tm = (k - off) / FS * 1000;
        x[k] += s.amp * Math.exp(-(((tm - 0.3) / 0.13) ** 2)) - 0.32 * s.amp * Math.exp(-(((tm - 0.85) / 0.3) ** 2));
      }
    }
    for (const st of M.stimLog) {
      if (st.t < t0 - 2 || st.t >= t1) continue;
      const off = (st.t - t0) * FS / 1000, big = st.e === e ? 1 : 0.25;
      for (let k = Math.max(0, Math.floor(off)); k < Math.min(n, off + 90); k++) { const tm = (k - off) / FS * 1000; x[k] += big * (tm < st.phase / 1000 ? -900 : tm < 2 * st.phase / 1000 ? 900 : 300 * Math.exp(-(tm - 0.5) / 0.6)); }
    }
    return x;
  }

  /* ── statistics helpers ── */
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };

  class BiocomputeError extends Error { constructor(code, message) { super(message); this.name = 'BiocomputeError'; this.code = code; } }
  const fail = (code, msg) => { throw new BiocomputeError(code, msg); };
  const yieldUI = () => new Promise((r) => setTimeout(r, 0));

  /* ── experiment protocols: each runs on fresh copies of the organoid, so the live one is never disturbed ── */
  const PROTOCOLS = {
    // stimulus–response curve: how much current makes the network answer
    async threshold(org, o, tick) {
      const amps = o.amps || [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 15], reps = o.repeats || 12, e = o.electrode, ph = o.phase_us || 200;
      const M = Organoid(org.id, o.seed); M.plastic = false; const R = rng(o.seed * 3 + 1), points = [];
      for (let a = 0; a < amps.length; a++) {
        const ev = []; let hit = 0;
        for (let k = 0; k < reps; k++) {
          M.run(600 + Math.floor(R() * 300)); const t = M.t; M.pulse(e, amps[a], ph); M.run(60);
          const d = M.since(t + 2, t + 52).length - M.since(t - 50, t).length; ev.push(d); if (d >= 3) hit++;
        }
        points.push({ amplitude_ua: amps[a], p: hit / reps, mean_spikes: +mean(ev).toFixed(1), sd: +sd(ev).toFixed(1) });
        await tick((a + 1) / amps.length);
      }
      let th = null;
      for (let i = 1; i < points.length; i++) if (points[i - 1].p < 0.5 && points[i].p >= 0.5) { const a = points[i - 1], b = points[i]; th = +(a.amplitude_ua + ((0.5 - a.p) / (b.p - a.p)) * (b.amplitude_ua - a.amplitude_ua)).toFixed(1); break; }
      if (th == null && points[0].p >= 0.5) th = points[0].amplitude_ua;
      return { electrode: e + 1, phase_us: ph, repeats: reps, points, threshold_ua: th };
    },
    // closed-loop reward: dopamine whenever the far-side electrodes answer more than their recent average; a twin copy
    // gets the same stimulation with no reward, as the control
    async reward(org, o, tick) {
      const n = o.trials || 100, e = o.electrode, far = [(e + 3) % NEL, (e + 4) % NEL, (e + 5) % NEL], amp = o.amplitude_ua || org.amp50;
      const A = Organoid(org.id, o.seed), B = Organoid(org.id, o.seed), R = rng(o.seed * 5 + 2), ra = [], rb = []; let given = 0;
      const trial = (M, out, rewarded, gap) => {
        M.run(gap); const t = M.t; M.pulse(e, amp, 200); M.run(150);
        const c = M.since(t + 8, t + 60).filter((s) => far.includes(s.e)).length; out.push(c);
        if (rewarded && out.length > 5 && c > mean(out.slice(-6, -1))) { M.reward(1); given++; }
      };
      for (let k = 0; k < n; k++) { const gap = 700 + Math.floor(R() * 400); trial(A, ra, true, gap); trial(B, rb, false, gap); if (k % 4 === 3) await tick((k + 1) / n); }
      const q = Math.max(5, Math.round(n / 4)), ch = (x) => +(mean(x.slice(-q)) - mean(x.slice(0, q))).toFixed(1);
      return { electrode: e + 1, target_electrodes: far.map((x) => x + 1), amplitude_ua: amp, trials: n, rewarded: ra, control: rb, rewards_given: given,
        change_rewarded: ch(ra), change_control: ch(rb), weight_change_pct: +(((A.meanW() - B.meanW()) / B.meanW()) * 100).toFixed(1) };
    },
    // read-back: stimulate one of four electrodes at random, then ask a simple decoder which one it was, per time window
    async readback(org, o, tick) {
      const n = o.trials || 120, ins = [0, 2, 4, 6], WIN = [[3, 25], [25, 75], [75, 150], [150, 300]], amp = o.amplitude_ua || +(org.amp50 * 1.2).toFixed(1);
      const M = Organoid(org.id, o.seed); M.plastic = false; const R = rng(o.seed * 7 + 3), rows = [];
      for (let k = 0; k < n; k++) {
        const c = Math.floor(R() * 4); M.run(700 + Math.floor(R() * 300)); const t = M.t; M.pulse(ins[c], amp, 200); M.run(300);
        rows.push({ c, f: WIN.map(([a, b]) => { const v = new Array(NEL).fill(0); M.since(t + a, t + b).forEach((s) => v[s.e]++); return v.map(Math.sqrt); }) });
        if (k % 4 === 3) await tick((k + 1) / n);
      }
      const tr = Math.round(n * 2 / 3), test = rows.slice(tr);
      const windows = WIN.map(([a, b], w) => {
        const cen = [0, 1, 2, 3].map((c) => { const r = rows.slice(0, tr).filter((x) => x.c === c); return new Array(NEL).fill(0).map((_, j) => mean(r.map((x) => x.f[w][j]))); });
        const conf = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); let ok = 0;
        test.forEach((x) => { let best = 0, bd = Infinity; cen.forEach((m, c) => { const d = m.reduce((s2, mj, j) => s2 + (mj - x.f[w][j]) ** 2, 0); if (d < bd) { bd = d; best = c; } }); conf[x.c][best]++; if (best === x.c) ok++; });
        return { from_ms: a, to_ms: b, accuracy: +(ok / test.length).toFixed(3), confusion: conf };
      });
      return { inputs: ins.map((x) => x + 1), amplitude_ua: amp, trials: n, train: tr, test: test.length, chance: 0.25, windows };
    }
  };

  const ENGINE = { tune(o) { if (o.WE) WE = o.WE; if (o.STIM) STIM = o.STIM; if (o.LR) LR = o.LR; }, ORGS, N, NE, NEL, FS, LIMITS, Organoid, synth, rng, mean, sd, PROTOCOLS, BiocomputeError };
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
  if (!root) return;
  root.MyoOrganoid = ENGINE;
  const OS = root.OS; if (!OS) return;

  /* ══ OS.biocompute ══════════════════════════════════════════════════════════════════════════════════════ */
  const SESS = new Map(), ADAPTERS = new Map(), LOG = [], GLOBAL = {};
  let seq = 0, clock = null;
  const num = (v, name, [lo, hi], unit) => { if (typeof v !== 'number' || !Number.isFinite(v)) fail('invalid', `${name} must be a number`); if (v < lo || v > hi) fail('out_of_range', `${name} must be ${lo}–${hi}${unit ? ' ' + unit : ''}`); return v; };
  const elec = (v) => { if (!Number.isInteger(v) || v < 1 || v > NEL) fail('bad_electrode', `electrode must be an integer 1–${NEL}`); return v - 1; };
  function note(type, e) {
    const msg = { type, ...e };
    if (type !== 'spike') { LOG.unshift(msg); if (LOG.length > 40) LOG.pop(); }
    (GLOBAL[type] || []).concat(GLOBAL['*'] || []).forEach((fn) => { try { fn(msg); } catch (err) { console.error('[Myo biocompute listener]', err); } });
    return msg;
  }
  function checkStim(o) {
    const e = elec(o.electrode), amp = num(o.amplitude_ua, 'amplitude_ua', LIMITS.amp, 'µA'), ph = num(o.phase_us == null ? 200 : o.phase_us, 'phase_us', LIMITS.phase, 'µs');
    const q = (amp * ph) / 1000; if (q > LIMITS.charge) fail('out_of_range', `charge per phase is ${q.toFixed(2)} nC; the limit is ${LIMITS.charge} nC (amplitude × phase)`);
    const pulses = o.pulses == null ? 1 : o.pulses; if (!Number.isInteger(pulses)) fail('invalid', 'pulses must be an integer'); num(pulses, 'pulses', LIMITS.pulses);
    const hz = num(o.frequency_hz == null ? 20 : o.frequency_hz, 'frequency_hz', LIMITS.freq, 'Hz');
    const pol = o.polarity == null ? 'cathodic-first' : o.polarity; if (pol !== 'cathodic-first' && pol !== 'anodic-first') fail('invalid', "polarity must be 'cathodic-first' or 'anodic-first'");
    const win = num(o.window_ms == null ? 200 : o.window_ms, 'window_ms', LIMITS.window, 'ms');
    return { e, amp, ph, q, pulses, hz, pol, win };
  }

  function SimSession(org, o) {
    const M = Organoid(org.id, o.seed == null ? undefined : o.seed), ls = {}, waits = [], sched = [];
    const id = `bc-${++seq}`;
    const S = { id, org, M, ls, busy: null, closed: false, speed: o.speed || 1, paused: false, pop: 0, popT: 0, inBurst: null, rateAcc: new Array(NEL).fill(0), rateT: M.t, stims: [], rewards: [], bursts: [] };
    const emit = (type, e) => { const msg = note(type, { session: id, ...e }); (ls[type] || []).concat(ls['*'] || []).forEach((fn) => { try { fn(msg); } catch (err) { console.error('[Myo biocompute listener]', err); } }); };
    M.onSpike = (sp) => { S.rateAcc[sp.e]++; if (ls.spike && ls.spike.length) emit('spike', { t_ms: sp.t - M.t0, electrode: sp.e + 1, amp_uv: sp.amp }); };
    S.advance = function (ms) {
      for (let k = 0; k < ms; k++) {
        while (sched.length && sched[0].t <= M.t) { const p = sched.shift(); M.pulse(p.e, p.amp, p.ph); }
        S.pop += M.step();
        if (M.t - S.popT >= 25) {
          if (!S.inBurst && S.pop > 30) S.inBurst = { t: S.popT, n: 0 };
          if (S.inBurst) { S.inBurst.n += S.pop; if (S.pop < 8) { const b = { t_ms: S.inBurst.t - M.t0, duration_ms: M.t - S.inBurst.t, neurons_fired: S.inBurst.n }; S.bursts.push(b); if (S.bursts.length > 60) S.bursts.shift(); S.inBurst = null; emit('burst', b); } }
          S.pop = 0; S.popT = M.t;
        }
        if (M.t - S.rateT >= 1000) { emit('rate', { t_ms: M.t - M.t0, rate_hz: S.rateAcc.slice() }); S.rateAcc.fill(0); S.rateT = M.t; }
        for (let i = waits.length - 1; i >= 0; i--) if (M.t >= waits[i].until) { const w = waits.splice(i, 1)[0]; w.done(); }
      }
    };
    const waitUntil = (until, fn) => new Promise((resolve, reject) => { waits.push({ until, done: () => { try { resolve(fn()); } catch (err) { reject(err); } }, reject }); ensureClock(); });
    const live = () => { if (S.closed) fail('closed', 'this session is closed'); if (S.busy) fail('busy', `this session is running the ${S.busy} protocol`); };
    const api = {
      id, device: 'sim',
      info() { return { id, device: 'sim', simulated: true, organoid: org.id, name: org.name, culture_day: org.day, electrodes: M.G.ex.map((x, i) => ({ electrode: i + 1, x: +x.toFixed(2), y: +M.G.ey[i].toFixed(2) })), sample_rate_hz: FS, t_ms: M.t - M.t0, speed: S.speed, paused: S.paused, plasticity: M.plastic, busy: S.busy, closed: S.closed }; },
      stimulate(opts = {}) {
        live(); const p = checkStim(opts), t0 = M.t + 1, gap = Math.max(1, Math.round(1000 / p.hz));
        for (let k = 0; k < p.pulses; k++) sched.push({ t: t0 + k * gap, e: p.e, amp: p.amp, ph: p.ph });
        sched.sort((a, b) => a.t - b.t);
        const rec = { t_ms: t0 - M.t0, electrode: p.e + 1, amplitude_ua: p.amp, phase_us: p.ph, polarity: p.pol, pulses: p.pulses, frequency_hz: p.hz, charge_nc: +p.q.toFixed(3) };
        S.stims.push({ t: t0, e: p.e }); if (S.stims.length > 200) S.stims.shift();
        emit('stimulus', rec);
        const end = t0 + (p.pulses - 1) * gap + p.win;
        return waitUntil(end, () => {
          const sp = M.since(t0 + 2, end), per = new Array(NEL).fill(0); sp.forEach((s) => per[s.e]++);
          const res = { ...rec, window_ms: p.win, spikes: sp.length, per_electrode: per, first_latency_ms: sp.length ? sp[0].t - t0 : null };
          emit('response', { t_ms: rec.t_ms, electrode: rec.electrode, spikes: res.spikes, first_latency_ms: res.first_latency_ms });
          return res;
        });
      },
      reward(opts = {}) {
        live(); const dose = num(opts.dose == null ? 1 : opts.dose, 'dose', [0.1, 2]);
        M.reward(dose); S.rewards.push({ t: M.t }); if (S.rewards.length > 200) S.rewards.shift();
        const r = { t_ms: M.t - M.t0, dose, note: M.plastic ? 'Simulated dopamine: recent spike-timing traces become weight changes' : 'Plasticity is off, so nothing changes' };
        emit('reward', r); return r;
      },
      record(opts = {}) {
        live(); const ms = Math.round(num(opts.ms == null ? 1000 : opts.ms, 'ms', LIMITS.record, 'ms')), t0 = M.t;
        return waitUntil(t0 + ms, () => {
          const sp = M.since(t0, t0 + ms), per = new Array(NEL).fill(0); sp.forEach((s) => per[s.e]++);
          return { t0_ms: t0 - M.t0, t1_ms: t0 + ms - M.t0, spikes: sp.map((s) => ({ t_ms: s.t - M.t0, electrode: s.e + 1, amp_uv: s.amp })), rate_hz: per.map((n) => +(n / (ms / 1000)).toFixed(2)), bursts: S.bursts.filter((b) => b.t_ms + M.t0 >= t0).length };
        });
      },
      trace(opts = {}) {
        if (S.closed) fail('closed', 'this session is closed');
        const e = elec(opts.electrode == null ? 1 : opts.electrode), ms = Math.round(num(opts.ms == null ? 50 : opts.ms, 'ms', LIMITS.trace, 'ms'));
        return { electrode: e + 1, sample_rate_hz: FS, unit: 'µV', t0_ms: M.t - ms - M.t0, samples: synth(M, e, M.t - ms, M.t) };
      },
      recent(opts = {}) {
        const ms = Math.round(num(opts.ms == null ? 4000 : opts.ms, 'ms', [10, 10000], 'ms')), t0 = M.t - ms;
        return { t_ms: M.t - M.t0, from_ms: t0 - M.t0, spikes: M.since(t0, M.t).map((s) => [s.t - M.t0, s.e + 1]), stimuli: S.stims.filter((x) => x.t >= t0).map((x) => [x.t - M.t0, x.e + 1]), rewards: S.rewards.filter((x) => x.t >= t0).map((x) => x.t - M.t0), bursts: S.bursts.filter((b) => b.t_ms + b.duration_ms + M.t0 >= t0), in_burst: !!S.inBurst };
      },
      set(opts = {}) {
        if (S.closed) fail('closed', 'this session is closed');
        if (opts.speed != null) S.speed = num(opts.speed, 'speed', [0.25, 8]);
        if (opts.paused != null) { S.paused = !!opts.paused; ensureClock(); }
        if (opts.plasticity != null) M.plastic = !!opts.plasticity;
        if (opts.reset_learning) M.reset();
        emit('state', { speed: S.speed, paused: S.paused, plasticity: M.plastic });
        return api.info();
      },
      async run(name, opts = {}) {
        live(); const P = PROTOCOLS[name]; if (!P) fail('unknown_protocol', `protocol must be one of ${Object.keys(PROTOCOLS).join(', ')}`);
        const o2 = { ...opts }; o2.seed = Number.isInteger(opts.seed) ? opts.seed : Math.floor(Math.random() * 1e6);
        o2.electrode = opts.electrode == null ? 0 : elec(opts.electrode);
        if (opts.amplitude_ua != null) checkStim({ electrode: o2.electrode + 1, amplitude_ua: opts.amplitude_ua });
        if (opts.trials != null) num(opts.trials, 'trials', name === 'readback' ? [40, 400] : [20, 400]);
        if (opts.repeats != null) num(opts.repeats, 'repeats', [4, 40]);
        const sig = opts.signal; S.busy = name; emit('state', { busy: name });
        const t = Date.now();
        try {
          const out = await P(org, o2, async (f) => { if (sig && sig.aborted) fail('aborted', 'the run was stopped'); emit('progress', { protocol: name, fraction: +f.toFixed(3) }); await yieldUI(); });
          const res = { protocol: name, organoid: org.id, culture_day: org.day, seed: o2.seed, simulated: true, compute_ms: Date.now() - t, ...out };
          emit('result', { protocol: name, organoid: org.id, seed: o2.seed }); return res;
        } finally { S.busy = null; emit('state', { busy: null }); }
      },
      on(type, fn) { if (typeof fn !== 'function') fail('invalid', 'listener must be a function'); (ls[type] = ls[type] || []).push(fn); return () => api.off(type, fn); },
      off(type, fn) { ls[type] = (ls[type] || []).filter((f) => f !== fn); },
      close() { if (S.closed) return; S.closed = true; waits.splice(0).forEach((w) => w.reject(new BiocomputeError('closed', 'the session was closed'))); SESS.delete(id); emit('state', { closed: true }); }
    };
    S.api = api; SESS.set(id, S);
    return api;
  }

  function ensureClock() {
    if (clock) return;
    let last = performance.now();
    clock = setInterval(() => {
      const now = performance.now(), dt = Math.min(1000, now - last); last = now;
      let any = false;
      SESS.forEach((S) => { if (S.closed || S.busy || S.paused) return; any = true; S.carry = (S.carry || 0) + dt * S.speed; const ms = Math.floor(S.carry); S.carry -= ms; if (ms > 0) S.advance(ms); });
      if (!SESS.size || (!any && ![...SESS.values()].some((S) => S.busy))) { clearInterval(clock); clock = null; }
    }, 40);
  }

  /* adapters: a real in-vitro platform can plug in behind the same calls; limits are checked here first */
  function wrapAdapter(A, s) {
    const id = `bc-${++seq}`, ls = {};
    const emit = (type, e) => { const msg = note(type, { session: id, device: A.id, ...e }); (ls[type] || []).forEach((fn) => { try { fn(msg); } catch (err) { console.error(err); } }); };
    const has = (k) => typeof s[k] === 'function' ? s[k].bind(s) : () => fail('unsupported', `${A.name} does not support ${k}()`);
    const api = {
      id, device: A.id,
      info: () => ({ id, device: A.id, simulated: false, ...(s.info ? s.info() : {}) }),
      async stimulate(o = {}) { const p = checkStim(o); emit('stimulus', { electrode: p.e + 1, amplitude_ua: p.amp, phase_us: p.ph }); const r = await has('stimulate')({ electrode: p.e + 1, amplitude_ua: p.amp, phase_us: p.ph, polarity: p.pol, pulses: p.pulses, frequency_hz: p.hz, window_ms: p.win }); emit('response', { electrode: p.e + 1, spikes: r && r.spikes }); return r; },
      reward: (o = {}) => has('reward')({ dose: num(o.dose == null ? 1 : o.dose, 'dose', [0.1, 2]) }),
      record: (o = {}) => has('record')({ ms: Math.round(num(o.ms == null ? 1000 : o.ms, 'ms', LIMITS.record, 'ms')) }),
      trace: (o = {}) => has('trace')({ electrode: elec(o.electrode == null ? 1 : o.electrode) + 1, ms: num(o.ms == null ? 50 : o.ms, 'ms', LIMITS.trace, 'ms') }),
      recent: (o) => has('recent')(o), set: (o) => has('set')(o), run: () => fail('unsupported', 'protocols run on the simulator only'),
      on(type, fn) { (ls[type] = ls[type] || []).push(fn); return () => { ls[type] = ls[type].filter((f) => f !== fn); }; },
      off(type, fn) { ls[type] = (ls[type] || []).filter((f) => f !== fn); },
      async close() { if (s.close) await s.close(); emit('state', { closed: true }); }
    };
    return api;
  }

  OS.biocompute = {
    version: '1.0',
    limits: { amplitude_ua: LIMITS.amp, phase_us: LIMITS.phase, charge_per_phase_nc: LIMITS.charge, pulses: LIMITS.pulses, frequency_hz: LIMITS.freq, window_ms: LIMITS.window, record_ms: LIMITS.record, trace_ms: LIMITS.trace },
    protocols: Object.keys(PROTOCOLS),
    errors: ['invalid', 'out_of_range', 'bad_device', 'bad_organoid', 'bad_electrode', 'closed', 'busy', 'unknown_protocol', 'aborted', 'unsupported', 'not_in_vitro', 'adapter_invalid'],
    devices() {
      return [{ id: 'sim', name: 'Myo organoid simulator', kind: 'in-vitro', simulated: true, organoids: ORGS.map((o) => ({ organoid: o.id, culture_day: o.day })), electrodes_per_organoid: NEL, sample_rate_hz: FS, status: 'ready' },
        ...[...ADAPTERS.values()].map((A) => ({ id: A.id, name: A.name, kind: A.kind, simulated: false, organoids: A.organoids || null, electrodes_per_organoid: A.electrodes_per_organoid || null, sample_rate_hz: A.sample_rate_hz || null, status: 'adapter' }))];
    },
    async open(o = {}) {
      const dev = o.device == null ? 'sim' : o.device;
      if (dev !== 'sim') { const A = ADAPTERS.get(dev); if (!A) fail('bad_device', `no device called ${dev}`); const s = await A.open(o); const api = wrapAdapter(A, s); note('state', { session: api.id, device: A.id, opened: true }); return api; }
      const org = ORGS.find((x) => x.id === (o.organoid == null ? 1 : o.organoid)); if (!org) fail('bad_organoid', `organoid must be 1–${ORGS.length}`);
      if (o.speed != null) num(o.speed, 'speed', [0.25, 8]);
      const api = SimSession(org, o); note('state', { session: api.id, organoid: org.id, opened: true }); ensureClock(); return api;
    },
    sessions() { return [...SESS.values()].map((S) => S.api.info()); },
    registerAdapter(A) {
      if (!A || typeof A !== 'object' || typeof A.id !== 'string' || !/^[a-z0-9][a-z0-9-]{1,40}$/.test(A.id) || A.id === 'sim' || typeof A.name !== 'string' || typeof A.open !== 'function') fail('adapter_invalid', 'an adapter needs id (lowercase, not "sim"), name and open()');
      if (A.kind !== 'in-vitro') fail('not_in_vitro', 'only in-vitro platforms (cells or organoids in a dish) can be connected. Myo never drives stimulation of a person.');
      ADAPTERS.set(A.id, A); note('state', { adapter: A.id, registered: true });
      return () => ADAPTERS.delete(A.id);
    },
    on(type, fn) { (GLOBAL[type] = GLOBAL[type] || []).push(fn); return () => { GLOBAL[type] = GLOBAL[type].filter((f) => f !== fn); }; },
    log() { return LOG.slice(); },
    Error: BiocomputeError
  };
})(typeof window !== 'undefined' ? window : null);
