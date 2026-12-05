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
