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

  // blood tests that have come round, for the calendar in Care: dates within two weeks of each other become one visit
  function calendar(s) {
    if (!OS.record) return []; const on = dayKey(), L = rows(s).filter((r) => r.kind === 'lab' && r.v != null && r.due && r.due.at).map((r) => ({ at: r.due.at < on ? on : r.due.at })).sort((a, b) => a.at.localeCompare(b.at)), out = [];
    L.forEach((r) => { const g = out[out.length - 1]; if (g && r.at <= plus(g.d, 14)) g.n++; else out.push({ d: r.at, n: 1 }); });
    return out.map((g) => ({ d: g.d, title: `Blood test: ${g.n} marker${g.n === 1 ? '' : 's'} to repeat`, cat: 'Labs' }));
  }
  OS.scorecard = { rows, summary, due, calendar, status(s) { if (!OS.record) return null; const S = summary(s); return [`${S.tested} of ${S.total} markers${S.due ? ` · ${S.due} due` : ''}`, S.due ? 'warn' : S.tested ? 'good' : 'muted']; } };
})();
