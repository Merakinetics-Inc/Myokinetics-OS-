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
