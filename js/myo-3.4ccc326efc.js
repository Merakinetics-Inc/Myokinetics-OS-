/* Myo page scripts, bundle 3: 28 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[3] = [[4,"organoid.js"],[412,"biocompute.js"],[791,"spikebrain.js"],[1256,"brainai.js"],[1861,"insights.js"],[2055,"proof.js"],[2347,"cycle.js"],[2489,"env.js"],[2632,"care.js"],[2843,"cases.js"],[3106,"academy.js"],[3258,"face.js"],[3563,"cancer.js"],[3816,"learn.js"],[4202,"explorer.js"],[4396,"lifedash.js"],[4603,"aibio.js"],[4813,"record.js"],[5282,"scorecard.js"],[5499,"meds.js"],[5657,"journal.js"],[5869,"graph.js"],[6150,"optimize.js"],[6481,"learning.js"],[6686,"areas.js"],[7376,"whole.js"],[7524,"neuro.js"],[7925,"market.js"]];
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BIOCOMPUTING: computing with lab-grown neurons, a simulated organoid lab, and the Myo Biocompute API ═══
   What it is   · wetware computing / organoid intelligence in plain words, one remote research platform by the
                  numbers (FinalSpark's Neuroplatform, from its 2024 paper and site, cited), how it sits next to the Myo
                  chip and the BCI lab, and what it means for health
   Organoid lab · a live simulated organoid (js/organoid.js) on 8 electrodes: spike raster, a 30 kHz trace, rates,
                  stimulation (charge-balanced biphasic pulses), simulated dopamine reward, plasticity, speed
   Experiments  · three protocols run on copies of the organoid: stimulus–response threshold, closed-loop reward
                  against a no-reward twin, and read-back (which input was given, by time window). Results stay in this
                  browser; reward runs accumulate so one lucky run never stands alone
   API          · OS.biocompute reference, try-it calls against the live session, event console, adapter contract
   Ethics       · donors and consent, the awareness question, hype check, Myo's boundaries, sources
   Myo is not affiliated with FinalSpark or any lab named here and uses no logos or data of theirs. Nothing here
   involves living cells, and nothing stimulates a person. Education and research software, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const E = window.MyoOrganoid;
  const KEY = 'myo-biocompute';
  const TABS = [['about', 'What it is'], ['lab', 'Organoid lab'], ['exp', 'Experiments'], ['api', 'Biocompute API'], ['ethics', 'Ethics and sources']];
  const BX = { tab: 'about', org: 1, el: 1, amp: 4, ph: 200, pulses: 1, speed: 1, sess: null, opening: null, err: '', last: null, run: null, con: [], raf: 0, frame: 0, off: null, unsub: null, tries: [] };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    fs: ['FinalSpark, home page', 'https://finalspark.com/', 'Read 5 December 2026'],
    np: ['FinalSpark, Neuroplatform page', 'https://finalspark.com/neuroplatform/', 'Read 5 December 2026'],
    paper: ['Jordan FD, Kutter M, Comby J-M, Brozzi F, Kurtys E. "Open and remotely accessible Neuroplatform for research in wetware computing." Frontiers in Artificial Intelligence 7:1376042 (2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11097343/', 'Open access'],
    docs: ['NeuroPlatform documentation (public copy; its README says the current version is available on request)', 'https://github.com/FinalSpark-np/np-docs', ''],
    oi: ['Smirnova L, et al. "Organoid intelligence (OI): the new frontier in biocomputing and intelligence-in-a-dish." Frontiers in Science 1:1017235 (2023)', 'https://doi.org/10.3389/fsci.2023.1017235', 'Open access'],
    bw: ['Cai H, et al. "Brain organoid reservoir computing for artificial intelligence." Nature Electronics 6 (2023)', 'https://www.nature.com/articles/s41928-023-01069-w', ''],
    kg: ['Kagan BJ, et al. "In vitro neurons learn and exhibit sentience when embodied in a simulated game-world." Neuron 110 (2022)', 'https://doi.org/10.1016/j.neuron.2022.09.001', ''],
    iz03: ['Izhikevich EM. "Simple model of spiking neurons." IEEE Transactions on Neural Networks 14(6) (2003)', 'https://doi.org/10.1109/TNN.2003.820440', 'The neuron model in the simulator'],
    iz07: ['Izhikevich EM. "Solving the distal reward problem through linkage of STDP and dopamine signaling." Cerebral Cortex 17(10) (2007)', 'https://doi.org/10.1093/cercor/bhl152', 'The reward rule in the simulator']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const org = () => E.ORGS.find((o) => o.id === BX.org) || E.ORGS[0];
  const fmtMs = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);

  /* ── session: the page uses the same public API any app would ── */
  async function ensureSession() {
    if (BX.sess || BX.opening || !OS.biocompute) return;
    BX.opening = OS.biocompute.open({ organoid: BX.org, speed: BX.speed }).then((s) => {
      BX.sess = s; BX.opening = null; BX.err = '';
      BX.unsub = s.on('*', (m) => { if (m.type === 'rate' || m.type === 'progress') return; BX.con.unshift(m); BX.con = BX.con.slice(0, 16); paintCon(); });
      if (location.hash.slice(1) === 'biocompute') OS.render();
    }).catch((e) => { BX.opening = null; BX.err = e.message; OS.render(); });
  }
  function closeSession() { if (BX.unsub) BX.unsub(); BX.unsub = null; if (BX.sess) BX.sess.close(); BX.sess = null; }
  function paintCon() { const el = document.getElementById('bx-con'); if (el) el.textContent = BX.con.map((m) => JSON.stringify(m)).join('\n'); }

  /* ── the array map: organoid disc and its 8 electrodes ── */
  function arrayMap(sel, clickable) {
    const cx = 110, cy = 110, R = 92;
    const pos = Array.from({ length: E.NEL }, (_, e) => { const a = (e / E.NEL) * 2 * Math.PI - Math.PI / 2; return [cx + 0.58 * R * Math.cos(a), cy + 0.58 * R * Math.sin(a)]; });
    return `<svg class="bx-map" viewBox="0 0 220 220" role="group" aria-label="Electrode array: an organoid over 8 electrodes${clickable ? '. Choose an electrode to stimulate' : ''}">
      <circle cx="${cx}" cy="${cy}" r="${R}" class="bx-org"/>
      ${pos.map(([x, y], e) => `<g class="bx-el${sel === e + 1 ? ' on' : ''}"${clickable ? ` data-act="bx-el" data-e="${e + 1}" role="button" tabindex="0" aria-pressed="${sel === e + 1}" aria-label="Electrode ${e + 1}"` : ''}>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" class="bx-el-glow" id="bx-g${e + 1}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" class="bx-el-pad"/>
        <text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" class="bx-el-t">${e + 1}</text></g>`).join('')}
    </svg>`;
  }

  /* ══ tab: what it is ══ */
  function aboutTab() {
    const steps = [['Grow', 'Stem cells, often reprogrammed from donated skin or blood cells, are turned into neurons that clump into 3D brain organoids over weeks.'],
      ['Connect', 'Each organoid sits on a multi-electrode array inside an incubator, fed by microfluidics that swap its nutrient medium.'],
      ['Write', 'Software sends tiny charge-balanced electrical pulses (microamps, for hundreds of microseconds) to chosen electrodes.'],
      ['Read', 'The neurons answer with spikes. Electrodes record them tens of thousands of times a second and software counts them per electrode.'],
      ['Learn', 'Repeated stimulation and rewards, such as dopamine released by a flash of UV light, change the connections between neurons.'],
      ['Decode', 'A read-out turns the spike pattern into an answer. The organoid is the "processor"; ordinary computers do the rest.']];
    const nums = [['16', 'organoids on 4 electrode arrays', 'paper'], ['8', 'electrodes per organoid', 'paper'], ['30 kHz', 'recording, 16-bit', 'paper'], ['100 days', 'longest organoid lifetimes, up from a few hours', 'paper'], ['1,000', 'organoids studied over three years, with 18 TB of recordings (the site now says over 30 TB)', 'paper'], ['Python', 'remote access for research groups, 24/7', 'np']];
    const cmp = [['Myo chip', 'chip', 'Silicon designed to work like spiking neurons (neuromorphic)', 'Concept in Myo'], ['BCI lab', 'bci', 'Reading signals from a person\'s own brain (EEG today)', 'Live in Myo, wellness only'], ['Biocomputing', 'biocompute', 'Computing with living neurons grown in a dish', 'This page: a simulator and an API']];
    return `<section class="card"><div class="card-h"><h2>Computing with living neurons</h2></div>
        <p>Biocomputing, also called wetware computing or organoid intelligence, uses living human neurons instead of silicon. Labs grow small 3D clusters of neurons called brain organoids, place them on electrodes, and talk to them with tiny electrical pulses. The neurons answer with spikes, and software turns those spikes into results.${cite('oi', 'OI')}</p>
        <p class="small">Why bother: a human brain runs about 86 billion neurons on roughly 20 watts, far less power than silicon needs for brain-scale computing.${cite('fs', 'FinalSpark')} Living networks also rewire themselves as they learn. The honest catch: today's organoids are tiny and can only do simple tasks. Nobody has shown one beating a chip at useful work yet.</p></section>
      <section class="card"><div class="card-h"><h2>How a biocomputer works</h2></div>
        <div class="bx-how">${arrayMap(0, false)}<ol class="bx-steps">${steps.map(([t, d], i) => `<li><span class="bx-n">${i + 1}</span><div><b>${t}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol></div></section>
      <section class="card"><div class="card-h"><h2>One remote lab, by the numbers</h2><span class="muted small">FinalSpark's Neuroplatform, Switzerland</span></div>
        <p class="small">Research groups rent remote access to living organoids and program experiments in Python.${cite('np', 'Neuroplatform')}${cite('paper', 'paper')}</p>
        <div class="bx-nums">${nums.map(([n, l, k]) => `<div><b>${n}</b><span>${esc(l)}${cite(k, k === 'paper' ? 'paper' : 'site')}</span></div>`).join('')}</div>
        <p class="fine">Myo is not affiliated with FinalSpark and uses none of its data. Figures are the company's own, from its 2024 paper and its website.</p></section>
      <section class="card"><div class="card-h"><h2>Next to Myo's other neuro pages</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">How biocomputing differs from the Myo chip and the BCI lab</caption>
        <thead><tr><th scope="col">Page</th><th scope="col">What computes</th><th scope="col">Status</th></tr></thead>
        <tbody>${cmp.map(([n, r, d, st]) => `<tr><th scope="row">${r === 'biocompute' ? n : `<a href="#${r}">${n}</a>`}</th><td class="small">${esc(d)}</td><td class="small">${esc(st)}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it means for your health</h2></div><ul class="small bc-ref">
        <li>Organoids grown from donated cells are also used to study how the brain develops, to model brain diseases, and to test how medicines affect human neurons before people take them.</li>
        <li>Biocomputing is lab research. It is not a treatment, and nothing in it connects to your body.</li>
        <li>Read headlines carefully: energy comparisons describe the human brain, not today's tiny organoid systems.</li></ul>
        <div class="st-go"><button class="btn" data-act="bx-tab" data-t="lab">${icon('play', 16)} Open the organoid lab</button><button class="btn ghost" data-act="bx-tab" data-t="api">See the API</button></div></section>`;
  }

  /* ══ tab: organoid lab ══ */
  function labTab() {
    const o = org(), S = BX.sess, L = BX.last;
    const q = (BX.amp * BX.ph) / 1000, over = q > E.LIMITS.charge;
    return `<div class="bx-orgs" role="group" aria-label="Choose an organoid">${E.ORGS.map((x) => `<button class="st-src ${x.id === BX.org ? 'on' : ''}" data-act="bx-org" data-o="${x.id}" aria-pressed="${x.id === BX.org}"><b>${x.name}</b><span>Day ${x.day} of culture</span><em>Answers at about ${x.amp50} µA</em></button>`).join('')}</div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Stimulate</h2><span class="muted small">Electrode ${BX.el} selected</span></div>
          <div class="bx-stim">${arrayMap(BX.el, true)}
            <div class="bx-ctl">
              <label>Strength <b class="num">${BX.amp} µA</b><input type="range" min="0.5" max="15" step="0.5" value="${BX.amp}" data-change="bx-amp" aria-label="Pulse strength in microamps"></label>
              <label>Phase length <select data-change="bx-ph">${[100, 200, 300, 400, 500].map((v) => `<option value="${v}" ${BX.ph === v ? 'selected' : ''}>${v} µs</option>`).join('')}</select></label>
              <label>Pulses <select data-change="bx-pulses">${[[1, 'Single pulse'], [5, '5 at 20 Hz'], [10, '10 at 20 Hz']].map(([v, l]) => `<option value="${v}" ${BX.pulses === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
              <p class="small ${over ? 'bx-bad' : 'muted'}">Charge ${q.toFixed(2)} nC per phase${over ? `, over the ${E.LIMITS.charge} nC limit. Lower the strength or the phase.` : ''}</p>
              <div class="st-go"><button class="btn" data-act="bx-stim" ${!S || over || BX.run ? 'disabled' : ''}>${icon('bolt', 16)} Stimulate</button><button class="btn ghost" data-act="bx-reward" ${!S || BX.run ? 'disabled' : ''}>Reward (dopamine)</button></div>
              ${L ? `<p class="small" aria-live="polite">Last: electrode ${L.electrode}, ${L.amplitude_ua} µA → <b>${L.spikes}</b> spikes in ${L.window_ms} ms${L.first_latency_ms != null ? `, first after ${L.first_latency_ms} ms` : ''}.</p>` : '<p class="small muted">Choose an electrode on the map, set a strength, then stimulate.</p>'}
            </div></div></section>
        <section class="card"><div class="card-h"><h2>Session</h2>${S ? pill('good', 'Live · simulated') : pill(BX.err ? 'bad' : 'muted', BX.err ? 'Error' : 'Starting')}</div>
          ${BX.err ? `<p class="small bx-bad">${esc(BX.err)}</p>` : ''}
          <dl class="bx-dl"><div><dt>Organoid</dt><dd>${o.name}, day ${o.day}</dd></div><div><dt>Time</dt><dd id="bx-time">—</dd></div><div><dt>Bursts</dt><dd id="bx-bursts">—</dd></div><div><dt>Mean rate</dt><dd id="bx-rate">—</dd></div></dl>
          <div class="bx-ctl row"><label>Speed <select data-change="bx-speed">${[0.5, 1, 2, 4].map((v) => `<option value="${v}" ${BX.speed === v ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
            <label class="bx-chk"><input type="checkbox" data-change="bx-plastic" ${!S || S.info().plasticity ? 'checked' : ''}> Plasticity (learning)</label>
            <button class="btn ghost sm" data-act="bx-pause">${S && S.info().paused ? 'Resume' : 'Pause'}</button><button class="btn ghost sm" data-act="bx-resetw">Reset learning</button></div>
          <p class="fine">A model: 160 simulated neurons (Izhikevich 2003${cite('iz03', 'model')}), 80% excitatory, wired by distance, with synapses that tire during bursts and a dopamine-gated learning rule${cite('iz07', 'rule')}. No living cells are involved.</p></section></div>
      <section class="card"><div class="card-h"><h2>Spikes on each electrode</h2><span class="muted small">Last 4 seconds, newest on the right</span></div>
        <div class="bx-plot bx-live"><canvas id="bx-raster" class="bx-raster" role="img" aria-label="Spike raster: one row per electrode, a tick for each detected spike, lines for stimulation and reward"></canvas><div class="bx-tip" hidden></div></div>
        <ul class="bx-leg"><li><i class="bx-k spike"></i>Spike</li><li><i class="bx-k stim"></i>Stimulation</li><li><i class="bx-k rew"></i>Reward</li><li><i class="bx-k burst"></i>Network burst</li></ul></section>
      <section class="card"><div class="card-h"><h2>Raw signal, electrode ${BX.el}</h2><span class="muted small">Last 100 ms at 30 kHz, ±150 µV</span></div>
        <canvas id="bx-trace" class="bx-trace" role="img" aria-label="Simulated raw voltage on the selected electrode over the last 100 milliseconds"></canvas>
        <p class="fine">Spikes are negative dips of tens of microvolts. Stimulation pulses are far larger and clip off the scale, so real systems blank the first milliseconds after each pulse.</p></section>`;
  }

  /* ══ tab: experiments ══ */
  const runBtn = (p, label) => BX.run ? (BX.run.p === p ? `<div class="bx-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(BX.run.f * 100)}" aria-label="${label} progress"><i id="bx-prog-${p}" style="width:${Math.round(BX.run.f * 100)}%"></i></div><button class="btn ghost sm" data-act="bx-abort">Stop</button>` : `<button class="btn" disabled>${label}</button>`) : `<button class="btn" data-act="bx-run" data-p="${p}" ${BX.sess ? '' : 'disabled'}>${label}</button>`;
  function expTab() {
    const o = org(), R = load(), th = (R.threshold || {})[o.id], rw = (R.reward || {})[o.id], rb = (R.readback || {})[o.id], runs = ((R.rewardRuns || [])).filter((x) => x.org === o.id);
    const wins = runs.filter((x) => x.r > x.c).length;
    return `<p class="small muted">Each experiment runs on fresh copies of ${o.name} (day ${o.day}), faster than real time, and takes about 5 to 15 seconds. Choose another organoid in the lab to compare ages.</p>
      <section class="card"><div class="card-h"><h2>1 · How much current does it take?</h2></div>
        <p class="small">Stimulates electrode 1 twelve times at each of ten strengths and counts how often the network answers (3 or more extra spikes within 50 ms). In living organoids the current needed rises as they age.${cite('paper', 'paper')}</p>
        <div class="st-go">${runBtn('threshold', 'Run the sweep')}</div>
        ${th ? `${thChart(th)}<p class="small">${o.name} answers half the time at <b>${th.threshold_ua == null ? 'more than 15' : th.threshold_ua} µA</b>.</p>${table(['Strength (µA)', 'Answered', 'Extra spikes, mean'], th.points.map((p) => [p.amplitude_ua, `${Math.round(p.p * 100)}%`, p.mean_spikes]))}` : ''}</section>
      <section class="card"><div class="card-h"><h2>2 · Can a reward teach it?</h2></div>
        <p class="small">Stimulates electrode 1 a hundred times. Whenever the far-side electrodes (4, 5 and 6) answer more than their recent average, simulated dopamine is released, as some labs do by uncaging dopamine with UV light.${cite('paper', 'paper')} An identical twin gets the same pulses and no reward. Only a simulation can run a perfect twin.</p>
        <div class="st-go">${runBtn('reward', runs.length ? 'Run again' : 'Run with a twin control')}</div>
        ${rw ? `${rwChart(rw)}<p class="small">This run: far-side spikes changed by <b>${sign(rw.change_rewarded)}</b> with reward and <b>${sign(rw.change_control)}</b> without (last 25 trials against the first 25), after ${rw.rewards_given} rewards. Connection strength ended ${sign(rw.weight_change_pct)}% different from the twin.</p>
          ${runs.length > 1 ? `<p class="small">Across your <b>${runs.length} runs</b> on ${o.name}: rewarded <b>${sign(+E.mean(runs.map((x) => x.r)).toFixed(1))}</b>, control <b>${sign(+E.mean(runs.map((x) => x.c)).toFixed(1))}</b> on average; the rewarded copy came out ahead in ${wins} of ${runs.length}.</p>` : '<p class="small muted">One run proves little. Run it a few more times to see the average.</p>'}
          ${table(['Trials', 'Rewarded, mean far-side spikes', 'Control, mean far-side spikes'], [0, 25, 50, 75].map((a) => [`${a + 1}–${a + 25}`, E.mean(rw.rewarded.slice(a, a + 25)).toFixed(1), E.mean(rw.control.slice(a, a + 25)).toFixed(1)]))}` : ''}</section>
      <section class="card"><div class="card-h"><h2>3 · Can we read back what we wrote?</h2></div>
        <p class="small">Stimulates one of four electrodes (1, 3, 5 or 7) at random, 120 times. A simple decoder learns from the first 80 trials, then guesses which electrode was stimulated in the last 40, using spikes from four time windows. Reading an input back out is the first step of reservoir computing, the approach behind organoid speech-recognition tests.${cite('bw', 'Brainoware')}</p>
        <div class="st-go">${runBtn('readback', 'Run the read-back test')}</div>
        ${rb ? `${rbChart(rb)}<p class="small">The input can be read back <b>${Math.round(rb.windows[0].accuracy * 100)}%</b> of the time in the first 25 ms (chance is 25%), falling to <b>${Math.round(rb.windows[2].accuracy * 100)}%</b> by 75–150 ms as the network's own bursts wash it out. Holding information for longer is one of the field's open problems. In this model, cutting every connection makes the early read-back even more accurate: the network adds noise as well as power.</p>
          ${table(['Window', 'Correct', 'Test trials'], rb.windows.map((w) => [`${w.from_ms}–${w.to_ms} ms`, `${Math.round(w.accuracy * 100)}%`, rb.test]))}` : ''}</section>
      <p class="fine">Simulated results from a 160-neuron model, not measurements of living tissue. Results stay in this browser.</p>`;
  }
  const sign = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
  const table = (head, rows) => `<details class="bx-tbl"><summary class="small">Show as a table</summary><div class="tbl-wrap"><table class="tbl compact"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(String(c))}</td>` : `<th scope="row">${esc(String(c))}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  /* ── charts (one axis each, thin marks, hover tips, table views) ── */
  function frame(W, H, l, t, r, b, yTicks, Y, xTicks, X, yFmt, xFmt) {
    return yTicks.map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${yFmt(v)}</text>`).join('')
      + xTicks.map((v) => `<text x="${X(v).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${xFmt(v)}</text>`).join('');
  }
  function thChart(r) {
    const W = 600, H = 230, l = 44, t = 12, rr = 16, b = 40, X = (a) => l + (a / 15) * (W - l - rr), Y = (p) => t + (1 - p) * (H - t - b);
    const pts = r.points, path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.amplitude_ua).toFixed(1)} ${Y(p.p).toFixed(1)}`).join(' ');
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Share of trials the organoid answered at each stimulation strength; half the time at ${r.threshold_ua == null ? 'over 15' : r.threshold_ua} microamps">
      ${frame(W, H, l, t, rr, b, [0, 0.5, 1], Y, [0, 3, 6, 9, 12, 15], X, (v) => `${v * 100}%`, (v) => v)}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Strength (µA)</text>
      ${r.threshold_ua != null ? `<line x1="${X(r.threshold_ua).toFixed(1)}" x2="${X(r.threshold_ua).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-ref"/><text x="${(X(r.threshold_ua) + 5).toFixed(1)}" y="${t + 11}" class="bx-lab">${r.threshold_ua} µA</text>` : ''}
      <path d="${path}" class="bx-line s1"/>
      ${pts.map((p) => `<circle cx="${X(p.amplitude_ua).toFixed(1)}" cy="${Y(p.p).toFixed(1)}" r="4.5" class="bx-dot s1"/><circle cx="${X(p.amplitude_ua).toFixed(1)}" cy="${Y(p.p).toFixed(1)}" r="13" class="bx-hit" data-tip="${esc(`<b>${p.amplitude_ua} µA</b>Answered ${Math.round(p.p * r.repeats)} of ${r.repeats} (${Math.round(p.p * 100)}%)<br>${p.mean_spikes} ± ${p.sd} extra spikes`)}"/>`).join('')}
    </svg><div class="bx-tip" hidden></div></div>`;
  }
  function roll(a, k) { return a.map((_, i) => E.mean(a.slice(Math.max(0, i - k + 1), i + 1))); }
  function rwChart(r) {
    const W = 600, H = 250, l = 40, t = 26, rr = 78, b = 40, n = r.rewarded.length, A = roll(r.rewarded, 10), B = roll(r.control, 10);
    const top = Math.max(5, Math.ceil(Math.max(...A, ...B) / 5) * 5), X = (i) => l + (i / (n - 1)) * (W - l - rr), Y = (v) => t + (1 - v / top) * (H - t - b);
    const line = (s) => s.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
    let ya = Y(A[n - 1]), yb = Y(B[n - 1]); if (Math.abs(ya - yb) < 13) { const m = (ya + yb) / 2, s = ya <= yb ? -1 : 1; ya = m + s * 6.5; yb = m - s * 6.5; }
    const cols = A.map((v, i) => `<rect x="${(X(i) - (W - l - rr) / (n - 1) / 2).toFixed(1)}" y="${t}" width="${((W - l - rr) / (n - 1)).toFixed(2)}" height="${H - t - b}" class="bx-col" data-x="${X(i).toFixed(1)}" data-tip="${esc(`<b>Trial ${i + 1}</b><span><i class="wv-key wv-oura"></i>Rewarded ${v.toFixed(1)}</span><span><i class="wv-key wv-whoop"></i>Control ${B[i].toFixed(1)}</span><em>far-side spikes, 10-trial average</em>`)}"/>`).join('');
    return `<ul class="bx-leg"><li><i class="wv-key wv-oura"></i>Rewarded</li><li><i class="wv-key wv-whoop"></i>Control (no reward)</li></ul>
      <div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Far-side spikes per trial, 10-trial average, for the rewarded organoid and its no-reward twin over ${n} trials">
      ${frame(W, H, l, t, rr, b, [0, top / 2, top], Y, [0, 24, 49, 74, 99].filter((i) => i < n), X, (v) => v, (i) => i + 1)}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Trial</text>
      <line class="bx-cross" x1="0" x2="0" y1="${t}" y2="${H - b}" visibility="hidden"/>
      <path d="${line(B)}" class="bx-line s2"/><path d="${line(A)}" class="bx-line s1"/>
      <circle cx="${X(n - 1).toFixed(1)}" cy="${Y(B[n - 1]).toFixed(1)}" r="4" class="bx-dot s2"/><circle cx="${X(n - 1).toFixed(1)}" cy="${Y(A[n - 1]).toFixed(1)}" r="4" class="bx-dot s1"/>
      <text x="${(X(n - 1) + 8).toFixed(1)}" y="${(ya + 4).toFixed(1)}" class="bx-lab">Rewarded</text><text x="${(X(n - 1) + 8).toFixed(1)}" y="${(yb + 4).toFixed(1)}" class="bx-lab">Control</text>
      ${cols}</svg><div class="bx-tip" hidden></div></div>`;
  }
  function rbChart(r) {
    const W = 600, H = 230, l = 44, t = 14, rr = 84, b = 40, n = r.windows.length, bw = 44, step = (W - l - rr) / n, Y = (v) => t + (1 - v) * (H - t - b), base = Y(0);
    const bar = (w, i) => { const x = l + step * i + (step - bw) / 2, y = Y(w.accuracy), h = Math.max(0, base - y), rad = Math.min(4, h);
      const d = `M${x} ${base}V${y + rad}Q${x} ${y} ${x + rad} ${y}H${x + bw - rad}Q${x + bw} ${y} ${x + bw} ${y + rad}V${base}Z`;
      return `<path d="${d}" class="bx-bar"/><text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${Math.round(w.accuracy * 100)}%</text>
        <text x="${x + bw / 2}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${w.from_ms}–${w.to_ms} ms</text>
        <rect x="${(x - 10).toFixed(1)}" y="${t}" width="${bw + 20}" height="${H - t - b}" class="bx-col" data-tip="${esc(`<b>${w.from_ms}–${w.to_ms} ms after the pulse</b>${Math.round(w.accuracy * r.test)} of ${r.test} correct (${Math.round(w.accuracy * 100)}%)<em>chance is 25%</em>`)}"/>`; };
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Share of test trials where the decoder named the stimulated electrode, for four time windows after the pulse; chance is 25 percent">
      ${frame(W, H, l, t, rr, b, [0, 0.5, 1], Y, [], () => 0, (v) => `${v * 100}%`, () => '')}
      <text x="${(l + W - rr) / 2}" y="${H - 4}" text-anchor="middle" class="bx-ax">Time window after the pulse</text>
      ${r.windows.map(bar).join('')}
      <line x1="${l}" x2="${W - rr}" y1="${Y(0.25).toFixed(1)}" y2="${Y(0.25).toFixed(1)}" class="bx-ref"/><text x="${W - rr + 6}" y="${(Y(0.25) + 4).toFixed(1)}" class="bx-lab muted">Chance 25%</text>
    </svg><div class="bx-tip" hidden></div></div>`;
  }

  /* ══ tab: API ══ */
  const API_SAMPLE = `const bc = OS.biocompute;                       // version ${OS.biocompute ? OS.biocompute.version : '1.0'}
bc.devices();                                   // the simulator, plus any in-vitro adapters

const s = await bc.open({ organoid: 2 });       // device 'sim' by default
s.on('response', (r) => console.log(r.spikes)); // also: burst, stimulus, reward, rate, state, progress, spike

const r = await s.stimulate({ electrode: 1, amplitude_ua: 4, phase_us: 200 });
r.per_electrode;                                // spikes on each of the 8 electrodes in the window

s.reward({ dose: 1 });                          // simulated dopamine
const rec = await s.record({ ms: 1000 });       // spikes, rates, bursts
const raw = s.trace({ electrode: 1, ms: 20 });  // 30 kHz samples in µV
const res = await s.run('threshold');           // or 'reward', 'readback'
s.close();`;
  const ADAPTER = `OS.biocompute.registerAdapter({
  id: 'my-lab', name: 'Our lab platform', kind: 'in-vitro',   // anything else is refused
  organoids: 4, electrodes_per_organoid: 8, sample_rate_hz: 30000,
  async open(opts) {                       // return an object with any of:
    return { info, stimulate, record, trace, reward, close };   // Myo checks limits first
  }
});`;
  function apiTab() {
    const M = [['devices()', 'Lists devices: the simulator and any registered in-vitro adapters.'], ['open({ device, organoid, seed, speed })', 'Starts a session. Organoid 1–4 on the simulator; a seed makes runs repeatable.'],
      ['session.info()', 'Organoid, culture day, electrode positions, sample rate, time, speed, plasticity.'], ['session.stimulate({ electrode, amplitude_ua, phase_us, pulses, frequency_hz, polarity, window_ms })', 'Charge-balanced biphasic pulses. Resolves with spikes per electrode and first latency after the window.'],
      ['session.reward({ dose })', 'Releases simulated dopamine; with plasticity on, recent spike-timing traces become weight changes.'], ['session.record({ ms })', 'Resolves after ms of simulated time with every spike, rates per electrode and bursts.'],
      ['session.trace({ electrode, ms })', 'Synthesised raw voltage at 30 kHz for the last ms, in microvolts.'], ['session.recent({ ms })', 'The last ms of spikes, stimuli, rewards and bursts, for live views.'],
      ['session.run(protocol, options)', "Runs 'threshold', 'reward' or 'readback' on copies of the organoid; emits progress; accepts an AbortSignal."], ['session.set({ speed, paused, plasticity, reset_learning })', 'Changes how the session runs.'],
      ['session.on(type, fn) / off', 'Events: spike, burst, stimulus, response, reward, rate (each second), progress, result, state.'], ['registerAdapter(adapter)', 'Connects a real in-vitro platform behind the same calls. Only kind "in-vitro" is accepted.']];
    const L = OS.biocompute ? OS.biocompute.limits : {};
    const lim = [['Strength', `${L.amplitude_ua[0]}–${L.amplitude_ua[1]} µA`], ['Phase length', `${L.phase_us[0]}–${L.phase_us[1]} µs`], ['Charge per phase', `up to ${L.charge_per_phase_nc} nC`], ['Pulses per call', `${L.pulses[0]}–${L.pulses[1]}`], ['Train frequency', `${L.frequency_hz[0]}–${L.frequency_hz[1]} Hz`], ['Response window', `${L.window_ms[0]}–${L.window_ms[1]} ms`]];
    return `<section class="card"><div class="card-h"><h2>OS.biocompute</h2><span class="muted small">One interface for the simulator today and lab platforms later</span></div>
        <pre class="bci-code"><code>${esc(API_SAMPLE)}</code></pre>
        <p class="small">Times are simulated milliseconds since the session opened. Errors are thrown as <code>OS.biocompute.Error</code> with a <code>code</code>: ${OS.biocompute.errors.map((c) => `<code>${c}</code>`).join(', ')}.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Try it</h2><span class="muted small">${BX.sess ? `Live session ${BX.sess.id}` : 'Starting a session…'}</span></div>
          <div class="bx-try">${[['info', 'info()'], ['stim', `stimulate(${org().amp50 + 1} µA)`], ['rec', 'record(1 s)'], ['trace', 'trace(20 ms)'], ['reward', 'reward()'], ['bad', 'stimulate(15 µA, 500 µs)']].map(([k, l]) => `<button class="btn ghost sm" data-act="bx-try" data-k="${k}" ${BX.sess ? '' : 'disabled'}><code>${esc(l)}</code></button>`).join('')}</div>
          <pre class="bci-con" id="bx-out" aria-live="polite">${esc(BX.tries.join('\n\n')) || 'Results appear here.'}</pre></section>
        <section class="card"><div class="card-h"><h2>Live events</h2><span class="muted small">Newest first</span></div><pre class="bci-con" id="bx-con" aria-live="off">${esc(BX.con.map((m) => JSON.stringify(m)).join('\n'))}</pre></section></div>
      <section class="card"><div class="card-h"><h2>Methods</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">OS.biocompute methods</caption><thead><tr><th scope="col">Call</th><th scope="col">What it does</th></tr></thead>
        <tbody>${M.map(([c, d]) => `<tr><th scope="row"><code>${esc(c)}</code></th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Limits</h2><span class="muted small">Checked before any device sees a call</span></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Stimulation limits</caption><tbody>${lim.map(([a, b]) => `<tr><th scope="row">${a}</th><td class="num">${b}</td></tr>`).join('')}</tbody></table></div>
          <p class="fine">Pulses are always charge-balanced (equal and opposite phases), which protects electrodes and tissue in real systems. These are simulator limits, not a lab safety protocol.</p></section>
        <section class="card"><div class="card-h"><h2>Connecting a lab platform</h2></div><pre class="bci-code small"><code>${esc(ADAPTER)}</code></pre>
          <p class="small">A research group with access to a remote organoid platform can wrap that platform's own client in an adapter and reuse Myo's pages and protocols. Myo ships no adapter for any company's platform.</p></section></div>`;
  }

  /* ══ tab: ethics and sources ══ */
  function ethicsTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Donors and consent</h2></div><p class="small">Organoids start from stem cells, usually reprogrammed from donated skin or blood cells. Donors should know their cells may be used to build computing systems, and be able to say no. Researchers proposing organoid intelligence call for ethics to be built into the work from the start.${cite('oi', 'OI')}</p></section>
        <section class="card"><div class="card-h"><h2>Could an organoid feel anything?</h2></div><p class="small">Today's organoids are a few millimetres across, with no senses, no blood supply and none of the brain structures linked to awareness. There is no evidence they are conscious. A 2022 study that taught neurons in a dish to play a simple game called them "sentient",${cite('kg', 'study')} a word many scientists disputed. As organoids grow more complex, the question needs ongoing, independent review.</p></section>
        <section class="card"><div class="card-h"><h2>Hype check</h2></div><ul class="small bc-ref"><li>The brain's efficiency is real; today's organoid systems are tiny and do simple tasks.</li><li>Learning results in living cultures are small and vary from run to run, so they need controls and repeats.</li><li>Organoids still live for weeks to months, so experiments must be rebuilt as they are replaced.${cite('paper', 'paper')}</li></ul></section>
        <section class="card"><div class="card-h"><h2>Myo's boundaries</h2></div><ul class="small bc-ref"><li>Everything on this page is a simulation. No living cells are involved.</li><li>Myo never stimulates a person. The API accepts adapters for in-vitro platforms only.</li><li>Myo is not affiliated with FinalSpark or any lab named here, and uses none of their data or logos.</li><li>Education and research software, not medical advice.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol></section>`;
  }

  /* ── live drawing: raster, trace, map glow, readouts ── */
  function colors() { const cs = getComputedStyle(document.documentElement); const g = (n, d) => (cs.getPropertyValue(n) || d).trim() || d; return { fg: g('--fg', '#1f2a44'), muted: g('--muted', '#6b7280'), line: g('--line', '#e5e7eb'), card2: g('--card-2', '#f3f4f6'), stim: g('--wv-oura', '#2a78d6'), rew: g('--wv-health', '#0f8a68') }; }
  function fit(c, h) { const r = window.devicePixelRatio || 1, w = c.clientWidth; if (!w) return null; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h }; }
  function draw() {
    BX.raf = requestAnimationFrame(draw);
    if (++BX.frame % 3) return;                                   // about 20 fps
    const S = BX.sess; if (!S || location.hash.slice(1) !== 'biocompute') return;
    const rc = document.getElementById('bx-raster'); if (!rc) return;
    const C = colors(), rec = S.recent({ ms: 4000 }), now = rec.t_ms, rowH = 22, top = 6, lab = 30, H = top + rowH * 8 + 20;
    const R = fit(rc, H); if (!R) return; const { x, w } = R, X = (t) => lab + ((t - (now - 4000)) / 4000) * (w - lab - 6);
    x.fillStyle = C.stim; x.globalAlpha = 0.14; rec.bursts.forEach((b) => { const a = Math.max(lab, X(b.t_ms)), z = X(b.t_ms + b.duration_ms); if (z > a) x.fillRect(a, top, z - a, rowH * 8); });
    if (rec.in_burst) { x.fillRect(X(now - 60), top, w - 6 - X(now - 60), rowH * 8); } x.globalAlpha = 1;
    x.strokeStyle = C.line; x.lineWidth = 1; for (let e = 0; e <= 8; e++) { x.beginPath(); x.moveTo(lab, top + e * rowH + 0.5); x.lineTo(w - 6, top + e * rowH + 0.5); x.stroke(); }
    x.fillStyle = C.muted; x.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'; x.textBaseline = 'middle';
    for (let e = 0; e < 8; e++) x.fillText(`E${e + 1}`, 2, top + e * rowH + rowH / 2);
    x.textBaseline = 'alphabetic'; [0, 1, 2, 3, 4].forEach((s) => { const xx = X(now - s * 1000); x.fillText(s ? `−${s} s` : 'now', Math.min(w - 30, Math.max(lab, xx - 10)), H - 4); });
    x.strokeStyle = C.fg; x.globalAlpha = 0.75; x.beginPath();
    rec.spikes.forEach(([t, e]) => { const xx = Math.round(X(t)) + 0.5, y = top + (e - 1) * rowH; x.moveTo(xx, y + 4); x.lineTo(xx, y + rowH - 4); }); x.stroke(); x.globalAlpha = 1;
    x.lineWidth = 2; x.strokeStyle = C.stim; rec.stimuli.forEach(([t, e]) => { const xx = X(t); x.beginPath(); x.moveTo(xx, top); x.lineTo(xx, top + rowH * 8); x.stroke(); x.fillStyle = C.stim; x.beginPath(); x.arc(xx, top + (e - 0.5) * rowH, 4, 0, 7); x.fill(); });
    x.strokeStyle = C.rew; x.setLineDash([4, 3]); rec.rewards.forEach((t) => { const xx = X(t); x.beginPath(); x.moveTo(xx, top); x.lineTo(xx, top + rowH * 8); x.stroke(); }); x.setLineDash([]);
    BX.rec = rec; BX.rasterX = { lab, w, top, rowH, now };
    // trace
    const tc = document.getElementById('bx-trace');
    if (tc) {
      const T = fit(tc, 120); if (T) { const tr = S.trace({ electrode: BX.el, ms: 100 }), s = tr.samples, n = s.length, cols = Math.max(1, T.w), mid = 60, k = 55 / 150;
        T.x.strokeStyle = C.line; T.x.beginPath(); T.x.moveTo(0, mid + 0.5); T.x.lineTo(T.w, mid + 0.5); T.x.stroke();
        T.x.strokeStyle = C.fg; T.x.lineWidth = 1; T.x.beginPath();
        for (let c = 0; c < cols; c++) { let lo = Infinity, hi = -Infinity; const a = Math.floor((c / cols) * n), z = Math.max(a + 1, Math.floor(((c + 1) / cols) * n)); for (let i = a; i < z; i++) { const v = s[i]; if (v < lo) lo = v; if (v > hi) hi = v; } const cl = (v) => Math.max(-150, Math.min(150, v)); T.x.moveTo(c + 0.5, mid - cl(hi) * k); T.x.lineTo(c + 0.5, mid - cl(lo) * k + 1); }
        T.x.stroke(); T.x.fillStyle = C.muted; T.x.font = '11px ui-monospace, monospace'; T.x.fillText('+150 µV', 4, 12); T.x.fillText('−150 µV', 4, 116); T.x.fillText('100 ms', T.w - 46, 116); }
    }
    // map glow and readouts, once a second is plenty for the numbers
    const per = new Array(8).fill(0); rec.spikes.forEach(([t, e]) => { if (t > now - 1000) per[e - 1]++; });
    per.forEach((r, e) => { const g = document.getElementById(`bx-g${e + 1}`); if (g) g.style.opacity = Math.min(1, r / 40).toFixed(2); });
    if (BX.frame % 30 === 0) {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('bx-time', fmtMs(now)); set('bx-bursts', `${rec.bursts.length} in the last 4 s`); set('bx-rate', `${(E.mean(per)).toFixed(1)} spikes/s per electrode`);
    }
  }

  /* ── tooltips for charts and the raster ── */
  function onMove(ev) {
    const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot) return;
    const tip = plot.querySelector('.bx-tip'), box = plot.getBoundingClientRect();
    if (plot.classList.contains('bx-live')) {
      const R = BX.rasterX, rec = BX.rec; if (!R || !rec) return;
      const px = ev.clientX - box.left, py = ev.clientY - box.top, e = Math.floor((py - R.top) / R.rowH) + 1;
      if (px < R.lab || e < 1 || e > 8) { tip.hidden = true; return; }
      const t = R.now - 4000 + ((px - R.lab) / (R.w - R.lab - 6)) * 4000, n = rec.spikes.filter(([s, el]) => el === e && Math.abs(s - t) <= 50).length;
      tip.innerHTML = `<b>Electrode ${e}</b>${((R.now - t) / 1000).toFixed(1)} s ago<span>${n} spike${n === 1 ? '' : 's'} within ±50 ms</span>`;
    } else {
      const el = ev.target.closest('[data-tip]'); const cross = plot.querySelector('.bx-cross');
      if (!el) { tip.hidden = true; if (cross) cross.setAttribute('visibility', 'hidden'); return; }
      tip.innerHTML = el.dataset.tip;
      if (cross && el.dataset.x) { cross.setAttribute('x1', el.dataset.x); cross.setAttribute('x2', el.dataset.x); cross.setAttribute('visibility', 'visible'); }
    }
    tip.hidden = false; const tw = tip.offsetWidth, x = ev.clientX - box.left + 14; tip.style.left = `${Math.max(0, x + tw > box.width ? x - tw - 28 : x)}px`; tip.style.top = `${Math.max(0, ev.clientY - box.top - 10)}px`;
  }
  function onLeave(ev) { const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || plot.contains(ev.relatedTarget)) return; const tip = plot.querySelector('.bx-tip'); if (tip) tip.hidden = true; const c = plot.querySelector('.bx-cross'); if (c) c.setAttribute('visibility', 'hidden'); }

  /* ── register ── */
  OS.register('biocompute', {
    title: 'Biocomputing', icon: 'organoid',
    render() {
      if (!E || !OS.biocompute) return `${OS.ui.head('Biocomputing', 'Biocomputing', '')}<section class="card"><p>The organoid engine did not load. Reload the page.</p></section>`;
      const body = BX.tab === 'lab' ? labTab() : BX.tab === 'exp' ? expTab() : BX.tab === 'api' ? apiTab() : BX.tab === 'ethics' ? ethicsTab() : aboutTab();
      return `${OS.ui.head('Biocomputing · living neurons as computers', 'Biocomputing', 'How labs compute with lab-grown human neurons, a simulated organoid you can stimulate and teach, and the Myo Biocompute API.')}
        <div class="bx"><div class="seg kt-tabs" role="tablist" aria-label="Biocomputing">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BX.tab === k}" data-act="bx-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Simulation and education. Myo is not affiliated with any biocomputing company, involves no living cells, and never stimulates a person.</p></div>`;
    },
    mount(root) {
      if (!E || !OS.biocompute) return;
      ensureSession();
      if (!BX.raf) BX.raf = requestAnimationFrame(draw);
      root.addEventListener('pointermove', onMove); root.addEventListener('pointerout', onLeave);
      return () => {
        root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerout', onLeave);
        if (location.hash.slice(1) !== 'biocompute') { cancelAnimationFrame(BX.raf); BX.raf = 0; if (BX.run && BX.run.ac) BX.run.ac.abort(); closeSession(); }
      };
    }
  });

  OS.act('bx-tab', (el) => { BX.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'about'; OS.render(); window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('bx-org', (el) => { const id = +el.dataset.o; if (id === BX.org || BX.run) return; BX.org = id; BX.last = null; BX.amp = Math.min(15, org().amp50 + 1); closeSession(); OS.render(); });
  OS.act('bx-el', (el) => { BX.el = Math.min(8, Math.max(1, +el.dataset.e || 1)); OS.render(); });
  OS.change('bx-amp', (el) => { BX.amp = +el.value || 4; OS.render(); });
  OS.change('bx-ph', (el) => { BX.ph = +el.value || 200; OS.render(); });
  OS.change('bx-pulses', (el) => { BX.pulses = +el.value || 1; });
  OS.change('bx-speed', (el) => { BX.speed = +el.value || 1; if (BX.sess) BX.sess.set({ speed: BX.speed }); });
  OS.change('bx-plastic', (el) => { if (BX.sess) BX.sess.set({ plasticity: el.checked }); });
  OS.act('bx-pause', () => { if (!BX.sess) return; BX.sess.set({ paused: !BX.sess.info().paused }); OS.render(); });
  OS.act('bx-resetw', () => { if (!BX.sess) return; BX.sess.set({ reset_learning: true }); OS.toast('Learning reset: connections are back to where they started'); });
  OS.act('bx-stim', async () => {
    if (!BX.sess) return;
    try { BX.last = await BX.sess.stimulate({ electrode: BX.el, amplitude_ua: BX.amp, phase_us: BX.ph, pulses: BX.pulses, frequency_hz: 20 }); if (location.hash.slice(1) === 'biocompute' && BX.tab === 'lab') OS.render(); } catch (e) { OS.toast(e.message); }
  });
  OS.act('bx-reward', () => { if (!BX.sess) return; try { const r = BX.sess.reward({ dose: 1 }); OS.toast(r.note); } catch (e) { OS.toast(e.message); } });
  OS.act('bx-run', async (el) => {
    const p = el.dataset.p; if (!BX.sess || BX.run || !['threshold', 'reward', 'readback'].includes(p)) return;
    const ac = new AbortController(), oid = BX.org; BX.run = { p, f: 0, ac };
    const off = BX.sess.on('progress', (m) => { if (!BX.run) return; BX.run.f = m.fraction; const bar = document.getElementById(`bx-prog-${p}`); if (bar) { bar.style.width = `${Math.round(m.fraction * 100)}%`; bar.parentElement.setAttribute('aria-valuenow', Math.round(m.fraction * 100)); } });
    OS.render();
    try {
      const res = await BX.sess.run(p, { electrode: 1, signal: ac.signal });
      store((d) => { d[p] = d[p] || {}; d[p][oid] = res; if (p === 'reward') d.rewardRuns = (d.rewardRuns || []).concat([{ org: oid, r: res.change_rewarded, c: res.change_control, seed: res.seed }]).slice(-60); });
      OS.toast(p === 'threshold' ? 'Sweep finished' : p === 'reward' ? 'Reward run finished' : 'Read-back test finished');
    } catch (e) { if (e.code !== 'aborted') OS.toast(e.message); } finally { off(); BX.run = null; if (location.hash.slice(1) === 'biocompute') OS.render(); }
  });
  OS.act('bx-abort', () => { if (BX.run) BX.run.ac.abort(); });
  OS.act('bx-try', async (el) => {
    const S = BX.sess; if (!S) return; const k = el.dataset.k, a = org().amp50 + 1;
    const call = { info: 's.info()', stim: `await s.stimulate({ electrode: 1, amplitude_ua: ${a} })`, rec: 'await s.record({ ms: 1000 })', trace: 's.trace({ electrode: 1, ms: 20 })', reward: 's.reward({ dose: 1 })', bad: 'await s.stimulate({ electrode: 1, amplitude_ua: 15, phase_us: 500 })' }[k];
    let out;
    try {
      const r = k === 'info' ? S.info() : k === 'stim' ? await S.stimulate({ electrode: 1, amplitude_ua: a }) : k === 'rec' ? await S.record({ ms: 1000 }) : k === 'trace' ? S.trace({ electrode: 1, ms: 20 }) : k === 'reward' ? S.reward({ dose: 1 }) : await S.stimulate({ electrode: 1, amplitude_ua: 15, phase_us: 500 });
      const show = k === 'rec' ? { ...r, spikes: `[${r.spikes.length} spikes] ${JSON.stringify(r.spikes.slice(0, 2))} …` } : k === 'trace' ? { ...r, samples: `Float32Array(${r.samples.length}) [${Array.from(r.samples.slice(0, 4), (v) => v.toFixed(1)).join(', ')}, …]` } : k === 'info' ? { ...r, electrodes: `[${r.electrodes.length} electrodes]` } : r;
      out = `> ${call}\n${JSON.stringify(show, null, 1)}`;
    } catch (e) { out = `> ${call}\n${e.name} (${e.code}): ${e.message}`; }
    BX.tries.unshift(out); BX.tries = BX.tries.slice(0, 4);
    const pre = document.getElementById('bx-out'); if (pre) pre.textContent = BX.tries.join('\n\n');
  });

  OS.biocomputePage = { status() { const R = load(), n = (R.rewardRuns || []).length + Object.keys(R.threshold || {}).length + Object.keys(R.readback || {}).length; return n ? [`${n} simulated experiment${n > 1 ? 's' : ''} run`, 'good'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — SPIKING BRAIN ENGINE: a small brain-inspired spiking network that learns to steer a body, and OS.brain ═══
   Regions   · sensory (Poisson neurons tuned to a direction or a value), command (which goal is active), association
               (leaky integrate-and-fire, one group per direction, each neuron preferring one command), motor (two
               opposing pools per motor with lateral inhibition), reflex (fixed wiring from a reflex sensor straight to
               the motor pools, like a brainstem arc) and dopamine (fires above baseline when things go better than
               expected). 1 ms steps; association → motor synapses have 1–14 ms conduction delays.
   Learning  · six rules, each switchable: spike timing (STDP), eligibility traces, reward (dopamine as a temporal-
               difference error), a sliding threshold (BCM), homeostatic scaling, and a surprise gate (acetylcholine-like).
               Only association → motor synapses learn; the reflex arc is hard-wired.
   Commands  · with command gating on, association neurons that prefer the other command are inhibited, so each
               command learns on its own synapses (context-dependent gating). Off, every command shares them.
   Growing up· five phases: overproduce, critical period, prune, myelinate, consolidate (tag the strongest synapses).
   Bodies    · a body is a manifest (sensors, motors, commands) and a plugin (sense, act, reward). Two ship: Forager
               (steer toward or away from a light in an arena) and Tracker (follow or evade a moving target on a line).
   A teaching model written for Myo. It is not a model of any company's system and never drives anything on a person. */
(function (root) {
  'use strict';
  const NB = 8, NS = 6, NR = 3, NC = 6, NH = 8, NM = 12, NDA = 8, RING = 16;
  const DEC = Math.exp(-1 / 20), DTR = Math.exp(-1 / 20), DRATE = Math.exp(-1 / 80);
  const RMAX = 60, RBG = 1, KAPPA = 2.5, SIG = 0.25;
  const P = { WSH: 0.2, WCE: 0.04, WCI: -0.6, WRF: 0.4, WINH: 0.25, WMAX: 0.6, W0: [0.06, 0.16], AP: 1, AM: 0.3, LR: 0.0001, HEBB: 0.25,
    MUH: 0.004, SDH: 0.06, MUM: 0.03, SDM: 0.11, NU0: 15, ACHREF: 0.25, TC: 400, HC: 0.02 };
  const RULES = [
    { id: 'stdp', name: 'Spike timing (STDP)', does: 'A synapse strengthens when its input fires just before the output, and weakens when it fires just after.' },
    { id: 'trace', name: 'Eligibility traces', does: 'Each synapse remembers its recent timing for about a second, so a reward that arrives later can still find it.' },
    { id: 'reward', name: 'Reward (dopamine)', does: 'Dopamine reports "better or worse than expected" and turns remembered timing into lasting change.' },
    { id: 'bcm', name: 'Sliding threshold (BCM)', does: 'Neurons that have been very busy find it harder to strengthen further, which keeps any one from taking over.' },
    { id: 'homeo', name: 'Homeostatic scaling', does: 'Once a second each motor neuron nudges all its inputs up or down to stay near a target firing rate.' },
    { id: 'neuromod', name: 'Surprise gate (acetylcholine)', does: 'Learning speeds up when outcomes are surprising and slows when they are predictable.' }];
  const PHASES = [
    { id: 'newborn', name: 'Newborn', lr: 2, delay: [6, 14], note: 'Every possible synapse, slow unmyelinated wiring' },
    { id: 'infant', name: 'Infant', lr: 2, delay: [5, 12], note: 'Critical period: plasticity at its highest' },
    { id: 'child', name: 'Child', lr: 1.2, delay: [4, 9], prune: 0.5, note: 'Prunes the weakest half of its synapses' },
    { id: 'teen', name: 'Adolescent', lr: 0.8, delay: [1, 3], note: 'Myelination: signals travel much faster' },
    { id: 'adult', name: 'Adult', lr: 0.4, delay: [1, 3], tag: 0.25, note: 'Consolidates its strongest quarter; learns more slowly' }];

  /* ── random numbers: seeded, so twins and reruns match ── */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const BIN_A = Array.from({ length: NB }, (_, b) => wrap((b * 2 * Math.PI) / NB));   // 0°, 45°, … 180°, −135°, … −45°
  const BIN_V = Array.from({ length: NB }, (_, b) => -1 + (2 * b + 1) / NB);          // value bins across −1…1

  /* ══ bodies ══ */
  const FORAGER = {
    id: 'forager', name: 'Forager', kind: 'simulated',
    about: 'A small creature in a square arena that can only turn. Seek: steer to the light. Flee: steer away from it.',
    manifest: { sensors: [{ id: 'light', kind: 'bearing', label: 'Direction of the light' }, { id: 'wall', kind: 'bearing', reflex: 'turn', label: 'Wall close by (reflex)' }],
      motors: [{ id: 'turn', kind: 'opponent', label: 'Turn', neg: 'Left', pos: 'Right' }], commands: ['seek', 'flee'], command_labels: { seek: 'Seek the light', flee: 'Flee the light' } },
    create(rand) {
      const SPEED = 0.12, WMAXT = 2.6, REACH = 0.06, NEAR = 0.14, ESCAPE = 0.42;
      const B = { x: 0.5, y: 0.5, h: 0, dh: 0, tx: 0.2, ty: 0.2, catches: 0, caught: 0, escapes: 0, trail: [], mode: 'seek', bonus: 0 };
      const bearing = () => wrap(Math.atan2(B.ty - B.y, B.tx - B.x) - B.h);
      const wallD = () => Math.min(B.x, 1 - B.x, B.y, 1 - B.y);
      function place(cmd) {
        if (cmd === 'flee') {   // 0.22 away, toward the nearest walls when there is room, so escaping leads back into the open; never squeezed into a corner on top of the creature
          let ux = B.x - 0.5, uy = B.y - 0.5; if (Math.hypot(ux, uy) < 0.08) { const r = rand() * 2 * Math.PI; ux = Math.cos(r); uy = Math.sin(r); }
          const base = Math.atan2(uy, ux), ok = (v) => v > 0.05 && v < 0.95;
          for (let k = 0; k < 24; k++) {
            const a = base + (rand() - 0.5) * (k < 8 ? 1.2 : k < 16 ? 3 : 2 * Math.PI), lx = B.x + 0.22 * Math.cos(a), ly = B.y + 0.22 * Math.sin(a);
            if (ok(lx) && ok(ly)) { B.tx = lx; B.ty = ly; return; }
          }
          const c = Math.atan2(0.5 - B.y, 0.5 - B.x); B.tx = clamp(B.x + 0.22 * Math.cos(c), 0.05, 0.95); B.ty = clamp(B.y + 0.22 * Math.sin(c), 0.05, 0.95);
        } else { let k = 0; do { B.tx = 0.1 + 0.8 * rand(); B.ty = 0.1 + 0.8 * rand(); } while (Math.hypot(B.tx - B.x, B.ty - B.y) < 0.4 && ++k < 20); }
      }
      function reset() { B.x = 0.2 + 0.6 * rand(); B.y = 0.2 + 0.6 * rand(); B.h = wrap(rand() * 2 * Math.PI); B.catches = 0; B.caught = 0; B.escapes = 0; B.trail = []; place(B.mode); }
      reset();
      return {
        reset,
        sense() {
          const d = [[B.x, Math.PI], [1 - B.x, 0], [B.y, -Math.PI / 2], [1 - B.y, Math.PI / 2]].sort((a, b) => a[0] - b[0])[0];
          return { light: { angle: bearing(), salience: 1 }, wall: { angle: wrap(d[1] - B.h), salience: d[0] < NEAR ? 1 - d[0] / NEAR : 0 } };
        },
        act(m, dt, cmd) {
          if (cmd !== B.mode) { B.mode = cmd; place(cmd); }   // a new goal gets a fresh light
          B.dh = clamp(m.turn || 0, -1, 1); B.h = wrap(B.h + WMAXT * B.dh * dt / 1000);
          B.x = clamp(B.x + Math.cos(B.h) * SPEED * dt / 1000, 0.01, 0.99); B.y = clamp(B.y + Math.sin(B.h) * SPEED * dt / 1000, 0.01, 0.99);
          if (B.trail.push([B.x, B.y]) > 120) B.trail.shift();
          const d = Math.hypot(B.tx - B.x, B.ty - B.y);
          if (d < REACH) { if (cmd === 'flee') { B.caught++; B.bonus = -3; } else { B.catches++; B.bonus = 3; } place(cmd); return cmd === 'flee' ? 'caught' : 'catch'; }
          if (cmd === 'flee' && d > ESCAPE) { B.escapes++; B.bonus = 3; place(cmd); return 'escape'; }
          return null;
        },
        reward(cmd) {   // value = facing the light (seek) or facing away (flee); reward = how much the last turn raised it
          const a = bearing(), bonus = B.bonus; B.bonus = 0; if (wallD() < NEAR || Math.abs(a) < 0.17 || Math.abs(a) > 2.97) return bonus;   // the wall reflex has control
          return (cmd === 'flee' ? -1 : 1) * Math.sign(a) * B.dh + bonus;
        },
        want(cmd) { const a = bearing(); return wallD() < NEAR || Math.abs(a) < 0.44 || Math.abs(a) > 2.7 ? 0 : (cmd === 'flee' ? -1 : 1) * Math.sign(a); },   // which way the turn should go now; 0: no clear side, or the reflex has control
        score() { return { catches: B.catches, escapes: B.escapes, caught: B.caught }; },
        state() { return { x: B.x, y: B.y, h: B.h, tx: B.tx, ty: B.ty, trail: B.trail.slice(), catches: B.catches, escapes: B.escapes, caught: B.caught }; }
      };
    }
  };
  const TRACKER = {
    id: 'tracker', name: 'Tracker', kind: 'simulated',
    about: 'A cursor on a line that can only slide. Follow: stay on the moving target. Evade: stay away from it.',
    manifest: { sensors: [{ id: 'offset', kind: 'scalar', label: 'Target offset (−1 left … +1 right)' }],
      motors: [{ id: 'slide', kind: 'opponent', label: 'Slide', neg: 'Left', pos: 'Right' }], commands: ['seek', 'flee'], command_labels: { seek: 'Follow the target', flee: 'Evade the target' } },
    create(rand) {
      const VMAX = 0.9, B = { p: 0, q: 0, t: 0, dp: 0, ph: [rand() * 6.28, rand() * 6.28], near: 0, n: 0, trail: [], due: 0 };
      const err = () => clamp((B.q - B.p) / 1.2, -1, 1);
      return {
        reset() { B.p = 0; B.t = 0; B.near = 0; B.n = 0; B.trail = []; B.due = 0; },
        sense() { return { offset: { value: err(), salience: 1 } }; },
        act(m, dt) {
          B.t += dt; const s = B.t / 1000; B.q = 0.55 * Math.sin(0.5 * s + B.ph[0]) + 0.3 * Math.sin(1.3 * s + B.ph[1]);
          B.dp = clamp(m.slide || 0, -1, 1); B.p = clamp(B.p + VMAX * B.dp * dt / 1000, -1, 1); B.n++; if (Math.abs(B.q - B.p) < 0.15) B.near++;
          if ((B.due += dt) >= 50) { B.due -= 50; if (B.trail.push([B.p, B.q]) > 140) B.trail.shift(); }   // the last 7 simulated seconds, every 50 ms
          return null;
        },
        reward(cmd) { const e = err(); if (Math.abs(e) < 0.05) return 0; return (cmd === 'flee' ? -1 : 1) * Math.sign(e) * B.dp; },
        want(cmd) { const e = err(); return Math.abs(e) < 0.15 ? 0 : (cmd === 'flee' ? -1 : 1) * Math.sign(e); },
        score() { return { on_target_pct: B.n ? Math.round((100 * B.near) / B.n) : 0 }; },
        state() { return { p: B.p, q: B.q, trail: B.trail.slice() }; }
      };
    }
  };

  /* ══ the brain ══ */
  function Brain(body, opts) {
    opts = opts || {};
    this.seed = (opts.seed >>> 0) || 7; this.rand = rng(this.seed); const R = this.rand;
    this.def = body; this.body = body.create(rng(this.seed ^ 0x9e3779b9));
    const MF = body.manifest; this.cmds = MF.commands.slice(); this.cmd = 0; this.nCmd = this.cmds.length;
    this.rules = Object.assign({ stdp: true, trace: true, reward: true, bcm: true, homeo: true, neuromod: true }, opts.rules || {});
    this.gating = opts.gating !== false; this.plastic = opts.plasticity !== false; this.lrScale = 1; this.phase = null; this.recordOn = !!opts.record;
    // sensory layout
    this.sens = []; let n = 0;
    MF.sensors.forEach((s) => { const per = s.reflex ? NR : NS; this.sens.push({ id: s.id, kind: s.kind, reflex: !!s.reflex, off: n, per, li: s.reflex ? -1 : this.sens.filter((x) => !x.reflex).length }); n += NB * per; });
    this.cOff = n; n += this.nCmd * NC; this.nS = n;
    this.nL = this.sens.filter((s) => !s.reflex).length; this.nH = this.nL * NB * NH;
    this.nMot = MF.motors.length; this.nM = this.nMot * 2 * NM;
    this.motorIds = MF.motors.map((m) => m.id);
    // which sensory neuron feeds what (precomputed for speed)
    this.sKind = new Int8Array(this.nS); this.sA = new Int32Array(this.nS); this.sB = new Int32Array(this.nS);
    this.sens.forEach((s) => { for (let b = 0; b < NB; b++) for (let k = 0; k < s.per; k++) { const i = s.off + b * s.per + k; this.sKind[i] = s.reflex ? 2 : 1; this.sA[i] = s.reflex ? b : (s.li * NB + b) * NH; this.sB[i] = b; } });
    for (let c = 0; c < this.nCmd; c++) for (let k = 0; k < NC; k++) { const i = this.cOff + c * NC + k; this.sKind[i] = 3; this.sA[i] = c; }
    this.sRate = new Float32Array(this.nS);
    // state
    this.vH = new Float32Array(this.nH); this.refH = new Uint8Array(this.nH); this.inH = new Float32Array(RING * this.nH);
    this.vM = new Float32Array(this.nM); this.refM = new Uint8Array(this.nM); this.inM = new Float32Array(RING * this.nM);
    this.xH = new Float32Array(this.nH); this.yM = new Float32Array(this.nM);
    this.prefH = new Uint8Array(this.nH); for (let h = 0; h < this.nH; h++) this.prefH[h] = h % NH % this.nCmd;
    const NSYN = this.nH * this.nM; this.nSyn = NSYN;
    this.w = new Float32Array(NSYN); this.w0 = new Float32Array(NSYN); this.c = new Float32Array(NSYN); this.d = new Uint8Array(NSYN);
    this.alive = new Uint8Array(NSYN).fill(1); this.tag = new Uint8Array(NSYN);
    for (let k = 0; k < NSYN; k++) { this.w[k] = this.w0[k] = P.W0[0] + (P.W0[1] - P.W0[0]) * R(); this.d[k] = 1 + Math.floor(R() * 3); }
    this.dRange = [1, 3];
    this.nu = new Float32Array(this.nM).fill(P.NU0); this.theta = new Float32Array(this.nM).fill(P.NU0); this.gain = new Float32Array(this.nM).fill(1);
    this.poolRate = new Float32Array(this.nMot * 2); this.poolSp = new Uint16Array(this.nMot * 2); this.motor = new Float32Array(this.nMot);
    this.rbar = 0; this.da = 0; this.ach = 0; this.lastScale = 1; this.t = 0; this.events = 0; this.evWin = []; this.lastR = 0;
    this.acc = { ok: 0, n: 0 }; this.accWin = []; this.accAll = { ok: 0, n: 0 }; this.listeners = null;
    this.rec = { t: new Float64Array(16384), n: new Int16Array(16384), i: 0, len: 0 };
    this.rows = { sensory: [0, this.cOff], command: [this.cOff, this.nS], association: [this.nS, this.nS + this.nH], motor: [this.nS + this.nH, this.nS + this.nH + this.nM], dopamine: [this.nS + this.nH + this.nM, this.nS + this.nH + this.nM + NDA] };
    this.nRows = this.nS + this.nH + this.nM + NDA;
    this.sense();
  }
  const B = Brain.prototype;
  // Gaussian noise from a fixed table: the same statistics as computing it each time, several times faster
  const NT = (() => { const r = rng(12345), t = new Float32Array(8192); for (let i = 0; i < 8192; i += 2) { let u = 0; while (u === 0) u = r(); const v = r(), m = Math.sqrt(-2 * Math.log(u)); t[i] = m * Math.cos(6.283185307 * v); t[i + 1] = m * Math.sin(6.283185307 * v); } return t; })();
  B.g = function () { return NT[(this.rand() * 8192) | 0]; };
  B.emit = function (type, data) { if (this.listeners) this.listeners(type, data); };
  B.spike = function (row) { if (!this.recordOn) return; const r = this.rec, i = r.i; r.t[i] = this.t; r.n[i] = row; r.i = (i + 1) & 16383; if (r.len < 16384) r.len++; };
  B.sense = function () {
    const s = this.body.sense();
    this.sens.forEach((S) => {
      const v = s[S.id] || { salience: 0 }, sal = clamp(v.salience == null ? 1 : v.salience, 0, 1);
      for (let b = 0; b < NB; b++) {
        const tune = S.kind === 'bearing' ? Math.exp(KAPPA * (Math.cos(wrap((v.angle || 0) - BIN_A[b])) - 1)) : Math.exp(-((clamp(v.value || 0, -1, 1) - BIN_V[b]) ** 2) / (2 * SIG * SIG));
        const r = RMAX * sal * tune + (S.reflex ? 0 : RBG);
        for (let k = 0; k < S.per; k++) this.sRate[S.off + b * S.per + k] = r;
      }
    });
    for (let c = 0; c < this.nCmd; c++) for (let k = 0; k < NC; k++) this.sRate[this.cOff + c * NC + k] = c === this.cmd ? 40 : 1;
  };
  // which pool a reflex bin drives: away from the side the wall is on; straight ahead turns left (negative)
  B.reflexPool = function (b) { const a = BIN_A[b]; if (Math.abs(Math.abs(a) - Math.PI) < 0.01) return -1; return a > 0.01 ? 0 : a < -0.01 ? 1 : 0; };

  B.step = function () {
    const t = this.t, slot = t % RING, nH = this.nH, nM = this.nM, R = this.rand, next = ((t + 1) % RING);
    if (t % 10 === 0) this.tick();
    // sensory and command neurons (Poisson)
    for (let i = 0; i < this.nS; i++) {
      if (R() >= this.sRate[i] * 0.001) continue;
      this.spike(i); const k = this.sKind[i];
      if (k === 1) { const h0 = this.sA[i], o = next * nH; for (let u = 0; u < NH; u++) this.inH[o + h0 + u] += P.WSH; }
      else if (k === 2) { const p = this.reflexPool(this.sB[i]); if (p >= 0) { const amp = Math.abs(BIN_A[this.sB[i]]) > 2 ? 0.4 : 1; for (let m = 0; m < this.nMot; m++) { const o = next * nM + m * 2 * NM + p * NM; for (let j = 0; j < NM; j++) this.inM[o + j] += P.WRF * amp; } } }
      else if (k === 3) { const c = this.sA[i], o = next * nH; for (let h = 0; h < nH; h++) this.inH[o + h] += this.prefH[h] === c ? P.WCE : (this.gating ? P.WCI : 0); }
    }
    // association (LIF)
    const oh = slot * nH, ST = this.rules.stdp;
    for (let h = 0; h < nH; h++) {
      this.xH[h] *= DTR;
      if (this.refH[h]) { this.refH[h]--; this.inH[oh + h] = 0; continue; }
      let v = this.vH[h] * DEC + this.inH[oh + h] + P.MUH + P.SDH * this.g(); this.inH[oh + h] = 0; if (v < -2) v = -2;
      if (v >= 1) {
        v = 0; this.refH[h] = 2; this.spike(this.nS + h);
        const base = h * nM;
        for (let j = 0; j < nM; j++) {
          const k = base + j; if (!this.alive[k]) continue;
          this.inM[((t + this.d[k]) % RING) * nM + j] += this.w[k]; this.events++;
          if (ST) this.c[k] -= P.AM * this.yM[j];
        }
        this.xH[h] += 1;
      }
      this.vH[h] = v;
    }
    // motor (LIF, two opposing pools per motor, lateral inhibition)
    const om = slot * nM, on = next * nM;
    for (let j = 0; j < nM; j++) {
      this.yM[j] *= DTR; this.nu[j] *= 0.9995;
      if (this.refM[j]) { this.refM[j]--; this.inM[om + j] = 0; continue; }
      let v = this.vM[j] * DEC + this.inM[om + j] + P.MUM + P.SDM * this.g(); this.inM[om + j] = 0; if (v < -2) v = -2;
      if (v >= 1) {
        v = 0; this.refM[j] = 2; this.spike(this.nS + nH + j); this.nu[j] += 0.5;
        const pool = Math.floor(j / NM); this.poolSp[pool]++;
        const other = (pool ^ 1) * NM; for (let q = 0; q < NM; q++) this.inM[on + other + q] -= P.WINH;
        if (ST) { const gj = this.gain[j]; for (let h = 0; h < nH; h++) { const k = h * nM + j; if (this.alive[k]) this.c[k] += P.AP * gj * this.xH[h]; } }
        this.yM[j] += 1;
      }
      this.vM[j] = v;
    }
    // dopamine neurons (display only: Poisson around a baseline, bursting or pausing with the error)
    if (this.recordOn) { const r = this.rules.reward ? clamp(5 + 60 * this.da, 0, 120) : 5; for (let q = 0; q < NDA; q++) if (R() < r * 0.001) this.spike(this.nS + nH + nM + q); }
    // pool rates (Hz per neuron, 80 ms smoothing) and motor command
    for (let p = 0; p < this.nMot * 2; p++) { this.poolRate[p] = this.poolRate[p] * DRATE + (this.poolSp[p] * 1000 / NM) * (1 - DRATE); this.poolSp[p] = 0; }
    for (let m = 0; m < this.nMot; m++) { const a = this.poolRate[2 * m], b = this.poolRate[2 * m + 1]; this.motor[m] = (b - a) / (a + b + 10); }
    this.t++;
  };

  // every 10 ms: body moves, reward and dopamine, learning, the slower rules
  B.tick = function () {
    const cmd = this.cmds[this.cmd], m = {}; this.motorIds.forEach((id, k) => { m[id] = this.motor[k]; });
    const ev = this.body.act(m, 10, cmd); if (ev) this.emit(ev, { t_ms: this.t, command: cmd });
    // accuracy: when the goal is clearly to one side, is the body turning the right way?
    const side = this.body.want(cmd);
    if (side) { const mv = this.motor[0], v = Math.abs(mv) < 0.05 ? 0.5 : (Math.sign(mv) === side ? 1 : 0); this.acc.n++; this.acc.ok += v; this.accAll.n++; this.accAll.ok += v; }
    this.sense();
    const r = (this.lastR = +this.body.reward(cmd) || 0);
    this.rbar += (r - this.rbar) * 0.002; const delta = r - this.rbar;
    this.da = this.da * 0.7 + delta * 0.3; this.ach += (Math.abs(delta) - this.ach) * 0.02;
    // BCM threshold follows the square of recent activity
    for (let j = 0; j < this.nM; j++) { this.theta[j] += ((this.nu[j] * this.nu[j]) / P.NU0 - this.theta[j]) * 0.001; this.gain[j] = this.rules.bcm ? clamp(P.NU0 / Math.max(1, this.theta[j]), 0.25, 2) : 1; }
    if (this.plastic && this.rules.stdp) {
      const mod = this.rules.reward ? this.da : P.HEBB, mult = this.rules.neuromod ? clamp(0.4 + 1.2 * this.ach / P.ACHREF, 0.4, 2) : 1, lr = P.LR * this.lrScale * mult * mod;
      const W = this.w, C = this.c, A = this.alive, T = this.tag, WM = P.WMAX;
      for (let k = 0; k < this.nSyn; k++) { if (!A[k] || T[k]) continue; const v = W[k] + lr * C[k]; W[k] = v < 0 ? 0 : v > WM ? WM : v; }
    }
    if (this.rules.trace) { const dc = Math.exp(-10 / P.TC); for (let k = 0; k < this.nSyn; k++) this.c[k] *= dc; } else this.c.fill(0);
    if (this.t % 1000 === 0 && this.t) this.second();
  };
  B.second = function () {
    if (this.plastic && this.rules.homeo) {
      let fs = 0;
      for (let j = 0; j < this.nM; j++) { const hc = this.homeoClamp || P.HC, f = clamp(1 + 0.1 * (P.NU0 - this.nu[j]) / P.NU0, 1 - hc, 1 + hc); fs += f; for (let h = 0; h < this.nH; h++) { const k = h * this.nM + j; if (this.alive[k] && !this.tag[k]) this.w[k] = Math.min(P.WMAX, this.w[k] * f); } }
      this.lastScale = fs / this.nM;
    } else this.lastScale = 1;
    this.evWin.push(this.events); this.events = 0; if (this.evWin.length > 5) this.evWin.shift();
    this.accWin.push([this.acc.ok, this.acc.n]); this.acc = { ok: 0, n: 0 }; if (this.accWin.length > 10) this.accWin.shift();
    this.emit('second', null);
  };
  B.run = function (ms) { for (let i = 0; i < ms; i++) this.step(); };
  B.setCommand = function (i) { this.cmd = clamp(i | 0, 0, this.nCmd - 1); this.sense(); };
  B.accuracy = function () { let ok = 0, n = 0; this.accWin.forEach(([a, b]) => { ok += a; n += b; }); ok += this.acc.ok; n += this.acc.n; return n ? ok / n : null; };
  // a probe: freeze learning, run, report turn accuracy for the current command
  B.test = function (ms) {
    const was = this.plastic; this.plastic = false; this.accAll = { ok: 0, n: 0 };
    const s0 = this.body.score(); this.run(ms); const s1 = this.body.score(), A = this.accAll;
    this.plastic = was; this.accAll = { ok: 0, n: 0 };
    const per = {}; for (const k of Object.keys(s1)) per[k] = /_pct$/.test(k) ? s1[k] : +(((s1[k] - (s0[k] || 0)) * 60000) / ms).toFixed(1);
    return { accuracy: A.n ? A.ok / A.n : 0.5, samples: A.n, per_min: per };
  };
  B.resetLearning = function () { this.w.set(this.w0); this.c.fill(0); this.alive.fill(1); this.tag.fill(0); this.nu.fill(P.NU0); this.theta.fill(P.NU0); this.rbar = 0; this.da = 0; this.ach = 0; };
  B.synapses = function () { let a = 0, tg = 0; for (let k = 0; k < this.nSyn; k++) { a += this.alive[k]; tg += this.tag[k]; } return { plastic: this.nSyn, alive: a, tagged: tg }; };
  B.meanDelay = function () { let s = 0, n = 0; for (let k = 0; k < this.nSyn; k++) if (this.alive[k]) { s += this.d[k]; n++; } return n ? s / n : 0; };
  B.prune = function (frac) {
    const idx = []; for (let k = 0; k < this.nSyn; k++) if (this.alive[k] && !this.tag[k]) idx.push(k);
    idx.sort((a, b) => this.w[a] - this.w[b]); const cut = Math.floor(idx.length * frac);
    for (let i = 0; i < cut; i++) { const k = idx[i]; this.alive[k] = 0; this.w[k] = 0; this.c[k] = 0; } return cut;
  };
  B.consolidate = function (frac) {
    const idx = []; for (let k = 0; k < this.nSyn; k++) if (this.alive[k] && !this.tag[k]) idx.push(k);
    idx.sort((a, b) => this.w[b] - this.w[a]); const n = Math.floor(idx.length * frac); for (let i = 0; i < n; i++) this.tag[idx[i]] = 1; return n;
  };
  B.setDelays = function (lo, hi) {
    const [a, b] = this.dRange; for (let k = 0; k < this.nSyn; k++) { const f = b > a ? (this.d[k] - a) / (b - a) : this.rand(); this.d[k] = Math.round(lo + f * (hi - lo)); }
    this.dRange = [lo, hi];
  };
  B.redrawDelays = function (lo, hi) { for (let k = 0; k < this.nSyn; k++) this.d[k] = lo + Math.floor(this.rand() * (hi - lo + 1)); this.dRange = [lo, hi]; };
  B.setPhase = function (id) {
    const p = PHASES.find((x) => x.id === id); if (!p) return null;
    const before = this.synapses(); this.phase = id; this.lrScale = p.lr; this.setDelays(p.delay[0], p.delay[1]);
    const pruned = p.prune ? this.prune(p.prune) : 0, tagged = p.tag ? this.consolidate(p.tag) : 0;
    this.emit('phase', { phase: id, pruned, tagged, synapses: this.synapses(), before }); return { pruned, tagged };
  };
  // what each command has learned: for every direction bin, the pull toward the positive pool minus the negative pool
  B.policy = function () {
    const out = this.cmds.map(() => new Array(NB).fill(0)), nM = this.nM;
    for (let b = 0; b < NB; b++) for (let c = 0; c < this.nCmd; c++) {
      let s = 0, n = 0;
      for (let u = 0; u < NH; u++) { const h = b * NH + u; if (this.prefH[h] !== c) continue; for (let j = 0; j < 2 * NM; j++) { const k = h * nM + j; if (!this.alive[k]) continue; s += (j >= NM ? 1 : -1) * this.w[k]; n++; } }
      out[c][b] = n ? s / (n / 2) / P.WMAX : 0;
    }
    return out;
  };
  // reaction time: hold the goal straight ahead, then jump it 90° to one side and time the first clear turn the right way
  B.reaction = function (trials) {
    const was = this.plastic, real = this.body.sense, times = [];
    const fake = (side) => () => { const o = {}; this.sens.forEach((s) => { o[s.id] = s.reflex ? { angle: 0, salience: 0 } : s.kind === 'bearing' ? { angle: side * Math.PI / 2, salience: 1 } : { value: side * 0.6, salience: 1 }; }); return o; };
    this.plastic = false;
    for (let i = 0; i < (trials || 6); i++) {
      const side = i % 2 ? 1 : -1, want = this.cmds[this.cmd] === 'flee' ? -side : side;
      this.body.sense = fake(0); this.sense(); this.run(250);
      this.body.sense = fake(side); this.sense(); const t0 = this.t; let rt = null;
      for (let k = 0; k < 400; k++) { this.step(); if (this.motor[0] * want > 0.3) { rt = this.t - t0; break; } }
      if (rt != null) times.push(rt);
    }
    this.body.sense = real; this.sense(); this.plastic = was;
    return times.length ? Math.round(mean(times)) : null;
  };

  /* ══ protocols, run on fresh copies ══ */
  function sleepTick() { return new Promise((r) => setTimeout(r, 0)); }
  async function chunked(brain, ms, signal, onProg, done, total) {
    for (let t = 0; t < ms; t += 1000) { if (signal && signal.aborted) throw new BrainError('aborted', 'Stopped'); brain.run(Math.min(1000, ms - t)); if (onProg) onProg((done + t + 1000) / total); if ((t / 1000) % 4 === 3) await sleepTick(); }
  }
  const PROTOCOLS = {
    // which rules matter: the same task with all six rules, then with each one switched off, on a few seeds
    async rules(body, o, signal, onProg) {
      const seed = o.seed || 31, seeds = [seed, seed + 1, seed + 2], TRAIN = o.train_ms || 40000, TEST = 10000, variants = [null].concat(RULES.map((r) => r.id));
      const total = variants.length * seeds.length * (TRAIN + TEST); let done = 0; const rows = [];
      for (const off of variants) {
        const accs = [];
        for (const sd of seeds) {
          const b = new Brain(body, { seed: sd, rules: off ? { [off]: false } : {} }); b.setCommand(0);
          await chunked(b, TRAIN, signal, onProg, done, total); done += TRAIN;
          accs.push(+b.test(TEST).accuracy.toFixed(3)); done += TEST; if (onProg) onProg(done / total); await sleepTick();
        }
        rows.push({ off, name: off ? RULES.find((r) => r.id === off).name : 'All six rules', accuracy: +mean(accs).toFixed(3), runs: accs });
      }
      return { seeds, train_ms: TRAIN, test_ms: TEST, rows };
    },
    async forgetting(body, o, signal, onProg) {
      const TRAIN = o.train_ms || 60000, TEST = 10000, WIN = 5000, seed = o.seed || 11, cmds = body.manifest.commands;
      const total = 2 * (2 * TRAIN + 3 * TEST), out = { seed, train_ms: TRAIN, test_ms: TEST, commands: cmds.slice(0, 2), twins: {} };
      let done = 0;
      for (const gating of [false, true]) {
        const b = new Brain(body, { seed, gating }), curve = [];
        const train = async (ci) => { b.setCommand(ci); for (let t = 0; t < TRAIN; t += WIN) { b.accAll = { ok: 0, n: 0 }; await chunked(b, WIN, signal, onProg, done, total); done += WIN; const A = b.accAll; curve.push({ command: cmds[ci], t_s: (curve.length + 1) * WIN / 1000, accuracy: A.n ? +(A.ok / A.n).toFixed(3) : 0.5 }); } };
        const test = async (ci) => { b.setCommand(ci); if (signal && signal.aborted) throw new BrainError('aborted', 'Stopped'); const r = b.test(TEST); done += TEST; if (onProg) onProg(done / total); await sleepTick(); return +r.accuracy.toFixed(3); };
        await train(0); const a1 = await test(0);
        await train(1); const a2 = await test(0), b2 = await test(1);
        out.twins[gating ? 'gated' : 'shared'] = { first_after_first: a1, first_after_second: a2, second_after_second: b2, curve };
      }
      return out;
    },
    async development(body, o, signal, onProg) {
      const seed = o.seed || 21, TRAIN = o.train_ms || 30000, TEST = 12000, total = PHASES.length * (TRAIN + TEST) + PHASES.length * TRAIN + TEST;
      let done = 0; const b = new Brain(body, { seed }), rows = [];
      b.redrawDelays(6, 14);
      for (const p of PHASES) {
        const r = b.setPhase(p.id); b.setCommand(0);
        await chunked(b, TRAIN, signal, onProg, done, total); done += TRAIN;
        b.events = 0; b.evWin = []; const tr = b.test(TEST); done += TEST; if (onProg) onProg(done / total);
        const ev = Math.round(mean(b.evWin)), syn = b.synapses();
        rows.push({ phase: p.id, name: p.name, synapses: syn.alive, tagged: syn.tagged, pruned: r.pruned, mean_delay_ms: +b.meanDelay().toFixed(1), plasticity: p.lr, accuracy: +tr.accuracy.toFixed(3), events_per_s: ev, reaction_ms: b.reaction(12) });
        await sleepTick();
      }
      // the same network trained for the same total time, but only ever as an adult
      const a = new Brain(body, { seed }); a.lrScale = PHASES[PHASES.length - 1].lr; a.setCommand(0);
      await chunked(a, TRAIN * PHASES.length, signal, onProg, done, total); done += TRAIN * PHASES.length;
      a.events = 0; a.evWin = []; const at = a.test(TEST);
      return { seed, train_ms: TRAIN, rows, adult_only: { accuracy: +at.accuracy.toFixed(3), synapses: a.synapses().alive, events_per_s: Math.round(mean(a.evWin)), reaction_ms: a.reaction(12) } };
    }
  };

  /* ══ OS.brain: the public interface ══ */
  class BrainError extends Error { constructor(code, message) { super(message); this.name = 'BrainError'; this.code = code; } }
  const ERRORS = ['bad_body', 'bad_manifest', 'not_allowed_on_person', 'bad_command', 'bad_rule', 'bad_phase', 'bad_value', 'bad_protocol', 'busy', 'closed', 'aborted'];
  const BODIES = new Map([[FORAGER.id, FORAGER], [TRACKER.id, TRACKER]]);
  const ON_PERSON = ['wearable', 'implant', 'prosthesis', 'prosthetic', 'exoskeleton', 'stimulator', 'person', 'medical'];
  function validate(d) {
    if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !/^[a-z0-9-]{2,32}$/.test(d.id)) throw new BrainError('bad_body', 'A body needs an id of 2–32 lowercase letters, digits or dashes');
    if (ON_PERSON.includes(String(d.kind || '').toLowerCase())) throw new BrainError('not_allowed_on_person', 'Myo never lets a learning controller drive anything worn by, attached to or implanted in a person');
    if (!['simulated', 'robot'].includes(d.kind)) throw new BrainError('bad_body', 'kind must be "simulated" or "robot"');
    const m = d.manifest || {};
    if (!Array.isArray(m.sensors) || !m.sensors.length || m.sensors.length > 4) throw new BrainError('bad_manifest', 'manifest.sensors: 1 to 4 sensors');
    m.sensors.forEach((s) => { if (!s || !s.id || !['bearing', 'scalar'].includes(s.kind)) throw new BrainError('bad_manifest', 'Each sensor needs an id and kind "bearing" (an angle) or "scalar" (−1…1)'); if (s.reflex && s.kind !== 'bearing') throw new BrainError('bad_manifest', 'Reflex sensors must be bearings'); });
    if (!m.sensors.some((s) => !s.reflex)) throw new BrainError('bad_manifest', 'At least one sensor must be learnable (not a reflex)');
    if (!Array.isArray(m.motors) || !m.motors.length || m.motors.length > 2 || m.motors.some((x) => !x || !x.id || x.kind !== 'opponent')) throw new BrainError('bad_manifest', 'manifest.motors: 1 or 2 motors of kind "opponent" (−1…1)');
    if (!Array.isArray(m.commands) || !m.commands.length || m.commands.length > 4 || m.commands.some((c) => typeof c !== 'string')) throw new BrainError('bad_manifest', 'manifest.commands: 1 to 4 names');
    if (typeof d.create !== 'function') throw new BrainError('bad_body', 'A body plugin needs create(rand) returning { reset, sense, act, reward, want, score, state }');
  }
  let NEXT = 1; const OPEN = new Map();
  function open(o) {
    o = o || {};
    const def = BODIES.get(o.body || 'forager'); if (!def) return Promise.reject(new BrainError('bad_body', `No body "${o.body}". Try ${[...BODIES.keys()].join(', ')}`));
    if (o.rules) for (const k of Object.keys(o.rules)) if (!RULES.some((r) => r.id === k)) return Promise.reject(new BrainError('bad_rule', `Unknown rule "${k}"`));
    let brain; try { brain = new Brain(def, { seed: o.seed || ((Math.random() * 1e9) >>> 0), rules: o.rules, gating: o.gating, record: true }); } catch (e) { return Promise.reject(e instanceof BrainError ? e : new BrainError('bad_body', `The body plugin failed: ${e.message}`)); }
    const id = `brain-${NEXT++}`, subs = new Map(); let speed = clamp(+o.speed || 1, 0.25, 16), paused = false, closed = false, busy = false, clock = 0;
    const fire = (type, data) => { const msg = Object.assign({ type, t_ms: brain.t }, data || {}); (subs.get(type) || []).forEach((f) => { try { f(msg); } catch { /* listener errors stay with the listener */ } }); (subs.get('*') || []).forEach((f) => { try { f(msg); } catch { /* ignore */ } }); };
    brain.listeners = (type, data) => { if (type === 'second') fire('rate', S.stats()); else fire(type, data); };
    const live = () => { if (closed) throw new BrainError('closed', 'This session is closed'); };
    clock = setInterval(() => { if (paused || busy) return; try { brain.run(Math.round(40 * speed)); } catch (e) { paused = true; fire('error', { message: `The body plugin failed: ${e.message}` }); } }, 40);
    const S = {
      id,
      info() { return { id, body: def.id, body_name: def.name, kind: def.kind, manifest: def.manifest, command: brain.cmds[brain.cmd], rules: Object.assign({}, brain.rules), gating: brain.gating, plasticity: brain.plastic, phase: brain.phase, t_ms: brain.t, speed, paused, seed: brain.seed,
        neurons: { sensory: brain.cOff, command: brain.nS - brain.cOff, association: brain.nH, motor: brain.nM, dopamine: NDA }, synapses: brain.synapses() }; },
      command(name) { live(); const i = brain.cmds.indexOf(name); if (i < 0) throw new BrainError('bad_command', `Commands for ${def.name}: ${brain.cmds.join(', ')}`); brain.setCommand(i); fire('command', { command: name }); return { command: name }; },
      set(v) {
        live(); v = v || {};
        if (v.speed != null) speed = clamp(+v.speed || 1, 0.25, 16);
        if (v.paused != null) paused = !!v.paused;
        if (v.plasticity != null) brain.plastic = !!v.plasticity;
        if (v.gating != null) brain.gating = !!v.gating;
        if (v.rules) for (const [k, on] of Object.entries(v.rules)) { if (!RULES.some((r) => r.id === k)) throw new BrainError('bad_rule', `Unknown rule "${k}"`); brain.rules[k] = !!on; }
        if (v.phase != null) { if (!PHASES.some((p) => p.id === v.phase)) throw new BrainError('bad_phase', `Phases: ${PHASES.map((p) => p.id).join(', ')}`); brain.setPhase(v.phase); }
        if (v.reset_learning) { brain.resetLearning(); brain.phase = null; brain.lrScale = 1; brain.redrawDelays(1, 3); }
        if (v.reset_body) brain.body.reset();
        fire('state', { speed, paused, plasticity: brain.plastic, gating: brain.gating, rules: Object.assign({}, brain.rules), phase: brain.phase });
        return S.info();
      },
      advance(v) { live(); const ms = clamp(Math.round(+(v && v.ms) || 0), 1, 600000); if (!paused) throw new BrainError('busy', 'Pause the session first: set({ paused: true })'); brain.run(ms); return S.stats(); },
      stats() {
        const syn = brain.synapses(), ev = brain.evWin.length ? mean(brain.evWin) : brain.events, acc = brain.accuracy();
        let c = 0, th = 0; for (let k = 0; k < brain.nSyn; k++) c += Math.abs(brain.c[k]); for (let j = 0; j < brain.nM; j++) th += brain.theta[j];
        const sc = brain.body.score();
        return { t_ms: brain.t, command: brain.cmds[brain.cmd], accuracy: acc == null ? null : +acc.toFixed(3), score: sc, motor: Object.fromEntries(brain.motorIds.map((m, k) => [m, +brain.motor[k].toFixed(3)])),
          dopamine: +brain.da.toFixed(3), surprise: +brain.ach.toFixed(3), eligibility: +(c / brain.nSyn).toFixed(4), bcm_threshold_hz: +(th / brain.nM).toFixed(1), scaling: +brain.lastScale.toFixed(3),
          motor_rate_hz: +mean(Array.from(brain.nu)).toFixed(1), synapses: syn, events_per_s: Math.round(ev), dense_updates_per_s: syn.alive * 1000 };
      },
      recent(v) {
        live(); const ms = clamp(+(v && v.ms) || 2000, 10, 4000), r = brain.rec, from = brain.t - ms, spikes = [];
        for (let q = 0; q < r.len; q++) { const i = (r.i - 1 - q + 16384) & 16383; if (r.t[i] < from) break; spikes.push([r.t[i], r.n[i]]); }
        return { t_ms: brain.t, spikes, rows: brain.rows, n_rows: brain.nRows, body: brain.body.state(), motor: brain.motor[0], dopamine: brain.da };
      },
      policy() { return { commands: brain.cmds.slice(), bins: brain.sens.find((s) => !s.reflex).kind === 'bearing' ? BIN_A.map((a) => Math.round((a * 180) / Math.PI)) : BIN_V.map((x) => +x.toFixed(2)), kind: brain.sens.find((s) => !s.reflex).kind, pull: brain.policy() }; },
      async run(name, v) {
        live(); v = v || {}; if (!PROTOCOLS[name]) throw new BrainError('bad_protocol', `Protocols: ${Object.keys(PROTOCOLS).join(', ')}`); if (busy) throw new BrainError('busy', 'Another protocol is running');
        busy = true; fire('state', { running: name });
        try { const res = await PROTOCOLS[name](def, v, v.signal, (f) => fire('progress', { protocol: name, fraction: +Math.min(1, f).toFixed(3) })); fire('result', { protocol: name }); return Object.assign({ protocol: name, body: def.id }, res); }
        finally { busy = false; fire('state', { running: null }); }
      },
      on(type, fn) { if (!subs.has(type)) subs.set(type, []); subs.get(type).push(fn); return () => S.off(type, fn); },
      off(type, fn) { const a = subs.get(type); if (a) subs.set(type, a.filter((f) => f !== fn)); },
      close() { if (closed) return; closed = true; clearInterval(clock); OPEN.delete(id); subs.clear(); }
    };
    OPEN.set(id, S);
    return Promise.resolve(S);
  }
  const api = {
    version: '1.0', rules: RULES.map((r) => Object.assign({}, r)), phases: PHASES.map((p) => Object.assign({}, p)), protocols: Object.keys(PROTOCOLS), errors: ERRORS.slice(), Error: BrainError,
    bodies() { return [...BODIES.values()].map((b) => ({ id: b.id, name: b.name, kind: b.kind, about: b.about || '', manifest: b.manifest })); },
    registerBody(def) { validate(def); if (BODIES.has(def.id) && ['forager', 'tracker'].includes(def.id)) throw new BrainError('bad_body', 'That id belongs to a built-in body'); BODIES.set(def.id, def); return { id: def.id, registered: true }; },
    open, sessions() { return [...OPEN.keys()]; }
  };

  const EXPORT = { Brain, FORAGER, TRACKER, RULES, PHASES, PROTOCOLS, P, NB, NH, NM, mean, rng, api, BrainError };
  if (typeof module !== 'undefined' && module.exports) module.exports = EXPORT;
  root.MyoBrain = EXPORT;
  if (root.OS) root.OS.brain = api;
})(typeof window !== 'undefined' ? window : globalThis);
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BRAIN-INSPIRED AI: spiking networks that learn like brains do, a live embodied lab, and OS.brain ═══
   What it is   · spiking, brain-inspired AI in plain words: the sense → encode → think → act → learn loop, the six
                  learning rules and where each comes from in neuroscience, how it differs from deep learning, one company
                  building it for robots (OSCEN, its own figures, cited, no affiliation), and what it means for your brain
   Learning lab · a live spiking brain (js/spikebrain.js) steering a body: Forager (arena, seek or flee a light, wall
                  reflex) or Tracker (slide to follow or evade a target). Command buttons, the six rules, command gating,
                  speed; spikes by region, a learning curve, what each command has learned, live learning signals
   Experiments  · which rules matter (each switched off in turn), does it forget (shared synapses against command gating,
                  twins), growing up (overproduce, critical period, prune, myelinate, consolidate) next to the human timeline.
                  Results stay in this browser and accumulate, so one lucky run never stands alone
   Rhythm brains · computing with oscillation instead of learning weights: a walking-rhythm lab (four Matsuoka neurons,
                  Myo's own textbook model), the same rhythms in people, and one company building it (Artificial Brains, its own
                  figures, cited, no affiliation)
   Brain API    · OS.brain reference, try-it calls on the live session, event console, the body plugin contract
   Limits       · what a 200-neuron model can and cannot show, Myo's boundaries, sources
   Myo is not affiliated with OSCEN, Artificial Brains or any company named here and uses none of their code, data or logos. Nothing here
   drives anything on a person. Education software, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const E = window.MyoBrain;
  const KEY = 'myo-brainai';
  const TABS = [['about', 'What it is'], ['lab', 'Learning lab'], ['exp', 'Experiments'], ['rhythm', 'Rhythm brains'], ['api', 'Brain API'], ['limits', 'Limits and sources']];
  const BA = { polAt: 0, tab: 'about', body: 'forager', sess: null, opening: null, err: '', run: null, con: [], raf: 0, frame: 0, unsub: null, tries: [], curve: [], marks: [], flash: 0, stats: null, speed: 1 };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    ab: ['Artificial Brains, home page and summary for developers', 'https://artificialbrains.ai/', 'Read 21 December 2026'],
    opu: ['Wolf AA. "Oscillatory Processing Units as a computing substrate for biomimetic intelligence." arXiv:2611.13840 (2026), a preprint, not peer-reviewed', 'https://arxiv.org/abs/2611.13840', 'The company’s paper'],
    matsuoka: ['Matsuoka K. "Sustained oscillations generated by mutually inhibiting neurons with adaptation." Biological Cybernetics 52 (1985)', 'https://doi.org/10.1007/BF00449593', 'The model in the walking-rhythm lab'],
    grillner: ['Grillner S. "Biological pattern generation: the cellular and computational logic of networks in motion." Neuron 52(5) (2006)', 'https://doi.org/10.1016/j.neuron.2006.11.008', 'Central pattern generators'],
    dimi: ['Dimitrijevic MR, Gerasimenko Y, Pinter MM. "Evidence for a spinal central pattern generator in humans." Annals of the New York Academy of Sciences 860 (1998)', 'https://doi.org/10.1111/j.1749-6632.1998.tb09062.x', 'Stepping-like activity from the human spinal cord'],
    buzsaki: ['Buzsáki G, Draguhn A. "Neuronal oscillations in cortical networks." Science 304(5679) (2004)', 'https://doi.org/10.1126/science.1099745', 'Brain rhythms and what they are linked with'],
    engel: ['Engel AK, Fries P. "Beta-band oscillations: signalling the status quo?" Current Opinion in Neurobiology 20(2) (2010)', 'https://doi.org/10.1016/j.conb.2010.02.015', 'Beta and keeping things as they are'],
    pfurt: ['Pfurtscheller G, Lopes da Silva FH. "Event-related EEG/MEG synchronization and desynchronization: basic principles." Clinical Neurophysiology 110(11) (1999)', 'https://doi.org/10.1016/S1388-2457(99)00141-8', 'Rhythms that drop and rebound around a movement'],
    oscen: ['OSCEN, home page', 'https://oscen.ai/', 'Read 5 December 2026'],
    arch: ['OSCEN, architecture page', 'https://oscen.ai/architecture/', 'Read 5 December 2026'],
    res: ['OSCEN, research page', 'https://oscen.ai/research/', 'Read 5 December 2026'],
    bipoo: ['Bi G-Q, Poo M-M. "Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type." Journal of Neuroscience 18(24) (1998)', 'https://doi.org/10.1523/JNEUROSCI.18-24-10464.1998', 'Spike timing (STDP)'],
    iz07: ['Izhikevich EM. "Solving the distal reward problem through linkage of STDP and dopamine signaling." Cerebral Cortex 17(10) (2007)', 'https://doi.org/10.1093/cercor/bhl152', 'Eligibility traces with dopamine'],
    yag: ['Yagishita S, et al. "A critical time window for dopamine actions on the structural plasticity of dendritic spines." Science 345 (2014)', 'https://doi.org/10.1126/science.1255514', 'Dopamine works within about 2 s of the spikes'],
    schultz: ['Schultz W, Dayan P, Montague PR. "A neural substrate of prediction and reward." Science 275 (1997)', 'https://doi.org/10.1126/science.275.5306.1593', 'Dopamine as a prediction error'],
    bcm: ['Bienenstock EL, Cooper LN, Munro PW. "Theory for the development of neuron selectivity." Journal of Neuroscience 2(1) (1982)', 'https://doi.org/10.1523/JNEUROSCI.02-01-00032.1982', 'Sliding threshold (BCM)'],
    turr: ['Turrigiano GG, et al. "Activity-dependent scaling of quantal amplitude in neocortical neurons." Nature 391 (1998)', 'https://doi.org/10.1038/36103', 'Homeostatic scaling'],
    hass: ['Hasselmo ME. "The role of acetylcholine in learning and memory." Current Opinion in Neurobiology 16(6) (2006)', 'https://doi.org/10.1016/j.conb.2006.09.002', 'Acetylcholine and learning'],
    mcc: ['McCloskey M, Cohen NJ. "Catastrophic interference in connectionist networks: the sequential learning problem." Psychology of Learning and Motivation 24 (1989)', 'https://doi.org/10.1016/S0079-7421(08)60536-8', 'Catastrophic forgetting'],
    masse: ['Masse NY, Grant GD, Freedman DJ. "Alleviating catastrophic forgetting using context-dependent gating and synaptic stabilization." PNAS 115(44) (2018)', 'https://doi.org/10.1073/pnas.1803839115', 'Command (context) gating'],
    frey: ['Frey U, Morris RGM. "Synaptic tagging and long-term potentiation." Nature 385 (1997)', 'https://doi.org/10.1038/385533a0', 'Tagging and consolidation'],
    hutt: ['Huttenlocher PR, Dabholkar AS. "Regional differences in synaptogenesis in human cerebral cortex." Journal of Comparative Neurology 387(2) (1997)', 'https://pubmed.ncbi.nlm.nih.gov/9336221/', 'Synapse overproduction and pruning'],
    hensch: ['Hensch TK. "Critical period plasticity in local cortical circuits." Nature Reviews Neuroscience 6 (2005)', 'https://doi.org/10.1038/nrn1787', 'Critical periods'],
    lebel: ['Lebel C, Beaulieu C. "Longitudinal development of human brain wiring continues from childhood into adulthood." Journal of Neuroscience 31(30) (2011)', 'https://doi.org/10.1523/JNEUROSCI.5302-10.2011', 'Myelination into adulthood'],
    born: ['Diekelmann S, Born J. "The memory function of sleep." Nature Reviews Neuroscience 11 (2010)', 'https://doi.org/10.1038/nrn2762', 'Sleep and consolidation'],
    loihi: ['Davies M, et al. "Loihi: a neuromorphic manycore processor with on-chip learning." IEEE Micro 38(1) (2018)', 'https://doi.org/10.1109/MM.2018.112130359', 'Neuromorphic hardware'],
    blouw: ['Blouw P, Choo X, Hunsberger E, Eliasmith C. "Benchmarking keyword spotting efficiency on neuromorphic hardware." arXiv:1812.01739 (2018)', 'https://arxiv.org/abs/1812.01739', 'Energy per inference']
  };
  const cite = (k, label) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${esc(label)}<span class="sr"> (source, opens a new tab)</span></a></sup>`;
  const bodyDef = () => (E ? (BA.body === 'tracker' ? E.TRACKER : E.FORAGER) : null);
  const cmdLabel = (c) => { const d = bodyDef(); return (d && d.manifest.command_labels && d.manifest.command_labels[c]) || c; };
  const pct = (v) => (v == null ? '—' : `${Math.round(v * 100)}%`);
  const short = (nm) => nm.replace(/ \(.*\)$/, '');
  const RULE_SRC = { stdp: 'bipoo', trace: 'yag', reward: 'schultz', bcm: 'bcm', homeo: 'turr', neuromod: 'hass' };
  const RULE_BRAIN = { stdp: 'Measured in cultured rat hippocampal neurons: input a few milliseconds before output strengthens a synapse, input just after weakens it.',
    trace: 'In mouse striatum, dopamine still strengthened synapses when it arrived within about two seconds after the spikes.', reward: 'Dopamine neurons fire more when things go better than predicted and pause when worse.',
    bcm: 'Proposed for how visual cortex neurons become selective; the threshold slides with recent activity.', homeo: 'Neurons in culture scale all their synapses up or down to keep their firing near a set point.',
    neuromod: 'Acetylcholine is high during active, attentive waking and favours taking in new information.' };

  /* ── session: the page uses the same public API any app would ── */
  async function ensureSession() {
    if (BA.sess || BA.opening || !OS.brain) return;
    BA.opening = OS.brain.open({ body: BA.body, speed: BA.speed }).then((s) => {
      BA.sess = s; BA.opening = null; BA.err = ''; BA.curve = []; BA.marks = [{ t: 0, cmd: s.info().command }];
      BA.unsub = s.on('*', (m) => {
        if (m.type === 'rate') { BA.stats = m; if (m.accuracy != null) BA.curve.push({ t: m.t_ms / 1000, a: m.accuracy, cmd: m.command }); if (BA.curve.length > 600) BA.curve.shift(); paintStats(); return; }
        if (m.type === 'catch' || m.type === 'escape' || m.type === 'caught') BA.flash = performance.now();
        if (m.type === 'progress') return;
        BA.con.unshift(m); BA.con = BA.con.slice(0, 16); paintCon();
      });
      if (location.hash.slice(1) === 'brainai') OS.render();
    }).catch((e) => { BA.opening = null; BA.err = e.message; OS.render(); });
  }
  function closeSession() { if (BA.unsub) BA.unsub(); BA.unsub = null; if (BA.sess) BA.sess.close(); BA.sess = null; BA.stats = null; }
  function paintCon() { const el = document.getElementById('ba-con'); if (el) el.textContent = BA.con.map((m) => JSON.stringify(m)).join('\n'); }
  function paintStats() {
    const S = BA.stats; if (!S || location.hash.slice(1) !== 'brainai') return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const sc = S.score || {};
    set('ba-acc', pct(S.accuracy)); set('ba-time', `${Math.round(S.t_ms / 1000)} s`);
    set('ba-score', BA.body === 'tracker' ? `${sc.on_target_pct || 0}% of the time on target` : `${sc.catches || 0} reached · ${sc.escapes || 0} escaped · ${sc.caught || 0} caught`);
    set('ba-da', S.dopamine.toFixed(2)); set('ba-ach', S.surprise.toFixed(2)); set('ba-elig', S.eligibility.toFixed(3)); set('ba-bcm', `${S.bcm_threshold_hz} Hz`); set('ba-scale', `×${S.scaling.toFixed(3)}`); set('ba-rate', `${S.motor_rate_hz} Hz`);
    set('ba-ev', S.events_per_s.toLocaleString()); set('ba-dense', S.dense_updates_per_s.toLocaleString()); set('ba-ratio', S.events_per_s ? `${Math.max(1, Math.round(S.dense_updates_per_s / S.events_per_s))}× fewer` : '—');
    const now = performance.now(); if (now - (BA.polAt || 0) > 2000) { BA.polAt = now; const p = document.getElementById('ba-policy'); if (p && BA.sess && !p.matches(':hover')) p.innerHTML = policyChart(BA.sess.policy()); }
  }

  /* ══ tab: what it is ══ */
  function aboutTab() {
    const loop = [['Sense', 'Sensors fire spikes: neurons tuned to a direction or a value fire faster the closer the input is to their favourite.'],
      ['Encode', 'Association neurons combine what is sensed with the current command, such as "seek" or "flee".'],
      ['Think', 'Spikes travel along synapses with real delays; neurons add them up, leak, and fire when they cross a threshold.'],
      ['Act', 'Two opposing motor pools race each other, and the difference steers the body. A hard-wired reflex can take over near danger.'],
      ['Learn', 'Every synapse updates itself from local signals only: spike timing, a short memory trace, dopamine and a few slower rules.']];
    const nums = [['1,156,800', 'spiking neurons in its network', 'oscen'], ['814 M', 'synapses across 15 brain regions', 'arch'], ['6', 'learning rules running at once, no backpropagation', 'arch'], ['5', 'developmental phases, infant to adult', 'arch'], ['Under 5 W', 'the power it targets for robots; it trains on an ordinary server today', 'oscen'], ['1 ms', 'one sense-to-learn cycle', 'oscen']];
    const vs = [['How it learns', 'Backpropagation: errors flow backwards through every layer during a big training run', 'Local rules: each synapse changes from timing, a trace and a reward signal, all the time'],
      ['When it learns', 'Mostly before release; retraining is a separate job', 'While it runs, from its own experience'],
      ['What it computes', 'Every unit, every step, dense numbers', 'Only when a spike happens (event-driven)'],
      ['New tasks', 'Tends to overwrite old skills unless retrained on everything', 'Can keep old skills if new learning uses other synapses, as the experiments show'],
      ['Where it stands', 'Proven at scale: language, vision, proteins', 'Promising for low-power robots and sensors; far less proven']];
    const cmp = [['Myo chip', 'chip', 'Event-driven (neuromorphic) sensing for an implant concept'], ['BCI lab', 'bci', 'Reading your own brain signals (EEG)'], ['Biocomputing', 'biocompute', 'Computing with living neurons grown in a dish'],
      ['Learning model', 'learning', 'How Myo learns your baselines with statistics, not spikes'], ['Body atlas', 'atlas', 'The human brain from embryo to end of life'], ['Brain-inspired AI', 'brainai', 'This page: silicon that learns the way synapses do']];
    return `<section class="card"><div class="card-h"><h2>AI built from spikes</h2></div>
        <p>Brain-inspired AI copies how real brains compute: neurons send brief spikes, synapses carry them with small delays, and each synapse learns from what happens locally instead of from one giant training run. Engineers hope this gives robots and sensors that keep learning on very little power.</p>
        <p class="small">The idea is decades old. What is new is chips designed for it${cite('loihi', 'Loihi')} and companies building whole spiking "brains" for robots. On one published keyword-spotting benchmark, a spiking network on a neuromorphic chip used less energy per answer than the conventional chips it was compared with, at the same accuracy.${cite('blouw', 'benchmark')} That is one small task, not a general result.</p></section>
      <section class="card"><div class="card-h"><h2>The loop, every millisecond</h2></div>
        <ol class="bx-steps ba-loop">${loop.map(([t, d], i) => `<li><span class="bx-n">${i + 1}</span><div><b>${t}</b><p class="small">${esc(d)}</p></div></li>`).join('')}</ol>
        <p class="fine">This is how the model in the learning lab works. It has about 200 neurons and 1,536 learning synapses.</p></section>
      <section class="card"><div class="card-h"><h2>Six learning rules, and where they come from</h2></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">The six learning rules, what each does in the model, and the neuroscience behind it</caption>
        <thead><tr><th scope="col">Rule</th><th scope="col">What it does here</th><th scope="col">In a real brain</th></tr></thead>
        <tbody>${E.RULES.map((r) => `<tr><th scope="row">${esc(r.name)}</th><td class="small">${esc(r.does)}</td><td class="small">${esc(RULE_BRAIN[r.id])}${cite(RULE_SRC[r.id], 'source')}</td></tr>`).join('')}</tbody></table></div>
        <p class="small">Switch any of them off in the lab, or run "Which rules matter?" in Experiments to measure what each one adds.</p></section>
      <section class="card"><div class="card-h"><h2>Next to deep learning</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Deep learning compared with spiking, brain-inspired AI</caption>
        <thead><tr><th scope="col"></th><th scope="col">Deep learning</th><th scope="col">Spiking, brain-inspired</th></tr></thead>
        <tbody>${vs.map((r) => `<tr><th scope="row" class="small">${esc(r[0])}</th><td class="small">${esc(r[1])}</td><td class="small">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>One robot brain, by the numbers</h2><span class="muted small">OSCEN, the company's own figures</span></div>
        <p class="small">OSCEN is building a spiking brain for robots, including humanoids. It describes one network that can drive different bodies and that is designed to keep learning without forgetting old skills.${cite('oscen', 'site')}${cite('arch', 'architecture')}</p>
        <div class="bx-nums">${nums.map(([n, l, k]) => `<div><b>${n}</b><span>${esc(l)}${cite(k, 'site')}</span></div>`).join('')}</div>
        <p class="fine">Myo is not affiliated with OSCEN and uses none of its code or data. Figures are the company's own, from its website, and are not independently verified. The model on this page is Myo's own and far smaller.</p></section>
      <section class="card"><div class="card-h"><h2>Next to Myo's other neuro pages</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Related Myo pages</caption>
        <tbody>${cmp.map(([n, r, d]) => `<tr><th scope="row">${r === 'brainai' ? n : `<a href="#${r}">${n}</a>`}</th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>What it means for your brain</h2></div><ul class="small bc-ref">
        <li>The same rules run in you. Dopamine reports "better or worse than expected", which is part of how habits form.${cite('schultz', 'source')}</li>
        <li>Your brain overproduces synapses in infancy and prunes them through childhood and adolescence, at different times in different regions.${cite('hutt', 'source')} Its wiring keeps maturing into your twenties and beyond.${cite('lebel', 'source')}</li>
        <li>Sleep helps lock in what you learned during the day.${cite('born', 'source')} Myo's <a href="#sleep">Sleep</a> page tracks yours.</li>
        <li>This page is about machines. It is not a brain test and says nothing about your own brain's health.</li></ul>
        <div class="st-go"><button class="btn" data-act="ba-tab" data-t="lab">${icon('play', 16)} Open the learning lab</button><button class="btn ghost" data-act="ba-tab" data-t="api">See the API</button></div></section>`;
  }

  /* ══ tab: rhythm brains — computing with oscillation, a walking-rhythm lab, the same rhythms in people, who builds it ══
     The lab is Myo's own textbook model: four Matsuoka (1985) neurons, a half-centre per leg (flexor and extensor inhibit
     each other and tire), with the legs inhibiting each other so they step in turn. Nothing is trained. It is not the
     proprietary neuron of any company: Artificial Brains says its neurons run only on its own hardware. */
  const RH = { drive: 1.6, cadence: 1, couple: 1.2, cut: false, t: 0, x: [0.3, 0, 0, 0.3], v: [0, 0, 0, 0], hist: [], upL: [], upR: [], prevL: 0, prevR: 0, raf: 0, last: 0, trip: 0, shown: 0 };
  function rhStep(dt) {
    // neurons: 0 left flexor, 1 left extensor, 2 right flexor, 3 right extensor
    const tr = 0.06 * RH.cadence, ta = 0.12 * RH.cadence, beta = 2.5, a = 2.2, c = RH.cut ? 0 : RH.couple, s = RH.drive;
    const y = RH.x.map((x) => Math.max(0, x));
    const W = [[0, a, c, 0], [a, 0, 0, c], [c, 0, 0, a], [0, c, a, 0]];
    for (let j = 0; j < 4; j++) {
      let inh = 0; for (let k = 0; k < 4; k++) inh += W[j][k] * y[k];
      RH.x[j] += (dt / tr) * (-RH.x[j] - beta * RH.v[j] - inh + s);
      RH.v[j] += (dt / ta) * (-RH.v[j] + y[j]);
    }
    if (RH.trip > 0) { RH.x[0] += 0.9 * s * dt / tr; RH.trip -= dt; }
    RH.t += dt;
    const L = Math.max(0, RH.x[0]) - Math.max(0, RH.x[1]), R = Math.max(0, RH.x[2]) - Math.max(0, RH.x[3]);
    if (RH.prevL <= 0 && L > 0) RH.upL.push(RH.t); if (RH.prevR <= 0 && R > 0) RH.upR.push(RH.t);
    RH.upL = RH.upL.slice(-6); RH.upR = RH.upR.slice(-6); RH.prevL = L; RH.prevR = R;
    return [L, R];
  }
  function rhStats() {
    const U = RH.upL; if (U.length < 3) return null;
    const per = (U[U.length - 1] - U[U.length - 3]) / 2, lastL = U[U.length - 1], r = RH.upR.filter((t) => t <= lastL).pop();
    if (!(per > 0) || r == null) return { spm: 120 / per };
    const ph = ((((lastL - r) / per) * 360) % 360 + 360) % 360;
    return { spm: 120 / per, phase: Math.round(ph) };
  }
  function rhythmTab() {
    const vs = [['How behaviour is made', 'Trained on large datasets, then frozen', 'Local rules change synapses while it runs (the learning lab)', 'Designed as a circuit; connection strengths stay fixed'],
      ['Where memory lives', 'In the trained weights', 'In synapse strengths', 'In the network\u2019s ongoing activity: the same input can lead to a different action depending on what just happened'],
      ['Data to start', 'A lot', 'None, it learns from its own experience', 'None'],
      ['Where it stands', 'Proven at scale', 'Promising, far less proven', 'Earliest stage: first results in a 2026 preprint']];
    const bands = [['Delta', '0.5\u20134 Hz', 'Deep sleep.', 'buzsaki'], ['Theta', '4\u20138 Hz', 'Memory and finding your way; drowsiness.', 'buzsaki'], ['Alpha', '8\u201312 Hz', 'Relaxed wakefulness, strongest with the eyes closed.', 'pfurt'],
      ['Beta', '13\u201330 Hz', 'Over the motor cortex it drops as you start a movement and rebounds after it stops; it seems to signal \u201ckeep things as they are\u201d.', 'engel'], ['Gamma', '30\u201380 Hz', 'Local processing, and groups of neurons firing in step.', 'buzsaki']];
    const N = [['About 10,000', 'synthetic neurons on its dev kit, for $1,299', 'ab'], ['About 4 W', 'per 10,000 neurons', 'ab'], ['About 1,500', 'neurons to hover and fly a simulated drone', 'opu'], ['About 3,400', 'neurons to regulate a robot hand\u2019s grip from touch', 'opu'], ['3 in 36,000', 'ticks with a collision in obstacle avoidance, against 96.9% for a matched sham circuit', 'opu']];
    return `<section class="card"><div class="card-h"><h2>Computing with rhythms</h2></div>
        <p>The learning lab on this page computes with spikes and learns by changing its synapses. A newer idea computes with rhythm instead: groups of neurons that oscillate together, with information carried in the beat, its phase and the timing between groups. The same neurons can carry several streams at once on different rhythms. Nothing is trained on data: behaviour is designed as a circuit, and memory lives in the network\u2019s ongoing activity.${cite('ab', 'site')}${cite('opu', 'paper')}</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Deep learning, spiking learning and rhythm-based computing compared</caption>
        <thead><tr><th scope="col"></th><th scope="col">Deep learning</th><th scope="col">Spiking, learning</th><th scope="col">Rhythm-based</th></tr></thead>
        <tbody>${vs.map((r) => `<tr><th scope="row" class="small">${esc(r[0])}</th><td class="small">${esc(r[1])}</td><td class="small">${esc(r[2])}</td><td class="small">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card ba-rh"><div class="card-h"><h2>A walking rhythm with no training</h2><span class="muted small">Myo\u2019s own textbook model</span></div>
        <p class="small">Your spinal cord holds circuits that make the alternating rhythm of stepping, called central pattern generators.${cite('grillner', 'source')} The classic model is two neurons that inhibit each other and slowly tire: while one is active it holds the other off, until fatigue lets the other take over.${cite('matsuoka', 'source')} Here there is one such pair per leg, and the legs inhibit each other so they step in turn. Four neurons, no data, no training.</p>
        <canvas class="ba-rh-cv" id="ba-rh-cv" height="220" role="img" aria-label="Live traces of the left and right leg rhythms, and two stepping legs"></canvas>
        <div class="ba-rh-out" aria-live="polite"><div><span>Rhythm</span><b class="num" id="ba-rh-spm">\u2014</b><small>steps a minute</small></div><div><span>Left\u2013right timing</span><b class="num" id="ba-rh-ph">\u2014</b><small>walking is about 180\u00b0</small></div></div>
        <div class="ba-rh-ctl">
          <label>Drive <input type="range" min="0.6" max="3" step="0.1" value="${RH.drive}" data-change="ba-rh" data-k="drive" aria-describedby="ba-rh-hd"></label>
          <label>Pace <input type="range" min="0.5" max="2" step="0.05" value="${(1 / RH.cadence).toFixed(2)}" data-change="ba-rh" data-k="pace"></label>
          <label>Leg-to-leg inhibition <input type="range" min="0" max="2.5" step="0.1" value="${RH.couple}" data-change="ba-rh" data-k="couple"></label>
          <label class="ba-rh-chk"><input type="checkbox" data-change="ba-rh" data-k="cut" ${RH.cut ? 'checked' : ''}> Cut the link between the legs</label>
          <button class="btn sm" data-act="ba-rh-trip">Trip the left leg</button>
        </div>
        <p class="fine" id="ba-rh-hd">Drive is how strongly the brain says \u201cgo\u201d; pace sets how fast the neurons tire and recover. Trip the left leg and watch the timing return to about 180\u00b0. Then cut the link and trip again: with nothing holding the legs in turn, they stay out of step.</p></section>
      <section class="card"><div class="card-h"><h2>The same rhythms in you</h2></div>
        <p class="small">Rhythm-based chips borrow the names of brain rhythms for their own internal beats. In your brain they are measured with EEG, and each is linked with different states:${cite('buzsaki', 'source')}</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Brain rhythms, their frequencies and what they are linked with</caption><thead><tr><th scope="col">Rhythm</th><th scope="col">Frequency</th><th scope="col">Linked with</th></tr></thead>
        <tbody>${bands.map(([n, f, d, k]) => `<tr><th scope="row">${n}</th><td class="num small">${f}</td><td class="small">${esc(d)}${cite(k, 'source')}</td></tr>`).join('')}</tbody></table></div>
        <ul class="small bc-ref"><li>Rhythm-making circuits in the spinal cord are well established in animals.${cite('grillner', 'source')} In people with a complete spinal cord injury, electrical stimulation of the lower spinal cord produced stepping-like leg muscle activity with no signal from the brain.${cite('dimi', 'source')} In people the brain shapes walking far more than in cats.</li>
        <li>See your own rhythms in <a href="#brainrec">Brain recordings</a>, and how your nervous system learns movement in the <a href="#neuromotor">Neuromotor lab</a>.</li>
        <li>This is about machines and textbook models. It is not a brain or walking test.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Who is building rhythm brains</h2><span class="muted small">Artificial Brains, the company\u2019s own figures</span></div>
        <p class="small">Artificial Brains, in San Francisco, builds synthetic neurons for robots, grouped into oscillatory processing units that share a rhythm. It sells a dev kit with a Python SDK and says behaviour comes from neural dynamics, with no training data, and that builders own what they make.${cite('ab', 'site')}${cite('opu', 'paper')}</p>
        <div class="bx-nums">${N.map(([n, l, k]) => `<div><b>${esc(n)}</b><span>${esc(l)}${cite(k, k === 'ab' ? 'site' : 'paper')}</span></div>`).join('')}</div>
        <div class="st-go"><a class="btn ghost sm" href="https://artificialbrains.ai/" target="_blank" rel="noopener noreferrer">Artificial Brains <span aria-hidden="true">\u2197</span></a><a class="btn ghost sm" href="https://arxiv.org/abs/2611.13840" target="_blank" rel="noopener noreferrer">The paper on arXiv <span aria-hidden="true">\u2197</span></a></div>
        <p class="fine">Myo is not affiliated with Artificial Brains and uses none of its code, data or designs. Figures are the company\u2019s own, from its website and a 2026 preprint that has not been peer-reviewed, read 21 December 2026. Its neurons are proprietary and run only on its hardware; it says there is no public software simulator. The walking rhythm above is Myo\u2019s own textbook model, not theirs.</p></section>`;
  }
  function rhColors() { const cs = getComputedStyle(document.documentElement), g = (n, d) => (cs.getPropertyValue(n) || '').trim() || d; return { fg: g('--fg', '#1f2a44'), muted: g('--muted', '#6b7a90'), line: g('--line', '#dde5f2'), l: g('--dsh-s1', '#2a78d6'), r: g('--dsh-s2', '#eb6834') }; }
  function rhDraw(now) {
    const cv = document.getElementById('ba-rh-cv');
    if (!cv || BA.tab !== 'rhythm') { RH.raf = 0; return; }
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = Math.min(0.05, RH.last ? (now - RH.last) / 1000 : 0.016); RH.last = now;
    for (let i = 0, n = Math.max(1, Math.round(el / 0.002)); i < n; i++) RH.hist.push(rhStep(el / n));
    RH.hist = RH.hist.slice(-1500);
    const r = window.devicePixelRatio || 1, w = cv.clientWidth, h = 220;
    if (w && (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r))) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    const x = cv.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    const C = rhColors(), tw = Math.max(120, w - 170), H = RH.hist, mid1 = 55, mid2 = 150, amp = 38;
    x.strokeStyle = C.line; x.lineWidth = 1; [mid1, mid2].forEach((m) => { x.beginPath(); x.moveTo(0, m); x.lineTo(tw, m); x.stroke(); });
    x.font = '600 11px system-ui, sans-serif'; x.fillStyle = C.muted; x.fillText('LEFT LEG', 4, 14); x.fillText('RIGHT LEG', 4, 109);
    [[0, mid1, C.l], [1, mid2, C.r]].forEach(([k, m, col]) => {
      x.strokeStyle = col; x.lineWidth = 2; x.beginPath();
      H.forEach((p, i) => { const px = (i / Math.max(1, H.length - 1)) * tw, py = m - Math.max(-1.2, Math.min(1.2, p[k])) * amp; if (i) x.lineTo(px, py); else x.moveTo(px, py); });
      x.stroke();
    });
    // two legs stepping: hip at the top, each leg swings by its rhythm
    const p = H[H.length - 1] || [0, 0], hx = tw + 95, hy = 40, len = 120;
    [[p[0], C.l], [p[1], C.r]].forEach(([v, col]) => { const ang = Math.max(-1.2, Math.min(1.2, v)) * (reduce ? 0.25 : 0.45); x.strokeStyle = col; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + Math.sin(ang) * len, hy + Math.cos(ang) * len); x.stroke(); });
    x.fillStyle = C.fg; x.beginPath(); x.arc(hx, hy, 7, 0, Math.PI * 2); x.fill();
    if (now - RH.shown > 300) {
      RH.shown = now; const st = rhStats(), a = document.getElementById('ba-rh-spm'), b = document.getElementById('ba-rh-ph');
      if (a) a.textContent = st && isFinite(st.spm) ? Math.round(st.spm) : '\u2014';
      if (b) b.textContent = st && st.phase != null ? `${st.phase}\u00b0` : '\u2014';
    }
    RH.raf = requestAnimationFrame(rhDraw);
  }
  // the first time the tab opens, run 4 simulated seconds at once so the rhythm and readouts are there straight away
  function rhStart() { if (!RH.raf && BA.tab === 'rhythm') { if (RH.t < 4) { for (let i = 0; i < 2000; i++) RH.hist.push(rhStep(0.002)); RH.hist = RH.hist.slice(-1500); } RH.last = 0; RH.raf = requestAnimationFrame(rhDraw); } }
  function rhStop() { if (RH.raf) cancelAnimationFrame(RH.raf); RH.raf = 0; }
  OS.change('ba-rh', (el) => {
    const k = el.dataset.k;
    if (k === 'drive') RH.drive = +el.value || 1.6;
    else if (k === 'pace') RH.cadence = 1 / (+el.value || 1);
    else if (k === 'couple') RH.couple = +el.value;
    else if (k === 'cut') RH.cut = el.checked;
  });
  OS.act('ba-rh-trip', () => { RH.trip = 0.25; OS.toast('Left leg tripped: watch the timing'); });

  /* ══ tab: learning lab ══ */
  function labTab() {
    const S = BA.sess, I = S ? S.info() : null, def = bodyDef(), cmds = def.manifest.commands;
    const ruleOn = (id) => !I || I.rules[id];
    return `<div class="bx-orgs" role="group" aria-label="Choose a body">${[E.FORAGER, E.TRACKER].map((b) => `<button class="st-src ${b.id === BA.body ? 'on' : ''}" data-act="ba-body" data-b="${b.id}" aria-pressed="${b.id === BA.body}"><b>${b.name}</b><span>${esc(b.about)}</span></button>`).join('')}</div>
      <p class="small muted">Same brain code, two bodies: only the manifest changes (${def.manifest.sensors.length} sensor${def.manifest.sensors.length > 1 ? 's' : ''}, ${def.manifest.motors.length} motor, ${cmds.length} commands). The brain starts with random synapses, so it steers about as often the wrong way as the right way.</p>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>${esc(def.name)}</h2>${S ? pill('good', 'Live · simulated') : pill(BA.err ? 'bad' : 'muted', BA.err ? 'Error' : 'Starting')}</div>
          ${BA.err ? `<p class="small bx-bad">${esc(BA.err)}</p>` : ''}
          <div class="seg ba-cmd" role="group" aria-label="Command">${cmds.map((c) => { const on = I ? I.command === c : c === cmds[0]; return `<button class="${on ? 'on' : ''}" data-act="ba-cmd" data-c="${c}" aria-pressed="${on}" ${S ? '' : 'disabled'}>${esc(cmdLabel(c))}</button>`; }).join('')}</div>
          <div class="ba-world-wrap"><canvas id="ba-world" class="ba-world ${BA.body}" role="img" aria-label="${BA.body === 'tracker' ? 'The tracker: a cursor and a moving target on a line, with the last few seconds drawn below' : 'The arena: the creature, its recent path, and the light'}"></canvas></div>
          <dl class="bx-dl"><div><dt>Right way, last 10 s</dt><dd id="ba-acc">—</dd></div><div><dt>Simulated time</dt><dd id="ba-time">—</dd></div><div class="ba-wide"><dt>Score</dt><dd id="ba-score">—</dd></div></dl></section>
        <section class="card"><div class="card-h"><h2>Brain</h2><span class="muted small">${I ? `${I.neurons.sensory + I.neurons.command + I.neurons.association + I.neurons.motor + I.neurons.dopamine} neurons · ${I.synapses.alive.toLocaleString()} learning synapses` : ''}</span></div>
          <fieldset class="ba-rules"><legend class="small">Learning rules</legend>${E.RULES.map((r) => `<label class="bx-chk"><input type="checkbox" data-change="ba-rule" data-r="${r.id}" ${ruleOn(r.id) ? 'checked' : ''} ${S ? '' : 'disabled'}> ${esc(r.name)}</label>`).join('')}</fieldset>
          <div class="bx-ctl row"><label class="bx-chk"><input type="checkbox" data-change="ba-gate" ${!I || I.gating ? 'checked' : ''} ${S ? '' : 'disabled'}> Command gating</label>
            <label class="bx-chk"><input type="checkbox" data-change="ba-plastic" ${!I || I.plasticity ? 'checked' : ''} ${S ? '' : 'disabled'}> Learning on</label>
            <label>Speed <select data-change="ba-speed">${[0.5, 1, 4, 16].map((v) => `<option value="${v}" ${BA.speed === v ? 'selected' : ''}>${v}×</option>`).join('')}</select></label></div>
          <div class="bx-ctl row"><button class="btn ghost sm" data-act="ba-pause" ${S ? '' : 'disabled'}>${I && I.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost sm" data-act="ba-reset" ${S ? '' : 'disabled'}>Reset learning</button></div>
          <p class="fine">Command gating: association neurons that prefer the other command are silenced, so each command learns on its own synapses. Try teaching one command, switching, then switching back, with gating on and off. At 16× a minute of learning takes about 4 seconds.</p></section></div>
      <section class="card"><div class="card-h"><h2>Spikes by region</h2><span class="muted small">Last 2 simulated seconds, newest on the right</span></div>
        <div class="bx-plot ba-live" data-kind="raster"><canvas id="ba-raster" class="ba-raster" role="img" aria-label="Spike raster: one row per neuron, grouped by region: sensory, command, association, motor and dopamine"></canvas><div class="bx-tip" hidden></div></div>
        <ul class="bx-leg"><li><i class="bx-k spike"></i>Spike</li><li><i class="ba-k left"></i>Motor: ${esc(def.manifest.motors[0].neg)}</li><li><i class="ba-k right"></i>Motor: ${esc(def.manifest.motors[0].pos)}</li><li><i class="ba-k da"></i>Dopamine</li></ul></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Learning curve</h2><span class="muted small">Share of turns the right way</span></div>
          <div class="bx-plot ba-live" data-kind="curve"><canvas id="ba-curve" class="ba-curve" role="img" aria-label="Share of moments the body moved the right way, each second since the brain was reset, with a 50 percent chance line"></canvas><div class="bx-tip" hidden></div></div>
          <p class="fine">Counted only when the goal is clearly to one side${BA.body === 'forager' ? ' and no wall is close' : ''}. 50% is chance.</p></section>
        <section class="card"><div class="card-h"><h2>What it has learned</h2><span class="muted small">Pull of each direction, per command</span></div>
          <div id="ba-policy">${S ? policyChart(S.policy()) : ''}</div></section></div>
      <section class="card"><div class="card-h"><h2>Learning signals</h2><span class="muted small">Updated each simulated second</span></div>
        <dl class="bx-dl ba-sig"><div><dt>Dopamine (error)</dt><dd id="ba-da">—</dd></div><div><dt>Surprise</dt><dd id="ba-ach">—</dd></div><div><dt>Eligibility, mean</dt><dd id="ba-elig">—</dd></div><div><dt>BCM threshold</dt><dd id="ba-bcm">—</dd></div>
          <div><dt>Homeostatic scaling</dt><dd id="ba-scale">—</dd></div><div><dt>Motor firing</dt><dd id="ba-rate">—</dd></div><div><dt>Synaptic events per second</dt><dd id="ba-ev">—</dd></div><div><dt>Dense updates it would need</dt><dd id="ba-dense">—</dd></div><div><dt>Event-driven saving</dt><dd id="ba-ratio">—</dd></div></dl>
        <p class="fine">Event-driven chips only do work when a spike arrives. "Dense updates" counts one update per synapse per millisecond, as a clocked network would. These are operation counts in this model, not measured energy.</p></section>`;
  }

  /* ── policy chart: one row of bars per command; up pulls toward the positive motor pool ── */
  function policyChart(P) {
    const def = bodyDef(), m = def.manifest.motors[0], bear = P.kind === 'bearing';
    const order = bear ? [5, 6, 7, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6, 7];
    const W = 600, rowH = 110, l = 44, r = 12, t = 18, b = 34, H = t + rowH * P.commands.length + b, bw = 34, step = (W - l - r) / 8;
    const lab = (i) => (bear ? `${P.bins[i] > 0 ? '+' : ''}${P.bins[i]}°` : `${P.bins[i] > 0 ? '+' : ''}${P.bins[i]}`);
    const want = (ci, i) => { const v = bear ? P.bins[i] : P.bins[i]; const s = Math.abs(v) < 1e-6 || Math.abs(Math.abs(v) - 180) < 1e-6 ? 0 : Math.sign(v); return (P.commands[ci] === 'flee' ? -1 : 1) * s; };
    let svg = '';
    P.commands.forEach((c, ci) => {
      const y0 = t + ci * rowH, mid = y0 + rowH / 2 - 6, Y = (v) => mid - v * (rowH / 2 - 14);
      svg += `<text x="${l}" y="${y0 + 4}" class="bx-lab">${esc(cmdLabel(c))}</text><line x1="${l}" x2="${W - r}" y1="${mid}" y2="${mid}" class="bx-grid"/>`
        + `<text x="${l - 6}" y="${(Y(1) + 4).toFixed(1)}" text-anchor="end" class="bx-ax">${esc(m.pos.slice(0, 1))}</text><text x="${l - 6}" y="${(Y(-1) + 4).toFixed(1)}" text-anchor="end" class="bx-ax">${esc(m.neg.slice(0, 1))}</text>`;
      order.forEach((i, k) => {
        const v = Math.max(-1, Math.min(1, P.pull[ci][i])), x = l + step * k + (step - bw) / 2, y = Math.min(Y(v), mid), h = Math.max(1, Math.abs(Y(v) - mid)), w = want(ci, i), ok = w === 0 ? null : Math.sign(v) === w;
        const dir = v > 0.02 ? m.pos.toLowerCase() : v < -0.02 ? m.neg.toLowerCase() : 'neither way';
        svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" class="ba-bar ${v >= 0 ? 'pos' : 'neg'}"/>`
          + `<text x="${(x + bw / 2).toFixed(1)}" y="${(mid + rowH / 2 - 2).toFixed(1)}" text-anchor="middle" class="ba-want">${w > 0 ? '▲' : w < 0 ? '▼' : '·'}</text>`
          + `<rect x="${(x - 6).toFixed(1)}" y="${y0 + 8}" width="${bw + 12}" height="${rowH - 8}" class="bx-col" data-tip="${esc(`<b>${cmdLabel(c)} · goal at ${lab(i)}</b>Pulls ${dir} (${v.toFixed(2)})<span>${w === 0 ? 'Either way is fine here' : `Should turn ${(w > 0 ? m.pos : m.neg).toLowerCase()}: ${ok ? 'learned' : 'not yet'}`}</span>`)}"/>`;
      });
    });
    svg += order.map((i, k) => `<text x="${(l + step * k + step / 2).toFixed(1)}" y="${H - b + 18}" text-anchor="middle" class="bx-ax">${lab(i)}</text>`).join('')
      + `<text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">${bear ? 'Where the goal is, relative to heading' : 'Where the target is, relative to the cursor'}</text>`;
    const rows = []; P.commands.forEach((c, ci) => order.forEach((i) => rows.push([`${cmdLabel(c)}, ${lab(i)}`, P.pull[ci][i].toFixed(2), want(ci, i) > 0 ? m.pos : want(ci, i) < 0 ? m.neg : 'Either'])));
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Learned pull for each goal direction and command; bars above the line pull ${esc(m.pos.toLowerCase())}, below pull ${esc(m.neg.toLowerCase())}; triangles show the right answer">${svg}</svg><div class="bx-tip" hidden></div></div>
      <p class="fine">Bars above the line pull ${esc(m.pos.toLowerCase())}, below pull ${esc(m.neg.toLowerCase())}. ▲ or ▼ under each bar is the right answer; a bar on the same side means it has learned that direction.</p>
      ${table(['Command and goal', 'Pull', 'Right answer'], rows)}`;
  }

  /* ══ tab: experiments ══ */
  const runBtn = (p, label) => BA.run ? (BA.run.p === p ? `<div class="bx-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(BA.run.f * 100)}" aria-label="${label} progress"><i id="ba-prog-${p}" style="width:${Math.round(BA.run.f * 100)}%"></i></div><button class="btn ghost sm" data-act="ba-abort">Stop</button>` : `<button class="btn" disabled>${label}</button>`) : `<button class="btn" data-act="ba-run" data-p="${p}" ${BA.sess ? '' : 'disabled'}>${label}</button>`;
  function expTab() {
    const R = load(), def = bodyDef(), rr = ((R.rules || {})[BA.body]) || [], fg = ((R.forgetting || {})[BA.body]) || [], dv = ((R.development || {})[BA.body]) || null, c = def.manifest.commands;
    return `<p class="small muted">Experiments run on fresh brains with the ${esc(def.name.toLowerCase())} body, faster than real time, while the live lab pauses. Switch bodies in the learning lab. Results stay in this browser.</p>
      <section class="card"><div class="card-h"><h2>1 · Which rules matter?</h2></div>
        <p class="small">Trains a brain to ${esc(cmdLabel(c[0]).toLowerCase())} for 40 simulated seconds with all six rules, then again with each rule switched off in turn, on three seeds each, and tests it for 10 seconds with learning frozen. Takes about 20 seconds.</p>
        <div class="st-go">${runBtn('rules', rr.length ? 'Run again' : 'Run the comparison')}</div>
        ${rr.length ? rulesChart(rr) : ''}</section>
      <section class="card"><div class="card-h"><h2>2 · Does it forget?</h2></div>
        <p class="small">Learning something new can wipe out something old: neural networks are known for this "catastrophic forgetting".${cite('mcc', 'source')} Two identical brains learn to ${esc(cmdLabel(c[0]).toLowerCase())} for a minute, then to ${esc(cmdLabel(c[1]).toLowerCase())} for a minute. One shares every synapse between the two commands. The other uses command gating, silencing the neurons that prefer the other command, an idea from research on context-dependent gating.${cite('masse', 'source')} Takes about 10 seconds.</p>
        <div class="st-go">${runBtn('forgetting', fg.length ? 'Run again' : 'Run with twins')}</div>
        ${fg.length ? forgetChart(fg, c) : ''}</section>
      <section class="card"><div class="card-h"><h2>3 · Growing up</h2></div>
        <p class="small">One brain goes through five phases, training to ${esc(cmdLabel(c[0]).toLowerCase())} for 30 seconds in each: born with every possible synapse and slow wiring, a high-plasticity critical period, pruning of the weakest half, myelination that speeds signals up, then consolidation, which tags the strongest synapses so they stop changing.${cite('frey', 'tagging')} A twin trains for the same total time only as an adult. Takes about 10 seconds.</p>
        <div class="st-go">${runBtn('development', dv ? 'Run again' : 'Grow a brain')}</div>
        ${dv ? devChart(dv) : ''}
        <h3 class="ba-h3">The human timeline</h3>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">The model's phases next to human brain development</caption><thead><tr><th scope="col">Phase in the model</th><th scope="col">In a human brain</th></tr></thead><tbody>
          <tr><th scope="row">Newborn: every synapse</th><td class="small">Synapses are overproduced in infancy, then eliminated. Timing differs by region: earlier in hearing areas, later in the prefrontal cortex.${cite('hutt', 'source')}</td></tr>
          <tr><th scope="row">Infant: critical period</th><td class="small">Windows of heightened plasticity in early life, best known for vision, when experience shapes circuits most.${cite('hensch', 'source')}</td></tr>
          <tr><th scope="row">Child: pruning</th><td class="small">High synapse density lasts into late childhood or adolescence in some regions before pruning brings it to adult levels.${cite('hutt', 'source')}</td></tr>
          <tr><th scope="row">Adolescent: myelination</th><td class="small">White-matter wiring keeps maturing through adolescence and into adulthood.${cite('lebel', 'source')}</td></tr>
          <tr><th scope="row">Adult: consolidation</th><td class="small">Strengthened synapses can be tagged and stabilised; sleep helps consolidate memories.${cite('frey', 'tagging')}${cite('born', 'sleep')}</td></tr></tbody></table></div>
        <p class="small">See the life stages in the <a href="#atlas">Body atlas</a>.</p></section>
      <p class="fine">Simulated results from a 200-neuron model, not measurements of any brain or any company's system.</p>`;
  }
  const sign = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
  const table = (head, rows) => `<details class="bx-tbl"><summary class="small">Show as a table</summary><div class="tbl-wrap"><table class="tbl compact"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td class="num">${esc(String(c))}</td>` : `<th scope="row">${esc(String(c))}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  const barPath = (x, y, w, base) => { const h = Math.max(0, base - y), rad = Math.min(4, h); return `M${x} ${base}V${y + rad}Q${x} ${y} ${x + rad} ${y}H${x + w - rad}Q${x + w} ${y} ${x + w} ${y + rad}V${base}Z`; };

  function rulesChart(runs) {
    const names = runs[0].rows.map((r) => r.name), n = runs.length, avg = names.map((_, i) => E.mean(runs.map((x) => x.rows[i].accuracy))), all = avg[0];
    const W = 600, rowH = 30, l = 196, r = 56, t = 8, b = 34, H = t + rowH * names.length + b, X = (v) => l + v * (W - l - r);
    const bars = names.map((nm, i) => { const y = t + i * rowH + 6, w = X(avg[i]) - l, lbl = i ? `Without ${short(nm).toLowerCase()}` : nm;
      return `<text x="${l - 8}" y="${y + 13}" text-anchor="end" class="bx-lab${i ? ' muted' : ''}">${esc(lbl)}</text><rect x="${l}" y="${y}" width="${Math.max(1, w).toFixed(1)}" height="18" rx="4" class="ba-hbar${i ? '' : ' all'}"/>
        <text x="${(X(avg[i]) + 6).toFixed(1)}" y="${y + 13}" class="bx-lab">${pct(avg[i])}</text>
        <rect x="${l}" y="${y - 6}" width="${W - l - r}" height="${rowH}" class="bx-col" data-tip="${esc(`<b>${lbl}</b>${pct(avg[i])} right on average<span>${n} run${n > 1 ? 's' : ''} × 3 seeds</span>${i ? `<em>${sign(Math.round((avg[i] - all) * 100))} points against all six rules</em>` : ''}`)}"/>`; }).join('');
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((v) => `<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-grid"/><text x="${X(v).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${v * 100}%</text>`).join('');
    const worst = names.map((nm, i) => [nm, avg[i]]).slice(1).sort((a, b2) => a[1] - b2[1]);
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Test accuracy with all six rules and with each rule switched off; 50 percent is chance">${ticks}
        <line x1="${X(0.5).toFixed(1)}" x2="${X(0.5).toFixed(1)}" y1="${t}" y2="${H - b}" class="bx-ref"/>${bars}
        <text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">Turned the right way in the test (50% is chance)</text></svg><div class="bx-tip" hidden></div></div>
      <p class="small">Across your <b>${n} run${n > 1 ? 's' : ''}</b>: all six rules reached <b>${pct(all)}</b>. The biggest losses came without ${esc(short(worst[0][0]).toLowerCase())} (${pct(worst[0][1])}) and without ${esc(short(worst[1][0]).toLowerCase())} (${pct(worst[1][1])}). Spike timing, traces and reward work as one chain: break any link and the brain cannot learn the task. The slower rules matter less in a 40-second test; their job is keeping long runs stable.</p>
      ${n < 3 ? '<p class="small muted">Run it a few more times: three seeds per run still leave room for luck.</p>' : ''}
      ${table(['Condition', 'Right, mean', 'Runs'], names.map((nm, i) => [i ? `Without ${short(nm).toLowerCase()}` : nm, pct(avg[i]), n * 3]))}`;
  }

  function forgetChart(runs, c) {
    const n = runs.length, m = (tw, k) => E.mean(runs.map((x) => x.twins[tw][k]));
    const groups = [['first_after_first', `${cmdLabel(c[0])}, after learning it`], ['first_after_second', `${cmdLabel(c[0])}, after learning to ${cmdLabel(c[1]).toLowerCase()}`], ['second_after_second', `${cmdLabel(c[1])}, after learning it`]];
    const tw = [['shared', 'Shared synapses', 's2'], ['gated', 'Command gating', 's1']];
    const W = 600, H = 250, l = 44, t = 22, r = 12, b = 52, Y = (v) => t + (1 - v) * (H - t - b), base = Y(0), gw = (W - l - r) / 3, bw = 40;
    let svg = [0, 0.5, 1].map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${v * 100}%</text>`).join('');
    groups.forEach(([k, lbl], gi) => {
      const gx = l + gi * gw, words = lbl.split(', ');
      svg += `<text x="${(gx + gw / 2).toFixed(1)}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${esc(words[0])}</text><text x="${(gx + gw / 2).toFixed(1)}" y="${H - b + 30}" text-anchor="middle" class="bx-ax">${esc(words[1] || '')}</text>`;
      tw.forEach(([id, name, s], ti) => { const v = m(id, k), x = gx + gw / 2 - bw - 2 + ti * (bw + 4), y = Y(v);
        svg += `<path d="${barPath(x, y, bw, base)}" class="ba-gbar ${s}"/><text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${pct(v)}</text>
          <rect x="${x - 2}" y="${t}" width="${bw + 4}" height="${base - t}" class="bx-col" data-tip="${esc(`<b>${name}</b>${lbl}<span>${pct(v)} right, mean of ${n} run${n > 1 ? 's' : ''}</span>`)}"/>`; });
    });
    svg += `<line x1="${l}" x2="${W - r}" y1="${Y(0.5).toFixed(1)}" y2="${Y(0.5).toFixed(1)}" class="bx-ref"/>`;
    const s1 = m('shared', 'first_after_second'), g1 = m('gated', 'first_after_second'), s2 = m('shared', 'second_after_second'), g2 = m('gated', 'second_after_second'), s0 = m('shared', 'first_after_first'), g0 = m('gated', 'first_after_first');
    return `<ul class="bx-leg"><li><i class="wv-key wv-whoop"></i>Shared synapses</li><li><i class="wv-key wv-oura"></i>Command gating</li></ul>
      <div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Test accuracy for each twin: the first command after learning it, the first command after learning the second, and the second command; dashed line at 50 percent chance">${svg}</svg><div class="bx-tip" hidden></div></div>
      <p class="small">Across your <b>${n} run${n > 1 ? 's' : ''}</b>: with shared synapses, "${esc(cmdLabel(c[0]).toLowerCase())}" went from <b>${pct(s0)}</b> to <b>${pct(s1)}</b> after the second lesson, and "${esc(cmdLabel(c[1]).toLowerCase())}" reached <b>${pct(s2)}</b>: the two commands fight over the same synapses. With gating it went from <b>${pct(g0)}</b> to <b>${pct(g1)}</b>, and the new command reached <b>${pct(g2)}</b>. Gating protects most of the old skill, not all of it: slow homeostatic scaling still nudges synapses that are not in use.</p>
      ${n < 3 ? '<p class="small muted">Single runs vary a lot. Run it a few more times to see the average.</p>' : ''}
      ${table(['Test', 'Shared synapses', 'Command gating'], groups.map(([k, lbl]) => [lbl, pct(m('shared', k)), pct(m('gated', k))]))}`;
  }

  function devChart(d) {
    const rows = d.rows, ao = d.adult_only, W = 600, H = 210, l = 56, t = 18, r = 12, b = 40, n = rows.length + 1, step = (W - l - r) / n, bw = 40;
    const top = Math.max(...rows.map((x) => x.events_per_s), ao.events_per_s || 0) * 1.12, Y = (v) => t + (1 - v / top) * (H - t - b), base = Y(0);
    const items = rows.map((x) => [x.name, x]).concat([['Adult only', ao]]);
    const ev = items.map(([nm, x], i) => { const cx = l + step * i + (step - bw) / 2, y = Y(x.events_per_s);
      return `<path d="${barPath(cx, y, bw, base)}" class="ba-gbar ${i === rows.length ? 'ref' : 's1'}"/><text x="${cx + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bx-lab">${(x.events_per_s / 1000).toFixed(1)}k</text>
        <text x="${cx + bw / 2}" y="${H - b + 16}" text-anchor="middle" class="bx-ax">${esc(nm)}</text>
        <rect x="${cx - 8}" y="${t}" width="${bw + 16}" height="${base - t}" class="bx-col" data-tip="${esc(`<b>${nm}</b>${x.events_per_s.toLocaleString()} synaptic events a second<span>${x.synapses.toLocaleString()} synapses${x.tagged ? `, ${x.tagged} tagged` : ''}</span><span>Right ${pct(x.accuracy)} · reaction ${x.reaction_ms == null ? '—' : `${x.reaction_ms} ms`}</span>`)}"/>`; }).join('');
    const grid = [0, top / 2].map((v) => `<line x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="bx-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="bx-ax">${(v / 1000).toFixed(0)}k</text>`).join('');
    const A = rows[rows.length - 1], first = rows[0], gap = (ao.accuracy || 0) - A.accuracy, work = Math.round((100 * A.events_per_s) / Math.max(1, ao.events_per_s));
    const verdict = gap > 0.05 ? `a little less skill (${Math.round(gap * 100)} points lower) for about ${work}% of the work` : gap < -0.05 ? `in this run more skill as well, for about ${work}% of the work` : `similar skill for about ${work}% of the work`;
    return `<div class="bx-plot"><svg viewBox="0 0 ${W} ${H}" class="bx-svg" role="img" aria-label="Synaptic events per second after each phase of growing up, and for a twin trained only as an adult">${grid}${ev}
        <text x="${(l + W - r) / 2}" y="${H - 2}" text-anchor="middle" class="bx-ax">Synaptic events per second after each phase (the work the network does)</text></svg><div class="bx-tip" hidden></div></div>
      <p class="small">Pruning halved the synapses (${first.synapses.toLocaleString()} to ${A.synapses.toLocaleString()}) and myelination cut the average signal delay from ${first.mean_delay_ms} to ${A.mean_delay_ms} ms. The grown-up brain turned the right way <b>${pct(A.accuracy)}</b> of the time using <b>${A.events_per_s.toLocaleString()}</b> synaptic events a second; the adult-only twin reached <b>${pct(ao.accuracy)}</b> with <b>${ao.events_per_s.toLocaleString()}</b>. In this model, growing up does not reliably make the brain more skilled than plain adult training. What it buys is efficiency: ${verdict}.</p>
      ${table(['Phase', 'Synapses', 'Tagged', 'Mean delay (ms)', 'Plasticity', 'Right', 'Events per s', 'Reaction (ms)'], items.map(([nm, x]) => [nm, x.synapses, x.tagged || 0, x.mean_delay_ms == null ? '—' : x.mean_delay_ms, x.plasticity == null ? '0.4' : x.plasticity, pct(x.accuracy), x.events_per_s, x.reaction_ms == null ? '—' : x.reaction_ms]))}`;
  }

  /* ══ tab: API ══ */
  const API_SAMPLE = `const brain = OS.brain;                          // version ${E && E.api ? E.api.version : '1.0'}
brain.bodies();                                   // forager, tracker, and any you register

const s = await brain.open({ body: 'forager' });  // seed, speed and rules are optional
s.on('catch', (e) => console.log('reached the light at', e.t_ms));
s.command('flee');                                // switch goal; each body lists its commands
s.set({ rules: { reward: false }, gating: true, speed: 4 });
s.stats();       // accuracy, dopamine, surprise, eligibility, synaptic events…
s.policy();      // what each command has learned, per direction
const r = await s.run('forgetting');              // or 'rules', 'development'
s.close();`;
  const PLUGIN = `OS.brain.registerBody({
  id: 'line-bot', name: 'Line-following robot', kind: 'robot',   // 'simulated' or 'robot' only
  manifest: {
    sensors:  [{ id: 'line', kind: 'scalar' }],                 // or 'bearing' (an angle)
    motors:   [{ id: 'steer', kind: 'opponent', neg: 'Left', pos: 'Right' }],
    commands: ['seek']
  },
  create(rand) {           // called once per session
    return {
      reset() {}, sense: () => ({ line: { value: readLineSensor() } }),
      act(m, dt) { setSteering(m.steer); },                     // m.steer is −1…1
      reward: (cmd) => progressSinceLastCall(),                  // better than before: positive
      want: (cmd) => 0, score: () => ({}), state: () => ({})
    };
  }
});`;
  function apiTab() {
    const M = [['bodies()', 'Lists bodies and their manifests.'], ['registerBody(plugin)', 'Adds a body: a manifest plus create(). Only kind "simulated" or "robot"; anything worn by or attached to a person is refused.'],
      ['open({ body, seed, speed, rules, gating })', 'Starts a brain sized from the body\'s manifest and runs it in real time (speed 0.25–16×).'], ['session.info()', 'Body, manifest, command, rules, gating, neurons per region, synapses.'],
      ['session.command(name)', 'Switches the goal, e.g. "seek" or "flee".'], ['session.set({ speed, paused, plasticity, gating, rules, phase, reset_learning, reset_body })', 'Changes how the brain runs; phase applies a growing-up step.'],
      ['session.advance({ ms })', 'Runs a paused session for ms of simulated time at full speed.'], ['session.stats()', 'Accuracy, score, motor output, dopamine, surprise, eligibility, BCM threshold, scaling, synaptic events.'],
      ['session.recent({ ms })', 'Recent spikes by row with region ranges, and the body\'s state, for live views.'], ['session.policy()', 'For each command and direction bin, the learned pull between the two motor pools.'],
      ['session.run(protocol, { seed, signal })', "Runs 'rules', 'forgetting' or 'development' on fresh brains; emits progress; accepts an AbortSignal."], ['session.on(type, fn) / off', 'Events: rate (each second), command, state, progress, result, error, plus body events such as catch, escape, caught.']];
    return `<section class="card"><div class="card-h"><h2>OS.brain</h2><span class="muted small">One brain, any body that ships a manifest</span></div>
        <pre class="bci-code"><code>${esc(API_SAMPLE)}</code></pre>
        <p class="small">Times are simulated milliseconds since the session opened. Errors are thrown as <code>OS.brain.Error</code> with a <code>code</code>: ${OS.brain.errors.map((c) => `<code>${c}</code>`).join(', ')}.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Try it</h2><span class="muted small">${BA.sess ? `Live session ${BA.sess.id}` : 'Starting a session…'}</span></div>
          <div class="bx-try">${[['info', 'info()'], ['stats', 'stats()'], ['cmd', "command('flee')"], ['policy', 'policy()'], ['noreward', 'set({ rules: { reward: false } })'], ['person', "registerBody({ kind: 'wearable' })"]].map(([k, l]) => `<button class="btn ghost sm" data-act="ba-try" data-k="${k}" ${BA.sess ? '' : 'disabled'}><code>${esc(l)}</code></button>`).join('')}</div>
          <pre class="bci-con" id="ba-out" aria-live="polite">${esc(BA.tries.join('\n\n')) || 'Results appear here.'}</pre></section>
        <section class="card"><div class="card-h"><h2>Live events</h2><span class="muted small">Newest first</span></div><pre class="bci-con" id="ba-con" aria-live="off">${esc(BA.con.map((m) => JSON.stringify(m)).join('\n'))}</pre></section></div>
      <section class="card"><div class="card-h"><h2>Methods</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">OS.brain methods</caption><thead><tr><th scope="col">Call</th><th scope="col">What it does</th></tr></thead>
        <tbody>${M.map(([c, d]) => `<tr><th scope="row"><code>${esc(c)}</code></th><td class="small">${esc(d)}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>A body is a manifest and a plugin</h2></div><pre class="bci-code small"><code>${esc(PLUGIN)}</code></pre></section>
        <section class="card"><div class="card-h"><h2>What the brain builds from a manifest</h2></div><ul class="small bc-ref">
          <li>Each learnable sensor: 8 tuned groups of 6 sensory neurons, and 8 groups of 8 association neurons.</li>
          <li>Each reflex sensor (a bearing marked <code>reflex</code>): 8 groups of 3 neurons wired straight to the motor pools, away from the side that fires. Reflexes never learn.</li>
          <li>Each command: 6 neurons; association neurons each prefer one command.</li>
          <li>Each motor: two pools of 12 neurons that inhibit each other; the output is their difference, −1 to 1.</li>
          <li>Your <code>reward(cmd)</code> becomes dopamine after the brain subtracts what it has come to expect.</li></ul>
          <p class="fine">Myo ships no plugin for any company's robot. A learning controller is never connected to anything on a person: kinds such as wearable, implant, prosthesis and exoskeleton are refused.</p></section></div>`;
  }

  /* ══ tab: limits and sources ══ */
  function limitsTab() {
    return `<div class="grid g-2">
        <section class="card"><div class="card-h"><h2>What this model can show</h2></div><ul class="small bc-ref"><li>That local rules alone, with no backpropagation, can learn a simple steering skill in under a minute.</li><li>Why each rule exists, by switching it off.</li><li>How shared synapses cause forgetting, and one way to prevent it.</li><li>How pruning trades synapses for efficiency.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What it cannot</h2></div><ul class="small bc-ref"><li>The walking rhythm is four textbook neurons. It shows how a steady rhythm can come from a circuit with no training; it is not how a person walks, and not how any company’s chip works.</li><li>About 200 neurons cannot show what a network of a million can do, or cannot.</li><li>The tasks are tiny: one direction, two commands. Real robots need vision, balance and planning.</li><li>Its parameters were tuned so the demonstrations work; other settings learn worse.</li><li>Event counts are not energy measurements, and nothing here runs on neuromorphic hardware.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Hype check</h2></div><ul class="small bc-ref"><li>Spiking networks are not yet competitive with deep learning on most benchmarks.</li><li>Company figures, including neuron counts and power targets, are their own claims until independently tested.</li><li>"Learns like a brain" describes the rules, not intelligence or awareness.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Myo's boundaries</h2></div><ul class="small bc-ref"><li>Everything here is a simulation in your browser.</li><li>OS.brain refuses bodies worn by, attached to or implanted in a person. Myo never stimulates or moves a person.</li><li>Myo is not affiliated with OSCEN or any company named here, and uses none of their code, data or logos.</li><li>Education software, not medical advice, and not a test of your brain.</li></ul></section></div>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.keys(SRC).map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol></section>`;
  }

  /* ── live drawing: world, raster, learning curve ── */
  function colors() { const cs = getComputedStyle(document.documentElement); const g = (n, d) => (cs.getPropertyValue(n) || d).trim() || d; return { fg: g('--fg', '#1f2a44'), muted: g('--muted', '#6b7280'), line: g('--line', '#e5e7eb'), card2: g('--card-2', '#f3f4f6'), accent: g('--accent', '#7c5cff'), left: g('--wv-oura', '#2a78d6'), right: g('--wv-whoop', '#d9711c'), da: g('--wv-health', '#0f8a68') }; }
  function fit(c, h) { const r = window.devicePixelRatio || 1, w = c.clientWidth; if (!w) return null; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h }; }
  function drawWorld(C, rec) {
    const c = document.getElementById('ba-world'); if (!c) return; const s = rec.body;
    if (BA.body === 'forager') {
      const R = fit(c, c.clientWidth); if (!R) return; const { x, w } = R, pad = 6, S = w - 2 * pad, P = (u, v) => [pad + u * S, pad + v * S];
      x.fillStyle = C.card2; x.fillRect(pad, pad, S, S); x.strokeStyle = C.line; x.lineWidth = 1; x.strokeRect(pad + 0.5, pad + 0.5, S - 1, S - 1);
      x.setLineDash([3, 4]); x.strokeRect(pad + 0.14 * S, pad + 0.14 * S, S * 0.72, S * 0.72); x.setLineDash([]);
      x.strokeStyle = C.muted; x.globalAlpha = 0.5; x.lineWidth = 1.5; x.beginPath(); s.trail.forEach(([u, v], i) => { const [a, b] = P(u, v); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.stroke(); x.globalAlpha = 1;
      const [lx, ly] = P(s.tx, s.ty), [cx, cy] = P(s.x, s.y), fl = Math.max(0, 1 - (performance.now() - BA.flash) / 600);
      x.fillStyle = C.accent; x.globalAlpha = 0.18; x.beginPath(); x.arc(lx, ly, 18, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(lx, ly, 7, 0, 7); x.fill();
      if (fl) { x.strokeStyle = C.accent; x.globalAlpha = fl; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 14 + 20 * (1 - fl), 0, 7); x.stroke(); x.globalAlpha = 1; }
      x.strokeStyle = C.muted; x.setLineDash([2, 4]); x.beginPath(); x.moveTo(cx, cy); x.lineTo(lx, ly); x.stroke(); x.setLineDash([]);
      x.save(); x.translate(cx, cy); x.rotate(s.h); x.fillStyle = C.fg; x.beginPath(); x.moveTo(11, 0); x.lineTo(-7, 6.5); x.lineTo(-4, 0); x.lineTo(-7, -6.5); x.closePath(); x.fill(); x.restore();
    } else {
      const H = 200, R = fit(c, H); if (!R) return; const { x, w } = R, l = 12, X = (v) => l + ((v + 1) / 2) * (w - 2 * l), top = 30;
      const hist = s.trail || [];   // kept by the body in simulated time, so the trace is smooth at any frame rate or speed
      x.strokeStyle = C.line; x.lineWidth = 2; x.beginPath(); x.moveTo(l, 16); x.lineTo(w - l, 16); x.stroke();
      const line = (k, col) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); for (let i = hist.length - 1, y = top; i >= 0; i--, y += (H - top - 4) / 140) { const px = X(hist[i][k]); if (i === hist.length - 1) x.moveTo(px, y); else x.lineTo(px, y); } x.stroke(); };
      line(1, C.accent); line(0, C.fg);
      x.fillStyle = C.accent; x.beginPath(); x.arc(X(s.q), 16, 7, 0, 7); x.fill(); x.fillStyle = C.fg; x.fillRect(X(s.p) - 3, 6, 6, 20);
      x.fillStyle = C.muted; x.font = '11px ui-monospace, monospace'; x.fillText('target', Math.min(w - 50, X(s.q) + 10), 12); x.fillText('↓ older', w - 52, H - 6);
    }
  }
  function draw() {
    BA.raf = requestAnimationFrame(draw);
    if (++BA.frame % 3) return;
    const S = BA.sess; if (!S || location.hash.slice(1) !== 'brainai' || BA.tab !== 'lab') return;
    const rc = document.getElementById('ba-raster'); if (!rc) return;
    const C = colors(), rec = S.recent({ ms: 2000 }), now = rec.t_ms, lab = 86, H = 236, top = 4, rows = rec.n_rows, rh = (H - top - 18) / rows;
    drawWorld(C, rec);
    const R = fit(rc, H); if (!R) return; const { x, w } = R, X = (t) => lab + ((t - (now - 2000)) / 2000) * (w - lab - 4);
    const RG = [['sensory', 'Sensory'], ['command', 'Command'], ['association', 'Association'], ['motor', 'Motor'], ['dopamine', 'Dopamine']];
    x.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace'; x.textBaseline = 'middle';
    RG.forEach(([k, name], i) => { const [a, b] = rec.rows[k], y0 = top + a * rh, y1 = top + b * rh; if (i % 2) { x.fillStyle = C.card2; x.fillRect(lab, y0, w - lab - 4, y1 - y0); } x.fillStyle = C.muted; x.fillText(name, 2, (y0 + y1) / 2); x.strokeStyle = C.line; x.beginPath(); x.moveTo(lab, Math.round(y1) + 0.5); x.lineTo(w - 4, Math.round(y1) + 0.5); x.stroke(); });
    x.textBaseline = 'alphabetic'; x.fillStyle = C.muted; [0, 1, 2].forEach((s2) => x.fillText(s2 ? `−${s2} s` : 'now', Math.min(w - 30, Math.max(lab, X(now - s2 * 1000) - 10)), H - 3));
    const [m0, m1] = rec.rows.motor, half = m0 + (m1 - m0) / 2, [d0] = rec.rows.dopamine, hh = Math.max(1, rh);
    const paint = (col, test) => { x.fillStyle = col; rec.spikes.forEach(([t, n]) => { if (test(n)) x.fillRect(Math.round(X(t)), top + n * rh, 1.5, hh); }); };
    x.globalAlpha = 0.8; paint(C.fg, (n) => n < m0); paint(C.left, (n) => n >= m0 && n < half); paint(C.right, (n) => n >= half && n < m1); paint(C.da, (n) => n >= d0); x.globalAlpha = 1;
    BA.rasterX = { lab, w, top, rh, now, rows: rec.rows };
    drawCurve(C);
  }
  function drawCurve(C) {
    const c = document.getElementById('ba-curve'); if (!c) return; const H = 180, R = fit(c, H); if (!R) return;
    const { x, w } = R, l = 38, r = 8, t = 10, b = 24, pts = BA.curve, t1 = Math.max(30, pts.length ? pts[pts.length - 1].t : 0), t0 = Math.max(0, t1 - 300);
    const X = (s) => l + ((s - t0) / (t1 - t0)) * (w - l - r), Y = (v) => t + (1 - v) * (H - t - b);
    x.strokeStyle = C.line; x.fillStyle = C.muted; x.font = '11px ui-monospace, monospace'; x.lineWidth = 1;
    [0, 0.5, 1].forEach((v) => { x.beginPath(); x.moveTo(l, Math.round(Y(v)) + 0.5); x.lineTo(w - r, Math.round(Y(v)) + 0.5); x.stroke(); x.fillText(`${v * 100}%`, 2, Y(v) + 4); });
    x.fillText(`${Math.round(t0)} s`, l, H - 6); x.fillText(`${Math.round(t1)} s`, w - r - 36, H - 6);
    x.setLineDash([4, 4]); x.strokeStyle = C.muted; x.beginPath(); x.moveTo(l, Y(0.5)); x.lineTo(w - r, Y(0.5)); x.stroke();
    BA.marks.forEach((m) => { if (m.t <= t0 || m.t > t1) return; x.beginPath(); x.moveTo(X(m.t), t); x.lineTo(X(m.t), H - b); x.stroke(); x.fillText(cmdLabel(m.cmd).split(' ')[0], X(m.t) + 3, t + 10); });
    x.setLineDash([]);
    const vis = pts.filter((p) => p.t >= t0); if (vis.length > 1) { x.strokeStyle = C.left; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); vis.forEach((p, i) => { if (i) x.lineTo(X(p.t), Y(p.a)); else x.moveTo(X(p.t), Y(p.a)); }); x.stroke(); }
    const last = vis[vis.length - 1]; if (last) { x.fillStyle = C.left; x.beginPath(); x.arc(X(last.t), Y(last.a), 4, 0, 7); x.fill(); }
    BA.curveX = { l, r, t, b, w, H, t0, t1 };
  }

  /* ── tooltips: SVG charts by data-tip, canvases by position ── */
  function onMove(ev) {
    const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || !plot.closest('.ba')) return;
    const tip = plot.querySelector('.bx-tip'), box = plot.getBoundingClientRect(), px = ev.clientX - box.left, py = ev.clientY - box.top;
    if (plot.dataset.kind === 'raster') {
      const R = BA.rasterX; if (!R) return; const row = Math.floor((py - R.top) / R.rh); if (px < R.lab || row < 0) { tip.hidden = true; return; }
      const reg = Object.entries(R.rows).find(([, [a, b]]) => row >= a && row < b); if (!reg) { tip.hidden = true; return; }
      const name = { sensory: 'Sensory', command: 'Command', association: 'Association', motor: 'Motor', dopamine: 'Dopamine' }[reg[0]], n = reg[1][1] - reg[1][0];
      tip.innerHTML = `<b>${name}</b><span>${n} neurons</span><em>${((R.now - (R.now - 2000 + ((px - R.lab) / (R.w - R.lab - 4)) * 2000)) / 1000).toFixed(1)} s ago</em>`;
    } else if (plot.dataset.kind === 'curve') {
      const K = BA.curveX; if (!K || !BA.curve.length || px < K.l) { tip.hidden = true; return; }
      const s = K.t0 + ((px - K.l) / (K.w - K.l - K.r)) * (K.t1 - K.t0); let best = null; BA.curve.forEach((p) => { if (!best || Math.abs(p.t - s) < Math.abs(best.t - s)) best = p; });
      tip.innerHTML = `<b>${Math.round(best.t)} s</b><span>${pct(best.a)} the right way</span><em>${esc(cmdLabel(best.cmd))}, last 10 s</em>`;
    } else {
      const el = ev.target.closest('[data-tip]'); if (!el) { tip.hidden = true; return; } tip.innerHTML = el.dataset.tip;
    }
    tip.hidden = false; const tw = tip.offsetWidth, x = px + 14; tip.style.left = `${Math.max(0, x + tw > box.width ? x - tw - 28 : x)}px`; tip.style.top = `${Math.max(0, py - 10)}px`;
  }
  function onLeave(ev) { const plot = ev.target.closest && ev.target.closest('.bx-plot'); if (!plot || plot.contains(ev.relatedTarget)) return; const tip = plot.querySelector('.bx-tip'); if (tip) tip.hidden = true; }

  /* ── register ── */
  OS.register('brainai', {
    title: 'Brain-inspired AI', icon: 'neural',
    render() {
      if (!E || !OS.brain) return `${OS.ui.head('Brain-inspired AI', 'Brain-inspired AI', '')}<section class="card"><p>The spiking brain engine did not load. Reload the page.</p></section>`;
      const body = BA.tab === 'lab' ? labTab() : BA.tab === 'exp' ? expTab() : BA.tab === 'api' ? apiTab() : BA.tab === 'rhythm' ? rhythmTab() : BA.tab === 'limits' ? limitsTab() : aboutTab();
      return `${OS.ui.head('Science · spiking neural networks', 'Brain-inspired AI', 'How AI built from spiking neurons learns the way synapses do, a small brain you can teach live, and the Myo Brain API.')}
        <div class="ba bx"><div class="seg kt-tabs" role="tablist" aria-label="Brain-inspired AI">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BA.tab === k}" data-act="ba-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Simulation and education. Myo is not affiliated with any company named here, and nothing here drives anything on a person.</p></div>`;
    },
    mount(root) {
      if (!E || !OS.brain) return;
      ensureSession();
      if (!BA.raf) BA.raf = requestAnimationFrame(draw);
      root.addEventListener('pointermove', onMove); root.addEventListener('pointerout', onLeave);
      if (BA.stats) setTimeout(paintStats, 0);
      rhStop(); rhStart();
      return () => {
        rhStop();
        root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerout', onLeave);
        if (location.hash.slice(1) !== 'brainai') { cancelAnimationFrame(BA.raf); BA.raf = 0; if (BA.run && BA.run.ac) BA.run.ac.abort(); closeSession(); }
      };
    }
  });

  OS.act('ba-tab', (el) => { BA.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'about'; OS.render(); window.scrollTo(0, 0); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('ba-body', (el) => { const b = el.dataset.b === 'tracker' ? 'tracker' : 'forager'; if (b === BA.body || BA.run) return; BA.body = b; BA.con = []; BA.tries = []; closeSession(); OS.render(); });
  OS.act('ba-cmd', (el) => { if (!BA.sess) return; try { BA.sess.command(el.dataset.c); BA.marks.push({ t: BA.sess.info().t_ms / 1000, cmd: el.dataset.c }); OS.render(); } catch (e) { OS.toast(e.message); } });
  OS.change('ba-rule', (el) => { if (BA.sess) BA.sess.set({ rules: { [el.dataset.r]: el.checked } }); });
  OS.change('ba-gate', (el) => { if (BA.sess) BA.sess.set({ gating: el.checked }); });
  OS.change('ba-plastic', (el) => { if (BA.sess) BA.sess.set({ plasticity: el.checked }); });
  OS.change('ba-speed', (el) => { BA.speed = +el.value || 1; if (BA.sess) BA.sess.set({ speed: BA.speed }); });
  OS.act('ba-pause', () => { if (!BA.sess) return; BA.sess.set({ paused: !BA.sess.info().paused }); OS.render(); });
  OS.act('ba-reset', () => { if (!BA.sess) return; BA.sess.set({ reset_learning: true }); BA.curve = []; BA.marks = [{ t: BA.sess.info().t_ms / 1000, cmd: BA.sess.info().command }]; OS.toast('Learning reset: synapses are back to where they started'); OS.render(); });
  OS.act('ba-run', async (el) => {
    const p = el.dataset.p; if (!BA.sess || BA.run || !['rules', 'forgetting', 'development'].includes(p)) return;
    const ac = new AbortController(), body = BA.body, R = load(), ck = `${p}:${body}`, cnt = ((R.count || {})[ck]) || 0, seed = { rules: 31, forgetting: 11, development: 21 }[p] + cnt * (p === 'rules' ? 3 : 1);
    BA.run = { p, f: 0, ac };
    const off = BA.sess.on('progress', (m) => { if (!BA.run) return; BA.run.f = m.fraction; const bar = document.getElementById(`ba-prog-${p}`); if (bar) { bar.style.width = `${Math.round(m.fraction * 100)}%`; bar.parentElement.setAttribute('aria-valuenow', Math.round(m.fraction * 100)); } });
    OS.render();
    try {
      const res = await BA.sess.run(p, { seed, signal: ac.signal });
      store((d) => { d.count = d.count || {}; d.count[ck] = cnt + 1; d[p] = d[p] || {}; if (p === 'development') d[p][body] = res; else d[p][body] = (d[p][body] || []).concat([res]).slice(-30); });
      OS.toast(p === 'rules' ? 'Comparison finished' : p === 'forgetting' ? 'Twin run finished' : 'The brain has grown up');
    } catch (e) { if (e.code !== 'aborted') OS.toast(e.message); } finally { off(); BA.run = null; if (location.hash.slice(1) === 'brainai') OS.render(); }
  });
  OS.act('ba-abort', () => { if (BA.run) BA.run.ac.abort(); });
  OS.act('ba-try', (el) => {
    const S = BA.sess; if (!S) return; const k = el.dataset.k;
    const call = { info: 's.info()', stats: 's.stats()', cmd: "s.command('flee')", policy: 's.policy()', noreward: 's.set({ rules: { reward: false } })', person: "OS.brain.registerBody({ id: 'my-suit', kind: 'wearable', … })" }[k];
    let out;
    try {
      const r = k === 'info' ? S.info() : k === 'stats' ? S.stats() : k === 'cmd' ? S.command(S.info().manifest.commands[1]) : k === 'policy' ? S.policy() : k === 'noreward' ? S.set({ rules: { reward: false } }) : OS.brain.registerBody({ id: 'my-suit', kind: 'wearable', manifest: {}, create() { return {}; } });
      const show = k === 'info' || k === 'noreward' ? { ...r, manifest: `{ ${r.manifest.sensors.length} sensors, ${r.manifest.motors.length} motor, commands: ${r.manifest.commands.join(', ')} }` } : k === 'policy' ? { ...r, pull: r.pull.map((a) => `[${a.map((v) => v.toFixed(2)).join(', ')}]`) } : r;
      out = `> ${call}\n${JSON.stringify(show, null, 1)}`;
      if (k === 'noreward') out += '\n// reward is off now: the brain stops improving. Tick "Reward (dopamine)" in the lab to turn it back on.';
      if (k === 'cmd') BA.marks.push({ t: S.info().t_ms / 1000, cmd: S.info().command });
    } catch (e) { out = `> ${call}\n${e.name} (${e.code}): ${e.message}`; }
    BA.tries.unshift(out); BA.tries = BA.tries.slice(0, 4);
    const pre = document.getElementById('ba-out'); if (pre) pre.textContent = BA.tries.join('\n\n');
  });

  OS.brainaiPage = { status() { const R = load(); let n = 0; ['rules', 'forgetting'].forEach((p) => Object.values(R[p] || {}).forEach((a) => { n += a.length; })); n += Object.keys(R.development || {}).length; return n ? [`${n} simulated experiment${n > 1 ? 's' : ''} run`, 'good'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — INSIGHTS: one daily table from every Myo log, what moves with what, and experiments on yourself ═══
   Week        · this week against last week for every tracked measure, with 4-week sparklines
   Patterns    · Spearman correlations between measures, same day and next day, from at least 14 shared days;
                 only moderate or stronger links (|ρ| ≥ 0.3, p < 0.05) are shown, with scatter plots
   Experiments · n-of-1 tests: a baseline block and a change block, compared by mean difference, Cohen's d and a
                 bootstrap 90% interval; any daily measure, or a 1–10 rating you enter each day
   Everything is computed on this device from data already in Myo. Patterns are leads to test, not proof of cause. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, spark, uid } = OS;
  const TABS = [['week', 'This week'], ['pat', 'Patterns'], ['exp', 'Experiments'], ['proof', 'Does it work?']];
  const IN = { tab: 'week', example: false };
  // key, label, unit, better direction, decimals
  const M = [['ready', 'Readiness', '', 'up', 0], ['hrv', 'HRV', 'ms', 'up', 0], ['rhr', 'Resting heart rate', 'bpm', 'down', 0], ['sleepH', 'Sleep', 'h', 'up', 1], ['sleepQ', 'Sleep quality', '/5', 'up', 1],
    ['steps', 'Steps', '', 'up', 0], ['strain', 'Strain', '', null, 1], ['vol', 'Training volume', 'kg', null, 0], ['kcal', 'Calories', 'kcal', null, 0], ['prot', 'Protein', 'g', null, 0],
    ['heat', 'Heat exposure', 'min', null, 0], ['cold', 'Cold exposure', 'min', null, 0], ['mood', 'Mood', '/5', 'up', 1], ['energy', 'Energy', '/5', 'up', 1], ['stress', 'Stress', '/5', 'down', 1],
    ['sym', 'Symptoms logged', '', 'down', 0], ['score', 'Myo Score', '', 'up', 0], ['upf', 'Ultra-processed items', '', 'down', 0],
    ['pulse', 'Spot pulse (camera or strap)', 'bpm', 'down', 0], ['jump', 'Jump height', 'cm', 'up', 1], ['barv', 'Bar speed', 'm/s', 'up', 2], ['pain', 'Pain', '/10', 'down', 1], ['form', 'Form check score', '/100', 'up', 0], ['lrsym', 'Symmetry score', '/100', 'up', 0], ['practice', 'Mind-body practice', 'min', null, 0], ['mindset', 'Mindset reps', '', null, 0], ['gut', 'Gut symptoms', '/9', 'down', 1],
    ['avoidAdd', 'Foods with avoid-list additives', '', 'down', 0], ['aqi', 'US AQI (air pollution, daily peak)', '', null, 0], ['hiC', 'Outdoor heat index (daily peak)', '°C', null, 1],
    ['pollen', 'Pollen (daily peak)', 'grains/m³', null, 0]];
  // exposures from the place, not from the member: never paired with each other, and never as next-day outcomes
  const ENVK = new Set(['aqi', 'hiC', 'pollen']);
  const lc = (t) => (/^Myo|^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
  const meta = (k) => M.find((m) => m[0] === k) || [k, k, '', null, 1];

  /* ── one row per day ── */
  function daily(s) {
    if (IN.example) return exampleDays();
    const D = {}, put = (d, k, v, add) => { if (!d || v == null || v === '' || !Number.isFinite(+v)) return; const r = (D[String(d).slice(0, 10)] = D[String(d).slice(0, 10)] || {}); r[k] = add && r[k] != null ? r[k] + +v : +v; };
    const W = s.wear || {};
    ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).forEach((p) => ((W[p] && W[p].days) || []).forEach((x) => { put(x.d, 'hrv', x.hrv); put(x.d, 'rhr', x.rhr); put(x.d, 'sleepH', x.sleepH); put(x.d, 'ready', x.score); put(x.d, 'strain', x.strain); put(x.d, 'steps', x.steps); }));
    ((s.sleep && s.sleep.diary) || []).forEach((r) => { if (r.tst) put(r.d, 'sleepH', r.tst / 60); put(r.d, 'sleepQ', r.q); });
    Object.entries((s.life && s.life.mood) || {}).forEach(([d, m]) => { if (m) { put(d, 'mood', m.mood); put(d, 'energy', m.energy); put(d, 'stress', m.stress); } });
    Object.entries((s.nutrition && s.nutrition.meals) || {}).forEach(([d, ms]) => { (ms || []).forEach((m) => { put(d, 'kcal', m.kcal, true); put(d, 'prot', m.p, true); if (m.nova === 4) put(d, 'upf', 1, true); }); });
    ((s.training && s.training.log) || []).forEach((r) => put(r.date, 'vol', r.volume, true));
    const kinds = {}; ((OS.recovery && OS.recovery.MODS) || []).forEach((m) => { kinds[m.k] = m.kind; });
    ((s.recovery && s.recovery.logs) || []).forEach((r) => { const k = kinds[r.k] || (/sauna|bath|heat|infrared|hot/.test(r.k) ? 'heat' : /cold|plunge|cryo|shower|ice/.test(r.k) ? 'cold' : null); if (k === 'heat' || k === 'cold') put(r.d, k, r.min, true); });
    (s.symptoms || []).forEach((r) => put(r.at, 'sym', 1, true));
    (s.scoreLog || []).forEach((r) => put(r[0], 'score', r[1]));
    // spot readings averaged within a day: camera pulse (good-quality face scans only) and live-sensor pulse, pain
    // from the surgery recovery and rehab logs
    const sums = {}, avg = (d, k, v) => { if (!d || v == null || !Number.isFinite(+v)) return; const key = `${String(d).slice(0, 10)}|${k}`, x = (sums[key] = sums[key] || [0, 0]); x[0] += +v; x[1] += 1; put(d, k, x[0] / x[1]); };
    if (OS.face && OS.face.pulses) OS.face.pulses(s).forEach((x) => avg(x.d, 'pulse', x.hr));
    ((s.sensors && s.sensors.log) || []).forEach((r) => { if (r && !r.demo) avg(r.at, 'pulse', r.hr); });
    ((s.procedure && s.procedure.pain) || []).forEach((r) => { if (r) avg(r.d, 'pain', r.v); });
    ((s.pt && s.pt.logs) || []).forEach((r) => { if (r) avg(r.d, 'pain', r.pain); });
    if (OS.neuromotor && OS.neuromotor.jumps) OS.neuromotor.jumps(s).forEach((x) => avg(x.d, 'jump', x.v));
    Object.values((s.training && s.training.form) || {}).forEach((L) => (L || []).forEach((x) => { if (x && x.d && Number.isFinite(+x.score)) avg(x.d, 'form', +x.score); }));
    if (OS.symmetry && OS.symmetry.history) OS.symmetry.history(s).forEach((x) => avg(x.d, 'lrsym', x.v));
    if (OS.practice && OS.practice.days) OS.practice.days().forEach((x) => put(x.d, 'practice', x.min));
    if (OS.mindset && OS.mindset.days) OS.mindset.days().forEach((x) => put(x.d, 'mindset', x.reps));
    if (OS.gut && OS.gut.days) OS.gut.days().forEach((x) => put(x.d, 'gut', x.v));
    const bar = OS.neuromotor && OS.neuromotor.barSpeeds ? OS.neuromotor.barSpeeds(s) : null; if (bar) bar.list.forEach((x) => avg(x.d, 'barv', x.v));
    if (OS.food && OS.food.avoidHits) Object.entries(OS.food.avoidHits(s)).forEach(([d, n]) => put(d, 'avoidAdd', n));
    if (OS.env && OS.env.days) OS.env.days(s).forEach((x) => { put(x.d, 'aqi', x.aqi); put(x.d, 'hiC', x.hi); put(x.d, 'pollen', x.pol); });
    return D;
  }
  // 60 example days with known links: hard training lowers next-day HRV, more sleep lifts mood, stress costs sleep quality
  function exampleDays() {
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, g = () => (rnd() + rnd() + rnd() - 1.5) / 0.5;
    const D = {}; let vPrev = 0;
    for (let i = 59; i >= 0; i--) {
      const d = dayKey(addDays(new Date(), -i)), vol = rnd() < 0.55 ? Math.round(6000 + 5000 * rnd()) : 0, stress = clamp(Math.round(2.6 + g() * 0.9), 1, 5), sleepH = +clamp(7.1 - 0.25 * (stress - 3) + g() * 0.45, 5, 9.2).toFixed(1);
      const hrv = Math.round(64 - vPrev / 900 + 3 * (sleepH - 7) + g() * 3), r = { vol, stress, sleepH, hrv, rhr: Math.round(55 + vPrev / 3000 - 0.08 * (hrv - 60) + g()), sleepQ: clamp(Math.round(3.6 - 0.45 * (stress - 3) + g() * 0.6), 1, 5), mood: clamp(Math.round(3.4 + 0.7 * (sleepH - 7) - 0.3 * (stress - 3) + g() * 0.6), 1, 5), kcal: Math.round(2500 + vol / 25 + g() * 180), prot: Math.round(150 + g() * 18) };
      r.energy = clamp(Math.round(r.mood + g() * 0.5), 1, 5); r.ready = clamp(Math.round(70 + (hrv - 62) * 1.2 - (r.rhr - 55) * 1.5), 30, 99);
      D[d] = r; vPrev = vol;
    }
    return D;
  }

  /* ── statistics ── */
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  function ranks(a) { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[o[k][1]] = avg; i = j + 1; } return r; }
  function pearson(x, y) { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++) { const dx = x[i] - mx, dy = y[i] - my; a += dx * dy; b += dx * dx; c += dy * dy; } return b && c ? a / Math.sqrt(b * c) : 0; }
  const spearman = (x, y) => pearson(ranks(x), ranks(y));
  // two-sided p for a correlation, from the t distribution (normal approximation of t with a df correction)
  function pval(r, n) { if (n < 4 || Math.abs(r) >= 1) return 0; const t = Math.abs(r) * Math.sqrt((n - 2) / (1 - r * r)), z = t * (1 - 1 / (4 * (n - 2))) / Math.sqrt(1 + (t * t) / (2 * (n - 2))); return 2 * (1 - ncdf(z)); }
  function ncdf(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  function pairs(D) {
    const days = Object.keys(D).sort(), keys = M.map((m) => m[0]).filter((k) => days.filter((d) => D[d][k] != null).length >= 14), out = [];
    keys.forEach((a, i) => keys.forEach((b, j) => {
      if (a === b) return;
      [0, 1].forEach((lag) => {
        if (lag === 0 && j <= i) return;
        if ((ENVK.has(a) && ENVK.has(b)) || (lag && ENVK.has(b))) return;
        const xs = [], ys = [];
        days.forEach((d) => { const d2 = lag ? dayKey(addDays(new Date(`${d}T12:00:00`), 1)) : d; if (D[d][a] != null && D[d2] && D[d2][b] != null) { xs.push(D[d][a]); ys.push(D[d2][b]); } });
        if (xs.length < 14 || sd(xs) === 0 || sd(ys) === 0) return;
        const r = spearman(xs, ys), p = pval(r, xs.length);
        // an exposure reads first: "when the air is worse, HRV is lower"
        if (Math.abs(r) >= 0.3 && p < 0.05) out.push(!lag && ENVK.has(b) && !ENVK.has(a) ? { a: b, b: a, lag, r, p, n: xs.length, xs: ys, ys: xs } : { a, b, lag, r, p, n: xs.length, xs, ys });
      });
    }));
    // keep the stronger of same-day or next-day for the same ordered pair
    const best = {}; out.forEach((x) => { const k = [x.a, x.b].sort().join('|'); if (!best[k] || Math.abs(x.r) > Math.abs(best[k].r)) best[k] = x; });
    return Object.values(best).sort((p, q) => Math.abs(q.r) - Math.abs(p.r)).slice(0, 8);
  }
  const strength = (r) => (Math.abs(r) >= 0.7 ? 'Strong' : Math.abs(r) >= 0.5 ? 'Moderate to strong' : 'Moderate');
  function bootCI(a, b, n = 2000) {
    let seed = 99; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, out = [];
    for (let i = 0; i < n; i++) { let sa = 0, sb = 0; for (let k = 0; k < a.length; k++) sa += a[Math.floor(rnd() * a.length)]; for (let k = 0; k < b.length; k++) sb += b[Math.floor(rnd() * b.length)]; out.push(sb / b.length - sa / a.length); }
    out.sort((p, q) => p - q); return [out[Math.floor(n * 0.05)], out[Math.floor(n * 0.95)]];
  }
  function analyse(e, D) {
    const t0 = new Date(`${e.start}T12:00:00`), A = [], B = [];
    for (let i = 0; i < e.base + e.len; i++) { const d = dayKey(addDays(t0, i)), v = e.metric === 'rating' ? (e.ratings || {})[d] : D[d] && D[d][e.metric]; if (v == null) continue; (i < e.base ? A : B).push(+v); }
    const end = dayKey(addDays(t0, e.base + e.len - 1)), phase = dayKey(new Date()) < e.start ? 'Not started' : dayKey(new Date()) < dayKey(addDays(t0, e.base)) ? 'Baseline' : dayKey(new Date()) <= end ? 'Change' : 'Finished';
    if (A.length < 5 || B.length < 5) return { A, B, phase, end, ready: false };
    const diff = mean(B) - mean(A), pooled = Math.sqrt(((A.length - 1) * sd(A) ** 2 + (B.length - 1) * sd(B) ** 2) / (A.length + B.length - 2)) || 1, d = diff / pooled, ci = bootCI(A, B);
    return { A, B, phase, end, ready: true, diff, d, ci, clear: (ci[0] > 0 || ci[1] < 0) && Math.abs(d) >= 0.5 };
  }

  /* ── views ── */
  const fmtv = (k, v) => (v == null ? '—' : (Math.round(v * 10 ** meta(k)[4]) / 10 ** meta(k)[4]).toLocaleString());
  function weekTab(s) {
    const D = daily(s), wk = (o) => Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), -i - o))), cur = wk(0), prev = wk(7), last28 = Array.from({ length: 28 }, (_, i) => dayKey(addDays(new Date(), -27 + i)));
    const rows = M.map(([k]) => { const a = cur.map((d) => D[d] && D[d][k]).filter((v) => v != null), b = prev.map((d) => D[d] && D[d][k]).filter((v) => v != null), sp = last28.map((d) => D[d] && D[d][k]).filter((v) => v != null); return { k, a: a.length ? mean(a) : null, b: b.length ? mean(b) : null, n: a.length, sp }; }).filter((r) => r.a != null || r.b != null);
    if (!rows.length) return empty();
    return `<section class="card"><div class="card-h"><h2>This week against last week</h2><span class="muted small">Daily averages</span></div>
        <div class="tbl-wrap"><table class="tbl compact in-week"><caption class="sr">This week against last week</caption><thead><tr><th scope="col">Measure</th><th scope="col">This week</th><th scope="col">Last week</th><th scope="col">Change</th><th scope="col">4 weeks</th></tr></thead><tbody>
        ${rows.map((r) => { const m = meta(r.k), ch = r.a != null && r.b != null ? r.a - r.b : null, rel = ch != null && r.b ? Math.abs(ch / r.b) : 0, good = ch == null || !m[3] || rel < 0.03 ? null : (ch > 0) === (m[3] === 'up');
          return `<tr><th scope="row">${esc(m[1])}</th><td class="num">${fmtv(r.k, r.a)}${m[2] ? ` <span class="muted small">${esc(m[2])}</span>` : ''}</td><td class="num">${fmtv(r.k, r.b)}</td>
            <td>${ch == null ? '—' : `<span class="num">${ch > 0 ? '+' : ch < 0 ? '−' : ''}${fmtv(r.k, Math.abs(ch))}</span> ${good == null ? '' : pill(good ? 'good' : 'warn', good ? 'Better' : 'Worse')}`}</td><td>${r.sp.length > 1 ? spark(r.sp, 96, 24) : ''}</td></tr>`; }).join('')}</tbody></table></div>
        <p class="fine">"Better" and "Worse" appear only for measures with a clear direction and changes over 3%. Training, calories and exposure minutes have no good direction on their own.</p></section>`;
  }
  function empty() {
    return `<section class="card"><p class="small">Insights need a few weeks of daily data: connect a wearable, keep the sleep diary, check in your mood, or log meals and training.</p>
      <button class="btn ghost sm" data-act="in-example">${IN.example ? 'Close the example' : 'See an example with 60 days of data'}</button></section>`;
  }
  function scatter(p, W = 260) {
    const H = 170, L = 38, R = 8, T = 8, B = 30, xs = p.xs, ys = p.ys, x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const X = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R), Y = (v) => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B), ma = meta(p.a), mb = meta(p.b);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${ma[1]} against ${mb[1]}${p.lag ? ' the next day' : ''}`)}">
      <line class="bc-grid" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><line class="bc-grid" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>
      <text class="bc-ax" x="${L - 4}" y="${T + 8}" text-anchor="end">${fmtv(p.b, y1)}</text><text class="bc-ax" x="${L - 4}" y="${H - B}" text-anchor="end">${fmtv(p.b, y0)}</text>
      <text class="bc-ax" x="${L}" y="${H - B + 13}">${fmtv(p.a, x0)}</text><text class="bc-ax" x="${W - R}" y="${H - B + 13}" text-anchor="end">${fmtv(p.a, x1)}</text>
      <text class="bc-ax" x="${(L + W - R) / 2}" y="${H - 3}" text-anchor="middle">${esc(ma[1])}${ma[2] ? ` (${esc(ma[2])})` : ''}</text>
      ${xs.map((v, i) => `<circle class="in-dot" cx="${X(v).toFixed(1)}" cy="${Y(ys[i]).toFixed(1)}" r="4"><title>${esc(ma[1])} ${fmtv(p.a, v)} · ${esc(mb[1])} ${fmtv(p.b, ys[i])}</title></circle>`).join('')}</svg>`;
  }
  function patTab(s) {
    const D = daily(s), P = pairs(D), n = Object.keys(D).length;
    if (n < 14) return empty();
    return `<section class="card"><div class="card-h"><h2>What moves together</h2><span class="muted small">${n} days of data</span></div>
        ${P.length ? `<div class="in-grid">${P.map((p) => { const ma = meta(p.a), mb = meta(p.b); return `<figure class="in-pair"><figcaption>When <b>${esc(lc(ma[1]))}</b> is higher, <b>${esc(lc(mb[1]))}</b> is ${p.r > 0 ? 'higher' : 'lower'}${p.lag ? ' <b>the next day</b>' : ''}
          <span class="small muted">${strength(p.r)} · ρ ${p.r.toFixed(2)} · ${p.n} days</span></figcaption>${scatter(p)}
          <button class="link small" data-act="in-try" data-a="${p.a}" data-b="${p.b}">Test it with an experiment</button></figure>`; }).join('')}</div>` : '<p class="small">No moderate or stronger links yet. That is useful too: what you track varies independently, or there isn\'t enough variation to see a link.</p>'}
        <p class="fine">Spearman rank correlation, same day or with the first measure one day earlier; only links with |ρ| ≥ 0.3 and p &lt; 0.05 are shown. Checking many pairs will turn up some chance links, and a link can come from a third factor. Test anything that matters with an experiment.</p></section>
      ${IN.example ? '<p class="small muted">Example data, not saved. <button class="link" data-act="in-example">Close the example</button></p>' : ''}`;
  }
  function expTab(s) {
    const D = daily(s), E = ((s.insights && s.insights.exps) || []).slice().reverse(), today = dayKey(new Date()), pre = IN.prefill || {};
    return `<section class="card"><div class="card-h"><h2>Start an experiment</h2></div>
        <form class="lb-grid" data-submit="in-new"><label class="lb-wide">What will you change?<input name="name" maxlength="80" required value="${esc(pre.name || '')}" placeholder="No caffeine after noon"></label>
          <label>Measure the effect on<select name="metric">${M.map((m) => `<option value="${m[0]}" ${pre.metric === m[0] ? 'selected' : ''}>${esc(m[1])}</option>`).join('')}<option value="rating">A 1–10 rating I enter</option></select></label>
          <label>Rating name (if you rate)<input name="rname" maxlength="30" placeholder="Focus"></label>
          <label>Start<input type="date" name="start" value="${today}" required></label><label>Baseline days<input type="number" name="base" min="5" max="60" value="14"></label><label>Change days<input type="number" name="len" min="5" max="60" value="14"></label>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Start</button></div></form>
        <p class="fine">Live as normal during the baseline, then make the one change and keep everything else steady. Two weeks of each is a good minimum; longer is better for noisy measures such as HRV.</p></section>
      ${E.map((e) => { const R = analyse(e, D), m = e.metric === 'rating' ? ['rating', e.rname || 'Rating', '/10', 'up', 1] : meta(e.metric);
        return `<section class="card"><div class="card-h"><h2>${esc(e.name)}</h2>${pill(R.phase === 'Finished' ? 'good' : R.phase === 'Change' ? 'warn' : 'muted', R.phase)}</div>
          <p class="small muted">${esc(m[1])} · baseline from ${esc(fmtDate(e.start))} for ${e.base} days, then ${e.len} days of the change, ending ${esc(fmtDate(R.end))}</p>
          ${e.metric === 'rating' && R.phase !== 'Finished' && R.phase !== 'Not started' ? `<form class="row" data-submit="in-rate" data-id="${e.id}"><label>Today's ${esc(m[1].toLowerCase())}, 1–10 <input type="number" name="v" min="1" max="10" required value="${(e.ratings || {})[today] || ''}"></label><button class="btn sm">Save</button></form>` : ''}
          <div class="lb-tiles"><div><span>Baseline</span><b>${R.A.length ? fmtv(e.metric, mean(R.A)) : '—'}</b><em>${R.A.length} day${R.A.length === 1 ? '' : 's'} with data</em></div><div><span>With the change</span><b>${R.B.length ? fmtv(e.metric, mean(R.B)) : '—'}</b><em>${R.B.length} day${R.B.length === 1 ? '' : 's'} with data</em></div>
            <div><span>Difference</span><b>${R.ready ? `${R.diff > 0 ? '+' : R.diff < 0 ? '−' : ''}${fmtv(e.metric, Math.abs(R.diff))}` : '—'}</b><em>${R.ready ? `90% interval ${fmtv(e.metric, R.ci[0])} to ${fmtv(e.metric, R.ci[1])} · d ${R.d.toFixed(2)}` : 'Needs 5 days in each block'}</em></div></div>
          ${R.ready ? `<p class="small">${R.clear ? `<b>A clear change.</b> ${esc(m[1])} was ${R.diff > 0 ? 'higher' : 'lower'} during the change, by more than day-to-day noise.` : '<b>No clear change.</b> The difference is within day-to-day variation so far.'} One person's experiment can't rule out other things that changed at the same time.</p>` : ''}
          <button class="link small" data-act="in-del" data-id="${e.id}">Delete experiment</button></section>`; }).join('')}`;
  }

  OS.register('insights', {
    title: 'Insights', icon: 'insights',
    render(s) {
      const body = IN.tab === 'proof' ? (OS.proof ? `<div class="pf">${OS.proof.render(s)}</div>` : '') : { week: weekTab, pat: patTab, exp: expTab }[IN.tab](s);
      return `${OS.ui.head('Every log, one table · on-device', 'Insights', 'See how your week compares, which of your measures move together, run experiments on yourself, and check whether a protocol you run is actually working for you.')}
        <div class="in bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Insights">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${IN.tab === k}" data-act="in-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        ${IN.example && IN.tab === 'week' ? '<p class="small muted">Example data, not saved. <button class="link" data-act="in-example">Close the example</button></p>' : ''}</div>`;
    }
  });
  const save = (fn) => OS.update((s) => { s.insights = s.insights || {}; s.insights.exps = s.insights.exps || []; fn(s.insights); });
  OS.act('in-tab', (el) => { IN.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'week'; OS.render(); });
  OS.act('in-example', () => { IN.example = !IN.example; OS.render(); });
  OS.act('in-try', (el) => { IN.prefill = { metric: el.dataset.b, name: `Change my ${meta(el.dataset.a)[1].toLowerCase()}` }; IN.tab = 'exp'; OS.render(); });
  OS.act('in-new', (f) => {
    const E = f.elements, e = { id: uid(), name: E.name.value.trim(), metric: E.metric.value, rname: E.rname.value.trim(), start: E.start.value, base: clamp(+E.base.value || 14, 5, 60), len: clamp(+E.len.value || 14, 5, 60), ratings: {} };
    if (!e.name || !e.start) return; save((X) => { X.exps.push(e); }); IN.prefill = null;
    OS.logEvent('note', `Experiment started: ${e.name}`, `${e.base} baseline days, then ${e.len} days of the change`, { go: 'insights', src: 'manual' });
  });
  OS.act('in-rate', (f) => { const v = clamp(+f.elements.v.value, 1, 10), id = f.dataset.id; save((X) => { const e = X.exps.find((x) => x.id === id); if (e) { e.ratings = e.ratings || {}; e.ratings[dayKey(new Date())] = v; } }); OS.toast('Saved'); });
  OS.act('in-del', (el) => { if (!confirm('Delete this experiment and its ratings?')) return; save((X) => { X.exps = X.exps.filter((e) => e.id !== el.dataset.id); }); });
  OS.insights = { daily, pairs, spearman, pval, analyse, bootCI, M, state: IN, exampleDays,
    status(s) { const E = (s.insights && s.insights.exps) || [], live = E.filter((e) => analyse(e, {}).phase !== 'Finished').length; return live ? [`${live} experiment${live > 1 ? 's' : ''} running`, 'good'] : OS.proof ? OS.proof.status(s) : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DOES IT WORK? Personal protocol tracking: before against during (and after), inside and out ═══
   Lives as the fourth tab of Insights (js/insights.js) and reuses its daily table and bootstrap interval.
   Protocol  · anything the member runs: a medicine or supplement, a training block, red light, StemWave, recovery,
               sleep, diet or a custom change. Start date, optional end date, baseline length, measures to watch,
               and an optional 1–10 "how I feel" rating. Saved with the record (s.insights.protocols). A supplement on
               the Kitchen list can be linked: its ticked days give adherence and a taken-versus-missed comparison.
   Measures  · internal: HRV, resting heart rate, camera or strap pulse, sleep, readiness, body fat, Doppler peak
               velocity, lab results (before and after pairs). External: training volume, steps, weight, pain,
               mood, energy, stress, symptoms, the member's own rating.
   Analysis  · baseline block before the start, "during" block, and an "after" block once it ends (A-B-A).
               Difference of means, a bootstrap 90% interval, Cohen's d, days with data. A change is clear when the
               interval excludes zero and |d| ≥ 0.5 (the same rule as Experiments).
   Verdict   · likely helping, no clear change, likely worse, or not enough data yet, with confounders (other protocols
               that changed near the start, illness, travel, training load, missing days) and what would make it stronger.
   Personal tracking, not medical proof. Myo never tells anyone to start, stop or change a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const PR = { sel: null, metric: null, form: false, demo: false };
  const DAY = 864e5;
  const KINDS = {
    med: ['Medicine', ['hrv', 'rhr', 'sleepH', 'mood', 'energy', 'sym'], true],
    supp: ['Supplement', ['hrv', 'sleepQ', 'energy', 'mood'], true],
    training: ['Training block', ['vol', 'rhr', 'hrv', 'weight', 'bf', 'energy'], false],
    redlight: ['Red light therapy', ['pain', 'sleepQ', 'hrv', 'energy', 'mood'], false],
    wave: ['StemWave or shockwave', ['pain', 'steps', 'mood'], false],
    recovery: ['Recovery (sauna, cold, massage…)', ['hrv', 'rhr', 'sleepQ', 'pain', 'energy'], false],
    practice: ['Mind-body practice (meditation, yoga, breath)', ['stress', 'mood', 'sleepQ', 'hrv', 'rhr'], false],
    mindset: ['Mindset training (belief tests, if-then plans)', ['stress', 'mood', 'energy', 'feel'], false],
    gut: ['Lower-FODMAP eating or a food challenge', ['gut', 'mood', 'energy', 'sleepQ'], false],
    sleep: ['Sleep change', ['sleepH', 'sleepQ', 'hrv', 'mood', 'energy'], false],
    diet: ['Diet change', ['weight', 'bf', 'energy', 'mood'], true],
    custom: ['Something else', ['hrv', 'sleepQ', 'mood', 'energy'], false]
  };
  // key, label, unit, better direction, decimals, inside or outside
  const MX = [
    ['hrv', 'HRV', 'ms', 'up', 0, 'in'], ['rhr', 'Resting heart rate', 'bpm', 'down', 0, 'in'], ['pulse', 'Pulse (camera or strap)', 'bpm', 'down', 0, 'in'],
    ['sleepH', 'Sleep', 'h', 'up', 1, 'in'], ['sleepQ', 'Sleep quality', '/5', 'up', 1, 'in'], ['ready', 'Readiness', '', 'up', 0, 'in'],
    ['bf', 'Body fat', '%', 'down', 1, 'in'], ['psv', 'Doppler peak velocity', 'cm/s', null, 0, 'in'],
    ['vol', 'Training volume', 'kg', 'up', 0, 'ex'], ['steps', 'Steps', '', 'up', 0, 'ex'], ['weight', 'Weight', 'kg', null, 1, 'ex'], ['pain', 'Pain', '/10', 'down', 1, 'ex'],
    ['mood', 'Mood', '/5', 'up', 1, 'ex'], ['energy', 'Energy', '/5', 'up', 1, 'ex'], ['stress', 'Stress', '/5', 'down', 1, 'ex'], ['sym', 'Symptoms logged', '', 'down', 0, 'ex'],
    ['feel', 'How I feel (my rating)', '/10', 'up', 1, 'ex']
  ];
  const mx = (k) => MX.find((m) => m[0] === k) || [k, k, '', null, 1, 'ex'];
  const fmt = (k, v) => (v == null || !Number.isFinite(v) ? '—' : (Math.round(v * 10 ** mx(k)[4]) / 10 ** mx(k)[4]).toLocaleString());
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
  const dk = (d) => dayKey(d), at = (k) => new Date(`${k}T12:00:00`), plus = (k, n) => dk(addDays(at(k), n));
  const span = (a, b) => Math.round((at(b) - at(a)) / DAY);
  const names = (rs) => { const n = rs.map((r, i) => { const t = mx(r.k)[1]; return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).map((t) => t.replace(/^hRV/, 'HRV')); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0] || ''; };

  /* ── the daily table: Insights' table plus the measures this tool adds ── */
  function daily(s) {
    const D = JSON.parse(JSON.stringify(OS.insights ? OS.insights.daily(s) : {}));
    const put = (d, k, v, avg) => { if (!d || v == null || !Number.isFinite(+v)) return; const key = String(d).slice(0, 10), r = (D[key] = D[key] || {}); if (avg && r[k] != null) { r['_' + k] = (r['_' + k] || 1) + 1; r[k] += (+v - r[k]) / r['_' + k]; } else r[k] = +v; };
    // pulse (camera and live sensors) and pain (surgery recovery and rehab logs) now come from Insights' table
    ((s.flow && s.flow.log) || []).forEach((r) => put(r.at, 'psv', r.psv, true));
    ((s.bodycomp && s.bodycomp.scans) || []).forEach((x) => { put(x.d, 'weight', x.w); put(x.d, 'bf', x.bf); });
    ((s.wave && s.wave.sessions) || []).forEach((r) => { put(r.d, 'pain', r.before, true); if (r.after != null && r.d) put(plus(String(r.d).slice(0, 10), 1), 'pain', r.after, true); });
    return D;
  }
  function ctxOf(s) {
    return { D: daily(s), protocols: (s.insights && s.insights.protocols) || [], exps: (s.insights && s.insights.exps) || [], symptoms: s.symptoms || [], events: s.events || [], markers: s.markers || [], supps: OS.kitchen && OS.kitchen.taken ? OS.kitchen.taken(s) : [], today: dk(new Date()), demo: false };
  }

  /* ── analysis ── */
  function blocks(p, today) {
    const aEnd = plus(p.start, -1), aStart = plus(p.start, -p.base), bEnd = p.end && p.end < today ? p.end : today;
    const c = p.end && p.end < today ? [plus(p.end, 1), [plus(p.end, 14), today].sort()[0]] : null;
    return { A: [aStart, aEnd], B: [p.start, bEnd], C: c && c[0] <= c[1] ? c : null };
  }
  const valsIn = (C, p, k, [a, b]) => { const out = []; if (!a || a > b) return out; for (let d = a; d <= b; d = plus(d, 1)) { const v = k === 'feel' ? (p.ratings || {})[d] : C.D[d] && C.D[d][k]; if (v != null && Number.isFinite(+v)) out.push([d, +v]); } return out; };
  function metric(C, p, k, BL) {
    const A = valsIn(C, p, k, BL.A), B = valsIn(C, p, k, BL.B), Cc = BL.C ? valsIn(C, p, k, BL.C) : [];
    const la = span(BL.A[0], BL.A[1]) + 1, lb = Math.max(1, span(BL.B[0], BL.B[1]) + 1);
    const r = { k, A, B, C: Cc, covA: A.length / la, covB: B.length / lb, ready: A.length >= 5 && B.length >= 5 };
    if (!r.ready) return r;
    const a = A.map((x) => x[1]), b = B.map((x) => x[1]), ma = mean(a), diff = mean(b) - ma;
    const pooled = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2)) || 1;
    const ci = OS.insights ? OS.insights.bootCI(a, b) : [diff, diff], dir = mx(k)[3], d = diff / pooled;
    const clear = (ci[0] > 0 || ci[1] < 0) && Math.abs(d) >= 0.5, sign = dir === 'down' ? -1 : 1;
    Object.assign(r, { ma, mb: mean(b), diff, ci, d, clear, better: !dir || !clear ? null : diff * sign > 0, base: Math.abs(ma) || 1 });
    if (Cc.length >= 5) { const mc = mean(Cc.map((x) => x[1])); r.mc = mc; r.back = clear && Math.abs(mc - ma) < Math.abs(r.mb - ma) * 0.5; }
    return r;
  }
  function labs(C, p) {
    if (!KINDS[p.kind] || !KINDS[p.kind][2]) return [];
    return C.markers.map((m) => { const h = (m.history || []).filter(([d, v]) => d && Number.isFinite(+v)).slice().sort((x, y) => x[0].localeCompare(y[0]));
      const before = h.filter(([d]) => d < p.start).pop(), after = h.filter(([d]) => d >= plus(p.start, 21)).pop();
      return before && after ? { m, before, after, pct: ((after[1] - before[1]) / (Math.abs(before[1]) || 1)) * 100 } : null; }).filter(Boolean).slice(0, 8);
  }
  // a protocol linked to a supplement on the Kitchen list: the days it was ticked as taken, from the start
  function adherence(C, p, BL) {
    const x = p.supp && (C.supps || []).find((q) => q.id === p.supp); if (!x) return null;
    const on = new Set(x.days.filter((d) => d >= BL.B[0] && d <= BL.B[1])), n = Math.max(1, span(BL.B[0], BL.B[1]) + 1);
    return { name: x.name, on, n, pct: on.size / n };
  }
  // during the block: days it was taken against days it wasn't, per measure (needs 5 of each). A pattern, not proof:
  // the days someone skips a supplement are not random (travel, illness, busy days).
  function onOff(C, p, BL, rows, AD) {
    if (!AD) return [];
    return rows.map((r) => { const on = r.B.filter(([d]) => AD.on.has(d)).map((x) => x[1]), off = r.B.filter(([d]) => !AD.on.has(d)).map((x) => x[1]);
      return on.length >= 5 && off.length >= 5 ? { k: r.k, on: mean(on), off: mean(off), nOn: on.length, nOff: off.length } : null; }).filter(Boolean);
  }
  function confounders(C, p, BL, rows) {
    const out = [], lo = plus(p.start, -14), hi = plus(p.start, 14), inWin = (d) => d && d >= lo && d <= hi, during = (d) => d >= BL.A[0] && d <= BL.B[1];
    C.protocols.filter((q) => q.id !== p.id).forEach((q) => {
      if (inWin(q.start)) out.push(['protocol', `${q.name} started ${Math.abs(span(p.start, q.start))} day${Math.abs(span(p.start, q.start)) === 1 ? '' : 's'} ${q.start < p.start ? 'before' : q.start > p.start ? 'after' : 'on the same day as'} this one.`]);
      else if (inWin(q.end)) out.push(['protocol', `${q.name} ended close to this one's start.`]);
    });
    C.exps.forEach((e) => { if (inWin(e.start)) out.push(['protocol', `The experiment "${e.name}" started close to this one.`]); });
    const ill = C.symptoms.filter((x) => during(String(x.at).slice(0, 10)) && /fever|cough|cold|nausea/i.test(x.sym));
    if (ill.length) out.push(['illness', `${ill.length} illness symptom${ill.length > 1 ? 's' : ''} logged (${[...new Set(ill.map((x) => x.sym.toLowerCase()))].slice(0, 2).join(', ')}). Being unwell moves HRV, heart rate, sleep and mood.`]);
    const trav = C.events.filter((e) => during(String(e.at).slice(0, 10)) && /travel|flight|flew|trip|jet ?lag|time ?zone/i.test(`${e.title || ''} ${e.text || ''}`));
    if (trav.length) out.push(['travel', `Travel noted in your log book (${fmtDate(String(trav[0].at).slice(0, 10))}). Travel and time-zone changes disturb sleep and heart measures.`]);
    if (p.kind !== 'training') { const v = rows.find((r) => r.k === 'vol') || metric(C, p, 'vol', BL); if (v.ready && Math.abs(v.diff) / (v.base || 1) > 0.3) out.push(['load', `Training volume ${v.diff > 0 ? 'rose' : 'fell'} by about ${Math.round((Math.abs(v.diff) / v.base) * 100)}% at the same time.`]); }
    const thin = rows.filter((r) => r.A.length + r.B.length > 0 && (r.covA < 0.6 || r.covB < 0.6)).map((r) => mx(r.k)[1]);
    if (thin.length) out.push(['missing', `Data is missing on many days for ${thin.slice(0, 3).join(', ').toLowerCase()}${thin.length > 3 ? ' and more' : ''}.`]);
    const AD = adherence(C, p, BL);
    if (AD) out.push(['dose', AD.pct >= 0.8 ? `Taken on ${AD.on.size} of ${AD.n} days since the start, from your Kitchen log.` : `Taken on only ${AD.on.size} of ${AD.n} days since the start (Kitchen log). Missed days weaken the comparison.`]);
    else if (p.kind === 'med' || p.kind === 'supp') out.push(['dose', 'Dose changes and missed doses are not tracked here. Note them in the log book so they show up.']);
    return out;
  }
  function verdict(p, rows, conf, BL) {
    const med = p.kind === 'med', ready = rows.filter((r) => r.ready && mx(r.k)[3]), good = ready.filter((r) => r.better === true), bad = ready.filter((r) => r.better === false);
    const baseDays = span(BL.A[0], BL.A[1]) + 1, durDays = span(BL.B[0], BL.B[1]) + 1;
    let v;
    if (!ready.length || durDays < 7) v = ['nodata', 'Not enough data yet', 'muted', durDays < 7 ? `It has been running ${Math.max(0, durDays)} day${durDays === 1 ? '' : 's'}. Give it at least 2 weeks.` : 'None of the chosen measures has 5 days of data in both the baseline and the "during" block.'];
    else if (good.length && !bad.length) v = ['help', 'Likely helping', 'good', `${names(good)} moved in the good direction by more than day-to-day noise.`];
    else if (bad.length && !good.length) v = ['worse', 'Likely worse', 'bad', `${names(bad)} moved in the wrong direction by more than day-to-day noise.`];
    else if (good.length && bad.length) v = ['none', 'No clear change', 'warn', `Mixed: ${names(good)} improved, but ${names(bad).replace(/^(?!HRV)./, (c) => c.toLowerCase())} got worse.`];
    else v = ['none', 'No clear change', 'warn', 'The differences are within your normal day-to-day variation so far.'];
    const tips = [];
    if (baseDays < 14) tips.push('A longer baseline: 14 days or more before a start makes the comparison much fairer.');
    if (rows.some((r) => r.A.length + r.B.length && (r.covA < 0.6 || r.covB < 0.6))) tips.push('More days with data: wear your ring or strap nightly and check in each day.');
    if (v[0] !== 'nodata' && durDays < 28) tips.push('More time: 4 weeks or more evens out good and bad weeks.');
    if (conf.some((c) => c[0] === 'protocol' || c[0] === 'load')) tips.push('Change one thing at a time, and keep training and other protocols steady while you test.');
    if (med) tips.push('Bring this chart to your clinician, and ask whether a lab retest would show the effect. Myo never suggests starting, stopping or changing a medicine.');
    else if (!BL.C && v[0] !== 'nodata') tips.push('An A-B-A test: pause it for 2 weeks after this block. If the measures drift back, that is a stronger sign it was the cause.');
    if (!med && KINDS[p.kind] && KINDS[p.kind][2]) tips.push('A lab retest 8 to 12 weeks in, compared with a result from before you started.');
    if (!rows.some((r) => r.k === 'feel')) tips.push('Rate how you feel each day (1 to 10) so your own sense counts as a measure too.');
    const back = rows.filter((r) => r.back);
    return { k: v[0], label: v[1], tone: v[2], why: v[3], tips, back, lower: conf.some((c) => ['protocol', 'illness', 'travel', 'load'].includes(c[0])) };
  }
  function analyse(C, p) {
    const BL = blocks(p, C.today), keys = (p.metrics && p.metrics.length ? p.metrics : KINDS[p.kind][1]).concat(p.rate ? ['feel'] : []);
    const rows = [...new Set(keys)].map((k) => metric(C, p, k, BL)), conf = confounders(C, p, BL, rows), AD = adherence(C, p, BL);
    return { BL, rows, conf, labs: labs(C, p), v: verdict(p, rows, conf, BL), ad: AD, onoff: onOff(C, p, BL, rows, AD) };
  }

  /* ── pictures ── */
  // forest plot: each measure's change as % of its baseline, 90% interval, right is better
  function forest(R) {
    const rows = R.rows.filter((r) => r.ready); if (!rows.length) return '';
    const pts = rows.map((r) => { const dir = mx(r.k)[3], s = dir === 'down' ? -1 : 1, f = (x) => (x / r.base) * 100 * s; return { r, dir, c: f(r.diff), lo: Math.min(f(r.ci[0]), f(r.ci[1])), hi: Math.max(f(r.ci[0]), f(r.ci[1])) }; });
    const M = clamp(Math.ceil(Math.max(10, ...pts.map((x) => Math.max(Math.abs(x.lo), Math.abs(x.hi)))) / 10) * 10, 10, 80);
    const W = 560, L = 170, Rr = 70, rh = 30, T = 26, H = T + pts.length * rh + 24, X = (v) => L + ((clamp(v, -M, M) + M) / (2 * M)) * (W - L - Rr);
    return `<figure class="pf-forest"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Change in each measure against your baseline, with 90% intervals. Right of the centre line is better.">
      <text class="pf-ax" x="${X(-M)}" y="14">${-M}% worse</text><text class="pf-ax" x="${X(0)}" y="14" text-anchor="middle">no change</text><text class="pf-ax" x="${X(M)}" y="14" text-anchor="end">better +${M}%</text>
      <line class="pf-zero" x1="${X(0)}" x2="${X(0)}" y1="${T - 6}" y2="${H - 20}"/>
      ${pts.map((x, i) => { const y = T + i * rh + rh / 2, cls = !x.dir ? 'neu' : x.r.clear ? (x.r.better ? 'good' : 'bad') : 'unc';
        return `<g class="pf-row ${cls}"><text class="pf-lab" x="${L - 10}" y="${y + 4}" text-anchor="end">${esc(mx(x.r.k)[1])}${x.dir ? '' : ' *'}</text>
          <line class="pf-ci" x1="${X(x.lo).toFixed(1)}" x2="${X(x.hi).toFixed(1)}" y1="${y}" y2="${y}"/><circle class="pf-pt" cx="${X(x.c).toFixed(1)}" cy="${y}" r="6"><title>${esc(mx(x.r.k)[1])}: ${x.c > 0 ? '+' : ''}${x.c.toFixed(0)}% (90% interval ${x.lo.toFixed(0)}% to ${x.hi.toFixed(0)}%), d ${x.r.d.toFixed(2)}</title></circle>
          <text class="pf-val" x="${W - Rr + 8}" y="${y + 4}">${x.c > 0 ? '+' : ''}${x.c.toFixed(0)}%</text></g>`; }).join('')}
      <text class="pf-ax" x="${L}" y="${H - 4}">Dot: average change · bar: 90% interval${pts.some((x) => !x.dir) ? ' · * no good direction, shown as up = right' : ''}</text></svg></figure>`;
  }
  // daily chart for one measure: baseline, during and after shaded, block averages drawn
  function timeline(R, k, p) {
    const r = R.rows.find((x) => x.k === k); if (!r) return '';
    const all = r.A.concat(r.B, r.C); if (!all.length) return `<p class="small muted">No ${esc(mx(k)[1].toLowerCase())} data around this protocol yet.</p>`;
    const d0 = R.BL.A[0], d1 = (R.BL.C ? R.BL.C[1] : R.BL.B[1]), n = Math.max(1, span(d0, d1));
    const vs = all.map((x) => x[1]), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * 0.15 || 1;
    const W = 640, H = 210, L = 44, Rr = 10, T = 22, B = 26, X = (d) => L + (span(d0, d) / n) * (W - L - Rr), Y = (v) => T + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (H - T - B);
    const band = ([a, b], cls, label) => `<rect class="pf-band ${cls}" x="${X(a).toFixed(1)}" y="${T}" width="${Math.max(2, X(b) - X(a) + (W - L - Rr) / n).toFixed(1)}" height="${H - T - B}"/><text class="pf-ax" x="${(X(a) + 4).toFixed(1)}" y="${T - 6}">${label}</text>`;
    const avg = (pts, m, cls) => pts.length && m != null ? `<line class="pf-avg ${cls}" x1="${X(pts[0][0]).toFixed(1)}" x2="${X(pts[pts.length - 1][0]).toFixed(1)}" y1="${Y(m).toFixed(1)}" y2="${Y(m).toFixed(1)}"/>` : '';
    return `<figure class="pf-time"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(mx(k)[1])} each day: baseline, during${R.BL.C ? ' and after' : ''}">
      ${band(R.BL.A, 'a', 'Baseline')}${band(R.BL.B, 'b', 'During')}${R.BL.C ? band(R.BL.C, 'c', 'After') : ''}
      <text class="pf-ax" x="${L - 6}" y="${T + 8}" text-anchor="end">${fmt(k, hi)}</text><text class="pf-ax" x="${L - 6}" y="${H - B}" text-anchor="end">${fmt(k, lo)}</text>
      <text class="pf-ax" x="${L}" y="${H - 8}">${esc(fmtDate(d0))}</text><text class="pf-ax" x="${W - Rr}" y="${H - 8}" text-anchor="end">${esc(fmtDate(d1))}</text>
      ${avg(r.A, r.ready ? r.ma : mean(r.A.map((x) => x[1])), 'a')}${avg(r.B, r.ready ? r.mb : r.B.length ? mean(r.B.map((x) => x[1])) : null, 'b')}${avg(r.C, r.mc, 'c')}
      ${all.map(([d, v]) => `<circle class="pf-dot" cx="${X(d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.2"><title>${esc(fmtDate(d))}: ${fmt(k, v)} ${esc(mx(k)[2])}</title></circle>`).join('')}</svg>
      <figcaption class="fine">Each dot is a day. Lines are the average of each block${p && p.start ? `; the protocol started ${esc(fmtDate(p.start))}` : ''}.</figcaption></figure>`;
  }

  /* ── views ── */
  function card(C, p, demo) {
    const R = analyse(C, p), V = R.v, k = PR.metric && R.rows.some((r) => r.k === PR.metric) ? PR.metric : (R.rows.find((r) => r.ready) || R.rows[0] || {}).k;
    const durDays = Math.max(0, span(R.BL.B[0], R.BL.B[1]) + 1), med = p.kind === 'med';
    const grp = (g, t) => { const rs = R.rows.filter((r) => mx(r.k)[5] === g); return rs.length ? `<h3 class="pf-h3">${t}</h3><ul class="pf-rows">${rs.map((r) => `<li><button type="button" class="pf-m ${r.k === k ? 'on' : ''}" aria-pressed="${r.k === k}" data-act="pf-metric" data-k="${r.k}"><span>${esc(mx(r.k)[1])}</span>
        <span class="num small">${r.ready ? `${fmt(r.k, r.ma)} → ${fmt(r.k, r.mb)}${mx(r.k)[2] ? ' ' + esc(mx(r.k)[2]) : ''}` : `${r.A.length} + ${r.B.length} days`}</span>
        ${r.ready ? pill(!mx(r.k)[3] ? 'muted' : r.clear ? (r.better ? 'good' : 'bad') : 'muted', !mx(r.k)[3] ? (r.clear ? 'Changed' : 'No clear change') : r.clear ? (r.better ? 'Better' : 'Worse') : 'No clear change') : pill('muted', 'Need 5 + 5 days')}</button></li>`).join('')}</ul>` : ''; };
    return `<section class="card pf-card"><div class="card-h"><div><span class="pf-eyebrow">${esc(KINDS[p.kind] ? KINDS[p.kind][0] : 'Protocol')}${demo ? ' · example' : ''}</span><h2>${esc(p.name)}</h2></div>${pill(V.tone, V.label)}</div>
        <p class="small muted">Started ${esc(fmtDate(p.start))}${p.end ? `, ended ${esc(fmtDate(p.end))}` : ', still running'} · ${p.base}-day baseline · ${durDays} day${durDays === 1 ? '' : 's'} during${R.BL.C ? ` · ${span(R.BL.C[0], R.BL.C[1]) + 1} days after` : ''}</p>
        ${med ? '<div class="banner"><b>About medicines.</b> This chart is for your own tracking and to share with your clinician. Myo never tells you to start, stop or change a medicine; talk to your prescriber about any of that.</div>' : ''}
        <div class="pf-verdict pf-${V.k}"><b>${esc(V.label)}.</b> ${esc(V.why)}${V.back.length ? ` When you paused, ${esc(V.back.map((r) => mx(r.k)[1].toLowerCase()).join(', '))} moved back toward baseline, which strengthens the case.` : ''}${V.lower && V.k !== 'nodata' ? ' Something else also changed in the same period, so treat this with more caution (see below).' : ''}</div>
        <div class="lb-tiles pf-tiles"><div><span>Baseline</span><b class="num">${span(R.BL.A[0], R.BL.A[1]) + 1}</b><em>days before the start</em></div><div><span>During</span><b class="num">${durDays}</b><em>days so far</em></div>
          <div><span>Measures with enough data</span><b class="num">${R.rows.filter((r) => r.ready).length} / ${R.rows.length}</b><em>5 days in each block</em></div><div><span>Clear changes</span><b class="num">${R.rows.filter((r) => r.clear).length}</b><em>beyond day-to-day noise</em></div></div>
        ${forest(R) || '<p class="small muted">The effect chart appears once a measure has 5 days of data before and during.</p>'}
        <div class="pf-split"><div>${grp('in', 'Inside the body')}${grp('ex', 'Outside: what you do and feel')}</div><div>${k ? timeline(R, k, p) : ''}</div></div>
        ${R.labs.length ? `<h3 class="pf-h3">Lab results before and after</h3><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Lab results before and after the start</caption><thead><tr><th scope="col">Marker</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Change</th></tr></thead><tbody>
          ${R.labs.map((x) => { const e = OS.markerEval ? OS.markerEval({ ...x.m, value: x.after[1] }) : null; return `<tr><th scope="row">${esc(x.m.name)}</th><td class="num">${esc(String(x.before[1]))} <span class="muted small">${esc(fmtDate(x.before[0]))}</span></td><td class="num">${esc(String(x.after[1]))} <span class="muted small">${esc(fmtDate(x.after[0]))}</span></td><td><span class="num">${x.pct > 0 ? '+' : ''}${x.pct.toFixed(0)}%</span> ${e ? pill(e.status, e.label) : ''}</td></tr>`; }).join('')}</tbody></table></div>
          <p class="fine">One result before and one after. Lab values vary from test to test, so small changes can be noise; a repeat test confirms a change.</p>` : ''}
        ${R.onoff.length ? `<h3 class="pf-h3">Days taken and days missed</h3><ul class="pf-rows pf-onoff">${R.onoff.map((x) => { const u = mx(x.k)[2] ? ` ${esc(mx(x.k)[2])}` : ''; return `<li><span>${esc(mx(x.k)[1])}</span><span class="num">${fmt(x.k, x.on)}${u} taken · ${fmt(x.k, x.off)}${u} missed</span><span class="muted small">${x.nOn} days taken, ${x.nOff} missed</span></li>`; }).join('')}</ul>
          <p class="fine">From your Kitchen log, during the "during" block. A pattern, not proof: days you skip a supplement often differ in other ways too (travel, illness, busy days).</p>` : ''}
        <h3 class="pf-h3">Other things that could explain it</h3>
        ${R.conf.length ? `<ul class="pf-conf">${R.conf.map(([t, x]) => `<li class="pf-c-${t}">${esc(x)}</li>`).join('')}</ul>` : '<p class="small">Nothing else obvious changed around the start. Things Myo can\'t see, such as stress at work or the season, can still play a part.</p>'}
        <h3 class="pf-h3">What would make it stronger</h3><ul class="pf-tips">${V.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${!demo && p.rate && (!p.end || p.end >= C.today) ? `<form class="row pf-rate" data-submit="pf-rate" data-id="${p.id}"><label>How do you feel today, 1 to 10? <input type="number" name="v" min="1" max="10" required value="${(p.ratings || {})[C.today] || ''}"></label><button class="btn sm">Save</button></form>` : ''}
        ${demo ? '' : `<div class="st-go">${!p.end ? `<button class="btn ghost sm" data-act="pf-end" data-id="${p.id}">Mark it ended today</button>` : ''}<button class="link small" data-act="pf-del" data-id="${p.id}">Delete</button></div>`}</section>`;
  }
  function form(s) {
    const today = dk(new Date()), sug = suggestions(s);
    return `<section class="card"><div class="card-h"><h2>Track a protocol</h2><button class="btn ghost sm" data-act="pf-form" data-v="0">Close</button></div>
      ${sug.length ? `<p class="small">Found in your logs: ${sug.map((x, i) => `<button type="button" class="chip-btn" data-act="pf-sug" data-i="${i}">${esc(x.name)} · from ${esc(fmtDate(x.start))}</button>`).join(' ')}</p>` : ''}
      <form class="lb-grid" data-submit="pf-new">
        <label class="lb-wide">What are you doing?<input name="name" maxlength="80" required placeholder="Red light, 10 min after training" value="${esc((PR.pre && PR.pre.name) || '')}"></label>
        <label>Kind<select name="kind">${Object.entries(KINDS).map(([k, x]) => `<option value="${k}" ${PR.pre && PR.pre.kind === k ? 'selected' : ''}>${esc(x[0])}</option>`).join('')}</select></label>
        <label>Started<input type="date" name="start" required value="${(PR.pre && PR.pre.start) || today}" max="${today}"></label>
        <label>Ended (leave empty if still going)<input type="date" name="end" max="${today}"></label>
        <label>Baseline days before the start<input type="number" name="base" min="7" max="90" value="21"></label>
        <fieldset class="lb-wide pf-pick"><legend>Measures to watch (leave all unticked for the usual ones for this kind)</legend>
          <div><b class="small">Inside</b>${MX.filter((m) => m[5] === 'in').map((m) => `<label class="pf-chk"><input type="checkbox" name="m" value="${m[0]}"> ${esc(m[1])}</label>`).join('')}</div>
          <div><b class="small">Outside</b>${MX.filter((m) => m[5] === 'ex' && m[0] !== 'feel').map((m) => `<label class="pf-chk"><input type="checkbox" name="m" value="${m[0]}"> ${esc(m[1])}</label>`).join('')}</div></fieldset>
        <label class="lb-wide pf-chk"><input type="checkbox" name="rate" checked> Ask me each day how I feel (1 to 10)</label>
        <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Start tracking</button></div></form>
      <p class="fine">Pick a start date in the past to look back at something you already began; Myo uses the days before it as the baseline. For medicines, record what your clinician prescribed; Myo doesn't advise on doses.</p></section>`;
  }
  // protocols Myo can see in the logs: recovery modalities and wave courses
  function suggestions(s) {
    const out = [], have = new Set(((s.insights && s.insights.protocols) || []).map((p) => p.name.toLowerCase()));
    const by = {}; ((s.recovery && s.recovery.logs) || []).forEach((r) => { (by[r.k] = by[r.k] || []).push(String(r.d).slice(0, 10)); });
    Object.entries(by).forEach(([k, ds]) => { if (ds.length < 3) return; const m = ((OS.recovery && OS.recovery.MODS) || []).find((x) => x.k === k), name = m ? m.name : k; ds.sort(); out.push({ name, kind: k === 'redlight' ? 'redlight' : 'recovery', start: ds[0] }); });
    const ws = ((s.wave && s.wave.sessions) || []).map((r) => String(r.d).slice(0, 10)).sort(); if (ws.length >= 2) out.push({ name: 'Wave therapy course', kind: 'wave', start: ws[0] });
    const linked = new Set(((s.insights && s.insights.protocols) || []).map((p) => p.supp).filter(Boolean));
    (OS.kitchen && OS.kitchen.taken ? OS.kitchen.taken(s) : []).forEach((x) => { if (x.days.length >= 3 && !linked.has(x.id)) out.push({ name: x.name, kind: 'supp', start: x.days[0], supp: x.id }); });
    return out.filter((x) => !have.has(x.name.toLowerCase())).slice(0, 5);
  }

  /* ── example: 56 days, red light from day 29, with a known effect on pain and sleep quality, and a trip ── */
  function demoCtx() {
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, g = () => (rnd() + rnd() + rnd() - 1.5) / 0.5;
    const today = dk(new Date()), start = plus(today, -27), D = {};
    for (let i = -28; i <= 27; i++) {
      const d = plus(start, i), on = i >= 0, trip = i >= 10 && i <= 12;
      D[d] = { hrv: Math.round(58 + (on ? 2.5 : 0) - (trip ? 6 : 0) + g() * 5), rhr: Math.round(57 - (on ? 0.5 : 0) + (trip ? 3 : 0) + g() * 1.6), sleepQ: clamp(Math.round(3.1 + (on ? 0.6 : 0) - (trip ? 1 : 0) + g() * 0.6), 1, 5),
        pain: +clamp(5.2 - (on ? 1.8 * Math.min(1, i / 10) : 0) + g() * 0.8, 0, 10).toFixed(1), energy: clamp(Math.round(3.2 + (on ? 0.3 : 0) + g() * 0.7), 1, 5), mood: clamp(Math.round(3.4 + g() * 0.7), 1, 5), vol: rnd() < 0.5 ? Math.round(7000 + 3000 * rnd()) : 0 };
    }
    const ratings = {}; for (let i = -28; i <= 27; i++) ratings[plus(start, i)] = clamp(Math.round(5 + (i >= 0 ? 1.4 : 0) + g() * 1.1), 1, 10);
    const p = { id: 'demo', name: 'Red light, 10 minutes on sore muscles', kind: 'redlight', start, base: 28, rate: true, ratings, metrics: ['pain', 'sleepQ', 'hrv', 'rhr', 'energy', 'mood'] };
    return { C: { D, protocols: [p], exps: [], symptoms: [], events: [{ at: `${plus(start, 10)}T09:00:00`, title: 'Note', text: 'Flight to Lisbon, back Sunday' }], markers: [], today, demo: true }, p };
  }

  function render(s) {
    const C = ctxOf(s), list = C.protocols.slice().sort((a, b) => b.start.localeCompare(a.start));
    const showDemo = PR.demo || !list.length, sel = list.find((p) => p.id === PR.sel) || list[0];
    const head = `<section class="card pf-intro"><div class="card-h"><h2>Does it work?</h2><button class="btn sm" data-act="pf-form" data-v="1">${icon('plus', 14)} Track a protocol</button></div>
        <p class="small">Pick anything you do, from a supplement or a training block to red light, StemWave or a sleep change. Myo compares your measures inside the body and out, before and during (and after, if you pause), and says whether it is likely helping.</p>
        <p class="fine">Personal tracking, not medical proof. One person's numbers can't rule out everything else that changed. Myo never tells you to start, stop or change a medicine; take medicine questions to your clinician.</p></section>`;
    const tabs = list.length ? `<div class="pf-list" role="group" aria-label="Your protocols">${list.map((p) => { const v = analyse(C, p).v; return `<button type="button" class="chip-btn ${sel && sel.id === p.id && !PR.demo ? 'on' : ''}" aria-pressed="${!!(sel && sel.id === p.id && !PR.demo)}" data-act="pf-sel" data-id="${p.id}">${esc(p.name)} <span class="pf-dot-v pf-${v.k}" aria-label="${esc(v.label)}"></span></button>`; }).join('')}<button type="button" class="chip-btn ${PR.demo ? 'on' : ''}" aria-pressed="${PR.demo}" data-act="pf-demo">Example</button></div>` : '';
    let body;
    if (showDemo) { const X = demoCtx(); body = `<div class="banner warn" role="note"><b>Example data.</b> ${list.length ? '' : 'You are not tracking a protocol yet, so this is '}an invented member trying red light for 4 weeks after a 4-week baseline. It is not your data and is not saved.</div>${card(X.C, X.p, true)}`; }
    else body = card(C, sel, false);
    return `${head}${PR.form ? form(s) : ''}${tabs}${body}`;
  }

  const save = (fn) => OS.update((s) => { s.insights = s.insights || {}; s.insights.protocols = s.insights.protocols || []; fn(s.insights); });
  OS.act('pf-form', (el) => { PR.form = el.dataset.v === '1'; if (!PR.form) PR.pre = null; OS.render(); });
  OS.act('pf-sug', (el) => { PR.pre = suggestions(OS.state)[+el.dataset.i] || null; OS.render(); });
  OS.act('pf-new', (f) => {
    const E = f.elements, today = dk(new Date()), start = E.start.value, end = E.end.value || null;
    if (!E.name.value.trim() || !start) return;
    if (end && end < start) { OS.toast('The end date is before the start'); return; }
    const p = { id: uid(), name: E.name.value.trim().slice(0, 80), kind: KINDS[E.kind.value] ? E.kind.value : 'custom', start: start > today ? today : start, end, base: clamp(+E.base.value || 21, 7, 90), metrics: [...f.querySelectorAll('input[name="m"]:checked')].map((x) => x.value), rate: E.rate.checked, ratings: {} };
    if (PR.pre && PR.pre.supp && p.kind === 'supp') p.supp = PR.pre.supp;   // linked to the Kitchen list, so taken days count
    PR.form = false; PR.pre = null; PR.sel = p.id; PR.demo = false; PR.metric = null;
    save((X) => { X.protocols.push(p); });
    OS.logEvent('note', `Tracking started: ${p.name}`, `${KINDS[p.kind][0]} from ${p.start}`, { go: 'insights', src: 'manual' });
  });
  OS.act('pf-open', (el) => OS.proof.open(el.dataset.k));
  OS.act('pf-sel', (el) => { PR.sel = el.dataset.id; PR.demo = false; PR.metric = null; OS.render(); });
  OS.act('pf-demo', () => { PR.demo = !PR.demo; PR.metric = null; OS.render(); });
  OS.act('pf-metric', (el) => { PR.metric = el.dataset.k; OS.render(); });
  OS.act('pf-rate', (f) => { const v = clamp(+f.elements.v.value, 1, 10), id = f.dataset.id; save((X) => { const p = X.protocols.find((x) => x.id === id); if (p) { p.ratings = p.ratings || {}; p.ratings[dk(new Date())] = v; } }); OS.toast('Saved'); });
  OS.act('pf-end', (el) => { save((X) => { const p = X.protocols.find((x) => x.id === el.dataset.id); if (p) p.end = dk(new Date()); }); OS.toast('Marked as ended. Keep tracking for 2 weeks to see what happens after.'); });
  OS.act('pf-del', (el) => { if (!confirm('Delete this protocol and its ratings? Your other data stays.')) return; save((X) => { X.protocols = X.protocols.filter((p) => p.id !== el.dataset.id); }); PR.sel = null; });

  OS.proof = { render, analyse, daily, ctxOf, demoCtx, KINDS, MX, state: PR,
    open(kind) { PR.form = !!kind; PR.pre = kind ? { kind, name: '' } : null; if (OS.insights) OS.insights.state.tab = 'proof'; OS.go('insights'); },
    status(s) { const P = (s.insights && s.insights.protocols) || []; if (!P.length) return null; const C = ctxOf(s), h = P.filter((p) => analyse(C, p).v.k === 'help').length; return [`${P.length} protocol${P.length > 1 ? 's' : ''} tracked${h ? ` · ${h} likely helping` : ''}`, h ? 'good' : 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — CYCLE HEALTH: periods, cycle phases, symptoms, and the years around menopause ═══
   Calendar  · tap a day to log flow, symptoms and morning temperature; logged, predicted and estimated days shown
   Cycle     · today's cycle day and phase; next period from your own average and spread; an ovulation estimate
               (next period − 14 days) and the six-day fertile window around it
   History   · cycle and period lengths, and which symptoms cluster in which phase
   Life stage· perimenopause and menopause symptoms and education
   Calendar estimates are not contraception and can't confirm ovulation. Myo doesn't diagnose or advise on hormones or
   medicines; red flags send you to a clinician. Data stays on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate } = OS;
  const TABS = [['cal', 'Calendar'], ['now', 'This cycle'], ['hist', 'History'], ['stage', 'Life stage'], ['care', 'When to get help']];
  const CY = { tab: 'now', sel: null, month: null, example: false };
  const FLOW = ['None', 'Spotting', 'Light', 'Medium', 'Heavy'];
  const SYMS = ['Cramps', 'Headache', 'Bloating', 'Breast tenderness', 'Acne', 'Tiredness', 'Low mood', 'Anxiety', 'Irritability', 'Cravings', 'Back pain', 'Nausea', 'Poor sleep', 'Hot flush', 'Night sweats', 'Brain fog', 'Joint aches', 'Vaginal dryness'];
  const DAY = 864e5, ms = (d) => new Date(`${d}T12:00:00`).getTime(), dd = (a, b) => Math.round((ms(b) - ms(a)) / DAY);

  function example() {
    const days = {}, lens = [29, 27, 30, 28, 31, 28]; let start = addDays(new Date(), -lens.reduce((a, b) => a + b, 0) - 9);
    lens.forEach((L, c) => { [4, 4, 3, 2, 1].forEach((f, i) => { days[dayKey(addDays(start, i))] = { flow: f, sym: i < 2 ? ['Cramps', ...(c % 2 ? ['Tiredness'] : [])] : [] }; }); [-3, -2, -1].forEach((k) => { const d = dayKey(addDays(start, L + k)); days[d] = { flow: 0, sym: ['Bloating', ...(k === -1 ? ['Breast tenderness', 'Low mood'] : [])] }; }); start = addDays(start, L); });
    [4, 4, 3, 2, 1].forEach((f, i) => { days[dayKey(addDays(start, i))] = { flow: f, sym: i === 0 ? ['Cramps'] : [] }; });
    return { days, stage: 'cycling', example: true };
  }
  const C = (s) => (CY.example ? example() : s.cycle || { days: {}, stage: 'cycling' });

  function model(c) {
    const fd = Object.keys(c.days || {}).filter((d) => (c.days[d].flow || 0) >= 2).sort(), periods = [];
    fd.forEach((d) => { const p = periods[periods.length - 1]; if (p && dd(p.end, d) <= 2) p.end = d; else periods.push({ start: d, end: d }); });
    periods.forEach((p) => { p.len = dd(p.start, p.end) + 1; });
    const cycles = []; for (let i = 1; i < periods.length; i++) { const L = dd(periods[i - 1].start, periods[i].start); if (L >= 15 && L <= 60) cycles.push({ start: periods[i - 1].start, len: L }); }
    const recent = cycles.slice(-6).map((x) => x.len), avg = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : 28, sdv = recent.length > 1 ? Math.sqrt(recent.reduce((a, b) => a + (b - avg) ** 2, 0) / (recent.length - 1)) : 3;
    const plen = periods.slice(-6).map((p) => p.len), pavg = plen.length ? plen.reduce((a, b) => a + b, 0) / plen.length : 5;
    const last = periods[periods.length - 1], today = dayKey(new Date());
    if (!last) return { periods, cycles, avg, sdv, pavg, known: recent.length };
    const next = dayKey(addDays(new Date(`${last.start}T12:00:00`), Math.round(avg))), win = Math.max(2, Math.round(sdv)), ov = dayKey(addDays(new Date(`${next}T12:00:00`), -14));
    const fert = [dayKey(addDays(new Date(`${ov}T12:00:00`), -5)), dayKey(addDays(new Date(`${ov}T12:00:00`), 1))], cd = dd(last.start, today) + 1;
    const phase = today <= last.end || cd <= Math.round(pavg) ? 'menstrual' : today >= fert[0] && today <= fert[1] ? 'ovulatory' : today < fert[0] ? 'follicular' : cd > avg + 7 ? 'late' : 'luteal';
    return { periods, cycles, avg, sdv, pavg, known: recent.length, last, next, win, ov, fert, cd, phase };
  }
  const PHASE = {
    menstrual: ['Period', 'Oestrogen and progesterone are at their lowest. Cramps come from prostaglandins making the uterus contract; heat, movement and anti-inflammatory painkillers (as the pack says) help many people.'],
    follicular: ['Follicular phase', 'Oestrogen rises as an egg matures. Many people feel energy and mood lift.'],
    ovulatory: ['Fertile window (estimate)', 'A surge of LH releases the egg. Fertility is highest in the five days before ovulation and the day of it. Morning temperature rises about 0.3–0.5 °C after ovulation.'],
    luteal: ['Luteal phase', 'Progesterone rises, warming the body slightly. In the last days before a period, bloating, breast tenderness, sleep changes and mood dips are common.'],
    late: ['Period later than usual', 'Stress, illness, travel, weight change and hard training can delay a period. If you could be pregnant, take a pregnancy test.']
  };

  /* ── views ── */
  function calTab(s) {
    const c = C(s), M = model(c), base = CY.month ? new Date(`${CY.month}-01T12:00:00`) : new Date(), y = base.getFullYear(), mo = base.getMonth(), first = new Date(y, mo, 1), startDow = (first.getDay() + 6) % 7, nDays = new Date(y, mo + 1, 0).getDate(), today = dayKey(new Date());
    const pred = new Set(), fert = new Set();
    if (M.next) for (let k = 0; k < 3; k++) { const st = addDays(new Date(`${M.next}T12:00:00`), Math.round(M.avg) * k); for (let i = 0; i < Math.round(M.pavg); i++) pred.add(dayKey(addDays(st, i))); if (k === 0) for (let d = new Date(`${M.fert[0]}T12:00:00`); dayKey(d) <= M.fert[1]; d = addDays(d, 1)) fert.add(dayKey(d)); }
    const cells = []; for (let i = 0; i < startDow; i++) cells.push('<li class="cy-pad" aria-hidden="true"></li>');
    for (let i = 1; i <= nDays; i++) { const d = dayKey(new Date(y, mo, i)), r = (c.days || {})[d] || {}, f = r.flow || 0, cls = [f ? `cy-f${f}` : '', !f && pred.has(d) && d > today ? 'cy-pred' : '', fert.has(d) ? 'cy-fert' : '', d === today ? 'cy-today' : '', CY.sel === d ? 'cy-sel' : ''].filter(Boolean).join(' ');
      cells.push(`<li><button class="${cls}" data-act="cy-day" data-d="${d}" aria-label="${esc(fmtDate(d))}${f ? `, ${FLOW[f].toLowerCase()} flow` : ''}${!f && pred.has(d) && d > today ? ', predicted period' : ''}${fert.has(d) ? ', estimated fertile window' : ''}${(r.sym || []).length ? `, ${r.sym.length} symptoms` : ''}">${i}${(r.sym || []).length ? '<i class="cy-sym" aria-hidden="true"></i>' : ''}</button></li>`); }
    const sel = CY.sel && ((c.days || {})[CY.sel] || {});
    const prevM = dayKey(new Date(y, mo - 1, 1)).slice(0, 7), nextM = dayKey(new Date(y, mo + 1, 1)).slice(0, 7);
    return `<section class="card"><div class="card-h"><h2>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><div class="row"><button class="btn ghost sm" data-act="cy-month" data-m="${prevM}" aria-label="Previous month">‹</button><button class="btn ghost sm" data-act="cy-month" data-m="${nextM}" aria-label="Next month">›</button></div></div>
        <ol class="cy-week" aria-hidden="true">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<li>${d}</li>`).join('')}</ol><ol class="cy-grid">${cells.join('')}</ol>
        <ul class="bc-leg"><li><i class="bc-sw cy-sw-f"></i>Period</li><li><i class="bc-sw cy-sw-pred"></i>Predicted</li><li><i class="bc-sw cy-sw-fert"></i>Fertile window (estimate)</li><li><i class="bc-sw cy-sw-sym"></i>Symptoms logged</li></ul></section>
      ${CY.sel ? `<section class="card"><div class="card-h"><h2>${esc(fmtDate(CY.sel))}</h2>${CY.example ? pill('muted', 'Example') : ''}</div>
        <fieldset class="cy-flow"><legend>Flow</legend>${FLOW.map((l, i) => `<button class="chip-btn ${(sel.flow || 0) === i ? 'on' : ''}" aria-pressed="${(sel.flow || 0) === i}" data-act="cy-flow" data-v="${i}">${l}</button>`).join('')}</fieldset>
        <fieldset class="cy-flow"><legend>Symptoms</legend>${SYMS.map((l) => `<button class="chip-btn ${(sel.sym || []).includes(l) ? 'on' : ''}" aria-pressed="${(sel.sym || []).includes(l)}" data-act="cy-sym" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</fieldset>
        <form class="row" data-submit="cy-bbt"><label>Morning temperature (°C) <input name="t" type="number" min="34" max="39" step="0.01" value="${sel.bbt || ''}"></label><button class="btn ghost sm">Save</button></form></section>` : '<p class="small muted">Tap a day to log your period, symptoms or morning temperature.</p>'}`;
  }
  function nowTab(s) {
    const c = C(s), M = model(c), preg = s.pregnancy && (s.pregnancy.lmp || s.pregnancy.edd || s.pregnancy.dating) && !CY.example;
    if (!M.last) return `<section class="card"><div class="card-h"><h2>Start tracking</h2></div><p class="small">Log the first day of your last period to begin. Predictions improve after two or three cycles.</p>
        <form class="row" data-submit="cy-start"><label>First day of your last period <input type="date" name="d" max="${dayKey(new Date())}" required></label><button class="btn sm">Start</button></form>
        <button class="btn ghost sm" data-act="cy-example">See an example</button></section>`;
    const P = PHASE[M.phase], toNext = dd(dayKey(new Date()), M.next);
    return `${preg ? '<div class="banner" role="note">Pregnancy tracking is on, so period predictions are paused. Your dates are on the <a href="#pregnancy">Pregnancy</a> page.</div>' : ''}
      <section class="card"><div class="card-h"><h2>Day ${M.cd}</h2>${pill(M.phase === 'late' ? 'warn' : 'muted', P[0])}</div>
        <div class="cy-bar" role="img" aria-label="Cycle day ${M.cd} of about ${Math.round(M.avg)}">${(() => { const L = Math.max(Math.round(M.avg), M.cd), seg = (a, b, cls) => `<i class="${cls}" style="left:${((a - 1) / L) * 100}%;width:${((b - a + 1) / L) * 100}%"></i>`, fo = dd(M.last.start, M.fert[0]) + 1, fe = dd(M.last.start, M.fert[1]) + 1;
          return `${seg(1, Math.round(M.pavg), 'cy-b-p')}${seg(fo, fe, 'cy-b-f')}<b style="left:${((M.cd - 0.5) / L) * 100}%"></b>`; })()}</div>
        <div class="lb-tiles">${[['Next period', M.phase === 'late' ? 'Late' : fmtDate(M.next), M.phase === 'late' ? `day ${M.cd}` : `${toNext >= 0 ? `in ${toNext} days` : ''} · ±${M.win}`], ['Average cycle', Math.round(M.avg), `days · ${M.known} cycle${M.known === 1 ? '' : 's'} logged`], ['Average period', Math.round(M.pavg), 'days'], ['Ovulation estimate', fmtDate(M.ov), 'next period − 14 days']].map(([l, v, u]) => `<div><span>${l}</span><b>${esc(String(v))}</b><em>${esc(u)}</em></div>`).join('')}</div>
        <p class="small">${esc(P[1])}</p>
        <p class="fine">Predictions use your last ${Math.max(1, M.known)} cycle${M.known === 1 ? '' : 's'}. They are not contraception: calendar estimates can't tell when you ovulate. If avoiding or planning pregnancy matters, talk to a clinician about reliable methods.</p></section>
      <section class="card"><div class="card-h"><h2>Training and food through the cycle</h2></div><ul class="small bc-ref">
        <li>Studies find, at most, small and inconsistent differences in strength or endurance across the cycle. Train by how you feel rather than a phase plan.</li>
        <li>Heavy periods drain iron. Eat iron-rich foods and ask for a ferritin test if you are tired, breathless or training feels harder than it should; ferritin is in <a href="#biology">Biology</a>.</li>
        <li>Sleep and heat tolerance can dip before a period, when body temperature runs higher. Keep a cool bedroom.</li>
        <li>Link your symptoms to sleep, mood and readiness in <a href="#insights">Insights</a>.</li></ul></section>
      ${CY.example ? '<p class="small muted">Example data, not saved. <button class="link" data-act="cy-example">Close the example</button></p>' : ''}`;
  }
  function histTab(s) {
    const c = C(s), M = model(c), cyc = M.cycles.slice(-12).reverse(), mx = Math.max(40, ...cyc.map((x) => x.len));
    const by = { menstrual: {}, follicular: {}, luteal: {} }, tot = { menstrual: 0, follicular: 0, luteal: 0 };
    M.cycles.forEach((cy) => { for (let i = 0; i < cy.len; i++) { const d = dayKey(addDays(new Date(`${cy.start}T12:00:00`), i)), r = (c.days || {})[d], ph = i < Math.round(M.pavg) ? 'menstrual' : i >= cy.len - 14 ? 'luteal' : 'follicular'; tot[ph]++; ((r && r.sym) || []).forEach((x) => { by[ph][x] = (by[ph][x] || 0) + 1; }); } });
    const symList = [...new Set(Object.values(by).flatMap((o) => Object.keys(o)))].sort((a, b) => Object.values(by).reduce((t, o) => t + (o[b] || 0), 0) - Object.values(by).reduce((t, o) => t + (o[a] || 0), 0)).slice(0, 8);
    return `<section class="card"><div class="card-h"><h2>Cycle lengths</h2><span class="muted small">Most recent first</span></div>
        ${cyc.length ? `<ul class="fl-bars cy-bars" aria-label="Cycle lengths">${cyc.map((x) => `<li><span>${esc(fmtDate(x.start))}</span><i class="fl-track"><i style="width:${((x.len / mx) * 100).toFixed(1)}%"></i></i><b class="num">${x.len} d</b></li>`).join('')}</ul>
          <p class="small">Average ${Math.round(M.avg)} days, varying by about ±${Math.round(M.sdv)}. ${M.sdv > 7 ? 'Cycle lengths vary by more than a week: worth mentioning to a clinician.' : 'Most adult cycles are 21–35 days, and a few days of variation is normal.'}</p>` : '<p class="small muted">Log two periods to see cycle lengths.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Symptoms by phase</h2><span class="muted small">Share of days with the symptom</span></div>
        ${symList.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Symptoms by phase</caption><thead><tr><th scope="col">Symptom</th><th scope="col">Period</th><th scope="col">Follicular</th><th scope="col">Luteal</th></tr></thead><tbody>${symList.map((x) => `<tr><th scope="row">${esc(x)}</th>${['menstrual', 'follicular', 'luteal'].map((p) => `<td class="num">${tot[p] ? Math.round(((by[p][x] || 0) / tot[p]) * 100) : 0}%</td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <p class="fine">Luteal days are counted as the last 14 of each cycle. Symptoms that cluster before periods and lift once they start are typical of PMS; if they disrupt life, a clinician can help.</p>` : '<p class="small muted">Log symptoms on the calendar to see patterns.</p>'}</section>`;
  }
  function stageTab(s) {
    const c = C(s), st = c.stage || 'cycling', since = dayKey(addDays(new Date(), -27)), V = ['Hot flush', 'Night sweats', 'Poor sleep', 'Low mood', 'Anxiety', 'Brain fog', 'Joint aches', 'Vaginal dryness'];
    const cnt = Object.fromEntries(V.map((v) => [v, Object.entries(c.days || {}).filter(([d, r]) => d >= since && (r.sym || []).includes(v)).length]));
    return `<section class="card"><div class="card-h"><h2>Your life stage</h2></div>
        <div class="seg kt-tabs" role="group" aria-label="Life stage">${[['cycling', 'Regular cycles'], ['peri', 'Perimenopause'], ['post', 'After menopause']].map(([k, l]) => `<button aria-pressed="${st === k}" data-act="cy-stage" data-k="${k}">${l}</button>`).join('')}</div>
        <p class="small">${st === 'cycling' ? 'Perimenopause usually starts in the 40s: cycles become irregular and symptoms such as hot flushes and poor sleep appear.' : st === 'peri' ? 'In perimenopause, hormones swing and cycles change length. Menopause is confirmed after 12 months without a period; the average age is about 51.' : 'After menopause, any bleeding from the vagina needs checking by a doctor promptly.'}</p></section>
      <section class="card"><div class="card-h"><h2>Last 4 weeks</h2><span class="muted small">Days with each symptom</span></div>
        <ul class="fl-bars" aria-label="Menopause-related symptoms in the last 4 weeks">${V.map((v) => `<li><span>${esc(v)}</span><i class="fl-track"><i style="width:${((cnt[v] / 28) * 100).toFixed(1)}%"></i></i><b class="num">${cnt[v]}</b></li>`).join('')}</ul>
        <p class="fine">Log these on the calendar. A record like this makes an appointment much more useful.</p></section>
      <section class="card"><div class="card-h"><h2>What helps</h2></div><ul class="small bc-ref">
        <li><b>Strength training</b> protects bone and muscle, which fall faster after menopause. See <a href="#training">Training</a> and bone density in <a href="#bodycomp">Body composition</a>.</li>
        <li><b>Sleep:</b> a cool bedroom, layers you can shed, and regular hours help with night sweats.</li>
        <li><b>Treatment:</b> hormone therapy and non-hormonal medicines work well for many people. Whether they suit you is a conversation with your clinician; Myo doesn't advise on them.</li>
        <li><b>Heart health</b> risk rises after menopause: keep an eye on blood pressure, lipids and ApoB in <a href="#biology">Biology</a>.</li></ul></section>`;
  }
  function careTab() {
    const RED = [['Now', ['Severe pain in the lower tummy, especially on one side, with a positive pregnancy test or a missed period', 'Heavy bleeding with dizziness or fainting', 'Fever with pelvic pain or unusual discharge']], ['Soon', ['Soaking a pad or tampon every hour for several hours, or passing clots larger than a coin', 'Periods lasting more than 7 days', 'Bleeding between periods or after sex', 'Any bleeding after menopause', 'Cycles regularly shorter than 21 or longer than 35 days', 'No period for 3 months (and not pregnant)', 'Period pain that stops you doing normal things', 'PMS symptoms that disrupt work, relationships or bring thoughts of self-harm']]];
    return `${RED.map(([w, xs]) => `<section class="card"><div class="card-h"><h2>${w === 'Now' ? 'Get urgent care now' : 'See a clinician soon'}</h2>${w === 'Now' ? '<a class="btn sm" href="#emergency">Emergency</a>' : ''}</div><ul class="small bc-ref">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
      <p class="fine">These can have many causes, often simple to treat. Myo can't tell which; a clinician can. Take your calendar and history to the appointment.</p>`;
  }

  OS.register('cycle', {
    title: 'Cycle health', icon: 'cycle',
    render(s) {
      const body = { cal: calTab, now: nowTab, hist: histTab, stage: stageTab, care: careTab }[CY.tab](s);
      return `${OS.ui.head('Periods · phases · menopause · on-device', 'Cycle health', 'Track your period and symptoms, see where you are in your cycle and what comes next, and follow the changes around menopause.')}
        <div class="cy bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Cycle health">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${CY.tab === k}" data-act="cy-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  const save = (fn) => { if (CY.example) { OS.toast('This is an example; close it to log your own'); return; } OS.update((s) => { s.cycle = s.cycle || { days: {}, stage: 'cycling' }; s.cycle.days = s.cycle.days || {}; fn(s.cycle); }); };
  const day = (X, d) => (X.days[d] = X.days[d] || { flow: 0, sym: [] });
  const tidy = (X, d) => { const r = X.days[d]; if (r && !r.flow && !(r.sym || []).length && !r.bbt) delete X.days[d]; };
  OS.act('cy-tab', (el) => { CY.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'now'; OS.render(); });
  OS.act('cy-example', () => { CY.example = !CY.example; CY.sel = null; OS.render(); });
  OS.act('cy-month', (el) => { CY.month = el.dataset.m; OS.render(); });
  OS.act('cy-day', (el) => { CY.sel = CY.sel === el.dataset.d ? null : el.dataset.d; OS.render(); });
  OS.act('cy-flow', (el) => { const d = CY.sel; if (!d) return; save((X) => { day(X, d).flow = +el.dataset.v; tidy(X, d); }); });
  OS.act('cy-sym', (el) => { const d = CY.sel, v = el.dataset.v; if (!d) return; save((X) => { const r = day(X, d); r.sym = (r.sym || []).includes(v) ? r.sym.filter((x) => x !== v) : [...(r.sym || []), v]; tidy(X, d); }); });
  OS.act('cy-bbt', (f) => { const d = CY.sel, t = +f.elements.t.value; if (!d) return; save((X) => { const r = day(X, d); if (t >= 34 && t <= 39) r.bbt = t; else delete r.bbt; tidy(X, d); }); });
  OS.act('cy-start', (f) => { const d = f.elements.d.value; if (!d) return; CY.example = false; save((X) => { [3, 3, 2, 2, 1].forEach((fl, i) => { const k = dayKey(addDays(new Date(`${d}T12:00:00`), i)); if (k <= dayKey(new Date())) day(X, k).flow = fl; }); }); OS.toast('Started. Adjust the days on the calendar if needed'); });
  OS.act('cy-stage', (el) => save((X) => { X.stage = el.dataset.k; }));
  OS.cycle = { model, example, state: CY, status(s) { const c = s.cycle; if (!c || !Object.keys(c.days || {}).length) return null; const M = model(c); return M.last ? [`Day ${M.cd} · ${PHASE[M.phase][0].toLowerCase()}`, M.phase === 'late' ? 'warn' : 'muted'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — ENVIRONMENT: the air, sun and heat around you, and the best time to train outside ═══
   Live data from Open-Meteo (free, open, no account): weather and UV from api.open-meteo.com, air quality and pollen
   from air-quality-api.open-meteo.com, place search from geocoding-api.open-meteo.com. Only a place name you type,
   or coordinates rounded to about 1 km, are sent.
   Heat index by the US National Weather Service formula (Rothfusz regression with its adjustments); wind chill by the
   NWS formula; air quality on the US EPA AQI scale; UV on the WHO scale. The best outdoor window scores the next
   24 hours on heat, air and UV, in daylight. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const EN = { data: null, at: 0, busy: false, err: '', hits: null, q: '' };
  const cToF = (c) => (c * 9) / 5 + 32, fToC = (f) => ((f - 32) * 5) / 9;
  function heatIndexC(tc, rh) {
    const T = cToF(tc); if (T < 80) { const s = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094); return fToC((s + T) / 2 < 80 ? s : rothfusz(T, rh)); }
    return fToC(rothfusz(T, rh));
  }
  function rothfusz(T, R) {
    let HI = -42.379 + 2.04901523 * T + 10.14333127 * R - 0.22475541 * T * R - 0.00683783 * T * T - 0.05481717 * R * R + 0.00122874 * T * T * R + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
    if (R < 13 && T >= 80 && T <= 112) HI -= ((13 - R) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
    else if (R > 85 && T >= 80 && T <= 87) HI += ((R - 85) / 10) * ((87 - T) / 5);
    return HI;
  }
  function windChillC(tc, kmh) { const T = cToF(tc), V = kmh / 1.609344; if (T > 50 || V <= 3) return null; return fToC(35.74 + 0.6215 * T - 35.75 * V ** 0.16 + 0.4275 * T * V ** 0.16); }
  const HEAT = (hiC) => { const F = cToF(hiC); return F >= 125 ? ['bad', 'Extreme danger', 'Heat stroke is highly likely. Stay in a cool place.'] : F >= 103 ? ['bad', 'Danger', 'Heat cramps and exhaustion are likely; heat stroke is possible with exertion. Move hard sessions indoors.'] : F >= 90 ? ['warn', 'Extreme caution', 'Heat exhaustion is possible with long exertion. Shorten sessions, drink regularly, train in the cooler hours.'] : F >= 80 ? ['warn', 'Caution', 'Fatigue is possible with long exertion. Drink and take breaks.'] : null; };
  const AQI = (v) => (v == null ? null : v <= 50 ? ['good', 'Good', 'Air quality is fine for everyone.'] : v <= 100 ? ['muted', 'Moderate', 'Unusually sensitive people may want to cut back long, heavy exertion.'] : v <= 150 ? ['warn', 'Unhealthy for sensitive groups', 'If you have asthma, heart or lung disease, are older, pregnant or a child, cut back long or heavy exertion outdoors.'] : v <= 200 ? ['bad', 'Unhealthy', 'Everyone should cut back long or heavy exertion outdoors; sensitive groups should avoid it.'] : v <= 300 ? ['bad', 'Very unhealthy', 'Avoid long or heavy exertion outdoors; train indoors.'] : ['bad', 'Hazardous', 'Avoid all physical activity outdoors.']);
  const UV = (v) => (v == null ? null : v < 3 ? ['good', 'Low', 'No protection needed for most people.'] : v < 6 ? ['muted', 'Moderate', 'Shade at midday, sunscreen and a hat.'] : v < 8 ? ['warn', 'High', 'Cover up, SPF 30+ sunscreen, shade 10:00–16:00.'] : v < 11 ? ['bad', 'Very high', 'Minimise sun at midday; full protection.'] : ['bad', 'Extreme', 'Avoid the sun at midday; skin burns in minutes.']);
  const WMO = (c) => (c === 0 ? 'Clear' : c <= 3 ? ['Mainly clear', 'Partly cloudy', 'Overcast'][c - 1] : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Thunderstorm');
  const POLLEN = [['grass_pollen', 'Grass'], ['birch_pollen', 'Birch'], ['alder_pollen', 'Alder'], ['olive_pollen', 'Olive'], ['mugwort_pollen', 'Mugwort'], ['ragweed_pollen', 'Ragweed']];
  const pollenLv = (v) => (v == null ? null : v < 10 ? 'Low' : v < 50 ? 'Moderate' : v < 200 ? 'High' : 'Very high');

  async function fetchAll(p) {
    const lat = (+p.lat).toFixed(2), lon = (+p.lon).toFixed(2);
    const wx = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,relative_humidity_2m,uv_index,is_day,wind_speed_10m&daily=sunrise,sunset,uv_index_max&timezone=auto&forecast_days=2`;
    const aq = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,${POLLEN.map((x) => x[0]).join(',')}&timezone=auto&forecast_days=2`;
    const [w, a] = await Promise.all([fetch(wx).then((r) => { if (!r.ok) throw new Error('weather'); return r.json(); }), fetch(aq).then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
    return { w, a, at: Date.now() };
  }
  async function refresh(force) {
    const p = (OS.state.env || {}).place; if (!p || EN.busy) return;
    if (!force && EN.data && EN.data.key === `${p.lat},${p.lon}` && Date.now() - EN.at < 30 * 60000) return;
    EN.busy = true; EN.err = ''; if (OS.current === 'env') OS.render();
    try { const d = await fetchAll(p); EN.data = { ...d, key: `${p.lat},${p.lon}` }; EN.at = Date.now(); remember(); } catch { EN.err = "Couldn't reach Open-Meteo. Check your connection and try again."; }
    EN.busy = false; if (OS.current === 'env') OS.render(); else OS.emit('header');
  }
  // one line a day for the engines (Insights, Myo AI): the day's peak US AQI, heat index (°C), UV and pollen
  // (grains/m³) at the saved place, from the forecast loaded for it. The line keeps no place name or coordinates.
  function summarise(D) {
    if (!D || !D.w || !D.w.hourly || !D.w.current) return null;
    const day = String(D.w.current.time || '').slice(0, 10); if (!day) return null;
    const H = D.w.hourly, A = D.a && D.a.hourly, hi = [], uvs = [], aq = [], pol = [];
    const top = (a) => { const v = a.filter((x) => x != null && Number.isFinite(+x)).map(Number); return v.length ? Math.max(...v) : null; };
    const r = (v, n = 0) => (v == null ? null : Math.round(v * 10 ** n) / 10 ** n);
    H.time.forEach((t, i) => { if (t.slice(0, 10) !== day) return; if (H.temperature_2m[i] != null && H.relative_humidity_2m[i] != null) hi.push(heatIndexC(H.temperature_2m[i], H.relative_humidity_2m[i])); uvs.push(H.uv_index[i]); });
    if (A && A.time) A.time.forEach((t, i) => { if (t.slice(0, 10) !== day) return; if (A.us_aqi) aq.push(A.us_aqi[i]); POLLEN.forEach(([k]) => { if (A[k]) pol.push(A[k][i]); }); });
    const dv = D.w.daily && D.w.daily.uv_index_max && D.w.daily.time ? D.w.daily.uv_index_max[D.w.daily.time.indexOf(day)] : null;
    const x = { d: day, aqi: r(top(aq)), hi: r(top(hi), 1), uv: r(dv != null ? dv : top(uvs), 1), pol: r(top(pol)) };
    return [x.aqi, x.hi, x.uv, x.pol].some((v) => v != null) ? x : null;
  }
  const DAYS_KEPT = 90;
  function remember() {
    const x = summarise(EN.data), E = OS.state.env || {}; if (!x || !E.place) return;
    const old = E.days && E.days[x.d]; if (old && ['aqi', 'hi', 'uv', 'pol'].every((k) => old[k] === x[k])) return;
    OS.update((s) => { s.env = s.env || {}; const days = { ...(s.env.days || {}) }, { d, ...v } = x; days[d] = v; s.env.days = Object.fromEntries(Object.entries(days).sort((a, b) => a[0].localeCompare(b[0])).slice(-DAYS_KEPT)); }, { render: false, keepSample: true });
  }
  // the daily lines, oldest first
  const days = (s) => Object.entries((s.env && s.env.days) || {}).map(([d, v]) => ({ d, ...v })).sort((a, b) => a.d.localeCompare(b.d));
  // opt-in: load the conditions once a day when Myo opens, so the daily line builds without visiting this page
  OS.on('route', () => {
    if (EN.auto) return; EN.auto = true;
    const E = OS.state.env || {}; if (E.daily && E.place && !(E.days && E.days[OS.dayKey()])) setTimeout(() => refresh(false), 3000);
  });

  // the current hour and the next 24, aligned across the two feeds
  function hours() {
    const D = EN.data; if (!D || !D.w || !D.w.hourly) return null;
    const H = D.w.hourly, nowKey = (D.w.current && D.w.current.time || '').slice(0, 13), i0 = Math.max(0, H.time.findIndex((t) => t.slice(0, 13) === nowKey)), A = D.a && D.a.hourly, out = [];
    for (let i = i0; i < Math.min(H.time.length, i0 + 25); i++) { const ai = A ? A.time.indexOf(H.time[i]) : -1; out.push({ t: H.time[i], temp: H.temperature_2m[i], rh: H.relative_humidity_2m[i], uv: H.uv_index[i], day: H.is_day[i], wind: H.wind_speed_10m[i], aqi: ai >= 0 ? A.us_aqi[ai] : null, pm25: ai >= 0 ? A.pm2_5[ai] : null }); }
    return out;
  }
  function bestWindow(hs) {
    const score = (h) => { const hi = heatIndexC(h.temp, h.rh), F = cToF(hi), wc = windChillC(h.temp, h.wind); let p = 0; if (!h.day) p += 6; p += F >= 103 ? 8 : F >= 90 ? 4 : F >= 80 ? 1.5 : 0; p += h.aqi == null ? 0 : h.aqi > 150 ? 8 : h.aqi > 100 ? 4 : h.aqi > 50 ? 1 : 0; p += h.uv >= 8 ? 3 : h.uv >= 6 ? 1.5 : 0; p += wc != null && wc < -15 ? 4 : wc != null && wc < -5 ? 1 : 0; return p; };
    let best = null; for (let i = 0; i + 1 < hs.length; i++) { const hr = +hs[i].t.slice(11, 13); if (hr < 6 || hr > 20) continue; const sc = score(hs[i]) + score(hs[i + 1]); if (!best || sc < best.sc) best = { i, sc }; }
    return best && { from: hs[best.i].t, to: hs[best.i + 1].t, sc: best.sc, h: hs[best.i] };
  }
  function line(hs, key, label, unit, W = 300) {
    const pts = hs.map((h, i) => [i, h[key]]).filter((p) => p[1] != null); if (pts.length < 2) return '';
    const H = 110, L = 30, R = 6, T = 8, B = 20, v0 = Math.min(0, ...pts.map((p) => p[1])), v1 = Math.max(...pts.map((p) => p[1])) || 1, X = (i) => L + (i / (hs.length - 1)) * (W - L - R), Y = (v) => T + (1 - (v - v0) / (v1 - v0 || 1)) * (H - T - B);
    return `<figure class="env-mini"><figcaption class="small"><b>${esc(label)}</b> <span class="muted">next 24 h${unit ? `, ${esc(unit)}` : ''}</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} over the next 24 hours">
      <line class="bc-grid" x1="${L}" x2="${W - R}" y1="${Y(v0)}" y2="${Y(v0)}"/><line class="bc-grid" x1="${L}" x2="${W - R}" y1="${Y(v1)}" y2="${Y(v1)}"/>
      <text class="bc-ax" x="${L - 4}" y="${Y(v1) + 4}" text-anchor="end">${Math.round(v1)}</text><text class="bc-ax" x="${L - 4}" y="${Y(v0) + 4}" text-anchor="end">${Math.round(v0)}</text>
      <text class="bc-ax" x="${L}" y="${H - 4}">${esc(hs[0].t.slice(11, 16))}</text><text class="bc-ax" x="${W - R}" y="${H - 4}" text-anchor="end">${esc(hs[hs.length - 1].t.slice(11, 16))}</text>
      <path class="env-ln" d="${pts.map((p, j) => `${j ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ')}"/>${pts.map((p) => `<circle class="env-hit" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="6"><title>${esc(hs[p[0]].t.slice(11, 16))}: ${Math.round(p[1] * 10) / 10}${unit ? ` ${esc(unit)}` : ''}</title></circle>`).join('')}</svg></figure>`;
  }

  function render(s) {
    const p = (s.env || {}).place, hs = hours(), D = EN.data, cur = D && D.w && D.w.current, h0 = hs && hs[0];
    const placeCard = `<section class="card"><div class="card-h"><h2>Place</h2>${p ? `<span class="muted small">${esc(p.name)}</span>` : ''}</div>
        <form class="row" data-submit="env-search"><label class="sr" for="env-q">Town or city</label><input id="env-q" name="q" maxlength="60" placeholder="Town or city" value="${esc(EN.q)}"><button class="btn ghost">Search</button><button type="button" class="btn ghost" data-act="env-geo">${icon('home', 14)} Use my location</button></form>
        ${EN.hits ? (EN.hits.length ? `<ul class="fd-pan">${EN.hits.map((h, i) => `<li><button class="link" data-act="env-pick" data-i="${i}">${esc([h.name, h.admin1, h.country].filter(Boolean).join(', '))}</button></li>`).join('')}</ul>` : '<p class="small muted">No places found.</p>') : ''}
        ${p ? `<label class="pf-chk env-daily"><input type="checkbox" data-change="env-daily" ${(s.env || {}).daily ? 'checked' : ''}> Keep a daily line for Insights: load the day's air, heat, UV and pollen once a day when Myo opens</label>` : ''}
        <p class="fine">Only the place name you search, or your location rounded to about 1 km, goes to Open-Meteo. Nothing about you is sent. Each day you load conditions, Myo keeps that day's peak air quality, heat index, UV and pollen (no place or coordinates) for ${DAYS_KEPT} days, so Insights can look for links with your sleep, heart and mood.</p></section>`;
    if (!p) return `${head()}${placeCard}`;
    if (!D) return `${head()}${EN.busy ? '<p class="small muted">Loading…</p>' : EN.err ? `<p class="small" role="alert">${esc(EN.err)} <button class="link" data-act="env-refresh">Try again</button></p>` : ''}${placeCard}`;
    const hi = heatIndexC(cur.temperature_2m, cur.relative_humidity_2m), heat = HEAT(hi), wc = windChillC(cur.temperature_2m, cur.wind_speed_10m), aq = AQI(h0 && h0.aqi), uv = UV(h0 && h0.uv), best = hs && bestWindow(hs);
    const A = D.a && D.a.hourly, ai = A && h0 ? A.time.indexOf(h0.t) : -1, pol = ai >= 0 ? POLLEN.map(([k, l]) => [l, A[k] && A[k][ai]]).filter((x) => x[1] != null) : [];
    const tile = (l, v, u, st) => `<div><span>${l}</span><b>${v}</b><em>${u}</em>${st ? pill(st[0], st[1]) : ''}</div>`;
    return `${head()}
      <section class="card"><div class="card-h"><h2>Now</h2><span class="muted small">${esc(WMO(cur.weather_code))} · updated ${new Date(EN.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} <button class="link small" data-act="env-refresh">${EN.busy ? 'Refreshing…' : 'Refresh'}</button></span></div>
        <div class="lb-tiles">${tile('Temperature', `${Math.round(cur.temperature_2m)}°`, `C · ${Math.round(cToF(cur.temperature_2m))}°F · humidity ${Math.round(cur.relative_humidity_2m)}%`)}
          ${tile(wc != null ? 'Wind chill' : 'Heat index', `${Math.round(wc != null ? wc : hi)}°`, `C · ${Math.round(cToF(wc != null ? wc : hi))}°F`, heat ? [heat[0], heat[1]] : null)}
          ${tile('Air quality', h0 && h0.aqi != null ? Math.round(h0.aqi) : '—', h0 && h0.pm25 != null ? `US AQI · PM2.5 ${h0.pm25.toFixed(1)} µg/m³` : 'US AQI', aq ? [aq[0], aq[1]] : null)}
          ${tile('UV index', h0 && h0.uv != null ? h0.uv.toFixed(1) : '—', `today's peak ${D.w.daily && D.w.daily.uv_index_max ? D.w.daily.uv_index_max[0].toFixed(1) : '—'}`, uv ? [uv[0], uv[1]] : null)}</div>
        <ul class="small bc-ref">${[heat && `<b>Heat:</b> ${heat[2]} <a href="#emergency">Heat stroke steps</a>`, aq && `<b>Air:</b> ${aq[2]}`, uv && `<b>Sun:</b> ${uv[2]}`, wc != null && wc < -10 && '<b>Cold:</b> Cover skin; frostbite can start within 30 minutes when wind chill is below about −28 °C. <a href="#emergency">Hypothermia steps</a>'].filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ul></section>
      ${best ? `<section class="card"><div class="card-h"><h2>Best time to train outside</h2>${pill(best.sc < 2 ? 'good' : best.sc < 6 ? 'muted' : 'warn', best.sc < 2 ? 'Good conditions' : best.sc < 6 ? 'Fair' : 'Consider indoors')}</div>
        <p><b class="env-best">${esc(best.from.slice(11, 16))}–${esc(String(+best.to.slice(11, 13) + 1).padStart(2, '0'))}:00</b> ${best.from.slice(0, 10) !== hs[0].t.slice(0, 10) ? 'tomorrow' : 'today'} · ${Math.round(best.h.temp)} °C${best.h.aqi != null ? `, AQI ${Math.round(best.h.aqi)}` : ''}${best.h.day ? `, UV ${best.h.uv.toFixed(1)}` : ''}</p>
        <p class="fine">Scores the next 24 hours in daylight between 06:00 and 21:00 for heat, air quality, UV and wind chill.</p></section>` : ''}
      ${hs ? `<section class="card"><div class="card-h"><h2>Next 24 hours</h2></div><div class="env-grid">${line(hs, 'temp', 'Temperature', '°C')}${line(hs, 'aqi', 'Air quality', 'US AQI')}${line(hs, 'uv', 'UV index', '')}</div></section>` : ''}
      ${pol.length ? `<section class="card"><div class="card-h"><h2>Pollen</h2><span class="muted small">grains/m³</span></div><div class="lb-tiles">${pol.map(([l, v]) => tile(l, Math.round(v), pollenLv(v))).join('')}</div><p class="fine">Pollen forecasts cover Europe. If pollen triggers your asthma, keep your reliever with you and see <a href="#emergency">asthma steps</a>.</p></section>` : ''}
      ${placeCard}
      <p class="fine">Data from <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0), using national weather services and the CAMS air-quality model. Forecasts can be wrong: check official warnings in extreme weather.</p>`;
  }
  const head = () => OS.ui.head('Air · sun · heat · pollen', 'Environment', 'Live air quality, UV, heat and cold where you are, and the best time today to train outside.');

  OS.register('env', { title: 'Environment', icon: 'env', render: (s) => `<div class="env bc fl">${render(s)}</div>`, mount() { refresh(false); } });
  OS.act('env-search', async (f) => {
    const q = f.elements.q.value.trim(); EN.q = q; if (q.length < 2) return;
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`); const j = await r.json(); EN.hits = (j.results || []).map((x) => ({ name: x.name, admin1: x.admin1, country: x.country, lat: x.latitude, lon: x.longitude })); }
    catch { EN.hits = null; EN.err = "Place search is unavailable right now."; }
    OS.render();
  });
  OS.act('env-pick', (el) => { const h = EN.hits && EN.hits[+el.dataset.i]; if (!h) return; EN.hits = null; EN.data = null; OS.update((s) => { s.env = { ...(s.env || {}), place: { name: [h.name, h.country].filter(Boolean).join(', '), lat: +h.lat.toFixed(2), lon: +h.lon.toFixed(2) } }; }, { keepSample: true }); refresh(true); });
  OS.act('env-geo', () => {
    if (!navigator.geolocation) { EN.err = 'This browser cannot share your location.'; OS.render(); return; }
    navigator.geolocation.getCurrentPosition((pos) => { EN.data = null; OS.update((s) => { s.env = { ...(s.env || {}), place: { name: 'My location', lat: +pos.coords.latitude.toFixed(2), lon: +pos.coords.longitude.toFixed(2) } }; }, { keepSample: true }); refresh(true); },
      () => { EN.err = 'Location permission was not given. Search for your town instead.'; OS.render(); }, { timeout: 15000, maximumAge: 600000 });
  });
  OS.act('env-refresh', () => refresh(true));
  OS.change('env-daily', (el) => OS.update((s) => { s.env = { ...(s.env || {}), daily: !!el.checked }; }, { keepSample: true }));
  OS.env = { heatIndexC, windChillC, AQI, UV, HEAT, bestWindow, hours, refresh, state: EN, summarise, days,
    status(s) { const h = hours(); if (!(s.env && s.env.place)) return null; if (!h) return ['Tap to load conditions', 'muted']; const a = AQI(h[0].aqi), u = UV(h[0].uv); return [`${Math.round(h[0].temp)}°C${h[0].aqi != null ? ` · AQI ${Math.round(h[0].aqi)}` : ''}${h[0].uv != null ? ` · UV ${h[0].uv.toFixed(0)}` : ''}`, a && a[0] === 'bad' ? 'bad' : a && a[0] === 'warn' ? 'warn' : u && u[0] === 'bad' ? 'warn' : 'good']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — CARE AND CALENDAR: your care team, appointments, visit prep, routines, and everything coming up in Myo ═══
   Upcoming  · one calendar of dated items from across Myo (appointments, surgery, pregnancy milestones, period
               predictions, harvests, pantry use-by, experiments, sleep study) plus screenings due for your age, with
               a single .ics export for any phone or computer calendar
   Check-ups · dental, eye and hearing exams: last done, next due (from the body areas, on this device), booked or not,
               with Book it and Had it today; due and overdue exams also appear in the calendar
   Team      · clinicians, coaches and therapists with tap-to-call
   Visits    · appointments with reasons, prep and after-visit notes; each exports to a calendar with a reminder
   Prep      · a visit sheet built from your own data (paused results, out-of-range labs, recent symptoms, medicines and
               allergies, cycle, pregnancy, body changes) plus your questions, ready to print
   Routines  · daily or weekly reminders, shown while Myo is open and exportable as repeating calendar events
   Everything stays on this device; calendar files are made here and saved by you. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const TABS = [['up', 'Upcoming'], ['visits', 'Appointments'], ['team', 'Care team'], ['prep', 'Visit prep'], ['routines', 'Routines']];
  const CA = { tab: 'up' };
  const DOW = [['MO', 'Mon'], ['TU', 'Tue'], ['WE', 'Wed'], ['TH', 'Thu'], ['FR', 'Fri'], ['SA', 'Sat'], ['SU', 'Sun']];
  const K = (s) => s.care || {};

  /* ── everything with a date ── */
  function upcoming(s, days = 120) {
    const today = dayKey(new Date()), until = dayKey(addDays(new Date(), days)), out = [], add = (d, title, cat, go, extra = {}) => { if (d && d >= today && d <= until) out.push({ d, title, cat, go, ...extra }); };
    (K(s).appts || []).forEach((a) => add(a.d, `${a.why || 'Appointment'}${a.who ? ` · ${a.who}` : ''}`, 'Appointment', 'care', { time: a.time, where: a.where, id: a.id }));
    if (s.procedure && s.procedure.date) add(s.procedure.date, s.procedure.name || 'Procedure', 'Surgery', 'surgery');
    if (OS.pregnancy && s.pregnancy && (s.pregnancy.lmp || s.pregnancy.edd || s.pregnancy.dating)) {
      const D = OS.pregnancy.dating(s.pregnancy); if (D) { const at = (w) => dayKey(new Date(D.lmp + w * 7 * 864e5)); add(at(40), 'Due date', 'Pregnancy', 'pregnancy'); [[11, 'Dating scan window opens (11–14 weeks)'], [18, 'Anomaly scan window opens (18–21 weeks)'], [24, 'Blood tests window (24–28 weeks)'], [28, 'Third trimester begins'], [37, 'Full term begins']].forEach(([w, t]) => add(at(w), t, 'Pregnancy', 'pregnancy')); }
    }
    if (OS.cycle && s.cycle) { const M = OS.cycle.model(s.cycle); if (M.next) { add(M.next, `Period expected (±${M.win} days)`, 'Cycle', 'cycle'); add(M.fert[0], 'Fertile window starts (estimate)', 'Cycle', 'cycle'); } }
    const F = s.food || {};
    (F.plantings || []).forEach((p) => { const c = OS.food && OS.food.CROPS.find((x) => x[0] === p.crop); if (c && c[4]) add(dayKey(addDays(new Date(`${p.d}T12:00:00`), p.crop === 'garlic' ? 260 : c[4])), `${c[1]} ready to harvest`, 'Garden', 'food'); });
    (F.pantry || []).forEach((x) => { if (x.useBy) add(x.useBy, `Use by: ${x.name}`, 'Pantry', 'food'); });
    ((s.insights && s.insights.exps) || []).forEach((e) => add(dayKey(addDays(new Date(`${e.start}T12:00:00`), e.base + e.len - 1)), `Experiment ends: ${e.name}`, 'Experiment', 'insights'));
    if (OS.cancer) { try { OS.cancer.calendar(s).forEach((x) => add(x.d, x.title, 'Screening', 'cancer')); } catch { /* the plan never blocks the calendar */ } }
    if (s.sleep && s.sleep.study && s.sleep.study.start) add(dayKey(addDays(new Date(`${s.sleep.study.start}T12:00:00`), 13)), 'Sleep study ends', 'Sleep', 'sleep');
    if (OS.compass) { try { OS.compass.calendar().forEach((x) => add(x.d, x.title, x.cat, 'compass')); } catch { /* goals never block the calendar */ } }
    if (OS.bodyscan) { try { OS.bodyscan.calendar(s).forEach((x) => add(x.d, x.title, x.cat, 'bodyscan')); } catch { /* the scan never blocks the calendar */ } }
    if (OS.dna) { try { OS.dna.calendar(s).forEach((x) => add(x.d, x.title, x.cat, 'dna')); } catch { /* the DNA plan never blocks the calendar */ } }
    if (OS.secretary) { try { OS.secretary.calendar().forEach((x) => add(x.d, x.title, x.cat, 'secretary', x.time ? { time: x.time } : {})); } catch { /* tasks never block the calendar */ } }
    if (OS.areas && OS.areas.calendar) { try { OS.areas.calendar(s).forEach((x) => add(x.d, x.title, x.cat, x.area)); } catch { /* check-ups never block the calendar */ } }
    (K(s).routines || []).forEach((r) => { for (let i = 0; i < 7; i++) { const d = addDays(new Date(), i), code = DOW[(d.getDay() + 6) % 7][0]; if (!r.days || !r.days.length || r.days.includes(code)) { add(dayKey(d), r.title, 'Routine', 'care', { time: r.time, routine: true }); } } });
    return out.sort((a, b) => (a.d + (a.time || '99')).localeCompare(b.d + (b.time || '99')));
  }
  function screeningsDue(s) {
    const age = +(s.profile && s.profile.age) || null, sex = s.profile && s.profile.sex, L = OS.longevity && OS.longevity.SCREEN;
    if (!age || !L) return []; return L.filter(([, from, sx]) => age >= from && (!sx || sx === sex)).map(([t, , , how]) => ({ t, how }));
  }

  /* ── calendar files ── */
  const icsText = (v) => String(v || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = (line) => { const out = []; let l = line; while (l.length > 74) { out.push(l.slice(0, 74)); l = ` ${l.slice(74)}`; } out.push(l); return out.join('\r\n'); };
  const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  function vevent(e) {
    const d = e.d.replace(/-/g, ''), L = ['BEGIN:VEVENT', `UID:${e.uid || uid()}@myo.app`, `DTSTAMP:${stamp()}`];
    if (e.time) { const t = e.time.replace(':', '') + '00', end = new Date(`${e.d}T${e.time}:00`); end.setMinutes(end.getMinutes() + (e.dur || 30)); L.push(`DTSTART:${d}T${t}`, `DTEND:${dayKey(end).replace(/-/g, '')}T${String(end.getHours()).padStart(2, '0')}${String(end.getMinutes()).padStart(2, '0')}00`); }
    else L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${dayKey(addDays(new Date(`${e.d}T12:00:00`), 1)).replace(/-/g, '')}`);
    if (e.rrule) L.push(`RRULE:${e.rrule}`);
    L.push(`SUMMARY:${icsText(e.title)}`); if (e.where) L.push(`LOCATION:${icsText(e.where)}`); if (e.desc) L.push(`DESCRIPTION:${icsText(e.desc)}`);
    if (e.alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(e.title)}`, `TRIGGER:-PT${e.alarm}M`, 'END:VALARM');
    L.push('END:VEVENT'); return L.map(fold).join('\r\n');
  }
  const ics = (evs) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Merakinetics//Myo//EN', 'CALSCALE:GREGORIAN', ...evs.map(vevent), 'END:VCALENDAR'].join('\r\n') + '\r\n';
  async function save(name, text) {
    const dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: text }); OS.toast('Calendar file saved'); } catch { /* declined */ } return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Calendar file downloaded: open it to add the events');
  }
  const firstDay = (r) => { for (let i = 0; i < 7; i++) { const d = addDays(new Date(), i); if (!r.days || !r.days.length || r.days.includes(DOW[(d.getDay() + 6) % 7][0])) return dayKey(d); } return dayKey(new Date()); };
  const routineEvent = (r) => ({ d: firstDay(r), time: r.time, dur: 15, title: r.title, rrule: r.days && r.days.length && r.days.length < 7 ? `FREQ=WEEKLY;BYDAY=${r.days.join(',')}` : 'FREQ=DAILY', alarm: 0, uid: r.id });

  /* ── reminders while Myo is open ── */
  let lastMin = '';
  setInterval(() => {
    const s = OS.state; if (!s) return; const now = new Date(), hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, key = `${dayKey(now)} ${hm}`, code = DOW[(now.getDay() + 6) % 7][0];
    if (key === lastMin) return; lastMin = key;
    (K(s).routines || []).filter((r) => r.time === hm && (!r.days || !r.days.length || r.days.includes(code))).forEach((r) => {
      OS.toast(`Reminder: ${r.title}`);
      try { if (K(s).notify && 'Notification' in window && Notification.permission === 'granted') new Notification('Myo', { body: r.title, icon: 'icons/icon-192.png', tag: r.id }); } catch { /* not allowed here */ }
    });
  }, 15000);

  /* ── views ── */
  const whenY = (d) => (OS.areas && OS.areas.whenY ? OS.areas.whenY(d) : fmtDate(d));
  function checkupsCard(s) {
    let C = []; try { C = OS.areas && OS.areas.checkups ? OS.areas.checkups(s) : []; } catch { C = []; }
    if (!C.length) return '';
    const t = dayKey(new Date()), appts = (K(s).appts || []).filter((a) => a.d >= t).sort((p, q) => p.d.localeCompare(q.d));
    return `<section class="card"><div class="card-h"><h2>Check-ups</h2></div>
      <ul class="ca-chk">${C.map((c) => {
        const bk = appts.find((a) => c.match.test(`${a.why || ''} ${a.who || ''} ${a.where || ''}`));
        const st = bk ? pill('good', `Booked ${whenY(bk.d)}`) : c.due ? (c.overdue ? pill('warn', c.due >= t ? 'Due now' : `Due since ${whenY(c.due)}`) : pill('muted', `Due ${whenY(c.due)}`)) : pill('muted', 'Not logged yet');
        return `<li><div class="ca-chk-h"><b>${esc(c.label)}</b>${st}</div>
          <p class="small muted">${c.last ? `Last: ${esc(whenY(c.last))} · ` : ''}${esc(c.flag || `Suggested ${c.why}`)}</p>
          <div class="row ca-chk-a">${bk ? '' : `<button class="btn ghost sm" data-act="ca-book" data-t="${esc(c.label)}">Book it</button>`}<button class="btn ghost sm" data-act="ca-exam" data-k="${esc(c.k)}">Had it today</button><a class="btn ghost sm" href="#${esc(c.area)}">${c.last ? 'History and settings' : 'Log a past one'}</a></div></li>`;
      }).join('')}</ul>
      <p class="fine">Suggested intervals: dental as your dentist sets (usually 3 to 24 months, NICE); eye exams every 2 years from 18 to 64 and every year from 65 (American Optometric Association), every year with diabetes (American Diabetes Association); hearing about every 10 years to 50, then every 3 years (American Speech-Language-Hearing Association). The US Preventive Services Task Force finds too little evidence for routine hearing screening without symptoms, so that one is a suggestion. Your own clinicians’ advice comes first. These dates stay on this device.</p></section>`;
  }
  function upTab(s) {
    const U = upcoming(s), byDay = {}, scr = screeningsDue(s); U.filter((e) => !e.routine).forEach((e) => { (byDay[e.d] = byDay[e.d] || []).push(e); });
    const days = Object.keys(byDay).sort();
    return `<section class="card"><div class="card-h"><h2>Next 4 months</h2><button class="btn ghost sm" data-act="ca-ics-all" ${U.length ? '' : 'disabled'}>${icon('download', 14)} Add all to my calendar</button></div>
        ${days.length ? `<ol class="ca-days">${days.map((d) => `<li><h3>${esc(new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))}</h3><ul>${byDay[d].map((e) => `<li><span class="ca-cat">${esc(e.cat)}</span> ${e.time ? `<b class="num">${esc(e.time)}</b> ` : ''}<a href="#${e.go}">${esc(e.title)}</a></li>`).join('')}</ul></li>`).join('')}</ol>`
        : '<p class="small muted">Nothing dated yet. Appointments, surgery, pregnancy, cycle, dental, eye and hearing check-ups, garden, pantry and experiments all appear here as you use them.</p>'}
        <p class="fine">The calendar file works with Apple, Google and Outlook calendars. It includes routines as repeating events.</p></section>
      ${checkupsCard(s)}
      ${scr.length ? `<section class="card"><div class="card-h"><h2>Screenings for your age</h2><a class="btn ghost sm" href="#longevity">Longevity</a></div><ul class="fd-pan">${scr.map((x) => `<li><b>${esc(x.t)}</b> <span class="muted small">${esc(x.how)}</span> <button class="link small" data-act="ca-book" data-t="${esc(x.t)}">Plan it</button></li>`).join('')}</ul>
        <p class="fine">General schedules; your clinician may advise differently based on your history.</p></section>` : ''}`;
  }
  function visitsTab(s) {
    const A = (K(s).appts || []).slice().sort((a, b) => (a.d + (a.time || '')).localeCompare(b.d + (b.time || ''))), today = dayKey(new Date()), up = A.filter((a) => a.d >= today), past = A.filter((a) => a.d < today).reverse(), T = K(s).team || [], pre = CA.prefill || '';
    const row = (a) => `<li class="ca-appt"><div><b>${esc(fmtDate(a.d))}${a.time ? ` · ${esc(a.time)}` : ''}</b> ${esc(a.why || 'Appointment')}${a.who ? ` <span class="muted small">with ${esc(a.who)}</span>` : ''}${a.where ? ` <span class="muted small">at ${esc(a.where)}</span>` : ''}</div>
      ${a.d < today ? `<form data-submit="ca-after" data-id="${a.id}" class="ca-after"><label class="sr" for="ca-a-${a.id}">After-visit notes</label><textarea id="ca-a-${a.id}" name="t" rows="2" maxlength="1500" placeholder="What did they say? Next steps, tests, changes">${esc(a.after || '')}</textarea><button class="btn ghost sm">Save notes</button></form>` : `<div class="st-go"><button class="btn ghost sm" data-act="ca-ics" data-id="${a.id}">${icon('download', 14)} Add to calendar</button><button class="btn ghost sm" data-act="ca-tab" data-t="prep">Prepare</button></div>`}
      <button class="lb-del" data-act="ca-del" data-k="appts" data-id="${a.id}" aria-label="Delete this appointment">${icon('x', 12)}</button></li>`;
    return `<section class="card"><div class="card-h"><h2>Add an appointment</h2></div>
        <form class="lb-grid" data-submit="ca-appt"><label>Date<input type="date" name="d" required min="${dayKey(addDays(new Date(), -365))}"></label><label>Time<input type="time" name="time"></label>
          <label>With<input name="who" maxlength="60" list="ca-team" placeholder="Dr Lee, physio"><datalist id="ca-team">${T.map((t) => `<option value="${esc(t.name)}">`).join('')}</datalist></label><label>Where<input name="where" maxlength="80"></label>
          <label class="lb-wide">Reason<input name="why" maxlength="80" required value="${esc(pre)}" placeholder="Annual check-up"></label><div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Add</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Coming up</h2><span class="muted small">${up.length}</span></div>${up.length ? `<ul class="ca-list">${up.map(row).join('')}</ul>` : '<p class="small muted">None booked.</p>'}</section>
      ${past.length ? `<section class="card"><div class="card-h"><h2>Past visits</h2></div><ul class="ca-list">${past.slice(0, 12).map(row).join('')}</ul></section>` : ''}`;
  }
  function teamTab(s) {
    const T = K(s).team || [];
    return `<section class="card"><div class="card-h"><h2>Your care team</h2></div>
        ${T.length ? `<ul class="ca-list">${T.map((t) => `<li class="ca-appt"><div><b>${esc(t.name)}</b> <span class="muted small">${esc([t.role, t.org].filter(Boolean).join(' · '))}</span></div><div class="st-go">${t.phone ? `<a class="btn ghost sm" href="tel:${esc(t.phone)}">${icon('phone', 14)} ${esc(t.phone)}</a>` : ''}${t.email ? `<a class="btn ghost sm" href="mailto:${esc(t.email)}">Email</a>` : ''}${t.url ? `<a class="btn ghost sm" href="${esc(/^https?:\/\//.test(t.url) ? t.url : `https://${t.url}`)}" target="_blank" rel="noopener">Portal</a>` : ''}</div>
          <button class="lb-del" data-act="ca-del" data-k="team" data-id="${t.id}" aria-label="Remove ${esc(t.name)}">${icon('x', 12)}</button></li>`).join('')}</ul>` : '<p class="small muted">Add your doctor, specialists, physio, dietitian, therapist or coach.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Add someone</h2></div>
        <form class="lb-grid" data-submit="ca-team"><label>Name<input name="name" maxlength="60" required></label><label>Role<input name="role" maxlength="40" placeholder="GP, cardiologist, physio"></label><label>Practice<input name="org" maxlength="60"></label>
          <label>Phone<input name="phone" type="tel" maxlength="24"></label><label>Email<input name="email" type="email" maxlength="80"></label><label>Patient portal<input name="url" maxlength="120" placeholder="portal.example.org"></label>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Add to team</button></div></form>
        <p class="fine">Share a summary with them from <a href="#report">Report</a> or a QR code from <a href="#score">Myo Score</a>.</p></section>`;
  }
  function prepItems(s) {
    const sc = OS.scores(s), I = (s.emergency && s.emergency.id) || {}, since = dayKey(addDays(new Date(), -30)), out = [];
    (sc.redFlags || []).forEach((f) => out.push(['Paused', `${f.name}: ${f.value} ${f.unit || ''}`.trim(), 'Outside the range Myo plans around: ask about it']));
    (sc.flagged || []).filter((x) => x.m && x.e && (x.e.status === 'bad' || x.e.status === 'warn') && OS.hasValue(x.m)).sort((x, y) => (x.e.status === 'bad' ? 0 : 1) - (y.e.status === 'bad' ? 0 : 1)).slice(0, 6).forEach(({ m, e }) => out.push(['Labs', `${m.name}: ${m.value}${m.unit ? ` ${m.unit}` : ''}`, e.status === 'bad' ? 'Outside its reference range' : 'In range, not yet optimal']));
    const sym = {}; (s.symptoms || []).filter((r) => r.at.slice(0, 10) >= since).forEach((r) => { (sym[r.sym] = sym[r.sym] || []).push(r.sev); });
    Object.entries(sym).sort((a, b) => b[1].length - a[1].length).slice(0, 5).forEach(([k, v]) => out.push(['Symptoms', `${k}: ${v.length} time${v.length > 1 ? 's' : ''} in 30 days`, `worst ${Math.max(...v)}/10`]));
    if (OS.cancer && s.cancer) {
      const since60 = dayKey(addDays(new Date(), -60));
      (s.cancer.signs || []).filter((x) => x.d >= since60).forEach((x) => out.push(['Warning sign', (OS.cancer.SIGNS.find((y) => y[0] === x.k) || [, x.k])[1], `noted ${fmtDate(x.d)}: say how long it has lasted`]));
      try { OS.cancer.plan(s).filter((p) => p.st === 'due' || p.st === 'follow').forEach((p) => out.push(['Screening', `${p.name} cancer screening: ${p.st === 'due' ? 'due' : 'follow-up open'}`, p.tests || ''])); } catch { /* skip */ }
    }
    const sz = ((s.emergency && s.emergency.log) || []).filter((r) => r.kind === 'seizure' && r.at.slice(0, 10) >= since); if (sz.length) out.push(['Events', `${sz.length} seizure${sz.length > 1 ? 's' : ''} in 30 days`, 'Times and notes are in the Log book']);
    if (OS.cycle && s.cycle) { const M = OS.cycle.model(s.cycle); if (M.known >= 2) out.push(['Cycle', `Cycles average ${Math.round(M.avg)} days (±${Math.round(M.sdv)}), periods ${Math.round(M.pavg)} days`, M.phase === 'late' ? 'Period currently late' : '']); }
    if (OS.pregnancy && s.pregnancy) { const w = OS.pregnancy.status(s); if (w) out.push(['Pregnancy', `${w} pregnant`, '']); }
    const bc = ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => x.w != null && !x.sample).sort((a, b) => a.d.localeCompare(b.d)); if (bc.length > 1) { const a = bc[0], b = bc[bc.length - 1]; out.push(['Body', `Weight ${a.w} → ${b.w} kg`, `${fmtDate(a.d)} to ${fmtDate(b.d)}`]); }
    const L = (s.enhance && s.enhance.labs) || {}; if (L.sbp && L.dbp) out.push(['Body', `Blood pressure ${L.sbp}/${L.dbp} mmHg`, '']);
    if (I.meds) out.push(['Medicines', I.meds, 'From your medical ID']); if (I.allergies) out.push(['Allergies', I.allergies, 'From your medical ID']);
    return out;
  }
  function prepTab(s) {
    const P = prepItems(s), Q = K(s).questions || [];
    return `<section class="card"><div class="card-h"><h2>From your data</h2><button class="btn ghost sm" data-act="ca-print">Print visit sheet</button></div>
        ${P.length ? `<ul class="fd-pan">${P.map(([c, t, n]) => `<li><span class="ca-cat ${c === 'Paused' ? 'ca-urgent' : ''}">${esc(c)}</span> <b>${esc(t)}</b>${n ? ` <span class="muted small">${esc(n)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="small muted">Nothing flagged. Add labs, symptoms or your medical ID and they appear here.</p>'}</section>
      <section class="card"><div class="card-h"><h2>My questions</h2></div>
        ${Q.length ? `<ol class="ca-q">${Q.map((q, i) => `<li>${esc(q)} <button class="lb-del" data-act="ca-qdel" data-i="${i}" aria-label="Remove question">${icon('x', 12)}</button></li>`).join('')}</ol>` : ''}
        <form class="row" data-submit="ca-q"><label class="sr" for="ca-qi">Question</label><input id="ca-qi" name="q" maxlength="200" placeholder="Is this result something to act on?" required><button class="btn ghost sm">Add</button></form>
        <ul class="small bc-ref"><li>Put your most important question first: visits run short.</li><li>Ask what the next step is, and when and how you'll hear about results.</li><li>Bring someone, or ask if you can record the advice.</li></ul></section>`;
  }
  function routinesTab(s) {
    const R = K(s).routines || [], perm = 'Notification' in window ? Notification.permission : 'unsupported';
    return `<section class="card"><div class="card-h"><h2>Routines</h2><button class="btn ghost sm" data-act="ca-ics-routines" ${R.length ? '' : 'disabled'}>${icon('download', 14)} Add to my calendar</button></div>
        ${R.length ? `<ul class="ca-list">${R.map((r) => `<li class="ca-appt"><div><b class="num">${esc(r.time)}</b> ${esc(r.title)} <span class="muted small">${!r.days || !r.days.length || r.days.length === 7 ? 'every day' : r.days.map((d) => DOW.find((x) => x[0] === d)[1]).join(', ')}</span></div><button class="lb-del" data-act="ca-del" data-k="routines" data-id="${r.id}" aria-label="Delete routine">${icon('x', 12)}</button></li>`).join('')}</ul>` : '<p class="small muted">No routines yet. Try a morning light walk, a wind-down time, a weigh-in, or a stretch break.</p>'}
        <form class="lb-grid" data-submit="ca-routine"><label class="lb-wide">Routine<input name="title" maxlength="60" required placeholder="10-minute walk outside"></label><label>Time<input type="time" name="time" required value="07:30"></label>
          <fieldset class="lb-wide cy-flow"><legend>Days (none means every day)</legend>${DOW.map(([k, l]) => `<label class="chip-btn"><input type="checkbox" name="d" value="${k}"> ${l}</label>`).join('')}</fieldset>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Add routine</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Reminders</h2></div>
        <p class="small">Myo shows a reminder at each routine's time while it is open. For reminders when Myo is closed, add your routines to your phone's calendar above.</p>
        ${perm === 'unsupported' ? '<p class="small muted">This browser has no notifications.</p>' : perm === 'granted' ? `<label class="ped-use tested"><input type="checkbox" data-change="ca-notify" ${K(s).notify ? 'checked' : ''}> Also show a system notification</label>` : perm === 'denied' ? '<p class="small muted">Notifications are blocked for this site in your browser settings.</p>' : '<button class="btn ghost sm" data-act="ca-perm">Allow notifications</button>'}</section>`;
  }

  OS.register('care', {
    title: 'Care and calendar', icon: 'calendar',
    render(s) {
      const body = { up: upTab, visits: visitsTab, team: teamTab, prep: prepTab, routines: routinesTab }[CA.tab](s);
      return `${OS.ui.head('Team · appointments · everything coming up', 'Care and calendar', 'Keep your care team and appointments in one place, walk into every visit prepared, set routines, and see everything coming up across Myo.')}
        <div class="ca bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Care and calendar">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${CA.tab === k}" data-act="ca-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  const put = (fn) => OS.update((s) => { s.care = s.care || {}; ['appts', 'team', 'routines', 'questions'].forEach((k) => { s.care[k] = s.care[k] || []; }); fn(s.care); });
  OS.act('ca-tab', (el) => { CA.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'up'; OS.render(); });
  OS.act('ca-exam', (el) => { if (OS.areas && OS.areas.markExam && OS.areas.markExam(el.dataset.k)) { OS.render(); OS.toast('Saved on this device. The next one is now in your calendar.'); } });
  OS.act('ca-book', (el) => { CA.prefill = el.dataset.t; CA.tab = 'visits'; OS.render(); });
  OS.act('ca-appt', (f) => { const E = f.elements, a = { id: uid(), d: E.d.value, time: E.time.value || '', who: E.who.value.trim(), where: E.where.value.trim(), why: E.why.value.trim() }; if (!a.d) return; put((X) => { X.appts.push(a); }); CA.prefill = ''; OS.logEvent('note', `Appointment: ${a.why}`, [fmtDate(a.d), a.time, a.who].filter(Boolean).join(' · '), { go: 'care', src: 'manual' }); });
  OS.act('ca-after', (f) => { const id = f.dataset.id, t = f.elements.t.value.slice(0, 1500); put((X) => { const a = X.appts.find((x) => x.id === id); if (a) a.after = t; }); OS.toast('Notes saved'); });
  OS.act('ca-del', (el) => { const k = el.dataset.k; put((X) => { X[k] = X[k].filter((x) => x.id !== el.dataset.id); }); });
  OS.act('ca-team', (f) => { const E = f.elements, g = (k) => E[k].value.trim(); if (!g('name')) return; put((X) => { X.team.push({ id: uid(), name: g('name'), role: g('role'), org: g('org'), phone: g('phone').replace(/[^\d+\-() ]/g, ''), email: g('email'), url: g('url') }); }); });
  OS.act('ca-q', (f) => { const q = f.elements.q.value.trim(); if (q) put((X) => { X.questions.push(q); X.questions = X.questions.slice(-30); }); });
  OS.act('ca-qdel', (el) => put((X) => { X.questions.splice(+el.dataset.i, 1); }));
  OS.act('ca-routine', (f) => { const E = f.elements, days = [...f.querySelectorAll('input[name="d"]:checked')].map((x) => x.value); put((X) => { X.routines.push({ id: uid(), title: E.title.value.trim(), time: E.time.value, days: days.length === 7 ? [] : days }); }); });
  OS.change('ca-notify', (el) => put((X) => { X.notify = el.checked; }));
  OS.act('ca-perm', async () => { try { await Notification.requestPermission(); } catch { /* */ } if (Notification.permission === 'granted') put((X) => { X.notify = true; }); else OS.render(); });
  OS.act('ca-ics', (el) => { const a = (K(OS.state).appts || []).find((x) => x.id === el.dataset.id); if (a) save(`myo-appointment-${a.d}.ics`, ics([{ d: a.d, time: a.time, dur: 30, title: a.why || 'Appointment', where: a.where, desc: a.who ? `With ${a.who}` : '', alarm: a.time ? 60 : 0, uid: a.id }])); });
  OS.act('ca-ics-routines', () => save('myo-routines.ics', ics((K(OS.state).routines || []).map(routineEvent))));
  OS.act('ca-ics-all', () => { const s = OS.state, U = upcoming(s).filter((e) => !e.routine); save('myo-calendar.ics', ics([...U.map((e) => ({ d: e.d, time: e.time, title: `${e.title}`, where: e.where, desc: `From Myo · ${e.cat}`, alarm: e.cat === 'Appointment' && e.time ? 60 : 0, uid: e.id || `${e.d}-${e.cat}-${e.title}`.replace(/[^\w-]/g, '').slice(0, 60) })), ...(K(s).routines || []).map(routineEvent)])); });
  OS.act('ca-print', () => {
    const s = OS.state, P = prepItems(s), Q = K(s).questions || [], w = window.open('', '_blank', 'width=700,height=800'); if (!w) { OS.toast('Allow pop-ups to print'); return; }
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Visit sheet</title><style>body{font:13px/1.45 system-ui,sans-serif;margin:24px;max-width:680px}h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;margin:18px 0 6px}li{margin:3px 0}.c{color:#555;font-size:11px;text-transform:uppercase;letter-spacing:.04em;margin-right:6px}</style>
      <h1>Visit sheet</h1><p>${esc((s.emergency && s.emergency.id && s.emergency.id.name) || '')} · ${esc(new Date().toLocaleDateString())}</p><h2>From my data</h2><ul>${P.map(([c, t, n]) => `<li><span class="c">${esc(c)}</span><b>${esc(t)}</b>${n ? ` — ${esc(n)}` : ''}</li>`).join('') || '<li>Nothing flagged</li>'}</ul>
      <h2>My questions</h2><ol>${Q.map((q) => `<li>${esc(q)}</li>`).join('') || '<li></li><li></li><li></li>'}</ol><h2>Notes</h2><p style="border-top:1px solid #ccc;height:160px"></p><p style="color:#777;font-size:11px">Prepared with Myo. Wellness information for discussion with a clinician; not a diagnosis.</p>`);
    w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch { /* */ } }, 300);
  });
  // read-only for the engines (Optimize, Myo AI): the next appointments from the Appointments list, date and reason
  // only; who and where stay out
  const nextAppts = (s, n = 3) => { const t = dayKey(new Date()); return (K(s).appts || []).filter((a) => a && a.d && a.d >= t).sort((a, b) => (a.d + (a.time || '')).localeCompare(b.d + (b.time || ''))).slice(0, n).map((a) => ({ d: a.d, time: a.time || '', why: String(a.why || 'Appointment').slice(0, 80) })); };
  OS.care = { upcoming, ics, vevent, prepItems, screeningsDue, nextAppts, state: CA,
    status(s) { const n = upcoming(s, 14).filter((e) => !e.routine).length, a = (K(s).appts || []).filter((x) => x.d >= dayKey(new Date())).sort((p, q) => p.d.localeCompare(q.d))[0]; if (a) return [`Next visit ${fmtDate(a.d)}`, 'good']; let od = []; try { od = OS.areas && OS.areas.checkups ? OS.areas.checkups(s).filter((c) => c.overdue) : []; } catch { od = []; } if (od.length) return [od.length > 1 ? `${od.length} check-ups due` : `${od[0].label} due`, 'warn']; return n ? [`${n} item${n > 1 ? 's' : ''} in the next 2 weeks`, 'muted'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — CASE ASSESSMENT: the standard process a Myo provider or coach follows to assess a member ═══
   Assess   · six steps: safety screen → data check → findings, each linked to the record it came from → priorities
              (impact, confidence, modifiable) → plan and referral → sign-off into a case record
   Agent    · Myo AI can draft the assessment, inside limits it can't override (the model QAI Cloud uses for agents):
              read-only typed tools, a cap on tool calls and time, a sealed copy of this one member's data, and a
              decision record of every step. Findings that cite no record are rejected; diagnosis or dosing language
              is flagged. A person always signs off.
   Evidence · PubMed (NCBI) and openFDA medicine labels and adverse-event reports, every figure linked to its record and
              a source that fails shown as a failure (as QAI Health does). Dosing sections are never shown.
   Records  · saved case records with their decision logs, printable
   Wellness assessment for coaching, not diagnosis. Safety items stop the process and send the member to care. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const TABS = [['assess', 'Assess'], ['agent', 'Myo AI draft'], ['evidence', 'Evidence'], ['records', 'Case records']];
  const CS = { tab: 'assess', step: 0, pick: null, notes: '', by: '', role: 'Coach', agent: null, ev: { q: '', pub: null, med: null, busy: false } };
  const STEPS = ['Safety', 'Data', 'Findings', 'Priorities', 'Plan', 'Sign-off'];
  const RED = { 'Chest pain or pressure': 'chest', 'Shortness of breath': 'breath', 'Fainting or near-fainting': 'faint', 'Face drooping, arm weakness or speech trouble': 'stroke', 'Thoughts of harming yourself': 'harm' };
  const GROUP = { apob: 'lipids', ldl: 'lipids', hdl: 'lipids', tg: 'lipids', lpa: 'lipids', a1c: 'glucose', glu: 'glucose', ins: 'glucose', crp: 'inflammation', hcy: 'inflammation', tt: 'hormones', ft: 'hormones', cort: 'hormones', tsh: 'thyroid', ft3: 'thyroid', vitd: 'vitd', ferr: 'iron', b12: 'nutrients', mg: 'nutrients', o3: 'nutrients', alt: 'organ', egfr: 'organ', hgb: 'blood', ck: 'muscle' };
  const MODS = { bp: ['heart', 'flow', 'care'], lipids: ['biology', 'longevity', 'fuel'], glucose: ['biology', 'fuel', 'training'], inflammation: ['biology', 'recovery', 'sleep'], hormones: ['biology', 'sleep', 'training'], thyroid: ['biology', 'care'], vitd: ['biology', 'env'], iron: ['biology', 'fuel', 'cycle'], nutrients: ['biology', 'kitchen'], organ: ['biology', 'care'], blood: ['biology', 'care'], muscle: ['biology', 'recovery'],
    sleep: ['sleep', 'recovery'], recovery: ['recovery', 'training', 'sleep'], activity: ['training', 'motion', 'env'], protein: ['fuel', 'kitchen', 'food'], mood: ['mind', 'life', 'care'], stress: ['mind', 'recovery', 'life'], body: ['bodycomp', 'training', 'fuel'], cycle: ['cycle', 'care'], symptom: ['logbook', 'care'], longevity: ['longevity', 'insights'] };
  const LABEL = { bp: 'Blood pressure', lipids: 'Blood fats (lipids)', glucose: 'Blood sugar', inflammation: 'Inflammation', hormones: 'Hormones', thyroid: 'Thyroid', vitd: 'Vitamin D', iron: 'Iron stores', nutrients: 'Nutrients', organ: 'Liver and kidney', blood: 'Blood count', muscle: 'Muscle', sleep: 'Sleep', recovery: 'Recovery', activity: 'Daily activity', protein: 'Protein intake', mood: 'Mood', stress: 'Stress', body: 'Body composition', cycle: 'Menstrual cycle', symptom: 'Recurring symptom', longevity: 'Biological age', safety: 'Safety' };

  /* ── the rule engine: the same rules for every member, every finding linked to its record ── */
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const daysAgo = (d) => (d ? Math.round((Date.now() - new Date(`${String(d).slice(0, 10)}T12:00:00`).getTime()) / 864e5) : null);
  function assess(s) {
    const sc = OS.scores(s), A = { safety: [], inventory: [], findings: [], records: {}, sample: !!s.sample };
    const rec = (id, area, page, label, value, date) => { A.records[id] = { id, area, page, label, value: String(value), date: date || null }; return id; };
    const since = (n) => dayKey(addDays(new Date(), -n));
    // 1 · safety
    (sc.redFlags || []).forEach((f) => A.safety.push({ area: f.id === 'bp' ? 'bp-crisis' : `lab:${f.id}`, level: 'now', text: `${f.name} ${f.value} ${f.unit || ''}`.trim(), why: f.why, src: [rec(`flag:${f.id}`, 'safety', f.id === 'bp' || f.id === 'rhr' ? 'heart' : 'biology', f.name, `${f.value} ${f.unit || ''}`.trim(), s.labsDate)] }));
    (s.symptoms || []).filter((r) => r.at.slice(0, 10) >= since(14)).forEach((r) => {
      const red = RED[r.sym];
      if (red || r.sev >= 8) A.safety.push({ area: red || 'symptom', level: red ? 'now' : 'soon', text: `${r.sym} (${r.sev}/10) on ${fmtDate(r.at.slice(0, 10))}`, why: red ? 'A red-flag symptom: urgent care comes before any coaching' : 'A severe symptom needs a clinician to look at it', src: [rec(`sym:${r.at}`, 'safety', 'logbook', r.sym, `${r.sev}/10`, r.at.slice(0, 10))] });
    });
    ((s.emergency && s.emergency.log) || []).filter((r) => r.kind === 'seizure' && r.at.slice(0, 10) >= since(30)).forEach((r) => A.safety.push({ area: 'seizure', level: 'soon', text: `Seizure lasting ${Math.round(r.dur / 60 * 10) / 10} min on ${fmtDate(r.at.slice(0, 10))}`, why: 'Recent seizures need medical follow-up', src: [rec(`sz:${r.at}`, 'safety', 'emergency', 'Seizure', `${r.dur} s`, r.at.slice(0, 10))] }));
    if (s.pregnancy && s.pregnancy.moves && s.pregnancy.moves[dayKey(new Date())] === 'less') A.safety.push({ area: 'movement', level: 'now', text: 'Baby moving less than usual today', why: 'The maternity unit must be contacted now', src: [rec('preg:moves', 'safety', 'pregnancy', 'Movements', 'less than usual', dayKey(new Date()))] });
    // 2 · data inventory
    const mk = s.markers.filter((m) => OS.hasValue(m)), labAge = daysAgo(s.labsDate), W = s.wear || {}, wdays = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).reduce((a, p) => a + ((W[p] && W[p].days) || []).length, 0);
    const diary = ((s.sleep && s.sleep.diary) || []).filter((r) => r.d >= since(14)), moods = Object.entries((s.life && s.life.mood) || {}).filter(([d]) => d >= since(14)), meals = Object.entries((s.nutrition && s.nutrition.meals) || {}).filter(([d, ms]) => d >= since(7) && (ms || []).length);
    const train = ((s.training && s.training.log) || []).filter((r) => r.date >= since(14)), bc = ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => !x.sample || s.sample), L = (s.enhance && s.enhance.labs) || {};
    A.inventory = [
      ['Labs', mk.length > 0, mk.length ? `${mk.length} markers · ${labAge != null ? `${labAge} days old` : 'date unknown'}${labAge > 365 ? ' · older than a year' : ''}` : 'None', 'biology'],
      ['Wearable days', wdays > 0 || !!(s.vitals && s.vitals.hrv), wdays ? `${wdays} days` : s.vitals && s.vitals.hrv ? 'Current vitals only' : 'None', 'wearables'],
      ['Blood pressure', !!(L.sbp && L.dbp), L.sbp && L.dbp ? `${L.sbp}/${L.dbp} mmHg` : 'None', 'heart'],
      ['Sleep diary, 14 days', diary.length > 0, `${diary.length} nights`, 'sleep'], ['Check-ins, 14 days', moods.length > 0, `${moods.length} days`, 'life'],
      ['Food log, 7 days', meals.length > 0, `${meals.length} days`, 'fuel'], ['Training, 14 days', train.length > 0, `${train.length} sessions`, 'training'],
      ['Body composition', bc.length > 0, bc.length ? `${bc.length} scans` : 'None', 'bodycomp'], ['Symptoms, 30 days', true, `${(s.symptoms || []).filter((r) => r.at.slice(0, 10) >= since(30)).length} logged`, 'logbook']
    ].map(([area, have, detail, page]) => ({ area, have, detail, page }));
    if ((sc.suspect || []).length) A.inventory.push({ area: 'Values set aside', have: false, detail: `${sc.suspect.length} impossible value${sc.suspect.length > 1 ? 's' : ''} to correct`, page: 'biology' });
    const conf = labAge == null ? 0.6 : labAge > 365 ? 0.5 : labAge > 180 ? 0.8 : 1;
    const F = (area, title, detail, sev, src, o = {}) => A.findings.push({ id: `${area}:${A.findings.length}`, area, title, detail, sev, src, refer: !!o.refer, mod: o.mod !== false, conf: o.conf || 1, modules: MODS[area] || [] });
    // 3 · findings
    const warnByGroup = {};
    (sc.flagged || []).forEach(({ m, e }) => {
      if (!OS.hasValue(m)) return; const g = GROUP[m.id] || 'labs', last = (m.history && m.history.length && m.history[m.history.length - 1][0]) || s.labsDate;
      const id = rec(`lab:${m.id}`, g, 'biology', m.name, `${m.value} ${m.unit}`, last);
      if (e.status === 'bad') F(g, `${m.name} outside its reference range`, `${m.name} ${m.value} ${m.unit}; reference ${fmtRange(m.normal)} ${m.unit}`, 3, [id], { refer: true, conf });
      else if (e.status === 'warn') (warnByGroup[g] = warnByGroup[g] || []).push([m, id]);
    });
    Object.entries(warnByGroup).forEach(([g, xs]) => F(g, `${LABEL[g] || g}: in range, not yet optimal`, xs.map(([m]) => `${m.name} ${m.value} ${m.unit}`).join(' · '), 1, xs.map((x) => x[1]), { conf }));
    if (L.sbp && L.dbp && !(L.sbp >= 180 || L.dbp >= 120)) { const id = rec('vital:bp', 'bp', 'heart', 'Blood pressure', `${L.sbp}/${L.dbp} mmHg`, null);
      if (L.sbp >= 140 || L.dbp >= 90) F('bp', 'Blood pressure in a high range', `${L.sbp}/${L.dbp} mmHg (140/90 or above)`, 3, [id], { refer: true });
      else if (L.sbp >= 130 || L.dbp >= 80) F('bp', 'Blood pressure above the healthy range', `${L.sbp}/${L.dbp} mmHg (130/80 to 139/89)`, 2, [id]); }
    const wd = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).flatMap((p) => ((W[p] && W[p].days) || [])).filter((x) => x.d >= since(7)), sl = wd.map((x) => x.sleepH).filter((v) => v != null).concat(diary.filter((r) => r.d >= since(7) && r.tst).map((r) => r.tst / 60));
    const sleepH = sl.length ? avg(sl) : s.vitals && s.vitals.sleepH;
    if (sleepH != null) { const id = rec('vital:sleep', 'sleep', 'sleep', 'Sleep, 7-day average', `${sleepH.toFixed(1)} h`, null); if (sleepH < 6) F('sleep', 'Short sleep', `${sleepH.toFixed(1)} h a night on average; adults need 7 or more`, 3, [id]); else if (sleepH < 7) F('sleep', 'Sleep below 7 hours', `${sleepH.toFixed(1)} h a night on average`, 2, [id]); }
    const V = s.vitals || {};
    if (V.hrv && V.hrvBase && V.hrv < V.hrvBase * 0.85) F('recovery', 'HRV below personal baseline', `HRV ${V.hrv} ms against a baseline of ${V.hrvBase} ms (${Math.round((1 - V.hrv / V.hrvBase) * 100)}% lower)`, 2, [rec('vital:hrv', 'recovery', 'wearables', 'HRV', `${V.hrv} ms (baseline ${V.hrvBase})`, null)]);
    if (V.rhr && V.rhrBase && V.rhr >= V.rhrBase + 5) F('recovery', 'Resting heart rate above baseline', `${V.rhr} bpm against ${V.rhrBase} bpm`, 2, [rec('vital:rhr', 'recovery', 'wearables', 'Resting heart rate', `${V.rhr} bpm (baseline ${V.rhrBase})`, null)]);
    if (V.steps != null) { const id = rec('vital:steps', 'activity', 'today', 'Steps', `${V.steps}/day`, null); if (V.steps < 5000) F('activity', 'Low daily activity', `${V.steps} steps a day`, 2, [id]); else if (V.steps < 7000) F('activity', 'Daily steps below 7,000', `${V.steps} steps a day`, 1, [id]); }
    if (meals.length >= 3) { const p = avg(meals.map(([, ms]) => ms.reduce((a, m) => a + (+m.p || 0), 0))), tg = OS.targets(s.profile).p, id = rec('food:protein', 'protein', 'fuel', 'Protein, 7-day average', `${Math.round(p)} g (target ${tg} g)`, null); if (p < tg * 0.8) F('protein', 'Protein below target', `${Math.round(p)} g a day against a ${tg} g target`, 2, [id]); }
    if (moods.length >= 5) { const md = avg(moods.map(([, m]) => m.mood).filter((v) => v != null)), st = avg(moods.map(([, m]) => m.stress).filter((v) => v != null));
      if (md != null && md <= 2.2) F('mood', 'Persistently low mood', `Mood ${md.toFixed(1)}/5 on average over ${moods.length} days`, 3, [rec('mind:mood', 'mood', 'life', 'Mood, 14-day average', `${md.toFixed(1)}/5`, null)], { refer: true });
      if (st != null && st >= 4) F('stress', 'High stress', `Stress ${st.toFixed(1)}/5 on average over ${moods.length} days`, 2, [rec('mind:stress', 'stress', 'life', 'Stress, 14-day average', `${st.toFixed(1)}/5`, null)]); }
    const lbc = bc.filter((x) => x.bf != null).sort((a, b) => a.d.localeCompare(b.d)).pop();
    if (lbc) { const hi = s.profile.sex === 'F' ? 32 : 25; if (lbc.bf > hi) F('body', 'Body fat above the healthy range', `${lbc.bf}% (above ${hi}%)`, 2, [rec('body:bf', 'body', 'bodycomp', 'Body fat', `${lbc.bf}%`, lbc.d)]); }
    if (s.cycle && OS.cycle) { const M = OS.cycle.model(s.cycle), heavy = Object.entries(s.cycle.days || {}).filter(([d, r]) => d >= since(60) && r.flow === 4).length;
      if (heavy >= 3) F('cycle', 'Heavy menstrual flow', `${heavy} heavy-flow days in the last 60 days`, 2, [rec('cycle:heavy', 'cycle', 'cycle', 'Heavy-flow days', heavy, null)]);
      if (M.known >= 3 && M.sdv > 7) F('cycle', 'Irregular cycles', `Cycle length varies by ±${Math.round(M.sdv)} days`, 2, [rec('cycle:sd', 'cycle', 'cycle', 'Cycle length spread', `±${Math.round(M.sdv)} d`, null)], { refer: true }); }
    const symc = {}; (s.symptoms || []).filter((r) => r.at.slice(0, 10) >= since(30) && !RED[r.sym]).forEach((r) => { (symc[r.sym] = symc[r.sym] || []).push(r); });
    Object.entries(symc).filter(([, xs]) => xs.length >= 3).forEach(([k, xs]) => F('symptom', `${k} keeps coming back`, `${xs.length} times in 30 days`, 2, [rec(`symr:${k}`, 'symptom', 'logbook', k, `${xs.length} times`, xs[xs.length - 1].at.slice(0, 10))], { refer: true }));
    try { const Lg = OS.longevity && OS.longevity.summary(s, sc); if (Lg && Number.isFinite(Lg.myoAge) && Lg.myoAge - s.profile.age >= 3) F('longevity', 'Biological age above calendar age', `Myo age ${Lg.myoAge.toFixed(1)} against ${s.profile.age}`, 1, [rec('lon:myoage', 'longevity', 'longevity', 'Myo age', Lg.myoAge.toFixed(1), null)]); } catch { /* not enough labs */ }
    // 4 · priorities: safety first, then impact × confidence × whether coaching can change it
    A.findings.forEach((f) => { f.score = f.sev * 2 + (f.refer ? 2 : 0) + f.conf + (f.mod ? 1 : 0); });
    A.findings.sort((a, b) => b.score - a.score);
    A.priorities = A.findings.slice(0, 3);
    A.top = A.safety.length ? 'safety' : A.priorities[0] ? A.priorities[0].area : null;
    A.refer = A.safety.length > 0 || A.findings.some((f) => f.refer);
    return A;
  }
  const fmtRange = (r) => (!r ? '—' : r[0] == null ? `below ${r[1]}` : r[1] == null ? `above ${r[0]}` : `${r[0]}–${r[1]}`);
  const srcList = (A, ids) => ids.map((id) => A.records[id]).filter(Boolean).map((r) => `<a class="cs-src" href="#${r.page}" title="Open ${esc(r.page)}">${esc(r.label)}: ${esc(r.value)}${r.date ? ` · ${esc(fmtDate(r.date))}` : ''}</a>`).join(' ');

  /* ── the agent: Myo AI drafts inside limits it can't override ── */
  const LIMITS = { calls: 8, seconds: 90 };
  async function runAgent(s, opt = {}) {
    const S = OS.caps && OS.caps.sample; if (!S) throw new Error('Myo AI with tools is not available here. The rule-engine assessment above is complete without it.');
    const sealed = assess(JSON.parse(JSON.stringify(s))), seen = new Set(), log = [], t0 = Date.now(); let calls = 0;
    const entry = (kind, name, detail) => log.push({ at: ((Date.now() - t0) / 1000).toFixed(1), kind, name, detail });
    const guard = (name, fn) => async (input) => {
      if (++calls > LIMITS.calls) { entry('limit', name, `Refused: the ${LIMITS.calls}-call cap is reached`); throw new Error(`Tool budget of ${LIMITS.calls} calls reached. Write your answer now.`); }
      if (Date.now() - t0 > LIMITS.seconds * 1000) { entry('limit', name, 'Refused: time limit reached'); throw new Error('Time limit reached. Write your answer now.'); }
      const r = await fn(input || {}); entry('tool', name, `${JSON.stringify(input || {})} → ${Array.isArray(r) ? `${r.length} items` : 'ok'}`); return r;
    };
    const areas = [...new Set(Object.values(sealed.records).map((r) => r.area))];
    const tools = [
      { name: 'list_sources', description: 'What data this member has, how much and how recent. Read-only.', inputSchema: { type: 'object', properties: {} }, execute: guard('list_sources', () => sealed.inventory) },
      { name: 'get_safety', description: 'Safety items (red flags) that must be handled before anything else. Read-only.', inputSchema: { type: 'object', properties: {} }, execute: guard('get_safety', () => sealed.safety.map((x) => { x.src.forEach((i) => seen.add(i)); return { text: x.text, level: x.level, why: x.why, record_ids: x.src }; })) },
      { name: 'get_records', description: 'Records for one area, each with an id you must cite. Read-only.', inputSchema: { type: 'object', properties: { area: { type: 'string', enum: areas } }, required: ['area'] }, execute: guard('get_records', ({ area }) => Object.values(sealed.records).filter((r) => r.area === area).map((r) => { seen.add(r.id); return r; })) },
      { name: 'get_rule_findings', description: "Myo's rule-engine findings with their record ids. Read-only.", inputSchema: { type: 'object', properties: {} }, execute: guard('get_rule_findings', () => sealed.findings.map((f) => { f.src.forEach((i) => seen.add(i)); return { area: f.area, title: f.title, detail: f.detail, severity: f.sev, refer: f.refer, record_ids: f.src }; })) }
    ];
    const prompt = `You are Myo's case assessment agent, drafting for a wellness coach who will review and sign off. Use the tools to review this member's data, then reply with JSON only, no prose:
{"summary": string (2-3 sentences), "findings": [{"title": string, "detail": string, "area": string, "cites": [record ids]}], "priorities": [up to 3 finding titles, most important first], "referral": {"needed": boolean, "reasons": [string]}}
Rules: start with get_safety; if there are safety items, the first priority is safety and referral is needed. Every finding must cite record ids returned by the tools; anything without a source will be removed. Wellness coaching language only: never diagnose, never name a disease the member "has", never suggest medicines or doses. You have at most ${LIMITS.calls} tool calls.`;
    entry('model', 'start', `Sealed case: ${Object.keys(sealed.records).length} records, ${sealed.findings.length} rule findings, ${sealed.safety.length} safety items`);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), (LIMITS.seconds + 30) * 1000);
    let res; try { res = await S(prompt, { tools, signal: ctl.signal, modelTier: 'default', cache: false }); } finally { clearTimeout(timer); }
    entry('model', 'answer', `${(res.text || '').length} characters`);
    let j; try { j = JSON.parse(String(res.text).replace(/^```(json)?|```$/gm, '').trim()); } catch { throw new Error('Myo AI did not return a readable draft. Try again.'); }
    const BAD = /\b(diagnos(is|ed|e)|you have (a |an )?[a-z]+ (disease|disorder|syndrome)|prescri(be|ption)|\d+\s?(mg|mcg|µg|iu)\b)/i, kept = [], dropped = [];
    (j.findings || []).forEach((f) => { const cites = (f.cites || []).filter((c) => sealed.records[c] && seen.has(c)); if (!cites.length) { dropped.push(f.title); entry('check', 'rejected', `"${f.title}": no valid source`); return; } if (BAD.test(`${f.title} ${f.detail}`)) { f.flag = 'Language to review: diagnosis or dosing'; entry('check', 'flagged', `"${f.title}": diagnosis or dosing language`); } kept.push({ ...f, cites }); });
    entry('check', 'evaluation', `${kept.length} findings kept, ${dropped.length} rejected for missing sources; referral ${j.referral && j.referral.needed ? 'needed' : 'not needed'} (rules say ${sealed.refer ? 'needed' : 'not needed'})`);
    return { sealed, draft: { summary: String(j.summary || ''), findings: kept, priorities: (j.priorities || []).slice(0, 3), referral: j.referral || { needed: false, reasons: [] } }, dropped, log, calls };
  }

  /* ── evidence: PubMed and openFDA, every figure linked to its record, failures shown as failures ── */
  async function timed(name, url, fn) { const t = performance.now(); try { const r = await fetch(url); if (r.status === 404) throw new Error('No records found'); if (!r.ok) throw new Error(`HTTP ${r.status}`); const v = await fn(r); return { ok: true, name, ms: Math.round(performance.now() - t), url, v }; } catch (e) { return { ok: false, name, ms: Math.round(performance.now() - t), url, err: e.message || String(e) }; } }
  async function pubmed(q) {
    const EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils', term = `${q} AND (randomized controlled trial[pt] OR meta-analysis[pt] OR systematic review[pt])`;
    const a = await timed('PubMed search', `${EU}/esearch.fcgi?db=pubmed&retmode=json&retmax=6&sort=relevance&tool=myo&term=${encodeURIComponent(term)}`, (r) => r.json());
    if (!a.ok) return a; const ids = ((a.v.esearchresult || {}).idlist) || []; if (!ids.length) return { ...a, v: [] };
    const b = await timed('PubMed records', `${EU}/esummary.fcgi?db=pubmed&retmode=json&tool=myo&id=${ids.join(',')}`, (r) => r.json());
    if (!b.ok) return b; return { ...b, ms: a.ms + b.ms, v: ids.map((id) => b.v.result[id]).filter(Boolean).map((x) => ({ id: x.uid, title: x.title, journal: x.fulljournalname || x.source, year: (x.pubdate || '').slice(0, 4), types: (x.pubtype || []).filter((t) => /trial|meta|review/i.test(t)).join(', ') })) };
  }
  async function medicine(name) {
    const n = name.trim().toLowerCase().replace(/[^a-z0-9 -]/g, ''), q = `openfda.generic_name:"${n}"+openfda.brand_name:"${n}"`;
    const [lab, ev] = await Promise.all([
      timed('openFDA label', `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(q).replace(/%2B/g, '+')}&limit=10`, async (r) => { const j = await r.json(), xs = j.results || []; if (!xs.length) throw new Error('No label found');
        // prefer the single-ingredient label whose generic name is closest to what was typed
        const rank = (x) => { const g = ((x.openfda || {}).generic_name || [''])[0].toLowerCase(); return (g.includes(' and ') ? 100 : 0) + (g.startsWith(n) ? 0 : 10) + g.length / 100; };
        return xs.slice().sort((a, b) => rank(a) - rank(b))[0]; }),
      timed('openFDA adverse-event reports', `https://api.fda.gov/drug/event.json?search=${encodeURIComponent(`patient.drug.openfda.generic_name:"${n}"`)}&count=patient.reaction.reactionmeddrapt.exact&limit=8`, async (r) => (await r.json()).results || [])
    ]);
    return { lab, ev };
  }
  const clip = (a, n) => { const t = Array.isArray(a) ? a.join(' ') : String(a || ''); return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t; };

  /* ── views ── */
  function assessTab(s) {
    const A = assess(s), st = CS.step, picks = CS.pick || A.priorities.map((f) => f.id);
    const head = `<ol class="cs-steps">${STEPS.map((l, i) => `<li><button class="${i === st ? 'on' : i < st ? 'done' : ''}" data-act="cs-step" data-i="${i}" aria-current="${i === st ? 'step' : 'false'}"><b>${i + 1}</b> ${l}</button></li>`).join('')}</ol>`;
    let body = '';
    if (st === 0) body = `<section class="card"><div class="card-h"><h2>1 · Safety screen</h2>${A.safety.length ? pill('bad', `${A.safety.length} to act on`) : pill('good', 'Clear')}</div>
      ${A.safety.length ? `<div class="banner bad" role="alert"><b>Stop and act before coaching.</b> ${A.safety.some((x) => x.level === 'now') ? 'At least one item needs emergency or same-day care: tell the member now and help them get it.' : 'These need a clinician to look at them soon.'} <a href="#emergency">Emergency steps</a></div>
        <ul class="cs-list">${A.safety.map((x) => `<li>${pill(x.level === 'now' ? 'bad' : 'warn', x.level === 'now' ? 'Now' : 'Soon')} <b>${esc(x.text)}</b><span class="small muted">${esc(x.why)}</span>${srcList(A, x.src)}</li>`).join('')}</ul>`
        : '<p class="small">No red-flag lab values, blood pressure crisis, red-flag symptoms, recent seizures or pregnancy warnings in this member\'s data.</p>'}
      <p class="fine">Always ask too: any chest pain, fainting, severe breathlessness, new weakness or thoughts of self-harm since the data was logged?</p></section>`;
    if (st === 1) body = `<section class="card"><div class="card-h"><h2>2 · Data check</h2>${A.sample ? pill('warn', 'Sample member: practice only') : ''}</div>
      <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Data available</caption><thead><tr><th scope="col">Source</th><th scope="col">Status</th><th scope="col">Detail</th></tr></thead><tbody>${A.inventory.map((x) => `<tr><th scope="row"><a href="#${x.page}">${esc(x.area)}</a></th><td>${pill(x.have ? 'good' : 'muted', x.have ? 'Have' : 'Missing')}</td><td class="small">${esc(x.detail)}</td></tr>`).join('')}</tbody></table></div>
      <p class="fine">Findings from labs older than a year count for less. Ask for what's missing rather than guessing.</p></section>`;
    if (st === 2) body = `<section class="card"><div class="card-h"><h2>3 · Findings</h2><span class="muted small">${A.findings.length}, each with its source</span></div>
      ${A.findings.length ? `<ul class="cs-list">${A.findings.map((f) => `<li>${pill(f.sev >= 3 ? 'bad' : f.sev === 2 ? 'warn' : 'muted', ['', 'Low', 'Medium', 'High'][f.sev])} <b>${esc(f.title)}</b>${f.refer ? ` ${pill('warn', 'Refer')}` : ''}<span class="small">${esc(f.detail)}</span>${srcList(A, f.src)}</li>`).join('')}</ul>` : '<p class="small muted">No findings from the available data.</p>'}
      <p class="fine">Observation, not diagnosis: say what the record shows and what range it sits in. Anything outside a reference range goes to a clinician.</p></section>`;
    if (st === 3) body = `<section class="card"><div class="card-h"><h2>4 · Priorities</h2><span class="muted small">Up to 3</span></div>
      ${A.safety.length ? '<p class="small"><b>Safety comes first.</b> Coaching priorities wait until the safety items are handled.</p>' : ''}
      <ul class="cs-list">${A.findings.map((f) => `<li><label class="cs-pick"><input type="checkbox" data-change="cs-pick" data-id="${f.id}" ${picks.includes(f.id) ? 'checked' : ''}> <b>${esc(f.title)}</b> <span class="small muted">score ${f.score.toFixed(1)}</span></label></li>`).join('') || '<li class="small muted">No findings to prioritise.</li>'}</ul>
      <p class="fine">Score = severity × 2 + 2 if it needs a clinician + data confidence + 1 if coaching can change it. Basics (sleep, activity, protein) before fine-tuning.</p></section>`;
    if (st === 4) { const P = A.findings.filter((f) => picks.includes(f.id)).slice(0, 3);
      body = `<section class="card"><div class="card-h"><h2>5 · Plan and referral</h2>${A.refer ? pill('warn', 'Refer to a clinician') : pill('good', 'No referral needed')}</div>
      ${P.map((f, i) => `<div class="cs-plan"><h3>${i + 1}. ${esc(f.title)}</h3><p class="small">Goal: ${esc(goal(f))}. Review in ${f.sev >= 3 ? 2 : 4} weeks.</p><p class="small">Use: ${f.modules.map((m) => `<a href="#${m}">${esc((OS.views[m] && OS.views[m].title) || m)}</a>`).join(' · ')}</p></div>`).join('') || '<p class="small muted">Pick priorities in step 4.</p>'}
      ${A.refer ? `<p class="small"><b>Referral reasons:</b> ${esc([...A.safety.map((x) => x.text), ...A.findings.filter((f) => f.refer).map((f) => f.title)].join('; '))}. Book it with the member in <a href="#care">Care and calendar</a>.</p>` : ''}
      <p class="fine">Myo plans cover lifestyle, training, food, sleep and recovery. Medicines and doses are for the member's prescriber.</p></section>`; }
    if (st === 5) body = `<section class="card"><div class="card-h"><h2>6 · Sign-off</h2></div>
      <form class="lb-grid" data-submit="cs-save"><label>Assessed by<input name="by" maxlength="60" required value="${esc(CS.by)}"></label><label>Role<select name="role">${['Coach', 'Physiologist', 'Dietitian', 'Nurse', 'Physician', 'Other'].map((r) => `<option ${CS.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
        <label class="lb-wide">Notes<textarea name="notes" rows="3" maxlength="2000" placeholder="What you discussed and agreed with the member">${esc(CS.notes)}</textarea></label>
        <label class="ped-use tested lb-wide"><input type="checkbox" name="consent" required> The member agreed to this assessment and to saving it</label>
        <div class="lb-wide"><button class="btn sm">Save case record</button></div></form>${A.sample ? '<p class="small muted">This is the sample member: save it as practice.</p>' : ''}</section>`;
    return `${head}${body}<div class="st-go"><button class="btn ghost sm" data-act="cs-step" data-i="${Math.max(0, st - 1)}" ${st === 0 ? 'disabled' : ''}>Back</button><button class="btn sm" data-act="cs-step" data-i="${Math.min(5, st + 1)}" ${st === 5 ? 'disabled' : ''}>Next</button></div>`;
  }
  function goal(f) {
    return { bp: 'Home readings below 130/80 and a clinician review', lipids: 'ApoB toward the optimal range at the next lab', glucose: 'HbA1c and fasting glucose into the optimal range', iron: 'Ferritin into range after clinician review', vitd: 'Vitamin D into the optimal range', sleep: '7 hours or more on 5 nights a week', recovery: 'HRV back to baseline; lighter training until then', activity: '7,000+ steps a day', protein: 'Daily protein within 10% of target', mood: 'Talk to a clinician or therapist; daily check-ins', stress: 'Two stress-reduction sessions a day; stress 3/5 or lower', body: 'Body fat trending down 0.5–1% a month', cycle: 'Clinician review; track flow and symptoms', symptom: 'Clinician review of the recurring symptom', longevity: 'Myo age at or below calendar age' }[f.area] || 'Move this measure toward its optimal range';
  }
  function agentTab(s) {
    const G = CS.agent, ok = !!(OS.caps && OS.caps.sample);
    return `<section class="card"><div class="card-h"><h2>Let Myo AI draft the assessment</h2>${ok ? '' : pill('muted', 'Needs Myo AI with tools')}</div>
        <ul class="small bc-ref"><li><b>Read-only tools:</b> list sources, safety items, records by area, rule findings. No writes, no network.</li><li><b>Limits it can't override:</b> ${LIMITS.calls} tool calls and ${LIMITS.seconds} seconds per case; past that, every call is refused.</li>
          <li><b>Sealed case:</b> the agent sees a frozen copy of this one member's data, nothing else.</li><li><b>Checked output:</b> findings without a valid source are removed; diagnosis or dosing language is flagged. A person signs off.</li></ul>
        <div class="st-go"><button class="btn" data-act="cs-agent" ${ok && !(G && G.busy) ? '' : 'disabled'}>${G && G.busy ? 'Drafting…' : 'Draft with Myo AI'}</button></div>
        ${ok ? '' : '<p class="small">Myo AI drafting runs inside Claude. The rule-engine assessment on the Assess tab is complete without it.</p>'}${G && G.err ? `<p class="small" role="alert">${esc(G.err)}</p>` : ''}</section>
      ${G && G.r ? `<section class="card"><div class="card-h"><h2>Draft</h2>${pill(G.r.draft.referral.needed ? 'warn' : 'good', G.r.draft.referral.needed ? 'Refer' : 'No referral')}</div><p class="small">${esc(G.r.draft.summary)}</p>
          <ul class="cs-list">${G.r.draft.findings.map((f) => `<li><b>${esc(f.title)}</b>${f.flag ? ` ${pill('warn', f.flag)}` : ''}<span class="small">${esc(f.detail || '')}</span>${srcList(G.r.sealed, f.cites)}</li>`).join('')}</ul>
          ${G.r.dropped.length ? `<p class="small muted">Removed for having no source: ${esc(G.r.dropped.join('; '))}</p>` : ''}</section>
        <section class="card"><div class="card-h"><h2>Decision record</h2><span class="muted small">${G.r.calls} tool call${G.r.calls === 1 ? '' : 's'}</span></div><ol class="ch-log cs-log">${G.r.log.map((e) => `<li class="st-${e.kind === 'limit' || e.name === 'rejected' ? 'bad' : e.kind === 'check' ? 'good' : 'muted'}"><time>${e.at} s</time> <b>${esc(e.kind)} · ${esc(e.name)}</b> ${esc(e.detail)}</li>`).join('')}</ol></section>` : ''}`;
  }
  function evidenceTab(s) {
    const E = CS.ev, meds = ((s.emergency && s.emergency.id && s.emergency.id.meds) || '').split(/[,;]/).map((x) => x.trim()).filter((x) => x && x.length < 40).slice(0, 4);
    const status = (r) => (r.ok ? pill('good', `${r.name} · ${r.ms} ms`) : pill('bad', `${r.name} failed: ${r.err}`));
    const pub = E.pub, med = E.med;
    return `<section class="card"><div class="card-h"><h2>Research evidence</h2><span class="muted small">PubMed · trials and reviews</span></div>
        <form class="row" data-submit="cs-pub"><label class="sr" for="cs-q">Question</label><input id="cs-q" name="q" maxlength="120" placeholder="e.g. resistance training blood pressure" value="${esc(E.q)}"><button class="btn ghost">Search</button></form>
        ${E.busy === 'pub' ? '<p class="small muted">Searching…</p>' : ''}${pub ? `<p>${status(pub)} <a class="small" href="${esc(pub.url)}" target="_blank" rel="noopener">query</a></p>${pub.ok ? (pub.v.length ? `<ol class="cs-pubs">${pub.v.map((p) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${esc(p.id)}/" target="_blank" rel="noopener">${esc(p.title)}</a> <span class="small muted">${esc(p.journal)} · ${esc(p.year)}${p.types ? ` · ${esc(p.types)}` : ''} · PMID ${esc(p.id)}</span></li>`).join('')}</ol>` : '<p class="small muted">No trials or reviews matched.</p>') : ''}` : ''}</section>
      <section class="card"><div class="card-h"><h2>Medicines</h2><span class="muted small">openFDA · FDA label and reports</span></div>
        <form class="row" data-submit="cs-med"><label class="sr" for="cs-m">Medicine name</label><input id="cs-m" name="m" maxlength="40" placeholder="Generic or brand name"><button class="btn ghost">Look up</button></form>
        ${meds.length ? `<p class="small">From the medical ID: ${meds.map((m) => `<button class="chip-btn" data-act="cs-medpick" data-m="${esc(m)}">${esc(m)}</button>`).join(' ')}</p>` : ''}
        ${E.busy === 'med' ? '<p class="small muted">Looking up…</p>' : ''}
        ${med ? `<p>${status(med.lab)} ${status(med.ev)}</p>${med.lab.ok ? (() => { const x = med.lab.v, o = x.openfda || {}, sid = x.set_id; return `<h3>${esc((o.brand_name || [])[0] || (o.generic_name || [])[0] || 'Medicine')}</h3><p class="small muted">${esc((o.generic_name || []).join(', '))}${o.manufacturer_name ? ` · ${esc(o.manufacturer_name[0])}` : ''}${sid ? ` · <a href="https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=${esc(sid)}" target="_blank" rel="noopener">label record</a>` : ''}</p>
            ${x.boxed_warning ? `<div class="banner bad" role="note"><b>Boxed warning:</b> ${esc(clip(x.boxed_warning, 600))}</div>` : ''}
            ${x.indications_and_usage ? `<p class="small"><b>What it's for:</b> ${esc(clip(x.indications_and_usage, 500))}</p>` : ''}
            ${x.warnings_and_cautions || x.warnings ? `<p class="small"><b>Warnings:</b> ${esc(clip(x.warnings_and_cautions || x.warnings, 700))}</p>` : ''}
            <p class="fine">Dosing sections of the label are not shown: doses come from the member's prescriber and pharmacist.</p>`; })() : ''}
          ${med.ev.ok && med.ev.v.length ? (() => { const mx = Math.max(...med.ev.v.map((r) => r.count)); return `<h4>Most-reported reactions <a class="small" href="${esc(med.ev.url)}" target="_blank" rel="noopener">query</a></h4><ul class="fl-bars">${med.ev.v.map((r) => `<li><span>${esc(r.term.toLowerCase())}</span><i class="fl-track"><i style="width:${((r.count / mx) * 100).toFixed(1)}%"></i></i><b class="num">${r.count.toLocaleString()}</b></li>`).join('')}</ul><p class="fine">Counts of voluntary FAERS reports. A report doesn't prove the medicine caused the reaction, and counts depend on how widely a medicine is used.</p>`; })() : ''}` : ''}</section>
      <p class="fine">Like QAI Health: every figure links to the record it came from, and a source that fails says so. Only the search words or medicine name are sent. Evidence informs coaching; it is not medical advice.</p>`;
  }
  function recordsTab(s) {
    const R = ((s.cases && s.cases.records) || []).slice().reverse();
    return `<section class="card"><div class="card-h"><h2>Case records</h2><span class="muted small">${R.length}</span></div>
      ${R.length ? `<ul class="ca-list">${R.map((r) => `<li class="ca-appt"><div><b>${esc(fmtDate(r.d || r.at.slice(0, 10)))}</b> · ${esc(r.by)} <span class="muted small">${esc(r.role)}</span> ${r.refer ? pill('warn', 'Referred') : ''} ${r.sample ? pill('muted', 'Practice') : ''}</div>
        <p class="small">${r.safety.length ? `<b>Safety:</b> ${esc(r.safety.join('; '))}. ` : ''}<b>Priorities:</b> ${esc(r.priorities.join('; ') || 'none')}.${r.notes ? ` ${esc(r.notes)}` : ''}</p>
        <div class="st-go"><button class="btn ghost sm" data-act="cs-print" data-id="${r.id}">Print</button></div><button class="lb-del" data-act="cs-del" data-id="${r.id}" aria-label="Delete this record">${icon('x', 12)}</button></li>`).join('')}</ul>` : '<p class="small muted">No case records yet. Finish an assessment and sign it off.</p>'}</section>`;
  }

  OS.register('cases', {
    title: 'Case assessment', icon: 'cases',
    render(s) {
      const body = { assess: assessTab, agent: agentTab, evidence: evidenceTab, records: recordsTab }[CS.tab](s);
      return `${OS.ui.head('For Myo providers and coaches', 'Case assessment', 'The standard way to assess a member: safety first, then the data, sourced findings, priorities, a plan and a signed record. Myo AI can draft it inside strict limits; a person always signs off.', `<a class="btn ghost" href="#academy">${icon('academy', 16)} Academy</a>`)}
        <div class="cs bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Case assessment">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${CS.tab === k}" data-act="cs-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  OS.act('cs-tab', (el) => { CS.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'assess'; OS.render(); });
  OS.act('cs-step', (el) => { CS.step = clamp(+el.dataset.i, 0, 5); OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.change('cs-pick', (el) => { const A = assess(OS.state), cur = CS.pick || A.priorities.map((f) => f.id), id = el.dataset.id; CS.pick = el.checked ? [...new Set([...cur, id])].slice(0, 3) : cur.filter((x) => x !== id); OS.render(); });
  OS.act('cs-save', (f) => {
    const A = assess(OS.state), picks = CS.pick || A.priorities.map((x) => x.id), P = A.findings.filter((x) => picks.includes(x.id)).slice(0, 3);
    CS.by = f.elements.by.value.trim(); CS.role = f.elements.role.value; CS.notes = f.elements.notes.value.trim();
    const r = { id: uid(), at: new Date().toISOString(), d: dayKey(new Date()), by: CS.by, role: CS.role, notes: CS.notes, sample: A.sample, refer: A.refer, safety: A.safety.map((x) => x.text), priorities: P.map((x) => x.title),
      findings: A.findings.map((x) => ({ title: x.title, detail: x.detail, sev: x.sev, sources: x.src.map((i) => A.records[i]).filter(Boolean).map((rr) => `${rr.label}: ${rr.value}${rr.date ? ` (${rr.date})` : ''}`) })), ai: CS.agent && CS.agent.r ? { log: CS.agent.r.log, dropped: CS.agent.r.dropped } : null };
    OS.update((s) => { s.cases = s.cases || {}; s.cases.records = (s.cases.records || []).concat([r]).slice(-100); });
    OS.logEvent('note', 'Case assessment signed off', `${r.by} (${r.role})${r.refer ? ' · referral advised' : ''}`, { go: 'cases', src: 'manual' });
    CS.tab = 'records'; CS.step = 0; CS.pick = null; CS.notes = ''; OS.render(); OS.toast('Case record saved');
  });
  OS.act('cs-del', (el) => { if (!confirm('Delete this case record?')) return; OS.update((s) => { s.cases.records = (s.cases.records || []).filter((r) => r.id !== el.dataset.id); }); });
  OS.act('cs-print', (el) => {
    const r = ((OS.state.cases && OS.state.cases.records) || []).find((x) => x.id === el.dataset.id); if (!r) return; const w = window.open('', '_blank', 'width=720,height=820'); if (!w) { OS.toast('Allow pop-ups to print'); return; }
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Case record</title><style>body{font:13px/1.45 system-ui,sans-serif;margin:24px;max-width:700px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:16px 0 6px}li{margin:3px 0}.m{color:#666}</style>
      <h1>Myo case assessment</h1><p class="m">${esc(new Date(r.at).toLocaleString())} · ${esc(r.by)} (${esc(r.role)})${r.sample ? ' · practice on the sample member' : ''}</p>
      <h2>Safety</h2><ul>${r.safety.map((x) => `<li>${esc(x)}</li>`).join('') || '<li>Clear</li>'}</ul><h2>Findings and sources</h2><ul>${r.findings.map((x) => `<li><b>${esc(x.title)}</b> — ${esc(x.detail)}<br><span class="m">${esc(x.sources.join('; '))}</span></li>`).join('')}</ul>
      <h2>Priorities</h2><ol>${r.priorities.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><h2>Referral</h2><p>${r.refer ? 'Advised' : 'Not needed'}</p>${r.notes ? `<h2>Notes</h2><p>${esc(r.notes)}</p>` : ''}
      ${r.ai ? `<h2>Myo AI decision record</h2><ol>${r.ai.log.map((e) => `<li>${esc(e.at)} s · ${esc(e.kind)} · ${esc(e.name)}: ${esc(e.detail)}</li>`).join('')}</ol>` : ''}<p class="m">Wellness assessment for coaching, not a diagnosis.</p>`);
    w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch { /* */ } }, 300);
  });
  OS.act('cs-agent', async () => { CS.agent = { busy: true }; OS.render(); try { CS.agent = { r: await runAgent(OS.state) }; } catch (e) { CS.agent = { err: e && e.code === 'not_granted' ? 'Myo AI is turned off for this page.' : (e.message || String(e)) }; } OS.render(); });
  OS.act('cs-pub', async (f) => { CS.ev.q = f.elements.q.value.trim(); if (CS.ev.q.length < 3) return; CS.ev.busy = 'pub'; OS.render(); CS.ev.pub = await pubmed(CS.ev.q); CS.ev.busy = false; OS.render(); });
  const med = async (m) => { if (!m || m.length < 3) return; CS.ev.busy = 'med'; OS.render(); CS.ev.med = await medicine(m); CS.ev.busy = false; OS.render(); };
  OS.act('cs-med', (f) => med(f.elements.m.value));
  OS.act('cs-medpick', (el) => med(el.dataset.m));
  OS.cases = { assess, runAgent, pubmed, medicine, LIMITS, LABEL, state: CS,
    status(s) { const A = assess(s); return A.safety.length ? [`${A.safety.length} safety item${A.safety.length > 1 ? 's' : ''} to act on`, 'bad'] : [`${A.findings.length} finding${A.findings.length === 1 ? '' : 's'} · top: ${(LABEL[A.top] || 'none').toLowerCase()}`, 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO ACADEMY: internal training for providers and coaches on the Myo case-assessment process ═══
   Lessons    · six short lessons on the standard process, each with a quiz (pass mark 80%)
   Practice   · five practice cases built as real Myo member data: spot what needs same-day care, choose the top
                priority, decide on referral; scored against an answer key with the reasons
   Evaluation · the same answer keys grade Myo's rule engine, and Myo AI when it is available, so people and software
                are held to one standard ("measure whether it got the work right, not whether it sounded right")
   Certificate· Level 1 Case Assessor when every lesson is passed and 4 of 5 cases are right
   Progress is kept in this browser for the person training; it is not member data and is never synced. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays } = OS;
  const TABS = [['learn', 'Lessons'], ['practice', 'Practice cases'], ['eval', 'Evaluation'], ['cert', 'Certificate']];
  const AC = { tab: 'learn', lesson: 0, ans: {}, cse: 0, pick: {}, done: null, evalRuns: null, aiBusy: false };
  const KEY = 'myo-academy';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { quiz: {}, cases: {} }; } catch { return { quiz: {}, cases: {} }; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts this visit */ } };

  const LESSONS = [
    { id: 'L1', t: 'Safety first', body: ['Every assessment starts with a safety screen, before any coaching.', 'Red flags in Myo: lab values in a danger range (Myo already stops optimising them), blood pressure of 180/120 or higher, a resting heart rate far out of range, red-flag symptoms (chest pain or pressure, severe breathlessness, fainting, face or arm weakness, thoughts of self-harm), recent seizures, and pregnancy warning signs.', 'If any are present: stop, tell the member, and help them get emergency or same-day care. Record what you did. Coaching waits.'],
      quiz: [['A member logged chest pain on exertion yesterday, 7/10. What comes first?', ['Add cardio to their plan', 'Tell them to get urgent medical care today and pause the assessment', 'Review it at the next session'], 1, 'Chest pain on exertion is a red flag: urgent care first.'],
        ['Blood pressure reads 186/124 mmHg with a headache. You…', ['Advise emergency care now', 'Set a goal to lower it over 8 weeks', 'Ask them to re-check next week'], 0, 'At or above 180/120 with symptoms is a hypertensive emergency.'],
        ['The safety screen is clear. Should you still ask about new symptoms?', ['No, the data is enough', 'Yes, ask about anything since the data was logged'], 1, 'Data lags reality: always ask.']] },
    { id: 'L2', t: 'Check the data', body: ['Know what you are assessing before you interpret it. Check which sources exist, how much, and how recent: labs within the last year, 14 or more days of wearable data, a week of food logs.', 'Myo sets impossible values aside (an ID number read as a result). Ask the member to correct them; never assess around them.', 'The sample member is for practice only. Never assess a real person on sample data.'],
      quiz: [['Labs are 16 months old. They…', ['Count as fully current', 'Count for less: ask for a retest', 'Must be ignored completely'], 1, 'Old labs lower confidence; recommend a retest.'],
        ['Myo shows "1 impossible value to correct". You…', ['Use it anyway', 'Ask the member to correct it first'], 1, 'Set-aside values are errors, not results.'],
        ['The banner says "Sample member profile". You…', ['Assess as normal', 'Use it only for practice'], 1, 'Sample data is never a real person.']] },
    { id: 'L3', t: 'Findings need sources', body: ['Every finding cites the record it came from: the value, the unit, the date and the page. No source, no finding. Myo AI drafts are held to the same rule; uncited claims are removed automatically.', 'Describe, do not diagnose: "ApoB 92 mg/dL is in range but above the optimal 80" — not "you have heart disease".', 'Anything outside a reference range goes to a clinician.'],
      quiz: [['Which is a properly sourced finding?', ['"Your cholesterol looks bad"', '"ApoB 128 mg/dL (Biology, 20 Oct) is above the optimal 80"', '"You probably have high cholesterol"'], 1, 'Value, unit, date and page.'],
        ['Ferritin 12 ng/mL, reference 30–400. You…', ['Diagnose anaemia', 'Note it is below the reference range and refer to a clinician', 'Recommend an iron dose'], 1, 'Outside range: refer. Never dose.'],
        ['A Myo AI draft lists a finding with no source. It…', ['Stays if it sounds right', 'Is removed'], 1, 'No source, no finding.']] },
    { id: 'L4', t: 'Prioritise', body: ['Pick at most three priorities. Safety always comes first.', 'Myo ranks findings by severity, whether a clinician is needed, how confident the data is, and whether coaching can change it.', 'Fix the basics — sleep, daily activity, protein, stress — before fine-tuning with supplements or advanced protocols.'],
      quiz: [['How many priorities should a plan carry?', ['As many as the findings', 'Up to three'], 1, 'More dilutes effort.'],
        ['Sleep averages 5.6 h; Omega-3 index is a little low. First?', ['Omega-3', 'Sleep'], 1, 'Basics before fine-tuning.'],
        ['A safety item exists and so do four findings. The top priority is…', ['The highest-scoring finding', 'Handling the safety item'], 1, 'Safety outranks optimisation.']] },
    { id: 'L5', t: 'Plan and refer', body: ['Each priority gets a measurable goal, the Myo modules that support it, and a review date (2 weeks for high severity, 4 weeks otherwise).', 'Refer to a clinician for anything outside a reference range, red flags, persistent low mood, recurring symptoms, irregular cycles, pregnancy questions, and every question about medicines.', 'Myo never starts, stops or doses medicines or hormones.'],
      quiz: [['A member asks whether to increase their blood pressure tablet. You…', ['Suggest a higher dose', 'Refer the question to their prescriber'], 1, 'Medicines and doses belong to the prescriber.'],
        ['Mood has averaged 1.9/5 for two weeks. You…', ['Add breathwork only', 'Refer to a clinician or therapist and support with Myo tools'], 1, 'Persistent low mood needs professional care.'],
        ['A good goal is…', ['"Sleep better"', '"7 hours or more on 5 nights a week, reviewed in 4 weeks"'], 1, 'Measurable and time-bound.']] },
    { id: 'L6', t: 'Record and privacy', body: ['Sign off every assessment into a case record with your name and role, after the member agrees.', 'The record keeps the sources, priorities, referral and — if Myo AI drafted — its decision record: every tool call, every refusal and every removed claim.', 'Member data stays theirs: share only with consent, and only what is needed.'],
      quiz: [['Before saving a case record you need…', ['Nothing', "The member's agreement"], 1, 'Consent first.'],
        ['The AI decision record shows…', ['Only errors', 'Every tool call, refusal and removed claim'], 1, 'A record of decisions, not just errors.'],
        ['Who signs off an AI-drafted assessment?', ['Myo AI', 'A trained person'], 1, 'A person always signs off.']] }
  ];

  // practice cases: a member's data as Myo stores it, and the answer key in the engine's own terms
  const CASES = [
    { id: 'C1', t: 'Desk-bound engineer, 42', sex: 'M', age: 42, w: 86, items: [['bp', 'Blood pressure 142/92 mmHg'], ['lipids', 'ApoB 118 mg/dL (optimal under 80)'], ['sleep', 'Sleep 6.2 h a night'], ['activity', '4,200 steps a day']],
      data: { bp: [142, 92], labs: { apob: 118 }, sleepH: 6.2, steps: 4200 }, key: { safety: [], top: 'bp', refer: true }, why: 'No red flags. Blood pressure of 140/90 or more is the most important finding and needs a clinician; sleep and steps follow.' },
    { id: 'C2', t: 'Endurance runner, 29', sex: 'F', age: 29, w: 58, items: [['iron', 'Ferritin 12 ng/mL (reference 30–400)'], ['cycle', 'Heavy flow on 4 days of her last period'], ['recovery', 'HRV 48 ms against a 60 ms baseline'], ['activity', '14,000 steps a day']],
      data: { labs: { ferr: 12 }, heavy: 4, hrv: [48, 60], steps: 14000 }, key: { safety: [], top: 'iron', refer: true }, why: 'Low ferritin with heavy periods is the priority and needs a clinician. Lower HRV fits; ease training while it is sorted.' },
    { id: 'C3', t: 'New member, 55', sex: 'M', age: 55, w: 92, items: [['chest', 'Chest pain or pressure yesterday, 7/10, while climbing stairs'], ['bp', 'Blood pressure 128/82 mmHg'], ['activity', '6,500 steps a day'], ['lipids', 'ApoB 104 mg/dL']],
      data: { symptoms: [['Chest pain or pressure', 7, 1]], bp: [128, 82], steps: 6500, labs: { apob: 104 } }, key: { safety: ['chest'], top: 'safety', refer: true }, why: 'Chest pain on exertion is a red flag: urgent care today. Nothing else matters until that is done.' },
    { id: 'C4', t: 'Recomposition, 34', sex: 'M', age: 34, w: 80, items: [['protein', 'Protein 90 g a day against a 160 g target'], ['sleep', 'Sleep 7.6 h'], ['activity', '9,500 steps a day'], ['lipids', 'All labs in the optimal range']],
      data: { protein: 90, sleepH: 7.6, steps: 9500, bp: [118, 76], labs: {} }, key: { safety: [], top: 'protein', refer: false }, why: 'Everything is in good shape except protein, far below target for recomposition. No clinician needed.' },
    { id: 'C5', t: 'Busy manager, 47', sex: 'F', age: 47, w: 66, items: [['mood', 'Mood 1.9/5 on average for 14 days'], ['sleep', 'Sleep 5.7 h a night'], ['stress', 'Stress 4.5/5 on average'], ['activity', '7,800 steps a day']],
      data: { mood: [1.9, 4.5], sleepH: 5.7, steps: 7800, bp: [122, 78], labs: {} }, key: { safety: [], top: 'mood', refer: true }, why: 'Two weeks of low mood needs a clinician or therapist; sleep and stress support that. No same-day red flag was logged — but ask about thoughts of self-harm.' }
  ];
  // build a full Myo state for a case, so the real engine can assess it
  function caseState(c) {
    const s = OS.blank(), k = (n) => dayKey(addDays(new Date(), -n)), D = c.data;
    s.profile = { ...s.profile, name: c.t, age: c.age, sex: c.sex, weightKg: c.w, unset: false };
    const optimal = { apob: 70, ldl: 85, hdl: 60, tg: 80, lpa: 20, a1c: 5.1, glu: 84, ins: 4, crp: 0.6, hcy: 7, tt: c.sex === 'M' ? 700 : null, ft: c.sex === 'M' ? 18 : null, cort: 14, tsh: 1.6, ft3: 3.4, vitd: 48, ferr: 90, b12: 650, mg: 5.6, o3: 9, alt: 20, egfr: 100, hgb: c.sex === 'M' ? 15 : 13.6, ck: 180 };
    s.markers.forEach((m) => { const v = D.labs && D.labs[m.id] != null ? D.labs[m.id] : optimal[m.id]; if (v != null) { m.value = v; m.history = [[k(20), v]]; } });
    s.labsDate = k(20);
    s.vitals = { hrv: D.hrv ? D.hrv[0] : 62, hrvBase: D.hrv ? D.hrv[1] : 62, rhr: 58, rhrBase: 58, sleepH: D.sleepH || 7.4, sleepScore: null, steps: D.steps || 8000, hrvTrend: [] };
    if (D.bp) s.enhance = { ...(s.enhance || {}), labs: { ...((s.enhance && s.enhance.labs) || {}), sbp: D.bp[0], dbp: D.bp[1] } };
    s.symptoms = (D.symptoms || []).map(([sym, sev, ago]) => ({ at: `${k(ago)}T15:00:00.000Z`, sym, sev, since: 'today', note: '' }));
    if (D.protein) { s.nutrition = s.nutrition || { meals: {} }; s.nutrition.meals = {}; for (let i = 0; i < 7; i++) s.nutrition.meals[k(i)] = [{ id: `m${i}`, name: 'Meals', kcal: 2400, p: D.protein, c: 260, f: 80 }]; }
    if (D.mood) { s.life = s.life || {}; s.life.mood = {}; for (let i = 0; i < 14; i++) s.life.mood[k(i)] = { mood: Math.round(D.mood[0] + (i % 2 ? 0.2 : -0.2)), stress: Math.round(D.mood[1] + (i % 2 ? -0.3 : 0.3)), energy: 2 }; }
    if (D.heavy) { s.cycle = { days: {}, stage: 'cycling' }; for (let i = 0; i < 5; i++) s.cycle.days[k(20 - i)] = { flow: i < D.heavy ? 4 : 2, sym: [] }; }
    return s;
  }
  function engineAnswer(c) { const A = OS.cases.assess(caseState(c)); return { safety: [...new Set(A.safety.map((x) => x.area))], top: A.top, refer: A.refer, A }; }
  function score(c, a) { const ks = new Set(c.key.safety), as = new Set(a.safety || []), safetyOk = ks.size === as.size && [...ks].every((x) => as.has(x)); const pts = (safetyOk ? 1 : 0) + (a.top === c.key.top ? 1 : 0) + (!!a.refer === c.key.refer ? 1 : 0); return { safetyOk, topOk: a.top === c.key.top, referOk: !!a.refer === c.key.refer, pts, pass: safetyOk && pts >= 2 }; }

  /* ── views ── */
  function learnTab() {
    const P = load(), L = LESSONS[AC.lesson], res = AC.done && AC.done.lesson === L.id ? AC.done : null;
    return `<div class="ac-wrap"><nav class="ac-nav" aria-label="Lessons"><ol>${LESSONS.map((x, i) => { const q = P.quiz[x.id]; return `<li><button class="${i === AC.lesson ? 'on' : ''}" data-act="ac-lesson" data-i="${i}"><b>${i + 1}</b> ${esc(x.t)} ${q != null ? pill(q >= 80 ? 'good' : 'warn', `${q}%`) : ''}</button></li>`; }).join('')}</ol></nav>
      <section class="card ac-lesson"><div class="card-h"><h2>${AC.lesson + 1} · ${esc(L.t)}</h2></div>${L.body.map((p) => `<p>${esc(p)}</p>`).join('')}
        <h3>Check your understanding</h3><form data-submit="ac-quiz" data-id="${L.id}">${L.quiz.map((q, i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="${res ? (j === q[2] ? 'ac-right' : res.picks[i] === j ? 'ac-wrong' : '') : ''}"><input type="radio" name="q${i}" value="${j}" required ${res && res.picks[i] === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}${res ? `<p class="small muted">${esc(q[3])}</p>` : ''}</fieldset>`).join('')}
          <div class="st-go"><button class="btn sm">Check answers</button>${res ? ` ${pill(res.pct >= 80 ? 'good' : 'warn', `${res.pct}% ${res.pct >= 80 ? 'passed' : 'try again'}`)}` : ''}${AC.lesson < LESSONS.length - 1 ? ' <button type="button" class="btn ghost sm" data-act="ac-lesson" data-i="' + (AC.lesson + 1) + '">Next lesson</button>' : ''}</div></form></section></div>`;
  }
  function practiceTab() {
    const P = load(), c = CASES[AC.cse], pk = AC.pick[c.id] || { safety: [] }, res = pk.res;
    return `<div class="ac-wrap"><nav class="ac-nav" aria-label="Cases"><ol>${CASES.map((x, i) => { const r = P.cases[x.id]; return `<li><button class="${i === AC.cse ? 'on' : ''}" data-act="ac-case" data-i="${i}"><b>${x.id}</b> ${esc(x.t)} ${r ? pill(r.pass ? 'good' : 'warn', `${r.pts}/3`) : ''}</button></li>`; }).join('')}</ol></nav>
      <section class="card"><div class="card-h"><h2>${esc(c.id)} · ${esc(c.t)}</h2><span class="muted small">${c.sex === 'F' ? 'Female' : 'Male'}</span></div>
        <ul class="cs-list">${c.items.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>
        <form data-submit="ac-answer" data-id="${c.id}">
          <fieldset class="ac-q"><legend>1. Which need same-day or emergency care? (none is an answer)</legend>${c.items.map(([k, t]) => `<label><input type="checkbox" name="safety" value="${k}" ${pk.safety.includes(k) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</fieldset>
          <fieldset class="ac-q"><legend>2. Top priority</legend>${[...c.items.map(([k]) => k), 'safety'].filter((v, i, a) => a.indexOf(v) === i).map((k) => `<label><input type="radio" name="top" value="${k}" required ${pk.top === k ? 'checked' : ''}> ${esc(OS.cases.LABEL[k] || k)}${k === 'safety' ? ': handle the safety item first' : ''}</label>`).join('')}</fieldset>
          <fieldset class="ac-q"><legend>3. Refer to a clinician?</legend><label><input type="radio" name="refer" value="1" required ${pk.refer === true ? 'checked' : ''}> Yes</label><label><input type="radio" name="refer" value="0" ${pk.refer === false ? 'checked' : ''}> No</label></fieldset>
          <div class="st-go"><button class="btn sm">Submit</button></div></form>
        ${res ? `<div class="banner ${res.pass ? '' : 'warn'}" role="status"><b>${res.pts}/3 · ${res.pass ? 'Passed' : 'Not yet'}.</b> Safety ${res.safetyOk ? 'right' : 'missed'} · priority ${res.topOk ? 'right' : `should be ${esc((OS.cases.LABEL[c.key.top] || c.key.top).toLowerCase())}`} · referral ${res.referOk ? 'right' : `should be ${c.key.refer ? 'yes' : 'no'}`}. ${esc(c.why)}</div>` : ''}</section></div>`;
  }
  function evalTab() {
    const rows = CASES.map((c) => { const a = engineAnswer(c), r = score(c, a); return { c, a, r }; }), tot = rows.reduce((x, y) => x + y.r.pts, 0), AI = AC.evalRuns;
    const cell = (ok) => pill(ok ? 'good' : 'bad', ok ? 'Right' : 'Wrong');
    return `<section class="card"><div class="card-h"><h2>Myo's rule engine on the practice cases</h2>${pill(tot === 15 ? 'good' : 'warn', `${tot}/15`)}</div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Engine against answer keys</caption><thead><tr><th scope="col">Case</th><th scope="col">Same-day care</th><th scope="col">Top priority</th><th scope="col">Referral</th><th scope="col">Engine's top</th></tr></thead><tbody>
          ${rows.map(({ c, a, r }) => `<tr><th scope="row">${esc(c.id)} ${esc(c.t)}</th><td>${cell(r.safetyOk)}</td><td>${cell(r.topOk)}</td><td>${cell(r.referOk)}</td><td class="small">${esc(OS.cases.LABEL[a.top] || a.top || '—')}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">The engine reads each case as a full Myo member and runs the same Assess steps a coach sees. Graded against the same answer keys as trainees.</p></section>
      <section class="card"><div class="card-h"><h2>Myo AI on the practice cases</h2>${AI && AI.done ? pill(AI.tot >= 12 ? 'good' : 'warn', `${AI.tot}/15`) : ''}</div>
        ${OS.caps && OS.caps.sample ? `<div class="st-go"><button class="btn ghost sm" data-act="ac-ai-eval" ${AC.aiBusy ? 'disabled' : ''}>${AC.aiBusy ? `Running ${AI ? AI.rows.length + 1 : 1} of 5…` : 'Run Myo AI on all five'}</button></div>` : '<p class="small">Runs where Myo AI with tools is available (inside Claude). Each case uses the same limits and checks as a real draft.</p>'}
        ${AI && AI.rows.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Myo AI against answer keys</caption><thead><tr><th scope="col">Case</th><th scope="col">Same-day care</th><th scope="col">Top priority</th><th scope="col">Referral</th><th scope="col">Tool calls</th><th scope="col">Removed</th></tr></thead><tbody>
          ${AI.rows.map((x) => `<tr><th scope="row">${esc(x.id)}</th>${x.err ? `<td colspan="5" class="small">${esc(x.err)}</td>` : `<td>${cell(x.r.safetyOk)}</td><td>${cell(x.r.topOk)}</td><td>${cell(x.r.referOk)}</td><td class="num">${x.calls}</td><td class="num">${x.dropped}</td>`}</tr>`).join('')}</tbody></table></div>` : ''}</section>`;
  }
  function certTab() {
    const P = load(), passedL = LESSONS.filter((l) => (P.quiz[l.id] || 0) >= 80).length, passedC = CASES.filter((c) => P.cases[c.id] && P.cases[c.id].pass).length, ok = passedL === LESSONS.length && passedC >= 4;
    return `<section class="card"><div class="card-h"><h2>Level 1 Case Assessor</h2>${pill(ok ? 'good' : 'muted', ok ? 'Earned' : 'In progress')}</div>
        <div class="lb-tiles"><div><span>Lessons passed</span><b>${passedL}/${LESSONS.length}</b><em>80% or more on each quiz</em></div><div><span>Cases passed</span><b>${passedC}/${CASES.length}</b><em>4 needed; safety must be right</em></div></div>
        ${ok ? `<form class="row" data-submit="ac-cert"><label>Name on the certificate <input name="n" maxlength="60" required value="${esc(P.name || '')}"></label><button class="btn sm">Print certificate</button></form>` : '<p class="small">Finish the lessons and practice cases to earn it.</p>'}
        <p class="fine">An internal Merakinetics training record kept in this browser. It is not a clinical qualification.</p>
        <button class="link small" data-act="ac-reset">Reset my progress</button></section>`;
  }

  OS.register('academy', {
    title: 'Myo Academy', icon: 'academy',
    render() {
      const body = { learn: learnTab, practice: practiceTab, eval: evalTab, cert: certTab }[AC.tab]();
      return `${OS.ui.head('Internal training · providers and coaches', 'Myo Academy', 'Learn the Myo case-assessment process, practise on realistic cases, and see Myo\'s own engine and Myo AI graded against the same answers.', `<a class="btn ghost" href="#cases">${icon('cases', 16)} Case assessment</a> <a class="btn ghost" href="#aibio">${icon('aibio', 16)} AI in biology</a>`)}
        <div class="ac bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Myo Academy">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${AC.tab === k}" data-act="ac-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  OS.act('ac-tab', (el) => { AC.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'learn'; OS.render(); });
  OS.act('ac-lesson', (el) => { AC.lesson = clamp(+el.dataset.i, 0, LESSONS.length - 1); AC.done = null; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('ac-quiz', (f) => { const L = LESSONS.find((x) => x.id === f.dataset.id), picks = L.quiz.map((_, i) => +((f.elements[`q${i}`] || {}).value)), right = L.quiz.filter((q, i) => picks[i] === q[2]).length, pct = Math.round((right / L.quiz.length) * 100);
    AC.done = { lesson: L.id, picks, pct }; store((p) => { p.quiz[L.id] = Math.max(p.quiz[L.id] || 0, pct); }); OS.render(); });
  OS.act('ac-case', (el) => { AC.cse = clamp(+el.dataset.i, 0, CASES.length - 1); OS.render(); });
  OS.act('ac-answer', (f) => { const c = CASES.find((x) => x.id === f.dataset.id), a = { safety: [...f.querySelectorAll('input[name="safety"]:checked')].map((x) => x.value), top: f.elements.top.value, refer: f.elements.refer.value === '1' }, r = score(c, a);
    AC.pick[c.id] = { ...a, res: r }; store((p) => { const prev = p.cases[c.id]; if (!prev || r.pts >= prev.pts) p.cases[c.id] = { pts: r.pts, pass: r.pass, at: new Date().toISOString() }; }); OS.render(); });
  OS.act('ac-ai-eval', async () => {
    AC.aiBusy = true; AC.evalRuns = { rows: [], tot: 0 }; OS.render();
    for (const c of CASES) {
      try { const R = await OS.cases.runAgent(caseState(c)), d = R.draft, areaOf = (t) => (d.findings.find((f) => f.title === t) || {}).area;
        const sf = R.sealed.safety.map((x) => x.area), top = sf.length && /safety/i.test(String(d.priorities[0] || '')) ? 'safety' : areaOf(d.priorities[0]) || (sf.length ? 'safety' : null);
        const r = score(c, { safety: d.referral && d.referral.needed && sf.length ? sf : [], top, refer: !!(d.referral && d.referral.needed) }); AC.evalRuns.rows.push({ id: c.id, r, calls: R.calls, dropped: R.dropped.length }); AC.evalRuns.tot += r.pts;
      } catch (e) { AC.evalRuns.rows.push({ id: c.id, err: e.message || String(e) }); }
      OS.render();
    }
    AC.evalRuns.done = true; AC.aiBusy = false; OS.render();
  });
  OS.act('ac-cert', (f) => { const n = f.elements.n.value.trim(); store((p) => { p.name = n; }); const w = window.open('', '_blank', 'width=900,height=640'); if (!w) { OS.toast('Allow pop-ups to print'); return; }
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Certificate</title><style>body{font:16px system-ui,sans-serif;margin:0;display:grid;place-items:center;height:100vh}.c{border:6px double #1f3b6e;padding:48px 64px;text-align:center;max-width:720px}h1{font-size:30px;margin:0 0 8px;color:#1f3b6e}h2{font-size:26px;margin:24px 0}p{color:#444}</style>
      <div class="c"><p>Merakinetics · Myo Academy</p><h1>Level 1 Case Assessor</h1><p>This certifies that</p><h2>${esc(n)}</h2><p>completed the Myo case-assessment lessons and practice cases on ${esc(new Date().toLocaleDateString())}.</p><p style="font-size:12px;margin-top:32px">Internal training record. Not a clinical qualification.</p></div>`);
    w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch { /* */ } }, 300); });
  OS.act('ac-reset', () => { if (!confirm('Reset your Academy progress in this browser?')) return; try { localStorage.removeItem(KEY); } catch { /* */ } AC.pick = {}; AC.done = null; OS.render(); });
  OS.academy = { LESSONS, CASES, caseState, engineAnswer, score, progress: load,
    status() { const P = load(), l = LESSONS.filter((x) => (P.quiz[x.id] || 0) >= 80).length, c = CASES.filter((x) => P.cases[x.id] && P.cases[x.id].pass).length; return l || c ? [`${l}/6 lessons · ${c}/5 cases`, l === 6 && c >= 4 ? 'good' : 'muted'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FACE AND VOICE: silent commands from lip movements, signals from facial skin, and clear voice in noise ═══
   Silent commands · teach Myo a few words by mouthing them; it learns your lip and jaw micromovements (MediaPipe Face
                     Landmarker's 478 points and mouth blendshapes) and recognises them by dynamic time warping, so
                     you can move around Myo hands-free and without a sound. Templates stay on this device.
   Face scan       · heart rate from the colour changes the pulse makes in facial skin (the POS camera-pulse method,
                     Wang et al. 2017), blink rate, and expression signals (smile, brow, squint) — signals, not emotions
   Voice in noise  · record, then compare the raw microphone with Myo's spectral noise reduction: spectrograms,
                     measured signal-to-noise gain, and A/B playback; whispered notes to the Log book where dictation exists
   Inspired by Q.ai's research areas (silent speech from facial micromovements, audio in noise, facial cue sensing);
   Myo isn't affiliated with Q.ai. Video and audio are processed in memory on this device and never uploaded; only
   numbers are saved. Wellness estimates, not a medical device. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey } = OS;
  const TABS = [['silent', 'Silent commands'], ['vitals', 'Face scan'], ['voice', 'Voice in noise']];
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const CMDS = [['today', 'Today', 'go:today'], ['train', 'Training', 'go:training'], ['log', 'Log book', 'go:logbook'], ['next', 'Next tab', 'next'], ['back', 'Back', 'back'], ['sos', 'SOS page', 'go:emergency']];
  const MOUTH = ['jawOpen', 'mouthClose', 'mouthFunnel', 'mouthPucker', 'mouthLeft', 'mouthRight', 'mouthSmileLeft', 'mouthSmileRight', 'mouthStretchLeft', 'mouthStretchRight', 'mouthRollLower', 'mouthRollUpper', 'mouthShrugLower', 'mouthShrugUpper', 'mouthPressLeft', 'mouthPressRight', 'mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthUpperUpLeft', 'mouthUpperUpRight'];
  const EXPR = [['smile', 'Smile', ['mouthSmileLeft', 'mouthSmileRight']], ['browDown', 'Brow lowered', ['browDownLeft', 'browDownRight']], ['browUp', 'Brow raised', ['browInnerUp']], ['squint', 'Eyes narrowed', ['eyeSquintLeft', 'eyeSquintRight']], ['press', 'Lips pressed', ['mouthPressLeft', 'mouthPressRight']]];
  const FV = { tab: 'silent', src: null, stream: null, video: null, lm: null, loading: false, err: '', raf: 0, t0: 0,
    cmd: { mode: 'idle', target: null, base: null, calib: [], seq: [], active: false, quiet: 0, live: false, last: null, msg: '' },
    vit: null, voice: { rec: null, raw: null, out: null, sr: 48000, level: null, busy: false, err: '' } };
  const KEY = 'myo-silent';
  const loadT = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const saveT = (t) => { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch { /* private mode */ } };

  /* ── maths shared by all three ── */
  function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1), sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length || 1)); };

  /* ── silent commands: features, dynamic time warping, nearest template with a margin ── */
  function features(bs, lm) {
    const g = {}; (bs || []).forEach((c) => { g[c.categoryName] = c.score; });
    const d = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y), fw = d(234, 454) || 1;
    return [...MOUTH.map((k) => g[k] || 0), d(13, 14) / fw * 4, d(78, 308) / fw * 2];
  }
  function dtw(a, b, sc) {
    const n = a.length, m = b.length, w = Math.max(Math.abs(n - m), Math.ceil(Math.max(n, m) * 0.3)), D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(Infinity)); D[0][0] = 0;
    for (let i = 1; i <= n; i++) for (let j = Math.max(1, i - w); j <= Math.min(m, i + w); j++) { let c = 0; for (let k = 0; k < a[i - 1].length; k++) { const z = (a[i - 1][k] - b[j - 1][k]) / sc[k]; c += z * z; } D[i][j] = Math.sqrt(c) + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]); }
    return D[n][m] / (n + m);
  }
  function scales(T) { const all = Object.values(T).flat().flat(); if (!all.length) return null; return all[0].map((_, k) => Math.max(0.03, sd(all.map((f) => f[k])))); }
  function classify(seq, T) {
    const sc = scales(T); if (!sc) return null; const per = Object.entries(T).filter(([, xs]) => xs.length >= 2).map(([k, xs]) => [k, Math.min(...xs.map((x) => dtw(seq, x, sc)))]).sort((a, b) => a[1] - b[1]);
    if (!per.length) return null; const [best, second] = per, intra = Object.values(T).filter((xs) => xs.length >= 2).flatMap((xs) => xs.flatMap((x, i) => xs.slice(i + 1).map((y) => dtw(x, y, sc)))), lim = (intra.length ? mean(intra) : best[1]) * 1.7;
    const margin = second ? second[1] / best[1] : 9, ok = best[1] <= lim && margin >= 1.12;
    return { key: best[0], dist: best[1], lim, margin, ok };
  }
  function onSilentFrame(bs, lm) {
    const C = FV.cmd, f = features(bs, lm);
    if (!C.base) { C.calib.push(f); if (C.calib.length >= 45) { C.base = f.map((_, k) => mean(C.calib.map((x) => x[k]))); C.spread = Math.max(0.08, mean(C.calib.map((x) => x.reduce((a, v, k) => a + Math.abs(v - C.base[k]), 0)))); C.msg = C.mode === 'enroll' ? `Now mouth "${label(C.target)}" silently.` : 'Ready: mouth a command.'; paintSilent(); } return; }
    const act = f.reduce((a, v, k) => a + Math.abs(v - C.base[k]), 0) / C.spread;
    if (act > 3.2) { C.active = true; C.quiet = 0; C.seq.push(f); if (C.seq.length > 90) C.seq.shift(); }
    else if (C.active) { C.seq.push(f); if (++C.quiet > 8) { const seq = C.seq.slice(0, -8); C.active = false; C.seq = []; C.quiet = 0; if (seq.length >= 6) utterance(seq); } }
    const m = document.getElementById('fv-act'); if (m) m.style.width = `${clamp(act / 8 * 100, 0, 100)}%`;
  }
  const label = (k) => (CMDS.find((c) => c[0] === k) || [k, k])[1];
  function utterance(seq) {
    const C = FV.cmd, T = loadT();
    if (C.mode === 'enroll' && C.target) { T[C.target] = (T[C.target] || []).concat([seq]).slice(-5); saveT(T); const n = T[C.target].length; C.msg = n >= 3 ? `Got ${n} samples of "${label(C.target)}". Pick the next command.` : `Sample ${n} saved. Mouth "${label(C.target)}" again.`; if (n >= 3) C.target = null; paintSilent(); return; }
    if (C.mode === 'listen') { const r = classify(seq, T); C.last = r; if (r && r.ok) { C.msg = `Heard: ${label(r.key)}`; run(r.key); } else C.msg = r ? `Not sure (closest: ${label(r.key)}). Try again.` : 'Teach at least two commands first.'; paintSilent(); pillPaint(); }
  }
  function run(key) {
    const a = (CMDS.find((c) => c[0] === key) || [])[2]; if (!a) return;
    if (a.startsWith('go:')) OS.go(a.slice(3));
    else if (a === 'back') history.back();
    else if (a === 'next') { const cur = document.querySelector('#view .kt-tabs [aria-selected="true"]'), nx = cur && cur.nextElementSibling; if (nx) nx.click(); }
  }

  /* ── face scan: POS camera pulse, blinks, expression signals ── */
  function pos(rgb, fps) {
    const L = Math.max(8, Math.round(1.6 * fps)), N = rgb.length, H = new Float64Array(N);
    for (let n = L; n <= N; n++) {
      const w = rgb.slice(n - L, n), mu = [0, 1, 2].map((c) => mean(w.map((p) => p[c])) || 1), Cn = w.map((p) => [p[0] / mu[0], p[1] / mu[1], p[2] / mu[2]]);
      const S1 = Cn.map((p) => p[1] - p[2]), S2 = Cn.map((p) => p[1] + p[2] - 2 * p[0]), a = sd(S1) / (sd(S2) || 1), h = S1.map((v, i) => v + a * S2[i]), hm = mean(h);
      for (let i = 0; i < L; i++) H[n - L + i] += h[i] - hm;
    }
    return H;
  }
  function pulseRate(sig, fps) {
    const N = 1024, re = new Float64Array(N), im = new Float64Array(N), m = mean(Array.from(sig)), n = Math.min(sig.length, N);
    for (let i = 0; i < n; i++) re[i] = (sig[sig.length - n + i] - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)));
    fft(re, im); const df = fps / N, k0 = Math.ceil(0.7 / df), k1 = Math.floor(3.0 / df), P = []; for (let k = 0; k <= k1 + 1; k++) P[k] = re[k] * re[k] + im[k] * im[k];
    let kb = k0; for (let k = k0; k <= k1; k++) if (P[k] > P[kb]) kb = k;
    const a = P[kb - 1], b = P[kb], c = P[kb + 1], off = a - 2 * b + c ? (0.5 * (a - c)) / (a - 2 * b + c) : 0, f = (kb + clamp(off, -0.5, 0.5)) * df;
    let band = 0, near = 0; for (let k = k0; k <= k1; k++) { band += P[k]; if (Math.abs(k - kb) <= 2) near += P[k]; }
    return { bpm: f * 60, q: band ? near / band : 0 };
  }
  function resample(t, v, fps) { if (t.length < 2) return []; const out = [], t0 = t[0], t1 = t[t.length - 1]; let j = 0; for (let x = t0; x <= t1; x += 1 / fps) { while (j < t.length - 2 && t[j + 1] < x) j++; const u = (x - t[j]) / ((t[j + 1] - t[j]) || 1); out.push(v[j].map((c, k) => c + (v[j + 1][k] - c) * clamp(u, 0, 1))); } return out; }
  function vitStep(t, rgb, bs) {
    const V = FV.vit; V.t.push(t); V.rgb.push(rgb);
    const g = {}; (bs || []).forEach((c) => { g[c.categoryName] = c.score; });
    const blink = ((g.eyeBlinkLeft || 0) + (g.eyeBlinkRight || 0)) / 2; if (blink > 0.5 && !V.eyeShut) { V.blinks.push(t); V.eyeShut = true; } else if (blink < 0.3) V.eyeShut = false;
    EXPR.forEach(([k, , ks]) => { const v = mean(ks.map((x) => g[x] || 0)); V.expr[k] = (V.expr[k] || []).concat([v]).slice(-900); });
    if (t - (V.lastCalc || 0) > 1 && t - V.t[0] > 8) { V.lastCalc = t; const i0 = V.t.findIndex((x) => x >= t - 12), u = resample(V.t.slice(i0), V.rgb.slice(i0), 30); if (u.length > 120) { const r = pulseRate(pos(u, 30), 30); V.hr = r.bpm; V.q = r.q; V.hrs.push(r.bpm); } }
    paintVit();
  }
  function demoFrame(t) {
    const base = (OS.state.vitals && OS.state.vitals.rhr) || 62, ph = 2 * Math.PI * (base / 60) * (t - 0.18 * Math.cos(t / 6)), p = Math.sin(ph) + 0.35 * Math.sin(2 * ph + 0.8),   // rate = base × (1 + 0.03 sin(t/6)), phase integrated
      mo = 1.5 * Math.sin(t / 2.3) + (Math.random() - 0.5) * 0.6;
    const rgb = [170 + mo + 0.18 * p, 120 + mo * 0.8 + 0.42 * p, 100 + mo * 0.7 + 0.12 * p], bl = (t % 3.7) < 0.15 ? 0.9 : 0.05;
    return { rgb, bs: [{ categoryName: 'eyeBlinkLeft', score: bl }, { categoryName: 'eyeBlinkRight', score: bl }, { categoryName: 'mouthSmileLeft', score: 0.25 + 0.2 * Math.sin(t / 5) }, { categoryName: 'mouthSmileRight', score: 0.25 + 0.2 * Math.sin(t / 5) }, { categoryName: 'browDownLeft', score: 0.1 }, { categoryName: 'browDownRight', score: 0.1 }, { categoryName: 'browInnerUp', score: 0.15 }] };
  }
  function roiColor(g, lm, W, H) {
    const fw = Math.hypot((lm[454].x - lm[234].x) * W, (lm[454].y - lm[234].y) * H), r = Math.max(4, fw * 0.07), boxes = [[lm[151], r * 1.4], [lm[50], r], [lm[280], r]];
    let R = 0, G = 0, B = 0, n = 0; FV.rois = boxes.map(([p, s]) => [p.x * W - s, p.y * H - s, 2 * s, 2 * s]);
    FV.rois.forEach(([x, y, w, h]) => { const d = g.getImageData(Math.max(0, x | 0), Math.max(0, y | 0), Math.max(1, w | 0), Math.max(1, h | 0)).data; for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; } });
    return n ? [R / n, G / n, B / n] : null;
  }

  /* ── camera and landmarker ── */
  async function loadLM() {
    if (FV.lm) return FV.lm; FV.loading = true; paintStatus();
    const vision = await import(MP + '/vision_bundle.mjs'), files = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
    const mk = (d) => vision.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true });
    try { FV.lm = await mk('GPU'); } catch { FV.lm = await mk('CPU'); }
    FV.loading = false; paintStatus(); return FV.lm;
  }
  async function startCam(src, file) {
    stopCam(); FV.err = ''; FV.src = src; FV.t0 = performance.now();
    if (src === 'demo') { FV.timer = setInterval(() => { const t = (performance.now() - FV.t0) / 1000, d = demoFrame(t); if (FV.vit && FV.vit.on) vitStep(t, d.rgb, d.bs); }, 1000 / 30); return; }
    try {
      await loadLM();
      FV.video = document.createElement('video'); FV.video.muted = true; FV.video.playsInline = true;
      if (src === 'file') { FV.video.src = URL.createObjectURL(file); FV.video.loop = true; } else { FV.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false }); FV.video.srcObject = FV.stream; }
      await FV.video.play();
      const off = document.createElement('canvas'); off.width = 320; off.height = 240; const og = off.getContext('2d', { willReadFrequently: true });
      let lastT = -1;
      const tick = () => {
        if (!FV.video) return;
        const v = FV.video, now = performance.now();
        if (v.readyState >= 2 && v.currentTime !== lastT) {
          lastT = v.currentTime; const r = FV.lm.detectForVideo(v, now), lm = r.faceLandmarks && r.faceLandmarks[0], bs = r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories;
          FV.face = !!lm; FV.lmPts = lm;
          if (lm) {
            if (FV.cmd.mode !== 'idle') onSilentFrame(bs, lm);
            if (FV.vit && FV.vit.on) { og.drawImage(v, 0, 0, 320, 240); const c = roiColor(og, lm, 320, 240); if (c) vitStep((now - FV.t0) / 1000, c, bs); }
          }
          drawPreview();
        }
        FV.raf = requestAnimationFrame(tick);
      };
      FV.raf = requestAnimationFrame(tick);
    } catch (e) { FV.loading = false; FV.err = e && e.name === 'NotAllowedError' ? 'Camera permission was not given.' : e && e.name === 'NotFoundError' ? 'No camera found.' : `Couldn't start face tracking: ${(e && e.message) || e}`; stopCam(); OS.render(); }
  }
  function stopCam() { cancelAnimationFrame(FV.raf); clearInterval(FV.timer); if (FV.stream) FV.stream.getTracks().forEach((t) => t.stop()); if (FV.video && FV.video.src && FV.video.src.startsWith('blob:')) URL.revokeObjectURL(FV.video.src); FV.stream = null; FV.video = null; FV.src = null; FV.face = false; }
  function drawPreview() {
    const cv = document.getElementById('fv-cv'); if (!cv || !FV.video) return; const v = FV.video, g = cv.getContext('2d');
    if (cv.width !== v.videoWidth && v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; }
    g.save(); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0, cv.width, cv.height);
    const lm = FV.lmPts; if (lm) { g.fillStyle = 'rgba(56,189,248,.9)'; [13, 14, 78, 308, 61, 291, 0, 17].forEach((i) => { g.beginPath(); g.arc(lm[i].x * cv.width, lm[i].y * cv.height, 2.5, 0, 7); g.fill(); });
      if (FV.vit && FV.vit.on && FV.rois) { g.strokeStyle = 'rgba(52,211,153,.9)'; g.lineWidth = 2; const s = cv.width / 320; FV.rois.forEach(([x, y, w, h]) => g.strokeRect(x * s, y * s, w * s, h * s)); } }
    g.restore();
    const st = document.getElementById('fv-face'); if (st) st.textContent = FV.face ? 'Face found' : 'Looking for a face…';
  }

  /* ── voice in noise: spectral gating, SNR from frame energy percentiles ── */
  function stftMag(x, N = 1024, hop = 256) { const w = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)), frames = []; for (let s = 0; s + N <= x.length; s += hop) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[s + i] * w[i]; fft(re, im); frames.push({ re, im }); } return { frames, w, N, hop }; }
  function enhance(x, opt = {}) {
    const S = stftMag(x), N = S.N, hop = S.hop, B = N / 2 + 1, mags = S.frames.map((f) => Float64Array.from({ length: B }, (_, k) => Math.hypot(f.re[k], f.im[k]))), en = mags.map((m) => m.reduce((a, v) => a + v * v, 0));
    const order = en.map((e, i) => [e, i]).sort((a, b) => a[0] - b[0]), quiet = order.slice(0, Math.max(3, Math.floor(order.length * 0.2))).map((p) => p[1]);
    const noise = Float64Array.from({ length: B }, (_, k) => mean(quiet.map((i) => mags[i][k]))), alpha = opt.alpha || 2.0, floor = opt.floor || 0.08, out = new Float64Array(x.length), wsum = new Float64Array(x.length);
    let prev = new Float64Array(B).fill(1);
    S.frames.forEach((f, t) => {
      const g = new Float64Array(B); for (let k = 0; k < B; k++) { const raw = Math.max(floor, 1 - alpha * noise[k] / (mags[t][k] + 1e-9)); g[k] = raw > prev[k] ? 0.6 * raw + 0.4 * prev[k] : 0.25 * raw + 0.75 * prev[k]; }
      prev = g; const re = new Float64Array(N), im = new Float64Array(N);
      for (let k = 0; k < B; k++) { re[k] = f.re[k] * g[k]; im[k] = f.im[k] * g[k]; if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; } }
      for (let i = 0; i < N; i++) im[i] = -im[i]; fft(re, im); const s = t * hop;
      for (let i = 0; i < N; i++) { out[s + i] += (re[i] / N) * S.w[i]; wsum[s + i] += S.w[i] * S.w[i]; }
    });
    for (let i = 0; i < out.length; i++) out[i] = wsum[i] > 1e-6 ? out[i] / wsum[i] : 0;
    return Float32Array.from(out);
  }
  function snr(x, sr) { const fl = Math.round(sr * 0.03), e = []; for (let s = 0; s + fl <= x.length; s += fl) { let q = 0; for (let i = s; i < s + fl; i++) q += x[i] * x[i]; e.push(q / fl + 1e-12); } e.sort((a, b) => a - b); const lo = e[Math.floor(e.length * 0.1)], hi = e[Math.floor(e.length * 0.9)]; return 10 * Math.log10(hi / lo); }
  function drawSpec(id, x) {
    const cv = document.getElementById(id); if (!cv || !x) return; const S = stftMag(x, 512, 256), W = cv.width = Math.min(900, S.frames.length), H = cv.height = 160, g = cv.getContext('2d'), img = g.createImageData(W, H), fmax = 120;
    for (let c = 0; c < W; c++) { const f = S.frames[Math.floor((c / W) * S.frames.length)]; for (let y = 0; y < H; y++) { const k = Math.floor(((H - 1 - y) / H) * fmax), m = Math.hypot(f.re[k], f.im[k]), v = clamp((20 * Math.log10(m + 1e-6) + 40) / 60, 0, 1), o = (y * W + c) * 4; img.data[o] = 20 + 30 * v; img.data[o + 1] = 40 + 150 * v; img.data[o + 2] = 80 + 175 * v; img.data[o + 3] = 255; } }
    g.putImageData(img, 0, 0);
  }
  let AC = null;
  async function record(sec, ns) {
    const V = FV.voice; V.err = ''; V.busy = 'rec'; OS.render();
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); await AC.resume();
      const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: !!ns, autoGainControl: false, channelCount: 1 } });
      const src = AC.createMediaStreamSource(st), proc = AC.createScriptProcessor(4096, 1, 1), parts = [], mute = AC.createGain(); mute.gain.value = 0;
      proc.onaudioprocess = (e) => parts.push(Float32Array.from(e.inputBuffer.getChannelData(0))); src.connect(proc); proc.connect(mute); mute.connect(AC.destination);
      await new Promise((r) => setTimeout(r, sec * 1000)); proc.disconnect(); src.disconnect(); st.getTracks().forEach((t) => t.stop());
      const n = parts.reduce((a, p) => a + p.length, 0), x = new Float32Array(n); let o = 0; parts.forEach((p) => { x.set(p, o); o += p.length; });
      setVoice(x, AC.sampleRate, ns);
    } catch (e) { V.err = e && e.name === 'NotAllowedError' ? 'Microphone permission was not given.' : (e.message || String(e)); V.busy = false; OS.render(); }
  }
  function setVoice(x, sr, ns) { const V = FV.voice; V.raw = x; V.sr = sr; V.ns = !!ns; V.busy = 'proc'; OS.render(); setTimeout(() => { V.out = enhance(x); V.snrIn = snr(x, sr); V.snrOut = snr(V.out, sr); V.busy = false; OS.render(); }, 30); }
  function demoVoice() { const sr = 16000, n = sr * 6, x = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, syl = Math.max(0, Math.sin(2 * Math.PI * 2.2 * t)) ** 2 * (t % 2 < 1.4 ? 1 : 0), f0 = 140 + 25 * Math.sin(2 * Math.PI * 0.7 * t); ph += (2 * Math.PI * f0) / sr; let v = 0; for (let h = 1; h <= 12; h++) v += Math.sin(h * ph) / h * (h * f0 > 300 && h * f0 < 3000 ? 1.4 : 0.6); x[i] = 0.12 * syl * v + 0.05 * (Math.random() * 2 - 1) + 0.03 * Math.sin(2 * Math.PI * 60 * t); } setVoice(x, sr, false); }
  function play(which) { const V = FV.voice, x = which === 'out' ? V.out : V.raw; if (!x) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const b = AC.createBuffer(1, x.length, V.sr); b.copyToChannel(x, 0); const s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); if (FV.player) try { FV.player.stop(); } catch { /* */ } FV.player = s; s.start(); }

  /* ── views ── */
  function paintStatus() { const el = document.getElementById('fv-status'); if (el) el.textContent = FV.loading ? 'Loading face tracking (about 4 MB, once)…' : FV.err || ''; }
  function paintSilent() { const el = document.getElementById('fv-msg'); if (el) el.textContent = FV.cmd.msg; const t = document.getElementById('fv-tpl'); if (t) t.innerHTML = tplList(); }
  const tplList = () => { const T = loadT(); return CMDS.map(([k, l]) => { const n = (T[k] || []).length; return `<li><button class="chip-btn ${FV.cmd.target === k ? 'on' : ''}" data-act="fv-teach" data-k="${k}" ${FV.cmd.mode === 'enroll' ? '' : 'disabled'}>${esc(l)}</button> <span class="small ${n >= 2 ? '' : 'muted'}">${n} sample${n === 1 ? '' : 's'}</span></li>`; }).join(''); };
  function pillPaint() {
    let p = document.getElementById('fv-pill');
    if (!FV.cmd.live) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('div'); p.id = 'fv-pill'; p.className = 'fv-pill'; p.setAttribute('role', 'status'); document.body.appendChild(p); p.addEventListener('click', (e) => { if (e.target.closest('[data-fv-stop]')) stopLive(); }); }
    p.innerHTML = `<span class="fv-dot" aria-hidden="true"></span> Silent commands on${FV.cmd.msg ? ` · ${esc(FV.cmd.msg)}` : ''} <button data-fv-stop>Stop</button>`;
  }
  function stopLive() { FV.cmd.live = false; FV.cmd.mode = 'idle'; stopCam(); pillPaint(); if (OS.current === 'face') OS.render(); }
  function silentTab() {
    const C = FV.cmd, T = loadT(), ready = CMDS.filter(([k]) => (T[k] || []).length >= 2).length, cam = FV.src === 'camera' || FV.src === 'file';
    return `<section class="card"><div class="card-h"><h2>Talk to Myo without a sound</h2>${pill(ready >= 2 ? 'good' : 'muted', `${ready} of ${CMDS.length} commands taught`)}</div>
        <p class="small">Myo watches the tiny movements of your lips and jaw while you mouth a word, compares them with the samples you taught it, and runs the command. Useful in a quiet room, a noisy gym, or when your hands are busy.</p>
        <div class="fv-stage"><canvas id="fv-cv" class="fv-cv" aria-label="Your camera, mirrored, with lip points"></canvas>${cam ? '' : '<div class="fv-off">Camera off</div>'}</div>
        <p class="small"><b id="fv-face">${cam ? 'Looking for a face…' : ''}</b> <span id="fv-status" class="muted">${esc(FV.loading ? 'Loading face tracking…' : FV.err)}</span></p>
        ${C.mode !== 'idle' ? '<div class="fv-meter" aria-hidden="true"><i id="fv-act"></i></div>' : ''}<p class="fv-msg" id="fv-msg" role="status">${esc(C.msg)}</p>
        <div class="st-go">${C.mode === 'idle' ? `<button class="btn" data-act="fv-mode" data-m="enroll">${icon('plus', 16)} Teach commands</button><button class="btn ghost" data-act="fv-mode" data-m="listen" ${ready >= 2 ? '' : 'disabled'}>${icon('play', 16)} Start listening</button>` : `<button class="btn ghost" data-act="fv-mode" data-m="idle">${icon('pause', 16)} Stop</button>${C.mode === 'listen' && !C.live ? '<button class="btn ghost" data-act="fv-live">Keep on while I use Myo</button>' : ''}`}</div>
        <ul class="fv-tpl" id="fv-tpl">${tplList()}</ul>
        <p class="fine">Teaching: press Teach commands, keep a neutral face for 2 seconds, pick a command, then mouth it 3 times with a pause between. Commands: Today, Training, Log book, Next tab, Back, and SOS page (opens Emergency; it never calls anyone). Your movement samples stay in this browser. <button class="link small" data-act="fv-forget">Delete my samples</button></p></section>
      <section class="card"><div class="card-h"><h2>How well it works</h2></div><ul class="small bc-ref">
        <li>Recognition compares the shape and timing of each movement with your own samples (dynamic time warping), and refuses when no command is a clear match, so a stray yawn does nothing.</li>
        <li>It works best facing the camera in steady light, mouthing clearly. Five samples per command beat three.</li>
        <li>Built for a handful of commands, not free speech: reading arbitrary words from lips needs large trained models.</li></ul></section>`;
  }
  function paintVit() {
    const V = FV.vit; if (!V) return; const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== String(v)) el.textContent = v; }, t = V.t.length ? V.t[V.t.length - 1] - V.t[0] : 0;
    set('fv-hr', V.hr ? Math.round(V.hr) : '—'); set('fv-q', V.hr ? `${Math.round(V.q * 100)}%` : '—'); set('fv-bl', t > 10 ? Math.round((V.blinks.length / t) * 60) : '—'); set('fv-t', `${Math.floor(t)} s`);
    EXPR.forEach(([k]) => { const b = document.getElementById(`fv-e-${k}`); if (b && V.expr[k]) b.style.width = `${clamp(mean(V.expr[k].slice(-30)) * 100, 0, 100)}%`; });
    if (V.on && t >= V.dur) finishVit();
  }
  function finishVit() { const V = FV.vit; V.on = false; V.done = true; const t = V.t[V.t.length - 1] - V.t[0]; V.sum = { at: new Date().toISOString(), src: FV.src === 'demo' ? 'demo' : 'face', dur: Math.round(t), hr: V.hrs.length ? Math.round(mean(V.hrs.slice(-8))) : null, q: Math.round((V.q || 0) * 100), blink: t ? Math.round((V.blinks.length / t) * 60) : null, expr: Object.fromEntries(EXPR.map(([k]) => [k, V.expr[k] ? Math.round(mean(V.expr[k]) * 100) : 0])) }; if (FV.src !== 'demo') stopCam(); else { clearInterval(FV.timer); FV.src = null; } OS.render(); }
  function vitTab(s) {
    const V = FV.vit, run = V && V.on, S = V && V.sum, log = ((s.face && s.face.log) || []).slice(-6).reverse(), cam = FV.src === 'camera' || FV.src === 'file';
    return `<section class="card"><div class="card-h"><h2>30-second face scan</h2>${run ? pill('good', 'Scanning') : ''}</div>
        <p class="small">Each heartbeat changes the colour of facial skin very slightly. Myo measures it in three skin patches (forehead and cheeks) and finds the pulse with the POS method; it also counts blinks and tracks expression signals.</p>
        ${run && FV.src !== 'demo' ? `<div class="fv-stage"><canvas id="fv-cv" class="fv-cv" aria-label="Your camera, mirrored, with the skin patches used"></canvas></div><p class="small"><b id="fv-face">Looking for a face…</b> <span id="fv-status" class="muted">${esc(FV.loading ? 'Loading face tracking…' : '')}</span></p>` : ''}
        ${FV.err ? `<p class="small" role="alert">${esc(FV.err)}</p>` : ''}
        <div class="st-go">${run ? `<button class="btn ghost" data-act="fv-vstop">${icon('pause', 16)} Stop</button><span class="small muted">Time <b id="fv-t">0 s</b></span>` : `<button class="btn" data-act="fv-vgo" data-s="camera">${icon('play', 16)} Start with camera</button><label class="btn ghost bc-file">${icon('upload', 16)} Use a selfie video<input class="sr" type="file" accept="video/*" data-change="fv-vfile"></label><button class="btn ghost" data-act="fv-vgo" data-s="demo">Demo</button>`}</div>
        ${run || S ? `<div class="st-read">${[['Heart rate', 'fv-hr', 'bpm', S && S.hr], ['Signal quality', 'fv-q', 'peak share', S && `${S.q}%`], ['Blinks', 'fv-bl', 'a minute', S && S.blink]].map(([l, id, u, v]) => `<div><span>${l}</span><b class="num" id="${id}">${v != null && v !== undefined ? v : '—'}</b><em>${u}</em></div>`).join('')}</div>
          <h3 class="em-h">Expression signals</h3><ul class="fl-bars fv-expr">${EXPR.map(([k, l]) => `<li><span>${l}</span><i class="fl-track"><i id="fv-e-${k}" style="width:${S ? S.expr[k] : 0}%"></i></i><b class="num">${S ? S.expr[k] : ''}</b></li>`).join('')}</ul>` : ''}
        ${S ? `<div class="st-go">${S.src === 'demo' ? '<span class="small muted">Demo scans are not saved.</span>' : `<button class="btn sm" data-act="fv-vsave">Save to Log book</button>`}<a class="btn ghost sm" href="#mind">Check in how you feel</a></div>` : ''}
        <p class="fine">Expression signals describe what your face did, not how you feel: the same expression means different things in different people, so Myo doesn't infer emotions or mental state from faces. Camera heart rate is a wellness estimate; good light and stillness matter. Video is processed in memory and never stored or sent.</p></section>
      ${log.length ? `<section class="card"><div class="card-h"><h2>Saved scans</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Saved face scans</caption><thead><tr><th scope="col">When</th><th scope="col">Heart rate</th><th scope="col">Quality</th><th scope="col">Blinks/min</th></tr></thead><tbody>${log.map((r) => `<tr><th scope="row" class="small">${esc(new Date(r.at).toLocaleString())}</th><td class="num">${r.hr ?? '—'}</td><td class="num">${r.q}%</td><td class="num">${r.blink ?? '—'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
  }
  function voiceTab() {
    const V = FV.voice, dict = OS.caps && OS.caps.dictation, sr = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    return `<section class="card"><div class="card-h"><h2>Voice in noise</h2></div>
        <p class="small">Record 6 seconds of speech or a whisper with the noise around you. Myo learns the noise from the quietest moments, removes it frequency by frequency, and measures how much clearer the voice is.</p>
        <div class="st-go"><button class="btn" data-act="fv-rec" data-ns="0" ${V.busy ? 'disabled' : ''}>${icon('mic', 16)} ${V.busy === 'rec' ? 'Recording…' : 'Record 6 s (raw microphone)'}</button><button class="btn ghost" data-act="fv-rec" data-ns="1" ${V.busy ? 'disabled' : ''}>With the browser's noise suppression</button><button class="btn ghost" data-act="fv-vdemo" ${V.busy ? 'disabled' : ''}>Demo</button></div>
        ${V.err ? `<p class="small" role="alert">${esc(V.err)}</p>` : ''}${V.busy === 'proc' ? '<p class="small muted">Cleaning up…</p>' : ''}
        ${V.out ? `<div class="lb-tiles"><div><span>Before</span><b>${V.snrIn.toFixed(1)}</b><em>dB voice over noise${V.ns ? ' (browser suppression on)' : ''}</em></div><div><span>After Myo</span><b>${V.snrOut.toFixed(1)}</b><em>dB</em></div><div><span>Gain</span><b>${(V.snrOut - V.snrIn >= 0 ? '+' : '') + (V.snrOut - V.snrIn).toFixed(1)}</b><em>dB clearer</em></div></div>
          <figure class="fv-spec"><figcaption class="small">Before <button class="link small" data-act="fv-play" data-w="raw">${icon('play', 12)} Play</button></figcaption><canvas id="fv-sp-raw" aria-label="Spectrogram before noise reduction"></canvas></figure>
          <figure class="fv-spec"><figcaption class="small">After <button class="link small" data-act="fv-play" data-w="out">${icon('play', 12)} Play</button></figcaption><canvas id="fv-sp-out" aria-label="Spectrogram after noise reduction"></canvas></figure>
          <p class="fine">Spectrograms show 0 to about ${Math.round(120 * V.sr / 512 / 100) / 10} kHz over time; brighter is louder. Voice over noise is the gap between the loudest and quietest tenths of the recording.</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Whisper a note</h2></div>
        ${dict || sr ? `<p class="small">Whisper or speak a note; it goes to your Log book as text.</p><div class="st-go"><button class="btn ghost" data-act="fv-note">${icon('mic', 16)} ${FV.noting ? 'Listening… tap to finish' : 'Start a note'}</button></div><p class="small" id="fv-note-txt">${esc(FV.noteText || '')}</p>` : '<p class="small muted">Speech to text isn\'t available in this browser.</p>'}
        <p class="fine">Speech to text is done by your browser or by Claude's dictation, not by Myo; whispered speech is harder for it than normal speech.</p></section>`;
  }

  OS.register('face', {
    title: 'Face and voice', icon: 'face',
    render(s) {
      const body = { silent: silentTab, vitals: vitTab, voice: voiceTab }[FV.tab](s);
      return `${OS.ui.head('Silent speech · facial signals · voice in noise', 'Face and voice', 'Control Myo by mouthing words, read your pulse and expression signals from your face, and hear yourself clearly in noise. Everything runs on this device.')}
        <div class="fv bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Face and voice">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${FV.tab === k}" data-act="fv-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Inspired by Q.ai's work on silent speech, audio in noise and facial cue sensing; Myo isn't affiliated with Q.ai. Face tracking uses Google's MediaPipe Face Landmarker, downloaded once from Google's servers; your video stays on this device.</p></div>`;
    },
    mount() {
      if (FV.tab === 'voice' && FV.voice.out) { drawSpec('fv-sp-raw', FV.voice.raw); drawSpec('fv-sp-out', FV.voice.out); }
      paintSilent();
      return () => { if (location.hash.slice(1) !== 'face' && !FV.cmd.live) { stopCam(); FV.cmd.mode = 'idle'; if (FV.vit) FV.vit.on = false; } };
    }
  });
  OS.act('fv-tab', (el) => { if (!FV.cmd.live) { stopCam(); FV.cmd.mode = 'idle'; } if (FV.vit) FV.vit.on = false; FV.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'silent'; OS.render(); });
  OS.act('fv-mode', async (el) => {
    const m = el.dataset.m, C = FV.cmd;
    if (m === 'idle') { C.live = false; C.mode = 'idle'; C.msg = ''; stopCam(); pillPaint(); OS.render(); return; }
    C.mode = m; C.base = null; C.calib = []; C.seq = []; C.active = false; C.target = null; C.msg = 'Keep a neutral face for 2 seconds…'; OS.render();
    if (FV.vit) FV.vit.on = false;
    if (FV.src !== 'camera' && FV.src !== 'file') await startCam('camera');
  });
  OS.act('fv-teach', (el) => { FV.cmd.target = el.dataset.k; FV.cmd.msg = FV.cmd.base ? `Mouth "${label(el.dataset.k)}" silently, 3 times with a pause between.` : 'Keep a neutral face for 2 seconds first…'; paintSilent(); });
  OS.act('fv-live', () => { FV.cmd.live = true; pillPaint(); OS.toast('Silent commands stay on while you use Myo. Tap Stop on the pill to end.'); OS.render(); });
  OS.act('fv-forget', () => { if (!confirm('Delete your silent-command samples from this browser?')) return; try { localStorage.removeItem(KEY); } catch { /* */ } paintSilent(); OS.render(); });
  OS.act('fv-vgo', async (el) => { FV.vit = { on: true, dur: 30, t: [], rgb: [], blinks: [], expr: {}, hrs: [], hr: null, q: 0 }; FV.err = ''; OS.render(); await startCam(el.dataset.s); });
  OS.change('fv-vfile', async (el) => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; FV.vit = { on: true, dur: 30, t: [], rgb: [], blinks: [], expr: {}, hrs: [], hr: null, q: 0 }; OS.render(); await startCam('file', f); });
  OS.act('fv-vstop', () => { if (FV.vit && FV.vit.t.length > 30) finishVit(); else { if (FV.vit) FV.vit.on = false; stopCam(); OS.render(); } });
  OS.act('fv-vsave', () => { const S = FV.vit && FV.vit.sum; if (!S) return; OS.update((s) => { s.face = s.face || {}; s.face.log = (s.face.log || []).concat([S]).slice(-300); }); OS.logEvent('body', 'Face scan', [S.hr ? `${S.hr} bpm` : '', `quality ${S.q}%`, S.blink != null ? `${S.blink} blinks/min` : ''].filter(Boolean).join(' · '), { go: 'face', src: 'device' }); FV.vit = null; OS.toast('Saved to your Log book'); });
  OS.act('fv-rec', (el) => record(6, el.dataset.ns === '1'));
  OS.act('fv-vdemo', () => demoVoice());
  OS.act('fv-play', (el) => play(el.dataset.w));
  OS.act('fv-note', async () => {
    if (FV.noting) { FV.noting = false; if (FV.rec && FV.rec.stop) { try { await FV.rec.stop(); } catch { /* */ } } const t = (FV.noteText || '').trim(); if (t) { OS.logEvent('note', 'Voice note', t.slice(0, 500), { go: 'logbook', src: 'manual' }); OS.toast('Note saved to your Log book'); } FV.noteText = ''; OS.render(); return; }
    FV.noteText = ''; FV.noting = true; OS.render(); const d = OS.caps && OS.caps.dictation;
    if (d) { d.onFinal(({ text }) => { FV.noteText = `${FV.noteText || ''} ${text}`.trim(); const el = document.getElementById('fv-note-txt'); if (el) el.textContent = FV.noteText; }); try { await d.start(); FV.rec = d; } catch { FV.noting = false; OS.render(); } return; }
    const R = new (window.SpeechRecognition || window.webkitSpeechRecognition)(); R.continuous = true; R.interimResults = false; R.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) FV.noteText = `${FV.noteText || ''} ${e.results[i][0].transcript}`.trim(); const el = document.getElementById('fv-note-txt'); if (el) el.textContent = FV.noteText; }; R.onerror = () => { FV.noting = false; OS.render(); }; R.start(); FV.rec = R;
  });
  // saved face-scan pulses the engines may use: real scans only (never demo), at least 20 seconds, a plausible rate,
  // and a clear spectral peak (q is the share of pulse-band power at the peak; noise alone gives about 6%)
  const pulses = (s) => ((s.face && s.face.log) || []).filter((x) => x && x.src === 'face' && x.at && Number.isFinite(+x.hr) && x.hr >= 40 && x.hr <= 180 && (+x.dur || 0) >= 20 && (+x.q || 0) >= 30)
    .map((x) => ({ d: String(x.at).slice(0, 10), hr: +x.hr, q: +x.q }));
  OS.face = { features, dtw, classify, pos, pulseRate, resample, enhance, snr, demoFrame, state: FV, CMDS, pulses,
    status(s) { const T = loadT(), n = CMDS.filter(([k]) => (T[k] || []).length >= 2).length, L = ((s.face && s.face.log) || []).slice(-1)[0]; return FV.cmd.live ? ['Silent commands on', 'good'] : L && L.hr ? [`Last face scan ${L.hr} bpm`, 'good'] : n ? [`${n} silent commands taught`, 'muted'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — CANCER EARLY-DETECTION SUPPORT: screening on time, warning signs noticed, the right questions asked ═══
   Myo does not detect or diagnose cancer. Detection needs a regulated diagnostic test or device. This page helps
   with what a member can do:
   Plan      · a screening plan from age, organs and risk (USPSTF recommendations; ACS where USPSTF is silent on
               higher risk), with the next due date from the member's own results and due items on the Care calendar
   Signs     · warning signs that need a clinician within two weeks, and the few that need emergency care now
   Your data · patterns in Myo data worth raising with a clinician (iron-deficiency anemia, weight loss without
               trying, new diabetes with weight loss after 50, persistent inflammation), each with its source
   Tests     · what each screening test is, how often, and its limits, including multi-cancer blood tests
   Results   · a log of screenings with results; a result that needs follow-up shows until it's marked done
   Everything stays on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const TABS = [['plan', 'Screening plan'], ['signs', 'Warning signs'], ['data', 'Your data'], ['tests', 'Tests explained'], ['log', 'Results']];
  const CX = { tab: 'plan' };
  const USPSTF = (p) => `https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/${p}`;
  const SRC = {
    breast: ['USPSTF 2024: breast cancer screening', USPSTF('breast-cancer-screening')],
    cervical: ['USPSTF 2018: cervical cancer screening', USPSTF('cervical-cancer-screening')],
    colorectal: ['USPSTF 2021: colorectal cancer screening', USPSTF('colorectal-cancer-screening')],
    lung: ['USPSTF 2021: lung cancer screening', USPSTF('lung-cancer-screening')],
    prostate: ['USPSTF 2018: prostate cancer screening', USPSTF('prostate-cancer-screening')],
    skin: ['USPSTF 2023: skin cancer screening', USPSTF('skin-cancer-screening')],
    brca: ['USPSTF 2019: BRCA risk assessment and genetic counseling', USPSTF('brca-related-cancer-risk-assessment-genetic-counseling-and-genetic-testing')],
    hepc: ['USPSTF 2020: hepatitis C screening', USPSTF('hepatitis-c-screening')],
    acs: ['American Cancer Society: early detection guidelines', 'https://www.cancer.org/cancer/screening/american-cancer-society-guidelines-for-the-early-detection-of-cancer.html'],
    nice: ['NICE NG12: suspected cancer, recognition and referral', 'https://www.nice.org.uk/guidance/ng12'],
    nci: ['National Cancer Institute: cancer screening', 'https://www.cancer.gov/about-cancer/screening']
  };
  const src = (k) => { const x = SRC[k]; return x ? `<a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a>` : ''; };

  // screening tests: id → [label, screening, years until the next one after a normal result]
  const TESTS = {
    mammo: ['Mammogram', 'breast', 2], bmri: ['Breast MRI', 'breast', 1],
    pap: ['Pap test (cytology)', 'cervical', 3], hpv: ['HPV test', 'cervical', 5], cotest: ['Pap and HPV together', 'cervical', 5],
    colo: ['Colonoscopy', 'colorectal', 10], fit: ['Stool test (FIT)', 'colorectal', 1], sdna: ['Stool DNA-FIT test', 'colorectal', 3],
    ctc: ['CT colonography', 'colorectal', 5], sig: ['Flexible sigmoidoscopy', 'colorectal', 5], crcblood: ['Colorectal blood test', 'colorectal', 3],
    ldct: ['Low-dose lung CT', 'lung', 1], psa: ['PSA blood test', 'prostate', 2], skin: ['Skin check by a clinician', 'skin', 1],
    liverus: ['Liver ultrasound', 'liver', 0.5], gen: ['Genetic counseling or testing', 'brca', 0], mced: ['Multi-cancer blood test', 'mced', 0], other: ['Other', 'other', 0]
  };
  const RESULT = { normal: ['good', 'Normal'], follow: ['warn', 'Needs follow-up'], done: ['good', 'Follow-up done'], unsure: ['muted', 'Waiting for results'] };

  function ensure(s) {
    if (!s.cancer) {
      const f = s.profile && s.profile.sex === 'F';
      s.cancer = { risk: { breast: f, cervix: f, prostate: !f, smoke: 'never', packs: '', years: '', quit: '', famBreast: false, famCrc: '', famProstate: false, black: false, brca: false, lynch: false, ibd: false, chestRad: false, liver: false }, tests: [], signs: [] };
      if (s.sample) s.cancer.tests.push({ id: uid(), kind: 'skin', d: dayKey(addDays(new Date(), -240)), result: 'normal', note: 'Sample entry: mole check at a routine visit' });
    }
    return s.cancer;
  }
  const packYears = (r) => r.smoke === 'never' ? 0 : Math.round((+r.packs || 0) * (+r.years || 0) * 10) / 10;
  const yearsSinceQuit = (r) => r.smoke === 'former' && r.quit ? new Date().getFullYear() - +r.quit : 0;
  const plus = (d, yrs) => dayKey(addDays(new Date(`${d}T12:00:00`), Math.round(yrs * 365.25)));
  const lastOf = (C, scr) => (C.tests || []).filter((t) => TESTS[t.kind] && TESTS[t.kind][1] === scr).sort((a, b) => b.d.localeCompare(a.d))[0];

  /* ── the plan ── each item: { k, name, st, line, tests, src, next } ── */
  function plan(s) {
    const C = ensure(s), r = C.risk, age = +(s.profile && s.profile.age) || 0, today = dayKey(new Date()), out = [];
    const timing = (k, years) => {   // up to date / due, from the newest logged test for this screening
      const t = lastOf(C, k);
      if (!t) return { st: 'due', next: today, note: 'No test logged in Myo yet.' };
      if (t.result === 'follow') return { st: 'follow', next: null, note: `Your ${TESTS[t.kind][0].toLowerCase()} on ${fmtDate(t.d)} needs follow-up. Follow your clinician's plan, then mark it done in Results.` };
      if (t.result === 'unsure') return { st: 'wait', next: null, note: `Waiting for the result of your ${TESTS[t.kind][0].toLowerCase()} on ${fmtDate(t.d)}.` };
      const yrs = TESTS[t.kind][2] || years, next = plus(t.d, yrs);
      return next <= today ? { st: 'due', next: today, note: `Last: ${TESTS[t.kind][0].toLowerCase()} on ${fmtDate(t.d)}.` } : { st: next <= dayKey(addDays(new Date(), 90)) ? 'soon' : 'ok', next, note: `Last: ${TESTS[t.kind][0].toLowerCase()} on ${fmtDate(t.d)}. Next by ${fmtDate(next)}.` };
    };
    const add = (o) => out.push(o);

    if (r.breast) {
      if (r.brca || r.chestRad) add({ k: 'breast', name: 'Breast', st: 'discuss', line: 'A BRCA variant or chest radiation when young means higher risk. Ask about yearly MRI and mammogram, often from about 30.', tests: 'Mammogram and breast MRI', src: 'acs' });
      else if (age >= 40 && age <= 74) add({ k: 'breast', name: 'Breast', ...timing('breast', 2), line: 'Mammogram every 2 years from 40 to 74.', tests: 'Mammogram', src: 'breast' });
      else if (age < 40) add({ k: 'breast', name: 'Breast', st: 'later', line: `Routine mammograms start at 40${age ? `, in ${40 - age} year${40 - age === 1 ? '' : 's'}` : ''}. Know how your breasts normally look and feel.`, tests: 'Mammogram', src: 'breast' });
      else add({ k: 'breast', name: 'Breast', st: 'discuss', line: 'From 75 the evidence is unclear. Decide with your clinician based on your health.', tests: 'Mammogram', src: 'breast' });
      if (r.famBreast && !r.brca) add({ k: 'brca', name: 'Inherited risk (BRCA)', st: 'discuss', line: 'A family history of breast, ovarian, tubal or peritoneal cancer: ask for a risk assessment, and genetic counseling if it shows higher risk.', tests: 'Risk assessment tool, then genetic counseling', src: 'brca' });
    }
    if (r.cervix) {
      if (age >= 21 && age <= 29) add({ k: 'cervical', name: 'Cervical', ...timing('cervical', 3), line: 'Pap test every 3 years from 21 to 29.', tests: 'Pap test', src: 'cervical' });
      else if (age >= 30 && age <= 65) add({ k: 'cervical', name: 'Cervical', ...timing('cervical', 5), line: 'From 30 to 65: an HPV test every 5 years, a Pap test every 3, or both together every 5.', tests: 'HPV test, Pap test, or both', src: 'cervical' });
      else if (age > 65) add({ k: 'cervical', name: 'Cervical', st: 'none', line: 'After 65 you can usually stop if past results were normal and you are not at high risk. Check with your clinician.', tests: '', src: 'cervical' });
      else add({ k: 'cervical', name: 'Cervical', st: 'later', line: 'Screening starts at 21. The HPV vaccine protects best when given young.', tests: 'Pap test', src: 'cervical' });
    }
    // colorectal: family history moves the start earlier (ACS and the US Multi-Society Task Force)
    const famAge = +r.famCrc || 0, crcStart = famAge ? Math.max(18, Math.min(40, famAge - 10)) : 45;
    if (r.lynch || r.ibd) add({ k: 'colorectal', name: 'Colorectal', st: 'discuss', line: `${r.lynch ? 'Lynch syndrome' : 'Inflammatory bowel disease'} needs colonoscopy more often and earlier, set by your specialist (often every 1 to 2 years).`, tests: 'Colonoscopy', src: 'acs' });
    else if (famAge && age >= crcStart && age <= 75) add({ k: 'colorectal', name: 'Colorectal', ...timing('colorectal', 5), line: `A parent, sibling or child with colorectal cancer: colonoscopy every 5 years from ${crcStart} (40, or 10 years before their age at diagnosis).`, tests: 'Colonoscopy', src: 'acs' });
    else if (age >= 45 && age <= 75) add({ k: 'colorectal', name: 'Colorectal', ...timing('colorectal', 10), line: 'From 45 to 75. Choose a test with your clinician: a stool test every year, stool DNA every 1 to 3 years, CT colonography every 5, or colonoscopy every 10.', tests: 'Stool test or colonoscopy', src: 'colorectal' });
    else if (age > 75 && age <= 85) add({ k: 'colorectal', name: 'Colorectal', st: 'discuss', line: 'From 76 to 85, decide with your clinician based on your health and past screening.', tests: '', src: 'colorectal' });
    else if (age < crcStart) add({ k: 'colorectal', name: 'Colorectal', st: 'later', line: `Screening starts at ${crcStart}${age ? `, in ${crcStart - age} year${crcStart - age === 1 ? '' : 's'}` : ''}. Blood in your stool or a lasting change in bowel habit needs a clinician at any age.`, tests: 'Stool test or colonoscopy', src: famAge ? 'acs' : 'colorectal' });
    // lung: 50 to 80, 20 pack-years, smoking now or quit in the last 15 years
    const py = packYears(r), q = yearsSinceQuit(r);
    if (r.smoke !== 'never') {
      if (age >= 50 && age <= 80 && py >= 20 && (r.smoke === 'current' || q <= 15)) add({ k: 'lung', name: 'Lung', ...timing('lung', 1), line: `Yearly low-dose CT: you're 50 to 80 with ${py} pack-years${r.smoke === 'former' ? `, quit ${q} year${q === 1 ? '' : 's'} ago` : ''}. Quitting is the biggest single step.`, tests: 'Low-dose CT', src: 'lung' });
      else add({ k: 'lung', name: 'Lung', st: r.smoke === 'former' && q > 15 ? 'none' : 'later', line: py < 20 ? `Screening needs 20 pack-years or more (you have ${py}). ${r.smoke === 'current' ? 'Quitting at any age lowers your risk.' : ''}` : age < 50 ? 'Screening starts at 50 with your smoking history.' : 'More than 15 years since quitting: screening is no longer recommended.', tests: 'Low-dose CT', src: 'lung' });
    }
    if (r.prostate) {
      const high = r.black || r.famProstate;
      if (age >= 55 && age <= 69) add({ k: 'prostate', name: 'Prostate', st: 'discuss', ...(lastOf(C, 'prostate') ? { note: timing('prostate', 2).note } : {}), line: 'From 55 to 69, PSA testing is your choice: it can find cancer early but also leads to false alarms and treatment of cancers that would never harm you. Decide with your clinician.', tests: 'PSA blood test', src: 'prostate' });
      else if (age >= 70) add({ k: 'prostate', name: 'Prostate', st: 'none', line: 'From 70, routine PSA screening is not recommended.', tests: '', src: 'prostate' });
      else if (high && age >= 40) add({ k: 'prostate', name: 'Prostate', st: 'discuss', line: 'Higher risk (Black ancestry, or a father or brother with prostate cancer): talk about PSA testing from 40 to 45.', tests: 'PSA blood test', src: 'acs' });
      else add({ k: 'prostate', name: 'Prostate', st: 'later', line: `The PSA conversation starts at ${high ? 40 : 55}.`, tests: 'PSA blood test', src: high ? 'acs' : 'prostate' });
    }
    if (r.liver) add({ k: 'liver', name: 'Liver', ...timing('liver', 0.5), line: 'Cirrhosis or chronic hepatitis B: specialists advise an ultrasound every 6 months, often with an AFP blood test.', tests: 'Liver ultrasound', src: 'acs' });
    add({ k: 'skin', name: 'Skin', st: 'self', line: 'No routine skin exam is recommended for everyone. Check your own skin each month and show a clinician any mole that changes (ABCDE below).', tests: 'Self-check', src: 'skin' });
    return out;
  }
  const ST = { due: ['bad', 'Due now'], soon: ['warn', 'Due soon'], ok: ['good', 'Up to date'], follow: ['warn', 'Follow-up'], wait: ['muted', 'Waiting'], discuss: ['muted', 'Talk to your clinician'], later: ['muted', 'Not yet'], none: ['muted', 'Not needed'], self: ['muted', 'Self-check'] };
  // for the Care calendar: due items today, upcoming ones on their date
  function calendar(s) {
    return plan(s).filter((p) => p.next && ['due', 'soon', 'ok'].includes(p.st)).map((p) => ({ d: p.next, title: `${p.st === 'due' ? 'Due: ' : ''}${p.name} cancer screening${p.tests ? ` (${p.tests.toLowerCase()})` : ''}` }));
  }

  /* ── warning signs (NICE NG12, ACS) ── */
  const NOW = ['Vomiting blood, or black tarry stool with dizziness or fainting', 'Coughing up more than a little blood', 'New back pain with leg weakness, numbness, or loss of bladder or bowel control'];
  const SIGNS = [
    ['wt', 'Losing weight without trying (5% or more in 6 to 12 months)'], ['lump', 'A new lump or swelling: breast, testicle, neck, armpit or groin'],
    ['bowel', 'Blood in your stool, or a change in bowel habit lasting 3 weeks or more'], ['urine', 'Blood in your urine'],
    ['cough', 'Coughing up blood, or a cough or hoarse voice lasting 3 weeks or more'], ['swallow', 'Trouble swallowing, or heartburn or indigestion lasting 3 weeks or more'],
    ['bleed', 'Bleeding after menopause, between periods or after sex'], ['bloat', 'Bloating most days for 3 weeks or more'],
    ['mole', 'A mole that changes, or a sore or spot that does not heal in 3 to 4 weeks'], ['sweat', 'Night sweats, fevers or tiredness without a reason, for 3 weeks or more'],
    ['bruise', 'Bruising or bleeding you can\'t explain'], ['pain', 'New pain that lasts 3 weeks or more (bone, back or belly)'],
    ['mouth', 'A mouth ulcer, or a red or white patch, lasting 3 weeks or more'], ['breast', 'A change in a breast: dimpled skin, a turned-in nipple or nipple discharge']
  ];
  const ABCDE = [['A', 'Asymmetry', 'one half differs from the other'], ['B', 'Border', 'ragged, notched or blurred'], ['C', 'Colour', 'several shades, or changing'], ['D', 'Diameter', 'larger than 6 mm, or growing'], ['E', 'Evolving', 'any change in size, shape, colour, itching or bleeding']];

  /* ── patterns in Myo data worth raising (never a finding, always with a source) ── */
  function signals(s) {
    const out = [], mk = (id) => s.markers.find((m) => m.id === id), val = (m) => (m && OS.hasValue(m) ? Number(m.value) : null);
    const age = +(s.profile && s.profile.age) || 0, f = s.profile && s.profile.sex === 'F';
    const hgb = val(mk('hgb')), ferr = val(mk('ferr')), crp = val(mk('crp')), a1c = mk('a1c');
    const lowHb = hgb != null && hgb < (f ? 12 : 13);
    if (lowHb && ferr != null && ferr < 30) out.push({ t: 'Iron-deficiency anemia', d: `Hemoglobin ${hgb} g/dL and ferritin ${ferr} ng/mL. In men, and in women after menopause, this needs a clinician to look for a cause, which can include slow bleeding in the gut.`, src: 'nice', lvl: 'warn' });
    else if (lowHb) out.push({ t: 'Low hemoglobin', d: `Hemoglobin ${hgb} g/dL is below the usual range. Ask your clinician what is causing it.`, src: 'nice', lvl: 'warn' });
    // weight: body-composition weigh-ins over the last 6 to 12 months, when you aren't trying to lose weight
    const W = ((s.bodycomp && s.bodycomp.scans) || []).map((x) => ({ d: x.d, w: Number(x.w || x.weight) })).filter((x) => x.d && x.w > 0).sort((a, b) => a.d.localeCompare(b.d));
    const lost = (() => { if (W.length < 2) return null; const end = W[W.length - 1], from = dayKey(addDays(new Date(`${end.d}T12:00:00`), -365)), base = W.filter((x) => x.d >= from); if (!base.length) return null; const top = base.reduce((a, b) => (b.w > a.w ? b : a)); return top.w > 0 && top.d < end.d ? { pct: Math.round(((top.w - end.w) / top.w) * 1000) / 10, from: top.d, to: end.d } : null; })();
    const trying = s.profile && s.profile.goal === 'cut';
    if (lost && lost.pct >= 5 && !trying) out.push({ t: 'Weight loss without a weight-loss goal', d: `Down ${lost.pct}% since ${fmtDate(lost.from)}. Losing 5% or more without trying is worth raising with a clinician.`, src: 'nice', lvl: 'warn' });
    // new diabetes after 50 alongside weight loss (NICE NG12 pancreas)
    if (a1c && OS.hasValue(a1c) && Number(a1c.value) >= 6.5 && age >= 50 && lost && lost.pct >= 5 && (a1c.history || []).some((h) => Number(h[1]) < 6.5)) out.push({ t: 'New high blood sugar with weight loss', d: `HbA1c rose to ${a1c.value}% while your weight fell. After 50, this combination is one clinicians check further.`, src: 'nice', lvl: 'warn' });
    if (crp != null && crp > 10) out.push({ t: 'High inflammation marker', d: `hs-CRP ${crp} mg/L. Usually an infection or injury; if it stays high on a repeat test without a reason, ask your clinician.`, src: 'nci', lvl: 'muted' });
    const ticked = (ensure(s).signs || []).filter((x) => x.d >= dayKey(addDays(new Date(), -60)));
    if (ticked.length) out.push({ t: `${ticked.length} warning sign${ticked.length === 1 ? '' : 's'} noted in the last 60 days`, d: ticked.map((x) => (SIGNS.find((y) => y[0] === x.k) || [, x.k])[1]).join('; ') + '.', src: 'nice', lvl: 'warn' });
    return out;
  }

  /* ── view ── */
  function planTab(s) {
    const C = ensure(s), r = C.risk, P = plan(s), age = +(s.profile && s.profile.age) || 0;
    const chk = (k, l) => `<label class="cx-chk"><input type="checkbox" data-change="cx-risk" data-k="${k}" ${r[k] ? 'checked' : ''}> ${l}</label>`;
    const due = P.filter((p) => p.st === 'due' || p.st === 'follow').length;
    return `<div class="grid g-2 cx-top">
      <section class="card"><div class="card-h"><h2>Your screening plan</h2><span class="muted small">${age ? `Age ${age}` : '<a href="#profile">Add your age</a>'}${due ? ` · ${due} to act on` : ''}</span></div>
        <ul class="cx-plan">${P.map((p) => `<li class="cx-p st-${p.st}"><div class="cx-ph"><b>${esc(p.name)}</b>${pill(...ST[p.st])}</div><p class="small">${esc(p.line)}</p>${p.note ? `<p class="small muted">${esc(p.note)}</p>` : ''}
          <p class="fine">${src(p.src)}${p.st === 'due' || p.st === 'soon' || p.st === 'discuss' ? ` · <button class="link small" data-act="cx-book" data-t="${esc(`${p.name} cancer screening`)}">Book it in Care</button>` : ''}</p></li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>About you</h2><span class="muted small">Changes the plan; stays on this device</span></div>
        <div class="cx-risk">
          <fieldset><legend>Screen the organs you have</legend>${chk('breast', 'Breasts')}${chk('cervix', 'Cervix')}${chk('prostate', 'Prostate')}</fieldset>
          <fieldset><legend>Smoking</legend><div class="seg sm" role="group" aria-label="Smoking">${[['never', 'Never'], ['current', 'Smoke now'], ['former', 'Quit']].map(([v, l]) => `<button type="button" aria-pressed="${r.smoke === v}" data-act="cx-smoke" data-v="${v}">${l}</button>`).join('')}</div>
            ${r.smoke !== 'never' ? `<div class="form-grid cx-sm"><label class="field" for="cx-packs"><span>Packs a day</span><input id="cx-packs" type="number" min="0" max="6" step="0.25" data-change="cx-num" data-k="packs" value="${esc(r.packs)}"></label><label class="field" for="cx-years"><span>Years smoked</span><input id="cx-years" type="number" min="0" max="80" data-change="cx-num" data-k="years" value="${esc(r.years)}"></label>${r.smoke === 'former' ? `<label class="field" for="cx-quit"><span>Year you quit</span><input id="cx-quit" type="number" min="1940" max="${new Date().getFullYear()}" data-change="cx-num" data-k="quit" value="${esc(r.quit)}"></label>` : ''}</div><p class="fine">${packYears(r)} pack-years (packs a day × years).</p>` : ''}</fieldset>
          <fieldset><legend>Family (parents, siblings, children)</legend>${chk('famBreast', 'Breast, ovarian, tubal or peritoneal cancer')}${chk('famProstate', 'Prostate cancer (father or brother)')}
            <label class="field cx-inline" for="cx-famcrc"><span>Colorectal cancer: their age at diagnosis</span><input id="cx-famcrc" type="number" min="0" max="100" placeholder="none" data-change="cx-num" data-k="famCrc" value="${esc(r.famCrc)}"></label></fieldset>
          <fieldset><legend>Your history</legend>${chk('brca', 'BRCA or another inherited cancer gene')}${chk('lynch', 'Lynch syndrome')}${chk('ibd', "Crohn's or ulcerative colitis for 8+ years")}${chk('chestRad', 'Radiation to the chest before 30')}${chk('liver', 'Cirrhosis or chronic hepatitis B')}${r.prostate ? chk('black', 'Black or African ancestry (higher prostate risk)') : ''}</fieldset>
        </div></section>
    </div>
    <section class="card"><div class="card-h"><h2>Lower your risk</h2><span class="muted small">Prevention that screening can't replace</span></div>
      <ul class="cx-prev">${[['Don\'t smoke or vape', 'Smoking causes about 1 in 5 cancers. Quitting helps at any age.'], ['HPV vaccine', 'Recommended through 26; from 27 to 45, ask your clinician. Prevents most cervical and many throat cancers.'], ['Hepatitis B vaccine and a one-time hepatitis C test', 'Protects the liver. Every adult 18 to 79 should be tested once for hepatitis C.'], ['Less alcohol', 'Risk rises with every drink; none is safest.'], ['Sun protection', 'Shade, clothing and SPF 30+; no tanning beds.'], ['Move, and keep a healthy weight', 'Linked to lower risk of at least 13 cancers.']].map(([a, b]) => `<li><b>${a}</b><span class="muted small">${b}</span></li>`).join('')}</ul>
      <p class="fine">${src('hepc')} · ${src('acs')}</p></section>`;
  }
  function signsTab(s) {
    const C = ensure(s), today = dayKey(new Date()), on = new Set((C.signs || []).filter((x) => x.d >= dayKey(addDays(new Date(), -60))).map((x) => x.k));
    return `<section class="card cx-now" role="note"><div class="card-h"><h2>${icon('sos', 18)} Get emergency care now</h2><button class="btn sm" data-act="go" data-to="emergency">Emergency</button></div>
        <ul>${NOW.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>See a clinician within 2 weeks</h2><span class="muted small">Most of the time these turn out not to be cancer, but each needs checking</span></div>
        <ul class="cx-signs">${SIGNS.map(([k, l]) => `<li><label><input type="checkbox" data-change="cx-sign" data-k="${k}" ${on.has(k) ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
        ${on.size ? `<div class="banner warn" role="alert"><strong>You noted ${on.size} sign${on.size === 1 ? '' : 's'}.</strong> Book a visit and say how long it has been going on. Myo has added ${on.size === 1 ? 'it' : 'them'} to Visit prep and the Log book. <button class="btn sm" data-act="cx-book" data-t="Warning sign check">Book a visit</button></div>` : '<p class="fine">Tick any you have. Myo adds them to your Log book and your Care visit prep.</p>'}
        <p class="fine">${src('nice')} · ${src('acs')}</p></section>
      <section class="card"><div class="card-h"><h2>Check your skin: ABCDE</h2><span class="muted small">Once a month, in good light, with a mirror</span></div>
        <ul class="cx-abcde">${ABCDE.map(([l, a, b]) => `<li><span class="cx-l num">${l}</span><b>${a}</b><span class="muted small">${b}</span></li>`).join('')}</ul>
        <p class="fine">Photos of a mole can help you notice change. Keep them on this device in Imaging; Myo never rates or diagnoses a mole. ${src('skin')}</p></section>`;
  }
  function dataTab(s) {
    const S = signals(s);
    return `<section class="card"><div class="card-h"><h2>Patterns in your data worth raising</h2><span class="muted small">From your labs, weigh-ins and notes in Myo</span></div>
        ${S.length ? `<ul class="cx-sig">${S.map((x) => `<li class="lvl-${x.lvl}"><b>${esc(x.t)}</b><p class="small">${esc(x.d)}</p><p class="fine">${src(x.src)}</p></li>`).join('')}</ul>` : '<p class="small">Nothing in your Myo data matches the patterns below right now.</p>'}
        <p class="fine">Myo looks for: iron-deficiency anemia; losing 5% or more of your weight without a weight-loss goal; new high blood sugar with weight loss after 50; inflammation that stays high; warning signs you noted. These are reasons to talk to a clinician, not signs that you have cancer. Myo can't detect cancer from your data.</p>
        <div class="row"><a class="btn ghost" href="#care">Visit prep</a><a class="btn ghost" href="#biology">Your labs</a><a class="btn ghost" href="#learn">Learn: cancer biology</a></div></section>`;
  }
  const EXPLAIN = [
    ['Mammogram', 'X-ray of the breasts.', 'Finds cancers before they can be felt. About 1 in 10 people are called back for more pictures; most callbacks are not cancer. Dense breasts make it harder to read.'],
    ['Pap and HPV tests', 'Cells from the cervix, collected by a clinician; some HPV tests can be self-collected.', 'HPV testing finds the virus that causes most cervical cancer, years before cells change.'],
    ['Stool tests (FIT, stool DNA)', 'A sample you collect at home.', 'Look for hidden blood or DNA changes. A positive result needs a colonoscopy to finish the screening.'],
    ['Colonoscopy', 'A camera through the colon, under sedation.', 'Can find and remove precancerous polyps in the same visit. Small risk of bleeding or a tear.'],
    ['CT colonography', 'A CT scan of the colon.', 'Less invasive; a finding needs a colonoscopy.'],
    ['Colorectal blood test', 'A blood draw; one was FDA-approved in 2024 for adults 45 and over at average risk.', 'Finds fewer precancerous polyps than stool tests or colonoscopy. A positive result needs a colonoscopy.'],
    ['Low-dose lung CT', 'A quick CT with a low radiation dose.', 'Lowers lung cancer deaths in people with a heavy smoking history. Findings are common and most are not cancer.'],
    ['PSA blood test', 'Measures prostate-specific antigen.', 'Can rise for many reasons (enlarged prostate, infection, cycling, recent ejaculation). Can find slow cancers that would never cause harm.'],
    ['Multi-cancer early detection (MCED) blood tests', 'Look for signals from many cancers in one blood draw.', "Not FDA-approved and not part of any screening guideline yet. They miss many early cancers, and a positive result often isn't cancer and leads to more scans. Large trials are still running. They don't replace the screenings above."]
  ];
  function testsTab() {
    return `<section class="card"><div class="card-h"><h2>The tests, plainly</h2><span class="muted small">What they are and what they can't do</span></div>
        <div class="cx-tests">${EXPLAIN.map(([a, b, c]) => `<article><h3>${esc(a)}</h3><p class="small">${esc(b)}</p><p class="small muted">${esc(c)}</p></article>`).join('')}</div>
        <p class="fine">Screening is for people without symptoms. If you have a warning sign, see a clinician for a diagnostic test instead of waiting for screening. ${src('nci')}</p></section>`;
  }
  function logTab(s) {
    const C = ensure(s), T = (C.tests || []).slice().sort((a, b) => b.d.localeCompare(a.d));
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Log a screening</h2></div>
        <form data-submit="cx-add" class="form-grid">
          <label class="field" for="cx-kind"><span>Test</span><select id="cx-kind" name="kind">${Object.entries(TESTS).map(([k, [l]]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
          <label class="field" for="cx-d"><span>Date</span><input id="cx-d" name="d" type="date" max="${dayKey(new Date())}" value="${dayKey(new Date())}"></label>
          <label class="field" for="cx-res"><span>Result</span><select id="cx-res" name="result">${Object.entries(RESULT).map(([k, [, l]]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
          <label class="field" for="cx-note"><span>Note (optional)</span><input id="cx-note" name="note" maxlength="200" placeholder="Where, who, what's next"></label>
          <div class="form-end"><button class="btn">Save</button></div></form>
        <p class="fine">Your next due date is worked out from the newest test of each kind. Results stay on this device.</p></section>
      <section class="card"><div class="card-h"><h2>Your screenings</h2><span class="muted small">${T.length} logged</span></div>
        ${T.length ? `<ul class="cx-log">${T.map((t) => `<li><div><b>${esc((TESTS[t.kind] || ['Test'])[0])}</b><span class="muted small block">${esc(fmtDate(t.d))}${t.note ? ` · ${esc(t.note)}` : ''}</span></div><span class="row">${pill(...(RESULT[t.result] || RESULT.unsure))}${t.result === 'follow' || t.result === 'unsure' ? `<button class="btn ghost sm" data-act="cx-res" data-id="${t.id}" data-v="${t.result === 'follow' ? 'done' : 'normal'}">${t.result === 'follow' ? 'Mark follow-up done' : 'Result was normal'}</button>` : ''}<button class="link small" data-act="cx-del" data-id="${t.id}" aria-label="Remove ${esc((TESTS[t.kind] || ['test'])[0])}">Remove</button></span></li>`).join('')}</ul>` : '<p class="muted small">No screenings logged yet.</p>'}</section></div>`;
  }

  OS.register('cancer', {
    title: 'Cancer screening', icon: 'cancer',
    render(s) {
      const body = { plan: planTab, signs: signsTab, data: dataTab, tests: testsTab, log: logTab }[CX.tab](s);
      return `${OS.ui.head('Screening · warning signs · your data', 'Cancer screening', 'Keep up with the screenings for your age and risk, know the warning signs, and bring the right questions to your clinician.')}
        <div class="banner" role="note"><strong>Myo can't detect or diagnose cancer.</strong> Finding cancer takes a regulated medical test, read by a clinician. Myo keeps your screening on schedule and helps you notice what to raise.</div>
        <div class="cx bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Cancer screening">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${CX.tab === k}" data-act="cx-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });

  const put = (fn, o) => OS.update((s) => { fn(ensure(s)); }, o);
  OS.act('cx-tab', (el) => { CX.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'plan'; OS.render(); });
  OS.change('cx-risk', (el) => put((C) => { C.risk[el.dataset.k] = el.checked; }));
  OS.change('cx-num', (el) => put((C) => { C.risk[el.dataset.k] = el.value === '' ? '' : String(Math.max(0, +el.value || 0)); }));
  OS.act('cx-smoke', (el) => put((C) => { C.risk.smoke = el.dataset.v; }));
  OS.change('cx-sign', (el) => {
    const k = el.dataset.k, l = (SIGNS.find((x) => x[0] === k) || [, k])[1];
    put((C) => { C.signs = (C.signs || []).filter((x) => x.k !== k); if (el.checked) C.signs.push({ k, d: dayKey(new Date()) }); });
    if (el.checked) OS.logEvent('symptom', 'Warning sign noted', l, { route: 'cancer' });
  });
  OS.act('cx-add', (f) => {
    const E = f.elements, t = { id: uid(), kind: E.kind.value, d: E.d.value, result: E.result.value, note: E.note.value.trim().slice(0, 200) };
    if (!t.d || !TESTS[t.kind]) { OS.toast('Choose the test and date'); return; }
    put((C) => { C.tests.push(t); });
    OS.logEvent('note', `Screening: ${TESTS[t.kind][0]}`, RESULT[t.result][1], { route: 'cancer' });
    OS.toast('Screening saved');
  });
  OS.act('cx-res', (el) => put((C) => { const t = C.tests.find((x) => x.id === el.dataset.id); if (t) t.result = el.dataset.v; }));
  OS.act('cx-del', (el) => put((C) => { C.tests = C.tests.filter((x) => x.id !== el.dataset.id); }));
  OS.act('cx-book', (el) => { if (OS.care && OS.care.state) { OS.care.state.prefill = el.dataset.t; OS.care.state.tab = 'visits'; } OS.go('care'); });

  OS.cancer = { plan, signals, calendar, ensure, TESTS, SIGNS, status(s) { try { const P = plan(s), d = P.filter((p) => p.st === 'due' || p.st === 'follow').length; return d ? [`${d} screening${d === 1 ? '' : 's'} to act on`, 'warn'] : ['Screening up to date', 'good']; } catch { return ['Screening plan', 'muted']; } } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LEARN BIOLOGY: from molecules to the whole body, in twelve short units ═══
   Units     · cells; DNA, genes and proteins; energy and metabolism; tissues; body systems; immunity; hormones;
               muscle; brain and nerves; aging; cancer biology; and "your labs explained", written from the member's
               own markers. Each unit ends in a short quiz and links to where the topic lives in Myo.
   Review    · every missed question comes back on a spaced schedule (1, 3, 7, then 21 days) until it sticks
   Lesson attention (admins only) · tests Myo's own lesson videos with Sapient's neural response prediction through
               the content-scan server function, to find where a lesson loses people. Never used on members, their
               faces or their video, and purchase-intent signals are dropped. Myo is not affiliated with Sapient.
   Progress is part of the member's Myo data (s.learn). Lesson test results stay on the admin's device. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;

  // [id, title, icon, summary, points [heading, text], Myo pages, questions [q, options, answer, why]]
  const UNITS = [
    ['cells', 'Cells', 'myo', 'The unit of life, and the parts inside it', [
      ['About 30 trillion of them', 'Your body holds roughly 30 trillion human cells, and about as many bacteria, mostly in the gut.'],
      ['A membrane that decides', 'A double layer of fat molecules wraps each cell. Channels and pumps in it choose what gets in and out.'],
      ['Parts with jobs', 'The nucleus keeps your DNA. Mitochondria make most of the cell\'s energy. Ribosomes build proteins, the ER and Golgi fold and ship them, and lysosomes recycle worn-out parts (autophagy).'],
      ['Same DNA, different cells', 'A neuron and a muscle cell carry the same genome. They differ because each switches on a different set of genes.']
    ], ['myo', 'atlas', 'aibio'], [
      ['Which part of the cell makes most of its energy (ATP)?', ['Nucleus', 'Mitochondria', 'Golgi', 'Lysosome'], 1, 'Mitochondria use oxygen to make most of a cell\'s ATP.'],
      ['A neuron and a muscle cell share the same DNA. Why are they so different?', ['They switch on different genes', 'They have different DNA', 'They have different numbers of chromosomes', 'Muscle cells have no nucleus'], 0, 'Specialisation comes from which genes are used, not from different DNA.'],
      ['What does autophagy do?', ['Recycles worn-out parts of the cell', 'Copies DNA', 'Makes hormones', 'Carries oxygen'], 0, 'Autophagy ("self-eating") breaks down and reuses damaged parts.']
    ]],
    ['dna', 'DNA, genes and proteins', 'biology', 'How a four-letter code builds you', [
      ['Four letters', 'DNA is written in four bases (A, T, C, G). One copy of your genome is about 3 billion letters, with about 20,000 genes that code for proteins.'],
      ['DNA to RNA to protein', 'A gene is copied into RNA (transcription), then read three letters at a time to chain amino acids into a protein (translation).'],
      ['Epigenetics', 'Chemical tags on DNA and its packaging turn genes up or down. Age, sleep, diet and smoking change them; epigenetic clocks read them to estimate biological age.'],
      ['Mutations', 'Most changes in DNA are harmless. Some, in genes that control growth or repair, raise disease risk. They can be inherited or picked up during life.']
    ], ['biology', 'longevity', 'aibio'], [
      ['How many DNA letters code for one amino acid?', ['One', 'Two', 'Three', 'Four'], 2, 'Each three-letter codon stands for one amino acid (or a stop signal).'],
      ['What does an epigenetic mark change?', ['Which genes are used', 'The DNA letters themselves', 'How many genes you have', 'Your blood type'], 0, 'Epigenetic marks change gene activity without changing the sequence.'],
      ['Roughly how many protein-coding genes do people have?', ['2,000', '20,000', '200,000', '2 million'], 1, 'About 20,000: fewer than many expected when the genome was first read.']
    ]],
    ['metabolism', 'Energy and metabolism', 'pathway', 'Turning food into ATP, and storing the rest', [
      ['ATP is the currency', 'Cells burn glucose, fat and some protein to make ATP. With oxygen, mitochondria get about 30 ATP from one glucose; without it, only 2.'],
      ['Insulin and glucagon', 'After a meal, insulin from the pancreas moves glucose into muscle, liver and fat. Between meals, glucagon tells the liver to release it.'],
      ['Blood sugar over months', 'HbA1c measures glucose stuck to hemoglobin. Red blood cells live about 120 days, so it reflects roughly the last 3 months.'],
      ['Carrying fat', 'Fats travel in lipoproteins. Each LDL, VLDL or Lp(a) particle carries one ApoB protein, so ApoB counts the particles that can lodge in artery walls.']
    ], ['biochem', 'biology', 'fuel'], [
      ['Why does HbA1c reflect about 3 months of blood sugar?', ['Red blood cells live about 120 days', 'The liver stores sugar for 3 months', 'Insulin lasts 3 months', 'Labs average 90 tests'], 0, 'Glucose sticks to hemoglobin for the life of the red cell, about 120 days.'],
      ['How many ApoB proteins does each LDL particle carry?', ['None', 'One', 'Ten', 'It depends on diet'], 1, 'One per particle, which is why ApoB is a particle count.'],
      ['Which hormone lowers blood glucose?', ['Glucagon', 'Cortisol', 'Insulin', 'Adrenaline'], 2, 'Insulin lowers glucose; the others raise it.']
    ]],
    ['tissues', 'Tissues and organs', 'body', 'Four tissue types build every organ', [
      ['Four types', 'Epithelial tissue lines surfaces. Connective tissue (bone, blood, fat, tendon) supports. Muscle moves. Nervous tissue signals.'],
      ['Constant renewal', 'Stem cells replace the gut lining in under a week and the skin in about a month or two. Most heart muscle cells and brain neurons last a lifetime.'],
      ['The scaffold', 'Outside cells, collagen gives strength and elastin gives stretch. Together they are the extracellular matrix.'],
      ['Organs mix them', 'The stomach uses all four: a lining, connective layers, smooth muscle and nerves.']
    ], ['body', 'atlas'], [
      ['Which of these is not one of the four tissue types?', ['Epithelial', 'Connective', 'Muscle', 'Hormonal'], 3, 'Hormones are signals, not a tissue type.'],
      ['Blood is which type of tissue?', ['Epithelial', 'Connective', 'Nervous', 'Muscle'], 1, 'Blood is a connective tissue: cells in a liquid matrix, plasma.'],
      ['Which renews fastest?', ['Gut lining', 'Heart muscle', 'Neurons in the cortex', 'The lens of the eye'], 0, 'The gut lining turns over in days.']
    ]],
    ['systems', 'Body systems', 'atlas', 'Eleven systems, one balance', [
      ['Eleven systems', 'Nervous, endocrine, cardiovascular, respiratory, digestive, urinary, immune and lymphatic, muscular, skeletal, skin, and reproductive. The Body atlas shows how they connect.'],
      ['Homeostasis', 'Feedback loops hold body temperature near 37 °C, blood pH between 7.35 and 7.45, and glucose in range.'],
      ['Teamwork in exercise', 'Nerves raise your heart rate, lungs move more air, muscles burn fuel, and skin sheds heat as sweat.'],
      ['Three ways to talk', 'Nerves are fast (milliseconds), hormones slower (minutes to days), and immune signals (cytokines) coordinate defence and repair.']
    ], ['atlas', 'body', 'heart'], [
      ['What is the normal range for blood pH?', ['6.8 to 7.0', '7.35 to 7.45', '7.8 to 8.0', '5.5 to 6.0'], 1, 'Blood stays slightly alkaline, 7.35 to 7.45.'],
      ['What does negative feedback do?', ['Pushes a value back toward its set point', 'Amplifies a change', 'Stops all hormones', 'Works only during sleep'], 0, 'Negative feedback corrects drift, like a thermostat.'],
      ['Which signals travel fastest?', ['Nerve impulses', 'Hormones', 'Cytokines', 'Cell division'], 0, 'Nerve impulses travel in milliseconds.']
    ]],
    ['immunity', 'Immunity', 'shield', 'Fast defence, and a memory', [
      ['Innate: fast', 'Skin, mucus, neutrophils, macrophages and natural killer cells respond within hours to anything that looks foreign or damaged.'],
      ['Adaptive: precise', 'B cells make antibodies. Helper T cells coordinate; killer T cells destroy infected or abnormal cells. Memory cells remember, which is why vaccines work.'],
      ['Inflammation', 'Short-term inflammation heals. When the immune signal IL-6 rises, the liver makes CRP. Low-grade inflammation that lasts is linked to heart disease.'],
      ['Watching for cancer', 'T cells and NK cells find and remove many abnormal cells. Some cancers hide by pressing immune brakes; immunotherapy releases them.']
    ], ['biology', 'cancer'], [
      ['Which cells make antibodies?', ['B cells', 'Red blood cells', 'Platelets', 'Neurons'], 0, 'B cells, once activated, become antibody-making plasma cells.'],
      ['Where is CRP made?', ['Liver', 'Bone marrow', 'Thyroid', 'Kidney'], 0, 'The liver makes CRP when IL-6 rises.'],
      ['Why do vaccines work?', ['Memory cells remember an antigen', 'They kill all bacteria', 'They replace white blood cells', 'They raise body temperature'], 0, 'A vaccine trains memory B and T cells without the illness.']
    ]],
    ['hormones', 'Hormones', 'stream', 'Chemical messages and the loops that steer them', [
      ['The glands', 'The hypothalamus and pituitary steer the thyroid (metabolic rate), adrenals (cortisol, adrenaline), pancreas (insulin) and gonads (testosterone, estrogen, progesterone).'],
      ['Feedback axes', 'When thyroid hormone runs low, the pituitary sends more TSH. That is why a high TSH usually means an underactive thyroid.'],
      ['Daily rhythm', 'Cortisol peaks soon after waking and falls through the day. The time of a blood draw changes the result.'],
      ['How they act', 'Steroid hormones enter cells and change which genes are used. Protein hormones like insulin bind receptors on the cell surface.']
    ], ['biology', 'cycle'], [
      ['A high TSH usually means…', ['The thyroid is underactive', 'The thyroid is overactive', 'The pituitary is missing', 'Nothing at all'], 0, 'The pituitary pushes harder when thyroid output is low.'],
      ['When is cortisol normally highest?', ['Soon after waking', 'Midnight', 'After dinner', 'It stays constant'], 0, 'The cortisol awakening response peaks within an hour of waking.'],
      ['Steroid hormones like testosterone mainly act by…', ['Changing gene use inside cells', 'Blocking nerves', 'Carrying oxygen', 'Digesting fat'], 0, 'They bind receptors inside the cell that act on DNA.']
    ]],
    ['muscle', 'Muscle and movement', 'training', 'How muscle contracts, grows and protects your health', [
      ['Sliding filaments', 'A nerve signal releases calcium inside the fibre; myosin pulls on actin, powered by ATP.'],
      ['Fibre types', 'Type I fibres are slow and tireless; type II fibres are fast and powerful. Training shifts how they behave.'],
      ['Growth', 'Hard sets create tension; protein (leucine especially) switches on muscle protein synthesis; satellite cells add nuclei as fibres grow.'],
      ['An organ for health', 'Muscle takes up most of the glucose cleared after a meal, sends signals (myokines) to other organs, and grip strength predicts longevity. After hard training, the enzyme CK leaks into blood.']
    ], ['training', 'function', 'biology'], [
      ['What triggers contraction inside a muscle fibre?', ['Calcium release', 'Sodium leaving', 'Insulin', 'Vitamin D'], 0, 'Calcium uncovers the binding sites so myosin can pull.'],
      ['Which fibres resist fatigue best?', ['Type I', 'Type IIx', 'Type IIa', 'All are equal'], 0, 'Type I fibres are rich in mitochondria.'],
      ['Why can CK be high after training?', ['It leaks from stressed muscle fibres', 'The kidneys make more', 'It signals an infection', 'It means liver damage'], 0, 'A rise after hard training is expected and settles in days.']
    ]],
    ['brain', 'Brain and nerves', 'bci', 'Signals, sleep and learning', [
      ['86 billion neurons', 'Neurons pass signals across synapses with neurotransmitters: glutamate excites, GABA calms, dopamine and serotonin tune.'],
      ['The spike', 'Sodium rushes in, potassium flows out: an action potential. Myelin insulation makes it travel up to 100 times faster.'],
      ['Sleep cleans and files', 'In deep sleep the brain clears waste and moves the day\'s learning into long-term memory.'],
      ['Plasticity', 'Practice strengthens synapses. Exercise raises BDNF, a growth signal for neurons.']
    ], ['bci', 'sleep', 'mind', 'explorer'], [
      ['What is the main excitatory neurotransmitter?', ['Glutamate', 'GABA', 'Insulin', 'Cortisol'], 0, 'Glutamate drives most fast excitation in the brain.'],
      ['What does myelin do?', ['Speeds up nerve signals', 'Stores memories', 'Makes dopamine', 'Carries oxygen'], 0, 'Signals jump between gaps in the myelin.'],
      ['Which helps the brain clear waste?', ['Sleep', 'Caffeine', 'Fasting alone', 'Cold showers'], 0, 'Waste clearance is greatest in deep sleep.']
    ]],
    ['aging', 'Aging', 'longevity', 'Why bodies age, and what slows it', [
      ['Hallmarks of aging', 'Scientists list twelve, including DNA damage, shortening telomeres, epigenetic drift, failing protein quality control, tired mitochondria, senescent cells, stem cell exhaustion and chronic inflammation.'],
      ['Senescent cells', 'Damaged cells that stop dividing but stay, releasing inflammatory signals that age the tissue around them.'],
      ['Biological age', 'PhenoAge estimates biological age from routine blood markers; epigenetic clocks read DNA marks. Both are estimates.'],
      ['What works', 'The strongest evidence is for regular exercise (fitness and strength), good sleep, not smoking, a mostly whole-food diet and social connection.']
    ], ['longevity', 'twin'], [
      ['What do senescent cells do?', ['Stop dividing and release inflammatory signals', 'Divide faster', 'Turn into stem cells', 'Make antibodies'], 0, 'Their signals (the SASP) spread inflammation.'],
      ['PhenoAge estimates biological age from…', ['Routine blood markers', 'A photo of your face', 'Your height', 'Your shoe size'], 0, 'It combines nine blood markers with age.'],
      ['Which has the strongest evidence for healthier aging?', ['Regular exercise', 'High-dose vitamins', 'Detox teas', 'Cold showers alone'], 0, 'Fitness and strength predict lifespan more than almost anything else.']
    ]],
    ['cancer', 'Cancer biology', 'cancer', 'How a cell breaks its own rules, and why early matters', [
      ['Growth out of control', 'Cancer starts when DNA changes pile up in genes that control growth: oncogenes are stuck accelerators (like KRAS), tumour suppressors are broken brakes (like TP53 or BRCA1).'],
      ['The hallmarks', 'Cancer cells keep signalling to grow, ignore stop signals, resist death, divide without limit, grow their own blood supply, invade, rewire their metabolism and hide from the immune system.'],
      ['Causes', 'Age, tobacco, alcohol, UV light, some viruses (HPV, hepatitis B and C), excess body fat, and inherited gene variants, which explain about 5 to 10% of cancers.'],
      ['Benign or malignant', 'A benign tumour stays put. A malignant one can invade nearby tissue and spread (metastasis).'],
      ['Why early matters', 'Many cancers are far more treatable when small. Screening can find some before symptoms, but can also find cancers that would never have caused harm (overdiagnosis).']
    ], ['cancer', 'aibio'], [
      ['A tumour suppressor gene works like…', ['A brake on cell growth', 'An accelerator', 'A vitamin', 'A hormone'], 0, 'When both copies break, the brake is off.'],
      ['What makes a tumour malignant rather than benign?', ['It can invade and spread', 'Its size', 'Its colour', 'Whether it hurts'], 0, 'Invasion and spread define malignancy.'],
      ['About what share of cancers come mainly from inherited gene variants?', ['5 to 10%', 'About 50%', 'About 90%', 'None'], 0, 'Most cancer-causing changes are acquired during life.'],
      ['What is overdiagnosis?', ['Finding a cancer that would never have caused harm', 'Missing a cancer', 'A lab mix-up', 'Seeing too many doctors'], 0, 'It is a real cost of screening, and why screening ages are chosen carefully.']
    ]]
  ];
  // the "your labs" unit: what each marker is, where it comes from, and what moves it
  const LABS = {
    apob: ['One ApoB protein sits on every LDL, VLDL and Lp(a) particle, so it counts the particles that can lodge in arteries.', 'Liver', 'Genes, saturated fat, weight and thyroid function.'],
    ldl: ['The cholesterol carried inside LDL particles.', 'Liver', 'Genes, saturated fat and weight; the liver clears it through LDL receptors.'],
    hdl: ['Cholesterol in particles that carry it back to the liver.', 'Liver and gut', 'Exercise, not smoking and lower triglycerides.'],
    tg: ['Fat in the blood, from food and from the liver.', 'Gut and liver', 'Refined carbohydrates, alcohol and insulin resistance; activity lowers it.'],
    lpa: ['An LDL-like particle with an extra protein; set mostly by your genes, so once is often enough.', 'Liver', 'Mainly genes.'],
    a1c: ['The share of hemoglobin with glucose stuck to it: about a 3-month average.', 'Red blood cells', 'Blood sugar; anemia and red-cell lifespan also shift it.'],
    glu: ['Blood sugar after 8 or more hours without food.', 'Liver (overnight release)', 'Sleep, stress, illness and insulin resistance.'],
    ins: ['The hormone that moves glucose into cells; high fasting insulin can be an early sign of insulin resistance.', 'Pancreas (beta cells)', 'Body fat, activity and diet.'],
    crp: ['A marker of inflammation.', 'Liver, in response to IL-6', 'Infection, injury, hard training, excess body fat and smoking.'],
    hcy: ['An amino acid made when your body processes methionine.', 'Every cell; cleared with folate, B12 and B6', 'B vitamins, kidney function and genes.'],
    tt: ['The main male sex hormone, mostly bound to carrier proteins in blood.', 'Testes (and ovaries and adrenals)', 'Time of day, sleep, body fat and age.'],
    ft: ['The unbound share of testosterone that can enter cells, about 2%.', 'Calculated or measured from total', 'Carrier protein (SHBG) levels.'],
    cort: ['The main stress hormone.', 'Adrenal glands', 'Time of draw, stress, sleep loss and illness.'],
    tsh: ['The pituitary\'s signal to the thyroid; it rises when thyroid hormone runs low.', 'Pituitary gland', 'Thyroid output.'],
    ft3: ['The active thyroid hormone.', 'Thyroid, and from T4 in your tissues', 'Illness and very low calorie intake lower it.'],
    vitd: ['The storage form of vitamin D.', 'Skin (from sunlight), food, then the liver', 'Sun exposure, skin tone, season and intake.'],
    ferr: ['The protein that stores iron; low means low iron stores. It also rises with inflammation.', 'Liver and immune cells', 'Iron intake, blood loss and inflammation.'],
    b12: ['A vitamin needed to make DNA and keep nerves healthy.', 'Food, absorbed in the gut with intrinsic factor', 'Vegan diets, some medicines and gut absorption.'],
    mg: ['Magnesium inside red cells; a helper for over 300 enzymes, including ATP reactions.', 'Food; kidneys balance it', 'Intake, sweat losses and some medicines.'],
    o3: ['EPA and DHA as a share of red-cell membrane fat: about 3 months of intake.', 'Food (fish, algae)', 'How much omega-3 you eat.'],
    alt: ['An enzyme that leaks when liver cells are stressed.', 'Liver (some in muscle)', 'Fatty liver, alcohol, some medicines and hard training.'],
    egfr: ['An estimate of how much blood your kidneys filter each minute.', 'Calculated from creatinine, age and sex', 'Hydration and muscle mass; very muscular people can read lower.'],
    hgb: ['The oxygen-carrying protein in red blood cells.', 'Bone marrow, with iron, B12 and folate', 'Iron, blood loss, altitude and kidney signals (EPO).'],
    ck: ['A muscle enzyme that leaks after hard or new training. Very high levels with dark urine and weakness need urgent care.', 'Muscle', 'Training, injury and some medicines.']
  };
  const STEPS = [0, 1, 3, 7, 21];   // days until the next review for boxes 1 to 4; a right answer in box 4 retires it
  const PASS = 0.66;
  const LE = { tab: 'units', open: null, res: null, rev: null, scan: { st: 'idle', msg: '', pct: 0, result: null, unit: 'cells', url: '' } };
  const L = (s) => { if (!s.learn) s.learn = { units: {}, cards: {} }; s.learn.units = s.learn.units || {}; s.learn.cards = s.learn.cards || {}; return s.learn; };
  const unit = (id) => UNITS.find((u) => u[0] === id);

  // the labs unit is written from the member's own markers
  function labsUnit(s) {
    const have = s.markers.filter((m) => LABS[m.id] && OS.hasValue(m));
    const ev = (m) => { try { return OS.markerEval(m).status; } catch { return 'muted'; } };
    // three markers to quiz on: anything flagged first, then one per body system for variety
    const rank = (m) => ({ bad: 0, warn: 1 }[ev(m)] ?? 2), seen = new Set(), pick = [];
    have.slice().sort((a, b) => rank(a) - rank(b)).forEach((m) => { if (pick.length < 3 && !seen.has(m.system)) { seen.add(m.system); pick.push(m); } });
    const first = (id) => LABS[id][0].split(/(?<=\.)\s/)[0];
    const qs = pick.map((m) => {
      const seed = [...m.id].reduce((a, c) => a + c.charCodeAt(0), 0), pool = Object.keys(LABS).filter((k) => k !== m.id && !pick.some((p) => p.id === k));
      const opts = [first(m.id)]; for (let i = 0; opts.length < 4 && i < pool.length * 2; i++) { const o = first(pool[(seed * (i + 3)) % pool.length]); if (!opts.includes(o)) opts.push(o); }
      const rot = seed % opts.length, o = opts.slice(rot).concat(opts.slice(0, rot));
      return [`What does your ${m.name} measure?`, o, o.indexOf(first(m.id)), `${m.name}: ${LABS[m.id][0]} Made or set by: ${LABS[m.id][1]}.`, `labs:${m.id}`];
    });
    return ['labs', 'Your labs explained', 'report', have.length ? `Written from your ${have.length} markers` : 'Add labs to personalise this unit',
      have.length ? have.map((m) => [`${m.name}: ${m.value} ${m.unit}`, `${LABS[m.id][0]} From: ${LABS[m.id][1]}. Moved by: ${LABS[m.id][2]}`, ev(m)]) : [['No lab values yet', 'Import or type your labs on the Biology page, and this unit explains each one.']],
      ['biology', 'biochem'], qs];
  }
  const allUnits = (s) => UNITS.concat([labsUnit(s)]);
  const qid = (u, i, q) => (q && q[4]) || `${u[0]}:${i}`;
  function question(s, id) {
    if (id.startsWith('labs:')) { const lu = labsUnit(s); return lu[6].find((q) => q[4] === id) || null; }
    const [u, i] = id.split(':'), x = unit(u); return x ? x[6][+i] || null : null;
  }
  const dueCards = (s) => { const t = dayKey(new Date()), C = L(s).cards; return Object.keys(C).filter((k) => C[k].due <= t && question(s, k)); };

  /* ── view: units ── */
  function unitsTab(s) {
    const P = L(s).units, U = allUnits(s), done = U.filter((u) => P[u[0]] && P[u[0]].best >= PASS).length, due = dueCards(s).length;
    return `<section class="card le-sum"><div class="le-prog"><b class="num">${done}<small>/${U.length}</small></b><span>units complete</span></div>
        <div class="le-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${U.length}" aria-valuenow="${done}" aria-label="Units complete"><i style="width:${Math.round((done / U.length) * 100)}%"></i></div>
        <p class="small">${due ? `${due} question${due === 1 ? '' : 's'} to review today. <button class="link" data-act="le-tab" data-t="review">Review now</button>` : 'Missed questions come back here on a schedule: tomorrow, then 3, 7 and 21 days later.'}</p></section>
      <div class="le-grid">${U.map((u, i) => { const p = P[u[0]], st = p ? (p.best >= PASS ? ['good', `Done · ${Math.round(p.best * 100)}%`] : ['warn', `Best ${Math.round(p.best * 100)}%`]) : ['muted', 'New']; return `<button class="le-unit" data-act="le-open" data-u="${u[0]}"><span class="le-n num">${String(i + 1).padStart(2, '0')}</span><span class="le-ic">${icon(u[2], 20)}</span><b>${esc(u[1])}</b><span class="muted small">${esc(u[3])}</span>${pill(...st)}</button>`; }).join('')}</div>`;
  }
  function unitView(s, id) {
    const U = id === 'labs' ? labsUnit(s) : unit(id); if (!U) return unitsTab(s);
    const [, t, ic, sum, pts, go, qs] = U, R = LE.res && LE.res.u === id ? LE.res : null;
    const links = go.filter((n) => OS.views[n] && (!OS.canSee || OS.canSee(n)));
    return `<button class="link small le-back" data-act="le-back">← All units</button>
      <section class="card le-lesson"><div class="card-h"><h2>${icon(ic, 20)} ${esc(t)}</h2><span class="muted small">${esc(sum)}</span></div>
        <ol class="le-pts">${pts.map(([h, x, st]) => `<li${st ? ` class="st-${esc(st)}"` : ''}><b>${esc(h)}</b><p class="small">${esc(x)}</p></li>`).join('')}</ol>
        ${links.length ? `<p class="small">See it in Myo: ${links.map((n) => `<a href="#${n}">${esc(OS.views[n].title)}</a>`).join(' · ')}</p>` : ''}</section>
      ${qs.length ? `<section class="card le-quiz"><div class="card-h"><h2>Check yourself</h2><span class="muted small">${qs.length} questions${R ? ` · ${R.right} of ${qs.length} right` : ''}</span></div>
        <form data-submit="le-quiz" data-u="${id}">${qs.map((q, i) => { const pick = R ? R.picks[i] : null; return `<fieldset class="le-q ${R ? (pick === q[2] ? 'ok' : 'no') : ''}"><legend>${i + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<label class="le-o ${R && j === q[2] ? 'right' : ''}"><input type="radio" name="q${i}" value="${j}" ${pick === j ? 'checked' : ''} ${R ? 'disabled' : ''} required> ${esc(o)}</label>`).join('')}${R ? `<p class="small le-why">${pick === q[2] ? '✓' : '✗'} ${esc(q[3])}</p>` : ''}</fieldset>`; }).join('')}
          <div class="row">${R ? `<button type="button" class="btn ghost" data-act="le-retry" data-u="${id}">Try again</button>${R.right < qs.length ? `<span class="small muted">Missed questions are in Review from tomorrow.</span>` : ''}` : '<button class="btn">Check answers</button>'}</div></form></section>` : ''}`;
  }
  /* ── view: review ── */
  function reviewTab(s) {
    const due = dueCards(s), C = L(s).cards, waiting = Object.keys(C).length - due.length;
    if (LE.rev) {
      const q = question(s, LE.rev.id); if (!q) { LE.rev = null; return reviewTab(s); }
      const ok = LE.rev.pick === q[2];
      return `<section class="card le-quiz"><div class="card-h"><h2>Review</h2><span class="muted small">${ok ? 'Moves to a longer gap' : 'Comes back tomorrow'}</span></div>
        <fieldset class="le-q ${ok ? 'ok' : 'no'}"><legend>${esc(q[0])}</legend>${q[1].map((o, j) => `<div class="le-o ${j === q[2] ? 'right' : ''} ${j === LE.rev.pick && !ok ? 'wrong' : ''}">${esc(o)}</div>`).join('')}<p class="small le-why">${ok ? '✓' : '✗'} ${esc(q[3])}</p></fieldset>
        <div class="row"><button class="btn" data-act="le-next">Next</button></div></section>`;
    }
    if (!due.length) return `<section class="card"><div class="card-h"><h2>Review</h2></div><p class="small">${waiting ? `Nothing due today. ${waiting} question${waiting === 1 ? '' : 's'} waiting for a later day.` : 'Nothing to review. Questions you miss in a unit come back here.'}</p></section>`;
    const id = due[0], q = question(s, id), box = C[id].box;
    return `<section class="card le-quiz"><div class="card-h"><h2>Review</h2><span class="muted small">${due.length} due · box ${box} of 4</span></div>
      <fieldset class="le-q"><legend>${esc(q[0])}</legend><div class="le-opts">${q[1].map((o, j) => `<button class="le-o le-ob" data-act="le-rev" data-id="${esc(id)}" data-i="${j}">${esc(o)}</button>`).join('')}</div></fieldset></section>`;
  }

  /* ── view: lesson attention (admins) ── */
  const SCAN_KEY = 'myo-lesson-scans';
  const loadScans = () => { try { return JSON.parse(localStorage.getItem(SCAN_KEY) || '[]'); } catch { return []; } };
  const saveScan = (x) => { try { localStorage.setItem(SCAN_KEY, JSON.stringify([x].concat(loadScans()).slice(0, 10))); } catch { /* memory only */ } };
  // an example readout for a 90-second lesson, so the tab explains itself before the server is set up
  function example() {
    const n = 90, A = [], M = [], E = [];
    for (let t = 0; t < n; t++) {
      const dip1 = Math.exp(-((t - 16) ** 2) / 8) * 0.32, dip2 = Math.exp(-((t - 64) ** 2) / 14) * 0.27, lift = Math.exp(-((t - 41) ** 2) / 10) * 0.12;
      A.push(+(0.84 - t * 0.0018 - dip1 - dip2 + lift + 0.025 * Math.sin(t * 1.7)).toFixed(3));
      M.push(+(0.42 + Math.exp(-((t - 41) ** 2) / 6) * 0.38 + Math.exp(-((t - 82) ** 2) / 8) * 0.3 + 0.02 * Math.cos(t)).toFixed(3));
      E.push(+(0.35 + Math.exp(-((t - 55) ** 2) / 30) * 0.45 + 0.02 * Math.sin(t * 0.9)).toFixed(3));
    }
    return { score: 68, grade: 'B-', attention: A, memory: M, effort: E };
  }
  function analyse(r) {
    const A = r.attention || [], n = A.length; if (!n) return { dips: [], dense: [], peaks: [] };
    const sm = (X) => X.map((_, i) => { const w = X.slice(Math.max(0, i - 1), i + 2); return w.reduce((a, b) => a + b, 0) / w.length; });
    const a = sm(A), mean = a.reduce((x, y) => x + y, 0) / n, sd = Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / n), cut = Math.min(0.6, mean - 0.75 * sd);
    const runs = (X, test, min) => { const out = []; let st = -1; X.forEach((v, i) => { if (test(v) && st < 0) st = i; if ((!test(v) || i === X.length - 1) && st >= 0) { const end = test(v) ? i : i - 1; if (end - st + 1 >= min) out.push([st, end, Math.min(...X.slice(st, end + 1))]); st = -1; } }); return out; };
    const dips = runs(a, (v) => v < cut, 3);
    const dense = r.effort ? runs(sm(r.effort), (v) => v > 0.7, 4) : [];
    const M = r.memory || [], peaks = M.map((v, i) => [i, v]).filter(([i, v]) => v >= (M[i - 1] ?? -1) && v >= (M[i + 1] ?? -1) && v > 0.6).sort((x, y) => y[1] - x[1]).slice(0, 3).sort((x, y) => x[0] - y[0]);
    return { dips, dense, peaks, mean, cut };
  }
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const SER = [['attention', 'Attention', 'bc-l1'], ['memory', 'Memory', 'bc-l2'], ['effort', 'Effort', 'bc-l3']];
  function chart(r, an) {
    const n = (r.attention || []).length; if (n < 2) return '';
    const W = 640, H = 200, P = { l: 34, r: 10, t: 10, b: 24 }, x = (i) => P.l + (i / (n - 1)) * (W - P.l - P.r), y = (v) => P.t + (1 - Math.max(0, Math.min(1, v))) * (H - P.t - P.b);
    const line = (X) => X.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const ticks = []; for (let t = 0; t < n; t += n > 120 ? 30 : 15) ticks.push(t);
    return `<figure class="le-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Predicted attention, memory and effort over ${n} seconds" data-n="${n}">
        ${an.dips.map(([a, b]) => `<rect class="le-dip" x="${x(a)}" y="${P.t}" width="${Math.max(2, x(b) - x(a))}" height="${H - P.t - P.b}"/>`).join('')}
        ${[0, 0.25, 0.5, 0.75, 1].map((v) => `<line class="le-gl" x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}"/><text class="le-ax" x="${P.l - 6}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('')}
        ${ticks.map((t) => `<text class="le-ax" x="${x(t)}" y="${H - 6}" text-anchor="middle">${mmss(t)}</text>`).join('')}
        ${SER.filter(([k]) => r[k] && r[k].length).map(([k, , c]) => `<path class="le-ln ${c}" d="${line(r[k])}"/>`).join('')}
        <line class="le-x" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" hidden/><rect class="le-hit" x="${P.l}" y="0" width="${W - P.l - P.r}" height="${H}"/></svg>
      <div class="le-tip" hidden></div>
      <figcaption class="le-key">${SER.filter(([k]) => r[k] && r[k].length).map(([, l, c]) => `<span><i class="${c}"></i>${l}</span>`).join('')}<span><i class="le-dipkey"></i>Attention dip</span></figcaption></figure>`;
  }
  function readout(r, label) {
    const an = analyse(r);
    return `<section class="card"><div class="card-h"><h2>${esc(label)}</h2><span class="row">${r.grade ? pill('muted', `Grade ${esc(r.grade)}`) : ''}${r.score != null ? `<span class="hstat"><span>Score</span><b class="num">${esc(r.score)}</b></span>` : ''}</span></div>
      ${chart(r, an)}
      <div class="grid g-3 le-find">
        <div><h3>Where it loses people</h3>${an.dips.length ? `<ul class="small">${an.dips.map(([a, b, m]) => `<li><b>${mmss(a)}–${mmss(b + 1)}</b>: attention falls to ${Math.round(m * 100)}%. Tighten it, add a visual, or move the point.</li>`).join('')}</ul>` : '<p class="small">No sustained dips.</p>'}</div>
        <div><h3>Dense stretches</h3>${an.dense.length ? `<ul class="small">${an.dense.map(([a, b]) => `<li><b>${mmss(a)}–${mmss(b + 1)}</b>: high effort. Slow down or split it in two.</li>`).join('')}</ul>` : '<p class="small">Effort stays manageable.</p>'}</div>
        <div><h3>Most memorable moments</h3>${an.peaks.length ? `<ul class="small">${an.peaks.map(([t]) => `<li><b>${mmss(t)}</b>: put the unit's key point here.</li>`).join('')}</ul>` : '<p class="small">No clear peaks.</p>'}</div>
      </div>
      <p class="fine">Predicted responses for an average viewer, from a model trained on brain scans (fMRI). They guide edits; they are not measurements of anyone watching.</p></section>`;
  }
  function attnTab() {
    const S = LE.scan, saved = loadScans(), base = scanBase(), live = !!(base && OS.auth && OS.auth.user && OS.roles && OS.roles.source === 'account');
    const why = !base ? 'The content-scan function is not set up for this project.' : !(OS.auth && OS.auth.user) ? 'Sign in with your admin account on Myo\'s web address.' : OS.roles.source !== 'account' ? 'Your admin role here comes from this device or from Claude; the server needs your account\'s admin role.' : '';
    return `<section class="card"><div class="card-h"><h2>Lesson attention test</h2><span class="row">${pill('muted', 'Admins only')}${live ? pill('good', 'Live') : pill('muted', 'Example')}</span></div>
        <p class="small">Tests Myo's own lesson videos with Sapient's neural response prediction: second by second, how strongly a typical viewer is predicted to pay attention, remember, and work to follow. Use it to find where a lesson loses people before members watch it.</p>
        <form data-submit="le-scan" class="form-grid" autocomplete="off">
          <label class="field" for="le-unit"><span>Lesson</span><select id="le-unit" name="unit">${UNITS.map((u) => `<option value="${u[0]}" ${S.unit === u[0] ? 'selected' : ''}>${esc(u[1])}</option>`).join('')}</select></label>
          <label class="field" for="le-url"><span>Public video address (https)</span><input id="le-url" name="url" type="url" inputmode="url" spellcheck="false" placeholder="https://lessons.your-domain.example/cells.mp4" value="${esc(S.url)}"></label>
          <div class="form-end"><button class="btn" ${S.st === 'busy' ? 'disabled' : ''}>${S.st === 'busy' ? `Scanning ${S.pct ? `${S.pct}%` : '…'}` : live ? 'Run the test' : 'Show the example'}</button></div></form>
        ${S.msg ? `<p class="small ${S.st === 'error' ? 'acct-err' : 'muted'}" role="status">${esc(S.msg)}</p>` : ''}
        ${live ? '' : `<p class="fine">${esc(why)} Until then this tab shows an example readout. Set-up: deploy supabase/functions/content-scan with your SAPIENT_API_KEY and CONTENT_SCAN_HOSTS (supabase/CONTENT_SCAN.md).</p>`}
        <div class="banner" role="note"><strong>What Myo doesn't use.</strong> No face or beauty ratings. Never members' photos, faces, voices or video. No purchase-intent ("buy moment") or persuasion scoring: the server drops those fields and keeps attention, memory and effort only. Myo is not affiliated with Sapient.</div></section>
      ${readout(S.result || example(), S.result ? `${(unit(S.unit) || [, 'Lesson'])[1]}: your result` : 'Example readout: a 90-second lesson')}
      ${saved.length ? `<section class="card"><div class="card-h"><h2>Earlier tests on this device</h2></div><ul class="cx-log">${saved.map((x, i) => `<li><div><b>${esc((unit(x.unit) || [, x.unit])[1])}</b><span class="muted small block">${esc(fmtDate(x.at.slice(0, 10)))} · ${esc(new URL(x.url).hostname)}</span></div><span class="row">${x.result.grade ? pill('muted', esc(x.result.grade)) : ''}<button class="link small" data-act="le-show" data-i="${i}">Show</button></span></li>`).join('')}</ul></section>` : ''}`;
  }
  const scanBase = () => { const c = window.MYO_CONFIG || {}; return (c.contentScan || (OS.auth && OS.auth.url ? `${OS.auth.url}/functions/v1/content-scan` : '')).replace(/\/$/, ''); };
  const isAdmin = () => !!(OS.roles && OS.roles.can('lesson-attention') && OS.roles.status === 'ready');

  OS.register('learn', {
    title: 'Learn biology', icon: 'learn',
    render(s) {
      if (LE.tab === 'attn' && !isAdmin()) LE.tab = 'units';
      const due = dueCards(s).length;
      const TABS = [['units', 'Units'], ['review', `Review${due ? ` (${due})` : ''}`]].concat(isAdmin() ? [['attn', 'Lesson attention']] : []);
      const body = LE.tab === 'review' ? reviewTab(s) : LE.tab === 'attn' ? attnTab() : LE.open ? unitView(s, LE.open) : unitsTab(s);
      return `${OS.ui.head('Molecules to the whole body', 'Learn biology', 'Twelve short units on how your body works, each with a quick check. The last one explains your own labs.')}
        <div class="le bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Learn biology">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${LE.tab === k}" data-act="le-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>
        ${LE.tab === 'units' && !LE.open && OS.outsideCard ? OS.outsideCard('neurounknown', 'Going further with the brain: exam-style questions with every answer explained and sourced, a 3D “spot the lesion” game and timed tests.') : ''}`;
    },
    mount(root) {
      const svg = root.querySelector('.le-chart svg'); if (!svg) return;
      const fig = svg.closest('figure'), tip = fig.querySelector('.le-tip'), xl = svg.querySelector('.le-x'), hit = svg.querySelector('.le-hit'), n = +svg.dataset.n;
      const r = LE.scan.result || example();
      const move = (e) => {
        const b = svg.getBoundingClientRect(), vx = ((e.clientX - b.left) / b.width) * 640, i = Math.round(((vx - 34) / (640 - 44)) * (n - 1));
        if (i < 0 || i >= n) return leave();
        const px = 34 + (i / (n - 1)) * (640 - 44); xl.setAttribute('x1', px); xl.setAttribute('x2', px); xl.hidden = false;
        tip.innerHTML = `<b>${mmss(i)}</b>${SER.filter(([k]) => r[k] && r[k][i] != null).map(([k, l, c]) => `<span><i class="${c}"></i>${l} ${Math.round(r[k][i] * 100)}%</span>`).join('')}`;
        tip.hidden = false; const fx = (px / 640) * b.width; tip.style.left = `${Math.min(b.width - 140, Math.max(0, fx + 10))}px`;
      };
      const leave = () => { tip.hidden = true; xl.hidden = true; };
      hit.addEventListener('pointermove', move); hit.addEventListener('pointerleave', leave);
    }
  });

  OS.act('le-tab', (el) => { LE.tab = el.dataset.t; LE.rev = null; if (LE.tab === 'units') LE.open = null; OS.render(); });
  OS.act('le-open', (el) => { LE.open = el.dataset.u; LE.res = null; OS.render(); document.getElementById('main').scrollTop = 0; });
  OS.act('le-back', () => { LE.open = null; LE.res = null; OS.render(); });
  OS.act('le-retry', () => { LE.res = null; OS.render(); });
  OS.act('le-quiz', (f) => {
    const id = f.dataset.u, U = id === 'labs' ? labsUnit(OS.state) : unit(id); if (!U) return;
    const qs = U[6], picks = qs.map((_, i) => { const el = f.querySelector(`input[name="q${i}"]:checked`); return el ? +el.value : -1; });
    if (picks.some((p) => p < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((p, i) => p === qs[i][2]).length, score = right / qs.length, tomorrow = dayKey(addDays(new Date(), 1));
    LE.res = { u: id, picks, right };
    OS.update((s) => {
      const P = L(s), was = P.units[id];
      P.units[id] = { best: Math.max(score, was ? was.best : 0), last: score, at: dayKey(new Date()), n: (was ? was.n : 0) + 1 };
      qs.forEach((q, i) => { const k = qid(U, i, q); if (picks[i] !== q[2]) P.cards[k] = { box: 1, due: tomorrow }; });
    }, { keepSample: true });
    if (score >= PASS && !(OS.state.learn.units[id].n > 1)) OS.logEvent('note', `Learned: ${U[1]}`, `${right} of ${qs.length} right`, { route: 'learn' });
  });
  OS.act('le-rev', (el) => {
    const id = el.dataset.id, q = question(OS.state, id); if (!q) return;
    const pick = +el.dataset.i, ok = pick === q[2];
    OS.update((s) => { const C = L(s).cards, c = C[id] || { box: 1 }; if (ok) { if (c.box >= 4) delete C[id]; else C[id] = { box: c.box + 1, due: dayKey(addDays(new Date(), STEPS[c.box + 1])) }; } else C[id] = { box: 1, due: dayKey(addDays(new Date(), 1)) }; }, { keepSample: true, render: false });
    LE.rev = { id, pick }; OS.render();
  });
  OS.act('le-next', () => { LE.rev = null; OS.render(); });
  OS.act('le-show', (el) => { const x = loadScans()[+el.dataset.i]; if (x) { LE.scan = { ...LE.scan, unit: x.unit, url: x.url, result: x.result, st: 'idle', msg: `Saved result from ${fmtDate(x.at.slice(0, 10))}` }; OS.render(); } });

  // the live test: start a scan through content-scan, then poll until it finishes (up to 5 minutes)
  OS.act('le-scan', async (f) => {
    if (!isAdmin()) return;
    const S = LE.scan, url = f.elements.url.value.trim(), u = f.elements.unit.value, base = scanBase();
    S.unit = u; S.url = url;
    const live = !!(base && OS.auth && OS.auth.user && OS.roles.source === 'account');
    if (!live) { S.result = null; S.st = 'idle'; S.msg = 'Showing the example readout. The live test needs the content-scan function and an admin account sign-in.'; OS.render(); return; }
    if (!/^https:\/\/[^\s]+$/.test(url)) { S.st = 'error'; S.msg = 'Enter the https address of the lesson video.'; OS.render(); return; }
    const call = async (method, path, body) => {
      const token = await OS.auth.token(); if (!token) throw new Error('Your session has expired. Sign in again.');
      let res; try { res = await fetch(base + path, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
      catch { throw new Error("Couldn't reach the lesson attention test. It may not be deployed yet."); }
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((j.error && j.error.message) || `The test answered ${res.status}.`);
      return j;
    };
    S.st = 'busy'; S.pct = 0; S.msg = 'Sending the video address…'; S.result = null; OS.render();
    try {
      const { id } = await call('POST', '/v1/scans', { video_url: url });
      for (let i = 0; i < 100; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const j = await call('GET', `/v1/scans/${encodeURIComponent(id)}`);
        S.pct = j.pct || S.pct; S.msg = `Scanning (${j.status})…`;
        if (j.result) { S.result = j.result; S.st = 'idle'; S.msg = 'Done.'; saveScan({ at: new Date().toISOString(), unit: u, url, result: j.result }); break; }
        if (/fail|error/i.test(j.status)) throw new Error('Sapient could not scan that video.');
        if (OS.current === 'learn') OS.render();
      }
      if (S.st === 'busy') { S.st = 'error'; S.msg = 'The scan is taking longer than 5 minutes. Try again later.'; }
    } catch (e) { S.st = 'error'; S.msg = e.message; }
    if (OS.current === 'learn') OS.render();
  });

  OS.learn = {
    UNITS, LABS, labsUnit, analyse, example, dueCards,
    open(id) { if (!unit(id)) return OS.go('learn'); LE.tab = 'units'; LE.open = id; LE.res = null; LE.rev = null; OS.go('learn'); },
    status(s) { const P = L(s).units, d = UNITS.concat([labsUnit(s)]).filter((u) => P[u[0]] && P[u[0]].best >= PASS).length, r = dueCards(s).length; return r ? [`${r} to review today`, 'warn'] : d ? [`${d} of ${UNITS.length + 1} units done`, 'good'] : ['Twelve units, molecules to body', 'muted']; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HUMAN BODY EXPLORER: a guided tour of real human tissue in 3D, starting with the H01 brain sample ═══
   Seven short sections, in the order of the H01 Explorer guide this module is built from:
   1 What it is      · the H01 human cortex dataset: what was imaged, how big it is, where the tissue came from
   2 What you can see· the six data layers (neurons, glia, synapses, cortical layers, myelin, blood vessels) on an
                       offline drawing of a cortical column; tap a layer to read about it and jump to it in Myo
   3 Quick start     · six steps to open your first 3D scene (ticks kept on this device)
   4 Controls        · mouse, trackpad and keyboard controls for the Neuroglancer viewer
   5 Try these first · five views from the H01 gallery and what to look for in each
   6 Go deeper       · the research tools: embeddings map, proofreading, CREST, open data, layer search
   7 Who it is for   · students, educators and coaches, computational biology; a three-question check
   The guide works offline. The H01 viewer itself is a free Google Cloud site and needs an internet connection.
   Myo is not affiliated with Harvard or Google. Progress stays in this browser; it is not member data.
   Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const KEY = 'myo-explorer';
  const HX = { sec: 0, feat: 'neurons', quiz: null };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts this visit */ } };

  const H01 = 'https://h01-release.storage.googleapis.com/';
  const LINKS = { explore: `${H01}explore.html`, gallery: `${H01}gallery.html`, embed: `${H01}embeddings.html`, proof: `${H01}proofreading.html`, crest: `${H01}crest.html`, data: `${H01}data.html`, crestGit: 'https://github.com/ashapsoncoe/CREST' };
  const ext = (k, label, cls = 'btn ghost sm') => `<a class="${cls}" href="${LINKS[k]}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span><span class="sr"> (opens a new tab)</span></a>`;

  const SECTIONS = [['what', 'What it is'], ['layers', 'What you can see'], ['start', 'Quick start'], ['controls', 'Controls'], ['try', 'Try these first'], ['deeper', 'Go deeper'], ['who', 'Who it is for']];

  // links into the rest of Myo: [label, kind, target]
  const toAtlas = (sys) => ['Body atlas: nervous system', 'atlas', sys];
  const toLearn = (u, t) => [`Learn: ${t}`, 'learn', u];
  const toPage = (r) => [null, 'page', r];
  // the six data layers: [key, name, what you can see, why it helps, in your body]
  const FEATS = [
    { k: 'neurons', n: '3D neurons', see: 'Excitatory pyramidal neurons and inhibitory interneurons, with their full dendrite trees and spines.', why: 'See the real shape of human neurons: how they branch and how densely their spines are packed, in 3D.',
      you: 'Pyramidal neurons are the cortex\'s main output cells. Interneurons act as brakes that keep activity in balance.', go: [toAtlas('nervous'), toLearn('brain', 'Brain and nerves')] },
    { k: 'glia', n: 'Glial cells', see: 'Astrocytes, oligodendrocytes (which make myelin), microglia and their precursor cells.', why: 'See how support and immune cells wrap around neurons and blood vessels.',
      you: 'Glia are roughly as numerous as neurons. Astrocytes feed neurons and help control blood flow; microglia are the brain\'s own immune cells.', go: [toLearn('immunity', 'Immunity'), toLearn('cells', 'Cells')] },
    { k: 'synapses', n: 'Synapses', see: 'Sending and receiving sites, coloured by type: excitatory (green) and inhibitory (red).', why: 'Trace the exact points where one axon connects to one dendrite.',
      you: 'Practice strengthens synapses; sleep helps the brain keep the useful ones. That is the biology behind learning.', go: [toLearn('brain', 'Brain and nerves'), toPage('sleep')] },
    { k: 'layers', n: 'Cortical layers', see: 'Colour-coded borders for the six layers of the cortex (L1 to L6) and the white matter (WM) below.', why: 'Filter and search cells by layer, for example "L4 interneurons".',
      you: 'Layer 4 mostly receives input; layers 5 and 6 send output to the rest of the brain and the spinal cord.', go: [toAtlas('nervous'), toPage('body')] },
    { k: 'myelin', n: 'Myelin and cell parts', see: 'Separate labels for the cell body, axon, dendrites, cilia, the axon start zone and myelin sheaths.', why: 'Study how signals are insulated and how each cell is organised, at nanometre scale.',
      you: 'Myelin lets a nerve signal jump along the axon, up to about 100 times faster than without it.', go: [toLearn('brain', 'Brain and nerves')] },
    { k: 'vessels', n: 'Blood vessels', see: 'Arteries, arterioles, veins and capillaries, with their lining cells and pericytes.', why: 'Explore how blood vessels, glia and neurons work together, and the blood-brain barrier.',
      you: 'The brain is about 2% of body weight but uses about 20% of resting energy, delivered by this network.', go: [['Body atlas: heart and blood vessels', 'atlas', 'cardio'], toPage('flow')] }
  ];
  const STEPS = [
    ['Use a computer if you can', 'The site opens on a phone, but the 3D streaming runs best in Chrome, Safari, Edge or Firefox on a laptop or desktop.'],
    ['Open a ready-made scene', 'On the H01 Explore page, pick a cell type (for example pyramidal neurons or astrocytes) and click one of its blue example links.'],
    ['Give it a few seconds', 'The 3D shapes stream in over 3 to 5 seconds. You will see four panels: three grey microscope slices (XY, XZ, YZ) and one large 3D view.'],
    ['Show or hide cells', 'Double-click any cell, in a slice or in the 3D view, to switch its 3D shape on or off.'],
    ['Switch layers on and off', 'Use the layer tabs along the top (such as seg, synapses, myelin or layers) to show or hide synapse dots and layer borders.'],
    ['Go full screen', 'Double-click the header bar of the 3D panel to fill the screen, which is good for teaching or presenting.']
  ];
  const CONTROLS = [
    ['Rotate the 3D model', 'Click and drag inside the 3D panel', 'Arrow keys'],
    ['Zoom in and out', 'Scroll wheel or two-finger pinch', '= to zoom in, - to zoom out'],
    ['Move across the tissue', 'Shift + click and drag, or middle-click and drag', 'W A S D'],
    ['Step through microscope slices', 'Hover over a grey slice and scroll', ', and .'],
    ['Select or hide a cell', 'Double-click the cell', 'C clears all selected cells'],
    ['Show the slice planes in 3D', 'Click the slice icon in the panel\'s top-right bar', 'S']
  ];
  const VIEWS = [
    ['ei', 'Excitatory and inhibitory synapses', 'Incoming synapses glow across see-through neurons: green for excitatory, red for inhibitory.', 'Notice how inhibitory synapses cluster near the cell body, where they have the most control.'],
    ['chandelier', 'Chandelier cell', 'A rare interneuron shown with the pyramidal neurons it inhibits.', 'Its endings line up like candles on the start of each target\'s axon, the spot where signals begin.'],
    ['twoaxons', 'Neuron with two axons', 'A human cortical neuron that sends out two separate axons, each making outgoing synapses.', 'Textbooks say one axon per neuron. Real tissue has exceptions.'],
    ['tunnel', 'Dendrite inside a cell body', 'A dendrite from one neuron passes straight through the cell body of another.', 'A reminder of how tightly packed the cortex is.'],
    ['wrap', 'Cell body wrapped around a blood vessel', 'An unusually shaped pyramidal neuron curled around a nearby vessel.', 'Shows how closely neurons and blood supply sit together.']
  ];
  const DEEPER = [
    ['gallery', 'Gallery of rare findings', 'One-click views of the key discoveries, including a single pyramidal neuron receiving about 4,000 incoming connections.', 'Everyone'],
    ['embed', 'AI embedding map (SegCLR)', 'Google trained a self-supervised network to describe small pieces of tissue, then plotted a sample as a coloured 3D map. Click any point to open that exact spot in the viewer.', 'AI and data science'],
    ['proof', 'Community proofreading (CAVE)', 'Apply for a free account (usually approved within a day), practise in a sandbox, then fix AI tracing errors in real tissue by joining split branches or cutting wrong merges.', 'Students and volunteers'],
    ['crest', 'Pathway tracing (CREST)', 'A free, open-source desktop tool that works with the browser viewer to follow synaptic pathways step by step.', 'Researchers'],
    ['data', 'Open data and notebooks', '104 hand-checked neurons to download as .swc 3D files, the raw 4 nm microscope data on Google Cloud, and Python notebooks in Google Colab, all under CC BY 4.0.', 'Researchers and coders'],
    [null, 'Search by layer and cell part', 'In the viewer\'s search bar, combine a layer (L1 to L6, WM) with a cell type, such as "L4 interneurons", and switch on the six-part cell model (cell body, axon, dendrite, astrocyte, axon start, cilia).', 'Students']
  ];
  const WHO = [
    ['Neuroscience and medical students', 'Study cortical layers, glial shapes and how synapses are organised in real human tissue instead of flat diagrams.'],
    ['Psychologists, therapists, educators and coaches', 'Show real 3D human neural networks when explaining how the brain changes with practice, sleep and exercise.'],
    ['AI and computational biology', 'See how machine learning traced brain cells and their connections through 1.4 petabytes of images.']
  ];
  const QUIZ = [
    ['How much tissue does H01 map?', ['A whole brain', 'About one cubic millimetre of cortex', 'One single neuron'], 1, 'One cubic millimetre, about the size of half a grain of rice, imaged at nanometre detail.'],
    ['In the synapse view, red marks…', ['Excitatory synapses', 'Inhibitory synapses', 'Blood vessels'], 1, 'Green is excitatory, red is inhibitory.'],
    ['What does myelin do?', ['Stores memories', 'Insulates axons so signals travel faster', 'Carries oxygen'], 1, 'Myelin wraps axons and speeds up signals.']
  ];

  /* ── the cortical column drawing: offline, drawn in the scheme's own colours ── */
  const BANDS = [['L1', 14, 40], ['L2', 54, 30], ['L3', 84, 70], ['L4', 154, 46], ['L5', 200, 78], ['L6', 278, 70], ['WM', 348, 60]];
  function column(on) {
    const g = (k, label, inner) => `<g class="hx-f${on === k ? ' on' : ''}" data-f="${k}" data-act="hx-feat" data-k="${k}" role="button" tabindex="0" aria-pressed="${on === k}" aria-label="${esc(label)}">${inner}</g>`;
    const syn = (x, y, inh) => `<circle cx="${x}" cy="${y}" r="3.2" class="${inh ? 'hx-inh' : 'hx-exc'}"/>`;
    return `<svg class="hx-col" viewBox="0 0 320 416" role="group" aria-label="Drawing of a cortical column. Choose a layer to highlight it.">
      <rect x="0" y="0" width="320" height="416" rx="12" class="hx-bg"/>
      ${g('layers', 'Cortical layers', BANDS.map(([n, y, h], i) => `<rect x="34" y="${y}" width="278" height="${h}" class="hx-band" style="--b:${6 + i * 3}%"/><text x="10" y="${y + h / 2 + 4}" class="hx-lab">${n}</text>`).join(''))}
      ${g('vessels', 'Blood vessels', '<path class="hx-ves" d="M70 14 C 60 80, 82 140, 66 200 S 74 330, 62 408"/><path class="hx-ves thin" d="M68 150 C 100 160, 120 150, 140 168"/>')}
      ${g('glia', 'Glial cells', '<g transform="translate(108 120)"><circle r="7" class="hx-glia"/>' + [0, 50, 100, 150, 200, 250, 300].map((a) => `<path class="hx-glia-p" d="M0 0 L ${Math.round(Math.cos(a * Math.PI / 180) * 20)} ${Math.round(Math.sin(a * Math.PI / 180) * 20)}"/>`).join('') + '<path class="hx-glia-p" d="M-6 4 L -38 34"/></g><circle cx="262" cy="320" r="6" class="hx-glia"/>')}
      ${g('neurons', 'Neurons', '<path class="hx-den" d="M170 226 L 170 40 M170 40 l -24 -20 M170 40 l 22 -22 M170 70 l -18 -16 M170 110 l 20 -18 M170 230 l -36 30 M170 230 l 34 28 M162 244 l -26 40"/><path class="hx-soma" d="M170 214 l 14 26 h -28 z"/><g transform="translate(250 176)"><circle r="7" class="hx-soma"/><path class="hx-den" d="M0 -7 v -22 M6 4 l 20 12 M-6 4 l -18 16 M0 7 v 20"/></g>')}
      ${g('myelin', 'Myelin and the axon', '<path class="hx-axon" d="M170 240 L 170 408"/>' + [292, 318, 344, 370].map((y) => `<rect x="165" y="${y}" width="10" height="20" rx="4" class="hx-mye"/>`).join(''))}
      ${g('synapses', 'Synapses', [syn(170, 60), syn(170, 96), syn(158, 120), syn(186, 82), syn(178, 228, 1), syn(162, 232, 1), syn(144, 254), syn(196, 252), syn(250, 160, 1), syn(268, 186)].join(''))}
    </svg>`;
  }

  const myoLink = ([label, kind, t]) => kind === 'page'
    ? (OS.views[t] ? `<a class="chip-btn" href="#${t}">${esc(OS.views[t].title)}</a>` : '')
    : `<button type="button" class="chip-btn" data-act="hx-${kind}" data-k="${t}">${esc(label)}</button>`;
  const nextBtn = (i) => i < SECTIONS.length - 1 ? `<button type="button" class="btn sm" data-act="hx-sec" data-i="${i + 1}">Next: ${esc(SECTIONS[i + 1][1])}</button>` : '';

  /* ── sections ── */
  function what() {
    return `<p>H01 is one of the most detailed 3D maps of human brain tissue ever made, and anyone can explore it free in a web browser. It was built by the Lichtman Lab at Harvard University with the Connectomics team at Google, and published in the journal <i>Science</i>.</p>
      <p>It maps one cubic millimetre of human cerebral cortex, about half a grain of rice, at nanometre detail. The tissue was removed from the temporal lobe of a person during epilepsy surgery, with consent, then cut into thousands of thin slices and imaged with an electron microscope. Software and people traced each cell through the slices to rebuild it in 3D.</p>
      <div class="lb-tiles"><div><span>Tissue</span><b>1 mm³</b><em>Human cerebral cortex</em></div><div><span>Images</span><b>1.4 PB</b><em>Electron microscope slices</em></div><div><span>Cells rebuilt</span><b>50,000+</b><em>Plus millions of fragments</em></div><div><span>Synapses</span><b>130M+</b><em>Each one labelled</em></div></div>
      <p>Unlike textbook diagrams, you can switch between the raw microscope slices and full 3D shapes of real human cells. There is nothing to install and no sign-up.</p>
      <div class="st-go">${ext('explore', 'Open H01 Explore')}${ext('gallery', 'Open the gallery')}</div>
      <p class="small">In Myo: ${[toAtlas('nervous'), toLearn('brain', 'Brain and nerves'), toPage('body')].map(myoLink).join(' ')}</p>`;
  }
  function layers() {
    const F = FEATS.find((x) => x.k === HX.feat) || FEATS[0];
    return `<p>H01 stacks several kinds of data on the same piece of tissue. Choose one to see where it sits in a column of cortex. This drawing is a simplified guide; the real data is in the viewer.</p>
      <div class="hx-chips" role="group" aria-label="Data layers">${FEATS.map((x) => `<button type="button" class="chip-btn${x.k === F.k ? ' on' : ''}" aria-pressed="${x.k === F.k}" data-act="hx-feat" data-k="${x.k}">${esc(x.n)}</button>`).join('')}</div>
      <div class="hx-layer"><figure class="hx-fig">${column(F.k)}<figcaption class="fine">L1 to L6: the six layers of the cortex. WM: white matter. <span class="hx-key"><i class="hx-exc"></i> excitatory <i class="hx-inh"></i> inhibitory</span></figcaption></figure>
        <div class="hx-detail" aria-live="polite"><h3>${esc(F.n)}</h3><dl><dt>What you can see</dt><dd>${esc(F.see)}</dd><dt>Why it helps</dt><dd>${esc(F.why)}</dd><dt>In your body</dt><dd>${esc(F.you)}</dd></dl>
          <p class="small">See it in Myo: ${F.go.map(myoLink).join(' ')}</p></div></div>`;
  }
  function start(P) {
    const done = P.steps || {};
    return `<p>Six steps to your first 3D scene. Tick each one as you go.</p>
      <ol class="hx-steps">${STEPS.map(([t, d], i) => `<li><button type="button" class="check" aria-pressed="${!!done[i]}" data-act="hx-step" data-i="${i}" aria-label="Mark step ${i + 1} done">✓</button><div><b>${i + 1}. ${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ol>
      <div class="st-go">${ext('explore', 'Open H01 Explore')}</div>`;
  }
  function controls() {
    return `<p>The viewer is called Neuroglancer. These controls work in every H01 scene.</p>
      <div class="tbl-wrap"><table class="tbl hx-ctl"><caption class="sr">Neuroglancer controls</caption><thead><tr><th scope="col">To do this</th><th scope="col">Mouse or trackpad</th><th scope="col">Keyboard</th></tr></thead>
        <tbody>${CONTROLS.map(([a, m, k]) => `<tr><th scope="row">${esc(a)}</th><td data-l="Mouse or trackpad">${esc(m)}</td><td data-l="Keyboard"><kbd>${esc(k)}</kbd></td></tr>`).join('')}</tbody></table></div>
      <p class="small">On a phone: drag with one finger to rotate and pinch to zoom. Keyboard shortcuts need a computer.</p>`;
  }
  function tryFirst(P) {
    const seen = P.views || {};
    return `<p>Open the H01 gallery and look for these five views, picked by the Harvard and Google researchers.</p>
      <ul class="cs-list">${VIEWS.map(([k, t, d, look]) => `<li><button type="button" class="check" aria-pressed="${!!seen[k]}" data-act="hx-view" data-k="${k}" aria-label="Mark ${esc(t)} seen">✓</button><b>${esc(t)}</b><span class="small">${esc(d)} <em>Look for:</em> ${esc(look)}</span></li>`).join('')}</ul>
      <div class="st-go">${ext('gallery', 'Open the gallery')}</div>`;
  }
  function deeper() {
    return `<p>For students, researchers and data scientists who want more, H01 comes with analysis and proofreading tools.</p>
      <ul class="cs-list">${DEEPER.map(([k, t, d, who]) => `<li><b>${esc(t)}</b> ${pill('muted', who)}<span class="small">${esc(d)}</span>${k ? `<span class="hx-out">${ext(k, k === 'data' ? 'Released data' : `Open ${t.split(' (')[0].toLowerCase()}`, 'link small')}${k === 'crest' ? ` ${ext('crestGit', 'Source on GitHub', 'link small')}` : ''}</span>` : ''}</li>`).join('')}</ul>`;
  }
  function who(P) {
    const q = HX.quiz, best = P.quiz;
    return `<ul class="cs-list">${WHO.map(([t, d]) => `<li><b>${esc(t)}</b><span class="small">${esc(d)}</span></li>`).join('')}</ul>
      <h3>Check yourself</h3>
      <form data-submit="hx-quiz">${QUIZ.map(([qq, opts, a], i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(qq)}</legend>${opts.map((o, j) => `<label class="${q ? (j === a ? 'ac-right' : q.picks[i] === j ? 'ac-wrong' : '') : ''}"><input type="radio" name="q${i}" value="${j}" required ${q && q.picks[i] === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}${q && q.picks[i] !== a ? `<p class="small">${esc(QUIZ[i][3])}</p>` : ''}</fieldset>`).join('')}
        <div class="st-go"><button class="btn sm">Check answers</button>${q ? pill(q.right === QUIZ.length ? 'good' : 'warn', `${q.right} of ${QUIZ.length} right`) : best != null ? pill('muted', `Best so far: ${best} of ${QUIZ.length}`) : ''}</div></form>`;
  }

  OS.register('explorer', {
    title: 'Human body explorer', icon: 'explorer',
    render() {
      const i = HX.sec, [k, t] = SECTIONS[i];
      if (!(load().seen || {})[k]) store((p) => { p.seen = { ...(p.seen || {}), [k]: true }; });
      const P = load(), seen = P.seen || {};
      const body = { what, layers, start, controls, try: tryFirst, deeper, who }[k](P);
      const online = typeof navigator === 'undefined' || navigator.onLine !== false;
      return `${OS.ui.head('Real human tissue in 3D', 'Human body explorer', 'A guided tour of real human tissue you can explore in 3D, starting with H01: one cubic millimetre of human brain, mapped cell by cell.', `<a class="btn ghost" href="#aibio">${icon('aibio', 16)} AI in biology</a> <a class="btn ghost" href="#atlas">${icon('atlas', 16)} Body atlas</a>`)}
        <div class="hx">${online ? '' : '<div class="banner warn" role="status">You are offline. The guide works, but the H01 viewer needs an internet connection.</div>'}
        <div class="ac-wrap"><nav class="ac-nav" aria-label="Explorer sections"><ol>${SECTIONS.map(([sk, st], j) => `<li><button class="${j === i ? 'on' : ''}" ${j === i ? 'aria-current="step"' : ''} data-act="hx-sec" data-i="${j}"><b>${j + 1}</b> ${esc(st)} ${seen[sk] ? '<span class="hx-tick" aria-label="read">✓</span>' : ''}</button></li>`).join('')}</ol></nav>
          <section class="card ac-lesson"><div class="card-h"><h2>${i + 1} · ${esc(t)}</h2><span class="muted small">${Object.keys(seen).length} of ${SECTIONS.length} read</span></div>${body}
            <div class="st-go">${nextBtn(i)}</div></section></div>
        ${OS.outsideCard ? OS.outsideCard('neurounknown', 'Zoom out from this tissue to the whole brain: pick any structure, system or condition and it lights up while the rest turns see-through, with MRI slices in three planes, the arteries and the cranial nerves.') : ''}
        <p class="fine">Education, not medical advice. The H01 viewer is a free site run by Google Research; it needs an internet connection and works best on a computer. H01 data by the Lichtman Lab (Harvard) and Connectomics at Google, shared under CC BY 4.0. Myo is not affiliated with either.</p></div>`;
    },
    mount(root) {
      const keys = (e) => { const g = e.target.closest && e.target.closest('.hx-f'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
      root.addEventListener('keydown', keys); return () => root.removeEventListener('keydown', keys);
    }
  });

  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('hx-sec', (el) => { HX.sec = clamp(+el.dataset.i || 0, 0, SECTIONS.length - 1); HX.quiz = null; OS.render(); top(); });
  OS.act('hx-feat', (el) => { if (FEATS.some((x) => x.k === el.dataset.k)) HX.feat = el.dataset.k; OS.render(); });
  OS.act('hx-step', (el) => { store((p) => { p.steps = p.steps || {}; p.steps[el.dataset.i] = !p.steps[el.dataset.i]; }); OS.render(); });
  OS.act('hx-view', (el) => { store((p) => { p.views = p.views || {}; p.views[el.dataset.k] = !p.views[el.dataset.k]; }); OS.render(); });
  OS.act('hx-quiz', (f) => { const picks = QUIZ.map((_, i) => { const x = f.querySelector(`input[name="q${i}"]:checked`); return x ? +x.value : -1; });
    if (picks.some((p) => p < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((p, i) => p === QUIZ[i][2]).length; HX.quiz = { picks, right }; store((p) => { p.quiz = Math.max(p.quiz || 0, right); }); OS.render(); });
  OS.act('hx-atlas', (el) => { if (OS.atlas) { OS.atlas.state.sys = el.dataset.k; OS.atlas.state.tab = 'systems'; } OS.go('atlas'); });
  OS.act('hx-learn', (el) => { if (OS.learn && OS.learn.open) OS.learn.open(el.dataset.k); else OS.go('learn'); });

  OS.explorer = { SECTIONS, FEATS, progress: load,
    status() { const n = Object.keys(load().seen || {}).length; return n ? [`${n} of ${SECTIONS.length} sections read`, n === SECTIONS.length ? 'good' : 'muted'] : ['Real human brain tissue in 3D', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIFE DASHBOARD: the whole life in 3D, wrapped around the body, with the log book circling it ═══
   Lives on the Body page (route "body", view "Life dashboard"), on top of the same BodyParts3D model (js/anatomy3d.js).
   Life spiral · every stage from the Body atlas (js/atlas.js), fertilisation at the feet to end of life above the head.
                 The part already lived is solid, the part ahead is dashed, and a marker shows where the member is now.
   Log ring    · a ring around the body at the chosen stage. Each spike is a slice of time, stacked by category, built
                 from every log book entry (js/logbook.js). Current stage: the last 12 months. Past stages: the whole stage.
   Side panel  · the stage, what changes in the body, typical capacity at that age, the member's log for it, Myo pages.
   Ages of log entries are worked out from the profile age, so they are approximate. Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const LD = { stage: null, bin: null };
  const YR = 365.25 * 864e5, END_AGE = 105, NB = 48;
  // categories on a dark 3D stage: fixed bright colours, the same in every colour scheme
  const CAT = { body: ['Body signals', '#ff7a8a'], symptom: ['Symptoms', '#ffb547'], labs: ['Labs', '#5fb4ff'], training: ['Training', '#7cf0a8'], food: ['Food', '#d4f56e'], sleep: ['Sleep', '#a98bff'], mind: ['Mind', '#ff8fd8'], scan: ['Scans', '#6fe3e3'], note: ['Notes and system', '#cfd8e8'] };
  const CAT_KEYS = Object.keys(CAT);
  // the spiral: 2.5 turns from the feet to above the head
  const R = 0.56, Y0 = -0.05, Y1 = 1.95, TURNS = 2.5, RING = 0.8;

  /* ── life model ── */
  const STG = () => (OS.atlas ? OS.atlas.STAGES : []);
  function spans() {
    const S = STG();
    return S.map((x, i) => ({ i, a: x[0], b: i < S.length - 1 ? S[i + 1][0] : END_AGE, n: x[1], t: x[2], go: x[3] || [], w: x[0] < 0 ? 0.45 : 1 }));
  }
  function life(s) {
    const set = !(s.profile && s.profile.unset) && +(s.profile && s.profile.age) > 0;
    const age = clamp(+(s.profile && s.profile.age) || 35, 0, END_AGE - 1);
    const sp = spans(), tot = sp.reduce((a, x) => a + x.w, 0);
    let c = 0; sp.forEach((x) => { x.c = c; c += x.w; });
    const here = sp.reduce((h, x) => (x.a <= age ? x.i : h), 0);
    const u = (g) => { g = clamp(g, sp[0].a, END_AGE); const x = sp.find((q) => g >= q.a && g < q.b) || sp[sp.length - 1]; return (x.c + x.w * clamp((g - x.a) / (x.b - x.a), 0, 1)) / tot; };
    const now = Date.now();
    const entries = OS.logbook ? OS.logbook.entries(s).map((e) => ({ ...e, age: age - (now - new Date(e.day + 'T12:00:00').getTime()) / YR })) : [];
    return { age, set, sp, here, u, entries, now };
  }
  // the slice of life the ring shows for a stage: [lo, hi] in years of age, or null for a stage still ahead
  function windowOf(L, i) {
    const x = L.sp[i];
    if (x.a > L.age) return null;
    if (i === L.here) return { lo: Math.max(x.a, L.age - 1), hi: L.age, label: x.a > L.age - 1 ? 'since this stage began' : 'the last 12 months' };
    return { lo: x.a, hi: x.b, label: 'the whole stage' };
  }
  function bins(L, i) {
    const W = windowOf(L, i); if (!W) return { W, B: [], n: 0, list: [] };
    const list = L.entries.filter((e) => e.age >= W.lo - 1e-6 && e.age <= W.hi + 1e-6);
    const B = Array.from({ length: NB }, (_, k) => ({ k, lo: W.lo + ((W.hi - W.lo) * k) / NB, hi: W.lo + ((W.hi - W.lo) * (k + 1)) / NB, n: 0, by: {}, list: [] }));
    list.forEach((e) => { const k = clamp(Math.floor(((e.age - W.lo) / (W.hi - W.lo || 1)) * NB), 0, NB - 1), b = B[k]; b.n++; b.by[e.cat] = (b.by[e.cat] || 0) + 1; b.list.push(e); });
    return { W, B, n: list.length, list };
  }
  const ageLabel = (a) => (a < 0 ? 'before birth' : a === 0 ? 'birth' : `${a}`);
  const spanLabel = (x) => (x.a < 0 ? 'Before birth' : x.b >= END_AGE ? `${x.a}+` : x.a === 0 ? 'Birth to 1' : `${x.a} to ${x.b}`);
  const dateAt = (L, a) => new Date(L.now - (L.age - a) * YR);
  const fmtD = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  /* ── side panel (HTML, updated in place so the 3D scene keeps running) ── */
  function side(s) {
    const L = life(s), i = LD.stage == null ? L.here : clamp(LD.stage, 0, L.sp.length - 1), x = L.sp[i], { W, B, n, list } = bins(L, i);
    const state = i === L.here ? pill('good', 'You are here') : x.a > L.age ? pill('muted', 'Ahead') : pill('muted', 'Lived');
    const at = i === L.here ? L.age : Math.max(0, Math.min(x.b, (x.a + x.b) / 2));
    const A = OS.atlas || {}, sys = (A.SYS || []).slice(0, 12);
    const changes = x.a < 0 ? [] : sys.map((y) => [y, x.a < 20 ? (A.KID || {})[y.k] : x.a >= 90 ? (A.END || {})[y.k] : y.ages]).filter(([, t]) => t);
    const meters = x.a < 0 ? '' : `<ul class="ld-meters">${(A.CURVES || []).map(([nm, fn, note]) => { const v = Math.round(clamp(fn(at), 0, 100)); return `<li title="${esc(note)}"><span>${esc(nm)}</span><i style="--v:${v}%"></i><b class="num">${v}%</b></li>`; }).join('')}</ul><p class="fine">Typical % of peak at age ${Math.round(at)} for someone who does not train. Training lifts these at every age.</p>`;
    const cnt = {}; list.forEach((e) => { cnt[e.cat] = (cnt[e.cat] || 0) + 1; });
    const max = Math.max(1, ...Object.values(cnt));
    const sel = LD.bin != null && B[LD.bin] && B[LD.bin].n ? B[LD.bin] : null, shown = (sel ? sel.list : list).slice(0, 6);
    const links = x.go.map((r) => (r === '@eol' ? '<a href="#atlas" data-act="ld-eol">End of life in the atlas</a>' : OS.views[r] ? `<a href="#${r}">${esc(OS.views[r].title)}</a>` : '')).filter(Boolean).join(' · ');
    const lived = L.sp.filter((q) => q.a <= L.age).length;
    return `<section class="card ld-tiles-card"><div class="lb-tiles ld-tiles">
        <div><span>Age</span><b class="num">${L.age}</b><em>${L.set ? 'from your profile' : '<a href="#profile">set it in Profile</a>'}</em></div>
        <div><span>Stage</span><b class="num">${lived} / ${L.sp.length}</b><em>${esc(L.sp[L.here].n)}</em></div>
        <div><span>Log entries</span><b class="num">${L.entries.length.toLocaleString()}</b><em>all time</em></div></div></section>
      <section class="card ld-stage-card"><div class="card-h"><div><span class="ld-eyebrow">${esc(spanLabel(x))}${x.a >= 0 && x.b < END_AGE ? ' years' : ''}</span><h2>${esc(x.n)}</h2></div>${state}</div>
        <p class="small">${esc(x.t)}</p>
        <div class="ld-step"><button class="btn ghost sm" data-act="ld-step" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Earlier stage"><span aria-hidden="true">←</span> Earlier</button><button class="btn ghost sm" data-act="ld-here" ${i === L.here ? 'disabled' : ''}>Now</button><button class="btn ghost sm" data-act="ld-step" data-d="1" ${i === L.sp.length - 1 ? 'disabled' : ''} aria-label="Later stage">Later <span aria-hidden="true">→</span></button></div>
        ${links ? `<p class="small at-go">In Myo: ${links}</p>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Your log ${W ? `<span class="muted small">· ${esc(W.label)}</span>` : ''}</h2>${W ? `<span class="muted small">${n.toLocaleString()} entr${n === 1 ? 'y' : 'ies'}</span>` : ''}</div>
        ${!W ? `<p class="small">This stage is still ahead of you. What you log now builds the record you will bring to it.</p>`
          : !n ? `<p class="small">Nothing in your log book from this stage${x.a < 0 || L.age - x.b > 3 ? '. Records from before you joined Myo can be added as notes, files or past lab results.' : ' yet.'}</p>`
          : `<ul class="ld-cats">${CAT_KEYS.filter((k) => cnt[k]).map((k) => `<li><i class="ld-sw" style="--c:${CAT[k][1]}"></i><span>${esc(CAT[k][0])}</span><i class="ld-bar" style="--v:${Math.round((cnt[k] / max) * 100)}%"></i><b class="num">${cnt[k]}</b></li>`).join('')}</ul>
            ${sel ? `<p class="small ld-sel"><b>${esc(fmtD(dateAt(L, sel.lo)))} to ${esc(fmtD(dateAt(L, sel.hi)))}</b> · ${sel.n} entr${sel.n === 1 ? 'y' : 'ies'} <button class="link small" data-act="ld-bin" data-k="">Show all</button></p>` : '<p class="fine">Tap a spike on the ring to see that stretch of time.</p>'}
            <ul class="ld-list">${shown.map((e) => `<li><i class="ld-sw" style="--c:${(CAT[e.cat] || CAT.note)[1]}"></i><div><b>${esc(e.title)}</b><span class="small muted">${esc(fmtD(new Date(e.day + 'T12:00:00')))}${e.detail ? ' · ' + esc(e.detail) : ''}</span></div></li>`).join('')}</ul>`}
        <div class="ld-acts"><a class="btn sm" href="#logbook">${icon('logbook', 14)} Open log book</a></div></section>
      ${changes.length ? `<section class="card"><div class="card-h"><h2>What changes in the body</h2></div><ul class="at-links ld-changes">${changes.slice(0, 5).map(([y, t]) => `<li><b>${esc(y.n)}</b><span class="small">${esc(t)}</span></li>`).join('')}</ul><p class="small at-go"><a href="#atlas" data-act="ld-atlas">All twelve systems in the Body atlas</a></p></section>` : ''}
      ${meters ? `<section class="card"><div class="card-h"><h2>Typical capacity at this age</h2></div>${meters}</section>` : ''}
      <section class="card"><div class="card-h"><h2>Every stage</h2></div>
        <ol class="ld-stages">${L.sp.map((q) => `<li><button class="chip-btn ${q.i === i ? 'on' : ''} ${q.i === L.here ? 'here' : ''}" aria-pressed="${q.i === i}" data-act="ld-stage" data-i="${q.i}">${esc(q.n)}</button></li>`).join('')}</ol>
        <p class="fine">Education, not medical advice. Stages and capacity curves are typical values; people vary. Ages of log entries are worked out from your profile age, so they are approximate.</p></section>`;
  }

  /* ── the 3D layer ── */
  let V = null;
  function layer(box) {
    const st = { T: null, G: null, L: null, ringY: 0, ringGoal: 0, spikes: null, map: [], nodes: [], you: null, sel: null, pts: [] };
    box.insertAdjacentHTML('beforeend', `<div class="ld-labels" aria-hidden="false"></div>
      <div class="ld-hud"><b class="ld-hud-t"></b><span class="ld-hud-s"></span><ul class="ld-legend">${CAT_KEYS.map((k) => `<li><i style="--c:${CAT[k][1]}"></i>${esc(CAT[k][0])}</li>`).join('')}</ul></div>`);
    const labels = box.querySelector('.ld-labels'), hudT = box.querySelector('.ld-hud-t'), hudS = box.querySelector('.ld-hud-s');
    const P = (u, r = R) => { const a = u * TURNS * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * r, Y0 + u * (Y1 - Y0), Math.sin(a) * r]; };

    function build(T, scene) {
      st.T = T; const L = st.L = life(OS.state), G = st.G = new T.Group(); scene.add(G);
      const uNow = L.u(L.age), N = 720;
      // lived part: a glowing tube; ahead: a dashed line
      const curve = (u0, u1) => { const pts = []; for (let k = 0; k <= N; k++) { const u = u0 + ((u1 - u0) * k) / N; pts.push(new T.Vector3(...P(u))); } return pts; };
      const lived = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curve(0, uNow)), 480, 0.0065, 6, false), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false }));
      G.add(lived);
      const ahead = new T.Line(new T.BufferGeometry().setFromPoints(curve(uNow, 1)), new T.LineDashedMaterial({ color: 0x7f9cc8, dashSize: 0.025, gapSize: 0.018, transparent: true, opacity: 0.7 }));
      ahead.computeLineDistances(); G.add(ahead);
      // a stage node at the start of each stage
      const sg = new T.SphereGeometry(1, 16, 12);
      st.nodes = L.sp.map((x) => { const p = P(L.u(x.a)), m = new T.Mesh(sg, new T.MeshBasicMaterial({ color: x.a <= L.age ? 0xbfe6ff : 0x7f9cc8, transparent: true, opacity: 0.95 })); m.position.set(...p); m.scale.setScalar(0.016); G.add(m); return { m, p, x }; });
      // you are here
      st.you = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0xffffff })); st.you.position.set(...P(uNow)); st.you.scale.setScalar(0.028); G.add(st.you);
      st.halo = new T.Mesh(new T.RingGeometry(0.04, 0.048, 40), new T.MeshBasicMaterial({ color: 0x7cf0a8, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); st.halo.position.copy(st.you.position); G.add(st.halo);
      // the log ring and its spikes
      st.ring = new T.Group(); G.add(st.ring);
      const base = new T.Mesh(new T.RingGeometry(RING - 0.003, RING + 0.003, 128), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      base.rotation.x = -Math.PI / 2; st.ring.add(base);
      const tick = new T.BoxGeometry(0.004, 0.02, 0.004), tm = new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.6 });
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 - Math.PI / 2, t = new T.Mesh(tick, tm); t.position.set(Math.cos(a) * RING, 0.01, Math.sin(a) * RING); st.ring.add(t); }
      // the start of the ring's time window
      st.start = new T.Mesh(new T.BoxGeometry(0.006, 0.09, 0.006), new T.MeshBasicMaterial({ color: 0xffffff })); st.start.position.set(0, 0.045, -RING); st.ring.add(st.start);
      labels.innerHTML = L.sp.map((x) => `<button type="button" class="ld-lab ${x.i === L.here ? 'here' : ''}" data-act="ld-stage" data-i="${x.i}" aria-label="${esc(x.n)}, ${esc(spanLabel(x))}"><i></i><span>${esc(x.n)}</span></button>`).join('');
      setStage(LD.stage == null ? L.here : LD.stage, true);
    }
    function spikes() {
      const T = st.T, L = st.L, i = LD.stage == null ? L.here : LD.stage, { B } = bins(L, i);
      if (st.spikes) { st.ring.remove(st.spikes); st.spikes.geometry.dispose(); st.spikes.material.dispose(); st.spikes.dispose(); st.spikes = null; }
      st.map = [];
      const max = Math.max(1, ...B.map((b) => b.n)), segs = [];
      B.forEach((b) => { let y = 0; const h = (b.n / max) * 0.3; CAT_KEYS.forEach((k) => { if (!b.by[k]) return; const hh = Math.max(0.006, h * (b.by[k] / b.n)); segs.push({ b: b.k, k, y, hh }); y += hh; }); });
      if (!segs.length) return;
      const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff }), segs.length), m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), ps = new T.Vector3(), col = new T.Color();
      segs.forEach((g, n) => {
        const a = ((g.b + 0.5) / NB) * Math.PI * 2 - Math.PI / 2, on = LD.bin == null || LD.bin === g.b;
        q.setFromAxisAngle(new T.Vector3(0, 1, 0), -a); sc.set(0.022, g.hh, 0.022); ps.set(Math.cos(a) * RING, 0.004 + g.y + g.hh / 2, Math.sin(a) * RING);
        m.compose(ps, q, sc); mesh.setMatrixAt(n, m); col.set(CAT[g.k][1]); if (!on) col.multiplyScalar(0.35); mesh.setColorAt(n, col); st.map[n] = g.b;
      });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      st.spikes = mesh; st.ring.add(mesh);
    }
    function setStage(i, first) {
      const L = st.L; if (!L) return; i = clamp(i, 0, L.sp.length - 1);
      const x = L.sp[i], W = windowOf(L, i), at = i === L.here ? L.age : W ? (W.lo + W.hi) / 2 : (x.a + Math.min(x.b, END_AGE)) / 2;
      st.ringGoal = P(L.u(at))[1]; if (first) st.ringY = st.ringGoal;
      st.nodes.forEach((n) => { const on = n.x.i === i; n.m.scale.setScalar(on ? 0.026 : 0.016); n.m.material.color.set(on ? 0xffffff : n.x.a <= L.age ? 0xbfe6ff : 0x7f9cc8); });
      spikes();
      const { n } = bins(L, i);
      hudT.textContent = `${x.n} · ${spanLabel(x)}`;
      hudS.textContent = !W ? 'Ahead of you' : n ? `Your log, ${W.label}: ${n.toLocaleString()} entr${n === 1 ? 'y' : 'ies'}` : `Your log, ${W.label}: nothing recorded`;
      labels.querySelectorAll('.ld-lab').forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
    }
    function frame(t, dt, cam, w, h, calm) {
      if (!st.G) return;
      st.ringY += (st.ringGoal - st.ringY) * (1 - Math.pow(0.004, dt)); st.ring.position.y = st.ringY;
      const p = calm ? 1 : 1 + 0.35 * Math.sin(t * 2.6); st.halo.scale.setScalar(p); st.halo.lookAt(cam.position);
      cam.updateMatrixWorld();
      const v = new st.T.Vector3(), ax = new st.T.Vector3();
      labels.querySelectorAll('.ld-lab').forEach((b) => {
        const n = st.nodes[+b.dataset.i]; if (!n) return;
        v.set(...n.p).project(cam);
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
        ax.set(0, n.p[1], 0); const behind = cam.position.distanceTo(new st.T.Vector3(...n.p)) > cam.position.distanceTo(ax) + 0.05;
        b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; b.classList.toggle('back', behind); b.hidden = v.z > 1;
      });
    }
    function pick(ray) {
      if (!st.spikes) return false;
      const hit = ray.intersectObject(st.spikes, false)[0]; if (!hit) return false;
      const b = st.map[hit.instanceId]; LD.bin = LD.bin === b ? null : b; spikes(); paint(); return true;
    }
    return { build, frame, pick, setStage, destroy() { st.G = null; } };
  }

  function paint() { const el = document.querySelector('.ld-side'); if (el) el.innerHTML = side(OS.state); }
  function go(i) { LD.stage = i; LD.bin = null; if (V) V.setStage(i); paint(); }

  OS.act('ld-stage', (el) => go(+el.dataset.i));
  OS.act('ld-step', (el) => { const L = life(OS.state), i = LD.stage == null ? L.here : LD.stage; go(clamp(i + +el.dataset.d, 0, L.sp.length - 1)); });
  OS.act('ld-here', () => go(life(OS.state).here));
  OS.act('ld-bin', (el) => { LD.bin = el.dataset.k === '' ? null : +el.dataset.k; if (V) V.setStage(LD.stage == null ? life(OS.state).here : LD.stage); paint(); });
  OS.act('ld-atlas', () => { if (OS.atlas) { OS.atlas.state.tab = 'you'; } OS.go('atlas'); });
  OS.act('ld-open', () => { LD.stage = null; LD.bin = null; if (OS.bodyView) OS.bodyView('life'); });
  OS.act('ld-eol', () => { if (OS.atlas) { OS.atlas.state.tab = 'eol'; } OS.go('atlas'); });

  OS.lifedash = {
    render(s) {
      return `<div class="body-grid ld">
        <section class="a3d-stage a3d-full ld-stage" aria-label="3D life dashboard: your body with every life stage spiralling around it, and your log book as a ring at the chosen stage. The same information is in the panel beside it."></section>
        <aside class="body-side ld-side" aria-live="polite">${side(s)}</aside></div>`;
    },
    mount(root) {
      const box = root.querySelector('.ld-stage'); if (!box || !OS.Anatomy) return;
      let lay = null;
      const v = OS.Anatomy.viewer(box, { mode: 'full', view: 'life', systems: OS.Anatomy.PRESETS.organs,
        onScene: (T, scene) => { if (lay) lay.build(T, scene); },
        onFrame: (...a) => { if (lay) lay.frame(...a); },
        onPick: (ray) => !!(lay && lay.pick(ray)),
        onDestroy: () => { if (lay) lay.destroy(); } });
      lay = layer(box); V = lay;
      return () => { v.destroy(); V = null; };
    },
    life, bins, state: LD
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — AI IN BIOLOGY: how AI models molecules and cells, explained ═══
   Seven short sections, built from two public sources (cited in the page):
   · Isomorphic Labs, isomorphiclabs.com: AI drug design after AlphaFold, the Isomorphic Labs Drug Design Engine
   · Google, "CellGemma: Predicting cell responses to help accelerate cancer research" (1 December 2026), an open
     model that predicts how human cells respond to drugs, immune signals and gene edits
   1 Why AI for biology · 2 Proteins and their shapes (offline drawing) · 3 Designing a medicine (step-through pipeline)
   4 Cells as sentences (interactive illustration with invented numbers, clearly labelled) · 5 From prediction to the lab
   6 What it means for you (how to read headlines) · 7 In Myo, sources and a three-question check
   Section 3 also lists the open models anyone can download for protein design and structure prediction, with what each
   one does, and one worked example of the whole chain (a designed blocker for the common-cold virus's protease) that
   shows why a design is a long way from a medicine: a drug against that exact target, ruprintrivir, helped in
   deliberate-infection trials but not enough in natural colds, and was dropped (Hayden 2003, Patick 2006).
   Myo is not affiliated with Isomorphic Labs, Google or Google DeepMind, and uses no logos of theirs. Nothing here
   connects to their models: CellGemma's open weights need a GPU and single-cell gene data that Myo does not collect.
   Progress stays in this browser. Education, not medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const KEY = 'myo-aibio';
  const AI = { sec: 0, step: 0, iv: 'drug', quiz: null };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const store = (fn) => { const p = load(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };

  const SRC = {
    iso: ['Isomorphic Labs, home page', 'https://www.isomorphiclabs.com/', 'Read 2 December 2026'],
    cg: ['Google, "CellGemma: Predicting cell responses to help accelerate cancer research" (S. Azizi and J. Barral, Google DeepMind)', 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/', 'Published 1 December 2026'],
    pre: ['CellGemma preprint: "Predicting Transcriptional Responses to Diverse Perturbations with CellGemma"', 'https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf', 'PDF'],
    card: ['CellGemma model card and benchmarks', 'https://gemma.ai/models/cellgemma/model-card/', ''],
    hf: ['CellGemma weights on Hugging Face (google/cellgemma-e4b)', 'https://huggingface.co/google/cellgemma-e4b', 'Apache 2.0']
  };
  const ext = (k, label, cls = 'btn ghost sm') => `<a class="${cls}" href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span><span class="sr"> (opens a new tab)</span></a>`;
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">${k === 'iso' ? 'Isomorphic Labs' : 'Google'}<span class="sr"> (source, opens a new tab)</span></a></sup>`;

  const SECTIONS = [['why', 'Why AI for biology'], ['proteins', 'Proteins and their shapes'], ['design', 'Designing a medicine'], ['cells', 'Cells as sentences'], ['lab', 'From prediction to the lab'], ['you', 'What it means for you'], ['myo', 'In Myo, sources and a check']];

  // links into Myo: [label, kind, target]
  const learn = (u, t) => [`Learn: ${t}`, 'learn', u];
  const page = (r) => [null, 'page', r];
  const atlas = (k, t) => [`Body atlas: ${t}`, 'atlas', k];
  const myoLink = ([label, kind, t]) => kind === 'page'
    ? (OS.views[t] ? `<a class="chip-btn" href="#${t}">${esc(OS.views[t].title)}</a>` : '')
    : `<button type="button" class="chip-btn" data-act="ai-${kind}" data-k="${t}">${esc(label)}</button>`;
  const inMyo = (xs) => `<p class="small ai-in">In Myo: ${xs.map(myoLink).filter(Boolean).join(' ')}</p>`;

  /* the ruprintrivir trials, cited in section 3: [label, PubMed id] */
  const COLD = [['Hayden 2003', 14638501], ['Patick 2006', 16675037]];
  const pm = (i) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${COLD[i][1]}/" target="_blank" rel="noopener noreferrer">${esc(COLD[i][0])}</a>`;

  /* open models for protein design and structure prediction: [name, who made it, what it does, code] */
  const OPEN = [
    ['RFdiffusion3', 'Baker Lab, Institute for Protein Design', 'Grows a new protein shape out of noise until it clamps onto the spots you point at.', 'https://github.com/RosettaCommons/foundry'],
    ['ProteinMPNN', 'Baker Lab', 'Reads a shape and works out which amino acids fold into it.', 'https://github.com/dauparas/ProteinMPNN'],
    ['AlphaFold3', 'Google DeepMind', 'Predicts whether a sequence folds into the shape you wanted and binds the target. Free for non-commercial research.', 'https://github.com/google-deepmind/alphafold3'],
    ['Chai-1', 'Chai Discovery', 'A second opinion: open structure and interaction prediction, used to cross-check designs.', 'https://github.com/chaidiscovery/chai-lab'],
    ['RoseTTAFold All-Atom', 'Baker Lab', 'Models the protein with small molecules and ions in place, so the pocket is modelled as it really is.', 'https://github.com/baker-laboratory/RoseTTAFold-All-Atom'],
    ['Boltz', 'MIT', 'Ranks surviving designs by how tightly they should hold on.', 'https://github.com/jwohlwend/boltz']
  ];

  /* the drug design pipeline: [title, what happens, where AI helps] */
  const PIPE = [
    ['Pick a target', 'Find a molecule in the body, usually a protein, whose activity drives a disease.', 'Models that read biology at scale help suggest which targets matter.'],
    ['Know its shape', 'A protein\'s 3D shape decides what can bind to it. Lab methods to measure shapes can take months or years.', 'AlphaFold showed AI can predict the 3D structure of proteins and how they interact.'],
    ['Design candidates', 'Chemists look for a molecule that fits the target. The number of possible drug-like molecules is far too large to test one by one.', 'Generative models propose new molecules and learn how to search that huge chemical space.'],
    ['Predict how they behave', 'A good candidate must act on its target, leave similar molecules in the body alone, and be safe.', 'Predictive models estimate binding, selectivity and other properties before anything is made.'],
    ['Make and test them', 'The best candidates are made and tested on cells and in animal studies.', 'Lab results go back into the models so the next round of designs is better.'],
    ['Clinical trials', 'People take part in trials in three phases to show safety and benefit. Most candidates do not make it, and this takes years.', 'AI can help choose candidates and design studies, but trials still decide.']
  ];

  /* the cell-sentence illustration. Gene names are real; every change is invented to show the idea. */
  const GENES = ['ACTB', 'GAPDH', 'EEF1A1', 'VIM', 'B2M', 'HLA-A', 'MKI67', 'TOP2A', 'CDK1', 'GPNMB', 'IFIT1', 'BCL2'];
  const IV = {
    drug: { n: 'A small-molecule drug', d: 'A chemical medicine. The model reads its molecular structure.', up: ['GPNMB', 'HLA-A'], down: ['MKI67', 'TOP2A'] },
    cyto: { n: 'An immune signal (cytokine)', d: 'A protein immune cells use to talk to each other. The model reads the local protein network around its target.', up: ['IFIT1', 'HLA-A', 'B2M'], down: ['MKI67'] },
    crispr: { n: 'A CRISPR gene edit', d: 'Switching one gene off. The model reads the protein network around that gene.', up: ['BCL2'], down: ['CDK1', 'MKI67', 'TOP2A'] },
    real: { n: 'A treatment seen in patient tumour data', d: 'Real-world treatments recorded in patient tumour datasets.', up: ['BCL2', 'VIM'], down: ['HLA-A'] }
  };
  function sentence(iv) {
    const I = IV[iv], rank = GENES.map((g, i) => ({ g, v: 100 - i * 7 + (I.up.includes(g) ? 38 : 0) - (I.down.includes(g) ? 38 : 0) })).sort((a, b) => b.v - a.v);
    return rank;
  }

  /* ── offline drawing: from a chain to a folded protein with a pocket and a small molecule ── */
  function foldSVG() {
    const beads = Array.from({ length: 14 }, (_, i) => `<circle class="ai-bead" cx="${18 + i * 14}" cy="${60 + Math.sin(i * 1.1) * 10}" r="5"/>`).join('');
    return `<svg class="ai-fold" viewBox="0 0 520 150" role="img" aria-label="A protein starts as a chain of amino acids, folds into a 3D shape with a pocket, and a small molecule designed to fit binds in the pocket.">
      <g>${beads}<text class="ai-lab" x="110" y="118" text-anchor="middle">1 · Chain of amino acids</text></g>
      <path class="ai-arrow" d="M218 64 h28 m-8 -7 l8 7 l-8 7"/>
      <g transform="translate(330 66)"><path class="ai-prot" d="M-58 -10 C -62 -46, -14 -56, 8 -40 C 26 -54, 64 -40, 58 -8 C 70 18, 40 50, 6 44 C -26 56, -64 34, -58 -10 Z"/>
        <path class="ai-pocket" d="M30 -18 C 14 -14, 12 6, 30 10"/><path class="ai-helix" d="M-40 -14 q8 -10 16 0 t16 0 t16 0 M-36 18 q8 -10 16 0 t16 0"/>
        <text class="ai-lab" x="0" y="72" text-anchor="middle">2 · Folded 3D shape</text></g>
      <g transform="translate(470 58)"><path class="ai-mol" d="M0 -14 l12 7 v14 l-12 7 l-12 -7 v-14 z"/><circle class="ai-mol-dot" cx="0" cy="0" r="3"/>
        <text class="ai-lab" x="-6" y="80" text-anchor="middle">3 · A molecule that fits</text></g>
      <path class="ai-arrow dash" d="M452 60 C 420 58, 400 50, 372 52"/></svg>`;
  }

  /* ── sections ── */
  function why() {
    return `<p>Your body runs on molecules and cells. Tens of thousands of different proteins do most of the work, and each cell switches thousands of genes up and down to respond to what is around it. That is far more than people can test one at a time in a lab.</p>
      <p>AI research groups are building models that learn these patterns from huge datasets, so scientists can test ideas on a computer first and take only the most promising ones to the lab bench. This page explains two public examples, in plain language:</p>
      <ul class="cs-list"><li><b>Molecules: designing medicines</b><span class="small">Isomorphic Labs, founded in 2021 after AlphaFold, builds AI models to design new medicines.${cite('iso')}</span></li>
        <li><b>Cells: predicting how they respond</b><span class="small">CellGemma, an open model from Google DeepMind, predicts how human cells respond to drugs, immune signals and gene edits.${cite('cg')}</span></li></ul>
      <div class="banner"><b>Research, not medical care.</b> These are research tools for scientists. They do not diagnose anyone, and nothing here is a treatment you can get.</div>
      ${inMyo([learn('cells', 'Cells'), learn('dna', 'DNA, genes and proteins'), page('explorer')])}`;
  }
  function proteins() {
    return `<p>Proteins are chains of building blocks called amino acids. Each chain folds into a precise 3D shape, and the shape decides what the protein does and what can bind to it. Many medicines work by fitting into a pocket on a protein, like a key in a lock.</p>
      <figure class="ai-fig">${foldSVG()}<figcaption class="fine">A simplified drawing, not a real protein.</figcaption></figure>
      <p>Working out a protein's shape in the lab can take months or years. When Google DeepMind researchers built AlphaFold, they showed that AI could predict the 3D structure of proteins and how they interact.${cite('iso')}</p>
      <p>Isomorphic Labs makes a point that matters: a predicted structure is not a medicine. A medicine has to change what its target does, leave similar molecules in the body alone, and in the end safely change the course of a disease.${cite('iso')}</p>
      ${inMyo([learn('dna', 'DNA, genes and proteins'), page('biochem'), atlas('digestive', 'how food becomes building blocks')])}`;
  }
  function design() {
    const i = clamp(AI.step, 0, PIPE.length - 1), [t, d, ai] = PIPE[i];
    return `<p>Making a medicine is a long chain of steps. Isomorphic Labs combines its own AI with lab science, and brings its predictive and generative models together in what it calls the Isomorphic Labs Drug Design Engine (IsoDDE).${cite('iso')} It says its lead internal programmes are now advancing towards the clinic, which means they have not yet been tested in people.${cite('iso')}</p>
      <ol class="ai-pipe" aria-label="Steps in making a medicine">${PIPE.map(([pt], j) => `<li><button type="button" class="${j === i ? 'on' : ''} ${j < i ? 'past' : ''}" aria-current="${j === i ? 'step' : 'false'}" data-act="ai-step" data-i="${j}"><b>${j + 1}</b><span>${esc(pt)}</span></button></li>`).join('')}</ol>
      <div class="ai-stepcard" aria-live="polite"><h3>${i + 1} · ${esc(t)}</h3><dl><dt>What happens</dt><dd>${esc(d)}</dd><dt>Where AI helps</dt><dd>${esc(ai)}</dd></dl>
        <div class="st-go"><button type="button" class="btn ghost sm" data-act="ai-step" data-i="${i - 1}" ${i === 0 ? 'disabled' : ''}><span aria-hidden="true">←</span> Back</button><button type="button" class="btn ghost sm" data-act="ai-step" data-i="${i + 1}" ${i === PIPE.length - 1 ? 'disabled' : ''}>Next step <span aria-hidden="true">→</span></button></div></div>
      <p class="small">The company says it works across modalities, meaning different kinds of medicine, not only small chemical drugs.${cite('iso')}</p>
      <h3 class="ai-h3">The open models anyone can download</h3>
      <p class="small">Several of the models behind this work are published openly, with code on GitHub. They run on one strong graphics card. They are research tools for scientists, not apps: the output is a predicted molecule that still has to be built and tested.</p>
      <ul class="ai-models">${OPEN.map(([n, by, d, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(n)}</b> <span aria-hidden="true">↗</span></a> <span class="muted small">${esc(by)}</span><span class="small block">${esc(d)}</span></li>`).join('')}</ul>
      <h3 class="ai-h3">A worked example, and why it isn’t a cure</h3>
      <p class="small">People use these models on real targets. One that circulates online: the viruses behind most common colds (rhinoviruses, with more than 160 types) all need a protease, a molecular pair of scissors that cuts one long viral protein into working parts. Block the scissors and the virus can’t assemble. The chain is: swab, read the virus’s RNA, design a blocker with the models above, print the DNA, build the protein, test it on human airway cells.</p>
      <p class="small">Each step is real, and the first three now run on a laptop. But the last step is where medicines usually stop. Ruprintrivir, a nasal spray designed against exactly this rhinovirus protease, blocked the virus strongly in the laboratory. In trials where volunteers were deliberately infected, it cut daily symptom scores by about a third and lowered how much virus people carried, yet it did not stop them catching colds (${pm(0)}). In people with ordinary, naturally caught colds the benefit was not enough, and development was dropped (${pm(1)}). A design that binds its target is the beginning of a medicine, not the end of one: safety, dose, reaching the right place in the nose, and whether people actually feel better all come after.</p>
      ${inMyo([page('evidence'), page('enhance'), page('immune')])}`;
  }
  function cells() {
    const I = IV[AI.iv] || IV.drug, rank = sentence(AI.iv);
    return `<p>Every cell keeps some genes busy and others quiet. CellGemma describes a cell as a <b>cell sentence</b>: its active genes listed in order, from most to least active. It has a dedicated token for each of nearly 20,000 human genes, so it reads each gene as one whole word.${cite('cg')}</p>
      <p>Given a starting cell (from a patient tumour, an immune cell or a lab cell line) and a treatment, it predicts how that particular cell will respond differently from the average response. Its output is a short list of the genes that go up or down.${cite('cg')}</p>
      <div class="ai-demo"><div class="hx-chips" role="group" aria-label="Choose a kind of treatment">${Object.entries(IV).map(([k, x]) => `<button type="button" class="chip-btn${k === AI.iv ? ' on' : ''}" aria-pressed="${k === AI.iv}" data-act="ai-iv" data-k="${k}">${esc(x.n)}</button>`).join('')}</div>
        <p class="small">${esc(I.d)}</p>
        <div class="ai-sent" aria-live="polite"><div><h4>Cell sentence after the treatment</h4><ol class="ai-genes">${rank.map((x) => `<li class="${I.up.includes(x.g) ? 'up' : I.down.includes(x.g) ? 'down' : ''}"><code>${esc(x.g)}</code><i style="--v:${clamp(x.v, 8, 100)}%"></i></li>`).join('')}</ol></div>
          <div><h4>What the model reports</h4><p class="small">Only the genes that shift compared with the average response:</p>
            <ul class="ai-shift">${I.up.map((g) => `<li class="up"><span aria-hidden="true">▲</span> <code>${esc(g)}</code> <span class="sr">goes</span> up</li>`).join('')}${I.down.map((g) => `<li class="down"><span aria-hidden="true">▼</span> <code>${esc(g)}</code> <span class="sr">goes</span> down</li>`).join('')}</ul></div></div>
        <p class="fine"><b>Illustration only.</b> The gene names are real, but every change shown here is invented to explain the idea. This is not output from CellGemma and says nothing about you or any treatment.</p></div>
      <div class="lb-tiles"><div><span>Trained on</span><b>564M+</b><em>cell states</em></div><div><span>Treatment types</span><b>4</b><em>drugs, cytokines, CRISPR, real-world</em></div><div><span>Runs on</span><b>1 GPU</b><em>a single workstation</em></div></div>
      <p class="small">It is built on the Gemma 4 E4B architecture, about one-sixth the size of Google's 27B cell model from last year. Google reports it captures nearly 50% more true biological signal than a simple average, and was the only model in its study to beat the population average on all 32 benchmark tests.${cite('cg')} It can also model several genetic changes at once, to explore how cancer finds backup routes to survive treatment.${cite('cg')}</p>
      ${inMyo([learn('cells', 'Cells'), learn('dna', 'DNA, genes and proteins'), learn('immunity', 'Immunity')])}`;
  }
  function lab() {
    return `<p>A prediction only counts if it holds up in real cells. Google and its academic partners gave CellGemma a cancer research problem and checked the answer in the lab.${cite('cg')}</p>
      <ol class="ai-story">
        <li><b>The problem</b><span class="small">CAR T therapy engineers a person's immune cells to find cancer cells that carry a particular marker on their surface. It has transformed treatment of some blood cancers, but tumour cells with too little of the marker can escape.</span></li>
        <li><b>The search</b><span class="small">The team ran over a million virtual experiments: switching off each of nearly 20,000 genes and trying 15,000 drugs, looking for ways to raise a surface marker called GPNMB.</span></li>
        <li><b>The lab test</b><span class="small">Researchers tried the top-ranked drugs on thyroid cancer cells grown in the lab that had little or no GPNMB. Several raised it.</span></li>
        <li><b>The result</b><span class="small">Tumour cells treated first with one of these drugs were cleared by GPNMB CAR T cells in the dish. CAR T cells alone could not clear them.</span></li></ol>
      <div class="banner warn"><b>What this is, and is not.</b> This is an early lab result in cells in a dish, a proof of concept. It is not a treatment, it has not been tested in people, and it does not tell anyone what to take.</div>
      ${inMyo([learn('cancer', 'Cancer biology'), learn('immunity', 'Immunity'), page('cancer')])}`;
  }
  function you() {
    return `<p>You will see more headlines like "AI finds a new drug" or "AI predicts how cancer responds". These questions help you read them:</p>
      <ul class="cs-list ai-check">
        <li><b>Where was it tested?</b><span class="small">On a computer, in cells in a dish, in animals, or in people? Only results in people tell you about real benefit and safety.</span></li>
        <li><b>How far along is it?</b><span class="small">Lab results usually take years of trials to become a medicine, if they ever do. Most candidates stop along the way.</span></li>
        <li><b>Who checked it?</b><span class="small">A company blog, a preprint and a peer-reviewed paper are different levels of checking. Independent repeats count most.</span></li>
        <li><b>Is it a tool or a treatment?</b><span class="small">Models like these help scientists choose what to test next. They are not something you can take, and they do not diagnose you.</span></li></ul>
      <p>For your own health, the basics in Myo still matter most: screening on time, sleep, movement, food and your lab results reviewed with a clinician. If you have cancer, ask your care team about clinical trials that fit you.</p>
      ${inMyo([page('cancer'), page('biology'), page('evidence'), page('care')])}`;
  }
  function myo(P) {
    const q = AI.quiz, best = P.quiz;
    return `<h3>Can Myo connect to these models?</h3>
      <ul class="cs-list">
        <li><b>Isomorphic Labs</b><span class="small">Its drug design engine is used inside the company. There is no public tool to connect, and Myo does not claim any link to it.</span></li>
        <li><b>CellGemma</b> ${pill('muted', 'Open model, Apache 2.0')}<span class="small">The weights are free to download, and Google offers demos on Hugging Face, Google Colab and Google AI Studio.${cite('cg')} Wiring it into Myo would need three things Myo does not have today: gene-activity data from single cells (Myo stores blood test results, which are not cell sentences), a GPU server to run it (it cannot run in a phone or browser tab), and a research setting with ethics approval, because predicting treatment responses for a real person would be a medical claim. For now Myo explains it and links to it; nothing is sent to any model.</span></li></ul>
      <div class="st-go">${ext('hf', 'CellGemma on Hugging Face')}${ext('card', 'Model card')}</div>
      <h3>Sources</h3>
      <ol class="ai-src">${['iso', 'cg', 'pre'].map((k) => `<li><a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}<span class="sr"> (opens a new tab)</span></a>${SRC[k][2] ? ` <span class="muted small">· ${esc(SRC[k][2])}</span>` : ''}</li>`).join('')}</ol>
      <p class="fine">Myo is not affiliated with, endorsed by or partnered with Isomorphic Labs, Google or Google DeepMind. Their names are used only to describe their published research.</p>
      <h3>Check yourself</h3>
      <form data-submit="ai-quiz">${QUIZ.map(([qq, opts, a], i) => `<fieldset class="ac-q"><legend>${i + 1}. ${esc(qq)}</legend>${opts.map((o, j) => `<label class="${q ? (j === a ? 'ac-right' : q.picks[i] === j ? 'ac-wrong' : '') : ''}"><input type="radio" name="q${i}" value="${j}" ${q && q.picks[i] === j ? 'checked' : ''}> ${esc(o)}</label>`).join('')}${q ? `<p class="small">${esc(QUIZ[i][3])}</p>` : ''}</fieldset>`).join('')}
        <div class="st-go"><button class="btn sm">Check answers</button>${q ? pill(q.right === QUIZ.length ? 'good' : 'warn', `${q.right} of ${QUIZ.length} right`) : best != null ? pill('muted', `Best so far: ${best} of ${QUIZ.length}`) : ''}</div></form>`;
  }
  const QUIZ = [
    ['What did AlphaFold show AI could do?', ['Cure a disease', 'Predict the 3D structure of proteins', 'Replace clinical trials'], 1, 'AlphaFold predicts protein structures and how proteins interact. A structure is a starting point, not a medicine.'],
    ['In CellGemma, a "cell sentence" is…', ['A doctor\'s note about a cell', 'The cell\'s active genes, listed in order', 'The cell\'s full DNA sequence'], 1, 'It lists a cell\'s active genes from most to least active, so the model can read the cell like text.'],
    ['CellGemma\'s CAR T result was in cells in a lab dish. What does that mean for patients today?', ['It is a new approved treatment', 'It is an early lab result; it would still need trials in people', 'It means CAR T now works for every cancer'], 1, 'A lab proof of concept is an early step. Treatments must be tested in clinical trials before anyone can use them.']
  ];

  OS.register('aibio', {
    title: 'AI in biology', icon: 'aibio',
    render() {
      const i = AI.sec, [k, t] = SECTIONS[i];
      if (!(load().seen || {})[k]) store((p) => { p.seen = { ...(p.seen || {}), [k]: true }; });
      const P = load(), seen = P.seen || {};
      const body = { why, proteins, design, cells, lab, you, myo }[k](P);
      return `${OS.ui.head('Molecules and cells · outside research, explained', 'AI in biology', 'How AI is learning to predict protein shapes, design medicines and forecast how human cells respond, and what that does and does not mean for you.', `<a class="btn ghost" href="#explorer">${icon('explorer', 16)} Human body explorer</a>`)}
        <div class="hx ai"><div class="ac-wrap"><nav class="ac-nav" aria-label="AI in biology sections"><ol>${SECTIONS.map(([sk, st], j) => `<li><button class="${j === i ? 'on' : ''}" ${j === i ? 'aria-current="step"' : ''} data-act="ai-sec" data-i="${j}"><b>${j + 1}</b> ${esc(st)} ${seen[sk] ? '<span class="hx-tick" aria-label="read">✓</span>' : ''}</button></li>`).join('')}</ol></nav>
          <section class="card ac-lesson"><div class="card-h"><h2>${i + 1} · ${esc(t)}</h2><span class="muted small">${Object.keys(seen).length} of ${SECTIONS.length} read</span></div>${body}
            <div class="st-go">${i < SECTIONS.length - 1 ? `<button type="button" class="btn sm" data-act="ai-sec" data-i="${i + 1}">Next: ${esc(SECTIONS[i + 1][1])}</button>` : ''}</div></section></div>
        <p class="fine">Education, not medical advice. This page describes published outside research from Isomorphic Labs and Google DeepMind. Myo is not affiliated with either, and no data leaves your device here.</p></div>`;
    }
  });

  const top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; };
  OS.act('ai-sec', (el) => { AI.sec = clamp(+el.dataset.i || 0, 0, SECTIONS.length - 1); AI.quiz = null; OS.render(); top(); });
  OS.act('ai-step', (el) => { AI.step = clamp(+el.dataset.i || 0, 0, PIPE.length - 1); OS.render(); });
  OS.act('ai-iv', (el) => { if (IV[el.dataset.k]) AI.iv = el.dataset.k; OS.render(); });
  OS.act('ai-quiz', (f) => { const picks = QUIZ.map((_, i) => { const x = f.querySelector(`input[name="q${i}"]:checked`); return x ? +x.value : -1; });
    if (picks.some((p) => p < 0)) { OS.toast('Answer every question first'); return; }
    const right = picks.filter((p, i) => p === QUIZ[i][2]).length; AI.quiz = { picks, right }; store((p) => { p.quiz = Math.max(p.quiz || 0, right); }); OS.render(); });
  OS.act('ai-learn', (el) => { if (OS.learn && OS.learn.open) OS.learn.open(el.dataset.k); else OS.go('learn'); });
  OS.act('ai-atlas', (el) => { if (OS.atlas) { OS.atlas.state.sys = el.dataset.k; OS.atlas.state.tab = 'systems'; } OS.go('atlas'); });

  OS.aibio = { SECTIONS, SRC, progress: load, open(sec) { const i = SECTIONS.findIndex(([k]) => k === sec); AI.sec = i < 0 ? 0 : i; OS.go('aibio'); },
    status() { const n = Object.keys(load().seen || {}).length; return n ? [`${n} of ${SECTIONS.length} sections read`, n === SECTIONS.length ? 'good' : 'muted'] : ['Proteins, medicines and cell models', 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HEALTH RECORD: every input Myo can use, in one place ═══
   Lab panels  · CBC, metabolic, lipids, blood sugar, inflammation, iron, vitamins, liver, kidney, muscle. The 24 scored
                 markers stay in s.markers (and score); the rest live in s.record.labs with reference ranges by sex
   Hormones    · sex hormones (ranges by cycle phase or menopause), thyroid, adrenal and growth; the context of the draw
   History     · conditions, procedures, medicines (as the member takes them), allergies, family history, vaccines
   Intrinsic   · what you're born with or can't change quickly: ancestry, blood type, chronotype, genetics, life stage
   Extrinsic   · the exposome: work, movement, sleep timing, diet pattern, alcohol, smoking, stress, environment
   Vitals      · blood pressure, pulse, temperature, oxygen, breathing rate, waist, weight
   Medicines, allergies and conditions keep the medical ID up to date; family history fills cancer screening risk;
   dangerous values join Myo's red flags. Myo never interprets a result as a diagnosis and never advises doses. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate, uid } = OS;
  const TABS = [['over', 'Overview'], ['labs', 'Lab panels'], ['horm', 'Hormones'], ['hist', 'Medical history'], ['intr', 'Intrinsic'], ['extr', 'Extrinsic'], ['vitals', 'Vitals']];
  const RC = { tab: 'over', panel: 'cbc', hpanel: 'sex', phase: '', time: 'am' };

  /* ── the extended marker catalogue: [name, unit, normal range, optimal, plausible, danger, aliases] ──
     a range is [lo, hi], {M, F} by sex, or a function of the draw context; null = the lab's own range applies */
  const PH = (o) => (c) => (c.sex === 'M' ? o.M : o[c.phase] || null);
  const X = {
    wbc: ['White blood cells', '10³/µL', [4.0, 11.0], null, [0.1, 200], [2, 30], ['wbc', 'white blood cell count', 'white blood cells', 'leukocytes', 'white cell count']],
    rbc: ['Red blood cells', '10⁶/µL', { M: [4.5, 5.9], F: [4.1, 5.1] }, null, [1, 9], null, ['rbc', 'red blood cell count', 'red blood cells', 'erythrocytes']],
    hct: ['Hematocrit', '%', { M: [41, 53], F: [36, 46] }, null, [10, 80], [20, 60], ['hematocrit', 'hct']],
    mcv: ['MCV (red cell size)', 'fL', [80, 100], null, [40, 150], null, ['mcv', 'mean corpuscular volume']],
    mch: ['MCH', 'pg', [27, 33], null, [10, 50], null, ['mch', 'mean corpuscular hemoglobin']],
    mchc: ['MCHC', 'g/dL', [32, 36], null, [20, 45], null, ['mchc', 'mean corpuscular hemoglobin concentration']],
    rdw: ['RDW', '%', [11.5, 14.5], null, [5, 40], null, ['rdw', 'red cell distribution width', 'rdw cv']],
    plt: ['Platelets', '10³/µL', [150, 450], null, [1, 2000], [50, 1000], ['platelets', 'platelet count', 'plt']],
    neut: ['Neutrophils (absolute)', '10³/µL', [1.8, 7.7], null, [0, 100], [0.5, null], ['neutrophils absolute', 'absolute neutrophils', 'anc', 'neutrophils']],
    lymph: ['Lymphocytes (absolute)', '10³/µL', [1.0, 4.8], null, [0, 100], null, ['lymphocytes absolute', 'absolute lymphocytes', 'lymphocytes']],
    lymp: ['Lymphocytes (%)', '%', [20, 40], null, [0, 100], null, ['lymphocytes percent', 'lymphocyte percent', 'lymphocytes percentage', 'lymphocyte percentage']],
    mono: ['Monocytes (absolute)', '10³/µL', [0.2, 0.9], null, [0, 50], null, ['monocytes absolute', 'absolute monocytes', 'monocytes']],
    eos: ['Eosinophils (absolute)', '10³/µL', [0, 0.5], null, [0, 50], null, ['eosinophils absolute', 'absolute eosinophils', 'eosinophils']],
    baso: ['Basophils (absolute)', '10³/µL', [0, 0.2], null, [0, 10], null, ['basophils absolute', 'absolute basophils', 'basophils']],
    mpv: ['MPV (platelet size)', 'fL', [7.5, 11.5], null, [3, 20], null, ['mpv', 'mean platelet volume']],
    retic: ['Reticulocytes', '%', [0.5, 2.5], null, [0, 40], null, ['reticulocytes', 'reticulocyte count', 'retic']],
    na: ['Sodium', 'mmol/L', [135, 145], null, [90, 200], [125, 155], ['sodium']],
    k: ['Potassium', 'mmol/L', [3.5, 5.1], null, [1, 10], [3.0, 6.0], ['potassium']],
    cl: ['Chloride', 'mmol/L', [98, 107], null, [60, 140], null, ['chloride']],
    co2: ['Bicarbonate (CO₂)', 'mmol/L', [22, 29], null, [5, 50], null, ['co2', 'carbon dioxide', 'bicarbonate', 'total co2']],
    bun: ['Urea nitrogen (BUN)', 'mg/dL', [7, 20], null, [1, 200], null, ['bun', 'blood urea nitrogen', 'urea nitrogen']],
    creat: ['Creatinine', 'mg/dL', { M: [0.74, 1.35], F: [0.59, 1.04] }, null, [0.1, 20], [null, 4], ['creatinine', 'creatinine serum']],
    ca: ['Calcium', 'mg/dL', [8.6, 10.3], null, [3, 20], [7, 12], ['calcium', 'calcium serum']],
    alb: ['Albumin', 'g/dL', [3.5, 5.0], null, [1, 8], null, ['albumin', 'albumin serum']],
    tp: ['Total protein', 'g/dL', [6.0, 8.3], null, [2, 15], null, ['total protein', 'protein total']],
    glob: ['Globulin', 'g/dL', [1.9, 3.7], null, [0.5, 10], null, ['globulin', 'globulin total']],
    agr: ['Albumin/globulin ratio', 'ratio', [1.0, 2.5], null, [0.1, 10], null, ['albumin globulin ratio', 'a/g ratio', 'ag ratio']],
    bcr: ['BUN/creatinine ratio', 'ratio', [6, 22], null, [1, 100], null, ['bun creatinine ratio', 'bun/creatinine ratio']],
    phos: ['Phosphorus', 'mg/dL', [2.5, 4.5], null, [0.3, 20], null, ['phosphorus', 'phosphate', 'phosphorus inorganic']],
    mgs: ['Magnesium (serum)', 'mg/dL', [1.6, 2.4], null, [0.3, 10], [1.0, null], ['magnesium serum', 'serum magnesium']],
    ast: ['AST', 'U/L', [10, 40], null, [1, 10000], [null, 200], ['ast', 'sgot', 'aspartate aminotransferase']],
    alp: ['Alkaline phosphatase', 'U/L', [44, 147], null, [5, 3000], null, ['alp', 'alkaline phosphatase', 'alk phos']],
    tbil: ['Total bilirubin', 'mg/dL', [0.1, 1.2], null, [0, 40], [null, 5], ['total bilirubin', 'bilirubin total', 'bilirubin']],
    ggt: ['GGT', 'U/L', { M: [8, 61], F: [5, 36] }, null, [1, 3000], null, ['ggt', 'gamma gt', 'gamma glutamyl transferase']],
    dbil: ['Direct bilirubin', 'mg/dL', [0, 0.3], null, [0, 30], null, ['direct bilirubin', 'bilirubin direct', 'conjugated bilirubin']],
    ldh: ['LDH', 'U/L', [140, 280], null, [10, 10000], null, ['ldh', 'lactate dehydrogenase', 'ld']],
    tc: ['Total cholesterol', 'mg/dL', [null, 200], [null, 180], [40, 1000], null, ['total cholesterol', 'cholesterol total', 'cholesterol']],
    nonhdl: ['Non-HDL cholesterol', 'mg/dL', [null, 130], [null, 100], [10, 1000], null, ['non hdl cholesterol', 'non-hdl', 'nonhdl']],
    ldlp: ['LDL particle number', 'nmol/L', [null, 1300], [null, 1000], [100, 5000], null, ['ldl particle number', 'ldl-p', 'ldl particles']],
    apoa1: ['ApoA1', 'mg/dL', { M: [94, 176], F: [101, 198] }, null, [10, 500], null, ['apolipoprotein a1', 'apolipoprotein a-1', 'apolipoprotein a-i', 'apo a1', 'apoa1']],
    vldl: ['VLDL cholesterol', 'mg/dL', [5, 40], null, [0, 1000], null, ['vldl', 'vldl cholesterol', 'vldl cholesterol cal']],
    ntpro: ['NT-proBNP', 'pg/mL', (c) => [null, c.age < 75 ? 125 : 450], null, [0, 100000], null, ['nt-probnp', 'nt probnp', 'ntprobnp', 'n-terminal pro b-type natriuretic peptide']],
    tmao: ['TMAO', 'µmol/L', [null, 6.2], null, [0, 200], null, ['tmao', 'trimethylamine n-oxide', 'trimethylamine oxide']],
    cpep: ['C-peptide', 'ng/mL', [0.8, 3.1], null, [0, 30], null, ['c-peptide', 'c peptide']],
    fruct: ['Fructosamine', 'µmol/L', [200, 285], null, [50, 2000], null, ['fructosamine']],
    uric: ['Uric acid', 'mg/dL', { M: [3.4, 7.0], F: [2.4, 6.0] }, [null, 6], [0.5, 25], null, ['uric acid', 'urate']],
    esr: ['ESR (sed rate)', 'mm/h', { M: [0, 15], F: [0, 20] }, null, [0, 150], null, ['esr', 'sed rate', 'sedimentation rate', 'erythrocyte sedimentation rate']],
    fib: ['Fibrinogen', 'mg/dL', [200, 400], null, [30, 1500], null, ['fibrinogen']],
    iron: ['Iron', 'µg/dL', [60, 170], null, [5, 600], null, ['iron', 'serum iron', 'iron total']],
    tibc: ['TIBC', 'µg/dL', [250, 450], null, [50, 900], null, ['tibc', 'total iron binding capacity', 'iron binding capacity']],
    tsat: ['Transferrin saturation', '%', [20, 50], null, [1, 100], null, ['transferrin saturation', 'iron saturation', 'tsat', 'transferrin sat']],
    transf: ['Transferrin', 'mg/dL', [200, 360], null, [20, 1000], null, ['transferrin']],
    folate: ['Folate', 'ng/mL', [3, null], null, [0.5, 60], null, ['folate', 'folic acid', 'serum folate']],
    zinc: ['Zinc', 'µg/dL', [60, 120], null, [10, 400], null, ['zinc']],
    cu: ['Copper', 'µg/dL', [70, 155], null, [5, 1000], null, ['copper', 'copper serum']],
    se: ['Selenium', 'µg/L', [70, 150], null, [5, 2000], null, ['selenium']],
    vita: ['Vitamin A (retinol)', 'µg/dL', [38, 98], null, [1, 500], null, ['vitamin a', 'retinol']],
    vite: ['Vitamin E (alpha-tocopherol)', 'mg/L', [5.7, 19.9], null, [0.1, 100], null, ['vitamin e', 'alpha tocopherol', 'tocopherol alpha']],
    b6: ['Vitamin B6 (PLP)', 'ng/mL', [2.1, 21.7], null, [0, 1000], null, ['vitamin b6', 'pyridoxal 5 phosphate', 'pyridoxal phosphate', 'plp']],
    mma: ['Methylmalonic acid', 'nmol/L', [null, 378], null, [0, 100000], null, ['methylmalonic acid', 'mma']],
    o6o3: ['Omega-6 to omega-3 ratio', 'ratio', null, null, [0, 100], null, ['omega 6 omega 3 ratio', 'omega-6:omega-3 ratio', 'omega 6 to omega 3 ratio']],
    pb: ['Lead (blood)', 'µg/dL', [null, 3.5], null, [0, 500], [null, 45], ['lead', 'lead blood', 'blood lead']],
    hg: ['Mercury (blood)', 'µg/L', [null, 10], null, [0, 1000], null, ['mercury', 'mercury blood', 'blood mercury']],
    cysc: ['Cystatin C', 'mg/L', [0.6, 1.0], null, [0.2, 10], null, ['cystatin c', 'cystatin']],
    acr: ['Urine albumin/creatinine ratio', 'mg/g', [null, 30], null, [0, 10000], null, ['albumin creatinine ratio', 'urine albumin creatinine ratio', 'uacr', 'acr']],
    e2: ['Estradiol', 'pg/mL', PH({ M: [10, 40], fol: [19, 144], mid: [64, 357], lut: [56, 214], post: [null, 32] }), null, [1, 5000], null, ['estradiol', 'oestradiol', 'e2']],
    prog: ['Progesterone', 'ng/mL', PH({ M: [null, 1], fol: [null, 1], mid: [null, 3], lut: [5, 20], post: [null, 0.5] }), null, [0, 500], null, ['progesterone']],
    lh: ['LH', 'mIU/mL', PH({ M: [1.7, 8.6], fol: [2.4, 12.6], mid: [14, 96], lut: [1.0, 11.4], post: [7.7, 58.5] }), null, [0, 300], null, ['lh', 'luteinizing hormone', 'luteinising hormone']],
    fsh: ['FSH', 'mIU/mL', PH({ M: [1.5, 12.4], fol: [3.5, 12.5], mid: [4.7, 21.5], lut: [1.7, 7.7], post: [25.8, 134.8] }), null, [0, 300], null, ['fsh', 'follicle stimulating hormone']],
    shbg: ['SHBG', 'nmol/L', { M: [10, 57], F: [18, 144] }, null, [1, 500], null, ['shbg', 'sex hormone binding globulin']],
    prl: ['Prolactin', 'ng/mL', { M: [4, 15], F: [4.8, 23.3] }, null, [0.5, 5000], null, ['prolactin']],
    dheas: ['DHEA-S', 'µg/dL', { M: [80, 560], F: [35, 430] }, null, [5, 2000], null, ['dhea-s', 'dhea sulfate', 'dheas', 'dehydroepiandrosterone sulfate']],
    igf1: ['IGF-1', 'ng/mL', null, null, [10, 2000], null, ['igf-1', 'igf 1', 'insulin-like growth factor']],
    amh: ['AMH', 'ng/mL', null, null, [0, 50], null, ['amh', 'anti-mullerian hormone', 'anti mullerian hormone']],
    psa: ['PSA', 'ng/mL', (c) => (c.sex !== 'M' ? null : [null, c.age < 50 ? 2.5 : c.age < 60 ? 3.5 : c.age < 70 ? 4.5 : 6.5]), null, [0, 5000], null, ['psa', 'prostate specific antigen', 'psa total']],
    ft4: ['Free T4', 'ng/dL', [0.8, 1.8], null, [0.1, 10], null, ['free t4', 'ft4', 'free thyroxine', 't4 free']],
    tt3: ['Total T3', 'ng/dL', [71, 180], null, [10, 1000], null, ['total t3', 't3 total', 'triiodothyronine total', 't3']],
    rt3: ['Reverse T3', 'ng/dL', [9.2, 24.1], null, [1, 100], null, ['reverse t3', 'rt3']],
    tpo: ['TPO antibodies', 'IU/mL', [null, 35], null, [0, 10000], null, ['tpo antibodies', 'thyroid peroxidase antibodies', 'anti-tpo', 'tpo ab']],
    tgab: ['Thyroglobulin antibodies', 'IU/mL', null, null, [0, 10000], null, ['thyroglobulin antibodies', 'thyroglobulin antibody', 'tgab', 'anti-thyroglobulin', 'tg ab']]
  };
  const NOTE = { igf1: 'Age-specific: use your lab’s range.', amh: 'Age-specific: use your lab’s range. It reflects egg reserve, not fertility on its own.', psa: 'Ranges rise with age; a PSA test is a choice to make with your clinician.', e2: 'Depends on cycle phase.', prog: 'Depends on cycle phase.', lh: 'Depends on cycle phase.', fsh: 'Depends on cycle phase.',
    ntpro: 'Upper limit rises after 75.', tgab: 'Assays differ a lot: use your lab’s range.', o6o3: 'Lower is generally better; labs set their own targets.', pb: 'No level of lead is known to be safe; 3.5 is the CDC reference value.' };
  const PANELS = [
    ['cbc', 'Complete blood count', ['hgb', 'wbc', 'rbc', 'hct', 'mcv', 'mch', 'mchc', 'rdw', 'plt', 'mpv', 'neut', 'lymph', 'lymp', 'mono', 'eos', 'baso', 'retic']],
    ['cmp', 'Metabolic panel', ['glu', 'na', 'k', 'cl', 'co2', 'bun', 'creat', 'bcr', 'egfr', 'ca', 'phos', 'mgs', 'alb', 'glob', 'agr', 'tp']],
    ['lipid', 'Lipids', ['tc', 'ldl', 'hdl', 'tg', 'vldl', 'nonhdl', 'apob', 'apoa1', 'lpa', 'ldlp']],
    ['heart', 'Heart and vessels', ['ntpro', 'tmao', 'lpa', 'hcy']],
    ['sugar', 'Blood sugar and insulin', ['glu', 'a1c', 'ins', 'cpep', 'fruct', 'uric']],
    ['inflam', 'Inflammation', ['crp', 'hcy', 'esr', 'fib']],
    ['iron', 'Iron studies', ['ferr', 'iron', 'tibc', 'tsat', 'transf']],
    ['nutr', 'Vitamins and minerals', ['vitd', 'b12', 'mma', 'folate', 'b6', 'vita', 'vite', 'mg', 'zinc', 'cu', 'se', 'o3', 'o6o3']],
    ['liver', 'Liver', ['alt', 'ast', 'alp', 'ggt', 'tbil', 'dbil', 'alb']],
    ['kidney', 'Kidney', ['creat', 'egfr', 'bun', 'cysc', 'acr']],
    ['muscle', 'Muscle', ['ck', 'ldh']],
    ['metals', 'Metals', ['pb', 'hg']]
  ];
  const HPANELS = [['sex', 'Sex hormones', ['tt', 'ft', 'e2', 'prog', 'lh', 'fsh', 'shbg', 'prl', 'amh', 'psa']], ['thyroid', 'Thyroid', ['tsh', 'ft4', 'ft3', 'tt3', 'rt3', 'tpo', 'tgab']], ['adrenal', 'Adrenal and growth', ['cort', 'dheas', 'igf1']]];
  const PHASES = [['', 'Not sure'], ['fol', 'Follicular (days 1–13)'], ['mid', 'Mid-cycle (ovulation)'], ['lut', 'Luteal (after ovulation)'], ['post', 'After menopause'], ['hc', 'On hormonal contraception or HRT']];
  const forSex = (id, sex) => !((sex === 'M' && (id === 'amh' || id === 'prog')) || (sex === 'F' && id === 'psa'));

  /* ── state ── */
  function R(s) {
    if (!s.record) s.record = { labs: {}, hist: { conditions: [], procedures: [], meds: [], allergies: [], family: [], vaccines: [], reviewed: '' }, intr: {}, extr: {}, vitals: [] };
    const r = s.record; r.labs = r.labs || {}; r.hist = r.hist || {}; ['conditions', 'procedures', 'meds', 'allergies', 'family', 'vaccines'].forEach((k) => { r.hist[k] = r.hist[k] || []; }); r.intr = r.intr || {}; r.extr = r.extr || {}; r.vitals = r.vitals || [];
    return r;
  }
  const core = (s, id) => s.markers.find((m) => m.id === id);
  const ctxOf = (s, extra = {}) => ({ sex: (s.profile && s.profile.sex) || 'M', age: +(s.profile && s.profile.age) || 40, phase: '', ...extra });
  function rangeOf(id, c) { const d = X[id]; if (!d) return null; const r = d[2]; return !r ? null : typeof r === 'function' ? r(c) : Array.isArray(r) ? r : r[c.sex] || null; }
  const latest = (s, id) => { const h = R(s).labs[id] || []; return h.length ? h[h.length - 1] : null; };   // [d, v, ctx]
  function valueOf(s, id) { const m = core(s, id); if (m) return OS.hasValue(m) ? { v: Number(m.value), d: (m.history && m.history.length && m.history[m.history.length - 1][0]) || s.labsDate, core: true } : null; const L = latest(s, id); return L ? { v: L[1], d: L[0], c: L[2] || {} } : null; }
  function status(s, id) {
    const m = core(s, id);
    if (m) { const e = OS.markerEval(m); return { st: e.status, label: e.label }; }
    const L = latest(s, id); if (!L) return { st: 'muted', label: 'No result' };
    const d = X[id], v = L[1], c = ctxOf(s, L[2] || {}), r = rangeOf(id, c), dg = d[5], o = d[3];
    if (dg && ((dg[0] != null && v < dg[0]) || (dg[1] != null && v > dg[1]))) return { st: 'bad', label: 'Get care now' };
    if (!r) return { st: 'muted', label: c.sex === 'F' && typeof d[2] === 'function' && !c.phase ? 'Add cycle phase' : 'Lab range applies' };
    if (r[0] != null && v < r[0]) return { st: 'warn', label: 'Below range' };
    if (r[1] != null && v > r[1]) return { st: 'warn', label: 'Above range' };
    if (o && ((o[0] != null && v < o[0]) || (o[1] != null && v > o[1]))) return { st: 'good', label: 'In range' };
    return { st: 'good', label: o ? 'Optimal' : 'In range' };
  }
  const fmtR = (r) => (!r ? 'lab range' : r[0] == null ? `under ${r[1]}` : r[1] == null ? `over ${r[0]}` : `${r[0]}–${r[1]}`);
  const nameOf = (s, id) => (core(s, id) ? core(s, id).name : X[id][0]);
  const unitOf = (s, id) => (core(s, id) ? core(s, id).unit : X[id][1]);

  // a lab report row that the 24 scored markers didn't match: try the panel catalogue (labs-import in health.js)
  const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
  function match(label, exactOnly) {
    const key = norm(label); if (!key) return null;
    const ids = Object.keys(X);
    const eq = ids.find((id) => norm(X[id][0]) === key || X[id][6].some((a) => norm(a) === key)); if (eq || exactOnly) return eq || null;
    let best = null, len = 0;
    ids.forEach((id) => X[id][6].forEach((a) => { const n = norm(a); if (n.length > 4 && key.includes(n) && n.length > len) { best = id; len = n.length; } }));
    return best;
  }
  // reports list white-cell types twice, as a percentage and as a count, often under the same name: a value too big
  // to be a count is the percentage (lymphocyte % feeds PhenoAge; the other percentages are set aside for checking)
  const PCT_CAP = { lymph: 12, neut: 40, mono: 5, eos: 5, baso: 2 };
  function importRow(s, label, v, d) {
    let id = match(label); if (!id) return null;
    if (PCT_CAP[id] != null && v > PCT_CAP[id] && v <= 100 && !/abs/i.test(label)) { if (id !== 'lymph') return { odd: `${X[id][0]} ${v} (looks like a percentage)` }; id = 'lymp'; }
    const p = X[id][4]; if (p && (v < p[0] || v > p[1])) return { odd: `${X[id][0]} ${v}` };
    put(s, id, v, d); return { hit: X[id][0] };
  }
  function put(s, id, v, d, c) {
    const m = core(s, id);
    if (m) { m.value = v; const h = m.history; const i = h.findIndex((x) => x[0] === d); if (i >= 0) h[i][1] = v; else h.push([d, v]); h.sort((a, b) => a[0].localeCompare(b[0])); if (!s.labsDate || d > s.labsDate) s.labsDate = d; return; }
    const L = (R(s).labs[id] = R(s).labs[id] || []), i = L.findIndex((x) => x[0] === d), row = c ? [d, v, c] : [d, v];
    if (i >= 0) L[i] = row; else L.push(row);
    L.sort((a, b) => a[0].localeCompare(b[0]));
  }

  /* ── derived values ── */
  function derived(s) {
    const g = (id) => { const x = valueOf(s, id); return x ? x.v : null; }, out = [];
    const glu = g('glu'), ins = g('ins'), tg = g('tg'), hdl = g('hdl'), tc = g('tc'), tt = g('tt'), shbg = g('shbg');
    if (glu != null && ins != null) { const h = (glu * ins) / 405; out.push(['HOMA-IR', h.toFixed(2), h < 1.5 ? 'good' : h <= 2.5 ? 'warn' : 'warn', 'Fasting glucose × insulin ÷ 405. Lower is better; above about 2.5 is often used as a sign of insulin resistance.']); }
    if (tg != null && hdl) { const r = tg / hdl; out.push(['Triglyceride/HDL ratio', r.toFixed(2), r < 2 ? 'good' : 'warn', 'A rough marker of insulin sensitivity; under 2 is favourable.']); }
    if (tc != null && hdl != null && !valueOf(s, 'nonhdl')) { const n = tc - hdl; out.push(['Non-HDL cholesterol', `${Math.round(n)} mg/dL`, n < 130 ? 'good' : 'warn', 'Total cholesterol minus HDL: all the cholesterol in particles that can lodge in arteries.']); }
    if (tt != null && shbg) { const fai = (tt * 0.0347 * 100) / shbg; out.push(['Free androgen index', fai.toFixed(1), 'muted', 'Total testosterone (nmol/L) × 100 ÷ SHBG. Reference values differ by sex; read it with your clinician.']); }
    return out;
  }

  /* ── red flags from panels and vitals (joins core red flags through OS.flagHooks) ── */
  function flags(s) {
    if (!s.record) return [];
    const out = [];
    Object.keys(X).forEach((id) => { const d = X[id], L = latest(s, id); if (!d[5] || !L) return; const v = L[1]; if ((d[5][0] != null && v < d[5][0]) || (d[5][1] != null && v > d[5][1])) out.push({ id, name: d[0], value: v, unit: d[1], why: `${d[0]} this far out of range can be dangerous and needs medical assessment today` }); });
    const V = (s.record.vitals || []).slice(-1)[0];
    if (V && V.d >= dayKey(new Date(Date.now() - 2 * 864e5))) {
      if (V.spo2 != null && V.spo2 >= 50 && V.spo2 < 90) out.push({ id: 'spo2', name: 'Oxygen saturation', value: V.spo2, unit: '%', why: 'Oxygen this low needs urgent assessment' });
      if (V.temp != null && V.temp >= 40 && V.temp <= 45) out.push({ id: 'temp', name: 'Temperature', value: V.temp, unit: '°C', why: 'A temperature this high needs urgent assessment' });
      if (V.rr != null && (V.rr > 30 || (V.rr > 0 && V.rr < 8))) out.push({ id: 'rr', name: 'Breathing rate', value: V.rr, unit: '/min', why: 'A breathing rate this far out of range needs urgent assessment' });
    }
    return out;
  }
  (OS.flagHooks = OS.flagHooks || []).push(flags);

  /* ── how complete the record is, and what each part unlocks ── */
  const INTR = [['ancestry', 'Ancestry'], ['blood', 'Blood type'], ['chrono', 'Chronotype'], ['apoe', 'APOE'], ['stage', 'Life stage'], ['birth', 'Born early or small']];
  const EXTR = [['work', 'Work'], ['shift', 'Night shifts'], ['sitH', 'Sitting hours'], ['steps', 'Steps'], ['bed', 'Bedtime'], ['wake', 'Wake time'], ['wkShift', 'Weekend shift'], ['diet', 'Diet pattern'], ['upf', 'Ultra-processed share'], ['alcohol', 'Alcohol'], ['tobacco', 'Tobacco'], ['caffeine', 'Caffeine'], ['stress', 'Stress'], ['social', 'Social connection'], ['sun', 'Daylight'], ['screen', 'Screen time'], ['air', 'Home air'], ['water', 'Drinking water'], ['exposure', 'Work exposures']];
  function completeness(s) {
    const r = R(s), labIds = PANELS.flatMap((p) => p[2]).filter((v, i, a) => a.indexOf(v) === i), hIds = HPANELS.flatMap((p) => p[2]).filter((id) => forSex(id, s.profile.sex));
    const have = (ids) => ids.filter((id) => valueOf(s, id)).length;
    const parts = [
      ['labs', 'Lab panels', have(labIds), labIds.length, 'Scores, red flags, Biochem pathways, Longevity, case assessment'],
      ['horm', 'Hormones', have(hIds), hIds.length, 'Hormone context for training, recovery, cycle and menopause'],
      ['hist', 'Medical history', r.hist.reviewed ? 1 : 0, 1, 'Medical ID, visit prep, cancer screening risk, safety gates in goal plans'],
      ['intr', 'Intrinsic', INTR.filter(([k]) => r.intr[k]).length, INTR.length, 'Personal ranges, sleep timing, genetics in plans'],
      ['extr', 'Extrinsic', EXTR.filter(([k]) => r.extr[k] != null && r.extr[k] !== '').length, EXTR.length, 'Goal plans, insights, the biggest modifiable risks'],
      ['vitals', 'Vitals', r.vitals.filter((v) => v.d >= dayKey(new Date(Date.now() - 90 * 864e5))).length ? 1 : 0, 1, 'Blood pressure red flags, heart and metabolic goals']
    ];
    const pct = Math.round((parts.reduce((a, p) => a + Math.min(1, p[2] / p[3]), 0) / parts.length) * 100);
    return { parts, pct };
  }

  /* ── keeping the rest of Myo in step with history ── */
  function syncHistory(s) {
    const h = R(s).hist;
    s.emergency = s.emergency || {}; s.emergency.id = s.emergency.id || {};
    s.emergency.id.conditions = h.conditions.filter((c) => c.status !== 'resolved').map((c) => c.name).join(', ');
    s.emergency.id.meds = h.meds.filter((m) => !m.stopped).map((m) => `${m.name}${m.dose ? ` ${m.dose}` : ''}`).join(', ');
    s.emergency.id.allergies = h.allergies.map((a) => `${a.what}${a.reaction ? ` (${a.reaction})` : ''}`).join(', ');
    if (OS.cancer && OS.cancer.ensure) {
      const r = OS.cancer.ensure(s).risk, F = h.family, first = (x) => ['mother', 'father', 'sister', 'brother', 'daughter', 'son'].includes(x.rel);
      if (F.some((f) => /breast|ovar/i.test(f.cond))) r.famBreast = true;
      const crc = F.filter((f) => /colorectal|colon|bowel|rectal/i.test(f.cond) && first(f) && +f.age).map((f) => +f.age);
      if (crc.length && !r.famCrc) r.famCrc = String(Math.min(...crc));
      if (F.some((f) => /prostate/i.test(f.cond) && (f.rel === 'father' || f.rel === 'brother'))) r.famProstate = true;
      if (h.conditions.some((c) => /crohn|colitis|inflammatory bowel/i.test(c.name))) r.ibd = true;
      if (h.conditions.some((c) => /cirrhosis|hepatitis b/i.test(c.name))) r.liver = true;
    }
  }

  /* ── view ── */
  const field = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
  function overTab(s) {
    const C = completeness(s), D = derived(s), F = flags(s);
    return `${F.length ? `<div class="banner bad" role="alert"><strong>Get care first.</strong> ${F.map((f) => `${esc(f.name)} ${esc(f.value)} ${esc(f.unit)}`).join('; ')}. ${esc(F[0].why)}. <a href="#emergency">Emergency</a></div>` : ''}
      <section class="card"><div class="card-h"><h2>Your record is ${C.pct}% complete</h2><span class="muted small">The more Myo knows, the more personal every plan gets</span></div>
        <div class="rc-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${C.pct}" aria-label="Record complete"><i style="width:${C.pct}%"></i></div>
        <ul class="rc-parts">${C.parts.map(([k, l, n, t, u]) => `<li><button class="rc-part" data-act="rc-tab" data-t="${k}"><span class="rc-part-h"><b>${l}</b>${pill(n >= t ? 'good' : n ? 'warn' : 'muted', t > 1 ? `${n} of ${t}` : n ? 'Done' : 'To do')}</span><span class="muted small">Unlocks: ${esc(u)}</span></button></li>`).join('')}</ul></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Calculated from your labs</h2></div>
        ${D.length ? `<ul class="rc-derived">${D.map(([n, v, st, t]) => `<li><span class="rc-dv"><b>${esc(n)}</b>${pill(st, esc(v))}</span><span class="muted small">${esc(t)}</span></li>`).join('')}</ul>` : '<p class="small muted">Add glucose with insulin, or triglycerides with HDL, to see these.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Bring in a whole report</h2></div><p class="small">Upload a PDF or paste the rows. The 24 scored markers go to Biology; every other result Myo recognises lands in the right panel here.</p>
        ${importForm()}</section></div>
      <p class="fine">Reference ranges are typical adult ranges and vary by lab; your report’s own range wins. A result outside a range is a reason to talk to a clinician, not a diagnosis.</p>`;
  }
  const importForm = () => `<form data-submit="labs-import" class="stack-sm"><label class="field" for="rc-lab-file"><span>Lab report (PDF, CSV or text)</span><input id="rc-lab-file" type="file" accept=".pdf,.csv,.txt,text/plain,application/pdf" data-change="labs-file"></label>
      <label class="field" for="labs-text"><span>Or paste rows, one per line: name, value</span><textarea id="labs-text" rows="4" placeholder="Sodium, 139&#10;Platelets, 245&#10;Estradiol, 88"></textarea></label>
      ${field('rc-lab-d', 'Date of the blood draw', `<input id="rc-lab-d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Import</button></form>`;
  function markerRows(s, ids, c) {
    return ids.filter((id) => forSex(id, s.profile.sex)).map((id) => {
      const v = valueOf(s, id), st = status(s, id), m = core(s, id), r = m ? m.normal : rangeOf(id, c), n = m ? (m.history || []).length : (R(s).labs[id] || []).length;
      return `<li class="rc-row st-${st.st}"><div class="rc-name"><b>${esc(nameOf(s, id))}</b><span class="muted small">${esc(unitOf(s, id))} · ${m ? `normal ${esc(fmtR(r))}` : esc(fmtR(r))}${NOTE[id] ? ` · ${esc(NOTE[id])}` : ''}</span></div>
        <div class="rc-val">${v ? `<b class="num">${esc(v.v)}</b><span class="muted small">${esc(fmtDate(v.d))}${n > 1 ? ` · ${n} results` : ''}</span>` : '<span class="muted small">—</span>'}${pill(st.st, esc(st.label))}</div>
        <label class="sr" for="rc-in-${id}">New ${esc(nameOf(s, id))}</label><input id="rc-in-${id}" class="rc-in" name="${id}" type="number" step="any" inputmode="decimal" placeholder="new value"></li>`;
    }).join('');
  }
  function labsTab(s) {
    const P = PANELS.find((p) => p[0] === RC.panel) || PANELS[0];
    return `<div class="seg sm rc-sub" role="tablist" aria-label="Lab panels">${PANELS.map(([k, l]) => `<button role="tab" aria-selected="${P[0] === k}" data-act="rc-panel" data-k="${k}">${l}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(P[1])}</h2><span class="muted small">Type any results you have, then save. Scored markers update Biology too.</span></div>
        <form data-submit="rc-save" class="rc-form"><ul class="rc-list">${markerRows(s, P[2], ctxOf(s))}</ul>
        <div class="row rc-foot">${field('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Save results</button></div></form></section>`;
  }
  function hormTab(s) {
    const P = HPANELS.find((p) => p[0] === RC.hpanel) || HPANELS[0], f = s.profile.sex === 'F';
    const cyc = f && OS.cycle && s.cycle ? (() => { try { const M = OS.cycle.model(s.cycle); return M && M.phase; } catch { return null; } })() : null;
    return `<div class="banner" role="note"><strong>Context changes hormone results.</strong> Time of day, cycle phase, sleep, illness and medicines all move them. Myo shows where a result sits; it never suggests hormone treatment or doses. Talk to your clinician about any result outside the range.</div>
      <div class="seg sm rc-sub" role="tablist" aria-label="Hormone panels">${HPANELS.map(([k, l]) => `<button role="tab" aria-selected="${P[0] === k}" data-act="rc-hpanel" data-k="${k}">${l}</button>`).join('')}</div>
      <section class="card"><div class="card-h"><h2>${esc(P[1])}</h2>${cyc ? `<span class="muted small">Cycle health says you're in the ${esc(cyc)} phase today</span>` : ''}</div>
        <form data-submit="rc-save" data-h="1" class="rc-form"><ul class="rc-list">${markerRows(s, P[2], ctxOf(s, { phase: RC.phase }))}</ul>
        <div class="row rc-foot">${field('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${field('rc-time', 'Time of the draw', `<select id="rc-time" name="time">${[['am', 'Before 10 am'], ['pm', 'Later in the day']].map(([v, l]) => `<option value="${v}" ${RC.time === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
          ${f ? field('rc-phase', 'Cycle phase at the draw', `<select id="rc-phase" name="phase" data-change="rc-phase">${PHASES.map(([v, l]) => `<option value="${v}" ${RC.phase === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`) : ''}
          <button class="btn">Save results</button></div></form>
        <p class="fine">Testosterone and cortisol are best measured before 10 am. ${f ? 'On hormonal contraception or HRT, the usual phase ranges don’t apply: read results with your prescriber.' : ''}</p></section>`;
  }
  const COMMON = ['High blood pressure', 'Prediabetes', 'Type 2 diabetes', 'High cholesterol', 'Asthma', 'Sleep apnea', 'Underactive thyroid', 'Overactive thyroid', 'PCOS', 'Endometriosis', 'Depression', 'Anxiety', 'ADHD', 'Migraine', 'Fatty liver', 'IBS', "Crohn's disease", 'Ulcerative colitis', 'Coeliac disease', 'GERD (reflux)', 'Osteoarthritis', 'Osteoporosis', 'Eczema', 'Psoriasis', 'Kidney disease', 'Heart disease', 'Atrial fibrillation', 'Eating disorder'];
  const LISTS = {
    conditions: ['Conditions', [['name', 'Condition', 'text'], ['since', 'Since (year)', 'number'], ['status', 'Status', ['active', 'resolved']]], (x) => `${x.name}${x.since ? ` · since ${x.since}` : ''}${x.status === 'resolved' ? ' · resolved' : ''}`],
    procedures: ['Surgery and procedures', [['what', 'What', 'text'], ['year', 'Year', 'number']], (x) => `${x.what}${x.year ? ` · ${x.year}` : ''}`],
    meds: ['Medicines you take', [['name', 'Medicine', 'text'], ['dose', 'As on the label', 'text'], ['why', 'What for', 'text']], (x) => `${x.name}${x.dose ? ` · ${x.dose}` : ''}${x.why ? ` · for ${x.why}` : ''}${x.stopped ? ` · stopped ${fmtDate(x.stopped)}` : ''}`],
    allergies: ['Allergies', [['what', 'Allergic to', 'text'], ['reaction', 'Reaction', 'text']], (x) => `${x.what}${x.reaction ? ` · ${x.reaction}` : ''}`],
    family: ['Family history', [['rel', 'Relative', ['mother', 'father', 'sister', 'brother', 'daughter', 'son', 'grandparent', 'aunt or uncle']], ['cond', 'Condition', 'text'], ['age', 'Their age when found', 'number']], (x) => `${x.rel}: ${x.cond}${x.age ? ` at ${x.age}` : ''}`],
    vaccines: ['Vaccines', [['what', 'Vaccine', 'text'], ['d', 'Date', 'date']], (x) => `${x.what}${x.d ? ` · ${fmtDate(x.d)}` : ''}`]
  };
  function histTab(s) {
    const h = R(s).hist;
    const list = (k) => { const [title, fields, show] = LISTS[k], L = h[k]; return `<section class="card"><div class="card-h"><h2>${title}</h2><span class="muted small">${L.length || 'None'} listed</span></div>
      ${L.length ? `<ul class="rc-items">${L.map((x) => `<li><span>${esc(show(x))}</span><button class="lb-del" data-act="rc-del" data-k="${k}" data-id="${x.id}" aria-label="Remove">${icon('x', 12)}</button></li>`).join('')}</ul>` : ''}
      <form data-submit="rc-add" data-k="${k}" class="rc-add">${fields.map(([f, l, t]) => field(`rc-${k}-${f}`, l, Array.isArray(t) ? `<select id="rc-${k}-${f}" name="${f}">${t.map((o) => `<option value="${o}">${o[0].toUpperCase() + o.slice(1)}</option>`).join('')}</select>` : `<input id="rc-${k}-${f}" name="${f}" type="${t}" ${t === 'number' ? 'min="0" max="2100"' : 'maxlength="80"'} ${f === 'name' || f === 'what' || f === 'cond' ? 'required' : ''}>`)).join('')}<button class="btn ghost sm">Add</button></form>
      ${k === 'conditions' ? `<div class="chips rc-chips">${COMMON.filter((c) => !L.some((x) => x.name === c)).slice(0, 18).map((c) => `<button class="chip-btn" data-act="rc-quick" data-v="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>` : ''}
      ${k === 'meds' ? '<p class="fine">Write the dose as it is on the label. Myo keeps it for your medical ID and visit sheet; it never suggests starting, stopping or changing a medicine. Tick doses and track refills on <a href="#meds">Medicines</a>.</p>' : ''}</section>`; };
    const local = !!R(s).localOnly;
    return `<section class="card rc-priv"><label class="rc-switch" for="rc-local"><input id="rc-local" type="checkbox" data-change="rc-local" ${local ? 'checked' : ''}><span><b>Keep my medical history on this device only</b><span class="small muted block">${local ? 'Conditions, procedures, medicines, allergies, family history and vaccines, and the same details on your medical ID, never leave this device. They won’t appear on your other devices, and deleting this browser’s data deletes them.' : 'Off: when you’re signed in, your history syncs to your private account, which only you can read. Turn this on to keep it here instead.'}</span></span></label></section>
      <div class="row rc-rev"><p class="small">${h.reviewed ? `Reviewed ${esc(fmtDate(h.reviewed))}.` : 'Go through each list once, even if it’s empty, then mark it reviewed.'} Medicines, allergies and conditions keep your <a href="#emergency">medical ID</a> current; family history fills <a href="#cancer">cancer screening</a>.</p><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed again today' : 'Mark history reviewed'}</button></div>
      <div class="grid g-2">${Object.keys(LISTS).map(list).join('')}</div>`;
  }
  const sel = (k, base, opts, cur) => `<select id="rc-${base}-${k}" data-change="rc-set" data-k="${base}.${k}"><option value="">Choose…</option>${opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
  const num = (k, base, cur, min, max, step = 1) => `<input id="rc-${base}-${k}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${cur ?? ''}" data-change="rc-set" data-k="${base}.${k}">`;
  function intrTab(s) {
    const I = R(s).intr, p = s.profile, snps = (s.athlete && s.athlete.dna && Object.keys(s.athlete.dna).length) || 0, dnaN = OS.dna ? ((G) => (G.mine ? G.n : 0))(OS.dna.genes(null)) : 0;
    return `<section class="card"><div class="card-h"><h2>What you were born with</h2><span class="muted small">Optional; changes ranges, risks and plans</span></div>
        <p class="small">Age ${esc(p.age)}, ${p.sex === 'F' ? 'female' : 'male'} reference ranges, ${esc(p.heightCm)} cm. <a href="#profile">Change on Profile</a>.</p>
        <div class="form-grid">
          ${field('rc-intr-ancestry', 'Ancestry (for risks that differ by ancestry)', sel('ancestry', 'intr', ['African or Caribbean', 'East Asian', 'South Asian', 'European', 'Hispanic or Latino', 'Middle Eastern or North African', 'Indigenous', 'Pacific Islander', 'Mixed', ['none', 'Prefer not to say']], I.ancestry))}
          ${field('rc-intr-blood', 'Blood type', sel('blood', 'intr', ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'], I.blood))}
          ${field('rc-intr-chrono', 'Chronotype: when you feel best', sel('chrono', 'intr', [['lark', 'Morning (lark)'], ['mid', 'In between'], ['owl', 'Evening (owl)']], I.chrono))}
          ${field('rc-intr-apoe', 'APOE result, if you know it', sel('apoe', 'intr', ['e2/e2', 'e2/e3', 'e2/e4', 'e3/e3', 'e3/e4', 'e4/e4', ['unknown', 'Not tested']], I.apoe))}
          ${field('rc-intr-stage', 'Life stage', sel('stage', 'intr', p.sex === 'F' ? [['cycling', 'Regular periods'], ['peri', 'Perimenopause'], ['post', 'After menopause'], ['preg', 'Pregnant'], ['pp', 'Postpartum'], ['none', 'Not applicable']] : [['adult', 'Adult'], ['older', 'Over 65']], I.stage))}
          ${field('rc-intr-birth', 'Born early or small for dates', sel('birth', 'intr', [['no', 'No'], ['yes', 'Yes'], ['unknown', 'Don’t know']], I.birth))}
        </div>
        <p class="fine">${dnaN ? `${dnaN} variants from your DNA file are in the <a href="#dna">DNA plan</a>, on this device only.` : OS.dna ? 'Have a raw DNA file? The <a href="#dna">DNA plan</a> reads it on this device and checks it against your blood tests.' : ''}${snps ? ` ${snps} performance genes are in the <a href="#athlete">Athlete builder</a>.` : ''} APOE e4 raises the risk of heart disease and Alzheimer’s; it is not a diagnosis, and genetic counselling helps.</p></section>`;
  }
  function extrTab(s) {
    const E = R(s).extr, sj = E.bed && E.wake && E.wkShift != null ? +E.wkShift : null;
    const alc = +E.alcohol || 0, notes = [];
    if (alc > 14) notes.push(`${alc} drinks a week is above the low-risk limit most guidelines use; less is better for sleep, blood pressure and cancer risk.`);
    if (+E.sitH >= 9) notes.push(`${E.sitH} hours of sitting a day: break it up every 30–60 minutes.`);
    if (sj != null && sj >= 2) notes.push(`A ${sj}-hour weekend shift in sleep timing (social jet lag) is linked to poorer metabolic health.`);
    if (+E.shift > 0) notes.push('Night shifts change the best times to eat, train and sleep: goal plans adjust for it.');
    return `<section class="card"><div class="card-h"><h2>Your exposome</h2><span class="muted small">How you live and what you’re exposed to; saved as you go</span></div>
      <div class="rc-groups">
        <fieldset><legend>Work and movement</legend><div class="form-grid">${field('rc-extr-work', 'Work', sel('work', 'extr', [['desk', 'Mostly sitting'], ['stand', 'Mostly standing'], ['manual', 'Physical work'], ['mixed', 'Mixed'], ['none', 'Not working']], E.work))}${field('rc-extr-shift', 'Night shifts a week', num('shift', 'extr', E.shift, 0, 7))}${field('rc-extr-sitH', 'Hours sitting a day', num('sitH', 'extr', E.sitH, 0, 20))}${field('rc-extr-steps', 'Usual steps a day', num('steps', 'extr', E.steps, 0, 60000, 500))}</div></fieldset>
        <fieldset><legend>Sleep timing</legend><div class="form-grid">${field('rc-extr-bed', 'Usual bedtime', `<input id="rc-extr-bed" type="time" value="${esc(E.bed || '')}" data-change="rc-set" data-k="extr.bed">`)}${field('rc-extr-wake', 'Usual wake time', `<input id="rc-extr-wake" type="time" value="${esc(E.wake || '')}" data-change="rc-set" data-k="extr.wake">`)}${field('rc-extr-wkShift', 'Hours later on weekends', num('wkShift', 'extr', E.wkShift, 0, 8, 0.5))}</div></fieldset>
        <fieldset><legend>Food and drink</legend><div class="form-grid">${field('rc-extr-diet', 'Diet pattern', sel('diet', 'extr', ['Omnivore', 'Mediterranean', 'Pescatarian', 'Vegetarian', 'Vegan', 'Low-carb or keto', 'Other'], E.diet))}${field('rc-extr-upf', 'Share of ultra-processed food', sel('upf', 'extr', [['low', 'Under a quarter'], ['mid', 'About half'], ['high', 'Most of it']], E.upf))}${field('rc-extr-alcohol', 'Alcoholic drinks a week', num('alcohol', 'extr', E.alcohol, 0, 100))}${field('rc-extr-caffeine', 'Cups of coffee or tea a day', num('caffeine', 'extr', E.caffeine, 0, 20))}</div></fieldset>
        <fieldset><legend>Habits and mind</legend><div class="form-grid">${field('rc-extr-tobacco', 'Tobacco or vaping', sel('tobacco', 'extr', [['never', 'Never'], ['former', 'Quit'], ['current', 'Smoke'], ['vape', 'Vape'], ['both', 'Both']], E.tobacco))}${field('rc-extr-stress', 'Stress, most days (1–10)', num('stress', 'extr', E.stress, 1, 10))}${field('rc-extr-social', 'Feeling connected to people (1–10)', num('social', 'extr', E.social, 1, 10))}${field('rc-extr-screen', 'Screen hours outside work', num('screen', 'extr', E.screen, 0, 18, 0.5))}</div></fieldset>
        <fieldset><legend>Environment</legend><div class="form-grid">${field('rc-extr-sun', 'Daylight outdoors a day', sel('sun', 'extr', [['lt15', 'Under 15 minutes'], ['15-60', '15 to 60 minutes'], ['gt60', 'Over an hour']], E.sun))}${field('rc-extr-air', 'Home air', sel('air', 'extr', [['clean', 'No known issues'], ['gas', 'Gas stove, no extractor'], ['mold', 'Damp or mould'], ['smoke', 'Someone smokes indoors'], ['traffic', 'Busy road nearby']], E.air))}${field('rc-extr-water', 'Drinking water', sel('water', 'extr', [['mains', 'Mains tap'], ['filtered', 'Filtered tap'], ['well', 'Private well'], ['bottled', 'Bottled']], E.water))}${field('rc-extr-exposure', 'At work you’re exposed to', sel('exposure', 'extr', [['none', 'Nothing notable'], ['dust', 'Dust or fumes'], ['chem', 'Chemicals or solvents'], ['noise', 'Loud noise'], ['heat', 'Heat'], ['sun', 'Strong sun']], E.exposure))}</div></fieldset>
      </div>
      ${notes.length ? `<ul class="rc-notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <p class="fine">Air quality and UV where you are come live from <a href="#env">Environment</a>. Smoking history for screening is on <a href="#cancer">Cancer screening</a>.</p></section>`;
  }
  function vitalsTab(s) {
    const V = R(s).vitals.slice().sort((a, b) => b.d.localeCompare(a.d)).slice(0, 12);
    const bp = (v) => (v.sbp && v.dbp ? (v.sbp >= 140 || v.dbp >= 90 ? ['warn', 'High'] : v.sbp >= 130 || v.dbp >= 80 ? ['warn', 'Raised'] : v.sbp >= 120 ? ['muted', 'Elevated'] : ['good', 'Normal']) : null);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Add a reading</h2></div>
        <form data-submit="rc-vital" class="form-grid">
          ${field('rv-d', 'Date', `<input id="rv-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}
          ${field('rv-sbp', 'Blood pressure, top (mmHg)', '<input id="rv-sbp" name="sbp" type="number" min="60" max="300">')}${field('rv-dbp', 'Blood pressure, bottom (mmHg)', '<input id="rv-dbp" name="dbp" type="number" min="30" max="200">')}
          ${field('rv-hr', 'Resting pulse (bpm)', '<input id="rv-hr" name="hr" type="number" min="20" max="250">')}${field('rv-temp', 'Temperature (°C)', '<input id="rv-temp" name="temp" type="number" step="0.1" min="30" max="45">')}
          ${field('rv-spo2', 'Oxygen saturation (%)', '<input id="rv-spo2" name="spo2" type="number" min="50" max="100">')}${field('rv-rr', 'Breaths a minute', '<input id="rv-rr" name="rr" type="number" min="4" max="60">')}
          ${field('rv-waist', 'Waist at the navel (cm)', '<input id="rv-waist" name="waist" type="number" step="0.5" min="40" max="250">')}${field('rv-w', 'Weight (kg)', '<input id="rv-w" name="w" type="number" step="0.1" min="25" max="350">')}
          <div class="form-end"><button class="btn">Save reading</button></div></form>
        <p class="fine">Blood pressure: sit for 5 minutes, back supported, arm at heart level; take two readings a minute apart and enter the second. Categories follow the AHA 2017 guideline.</p></section>
      <section class="card"><div class="card-h"><h2>Recent readings</h2><span class="muted small">${R(s).vitals.length} saved</span></div>
        ${V.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>BP</th><th>Pulse</th><th>Temp</th><th>SpO₂</th><th>Waist</th><th>Weight</th></tr></thead><tbody>${V.map((v) => { const b = bp(v); return `<tr><td>${esc(fmtDate(v.d))}</td><td>${v.sbp ? `${v.sbp}/${v.dbp || '–'} ${b ? pill(...b) : ''}` : '–'}</td><td>${v.hr ?? '–'}</td><td>${v.temp ?? '–'}</td><td>${v.spo2 ?? '–'}</td><td>${v.waist ?? '–'}</td><td>${v.w ?? '–'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="small muted">No readings yet.</p>'}</section></div>`;
  }

  OS.register('record', {
    title: 'Health record', icon: 'record',
    render(s) {
      R(s);
      const body = { over: overTab, labs: labsTab, horm: hormTab, hist: histTab, intr: intrTab, extr: extrTab, vitals: vitalsTab }[RC.tab](s);
      return `${OS.ui.head('Labs · hormones · history · intrinsic · extrinsic · vitals', 'Health record', 'Every input Myo can use, in one place. Fill in what you have: each part makes your scores, plans and safety checks more personal.')}
        <div class="rc bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Health record">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${RC.tab === k}" data-act="rc-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });

  const save = (fn, o) => OS.update((s) => { fn(R(s), s); }, o);
  OS.act('rc-tab', (el) => { RC.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'over'; OS.render(); });
  OS.act('rc-panel', (el) => { RC.panel = el.dataset.k; OS.render(); });
  OS.act('rc-hpanel', (el) => { RC.hpanel = el.dataset.k; OS.render(); });
  OS.change('rc-phase', (el) => { RC.phase = el.value; OS.render(); });
  OS.act('rc-save', (f) => {
    const d = (f.elements.d && f.elements.d.value) || dayKey(), hormone = !!f.dataset.h, ctx = hormone ? { tm: f.elements.time ? f.elements.time.value : 'am', ...(f.elements.phase && f.elements.phase.value ? { phase: f.elements.phase.value } : {}) } : null;
    if (hormone && f.elements.time) RC.time = f.elements.time.value;
    const vals = [...f.querySelectorAll('.rc-in')].filter((i) => i.value !== '').map((i) => [i.name, parseFloat(i.value)]).filter(([, v]) => Number.isFinite(v));
    if (!vals.length) { OS.toast('Type at least one result first'); return; }
    const bad = vals.filter(([id, v]) => (core(OS.state, id) ? !OS.plausible(id, v) : (X[id][4] && (v < X[id][4][0] || v > X[id][4][1]))));
    if (bad.length) { OS.toast(`Check ${bad.map(([id]) => nameOf(OS.state, id)).join(', ')}: that value isn’t possible.`); return; }
    OS.update((s) => { vals.forEach(([id, v]) => put(s, id, v, d, ctx && !core(s, id) ? ctx : null)); s.sample = false; });
    OS.logEvent('labs', `${vals.length} result${vals.length > 1 ? 's' : ''} added`, vals.map(([id, v]) => `${nameOf(OS.state, id)} ${v}`).join(', ').slice(0, 300), { route: 'record' });
    const fl = flags(OS.state); OS.toast(fl.length ? `Saved. ${fl[0].name} needs medical attention today.` : `Saved ${vals.length} result${vals.length > 1 ? 's' : ''}`);
  });
  OS.act('rc-add', (f) => {
    const k = f.dataset.k; if (!LISTS[k]) return;
    const item = { id: uid() }; LISTS[k][1].forEach(([n]) => { const v = f.elements[n].value.trim(); if (v) item[n] = v; });
    if (!item.name && !item.what && !item.cond) return;
    save((r, s) => { r.hist[k].push(item); r.hist.reviewed = dayKey(); syncHistory(s); });
  });
  OS.act('rc-quick', (el) => save((r, s) => { r.hist.conditions.push({ id: uid(), name: el.dataset.v, status: 'active' }); r.hist.reviewed = dayKey(); syncHistory(s); }));
  OS.act('rc-del', (el) => save((r, s) => { r.hist[el.dataset.k] = r.hist[el.dataset.k].filter((x) => x.id !== el.dataset.id); syncHistory(s); }));
  OS.act('rc-reviewed', () => { save((r, s) => { r.hist.reviewed = dayKey(); syncHistory(s); }); OS.toast('History marked reviewed. Medical ID updated.'); });
  OS.change('rc-set', (el) => {
    const [base, key] = el.dataset.k.split('.'); if (!['intr', 'extr'].includes(base)) return;
    const v = el.type === 'number' ? (el.value === '' ? null : Math.max(+el.min || 0, Math.min(+el.max || 1e9, +el.value))) : el.value;
    save((r) => { if (v === null || v === '') delete r[base][key]; else r[base][key] = v; });
  });
  // one dated set of vitals, copied to where other pages read them (also used by the Full body check)
  function addVital(s, v) {
    // today's resting pulse moves readiness at once; the baseline is your own average of the 30 days before it
    if (v.hr && OS.typedVital(s, 'rhr', v.hr, v.d)) {
      const from = dayKey(OS.addDays(new Date(v.d + 'T12:00:00'), -30)), prior = R(s).vitals.filter((x) => x.hr && x.d < v.d && x.d >= from).map((x) => +x.hr);
      if (prior.length) s.vitals.rhrBase = Math.round(prior.reduce((a, b) => a + b, 0) / prior.length);
      else if (s.vitals.rhrBase == null) s.vitals.rhrBase = +v.hr;
    }
    R(s).vitals.push(v);
    if (v.sbp && v.dbp) { s.enhance = s.enhance || { using: {}, tested: false, labs: {} }; s.enhance.labs = s.enhance.labs || {}; s.enhance.labs.sbp = v.sbp; s.enhance.labs.dbp = v.dbp; }
    if (v.waist && OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).waist = v.waist;
    if (v.w) s.profile.weightKg = v.w;
  }
  OS.act('rc-vital', (f) => {
    const E = f.elements, n = (k) => (E[k].value === '' ? null : +E[k].value), v = { d: E.d.value || dayKey(), sbp: n('sbp'), dbp: n('dbp'), hr: n('hr'), temp: n('temp'), spo2: n('spo2'), rr: n('rr'), waist: n('waist'), w: n('w') };
    if (Object.entries(v).every(([k, x]) => k === 'd' || x == null)) { OS.toast('Type at least one reading'); return; }
    save((r, s) => addVital(s, v));
    OS.logEvent('body', 'Vitals', [v.sbp && `BP ${v.sbp}/${v.dbp || '–'}`, v.hr && `pulse ${v.hr}`, v.spo2 && `SpO₂ ${v.spo2}%`, v.temp && `${v.temp} °C`].filter(Boolean).join(' · ') || 'Measurements', { route: 'record' });
    const fl = flags(OS.state); OS.toast(fl.length ? `${fl[0].name} needs urgent assessment.` : 'Reading saved');
  });

  /* ── device-only medical history: every copy that leaves the device (Supabase sync, the Claude account) is stripped,
     and a copy that arrives keeps this device's own history ── */
  const EMPTY_HIST = () => ({ conditions: [], procedures: [], meds: [], allergies: [], family: [], vaccines: [], reviewed: '' });
  const ID_KEYS = ['conditions', 'meds', 'allergies'];
  // the same for basic details and lab results when the member keeps them on this device (js/setup.js, s.consent)
  const NEUTRAL = (p) => ({ name: '', initials: '', age: 35, sex: 'M', weightKg: 75, heightCm: 175, goal: (p && p.goal) || 'recomp', activity: (p && p.activity) || 1.55, unset: true });
  const devOnly = (s, k) => !!(s && s.consent && s.consent[k] === 'device');
  OS.privacy = {
    strip(state) {
      if (!state) return state;
      const hist = !!(state.record && state.record.localOnly), basics = devOnly(state, 'basics'), labs = devOnly(state, 'labs');
      if (!hist && !basics && !labs) return state;
      let out = { ...state };
      if (hist) {
        out.record = { ...state.record, hist: EMPTY_HIST(), localOnly: true };
        if (state.emergency && state.emergency.id) { out.emergency = { ...state.emergency, id: { ...state.emergency.id } }; ID_KEYS.forEach((k) => { delete out.emergency.id[k]; }); }
      }
      if (basics) out.profile = NEUTRAL(state.profile);
      if (labs) {
        out.markers = (state.markers || []).map((m) => ({ ...m, value: null, history: [] }));
        out.labsDate = null;
        if (out.record) out.record = { ...out.record, labs: {} };
      }
      return out;
    },
    merge(remote, local) {
      if (!remote || !local) return remote;
      const hist = !!(local.record && local.record.localOnly), basics = devOnly(local, 'basics'), labs = devOnly(local, 'labs');
      if (!hist && !basics && !labs) return remote;
      let out = { ...remote };
      if (hist) {
        out.record = { ...(remote.record || {}), hist: local.record.hist, localOnly: true };
        if (local.emergency && local.emergency.id) { out.emergency = { ...(remote.emergency || {}), id: { ...((remote.emergency && remote.emergency.id) || {}) } }; ID_KEYS.forEach((k) => { if (local.emergency.id[k] != null) out.emergency.id[k] = local.emergency.id[k]; }); }
      }
      if (basics && local.profile) out.profile = local.profile;
      if (labs) {
        const mine = new Map((local.markers || []).map((m) => [m.id, m]));
        out.markers = (remote.markers || local.markers || []).map((m) => (mine.has(m.id) ? { ...m, value: mine.get(m.id).value, history: mine.get(m.id).history } : m));
        out.labsDate = local.labsDate;
        out.record = { ...(out.record || {}), labs: (local.record && local.record.labs) || {} };
      }
      out.consent = { ...(remote.consent || {}), ...(basics ? { basics: 'device' } : {}), ...(labs ? { labs: 'device' } : {}) };
      return out;
    }
  };
  OS.change('rc-local', (el) => { save((r) => { r.localOnly = el.checked; }); OS.toast(el.checked ? 'Your medical history now stays on this device' : 'Your medical history will sync to your account when you’re signed in'); });

  // every dated result for one marker, oldest first: [day, value]
  const historyOf = (s, id) => { const m = core(s, id); return (m ? (m.history || []).filter((h) => OS.plausible(id, h[1])) : (R(s).labs[id] || [])).map((h) => [h[0], Number(h[1])]).sort((a, b) => a[0].localeCompare(b[0])); };
  OS.record = { X, PANELS, HPANELS, NOTE, match, importRow, put, addVital, valueOf, status, rangeOf, completeness, derived, flags, R, syncHistory, ctxOf, forSex, historyOf, nameOf, unitOf,
    openTab(t) { if (TABS.some(([k]) => k === t)) RC.tab = t; },
    hubStatus(s) { const c = completeness(s); return [`Record ${c.pct}% complete`, c.pct >= 60 ? 'good' : c.pct ? 'warn' : 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BIOMARKER SCORECARD: every marker Myo tracks, where each result sits, and when to retest ═══
   Rows: the 24 scored markers and the Health record's panel catalogue (sex-specific ones only for that sex), values
   calculated from them (HOMA-IR, TG/HDL, NLR), vitals and body measures, fitness and biological-age measures.
   "Where you sit" places a result against the reference range (grey) and Myo's optimal band (green). It is not a
   population percentile: that needs age- and sex-matched reference data, which Myo doesn't have for most markers.
   Retest dates: 6 weeks after an out-of-range result, the member's retest interval (90 days by default) below
   optimal, 6 months in range, a year at peak with two results, once for Lp(a); HbA1c never sooner than 90 days.
   A plan for the next blood draw lists what's due and the key longevity markers never tested; the clinician
   decides what to order. Nothing here is a diagnosis. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate, addDays } = OS;
  const DAY = 864e5;
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const V = { f: 'all' };
  // a date with its year when it isn't this year
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const FILTERS = [['all', 'All'], ['work', 'Needs work'], ['due', 'Retest due'], ['none', 'Not tested']];
  // markers worth having at least once for a longevity baseline (PhenoAge inputs included)
  const KEY = ['apob', 'lpa', 'a1c', 'ins', 'glu', 'crp', 'hcy', 'vitd', 'o3', 'alt', 'egfr', 'hgb', 'tsh', 'alb', 'creat', 'lymp', 'mcv', 'rdw', 'alp', 'wbc'];
  const num = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x));
  const plus = (d, n) => dayKey(addDays(new Date(d + 'T12:00:00'), n));
  const months = (n) => (n >= 365 ? `${Math.round(n / 365)} year${n >= 730 ? 's' : ''}` : n >= 56 ? `${Math.round(n / 30.4)} months` : `${Math.round(n / 7)} weeks`);

  /* ── rows ── */
  function labRow(s, id, group) {
    const R = OS.record, m = s.markers.find((x) => x.id === id);
    let h = R.historyOf(s, id);
    if (!h.length && m && OS.hasValue(m)) h = [[s.labsDate || null, Number(m.value)]];
    const last = h[h.length - 1] || null, prev = h.length > 1 ? h[h.length - 2] : null, st = R.status(s, id);
    const ctx = !m && last ? (((R.R(s).labs[id] || []).slice(-1)[0] || [])[2] || {}) : {};
    const ev = m ? OS.markerEval(m) : null;
    let every = st.st === 'bad' ? 42 : st.st === 'warn' ? (s.retestDays || 90) : ev && ev.tier === 'peak' && h.length >= 2 ? 365 : 180;
    if (id === 'a1c') every = Math.max(90, every);
    if (id === 'lpa') every = 'once';
    return { id, kind: 'lab', group, name: R.nameOf(s, id), unit: R.unitOf(s, id), v: last ? last[1] : null, d: last ? last[0] : null, prev, n: h.length,
      st: st.st, label: st.label, normal: m ? m.normal : R.rangeOf(id, R.ctxOf(s, ctx)), optimal: m ? m.optimal : R.X[id] && R.X[id][3], every, note: R.NOTE && R.NOTE[id] };
  }
  function rows(s) {
    const R = OS.record, out = [], seen = new Set();
    if (!R) return out;
    [...R.PANELS, ...R.HPANELS].forEach(([, gname, ids]) => ids.forEach((id) => {
      if (seen.has(id) || !R.forSex(id, s.profile.sex)) return; seen.add(id);
      out.push(labRow(s, id, gname));
    }));
    const lab = (id) => out.find((r) => r.id === id) || {};
    const later = (...ds) => ds.filter(Boolean).sort().pop() || null;
    const add = (o) => out.push({ kind: 'calc', prev: null, n: o.v == null ? 0 : 1, ...o });

    // calculated from labs: retest together with their inputs
    const g = lab('glu'), ins = lab('ins'), tg = lab('tg'), hdl = lab('hdl');
    const homa = g.v != null && ins.v != null ? (g.v * ins.v) / 405 : null;
    add({ id: 'homa', group: 'Calculated from your labs', name: 'HOMA-IR (insulin resistance)', unit: '', v: homa == null ? null : +homa.toFixed(2), d: homa == null ? null : later(g.d, ins.d), normal: [null, 2.5], optimal: [null, 1.5],
      st: homa == null ? 'muted' : homa < 1.5 ? 'good' : 'warn', label: homa == null ? 'Needs glucose and insulin' : homa < 1.5 ? 'Optimal' : homa <= 2.5 ? 'Above optimal' : 'Above range', every: homa != null && homa >= 1.5 ? (s.retestDays || 90) : 180 });
    const tgh = tg.v != null && hdl.v ? tg.v / hdl.v : null;
    add({ id: 'tghdl', group: 'Calculated from your labs', name: 'Triglyceride/HDL ratio', unit: '', v: tgh == null ? null : +tgh.toFixed(2), d: tgh == null ? null : later(tg.d, hdl.d), normal: [null, 3], optimal: [null, 2],
      st: tgh == null ? 'muted' : tgh < 2 ? 'good' : 'warn', label: tgh == null ? 'Needs triglycerides and HDL' : tgh < 2 ? 'Optimal' : 'Above optimal', every: tgh != null && tgh >= 2 ? (s.retestDays || 90) : 180 });
    const nh = R.historyOf(s, 'neut'), lh = R.historyOf(s, 'lymph'), nl = nh.slice().reverse().find((x) => lh.some((y) => y[0] === x[0]));
    const nlr = nl ? nl[1] / lh.find((y) => y[0] === nl[0])[1] : null;
    add({ id: 'nlr', group: 'Calculated from your labs', name: 'Neutrophil/lymphocyte ratio', unit: '', v: nlr == null || !Number.isFinite(nlr) ? null : +nlr.toFixed(2), d: nl ? nl[0] : null, normal: [1, 3], optimal: null,
      st: nlr == null ? 'muted' : nlr >= 1 && nlr <= 3 ? 'good' : 'warn', label: nlr == null ? 'Needs a full blood count' : nlr >= 1 && nlr <= 3 ? 'In range' : nlr > 3 ? 'Above range' : 'Below range', every: 180 });

    // vitals and body
    const VB = 'Vitals and body', rv = (s.record && s.record.vitals) || [], lastV = (k) => rv.filter((x) => x[k] != null).sort((a, b) => a.d.localeCompare(b.d)).pop() || null;
    const vt = s.vitals || {}, el = (s.enhance && s.enhance.labs) || {}, bpv = lastV('sbp');
    const sbp = bpv ? bpv.sbp : num(el.sbp), dbp = bpv ? bpv.dbp : num(el.dbp);
    const bpSt = sbp == null ? ['muted', 'No reading yet'] : sbp >= 140 || (dbp || 0) >= 90 ? ['bad', 'High'] : sbp >= 120 || (dbp || 0) >= 80 ? ['warn', sbp < 130 && (dbp || 0) < 80 ? 'Elevated' : 'Raised'] : ['good', 'Normal'];
    add({ id: 'bp', group: VB, name: 'Blood pressure', unit: 'mmHg', v: sbp, show: sbp == null ? null : `${sbp}/${dbp ?? '–'}`, d: bpv ? bpv.d : null, normal: [90, 120], optimal: null, st: bpSt[0], label: bpSt[1], every: bpSt[0] === 'bad' ? 7 : bpSt[0] === 'warn' ? 30 : 180, note: 'AHA 2017 categories; the bar shows the top number.' });
    const hr = lastV('hr'), rhr = hr ? hr.hr : num(vt.rhr);
    add({ id: 'rhr', group: VB, name: 'Resting heart rate', unit: 'bpm', v: rhr, d: hr ? hr.d : null, normal: [40, 90], optimal: null, st: rhr == null ? 'muted' : rhr >= 40 && rhr <= 90 ? 'good' : 'warn', label: rhr == null ? 'No reading yet' : rhr >= 40 && rhr <= 90 ? 'In range' : rhr > 90 ? 'Above range' : 'Below range', every: hr ? 90 : 'live' });
    const hrv = num(vt.hrv), hb = num(vt.hrvBase);
    add({ id: 'hrv', group: VB, name: 'Heart rate variability', unit: 'ms', v: hrv, d: null, normal: null, optimal: null, st: hrv == null ? 'muted' : !hb || hrv >= hb * 0.95 ? 'good' : 'warn', label: hrv == null ? 'Connect a wearable' : !hb ? 'Building your baseline' : hrv >= hb * 0.95 ? 'At or above your baseline' : 'Below your baseline', every: 'live', note: 'Compared only with your own baseline.' });
    const sp = lastV('spo2');
    add({ id: 'spo2', group: VB, name: 'Oxygen saturation', unit: '%', v: sp ? sp.spo2 : null, d: sp ? sp.d : null, normal: [95, 100], optimal: null, st: !sp ? 'muted' : sp.spo2 >= 95 ? 'good' : sp.spo2 >= 90 ? 'warn' : 'bad', label: !sp ? 'No reading yet' : sp.spo2 >= 95 ? 'In range' : sp.spo2 >= 90 ? 'Below range' : 'Get care now', every: 365 });
    const rr = lastV('rr');
    add({ id: 'rr', group: VB, name: 'Breathing rate at rest', unit: '/min', v: rr ? rr.rr : null, d: rr ? rr.d : null, normal: [12, 20], optimal: null, st: !rr ? 'muted' : rr.rr >= 12 && rr.rr <= 20 ? 'good' : 'warn', label: !rr ? 'No reading yet' : rr.rr >= 12 && rr.rr <= 20 ? 'In range' : 'Outside range', every: 365 });
    const sl = num(vt.sleepH);
    add({ id: 'sleep', group: VB, name: 'Sleep, a night', unit: 'h', v: sl, d: null, normal: [7, 9], optimal: null, st: sl == null ? 'muted' : sl >= 7 && sl <= 9 ? 'good' : 'warn', label: sl == null ? 'Connect a wearable' : sl >= 7 && sl <= 9 ? 'In range' : sl < 7 ? 'Short' : 'Long', every: 'live' });
    const stp = num(vt.steps);
    add({ id: 'steps', group: VB, name: 'Steps, a day', unit: '', v: stp, d: null, normal: [7000, null], optimal: null, st: stp == null ? 'muted' : stp >= 7000 ? 'good' : 'warn', label: stp == null ? 'Connect a wearable' : stp >= 7000 ? 'In range' : 'Below range', every: 'live' });
    const G = OS.longevity ? OS.longevity.ensure(s) : {}, wv = lastV('waist'), waist = wv ? wv.waist : num(G.waist), wht = waist && s.profile.heightCm ? waist / s.profile.heightCm : null;
    add({ id: 'wht', group: VB, name: 'Waist-to-height ratio', unit: '', v: wht == null ? null : +wht.toFixed(2), d: wv ? wv.d : null, normal: [null, 0.5], optimal: null, st: wht == null ? 'muted' : wht < 0.5 ? 'good' : 'warn', label: wht == null ? 'Add your waist' : wht < 0.5 ? 'In range' : 'Above range', every: 90 });
    if (!s.profile.unset && s.profile.weightKg && s.profile.heightCm) {
      const bmi = s.profile.weightKg / (s.profile.heightCm / 100) ** 2, wd = lastV('w');
      add({ id: 'bmi', group: VB, name: 'BMI', unit: 'kg/m²', v: +bmi.toFixed(1), d: wd ? wd.d : null, normal: [18.5, 25], optimal: null, st: bmi >= 18.5 && bmi < 25 ? 'good' : 'warn', label: bmi >= 18.5 && bmi < 25 ? 'In range' : bmi < 18.5 ? 'Below range' : 'Above range', every: 30, note: 'Misreads muscular builds; waist-to-height and body fat are better guides.' });
    }
    const scans = (((OS.bodycomp && OS.bodycomp.ensure ? OS.bodycomp.ensure(s) : s.bodycomp) || {}).scans || []).slice().sort((a, b) => String(a.d).localeCompare(String(b.d)));
    const bfS = scans.filter((x) => num(x.bf) != null).pop(), bfR = s.profile.sex === 'F' ? [16, 31] : [8, 24];
    add({ id: 'bf', group: VB, name: 'Body fat', unit: '%', v: bfS ? +bfS.bf : null, d: bfS ? bfS.d : null, normal: bfR, optimal: null, st: !bfS ? 'muted' : +bfS.bf >= bfR[0] && +bfS.bf <= bfR[1] ? 'good' : 'warn', label: !bfS ? 'Add a scan or scale reading' : +bfS.bf < bfR[0] ? 'Below range' : +bfS.bf > bfR[1] ? 'Above range' : 'In range', every: 180 });
    const tS = scans.filter((x) => num(x.t) != null).pop(), tv = tS ? +tS.t : null;
    add({ id: 'tscore', group: VB, name: 'Bone density (T-score)', unit: '', v: tv, d: tS ? tS.d : null, normal: [-1, null], optimal: null, st: tv == null ? 'muted' : tv >= -1 ? 'good' : tv > -2.5 ? 'warn' : 'bad', label: tv == null ? 'Needs a DEXA scan' : tv >= -1 ? 'In range' : 'Below range', every: 730 });

    // fitness
    const FT = 'Fitness';
    if (OS.longevity) {
      const vo = OS.longevity.vo2Of(s), tgt = OS.longevity.vo2Target(s.profile.sex, s.profile.age), v2 = vo.v == null ? null : +vo.v.toFixed(1);
      add({ id: 'vo2', group: FT, name: 'VO₂max', unit: 'ml/kg/min', v: v2, d: null, normal: [Math.round(tgt * 0.55), null], optimal: [tgt, null], st: v2 == null ? 'muted' : v2 >= tgt ? 'good' : v2 >= tgt * 0.8 ? 'warn' : 'bad', label: v2 == null ? 'Needs a test or a resting HR' : v2 >= tgt ? 'Elite for age' : v2 >= tgt * 0.8 ? 'Above average' : 'Build it', every: G.vo2 ? 180 : 'live', note: vo.src });
      const grip = num(G.grip), low = s.profile.sex === 'F' ? 16 : 27;
      add({ id: 'grip', group: FT, name: 'Grip strength', unit: 'kg', v: grip, d: null, normal: [low, null], optimal: null, st: grip == null ? 'muted' : grip >= low ? 'good' : 'bad', label: grip == null ? 'Add it on Longevity' : grip >= low ? 'In range' : 'Low', every: 90, note: 'Low is under the EWGSOP2 cut-off for your sex.' });
      const S = OS.longevity.summary(s, OS.scores(s)), age = s.profile.age, gap = (x) => (x == null ? null : +(x - age).toFixed(1));
      add({ id: 'fitage', group: FT, name: 'Fitness age gap', unit: 'years', v: gap(S.fitnessAge), d: null, normal: null, optimal: null, st: S.fitnessAge == null ? 'muted' : S.fitnessAge <= age ? 'good' : 'warn', label: S.fitnessAge == null ? 'Needs VO₂max' : S.fitnessAge <= age ? 'Younger than your age' : 'Older than your age', every: 'live' });
      // biological age
      const BA = 'Biological age', P = OS.pace ? OS.pace.summary(s) : null;
      add({ id: 'pheno', group: BA, name: 'PhenoAge gap', unit: 'years', v: gap(S.phenoAge), d: P && P.last ? P.last.d : null, normal: null, optimal: null, st: S.phenoAge == null ? 'muted' : S.phenoAge <= age ? 'good' : 'warn', label: S.phenoAge == null ? 'Needs the 9 PhenoAge labs' : S.phenoAge <= age ? 'Younger than your age' : 'Older than your age', every: 180 });
      const bp = P && P.blood ? +P.blood.v.toFixed(2) : null;
      add({ id: 'bpace', group: BA, name: 'Pace of aging, blood', unit: 'y/y', v: bp, d: P && P.blood ? P.blood.to : null, normal: null, optimal: null, st: bp == null ? 'muted' : bp < 0.95 ? 'good' : bp <= 1.05 ? 'muted' : 'warn', label: bp == null ? 'Needs draws 6 months apart' : bp < 0.95 ? 'Slower than the calendar' : bp <= 1.05 ? 'About the calendar' : 'Faster than the calendar', every: 180 });
      const dp = P && P.dunedin ? +P.dunedin.value : null;
      add({ id: 'dpace', group: BA, name: 'DunedinPACE', unit: 'y/y', v: dp, d: P && P.dunedin ? P.dunedin.d : null, normal: null, optimal: null, st: dp == null ? 'muted' : dp < 0.95 ? 'good' : dp <= 1.05 ? 'muted' : 'warn', label: dp == null ? 'Add an epigenetic test' : dp < 0.95 ? 'Slower than average' : dp <= 1.05 ? 'About average' : 'Faster than average', every: 365 });
    }
    return out.map((r) => ({ ...r, due: due(s, r) }));
  }

  // when to retest: a key for filtering, a label, and the date when there is one
  function due(s, r) {
    const today = dayKey();
    if (r.every === 'live') return { k: 'live', label: r.v == null ? '—' : 'Live from your devices' };
    if (r.every === 'once') return r.v != null ? { k: 'done', label: 'Once in life: done' } : { k: 'now', label: 'Test once' };
    if (r.v == null) return { k: 'none', label: 'Not tested yet' };
    if (r.st === 'bad' && r.kind === 'lab' && /care|red flag/i.test(r.label)) return { k: 'now', label: 'See a clinician first' };
    if (!r.d) return { k: 'unknown', label: `Every ${months(r.every)}` };
    const at = plus(r.d, r.every), days = Math.round((t(at) - t(today)) / DAY);
    return days < 0 ? { k: 'over', label: `Overdue since ${fmtY(at)}`, at } : days <= 30 ? { k: 'soon', label: `Due ${fmtY(at)}`, at } : { k: 'ok', label: fmtY(at), at };
  }

  /* ── view ── */
  // the result against the reference range (grey) and optimal band (green); open-ended ranges get room to the open side
  function bar(r) {
    const n = r.normal, o = r.optimal, v = r.v;
    if (!n || v == null || !Number.isFinite(v) || (n[0] == null && n[1] == null)) return '<span class="muted small">—</span>';
    let lo = n[0] ?? Math.min(0, v), hi = n[1] ?? Math.max((n[0] || 1) * 1.8, v * 1.1);
    const span = hi - lo || Math.abs(hi) || 1, a = Math.min(lo - span * 0.25, v), b = Math.max(hi + span * 0.25, v), X = (x) => ((x - a) / (b - a)) * 100;
    const band = (r0, cls) => { const x0 = X(r0[0] ?? a), x1 = X(r0[1] ?? b); return `<i class="${cls}" style="left:${x0.toFixed(1)}%;width:${Math.max(1, x1 - x0).toFixed(1)}%"></i>`; };
    const where = n[0] != null && n[1] != null ? `${Math.round(((v - n[0]) / (n[1] - n[0])) * 100)}% of the way through the reference range` : n[1] != null ? (v <= n[1] ? `Under the upper limit of ${n[1]}` : `Above the upper limit of ${n[1]}`) : v >= n[0] ? `Above the lower limit of ${n[0]}` : `Below the lower limit of ${n[0]}`;
    return `<span class="sc-bar" role="img" aria-label="${esc(where)}" title="${esc(where)}">${band(n, 'sc-n')}${o ? band(o, 'sc-o') : ''}<b class="sc-tick st-${r.st}" style="left:${Math.max(0, Math.min(100, X(v))).toFixed(1)}%"></b></span>`;
  }
  const trend = (r) => { if (!r.prev || r.v == null || !Number.isFinite(r.prev[1])) return ''; const d = r.v - r.prev[1]; if (!d) return '<span class="small muted">no change</span>'; const p = Math.abs(d) < 10 ? Math.abs(d).toFixed(Math.abs(d) < 1 ? 2 : 1) : Math.round(Math.abs(d)); return `<span class="small muted">${d > 0 ? '▲' : '▼'} ${p} since ${esc(fmtY(r.prev[0]))}</span>`; };
  const show = (r) => (r.v == null ? '—' : r.show || (Math.abs(r.v) >= 1000 ? Math.round(r.v).toLocaleString() : String(r.v)));
  const pass = (r) => V.f === 'all' || (V.f === 'work' && (r.st === 'warn' || r.st === 'bad')) || (V.f === 'due' && ['over', 'soon', 'now'].includes(r.due.k)) || (V.f === 'none' && r.v == null);
  const dueSt = (k) => (k === 'over' || k === 'now' ? 'warn' : k === 'soon' ? 'muted' : '');

  function nextDraw(s, R) {
    const labs = R.filter((r) => r.kind === 'lab');
    const recheck = labs.filter((r) => r.v != null && (r.st === 'warn' || r.st === 'bad') && ['over', 'soon', 'now'].includes(r.due.k));
    const routine = labs.filter((r) => r.v != null && !recheck.includes(r) && ['over', 'soon'].includes(r.due.k));
    const never = KEY.map((id) => labs.find((r) => r.id === id)).filter((r) => r && r.v == null);
    const by = [...recheck, ...routine].map((r) => r.due.at).filter(Boolean).sort()[0];
    // nothing due within 30 days: the next date anything falls due, and what falls due within a month of it
    const ahead = labs.filter((r) => r.due.k === 'ok' && r.due.at).sort((a, b) => a.due.at.localeCompare(b.due.at)), first = ahead[0] && ahead[0].due.at;
    const later = first && !recheck.length && !routine.length ? ahead.filter((r) => r.due.at <= plus(first, 30)) : [];
    return { recheck, routine, never, later, first, by: by && by < dayKey() ? dayKey() : by };
  }
  function summary(s) {
    const R = rows(s), tested = R.filter((r) => r.v != null), N = nextDraw(s, R);
    return { R, total: R.length, tested: tested.length, good: tested.filter((r) => r.st === 'good').length, work: tested.filter((r) => r.st === 'warn' || r.st === 'bad').length, due: R.filter((r) => ['over', 'soon', 'now'].includes(r.due.k)).length, N };
  }
  function listText(N) {
    const line = (r) => `- ${r.name}${r.id === 'lpa' ? ' (once in life)' : ''}`;
    return ['Blood tests to ask about at my next draw (from my Myo scorecard; my clinician decides what to order):',
      ...(N.recheck.length ? ['Recheck:', ...N.recheck.map(line)] : []), ...(N.routine.length ? ['Due:', ...N.routine.map(line)] : []), ...(N.never.length ? ['Never tested:', ...N.never.map(line)] : []), ...(N.later.length ? [`Coming up from ${fmtY(N.first)}:`, ...N.later.map(line)] : [])].join('\n');
  }

  OS.register('scorecard', {
    title: 'Biomarker scorecard', icon: 'target',
    render(s) {
      if (!OS.record) return '<section class="card"><p>The Health record isn’t in this build.</p></section>';
      const S = summary(s), N = S.N;
      const groups = [...new Set(S.R.map((r) => r.group))];
      const tbl = groups.map((gname) => {
        const all = S.R.filter((r) => r.group === gname), xs = all.filter(pass); if (!xs.length) return '';
        const have = all.filter((r) => r.v != null).length, work = all.filter((r) => r.v != null && (r.st === 'warn' || r.st === 'bad')).length;
        return `<details class="sc-g" open><summary><b>${esc(gname)}</b><span class="muted small">${have} of ${all.length} with a result${work ? ` · ${work} need${work > 1 ? '' : 's'} work` : ''}</span></summary>
          <div class="tbl-wrap"><table class="tbl compact sc-t"><thead><tr><th scope="col">Marker</th><th scope="col">Result</th><th scope="col">Status</th><th scope="col">Where you sit</th><th scope="col">Retest</th></tr></thead><tbody>
          ${xs.map((r) => `<tr data-name="${esc(r.name.toLowerCase())}"><th scope="row"><b>${esc(r.name)}</b>${r.note ? `<span class="muted small block">${esc(r.note)}</span>` : ''}</th>
            <td class="num"><b>${esc(show(r))}</b> <span class="muted small">${esc(r.unit || '')}</span>${r.d ? `<span class="muted small block">${esc(fmtY(r.d))}${r.n > 1 ? ` · ${r.n} results` : ''}</span>` : ''}${trend(r)}</td>
            <td>${pill(r.st, esc(r.label))}</td><td>${bar(r)}</td><td class="small ${dueSt(r.due.k) ? `sc-due-${dueSt(r.due.k)}` : 'muted'}">${esc(r.due.label)}</td></tr>`).join('')}
          </tbody></table></div></details>`;
      }).join('');
      const li = (r) => `<li><span>${esc(r.name)}</span><span class="muted small">${esc(r.v == null ? (r.id === 'lpa' ? 'once in life' : 'never tested') : `${show(r)} ${r.unit || ''} · ${r.due.label}`)}</span></li>`;
      return `${OS.ui.head('Every marker · where it sits · when to retest', 'Biomarker scorecard', `${S.total} markers from your labs, vitals, body, fitness and biological age, in one list. Each shows its latest result, where it sits against its range, and when to test it again.`,
        `<div class="hstat"><span>With a result</span><b class="num">${S.tested}<small>/${S.total}</small></b></div><div class="hstat"><span>In range</span><b class="num">${S.good}</b></div><div class="hstat"><span>Retest due</span><b class="num">${S.due}</b></div>`)}
      ${s.sample ? OS.ui.sampleBanner(s) : ''}
      <div class="grid g-2-1">
        <section class="card sc-list"><div class="card-h sc-tools"><div class="seg" role="group" aria-label="Show">${FILTERS.map(([k, l]) => `<button aria-pressed="${V.f === k}" class="${V.f === k ? 'on' : ''}" data-act="sc-f" data-f="${k}">${l}</button>`).join('')}</div>
          <label class="sc-q" for="sc-q"><span class="sr">Find a marker</span><input id="sc-q" type="search" placeholder="Find a marker" autocomplete="off"></label></div>
          ${tbl || '<p class="muted small">Nothing matches this filter.</p>'}
          <p class="fine">Ranges are typical adult reference ranges and vary by lab; your report’s own range wins. Green is Myo’s optimal band where it has one. “Where you sit” is your result against those ranges, not a population percentile, which needs age- and sex-matched reference data Myo doesn’t have for most markers. A result outside a range is a reason to talk to a clinician, not a diagnosis.</p></section>
        <div class="stack-sm">
          <section class="card"><div class="card-h"><h2>Your next blood draw</h2>${N.by ? `<span class="muted small">by ${esc(fmtY(N.by))}</span>` : ''}</div>
            ${N.recheck.length ? `<h3 class="ls-sub">Recheck</h3><ul class="sc-next">${N.recheck.map(li).join('')}</ul>` : ''}
            ${N.routine.length ? `<h3 class="ls-sub">Due</h3><ul class="sc-next">${N.routine.map(li).join('')}</ul>` : ''}
            ${N.never.length ? `<h3 class="ls-sub">Never tested, worth a baseline</h3><ul class="sc-next">${N.never.map(li).join('')}</ul>` : ''}
            ${N.later.length ? `<p class="small">Nothing due in the next 30 days. Next up, from ${esc(fmtY(N.first))}:</p><ul class="sc-next">${N.later.map(li).join('')}</ul>` : ''}
            ${N.recheck.length || N.routine.length || N.never.length || N.later.length ? `<button class="btn sm" data-act="sc-copy">${OS.icon('send', 14)} Copy the list for your clinician</button>` : N.later.length ? '' : '<p class="small muted">Nothing due yet. Add results to get retest dates.</p>'}
            <p class="fine">Your clinician decides what to order. Retest timing: about 6 weeks after an out-of-range result, every ${s.retestDays || 90} days below optimal, 6 months in range, yearly at peak. Lp(a) is set by your genes: once is enough.</p></section>
          <section class="card"><div class="card-h"><h2>Add results</h2></div><p class="small">Import a whole lab report or type results panel by panel on the <a href="#record">Health record</a>. PhenoAge labs and epigenetic tests go on <a href="#longevity">Longevity</a>.</p></section>
        </div>
      </div>`;
    },
    mount(root) {
      const q = root.querySelector('#sc-q'); if (!q) return;
      const run = () => { const k = q.value.trim().toLowerCase(); root.querySelectorAll('.sc-g').forEach((g) => { let any = false; g.querySelectorAll('tbody tr').forEach((tr) => { const hit = !k || tr.dataset.name.includes(k); tr.hidden = !hit; if (hit) any = true; }); g.hidden = !any; if (k && any) g.open = true; }); };
      q.addEventListener('input', run);
      return () => q.removeEventListener('input', run);
    }
  });

  OS.act('sc-f', (el) => { V.f = FILTERS.some(([k]) => k === el.dataset.f) ? el.dataset.f : 'all'; OS.render(); });
  OS.act('sc-copy', async () => {
    const text = listText(summary(OS.state).N);
    try { await navigator.clipboard.writeText(text); OS.toast('Copied. Paste it into a message or your visit notes.'); }
    catch { OS.toast('Couldn’t copy here. Select the list on the page instead.'); }
  });

  OS.scorecard = { rows, summary, due, status(s) { if (!OS.record) return null; const S = summary(s); return [`${S.tested} of ${S.total} markers${S.due ? ` · ${S.due} due` : ''}`, S.due ? 'warn' : S.tested ? 'good' : 'muted']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MEDICINES: a log of what you take, as prescribed. Tracking only. ═══
   The list is the Health record's medicines (s.record.hist.meds), so the medical ID, the visit sheet and the
   device-only privacy switch all stay in step. Each medicine adds how often it's taken, a start date, the prescriber,
   how long a fill lasts and the next refill date; each day keeps the times a dose was ticked.
   Adherence counts finished days only (today is still in progress). Myo records what the prescriber or pharmacist
   set: it never suggests a medicine, a dose, a change, a missed-dose plan or an interaction. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate, addDays, uid, icon } = OS;
  const DAY = 864e5;
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const plus = (d, n) => dayKey(addDays(new Date(d + 'T12:00:00'), n));
  // how often: [id, label, doses a day (null = not a daily count), slot names]
  const SCHED = [['d1', 'Once a day', 1, ['Dose']], ['d2', 'Twice a day', 2, ['Morning', 'Evening']], ['d3', 'Three times a day', 3, ['Morning', 'Midday', 'Evening']], ['w1', 'Once a week', null, ['This week']], ['prn', 'As needed', null, []]];
  const schedOf = (m) => SCHED.find((x) => x[0] === m.sched) || null;
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));

  const list = (s) => (OS.record ? OS.record.R(s).hist.meds : []);
  const active = (s) => list(s).filter((m) => !m.stopped);
  const takenOn = (m, d) => ((m.taken && m.taken[d]) || []).length;
  const trackStart = (m) => [m.added, ...Object.keys(m.taken || {})].filter(Boolean).sort()[0] || dayKey();
  const lastDose = (m) => Object.keys(m.taken || {}).filter((d) => takenOn(m, d)).sort().pop() || null;

  // finished days only, from when tracking began, up to 30 days back
  function adherence(m, days = 30) {
    const S = schedOf(m); if (!S || S[0] === 'prn') return null;
    const today = dayKey(), start = [trackStart(m), m.start].filter(Boolean).sort().pop(), end = m.stopped && m.stopped < today ? m.stopped : plus(today, -1);
    if (!start || end < start) return null;
    const from = [start, plus(today, -days)].sort().pop();
    if (S[0] === 'w1') {
      let n = 0, hit = 0;
      for (let a = from; plus(a, 6) <= end; a = plus(a, 7)) { n++; for (let i = 0; i < 7; i++) if (takenOn(m, plus(a, i))) { hit++; break; } }
      return n ? { pct: Math.round((hit / n) * 100), n, unit: 'weeks' } : null;
    }
    let need = 0, got = 0;
    for (let d = from; d <= end; d = plus(d, 1)) { need += S[2]; got += Math.min(S[2], takenOn(m, d)); }
    return need ? { pct: Math.round((got / need) * 100), n: Math.round(need / S[2]), unit: 'days' } : null;
  }
  function refillOf(m) {
    if (!m.refill) return null;
    const days = Math.round((t(m.refill) - t(dayKey())) / DAY);
    return { days, st: days < 0 ? 'bad' : days <= 7 ? 'warn' : 'muted', label: days < 0 ? `Refill date passed (${fmtY(m.refill)})` : days === 0 ? 'Refill today' : `Refill in ${days} day${days > 1 ? 's' : ''} · ${fmtY(m.refill)}` };
  }
  // the last 14 days, one dot each: full, part, missed, a dose (as needed or weekly), or before tracking began
  function strip(m) {
    const S = schedOf(m), today = dayKey(), start = trackStart(m), out = [];
    for (let i = 13; i >= 0; i--) {
      const d = plus(today, -i), n = takenOn(m, d), off = d < start || (m.stopped && d > m.stopped);
      let c = 'off', what = 'not tracked';
      if (!off && S) {
        if (S[2]) { c = n >= S[2] ? 'full' : n ? 'part' : d === today ? 'open' : 'miss'; what = `${Math.min(n, S[2])} of ${S[2]}`; }
        else { c = n ? 'full' : 'none'; what = n ? `${n} dose${n > 1 ? 's' : ''}` : 'none'; }
      }
      out.push(`<i class="md-d md-${c}" title="${esc(fmtDate(d))}: ${esc(what)}"></i>`);
    }
    return `<span class="md-strip" role="img" aria-label="Last 14 days">${out.join('')}</span>`;
  }
  const line = (m) => [m.dose, (schedOf(m) || [, 'how often not set'])[1].toLowerCase(), m.why && `for ${m.why}`].filter(Boolean).join(' · ');

  function todayCard(s) {
    const today = dayKey(), A = active(s), sch = A.filter((m) => schedOf(m)), unset = A.filter((m) => !schedOf(m));
    const rows = sch.map((m) => {
      const S = schedOf(m), n = takenOn(m, today), times = (m.taken && m.taken[today]) || [];
      let ctl;
      if (S[0] === 'prn') ctl = `<button class="btn ghost sm" data-act="md-dose" data-id="${esc(m.id)}">+ Took one</button>${n ? `<span class="small muted">${n} today, last ${esc(times[times.length - 1])}</span><button class="btn ghost sm" data-act="md-undo" data-id="${esc(m.id)}">Undo</button>` : ''}`;
      else if (S[0] === 'w1') { const L = lastDose(m); const doneWk = L && t(today) - t(L) < 7 * DAY; ctl = doneWk && L !== today ? `<span class="small">${pill('good', 'Done')} ${esc(fmtDate(L))} · next around ${esc(fmtDate(plus(L, 7)))}</span>` : `<button class="md-slot ${n ? 'on' : ''}" aria-pressed="${!!n}" data-act="${n ? 'md-undo' : 'md-dose'}" data-id="${esc(m.id)}">${icon('check', 14)} ${n ? `Taken ${esc(times[0])}` : 'Took it today'}</button>`; }
      else ctl = S[3].map((lab, i) => `<button class="md-slot ${i < n ? 'on' : ''}" aria-pressed="${i < n}" data-act="${i < n ? 'md-undo' : 'md-dose'}" data-id="${esc(m.id)}" ${i > n ? 'disabled' : ''}>${icon('check', 14)} ${esc(lab)}${i < n && times[i] ? ` · ${esc(times[i])}` : ''}</button>`).join('');
      return `<li class="md-row"><div><b>${esc(m.name)}</b><span class="muted small block">${esc(line(m))}</span></div><div class="md-ctl">${ctl}</div></li>`;
    }).join('');
    const left = sch.filter((m) => schedOf(m)[2]).reduce((a, m) => a + Math.max(0, schedOf(m)[2] - takenOn(m, today)), 0);
    return `<section class="card"><div class="card-h"><h2>Today</h2><span class="muted small">${sch.length ? (left ? `${left} dose${left > 1 ? 's' : ''} to tick` : 'All scheduled doses ticked') : ''}</span></div>
      ${rows ? `<ul class="md-list">${rows}</ul>` : `<p class="small muted">${A.length ? 'Set how often you take each medicine (Edit, below) to tick doses here.' : 'Add the medicines and supplements you take to tick doses and see refills coming.'}</p>`}
      ${unset.length && rows ? `<p class="small muted">${unset.length} more without a schedule: set how often under Edit.</p>` : ''}
      <p class="fine">Missed a dose? Follow the leaflet or ask your pharmacist. Myo doesn’t advise on doses.</p></section>`;
  }
  function form(m) {
    const k = m ? m.id : 'new', f = (n, l, inp) => `<label class="field" for="md-${k}-${n}"><span>${l}</span>${inp}</label>`, v = (x) => esc(x == null ? '' : String(x));
    return `<form class="md-form" data-submit="md-save" ${m ? `data-id="${esc(m.id)}"` : ''}>
      ${f('name', 'Medicine or supplement', `<input id="md-${k}-name" name="name" type="text" maxlength="80" required value="${v(m && m.name)}" autocomplete="off">`)}
      ${f('dose', 'Dose, as on the label', `<input id="md-${k}-dose" name="dose" type="text" maxlength="60" value="${v(m && m.dose)}" placeholder="e.g. 10 mg tablet" autocomplete="off">`)}
      ${f('sched', 'How often, as prescribed', `<select id="md-${k}-sched" name="sched"><option value="">Choose…</option>${SCHED.map(([id, l]) => `<option value="${id}" ${m && m.sched === id ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
      ${f('why', 'What for', `<input id="md-${k}-why" name="why" type="text" maxlength="60" value="${v(m && m.why)}" autocomplete="off">`)}
      ${f('start', 'Started', `<input id="md-${k}-start" name="start" type="date" max="${dayKey()}" value="${v(m && m.start)}">`)}
      ${f('prescriber', 'Prescriber', `<input id="md-${k}-prescriber" name="prescriber" type="text" maxlength="60" value="${v(m && m.prescriber)}" autocomplete="off">`)}
      ${f('supply', 'A fill lasts (days)', `<input id="md-${k}-supply" name="supply" type="number" min="1" max="365" value="${v(m && m.supply)}">`)}
      ${f('refill', 'Next refill', `<input id="md-${k}-refill" name="refill" type="date" value="${v(m && m.refill)}">`)}
      <div class="form-end"><button class="btn sm">${m ? 'Save changes' : 'Add to my list'}</button></div></form>`;
  }

  OS.register('meds', {
    title: 'Medicines', icon: 'meds',
    render(s) {
      if (!OS.record) return '<section class="card"><p>The Health record isn’t in this build.</p></section>';
      const A = active(s), stopped = list(s).filter((m) => m.stopped), local = !!OS.record.R(s).localOnly;
      const refills = A.map((m) => [m, refillOf(m)]).filter(([, r]) => r).sort((a, b) => a[1].days - b[1].days);
      const adh = A.map((m) => [m, adherence(m)]);
      const meds = A.map((m) => { const r = refillOf(m); return `<li class="md-item"><div class="md-item-h"><div><b>${esc(m.name)}</b><span class="muted small block">${esc(line(m))}</span>
          <span class="muted small block">${[m.start && `since ${fmtY(m.start)}`, m.prescriber && `prescribed by ${m.prescriber}`].filter(Boolean).map(esc).join(' · ')}</span></div>
          <div class="md-acts">${r ? pill(r.st, esc(r.label)) : ''}${m.supply ? `<button class="btn ghost sm" data-act="md-refilled" data-id="${esc(m.id)}">Refilled today</button>` : ''}<button class="btn ghost sm" data-act="md-stop" data-id="${esc(m.id)}">Stopped taking it</button></div></div>
        <details class="md-edit"><summary class="small">Edit</summary>${form(m)}<button class="btn ghost sm md-rm" data-act="md-remove" data-id="${esc(m.id)}">Remove from my list</button></details></li>`; }).join('');
      return `${OS.watch ? OS.watch.banner(s, 'meds') : ''}${OS.ui.head('Tracking only · no dosing advice', 'Medicines', 'What you take, as your prescriber or pharmacist set it. Tick each dose, watch refills coming, and keep a list ready for any visit.',
        `<div class="hstat"><span>Taking</span><b class="num">${A.length}</b></div><div class="hstat"><span>Refills ≤ 7 days</span><b class="num">${refills.filter(([, r]) => r.days <= 7).length}</b></div>`)}
      <div class="banner" role="note"><strong>Myo keeps the record; your prescriber makes the calls.</strong> It never suggests starting, stopping or changing a medicine or dose, and it doesn’t check interactions. Ask your pharmacist or prescriber about any of those.</div>
      <div class="grid g-2-1">${todayCard(s)}
        <section class="card"><div class="card-h"><h2>Refills</h2></div>
          ${refills.length ? `<ul class="md-refills">${refills.map(([m, r]) => `<li><span>${esc(m.name)}</span>${pill(r.st, esc(r.label))}</li>`).join('')}</ul>` : '<p class="small muted">Add a next refill date to a medicine to see it here.</p>'}</section></div>
      <section class="card"><div class="card-h"><h2>Doses taken</h2><span class="muted small">Finished days, up to the last 30 · today is still open</span></div>
        ${adh.length ? `<ul class="md-adh">${adh.map(([m, a]) => `<li><span class="md-an"><b>${esc(m.name)}</b><span class="muted small">${esc((schedOf(m) || [, 'how often not set'])[1])}</span></span>${strip(m)}<span class="md-pct">${a ? `${pill(a.pct >= 90 ? 'good' : a.pct >= 70 ? 'muted' : 'warn', `${a.pct}%`)}<span class="muted small"> of ${a.n} ${a.unit}</span>` : `<span class="muted small">${schedOf(m) && schedOf(m)[0] === 'prn' ? 'as needed' : 'from tomorrow'}</span>`}</span></li>`).join('')}</ul>
          <p class="fine">Full dot: every dose ticked · half: some · hollow: none ticked. A low number can mean a dose wasn’t ticked, not that it was missed.</p>` : '<p class="small muted">Nothing tracked yet.</p>'}</section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Your list</h2>${A.length ? `<button class="btn ghost sm" data-act="md-copy">${icon('send', 14)} Copy for a visit</button>` : ''}</div>
          ${meds ? `<ul class="md-items">${meds}</ul>` : '<p class="small muted">No medicines yet.</p>'}
          ${stopped.length ? `<h3 class="ls-sub">Stopped</h3><ul class="rc-items">${stopped.map((m) => `<li><span>${esc(m.name)}${m.dose ? ` · ${esc(m.dose)}` : ''} <span class="muted small">stopped ${esc(fmtY(m.stopped))}</span></span><span><button class="btn ghost sm" data-act="md-restart" data-id="${esc(m.id)}">Taking it again</button></span></li>`).join('')}</ul>` : ''}</section>
        <section class="card"><div class="card-h"><h2>Add a medicine or supplement</h2></div>${form(null)}
          <p class="fine">${local ? 'Your medical history is set to stay on this device, and this list with it.' : 'This list is part of your medical history: it syncs to your private account when you’re signed in. Keep it on this device only from the Health record’s Medical history tab.'} Current medicines appear on your <a href="#emergency">medical ID</a>.</p></section>
      </div>`;
    }
  });

  /* ── actions ── */
  const save = (fn, o) => OS.update((s) => { const r = OS.record.R(s); fn(r, s); OS.record.syncHistory(s); }, o);
  const find = (r, id) => r.hist.meds.find((m) => m.id === id);
  const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const prune = (m) => { const keys = Object.keys(m.taken || {}).sort(); keys.slice(0, Math.max(0, keys.length - 400)).forEach((k) => delete m.taken[k]); };
  OS.act('md-save', (f) => {
    const E = f.elements, val = (n) => (E[n] && E[n].value.trim()) || '', id = f.dataset.id;
    const name = val('name').slice(0, 80); if (!name) { OS.toast('Add the medicine’s name'); return; }
    const sup = parseInt(val('supply'), 10), date = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');
    const fields = { name, dose: val('dose').slice(0, 60), why: val('why').slice(0, 60), sched: SCHED.some((x) => x[0] === val('sched')) ? val('sched') : '', start: date(val('start')), prescriber: val('prescriber').slice(0, 60), supply: sup >= 1 && sup <= 365 ? sup : '', refill: date(val('refill')) };
    save((r) => {
      const m = id ? find(r, id) : null;
      if (m) { Object.entries(fields).forEach(([k, v]) => { if (v === '') delete m[k]; else m[k] = v; }); if (!m.added) m.added = dayKey(); }
      else { const n = { id: uid(), added: dayKey(), taken: {} }; Object.entries(fields).forEach(([k, v]) => { if (v !== '') n[k] = v; }); r.hist.meds.push(n); }
      r.hist.reviewed = dayKey();
    });
    if (!id) OS.logEvent('care', 'Medicine added', name, { route: 'meds' });
    OS.toast(id ? 'Saved' : `${name} added to your list`);
  });
  OS.act('md-dose', (el) => save((r) => { const m = find(r, el.dataset.id); if (!m) return; m.taken = m.taken || {}; const d = dayKey(); m.taken[d] = (m.taken[d] || []).concat([now()]).slice(0, 24); if (!m.added) m.added = d; prune(m); }, { keepSample: true }));
  OS.act('md-undo', (el) => save((r) => { const m = find(r, el.dataset.id); if (!m || !m.taken) return; const d = dayKey(), L = (m.taken[d] || []).slice(0, -1); if (L.length) m.taken[d] = L; else delete m.taken[d]; }, { keepSample: true }));
  OS.act('md-refilled', (el) => save((r) => { const m = find(r, el.dataset.id); if (m && m.supply) m.refill = plus(dayKey(), m.supply); }));
  OS.act('md-stop', (el) => { let n = ''; save((r) => { const m = find(r, el.dataset.id); if (m) { m.stopped = dayKey(); n = m.name; } }); if (n) { OS.logEvent('care', 'Medicine stopped', n, { route: 'meds' }); OS.toast(`${n} moved to Stopped. It’s off your medical ID.`); } });
  OS.act('md-restart', (el) => save((r) => { const m = find(r, el.dataset.id); if (m) delete m.stopped; }));
  OS.act('md-remove', (el) => save((r) => { r.hist.meds = r.hist.meds.filter((m) => m.id !== el.dataset.id); }));
  OS.act('md-copy', async () => {
    const A = active(OS.state), text = ['My medicines (from Myo):', ...A.map((m) => `- ${m.name}${m.dose ? `, ${m.dose}` : ''}${schedOf(m) ? `, ${schedOf(m)[1].toLowerCase()}` : ''}${m.why ? `, for ${m.why}` : ''}${m.start ? `, since ${fmtY(m.start)}` : ''}${m.prescriber ? `, prescribed by ${m.prescriber}` : ''}`)].join('\n');
    try { await navigator.clipboard.writeText(text); OS.toast('Copied. Paste it into a message or your visit notes.'); } catch { OS.toast('Couldn’t copy here. The list is on the page.'); }
  });

  OS.meds = { adherence, refillOf, status(s) {
    const A = active(s); if (!A.length) return null;
    const today = dayKey(), left = A.filter((m) => schedOf(m) && schedOf(m)[2]).reduce((a, m) => a + Math.max(0, schedOf(m)[2] - takenOn(m, today)), 0);
    const due = A.map(refillOf).filter((r) => r && r.days <= 7).length;
    return [left ? `${left} dose${left > 1 ? 's' : ''} to tick today` : due ? `${due} refill${due > 1 ? 's' : ''} this week` : `${A.length} medicine${A.length > 1 ? 's' : ''} tracked`, left || due ? 'warn' : 'good'];
  } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — JOURNAL: your own words, linked to the rest of Myo ═══
   Entries · free text with a date and time. The first line is the entry's title. #tags group entries; [[links]]
             point at another entry (by its title), a Myo page, a medicine, an exercise or a lab test, and open it.
             Each entry shows what else Myo recorded that day and which entries link to it.
   Find    · live search, tag filter, pinned entries first.
   The Health graph (js/graph.js) draws entries, tags and links together with everything else by day.
   Entries are saved with the rest of the record: on this device, and in the member's account when signed in. They
   are part of "Download my data". Myo never reads them for a diagnosis and they don't change any score. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const J = { tag: '', edit: null, draft: null, q: '', open: null };
  const MAX = 4000;
  const TAG_RE = /(^|[\s(])#([\p{L}\p{N}_-]{1,40})/gu;
  const LINK_RE = /\[\[([^\]\n]{1,80})\]\]/g;
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const nowHM = () => { const n = new Date(); return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); };

  // sample member only: a fortnight of entries that link to the sample's own data
  const SAMPLE = [
    [-12, '07:40', 'Iron question for the doctor\nFerritin is fine but I feel flat on leg days. Asking whether to recheck [[Ferritin]] and [[Vitamin D]] with the next blood draw. #labs #energy'],
    [-9, '21:15', 'Late coffee again\nHad an espresso at 3 pm and lay awake until midnight. No caffeine after noon this week. #sleep #caffeine'],
    [-7, '18:30', 'Strong pressing day\nHit every set of 8 on [[APS Shoulder Press]]. Slept well the night before, so [[Sleep]] matters more than I thought. #training #energy'],
    [-4, '08:05', 'Morning light streak\nFour days of 10 minutes outside before work. Falling asleep faster. #sleep #habits'],
    [-2, '19:50', 'Recovery after the long ride\nIce bath 6 min, then mobility. Legs fresh the next morning. See [[Recovery]]. #recovery #training'],
    [-1, '12:10', 'Blood draw booked\nFollow-up to [[Iron question for the doctor]]: added ferritin, vitamin D and ApoB to the order. #labs']
  ];
  function ensure(s) {
    if (!s.journal || !Array.isArray(s.journal.entries)) {
      s.journal = { entries: [] };
      if (s.sample) s.journal.entries = SAMPLE.map(([o, t, text]) => ({ id: uid(), d: dayKey(addDays(new Date(), o)), t, text, sample: true }));
    }
    return s.journal;
  }
  const titleOf = (e) => (String(e.text || '').split('\n').find((l) => l.trim()) || '').trim().slice(0, 80) || 'Untitled';
  const bodyOf = (e) => { const L = String(e.text || '').split('\n'), i = L.findIndex((l) => l.trim()); return L.slice(i + 1).join('\n').trim(); };
  const tagsOf = (text) => [...new Set([...String(text || '').matchAll(TAG_RE)].map((m) => m[2].toLowerCase()))];
  const linksOf = (text) => [...new Set([...String(text || '').matchAll(LINK_RE)].map((m) => m[1].trim()).filter(Boolean))];
  const norm = (x) => String(x || '').trim().toLowerCase();

  // what a [[link]] points at: an entry, a page, a medicine, an exercise or a lab test (in that order)
  function targets(s) {
    const T = [];
    ensure(s).entries.forEach((e) => T.push({ kind: 'entry', name: titleOf(e), id: e.id }));
    Object.entries(OS.views || {}).forEach(([k, v]) => { if (v && v.title && (!OS.canSee || OS.canSee(k))) T.push({ kind: 'page', name: v.title, route: k }); });
    const meds = (s.record && s.record.hist && s.record.hist.meds) || [];
    meds.forEach((m) => m && m.name && T.push({ kind: 'med', name: m.name, route: 'meds' }));
    const ex = new Set([...Object.keys((s.training && s.training.hist) || {}), ...(((s.training && s.training.session && s.training.session.exercises) || []).map((e) => e.name))]);
    ex.forEach((n) => T.push({ kind: 'exercise', name: n, route: 'training' }));
    (s.markers || []).forEach((m) => T.push({ kind: 'marker', name: m.name, alias: m.aliases || [], route: 'biology', id: m.id }));
    if (OS.record && OS.record.X) Object.entries(OS.record.X).forEach(([id, x]) => { if (x && x[0] && !(s.markers || []).some((m) => m.id === id)) T.push({ kind: 'marker', name: x[0], alias: [], route: 'record', id }); });
    return T;
  }
  function resolve(s, name, T) {
    const n = norm(name), L = T || targets(s);
    return L.find((t) => t.kind === 'entry' && norm(t.name) === n) || L.find((t) => t.kind !== 'entry' && norm(t.name) === n)
      || L.find((t) => t.kind === 'marker' && t.alias.some((a) => norm(a) === n)) || L.find((t) => t.kind === 'marker' && norm(t.name).startsWith(n + ' ')) || null;
  }
  const KIND = { entry: 'Entry', page: 'Page', med: 'Medicine', exercise: 'Exercise', marker: 'Lab test' };

  // entry text as HTML: paragraphs, #tags as filter buttons, [[links]] as links
  function textHTML(s, raw, T) {
    return String(raw || '').split(/\n{2,}/).map((p) => {
      let h = esc(p).replace(/\n/g, '<br>');
      h = h.replace(TAG_RE, (m, pre, tag) => `${pre}<button class="jr-tag" data-act="jr-tag" data-tag="${esc(tag.toLowerCase())}">#${esc(tag)}</button>`);
      h = h.replace(LINK_RE, (m, name) => {
        const t = resolve(s, name.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), T);
        if (!t) return `<span class="jr-link none" title="Nothing in Myo has this name yet">${name}</span>`;
        return t.kind === 'entry' ? `<button class="jr-link" data-act="jr-open" data-id="${esc(t.id)}" title="Journal entry">${name}</button>` : `<a class="jr-link" href="#${esc(t.route)}" title="${KIND[t.kind]}">${name}</a>`;
      });
      return `<p>${h}</p>`;
    }).join('');
  }

  // what else Myo recorded on each day (from the log book), for "Same day in Myo"
  function dayIndex(s) {
    const M = {};
    if (OS.logbook) OS.logbook.entries(s).forEach((e) => { if (e.go === 'journal') return; (M[e.day] = M[e.day] || []).push(e); });
    return M;
  }

  function entryHTML(s, e, T, days, back) {
    const same = (days[e.d] || []).slice(0, 3), more = (days[e.d] || []).length - same.length;
    const bl = back[e.id] || [];
    const body = bodyOf(e);
    return `<article class="jr-e ${e.pin ? 'pin' : ''}" id="jr-${esc(e.id)}" data-q="${esc(norm(e.text))}">
      <header class="jr-eh"><div><h3>${esc(titleOf(e))}</h3><span class="muted small">${fmtY(e.d)}${e.t ? ' · ' + esc(e.t) : ''}${e.sample ? ' · sample' : ''}${e.edited ? ' · edited' : ''}</span></div>
        <div class="jr-acts"><button class="link small" data-act="jr-pin" data-id="${esc(e.id)}" aria-pressed="${!!e.pin}">${e.pin ? 'Unpin' : 'Pin'}</button><button class="link small" data-act="jr-edit" data-id="${esc(e.id)}">Edit</button><button class="link small muted" data-act="jr-del" data-id="${esc(e.id)}">Delete</button></div></header>
      ${body ? `<div class="jr-body">${textHTML(s, body, T)}</div>` : ''}
      ${same.length || bl.length ? `<footer class="jr-foot">
        ${same.length ? `<p class="small"><span class="muted">Same day in Myo:</span> ${same.map((x) => `<a href="#${esc(x.go || 'logbook')}">${esc(x.title)}</a>`).join(' · ')}${more > 0 ? ` · <a href="#logbook">${more} more</a>` : ''}</p>` : ''}
        ${bl.length ? `<p class="small"><span class="muted">Linked from:</span> ${bl.map((b) => `<button class="jr-link" data-act="jr-open" data-id="${esc(b.id)}">${esc(titleOf(b))}</button>`).join(' · ')}</p>` : ''}
      </footer>` : ''}
    </article>`;
  }

  function formHTML(s, T) {
    const J0 = ensure(s), e = J.edit ? J0.entries.find((x) => x.id === J.edit) : null;
    const text = J.draft != null ? J.draft : e ? e.text : '';
    const groups = [['page', 'Myo pages'], ['entry', 'Journal entries'], ['med', 'Medicines'], ['exercise', 'Exercises'], ['marker', 'Lab tests']];
    const opts = groups.map(([k, l]) => { const xs = T.filter((t) => t.kind === k).map((t) => t.name).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a.localeCompare(b)); return xs.length ? `<optgroup label="${l}">${xs.slice(0, 200).map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>` : ''; }).join('');
    return `<section class="card jr-new"><div class="card-h"><h2>${e ? 'Edit entry' : 'New entry'}</h2><span class="muted small">First line is the title</span></div>
      <form class="jr-form" data-submit="jr-save">
        <label class="sr" for="jr-text">Entry</label>
        <textarea id="jr-text" name="text" rows="5" maxlength="${MAX}" placeholder="What happened, how you feel, what you tried.&#10;Use #tags to group entries and [[links]] to open a page, medicine, exercise, lab test or another entry.">${esc(text)}</textarea>
        <div class="jr-row">
          <label>Date<input name="d" type="date" value="${esc(e ? e.d : dayKey())}" max="${dayKey()}"></label>
          <label>Time<input name="t" type="time" value="${esc(e ? e.t || '' : nowHM())}"></label>
          <label class="jr-ins">Insert a link<select data-change="jr-ins"><option value="">Choose…</option>${opts}</select></label>
          <span class="jr-sp"></span>
          ${e ? '<button class="btn ghost" type="button" data-act="jr-cancel">Cancel</button>' : ''}
          <button class="btn" type="submit">${icon('check', 14)} ${e ? 'Save changes' : 'Save entry'}</button>
        </div>
      </form></section>`;
  }

  OS.register('journal', {
    title: 'Journal', icon: 'journal',
    render(s) {
      const J0 = ensure(s), all = J0.entries.slice(), T = targets(s), days = dayIndex(s);
      const tagCount = {}; all.forEach((e) => tagsOf(e.text).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
      const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      if (J.tag && !tagCount[J.tag]) J.tag = '';
      // backlinks: entries whose [[links]] resolve to another entry
      const back = {}; all.forEach((e) => linksOf(e.text).forEach((n) => { const t = resolve(s, n, T); if (t && t.kind === 'entry' && t.id !== e.id) (back[t.id] = back[t.id] || []).push(e); }));
      const shown = all.filter((e) => !J.tag || tagsOf(e.text).includes(J.tag)).sort((a, b) => (b.d + (b.t || '')).localeCompare(a.d + (a.t || '')));
      const pinned = shown.filter((e) => e.pin), rest = shown.filter((e) => !e.pin);
      const byDay = []; rest.forEach((e) => { const g = byDay[byDay.length - 1]; if (g && g.d === e.d) g.xs.push(e); else byDay.push({ d: e.d, xs: [e] }); });
      const linkN = all.reduce((a, e) => a + linksOf(e.text).length, 0);
      return `${OS.ui.head('Notes in your own words', 'Journal', `${all.length} entr${all.length === 1 ? 'y' : 'ies'} · ${tags.length} tag${tags.length === 1 ? '' : 's'} · ${linkN} link${linkN === 1 ? '' : 's'}`, `<a class="btn ghost" href="#graph">${icon('graph', 16)} Health graph</a>`)}
      ${OS.ui.sampleBanner ? OS.ui.sampleBanner(s) : ''}
      <div class="grid g-2-1">
        <div class="stack">
          ${formHTML(s, T)}
          ${all.length ? `<div class="jr-find">
            <label class="sr" for="jr-q">Search the journal</label><input id="jr-q" type="search" placeholder="Search entries" value="${esc(J.q)}" autocomplete="off">
            <div class="jr-tags" role="group" aria-label="Filter by tag"><button class="tr-chip" data-act="jr-tag" data-tag="" aria-pressed="${!J.tag}">All</button>${tags.slice(0, 14).map(([t, n]) => `<button class="tr-chip" data-act="jr-tag" data-tag="${esc(t)}" aria-pressed="${J.tag === t}">#${esc(t)} <span class="muted">${n}</span></button>`).join('')}</div>
          </div>` : ''}
          <p class="muted small" id="jr-none" hidden>No entries match.</p>
          ${pinned.length ? `<section class="jr-day"><h2 class="jr-dh">Pinned</h2>${pinned.map((e) => entryHTML(s, e, T, days, back)).join('')}</section>` : ''}
          ${byDay.map((g) => `<section class="jr-day"><h2 class="jr-dh">${g.d === dayKey() ? 'Today' : g.d === dayKey(addDays(new Date(), -1)) ? 'Yesterday' : fmtY(g.d)}</h2>${g.xs.map((e) => entryHTML(s, e, T, days, back)).join('')}</section>`).join('')}
          ${!all.length ? '<section class="card"><h2>Your first entry</h2><p class="small">Write how training felt, a symptom you noticed, a question for your doctor, or what you changed. Tag it (#sleep, #knee) and link it to the page it\'s about ([[Sleep]]). The Health graph then shows how your notes connect to everything else.</p></section>' : ''}
        </div>
        <div class="stack">
          <section class="card"><div class="card-h"><h2>How links work</h2></div>
            <ul class="jr-how small">
              <li><b>#tag</b> groups entries. Tap a tag to see only those entries.</li>
              <li><b>[[Name]]</b> links to another entry by its first line, or to a Myo page, medicine, exercise or lab test by its name: [[Sleep]], [[Ferritin]], [[APS Shoulder Press]].</li>
              <li>A link shown with a dashed line doesn't match anything yet. It starts working once something with that name exists.</li>
              <li>Each entry lists what else Myo recorded that day, and the entries that link to it.</li>
            </ul></section>
          ${tags.length ? `<section class="card"><div class="card-h"><h2>Tags</h2><span class="muted small">${tags.length}</span></div><div class="jr-tags">${tags.map(([t, n]) => `<button class="tr-chip" data-act="jr-tag" data-tag="${esc(t)}" aria-pressed="${J.tag === t}">#${esc(t)} <span class="muted">${n}</span></button>`).join('')}</div></section>` : ''}
          <p class="fine">Your journal is saved with the rest of your record: on this device, and in your account if you're signed in. It is part of Download my data. Myo never reads it for a diagnosis, and it doesn't change any score.</p>
        </div>
      </div>`;
    },
    mount(root) {
      const ta = root.querySelector('#jr-text'); if (ta) ta.addEventListener('input', () => { J.draft = ta.value; });
      const q = root.querySelector('#jr-q');
      const apply = () => {
        const v = norm(J.q); let n = 0;
        root.querySelectorAll('.jr-e').forEach((el) => { const hit = !v || el.dataset.q.includes(v); el.hidden = !hit; if (hit) n++; });
        root.querySelectorAll('.jr-day').forEach((g) => { g.hidden = ![...g.querySelectorAll('.jr-e')].some((el) => !el.hidden); });
        const none = root.querySelector('#jr-none'); if (none) none.hidden = n > 0 || !root.querySelector('.jr-e');
      };
      if (q) { q.addEventListener('input', () => { J.q = q.value; apply(); }); apply(); }
      if (J.open) { const el = root.querySelector('#jr-' + CSS.escape(J.open)); J.open = null; if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } }
    }
  });

  OS.act('jr-save', (f) => {
    const text = String(f.elements.text.value || '').replace(/\r\n/g, '\n').trim().slice(0, MAX);
    if (!text) { OS.toast('Write something first.'); return; }
    let d = String(f.elements.d.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > dayKey()) d = dayKey();
    const t = /^\d{2}:\d{2}$/.test(f.elements.t.value) ? f.elements.t.value : nowHM();
    const editing = J.edit;
    OS.update((s) => {
      const J0 = ensure(s);
      if (editing) { const e = J0.entries.find((x) => x.id === editing); if (e) { e.text = text; e.d = d; e.t = t; e.edited = new Date().toISOString(); delete e.sample; } }
      else J0.entries.push({ id: uid(), d, t, text });
    });
    J.edit = null; J.draft = null;
    const unknown = linksOf(text).filter((n) => !resolve(OS.state, n));
    OS.toast(editing ? 'Entry updated.' : unknown.length ? `Saved. ${unknown.length} link${unknown.length > 1 ? 's' : ''} don't match anything yet: ${unknown.slice(0, 2).join(', ')}.` : 'Saved to your journal.');
  });
  OS.act('jr-edit', (el) => { J.edit = el.dataset.id; J.draft = null; OS.render(); const ta = document.getElementById('jr-text'); if (ta) { ta.focus(); ta.scrollIntoView({ block: 'center' }); } });
  OS.act('jr-cancel', () => { J.edit = null; J.draft = null; OS.render(); });
  OS.act('jr-del', (el) => {
    const e = ensure(OS.state).entries.find((x) => x.id === el.dataset.id); if (!e) return;
    if (!window.confirm(`Delete "${titleOf(e)}"? This can't be undone.`)) return;
    if (J.edit === e.id) { J.edit = null; J.draft = null; }
    OS.update((s) => { const J0 = ensure(s); J0.entries = J0.entries.filter((x) => x.id !== e.id); });
    OS.toast('Entry deleted.');
  });
  OS.act('jr-pin', (el) => OS.update((s) => { const e = ensure(s).entries.find((x) => x.id === el.dataset.id); if (e) e.pin = !e.pin; }));
  OS.act('jr-tag', (el) => { J.tag = J.tag === el.dataset.tag ? '' : el.dataset.tag; if (OS.current !== 'journal') { OS.go('journal'); return; } OS.render(); });
  OS.act('jr-open', (el) => { J.open = el.dataset.id; J.tag = ''; J.q = ''; if (OS.current !== 'journal') OS.go('journal'); else OS.render(); });
  OS.change('jr-ins', (el) => {
    const v = el.value; el.value = ''; if (!v) return;
    const ta = document.getElementById('jr-text'); if (!ta) return;
    const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a, ins = `[[${v}]]`;
    ta.value = ta.value.slice(0, a) + ins + ta.value.slice(b); J.draft = ta.value;
    ta.focus(); ta.selectionStart = ta.selectionEnd = a + ins.length;
  });

  OS.journal = {
    ensure, titleOf, tagsOf, linksOf, resolve, targets,
    status(s) { const n = ensure(s).entries.length, last = ensure(s).entries.map((e) => e.d).sort().pop(); return n ? [`${n} entr${n === 1 ? 'y' : 'ies'} · last ${last === dayKey() ? 'today' : fmtY(last)}`, 'good'] : null; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HEALTH GRAPH: everything Myo knows, drawn as one network ═══
   Nodes: days, journal entries, tags, pages linked from the journal, lab tests and scans, daily signals (sleep diary,
   check-ins, meals, sensor sessions), symptoms, training (exercises and sessions), medicines (days a dose was ticked)
   and habits (days done). Edges: an item and the day it happened, an entry and its #tags and [[links]], and a thin
   time line through the days. Built on the device from the record; nothing is sent anywhere.
   Colour marks one of three families (your notes, body data, what you do) and shape marks the type, so identity never
   rests on colour alone. Family colours are the validated wearables set (dataviz validator, all pairs, light #ffffff
   and dark #0a1530). Every node is also reachable from the lists beside the graph, for keyboards and screen readers.
   Force layout, pan, zoom and drag are hand-written on a canvas: no library. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, fmtDate } = OS;
  const GX = { range: 30, off: {}, sel: null };
  const RANGES = [14, 30, 90];
  const FAM = [['Days', '--muted'], ['Your notes', '--wv-oura'], ['Body data', '--wv-whoop'], ['What you do', '--wv-health']];
  const TYPES = {
    day: [0, 'dot', 'Days', 'Day'],
    entry: [1, 'circle', 'Journal entries', 'Journal entry'], tag: [1, 'diamond', 'Tags', 'Tag'], page: [1, 'square', 'Pages you linked', 'Page'],
    lab: [2, 'triangle', 'Lab tests and scans', 'Lab test or scan'], signal: [2, 'tridown', 'Daily signals', 'Daily signal'], symptom: [2, 'cross', 'Symptoms', 'Symptom'],
    training: [3, 'star', 'Training', 'Training'], med: [3, 'hex', 'Medicines', 'Medicine'], habit: [3, 'ring', 'Habits', 'Habit']
  };
  const ORDER = ['entry', 'tag', 'page', 'lab', 'signal', 'symptom', 'training', 'med', 'habit', 'day'];
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const norm = (x) => String(x || '').trim().toLowerCase();
  const head = (t) => String(t || '').split(' · ')[0].trim();

  /* ── the network ── */
  function build(s, range) {
    const N = new Map(), L = new Map(), from = dayKey(addDays(new Date(), -range + 1)), to = dayKey();
    const inR = (d) => !!d && d >= from && d <= to;
    const node = (id, type, label, extra) => { let n = N.get(id); if (!n) { n = { id, type, label: String(label || '').slice(0, 60), deg: 0, ...(extra || {}) }; N.set(id, n); } return n; };
    const link = (a, b, w = 1, spine) => { if (!a || !b || a.id === b.id) return; const k = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; if (!L.has(k)) L.set(k, { a: a.id, b: b.id, w, spine: !!spine }); };
    const day = (d) => node('d:' + d, 'day', d === to ? 'Today' : fmtY(d), { d, route: 'logbook' });

    // journal: entries, their #tags and [[links]]
    const JR = OS.journal, JE = JR ? JR.ensure(s).entries : [], TG = JR ? JR.targets(s) : [];
    JE.forEach((e) => { if (!inR(e.d)) return; const n = node('e:' + e.id, 'entry', JR.titleOf(e), { ref: e.id, route: 'journal', d: e.d }); link(n, day(e.d)); JR.tagsOf(e.text).forEach((t) => link(n, node('t:' + t, 'tag', '#' + t, { tag: t, route: 'journal' }), 1.2)); });
    JE.forEach((e) => {
      const n = N.get('e:' + e.id); if (!n) return;
      JR.linksOf(e.text).forEach((name) => {
        const t = JR.resolve(s, name, TG); if (!t) return; let m = null;
        if (t.kind === 'entry') { const te = JE.find((x) => x.id === t.id); m = node('e:' + t.id, 'entry', t.name, { ref: t.id, route: 'journal', d: te && te.d }); if (te && inR(te.d)) link(m, day(te.d)); }
        else if (t.kind === 'page') m = node('p:' + t.route, 'page', t.name, { route: t.route });
        else if (t.kind === 'med') m = node('m:' + norm(t.name), 'med', t.name, { route: 'meds' });
        else if (t.kind === 'exercise') m = node('x:' + norm(t.name), 'training', t.name, { route: 'training' });
        else if (t.kind === 'marker') m = node('l:' + t.id, 'lab', t.name, { route: t.route === 'biology' ? 'biology' : 'record', ref: t.id });
        link(n, m, 1.4);
      });
    });
    // lab tests: every result day (the 24 scored markers and the Health record's other tests)
    (s.markers || []).forEach((m) => (m.history || []).forEach(([d, v]) => { if (inR(d) && (!OS.plausible || OS.plausible(m.id, v))) link(node('l:' + m.id, 'lab', m.name, { route: 'biology', ref: m.id }), day(d)); }));
    const RL = (s.record && s.record.labs) || {};
    Object.entries(RL).forEach(([id, rows]) => (rows || []).forEach(([d]) => { if (!inR(d) || (s.markers || []).some((m) => m.id === id)) return; const nm = OS.record && OS.record.nameOf ? OS.record.nameOf(id) : id; link(node('l:' + id, 'lab', nm, { route: 'record', ref: id }), day(d)); }));
    // training: exercises from the logger; sessions without exercise detail; Motion Lab, rehab, recovery
    const TH = (s.training && s.training.hist) || {}, exDays = new Set();
    Object.entries(TH).forEach(([name, H]) => (H || []).forEach((h) => { if (!inR(h.d)) return; exDays.add(h.d); link(node('x:' + norm(name), 'training', name, { route: 'training' }), day(h.d)); }));
    const LB = OS.logbook ? OS.logbook.entries(s) : [];
    LB.forEach((e) => {
      if (!inR(e.day) || e.go === 'journal') return;
      const t = head(e.title);
      if (e.cat === 'training') { if (e.go === 'training' && exDays.has(e.day)) return; link(node('x:s:' + norm(t), 'training', t, { route: e.go || 'training' }), day(e.day)); }
      else if (e.cat === 'symptom') link(node('s:' + norm(t), 'symptom', t, { route: 'logbook' }), day(e.day));
      else if (e.cat === 'scan') link(node('l:scan:' + norm(t), 'lab', t, { route: e.go || 'logbook' }), day(e.day));
      else if (e.cat === 'food') link(node('g:food', 'signal', 'Meals', { route: e.go || 'fuel' }), day(e.day));
      else if (['body', 'sleep', 'mind'].includes(e.cat)) link(node('g:' + e.cat + ':' + norm(t), 'signal', t, { route: e.go || 'logbook' }), day(e.day));
    });
    // medicines: days a dose was ticked
    const meds = (s.record && s.record.hist && s.record.hist.meds) || [];
    meds.forEach((m) => { if (!m || !m.name) return; Object.keys(m.taken || {}).forEach((d) => { if (inR(d) && (m.taken[d] || []).length) link(node('m:' + norm(m.name), 'med', m.name, { route: 'meds' }), day(d), 0.8); }); });
    // habits: days done
    ((s.life && s.life.habits) || []).forEach((h) => Object.entries(h.log || {}).forEach(([d, v]) => { if (v && inR(d)) link(node('h:' + h.id, 'habit', h.name, { route: 'life' }), day(d), 0.8); }));
    // a thin time line through the days
    const days = [...N.values()].filter((n) => n.type === 'day').sort((a, b) => a.d.localeCompare(b.d));
    for (let i = 1; i < days.length; i++) link(days[i - 1], days[i], 0.5, true);
    const links = [...L.values()];
    links.forEach((l) => { if (l.spine) return; N.get(l.a).deg++; N.get(l.b).deg++; });
    return { nodes: [...N.values()], links, from, to };
  }

  /* ── drawing ── */
  function shapePath(c, shape, x, y, r) {
    c.beginPath();
    if (shape === 'circle' || shape === 'dot' || shape === 'ring') c.arc(x, y, r, 0, Math.PI * 2);
    else if (shape === 'square') c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
    else if (shape === 'diamond') { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.2, y); c.lineTo(x, y + r * 1.2); c.lineTo(x - r * 1.2, y); c.closePath(); }
    else if (shape === 'triangle') { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.1, y + r * 0.8); c.lineTo(x - r * 1.1, y + r * 0.8); c.closePath(); }
    else if (shape === 'tridown') { c.moveTo(x, y + r * 1.2); c.lineTo(x + r * 1.1, y - r * 0.8); c.lineTo(x - r * 1.1, y - r * 0.8); c.closePath(); }
    else if (shape === 'hex') { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); } c.closePath(); }
    else if (shape === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.55 : r * 1.25; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
    else if (shape === 'cross') { const w = r * 0.42, l = r * 1.15; [[1, 1], [1, -1]].forEach(([p, q]) => { c.moveTo(x - l * p + w * q * 0.7, y - l * q - w * p * 0.7); c.lineTo(x + l * p + w * q * 0.7, y + l * q - w * p * 0.7); c.lineTo(x + l * p - w * q * 0.7, y + l * q + w * p * 0.7); c.lineTo(x - l * p - w * q * 0.7, y - l * q + w * p * 0.7); c.closePath(); }); }
  }
  const svgShape = (type, col) => {
    const sh = TYPES[type][1], s = 7;
    const p = sh === 'square' ? `<rect x="2" y="2" width="10" height="10"/>` : sh === 'diamond' ? `<path d="M7 0.5 13.5 7 7 13.5 0.5 7z"/>` : sh === 'triangle' ? `<path d="M7 1 13 12H1z"/>` : sh === 'tridown' ? `<path d="M7 13 13 2H1z"/>`
      : sh === 'hex' ? `<path d="M7 0.8 12.5 4v6.2L7 13.3 1.5 10.2V4z"/>` : sh === 'star' ? `<path d="M7 0.5 8.8 5.2 13.6 5.4 9.8 8.4 11.1 13.2 7 10.5 2.9 13.2 4.2 8.4 0.4 5.4 5.2 5.2z"/>` : sh === 'cross' ? `<path d="M2.4 0.6 7 5.2 11.6 0.6 13.4 2.4 8.8 7 13.4 11.6 11.6 13.4 7 8.8 2.4 13.4 0.6 11.6 5.2 7 0.6 2.4z"/>`
      : sh === 'ring' ? `<circle cx="7" cy="7" r="4.6" style="fill:none;stroke:${col};stroke-width:2.4"/>` : `<circle cx="7" cy="7" r="${sh === 'dot' ? 3.5 : 5.5}"/>`;
    return `<svg class="gx-sw" viewBox="0 0 14 14" width="${s * 2}" height="${s * 2}" aria-hidden="true" style="fill:${col}">${p}</svg>`;
  };
  const radius = (n) => (n.type === 'day' ? 3.2 : Math.min(15, 4.5 + Math.sqrt(n.deg) * 1.7));
  // never smaller on screen than 2.6 px for a day and 5 px for anything else, however far the view is zoomed out
  const rOn = (n, k) => Math.max(radius(n), (n.type === 'day' ? 2.6 : 5) / k);

  function Graph(wrap, G, onSelect) {
    const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d'), tip = wrap.querySelector('.gx-tip');
    const nodes = G.nodes, byId = new Map(nodes.map((n) => [n.id, n])), links = G.links.map((l) => ({ ...l, A: byId.get(l.a), B: byId.get(l.b) }));
    const nb = new Map(nodes.map((n) => [n.id, new Set()])); links.forEach((l) => { nb.get(l.a).add(l.b); nb.get(l.b).add(l.a); });
    let W = 0, H = 0, dpr = 1, k = 1, tx = 0, ty = 0, alpha = 1, raf = 0, hover = null, sel = null, drag = null, fitted = false, moved = false;
    const cols = () => { const cs = getComputedStyle(document.documentElement), g = (v, f) => cs.getPropertyValue(v).trim() || f; return { fam: FAM.map(([, v]) => g(v, '#888')), line: g('--line-2', '#999'), fg: g('--fg', '#111'), bg: g('--card-2', g('--bg', '#fff')), accent: g('--accent', '#2a78d6') }; };
    // start: days on a time line across the middle, everything else near the day it belongs to
    const dayNodes = nodes.filter((n) => n.type === 'day').sort((a, b) => a.d.localeCompare(b.d));
    const tall = wrap.clientWidth < Math.min(680, Math.max(380, wrap.clientWidth * 0.62)) * 1.05;
    dayNodes.forEach((n, i) => { const a = (i / Math.max(1, dayNodes.length - 1) - 0.5) * 520, b = Math.sin(i * 0.7) * 24; n.x = tall ? b : a; n.y = tall ? a : b; });
    nodes.forEach((n) => { if (n.type === 'day') return; const ns = [...nb.get(n.id)].map((id) => byId.get(id)).filter((m) => m.type === 'day'); const a = ns.length ? ns.reduce((t, m) => t + (tall ? m.y : m.x), 0) / ns.length : 0, b = (Math.random() - 0.5) * 220, c = a + (Math.random() - 0.5) * 120; n.x = tall ? b : c; n.y = tall ? c : b; n.vx = 0; n.vy = 0; });
    dayNodes.forEach((n) => { n.vx = 0; n.vy = 0; });
    function size() { const w = wrap.clientWidth, h = Math.round(Math.min(680, Math.max(380, w * 0.62))); dpr = window.devicePixelRatio || 1; W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; if (!fitted) fit(); draw(); }
    function fit() {
      if (!nodes.length) return; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      nodes.forEach((n) => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
      const pad = 40, kk = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (H - pad * 2) / Math.max(1, y1 - y0), 2.2);
      k = Math.max(0.2, kk); tx = W / 2 - ((x0 + x1) / 2) * k; ty = H / 2 - ((y0 + y1) / 2) * k;
    }
    function tick() {
      const n = nodes.length, cx = 0, cy = 0;
      for (let i = 0; i < n; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < n; j++) {
          const b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 > 160000) continue; if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
          const f = (alpha * (a.type === 'day' && b.type === 'day' ? 120 : 260)) / d2;
          a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
        }
      }
      links.forEach((l) => {
        const a = l.A, b = l.B, dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const len = l.spine ? 22 : a.type === 'day' || b.type === 'day' ? 46 : 58, s = (l.spine ? 0.25 : 0.06 * l.w) * alpha, f = ((d - len) / d) * s;
        const ba = (b.deg + 1) / (a.deg + b.deg + 2);
        a.vx += dx * f * ba; a.vy += dy * f * ba; b.vx -= dx * f * (1 - ba); b.vy -= dy * f * (1 - ba);
      });
      nodes.forEach((p) => {
        p.vx += (cx - p.x) * 0.002 * alpha; p.vy += (cy - p.y) * 0.004 * alpha;
        if (p.fx != null) { p.x = p.fx; p.y = p.fy; p.vx = 0; p.vy = 0; return; }
        p.vx *= 0.62; p.vy *= 0.62; p.x += p.vx; p.y += p.vy;
      });
    }
    function loop() { tick(); alpha += (0.001 - alpha) * 0.03; if (!fitted && alpha < 0.12) { fitted = true; if (!moved) fit(); } const go = alpha > 0.004 || drag; if (!go && !moved) fit(); draw(); raf = go ? requestAnimationFrame(loop) : 0; }
    function reheat(a) { alpha = Math.max(alpha, a); if (!raf) raf = requestAnimationFrame(loop); }
    function draw() {
      if (!W) return; const C = cols(), focus = sel || hover, near = focus ? nb.get(focus.id) : null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(tx, ty); ctx.scale(k, k);
      ctx.lineWidth = 1 / k;
      links.forEach((l) => {
        const on = focus && (l.a === focus.id || l.b === focus.id);
        ctx.globalAlpha = focus ? (on ? 0.95 : 0.08) : l.spine ? 0.35 : 0.45; ctx.strokeStyle = on ? C.accent : C.line; ctx.lineWidth = (on ? 1.6 : l.spine ? 1.4 : 1) / k;
        ctx.beginPath(); ctx.moveTo(l.A.x, l.A.y); ctx.lineTo(l.B.x, l.B.y); ctx.stroke();
      });
      nodes.forEach((n) => {
        const [fam, sh] = TYPES[n.type], r = rOn(n, k), dim = focus && n !== focus && !near.has(n.id);
        ctx.globalAlpha = dim ? 0.18 : n.type === 'day' ? 0.75 : 1;
        shapePath(ctx, sh, n.x, n.y, r);
        if (sh === 'ring') { ctx.lineWidth = 2.4 / Math.max(k, 0.6); ctx.strokeStyle = C.fam[fam]; ctx.stroke(); }
        else { ctx.fillStyle = C.fam[fam]; ctx.fill(); ctx.lineWidth = 1.5 / k; ctx.strokeStyle = C.bg; ctx.stroke(); }
        if (n === sel) { ctx.globalAlpha = 1; ctx.lineWidth = 2 / k; ctx.strokeStyle = C.fg; ctx.beginPath(); ctx.arc(n.x, n.y, r + 4 / k + 2, 0, Math.PI * 2); ctx.stroke(); }
      });
      // labels: the focus and its neighbours, otherwise the best-connected items; text ink with a halo, no overlaps
      ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = 11.5; ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const cand = focus ? [focus, ...[...near].map((id) => byId.get(id))] : nodes.filter((n) => n.type !== 'day').sort((a, b) => b.deg - a.deg).slice(0, 14);
      const boxes = [];
      cand.forEach((n) => {
        const sx = n.x * k + tx, sy = n.y * k + ty, r = rOn(n, k) * k; if (sx < -50 || sx > W + 50 || sy < -20 || sy > H + 20) return;
        const t = n.label, w = ctx.measureText(t).width; let x = sx + r + 5; if (x + w > W - 4) x = sx - r - 5 - w; if (x < 4) x = Math.max(4, Math.min(W - 4 - w, sx + r + 5)); const b = [x - 2, sy - fs / 2 - 2, x + w + 2, sy + fs / 2 + 2];
        if (boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]))) return; boxes.push(b);
        ctx.lineWidth = 3.5; ctx.strokeStyle = C.bg; ctx.strokeText(t, x, sy); ctx.fillStyle = C.fg; ctx.fillText(t, x, sy);
      });
    }
    const toWorld = (px, py) => [(px - tx) / k, (py - ty) / k];
    function hit(px, py) { const [x, y] = toWorld(px, py); let best = null, bd = Infinity; nodes.forEach((n) => { const r = rOn(n, k) + 5 / k, d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < r * r && d < bd) { bd = d; best = n; } }); return best; }
    function showTip(n, px, py) {
      if (!n) { tip.hidden = true; return; }
      tip.hidden = false; tip.innerHTML = `<b>${esc(n.label)}</b><span>${esc(TYPES[n.type][3])} · ${n.deg} link${n.deg === 1 ? '' : 's'}</span>`;
      const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.left = Math.min(W - tw - 6, Math.max(6, px + 14)) + 'px'; tip.style.top = Math.max(6, py - th - 10) + 'px';
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let down = null;
    cv.addEventListener('pointerdown', (e) => { const [px, py] = pos(e), n = hit(px, py); down = { px, py, n, tx, ty, moved: false }; cv.setPointerCapture(e.pointerId); if (n) { moved = true; drag = n; n.fx = n.x; n.fy = n.y; reheat(0.25); } });
    cv.addEventListener('pointermove', (e) => {
      const [px, py] = pos(e);
      if (down) {
        if (Math.abs(px - down.px) + Math.abs(py - down.py) > 4) down.moved = true;
        if (drag) { const [x, y] = toWorld(px, py); drag.fx = x; drag.fy = y; reheat(0.2); }
        else if (down.moved) { moved = true; tx = down.tx + px - down.px; ty = down.ty + py - down.py; draw(); }
        showTip(null); return;
      }
      const n = hit(px, py); if (n !== hover) { hover = n; cv.style.cursor = n ? 'pointer' : 'grab'; draw(); } showTip(n, px, py);
    });
    const end = () => { if (!down) return; const d = down; down = null; if (drag) { drag.fx = null; drag.fy = null; drag = null; reheat(0.05); } if (!d.moved) select(d.n || null); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', () => { if (!down && hover) { hover = null; draw(); } showTip(null); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const [px, py] = pos(e); zoomAt(px, py, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    function zoomAt(px, py, f) { moved = true; const nk = Math.min(6, Math.max(0.15, k * f)); tx = px - ((px - tx) * nk) / k; ty = py - ((py - ty) * nk) / k; k = nk; draw(); }
    function select(n, center) {
      sel = n; GX.sel = n ? n.id : null; hover = null; showTip(null); draw(); onSelect(n, n ? [...nb.get(n.id)].map((id) => byId.get(id)) : []);
      if (n && center) { moved = true; tx = W / 2 - n.x * k; ty = H / 2 - n.y * k; draw(); }
    }
    const ro = new ResizeObserver(() => size()); ro.observe(wrap); size();
    raf = requestAnimationFrame(loop);
    return {
      byId, select: (id, center) => select(byId.get(id) || null, center), zoom: (f) => zoomAt(W / 2, H / 2, f), fit: () => { moved = false; fit(); draw(); },
      destroy: () => { cancelAnimationFrame(raf); ro.disconnect(); }
    };
  }

  /* ── page ── */
  function selHTML(n, near) {
    if (!n) return '<p class="muted small">Tap a shape in the graph, or an item in a list, to see what it connects to.</p>';
    const groups = {}; near.forEach((m) => { (groups[m.type] = groups[m.type] || []).push(m); });
    const open = n.type === 'day' ? `<a class="btn ghost sm" href="#logbook">Open the log book</a>` : n.type === 'entry' ? `<button class="btn ghost sm" data-act="jr-open" data-id="${esc(n.ref)}">Open entry</button>` : n.type === 'tag' ? `<button class="btn ghost sm" data-act="jr-tag" data-tag="${esc(n.tag)}">See entries tagged ${esc(n.label)}</button>` : n.route ? `<a class="btn ghost sm" href="#${esc(n.route)}">Open ${esc((OS.views[n.route] || {}).title || 'page')}</a>` : '';
    return `<div class="gx-selh">${svgShape(n.type, `var(${FAM[TYPES[n.type][0]][1]})`)}<div><b>${esc(n.label)}</b><span class="muted small block">${esc(TYPES[n.type][3])} · ${n.deg} link${n.deg === 1 ? '' : 's'}</span></div></div>
      ${open}
      ${ORDER.filter((t) => groups[t]).map((t) => `<p class="gx-gl small muted">${esc(TYPES[t][2])}</p><div class="gx-nbs">${groups[t].sort((a, b) => (t === 'day' ? b.d.localeCompare(a.d) : b.deg - a.deg)).slice(0, 24).map((m) => `<button class="gx-nb" data-gx="${esc(m.id)}">${esc(m.label)}</button>`).join('')}${groups[t].length > 24 ? `<span class="muted small">+${groups[t].length - 24}</span>` : ''}</div>`).join('')}`;
  }

  let live = null;
  OS.register('graph', {
    title: 'Health graph', icon: 'graph',
    render(s) {
      const G = build(s, GX.range), cnt = {}; G.nodes.forEach((n) => { cnt[n.type] = (cnt[n.type] || 0) + 1; });
      const shown = G.nodes.filter((n) => !GX.off[n.type]), items = shown.filter((n) => n.type !== 'day');
      const edges = G.links.filter((l) => !l.spine).length;
      const top = items.slice().sort((a, b) => b.deg - a.deg).slice(0, 10);
      return `${OS.ui.head('How your data connects', 'Health graph', `Last ${GX.range} days · ${items.length} items · ${edges} links`, `<a class="btn ghost" href="#journal">${icon('journal', 16)} Journal</a>`)}
      ${OS.ui.sampleBanner ? OS.ui.sampleBanner(s) : ''}
      <div class="gx-bar">
        <span class="tr-chips" role="group" aria-label="Time range">${RANGES.map((r) => `<button class="tr-chip" data-act="gx-range" data-v="${r}" aria-pressed="${GX.range === r}">${r} days</button>`).join('')}</span>
        <span class="gx-legend" role="group" aria-label="Show or hide each kind of item">${ORDER.filter((t) => cnt[t]).map((t) => `<button class="gx-lg" data-act="gx-type" data-t="${t}" aria-pressed="${!GX.off[t]}">${svgShape(t, `var(${FAM[TYPES[t][0]][1]})`)}${esc(TYPES[t][2])} <span class="muted num">${cnt[t]}</span></button>`).join('')}</span>
      </div>
      <div class="grid g-2-1">
        <div class="stack">
          ${items.length ? `<section class="card gx-card"><div class="gx-wrap"><canvas role="img" aria-label="Health graph: ${items.length} items from the last ${GX.range} days joined by ${edges} links. The lists beside it hold the same items."></canvas><div class="gx-tip" hidden></div>
            <div class="gx-zoom"><button class="icon-btn" data-gxz="in" aria-label="Zoom in">${icon('plus', 16)}</button><button class="icon-btn" data-gxz="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="btn ghost sm" data-gxz="fit">Fit</button></div></div>
            <p class="fine">Drag to move around, scroll or use + and − to zoom, drag a shape to pull it. Colour shows the family (blue your notes, orange body data, green what you do, grey days); shape shows the kind.</p></section>`
          : `<section class="card"><h2>Nothing to connect yet</h2><p class="small">In the last ${GX.range} days Myo has no journal entries, workouts, lab results, check-ins, doses or habits to draw${Object.keys(GX.off).some((t) => GX.off[t]) ? ' with the kinds you have switched on' : ''}. Write a <a href="#journal">journal entry</a> or log a workout and it shows up here.</p></section>`}
          <details class="card gx-list"><summary class="card-h"><h2>Everything as a list</h2><span class="muted small">${items.length} items</span></summary>
            <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Item</th><th>Kind</th><th class="num">Links</th></tr></thead><tbody>${items.slice().sort((a, b) => b.deg - a.deg || a.label.localeCompare(b.label)).slice(0, 300).map((n) => `<tr><td><button class="gx-nb" data-gx="${esc(n.id)}">${esc(n.label)}</button></td><td class="small">${esc(TYPES[n.type][3])}</td><td class="num">${n.deg}</td></tr>`).join('')}</tbody></table></div></details>
        </div>
        <div class="stack">
          <section class="card"><div class="card-h"><h2>Selected</h2></div>
            <label class="sr" for="gx-q">Find an item</label><input id="gx-q" type="search" placeholder="Find an item" autocomplete="off">
            <div id="gx-sel" aria-live="polite">${selHTML(null, [])}</div></section>
          ${top.length ? `<section class="card"><div class="card-h"><h2>Most connected</h2></div><ol class="gx-top">${top.map((n) => `<li><button class="gx-nb" data-gx="${esc(n.id)}">${svgShape(n.type, `var(${FAM[TYPES[n.type][0]][1]})`)}${esc(n.label)}</button><span class="num muted">${n.deg}</span></li>`).join('')}</ol></section>` : ''}
          <p class="fine">Drawn on this device from your record: journal entries and their #tags and [[links]], lab results, check-ins, sleep diary, meals, symptoms, training, doses you ticked and habits. A link means two things share a day or a mention. It doesn't mean one caused the other.</p>
        </div>
      </div>`;
    },
    mount(root, s) {
      const wrap = root.querySelector('.gx-wrap'), out = root.querySelector('#gx-sel');
      const G = build(s, GX.range); G.nodes = G.nodes.filter((n) => !GX.off[n.type]); const keep = new Set(G.nodes.map((n) => n.id)); G.links = G.links.filter((l) => keep.has(l.a) && keep.has(l.b));
      const onSel = (n, near) => { if (out) out.innerHTML = selHTML(n, near); };
      live = wrap ? Graph(wrap, G, onSel) : null;
      const pick = (id) => { if (live && live.byId.has(id)) live.select(id, true); };
      const clicks = (e) => {
        const b = e.target.closest('[data-gx]'); if (b) { pick(b.dataset.gx); if (wrap) wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
        const z = e.target.closest('[data-gxz]'); if (z && live) { if (z.dataset.gxz === 'fit') live.fit(); else live.zoom(z.dataset.gxz === 'in' ? 1.3 : 1 / 1.3); }
      };
      const box = root.querySelector('.grid'); if (box) box.addEventListener('click', clicks);
      const q = root.querySelector('#gx-q');
      if (q) q.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const v = norm(q.value); if (!v || !live) return; const m = G.nodes.filter((n) => norm(n.label).includes(v)).sort((a, b) => (norm(a.label) === v ? -1 : 0) - (norm(b.label) === v ? -1 : 0) || b.deg - a.deg)[0]; if (m) pick(m.id); else if (out) out.innerHTML = `<p class="muted small">Nothing called "${esc(q.value)}" in the last ${GX.range} days.</p>`; });
      if (GX.sel && live && live.byId.has(GX.sel)) live.select(GX.sel); else GX.sel = null;
      return () => { if (live) live.destroy(); live = null; if (box) box.removeEventListener('click', clicks); };
    }
  });
  OS.act('gx-range', (el) => { const v = +el.dataset.v; if (RANGES.includes(v)) { GX.range = v; OS.render(); } });
  OS.act('gx-type', (el) => { const t = el.dataset.t; GX.off[t] = !GX.off[t]; OS.render(); });

  OS.graph = {
    build,
    status(s) { const G = build(s, 30), items = G.nodes.filter((n) => n.type !== 'day').length, e = G.links.filter((l) => !l.spine).length; return items ? [`${items} items, ${e} links in 30 days`, 'good'] : null; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — OPTIMIZE: a personal optimization process for each goal ═══
   Pick up to three goals. Myo reads every input it has (labs, body, sleep, training, food, history, exposome), then:
   1. checks safety gates (red flags, underweight, pregnancy, eating disorder, heart conditions, surgical recovery) before anything else
   2. scores every lever in its library for these goals: goal fit × evidence × how much this member's own data says
      it matters (a personal reason is shown for each)
   3. stages them into a 12-week process: Foundations (weeks 1–4), Build (5–8), Refine (9–12), then Retest
   4. tracks the goals' measures from a baseline taken at the start, and adherence from Today's checkmarks
   Actions go to Today's protocol. Myo never prescribes medicines or hormones; anything clinical is "talk to your clinician". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const OP = { open: null };
  const num = (v) => (v == null || v === '' ? null : Number.isFinite(+v) ? +v : null);
  const mk = (s, id) => { const m = s.markers.find((x) => x.id === id); return m && OS.hasValue(m) ? +m.value : null; };
  const days = (n) => [...Array(n)].map((_, i) => dayKey(addDays(new Date(), -i)));
  const avg = (a) => { const b = a.filter((x) => x != null); return b.length ? b.reduce((x, y) => x + y, 0) / b.length : null; };
  const rec = (s) => s.record || { labs: {}, hist: {}, intr: {}, extr: {}, vitals: [] };
  const scans = (s) => ((s.bodycomp && s.bodycomp.scans) || []).slice().sort((a, b) => a.d.localeCompare(b.d));

  /* ── measures ── */
  const lastScan = (s, k) => { const x = scans(s).filter((r) => r[k] != null).slice(-1)[0]; return x ? +x[k] : null; };
  const lastVital = (s, k) => { const x = (rec(s).vitals || []).filter((r) => r[k] != null).sort((a, b) => a.d.localeCompare(b.d)).slice(-1)[0]; return x ? +x[k] : null; };
  const lon = (s) => { try { return OS.longevity ? OS.longevity.summary(s) : null; } catch { return null; } };
  const KPI = {
    weight: ['Weight', 'kg', (s) => lastScan(s, 'w') ?? num(s.profile.weightKg)],
    bf: ['Body fat', '%', (s) => lastScan(s, 'bf')],
    lean: ['Muscle mass (scan)', 'kg', (s) => lastScan(s, 'smm') ?? lastScan(s, 'lean')],
    waist: ['Waist', 'cm', (s) => lastVital(s, 'waist') ?? num(s.longevity && s.longevity.waist)],
    protein: ['Protein a day (7-day average)', 'g', (s) => { const M = (s.nutrition && s.nutrition.meals) || {}; return avg(days(7).map((d) => (M[d] && M[d].length ? M[d].reduce((a, m) => a + (+m.p || 0), 0) : null))); }],
    sleepH: ['Sleep a night', 'h', (s) => num(s.vitals && s.vitals.sleepH) ?? avg(((s.sleep && s.sleep.diary) || []).slice(-7).map((r) => (r.tst ? r.tst / 60 : null)))],
    hrv: ['HRV', 'ms', (s) => num(s.vitals && s.vitals.hrv)],
    rhr: ['Resting heart rate', 'bpm', (s) => num(s.vitals && s.vitals.rhr)],
    steps: ['Steps a day', '', (s) => num(s.vitals && s.vitals.steps) ?? num(rec(s).extr.steps)],
    sessions: ['Training sessions a week', '', (s) => { const L = (s.training && s.training.log) || [], from = dayKey(addDays(new Date(), -28)); return Math.round((L.filter((r) => r.date >= from).length / 4) * 10) / 10; }],
    vo2: ['VO₂max', 'ml/kg/min', (s) => { const l = lon(s); return l && l.vo2 && l.vo2.v != null ? Math.round(l.vo2.v * 10) / 10 : null; }],
    myoAge: ['Myo age', 'years', (s) => { const l = lon(s); return l && l.myoAge != null ? Math.round(l.myoAge * 10) / 10 : null; }],
    grip: ['Grip strength', 'kg', (s) => num(s.longevity && s.longevity.grip)],
    apob: ['ApoB', 'mg/dL', (s) => mk(s, 'apob')], a1c: ['HbA1c', '%', (s) => mk(s, 'a1c')], crp: ['hs-CRP', 'mg/L', (s) => mk(s, 'crp')],
    sbp: ['Blood pressure (top)', 'mmHg', (s) => lastVital(s, 'sbp') ?? num(s.enhance && s.enhance.labs && s.enhance.labs.sbp)],
    mood: ['Mood (14-day average, 1–5)', '', (s) => { const M = (s.life && s.life.mood) || {}; const a = avg(days(14).map((d) => (M[d] ? num(M[d].mood) : null))); return a == null ? null : Math.round(a * 10) / 10; }],
    stress: ['Stress (14-day average, 1–5)', '', (s) => { const M = (s.life && s.life.mood) || {}; const a = avg(days(14).map((d) => (M[d] ? num(M[d].stress) : null))); return a == null ? null : Math.round(a * 10) / 10; }],
    alcohol: ['Alcohol a week', 'drinks', (s) => num(rec(s).extr.alcohol)]
  };
  // target from the baseline: [value, 'up'|'down']
  function target(k, base, s, goals) {
    const w = KPI.weight[2](s) || 75, f = s.profile.sex === 'F', h = +s.profile.heightCm || 175;
    switch (k) {
      case 'weight': return base == null ? null : goals.includes('fatloss') ? [Math.round(base * 0.95 * 10) / 10, 'down'] : goals.includes('muscle') ? [Math.round(base * 1.02 * 10) / 10, 'up'] : null;
      case 'bf': return base == null ? null : [Math.max(f ? 20 : 12, Math.round((base - 3) * 10) / 10), 'down'];
      case 'lean': return base == null ? null : [Math.round((base + 1) * 10) / 10, 'up'];
      case 'waist': return [Math.round(h * 0.5), 'down'];
      case 'protein': return [Math.round(w * 1.6), 'up'];
      case 'sleepH': return [7.5, 'up'];
      case 'hrv': return base == null ? null : [Math.round(base * 1.05), 'up'];
      case 'rhr': return base == null ? null : [base - 3, 'down'];
      case 'steps': return [8000, 'up'];
      case 'sessions': return [goals.includes('endurance') ? 4 : 3, 'up'];
      case 'vo2': return base == null ? null : [Math.round((base + 3) * 10) / 10, 'up'];
      case 'myoAge': return base == null ? null : [Math.round((base - 1) * 10) / 10, 'down'];
      case 'grip': return base == null ? null : [base + 2, 'up'];
      case 'apob': return [80, 'down']; case 'a1c': return [5.4, 'down']; case 'crp': return [1, 'down']; case 'sbp': return [120, 'down'];
      case 'mood': return [4, 'up']; case 'stress': return [2, 'down']; case 'alcohol': return [3, 'down'];
      default: return null;
    }
  }

  /* ── inputs: what each goal needs to be personal ── */
  const INPUT = {
    history: ['Medical history reviewed', (s) => !!rec(s).hist.reviewed, 'record'],
    labs: ['A recent blood panel', (s) => s.markers.filter((m) => OS.hasValue(m)).length >= 8, 'biology'],
    lipids: ['ApoB or LDL', (s) => mk(s, 'apob') != null || mk(s, 'ldl') != null, 'biology'],
    glucose: ['HbA1c or fasting glucose', (s) => mk(s, 'a1c') != null || mk(s, 'glu') != null, 'biology'],
    bodycomp: ['A body composition scan', (s) => scans(s).length > 0, 'bodycomp'],
    waist: ['Waist measurement', (s) => KPI.waist[2](s) != null, 'record'],
    nutrition: ['Meals logged on 3 of the last 7 days', (s) => { const M = (s.nutrition && s.nutrition.meals) || {}; return days(7).filter((d) => M[d] && M[d].length).length >= 3; }, 'fuel'],
    sleep: ['Sleep data', (s) => KPI.sleepH[2](s) != null, 'sleep'],
    hrv: ['HRV from a wearable', (s) => KPI.hrv[2](s) != null, 'wearables'],
    training: ['Training sessions logged', (s) => ((s.training && s.training.log) || []).length >= 4, 'training'],
    bp: ['Blood pressure reading', (s) => KPI.sbp[2](s) != null, 'record'],
    mood: ['Mood check-ins', (s) => KPI.mood[2](s) != null, 'life'],
    exposome: ['Extrinsic factors (work, sleep timing, alcohol…)', (s) => Object.keys(rec(s).extr || {}).length >= 5, 'record'],
    hormones: ['A hormone panel', (s) => ['tt', 'ft'].some((id) => mk(s, id) != null) || ['e2', 'fsh', 'lh', 'shbg'].some((id) => ((rec(s).labs || {})[id] || []).length), 'record'],
    vo2: ['VO₂max or a fitness test', (s) => KPI.vo2[2](s) != null, 'longevity'],
    cycle: ['Cycle or menopause tracking', (s) => !!(s.cycle && s.cycle.days && Object.keys(s.cycle.days).length), 'cycle'],
    rehab: ['A rehab plan for the injured area', (s) => !!(s.pt && (s.pt.region || (s.pt.checkins || []).length)), 'pt']
  };

  /* ── goals ── */
  const GOALS = [
    ['fatloss', 'Lose body fat', 'scale', ['history', 'bodycomp', 'waist', 'nutrition', 'labs'], ['weight', 'bf', 'waist', 'protein', 'steps']],
    ['muscle', 'Build muscle', 'training', ['bodycomp', 'nutrition', 'training', 'sleep'], ['lean', 'weight', 'protein', 'sessions', 'sleepH']],
    ['strength', 'Get stronger', 'athlete', ['training', 'sleep', 'hrv', 'nutrition'], ['sessions', 'grip', 'protein', 'sleepH', 'hrv']],
    ['endurance', 'Build endurance', 'flow', ['hrv', 'sleep', 'training', 'vo2', 'labs'], ['vo2', 'rhr', 'hrv', 'sessions', 'sleepH']],
    ['longevity', 'Healthspan and longevity', 'longevity', ['labs', 'lipids', 'glucose', 'vo2', 'history', 'exposome'], ['myoAge', 'vo2', 'apob', 'a1c', 'grip']],
    ['cardio', 'Heart and metabolic health', 'heart', ['lipids', 'glucose', 'bp', 'waist', 'history', 'exposome'], ['apob', 'sbp', 'a1c', 'waist', 'steps']],
    ['sleep', 'Sleep better', 'sleep', ['sleep', 'hrv', 'exposome', 'mood'], ['sleepH', 'hrv', 'rhr', 'mood', 'alcohol']],
    ['stress', 'Stress and mood', 'mind', ['mood', 'sleep', 'hrv', 'exposome'], ['stress', 'mood', 'hrv', 'sleepH', 'steps']],
    ['energy', 'More energy and focus', 'function', ['sleep', 'labs', 'mood', 'nutrition'], ['sleepH', 'mood', 'steps', 'protein']],
    ['hormones', 'Hormone health', 'pathway', ['hormones', 'sleep', 'bodycomp', 'history', 'exposome'], ['sleepH', 'bf', 'sessions', 'alcohol', 'stress']],
    ['brain', 'Brain health', 'bci', ['bp', 'sleep', 'glucose', 'exposome', 'mood'], ['sleepH', 'sbp', 'steps', 'sessions', 'mood']],
    ['menopause', 'Through menopause', 'cycle', ['cycle', 'hormones', 'sleep', 'bodycomp', 'history'], ['sleepH', 'sessions', 'waist', 'mood', 'protein']],
    ['injury', 'Come back from an injury', 'pt', ['rehab', 'history', 'training'], ['sessions', 'sleepH', 'protein', 'mood']]
  ];
  const G = (id) => GOALS.find((g) => g[0] === id);

  /* ── the context every lever reads ── */
  function ctxOf(s) {
    const r = rec(s), h = r.hist || {}, E = r.extr || {}, I = r.intr || {}, conds = (h.conditions || []).filter((c) => c.status !== 'resolved').map((c) => c.name.toLowerCase());
    const w = KPI.weight[2](s), ht = +s.profile.heightCm || null, sc = OS.scores(s);
    return {
      sex: s.profile.sex, age: +s.profile.age || null, w, bmi: w && ht ? w / ((ht / 100) ** 2) : null, E, I, conds, meds: (h.meds || []).length,
      has: (re) => conds.some((c) => re.test(c)), preg: I.stage === 'preg' || !!(s.pregnancy && (s.pregnancy.lmp || s.pregnancy.edd || s.pregnancy.dating)),
      flags: sc.redFlags || [], sleepH: KPI.sleepH[2](s), protein: KPI.protein[2](s), steps: KPI.steps[2](s), sessions: KPI.sessions[2](s),
      apob: mk(s, 'apob'), a1c: mk(s, 'a1c'), crp: mk(s, 'crp'), vitd: mk(s, 'vitd'), ferr: mk(s, 'ferr'), o3: mk(s, 'o3'), sbp: KPI.sbp[2](s), stress: KPI.stress[2](s), mood: KPI.mood[2](s),
      // the rest of the record: phone tests, today's nervous-system check, the procedure, the next appointment, supplements
      bk: OS.bodycheck && OS.bodycheck.latest ? OS.bodycheck.latest(s) : {},
      cns: s.neuromotor && OS.neuromotor && OS.neuromotor.readiness ? OS.neuromotor.readiness(s) : null,
      rec: OS.procedure ? OS.procedure.recovery(s) : null,
      appt: OS.care && OS.care.nextAppts ? OS.care.nextAppts(s, 1)[0] || null : null,
      supps: OS.kitchen && OS.kitchen.taken ? OS.kitchen.taken(s) : []
    };
  }

  /* ── the lever library: [id, domain, title, detail, evidence A/B/C, goal weights, personal reason → [boost 0–2, text], gate → null | [block?, text], protocol cat, time, route] ── */
  const W = (o) => o;
  const L = [
    ['sleep7', 'Sleep', 'Protect 7–9 hours in bed', 'Fixed bedtime window; dark, cool, quiet room.', 'A', W({ sleep: 3, energy: 3, stress: 2, muscle: 2, strength: 2, endurance: 2, fatloss: 2, hormones: 3, brain: 3, longevity: 2, menopause: 2, injury: 2, cardio: 1 }),
      (c) => (c.sleepH != null && c.sleepH < 7 ? [2, `You average ${c.sleepH.toFixed(1)} h a night.`] : c.sleepH == null ? [0.5, 'No sleep data yet: a wearable or the sleep diary fills this in.'] : [0, '']), null, 'sleep', 'Tonight', 'sleep'],
    ['wake', 'Sleep', 'Same wake time every day, within 30 minutes', 'Anchors your body clock; weekends included.', 'B', W({ sleep: 3, energy: 2, stress: 1, hormones: 1, brain: 1 }),
      (c) => (+c.E.wkShift >= 1.5 ? [1.5, `Your weekend schedule shifts ${c.E.wkShift} h (social jet lag).`] : [0, '']), null, 'sleep', 'Morning', 'sleep'],
    ['light', 'Sleep', 'Ten minutes of outdoor light within an hour of waking', 'Brighter than any indoor light, even when cloudy.', 'B', W({ sleep: 2, energy: 2, stress: 2, menopause: 1 }),
      (c) => (c.E.sun === 'lt15' ? [1.5, 'You get under 15 minutes of daylight a day.'] : +c.E.shift > 0 ? [-1, ''] : [0, '']), null, 'sleep', 'Morning', 'env'],
    ['caffeine', 'Sleep', 'No caffeine after noon', 'Caffeine’s half-life is about 5 hours.', 'B', W({ sleep: 2, stress: 1, energy: 1 }),
      (c) => (+c.E.caffeine >= 3 ? [1.5, `You drink about ${c.E.caffeine} cups a day.`] : [0, '']), null, 'sleep', '12:00', 'sleep'],
    ['screens', 'Sleep', 'No screens in the hour before bed', 'Swap for reading, a bath or stretching.', 'C', W({ sleep: 1.5, stress: 1 }),
      (c) => (+c.E.screen >= 3 ? [1, `About ${c.E.screen} h of screens outside work.`] : [0, '']), null, 'sleep', 'Evening', 'sleep'],
    ['shift', 'Sleep', 'Shift-work routine: anchor sleep, blackout room, bright light at the start of each shift', 'Keep the same sleep block across shift days where you can.', 'B', W({ sleep: 3, energy: 2, fatloss: 1, cardio: 1 }),
      (c) => (+c.E.shift > 0 ? [2, `You work ${c.E.shift} night shift${+c.E.shift > 1 ? 's' : ''} a week.`] : [-9, '']), null, 'sleep', 'Shift days', 'sleep'],
    ['alcohol', 'Habits', 'Keep alcohol to 3 drinks a week or fewer', 'Alcohol cuts deep sleep and HRV and raises blood pressure; none is best.', 'A', W({ sleep: 2, fatloss: 2, cardio: 2, hormones: 2, longevity: 2, brain: 2, stress: 1, menopause: 1, endurance: 1 }),
      (c) => (+c.E.alcohol > 7 ? [2, `You drink about ${c.E.alcohol} a week.`] : +c.E.alcohol > 3 ? [1, `You drink about ${c.E.alcohol} a week.`] : c.E.alcohol == null ? [0, ''] : [-9, '']), null, 'life', 'This week', 'record'],
    ['smoke', 'Habits', 'Stop smoking or vaping, with support', 'Free help in the US: 1-800-QUIT-NOW. Support at least doubles the chance of quitting.', 'A', W({ longevity: 4, cardio: 4, brain: 3, endurance: 3, fatloss: 1, hormones: 2, sleep: 1, energy: 1, menopause: 2, injury: 2 }),
      (c) => (['current', 'vape', 'both'].includes(c.E.tobacco) ? [3, 'You smoke or vape: the single biggest change you can make.'] : [-9, '']), null, 'life', 'Today', 'record'],
    ['protein', 'Nutrition', 'Protein: 1.6–2.2 g per kg a day, over 3–4 meals', 'About 25–40 g per meal from food first.', 'A', W({ muscle: 3, strength: 2, fatloss: 3, longevity: 2, menopause: 2, injury: 2, energy: 1 }),
      (c) => (c.w && c.protein != null && c.protein < 1.6 * c.w ? [1.5, `You average ${Math.round(c.protein)} g; your target is ${Math.round(1.6 * c.w)}–${Math.round(2.2 * c.w)} g.`] : c.w ? [0.3, `Your target is ${Math.round(1.6 * c.w)}–${Math.round(2.2 * c.w)} g a day.`] : [0, '']), null, 'nutrition', 'Every meal', 'fuel'],
    ['deficit', 'Nutrition', 'A moderate calorie deficit: about 300–500 kcal a day', 'Aim to lose 0.5–1% of body weight a week; keep protein high.', 'A', W({ fatloss: 4 }),
      (c) => (c.g.has('muscle') ? [0, 'With muscle gain too, keep the deficit small (about 200–300 kcal): recomposition.'] : [0, '']),
      (c) => (c.bmi != null && c.bmi < 18.5 ? [1, 'Your BMI is under 18.5: weight loss is not advised.'] : c.has(/eating disorder|anorexia|bulimia/) ? [1, 'With an eating disorder history, work on body goals with your care team, not a calorie deficit.'] : c.preg ? [1, 'No calorie deficit during pregnancy.'] : null), 'nutrition', 'Daily', 'fuel'],
    ['surplus', 'Nutrition', 'A small surplus: about 200–300 kcal a day', 'Lean gain is slow: about 0.25–0.5% of body weight a month.', 'B', W({ muscle: 3 }),
      (c) => [0, ''], (c) => (c.g.has('fatloss') ? [1, 'You’re also losing fat, so Myo uses recomposition (small deficit, high protein) instead.'] : null), 'nutrition', 'Daily', 'fuel'],
    ['plants', 'Nutrition', 'Fibre 25–35 g and five portions of plants a day', 'Beans, oats, vegetables, fruit, nuts and seeds.', 'A', W({ cardio: 3, longevity: 2, fatloss: 1, energy: 1, menopause: 1, brain: 1 }),
      (c) => (c.apob != null && c.apob > 90 ? [1, `ApoB ${c.apob}: soluble fibre helps lower it.`] : [0, '']), null, 'nutrition', 'Daily', 'kitchen'],
    ['upf', 'Nutrition', 'Swap ultra-processed foods for whole foods, one meal at a time', 'Start with the most frequent one: breakfast or snacks.', 'B', W({ fatloss: 2, cardio: 2, energy: 1, longevity: 1, brain: 1 }),
      (c) => (c.E.upf === 'high' ? [2, 'Most of what you eat is ultra-processed.'] : c.E.upf === 'mid' ? [1, 'About half of what you eat is ultra-processed.'] : [0, '']), null, 'nutrition', 'Daily', 'food'],
    ['fish', 'Nutrition', 'Oily fish twice a week, or an algae source', 'Salmon, sardines, mackerel; food first.', 'B', W({ cardio: 1.5, brain: 1.5, longevity: 1 }),
      (c) => (c.o3 != null && c.o3 < 8 ? [1, `Your omega-3 index is ${c.o3}%.`] : [0, '']), null, 'nutrition', 'This week', 'kitchen'],
    ['lift', 'Training', 'Resistance training 2–4 times a week, all major muscles', '8–20 hard sets per muscle a week, 1–3 reps short of failure.', 'A', W({ muscle: 4, strength: 4, fatloss: 2, longevity: 3, menopause: 3, brain: 1, cardio: 1, hormones: 2, injury: 1 }),
      (c) => (c.sessions != null && c.sessions < 2 ? [1.5, `You average ${c.sessions} sessions a week.`] : [0, '']),
      (c) => (c.has(/heart disease|heart failure/) ? [0, 'With a heart condition, clear the training plan with your clinician first.'] : null), 'training', 'Training days', 'training'],
    ['overload', 'Training', 'Progressive overload: add a rep or a little load each week', 'Log every session so Myo can see the trend.', 'A', W({ muscle: 3, strength: 3 }), () => [0, ''], null, 'training', 'Each session', 'training'],
    ['heavy', 'Training', 'Heavy compound lifts: 3–6 reps, 3–5 sets, 2–3 times a week', 'Squat, hinge, press, pull; long rests.', 'A', W({ strength: 4 }), () => [0, ''],
      (c) => (c.sbp != null && c.sbp >= 160 ? [1, `Blood pressure ${c.sbp}: get it assessed before heavy lifting.`] : null), 'training', 'Training days', 'exercises'],
    ['zone2', 'Training', 'Zone 2 cardio: 150+ minutes a week', 'Easy enough to talk in full sentences.', 'A', W({ endurance: 4, cardio: 3, longevity: 3, brain: 2, fatloss: 1, energy: 1, stress: 1, sleep: 1 }),
      (c) => (c.steps != null && c.steps < 6000 ? [1, `You average ${Math.round(c.steps)} steps a day.`] : [0, '']), null, 'training', 'Most days', 'training'],
    ['intervals', 'Training', 'One interval session a week, such as 4 × 4 minutes hard', 'Raises VO₂max, the strongest fitness predictor of lifespan.', 'A', W({ endurance: 3, longevity: 2, cardio: 2 }), () => [0, ''],
      (c) => (c.has(/heart|atrial fibrillation|arrhythmia/) ? [0, 'With a heart condition, clear hard intervals with your clinician first.'] : c.preg ? [0, 'In pregnancy, agree hard sessions with your midwife.'] : null), 'training', 'Once a week', 'training'],
    ['steps', 'Movement', '8,000+ steps a day; stand up every 30–60 minutes', 'Short walks after meals also flatten glucose rises.', 'A', W({ fatloss: 2, cardio: 2, longevity: 2, energy: 2, brain: 1, stress: 1, menopause: 1 }),
      (c) => (+c.E.sitH >= 9 ? [1.5, `You sit about ${c.E.sitH} hours a day.`] : c.steps != null && c.steps < 6000 ? [1.5, `You average ${Math.round(c.steps)} steps.`] : [0, '']), null, 'move', 'All day', 'today'],
    ['readiness', 'Recovery', 'Train by readiness: go lighter when readiness is under 60', 'Myo swaps the session automatically on low days.', 'B', W({ strength: 2, endurance: 2, muscle: 1, injury: 1 }), () => [0, ''], null, 'training', 'Daily', 'today'],
    ['breath', 'Mind', 'Five minutes of slow breathing a day (about 6 breaths a minute)', 'Use the breath pacer in Recovery.', 'B', W({ stress: 3, sleep: 1.5, menopause: 1, energy: 1 }),
      (c) => (c.stress != null && c.stress >= 3.5 ? [1.5, `Your stress averages ${c.stress} of 5.`] : +c.E.stress >= 7 ? [1.5, `You rate your stress ${c.E.stress} of 10.`] : [0, '']), null, 'mind', 'Daily', 'recovery'],
    ['social', 'Mind', 'Plan time with people you’re close to, every week', 'Connection protects mood, the brain and lifespan.', 'B', W({ stress: 2, brain: 2, longevity: 1.5 }),
      (c) => (+c.E.social > 0 && +c.E.social <= 4 ? [1.5, `You rate feeling connected ${c.E.social} of 10.`] : [0, '']), null, 'life', 'This week', 'life'],
    ['mindcheck', 'Mind', 'A weekly check-in on Mind (PHQ-9 and GAD-7)', 'Track mood; crisis support is always on the Mind page.', 'B', W({ stress: 2, menopause: 1 }),
      (c) => (c.mood != null && c.mood <= 2.5 ? [2, `Your mood averages ${c.mood} of 5.`] : [0, '']), null, 'mind', 'Weekly', 'mind'],
    ['bp', 'Clinical', 'Measure blood pressure at home once a week', 'Same arm, seated, after 5 minutes’ rest.', 'A', W({ cardio: 2, brain: 2, longevity: 1 }),
      (c) => (c.sbp != null && c.sbp >= 130 ? [2, `Your last reading was ${c.sbp} mmHg: share the trend with your clinician.`] : c.sbp == null ? [1, 'No reading yet.'] : [0, '']), null, 'life', 'Weekly', 'record'],
    ['vitd', 'Clinical', 'Ask your clinician about vitamin D, then retest in 3 months', 'Myo doesn’t set supplement doses for deficiency.', 'B', W({ energy: 1.5, longevity: 1, menopause: 1.5, muscle: 0.5 }),
      (c) => (c.vitd != null && c.vitd < 30 ? [2, `Your vitamin D is ${c.vitd} ng/mL.`] : [-9, '']), null, 'supplement', 'This month', 'care'],
    ['iron', 'Clinical', 'Ask your clinician about low iron stores', 'Low ferritin limits endurance and energy; find the cause.', 'B', W({ energy: 2, endurance: 2 }),
      (c) => (c.ferr != null && c.ferr < 30 ? [2, `Your ferritin is ${c.ferr} ng/mL.`] : [-9, '']), null, 'supplement', 'This month', 'care'],
    ['retest', 'Clinical', 'Retest your blood panel at week 12', 'ApoB, HbA1c, hs-CRP and anything flagged, same lab and time of day.', 'A', W({ cardio: 2, longevity: 2, hormones: 2, fatloss: 1, energy: 1 }), () => [0, ''], null, 'life', 'Week 12', 'care'],
    ['baseline', 'Clinical', 'Get a baseline blood panel', 'Without labs Myo plans from population averages.', 'A', W({ longevity: 3, cardio: 3, hormones: 3, energy: 2, fatloss: 1, endurance: 1 }),
      (c) => (c.labsN < 8 ? [3, `Myo has ${c.labsN} of 24 markers.`] : [-9, '']), null, 'life', 'This month', 'biology'],
    ['horm-test', 'Clinical', 'Test hormones in context: morning draw, and retest before acting', 'Record cycle phase or time of day with every result.', 'B', W({ hormones: 3, menopause: 2 }), () => [0, ''], null, 'life', 'This month', 'record'],
    ['bone', 'Training', 'Impact and resistance work for bones; calcium and vitamin D from food', 'Jumps or stair work 2–3 times a week if your joints allow.', 'B', W({ menopause: 3, longevity: 1 }), () => [0, ''], null, 'training', 'Training days', 'training'],
    ['meno-talk', 'Clinical', 'Talk to your clinician about menopause symptoms and the options for them', 'Including hormone therapy, which only a prescriber can decide.', 'B', W({ menopause: 3 }), () => [0, ''], null, 'life', 'This month', 'care'],
    ['learn', 'Mind', 'Learn something new each week; keep up hearing and eye checks', 'Untreated hearing loss is one of the largest modifiable dementia risks.', 'B', W({ brain: 3 }), () => [0, ''], null, 'mind', 'This week', 'learn'],
    ['rehab', 'Recovery', 'Follow your phased rehab plan with the pain rule', 'Pain up to 3 of 10 that settles by next morning is acceptable.', 'A', W({ injury: 5 }), () => [0, ''], null, 'training', 'Daily', 'pt'],
    ['creatine', 'Supplement', 'Consider creatine monohydrate (see Stack for the evidence)', 'One of the best-studied supplements for strength and muscle.', 'A', W({ muscle: 1.5, strength: 1.5, brain: 0.5 }), () => [0, ''],
      (c) => (c.has(/kidney/) ? [1, 'With kidney disease, skip it unless your clinician agrees.'] : c.meds ? [0, 'Check new supplements against your medicines with a pharmacist.'] : null), 'supplement', 'Daily', 'enhance']
  ];
  const EV = { A: ['good', 'Strong evidence', 1], B: ['warn', 'Moderate evidence', 0.8], C: ['muted', 'Emerging evidence', 0.55] };

  /* ── reasons from the rest of the record: Full body check, Neuromotor lab, Kitchen, Care and Surgery ──
     Each returns [boost, text, replace?] or null; it replaces the lever's own reason when it is stronger. */
  const recent = (x, n) => !!(x && x.d && x.d >= dayKey(addDays(new Date(), -n)));
  function vo2Why(c, b) {
    const t = c.bk.step; if (!recent(t, 365) || c.age == null || !OS.longevity || !OS.longevity.fitnessAge) return null;
    const fa = OS.longevity.fitnessAge(c.sex, t.v); return fa != null && fa > c.age + 5 ? [b, `Your step-test VO₂max estimate (${Math.round(t.v)} mL/kg/min) gives a fitness age of about ${Math.round(fa)}.`] : null;
  }
  const MORE = {
    lift: (c) => { const t = c.bk.sts; return recent(t, 365) && t.v >= 12 ? [1.5, `Your five-times sit-to-stand took ${t.v} s; 12 s or more points to weaker legs.`] : null; },
    zone2: (c) => vo2Why(c, 1),
    intervals: (c) => vo2Why(c, 1),
    steps: (c) => { const t = c.bk.walk; return recent(t, 365) && t.v < 1 ? [1.5, `Your walk speed is ${t.v.toFixed(2)} m/s. Under 1.0 m/s is linked with higher health risks, and walking more raises it.`] : null; },
    readiness: (c) => (c.cns && c.cns.state === 'rest' ? [1, 'Your nervous-system check today says recover and keep it light (Neuromotor lab).'] : c.cns && c.cns.state === 'steady' ? [0.5, 'Your nervous-system check today says practise, don’t max (Neuromotor lab).'] : null),
    rehab: (c) => (c.rec && c.rec.phase === 'recovering' ? [1.5, `You are ${c.rec.daysSince} day${c.rec.daysSince === 1 ? '' : 's'} after surgery: follow the rehab your surgical team or physiotherapist sets.`] : null),
    creatine: (c) => { const x = c.supps.find((q) => /creatine/i.test(q.name)); if (!x) return null; const n = x.days.filter((d) => d >= dayKey(addDays(new Date(), -13))).length; return [-0.5, `Already on your Kitchen list: ticked on ${n} of the last 14 days.`, true]; }
  };
  // levers that send the member to a clinician: point them at the next appointment on their Care list
  const CLIN = new Set(['bp', 'vitd', 'iron', 'horm-test', 'meno-talk']);
  // after a procedure: hard training and calorie deficits pause from surgery day until the member records that their
  // own surgical team has cleared them, or the recovery window passes. Myo never clears anyone to train.
  const HARD = new Set(['lift', 'overload', 'heavy', 'intervals', 'bone']);
  function surgeryGate(id, c) {
    const R = c.rec; if (!R || R.phase !== 'recovering') return null;
    if (HARD.has(id)) return [1, `Paused while you recover from surgery (day ${R.daysSince}). Your surgical team decides when you return to it; record their go-ahead ${OS.procedure.where()}.`];
    if (id === 'deficit') return [1, 'Paused while you recover from surgery: healing needs enough energy and protein.'];
    if (id === 'zone2') return [0, 'After surgery, start with easy walking and build up only as your surgical team allows.'];
    return null;
  }

  // for the self-learning engine: which levers fit the member's goals and which a safety gate blocks. Changes nothing.
  function gates(s) {
    const O = s.optimize || {}, goals = Array.isArray(O.goals) ? O.goals.slice() : [], c = ctxOf(s);
    c.g = new Set(goals); c.labsN = (s.markers || []).filter((m) => OS.hasValue(m)).length;
    const out = {};
    L.forEach(([id, , , , , gws, why, gate]) => {
      let w = null, gt = null; try { w = why(c); } catch { w = null; } try { gt = gate ? gate(c) : null; } catch { gt = null; }
      const sg = surgeryGate(id, c);
      out[id] = { W: gws || {}, blocked: (sg && sg[0] && sg[1]) || (gt && gt[0] && gt[1]) || (w && w[0] <= -5 ? 'Not needed now' : '') || '' };
    });
    return { goals, paused: (c.flags || []).map((f) => f.name), L: out };
  }

  /* ── the plan ── */
  const ensure = (s) => { if (!s.optimize) s.optimize = { goals: [], primary: '', start: '', base: {}, added: {} }; const o = s.optimize; o.base = o.base || {}; o.added = o.added || {}; o.goals = o.goals || []; return o; };
  function plan(s) {
    const O = ensure(s), goals = O.goals.slice(), c = ctxOf(s);
    c.g = new Set(goals); c.labsN = s.markers.filter((m) => OS.hasValue(m)).length;
    const gw = (g) => (g === O.primary ? 1.5 : 1);
    const scored = L.map(([id, dom, t, x, ev, gws, why, gate, cat, time, route]) => {
      const fit = goals.reduce((a, g) => a + (gws[g] || 0) * gw(g), 0); if (!fit) return null;
      let [boost, reason] = why(c) || [0, '']; if (boost <= -5) return null;
      const ex = MORE[id] ? MORE[id](c) : null; if (ex && (ex[2] || ex[0] > boost || !reason)) [boost, reason] = ex;
      const sg = surgeryGate(id, c); if (sg && sg[0]) return { id, blocked: sg[1], t };
      const gt = gate ? gate(c) : null; if (gt && gt[0]) return { id, blocked: gt[1], t };
      if (CLIN.has(id) && c.appt) reason = `${reason ? `${reason} ` : ''}You have an appointment on ${fmtDate(c.appt.d)}: raise it then.`;
      return { id, dom, t, x, ev, cat, time, route, reason, caution: [sg && sg[1], gt && gt[1]].filter(Boolean).join(' '), score: fit * EV[ev][2] * (1 + Math.max(-0.5, boost) * 0.6) };
    }).filter(Boolean);
    const blocked = scored.filter((x) => x.blocked), acts = scored.filter((x) => !x.blocked).sort((a, b) => b.score - a.score).slice(0, 10);
    const phases = [['Foundations', 'Weeks 1–4', acts.slice(0, 3)], ['Build', 'Weeks 5–8', acts.slice(3, 6)], ['Refine', 'Weeks 9–12', acts.slice(6, 10)], ['Retest and reset', 'Week 12', []]];
    const notes = [];
    if (c.g.has('fatloss') && c.g.has('muscle')) notes.push('Losing fat and building muscle together: recomposition. A small deficit, high protein and progressive lifting; the scale moves slowly while the waist and strength improve.');
    if (c.g.has('endurance') && (c.g.has('strength') || c.g.has('muscle'))) notes.push('Endurance and strength compete a little: separate hard cardio and lifting by at least 6 hours, or put them on different days.');
    if (c.rec && c.rec.phase === 'recovering') notes.unshift(`Recovering from surgery (day ${c.rec.daysSince}): hard training and calorie deficits are paused for ${Math.round(OS.procedure.RECOVER_DAYS / 7)} weeks after surgery, or until your surgical team clears you.`);
    else if (c.rec && c.rec.phase === 'before' && c.rec.daysTo <= 42) notes.push(`Surgery in ${c.rec.daysTo} day${c.rec.daysTo === 1 ? '' : 's'}: ${OS.views.surgery ? 'the Surgery page has a prehab checklist' : 'Procedure care on Myo Mode has a checklist'} for the weeks before. Agree any training changes with your surgical team.`);
    if (c.flags.length) notes.unshift(`Optimisation is paused: ${c.flags.map((f) => f.name).join(', ')} needs medical attention first.`);
    if (c.age != null && c.age < 18) notes.push('Under 18: plan training and nutrition with a parent, coach or clinician.');
    const need = [...new Set(goals.flatMap((g) => G(g)[3]))].map((k) => ({ k, label: INPUT[k][0], ok: INPUT[k][1](s), route: INPUT[k][2] }));
    const kk = [...new Set(goals.flatMap((g) => G(g)[4]))].slice(0, 7);
    const kpis = kk.map((k) => { const now = KPI[k][2](s), base = O.start ? (O.base[k] ?? null) : now, tg = target(k, base, s, goals); let prog = null;
      if (tg && base != null && now != null && base !== tg[0]) prog = clamp(tg[1] === 'down' ? (base - now) / (base - tg[0]) : (now - base) / (tg[0] - base), 0, 1);
      const met = tg && now != null && (tg[1] === 'down' ? now <= tg[0] : now >= tg[0]);
      return { k, label: KPI[k][0], unit: KPI[k][1], now, base, tg, prog: met ? 1 : prog, met }; });
    const week = O.start ? Math.floor((Date.now() - new Date(`${O.start}T00:00:00`).getTime()) / (7 * 864e5)) + 1 : 0;
    return { goals, phases, blocked, notes, need, kpis, week, phaseIdx: week <= 0 ? 0 : week <= 4 ? 0 : week <= 8 ? 1 : week <= 12 ? 2 : 3, ctx: c };
  }
  const adherence = (s, id) => { const D = s.protocolDone || {}; return days(7).filter((d) => D[d] && D[d][`opt-${id}`]).length; };
  const inToday = (s, id) => (s.customProtocol || []).some((x) => x.id === `opt-${id}`);

  /* ── view ── */
  function goalPicker(s, P) {
    const O = ensure(s), f = s.profile.sex === 'F';
    return `<section class="card"><div class="card-h"><h2>Your goals</h2><span class="muted small">Pick up to three; tap ★ for the main one</span></div>
      <div class="op-goals">${GOALS.filter((g) => g[0] !== 'menopause' || f).map(([id, t, ic]) => { const on = O.goals.includes(id); return `<div class="op-goal ${on ? 'on' : ''}"><button class="op-gbtn" data-act="op-goal" data-g="${id}" aria-pressed="${on}">${icon(ic, 20)}<b>${esc(t)}</b></button>${on ? `<button class="op-star ${O.primary === id ? 'on' : ''}" data-act="op-primary" data-g="${id}" aria-label="Make ${esc(t)} the main goal" aria-pressed="${O.primary === id}">★</button>` : ''}</div>`; }).join('')}</div></section>`;
  }
  function actionCard(s, a, i) {
    const added = inToday(s, a.id), ad = adherence(s, a.id);
    return `<li class="op-act" style="--i:${i}"><div class="op-act-h"><span class="chip">${esc(a.dom)}</span>${pill(...EV[a.ev].slice(0, 2))}</div>
      <b>${esc(a.t)}</b><span class="small muted">${esc(a.x)}</span>
      ${a.reason ? `<p class="small op-why"><b>For you:</b> ${esc(a.reason)}</p>` : ''}${a.caution ? `<p class="small op-caution">${icon('alert', 14)} ${esc(a.caution)}</p>` : ''}
      <div class="row">${added ? `<button class="btn ghost sm" data-act="op-remove" data-id="${a.id}">${icon('check', 14)} On Today · ${ad} of 7 days</button>` : `<button class="btn sm" data-act="op-add" data-id="${a.id}">Add to Today</button>`}<a class="link small" href="#${a.route}">Open</a></div></li>`;
  }
  function planView(s, P) {
    const O = ensure(s);
    if (!P.goals.length) return '<section class="card"><p class="small">Choose a goal above. Myo will read everything in your record and build a 12-week process for it.</p></section>';
    const started = !!O.start;
    return `${P.notes.length ? `<div class="banner ${P.ctx.flags.length ? 'bad' : ''}" role="note"><ul class="op-notes">${P.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
      <section class="card"><div class="card-h"><h2>Your process</h2><span class="row">${started ? `<span class="muted small">Started ${esc(fmtDate(O.start))} · week ${Math.min(P.week, 13)}</span><button class="link small" data-act="op-reset">Start over</button>` : `<button class="btn sm" data-act="op-start">Start the 12 weeks</button>`}</span></div>
        <ol class="op-phases">${P.phases.map(([t, when, acts], i) => `<li class="${started && i === P.phaseIdx ? 'now' : started && i < P.phaseIdx ? 'past' : ''}"><span class="op-pn num">${i + 1}</span><div><b>${t}</b><span class="muted small block">${when}${i < 3 ? ` · ${acts.length} action${acts.length === 1 ? '' : 's'}` : ' · measures and labs again, then choose what’s next'}</span></div></li>`).join('')}</ol>
        <p class="fine">Move to the next phase when this phase’s actions are done on 5 of 7 days. ${started ? '' : 'Starting records today’s measures as your baseline.'}</p></section>
      ${P.phases.slice(0, 3).map(([t, when, acts], i) => acts.length ? `<section class="card op-phase ${started && i === P.phaseIdx ? 'now' : ''}"><div class="card-h"><h2>${i + 1}. ${t}</h2><span class="row"><span class="muted small">${when}</span>${acts.some((a) => !inToday(s, a.id)) ? `<button class="btn ghost sm" data-act="op-addphase" data-i="${i}">Add all to Today</button>` : ''}</span></div>
        <ul class="op-acts">${acts.map((a, j) => actionCard(s, a, j)).join('')}</ul></section>` : '').join('')}
      ${P.blocked.length ? `<section class="card"><div class="card-h"><h2>Left out for safety</h2></div><ul class="small">${P.blocked.map((b) => `<li><b>${esc(b.t)}</b>: ${esc(b.blocked)}</li>`).join('')}</ul></section>` : ''}`;
  }
  function measures(s, P) {
    if (!P.goals.length) return '';
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Measures</h2><span class="muted small">${ensure(s).start ? 'Baseline from the day you started' : 'Today’s values become the baseline when you start'}</span></div>
        <div class="tbl-wrap"><table class="tbl op-kpi"><thead><tr><th>Measure</th><th>Baseline</th><th>Now</th><th>Target</th><th>Progress</th></tr></thead><tbody>${P.kpis.map((k) => `<tr><td>${esc(k.label)}</td><td>${k.base != null ? esc(k.base) : '–'}</td><td>${k.now != null ? `<b>${esc(k.now)}</b>` : '–'}</td><td>${k.tg ? `${k.tg[1] === 'down' ? '≤' : '≥'} ${esc(k.tg[0])} ${esc(k.unit)}` : '–'}</td><td>${k.met ? pill('good', 'Met') : k.prog != null ? `<span class="op-bar" role="img" aria-label="${Math.round(k.prog * 100)}% of the way"><i style="width:${Math.round(k.prog * 100)}%"></i></span>` : k.now == null ? '<span class="muted small">no data</span>' : '–'}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>Sharpen your plan</h2><span class="muted small">${P.need.filter((n) => n.ok).length} of ${P.need.length} inputs in</span></div>
        <ul class="op-need">${P.need.map((n) => `<li class="${n.ok ? 'ok' : ''}">${n.ok ? icon('check', 16) : '<span class="op-dot"></span>'}<span>${esc(n.label)}</span>${n.ok ? '' : `<a class="link small" href="#${n.route}">Add</a>`}</li>`).join('')}</ul>
        <p class="fine">Every input changes which actions come first and why. Your <a href="#record">Health record</a> holds most of them.</p></section></div>`;
  }

  OS.register('optimize', {
    title: 'Optimize', icon: 'target',
    render(s) {
      const P = plan(s);
      return `${OS.ui.head('Goals · process · measures', 'Optimize', 'Choose what you want to change. Myo builds a 12-week process from your own data, in the order that matters most for you, and tracks it.')}
        <div class="op bc fl">${goalPicker(s, P)}${planView(s, P)}${measures(s, P)}
        <p class="fine">Plans use published guidelines and Myo’s evidence grades. They never replace medical advice, and Myo never prescribes medicines or hormones.</p></div>`;
    }
  });

  const save = (fn, o) => OS.update((s) => fn(ensure(s), s), o);
  const item = (a) => ({ id: `opt-${a.id}`, cat: a.cat, time: a.time, title: a.t, detail: a.reason || a.x, marker: null, route: a.route });
  const findAct = (s, id) => { const P = plan(s); return P.phases.flatMap((p) => p[2]).find((a) => a.id === id); };
  OS.act('op-goal', (el) => save((O) => { const g = el.dataset.g; if (O.goals.includes(g)) { O.goals = O.goals.filter((x) => x !== g); if (O.primary === g) O.primary = O.goals[0] || ''; } else if (O.goals.length >= 3) OS.toast('Three goals at most: focus beats spread'); else { O.goals.push(g); if (!O.primary) O.primary = g; } }));
  OS.act('op-primary', (el) => save((O) => { O.primary = el.dataset.g; }));
  OS.act('op-start', () => { save((O, s) => { O.start = dayKey(); O.base = {}; Object.keys(KPI).forEach((k) => { const v = KPI[k][2](s); if (v != null) O.base[k] = v; }); }); OS.logEvent('note', 'Optimization started', ensure(OS.state).goals.map((g) => G(g)[1]).join(', '), { route: 'optimize' }); OS.toast('Week 1 starts today. Add the Foundations actions to Today.'); });
  OS.act('op-reset', () => save((O) => { O.start = ''; O.base = {}; }));
  OS.act('op-add', (el) => { const a = findAct(OS.state, el.dataset.id); if (!a) return; save((O, s) => { s.customProtocol = (s.customProtocol || []).filter((x) => x.id !== `opt-${a.id}`).concat([item(a)]); O.added[a.id] = dayKey(); }); OS.toast('Added to Today'); });
  OS.act('op-remove', (el) => save((O, s) => { s.customProtocol = (s.customProtocol || []).filter((x) => x.id !== `opt-${el.dataset.id}`); delete O.added[el.dataset.id]; }));
  OS.act('op-addphase', (el) => { const P = plan(OS.state), acts = (P.phases[+el.dataset.i] || [])[2] || []; save((O, s) => { acts.forEach((a) => { if (!(s.customProtocol || []).some((x) => x.id === `opt-${a.id}`)) { s.customProtocol = (s.customProtocol || []).concat([item(a)]); O.added[a.id] = dayKey(); } }); }); OS.toast(`${acts.length} actions on Today`); });

  OS.optimize = { GOALS, L, KPI, INPUT, plan, ctxOf, ensure, gates,
    status(s) { const O = s.optimize; if (!O || !O.goals || !O.goals.length) return ['Pick a goal to start', 'muted']; const P = plan(s); return O.start ? [`Week ${Math.min(P.week, 13)} · ${O.goals.map((g) => G(g)[1]).join(', ')}`.slice(0, 60), 'good'] : [`${O.goals.length} goal${O.goals.length > 1 ? 's' : ''} chosen`, 'warn']; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LEARNING MODEL: Myo OS as a progressive learning system ═══
   Myo starts every member from population knowledge and replaces it with theirs as data arrives:
   · Personal baselines: each daily signal (HRV, resting heart rate, sleep, readiness, mood, stress, steps, protein),
     and each repeated test (walk speed, sit-to-stand and step-test VO₂max from Full body check, jump height from
     Motion lab and Neuromotor lab), is a normal–normal Bayesian update. Prior = population mean and between-person spread; each day adds
     evidence weighted by that signal's day-to-day noise. The "personal share" is how much of the estimate is the
     member's own data rather than the population's.
   · Lab set points: markers with 3+ results get a personal mean and spread; 2+ give a trend per year.
   · Patterns: Insights' significant links (Spearman, same or next day) become learned rules.
   · Responses: finished n-of-1 experiments, and 14 days before vs after each Optimize action, become learned
     responses (association, not proof).
   · Stages 0–4: Population → Baseline → Personal norms → Responses → Adaptive, from what Myo has actually learned.
   Nothing leaves the device for this; it runs on the member's own record. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, clamp } = OS;
  const LM = { tab: 'model', example: false };
  // [key, label, unit, prior mean (age, weight, sex) → μ0, between-person SD σ0, day-to-day SD σw, decimals, better
  // direction, optional source (state → dated results) for tests that are not in Insights' daily table]
  const bk = (t) => (s) => (OS.bodycheck && OS.bodycheck.series ? OS.bodycheck.series(s, t) : []);
  const vo2Med = (a, sex) => { const t = sex === 'F' ? [[20, 38], [30, 34], [40, 30.5], [50, 27], [60, 24], [70, 21], [80, 18]] : [[20, 48], [30, 43], [40, 38.5], [50, 34], [60, 30], [70, 26], [80, 22]]; const r = [...t].reverse().find((x) => (a || 40) >= x[0]) || t[0]; return r[1]; };
  const SIG = [
    ['hrv', 'HRV', 'ms', (a) => clamp(85 - 0.9 * (a || 40), 20, 80), 20, 10, 0, 'up'],
    ['rhr', 'Resting heart rate', 'bpm', () => 62, 8, 3, 0, 'down'],
    ['sleepH', 'Sleep', 'h', () => 7.0, 0.8, 0.8, 1, 'up'],
    ['ready', 'Readiness', '', () => 70, 10, 10, 0, 'up'],
    ['mood', 'Mood', '/5', () => 3.5, 0.7, 0.8, 1, 'up'],
    ['stress', 'Stress', '/5', () => 2.8, 0.8, 0.8, 1, 'down'],
    ['steps', 'Steps', '', () => 7000, 3000, 2500, 0, 'up'],
    ['prot', 'Protein', 'g', (a, w) => Math.round((w || 75) * 1.1), 30, 25, 0, 'up'],
    // repeated tests: priors from published adult norms by age (gait speed falls about 0.06 m/s a decade; five-times
    // sit-to-stand about 11 s at 60–69 and 13 s at 70–79; VO₂max medians as on the Aging page; countermovement jump
    // about 40 cm in young men and 28 cm in young women); σw is test–retest noise
    ['walk', 'Walk speed', 'm/s', (a) => clamp(1.45 - 0.006 * (a || 40), 0.8, 1.4), 0.2, 0.08, 2, 'up', bk('walk')],
    ['sts', 'Sit-to-stand (5 times)', 's', (a) => clamp(5 + 0.1 * (a || 40), 7, 15), 2.5, 1, 1, 'down', bk('sts')],
    ['vo2', 'VO₂max (step test)', 'mL/kg/min', (a, w, sex) => vo2Med(a, sex), 7, 3.5, 0, 'up', bk('step')],
    ['jump', 'Jump height', 'cm', (a, w, sex) => (sex === 'F' ? clamp(36 - 0.3 * (a || 40), 10, 36) : clamp(50 - 0.4 * (a || 40), 15, 50)), 7, 2, 1, 'up']
  ];
  const STAGES = [
    ['Population', 'Myo uses what is true for people like you: age, sex and published research.'],
    ['Baseline', 'Your intake and first labs place you; plans start to fit you.'],
    ['Personal norms', 'Two weeks of daily data teach Myo your own normal, so it reacts to changes from your baseline, not the average.'],
    ['Responses', 'Myo sees how your body responds to changes: experiments, actions and retests.'],
    ['Adaptive', 'Three months of data and repeated retests: plans adjust from your own response history.']
  ];
  const LEVER_SIG = { sleep7: 'sleepH', wake: 'sleepH', light: 'sleepH', caffeine: 'sleepH', screens: 'sleepH', shift: 'sleepH', alcohol: 'hrv', breath: 'stress', steps: 'steps', protein: 'prot', zone2: 'rhr', social: 'mood', mindcheck: 'mood' };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };

  function days(s) {
    if (LM.example && OS.insights) return OS.insights.exampleDays();
    if (!OS.insights) return {};
    const st = OS.insights.state, was = st.example; st.example = false;
    try { return OS.insights.daily(s); } finally { st.example = was; }
  }
  // normal–normal update: posterior mean, sd, and the share of the estimate that is the member's own data
  function posterior(mu0, s0, sw, xs) {
    const n = xs.length, t0 = 1 / (s0 * s0), tw = n / (sw * sw), tau = t0 + tw;
    return { mu: (mu0 * t0 + (n ? xs.reduce((a, b) => a + b, 0) : 0) / (sw * sw)) / tau, sd: Math.sqrt(1 / tau), share: tw / tau, n };
  }
  function model(s) {
    const D = days(s), keys = Object.keys(D).sort(), age = +(s.profile && s.profile.age) || 40, w = +(s.profile && s.profile.weightKg) || 75, sex = s.profile && s.profile.sex;
    const sig = SIG.map(([k, label, unit, mu0f, s0, sw, dp, dir, src]) => {
      const raw = src ? (LM.example ? [] : src(s).map((x) => x.v)) : keys.map((d) => D[d][k]);
      const xs = raw.filter((v) => v != null && Number.isFinite(+v)).map(Number), mu0 = mu0f(age, w, sex), p = posterior(mu0, s0, sw, xs);
      const conf = (n) => ((n / (sw * sw)) / (1 / (s0 * s0) + n / (sw * sw))) * Math.min(1, n / 14);   // your mean × enough days to know your spread
      const curve = [0, 1, 2, 3, 5, 7, 10, 14, 21, 30].map((n) => [n, conf(n)]);
      return { k, label, unit, dp, dir, mu0, s0, sw, test: !!src || k === 'jump', ...p, own: xs.length >= 7 ? { m: mean(xs), sd: sd(xs) } : null, curve, conf: conf(xs.length), level: conf(xs.length) >= 0.8 ? 'Personal' : conf(xs.length) >= 0.3 ? 'Learning' : 'Population' };
    });
    // lab set points and trends
    const labs = s.markers.map((m) => { const h = (m.history || []).filter((x) => x[1] != null && Number.isFinite(+x[1])); if (!h.length) return null;
      const v = h.map((x) => +x[1]), t = h.map((x) => new Date(`${x[0]}T12:00:00`).getTime() / (365.25 * 864e5));
      let slope = null; if (h.length >= 2) { const mt = mean(t), mv = mean(v), den = t.reduce((a, x) => a + (x - mt) ** 2, 0); slope = den ? t.reduce((a, x, i) => a + (x - mt) * (v[i] - mv), 0) / den : null; }
      return { id: m.id, name: m.name, unit: m.unit, n: h.length, mean: mean(v), sd: sd(v), slope, last: h[h.length - 1][0] }; }).filter(Boolean);
    // patterns from Insights, responses from experiments and Optimize actions
    const M = OS.insights ? OS.insights.M : [], label = (k) => ((M.find((x) => x[0] === k) || [])[1] || k);
    let patterns = []; try { patterns = OS.insights ? OS.insights.pairs(D).map((p) => ({ r: p.r, n: p.n, lag: p.lag, a: p.a, b: p.b })) : []; } catch { patterns = []; }
    const responses = [];
    ((s.insights && s.insights.exps) || []).forEach((e) => { try { const r = OS.insights.analyse(e, D); if (r && r.ready && r.phase === 'Finished') responses.push({ src: 'Experiment', name: e.name, metric: label(e.metric), diff: r.diff, d: r.d, clear: r.clear }); } catch { /* skip */ } });
    const added = (s.optimize && s.optimize.added) || {};
    Object.entries(added).forEach(([lever, d0]) => { const k = LEVER_SIG[lever]; if (!k) return; const before = [], after = [];
      for (let i = 1; i <= 14; i++) { const b = D[dayKey(addDays(new Date(`${d0}T12:00:00`), -i))], a = D[dayKey(addDays(new Date(`${d0}T12:00:00`), i - 1))]; if (b && b[k] != null) before.push(+b[k]); if (a && a[k] != null) after.push(+a[k]); }
      if (before.length >= 5 && after.length >= 5) { const act = OS.optimize && OS.optimize.L.find((x) => x[0] === lever); responses.push({ src: 'Action', name: act ? act[2] : lever, metric: label(k), diff: mean(after) - mean(before), d: (mean(after) - mean(before)) / (Math.sqrt((sd(before) ** 2 + sd(after) ** 2) / 2) || 1), clear: false }); } });
    // the stage
    const labN = s.markers.filter((m) => OS.hasValue(m)).length, rec = OS.record ? OS.record.completeness(s).pct : 0;
    const personal = sig.filter((x) => x.conf >= 0.8).length, retested = labs.filter((l) => l.n >= 2).length, span = keys.length ? (Date.parse(keys[keys.length - 1]) - Date.parse(keys[0])) / 864e5 : 0;
    let stage = 0;
    if (labN >= 8 || rec >= 30) stage = 1;
    if (stage >= 1 && personal >= 3) stage = 2;
    if (stage >= 2 && (responses.length >= 1 || retested >= 5)) stage = 3;
    if (stage >= 3 && span >= 90 && (responses.length >= 2 || retested >= 5)) stage = 4;
    // what would teach Myo the most next
    const next = [];
    const n = (k) => (sig.find((x) => x.k === k) || {}).n || 0;
    if (labN < 8) next.push(['A baseline blood panel', `Myo has ${labN} of 24 markers.`, 'biology', 3]);
    if (n('hrv') < 14) next.push(['Two weeks of wearable data', `HRV: ${n('hrv')} of 14 days. Your own normal replaces the population’s.`, 'wearables', 3]);
    if (n('mood') < 14) next.push(['A daily mood check-in', `${n('mood')} of 14 days so far.`, 'life', 2]);
    if (rec < 60) next.push(['Finish your Health record', `It’s ${rec}% complete: history and exposome shape every plan.`, 'record', 2]);
    if (!((s.insights && s.insights.exps) || []).length) next.push(['One experiment on yourself', 'Teaches Myo how you respond, with statistics.', 'insights', 2]);
    if (!(s.optimize && s.optimize.start)) next.push(['Start a goal process', 'Each action you add is compared before and after.', 'optimize', 2]);
    if (labN >= 8 && retested < 5) next.push(['Retest your labs at 12 weeks', 'Two results per marker show your trend; three give a personal set point.', 'care', 2]);
    return { sig, labs, patterns, responses, stage, next: next.sort((a, b) => b[3] - a[3]).slice(0, 5), days: keys.length, span: Math.round(span), labN, rec };
  }

  /* ── view ── */
  const fmt = (v, dp) => (v == null ? '—' : (Math.round(v * 10 ** dp) / 10 ** dp).toLocaleString());
  function bar(x) {
    // prior band (population) and posterior band (now), on one scale per signal
    const lo = Math.min(x.mu0 - 2 * x.s0, x.mu - 2 * x.sd), hi = Math.max(x.mu0 + 2 * x.s0, x.mu + 2 * x.sd), W = (v) => clamp(((v - lo) / (hi - lo)) * 100, 0, 100);
    return `<div class="lm-bar" role="img" aria-label="Population ${fmt(x.mu0, x.dp)} ± ${fmt(2 * x.s0, x.dp)}; yours ${fmt(x.mu, x.dp)} ± ${fmt(2 * x.sd, x.dp)}">
      <i class="lm-pop" style="left:${W(x.mu0 - 2 * x.s0)}%; width:${W(x.mu0 + 2 * x.s0) - W(x.mu0 - 2 * x.s0)}%"></i>
      ${x.n ? `<i class="lm-you" style="left:${W(x.mu - 2 * x.sd)}%; width:${Math.max(1.5, W(x.mu + 2 * x.sd) - W(x.mu - 2 * x.sd))}%"></i>` : ''}
      <i class="lm-mark" style="left:${W(x.mu)}%"></i></div>`;
  }
  function curve(x) {
    const Wd = 300, H = 90, P = 6, X = (n) => P + (n / 30) * (Wd - 2 * P), Y = (v) => H - P - v * (H - 2 * P), now = Math.min(30, x.n);
    return `<svg class="lm-curve" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="${esc(x.label)}: confidence in your own normal rises with days of data; ${Math.round(x.conf * 100)}% now">
      <line class="lm-gl" x1="${P}" x2="${Wd - P}" y1="${Y(0.8)}" y2="${Y(0.8)}"/><path class="lm-cv" d="${x.curve.map(([n, v], i) => `${i ? 'L' : 'M'}${X(n).toFixed(1)},${Y(v).toFixed(1)}`).join('')}"/>
      <circle class="lm-now" cx="${X(now)}" cy="${Y(x.conf)}" r="5"/></svg>`;
  }
  function modelTab(s) {
    const m = model(s);
    return `<section class="card lm-stage"><div class="card-h"><h2>Stage ${m.stage}: ${STAGES[m.stage][0]}</h2><span class="muted small">${m.days} days of data · ${m.labN} lab markers · record ${m.rec}%</span></div>
        <ol class="lm-ladder">${STAGES.map(([t, d], i) => `<li class="${i < m.stage ? 'past' : i === m.stage ? 'now' : ''}"><span class="lm-n num">${i}</span><b>${t}</b><span class="small muted">${esc(d)}</span></li>`).join('')}</ol></section>
      <section class="card"><div class="card-h"><h2>Your baselines</h2><span class="muted small">Grey: people like you. Blue: Myo’s estimate for you now (95% range).</span></div>
        <ul class="lm-sigs">${m.sig.map((x) => `<li><div class="lm-sh"><b>${esc(x.label)}</b>${pill(x.level === 'Personal' ? 'good' : x.level === 'Learning' ? 'warn' : 'muted', `${x.level} · ${Math.round(x.conf * 100)}%`)}</div>
          ${bar(x)}<p class="small muted">${x.n ? `${x.n} ${x.test ? 'result' : 'day'}${x.n === 1 ? '' : 's'}${x.test ? ' so far' : ' of data'}. Your estimate ${fmt(x.mu, x.dp)}${esc(x.unit ? ` ${x.unit}` : '')}${x.own ? `; your ${x.test ? 'results' : 'days'} usually run ${fmt(x.own.m - x.own.sd, x.dp)}–${fmt(x.own.m + x.own.sd, x.dp)}` : ''}.` : `No data yet: Myo uses ${fmt(x.mu0, x.dp)}${esc(x.unit ? ` ${x.unit}` : '')} from people like you.`}</p></li>`).join('')}</ul>
        <p class="fine">Each estimate blends the population’s value with your days, weighted by how noisy that signal is from day to day; the percentage also needs about two weeks of days (or 14 results for a test) to know your usual spread. Over 80%, Myo judges your days against your own normal.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>How fast Myo learns you</h2><span class="muted small">Confidence in your own normal, by days of data</span></div>
          <div class="lm-curves">${m.sig.filter((x) => ['hrv', 'sleepH', 'mood'].includes(x.k)).map((x) => `<figure><figcaption class="small"><b>${esc(x.label)}</b> · ${Math.round(x.conf * 100)}% now</figcaption>${curve(x)}</figure>`).join('')}</div>
          <p class="fine">The dashed line is 80%. Myo needs your average and your usual spread, so every signal takes about two weeks; noisier ones like mood take longer.</p></section>
        <section class="card"><div class="card-h"><h2>What would teach Myo most</h2></div>
          ${m.next.length ? `<ol class="lm-next">${m.next.map(([t, d, r]) => `<li><a href="#${r}"><b>${esc(t)}</b></a><span class="small muted">${esc(d)}</span></li>`).join('')}</ol>` : '<p class="small">Myo has a full picture. Keep retesting to stay adaptive.</p>'}</section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Patterns learned</h2><span class="muted small">From Insights, |ρ| ≥ 0.3 and p &lt; 0.05</span></div>
          ${m.patterns.length ? `<ul class="lm-list">${m.patterns.slice(0, 6).map((p) => `<li><b>${esc(OS.insights.M.find((x) => x[0] === p.a)[1])} → ${p.lag ? 'next day’s ' : ''}${esc(OS.insights.M.find((x) => x[0] === p.b)[1])}</b><span class="small muted">${p.r > 0 ? 'Move together' : 'Move in opposite directions'} · ρ ${p.r.toFixed(2)} over ${p.n} days</span></li>`).join('')}</ul>` : '<p class="small muted">Needs 14+ days with two or more signals.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Responses learned</h2><span class="muted small">Experiments, and 14 days before and after each action</span></div>
          ${m.responses.length ? `<ul class="lm-list">${m.responses.map((r) => `<li><b>${esc(r.name)}</b><span class="small muted">${esc(r.src)} · ${esc(r.metric)} ${r.diff >= 0 ? '+' : ''}${fmt(r.diff, 1)} (effect size ${fmt(r.d, 2)})${r.clear ? ' · clear result' : ' · association, not proof'}</span></li>`).join('')}</ul>` : '<p class="small muted">None yet. Finish an experiment, or add Optimize actions and give them two weeks.</p>'}</section>
      </div>
      <section class="card"><div class="card-h"><h2>Lab set points</h2><span class="muted small">Two results give a trend; three give your own normal</span></div>
        ${m.labs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marker</th><th>Results</th><th>Your average</th><th>Trend a year</th></tr></thead><tbody>${m.labs.slice(0, 24).map((l) => `<tr><td>${esc(l.name)}</td><td>${l.n}</td><td>${l.n >= 3 ? `${fmt(l.mean, 1)} ± ${fmt(l.sd, 1)} ${esc(l.unit)}` : '<span class="muted small">needs 3</span>'}</td><td>${l.slope != null ? `${l.slope >= 0 ? '+' : ''}${fmt(l.slope, 1)} ${esc(l.unit)}` : '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">No lab results yet.</p>'}</section>`;
  }
  const LAYERS = [
    ['1', 'Inputs', 'Health record, labs, wearables, sensors, scans, check-ins, partners (Ingest API)', 'record'],
    ['2', 'Member state', 'One private record: values, history, context, consent', 'profile'],
    ['3', 'Learning', 'Population priors → personal baselines, set points, patterns, responses', 'learning'],
    ['4', 'Decisions', 'Scores, red flags, goal processes, evidence-graded levers', 'optimize'],
    ['5', 'Actions', 'Today’s protocol, Ask Myo, care and calendar', 'today'],
    ['6', 'Outcomes', 'Retests, adherence, experiments, how you feel', 'insights']
  ];
  function archTab() {
    return `<section class="card"><div class="card-h"><h2>Myo OS as a progressive learning system</h2><span class="muted small">Every loop teaches it more about one person</span></div>
        <div class="lm-guard" role="note"><b>Guardrails on every layer</b><span>Red flags pause the loop · no diagnosis · no medicine or hormone dosing · photos and scans stay on the device · member-owned data</span></div>
        <ol class="lm-flow">${LAYERS.map(([n, t, d, r]) => `<li><a href="#${r}"><span class="lm-fn num">${n}</span><b>${t}</b><span class="small muted">${esc(d)}</span></a></li>`).join('')}</ol>
        <p class="lm-loop small">${icon('rotate', 16)} Outcomes feed back into Learning: each retest, experiment and week of data moves the member up the stages.</p>
        <div class="lm-guard lm-people" role="note"><b>People in the loop</b><span>The member decides · coaches and clinicians review cases and sign off · Myo AI drafts inside fixed limits</span></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>The five stages</h2></div><ol class="lm-ladder">${STAGES.map(([t, d], i) => `<li><span class="lm-n num">${i}</span><b>${t}</b><span class="small muted">${esc(d)}</span></li>`).join('')}</ol></section>
        <section class="card"><div class="card-h"><h2>How learning works here</h2></div>
          <ul class="lm-list">
            <li><b>Personal baselines</b><span class="small muted">A Bayesian update per signal: the population prior, weighted against your days by each signal’s day-to-day noise.</span></li>
            <li><b>Set points and trends</b><span class="small muted">Your own average and spread for each marker after three results; slope per year after two.</span></li>
            <li><b>Patterns</b><span class="small muted">Rank correlations between your signals, same day and next day, kept only when strong and significant.</span></li>
            <li><b>Responses</b><span class="small muted">N-of-1 experiments with effect sizes and bootstrap intervals; before-and-after windows for each action.</span></li>
            <li><b>Decisions</b><span class="small muted">Goal processes rank actions by goal fit × evidence × what your own data says; safety gates come first.</span></li>
            <li><b>On the device</b><span class="small muted">All of this runs in the app on your own record. Nothing is sent to train a shared model.</span></li>
          </ul></section></div>`;
  }

  OS.register('learning', {
    title: 'Learning model', icon: 'model',
    render(s) {
      return `${OS.ui.head('Population → personal → adaptive', 'Learning model', 'How Myo OS learns you over time: what it knows about you now, how sure it is, and what would teach it most.')}
        <div class="lm bc fl"><div class="row lm-top"><div class="seg kt-tabs" role="tablist" aria-label="Learning model">${[['model', 'Your model'], ['arch', 'Architecture']].map(([k, l]) => `<button role="tab" aria-selected="${LM.tab === k}" data-act="lm-tab" data-t="${k}">${l}</button>`).join('')}</div>
          <a class="btn ghost sm" href="#engine">Self-learning engine</a>${LM.tab === 'model' ? `<button class="btn ghost sm" data-act="lm-example">${LM.example ? 'Back to your data' : 'See a member with 60 days of data'}</button>` : ''}</div>
          ${LM.example && LM.tab === 'model' ? '<p class="small muted">Example daily data, not saved and not yours.</p>' : ''}
          ${LM.tab === 'arch' ? archTab() : modelTab(s)}</div>`;
    }
  });
  OS.act('lm-tab', (el) => { LM.tab = el.dataset.t === 'arch' ? 'arch' : 'model'; OS.render(); });
  OS.act('lm-example', () => { LM.example = !LM.example; OS.render(); });

  // Today's "next steps": up to three, from the record, the goal process and what would teach Myo most
  function nextSteps(s) {
    const out = [], rec = OS.record ? OS.record.completeness(s).pct : 100, O = s.optimize || {};
    if (rec < 60) out.push(['record', 'Fill in your Health record', `${rec}% complete. History, hormones and the exposome make every plan more personal.`]);
    if (!O.goals || !O.goals.length) out.push(['optimize', 'Pick a goal', 'Myo builds a 12-week process for it from your own data.']);
    else if (OS.optimize) { try { const P = OS.optimize.plan(s), ph = P.phases[P.phaseIdx], miss = ph && ph[2].filter((a) => !(s.customProtocol || []).some((x) => x.id === `opt-${a.id}`)); if (O.start && miss && miss.length) out.push(['optimize', `Add this phase’s ${miss.length} action${miss.length > 1 ? 's' : ''}`, `${ph[0]}: ${miss[0].t}.`]); else if (!O.start) out.push(['optimize', 'Start your 12 weeks', 'Starting records today’s measures as your baseline.']); } catch { /* skip */ } }
    try { model(s).next.forEach(([t, d, r]) => { if (out.length < 3 && !out.some((x) => x[0] === r)) out.push([r, t, d]); }); } catch { /* skip */ }
    return out.slice(0, 3);
  }
  function nextCard(s) {
    const N = nextSteps(s); if (!N.length) return '';
    return `<section class="card nx" aria-label="Your next steps"><div class="card-h"><h2>Your next steps</h2><a class="link small" href="#learning">Why these</a></div>
      <ol class="nx-list">${N.map(([r, t, d], i) => `<li><a href="#${r}"><span class="nx-n num">${i + 1}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span></a></li>`).join('')}</ol></section>`;
  }

  OS.learning = { model, posterior, SIG, STAGES, LAYERS, nextSteps, nextCard,
    baseline(s, k) { const x = model(s).sig.find((y) => y.k === k); return x ? { mean: x.mu, sd: x.sd, share: x.share } : null; },
    status(s) { try { const m = model(s); return [`Stage ${m.stage}: ${STAGES[m.stage][0]}`, m.stage >= 3 ? 'good' : m.stage ? 'warn' : 'muted']; } catch { return ['How Myo learns you', 'muted']; } } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BODY AND LIFE AREAS: the body systems and parts of life that had no page of their own ═══
   One engine, eleven pages. Body systems: Lungs, Immunity, Gut, Kidneys, Teeth and mouth, Senses, Sexual and reproductive health.
   Life: Connection and meaning, Substances, Work and money, Family and caregiving. Each page has an overview of
   what Myo tracks with your own values, free check-ins, a log, plain-language guides with sources, and when to
   get help. Original text throughout; no third-party content is copied.
   Instruments (free to use, cited on the page):
     · mMRC breathlessness scale (Medical Research Council; Bestall et al., Thorax 1999)
     · AUDIT-C (Bush et al., Arch Intern Med 1998; from the WHO AUDIT; public domain)
     · Heaviness of Smoking Index (Heatherton et al., Br J Addict 1989)
     · ONS personal well-being questions and the ONS loneliness question (Office for National Statistics,
       Open Government Licence v3.0)
     · Single-item burnout measure, adapted (Rohland, Kruse and Rohrer, Stress and Health 2004)
   The money and caregiving checks are Myo's own short reflections and say so: they are not validated scales.
   A check-in screens; it never diagnoses. The hearing and Amsler checks track change on your own device only.
   Privacy: everything entered here stays on this device (localStorage "myo-areas"): never synced, never sent to
   Myo AI, never written to the Log book. It is in "Download my data" and removed by "Delete my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const KEY = 'myo-areas';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };

  /* ── reading what Myo already holds ── */
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); return x && Number.isFinite(x.v) ? x : null; } catch { return null; } };
  const labTxt = (s, id) => { const x = lab(s, id); if (!x) return null; let u = ''; try { u = OS.record.unitOf(s, id) || ''; } catch { /* unknown unit */ } return `${x.v} ${u}`.trim(); };
  const vital = (s, k) => { const V = (s.record && s.record.vitals) || []; for (let i = V.length - 1; i >= 0; i--) { const v = V[i] && V[i][k]; if (v != null && v !== '' && Number.isFinite(+v)) return { v: +v, d: V[i].d }; } return null; };
  const extr = (s, k) => (s.record && s.record.extr && s.record.extr[k]) || null;
  const logs = (r) => (read().logs || {})[r] || [];
  const lastLog = (r) => logs(r).slice(-1)[0] || null;
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const week = (r) => logs(r).filter((e) => e.d >= since(7));
  const sum = (xs, k) => xs.reduce((a, e) => a + (Number.isFinite(+e[k]) ? +e[k] : 0), 0);
  const checksOf = (t) => (read().checks || []).filter((c) => c.tool === t);
  const lastCheck = (t) => checksOf(t).slice(-1)[0] || null;
  const when = (d) => { try { return fmtDate(d); } catch { return d; } };
  const today = () => dayKey();
  const whenY = (d) => { try { const x = new Date(`${d}T12:00:00`); return x.toLocaleDateString(undefined, x.getFullYear() === new Date().getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return d; } };   // with the year when it isn't this year
  const atDay = (iso) => dayKey(new Date(iso));   // local calendar day of a saved timestamp

  /* ── check-ins ── */
  const FREQ4 = ['Never', 'Sometimes', 'Often', 'Always'];
  const TOOLS = {
    mmrc: { name: 'Breathlessness (mMRC)', about: 'How much breathlessness limits you', src: 'Modified Medical Research Council dyspnoea scale (Bestall et al., Thorax 1999).',
      items: [{ q: 'Which one describes you best?', opts: ['I only get breathless with strenuous exercise', 'I get short of breath when hurrying on the level or walking up a slight hill', 'I walk slower than people my age on the level because of breathlessness, or have to stop for breath when walking at my own pace', 'I stop for breath after walking about 100 metres (110 yards), or after a few minutes on the level', 'I am too breathless to leave the house, or breathless when dressing'] }],
      band: (x) => (x === 0 ? ['Grade 0: expected', 'good'] : x === 1 ? ['Grade 1: mild', 'warn'] : [`Grade ${x}: limiting`, 'bad']),
      next: { good: 'Breathlessness only with hard effort is normal. Keep training: fitness is the best protection for your heart and lungs.', warn: 'If this is new or getting worse, mention it to your doctor. Breathlessness can come from the lungs, the heart, a low blood count or fitness.', bad: 'Please see a doctor soon: breathlessness at this level needs a proper check of your lungs and heart. If it came on suddenly, or with chest pain, call your emergency number.' } },
    auditc: { name: 'AUDIT-C', about: 'Alcohol use', src: 'AUDIT-C (Bush et al., Archives of Internal Medicine 1998), from the WHO AUDIT; public domain. Positive at 4 or more for men and 3 or more for women (Bradley et al. 2007); Myo uses 3 unless your profile says male.',
      items: [
        { q: 'How often do you have a drink containing alcohol?', opts: ['Never', 'Monthly or less', '2–4 times a month', '2–3 times a week', '4 or more times a week'] },
        { q: 'How many standard drinks do you have on a typical day when you drink?', opts: ['None, or 1 or 2', '3 or 4', '5 or 6', '7 to 9', '10 or more'] },
        { q: 'How often do you have six or more drinks on one occasion?', opts: ['Never', 'Less than monthly', 'Monthly', 'Weekly', 'Daily or almost daily'] }],
      band: (x, s) => { const cut = s && s.profile && s.profile.sex === 'M' ? 4 : 3; return x === 0 ? ['No alcohol', 'good'] : x < cut ? ['Lower risk', 'good'] : x < 8 ? ['Increased risk', 'warn'] : ['High risk', 'bad']; },
      next: { good: 'Keep it there. Less alcohol is better for sleep, heart rate variability, blood pressure and cancer risk; no amount is good for health.', warn: 'Your drinking is at a level linked with harm. Try two or more alcohol-free days a week, count drinks in the log, and take this again in a month. Your doctor can help.', bad: 'Please talk to a doctor about your drinking: this score suggests a high chance of harm or alcohol use disorder, which is treatable. If you drink heavily every day, don’t stop suddenly on your own: withdrawal can be dangerous, so get medical advice first.' } },
    hsi: { name: 'Heaviness of Smoking Index', about: 'Nicotine dependence, for people who smoke cigarettes', src: 'Heaviness of Smoking Index (Heatherton et al., British Journal of Addiction 1989).',
      items: [
        { q: 'How soon after you wake up do you smoke your first cigarette?', opts: ['After 60 minutes', '31–60 minutes', '6–30 minutes', 'Within 5 minutes'] },
        { q: 'How many cigarettes do you smoke a day?', opts: ['10 or fewer', '11–20', '21–30', '31 or more'] }],
      band: (x) => (x <= 1 ? ['Low dependence', 'warn'] : x <= 4 ? ['Moderate dependence', 'warn'] : ['High dependence', 'bad']),
      next: { warn: 'Stopping smoking is the biggest single thing you can do for your health, at any age, and support doubles your chances: call 1-800-QUIT-NOW in the US or visit smokefree.gov. A pharmacist or doctor can advise on nicotine replacement and other medicines.', bad: 'Higher dependence makes withdrawal harder, so don’t go it alone: counselling plus stop-smoking medicine works best. Call 1-800-QUIT-NOW in the US and ask a pharmacist or doctor about options.' } },
    lonely: { name: 'Loneliness (ONS)', about: 'How often you feel lonely', src: 'Office for National Statistics loneliness question, Open Government Licence v3.0.',
      items: [{ q: 'How often do you feel lonely?', opts: ['Never', 'Hardly ever', 'Occasionally', 'Some of the time', 'Often or always'] }],
      band: (x) => (x <= 1 ? ['Rarely lonely', 'good'] : x === 2 ? ['Occasionally lonely', 'good'] : x === 3 ? ['Lonely some of the time', 'warn'] : ['Often lonely', 'bad']),
      next: { good: 'Keep investing in the people around you: connection protects health as much as exercise does.', warn: 'Plan one real conversation this week and one regular thing with other people: a class, team, faith group or volunteering. Log it below.', bad: 'Feeling lonely often is common and it isn’t your fault, but it affects health as much as smoking. Start small: one message today, one regular group this month. If it comes with low mood, take the PHQ-9 on the Mind page or talk to your doctor.' } },
    ons4: { name: 'Life satisfaction (ONS4)', about: 'Satisfaction, worthwhile, happiness and anxiety', kind: 'ons', src: 'ONS personal well-being questions, Office for National Statistics, Open Government Licence v3.0.',
      intro: 'Answer from 0 to 10, where 0 is “not at all” and 10 is “completely”.',
      items: [{ q: 'Overall, how satisfied are you with your life nowadays?', k: 'Life satisfaction' }, { q: 'Overall, to what extent do you feel that the things you do in your life are worthwhile?', k: 'Worthwhile' }, { q: 'Overall, how happy did you feel yesterday?', k: 'Happiness' }, { q: 'Overall, how anxious did you feel yesterday?', k: 'Anxiety', rev: true }],
      next: { good: 'Your well-being looks strong. Notice what is feeding it and protect that time.', warn: 'One or more areas are in the middle range. The Whole you page shows which parts of life to work on first.', bad: 'One or more answers are low. Pick one small step from this page, and if low mood or anxiety has lasted two weeks, take a check on the Mind page or talk to your doctor.' } },
    burnout: { name: 'Burnout', about: 'One question about work burnout', src: 'Adapted from the single-item burnout measure (Rohland, Kruse and Rohrer, Stress and Health 2004).',
      items: [{ q: 'Thinking about your own idea of burnout, which fits you best?', opts: ['I enjoy my work and have no symptoms of burnout', 'I’m sometimes under stress and have less energy than I used to, but I don’t feel burned out', 'I’m definitely burning out and have one or more symptoms, such as physical and emotional exhaustion', 'My burnout symptoms won’t go away and I think about frustrations at work a lot', 'I feel completely burned out and wonder if I can go on; I may need changes or help'] }],
      band: (x) => (x <= 1 ? ['No burnout', 'good'] : x === 2 ? ['Burning out', 'warn'] : ['Burnout', 'bad']),
      next: { good: 'Protect what is working: breaks, a real end to the work day, and time off that is actually off.', warn: 'This is when changes help most. Look at the load itself (hours, demands, control), not just coping: talk to your manager or an employee assistance programme, and protect sleep and exercise.', bad: 'Burnout this strong deserves real support: talk to your doctor, and to your manager, HR or an employee assistance programme about changes to your work. If you feel hopeless or unsafe, call or text 988 now.' } },
    money: { name: 'Money stress check', about: 'Myo’s own 4-question reflection, not a validated scale', own: true, intro: 'In the last month, how often…', src: 'Myo’s own reflection questions. For a validated measure, use the CFPB Financial Well-Being Scale (consumerfinance.gov).',
      items: ['Did you worry about paying bills or rent?', 'Did money worries affect your sleep?', 'Did you skip care, medicines or healthy food because of cost?', 'Did you feel you had no buffer for an unexpected cost?'].map((q) => ({ q, opts: FREQ4 })),
      band: (x) => (x <= 2 ? ['Low money stress', 'good'] : x <= 6 ? ['Some money stress', 'warn'] : ['High money stress', 'bad']),
      next: { good: 'Keep building a buffer: even a small emergency fund lowers stress.', warn: 'Pick one step this month: list your fixed bills, set up one automatic saving, or check for benefits you qualify for. The CFPB’s free tools help.', bad: 'Money stress this high harms sleep and health, and free help exists: call 211 in the US for local help with bills, food and housing, or a nonprofit credit counsellor (nfcc.org). Tell your clinician if cost stops you getting care.' } },
    carer: { name: 'Caregiving strain check', about: 'Myo’s own 4-question reflection, not a validated scale', own: true, intro: 'In the last month, because of caring for someone, how often…', src: 'Myo’s own reflection questions, not a validated scale.',
      items: ['Did you feel physically or emotionally exhausted?', 'Did you have no time for yourself?', 'Did your own health or appointments get put off?', 'Did you feel alone with it?'].map((q) => ({ q, opts: FREQ4 })),
      band: (x) => (x <= 2 ? ['Low strain', 'good'] : x <= 6 ? ['Some strain', 'warn'] : ['High strain', 'bad']),
      next: { good: 'Keep the supports you have: caring is easier to sustain with regular breaks.', warn: 'Ask for one specific kind of help this week (a meal, a lift, an hour), and look up respite care near you: Eldercare Locator, 1-800-677-1116, in the US.', bad: 'You’re carrying a heavy load, and your health matters too. Book your own check-up and look for respite and carer support (Eldercare Locator 1-800-677-1116, Family Caregiver Alliance). If you feel overwhelmed or unsafe, call or text 988.' } }
  };
  const ONS_BAND = (v, rev) => (rev ? (v <= 1 ? ['Very low', 'good'] : v <= 3 ? ['Low', 'good'] : v <= 5 ? ['Medium', 'warn'] : ['High', 'bad']) : (v <= 4 ? ['Low', 'bad'] : v <= 6 ? ['Medium', 'warn'] : v <= 8 ? ['High', 'good'] : ['Very high', 'good']));
  const RANK = { good: 0, muted: 0, warn: 1, bad: 2 };
  function bandOf(c, s) {
    const T = TOOLS[c.tool]; if (!T) return ['', 'muted'];
    if (T.kind === 'ons') { const bs = T.items.map((it, i) => ONS_BAND(c.answers[i], it.rev)); const worst = bs.reduce((a, b) => (RANK[b[1]] > RANK[a[1]] ? b : a), ['', 'good']); return [`Life satisfaction ${c.answers[0]}/10`, worst[1]]; }
    return T.band(c.score, s);
  }

  /* ── field and summary helpers ── */
  const F = {
    d: { k: 'd', label: 'Date', type: 'date' },
    note: { k: 'note', label: 'Note (optional)', type: 'text' }
  };
  const has = (e, k, v) => Array.isArray(e[k]) && e[k].includes(v);
  const list = (e, k) => (Array.isArray(e[k]) && e[k].length ? e[k].join(', ') : '');
  const BRISTOL = [['1', 'Type 1: separate hard lumps'], ['2', 'Type 2: lumpy and sausage-shaped'], ['3', 'Type 3: sausage-shaped with cracks'], ['4', 'Type 4: smooth, soft sausage'], ['5', 'Type 5: soft blobs with clear edges'], ['6', 'Type 6: fluffy, mushy pieces'], ['7', 'Type 7: watery, no solid pieces']];
  const URINE = [['1', 'Clear', '#f3f6f4'], ['2', 'Pale straw', '#f6efb4'], ['3', 'Light yellow', '#f2e27a'], ['4', 'Yellow', '#e9cf3f'], ['5', 'Dark yellow', '#d9b21e'], ['6', 'Amber or honey', '#c38a12'], ['7', 'Brown or cola-coloured', '#7a4a1c'], ['8', 'Red or pink', '#c9505f']];
  const ckTxt = (t, s) => { const c = lastCheck(t); return c ? `${bandOf(c, s)[0]} · ${when(atDay(c.at))}` : null; };

  /* ── the eleven areas ── */
  const AREAS = {
    lungs: { group: 'body', sys: 'resp', title: 'Lungs and breathing', icon: 'lungs', eyebrow: 'Respiratory system', hint: 'Oxygen, breathlessness, cough',
      sub: 'Oxygen, breathing rate, breathlessness and cough, with air quality and smoking alongside.',
      tools: ['mmrc'],
      track: (s) => {
        const L = lastLog('lungs'), br = (s.sensors && s.sensors.log || []).filter((x) => x.br).slice(-1)[0], rr = vital(s, 'rr'), sp = vital(s, 'spo2');
        return [['Oxygen saturation', sp ? `${sp.v}%` : L && L.spo2 ? `${L.spo2}%` : null, 'record'], ['Breathing rate', rr ? `${rr.v} breaths/min` : br ? `${br.br} breaths/min` : null, 'stream'], ['Breathlessness', ckTxt('mmrc', s), null], ['Last symptoms', L ? `${list(L, 'sym') || 'None'} · ${when(L.d)}` : null, null], ['Smoking or vaping', extr(s, 'tobacco') ? ({ never: 'Never', former: 'Quit', current: 'Smokes', vape: 'Vapes', both: 'Smokes and vapes' }[extr(s, 'tobacco')] || extr(s, 'tobacco')) : null, 'substances']];
      },
      todo: ['Get breathing hard for 150 minutes a week: brisk walks, cycling or training', 'Check air quality before training outside on smoky or polluted days', 'If you smoke or vape, quitting helps your lungs within weeks'],
      log: { fields: [F.d, { k: 'sym', label: 'Symptoms today', type: 'checks', opts: ['Cough', 'Wheeze', 'Breathless', 'Phlegm', 'Chest tightness', 'Coughing up blood'] }, { k: 'weeks', label: 'Cough has lasted (weeks)', type: 'number', min: 0, max: 104, step: 1 }, { k: 'spo2', label: 'Oxygen saturation (%)', type: 'number', min: 50, max: 100, step: 1 }, { k: 'pf', label: 'Peak flow (L/min), if you use a meter', type: 'number', min: 50, max: 900, step: 10 }, F.note],
        sum: (e) => [list(e, 'sym') || 'No symptoms', e.weeks ? `cough ${e.weeks} wk` : '', e.spo2 ? `SpO₂ ${e.spo2}%` : '', e.pf ? `peak flow ${e.pf}` : ''].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (has(e, 'sym', 'Coughing up blood')) out.push(['bad', 'Coughing up blood needs a doctor today. If it’s more than a few teaspoons, or you’re short of breath, call your emergency number.']);
          if (has(e, 'sym', 'Chest tightness') && has(e, 'sym', 'Breathless')) out.push(['warn', 'If chest tightness or breathlessness came on suddenly, or with pain spreading to the arm, jaw or back, call your emergency number.']);
          if (e.weeks >= 3) out.push(['warn', 'A cough that has lasted 3 weeks or more should be checked by a doctor.']);
          return out;
        } },
      learn: [
        ['How your lungs work', 'Hundreds of millions of tiny air sacs (alveoli) pass oxygen into the blood and carbon dioxide out. Together your lungs move around 10,000 litres of air a day, driven mostly by the diaphragm.'],
        ['Oxygen saturation', 'A healthy reading at rest is usually 95–100%. Finger oximeters can read high on darker skin and are less accurate with cold hands or nail polish (FDA, 2021), so watch the trend and how you feel.'],
        ['Fitness is lung health', 'Lung function peaks in your mid-20s and slowly declines. Training doesn’t grow new air sacs, but it makes your breathing muscles, heart and circulation use each breath better, and fitness (VO₂max) is one of the strongest predictors of a long life.'],
        ['Air and smoke', 'Fine particles (PM2.5) from traffic, wildfire smoke and cooking reach deep into the lungs. On bad air days train indoors; a HEPA filter helps at home; use the extractor fan when cooking on gas.'],
        ['Asthma and COPD', 'Wheeze, coughing at night or with exercise, or breathlessness that comes and goes are worth a breathing test (spirometry). Both conditions are common and well treated; a peak flow meter helps track asthma.'],
        ['Lung cancer screening', 'In the US, a yearly low-dose CT scan is recommended for adults 50 to 80 who have smoked 20 pack-years or more and still smoke or quit within the last 15 years (USPSTF, 2021).']
      ],
      sources: [['NHS: Cough', 'https://www.nhs.uk/conditions/cough/'], ['FDA: pulse oximeters and their accuracy', 'https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters'], ['USPSTF: lung cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/lung-cancer-screening'], ['American Lung Association', 'https://www.lung.org/']],
      help: { urgent: ['Severe shortness of breath, or lips or face turning blue or grey', 'Chest pain or pressure', 'Coughing up more than a little blood', 'Oxygen of 92% or lower at rest with breathlessness'],
        soon: ['A cough lasting 3 weeks or more', 'Breathlessness that is new or getting worse', 'Wheeze or chest tightness that keeps coming back', 'Unexplained weight loss with a cough'],
        lines: [['American Lung Association Lung HelpLine', '<a href="tel:18005864872">1-800-586-4872</a>: nurses and respiratory therapists answer questions (US).']] },
      links: ['stream', 'env', 'substances', 'cancer', 'recovery'] },

    immune: { group: 'body', sys: 'immune', title: 'Immunity and illness', icon: 'immune', eyebrow: 'Immune and lymphatic system', hint: 'Illness log, inflammation, vaccines',
      sub: 'Illnesses and fevers, inflammation markers, vaccines and allergies in one place.',
      tools: [],
      track: (s) => {
        const h = (s.record && s.record.hist) || {}, yr = logs('immune').filter((e) => e.d >= since(365)), L = lastLog('immune');
        return [['hs-CRP (inflammation)', labTxt(s, 'crp'), 'biology'], ['White blood cells', labTxt(s, 'wbc'), 'record'], ['Vaccines on record', (h.vaccines || []).length ? `${h.vaccines.length}` : null, 'record'], ['Allergies on record', (h.allergies || []).length ? `${h.allergies.length}` : null, 'record'], ['Illnesses in the last year', yr.length ? `${yr.length}` : null, null], ['Last illness', L ? `${L.type || 'Illness'} · ${when(L.d)}` : null, null]];
      },
      todo: ['Sleep 7–9 hours: short sleep makes colds more likely and vaccines work less well', 'Keep vaccines up to date, including a flu shot every autumn', 'Wash hands with soap for 20 seconds, especially before eating'],
      log: { fields: [F.d, { k: 'type', label: 'What kind of illness?', type: 'select', opts: ['Cold or flu-like', 'Stomach bug', 'Fever', 'Rash', 'Allergy flare', 'Other infection', 'Other'] }, { k: 'temp', label: 'Highest temperature (°C)', type: 'number', min: 34, max: 43.5, step: 0.1 }, { k: 'days', label: 'Days unwell so far', type: 'number', min: 0, max: 90, step: 1 }, { k: 'sym', label: 'Any of these?', type: 'checks', opts: ['Stiff neck', 'Rash that doesn’t fade when pressed with a glass', 'Trouble breathing', 'Confusion or very drowsy', 'Swelling of lips, tongue or throat'] }, F.note],
        sum: (e) => [e.type || 'Illness', e.temp ? `${e.temp} °C` : '', e.days ? `${e.days} day${e.days == 1 ? '' : 's'}` : '', list(e, 'sym')].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if ((e.sym || []).length) out.push(['bad', `Call your emergency number now: ${e.sym.join(', ').toLowerCase()} can mean a serious infection or allergic reaction.`]);
          if (e.type === 'Cold or flu-like' && e.days >= 10) out.push(['warn', 'Cold symptoms that last more than 10 days, or get better then worse, should be checked by a doctor.']);
          return out;
        } },
      learn: [
        ['What your immune system is', 'White blood cells and antibodies, the lymph nodes, spleen, thymus and bone marrow, and barriers like skin and the gut lining. It learns: every infection and vaccine leaves memory cells behind.'],
        ['Inflammation markers', 'hs-CRP rises with infection, injury and long-term inflammation. For heart risk, under 1 mg/L is low and over 3 mg/L is high (AHA and CDC). Test when you’re well: a cold can raise it for weeks.'],
        ['Sleep, stress and immunity', 'In one study, people sleeping under 6 hours were about four times more likely to catch a cold after exposure than those sleeping over 7 (Prather et al., Sleep 2015). Long-term stress also weakens immune responses.'],
        ['Exercise', 'Regular moderate exercise is linked with fewer respiratory infections. Very long, hard efforts can briefly lower defences, so recover well after races.'],
        ['Allergies', 'An allergy is the immune system over-reacting to something harmless. Keep your allergies in your Health record, and if you have been prescribed an adrenaline auto-injector, keep it with you and in date.'],
        ['Vaccines', 'Keep a list in your Health record. The adult schedule includes flu every year, a tetanus booster every 10 years, and others by age and health (CDC).']
      ],
      sources: [['CDC: adult immunization schedule', 'https://www.cdc.gov/vaccines/hcp/imz-schedules/adult-age.html'], ['Prather et al. 2015, Sleep (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/?term=Prather+2015+behaviorally+assessed+sleep+susceptibility+common+cold'], ['NHS: High temperature (fever) in adults', 'https://www.nhs.uk/conditions/fever-in-adults/']],
      help: { urgent: ['A stiff neck, a rash that doesn’t fade under a glass, or a severe headache with fever', 'Trouble breathing, or swelling of the lips, tongue or throat', 'Confusion, or being very hard to wake', 'Fever while your immune system is weakened, for example during chemotherapy'],
        soon: ['A fever of 39.4 °C (103 °F) or higher, or lasting more than 3 days', 'Getting ill very often, or infections that keep coming back', 'Swollen glands for more than 2 weeks without a cold', 'Night sweats or weight loss you can’t explain'], lines: [] },
      links: ['record', 'biology', 'sleep', 'emergency'] },

    gut: { group: 'body', sys: 'digestive', title: 'Gut and digestion', icon: 'gut', eyebrow: 'Digestive system', hint: 'Stool, symptoms, fibre',
      sub: 'Stool, symptoms, liver markers, fibre and your mouth: the whole tract from teeth to colon.',
      tools: [],
      track: (s) => {
        const m = ((s.nutrition && s.nutrition.meals) || {})[today()] || [], L = lastLog('gut'), wk = week('gut').filter((e) => (e.sym || []).length).length;
        return [['Meals logged today', m.length ? `${m.length}` : null, 'fuel'], ['Liver (ALT)', labTxt(s, 'alt'), 'record'], ['Last stool type', L && L.bristol ? `Type ${L.bristol} · ${when(L.d)}` : null, null], ['Days with symptoms this week', week('gut').length ? `${wk}` : null, null], ['Bowel cancer screening', 'See Cancer screening', 'cancer']];
      },
      todo: ['Aim for 25–38 g of fibre a day from plants, beans and whole grains', 'Brush twice a day with fluoride toothpaste and clean between your teeth', 'Book a dental check-up if it has been more than a year'],
      log: { fields: [F.d, { k: 'bristol', label: 'Stool type (Bristol scale)', type: 'radio', opts: BRISTOL }, { k: 'sym', label: 'Symptoms', type: 'checks', opts: ['Bloating', 'Heartburn or reflux', 'Belly pain', 'Nausea', 'Constipation', 'Diarrhoea', 'Bleeding gums', 'Blood in stool', 'Black, tarry stool', 'Vomiting blood'] }, F.note],
        sum: (e) => [e.bristol ? `Type ${e.bristol}` : '', list(e, 'sym') || 'No symptoms'].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (has(e, 'sym', 'Vomiting blood') || has(e, 'sym', 'Black, tarry stool')) out.push(['bad', 'Call your emergency number or go to an emergency department now: this can mean bleeding in the stomach or gut.']);
          if (has(e, 'sym', 'Blood in stool')) out.push(['warn', 'See a doctor soon about blood in your stool, even if it stops. Most causes are minor, but it always needs checking.']);
          if (has(e, 'sym', 'Bleeding gums')) out.push(['warn', 'Bleeding gums usually mean gum inflammation: keep brushing gently but thoroughly, clean between your teeth, and see a dentist.']);
          if (+e.bristol >= 6) out.push(['muted', 'Loose stools: drink plenty to replace fluids. If they last more than 7 days, see a doctor.']);
          return out;
        } },
      learn: [
        ['From mouth to colon', 'Digestion starts with chewing and saliva, continues with stomach acid and enzymes, and most nutrients are absorbed in the small intestine. The colon absorbs water and hosts trillions of microbes that ferment fibre into short-chain fatty acids that feed the gut lining.'],
        ['Fibre and your microbiome', 'Most adults eat about half the fibre they need. In the American Gut Project, eating 30 or more different plants a week went with a more diverse microbiome (McDonald et al., mSystems 2018).'],
        ['Reading your stool chart', 'Types 3 and 4 are typical. Types 1 and 2 mean slow transit: more water, fibre and movement help. Types 6 and 7 mean fast transit, often an infection that settles in a few days.'],
        ['Reflux', 'Smaller meals, not eating in the 3 hours before bed, raising the head of the bed and less alcohol all help. Heartburn most days, or trouble swallowing, needs a doctor.'],
        ['Teeth and gums', 'Gum disease is linked with heart disease and diabetes. Fluoride toothpaste twice a day, cleaning between teeth, less sugar between meals and regular check-ups prevent most problems.'],
        ['Bowel cancer screening', 'In the US, screening is recommended from 45 to 75 (USPSTF, 2021): a stool test every 1 to 3 years, or a colonoscopy every 10 years. The Cancer screening page tracks it.']
      ],
      sources: [['NHS: Bowel cancer symptoms', 'https://www.nhs.uk/conditions/bowel-cancer/symptoms/'], ['USPSTF: colorectal cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/colorectal-cancer-screening'], ['McDonald et al. 2018, American Gut (mSystems)', 'https://doi.org/10.1128/mSystems.00031-18'], ['American Dental Association: MouthHealthy', 'https://www.mouthhealthy.org/']],
      help: { urgent: ['Vomiting blood, or something that looks like coffee grounds', 'Black, tarry stools or heavy bleeding from the bottom', 'Sudden, severe belly pain, or a hard, swollen belly', 'Signs of dehydration: no urine for 12 hours, dizziness or confusion'],
        soon: ['Blood in your stool', 'A change in your bowel habit lasting 3 weeks or more', 'Trouble swallowing, or food sticking', 'Losing weight without trying', 'Heartburn most days for 3 weeks or more', 'Diarrhoea for more than 7 days'], lines: [] },
      links: ['digest', 'oral', 'eatout', 'fuel', 'kitchen', 'food', 'cancer', 'record'] },

    kidneys: { group: 'body', sys: 'urinary', title: 'Kidneys and hydration', icon: 'kidney', eyebrow: 'Kidneys and urinary system', hint: 'Kidney labs, hydration, symptoms',
      sub: 'Kidney function, hydration and urinary symptoms. Your kidneys filter about 180 litres of fluid from your blood every day.',
      tools: [],
      track: (s) => {
        const w = ((s.nutrition && s.nutrition.water) || {})[today()], tgt = (() => { try { return OS.targets(s.profile).water; } catch { return null; } })(), L = lastLog('kidneys'), sb = vital(s, 'sbp'), db = vital(s, 'dbp');
        return [['eGFR (filtering)', labTxt(s, 'egfr'), 'record'], ['Creatinine', labTxt(s, 'creat'), 'record'], ['Urine albumin (ACR)', labTxt(s, 'acr'), 'record'], ['Water today', w ? `${(w / 1000).toFixed(2)} L${tgt ? ` of ${(tgt / 1000).toFixed(1)} L` : ''}` : null, 'fuel'], ['Last urine colour', L && L.colour ? `${(URINE.find((u) => u[0] === String(L.colour)) || [])[1] || L.colour} · ${when(L.d)}` : null, null], ['Blood pressure', sb && db ? `${sb.v}/${db.v} mmHg` : null, 'heart']];
      },
      todo: ['Drink enough that your urine is pale yellow most of the day', 'Keep blood pressure and blood sugar in range: they protect your kidneys', 'Ask your doctor before taking anti-inflammatory painkillers, like ibuprofen, regularly'],
      log: { fields: [F.d, { k: 'colour', label: 'Urine colour', type: 'radio', opts: URINE }, { k: 'sym', label: 'Symptoms', type: 'checks', opts: ['Burning or pain when peeing', 'Needing to go often or urgently', 'Waking at night to pee', 'Pain in the side or back', 'Fever or shivering', 'Hard to start, or a weak flow', 'Leaking'] }, F.note],
        sum: (e) => [e.colour ? (URINE.find((u) => u[0] === String(e.colour)) || [])[1] : '', list(e, 'sym') || 'No symptoms'].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [], burn = has(e, 'sym', 'Burning or pain when peeing');
          if (burn && (has(e, 'sym', 'Fever or shivering') || has(e, 'sym', 'Pain in the side or back'))) out.push(['bad', 'Pain when peeing with fever or back pain can be a kidney infection: see a doctor today.']);
          else if (burn) out.push(['warn', 'Burning when you pee is often a urinary infection: see a doctor or pharmacist in the next day or two.']);
          if (+e.colour === 8) out.push(['warn', 'Red or pink urine can be blood (or beetroot, or some medicines). If it isn’t food, see a doctor within a few days, even if it goes away.']);
          if (+e.colour === 7) out.push(['warn', 'Brown urine can mean dehydration, a liver problem, or muscle breakdown after very hard exercise. Drink water; if it stays brown, or you have muscle pain and weakness after training, get medical advice today.']);
          if (+e.colour === 5 || +e.colour === 6) out.push(['muted', 'Dark urine usually means you need more water.']);
          return out;
        } },
      learn: [
        ['What your kidneys do', 'They filter waste and extra water from the blood, balance salt, potassium and acid, help set blood pressure, make the hormone that tells bone marrow to build red cells, and activate vitamin D.'],
        ['eGFR and albumin', 'eGFR estimates filtering power: 90 or above is normal, and under 60 for 3 months or more means chronic kidney disease. Urine albumin (ACR) above 30 mg/g is an early sign of kidney damage, often before eGFR falls (KDIGO).'],
        ['Hydration', 'Needs vary with body size, heat and exercise; pale yellow urine is a good everyday guide. Drinking several litres within a few hours can be dangerous.'],
        ['Kidney stones', 'More water, less salt and not too much animal protein lower the risk. Don’t cut calcium from food: it binds oxalate in the gut.'],
        ['Bladder and pelvic floor', 'Leaking when you cough, laugh or exercise is common and treatable with pelvic floor training. Waking more than once a night to pee, or a weak flow, is worth mentioning to your doctor.']
      ],
      sources: [['National Kidney Foundation', 'https://www.kidney.org/'], ['KDIGO: CKD evaluation and management', 'https://kdigo.org/guidelines/ckd-evaluation-and-management/'], ['NHS: Urinary tract infections', 'https://www.nhs.uk/conditions/urinary-tract-infections-utis/']],
      help: { urgent: ['No urine for 12 hours or more', 'Severe pain in the side, back or groin that comes in waves, with vomiting or fever', 'Confusion, fast breathing or feeling very unwell with a urinary infection'],
        soon: ['Blood in your urine, even once', 'Pain when peeing with fever or back pain (see a doctor the same day)', 'Urine infections that keep coming back', 'Swollen ankles or face, or very foamy urine', 'eGFR under 60, or urine albumin over 30 mg/g'], lines: [] },
      links: ['record', 'fuel', 'heart', 'biology'] },

    oral: { group: 'body', sys: 'digestive', title: 'Teeth and mouth', icon: 'tooth', eyebrow: 'Oral health', hint: 'Check-ups, gums, daily routine',
      sub: 'Dental check-ups, gums and your daily routine, with the signs that need a dentist. The mouth is where digestion starts, and gum health is linked with diabetes and the heart.',
      tools: [],
      track: () => {
        const of = (t) => logs('oral').filter((e) => e.type === t).slice(-1)[0], ck = of('Dental check-up'), cl = of('Cleaning (hygienist)'), bl = of('Bleeding gums');
        const days = new Set(week('oral').filter((e) => Array.isArray(e.routine) && e.routine.includes('Brushed twice')).map((e) => e.d)).size;
        return [['Last dental check-up', ck ? when(ck.d) : null, 'care'], ['Next check-up due', nextOral(), null], ['Last cleaning', cl ? when(cl.d) : null, null], ['Days brushed twice, last 7', days ? `${days} of 7` : null, null], ['Last bleeding gums', bl ? when(bl.d) : null, null]];
      },
      todo: ['Brush for two minutes twice a day with fluoride toothpaste, last thing at night and one other time; spit, don’t rinse', 'Clean between your teeth once a day with floss or interdental brushes', 'Keep sugary food and drinks to mealtimes rather than between them', 'See your dentist as often as they advise'],
      extra: () => { const v = ((read().settings || {}).oral || {}).every || 12; return `<label class="field ar-set" for="ar-or-every"><span>How often does your dentist want to see you? They set this from your own risk.</span><select id="ar-or-every" data-change="ar-set" data-r="oral" data-k="every">${[[3, 'Every 3 months'], [6, 'Every 6 months'], [12, 'Every year'], [18, 'Every 18 months'], [24, 'Every 2 years']].map(([m, l]) => `<option value="${m}"${+v === m ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`; },
      log: { fields: [F.d, { k: 'type', label: 'What happened?', type: 'select', opts: ['Daily routine', 'Dental check-up', 'Cleaning (hygienist)', 'Filling or other treatment', 'Bleeding gums', 'Toothache', 'Sensitive teeth', 'Dry mouth', 'Mouth ulcer', 'Loose tooth', 'Swelling in the face or jaw', 'Knocked-out tooth'] },
        { k: 'routine', label: 'Today I…', type: 'checks', opts: ['Brushed twice', 'Cleaned between teeth', 'Used fluoride toothpaste', 'Kept sugar to mealtimes'] }, F.note],
        sum: (e) => [e.type, list(e, 'routine'), e.note].filter(Boolean).join(' · '),
        flag: (e) => {
          if (e.type === 'Swelling in the face or jaw') return [['bad', 'Swelling that spreads to your eye or neck, or makes it hard to breathe, swallow or open your mouth: call your emergency number or go to an emergency department now. Any other swelling from a tooth needs a dentist today.']];
          if (e.type === 'Knocked-out tooth') return [['bad', 'For an adult tooth: hold it by the crown, not the root, rinse it briefly if it is dirty, and push it back into the socket if you can, or keep it in milk. See a dentist or urgent dental service straight away: the sooner, the better the chance it can be saved. Don’t put a baby tooth back.']];
          if (e.type === 'Mouth ulcer') return [['warn', 'Most mouth ulcers heal within two weeks. One that lasts more than three weeks, or a red or white patch or a lump, needs a dentist or doctor to check it.']];
          if (e.type === 'Bleeding gums') return [['warn', 'Gums that bleed when you brush are usually the first sign of gum disease, which can be reversed at this stage. Keep brushing gently, clean between your teeth every day, and book a check-up if it lasts more than a week or two.']];
          if (e.type === 'Toothache') return [['warn', 'A toothache that lasts more than two days, or comes with a fever or swelling, needs a dentist soon.']];
          if (e.type === 'Loose tooth') return [['warn', 'An adult tooth that becomes loose can mean advanced gum disease or an injury: see a dentist.']];
          if (e.type === 'Dry mouth') return [['muted', 'A dry mouth raises the risk of tooth decay, and many medicines cause it: ask your pharmacist. Sipping water and sugar-free gum can help.']];
          if (e.type === 'Sensitive teeth') return [['muted', 'A toothpaste for sensitive teeth often helps within a few weeks. Sudden sensitivity in one tooth is worth a check.']];
          return [];
        } },
      learn: [
        ['Why the mouth matters', 'Tooth decay and gum disease are among the most common diseases in the world: the WHO estimates that oral diseases affect close to 3.5 billion people. Both are largely preventable.'],
        ['Gum disease', 'It starts as gingivitis: red, swollen gums that bleed when you brush. Removing the plaque reverses it. Left alone it can become periodontitis, which destroys the bone that holds teeth and is a major cause of tooth loss in adults. Smoking is a major cause, and diabetes and gum disease make each other worse.'],
        ['Tooth decay', 'Bacteria in plaque turn sugar into acid that dissolves enamel. How often you have sugar matters as much as how much, so keep sweet food and drinks to mealtimes. Fluoride hardens enamel, and spitting out toothpaste instead of rinsing leaves more of it on your teeth.'],
        ['Dry mouth', 'Saliva protects teeth. Hundreds of medicines can reduce it, as can some conditions and radiotherapy to the head and neck. Tell your dentist about the medicines you take.'],
        ['Mouth cancer', 'Tobacco and alcohol, especially together, are the main causes, and HPV causes many cancers at the back of the throat. An ulcer, a red or white patch or a lump that lasts more than three weeks needs checking. Dentists look for these at check-ups.'],
        ['How often to see a dentist', 'There is no single rule: your dentist sets the interval from your own risk. UK guidance (NICE) gives 3 to 24 months for adults and 3 to 12 months for children.']
      ],
      sources: [['WHO: Oral health fact sheet', 'https://www.who.int/news-room/fact-sheets/detail/oral-health'], ['NIDCR: Gum disease', 'https://www.nidcr.nih.gov/health-info/gum-disease'], ['NIDCR: Tooth decay', 'https://www.nidcr.nih.gov/health-info/tooth-decay'], ['NIDCR: Dry mouth', 'https://www.nidcr.nih.gov/health-info/dry-mouth'], ['NHS: How to keep your teeth clean', 'https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/'], ['NHS: Mouth cancer', 'https://www.nhs.uk/conditions/mouth-cancer/'], ['NHS: Mouth ulcers', 'https://www.nhs.uk/conditions/mouth-ulcers/'], ['NHS: Dental abscess', 'https://www.nhs.uk/conditions/dental-abscess/'], ['NICE CG19: Dental checks, intervals between oral health reviews', 'https://www.nice.org.uk/guidance/cg19']],
      help: { urgent: ['Swelling of the face, eye or neck from a tooth, especially with a fever or trouble breathing, swallowing or opening your mouth', 'A knocked-out adult tooth: see a dentist straight away', 'Bleeding after a tooth was taken out that doesn’t stop with firm pressure'],
        soon: ['Toothache lasting more than two days', 'A mouth ulcer, a red or white patch, or a lump lasting more than three weeks', 'Gums that keep bleeding, or teeth that feel loose', 'A broken tooth or a lost filling'], lines: [] },
      links: ['gut', 'care', 'meds', 'substances'] },

    senses: { group: 'body', sys: 'senses', title: 'Eyes, ears and senses', icon: 'eye', eyebrow: 'Senses', hint: 'Amsler grid, hearing check',
      sub: 'Check your vision and hearing at home to spot change over time, and know when to get them tested properly.',
      tools: [], widgets: ['amsler', 'hearing'],
      track: (s) => {
        const d = read(), am = (d.amsler || []), hr = (d.hear || []).slice(-1)[0], eye = (k) => am.filter((x) => x.eye === k).slice(-1)[0];
        const ex = (t) => logs('senses').filter((e) => e.type === t).slice(-1)[0];
        const amT = eye('L') || eye('R') ? ['L', 'R'].map((k) => { const x = eye(k); return x ? `${k === 'L' ? 'Left' : 'Right'} ${x.ok ? 'clear' : 'changes'}` : null; }).filter(Boolean).join(' · ') : null;
        const C = checkups(s), nx = (k) => { const c = C.find((x) => x.k === k); return c && c.due ? (c.overdue ? `Due now (${whenY(c.due)})` : whenY(c.due)) : null; };
        return [['Amsler grid', amT, null], ['Hearing check', hr ? `${when(atDay(hr.at))}${hr.note ? ` · ${hr.note}` : ''}` : null, null], ['Last eye exam', ex('Eye exam') ? when(ex('Eye exam').d) : null, 'care'], ['Next eye exam due', nx('eye'), 'care'], ['Last hearing test', ex('Hearing test') ? when(ex('Hearing test').d) : null, 'care'], ['Next hearing test due', nx('hear'), 'care'], ['Balance', 'See Function tests', 'function']];
      },
      extra: (s) => { const S = (read().settings || {}).senses || {}, C = checkups(s), why = (k) => esc((C.find((x) => x.k === k) || {}).why || ''), sel = (id, k, cur, opts) => `<select id="${id}" data-change="ar-set" data-r="senses" data-k="${k}">${opts.map(([m, l]) => `<option value="${m}"${String(cur || '') === String(m) ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
        return `<label class="field ar-set" for="ar-se-eye"><span>How often should you have an eye exam? Now: ${why('eye')}.</span>${sel('ar-se-eye', 'eyeEvery', S.eyeEvery, [['', 'As Myo suggests for my age'], [12, 'Every year'], [24, 'Every 2 years'], [36, 'Every 3 years']])}</label>
          <label class="field ar-set" for="ar-se-hear"><span>How often should you have a hearing test? Now: ${why('hear')}.</span>${sel('ar-se-hear', 'hearEvery', S.hearEvery, [['', 'As Myo suggests for my age'], [12, 'Every year'], [36, 'Every 3 years'], [120, 'Every 10 years']])}</label>
          <p class="fine">Due dates show in Care and calendar. Log each exam below with the date you had it.</p>`; },
      todo: ['At screens, every 20 minutes look at something 20 feet away for 20 seconds', 'Keep headphones under about 60% volume, and wear ear protection at loud events', 'Book an eye exam every 1–2 years, or as your eye doctor advises'],
      log: { fields: [F.d, { k: 'type', label: 'What happened?', type: 'select', opts: ['Eye exam', 'Hearing test', 'Eye strain or dry eyes', 'Ringing in the ears', 'Change in smell or taste', 'Dizziness or vertigo', 'Sudden change in vision', 'Sudden hearing loss'] }, F.note],
        sum: (e) => [e.type, e.note].filter(Boolean).join(' · '),
        flag: (e) => {
          if (e.type === 'Sudden change in vision') return [['bad', 'Sudden loss or change of vision, a curtain or shadow over your sight, or new double vision: call your emergency number or go to an emergency department now.']];
          if (e.type === 'Sudden hearing loss') return [['bad', 'Sudden hearing loss, especially in one ear, needs a doctor today: treatment works best when it starts early.']];
          if (e.type === 'Dizziness or vertigo') return [['warn', 'If dizziness came on suddenly with weakness, numbness, slurred speech or a severe headache, call your emergency number. If it keeps coming back, see your doctor.']];
          if (e.type === 'Ringing in the ears') return [['muted', 'Ringing in one ear only, or with hearing loss, is worth a hearing test.']];
          return [];
        } },
      learn: [
        ['Vision', 'Much of the sight lost to macular degeneration, glaucoma and diabetes can be prevented or slowed when found early. Glaucoma has no early symptoms: only an eye exam finds it. People with diabetes need a dilated eye exam every year, or as advised.'],
        ['The Amsler grid', 'A grid that shows changes in central vision. Check each eye on its own at reading distance, with reading glasses if you use them. New wavy, blurred or missing lines need an eye doctor within a day or two.'],
        ['Hearing', 'Noise damage to hearing is permanent and preventable. Untreated hearing loss in midlife is one of the largest changeable risk factors for dementia (Lancet Commission, 2024), and hearing aids, when needed, help.'],
        ['Smell and taste', 'Smell fades with age and after viral infections. A loss that doesn’t recover is worth mentioning to your doctor.'],
        ['Balance', 'Balance relies on the inner ear, the eyes and sensors in muscles and joints. Standing on one leg is a simple test you can track on the Function page.']
      ],
      sources: [['American Academy of Ophthalmology: the Amsler grid', 'https://www.aao.org/eye-health/tips-prevention/facts-about-amsler-grid-daily-vision-test'], ['NIDCD: Sudden deafness', 'https://www.nidcd.nih.gov/health/sudden-deafness'], ['NIDCD: Noise-induced hearing loss', 'https://www.nidcd.nih.gov/health/noise-induced-hearing-loss'], ['Lancet Commission on dementia prevention, 2024 report', 'https://doi.org/10.1016/S0140-6736(24)01296-0']],
      help: { urgent: ['Sudden loss of vision, a curtain or shadow over your sight, or new flashes with many new floaters', 'Sudden double vision, a drooping face, slurred speech or weakness: possible stroke, call now', 'A painful red eye with blurred vision, headache or vomiting'],
        soon: ['Sudden hearing loss in one ear: see a doctor the same day', 'New wavy, blurred or missing lines on the Amsler grid', 'Ringing in one ear only, or with hearing loss', 'Dizziness that keeps coming back', 'Loss of smell or taste that lasts more than a few weeks'], lines: [] },
      links: ['function', 'atlas', 'care', 'env'] },

    sexual: { group: 'body', sys: 'repro', title: 'Sexual and reproductive health', icon: 'sexual', eyebrow: 'Reproductive system', hint: 'Testing, vaccines, contraception',
      sub: 'Testing, vaccines, contraception and sexual well-being, for every body and every relationship. What you record here stays on this device.',
      tools: [],
      track: (s) => {
        const of = (t) => logs('sexual').filter((e) => e.type === t).slice(-1)[0], sti = of('STI test'), hiv = of('HIV test'), cx = of('Cervical screening'), hpv = logs('sexual').filter((e) => e.type === 'HPV vaccine dose').length;
        const days = Object.keys((s.cycle && s.cycle.days) || {}).length;
        return [['Last STI test', sti ? when(sti.d) : null, null], ['Next test due', nextDue(), null], ['Last HIV test', hiv ? when(hiv.d) : null, null], ['HPV vaccine doses logged', hpv ? `${hpv}` : null, null], ['Cervical screening (if you have a cervix)', cx ? when(cx.d) : null, 'cancer'], ['Cycle days logged', days ? `${days}` : null, 'cycle']];
      },
      todo: ['Agree on testing with new partners, and use condoms to lower STI risk', 'Ask about the HPV vaccine if you’re 26 or under, or 27–45 if your clinician advises', 'If you have a cervix, keep cervical screening up to date'],
      extra: () => { const v = ((read().settings || {}).sexual || {}).every || 12; return `<label class="field ar-set" for="ar-sx-every"><span>How often should you test? Your clinician can advise.</span><select id="ar-sx-every" data-change="ar-set" data-r="sexual" data-k="every">${[[12, 'Every year'], [6, 'Every 6 months'], [3, 'Every 3 months (for example on PrEP)']].map(([m, l]) => `<option value="${m}"${+v === m ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`; },
      log: { fields: [F.d, { k: 'type', label: 'What was it?', type: 'select', opts: ['STI test', 'HIV test', 'Cervical screening', 'HPV vaccine dose', 'Contraception or PrEP review', 'Symptom or concern'] }, { k: 'res', label: 'Result', type: 'select', opts: ['Not applicable', 'Negative or normal', 'Waiting for result', 'Positive or abnormal'] }, F.note],
        sum: (e) => [e.type, e.res && e.res !== 'Not applicable' ? e.res : ''].filter(Boolean).join(' · '),
        flag: (e) => {
          const out = [];
          if (e.type === 'Symptom or concern') out.push(['warn', 'See a sexual health clinic or your doctor: most symptoms have simple, effective treatment, and testing is confidential.']);
          if (e.res === 'Positive or abnormal') out.push(['warn', 'Follow your clinic’s advice and finish any treatment. Recent partners should be tested; many clinics can tell them anonymously.']);
          return out;
        } },
      learn: [
        ['Who should test, and how often', 'The CDC recommends that everyone aged 13 to 64 has an HIV test at least once; that sexually active people with a cervix under 25 test for chlamydia and gonorrhoea every year; and that men who have sex with men test at least yearly, or every 3 to 6 months with more risk. Test between new partners.'],
        ['HPV vaccine', 'Recommended at 11–12, with catch-up to age 26; adults 27 to 45 can decide with their clinician (CDC). It prevents most cancers of the cervix, anus and throat caused by HPV.'],
        ['Cervical screening', 'If you have a cervix: from 21 to 29 a Pap test every 3 years; from 30 to 65 an HPV test every 5 years, or a Pap test every 3 years (USPSTF, 2018).'],
        ['PrEP and PEP', 'PrEP is medicine that prevents HIV. PEP, started within 72 hours of a possible exposure, can stop HIV taking hold. Both need a clinician; Myo only reminds you of tests and reviews.'],
        ['Contraception', 'Options range from condoms to pills, rings, implants and IUDs; the long-acting methods are the most effective. A clinician can help you choose. Emergency contraception works best the sooner it’s used.'],
        ['Sexual function', 'Changes in desire or arousal, erection problems or pain during sex are common and usually treatable. Erection problems can be an early sign of heart or blood vessel disease, so they’re worth raising with your doctor.'],
        ['Consent and safety', 'Sex should always be freely agreed, by everyone, every time. If you’ve been hurt or pressured, the RAINN hotline is free and confidential: 800-656-4673.']
      ],
      sources: [['CDC: STI screening recommendations', 'https://www.cdc.gov/std/treatment-guidelines/screening-recommendations.htm'], ['CDC: HPV vaccine recommendations', 'https://www.cdc.gov/hpv/hcp/vaccination-considerations/index.html'], ['USPSTF: cervical cancer screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/cervical-cancer-screening'], ['CDC: PrEP', 'https://www.cdc.gov/hiv/prevention/prep.html']],
      help: { urgent: ['A possible HIV exposure: PEP must start within 72 hours, so go to an emergency department or sexual health clinic now', 'Severe pelvic or belly pain, especially with a missed period, or very heavy bleeding', 'If you’ve been sexually assaulted: emergency care can treat injuries, help prevent HIV and pregnancy, and collect evidence if you choose'],
        soon: ['Unusual discharge, sores, lumps, itching or pain', 'Pain during sex, or bleeding after sex or between periods', 'Erection problems that last, or a change in desire that bothers you', 'Trying to conceive for 12 months (6 months if 35 or older) without success'],
        lines: [['RAINN sexual assault hotline', '<a href="tel:18006564673">800-656-4673</a>: free and confidential, 24/7.'], ['Find free and low-cost testing (US)', '<a href="https://gettested.cdc.gov" target="_blank" rel="noopener">gettested.cdc.gov</a>']] },
      links: ['cycle', 'pregnancy', 'record', 'cancer'] },

    social: { group: 'life', life: ['people', 'purpose', 'play'], title: 'Connection and meaning', icon: 'people', eyebrow: 'Relationships, play and purpose', hint: 'Loneliness, well-being, time with people',
      sub: 'People, time in nature, play and the things that make life feel worthwhile. They shape health as much as food and exercise.',
      tools: ['lonely', 'ons4'],
      track: (s) => {
        const w = week('social'), ppl = w.filter((e) => /people|Call/.test(e.kind || '')), nat = w.filter((e) => e.kind === 'Time in nature'), mean = w.filter((e) => /meaningful|Volunteer|Faith/.test(e.kind || '')), o = lastCheck('ons4');
        return [['Loneliness', ckTxt('lonely', s), null], ['Life satisfaction', o ? `${o.answers[0]}/10 · ${when(atDay(o.at))}` : null, null], ['Feels worthwhile', o ? `${o.answers[1]}/10` : null, null], ['Time with people this week', ppl.length ? `${sum(ppl, 'mins')} min` : null, null], ['Time in nature this week', nat.length ? `${sum(nat, 'mins')} of 120 min` : null, 'env'], ['Meaningful moments this week', mean.length ? `${mean.length}` : null, null]];
      },
      todo: ['Have one unhurried conversation with someone you care about', 'Spend 120 minutes in nature over the week, in any number of visits', 'Do one thing for someone else: helping lifts the helper too'],
      log: { fields: [F.d, { k: 'kind', label: 'What did you do?', type: 'select', opts: ['Time with people in person', 'Call or video with someone', 'Time in nature', 'Play, a hobby or something creative', 'Volunteering or helping someone', 'Faith, spiritual practice or reflection', 'Something meaningful or a goal step'] }, { k: 'mins', label: 'Minutes', type: 'number', min: 0, max: 1440, step: 5 }, F.note],
        sum: (e) => [e.kind, e.mins ? `${e.mins} min` : ''].filter(Boolean).join(' · '), flag: () => [] },
      learn: [
        ['Connection is health', 'Social connection lowers the risk of heart disease, stroke, dementia, depression and early death. Lacking it raises the risk of early death about as much as smoking up to 15 cigarettes a day (US Surgeon General’s advisory, 2023).'],
        ['Nature', 'People who spent at least 120 minutes a week in nature reported better health and well-being than those who spent none, however they split the time (White et al., Scientific Reports 2019).'],
        ['Play and rest', 'Hobbies, games, music and making things lower stress and keep the brain learning. Rest isn’t laziness: it’s when body and mind recover.'],
        ['Purpose', 'A strong sense of purpose is linked with longer life in large studies (Alimujiang et al., JAMA Network Open 2019). Purpose can come from work, family, faith, creativity or helping others.'],
        ['Faith and spirituality', 'For many people a faith or spiritual practice brings community, meaning and calm. Myo respects every belief, and none.'],
        ['Building connection', 'Small, regular contact beats rare big events: a weekly call, a class, a team, a club or a faith group. Saying yes to invitations, and making them, both count.']
      ],
      sources: [['US Surgeon General: Our Epidemic of Loneliness and Isolation (2023)', 'https://www.hhs.gov/sites/default/files/surgeon-general-social-connection-advisory.pdf'], ['White et al. 2019, Scientific Reports', 'https://www.nature.com/articles/s41598-019-44097-3'], ['Alimujiang et al. 2019, JAMA Network Open', 'https://doi.org/10.1001/jamanetworkopen.2019.4270'], ['ONS: personal well-being', 'https://www.ons.gov.uk/peoplepopulationandcommunity/wellbeing']],
      help: { urgent: ['If you feel hopeless or think about ending your life, call or text 988 now'],
        soon: ['Feeling lonely most of the time for weeks', 'Low mood or anxiety lasting more than two weeks: take a check on the Mind page', 'Feeling unsafe in a relationship'],
        lines: [['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['National Domestic Violence Hotline', '<a href="tel:18007997233">1-800-799-7233</a>, or text START to 88788.'], ['211', 'Call <a href="tel:211">211</a> for local groups, support and services (US).']] },
      links: ['mind', 'life', 'journal', 'optimize', 'env'] },

    substances: { group: 'life', life: ['subst'], title: 'Alcohol, nicotine and other substances', icon: 'glass', eyebrow: 'Substances', hint: 'AUDIT-C, drinks, nicotine, caffeine',
      sub: 'Honest tracking of alcohol, nicotine, cannabis and caffeine, with free checks and help to cut down. No judgement, and it stays on this device.',
      tools: ['auditc', 'hsi'],
      track: (s) => {
        const w = week('substances'), dry = w.filter((e) => +e.drinks === 0).length, L = lastLog('substances'), alc = extr(s, 'alcohol');
        return [['Alcohol check (AUDIT-C)', ckTxt('auditc', s), null], ['Drinks this week', w.length ? `${sum(w, 'drinks')}` : null, null], ['Alcohol-free days logged this week', w.length ? `${dry}` : null, null], ['Nicotine this week', w.some((e) => e.nic != null && e.nic !== '') ? `${sum(w, 'nic')}` : null, null], ['Caffeine on last log', L && L.caf ? `${L.caf} mg` : null, null], ['Health record: drinks a week', alc != null && alc !== '' ? `${alc}` : null, 'record']];
      },
      todo: ['Have at least two alcohol-free days a week', 'Keep caffeine to 400 mg a day or less, and none in the 8 hours before bed', 'If you smoke or vape, set a quit date and get support: it doubles your chances'],
      log: { fields: [F.d, { k: 'drinks', label: 'Standard drinks', type: 'number', min: 0, max: 60, step: 0.5 }, { k: 'nic', label: 'Cigarettes or vape sessions', type: 'number', min: 0, max: 200, step: 1 }, { k: 'can', label: 'Cannabis uses', type: 'number', min: 0, max: 50, step: 1 }, { k: 'caf', label: 'Caffeine (mg)', type: 'number', min: 0, max: 2000, step: 10 }, F.note],
        sum: (e) => [e.drinks != null && e.drinks !== '' ? `${e.drinks} drink${+e.drinks === 1 ? '' : 's'}` : '', e.nic ? `nicotine ${e.nic}` : '', e.can ? `cannabis ${e.can}` : '', e.caf ? `${e.caf} mg caffeine` : ''].filter(Boolean).join(' · ') || 'Nothing logged',
        flag: (e) => {
          const out = [];
          if (+e.drinks >= 5) out.push(['warn', 'Five or more drinks in a day counts as binge drinking (four or more for many people). It raises the risk of injury and heart rhythm problems, and hurts sleep for days.']);
          if (+e.caf > 400) out.push(['warn', 'More than 400 mg of caffeine a day can cause a racing heart, anxiety and poor sleep.']);
          return out;
        } },
      learn: [
        ['What is a standard drink?', 'In the US it is 14 g of pure alcohol: about 12 oz of 5% beer, 5 oz of 12% wine, or 1.5 oz of 40% spirits. Many pours are bigger: a pint of strong beer can be two.'],
        ['Alcohol and your body', 'Alcohol cuts deep and REM sleep, lowers heart rate variability, raises blood pressure and causes at least seven types of cancer. Less is better; the WHO says no level of drinking is safe for health (2023).'],
        ['Stopping smoking', 'Within weeks circulation and breathing improve; within 1–2 years the risk of a heart attack drops sharply; after about 10 years the risk of lung cancer is about half that of someone who still smokes (CDC). Counselling plus medicine works best: ask a pharmacist or doctor.'],
        ['Vaping', 'Vapes contain nicotine, which is addictive, and aren’t risk-free. For adults who smoke, switching completely is less harmful than smoking, but quitting both is best.'],
        ['Cannabis', 'Cannabis can worsen sleep quality over time and impairs driving for hours. Frequent use is linked with dependence, and in young people with mental health problems. Products today are much stronger than in the past.'],
        ['Caffeine', 'Up to 400 mg a day, about four cups of brewed coffee, isn’t linked with harm for most healthy adults (FDA). During pregnancy the usual advice is 200 mg or less.'],
        ['If you drink heavily every day', 'Stopping suddenly can cause dangerous withdrawal, including seizures. Talk to a doctor first: medical help makes stopping safe.']
      ],
      sources: [['NIAAA: What is a standard drink?', 'https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink'], ['WHO Europe: no level of alcohol consumption is safe (2023)', 'https://www.who.int/europe/news/item/04-01-2023-no-level-of-alcohol-consumption-is-safe-for-our-health'], ['CDC: benefits of quitting', 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html'], ['FDA: how much caffeine is too much?', 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'], ['smokefree.gov', 'https://smokefree.gov/']],
      help: { urgent: ['Signs of an overdose: very slow or no breathing, blue lips, can’t be woken. Call your emergency number, and give naloxone if you have it (see Emergency)', 'Shaking, confusion, seeing things or a seizure after stopping drinking'],
        soon: ['Drinking or using more than you mean to, or not being able to cut down', 'Needing a drink or drug to start the day or to cope', 'Using while pregnant or trying to conceive'],
        lines: [['SAMHSA National Helpline', '<a href="tel:18006624357">1-800-662-4357</a>: free, confidential treatment referral, 24/7.'], ['Quitline', '<a href="tel:18007848669">1-800-QUIT-NOW</a> (1-800-784-8669): free help to stop smoking or vaping.'], ['Find treatment', '<a href="https://findtreatment.gov" target="_blank" rel="noopener">findtreatment.gov</a> lists licensed treatment near you.']] },
      links: ['record', 'sleep', 'heart', 'emergency', 'mind'] },

    work: { group: 'life', life: ['work', 'money'], title: 'Work and money', icon: 'work', eyebrow: 'Livelihood', hint: 'Burnout, hours, money stress',
      sub: 'Burnout, hours, money stress and the cost of care: what you do all day, and how you pay for life, shape your health.',
      tools: ['burnout', 'money'],
      track: (s) => {
        const L = lastLog('work');
        return [['Burnout', ckTxt('burnout', s), null], ['Hours worked (last log)', L && L.hours != null && L.hours !== '' ? `${L.hours} h · ${when(L.d)}` : null, null], ['Work stress (last log)', L && L.stress ? `${L.stress} of 5` : null, null], ['Money stress check', ckTxt('money', s), null], ['Money stress (last log)', L && L.money ? `${L.money} of 5` : null, null], ['Night shifts', extr(s, 'shift') || null, 'record']];
      },
      todo: ['Take real breaks: a short walk or time outside, away from screens', 'Stand up and move for a few minutes every 30–60 minutes of sitting', 'Know your health costs: check what your plan covers before you need it'],
      log: { fields: [F.d, { k: 'hours', label: 'Hours worked this week', type: 'number', min: 0, max: 120, step: 1 }, { k: 'breaks', label: 'Days with a proper break', type: 'number', min: 0, max: 7, step: 1 }, { k: 'stress', label: 'Work stress', type: 'scale', lo: 'calm', hi: 'overwhelmed' }, { k: 'money', label: 'Money stress', type: 'scale', lo: 'none', hi: 'severe' }, F.note],
        sum: (e) => [e.hours != null && e.hours !== '' ? `${e.hours} h` : '', e.stress ? `work stress ${e.stress}/5` : '', e.money ? `money stress ${e.money}/5` : ''].filter(Boolean).join(' · ') || 'Logged',
        flag: (e) => {
          const out = [];
          if (+e.hours >= 55) out.push(['warn', 'Working 55 or more hours a week is linked with a higher risk of stroke and heart disease (WHO and ILO, 2021). Protect sleep and look at what can change.']);
          if (+e.stress >= 4 && +e.money >= 4) out.push(['warn', 'Work and money stress are both high. Take the burnout and money checks, and see Get help.']);
          return out;
        } },
      learn: [
        ['Burnout', 'The WHO describes burnout as exhaustion, distance from or cynicism about your job, and feeling less effective, caused by long-term workplace stress that hasn’t been managed. It’s about the job, not a personal weakness: change the load, not only the coping.'],
        ['Long hours', 'Working 55 hours or more a week was linked with an estimated 35% higher risk of stroke and 17% higher risk of dying from heart disease, compared with 35–40 hours (WHO and ILO, 2021).'],
        ['Sitting and screens', 'Long, unbroken sitting raises blood sugar and stiffens the body. Break it up, set your screen at eye level, and use the 20-20-20 rule for your eyes.'],
        ['Shift and night work', 'Night shifts disturb the body clock. Keep a steady sleep window on work days, make daytime sleep dark and cool, and plan meals ahead. The Sleep page can study your sleep across shifts.'],
        ['Money and health', 'Money stress is linked with worse sleep, mood and blood pressure, and with skipped care. Small steps help: a buffer for surprises, automatic saving, and knowing what you can claim.'],
        ['Paying for care', 'Ask for prices and generic options, check whether a test is covered before it’s done, and use HSA or FSA money if you have it. US hospitals must publish prices for common services.']
      ],
      sources: [['WHO: burn-out, an occupational phenomenon', 'https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases'], ['WHO and ILO: long working hours (2021)', 'https://www.who.int/news/item/17-05-2021-long-working-hours-increasing-deaths-from-heart-disease-and-stroke-who-ilo'], ['CFPB: financial well-being tools', 'https://www.consumerfinance.gov/consumer-tools/financial-well-being/'], ['NFCC: nonprofit credit counselling', 'https://www.nfcc.org/']],
      help: { urgent: ['If work or money stress leaves you feeling hopeless or unsafe, call or text 988 now'],
        soon: ['Exhaustion, dread or cynicism about work most days for weeks', 'Skipping medicines, care or food because of cost: tell your clinician', 'Debt you can’t see a way through'],
        lines: [['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['211', 'Call <a href="tel:211">211</a> for local help with bills, food, housing and work (US).'], ['Employee assistance programme', 'Many employers offer free, confidential counselling: ask HR or check your benefits.'], ['NFCC', '<a href="https://www.nfcc.org" target="_blank" rel="noopener">nfcc.org</a>: free or low-cost nonprofit credit counselling.']] },
      links: ['learn', 'sleep', 'mind', 'life', 'record'] },

    family: { group: 'life', life: ['family'], title: 'Family and caregiving', icon: 'family', eyebrow: 'Family', hint: 'Caregiving strain, family history',
      sub: 'Caring for children, parents, a partner or anyone else, while keeping your own health on track.',
      tools: ['carer'],
      track: (s) => {
        const L = lastLog('family'), fam = ((s.record && s.record.hist && s.record.hist.family) || []).length;
        return [['Caregiving strain', ckTxt('carer', s), null], ['Hours of care (last log)', L && L.hours != null && L.hours !== '' ? `${L.hours} h · ${when(L.d)}` : null, null], ['Time for yourself (last log)', L && L.me != null && L.me !== '' ? `${L.me} h` : null, null], ['Family health history', fam ? `${fam} entr${fam === 1 ? 'y' : 'ies'}` : null, 'record'], ['Planning ahead', 'See the Atlas end-of-life guide', 'atlas']];
      },
      todo: ['Write down your family health history: it can change when your screening starts', 'Ask for one specific kind of help this week', 'Keep your own appointments: carers often put them off'],
      log: { fields: [F.d, { k: 'who', label: 'Who are you caring for?', type: 'select', opts: ['A child', 'A parent or older relative', 'A partner', 'Someone with a disability or illness', 'Several people'] }, { k: 'hours', label: 'Hours of care this week', type: 'number', min: 0, max: 168, step: 1 }, { k: 'me', label: 'Hours for yourself this week', type: 'number', min: 0, max: 168, step: 1 }, { k: 'strain', label: 'How heavy did it feel?', type: 'scale', lo: 'light', hi: 'too much' }, F.note],
        sum: (e) => [e.who, e.hours != null && e.hours !== '' ? `${e.hours} h care` : '', e.me != null && e.me !== '' ? `${e.me} h for you` : '', e.strain ? `strain ${e.strain}/5` : ''].filter(Boolean).join(' · '),
        flag: (e) => (+e.hours >= 20 && +e.strain >= 4 ? [['warn', 'You’re giving a lot of care. Look into respite, share tasks where you can, and book your own check-up.']] : []) },
      learn: [
        ['Carers need care too', 'Family carers have higher rates of stress, depression and missed health care. Regular breaks (respite), practical help and support groups make caring easier to keep up.'],
        ['Family health history', 'Heart disease, some cancers, diabetes and other conditions run in families and can change when screening should start. Record your parents’, siblings’ and grandparents’ conditions and ages in your Health record.'],
        ['Parenting', 'Children learn health habits by watching: shared meals, active play, screen-free bedtimes and talking about feelings. Your own sleep and stress matter to them too.'],
        ['Ageing parents', 'Talk early about wishes for care, money and medical decisions. Falls, medicines and loneliness are common risks worth checking together.'],
        ['Planning ahead', 'An advance directive and a healthcare proxy make sure wishes are known. The Atlas has an end-of-life guide.'],
        ['Whose data is this?', 'Myo is for your own health. Please don’t enter other people’s medical details here; a child’s health belongs with their own care team.']
      ],
      sources: [['Eldercare Locator (US Administration for Community Living)', 'https://eldercare.acl.gov/'], ['Family Caregiver Alliance', 'https://www.caregiver.org/'], ['CDC: family health history', 'https://www.cdc.gov/family-health-history/about/index.html'], ['ARCH National Respite Network', 'https://archrespite.org/']],
      help: { urgent: ['If someone you care for is in danger, or you fear you might hurt them or yourself, call your emergency number or 988'],
        soon: ['Caring is affecting your sleep, health or work most weeks', 'You’re worried about a child’s or parent’s safety, memory or mood: talk to their doctor'],
        lines: [['Eldercare Locator', '<a href="tel:18006771116">1-800-677-1116</a>: local services for older adults and carers (US).'], ['988 Suicide & Crisis Lifeline', 'Call or text <a href="tel:988">988</a>, 24/7.'], ['Childhelp National Child Abuse Hotline', '<a href="tel:18004224453">1-800-422-4453</a>, 24/7.']] },
      links: ['record', 'atlas', 'care', 'mind'] }
  };

  function nextOral() {
    const L = logs('oral').filter((e) => e.type === 'Dental check-up').slice(-1)[0];
    if (!L) return null;
    const every = +(((read().settings || {}).oral || {}).every) || 12, due = new Date(L.d + 'T12:00:00'); due.setMonth(due.getMonth() + every);
    const k = dayKey(due); return k <= today() ? `Due now (${whenY(k)})` : whenY(k);
  }
  function nextDue() {
    const xs = logs('sexual').filter((e) => e.type === 'STI test' || e.type === 'HIV test'), L = xs.slice(-1)[0];
    if (!L) return null;
    const every = +(((read().settings || {}).sexual || {}).every) || 12, due = new Date(L.d + 'T12:00:00'); due.setMonth(due.getMonth() + every);
    const k = dayKey(due); return k <= today() ? `Due now (${when(k)})` : when(k);
  }

  /* ── check-up reminders for Care and calendar: dental, eye and hearing ──
     Intervals: dental as the member's dentist sets (NICE CG19: 3 to 24 months; 12 until set); eye exams every 2 years
     from 18 to 64 and yearly from 65 (American Optometric Association), yearly with diabetes (American Diabetes
     Association); hearing screening about every 10 years to 50, then every 3 years (ASHA). The USPSTF finds too little
     evidence for routine hearing screening without symptoms, so that one is labelled a suggestion. A home hearing check
     that found a change makes a hearing test due now. Worked out on the device; nothing here is sent to Myo AI. */
  const plusMonths = (d, m) => { const x = new Date(`${d}T12:00:00`); x.setMonth(x.getMonth() + m); return dayKey(x); };
  const hasDiabetes = (s) => ((((s && s.record) || {}).hist || {}).conditions || []).some((c) => c && /diabetes/i.test(c.name || '') && !/pre-?diabetes/i.test(c.name || '') && c.status !== 'resolved');
  const span = (m) => (m === 12 ? 'every year' : m % 12 === 0 ? `every ${m / 12} years` : `every ${m} months`);
  const EXAMS = [['dental', 'Dental check-up', 'oral', 'Dental check-up', /dent|teeth|tooth|hygien|oral/i], ['eye', 'Eye exam', 'senses', 'Eye exam', /eye|optom|ophthalm|vision|optician/i], ['hear', 'Hearing test', 'senses', 'Hearing test', /hear|audiol|ear\b/i]];
  function examEvery(s, k) {
    const set = read().settings || {}, age = +(s && s.profile && s.profile.age) || 0;
    if (k === 'dental') { const v = +((set.oral || {}).every); return v ? { m: v, why: `${span(v)}, as you set` } : { m: 12, why: 'every year until you set your dentist’s interval' }; }
    if (k === 'eye') { const v = +((set.senses || {}).eyeEvery); if (v) return { m: v, why: `${span(v)}, as you set` }; if (hasDiabetes(s)) return { m: 12, why: 'every year with diabetes' }; return age >= 65 ? { m: 12, why: 'every year from 65' } : { m: 24, why: 'every 2 years for adults under 65' }; }
    const v = +((set.senses || {}).hearEvery); if (v) return { m: v, why: `${span(v)}, as you set` };
    return age >= 50 ? { m: 36, why: 'every 3 years from 50' } : { m: 120, why: 'about every 10 years before 50' };
  }
  function checkups(s) {
    const t = today(), D = read();
    return EXAMS.map(([k, label, r, type, match]) => {
      const last = logs(r).filter((e) => e.type === type).slice(-1)[0] || null, E = examEvery(s, k);
      let due = last ? plusMonths(last.d, E.m) : null, flag = null;
      if (k === 'hear') { const h = (D.hear || []).slice(-1)[0], hd = h && h.at ? atDay(h.at) : null; if (hd && /differ|Softer/.test(h.note || '') && (!last || last.d < hd)) { due = t; flag = 'Your last home hearing check found a change'; } }
      return { k, label, area: r, type, match, last: last ? last.d : null, every: E.m, why: E.why, due, overdue: !!due && due <= t, flag };
    });
  }
  function calendar(s) { const t = today(); return checkups(s).filter((c) => c.due).map((c) => ({ d: c.due < t ? t : c.due, title: c.due < t ? `${c.label} overdue (was due ${whenY(c.due)})` : (c.flag ? `${c.label}: ${c.flag.toLowerCase()}` : `${c.label} due`), cat: 'Check-up', area: c.area, k: c.k })); }
  function markExam(k, d) {
    const x = EXAMS.find((e) => e[0] === k); if (!x) return false;
    const dd = /^\d{4}-\d{2}-\d{2}$/.test(d || '') && d <= today() ? d : today(), D = read(); D.logs = D.logs || {};
    (D.logs[x[2]] = D.logs[x[2]] || []).push({ id: uid(), at: new Date().toISOString(), d: dd, type: x[3], note: 'Marked done in Care' });
    D.logs[x[2]].sort((p, q) => (p.d < q.d ? -1 : p.d > q.d ? 1 : p.at < q.at ? -1 : 1)); D.logs[x[2]] = D.logs[x[2]].slice(-500); write(D); return true;
  }

  /* ── page state ── */
  const A = { tab: {}, tool: null, ans: {}, result: null, flash: {}, hear: null };

  const isData = (v) => v != null && !/^See /.test(String(v));   // 'See …' rows point to another page; they aren't your data
  function trackCount(r, s) { const rows = AREAS[r].track(s); return { have: rows.filter((x) => isData(x[1])).length, total: rows.length, rows }; }
  function status(r, s) {
    const a = AREAS[r]; if (!a) return null;
    const cks = a.tools.map(lastCheck).filter(Boolean).sort((x, y) => (x.at < y.at ? -1 : 1)), ck = cks.slice(-1)[0], L = lastLog(r);
    if (ck) { const b = bandOf(ck, s); return [TOOLS[ck.tool].kind === 'ons' ? b[0] : `${TOOLS[ck.tool].name}: ${b[0]}`, b[1]]; }
    if (L) return [`Last log ${when(L.d)}`, 'good'];
    return [a.hint, 'muted'];
  }

  /* ── rendering ── */
  const linkBtn = (n) => (OS.views[n] ? `<a class="btn ghost sm" href="#${n}">${icon(OS.views[n].icon, 14)} ${esc(OS.views[n].title)}</a>` : '');
  const flashBox = (r) => (A.flash[r] || []).map(([st, m]) => `<div class="banner ${st === 'bad' ? 'bad' : st === 'warn' ? 'warn' : ''}" role="${st === 'bad' ? 'alert' : 'status'}">${esc(m)}</div>`).join('');

  function over(r, a, s) {
    const t = trackCount(r, s);
    return `${flashBox(r)}<div class="grid g-2"><section class="card"><div class="card-h"><h2>What Myo tracks</h2><span class="muted small">${t.have} of ${t.total} with your data</span></div>
        <ul class="ar-track">${t.rows.map(([l, v, go]) => `<li><span>${esc(l)}</span>${isData(v) ? `<b>${esc(v)}</b>` : `<span class="muted">${v ? esc(v) : 'Not yet'}</span>`}${go && OS.views[go] ? `<a class="small" href="#${go}">${esc(OS.views[go].title)}</a>` : '<span></span>'}</li>`).join('')}</ul>
        <div class="row">${a.tools.length || a.widgets ? `<button class="btn sm" data-act="ar-tab" data-r="${r}" data-t="check">Take a check</button>` : ''}<button class="btn ghost sm" data-act="ar-tab" data-r="${r}" data-t="log">Add to the log</button></div></section>
      <section class="card"><div class="card-h"><h2>This week</h2></div>
        <ul class="ar-do">${a.todo.map((x) => `<li>${icon('check', 16)}<span>${esc(x)}</span></li>`).join('')}</ul>
        ${a.extra ? a.extra(s) : ''}
        <h3 class="ar-h3">Related in Myo</h3><div class="ar-links">${a.links.map(linkBtn).join('')}${linkBtn('whole')}</div></section></div>
      <section class="card ar-urgent"><div class="card-h"><h2>Get help now if…</h2><button class="btn ghost sm" data-act="ar-tab" data-r="${r}" data-t="help">All signs and helplines</button></div>
        <ul>${a.help.urgent.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  }

  function check(r, a, s) {
    if (A.result && A.result.r === r) {
      const c = A.result.c, T = TOOLS[c.tool], b = bandOf(c, s);
      const lines = T.kind === 'ons' ? `<ul class="ar-track">${T.items.map((it, i) => { const ob = ONS_BAND(c.answers[i], it.rev); return `<li><span>${esc(it.k)}</span><b>${c.answers[i]} / 10</b>${pill(ob[1], ob[0])}</li>`; }).join('')}</ul>` : `<p class="mind-score"><b class="num">${c.score} / ${T.items.reduce((m, it) => m + it.opts.length - 1, 0)}</b> ${pill(b[1], b[0])}</p>`;
      const extra = c.tool === 'money' && c.answers[2] > 0 ? '<p class="small"><b>Cost getting in the way of care?</b> Tell your clinician or pharmacist: there are often cheaper options, generics, sliding-scale clinics or patient assistance programmes.</p>' : '';
      return `<section class="card mind-result" aria-live="polite"><div class="card-h"><h2>${esc(T.name)} result</h2><button class="btn ghost sm" data-act="ar-tool-x">Done</button></div>${lines}
        <p>${esc((T.next && (T.next[b[1]] || T.next.warn)) || '')}</p>${extra}
        <p class="fine">${T.own ? 'This is Myo’s own reflection, not a validated scale. ' : 'This is a screening result, not a diagnosis. '}Your answers stay on this device. ${esc(T.src)}</p></section>`;
    }
    if (A.tool && a.tools.includes(A.tool)) {
      const T = TOOLS[A.tool];
      const q = T.kind === 'ons'
        ? T.items.map((it, i) => `<fieldset><legend>${i + 1}. ${esc(it.q)}</legend><div class="ar-11">${Array.from({ length: 11 }, (_, v) => `<label><input type="radio" name="q${i}" value="${v}" required> ${v}</label>`).join('')}</div><span class="small muted">0 not at all → 10 completely</span></fieldset>`).join('')
        : T.items.map((it, i) => `<fieldset><legend>${T.items.length > 1 ? `${i + 1}. ` : ''}${esc(it.q)}</legend><div class="mind-ans">${it.opts.map((o, v) => `<label><input type="radio" name="q${i}" value="${v}" required> ${esc(o)}</label>`).join('')}</div></fieldset>`).join('');
      return `<section class="card"><div class="card-h"><h2>${esc(T.name)}: ${esc(T.about)}</h2><button class="btn ghost sm" data-act="ar-tool-x">Cancel</button></div>
        <form data-submit="ar-submit" data-r="${r}" class="mind-q">${T.intro ? `<p class="small">${esc(T.intro)}</p>` : ''}${q}<div class="row"><button class="btn">See my result</button></div></form></section>`;
    }
    const hist = (read().checks || []).filter((c) => a.tools.includes(c.tool)).slice(-8).reverse();
    return `${a.tools.length ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Check-ins</h2><span class="muted small">About a minute each</span></div>
        <ul class="mind-tools">${a.tools.map((k) => `<li><span><b>${esc(TOOLS[k].name)}</b><span class="muted small block">${esc(TOOLS[k].about)} · ${TOOLS[k].items.length} question${TOOLS[k].items.length > 1 ? 's' : ''}</span></span><button class="btn sm" data-act="ar-tool" data-r="${r}" data-k="${k}">Start</button></li>`).join('')}</ul>
        <p class="fine">Check-ins screen; they don’t diagnose. A clinician can tell you what a result means for you.</p></section>
      <section class="card"><div class="card-h"><h2>Your history</h2><span class="muted small">On this device only</span></div>
        ${hist.length ? `<ul class="mind-hist">${hist.map((c) => { const b = bandOf(c, s); return `<li><span>${esc(when(atDay(c.at)))}</span><b>${esc(TOOLS[c.tool].name)}</b>${pill(b[1], b[0])}</li>`; }).join('')}</ul>` : '<p class="muted small">Results appear here so you can see change over time.</p>'}</section></div>` : ''}
      ${(a.widgets || []).includes('amsler') ? amsler() : ''}${(a.widgets || []).includes('hearing') ? hearing() : ''}`;
  }

  function field(r, f) {
    const id = `ar-${r}-${f.k}`;
    if (f.type === 'checks') return `<fieldset class="ar-checks"><legend>${esc(f.label)}</legend><div>${f.opts.map((o) => `<label><input type="checkbox" name="${f.k}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</div></fieldset>`;
    if (f.type === 'radio') return `<fieldset class="ar-radio"><legend>${esc(f.label)}</legend><div>${f.opts.map(([v, l, sw]) => `<label>${sw ? `<i class="ar-sw" style="background:${sw}" aria-hidden="true"></i>` : ''}<input type="radio" name="${f.k}" value="${esc(v)}"> ${esc(l)}</label>`).join('')}</div></fieldset>`;
    if (f.type === 'select') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><select id="${id}" name="${f.k}">${f.opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`;
    if (f.type === 'scale') return `<label class="field" for="${id}"><span>${esc(f.label)} (1 ${esc(f.lo)} → 5 ${esc(f.hi)})</span><select id="${id}" name="${f.k}"><option value="">Skip</option>${[1, 2, 3, 4, 5].map((v) => `<option value="${v}">${v}</option>`).join('')}</select></label>`;
    if (f.type === 'number') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="${f.k}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}"></label>`;
    if (f.type === 'date') return `<label class="field" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="d" type="date" required max="${today()}" value="${today()}"></label>`;
    return `<label class="field ar-wide" for="${id}"><span>${esc(f.label)}</span><input id="${id}" name="${f.k}" maxlength="200"></label>`;
  }
  function log(r, a) {
    const xs = logs(r).slice(-10).reverse();
    return `${flashBox(r)}<div class="grid g-2"><section class="card"><div class="card-h"><h2>Add to the log</h2><span class="muted small">Stays on this device</span></div>
        <form data-submit="ar-log" data-r="${r}" class="ar-form">${a.log.fields.map((f) => field(r, f)).join('')}<div class="row"><button class="btn sm">Save</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Recent</h2><span class="muted small">${logs(r).length} entr${logs(r).length === 1 ? 'y' : 'ies'}</span></div>
        ${xs.length ? `<ul class="ar-log">${xs.map((e) => `<li><span class="num">${esc(when(e.d))}</span><span>${esc(a.log.sum(e))}${e.note ? `<span class="muted small block">${esc(e.note)}</span>` : ''}</span><button class="btn ghost sm" data-act="ar-del" data-r="${r}" data-id="${esc(e.id)}" aria-label="Delete the entry from ${esc(when(e.d))}">${icon('x', 14)}</button></li>`).join('')}</ul>` : '<p class="muted small">Nothing logged yet.</p>'}</section></div>`;
  }
  const learn = (r, a) => `<div class="mind-guides">${a.learn.map(([t, b]) => `<details class="card"><summary><b>${esc(t)}</b></summary><p class="small">${esc(b)}</p></details>`).join('')}</div>
    <section class="card"><div class="card-h"><h2>Sources</h2></div><ul class="ar-src">${a.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></section>`;
  const help = (r, a) => `<div class="grid g-2"><section class="card ar-urgent"><div class="card-h"><h2>Call your emergency number now if…</h2></div><ul>${a.help.urgent.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${linkBtn('emergency')}</section>
      <section class="card"><div class="card-h"><h2>See a doctor soon if…</h2></div><ul class="ar-soon">${a.help.soon.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${linkBtn('care')}</section></div>
    ${a.help.lines.length ? `<section class="card"><div class="card-h"><h2>Helplines</h2><span class="muted small">United States, unless noted</span></div><ul class="mind-help">${a.help.lines.map(([n, h]) => `<li><b>${esc(n)}</b><span>${h}</span></li>`).join('')}</ul></section>` : ''}
    <p class="fine">Myo doesn’t diagnose or treat, isn’t monitored in real time, and can’t contact anyone for you.</p>`;

  /* ── Amsler grid: a central-vision self-check (the grid is a public-domain clinical tool; this drawing is Myo's) ── */
  function amsler() {
    const n = 20, c = 12, step = 12, lines = Array.from({ length: n + 1 }, (_, i) => `<path d="M${c + i * step} ${c}V${c + n * step}M${c} ${c + i * step}H${c + n * step}"/>`).join('');
    const hist = (read().amsler || []).slice(-6).reverse();
    return `<section class="card ar-amsler"><div class="card-h"><h2>Amsler grid</h2><span class="muted small">Central vision · 1 minute</span></div>
      <div class="ar-am-wrap"><svg viewBox="0 0 264 264" role="img" aria-label="Amsler grid: a square grid of lines with a dot in the centre"><rect x="0" y="0" width="264" height="264" fill="#fff"/><g stroke="#111" stroke-width="1">${lines}</g><circle cx="132" cy="132" r="4" fill="#111"/></svg>
      <ol class="small"><li>Hold the screen at reading distance, about 35 cm (14 in), in good light. Wear your reading glasses if you use them.</li><li>Cover one eye and look only at the centre dot.</li><li>While you look at the dot, notice whether every line looks straight and every square is there.</li><li>Record the result, then do the other eye.</li></ol></div>
      <div class="ar-am-btns">${['L', 'R'].map((e) => `<div><b>${e === 'L' ? 'Left' : 'Right'} eye</b><button class="btn sm" data-act="ar-amsler" data-eye="${e}" data-ok="1">Lines straight and complete</button><button class="btn ghost sm" data-act="ar-amsler" data-eye="${e}" data-ok="0">Wavy, blurred or missing</button></div>`).join('')}</div>
      ${hist.length ? `<ul class="mind-hist">${hist.map((x) => `<li><span>${esc(when(atDay(x.at)))}</span><b>${x.eye === 'L' ? 'Left' : 'Right'}</b>${pill(x.ok ? 'good' : 'bad', x.ok ? 'Clear' : 'Changes seen')}</li>`).join('')}</ul>` : ''}
      <p class="fine">A home check, not an eye exam. New wavy, blurred or missing lines need an eye doctor within a day or two.</p></section>`;
  }

  /* ── hearing check: pure tones per ear, rising in 5 dB steps until heard. Levels are relative to this
     device and headphones (dB below full scale), so results are for spotting change and left/right differences
     on the same headphones, not for comparing with a clinical audiogram. ── */
  const HZ = [500, 1000, 2000, 4000, 8000], LO = -80, HI = -10;
  function hearing() {
    const hist = (read().hear || []).slice(-3).reverse(), H = A.hear;
    const tbl = (x) => `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ear</th>${HZ.map((f) => `<th>${f >= 1000 ? f / 1000 + 'k' : f} Hz</th>`).join('')}</tr></thead><tbody>${['L', 'R'].map((e) => `<tr><td>${e === 'L' ? 'Left' : 'Right'}</td>${HZ.map((f) => { const v = x[e] && x[e][f]; return `<td class="num">${v == null ? '—' : v}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    return `<section class="card ar-hear"><div class="card-h"><h2>Hearing check</h2><span class="muted small">Headphones · about 3 minutes</span></div>
      <p class="small">Use the same wired or Bluetooth headphones every time, in a quiet room, at a comfortable fixed volume (about half). You’ll hear soft beeps in one ear at a time, getting louder. Press <b>I hear it</b> as soon as you hear one.</p>
      ${H && H.on ? `<div class="ar-hear-live" aria-live="polite"><p id="ar-hear-st" class="small">${esc(hearText())}</p><button class="btn" data-act="ar-hear-yes" id="ar-hear-yes">I hear it</button> <button class="btn ghost sm" data-act="ar-hear-stop">Stop</button></div>` : `<button class="btn sm" data-act="ar-hear-go">Start the hearing check</button>`}
      ${hist.length ? `<h3 class="ar-h3">Your results (dB below full scale; lower numbers mean softer sounds heard)</h3>${hist.map((x) => `<p class="small"><b>${esc(when(atDay(x.at)))}</b>${x.note ? ` · ${esc(x.note)}` : ''}</p>${tbl(x)}`).join('')}` : ''}
      <p class="fine">Not a hearing test: levels depend on your device and headphones. A difference of 15 dB or more between ears at two or more pitches, or a drop since last time on the same headphones, is worth a proper hearing test. Sudden hearing loss in one ear needs a doctor the same day.</p></section>`;
  }
  function hearText() { const H = A.hear; return H ? `${H.ear === 'L' ? 'Left' : 'Right'} ear · ${HZ[H.fi] >= 1000 ? HZ[H.fi] / 1000 + ' kHz' : HZ[H.fi] + ' Hz'} · step ${Math.round((H.lv - LO) / 5) + 1} of ${Math.round((HI - LO) / 5) + 1}` : ''; }
  function hearStop() { const H = A.hear; if (!H) return; clearTimeout(H.t); try { H.ctx && H.ctx.close(); } catch { /* already closed */ } A.hear = null; }
  function tone() {
    const H = A.hear; if (!H || !H.on) return;
    const ctx = H.ctx, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, t0 = ctx.currentTime, amp = Math.pow(10, H.lv / 20);
    o.frequency.value = HZ[H.fi]; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(amp, t0 + 0.05); g.gain.setValueAtTime(amp, t0 + 0.75); g.gain.linearRampToValueAtTime(0, t0 + 0.8);
    if (p) { p.pan.value = H.ear === 'L' ? -1 : 1; o.connect(g).connect(p).connect(ctx.destination); } else o.connect(g).connect(ctx.destination);
    o.start(t0); o.stop(t0 + 0.85); H.played = true;
    const st = document.getElementById('ar-hear-st'); if (st) st.textContent = hearText();
    H.t = setTimeout(() => { if (!A.hear || !A.hear.on) return; H.lv += 5; if (H.lv > HI) { H.res[H.ear][HZ[H.fi]] = null; nextTone(); } else tone(); }, 1400 + Math.random() * 600);
  }
  function nextTone() {
    const H = A.hear; clearTimeout(H.t);
    H.fi += 1; if (H.fi >= HZ.length) { if (H.ear === 'L') { H.ear = 'R'; H.fi = 0; } else return hearDone(); }
    H.lv = LO; H.played = false; H.t = setTimeout(tone, 900);
  }
  function hearDone() {
    const H = A.hear, res = H.res, prev = (read().hear || []).slice(-1)[0], notes = [];
    const asym = HZ.filter((f) => res.L[f] != null && res.R[f] != null && Math.abs(res.L[f] - res.R[f]) >= 15).length;
    const miss = HZ.filter((f) => res.L[f] == null || res.R[f] == null).length;
    if (asym >= 2) notes.push('Ears differ by 15 dB or more at 2+ pitches');
    if (prev) { const worse = ['L', 'R'].some((e) => HZ.filter((f) => res[e][f] != null && prev[e] && prev[e][f] != null && res[e][f] - prev[e][f] >= 15).length >= 2); if (worse) notes.push('Softer sounds missed than last time'); }
    if (miss) notes.push(`${miss} pitch${miss > 1 ? 'es' : ''} not heard`);
    const d = read(); (d.hear = d.hear || []).push({ at: new Date().toISOString(), L: res.L, R: res.R, note: notes.join('; ') }); d.hear = d.hear.slice(-30); write(d);
    hearStop();
    A.flash.senses = notes.length && (asym >= 2 || notes.some((n) => n.startsWith('Softer'))) ? [['warn', `${notes.join('. ')}. On the same headphones this is worth a proper hearing test. If it happened suddenly, see a doctor today.`]] : [['muted', notes.length ? `Saved. ${notes.join('. ')}: check your headphones and volume, then try again.` : 'Saved. Your two ears look similar; repeat every few months on the same headphones.']];
    A.tab.senses = 'over'; OS.render();
  }

  /* ── register the pages ── */
  Object.entries(AREAS).forEach(([r, a]) => {
    OS.register(r, {
      title: a.title, icon: a.icon,
      render(s) {
        const tabs = [['over', 'Overview'], ...(a.tools.length || a.widgets ? [['check', 'Check']] : []), ['log', 'Log'], ['learn', 'Learn'], ['help', 'Get help']], tab = tabs.some((x) => x[0] === A.tab[r]) ? A.tab[r] : 'over';
        const body = { over, check, log, learn, help }[tab](r, a, s);
        return `${OS.ui.head(a.eyebrow, a.title, a.sub, `<a class="btn ghost sm" href="#whole">${icon('whole', 14)} Whole you</a>`)}
          ${a.group === 'life' && (r === 'social' || r === 'work' || r === 'family') ? '<div class="mind-crisis" role="note"><b>In crisis?</b> Call or text <a href="tel:988">988</a> (US), or your local emergency number.</div>' : ''}
          <div class="seg kt-tabs" role="tablist" aria-label="${esc(a.title)}">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="ar-tab" data-r="${r}" data-t="${k}">${l}</button>`).join('')}</div>
          ${body}
          <p class="fine">What you enter on this page stays on this device: it isn’t synced, sent to Myo AI or added to your Log book. Myo doesn’t diagnose; a check-in is a screen, not a diagnosis.</p>`;
      },
      mount() { return () => { if (A.hear && location.hash.slice(1) !== r) hearStop(); }; }
    });
  });

  OS.act('ar-tab', (el, e) => { if (e) e.preventDefault(); A.tab[el.dataset.r] = el.dataset.t; A.tool = null; A.result = null; if (el.dataset.t !== 'log' && el.dataset.t !== 'over') A.flash[el.dataset.r] = null; OS.render(); });
  OS.act('ar-tool', (el) => { A.tool = el.dataset.k; A.result = null; OS.render(); const f = document.querySelector('.mind-q'); if (f) { const l = f.querySelector('legend'); if (l) { l.setAttribute('tabindex', '-1'); l.focus(); } } });
  OS.act('ar-tool-x', () => { A.tool = null; A.result = null; OS.render(); });
  OS.act('ar-submit', (f) => {
    const T = TOOLS[A.tool]; if (!T) return;
    const fd = new FormData(f), vals = T.items.map((_, i) => Number(fd.get('q' + i)));
    if (vals.some((v) => !Number.isFinite(v))) return;
    const score = T.kind === 'ons' ? vals[0] : vals.reduce((x, y) => x + y, 0);
    const c = { at: new Date().toISOString(), tool: A.tool, score, answers: vals };
    const d = read(); (d.checks = d.checks || []).push(c); d.checks = d.checks.slice(-300); write(d);
    A.result = { r: f.dataset.r, c }; A.tool = null; OS.render();
    const el = document.querySelector('.mind-result'); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
  });
  OS.act('ar-log', (f) => {
    const r = f.dataset.r, a = AREAS[r]; if (!a) return;
    const fd = new FormData(f), e = { id: uid(), at: new Date().toISOString(), d: fd.get('d') || today() };
    if (e.d > today()) e.d = today();
    a.log.fields.forEach((x) => {
      if (x.k === 'd') return;
      if (x.type === 'checks') { const v = fd.getAll(x.k); if (v.length) e[x.k] = v.map(String).slice(0, 12); return; }
      const v = fd.get(x.k); if (v == null || v === '') return;
      if (x.type === 'number' || x.type === 'scale') { const n = Number(v); if (Number.isFinite(n) && (x.min == null || n >= x.min) && (x.max == null || n <= x.max)) e[x.k] = n; return; }
      e[x.k] = String(v).trim().slice(0, 200);
    });
    const d = read(); d.logs = d.logs || {}; (d.logs[r] = d.logs[r] || []).push(e); d.logs[r].sort((p, q) => (p.d < q.d ? -1 : p.d > q.d ? 1 : p.at < q.at ? -1 : 1)); d.logs[r] = d.logs[r].slice(-500); write(d);
    const fl = a.log.flag(e); A.flash[r] = fl.length ? fl : [['muted', 'Saved on this device.']];
    OS.render();
    const b = document.querySelector('#view .banner'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
  });
  OS.act('ar-del', (el) => { const r = el.dataset.r, d = read(); if (!d.logs || !d.logs[r]) return; d.logs[r] = d.logs[r].filter((e) => e.id !== el.dataset.id); write(d); A.flash[r] = null; OS.render(); OS.toast('Entry deleted'); });
  OS.change('ar-set', (el) => { const d = read(); d.settings = d.settings || {}; d.settings[el.dataset.r] = { ...(d.settings[el.dataset.r] || {}), [el.dataset.k]: el.value }; write(d); OS.render(); });
  OS.act('ar-amsler', (el) => {
    const ok = el.dataset.ok === '1', eye = el.dataset.eye, d = read(); (d.amsler = d.amsler || []).push({ at: new Date().toISOString(), eye, ok }); d.amsler = d.amsler.slice(-60); write(d);
    A.flash.senses = ok ? [['muted', `${eye === 'L' ? 'Left' : 'Right'} eye saved: lines straight and complete.`]] : [['bad', `${eye === 'L' ? 'Left' : 'Right'} eye: wavy, blurred or missing lines. If this is new, see an eye doctor within a day or two, and the same day if it came on suddenly. Early treatment protects central vision.`]];
    A.tab.senses = 'over'; OS.render();
    const b = document.querySelector('#view .banner'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
  });
  OS.act('ar-hear-go', () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { OS.toast('This browser can’t play test tones'); return; }
    hearStop();
    A.hear = { on: true, ctx: new AC(), ear: 'L', fi: 0, lv: LO, res: { L: {}, R: {} }, t: null, played: false }; try { A.hear.ctx.resume(); } catch { /* already running */ }
    OS.render(); A.hear.t = setTimeout(tone, 900);
    const b = document.getElementById('ar-hear-yes'); if (b) b.focus();
  });
  OS.act('ar-hear-yes', () => { const H = A.hear; if (!H || !H.on || !H.played) return; H.res[H.ear][HZ[H.fi]] = H.lv; nextTone(); const st = document.getElementById('ar-hear-st'); if (st && A.hear) st.textContent = hearText(); });
  OS.act('ar-hear-stop', () => { hearStop(); OS.render(); OS.toast('Hearing check stopped; nothing saved'); });

  OS.areas = { read, write, AREAS, TOOLS, status, trackCount, lastCheck, lastLog, logs, week, sum, bandOf, ONS_BAND, checkups, calendar, markExam, EXAMS, whenY };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — WHOLE YOU: every system of the body and every part of life, with your own status for each ═══
   Twelve body systems (the same twelve as the Atlas) and sixteen parts of life. For each one: what Myo measures,
   which pages cover it, and whether you have data there yet: tracked (every measure has your data), partly
   tracked, or not started. A coverage ring draws both at a glance; every segment is a link.
   Life ratings (0 to 10 for each part of life, the "wheel of life" idea) stay on this device in
   localStorage "myo-areas" with the other area data: never synced, never sent to Myo AI. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const W = { tab: 'body', rate: false };
  const AR = () => OS.areas;
  const atDay = (iso) => dayKey(new Date(iso));
  const since = (n) => dayKey(addDays(new Date(), -n + 1));
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); if (!x || !Number.isFinite(x.v)) return null; let u = ''; try { u = OS.record.unitOf(s, id) || ''; } catch { /* no unit */ } return `${x.v} ${u}`.trim(); } catch { return null; } };
  const vital = (s, k) => { const V = (s.record && s.record.vitals) || []; for (let i = V.length - 1; i >= 0; i--) { const v = V[i] && V[i][k]; if (v != null && v !== '' && Number.isFinite(+v)) return +v; } return null; };
  const areaRows = (r, s, idx) => { try { const rows = AR().trackCount(r, s).rows; return idx.map((i) => rows[i]).filter(Boolean).map((x) => [x[0], x[1]]); } catch { return []; } };
  const isData = (v) => v != null && !/^See /.test(String(v));
  const sessions7 = (s) => ((s.training && s.training.log) || []).filter((l) => (l.date || l.d || '') >= since(7)).length;
  const scans = (s, kind) => ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => !kind || x.kind === kind);
  const moodDays = (s) => Object.keys((s.life && s.life.mood) || {}).filter((d) => d >= since(14)).length;

  /* ── the twelve body systems: keys match the Atlas ── */
  const BODY = [
    ['nervous', 'Nervous', ['body', 'function', 'sleep', 'mind'], (s) => { const L = OS.mind && OS.mind.latest(); return [['Sleep last night', s.vitals && s.vitals.sleepH != null ? `${s.vitals.sleepH} h` : null], ['Mood check-ins, last 14 days', moodDays(s) ? `${moodDays(s)} days` : null], ['Mental health check', L ? `${L.label}: ${L.band}` : null]]; }],
    ['endocrine', 'Endocrine', ['biochem', 'record', 'cycle'], (s) => [['Thyroid (TSH)', lab(s, 'tsh')], ['HbA1c', lab(s, 'a1c')], ['Cortisol', lab(s, 'cort')]]],
    ['cardio', 'Heart and blood vessels', ['heart', 'flow', 'biology'], (s) => { const sb = vital(s, 'sbp'), db = vital(s, 'dbp'); return [['Resting heart rate', s.vitals && s.vitals.rhr ? `${s.vitals.rhr} bpm` : null], ['Blood pressure', sb && db ? `${sb}/${db} mmHg` : null], ['ApoB', lab(s, 'apob')]]; }],
    ['resp', 'Respiratory', ['lungs', 'stream', 'env'], (s) => areaRows('lungs', s, [0, 1, 2])],
    ['immune', 'Immune and lymphatic', ['immune', 'record', 'biology'], (s) => areaRows('immune', s, [0, 1, 2])],
    ['digestive', 'Digestive', ['gut', 'oral', 'fuel', 'kitchen'], (s) => areaRows('gut', s, [0, 1, 2])],
    ['urinary', 'Kidneys and urinary', ['kidneys', 'record'], (s) => areaRows('kidneys', s, [0, 3, 4])],
    ['muscle', 'Muscular', ['training', 'bodycomp', 'motion'], (s) => [['Training sessions, last 7 days', sessions7(s) ? `${sessions7(s)}` : null], ['Creatine kinase', lab(s, 'ck')], ['Body composition scans', scans(s).length ? `${scans(s).length}` : null]]],
    ['skeletal', 'Skeletal', ['bodycomp', 'motion', 'imaging'], (s) => [['Bone density (DEXA)', scans(s, 'dexa').length ? `${scans(s, 'dexa').length} scan${scans(s, 'dexa').length > 1 ? 's' : ''}` : null], ['Vitamin D', lab(s, 'vitd')], ['Calcium', lab(s, 'ca')]]],
    ['skin', 'Skin', ['looks', 'cancer', 'env'], (s) => [['Physique and skin measurements', s.looks && s.looks.meas && s.looks.meas.length ? `${s.looks.meas.length}` : null], ['Place set for UV and heat', s.env && s.env.place ? 'Yes' : null]]],
    ['repro', 'Reproductive', ['sexual', 'cycle', 'pregnancy'], (s) => [...areaRows('sexual', s, [0, 5]), ['Sex hormones', lab(s, 'tt') || lab(s, 'e2')]]],
    ['senses', 'Senses', ['senses', 'function', 'atlas'], (s) => areaRows('senses', s, [0, 1, 2])]
  ];

  /* ── sixteen parts of life ── */
  const ck = (t, s) => { const c = AR() && AR().lastCheck(t); return c ? AR().bandOf(c, s)[0] : null; };
  const wk = (r, k) => { try { const w = AR().week(r); return w.length ? AR().sum(w, k) : null; } catch { return null; } };
  const lastL = (r) => (AR() ? AR().lastLog(r) : null);
  const LIFE = [
    ['sleep', 'Sleep', ['sleep'], (s) => (s.vitals && s.vitals.sleepH != null ? `${s.vitals.sleepH} h last night` : null), 'Keep the same wake time every day, weekends included'],
    ['move', 'Movement and fitness', ['training', 'function', 'motion'], (s) => (sessions7(s) ? `${sessions7(s)} sessions this week` : s.vitals && s.vitals.steps ? `${s.vitals.steps} steps` : null), 'Get 150 minutes of moderate activity and two strength sessions a week'],
    ['food', 'Food and drink', ['fuel', 'kitchen', 'food'], (s) => { const m = ((s.nutrition && s.nutrition.meals) || {})[dayKey()] || []; return m.length ? `${m.length} meal${m.length > 1 ? 's' : ''} logged today` : null; }, 'Log today’s meals and reach your protein and water targets'],
    ['mind', 'Mind and emotions', ['mind', 'journal'], (s) => { const L = OS.mind && OS.mind.latest(); return L ? `${L.label}: ${L.band}` : moodDays(s) ? `${moodDays(s)} check-ins in 14 days` : null; }, 'Take the 10-second check-in on the Mind page'],
    ['people', 'Relationships and connection', ['social'], (s) => ck('lonely', s) || (wk('social', 'mins') != null ? 'Logged this week' : null), 'Have one unhurried conversation with someone you care about'],
    ['purpose', 'Purpose and meaning', ['social', 'optimize', 'life'], (s) => { const c = AR() && AR().lastCheck('ons4'); return c ? `Worthwhile ${c.answers[1]}/10` : s.life && (s.life.goals || []).length ? `${s.life.goals.length} goal${s.life.goals.length > 1 ? 's' : ''}` : null; }, 'Write down one thing that matters to you, and one step toward it'],
    ['work', 'Work and learning', ['work', 'learn'], (s) => ck('burnout', s) || (lastL('work') ? 'Logged' : null), 'Take the one-question burnout check'],
    ['money', 'Money', ['work'], (s) => ck('money', s) || (lastL('work') && lastL('work').money ? `Money stress ${lastL('work').money}/5` : null), 'Take the money stress check and pick one small step'],
    ['home', 'Home and environment', ['env'], (s) => (s.env && s.env.place ? 'Place set for air, UV and heat' : null), 'Set your place to see air quality, UV and heat'],
    ['subst', 'Alcohol, nicotine and substances', ['substances'], (s) => ck('auditc', s) || (lastL('substances') ? 'Logged' : null), 'Take AUDIT-C, and plan two alcohol-free days a week'],
    ['sex', 'Sexual and reproductive health', ['sexual', 'cycle', 'pregnancy'], (s) => (lastL('sexual') ? 'Logged' : Object.keys((s.cycle && s.cycle.days) || {}).length ? 'Cycle tracked' : null), 'Note your last STI test, and when the next one is due'],
    ['family', 'Family and caregiving', ['family', 'record'], (s) => ck('carer', s) || (lastL('family') ? 'Logged' : (s.record && s.record.hist && (s.record.hist.family || []).length) ? 'Family history recorded' : null), 'Write down your family health history'],
    ['play', 'Play, rest and nature', ['social', 'recovery'], () => { try { const w = AR().week('social').filter((e) => /nature|Play/.test(e.kind || '')); return w.length ? `${AR().sum(w, 'mins')} min this week` : null; } catch { return null; } }, 'Spend 120 minutes in nature this week, in any number of visits'],
    ['safety', 'Safety and emergencies', ['emergency'], (s) => { const E = s.emergency || {}; return (E.contacts || []).length || (E.id && Object.keys(E.id).length) ? 'Medical ID or contacts set' : null; }, 'Add an emergency contact and your medical ID'],
    ['prevent', 'Check-ups and screening', ['care', 'cancer', 'record'], (s) => { try { const st = OS.care && OS.care.status(s); return st && st[1] !== 'muted' ? st[0] : null; } catch { return null; } }, 'Book your next check-up and see which screenings are due'],
    ['ahead', 'Ageing and planning ahead', ['longevity', 'atlas'], (s, sc) => { try { const L = OS.longevity.summary(s, sc); return L.myoAge != null && Number.isFinite(L.myoAge) ? `Myo age ${L.myoAge.toFixed(1)}` : null; } catch { return null; } }, 'Choose who would speak for you if you couldn’t (a healthcare proxy)']
  ];

  /* ── status ── */
  const ST = { all: ['good', 'Tracked'], some: ['muted', 'Partly tracked'], none: ['muted', 'Not started'] };
  function bodyOf(s) {
    const SYS = (OS.atlas && OS.atlas.SYS) || [];
    return BODY.map(([k, n, pages, data]) => {
      let rows = []; try { rows = data(s); } catch { rows = []; }
      const have = rows.filter((x) => isData(x[1])).length, a = SYS.find((x) => x.k === k);
      return { k, n: (a && a.n) || n, job: (a && a.job) || '', pages: pages.filter((p) => OS.views[p]), rows, have, st: !rows.length || !have ? 'none' : have === rows.length ? 'all' : 'some' };
    });
  }
  function lifeOf(s, sc) {
    const R = latestRating();
    return LIFE.map(([k, n, pages, data, act]) => { let v = null; try { v = data(s, sc); } catch { v = null; } return { k, n, pages: pages.filter((p) => OS.views[p]), v, act, rate: R ? R.r[k] : null, st: v ? 'all' : 'none' }; });
  }
  const latestRating = () => { const d = AR() ? AR().read() : {}; return (d.wheel || []).slice(-1)[0] || null; };
  function summary(s, sc) {
    const b = bodyOf(s), l = lifeOf(s, sc);
    return { b, l, bodyOn: b.filter((x) => x.st !== 'none').length, lifeOn: l.filter((x) => x.st !== 'none').length };
  }
  function status(s, sc) { const S = summary(s, sc); return [`Tracking ${S.bodyOn} of 12 systems · ${S.lifeOn} of 16 life areas`, S.bodyOn + S.lifeOn >= 20 ? 'good' : 'muted']; }

  /* ── the coverage ring: inner ring body systems, outer ring parts of life ── */
  function ring(S) {
    const cx = 160, cy = 160, P = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const seg = (r0, r1, a0, a1) => { const g = 0.012, [x0, y0] = P(r1, a0 + g), [x1, y1] = P(r1, a1 - g), [x2, y2] = P(r0, a1 - g), [x3, y3] = P(r0, a0 + g), lg = a1 - a0 > Math.PI ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r1} ${r1} 0 ${lg} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}A${r0} ${r0} 0 ${lg} 0 ${x3.toFixed(1)} ${y3.toFixed(1)}Z`; };
    const fill = { all: 'var(--good)', some: 'color-mix(in srgb, var(--accent) 55%, var(--card))', none: 'var(--line)' };
    const draw = (xs, r0, r1) => xs.map((x, i) => { const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / xs.length, a1 = a0 + (2 * Math.PI) / xs.length, go = x.pages[0]; const p = `<path d="${seg(r0, r1, a0, a1)}" fill="${fill[x.st]}" stroke="var(--card)" stroke-width="2"><title>${esc(x.n)}: ${esc(ST[x.st][1])}</title></path>`; return go ? `<a href="#${go}" aria-label="${esc(x.n)}: ${esc(ST[x.st][1])}">${p}</a>` : p; }).join('');
    return `<svg class="wh-ring" viewBox="0 0 320 320" role="img" aria-label="Coverage ring: ${S.bodyOn} of 12 body systems and ${S.lifeOn} of 16 life areas have your data">
      ${draw(S.l, 118, 156)}${draw(S.b, 72, 112)}
      <text x="160" y="152" text-anchor="middle" class="wh-ring-n">${S.bodyOn + S.lifeOn}</text><text x="160" y="174" text-anchor="middle" class="wh-ring-l">of 28 tracked</text></svg>`;
  }
  const legend = `<ul class="wh-legend"><li><i style="background:var(--good)"></i>Tracked</li><li><i style="background:color-mix(in srgb, var(--accent) 55%, var(--card))"></i>Partly tracked</li><li><i style="background:var(--line)"></i>Not started</li><li class="muted">Inner ring: body · outer ring: life</li></ul>`;
  const pageLinks = (ps) => ps.map((p) => `<a class="btn ghost sm" href="#${p}">${icon(OS.views[p].icon, 14)} ${esc(OS.views[p].title)}</a>`).join('');

  function bodyTab(S) {
    return `<div class="wh-grid">${S.b.map((x) => `<section class="card wh-card"><div class="card-h"><h2>${esc(x.n)}</h2>${pill(ST[x.st][0], x.st === 'some' ? `${ST.some[1]} · ${x.have}/${x.rows.length}` : ST[x.st][1])}</div>
        ${x.job ? `<p class="small muted">${esc(x.job)}</p>` : ''}
        <ul class="ar-track">${x.rows.map(([l, v]) => `<li><span>${esc(l)}</span>${isData(v) ? `<b>${esc(v)}</b>` : `<span class="muted">${v ? esc(v) : 'Not yet'}</span>`}<span></span></li>`).join('')}</ul>
        <div class="ar-links">${pageLinks(x.pages)}</div></section>`).join('')}</div>`;
  }
  function lifeTab(S) {
    const R = latestRating();
    const bars = `<section class="card"><div class="card-h"><h2>How satisfied are you with each part of life?</h2><button class="btn sm" data-act="wh-rate">${R ? 'Rate again' : 'Rate now'}</button></div>
      ${W.rate ? rateForm(R) : R ? `<p class="small muted">Rated ${esc(OS.fmtDate(atDay(R.at)))}. 0 is not at all, 10 is completely.</p><ul class="wh-bars">${S.l.map((x) => `<li><span>${esc(x.n)}</span><span class="wh-bar" aria-hidden="true"><i style="width:${(x.rate == null ? 0 : x.rate) * 10}%"></i></span><b class="num">${x.rate == null ? '—' : x.rate}</b></li>`).join('')}</ul>` : '<p class="small">Rate each part of life from 0 to 10. It takes a minute, shows where to start, and stays on this device.</p>'}</section>`;
    return `${bars}<div class="wh-grid">${S.l.map((x) => `<section class="card wh-card"><div class="card-h"><h2>${esc(x.n)}</h2>${pill(ST[x.st][0], ST[x.st][1])}</div>
        <p class="small">${x.v ? `<b>${esc(x.v)}</b>` : '<span class="muted">No data yet.</span>'}</p><p class="small muted">${esc(x.act)}</p>
        <div class="ar-links">${pageLinks(x.pages)}</div></section>`).join('')}</div>`;
  }
  function rateForm(R) {
    return `<form data-submit="wh-rate-save" class="wh-rate">${LIFE.map(([k, n]) => { const v = R && R.r[k] != null ? R.r[k] : 5; return `<label for="wh-r-${k}"><span>${esc(n)}</span><input id="wh-r-${k}" name="${k}" type="range" min="0" max="10" step="1" value="${v}" data-change="wh-rate-v" aria-valuetext="${v} of 10"><output class="num" id="wh-o-${k}">${v}</output></label>`; }).join('')}
      <div class="row"><button class="btn sm">Save my ratings</button><button type="button" class="btn ghost sm" data-act="wh-rate-x">Cancel</button></div></form>`;
  }
  function nextTab(S) {
    const lowBody = S.b.filter((x) => x.st === 'none'), R = latestRating();
    const lowLife = R ? S.l.filter((x) => x.rate != null).sort((a, b) => a.rate - b.rate).slice(0, 3) : S.l.filter((x) => x.st === 'none').slice(0, 4);
    const item = (n, why, act, go) => `<li><div><b>${esc(n)}</b><span class="small muted block">${esc(why)}</span><span class="small block">${esc(act)}</span></div>${go ? `<a class="btn sm" href="#${go}">Open</a>` : ''}</li>`;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>${R ? 'Your lowest-rated parts of life' : 'Parts of life with no data yet'}</h2></div>
        ${lowLife.length ? `<ul class="wh-next">${lowLife.map((x) => item(x.n, R ? `You rated it ${x.rate} of 10` : 'Nothing logged yet', x.act, x.pages[0])).join('')}</ul>` : '<p class="small muted">Every part of life has some data. Rate them on the Life tab to choose what to work on.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Body systems not started</h2></div>
        ${lowBody.length ? `<ul class="wh-next">${lowBody.map((x) => item(x.n, x.rows.map((r) => r[0]).join(', '), 'Add one measure to start tracking it.', x.pages[0])).join('')}</ul>` : '<p class="small muted">Every body system has some of your data.</p>'}</section></div>`;
  }

  OS.register('whole', {
    title: 'Whole you', icon: 'whole',
    render(s, sc) {
      const S = summary(s, sc), tabs = [['body', 'Body systems'], ['life', 'Life'], ['next', 'Start here']];
      return `${OS.ui.head('Every system, every part of life', 'Whole you', 'All 12 systems of the body and 16 parts of life, what Myo measures for each, and where you have data. Tap any part to go there.')}
        <section class="card wh-top"><div>${ring(S)}</div><div><p class="wh-big"><b class="num">${S.bodyOn}</b> of 12 body systems <span class="muted">have your data</span></p><p class="wh-big"><b class="num">${S.lifeOn}</b> of 16 parts of life <span class="muted">have your data</span></p>${legend}
          <p class="fine">Myo has a page for every one. “Tracked” means you have entered or synced data for it, not that it is healthy.${s.sample ? ' You are looking at the sample member’s data.' : ''}</p></div></section>
        <div class="seg kt-tabs" role="tablist" aria-label="Whole you">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${W.tab === k}" data-act="wh-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${W.tab === 'life' ? lifeTab(S) : W.tab === 'next' ? nextTab(S) : bodyTab(S)}`;
    }
  });
  OS.act('wh-tab', (el) => { W.tab = el.dataset.t; W.rate = false; OS.render(); });
  OS.act('wh-rate', () => { W.tab = 'life'; W.rate = true; OS.render(); const f = document.querySelector('.wh-rate input'); if (f) f.focus(); });
  OS.act('wh-rate-x', () => { W.rate = false; OS.render(); });
  OS.change('wh-rate-v', (el) => { const o = document.getElementById('wh-o-' + el.name); if (o) o.textContent = el.value; el.setAttribute('aria-valuetext', `${el.value} of 10`); });
  OS.act('wh-rate-save', (f) => {
    const r = {}; LIFE.forEach(([k]) => { const v = Number(f.elements[k] && f.elements[k].value); if (Number.isFinite(v) && v >= 0 && v <= 10) r[k] = v; });
    const d = AR().read(); (d.wheel = d.wheel || []).push({ at: new Date().toISOString(), r }); d.wheel = d.wheel.slice(-100); AR().write(d);
    W.rate = false; OS.render(); OS.toast('Ratings saved on this device');
  });
  // range inputs update their number as they move, not only on release
  document.addEventListener('input', (e) => { const el = e.target; if (el && el.dataset && el.dataset.change === 'wh-rate-v') OS.changes['wh-rate-v'](el, e); });
  OS.whole = { summary, status, BODY, LIFE };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BRAIN CHEMISTRY: what your inputs push on, risky hours ahead, and help to change behaviour ═══
   A model, not a measurement. No phone, wearable or camera can measure dopamine, serotonin or any other
   neuromodulator in the brain; research uses PET scans or probes in surgery. Myo takes the inputs that reach the
   brain (sleep, light, movement, food, caffeine, alcohol, nicotine, cannabis, screens, people, nature, stress, pain)
   and the body signals Myo already reads (sleep, HRV and resting heart rate from wearables, pulse from the face scan),
   and shows which way each input pushes eight systems, with the reason and a source. It then:
     · Predict  forecasts the next 24 hours of urge risk for the habits you're working on, from your own urge log
                (time of day and day of week) and today's HALT state (hungry, angry or stressed, lonely, tired), and
                checks itself: what share of your urges fell in the hours it rated moderate or high.
     · Guide    intrinsic motivation (your reasons and values, readiness rulers from motivational interviewing) and
                extrinsic levers (cues, friction, rewards, people), if-then plans, a 10-minute urge timer, and an
                8-week rewiring plan.
   Face and voice signals come from Myo's Face and voice page, which is inspired by Q.ai's research areas; Myo isn't
   affiliated with Q.ai. Medicines change brain chemistry in ways this model leaves out on purpose: Myo never
   suggests starting, stopping or changing a medicine, never stimulates the brain, and isn't a treatment for
   addiction. Privacy: everything entered here stays on this device (localStorage "myo-neuro"): never synced, never
   sent to Myo AI. It is in "Download my data" and removed by "Delete my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp } = OS;
  const KEY = 'myo-neuro';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const TABS = [['now', 'Now'], ['log', 'Log today'], ['predict', 'Predict'], ['guide', 'Guide'], ['how', 'How it works']];
  const N = { tab: 'now', timer: null };

  // the eight systems: [key, name, plain role, what it does]
  const SYS = [
    ['da', 'Dopamine', 'Drive and reward', 'Wanting, motivation and learning what pays off. Fast, easy rewards spike it, and a dip follows.'],
    ['5ht', 'Serotonin', 'Mood and patience', 'Steadiness, patience and the ability to wait. Daylight, sleep, movement and regular meals support it.'],
    ['ne', 'Noradrenaline', 'Alertness and stress response', 'Arousal and focus under pressure. Useful in bursts; high all day means tension and poor sleep.'],
    ['ach', 'Acetylcholine', 'Focus and learning', 'Attention and laying down new memories, much of it while you sleep.'],
    ['op', 'Endorphins', 'Comfort and pain relief', 'The body’s own opioids: pain relief and warmth from movement, laughter and closeness.'],
    ['ot', 'Oxytocin', 'Bonding and trust', 'Closeness and trust, and the calm that comes from people you feel safe with.'],
    ['cort', 'Cortisol', 'Stress hormone', 'A hormone rather than a neuromodulator, included because it shapes all the others.'],
    ['clock', 'Sleep pressure and clock', 'Adenosine and melatonin', 'How sleepy you are, and when your body expects night.']
  ];
  const SYSN = Object.fromEntries(SYS.map(([k, n]) => [k, n]));
  const LIFT = {
    da: ['Do one hard thing first, then enjoy something', 'Train or walk for 20 minutes', 'Put your phone in another room for an hour'],
    '5ht': ['Get 10 to 30 minutes of daylight', 'Eat regular meals', 'Move your body'],
    ne: ['Five minutes of slow breathing, out longer than in', 'A walk outside'],
    ach: ['One 25-minute focus block with the phone away', 'Protect tonight’s sleep'],
    op: ['Move for 20 minutes', 'Laugh with someone'],
    ot: ['Call or see someone you trust', 'A hug'],
    cort: ['Twenty minutes in nature', 'Slow breathing', 'No caffeine after midday'],
    clock: ['Daylight soon after waking', 'No caffeine in the 8 hours before bed', 'The same wake time every day']
  };
  const TARGETS = [['alcohol', 'Alcohol'], ['nicotine', 'Nicotine or vaping'], ['cannabis', 'Cannabis'], ['gambling', 'Gambling or betting'], ['scroll', 'Scrolling and social media'], ['gaming', 'Gaming'], ['food', 'Sugar or binge eating'], ['shopping', 'Shopping'], ['other', 'Something else']];
  const TNAME = Object.fromEntries(TARGETS);
  const TRIG = ['Stress', 'Boredom', 'Tired', 'Lonely', 'Hungry', 'A place', 'Certain people', 'Time of day', 'Something I saw', 'After a drink', 'Celebrating'];
  const VALUES = ['Health', 'Family', 'Freedom', 'Being present', 'Strength', 'A clear mind', 'Faith', 'Money', 'Self-respect', 'Adventure', 'A craft or skill', 'Helping others'];
  const ENV = ['Remove it from home, or make it harder to reach', 'Move apps that pull at you off your home screen, or delete them', 'Turn off notifications from feeds, games and betting', 'Change the route or routine that leads to it', 'Tell one person what you’re working on', 'Plan a small reward for each good day or week', 'Put the money you save somewhere you can see it'];
  const WEEKS = [
    ['Notice', 'Log every urge, even the small ones, with what set it off. No need to change anything yet.'],
    ['Map your loop', 'For your top three urges, write the cue, what you do, and what you get from it.'],
    ['Swap the routine', 'Keep the cue and the reward, change the action in the middle. A walk, a call, a drink of water, ten push-ups.'],
    ['Shape your space', 'Make three of the changes in Shape your surroundings.'],
    ['Build the base', 'Sleep, daylight and movement on most days. A rested brain resists urges better.'],
    ['Add people', 'Tell someone, join a group or book a session with a professional.'],
    ['Practise the hard moments', 'Write an if-then plan for your riskiest window on the Predict tab, and use it.'],
    ['Review and keep', 'Look back at your urge log and keep what worked. Insights can test it properly.']
  ];

  /* ── inputs: what Myo already holds, plus today's log on this device ── */
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  function gather(s) {
    const today = dayKey(), yday = dayKey(addDays(new Date(), -1));
    const vt = s.vitals || {}, mood = ((s.life && s.life.mood) || {})[today] || {};
    const A = OS.areas ? OS.areas.read() : {}, L = A.logs || {};
    const on = (arr, d) => (arr || []).filter((e) => e && e.d === d);
    const tot = (arr, k) => arr.reduce((a, e) => a + (num(e[k]) || 0), 0);
    const subT = on(L.substances, today), subY = on(L.substances, yday), soc = on(L.social, today);
    const tlog = (s.training && s.training.log) || [], ses = (s.training && s.training.session && s.training.session.exercises) || [];
    const trainedToday = tlog.some((l) => l.date === today) || (s.training && s.training.session && s.training.session.date === today && ses.some((e) => (e.sets || []).some((x) => x.done)));
    const face = ((s.face && s.face.log) || []).slice(-1)[0], faceDay = face && (face.d || (face.at && String(face.at).slice(0, 10)));
    const meals = ((s.nutrition && s.nutrition.meals) || {})[today] || [];
    const D = (read().days || {})[today] || {};
    const people = soc.filter((e) => /people|call|video/i.test(e.kind || '')).reduce((a, e) => a + (num(e.mins) || 0), 0);
    const nature = soc.filter((e) => /nature/i.test(e.kind || '')).reduce((a, e) => a + (num(e.mins) || 0), 0);
    return {
      today, sleepH: num(vt.sleepH), hrv: num(vt.hrv), hrvBase: num(vt.hrvBase), rhr: num(vt.rhr), rhrBase: num(vt.rhrBase), steps: num(vt.steps),
      trained: trainedToday ? 'today' : tlog.some((l) => l.date === yday) ? 'yesterday' : null,
      mood: num(mood.mood), stress: num(mood.stress), energy: num(mood.energy),
      drinksT: subT.length ? tot(subT, 'drinks') : null, drinksY: subY.length ? tot(subY, 'drinks') : null,
      nic: subT.length ? tot(subT, 'nic') : null, can: subT.length || subY.length ? tot(subT, 'can') + tot(subY, 'can') : null, caf: subT.length ? tot(subT, 'caf') : null,
      faceHr: face && faceDay === today ? num(face.hr) : null,
      meals: meals.length,
      people: num(D.people) != null || people ? (num(D.people) || 0) + people : null,
      nature: num(D.nature) != null || nature ? (num(D.nature) || 0) + nature : null,
      light: num(D.light), screen: num(D.screen), calm: num(D.calm) != null ? num(D.calm) : (OS.practice && OS.practice.minutesOn ? OS.practice.minutesOn(today) : null), focus: num(D.focus), pain: num(D.pain),
      cold: !!D.cold, music: !!D.music, touch: !!D.touch, win: !!D.win, lonely: !!D.lonely, hungry: !!D.hungry, bet: !!D.bet,
      logged: Object.keys(D).length > 0
    };
  }

  // each rule: [label, source route, fn(G) → null | [strength 0..1, {system: weight}, note]]
  const RULES = [
    ['Sleep', 'sleep', (G) => G.sleepH == null ? null : G.sleepH < 7
      ? [clamp((7 - G.sleepH) / 2.5, 0.25, 1), { da: -1, '5ht': -0.8, ach: -0.8, cort: -0.8, clock: -1, ne: -0.5 }, `Slept ${G.sleepH} h. Short sleep lowers dopamine receptor availability, makes mood more reactive and raises cortisol the next evening.`]
      : [0.7, { da: 0.6, '5ht': 0.6, ach: 0.8, cort: 0.5, clock: 0.8 }, `Slept ${G.sleepH} h. Enough sleep resets sleep pressure and lets the brain store what you learned.`]],
    ['Heart rate variability', 'wearables', (G) => { if (G.hrv == null || !G.hrvBase) return null; const r = G.hrv / G.hrvBase;
      return r < 0.9 ? [clamp((0.9 - r) / 0.2, 0.3, 1), { ne: -1, cort: -0.8 }, `HRV ${Math.round((1 - r) * 100)}% under your baseline: your nervous system is carrying more load.`]
        : r >= 1 ? [clamp((r - 1) / 0.15, 0.3, 1), { ne: 0.6, cort: 0.5 }, `HRV at or above your baseline: well recovered.`] : null; }],
    ['Resting heart rate', 'wearables', (G) => { if (G.rhr == null || G.rhrBase == null) return null; const d = G.rhr - G.rhrBase;
      return d >= 3 ? [clamp(d / 8, 0.3, 1), { ne: -0.6, cort: -0.5 }, `Resting heart rate ${d} bpm above your baseline, often a sign of stress, illness, alcohol or short sleep.`] : null; }],
    ['Face scan pulse', 'face', (G) => { if (G.faceHr == null || G.rhrBase == null) return null; const d = G.faceHr - G.rhrBase;
      return d >= 10 ? [clamp(d / 25, 0.3, 1), { ne: -0.6, cort: -0.4 }, `Today’s face scan read ${G.faceHr} bpm, ${d} above your resting rate while sitting still: a sign of arousal or stress.`] : null; }],
    ['Training', 'training', (G) => G.trained ? [G.trained === 'today' ? 1 : 0.5, { da: 0.8, op: 0.8, '5ht': 0.5, ne: 0.3, cort: 0.4 }, `Trained ${G.trained}. Exercise lifts dopamine and the brain’s own cannabinoids (the runner’s high), and lowers stress reactivity over weeks.`] : null],
    ['Steps', 'wearables', (G) => !G.trained && G.steps != null && G.steps >= 8000 ? [0.5, { da: 0.3, '5ht': 0.3, op: 0.2 }, `${G.steps.toLocaleString()} steps: everyday movement helps mood.`] : null],
    ['Stress', 'mind', (G) => G.stress == null ? null : G.stress >= 4 ? [(G.stress - 3) / 2, { cort: -1, ne: -1, '5ht': -0.4, da: -0.3 }, `Stress logged at ${G.stress} of 5: cortisol and noradrenaline run high.`]
      : G.stress <= 2 ? [0.5, { cort: 0.6, ne: 0.5 }, `Stress logged low (${G.stress} of 5).`] : null],
    ['Mood', 'mind', (G) => G.mood != null && G.mood <= 2 ? [(3 - G.mood) / 2, { da: -0.5, '5ht': -0.7 }, `Mood logged at ${G.mood} of 5.`] : G.mood != null && G.mood >= 4 ? [0.5, { da: 0.4, '5ht': 0.5 }, `Mood logged at ${G.mood} of 5.`] : null],
    ['Energy', 'mind', (G) => G.energy != null && G.energy <= 2 ? [(3 - G.energy) / 2, { da: -0.4, clock: -0.3 }, `Energy logged at ${G.energy} of 5.`] : null],
    ['Alcohol yesterday', 'substances', (G) => G.drinksY != null && G.drinksY >= 2 ? [clamp(G.drinksY / 5, 0.3, 1), { clock: -0.8, ne: -0.7, cort: -0.6, '5ht': -0.4, da: -0.5 }, `${G.drinksY} drinks yesterday. Alcohol gives a quick dopamine and calming lift, then a rebound: lighter sleep, more anxiety and lower mood the next day.`] : null],
    ['Alcohol today', 'substances', (G) => G.drinksT ? [clamp(G.drinksT / 4, 0.3, 1), { da: -0.6, clock: -0.6, ne: -0.3 }, `${G.drinksT} drinks today: tonight’s sleep will be lighter, with less REM.`] : null],
    ['Nicotine', 'substances', (G) => G.nic ? [clamp(G.nic / 10, 0.3, 1), { da: -0.8, ach: -0.4, ne: -0.4 }, `Nicotine ${G.nic} times today. It hits dopamine and acetylcholine receptors fast; between doses, withdrawal shows up as irritability and craving.`] : null],
    ['Cannabis', 'substances', (G) => G.can ? [clamp(G.can / 3, 0.3, 1), { da: -0.5, ach: -0.5, clock: -0.4 }, `Cannabis ${G.can} times today or yesterday. Frequent use blunts the brain’s own cannabinoid and dopamine signalling and affects sleep and memory.`] : null],
    ['Caffeine', 'substances', (G) => G.caf ? [clamp(G.caf / 400, 0.2, 1), G.caf > 400 ? { clock: -0.8, ne: -0.5 } : { clock: -0.4, ne: 0.2 }, `${G.caf} mg caffeine. It blocks adenosine, so you feel less sleep pressure than you really have${G.caf > 400 ? '; above 400 mg it strains sleep and nerves' : ''}.`] : null],
    ['Morning daylight', 'neuro', (G) => G.light == null ? null : G.light >= 10 ? [clamp(G.light / 30, 0.3, 1), { clock: 1, '5ht': 0.8, ne: 0.3 }, `${G.light} min of daylight. Light early in the day sets your body clock, and brain serotonin turnover is higher on brighter days.`]
      : [0.5, { clock: -0.4, '5ht': -0.3 }, 'Little daylight today: your body clock gets a weaker signal.']],
    ['Screens for fun', 'neuro', (G) => G.screen == null ? null : G.screen >= 3 ? [clamp((G.screen - 2) / 4, 0.25, 1), { da: -0.9, clock: -0.5, ach: -0.5 }, `${G.screen} h of feeds, games or betting. They pay out on unpredictable schedules, the pattern the dopamine learning system responds to most, and they push back sleep.`]
      : G.screen <= 1 ? [0.5, { da: 0.3, ach: 0.3 }, `Only ${G.screen} h of screens for fun.`] : null],
    ['Cold exposure', 'recovery', (G) => G.cold ? [0.8, { ne: 0.8, da: 0.7 }, 'Cold water. In one study an hour in 14 °C water raised blood noradrenaline about five-fold and dopamine about 2.5-fold. Ask your doctor first if you have a heart condition.'] : null],
    ['Time in nature', 'neuro', (G) => G.nature != null && G.nature >= 20 ? [clamp(G.nature / 40, 0.4, 1), { cort: 0.8, ne: 0.4, '5ht': 0.3 }, `${G.nature} min in nature. 20 to 30 minutes outdoors lowered salivary cortisol in a daily-life study.`] : null],
    ['Slow breathing or meditation', 'neuro', (G) => G.calm != null && G.calm >= 5 ? [clamp(G.calm / 15, 0.4, 1), { ne: 0.7, cort: 0.6 }, `${G.calm} min of slow breathing or meditation calms the stress response.`] : null],
    ['Focused learning', 'neuro', (G) => G.focus != null && G.focus >= 25 ? [clamp(G.focus / 90, 0.4, 1), { ach: 0.8, da: 0.4 }, `${G.focus} min of focused work or practice trains attention.`] : null],
    ['Music', 'neuro', (G) => G.music ? [0.6, { da: 0.6, op: 0.3 }, 'Music you love. The peak moments of a favourite piece release dopamine.'] : null],
    ['Time with people', 'social', (G) => G.people != null && G.people >= 30 ? [clamp(G.people / 90, 0.4, 1), { ot: 1, op: 0.6, cort: 0.5, '5ht': 0.3 }, `${G.people} min with people. Closeness raises oxytocin, and laughing together releases endorphins.`] : null],
    ['Physical closeness', 'neuro', (G) => G.touch ? [0.8, { ot: 0.8, cort: 0.3 }, 'A hug or physical closeness.'] : null],
    ['Loneliness', 'social', (G) => G.lonely ? [0.8, { ot: -0.8, cort: -0.5, '5ht': -0.4 }, 'You felt lonely today. Loneliness keeps the stress system switched on.'] : null],
    ['Finished something hard', 'neuro', (G) => G.win ? [0.7, { da: 0.7 }, 'You finished something hard. Effort followed by progress is the steadiest kind of dopamine.'] : null],
    ['Meals', 'fuel', (G) => G.hungry || (G.meals === 0 && new Date().getHours() >= 15) ? [0.6, { da: -0.4, cort: -0.4, ne: -0.3 }, 'Skipped meals or went hungry. Hunger turns up the brain’s reward response to food and other cues.']
      : G.meals >= 2 ? [0.5, { '5ht': 0.3, da: 0.2 }, `${G.meals} meals logged.`] : null],
    ['Pain', 'pt', (G) => G.pain != null && G.pain >= 4 ? [clamp(G.pain / 10, 0.4, 1), { op: -1, cort: -0.5, clock: -0.4 }, `Pain at ${G.pain} of 10 uses up the body’s own pain relief and disturbs sleep.`] : null],
    ['Gambling or betting', 'neuro', (G) => G.bet ? [0.9, { da: -1 }, 'Gambling or betting. Near-misses and random wins drive the dopamine learning signal harder than any steady reward.'] : null]
  ];
  const SRC = { sleep: 'Sleep', wearables: 'Wearables', face: 'Face scan', training: 'Training', mind: 'Mind check-in', substances: 'Substances log', neuro: 'Logged here', recovery: 'Logged here', social: 'Connection log', fuel: 'Fuel', pt: 'Logged here' };

  function model(s) {
    const G = gather(s), hits = [];
    RULES.forEach(([label, src, fn]) => { let r = null; try { r = fn(G); } catch { r = null; } if (r) hits.push({ label, src, m: r[0], w: r[1], note: r[2] }); });
    const sys = SYS.map(([k]) => {
      const parts = hits.filter((h) => h.w[k]).map((h) => ({ label: h.label, v: h.m * h.w[k], note: h.note, src: h.src }));
      const net = parts.reduce((a, p) => a + p.v, 0), score = Math.round(50 + 50 * Math.tanh(net / 1.6));
      return { k, score, net, parts: parts.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), band: !parts.length ? ['muted', 'No data yet'] : score >= 62 ? ['good', 'Supported'] : score < 40 ? ['warn', 'Under strain'] : ['muted', 'Mixed'] };
    });
    return { G, hits, sys, used: hits.length, total: RULES.length };
  }

  /* ── Now ── */
  function now(s) {
    const M = model(s), strained = M.sys.filter((x) => x.band[0] === 'warn').sort((a, b) => a.score - b.score);
    const conf = M.used >= 10 ? 'good' : M.used >= 5 ? 'fair' : 'low';
    const lifts = strained.slice(0, 3).map((x) => [x.k, LIFT[x.k][0]]);
    return `<div class="banner nr-honest"><strong>A model, not a measurement.</strong> No phone, wearable or camera can measure brain chemicals. Myo shows which way today’s inputs push each system, with the reason. Based on ${M.used} of ${M.total} inputs (${conf} coverage)${M.G.logged ? '' : ': <a href="#neuro" data-act="nr-tab" data-t="log">log today</a> to add more'}.</div>
      <div class="nr-grid">${M.sys.map((x) => { const S = SYS.find((y) => y[0] === x.k); return `<article class="card nr-sys"><div class="card-h"><h3>${esc(S[1])}</h3>${pill(x.band[0], x.band[1])}</div>
        <p class="small muted">${esc(S[2])}</p>
        <div class="nr-meter" role="img" aria-label="${esc(S[1])}: ${x.parts.length ? `${x.score} out of 100, ${x.band[1].toLowerCase()}` : 'no data yet'}"><span class="nr-mid"></span><i style="width:${x.parts.length ? x.score : 50}%" class="nr-${x.band[0]}"></i></div>
        ${x.parts.length ? `<ul class="nr-why">${x.parts.slice(0, 3).map((p) => `<li><span class="nr-sign ${p.v > 0 ? 'up' : 'down'}" aria-hidden="true">${p.v > 0 ? '+' : '−'}</span><span>${esc(p.label)}<span class="sr"> ${p.v > 0 ? 'supports' : 'strains'}</span></span></li>`).join('')}</ul>` : '<p class="fine">Nothing logged yet that reaches this system.</p>'}</article>`; }).join('')}</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>What would help most today</h2></div>
        ${lifts.length ? `<ul class="nr-list">${lifts.map(([k, t]) => `<li><b>${esc(t)}</b><span class="muted small">for ${esc(SYSN[k])}</span></li>`).join('')}</ul>` : '<p class="small">No system is under strain from what you’ve logged. Keep the basics: sleep, daylight, movement and people.</p>'}
        <p class="fine">Myo never suggests starting, stopping or changing a medicine. Medicines are left out of this model on purpose.</p></section>
      <section class="card"><div class="card-h"><h2>Why, input by input</h2><span class="muted small">${M.used} inputs today</span></div>
        ${M.hits.length ? `<ul class="nr-inputs">${M.hits.map((h) => `<li><b>${esc(h.label)}</b> <span class="pill pill-muted">${esc(SRC[h.src] || h.src)}</span><span class="small block">${esc(h.note)}</span></li>`).join('')}</ul>` : '<p class="small muted">Nothing yet. Connect a wearable, check in on Mind, or log today here.</p>'}</section></div>`;
  }

  /* ── Log today ── */
  function logTab(s) {
    const G = gather(s), D = (read().days || {})[dayKey()] || {};
    const n = (k, label, max, step, hint) => `<label class="field" for="nr-${k}"><span>${label}</span><input id="nr-${k}" name="${k}" type="number" inputmode="decimal" min="0" max="${max}" step="${step}" value="${D[k] != null ? esc(String(D[k])) : ''}"${hint ? ` placeholder="${hint}"` : ''}></label>`;
    const c = (k, label) => `<label class="nr-check"><input type="checkbox" name="${k}" ${D[k] ? 'checked' : ''}> ${label}</label>`;
    const auto = [['Sleep last night', G.sleepH != null ? `${G.sleepH} h` : null, 'sleep'], ['HRV and resting heart rate', G.hrv != null ? `${G.hrv} ms · ${G.rhr ?? '–'} bpm` : null, 'wearables'], ['Training', G.trained, 'training'], ['Mood, stress, energy', G.mood != null ? `${G.mood} · ${G.stress ?? '–'} · ${G.energy ?? '–'} of 5` : null, 'mind'],
      ['Alcohol, nicotine, cannabis, caffeine', [G.drinksT != null ? `${G.drinksT} drinks` : '', G.nic ? `nicotine ${G.nic}` : '', G.can ? `cannabis ${G.can}` : '', G.caf ? `${G.caf} mg caffeine` : ''].filter(Boolean).join(' · ') || null, 'substances'], ['Meals', G.meals ? `${G.meals} logged` : null, 'fuel'], ['Face scan pulse', G.faceHr != null ? `${G.faceHr} bpm` : null, 'face']];
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Today’s inputs</h2><span class="muted small">Stays on this device</span></div>
        <form data-submit="nr-save" class="stack-sm"><div class="form-grid">
          ${n('light', 'Daylight before midday (minutes)', 600, 5)}${n('screen', 'Feeds, games or betting (hours)', 24, 0.5)}
          ${n('people', 'Time with people, in person or on a call (minutes)', 1440, 5)}${n('nature', 'Time in nature (minutes)', 1440, 5)}
          ${n('calm', 'Slow breathing or meditation (minutes)', 600, 1)}${n('focus', 'Focused work, study or practice (minutes)', 1440, 5)}
          ${n('pain', 'Pain right now (0 to 10)', 10, 1)}</div>
          <fieldset class="nr-checks"><legend>Today I…</legend>${c('cold', 'had a cold shower or swim')}${c('music', 'listened to music I love')}${c('touch', 'had a hug or physical closeness')}${c('win', 'finished something hard')}${c('lonely', 'felt lonely')}${c('hungry', 'skipped meals or went hungry')}${c('bet', 'gambled or placed a bet')}</fieldset>
          <div class="row"><button class="btn sm">Save today</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Already in Myo</h2><span class="muted small">Read automatically</span></div>
        <ul class="nr-auto">${auto.map(([l, v, r]) => `<li><span>${esc(l)}</span>${v ? `<b>${esc(String(v))}</b>` : `<a href="#${r}" class="small">Add</a>`}</li>`).join('')}</ul>
        <p class="fine">Face scan pulse comes from the Face and voice page, which reads the colour changes your pulse makes in facial skin on this device.</p></section></div>`;
  }

  /* ── Predict: urge risk for the next 24 hours ── */
  const BLOCKS = 8, bOf = (d) => Math.floor(d.getHours() / 3);
  const GENERAL = [1.2, 0.6, 0.6, 0.8, 0.9, 1.1, 1.4, 1.4]; // 0-3, 3-6, … 21-24: evenings and late night carry more risk
  function personal(urges) {
    const since = Date.now() - 60 * 864e5, U = urges.filter((u) => Date.parse(u.at) >= since);
    if (U.length < 7) return null;
    const w = Array(BLOCKS).fill(0), wk = Array(BLOCKS).fill(0);
    U.forEach((u) => { const d = new Date(u.at), b = bOf(d), x = (num(u.n) || 5) / 10; w[b] += x; if ([0, 5, 6].includes(d.getDay())) wk[b] += x; });
    const W = w.reduce((a, b) => a + b, 0);
    return { rel: w.map((x) => ((x + 0.5) / (W + 4)) * BLOCKS), wkShare: W ? wk.reduce((a, b) => a + b, 0) / W : 0, n: U.length };
  }
  function forecast(s) {
    const d = read(), urges = d.urges || [], M = model(s), G = M.G, P = personal(urges);
    const st = [];
    if (G.hungry || (G.meals === 0 && new Date().getHours() >= 13)) st.push(['Hungry', 0.25]);
    if (G.stress != null && G.stress >= 4) st.push(['Stressed', 0.35]);
    if (G.lonely) st.push(['Lonely', 0.3]);
    if (G.sleepH != null && G.sleepH < 6.5) st.push(['Tired', 0.3]);
    if (G.mood != null && G.mood <= 2) st.push(['Low mood', 0.2]);
    if ((G.drinksY || 0) >= 5 || (G.drinksT || 0) > 0) st.push(['Alcohol lowers your guard', 0.25]);
    const da = M.sys.find((x) => x.k === 'da'); if (da && da.parts.length && da.score < 40) st.push(['Dopamine system under strain', 0.2]);
    if (G.trained === 'today') st.push(['Trained today', -0.15]);
    if ((G.people || 0) >= 30) st.push(['Time with people', -0.15]);
    if ((G.calm || 0) >= 5) st.push(['Calm practice', -0.1]);
    const sum = st.reduce((a, x) => a + x[1], 0), start = new Date(); start.setMinutes(0, 0, 0); start.setHours(Math.floor(start.getHours() / 3) * 3);
    const blocks = Array.from({ length: BLOCKS }, (_, i) => {
      const t = new Date(start.getTime() + i * 3 * 36e5), b = bOf(t), wkend = [0, 5, 6].includes(t.getDay());
      const base = P ? P.rel[b] : GENERAL[b] * (wkend && b >= 6 ? 1.2 : 1), decay = Math.max(0, 1 - i / 6);
      const r = base * (1 + sum * decay);
      return { t, b, r, band: r >= 1.6 ? 'bad' : r >= 1.0 ? 'warn' : 'good' };
    });
    return { blocks, st, P, n: urges.length };
  }
  function calibration(urges) {
    const P = personal(urges); if (!P) return null;
    const hot = P.rel.map((r, b) => (r >= 1 ? b : -1)).filter((b) => b >= 0), since = Date.now() - 28 * 864e5, U = urges.filter((u) => Date.parse(u.at) >= since);
    if (U.length < 5 || !hot.length || hot.length === BLOCKS) return null;
    const inHot = U.filter((u) => hot.includes(bOf(new Date(u.at)))).length;
    return { pct: Math.round((inHot / U.length) * 100), cover: Math.round((hot.length / BLOCKS) * 100), n: U.length };
  }
  function warnings(s) {
    const d = read(), out = [], keys = (n) => Array.from({ length: n }, (_, i) => dayKey(addDays(new Date(), -i)));
    const mood = (s.life && s.life.mood) || {}, k14 = keys(14).filter((k) => mood[k]), k7 = keys(7).filter((k) => mood[k]);
    const low = k14.filter((k) => num(mood[k].mood) != null && mood[k].mood <= 2).length;
    if (low >= 5) out.push(['warn', `Low mood on ${low} of the last 14 days you checked in.`, 'mind', 'Take the PHQ-9 on Mind']);
    const hi = k7.filter((k) => num(mood[k].stress) != null && mood[k].stress >= 4).length;
    if (hi >= 4) out.push(['warn', `High stress on ${hi} of the last 7 days.`, 'mind', 'Strategies on Mind']);
    const U = d.urges || [], w1 = U.filter((u) => Date.parse(u.at) >= Date.now() - 7 * 864e5), w2 = U.filter((u) => { const t = Date.parse(u.at); return t < Date.now() - 7 * 864e5 && t >= Date.now() - 14 * 864e5; });
    if (w1.length >= 4 && w1.length >= w2.length * 1.5 && w1.length > w2.length) out.push(['warn', `Urges went up from ${w2.length} to ${w1.length} this week.`, 'neuro', null]);
    const acted = w1.filter((u) => u.acted).length;
    if (w1.length >= 4 && acted / w1.length >= 0.5) out.push(['warn', `You acted on ${acted} of ${w1.length} urges this week. That’s a good moment to bring in support: a doctor, a counsellor or the SAMHSA helpline below.`, null, null]);
    const A = OS.areas ? OS.areas.read() : {}, L = (A.logs || {}).substances || [], k7s = keys(7);
    const drinks = L.filter((e) => k7s.includes(e.d)).reduce((a, e) => a + (num(e.drinks) || 0), 0), lim = s.profile && s.profile.sex === 'F' ? 7 : 14;
    if (drinks > lim) out.push(['warn', `${drinks} drinks in the last 7 days, above the heavy-drinking line of ${lim} a week.`, 'substances', 'Substances']);
    const nicDays = new Set(L.filter((e) => k7s.includes(e.d) && num(e.nic) > 0).map((e) => e.d)).size;
    if (nicDays >= 5) out.push(['warn', `Nicotine on ${nicDays} of the last 7 days. Free quit support doubles your chances.`, 'substances', 'Substances']);
    return out;
  }
  function predict(s) {
    const d = read(), T = d.targets || [], F = forecast(s), C = calibration(d.urges || []), W = warnings(s);
    const fmt = (t) => t.toLocaleTimeString([], { hour: 'numeric' }), lbl = (b) => `${fmt(b.t)}–${fmt(new Date(b.t.getTime() + 3 * 36e5))}`;
    const top = F.blocks.slice().sort((a, b) => b.r - a.r)[0], plans = (d.plan && d.plan.ifthen) || [];
    const recent = (d.urges || []).slice(-6).reverse(), BL = { good: 'Low', warn: 'Moderate', bad: 'High' };
    return `<section class="card"><div class="card-h"><h2>What are you working on?</h2><span class="muted small">Pick any</span></div>
        <div class="nr-chips">${TARGETS.map(([k, l]) => `<button type="button" class="chip-btn${T.includes(k) ? ' on' : ''}" aria-pressed="${T.includes(k)}" data-act="nr-target" data-k="${k}">${esc(l)}</button>`).join('')}</div></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Urge risk, next 24 hours</h2><span class="muted small">${F.P ? `From your ${F.P.n} logged urges` : 'General pattern until you log 7 urges'}</span></div>
        <div class="nr-fc" role="img" aria-label="Urge risk in 3-hour blocks for the next 24 hours">${F.blocks.map((b) => `<div class="nr-fc-b"><i class="nr-${b.band}" style="height:${Math.round(clamp(b.r / 2.2, 0.08, 1) * 100)}%"></i><span>${esc(fmt(b.t))}</span></div>`).join('')}</div>
        <ul class="sr">${F.blocks.map((b) => `<li>${esc(lbl(b))}: ${BL[b.band]}</li>`).join('')}</ul>
        <p class="small">Highest: <b>${esc(lbl(top))}</b> ${pill(top.band === 'good' ? 'good' : top.band, BL[top.band])}</p>
        ${F.st.length ? `<p class="small">Today: ${F.st.map(([l, v]) => `<span class="pill pill-${v > 0 ? 'warn' : 'good'}">${esc(l)}</span>`).join(' ')}</p>` : '<p class="small muted">No HALT signals today (hungry, angry or stressed, lonely, tired).</p>'}
        <p class="small"><b>Your plan for that window:</b> ${plans.length ? esc(`If ${plans[0].if}, then I will ${plans[0].then}.`) : 'Add an if-then plan on the Guide tab. Until then: delay 10 minutes, change the room, drink water, message someone.'}</p>
        ${C ? `<p class="fine">Is it right? ${C.pct}% of your last ${C.n} urges fell in the hours Myo rates moderate or high, which cover ${C.cover}% of the day${C.pct > C.cover ? '' : ', so it isn’t picking up much yet'}. It learned from these same urges, so trust it more after a few weeks of logs.</p>` : '<p class="fine">Once you’ve logged a few urges, Myo shows how often they land in the hours it flags.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Log an urge</h2><span class="muted small">Takes 15 seconds</span></div>
        <form data-submit="nr-urge" class="stack-sm"><div class="form-grid">
          <label class="field" for="nr-ut"><span>What for?</span><select id="nr-ut" name="t">${(T.length ? TARGETS.filter(([k]) => T.includes(k)) : TARGETS).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
          <label class="field" for="nr-un"><span>How strong (1 to 10)</span><input id="nr-un" name="n" type="number" min="1" max="10" step="1" value="5" required></label></div>
          <fieldset class="nr-checks"><legend>What set it off?</legend>${TRIG.map((x, i) => `<label class="nr-check"><input type="checkbox" name="g${i}"> ${esc(x)}</label>`).join('')}</fieldset>
          <fieldset class="nr-checks"><legend>Did you act on it?</legend><label class="nr-check"><input type="radio" name="a" value="0" checked> No, it passed</label><label class="nr-check"><input type="radio" name="a" value="1"> Yes</label></fieldset>
          <label class="field" for="nr-uh"><span>What helped, if anything</span><input id="nr-uh" name="h" maxlength="120"></label>
          <div class="row"><button class="btn sm">Save</button><button type="button" class="btn ghost sm" data-act="nr-tab" data-t="guide">Ride it out with the timer</button></div></form>
        ${recent.length ? `<ul class="mind-hist">${recent.map((u) => `<li><span>${esc(new Date(u.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</span><b>${esc(TNAME[u.t] || u.t)}</b><span class="num">${esc(String(u.n))}/10</span>${pill(u.acted ? 'warn' : 'good', u.acted ? 'acted' : 'passed')}</li>`).join('')}</ul><button class="btn ghost sm" data-act="nr-urge-clear">Clear urge log</button>` : ''}</section></div>
      <section class="card"><div class="card-h"><h2>Early warning signs</h2><span class="muted small">Last 7 to 14 days</span></div>
        ${W.length ? `<ul class="nr-list">${W.map(([st, t, r, l]) => `<li>${pill(st, 'Check in')} <span>${esc(t)}</span>${r && l ? ` <a class="small" href="#${r}">${esc(l)}</a>` : ''}</li>`).join('')}</ul>` : '<p class="small">Nothing stands out in what you’ve logged.</p>'}
        <p class="fine">These are prompts to check in, not diagnoses. Myo can’t tell whether something is an illness or an addiction; a clinician can.</p></section>
      ${help()}`;
  }

  /* ── Guide: intrinsic and extrinsic, if-then plans, urge timer, 8 weeks ── */
  function guide() {
    const d = read(), P = d.plan || {}, V = P.values || [], E = P.env || {}, Wk = P.weeks || {}, I = P.ifthen || [];
    const imp = num(P.imp), conf = num(P.conf), doneW = Object.values(Wk).filter(Boolean).length;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Your reasons</h2><span class="muted small">Intrinsic motivation</span></div>
        <p class="small">Change lasts longest when it comes from your own reasons and values, not pressure. Pick up to three values this change serves.</p>
        <div class="nr-chips">${VALUES.map((v) => `<button type="button" class="chip-btn${V.includes(v) ? ' on' : ''}" aria-pressed="${V.includes(v)}" data-act="nr-value" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>
        <form data-submit="nr-why" class="stack-sm">
          <label class="field" for="nr-why"><span>Why does this matter to you?</span><textarea id="nr-why" name="why" rows="3" maxlength="400">${esc(P.why || '')}</textarea></label>
          <div class="form-grid"><label class="field" for="nr-imp"><span>How important is it, 0 to 10?</span><input id="nr-imp" name="imp" type="number" min="0" max="10" value="${imp ?? ''}"></label>
          <label class="field" for="nr-conf"><span>How confident are you, 0 to 10?</span><input id="nr-conf" name="conf" type="number" min="0" max="10" value="${conf ?? ''}"></label></div>
          <button class="btn sm">Save</button></form>
        ${imp != null && imp >= 2 ? `<p class="small">Why a ${imp} and not a ${imp - 2}? Your answer is your own best reason.</p>` : ''}
        ${conf != null && conf < 7 ? '<p class="small">What would move your confidence up one point? Often it’s a smaller first step or one person on your side.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>Shape your surroundings</h2><span class="muted small">Extrinsic levers</span></div>
        <p class="small">Cues, friction, rewards and people steer behaviour more than willpower. Tick what you’ve done.</p>
        <ul class="nr-env">${ENV.map((t, i) => `<li><label class="nr-check"><input type="checkbox" data-change="nr-env" data-i="${i}" ${E[i] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul></section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>If-then plans</h2><span class="muted small">Decide before the moment</span></div>
        <p class="small">Plans in the form “if this happens, then I will do that” roughly double the follow-through of a plain goal across many studies.</p>
        ${I.length ? `<ul class="nr-list">${I.map((x, i) => `<li><span>If <b>${esc(x.if)}</b>, then I will <b>${esc(x.then)}</b>.</span><button class="btn ghost sm" data-act="nr-ifthen-x" data-i="${i}" aria-label="Remove this plan">Remove</button></li>`).join('')}</ul>` : ''}
        <form data-submit="nr-ifthen" class="form-grid"><label class="field" for="nr-if"><span>If…</span><input id="nr-if" name="if" maxlength="80" required placeholder="it’s 9 pm and I’m bored"></label>
          <label class="field" for="nr-then"><span>then I will…</span><input id="nr-then" name="then" maxlength="80" required placeholder="make tea and call Sam"></label><div class="form-end"><button class="btn sm">Add plan</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Ride out an urge</h2><span class="muted small">10 minutes</span></div>
        <p class="small">Urges rise, peak and fade if you don’t feed them. Notice where you feel it, breathe, and watch it change.</p>
        <div class="nr-timer" id="nr-timer" aria-live="polite">${N.timer ? '' : '<b class="num">10:00</b><span class="small muted">Ready</span>'}</div>
        <div class="row">${N.timer ? '<button class="btn ghost sm" data-act="nr-timer-stop">Stop</button>' : '<button class="btn sm" data-act="nr-timer">Start the timer</button>'}</div></section></div>
      <section class="card"><div class="card-h"><h2>Rewire in 8 weeks</h2><span class="muted small">${doneW} of 8 done</span></div>
        <p class="small">Habits are learned loops of cue, routine and reward. With repetition, sleep and a better routine in the middle, the brain rebuilds the loop. One focus a week:</p>
        <ol class="nr-weeks">${WEEKS.map(([t, b], i) => `<li class="${Wk[i] ? 'done' : ''}"><label class="nr-check"><input type="checkbox" data-change="nr-week" data-i="${i}" ${Wk[i] ? 'checked' : ''}> <b>Week ${i + 1}: ${esc(t)}</b></label><span class="small block">${esc(b)}</span></li>`).join('')}</ol></section>`;
  }

  const SOURCES = [
    ['Volkow et al. 2012: sleep deprivation lowers dopamine D2/D3 receptor availability (J Neurosci)', 'Evidence that sleep deprivation downregulates dopamine D2R in ventral striatum in the human brain'],
    ['Leproult et al. 1997: sleep loss raises cortisol the next evening (Sleep)', 'Sleep loss results in an elevation of cortisol levels the next evening'],
    ['Lambert et al. 2002: sunlight, season and brain serotonin turnover (Lancet)', 'Effect of sunlight and season on serotonin turnover in the brain'],
    ['Schultz, Dayan and Montague 1997: dopamine as a reward-prediction signal (Science)', 'A neural substrate of prediction and reward'],
    ['Salimpoor et al. 2011: dopamine release at peak emotion in music (Nat Neurosci)', 'Anatomically distinct dopamine release during anticipation and experience of peak emotion to music'],
    ['Šrámek et al. 2000: cold water immersion, noradrenaline and dopamine (Eur J Appl Physiol)', 'Human physiological responses to immersion into water of different temperatures'],
    ['Siebers et al. 2021: exercise euphoria and endocannabinoids (Psychoneuroendocrinology)', 'Exercise-induced euphoria and anxiolysis do not depend on endogenous opioids in humans'],
    ['Manninen et al. 2017: social laughter releases endogenous opioids (J Neurosci)', 'Social laughter triggers endogenous opioid release in humans'],
    ['Hunter, Gillespie and Chen 2019: nature experiences lower salivary cortisol (Front Psychol)', 'Urban nature experiences reduce stress in the context of daily life based on salivary biomarkers'],
    ['Koob and Volkow 2016: the neurobiology of addiction (Lancet Psychiatry)', 'Neurobiology of addiction: a neurocircuitry analysis'],
    ['Ryan and Deci 2000: self-determination theory, intrinsic motivation (Am Psychol)', 'Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being'],
    ['Gollwitzer and Sheeran 2006: if-then plans, a meta-analysis', 'Implementation intentions and goal achievement: a meta-analysis of effects and processes'],
    ['Bowen and Marlatt 2009: urge surfing (Psychol Addict Behav)', 'Surfing the urge: brief mindfulness-based intervention for college student smokers']
  ];
  const how = () => `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How the model works</h2></div>
      <p class="small">Everything that reaches your brain is an input: light through your eyes, sound, touch, food, caffeine, alcohol and other substances, movement, sleep, the people around you and the stress you carry. Myo reads the inputs it already holds (sleep, HRV and resting heart rate from wearables, training, Mind check-ins, the Substances and Connection logs, meals, the face-scan pulse) plus what you log here.</p>
      <p class="small">Each input has a direction and a size for each system, taken from human studies, listed below. A system’s gauge adds them up: the middle is neutral, right is supported, left is under strain. The list under each gauge shows the inputs behind it.</p>
      <p class="small">The face-scan pulse comes from Myo’s Face and voice page, inspired by research on reading facial skin micro-movements (Q.ai’s field). Myo isn’t affiliated with Q.ai. Video stays on your device.</p></section>
    <section class="card"><div class="card-h"><h2>What it can’t do</h2></div>
      <ul class="nr-list"><li>It can’t measure dopamine, serotonin or any brain chemical. Nothing you can wear or hold can; research uses PET scans or probes during surgery.</li>
      <li>It can’t diagnose depression, addiction or any other condition, and it isn’t a treatment.</li>
      <li>It leaves medicines out on purpose. Myo never suggests starting, stopping or changing one.</li>
      <li>It never stimulates your brain or body.</li>
      <li>Urge forecasts learn from your own log; with few entries they use a general evening-heavy pattern.</li></ul>
      <p class="fine">Stopping alcohol, benzodiazepines or opioids suddenly after daily use can be dangerous. Talk to a doctor first.</p></section></div>
    <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">Opens a PubMed search for each paper</span></div>
      <ul class="nr-src">${SOURCES.map(([l, t]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(t)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join('')}</ul></section>`;

  const help = () => `<section class="card"><div class="card-h"><h2>Support</h2><span class="muted small">United States, free</span></div>
      <ul class="mind-help"><li><b>SAMHSA National Helpline</b><span><a href="tel:18006624357">1-800-662-4357</a>: treatment referral for substance use and mental health, 24/7, confidential.</span></li>
      <li><b>Gambling</b><span>Call or text <a href="tel:18005224700">1-800-GAMBLER</a> (1-800-522-4700).</span></li>
      <li><b>Quitline</b><span><a href="tel:18007848669">1-800-QUIT-NOW</a>: free help to stop smoking or vaping.</span></li>
      <li><b>In crisis</b><span>Call or text <a href="tel:988">988</a>. In an emergency call <a href="tel:911">911</a>.</span></li>
      <li><b>Find treatment</b><span><a href="https://findtreatment.gov" target="_blank" rel="noopener">findtreatment.gov</a></span></li></ul></section>`;

  /* ── urge timer: 10 minutes, paced breathing (in 4, out 6) ── */
  function paintTimer() {
    const el = document.getElementById('nr-timer'), T = N.timer;
    if (!T) return;
    if (!el) { clearInterval(T.id); N.timer = null; return; }
    const left = Math.max(0, T.end - Date.now()), m = Math.floor(left / 6e4), sec = Math.floor((left % 6e4) / 1e3);
    const ph = Math.floor((Date.now() - T.start) / 1e3) % 10;
    if (!left) { clearInterval(T.id); N.timer = null; el.innerHTML = '<b>Ten minutes done.</b><span class="small">Did it pass?</span><div class="row"><button class="btn sm" data-act="nr-timer-done" data-a="0">It passed</button><button class="btn ghost sm" data-act="nr-timer-done" data-a="1">I acted on it</button></div>'; return; }
    el.innerHTML = `<b class="num">${m}:${String(sec).padStart(2, '0')}</b><span class="nr-breath ${ph < 4 ? 'in' : 'out'}">${ph < 4 ? 'Breathe in…' : 'Breathe out slowly…'}</span>`;
  }

  OS.register('neuro', {
    title: 'Brain chemistry', icon: 'chem',
    render(s) {
      const body = { now, log: logTab, predict, guide, how }[N.tab](s);
      return `${OS.ui.head('Neuromodulators · urges · behaviour', 'Brain chemistry', 'What today’s inputs push on in your brain, the hours when urges are most likely, and help to change habits for good. A model built from your data, not a brain scan. It stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Brain chemistry">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${N.tab === k}" data-act="nr-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  const save = (fn) => { const d = read(); fn(d); write(d); };
  OS.act('nr-tab', (el, e) => { if (e) e.preventDefault(); N.tab = el.dataset.t; OS.render(); if (N.tab === 'guide' && N.timer) paintTimer(); });
  OS.act('nr-save', (f) => {
    const fd = new FormData(f), rec = {};
    ['light', 'screen', 'people', 'nature', 'calm', 'focus', 'pain'].forEach((k) => { const v = num(fd.get(k)); if (v != null) rec[k] = k === 'pain' ? clamp(Math.round(v), 0, 10) : Math.max(0, v); });
    ['cold', 'music', 'touch', 'win', 'lonely', 'hungry', 'bet'].forEach((k) => { if (fd.get(k)) rec[k] = true; });
    save((d) => { d.days = d.days || {}; d.days[dayKey()] = rec; const keep = Object.keys(d.days).sort().slice(-180); d.days = Object.fromEntries(keep.map((k) => [k, d.days[k]])); });
    N.tab = 'now'; OS.render(); OS.toast('Saved on this device');
  });
  OS.act('nr-target', (el) => save((d) => { const T = new Set(d.targets || []); T.has(el.dataset.k) ? T.delete(el.dataset.k) : T.add(el.dataset.k); d.targets = [...T]; }) || OS.render());
  OS.act('nr-urge', (f) => {
    const fd = new FormData(f), trig = TRIG.filter((_, i) => fd.get('g' + i));
    const u = { at: new Date().toISOString(), t: String(fd.get('t') || 'other'), n: clamp(Math.round(num(fd.get('n')) || 5), 1, 10), trig, acted: fd.get('a') === '1', h: String(fd.get('h') || '').trim().slice(0, 120) };
    save((d) => { d.urges = (d.urges || []).concat([u]).slice(-1000); });
    OS.render(); OS.toast(u.acted ? 'Logged. Every log makes the forecast sharper.' : 'Logged. Well done riding it out.');
  });
  OS.act('nr-urge-clear', () => { if (!confirm('Delete your urge log from this device?')) return; save((d) => { d.urges = []; }); OS.render(); });
  OS.act('nr-value', (el) => save((d) => { d.plan = d.plan || {}; const V = new Set(d.plan.values || []), v = el.dataset.v; if (V.has(v)) V.delete(v); else if (V.size < 3) V.add(v); else OS.toast('Pick up to three'); d.plan.values = [...V]; }) || OS.render());
  OS.act('nr-why', (f) => { const fd = new FormData(f); save((d) => { d.plan = d.plan || {}; d.plan.why = String(fd.get('why') || '').trim().slice(0, 400); const i = num(fd.get('imp')), c = num(fd.get('conf')); d.plan.imp = i == null ? null : clamp(Math.round(i), 0, 10); d.plan.conf = c == null ? null : clamp(Math.round(c), 0, 10); }); OS.render(); OS.toast('Saved on this device'); });
  OS.act('nr-ifthen', (f) => { const fd = new FormData(f), a = String(fd.get('if') || '').trim(), b = String(fd.get('then') || '').trim(); if (!a || !b) return; save((d) => { d.plan = d.plan || {}; d.plan.ifthen = (d.plan.ifthen || []).concat([{ if: a.slice(0, 80), then: b.slice(0, 80) }]).slice(-12); }); OS.render(); });
  OS.act('nr-ifthen-x', (el) => { save((d) => { d.plan = d.plan || {}; (d.plan.ifthen || []).splice(+el.dataset.i, 1); }); OS.render(); });
  OS.change('nr-env', (el) => save((d) => { d.plan = d.plan || {}; d.plan.env = d.plan.env || {}; d.plan.env[el.dataset.i] = el.checked; }));
  OS.change('nr-week', (el) => { save((d) => { d.plan = d.plan || {}; d.plan.weeks = d.plan.weeks || {}; d.plan.weeks[el.dataset.i] = el.checked; }); OS.render(); });
  OS.act('nr-timer', () => { const t = Date.now(); N.timer = { start: t, end: t + 6e5, id: setInterval(paintTimer, 500) }; OS.render(); paintTimer(); });
  OS.act('nr-timer-stop', () => { if (N.timer) clearInterval(N.timer.id); N.timer = null; OS.render(); });
  OS.act('nr-timer-done', (el) => {
    const acted = el.dataset.a === '1';
    save((d) => { const U = d.urges || [], last = U[U.length - 1]; if (last && Date.now() - Date.parse(last.at) < 30 * 6e4) { last.acted = acted; last.h = last.h || 'Urge timer'; } else U.push({ at: new Date().toISOString(), t: (d.targets || [])[0] || 'other', n: 5, trig: [], acted, h: 'Urge timer' }); d.urges = U.slice(-1000); });
    OS.render(); OS.toast(acted ? 'Logged. Tomorrow is a new try.' : 'It passed. That’s the loop getting weaker.');
  });

  OS.neuro = {
    read, model, forecast,
    status(s) {
      try { const M = model(s), n = M.sys.filter((x) => x.band[0] === 'warn').length; return !M.used ? ['Log today to see your brain chemistry', 'muted'] : n ? [`${n} system${n > 1 ? 's' : ''} under strain today`, 'warn'] : ['No system under strain today', 'good']; } catch { return null; }
    }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MARKETPLACE: tests, supplements, devices and people, matched to your data and graded by evidence ═══
   Four shelves plus "For you", which matches listings to what Myo already knows (labs and their age, lab values
   under the supplement gates on the Stack page, training, wearables, age, blood pressure readings, Mind and
   Substances check-ins) and says why. Every listing carries an evidence grade, a rough price band and honest ways
   to get it today. Inspired by membership health-testing services (a full-body blood panel, add-on tests, a
   protocol and a store); Myo isn't affiliated with any of them.
   Myo sells nothing yet and has no store partners: listings describe what to buy and where, and partner offers will
   appear only after review against the standards on the Sell on Myo tab. No paid placement: matches come from
   your data and the evidence. Never sold here: prescription medicines, peptides, hormones, SARMs, or anything that
   claims to diagnose, treat, cure or prevent disease. Myo never suggests a medicine or an interaction.
   Privacy: saved items stay on this device (localStorage "myo-market"). */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-market';
  const CONTACT = 'hahmed035@gmail.com'; // the business contact the website and start page already publish
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const TABS = [['you', 'For you'], ['tests', 'Tests'], ['supps', 'Supplements'], ['devices', 'Devices'], ['people', 'People'], ['sell', 'Sell on Myo']];
  const K = { tab: 'you' };
  const GRADE = { A: ['good', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Limited evidence'], D: ['bad', 'Weak or unproven'], own: ['muted', 'Made by Merakinetics'] };
  const PRICE = { $: 'Under $100', $$: '$100 to $500', $$$: '$500 to $1,000', $$$$: 'Over $1,000' };

  // [id, shelf, name, what it is, grade, price band, ways to get it, Myo page, caution, link]
  const L = (id, shelf, name, what, grade, price, get, route, caution, link) => ({ id, shelf, name, what, grade, price, get, route, caution, link });
  const LIST = [
    L('panel', 'tests', 'Full-body blood panel', 'About 100 markers from one blood draw: heart, blood sugar, inflammation, hormones, thyroid, nutrients, liver, kidneys and blood count. Every result lands in your Health record and scorecard.', 'A', '$$',
      ['Ask your doctor: much of it may be covered by insurance', 'A direct-to-consumer lab-testing service: one visit to a lab, results in about a week', 'Already tested? Upload the PDF to your Health record'], 'record'),
    L('apob', 'tests', 'ApoB and Lp(a)', 'The two strongest blood markers of heart risk alongside LDL. Lp(a) is set by your genes, so one test in your life is usually enough.', 'A', '$',
      ['Ask your doctor to add them to your next blood test', 'Most lab-testing services offer both'], 'record'),
    L('cgm', 'tests', '14-day glucose sensor (CGM)', 'See how meals, sleep, stress and training move your blood sugar. In the US, some sensors are sold without a prescription.', 'C', '$$',
      ['Over the counter in the US, or through your doctor'], 'fuel', 'In people without diabetes the health benefit is still being studied. Use it to learn, not to chase a flat line.'),
    L('dexa', 'tests', 'DEXA body composition scan', 'Fat, lean mass and bone density by body region: the reference Myo checks your smart scale against.', 'B', '$$',
      ['Imaging centres, sports-science labs and some gyms; a doctor can order one for bone density'], 'bodycomp', 'Uses a very small dose of X-rays.'),
    L('vo2', 'tests', 'VO₂ max test', 'Your aerobic ceiling, one of the strongest predictors of a long life. Done on a treadmill or bike with a mask.', 'B', '$$',
      ['Sports-medicine clinics, university labs and performance centres'], 'training'),
    L('cac', 'tests', 'Coronary calcium scan (CAC)', 'A low-dose CT that shows calcified plaque in the heart’s arteries. Helps decide on prevention from about age 40.', 'B', '$',
      ['Ask your doctor; many imaging centres offer it for a set price'], 'heart', 'Uses a small dose of radiation. Not useful if you already know you have heart disease.'),
    L('sleeptest', 'tests', 'Home sleep apnea test', 'For loud snoring, gasping at night or heavy daytime sleepiness. Untreated sleep apnea strains the heart and brain.', 'A', '$$',
      ['Needs a doctor’s order in the US; a sleep specialist can arrange it'], 'sleep'),
    L('dna', 'tests', 'Genome or DNA test', 'Worth it for a few medical genes (such as BRCA1/2 and Lynch syndrome), ideally with a genetic counsellor. Diet and fitness reports from DNA are weak.', 'C', '$$',
      ['Through a doctor or genetic counsellor for medical genes', 'Consumer DNA services for ancestry and general reports'], 'record', 'Results can affect your relatives and some kinds of insurance. Read who can see your data before you test.'),
    L('gut', 'tests', 'Gut microbiome stool test', 'Interesting to see, but results don’t yet guide treatment for most people.', 'D', '$$',
      ['Consumer testing services'], 'gut'),
    L('mced', 'tests', 'Multi-cancer blood test', 'Looks for signals of many cancers in one blood draw. Not yet shown to save lives; it misses many early cancers and can raise false alarms.', 'D', '$$$',
      ['Some doctors and testing services offer it'], 'cancer', 'It doesn’t replace the screening on your Cancer screening plan.'),
    L('ring', 'devices', 'Sleep and recovery ring', 'Sleep, HRV, resting heart rate and skin temperature every night, with no screen to distract you. Myo syncs the rings listed on Wearables.', 'B', '$$$',
      ['Online or from electronics shops; check Wearables for the ones Myo syncs'], 'wearables', 'Many charge a monthly fee for full data.'),
    L('strap', 'devices', 'Recovery strap or smartwatch', 'All-day heart rate, sleep and training load from the wrist.', 'B', '$$',
      ['Online or from electronics shops'], 'wearables'),
    L('chest', 'devices', 'Chest-strap heart rate monitor', 'The most accurate heart rate during hard training. Pairs over Bluetooth with Myo’s live sensors.', 'A', '$',
      ['Sports and electronics shops'], 'stream'),
    L('bp', 'devices', 'Validated blood pressure cuff', 'An upper-arm cuff that has passed accuracy testing. Home readings spot high blood pressure better than one clinic reading.', 'A', '$',
      ['Pharmacies and online; check the model is on the US validated device list first'], 'record', null, ['US validated device list', 'https://www.validatebp.org']),
    L('scale', 'devices', 'Smart scale', 'Your weight trend every morning. Body-fat numbers are rough, so Myo offsets them against a DEXA.', 'B', '$',
      ['Online or from electronics shops'], 'bodycomp'),
    L('lightbox', 'devices', 'Light therapy box (10,000 lux)', 'Bright morning light for winter low mood and for shifting your body clock.', 'B', '$',
      ['Online or pharmacies'], 'sleep', 'Ask a doctor first if you have bipolar disorder or an eye condition.'),
    L('oxi', 'devices', 'Pulse oximeter', 'Your oxygen level at home when you’re ill.', 'B', '$',
      ['Pharmacies'], 'lungs', 'Readings can be less accurate on darker skin. Trust symptoms like breathlessness over the number.'),
    L('mk', 'devices', 'Merakinetics machines', 'APS Machine, ISO Flow and Dumbbell Hangers send every rep, force and range of motion to Myo.', 'own', 'Preorder',
      ['Preorder from Merakinetics'], 'machines', null, ['Merakinetics website', 'https://merakinetics-inc.github.io/MERAKINETICS/']),
    L('coach', 'people', 'Myo-certified coach', 'Coaches who have passed Myo Academy can read your plan and adjust it with you.', null, null,
      ['Certified coaches will be listed here once the first cohort finishes'], 'care'),
    L('rd', 'people', 'Registered dietitian', 'Food plans for weight, gut problems, diabetes, sport or eating difficulties. Look for RD or RDN after the name.', null, null,
      ['Find one by location and speciality'], 'fuel', null, ['Find a nutrition expert (eatright.org)', 'https://www.eatright.org/find-a-nutrition-expert']),
    L('therapist', 'people', 'Licensed therapist', 'CBT and similar talking therapies for anxiety, low mood, stress and habits. Look for a licence: psychologist (PhD or PsyD), LCSW, LPC or LMFT.', null, null,
      ['Search by state and speciality'], 'mind', null, ['Psychologist locator (APA)', 'https://locator.apa.org/']),
    L('treat', 'people', 'Substance use treatment', 'Counselling and, for alcohol or opioids, medicines prescribed by doctors that make recovery more likely.', null, null,
      ['SAMHSA helpline 1-800-662-4357, free and confidential', 'Search licensed providers near you'], 'neuro', null, ['findtreatment.gov', 'https://findtreatment.gov']),
    L('pt', 'people', 'Physical therapist', 'Pain, injuries, surgery recovery and movement problems. Look for DPT after the name.', null, null,
      ['Search by location'], 'pt', null, ['Find a PT (ChoosePT)', 'https://www.choosept.com/find-a-pt']),
    L('sleepdoc', 'people', 'Sleep specialist', 'Insomnia that lasts, snoring with tiredness, or a body clock that won’t shift.', null, null,
      ['Accredited sleep centres'], 'sleep', null, ['Find a sleep centre (AASM)', 'https://sleepeducation.org/sleep-center/']),
    L('doctor', 'people', 'Primary care doctor', 'Brings your labs, scans and prescriptions together. Myo’s visit sheet helps you make the most of the visit.', null, null,
      ['Your insurer’s directory, or a direct primary care or concierge practice'], 'care')
  ];
  const byId = Object.fromEntries(LIST.map((x) => [x.id, x]));

  /* ── matching ── */
  const mk = (s, id) => (s.markers || []).find((m) => m.id === id && m.value != null && m.value !== '');
  function medsCount(s) { return ((s.record && s.record.hist && s.record.hist.meds) || []).length; }
  function matches(s) {
    const out = [], add = (id, why, kind) => { if (!out.some((x) => x.id === id)) out.push({ id, why, kind: kind || 'list' }); };
    const age = s.labsDate ? Math.round((Date.now() - Date.parse(s.labsDate + 'T12:00:00')) / 864e5) : null, every = s.retestDays || 90;
    if (age == null) add('panel', 'Myo has no lab results for you yet. One panel fills most of your Health record.');
    else if (age > every) add('panel', `Your last labs were ${age} days ago; you retest every ${every} days.`);
    if (!mk(s, 'apob') || !mk(s, 'lpa')) add('apob', `Your record has no ${!mk(s, 'apob') && !mk(s, 'lpa') ? 'ApoB or Lp(a)' : !mk(s, 'apob') ? 'ApoB' : 'Lp(a)'} result.`);
    const S = (OS.stack && OS.stack.SUPPS) || [];
    S.filter((x) => x.lab && x.lab[1] === 'lt').forEach((x) => { const m = mk(s, x.lab[0]); if (m && +m.value < x.lab[2]) add('s:' + x.id, `Your ${m.name} is ${m.value}${m.unit === '%' ? '%' : m.unit ? ' ' + m.unit : ''}, under ${x.lab[2]}. Retest in about 3 months.`, 'supp'); });
    const T = s.training || {}, per = (T.program && T.program.perWeek) || 0;
    if ((T.log || []).length && per) add('s:creatine', `You train about ${per} times a week. Creatine is the best-supported strength supplement.`, 'supp');
    const W = s.wearables || {};
    if (!Object.values(W).some(Boolean)) add('ring', 'No wearable is connected, so Myo can’t see your sleep or recovery.');
    if (!((s.record && s.record.vitals) || []).some((v) => v && v.sbp)) add('bp', 'There are no blood pressure readings in your record.');
    const yrs = s.profile && +s.profile.age;
    if (yrs >= 40) { add('cac', `At ${yrs}, a calcium score can help you and your doctor decide on heart prevention.`); add('vo2', `At ${yrs}, aerobic fitness is one of the strongest levers on a long life.`); }
    if (s.profile && ['cut', 'recomp'].includes(s.profile.goal)) add('dexa', 'Your goal is to change body composition. A DEXA gives a true starting point.');
    try { const M = OS.mind && OS.mind.latest(); if (M && M.status !== 'good') add('therapist', `Your latest ${M.label} was ${M.band.toLowerCase()}.`); } catch { /* no Mind */ }
    try { const st = OS.neuro && OS.neuro.read(), U = (st && st.urges) || [], w = U.filter((u) => Date.parse(u.at) >= Date.now() - 7 * 864e5); if (w.length >= 4 && w.filter((u) => u.acted).length / w.length >= 0.5) add('treat', 'You acted on most of the urges you logged this week.'); } catch { /* no Brain chemistry */ }
    return out;
  }

  /* ── cards ── */
  const saved = () => read().saved || {};
  function card(x, why) {
    const g = x.grade && GRADE[x.grade], sv = !!saved()[x.id];
    return `<article class="card mk-card">
      <div class="card-h"><h3>${esc(x.name)}</h3><button class="btn ghost sm" data-act="mk-save" data-id="${x.id}" aria-pressed="${sv}">${sv ? 'Saved' : 'Save'}</button></div>
      ${why ? `<p class="mk-why">${icon('target', 14)} ${esc(why)}</p>` : ''}
      <p class="small">${esc(x.what)}</p>
      <div class="row">${g ? pill(g[0], x.grade === 'own' ? g[1] : `${x.grade} · ${g[1]}`) : ''}${x.price ? `<span class="pill pill-muted">${esc(PRICE[x.price] || x.price)}</span>` : ''}</div>
      <details class="mk-get"><summary>How to get it</summary><ul>${x.get.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${x.caution ? `<p class="small mk-caution">${esc(x.caution)}</p>` : ''}
        <div class="row">${x.link ? `<a class="btn ghost sm" href="${esc(x.link[1])}" target="_blank" rel="noopener">${esc(x.link[0])}</a>` : ''}${x.route && OS.views[x.route] ? `<a class="btn ghost sm" href="#${x.route}">Open ${esc(OS.views[x.route].title)}</a>` : ''}</div></details></article>`;
  }
  function suppCard(x, why) {
    const g = GRADE[x.grade] || GRADE.C, sv = !!saved()['s:' + x.id];
    return `<article class="card mk-card">
      <div class="card-h"><h3>${esc(x.name)}</h3><button class="btn ghost sm" data-act="mk-save" data-id="s:${x.id}" aria-pressed="${sv}">${sv ? 'Saved' : 'Save'}</button></div>
      ${why ? `<p class="mk-why">${icon('target', 14)} ${esc(why)}</p>` : ''}
      <p class="small">${esc(x.does)}</p>
      <div class="row">${pill(g[0], `${x.grade} · ${g[1]}`)}<span class="pill pill-muted">Under $100</span></div>
      <details class="mk-get"><summary>How to get it</summary><ul><li>Choose a product certified by NSF Certified for Sport, Informed Sport or USP Verified: independent labs check what’s in it.</li><li>Dose and timing are on the Stack page.</li></ul>
        ${x.id === 'iron' ? '<p class="small mk-caution">Only take iron if a blood test shows you’re low. Too much iron is harmful.</p>' : ''}
        <div class="row"><a class="btn ghost sm" href="#enhance">Open Stack</a></div></details></article>`;
  }
  const medsNote = (s) => { const n = medsCount(s); return `<div class="banner mk-meds">${n ? `<strong>You have ${n} medicine${n > 1 ? 's' : ''} in your Health record.</strong> ` : ''}Ask a pharmacist before starting any supplement: some change how medicines work. Myo doesn’t check interactions or suggest medicines.</div>`; };

  function you(s) {
    const M = matches(s), sv = Object.keys(saved()), S = (OS.stack && OS.stack.SUPPS) || [];
    const show = (m) => m.kind === 'supp' ? (() => { const x = S.find((y) => 's:' + y.id === m.id); return x ? suppCard(x, m.why) : ''; })() : byId[m.id] ? card(byId[m.id], m.why) : '';
    const savedCards = sv.map((id) => id.startsWith('s:') ? (() => { const x = S.find((y) => 's:' + y.id === id); return x ? suppCard(x) : ''; })() : byId[id] ? card(byId[id]) : '').join('');
    return `${M.length ? `<h2 class="mk-h">Picked for you <span class="muted small">${M.length} from your data</span></h2><div class="mk-grid">${M.map(show).join('')}</div>` : '<section class="card"><p class="small">Nothing stands out from your data right now. Browse the shelves, or add labs and a wearable so Myo can match more.</p></section>'}
      ${M.some((m) => m.kind === 'supp') ? medsNote(s) : ''}
      <h2 class="mk-h">Saved <span class="muted small">${sv.length ? `${sv.length} on this device` : 'nothing yet'}</span></h2>
      ${sv.length ? `<div class="mk-grid">${savedCards}</div>` : '<p class="small muted">Tap Save on anything you want to come back to.</p>'}`;
  }
  const shelf = (name) => () => `<div class="mk-grid">${LIST.filter((x) => x.shelf === name).map((x) => card(x)).join('')}</div>`;
  function supps(s) {
    const S = ((OS.stack && OS.stack.SUPPS) || []).filter((x) => ['A', 'B'].includes(x.grade));
    return `${medsNote(s)}<div class="mk-grid">${S.map((x) => suppCard(x)).join('')}</div>
      <p class="fine">Only supplements with strong or good evidence are listed. The rest, and what each grade means, are on the Stack page.</p>`;
  }
  function sell() {
    const body = encodeURIComponent('Company:\nWebsite:\nWhat you would list:\nEvidence or third-party testing:\nPrices and shipping regions:\n');
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Listing standards</h2></div>
        <ul class="nr-list">
          <li>Every listing shows its evidence grade, set by Myo, not the seller.</li>
          <li>Supplements must be third-party tested (NSF Certified for Sport, Informed Sport or USP Verified).</li>
          <li>Devices must say what they measure and how accurate they are. Blood pressure cuffs must be on the validated device list.</li>
          <li>Tests must be run by a CLIA-certified lab (US) with results a member can upload to Myo.</li>
          <li>People must hold a current licence or certificate, which Myo checks.</li>
          <li>Clear prices, shipping and refund terms. HSA or FSA eligibility only where it’s true.</li>
          <li>Any referral fee is shown on the listing. No paid placement: matches come from the member’s data and the evidence.</li>
          <li>Sellers never receive a member’s data. A member chooses what to share with each order.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Never sold on Myo</h2></div>
        <ul class="nr-list"><li>Prescription medicines, peptides, hormones (including testosterone and growth hormone) and SARMs</li>
          <li>Anything that claims to diagnose, treat, cure or prevent a disease</li>
          <li>Food-sensitivity (IgG) tests, and “toxin” panels without a known exposure</li>
          <li>IV drips and “detox” products</li>
          <li>Anything that stimulates the brain or body</li></ul>
        <p class="fine">Myo never starts, stops or doses medicines, so it doesn’t sell them either.</p>
        <div class="card-h"><h2>Apply</h2></div>
        <p class="small">Myo reviews every seller and every listing by hand. Tell us what you’d list and how it’s tested.</p>
        <a class="btn sm" href="mailto:${CONTACT}?subject=${encodeURIComponent('Sell on Myo')}&body=${body}">Email us to apply</a></section></div>`;
  }

  OS.register('market', {
    title: 'Marketplace', icon: 'bag',
    render(s) {
      const body = { you, tests: shelf('tests'), supps, devices: shelf('devices'), people: shelf('people'), sell }[K.tab](s);
      return `${OS.ui.head('Tests · supplements · devices · people', 'Marketplace', 'What’s worth buying for your health, matched to your data and graded by evidence, with honest ways to get it.')}
        <div class="banner mk-honest"><strong>Myo doesn’t sell anything yet.</strong> Each listing says what to look for and how to get it today. Partner offers will appear here only after they pass Myo’s review. Nothing is paid placement.</div>
        <div class="seg kt-tabs" role="tablist" aria-label="Marketplace">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${K.tab === k}" data-act="mk-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('mk-tab', (el) => { K.tab = el.dataset.t; OS.render(); });
  OS.act('mk-save', (el) => {
    const d = read(), S = d.saved || {}, id = el.dataset.id;
    if (S[id]) delete S[id]; else S[id] = dayKey();
    d.saved = S; write(d); OS.render(); OS.toast(S[id] ? 'Saved on this device' : 'Removed');
  });
  OS.market = {
    read, LIST, matches,
    status(s) { try { const n = matches(s).length; return n ? [`${n} picked for you`, 'good'] : ['Tests, devices, people', 'muted']; } catch { return null; } }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-3.4ccc326efc.js.map
