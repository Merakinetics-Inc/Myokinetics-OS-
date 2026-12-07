/* ═══ MYO — GOALS AND DECISIONS: a life compass built from everything Myo knows ═══
   Compass · all 16 parts of life with what Myo sees in each (from Whole you and every page behind it), where a goal
             would help most, whether today is a good day for big decisions (sleep, HRV, stress, mood, alcohol and,
             where the page exists, brain-chemistry strain), goals at a glance, today's plan and a note from future you.
   Goals   · goals in any part of life, set with WOOP (wish, outcome, obstacle, plan: mental contrasting with
             implementation intentions), a motive check (self-concordance), approach wording, a measure Myo reads by
             itself (Optimize's measures) or a number you update, weekly actions, goal-gradient progress and a habit clock.
   Week    · places every weekly action in the next seven days: the free time you set, your energy curve (chronotype
             from the Health record or your sleep times), readiness from HRV and sleep, spacing, balance across life,
             and the hours Brain chemistry flags for urges. The search is simulated quantum annealing (path-integral
             Monte Carlo): a classical algorithm that imitates how a quantum annealer searches, run on this device next
             to classical simulated annealing and a greedy pass; Myo keeps the best plan any of them finds. No quantum
             computer is involved, and nothing about your brain or your goals is quantum.
   Decide  · options against criteria from your own values, weighted scores, a robustness check over 5,000 plausible
             weightings, the smallest change that flips the answer, bias checks, 10/10/10, a pre-mortem and a body-state
             check, then a decision journal whose confidence is scored when you record how it went (Brier score).
   Privacy: everything here stays on this device (localStorage "myo-compass"): never synced, never sent to Myo AI.
   It is in "Download my data" and removed by "Delete my data". Myo gives no financial, legal or medical advice. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const KEY = 'myo-compass';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const save = (fn) => { const d = read(); fn(d); write(d); };
  const num = (v) => (v == null || v === '' ? null : Number.isFinite(+v) ? +v : null);
  const r1 = (v) => Math.round(v * 10) / 10;
  const TABS = [['compass', 'Compass'], ['goals', 'Goals'], ['week', 'Plan my week'], ['decide', 'Decide'], ['how', 'How it works']];
  const C = { tab: 'compass', area: null, draft: null, busy: false };

  const VALUES = ['Health', 'Family', 'Freedom', 'Being present', 'Strength', 'A clear mind', 'Faith', 'Money', 'Self-respect', 'Adventure', 'A craft or skill', 'Helping others'];
  const MOTIVE = [['enjoy', 'I enjoy it or find it interesting', true], ['value', 'It matters to me and fits my values', true], ['guilt', 'I’d feel guilty or anxious if I didn’t', false], ['others', 'Someone else wants it, or there’s a reward', false]];
  const PRIO = { high: ['Top priority', 1.6], mid: ['Normal', 1], low: ['When there’s room', 0.6] };
  const EN = { high: ['Hard: needs focus or effort', 0.75], med: ['Medium effort', 0.5], low: ['Easy', 0.25] };
  // [key, name, from hour, to hour, default start time]
  const PARTS = [['m', 'Morning', 6, 12, '07:30'], ['md', 'Midday', 12, 14, '12:30'], ['a', 'Afternoon', 14, 18, '15:30'], ['e', 'Evening', 18, 22, '19:00']];
  const AVAIL = { wd: [30, 15, 0, 45], we: [60, 30, 45, 45] };
  const CURVE = { lark: [0.9, 0.75, 0.6, 0.4], mid: [0.75, 0.7, 0.72, 0.55], owl: [0.5, 0.65, 0.8, 0.8] };
  const CHRONO = { lark: 'Morning type', mid: 'In between', owl: 'Evening type' };
  const AVOID = /^\s*(stop|quit|no|not|never|don[’']?t|avoid)\b/i;

  // example goals per part of life: [title, measure kind, key or unit, target, actions [name, minutes, times a week, effort, best time]]
  const EX = {
    sleep: [['Sleep 7.5 hours on most nights', 'myo', 'sleepH', 7.5, [['Lights out on time', 5, 5, 'low', 'e'], ['Daylight walk after waking', 15, 5, 'low', 'm']]]],
    move: [['Walk 8,000 steps a day', 'myo', 'steps', 8000, [['Brisk 20-minute walk', 20, 5, 'med', 'any']]], ['Train three times a week', 'myo', 'sessions', 3, [['Strength session', 50, 3, 'high', 'any']]]],
    food: [['Eat 120 g of protein a day', 'myo', 'protein', 120, [['Cook a protein-first dinner', 40, 3, 'med', 'e']]]],
    mind: [['Lift my mood to 4 out of 5', 'myo', 'mood', 4, [['Ten minutes of journaling', 10, 4, 'low', 'e'], ['Walk outside at lunch', 20, 3, 'low', 'md']]]],
    people: [['An unhurried catch-up every week', 'acts', null, null, [['Call or see a friend', 45, 1, 'low', 'e']]]],
    purpose: [['Volunteer twice a month', 'acts', null, null, [['Volunteer shift', 120, 1, 'med', 'any']]]],
    work: [['Finish a course in my field', 'own', 'lessons', 12, [['Study block, phone away', 45, 3, 'high', 'any']]]],
    money: [['Build a $2,000 emergency fund', 'own', '$', 2000, [['Weekly money check-in', 20, 1, 'med', 'any']]]],
    home: [['A calm, clear bedroom', 'acts', null, null, [['Clear one area', 30, 2, 'med', 'any']]]],
    subst: [['Two alcohol-free days every week', 'acts', null, null, [['Plan an alcohol-free evening', 5, 2, 'low', 'e']]]],
    sex: [['Book my next sexual health check', 'acts', null, null, [['Book the appointment', 10, 1, 'low', 'any']]]],
    family: [['Write down our family health history', 'acts', null, null, [['Ask one relative about family health', 30, 1, 'low', 'e']]]],
    play: [['Two hours in nature every week', 'acts', null, null, [['Walk somewhere green', 60, 2, 'low', 'any']]]],
    safety: [['Set up my medical ID and emergency contacts', 'acts', null, null, [['Fill in my medical ID', 15, 1, 'low', 'any']]]],
    prevent: [['Get my check-up and due screenings booked', 'acts', null, null, [['Book one appointment', 15, 1, 'low', 'any']]]],
    ahead: [['Lower my Myo age by one year', 'myo', 'myoAge', null, [['Zone 2 cardio', 40, 2, 'med', 'any']]]]
  };

  /* ── what Myo already knows ── */
  const LIFE = () => (OS.whole && OS.whole.LIFE) || [];
  const AREA = () => Object.fromEntries(LIFE().map(([k, n]) => [k, n]));
  const KPI = () => (OS.optimize && OS.optimize.KPI) || {};
  function kpiNow(s, key) { const K = KPI()[key]; if (!K) return null; try { const v = K[2](s); return v == null || !Number.isFinite(+v) ? null : r1(+v); } catch { return null; } }
  const goalsOf = (d) => (d.goals || []).filter((g) => !g.done);
  const lastDays = (n) => Array.from({ length: n }, (_, i) => dayKey(addDays(new Date(), -i)));
  const doneWeek = (g) => lastDays(7).reduce((t, k) => t + ((g.log || {})[k] || []).length, 0);
  const planned = (g) => (g.acts || []).reduce((t, a) => t + (a.per || 0), 0);
  const unitOf = (g) => (g.m && g.m.kind === 'myo' ? (KPI()[g.m.key] || [])[1] || '' : (g.m && g.m.unit) || '');
  const fmtV = (v, u) => (v == null ? '–' : u === '$' ? `$${Number(v).toLocaleString()}` : u === '%' ? `${v}%` : `${Number(v).toLocaleString()}${u ? ` ${u}` : ''}`);
  // measures where lower is better; weight follows the target you set
  const LOWER = new Set(['bf', 'waist', 'rhr', 'apob', 'a1c', 'crp', 'sbp', 'stress', 'alcohol', 'myoAge']);
  const dirOf = (m) => (m.kind === 'myo' ? (LOWER.has(m.key) ? 'down' : m.key === 'weight' && num(m.start) != null && num(m.target) != null && m.target < m.start ? 'down' : 'up') : num(m.start) != null && num(m.target) != null && m.target < m.start ? 'down' : 'up');
  function prog(s, g) {
    const m = g.m || {};
    if (m.kind === 'myo' || m.kind === 'own') {
      const now = m.kind === 'myo' ? kpiNow(s, m.key) : num(m.now), a = num(m.start), b = num(m.target);
      if (now == null || b == null) return { now, pct: null };
      const up = (m.dir || dirOf(m)) === 'up', met = up ? now >= b : now <= b;
      // already at the target when the goal was set: the goal is to keep it there
      if (a == null || (up ? a >= b : a <= b)) return { now, met, keep: true, pct: met ? 1 : clamp(up ? now / b : b / now, 0, 1) };
      return { now, met, pct: clamp((now - a) / (b - a), 0, 1) };
    }
    const p = planned(g), n = doneWeek(g);
    return { now: n, pct: p ? clamp(n / p, 0, 1) : null, weekly: true };
  }
  // goal gradient: early on, count what's done; past halfway, count what's left (Koo and Fishbach 2008)
  const gradient = (p) => { if (p.pct == null) return ''; if (p.keep) return p.met ? 'On target: keep it there.' : 'Off target right now.'; const x = Math.round(p.pct * 100); return x >= 100 ? (p.weekly ? 'Every action done this week.' : 'Target reached.') : x === 0 ? 'Just starting.' : x < 50 ? `${x}% done already.` : `Only ${100 - x}% to go.`; };
  const habitDays = (g) => Object.keys(g.log || {}).filter((k) => (g.log[k] || []).length).length;
  const milestone = (a, b) => { if (a == null || b == null || b <= a) return null; const m = [1, 0.75, 0.5, 0.25].find((x) => a < x && b >= x); return m === 1 ? 'All the way there. Well done.' : m ? `Milestone: ${m * 100}% of the way.` : null; };

  const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || ''); if (!m) return null; const t = +m[1] * 60 + +m[2]; return t < 720 ? t + 1440 : t; };
  function chrono(s) {
    const I = (s.record && s.record.intr) || {};
    if (CURVE[I.chrono]) return { k: I.chrono, src: 'your Health record' };
    const M = ((s.sleep && s.sleep.diary) || []).slice(-14).map((n) => { const b = toMin(n.bed), w = toMin(n.wake); return b != null && w != null && w > b ? (b + w) / 2 : null; }).filter((x) => x != null);
    if (M.length >= 3) { const m = M.reduce((a, b) => a + b, 0) / M.length; return { k: m < 1620 ? 'lark' : m > 1710 ? 'owl' : 'mid', src: `the middle of your sleep (about ${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')})` }; }
    return { k: 'mid', src: 'a default until you add sleep times or set it in your Health record' };
  }
  function readiness(s) {
    const V = s.vitals || {}, out = { f: 1, dip: 0, why: [] };
    if (num(V.hrv) != null && num(V.hrvBase) && V.hrv < V.hrvBase * 0.85) { out.f = 0.75; out.dip = 0.15; out.why.push(`HRV ${V.hrv} ms, below your ${V.hrvBase} ms baseline`); }
    if (num(V.sleepH) != null && V.sleepH < 6) { out.f = Math.min(out.f, 0.8); out.dip = Math.max(out.dip, 0.15); out.why.push(`${V.sleepH} h of sleep`); }
    return out;
  }
  // urge-risk hours from Brain chemistry (web only): a risky window is a good place for an easy action that serves a goal
  function riskByPart(s) {
    const R = [0, 0, 0, 0];
    if (!OS.neuro) return R;
    try {
      if (!(OS.neuro.read().targets || []).length) return R;
      OS.neuro.forecast(s).blocks.forEach((b) => { const h = b.b * 3, p = h >= 6 && h < 12 ? 0 : h >= 12 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : h >= 18 ? 3 : -1; if (p >= 0) R[p] = Math.max(R[p], b.r); });
    } catch { /* the plan never depends on another page */ }
    return R;
  }
  function stateCheck(s) {
    const V = s.vitals || {}, M = ((s.life && s.life.mood) || {})[dayKey()] || {}, F = [];
    let known = 0;
    if (num(V.sleepH) != null) { known++; if (V.sleepH < 6) F.push([`Slept ${V.sleepH} h`, 'After short sleep, people expect bigger gains and feel losses less, so risky options look better than they are.']); }
    if (num(V.hrv) != null && num(V.hrvBase)) { known++; if (V.hrv < V.hrvBase * 0.85) F.push(['HRV below your baseline', 'Your body is carrying more load than usual today.']); }
    if (num(M.stress) != null) { known++; if (M.stress >= 4) F.push(['High stress today', 'Stress shifts choices toward habit and quick relief.']); }
    if (num(M.mood) != null) { known++; if (M.mood <= 2) F.push(['Low mood today', 'Low mood makes the future look worse than it usually turns out.']); }
    try { const L = ((OS.areas && OS.areas.read().logs) || {}).substances || [], t = L.filter((e) => e.d === dayKey()).reduce((a, e) => a + (num(e.drinks) || 0), 0); if (L.length) known++; if (t > 0) F.push([`${t} drink${t > 1 ? 's' : ''} today`, 'Alcohol blunts how risk and consequences are weighed.']); } catch { /* optional */ }
    if (OS.neuro) { try { const N = OS.neuro.model(s); if (N.used) { known++; const n = N.sys.filter((x) => x.band[0] === 'warn').length; if (n >= 2) F.push([`${n} brain systems under strain (Brain chemistry model)`, 'A model, not a measurement, but it points the same way.']); } } catch { /* optional */ } }
    const h = new Date().getHours(); if (h >= 23 || h < 5) F.push(['It’s late at night', 'Big choices made late often look different in the morning.']);
    return { F, known };
  }

  /* ── the week as an optimisation problem ── */
  function problem(s, d) {
    const av = d.avail || AVAIL, ch = chrono(s), cv = CURVE[ch.k], R = readiness(s), now = new Date(), H = now.getHours() + now.getMinutes() / 60, risk = riskByPart(s);
    const slots = [];
    for (let day = 0; day < 7; day++) {
      const dt = addDays(now, day), we = [0, 6].includes(dt.getDay());
      PARTS.forEach(([, , h0, h1], p) => {
        let cap = Math.max(0, +((we ? av.we : av.wd)[p]) || 0), en = cv[p];
        if (day === 0) { cap = H >= h1 ? 0 : H > h0 ? Math.floor((cap * (h1 - H)) / (h1 - h0) / 5) * 5 : cap; cap = Math.floor((cap * R.f) / 5) * 5; en = Math.max(0.1, en - R.dip); }
        slots.push({ day, p, d: dayKey(dt), cap, en, risk: risk[p] });
      });
    }
    const acts = [], areas = [], items = [];
    goalsOf(d).forEach((g) => (g.acts || []).forEach((a) => {
      const ai = acts.push({ g, a }) - 1; let ar = areas.indexOf(g.area); if (ar < 0) ar = areas.push(g.area) - 1;
      for (let i = 0; i < clamp(+a.per || 0, 0, 14); i++) items.push({ ai, ar, mins: clamp(+a.mins || 15, 5, 240), need: (EN[a.en] || EN.med)[1], when: PARTS.findIndex((x) => x[0] === a.when), w: (PRIO[g.prio] || PRIO.mid)[1] });
    }));
    items.splice(60);
    items.forEach((it) => { it.miss = 10 * it.w * (1 + it.mins / 60); });
    return { slots, items, acts, areas, ch, R, risk, sig: `${items.map((x) => `${acts[x.ai].a.id}:${x.mins}:${x.need}:${x.when}`).join(',')}|${JSON.stringify(av)}` };
  }
  // the plan's cost: lower is better. Missing an action costs most; then overfull time, effort at a low-energy time,
  // the wrong time of day, the same action twice in a day, one part of life crowding a day, and very long days.
  function energy(x, P) {
    const { items, slots } = P, K = slots.length, used = new Float64Array(K), dayMin = new Float64Array(7), ad = new Int16Array(P.acts.length * 7), rd = new Int16Array(Math.max(1, P.areas.length) * 7), rk = new Uint8Array(K);
    let E = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i], k = x[i];
      if (k >= K) { E += it.miss; continue; }
      const sl = slots[k];
      used[k] += it.mins; dayMin[sl.day] += it.mins;
      if (sl.en < it.need) E += (it.need - sl.en) * 12;
      if (it.when >= 0 && it.when !== sl.p) E += 2;
      if (sl.risk >= 1 && it.need < 0.7 && !rk[k]) { rk[k] = 1; E -= Math.min(sl.risk, 2); }
      if (++ad[it.ai * 7 + sl.day] > 1) E += 8;
      if (++rd[it.ar * 7 + sl.day] > 2) E += 2;
    }
    for (let k = 0; k < K; k++) { const o = used[k] - slots[k].cap; if (o > 0) E += o * 0.6; }
    for (let d = 0; d < 7; d++) if (dayMin[d] > 120) E += (dayMin[d] - 120) * 0.05;
    return E;
  }
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // Simulated quantum annealing (path-integral Monte Carlo): R copies ("Trotter slices") of the week, each coupled to
  // its neighbours by J, which grows as the transverse field G falls. Early on the copies explore almost freely, as
  // if tunnelling between arrangements; by the end they are forced to agree on one plan.
  const SQ = { R: 8, S: 120, T: 0.05, G0: 3, G1: 0.01 };
  function sqa(P, rnd) {
    const N = P.items.length, K = P.slots.length + 1, { R, S, T } = SQ;
    const X = Array.from({ length: R }, () => Int16Array.from({ length: N }, () => Math.floor(rnd() * K)));
    const E = X.map((x) => energy(x, P));
    let best = Math.min(...E), bx = Int16Array.from(X[E.indexOf(best)]);
    const hist = [];
    for (let sw = 0; sw < S; sw++) {
      const G = SQ.G0 * Math.pow(SQ.G1 / SQ.G0, sw / (S - 1)), J = -((R * T) / 2) * Math.log(Math.tanh(G / (R * T)));
      for (let k = 0; k < R; k++) {
        const x = X[k], up = X[(k + 1) % R], dn = X[(k + R - 1) % R];
        for (let n = 0; n < N; n++) {
          const i = Math.floor(rnd() * N), o = x[i];
          let v = Math.floor(rnd() * (K - 1)); if (v >= o) v++;
          const dc = 2 * J * ((v !== up[i]) + (v !== dn[i]) - (o !== up[i]) - (o !== dn[i]));
          x[i] = v;
          const e = energy(x, P), dH = (e - E[k]) / R + dc;
          if (dH <= 0 || rnd() < Math.exp(-dH / T)) { E[k] = e; if (e < best) { best = e; bx = Int16Array.from(x); } } else x[i] = o;
        }
      }
      // global moves: the same change in every copy at once, so the search can still move once the copies agree
      for (let n = 0; n < N; n++) {
        const i = Math.floor(rnd() * N), v = Math.floor(rnd() * K), o = X.map((x) => x[i]);
        let dc = 0; for (let k = 0; k < R; k++) dc += 2 * J * ((o[k] !== o[(k + 1) % R]) ? -1 : 0);
        const e2 = X.map((x) => { x[i] = v; return energy(x, P); }), dH = e2.reduce((t, e, k) => t + (e - E[k]), 0) / R + dc;
        if (dH <= 0 || rnd() < Math.exp(-dH / T)) { e2.forEach((e, k) => { E[k] = e; if (e < best) { best = e; bx = Int16Array.from(X[k]); } }); } else X.forEach((x, k) => { x[i] = o[k]; });
      }
      hist.push(best);
    }
    return { E: best, x: bx, hist };
  }
  // classical simulated annealing, given the same number of plan evaluations
  function sa(P, rnd) {
    const N = P.items.length, K = P.slots.length + 1, x = Int16Array.from({ length: N }, () => Math.floor(rnd() * K));
    let e = energy(x, P), best = e, bx = Int16Array.from(x);
    const hist = [];
    for (let sw = 0; sw < SQ.S; sw++) {
      const T = 20 * Math.pow(0.05 / 20, sw / (SQ.S - 1));
      for (let n = 0; n < 2 * N * SQ.R; n++) {
        const i = Math.floor(rnd() * N), o = x[i];
        let v = Math.floor(rnd() * (K - 1)); if (v >= o) v++;
        x[i] = v;
        const e2 = energy(x, P);
        if (e2 <= e || rnd() < Math.exp((e - e2) / T)) { e = e2; if (e < best) { best = e; bx = Int16Array.from(x); } } else x[i] = o;
      }
      hist.push(best);
    }
    return { E: best, x: bx, hist };
  }
  // greedy: most valuable actions first, each into the slot that costs least right now
  function greedy(P) {
    const N = P.items.length, K = P.slots.length, x = new Int16Array(N).fill(K), order = [...Array(N).keys()].sort((a, b) => P.items[b].miss - P.items[a].miss);
    let e = energy(x, P);
    order.forEach((i) => { let bk = K, be = e; for (let k = 0; k < K; k++) { x[i] = k; const e2 = energy(x, P); if (e2 < be) { be = e2; bk = k; } } x[i] = bk; e = be; });
    return { E: e, x };
  }
  const thin = (h) => h.filter((_, i) => i % 4 === 3 || i === h.length - 1);
  const qual = (E, empty) => clamp(Math.round(100 * (1 - E / empty)), 0, 100);
  function makePlan(s, d, seed) {
    const P = problem(s, d);
    if (!P.items.length) return null;
    const empty = energy(new Int16Array(P.items.length).fill(P.slots.length), P), t0 = performance.now();
    const q = sqa(P, rng(seed)), c = sa(P, rng(seed + 7919)), g = greedy(P);
    const ms = Math.round(performance.now() - t0), win = [['sqa', q], ['sa', c], ['greedy', g]].sort((a, b) => a[1].E - b[1].E)[0];
    return { at: new Date().toISOString(), start: dayKey(), seed, sig: P.sig, ms, n: P.items.length, x: Array.from(win[1].x), win: win[0], Q: { sqa: qual(q.E, empty), sa: qual(c.E, empty), greedy: qual(g.E, empty) }, hist: { sqa: thin(q.hist).map((e) => qual(e, empty)), sa: thin(c.hist).map((e) => qual(e, empty)) } };
  }

  /* ── Compass ── */
  function compass(s, sc) {
    const d = read(), G = goalsOf(d), S = OS.whole ? OS.whole.summary(s, sc) : null, st = stateCheck(s), by = {};
    G.forEach((g) => { by[g.area] = (by[g.area] || 0) + 1; });
    const L = S ? S.l : [], rated = L.filter((x) => x.rate != null);
    const focus = (rated.length ? rated.filter((x) => !by[x.k]).sort((a, b) => a.rate - b.rate) : L.filter((x) => x.st === 'none' && !by[x.k])).slice(0, 3);
    const opt = OS.optimize ? OS.optimize.status(s) : null, T = todayItems(s, d);
    return `<div class="banner cp-intro"><strong>One compass for your whole life.</strong> Myo reads what you already track across its pages (sleep, training, food, mood, labs, money and work, people, substances and more) to show where you stand, where a goal would help, and whether today is a good day for a big choice. What you write here stays on this device.</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Big decisions today?</h2><span class="muted small">From your body and mind today</span></div>${stateCard(st)}</section>
      <section class="card"><div class="card-h"><h2>Where a goal would help most</h2><span class="muted small">${rated.length ? 'From your life ratings' : 'Parts of life with no data yet'}</span></div>
        ${focus.length ? `<ul class="nr-list">${focus.map((x) => `<li><b>${esc(x.n)}</b>${x.rate != null ? `<span class="small">rated ${x.rate} of 10</span>` : ''}<button class="btn ghost sm" data-act="cp-set" data-k="${esc(x.k)}">Set a goal</button></li>`).join('')}</ul>` : '<p class="small">Every part of life you rated low already has a goal.</p>'}
        ${rated.length ? '' : '<p class="fine"><a href="#whole">Rate your parts of life</a> on Whole you and Myo will point to the ones that need it most.</p>'}
        ${opt ? `<p class="small">Body goals: <a href="#optimize">${esc(opt[0])}</a> on Optimize, Myo’s 12-week health process.</p>` : ''}</section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Your goals</h2><button class="btn ghost sm" data-act="cp-tab" data-t="goals">${icon('plus', 14)} New goal</button></div>
        ${G.length ? `<ul class="cp-mini">${G.map((g) => { const p = prog(s, g); return `<li><span>${esc(g.title)}</span><span class="cp-bar" role="img" aria-label="${p.pct == null ? 'no reading yet' : `${Math.round(p.pct * 100)}%`}"><i style="width:${p.pct == null ? 0 : Math.round(p.pct * 100)}%"></i></span><span class="small muted">${p.pct == null ? '–' : `${Math.round(p.pct * 100)}%`}</span></li>`; }).join('')}</ul>` : '<p class="small">No goals yet. Pick a part of life below, or start from an example on the Goals tab.</p>'}
        ${T.length ? `<h3 class="cp-sub">Today from your week plan</h3><ul class="cp-today">${T.map((t) => `<li><span class="small muted">${esc(t.part)}</span><span>${esc(t.name)} <small class="muted">${t.mins} min</small></span>${tickBtn(t.g, t.a)}</li>`).join('')}</ul>` : G.length ? '<p class="fine"><button class="linklike" data-act="cp-tab" data-t="week">Plan your week</button> to see today’s actions here.</p>' : ''}</section>
      <section class="card"><div class="card-h"><h2>A note from future you</h2><span class="muted small">Five years from now</span></div>
        <p class="small">People who feel closer to their future self make more choices that help it. Write a few lines as you, five years on: what are you glad you started?</p>
        <form data-submit="cp-future" class="stack-sm"><label class="field" for="cp-fut"><span class="sr">Note from future you</span><textarea id="cp-fut" name="t" rows="4" maxlength="800" placeholder="I’m glad I started…">${esc((d.future && d.future.t) || '')}</textarea></label>
          <div class="row"><button class="btn sm">Save</button>${d.future && d.future.d ? `<span class="fine">Saved ${esc(OS.fmtDate ? OS.fmtDate(d.future.d) : d.future.d)}</span>` : ''}</div></form></section></div>
      <section class="card"><div class="card-h"><h2>Myo across your life</h2><span class="muted small">${S ? `${S.lifeOn} of 16 parts of life tracked` : '16 parts of life'}</span></div>
        ${L.length ? `<ul class="cp-life">${L.map((x) => `<li><span>${x.pages[0] ? `<a href="#${x.pages[0]}">${esc(x.n)}</a>` : esc(x.n)}</span>
          <span class="cp-rate">${x.rate != null ? `<span class="cp-bar" role="img" aria-label="Rated ${x.rate} of 10"><i style="width:${x.rate * 10}%"></i></span><span class="small num">${x.rate}</span>` : '<span class="small muted">Not rated</span>'}</span>
          <span class="cp-sig small">${x.v ? esc(x.v) : `<span class="muted">${esc(x.act || 'No data yet')}</span>`}</span>
          <span class="cp-act">${by[x.k] ? `<span class="pill pill-good">${by[x.k]} goal${by[x.k] > 1 ? 's' : ''}</span>` : `<button class="btn ghost sm" data-act="cp-set" data-k="${esc(x.k)}">Set a goal</button>`}</span></li>`).join('')}</ul>` : '<p class="small muted">The Whole you page isn’t in this build.</p>'}</section>`;
  }
  function stateCard(st) {
    if (!st.known && !st.F.length) return '<p>' + pill('muted', 'Not enough data today') + '</p><p class="small">Add last night’s sleep, a Mind check-in or a wearable, and Myo can tell you whether today is a good day for a choice you can’t undo.</p>';
    if (!st.F.length) return `<p>${pill('good', 'A good day for big decisions')}</p><p class="small">Nothing Myo sees today (sleep, HRV, stress, mood, alcohol${OS.neuro ? ', brain chemistry' : ''}) argues for waiting.</p>`;
    return `<p>${pill('warn', 'Sleep on the big ones')}</p><ul class="nr-list">${st.F.map(([t, w]) => `<li><b>${esc(t)}</b><span class="small block">${esc(w)}</span></li>`).join('')}</ul>
      <p class="small">For choices you can’t easily undo, wait for a rested, calmer day if you can. Small choices you can reverse are fine.</p>`;
  }
  function tickBtn(gid, aid) {
    const g = goalsOf(read()).find((x) => x.id === gid), on = !!(g && ((g.log || {})[dayKey()] || []).includes(aid));
    return `<button class="btn ${on ? '' : 'ghost '}sm" data-act="cp-tick" data-g="${esc(gid)}" data-a="${esc(aid)}" aria-pressed="${on}">${on ? `${icon('check', 14)} Done` : 'Done today'}</button>`;
  }
  function todayItems(s, d) {
    const W = d.week; if (!W || W.start !== dayKey()) return [];
    const P = problem(s, d); if (W.sig !== P.sig || W.x.length !== P.items.length) return [];
    return W.x.map((k, i) => ({ k, it: P.items[i] })).filter(({ k }) => k < P.slots.length && P.slots[k].day === 0).sort((a, b) => a.k - b.k)
      .map(({ k, it }) => { const A = P.acts[it.ai]; return { part: PARTS[P.slots[k].p][1], name: A.a.n, mins: it.mins, g: A.g.id, a: A.a.id }; })
      .filter((t, i, arr) => arr.findIndex((y) => y.a === t.a) === i);
  }

  /* ── Goals ── */
  function goalsTab(s) {
    const d = read(), G = goalsOf(d), done = (d.goals || []).filter((g) => g.done);
    return `${G.length ? `<div class="cp-goals">${G.map((g) => goalCard(s, g)).join('')}</div>` : ''}
      ${goalForm(s)}
      ${done.length ? `<section class="card"><div class="card-h"><h2>Achieved</h2><span class="muted small">${done.length}</span></div><ul class="nr-list">${done.slice().reverse().map((g) => `<li>${pill('good', 'Done')} <b>${esc(g.title)}</b><span class="muted small">${esc(OS.fmtDate ? OS.fmtDate(g.done) : g.done)}</span></li>`).join('')}</ul></section>` : ''}`;
  }
  function goalCard(s, g) {
    const p = prog(s, g), u = unitOf(g), A = AREA(), K = KPI(), m = g.m || {};
    const days = Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), i - 6)));
    const left = g.due ? Math.ceil((Date.parse(`${g.due}T12:00:00`) - Date.now()) / 864e5) : null, mot = MOTIVE.find((x) => x[0] === g.mot), hd = habitDays(g);
    const measure = p.keep ? `${m.kind === 'myo' ? `${esc((K[m.key] || [m.key])[0])}: ` : ''}<b>${esc(fmtV(p.now, u))}</b> now; target ${(m.dir || dirOf(m)) === 'up' ? 'at least' : 'at most'} ${esc(fmtV(m.target, u))}, already met when you set it.`
      : m.kind === 'myo' ? `${esc((K[m.key] || [m.key])[0])}: <b>${esc(fmtV(p.now, u))}</b> now, from ${esc(fmtV(m.start, u))}, target ${esc(fmtV(m.target, u))}.`
      : m.kind === 'own' ? `<b>${esc(fmtV(p.now, u))}</b> now, from ${esc(fmtV(m.start, u))}, target ${esc(fmtV(m.target, u))}.`
      : `<b>${p.now}</b> of ${planned(g)} actions done in the last 7 days.`;
    return `<article class="card cp-goal"><div class="card-h"><div><span class="cp-area">${esc(A[g.area] || 'Life')}</span><h3>${esc(g.title)}</h3></div>${g.prio === 'high' ? pill('good', PRIO.high[0]) : ''}</div>
      ${p.pct != null ? `<div class="cp-prog" role="img" aria-label="${Math.round(p.pct * 100)}% of the way"><i style="width:${Math.round(p.pct * 100)}%"></i><span style="left:25%"></span><span style="left:50%"></span><span style="left:75%"></span></div>
        <p class="small"><b>${esc(gradient(p))}</b> ${measure}</p>` : `<p class="small">${measure}${m.kind === 'myo' && p.now == null ? ' Myo has no reading for this yet.' : ''}</p>`}
      ${left != null ? `<p class="fine">${left > 0 ? `${left} day${left > 1 ? 's' : ''} left` : left === 0 ? 'Due today' : 'Past its date: keep going, or set a new date'}.</p>` : ''}
      ${(g.acts || []).length ? `<ul class="cp-acts">${g.acts.map((a) => `<li><span><b>${esc(a.n)}</b> <span class="small muted">${a.mins} min · ${a.per}× a week</span></span>
        <span class="cp-dots" role="img" aria-label="${days.filter((k) => ((g.log || {})[k] || []).includes(a.id)).length} of the last 7 days">${days.map((k) => `<i class="${((g.log || {})[k] || []).includes(a.id) ? 'on' : ''}"></i>`).join('')}</span>${tickBtn(g.id, a.id)}</li>`).join('')}</ul>` : ''}
      ${m.kind === 'own' ? `<form data-submit="cp-own" data-g="${esc(g.id)}" class="row cp-own"><label class="sr" for="cp-own-${esc(g.id)}">New value</label><input id="cp-own-${esc(g.id)}" name="v" type="number" step="any" inputmode="decimal" placeholder="New value${u ? ` (${esc(u)})` : ''}" required><button class="btn ghost sm">Update</button></form>` : ''}
      ${AVOID.test(g.title) ? '<p class="fine">Tip: try wording it as what you’ll do instead (“walk after dinner” rather than “stop snacking at night”). Goals you move toward are easier to keep than goals you move away from.</p>' : ''}
      <details class="cp-woop"><summary>Your plan</summary><dl>
        <dt>Wish</dt><dd>${esc(g.title)}</dd>${g.out ? `<dt>Best outcome</dt><dd>${esc(g.out)}</dd>` : ''}${g.obs ? `<dt>Obstacle</dt><dd>${esc(g.obs)}</dd>` : ''}
        ${g.if && g.then ? `<dt>Plan</dt><dd>If ${esc(g.if)}, then I will ${esc(g.then)}.</dd>` : ''}${mot ? `<dt>Why</dt><dd>${esc(mot[1])}</dd>` : ''}${(g.vals || []).length ? `<dt>Values</dt><dd>${esc(g.vals.join(', '))}</dd>` : ''}</dl>
        ${mot && !mot[2] ? '<p class="fine">Goals held for guilt or for someone else are harder to keep. Is there a reason of your own in it? If so, write it into your plan.</p>' : ''}
        <p class="fine">${hd ? `${hd} day${hd > 1 ? 's' : ''} with a tick so far. ` : ''}New habits took 18 to 254 days to feel automatic in one study, 66 on average: keep going after it stops feeling new.</p></details>
      <div class="row"><button class="btn ghost sm" data-act="cp-goal-done" data-g="${esc(g.id)}">${icon('check', 14)} Achieved</button><button class="btn ghost sm" data-act="cp-goal-x" data-g="${esc(g.id)}">Remove</button></div></article>`;
  }
  function goalForm(s) {
    const L = LIFE(), a = C.area || (L[0] && L[0][0]) || 'sleep', X = C.draft || {}, K = KPI(), ex = EX[a] || [];
    const v = (k, dflt = '') => esc(String(X[k] != null ? X[k] : dflt));
    const due = X.due || dayKey(addDays(new Date(), 84)), acts = X.acts || [];
    const mt = X.mt || 'acts', kpis = Object.keys(K);
    const arow = (i) => { const r = acts[i] || []; return `<div class="cp-arow">
        <label class="field" for="cp-an${i}"><span>Action ${i + 1}</span><input id="cp-an${i}" name="an${i}" maxlength="60" value="${esc(r[0] || '')}" placeholder="${i ? 'Optional' : 'e.g. 20-minute walk'}"></label>
        <label class="field" for="cp-am${i}"><span>Minutes</span><input id="cp-am${i}" name="am${i}" type="number" min="5" max="240" step="5" value="${esc(String(r[1] || 20))}"></label>
        <label class="field" for="cp-ap${i}"><span>Times a week</span><input id="cp-ap${i}" name="ap${i}" type="number" min="1" max="14" value="${esc(String(r[2] || 3))}"></label>
        <label class="field" for="cp-ae${i}"><span>Effort</span><select id="cp-ae${i}" name="ae${i}">${Object.entries(EN).map(([k, [l]]) => `<option value="${k}" ${(r[3] || 'med') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="field" for="cp-aw${i}"><span>Best time</span><select id="cp-aw${i}" name="aw${i}"><option value="any">Any time</option>${PARTS.map(([k, l]) => `<option value="${k}" ${r[4] === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`; };
    return `<section class="card cp-form" id="cp-new"><div class="card-h"><h2>Set a goal</h2><span class="muted small">Wish, outcome, obstacle, plan</span></div>
      <label class="field" for="cp-area"><span>Part of life</span><select id="cp-area" data-change="cp-area">${L.map(([k, n]) => `<option value="${k}" ${k === a ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      ${ex.length ? `<p class="small">Start from an example: ${ex.map((e, i) => `<button type="button" class="chip-btn" data-act="cp-ex" data-i="${i}">${esc(e[0])}</button>`).join(' ')}</p>` : ''}
      <form data-submit="cp-goal-add" class="stack-sm"><input type="hidden" name="area" value="${esc(a)}">
        <fieldset><legend>Wish</legend><label class="field" for="cp-title"><span>What do you want? Say what you’ll move toward.</span><input id="cp-title" name="title" maxlength="90" required value="${v('title')}"></label></fieldset>
        <fieldset><legend>Outcome and obstacle</legend><div class="form-grid">
          <label class="field" for="cp-out"><span>Picture the best outcome. What will it look and feel like?</span><textarea id="cp-out" name="out" rows="2" maxlength="300">${v('out')}</textarea></label>
          <label class="field" for="cp-obs"><span>What in you is most likely to get in the way?</span><textarea id="cp-obs" name="obs" rows="2" maxlength="300">${v('obs')}</textarea></label></div></fieldset>
        <fieldset><legend>Plan</legend><div class="form-grid"><label class="field" for="cp-if"><span>If…</span><input id="cp-if" name="if" maxlength="90" value="${v('if')}" placeholder="I’m tired after work"></label>
          <label class="field" for="cp-then"><span>then I will…</span><input id="cp-then" name="then" maxlength="90" value="${v('then')}" placeholder="do 10 minutes and stop"></label></div></fieldset>
        <fieldset class="nr-checks"><legend>Why does it matter? Pick the closest</legend>${MOTIVE.map(([k, l], i) => `<label class="nr-check"><input type="radio" name="mot" value="${k}" ${i === 1 ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</fieldset>
        <fieldset class="nr-checks"><legend>Values it serves (up to three)</legend>${VALUES.map((x, i) => `<label class="nr-check"><input type="checkbox" name="v${i}"> ${esc(x)}</label>`).join('')}</fieldset>
        <fieldset><legend>Measure and date</legend><div class="form-grid">
          <label class="field" for="cp-mt"><span>How will you know?</span><select id="cp-mt" name="mt"><option value="acts" ${mt === 'acts' ? 'selected' : ''}>Tick off my actions each week</option>${kpis.map((k) => `<option value="myo:${k}" ${mt === `myo:${k}` ? 'selected' : ''}>Myo reads it: ${esc(K[k][0])}${K[k][1] ? ` (${esc(K[k][1])})` : ''}${kpiNow(s, k) != null ? `, now ${kpiNow(s, k)}` : ''}</option>`).join('')}<option value="own" ${mt === 'own' ? 'selected' : ''}>A number I update</option></select></label>
          <label class="field" for="cp-tg"><span>Target</span><input id="cp-tg" name="target" type="number" step="any" inputmode="decimal" value="${v('target')}"></label>
          <label class="field" for="cp-st"><span>Starting value (your own number)</span><input id="cp-st" name="start" type="number" step="any" inputmode="decimal" value="${v('start')}"></label>
          <label class="field" for="cp-un"><span>Unit (your own number)</span><input id="cp-un" name="unit" maxlength="12" value="${v('unit')}" placeholder="$, pages, km"></label>
          <label class="field" for="cp-due"><span>By</span><input id="cp-due" name="due" type="date" value="${esc(due)}"></label>
          <label class="field" for="cp-pr"><span>Priority</span><select id="cp-pr" name="prio">${Object.entries(PRIO).map(([k, [l]]) => `<option value="${k}" ${k === 'mid' ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>
          <p class="fine">Myo reads its own measures from the pages you already use, and takes today’s value as your starting point.</p></fieldset>
        <fieldset><legend>Weekly actions</legend>${arow(0)}${arow(1)}${arow(2)}<p class="fine">Plan my week fits these into your free time.</p></fieldset>
        <div class="row"><button class="btn">Save goal</button>${C.draft ? '<button type="button" class="btn ghost" data-act="cp-ex-x">Clear</button>' : ''}</div></form></section>`;
  }

  /* ── Plan my week ── */
  function weekTab(s) {
    const d = read(), av = d.avail || AVAIL, P = problem(s, d), W = d.week, fresh = W && W.start === dayKey() && W.sig === P.sig && W.x.length === P.items.length;
    const inp = (k, i) => `<input name="${k}${i}" type="number" min="0" max="480" step="5" value="${esc(String(av[k][i] ?? 0))}" aria-label="${k === 'wd' ? 'Weekdays' : 'Weekends'}, ${PARTS[i][1]}, free minutes">`;
    const ways = P.items.length ? Math.round(P.items.length * Math.log10(P.slots.length + 1)) : 0;
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Your free time</h2><span class="muted small">Minutes for your goals</span></div>
        <form data-submit="cp-avail" class="stack-sm"><div class="cp-avail"><span></span>${PARTS.map(([, l]) => `<span class="small muted">${l}</span>`).join('')}
          <span class="small">Weekdays</span>${[0, 1, 2, 3].map((i) => inp('wd', i)).join('')}<span class="small">Weekends</span>${[0, 1, 2, 3].map((i) => inp('we', i)).join('')}</div>
          <div class="row"><button class="btn ghost sm">Save free time</button></div></form></section>
      <section class="card"><div class="card-h"><h2>What Myo takes into account</h2></div><ul class="nr-auto">
        <li><span>Your energy through the day</span><b>${esc(CHRONO[P.ch.k])}</b></li><li class="fine">From ${esc(P.ch.src)}.</li>
        <li><span>Readiness today</span><b>${P.R.why.length ? 'Lighter day' : 'Normal'}</b></li>${P.R.why.length ? `<li class="fine">${esc(P.R.why.join(' and '))}: today gets less and easier work.</li>` : ''}
        <li><span>Urge-risk hours</span><b>${P.risk.some((r) => r >= 1) ? PARTS.filter((_, i) => P.risk[i] >= 1).map((x) => x[1]).join(', ') : OS.neuro ? 'None flagged' : 'On the website'}</b></li>${P.risk.some((r) => r >= 1) ? '<li class="fine">From Brain chemistry: an easy goal action in a risky window gives the habit loop something better to do.</li>' : ''}
        <li><span>Actions to place</span><b>${P.items.length}</b></li></ul></section></div>
      ${!P.items.length ? `<section class="card"><p class="small">Add weekly actions to a goal and Myo will plan your week. <button class="linklike" data-act="cp-tab" data-t="goals">Set a goal</button></p></section>`
        : `<section class="card"><div class="card-h"><h2>Plan the next 7 days</h2><span class="muted small">About 10<sup>${ways}</sup> possible arrangements</span></div>
          <div class="row"><button class="btn" data-act="cp-plan" ${C.busy ? 'disabled' : ''}>${C.busy ? 'Searching…' : fresh ? 'Find another plan' : 'Find my best week'}</button>${fresh && OS.care ? `<button class="btn ghost" data-act="cp-ics">${icon('calendar', 16)} Add to my calendar</button>` : ''}</div>
          ${W && !fresh ? '<p class="fine">Your goals, free time or the day changed since the last plan. Plan again to update it.</p>' : ''}</section>
          ${fresh ? weekGrid(s, P, W) + algoCard(W) : ''}`}`;
  }
  function weekGrid(s, P, W) {
    const K = P.slots.length, by = P.slots.map(() => []), miss = {};
    W.x.forEach((k, i) => { if (k < K) by[k].push(i); else miss[P.items[i].ai] = (miss[P.items[i].ai] || 0) + 1; });
    const label = (dd, i) => (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(`${dd}T12:00:00`).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }));
    const days = Array.from({ length: 7 }, (_, day) => P.slots.map((sl, k) => [sl, k]).filter(([sl]) => sl.day === day));
    return `<div class="cp-week">${days.map((sl, day) => `<section class="card cp-day${day === 0 ? ' today' : ''}"><h3>${esc(label(sl[0][0].d, day))}</h3>
        ${sl.filter(([x, k]) => x.cap > 0 || by[k].length).map(([x, k]) => { const used = by[k].reduce((t, i) => t + P.items[i].mins, 0); return `<div class="cp-part"><span>${PARTS[x.p][1]} · ${used} of ${x.cap} min</span>
          ${by[k].map((i) => { const A = P.acts[P.items[i].ai]; return `<div class="cp-item"><span>${esc(A.a.n)}<small>${esc(A.g.title)} · ${P.items[i].mins} min</small></span>${day === 0 ? tickBtn(A.g.id, A.a.id) : ''}</div>`; }).join('') || '<span class="fine">Free</span>'}</div>`; }).join('') || `<p class="fine">${day === 0 ? 'No free time left today.' : 'No free time set.'}</p>`}</section>`).join('')}</div>
      ${Object.keys(miss).length ? `<section class="card"><div class="card-h"><h2>Didn’t fit</h2></div><ul class="nr-list">${Object.entries(miss).map(([ai, n]) => { const A = P.acts[ai]; return `<li><b>${esc(A.a.n)}</b><span class="small">${n} of ${A.a.per} times (${A.a.mins} min each), for “${esc(A.g.title)}”</span></li>`; }).join('')}</ul><p class="fine">Add free time above, shorten the action, or lower how often. A plan you can keep beats a full one.</p></section>` : ''}`;
  }
  function algoCard(W) {
    const rows = [['sqa', 'Quantum-inspired search', 'simulated quantum annealing'], ['sa', 'Classical annealing', 'simulated annealing'], ['greedy', 'Greedy', 'most valuable first']];
    return `<section class="card cp-chart-wrap"><div class="card-h"><h2>How the plan was found</h2><span class="muted small">${W.n} actions · ${W.ms} ms on this device</span></div>
      <ul class="cp-algos">${rows.map(([k, l, h]) => `<li><span>${esc(l)} <span class="muted small">${esc(h)}</span></span><b class="num">${W.Q[k]}</b>${k === W.win ? pill('good', 'Kept') : '<span class="cp-pillgap"></span>'}</li>`).join('')}</ul>
      <p class="fine">Plan score out of 100: 0 is an empty week, 100 fits every action at a good time with nothing overfull. Myo keeps the best plan any method finds. Neither annealing method always wins; on small weeks they often tie.</p>
      ${chart(W.hist.sqa, W.hist.sa)}</section>`;
  }
  // two lines, one axis: plan score as each search runs
  function chart(A, B) {
    if (!A || !A.length || !B || !B.length) return '';
    const w = 560, h = 200, l = 34, r = 96, t = 12, b = 26, all = A.concat(B), lo = Math.max(0, Math.floor((Math.min(...all) - 5) / 10) * 10), hi = 100;
    const X = (i, n) => l + (i / Math.max(1, n - 1)) * (w - l - r), Y = (v) => t + (1 - (v - lo) / (hi - lo)) * (h - t - b);
    const path = (S) => S.map((v, i) => `${i ? 'L' : 'M'}${X(i, S.length).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const ticks = []; for (let v = lo; v <= hi; v += (hi - lo) / 4) ticks.push(Math.round(v));
    let ya = Y(A[A.length - 1]), yb = Y(B[B.length - 1]); if (Math.abs(ya - yb) < 14) { const m = (ya + yb) / 2; if (ya <= yb) { ya = m - 7; yb = m + 7; } else { ya = m + 7; yb = m - 7; } }
    const pick = (S) => [0, 0.25, 0.5, 0.75, 1].map((f) => S[Math.round(f * (S.length - 1))]);
    return `<div class="cp-legend" aria-hidden="true"><span><i class="c1"></i>Quantum-inspired</span><span><i class="c2"></i>Classical annealing</span></div>
      <svg class="cp-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Best plan score as each search ran: quantum-inspired reached ${A[A.length - 1]}, classical annealing reached ${B[B.length - 1]}" data-a="${esc(JSON.stringify(A))}" data-b="${esc(JSON.stringify(B))}" data-geo="${esc(JSON.stringify({ w, l, r }))}">
        <g class="cp-grid">${ticks.map((v) => `<line x1="${l}" x2="${w - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${l - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}</g>
        <text x="${l}" y="${h - 6}">Start</text><text x="${w - r}" y="${h - 6}" text-anchor="end">End of search</text>
        <path class="c2" d="${path(B)}"/><path class="c1" d="${path(A)}"/>
        <text class="cp-end" x="${w - r + 6}" y="${(ya + 4).toFixed(1)}">Quantum ${A[A.length - 1]}</text><text class="cp-end" x="${w - r + 6}" y="${(yb + 4).toFixed(1)}">Classical ${B[B.length - 1]}</text>
        <line class="cp-x" x1="0" x2="0" y1="${t}" y2="${h - b}"/></svg>
      <p class="cp-tip small" aria-live="polite"></p>
      <details class="small"><summary>Show as a table</summary><table class="cp-tbl"><thead><tr><th>Search</th><th>Quantum-inspired</th><th>Classical</th></tr></thead><tbody>${['Start', '25%', '50%', '75%', 'End'].map((x, i) => `<tr><td>${x}</td><td class="num">${pick(A)[i]}</td><td class="num">${pick(B)[i]}</td></tr>`).join('')}</tbody></table></details>`;
  }

  /* ── Decide ── */
  const DEF_CRIT = ['Health and energy', 'Money', 'Time and stress', 'People I care about', 'Growth and meaning', 'Moves my goals'];
  const BIAS = [
    ['Sunk cost', 'Would you still choose this if you hadn’t already put time or money into it?'],
    ['Status quo', 'Is “no change” getting a free pass? Score it like any other option.'],
    ['Loss aversion', 'Losses feel about twice as big as equal gains. Are you over-weighting what you might lose?'],
    ['Present bias', 'Is something close in time pulling harder than it deserves?'],
    ['Confirmation', 'Have you looked for the best case against your favourite?'],
    ['Outside view', 'How do decisions like this usually turn out for other people?']
  ];
  const REV = { yes: 'Easy to undo', partly: 'Partly', no: 'Hard to undo' };
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gauss = (r) => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  function critDefaults() {
    let V = []; try { V = OS.neuro ? (OS.neuro.read().plan || {}).values || [] : []; } catch { V = []; }
    return [...V, ...DEF_CRIT].filter((x, i, a) => a.indexOf(x) === i).slice(0, 6).map((n, i) => ({ n, w: i < 2 ? 5 : 3 }));
  }
  function analyse(D) {
    const O = D.opts.length, W = D.crit.map((c) => c.w), S = D.sc, Cn = W.length;
    const val = (w, j) => { const tw = w.reduce((a, b) => a + b, 0) || 1; return S.map((row, o) => (row.reduce((t, v, c) => t + w[c] * clamp(v + (j ? j[o * Cn + c] : 0), 1, 5), 0) / (tw * 5)) * 100); };
    const top = (v) => v.reduce((bi, x, i) => (x > v[bi] ? i : bi), 0);
    const b = val(W), win = top(b), rnd = rng(hash(JSON.stringify([D.opts, D.crit, D.sc]))), wins = new Array(O).fill(0), M = 5000;
    for (let m = 0; m < M; m++) { const w = W.map((x) => x * Math.exp(0.5 * gauss(rnd))), j = Array.from({ length: O * Cn }, () => rnd() - 0.5); wins[top(val(w, j))]++; }
    let flip = null;
    W.forEach((_, ci) => [0.5, 2, 0, 3].forEach((f) => { const w = W.slice(); w[ci] = W[ci] * f; const o = top(val(w)); if (o !== win) { const cost = Math.abs(Math.log(f || 0.2)); if (!flip || cost < flip.cost) flip = { ci, f, o, cost }; } }));
    return { b, win, share: wins.map((x) => x / M), flip };
  }
  function decide(s) {
    const d = read(), D = d.dec || null, st = stateCheck(s), crit = (D && D.crit && D.crit.length ? D.crit : critDefaults()), opts = D && D.opts ? D.opts : [];
    const scored = D && D.sc && D.sc.length === opts.length && opts.length >= 2 && D.sc.every((r) => r.length === crit.length), R = scored ? analyse({ ...D, crit }) : null;
    const FL = { 0: 'didn’t matter at all', 0.5: 'mattered half as much', 2: 'mattered twice as much', 3: 'mattered three times as much' };
    return `${D && D.rev === 'no' && st.F.length ? `<div class="banner cp-intro">${pill('warn', 'Sleep on it')} This one is hard to undo, and today ${esc(st.F.map((x) => x[0].toLowerCase()).join(', '))}. If it can wait a day, let it.</div>` : ''}
      <section class="card cp-form"><div class="card-h"><h2>1. The choice</h2>${D ? '<button class="btn ghost sm" data-act="cp-dec-reset">Start over</button>' : ''}</div>
        <form data-submit="cp-dec-1" class="stack-sm"><div class="form-grid">
          <label class="field" for="cp-q"><span>What are you deciding?</span><input id="cp-q" name="q" maxlength="120" required value="${esc((D && D.q) || '')}" placeholder="Take the new job or stay"></label>
          <label class="field" for="cp-rev"><span>Can you undo it?</span><select id="cp-rev" name="rev">${Object.entries(REV).map(([k, l]) => `<option value="${k}" ${(D && D.rev) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <fieldset><legend>Options (two to four; include doing nothing if it’s real)</legend><div class="form-grid">${[0, 1, 2, 3].map((i) => `<label class="field" for="cp-o${i}"><span class="sr">Option ${i + 1}</span><input id="cp-o${i}" name="o${i}" maxlength="50" value="${esc(opts[i] || '')}" placeholder="Option ${i + 1}${i > 1 ? ' (optional)' : ''}" ${i < 2 ? 'required' : ''}></label>`).join('')}</div></fieldset>
          <fieldset><legend>What matters, and how much (0 to 5)</legend><div class="cp-crit">${[0, 1, 2, 3, 4, 5].map((i) => { const c = crit[i] || { n: '', w: 3 }; return `<label class="field" for="cp-c${i}"><span class="sr">Criterion ${i + 1}</span><input id="cp-c${i}" name="c${i}" maxlength="40" value="${esc(c.n)}" placeholder="Criterion"></label>
            <label class="field" for="cp-w${i}"><span class="sr">Weight for criterion ${i + 1}</span><select id="cp-w${i}" name="w${i}">${[0, 1, 2, 3, 4, 5].map((x) => `<option value="${x}" ${x === c.w ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`; }).join('')}</div>
            <p class="fine">${OS.neuro ? 'Prefilled from the values you picked on Brain chemistry, where you have, plus common ones.' : 'Common ones to start with.'} Change them freely.</p></fieldset>
          <div class="row"><button class="btn sm">${D ? 'Update' : 'Next'}</button></div></form></section>
      ${D && opts.length >= 2 ? `<section class="card cp-form"><div class="card-h"><h2>2. Score each option</h2><span class="muted small">1 poor · 5 great</span></div>
        <form data-submit="cp-dec-2" class="stack-sm"><div class="cp-score">${opts.map((o, oi) => `<fieldset><legend>${esc(o)}</legend>${crit.map((c, ci) => { const cur = D.sc && D.sc[oi] && D.sc[oi][ci] != null ? D.sc[oi][ci] : 3; return `<label class="field cp-sc" for="cp-s${oi}-${ci}"><span>${esc(c.n)}</span><select id="cp-s${oi}-${ci}" name="s${oi}_${ci}">${[1, 2, 3, 4, 5].map((x) => `<option value="${x}" ${x === cur ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`; }).join('')}</fieldset>`).join('')}</div>
          <div class="row"><button class="btn sm">See the result</button></div></form></section>` : ''}
      ${R ? `<section class="card"><div class="card-h"><h2>3. What your own weights say</h2><span class="muted small">Robustness over 5,000 weightings</span></div>
        <ul class="cp-rank">${R.b.map((v, o) => [o, v]).sort((x, y) => y[1] - x[1]).map(([o, v]) => `<li><b>${esc(opts[o])}</b><span class="cp-bar" role="img" aria-label="Score ${Math.round(v)} of 100"><i style="width:${Math.round(v)}%"></i></span><span class="small num">${Math.round(v)}</span><span class="small">comes out on top in ${Math.round(R.share[o] * 100)}% of plausible weightings</span></li>`).join('')}</ul>
        <p class="small">${R.flip ? `Closest call: if <b>${esc(crit[R.flip.ci].n)}</b> ${FL[R.flip.f]}, <b>${esc(opts[R.flip.o])}</b> would come out ahead. Ask yourself honestly how much it matters.` : 'No single thing you care about changes the answer, even at zero or three times its weight.'}</p>
        <p class="fine">Myo varies your weights (and nudges each score by up to half a point) 5,000 times to see how solid the answer is. It only knows what you told it: this is your own reasoning, laid out, not a prediction.</p></section>
      <section class="card cp-form"><div class="card-h"><h2>4. Check your thinking</h2></div>
        <form data-submit="cp-dec-3" class="stack-sm"><ul class="nr-env">${BIAS.map(([t, q], i) => `<li><label class="nr-check"><input type="checkbox" name="b${i}" ${D.chk && D.chk.b && D.chk.b[i] ? 'checked' : ''}> <span><b>${esc(t)}.</b> ${esc(q)}</span></label></li>`).join('')}</ul>
          <fieldset><legend>10 / 10 / 10: how will you feel about it in…</legend><div class="form-grid">${[['m', '10 minutes'], ['mo', '10 months'], ['y', '10 years']].map(([k, l]) => `<label class="field" for="cp-t${k}"><span>${l}</span><input id="cp-t${k}" name="t${k}" maxlength="120" value="${esc((D.chk && D.chk[`t${k}`]) || '')}"></label>`).join('')}</div></fieldset>
          <label class="field" for="cp-pre"><span>Pre-mortem: it’s a year from now and it went badly. What most likely happened?</span><textarea id="cp-pre" name="pre" rows="2" maxlength="300">${esc((D.chk && D.chk.pre) || '')}</textarea></label>
          <label class="field" for="cp-reg"><span>Looking back in old age, which would you regret more not having chosen?</span><select id="cp-reg" name="reg"><option value="">Not sure</option>${opts.map((o, i) => `<option value="${i}" ${D.chk && D.chk.reg === String(i) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
          <div class="row"><button class="btn ghost sm">Save notes</button></div></form>
        ${D.chk && D.chk.reg !== '' && D.chk.reg != null && +D.chk.reg !== R.win ? `<p class="small">${pill('warn', 'Worth a pause')} Your scores favour <b>${esc(opts[R.win])}</b>, but you’d regret not choosing <b>${esc(opts[+D.chk.reg])}</b> more. Something you care about may be missing from your criteria.</p>` : ''}</section>
      <section class="card cp-form"><div class="card-h"><h2>5. Decide and write it down</h2><span class="muted small">${esc(REV[D.rev] || '')}</span></div>
        <div class="cp-state">${stateCard(st)}</div>
        <form data-submit="cp-dec-4" class="stack-sm"><div class="form-grid">
          <label class="field" for="cp-pick"><span>Your choice</span><select id="cp-pick" name="pick">${opts.map((o, i) => `<option value="${i}" ${i === R.win ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
          <label class="field" for="cp-conf"><span>How sure are you it will work out? (50 to 99%)</span><input id="cp-conf" name="conf" type="number" min="50" max="99" value="70" required></label>
          <label class="field" for="cp-revd"><span>Look back on</span><input id="cp-revd" name="review" type="date" value="${dayKey(addDays(new Date(), D.rev === 'no' ? 90 : 30))}"></label></div>
          <label class="field" for="cp-note"><span>One line on why</span><input id="cp-note" name="note" maxlength="160"></label>
          <div class="row"><button class="btn sm">Save to my decision journal</button></div></form></section>` : ''}
      ${journal(d)}`;
  }
  function journal(d) {
    const J = d.decisions || [], today = dayKey(), res = J.filter((x) => x.out != null);
    let cal = '';
    if (res.length >= 3) {
      const br = res.reduce((t, x) => t + Math.pow(x.conf / 100 - x.out, 2), 0) / res.length, conf = Math.round(res.reduce((t, x) => t + x.conf, 0) / res.length), hit = Math.round((res.filter((x) => x.out).length / res.length) * 100);
      cal = `<p class="small">Across ${res.length} decisions you were on average <b>${conf}%</b> sure, and <b>${hit}%</b> worked out: ${hit < conf - 10 ? 'you tend to be <b>overconfident</b>' : hit > conf + 10 ? 'you tend to be <b>underconfident</b>' : 'well calibrated'}. Brier score <b class="num">${br.toFixed(2)}</b> (0 is perfect; always saying 50% scores 0.25).</p>`;
    }
    return `<section class="card"><div class="card-h"><h2>Decision journal</h2><span class="muted small">${J.length ? `${J.length} saved` : 'Stays on this device'}</span></div>
      ${J.length ? `${cal || '<p class="fine">After three decisions have played out, Myo shows how well your confidence matches what happens.</p>'}<ul class="cp-jr">${J.slice().reverse().map((x) => `<li><div><b>${esc(x.q)}</b><span class="small block">Chose ${esc(x.pick)} · ${x.conf}% sure · ${esc(OS.fmtDate ? OS.fmtDate(x.d) : x.d)}${x.note ? ` · ${esc(x.note)}` : ''}</span></div>
        ${x.out != null ? pill(x.out ? 'good' : 'warn', x.out ? 'Worked out' : 'Didn’t work out') : x.review <= today ? `<span class="row"><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="1">It worked out</button><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="0">It didn’t</button><button class="btn ghost sm" data-act="cp-dec-out" data-id="${esc(x.id)}" data-o="later">Too early</button></span>` : `<span class="small muted">Look back ${esc(OS.fmtDate ? OS.fmtDate(x.review) : x.review)}</span>`}</li>`).join('')}</ul>` : '<p class="small">Decisions you save appear here with a date to look back. Writing down how sure you were, then checking, is how forecasters get better.</p>'}
      <p class="fine">Myo gives no financial, legal or medical advice. For those, talk to a qualified professional.</p></section>`;
  }

  /* ── How it works ── */
  const SOURCES = [
    ['Wang, Wang and Gai 2021: mental contrasting with implementation intentions, a meta-analysis (Front Psychol)', 'A Meta-Analysis of the Effects of Mental Contrasting With Implementation Intentions on Goal Attainment', 'pm'],
    ['Gollwitzer and Sheeran 2006: if-then plans, a meta-analysis (Adv Exp Soc Psychol)', 'Implementation intentions and goal achievement: a meta-analysis of effects and processes', 'gs'],
    ['Locke and Latham 2002: specific, hard goals (Am Psychol)', 'Building a practically useful theory of goal setting and task motivation. A 35-year odyssey', 'pm'],
    ['Sheldon and Elliot 1999: goals that fit your own reasons (J Pers Soc Psychol)', 'Goal striving, need satisfaction, and longitudinal well-being: the self-concordance model', 'pm'],
    ['Elliot and Sheldon 1997: avoidance goals (J Pers Soc Psychol)', 'Avoidance achievement motivation: a personal goals analysis', 'pm'],
    ['Koo and Fishbach 2008: done so far versus still to do (J Pers Soc Psychol)', 'Dynamics of self-regulation: how (un)accomplished goal actions affect motivation', 'pm'],
    ['Kivetz, Urminsky and Zheng 2006: the goal-gradient effect (J Mark Res)', 'The goal-gradient hypothesis resurrected: purchase acceleration, illusionary goal progress, and customer retention', 'gs'],
    ['Schultz, Dayan and Montague 1997: dopamine and reward prediction (Science)', 'A neural substrate of prediction and reward', 'pm'],
    ['Lally et al. 2010: how long habits take to form (Eur J Soc Psychol)', 'How are habits formed: Modelling habit formation in the real world', 'gs'],
    ['Schmidt et al. 2007: time of day, chronotype and thinking (Cogn Neuropsychol)', 'A time to think: circadian rhythms in human cognition', 'pm'],
    ['Hershfield et al. 2011: closeness to your future self (J Mark Res)', 'Increasing saving behavior through age-progressed renderings of the future self', 'pm'],
    ['McClure et al. 2004: now versus later in the brain (Science)', 'Separate neural systems value immediate and delayed monetary rewards', 'pm'],
    ['Venkatraman et al. 2007: sleep loss and risky choices (Sleep)', 'Sleep deprivation elevates expectation of gains and attenuates response to losses following risky decisions', 'pm'],
    ['Schwabe and Wolf 2009: stress shifts behaviour to habit (J Neurosci)', 'Stress prompts habit behavior in humans', 'pm'],
    ['Kahneman and Tversky 1979: prospect theory and loss aversion (Econometrica)', 'Prospect theory: an analysis of decision under risk', 'gs'],
    ['Gilovich and Medvec 1995: what people regret (Psychol Rev)', 'The experience of regret: what, when, and why', 'pm'],
    ['Klein 2007: the pre-mortem (Harv Bus Rev)', 'Performing a project premortem', 'gs'],
    ['Mellers et al. 2014: how forecasters improve (Psychol Sci)', 'Psychological strategies for winning a geopolitical forecasting tournament', 'pm'],
    ['Brier 1950: scoring probability forecasts (Mon Weather Rev)', 'Verification of forecasts expressed in terms of probability', 'gs'],
    ['Kirkpatrick, Gelatt and Vecchi 1983: simulated annealing (Science)', 'Optimization by simulated annealing', 'pm'],
    ['Kadowaki and Nishimori 1998: quantum annealing (Phys Rev E)', 'Quantum annealing in the transverse Ising model', 'gs'],
    ['Santoro et al. 2002: simulated quantum annealing by path-integral Monte Carlo (Science)', 'Theory of quantum annealing of an Ising spin glass', 'pm']
  ];
  const link = ([l, t, w]) => `<li><a href="${w === 'pm' ? 'https://pubmed.ncbi.nlm.nih.gov/?term=' : 'https://scholar.google.com/scholar?q='}${encodeURIComponent(t)}" target="_blank" rel="noopener">${esc(l)}</a> <span class="muted small">${w === 'pm' ? 'PubMed' : 'Google Scholar'}</span></li>`;
  const how = () => `<div class="grid g-2"><section class="card"><div class="card-h"><h2>The brain science, in use</h2></div><ul class="nr-list">
        <li><span><b>Wish, outcome, obstacle, plan.</b> Picturing the outcome and then the obstacle in your way, followed by an if-then plan, beats positive thinking alone.</span></li>
        <li><span><b>If-then plans</b> hand the decision to a cue, so in the moment you don’t need willpower to choose.</span></li>
        <li><span><b>Your own reasons.</b> Goals you hold because you enjoy them or because they fit your values last longer than goals held from guilt or for others.</span></li>
        <li><span><b>Toward, not away.</b> Goals worded as something to move toward are easier to keep.</span></li>
        <li><span><b>Progress you can see.</b> The brain’s reward system responds to progress signals, and effort rises as a goal gets close. Early on Myo shows what you’ve done; past halfway, what’s left.</span></li>
        <li><span><b>Habits take time.</b> 66 days on average to feel automatic, with a wide range, so Myo counts days rather than streaks.</span></li>
        <li><span><b>Right task, right hour.</b> Thinking is sharper at your body clock’s peak, so hard actions go where your energy is.</span></li>
        <li><span><b>Your state shapes your choices.</b> Short sleep, stress, low mood and alcohol all shift how risk and reward are weighed, so Myo checks them before a big decision.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>The quantum part, honestly</h2></div>
        <p class="small">Fitting a week of actions into your free time is a puzzle with a huge number of possible arrangements. <b>Quantum annealing</b> is a physics method for puzzles like this: a quantum system can pass through the barriers between arrangements instead of climbing over them.</p>
        <p class="small">Myo runs a classical simulation of that process, called <b>simulated quantum annealing</b> (path-integral Monte Carlo). Eight copies of your week search together, linked the way the time slices of a quantum particle are linked; the link tightens as the search goes on until the copies agree on one plan. It runs on this device in a fraction of a second.</p>
        <p class="small">To keep it honest, Myo also runs ordinary simulated annealing and a simple greedy pass, shows all three scores and keeps whichever plan is best. There’s no quantum computer here, and nothing about your brain, your goals or your future is quantum.</p></section></div>
    <div class="grid g-2"><section class="card"><div class="card-h"><h2>How Decide works</h2></div><ul class="nr-list">
        <li><span><b>Your weights, your scores.</b> Each option gets a score from what matters to you and how much.</span></li>
        <li><span><b>How solid is it?</b> Myo re-runs the sum 5,000 times with your weights shifted and your scores nudged, and counts how often each option comes out on top. It also finds the single change that would flip the answer.</span></li>
        <li><span><b>Thinking traps.</b> Six questions for the biases that most often tilt real decisions, plus 10/10/10, a pre-mortem and a regret check.</span></li>
        <li><span><b>Your journal scores you.</b> Write down how sure you are, then record what happened. Over time Myo shows whether your confidence matches reality.</span></li></ul></section>
      <section class="card"><div class="card-h"><h2>What it can’t do</h2></div><ul class="nr-list">
        <li>It can’t predict your future or tell you what’s right for you. It lays out your own reasoning.</li>
        <li>It gives no financial, legal or medical advice.</li>
        <li>Its energy curve and readiness are estimates from your data, not measurements of your brain.</li>
        <li>Everything you write here stays on this device and is never sent to Myo AI.</li></ul></section></div>
    <section class="card"><div class="card-h"><h2>Sources</h2><span class="muted small">Each opens a search for the paper</span></div><ul class="nr-src">${SOURCES.map(link).join('')}</ul></section>`;

  OS.register('compass', {
    title: 'Goals and decisions', icon: 'compass',
    render(s, sc) {
      const body = { compass, goals: goalsTab, week: weekTab, decide, how }[C.tab](s, sc);
      return `${OS.ui.head('Goals · life · decisions', 'Goals and decisions', 'Set goals in any part of life, let Myo fit them into your week, and think big choices through with your own values. Built on brain science and everything Myo already knows about you. It stays on this device.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Goals and decisions">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${C.tab === k}" data-act="cp-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      const svg = root.querySelector('.cp-chart'); if (!svg) return undefined;
      const A = JSON.parse(svg.dataset.a || '[]'), B = JSON.parse(svg.dataset.b || '[]'), g = JSON.parse(svg.dataset.geo || '{}'), line = svg.querySelector('.cp-x'), tip = root.querySelector('.cp-tip');
      const n = Math.max(A.length, B.length);
      const move = (e) => {
        const r = svg.getBoundingClientRect(), vx = ((e.clientX - r.left) / r.width) * g.w, i = clamp(Math.round(((vx - g.l) / (g.w - g.l - g.r)) * (n - 1)), 0, n - 1), x = g.l + (i / Math.max(1, n - 1)) * (g.w - g.l - g.r);
        line.setAttribute('x1', x.toFixed(1)); line.setAttribute('x2', x.toFixed(1)); line.style.opacity = 1;
        if (tip) tip.textContent = `${Math.round((i / Math.max(1, n - 1)) * 100)}% through the search: quantum-inspired ${A[i] ?? '–'}, classical ${B[i] ?? '–'}`;
      };
      const out = () => { line.style.opacity = 0; if (tip) tip.textContent = ''; };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move); svg.addEventListener('pointerleave', out);
      return () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerdown', move); svg.removeEventListener('pointerleave', out); };
    }
  });

  /* ── actions ── */
  OS.act('cp-tab', (el, e) => { if (e) e.preventDefault(); C.tab = el.dataset.t; OS.render(); });
  OS.act('cp-set', (el) => { C.tab = 'goals'; C.area = el.dataset.k; C.draft = null; OS.render(); const f = document.getElementById('cp-new'); if (f) f.scrollIntoView({ block: 'start' }); });
  OS.change('cp-area', (el) => { C.area = el.value; C.draft = null; OS.render(); const f = document.getElementById('cp-area'); if (f) f.focus(); });
  OS.act('cp-ex', (el) => {
    const L = LIFE(), a = C.area || (L[0] && L[0][0]), e = (EX[a] || [])[+el.dataset.i]; if (!e) return;
    const [title, kind, key, target, acts] = e;
    C.draft = { title, mt: kind === 'myo' ? `myo:${key}` : kind, target: target ?? '', unit: kind === 'own' ? key : '', start: kind === 'own' ? 0 : '', acts };
    OS.render(); const f = document.getElementById('cp-title'); if (f) f.focus();
  });
  OS.act('cp-ex-x', () => { C.draft = null; OS.render(); });
  OS.act('cp-goal-add', (f) => {
    const fd = new FormData(f), s = OS.state, title = String(fd.get('title') || '').trim().slice(0, 90); if (!title) return;
    const mt = String(fd.get('mt') || 'acts'), m = { kind: mt.startsWith('myo:') ? 'myo' : mt === 'own' ? 'own' : 'acts' };
    if (m.kind === 'myo') { m.key = mt.slice(4); m.start = kpiNow(s, m.key); m.target = num(fd.get('target')); if (m.target == null && m.key === 'myoAge' && m.start != null) m.target = r1(m.start - 1); }
    if (m.kind === 'own') { m.unit = String(fd.get('unit') || '').trim().slice(0, 12); m.start = num(fd.get('start')) ?? 0; m.now = m.start; m.target = num(fd.get('target')); m.hist = [{ d: dayKey(), v: m.now }]; }
    if (m.kind !== 'acts') m.dir = dirOf(m);
    const acts = [0, 1, 2].map((i) => ({ id: uid(), n: String(fd.get(`an${i}`) || '').trim().slice(0, 60), mins: clamp(Math.round(num(fd.get(`am${i}`)) || 20), 5, 240), per: clamp(Math.round(num(fd.get(`ap${i}`)) || 1), 1, 14), en: EN[fd.get(`ae${i}`)] ? String(fd.get(`ae${i}`)) : 'med', when: PARTS.some((p) => p[0] === fd.get(`aw${i}`)) ? String(fd.get(`aw${i}`)) : 'any' })).filter((a) => a.n);
    const txt = (k, n) => String(fd.get(k) || '').trim().slice(0, n);
    const g = { id: uid(), area: txt('area', 20) || 'purpose', title, out: txt('out', 300), obs: txt('obs', 300), if: txt('if', 90), then: txt('then', 90), mot: txt('mot', 10), vals: VALUES.filter((_, i) => fd.get(`v${i}`)).slice(0, 3), prio: PRIO[fd.get('prio')] ? String(fd.get('prio')) : 'mid', m, due: /^\d{4}-\d{2}-\d{2}$/.test(txt('due', 10)) ? txt('due', 10) : '', acts, log: {}, at: new Date().toISOString(), done: null };
    save((d) => { d.goals = (d.goals || []).concat([g]).slice(-40); });
    C.draft = null; OS.render(); OS.toast('Goal saved on this device');
  });
  const tick = (gid, aid) => {
    const s = OS.state; let msg = null;
    save((d) => { const g = (d.goals || []).find((x) => x.id === gid); if (!g) return; const before = prog(s, g).pct, k = dayKey(), L = (g.log = g.log || {}), T = new Set(L[k] || []); if (T.has(aid)) T.delete(aid); else T.add(aid); if (T.size) L[k] = [...T]; else delete L[k]; msg = milestone(before, prog(s, g).pct); });
    OS.render(); if (msg) OS.toast(msg);
  };
  OS.act('cp-tick', (el) => tick(el.dataset.g, el.dataset.a));
  OS.act('cp-own', (f) => {
    const v = num(new FormData(f).get('v')), s = OS.state; if (v == null) return; let msg = null;
    save((d) => { const g = (d.goals || []).find((x) => x.id === f.dataset.g); if (!g || !g.m) return; const before = prog(s, g).pct; g.m.now = v; g.m.hist = (g.m.hist || []).concat([{ d: dayKey(), v }]).slice(-200); msg = milestone(before, prog(s, g).pct); });
    OS.render(); OS.toast(msg || 'Updated');
  });
  OS.act('cp-goal-done', (el) => { save((d) => { const g = (d.goals || []).find((x) => x.id === el.dataset.g); if (g) g.done = dayKey(); }); OS.render(); OS.toast('Achieved. Take a moment with that.'); });
  OS.act('cp-goal-x', (el) => { if (!confirm('Remove this goal and its ticks from this device?')) return; save((d) => { d.goals = (d.goals || []).filter((x) => x.id !== el.dataset.g); }); OS.render(); });
  OS.act('cp-future', (f) => { const t = String(new FormData(f).get('t') || '').trim().slice(0, 800); save((d) => { d.future = t ? { t, d: dayKey() } : null; }); OS.render(); OS.toast('Saved on this device'); });
  OS.act('cp-avail', (f) => {
    const fd = new FormData(f), g = (k) => [0, 1, 2, 3].map((i) => clamp(Math.round((num(fd.get(`${k}${i}`)) || 0) / 5) * 5, 0, 480));
    save((d) => { d.avail = { wd: g('wd'), we: g('we') }; }); OS.render(); OS.toast('Free time saved');
  });
  OS.act('cp-plan', () => {
    if (C.busy) return;
    C.busy = true; OS.render();
    setTimeout(() => {
      try { const d = read(), seed = ((d.week && d.week.seed) || 0) + 1, W = makePlan(OS.state, d, seed); save((x) => { x.week = W; }); }
      catch (e) { console.error('[Myo] week plan failed', e); OS.toast('Couldn’t plan the week. Try again.'); }
      C.busy = false; OS.render();
    }, 30);
  });
  OS.act('cp-ics', () => {
    const s = OS.state, d = read(), W = d.week; if (!W || !OS.care) return;
    const P = problem(s, d), off = {}, evs = [], nowM = new Date().getHours() * 60 + new Date().getMinutes();
    W.x.forEach((k, i) => {
      if (k >= P.slots.length) return;
      const sl = P.slots[k], it = P.items[i], A = P.acts[it.ai], [h, m] = PARTS[sl.p][4].split(':').map(Number);
      let t = h * 60 + m; if (sl.day === 0) t = Math.max(t, Math.ceil((nowM + 5) / 15) * 15);
      t += off[k] || 0; off[k] = (off[k] || 0) + it.mins;
      evs.push({ d: sl.d, time: `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, dur: it.mins, title: `${A.a.n} · ${A.g.title}`, alarm: 10 });
    });
    const text = OS.care.ics(evs), dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: 'myo-week-plan.ics', data: text }).then(() => OS.toast('Calendar file saved'), () => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = 'myo-week-plan.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Calendar file downloaded: open it to add the week');
  });
  OS.act('cp-dec-1', (f) => {
    const fd = new FormData(f), opts = [0, 1, 2, 3].map((i) => String(fd.get(`o${i}`) || '').trim().slice(0, 50)).filter(Boolean);
    const crit = [0, 1, 2, 3, 4, 5].map((i) => ({ n: String(fd.get(`c${i}`) || '').trim().slice(0, 40), w: clamp(Math.round(num(fd.get(`w${i}`)) || 0), 0, 5) })).filter((c) => c.n && c.w > 0);
    if (opts.length < 2) { OS.toast('Add at least two options'); return; }
    if (!crit.length) { OS.toast('Give at least one thing that matters a weight above 0'); return; }
    save((d) => {
      const old = d.dec || {}, sc = opts.map((o) => crit.map((c) => { const oi = (old.opts || []).indexOf(o), ci = (old.crit || []).findIndex((x) => x.n === c.n); return oi >= 0 && ci >= 0 && old.sc && old.sc[oi] && old.sc[oi][ci] != null ? old.sc[oi][ci] : null; }));
      d.dec = { q: String(fd.get('q') || '').trim().slice(0, 120), rev: REV[fd.get('rev')] ? String(fd.get('rev')) : 'partly', opts, crit, sc: sc.every((r) => r.every((v) => v != null)) ? sc : null, chk: old.chk || null, at: old.at || new Date().toISOString() };
    });
    OS.render();
  });
  OS.act('cp-dec-2', (f) => {
    const fd = new FormData(f);
    save((d) => { const D = d.dec; if (!D) return; D.sc = D.opts.map((_, oi) => D.crit.map((_, ci) => clamp(Math.round(num(fd.get(`s${oi}_${ci}`)) || 3), 1, 5))); });
    OS.render();
  });
  OS.act('cp-dec-3', (f) => {
    const fd = new FormData(f);
    save((d) => { const D = d.dec; if (!D) return; D.chk = { b: BIAS.map((_, i) => !!fd.get(`b${i}`)), tm: String(fd.get('tm') || '').slice(0, 120), tmo: String(fd.get('tmo') || '').slice(0, 120), ty: String(fd.get('ty') || '').slice(0, 120), pre: String(fd.get('pre') || '').slice(0, 300), reg: String(fd.get('reg') || '') }; });
    OS.render(); OS.toast('Saved on this device');
  });
  OS.act('cp-dec-4', (f) => {
    const fd = new FormData(f);
    save((d) => {
      const D = d.dec; if (!D) return;
      const pick = D.opts[clamp(Math.round(num(fd.get('pick')) || 0), 0, D.opts.length - 1)], rv = String(fd.get('review') || '');
      d.decisions = (d.decisions || []).concat([{ id: uid(), q: D.q || 'A decision', pick, opts: D.opts, conf: clamp(Math.round(num(fd.get('conf')) || 70), 50, 99), d: dayKey(), review: /^\d{4}-\d{2}-\d{2}$/.test(rv) ? rv : dayKey(addDays(new Date(), 30)), note: String(fd.get('note') || '').trim().slice(0, 160), rev: D.rev, out: null }]).slice(-200);
      delete d.dec;
    });
    OS.render(); OS.toast('Saved to your decision journal');
  });
  OS.act('cp-dec-reset', () => { if (!confirm('Clear this decision and start over?')) return; save((d) => { delete d.dec; }); OS.render(); });
  OS.act('cp-dec-out', (el) => {
    save((d) => { const x = (d.decisions || []).find((y) => y.id === el.dataset.id); if (!x) return; if (el.dataset.o === 'later') x.review = dayKey(addDays(new Date(), 30)); else x.out = el.dataset.o === '1' ? 1 : 0; });
    OS.render();
  });

  OS.compass = {
    read,
    status(s) {
      const G = goalsOf(read()); if (!G.length) return ['Set a goal in any part of life', 'muted'];
      const p = G.reduce((t, g) => t + planned(g), 0), n = G.reduce((t, g) => t + doneWeek(g), 0);
      return [`${G.length} goal${G.length > 1 ? 's' : ''}${p ? ` · ${n} of ${p} actions this week` : ''}`, p && n >= p * 0.6 ? 'good' : 'muted'];
    },
    // dated items for the Care calendar
    calendar() {
      const d = read(), out = [];
      goalsOf(d).forEach((g) => { if (g.due) out.push({ d: g.due, title: `Goal date: ${g.title}`, cat: 'Goal' }); });
      (d.decisions || []).forEach((x) => { if (x.out == null && x.review) out.push({ d: x.review, title: `Look back on a decision: ${x.q}`, cat: 'Decision' }); });
      return out;
    },
    plan: makePlan
  };
})();
