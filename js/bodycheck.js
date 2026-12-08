/* ═══ MYO — FULL BODY CHECK: your BMI and measured shape, read with every other input Myo has ═══
   Your check   · eight parts of physiological condition: body size and fat, muscle and strength, vital signs, heart and
                  fitness, blood sugar and fats, blood and organs, recovery and sleep, mind and energy. Every reading is set
                  against a published screening cut-off (WHO, NICE, AHA, ADA, EWGSOP2 and others) as Healthy, Watch or
                  Discuss with a clinician, with its source and date. Whatever isn't measured yet says how to measure it.
   BMI and body · the full BMI scan: BMI with the WHO classes (and NICE's lower action points for some ancestries), the
                  healthy weight range, body fat from DEXA > smart scale > US Navy > RFM > CUN-BAE, fat and lean mass, FMI,
                  FFMI, resting energy (Mifflin-St Jeor, Katch-McArdle), body surface area (Mosteller), waist,
                  waist-to-height, waist-to-hip and the body roundness index.
   Phone tests  · five-times sit-to-stand and 4-metre walk timers, and the 3-minute Queens College step test (a metronome
                  on the phone, the pulse counted by hand), plus readings typed from a cuff, oximeter, thermometer, scale,
                  tape or grip meter.
   All inputs   · every input Myo can read for this, how to get it (phone, home device, wearable, clinic) and whether you have it.
   Reads Myo's existing data (profile, 3D body scan, body composition, health record vitals and labs, wearables, Live
   sensors, face scan, Longevity, Human function, Mind on this device); saves only its own test results (s.bodycheck).
   Screening cut-offs and estimates, not a diagnosis. Nothing here suggests, starts or changes a medicine. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const fmt = (k) => (OS.fmtDate ? OS.fmtDate(k) : k);
  const num = (x) => (x == null || x === '' || !Number.isFinite(+x) ? null : +x);
  const f0 = (x) => (num(x) == null ? '–' : String(Math.round(x)));
  const f1 = (x) => (num(x) == null ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const f2 = (x) => (num(x) == null ? '–' : (+x).toFixed(2));
  const TABS = [['check', 'Your check'], ['size', 'BMI and body'], ['tests', 'Phone tests'], ['inputs', 'All inputs'], ['how', 'How it works']];
  const BK = { tab: 'check', run: null, wl: null };
  const LOWER = ['African or Caribbean', 'East Asian', 'South Asian', 'Middle Eastern or North African'];
  const ASIAN = ['East Asian', 'South Asian'];
  const TEST = { sts: ['Five-times sit-to-stand', 's'], walk: ['4-metre walk speed', 'm/s'], step: ['Step test VO₂max', 'mL/kg/min'], grip: ['Grip strength', 'kg'] };

  function ensure(s) { if (!s.bodycheck || typeof s.bodycheck !== 'object') s.bodycheck = {}; if (!Array.isArray(s.bodycheck.tests)) s.bodycheck.tests = []; return s.bodycheck; }
  const tests = (s, t) => ((s.bodycheck && s.bodycheck.tests) || []).filter((x) => x && x.t === t && num(x.v) != null).sort((a, b) => String(a.at || a.d).localeCompare(String(b.at || b.d)));
  const lastTest = (s, t) => { const L = tests(s, t); return L.length ? L[L.length - 1] : null; };
  // the newest dated reading of several sources
  const newest = (...xs) => xs.filter((x) => x && num(x.v) != null).sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')))[0] || null;
  const daysAgo = (d) => (d ? Math.round((Date.now() - new Date(`${d}T12:00:00`).getTime()) / 864e5) : null);
  const mindChecks = () => { try { return (JSON.parse(localStorage.getItem('myo-mind') || '{}') || {}).checks || []; } catch { return []; } };

  /* ── everything Myo knows that bears on physiological condition ── */
  function gather(s) {
    const p = s.profile || {}, set = !p.unset, sex = p.sex === 'F' ? 'F' : 'M', age = set ? num(p.age) : null;
    const anc = (s.record && s.record.intr && s.record.intr.ancestry) || '';
    const scan = OS.bodyscan && OS.bodyscan.latest ? OS.bodyscan.latest(s) : null;
    const h = (set && num(p.heightCm)) || (scan && num(scan.h)) || null;
    const RV = ((s.record && s.record.vitals) || []).filter((v) => v && v.d).slice().sort((a, b) => a.d.localeCompare(b.d));
    const rv = (k) => { for (let i = RV.length - 1; i >= 0; i--) if (num(RV[i][k]) != null) return { v: +RV[i][k], d: RV[i].d, src: 'Health record', go: 'record', row: RV[i] }; return null; };
    if (OS.bodycomp && OS.bodycomp.ensure) OS.bodycomp.ensure(s);
    const bcs = ((s.bodycomp && s.bodycomp.scans) || []).filter((x) => x && x.d).slice().sort((a, b) => a.d.localeCompare(b.d));
    const D = (x) => (OS.bodycomp && OS.bodycomp.derive ? OS.bodycomp.derive(x, h || 175) : null);
    const lastKind = (dexa) => { for (let i = bcs.length - 1; i >= 0; i--) { const x = bcs[i]; if ((x.kind === 'dexa') !== dexa) continue; const d = D(x); if (d && num(d.bf) != null) return { x, D: d }; } return null; };
    const bcW = bcs.filter((x) => num(x.w) != null).pop();
    let w = newest(bcW && { v: +bcW.w, d: bcW.d, src: bcW.kind === 'dexa' ? 'DEXA' : 'Smart scale', go: 'bodycomp' }, rv('w'));
    // a profile weight wins over a dated reading more than a month old (the profile has no date)
    if (set && num(p.weightKg) && (!w || daysAgo(w.d) > 30)) w = { v: +p.weightKg, d: null, src: 'Your profile', go: 'profile' };
    const waist = newest(scan && num(scan.g.waist) ? { v: scan.g.waist, d: scan.d, src: '3D body scan', go: 'bodyscan' } : null, rv('waist'))
      || (num((s.longevity || {}).waist) ? { v: +s.longevity.waist, d: null, src: 'Longevity', go: 'longevity' } : null);
    const bpRow = [...RV].reverse().find((v) => num(v.sbp) && num(v.dbp));
    const enh = (s.enhance && s.enhance.labs) || {};
    const bp = bpRow ? { v: +bpRow.sbp, v2: +bpRow.dbp, d: bpRow.d, src: 'Health record', go: 'record' } : num(enh.sbp) && num(enh.dbp) ? { v: +enh.sbp, v2: +enh.dbp, d: null, src: 'Stack bloodwork', go: 'enhance' } : null;
    const logHr = (L, k, src, go) => { const x = (L || []).filter((r) => r && num(r[k]) && !r.demo).pop(); return x ? { v: +x[k], d: String(x.at || '').slice(0, 10) || null, src, go } : null; };
    const vt = s.vitals || {}, wearOn = s.wearables && Object.values(s.wearables).some(Boolean);
    const wearRhr = num(vt.rhr) ? { v: +vt.rhr, d: dayKey(), src: s.sample ? 'Sample wearable' : wearOn ? 'Wearable' : 'Today', go: 'wearables' } : null;
    const rhr = wearRhr || newest(rv('hr'), logHr(s.sensors && s.sensors.log, 'hr', 'Live sensors', 'stream'), logHr(s.face && s.face.log, 'hr', 'Face scan', 'face'));
    const rr = newest(rv('rr'), logHr(s.sensors && s.sensors.log, 'br', 'Live sensors (breathing)', 'stream'));
    const L = OS.longevity && OS.longevity.summary ? OS.longevity.summary(s, OS.scores(s)) : null;
    const step = lastTest(s, 'step'), lg = s.longevity || {};
    let vo2 = null;
    if (L && L.vo2 && L.vo2.v && L.vo2.src === 'Measured') vo2 = { v: L.vo2.v, d: null, src: 'Measured (Longevity)', go: 'longevity' };
    else if (step) vo2 = { v: +step.v, d: step.d, src: 'Step test', go: 'bodycheck' };
    else if (L && L.vo2 && L.vo2.v) vo2 = { v: L.vo2.v, d: null, src: L.vo2.src, go: 'longevity' };
    const fitAge = vo2 && OS.longevity && OS.longevity.fitnessAge ? OS.longevity.fitnessAge(sex, vo2.v) : null;
    const gripT = lastTest(s, 'grip');
    const grip = gripT ? { v: +gripT.v, d: gripT.d, src: 'Body check', go: 'bodycheck' } : num(lg.grip) ? { v: +lg.grip, d: null, src: 'Longevity', go: 'longevity' } : null;
    const tst = (t, src) => { const x = lastTest(s, t); return x ? { v: +x.v, d: x.d, src: src || 'Phone test', go: 'bodycheck', x } : null; };
    const bal = (((s.fn && s.fn.tests) || []).filter((x) => x.t === 'bal' && num(x.v) != null).sort((a, b) => a.d.localeCompare(b.d)).pop());
    const lab = (id) => { const r = OS.record && OS.record.valueOf ? OS.record.valueOf(s, id) : null; if (!r || num(r.v) == null) return null; if (OS.plausible && OS.PLAUSIBLE && OS.PLAUSIBLE[id] && !OS.plausible(id, r.v)) return null; return { v: +r.v, d: r.d || null, src: 'Lab result', go: 'record', id }; };
    const M = mindChecks(), mind = (tool) => { const x = M.filter((c) => c.tool === tool && num(c.score) != null).pop(); return x ? { v: +x.score, d: String(x.at || '').slice(0, 10), src: 'Mind (this device)', go: 'mind' } : null; };
    const since = dayKey(addDays(new Date(), -14)), ci = ((s.fn && s.fn.checkins) || []).filter((c) => c.d >= since);
    const avg = (k) => { const v = ci.map((c) => num(c[k])).filter((x) => x != null); return v.length ? { v: v.reduce((a, b) => a + b, 0) / v.length, d: ci[ci.length - 1].d, n: v.length, src: `Check-ins, ${v.length} in 2 weeks`, go: 'function' } : null; };
    const sc = OS.scores(s);
    return {
      s, sex, age, h, set, anc, low: LOWER.includes(anc), asian: ASIAN.includes(anc), scan, w, waist, bp, rhr, rr,
      spo2: rv('spo2'), temp: rv('temp'),
      hrv: num(vt.hrv) ? { v: +vt.hrv, base: num(vt.hrvBase), d: dayKey(), src: wearRhr ? wearRhr.src : 'Wearable', go: 'wearables' } : null,
      sleepH: num(vt.sleepH) ? { v: +vt.sleepH, d: dayKey(), src: 'Last night', go: 'sleep' } : null,
      sleepScore: num(vt.sleepScore) ? { v: +vt.sleepScore, d: dayKey(), src: 'Last night', go: 'sleep' } : null,
      steps: num(vt.steps) ? { v: +vt.steps, d: dayKey(), src: 'Today', go: 'wearables' } : null,
      ready: num(sc.readiness) ? { v: +sc.readiness, d: dayKey(), src: 'Myo readiness', go: 'today' } : null,
      vo2, fitAge, grip, sts: tst('sts'), walk: tst('walk'), stepT: step,
      bal: bal ? { v: +bal.v, d: bal.d, src: 'Human function', go: 'function' } : null,
      dexa: lastKind(true), bia: lastKind(false), bcLast: bcs[bcs.length - 1] || null,
      labs: Object.fromEntries(['glu', 'a1c', 'ins', 'tg', 'hdl', 'ldl', 'apob', 'crp', 'egfr', 'alt', 'hgb', 'ferr', 'vitd', 'tsh'].map((id) => [id, lab(id)])),
      who5: mind('who5'), phq9: mind('phq9'), gad7: mind('gad7'), energy: avg('energy'), stress: avg('stress'),
      flags: (sc.redFlags || []).slice(), activity: num(p.activity) || 1.55
    };
  }

  /* ── cut-offs: each returns [status, label] ── */
  function bmiBand(b, low) {
    const o = low ? 23 : 25, ob = low ? 27.5 : 30, c2 = low ? 32.5 : 35, c3 = low ? 37.5 : 40;
    if (b < 18.5) return ['warn', 'Underweight range'];
    if (b < o) return ['good', 'Healthy range'];
    if (b < ob) return ['warn', 'Overweight range'];
    return ['bad', b < c2 ? 'Obesity class I range' : b < c3 ? 'Obesity class II range' : 'Obesity class III range'];
  }
  // Gallagher 2000: [age up to, healthy from, above-healthy from, obesity range from], % body fat
  const GAL = { F: [[39, 21, 33, 39], [59, 23, 34, 40], [200, 24, 36, 42]], M: [[39, 8, 20, 25], [59, 11, 22, 28], [200, 13, 25, 30]] };
  function bfBand(bf, sex, age) { const r = GAL[sex].find((x) => (age || 35) <= x[0]); return bf < r[1] ? ['warn', 'Below the healthy range'] : bf < r[2] ? ['good', 'Healthy range'] : bf < r[3] ? ['warn', 'Above the healthy range'] : ['bad', 'High']; }
  const waistCut = (G) => (G.sex === 'F' ? [80, 88] : [G.asian ? 90 : 94, 102]);
  function waistBand(v, G) { const [a, b] = waistCut(G); return v >= b ? ['bad', 'Substantially raised risk'] : v >= a ? ['warn', 'Raised risk'] : ['good', 'Below the risk cut-off']; }
  const whtrBand = (r) => (r >= 0.6 ? ['bad', 'High risk'] : r >= 0.5 ? ['warn', 'Increased risk'] : ['good', 'Healthy range']);
  const briBand = (b) => (b >= 6.91 ? ['bad', 'Highest-risk band'] : b >= 5.46 ? ['warn', 'Above the lowest-risk band'] : b >= 3.41 ? ['good', 'Lowest-risk bands'] : ['muted', 'Below the middle bands']);
  function bpBand(sb, db) {
    if (sb >= 180 || db >= 120) return ['bad', 'Very high: measure again now'];
    if (sb >= 140 || db >= 90) return ['bad', 'Stage 2 range'];
    if (sb >= 130 || db >= 80) return ['warn', 'Stage 1 range'];
    if (sb >= 120) return ['warn', 'Elevated'];
    if (sb < 90 || db < 60) return ['warn', 'Low'];
    return ['good', 'Normal'];
  }
  const hrBand = (v) => (v > 100 ? ['bad', 'Above 100 at rest'] : v > 90 ? ['warn', 'Higher end'] : v < 40 ? ['warn', 'Very low'] : v < 60 ? ['good', 'Low, common when fit'] : ['good', 'Normal']);
  const spo2Band = (v) => (v < 92 ? ['bad', 'Low'] : v < 95 ? ['warn', 'Below normal'] : ['good', 'Normal']);
  const rrBand = (v) => (v > 24 || v < 10 ? ['bad', 'Out of range'] : v > 20 || v < 12 ? ['warn', 'Edge of normal'] : ['good', 'Normal']);
  const tempBand = (v) => (v >= 38 ? ['bad', 'Fever range'] : v >= 37.3 ? ['warn', 'Slightly raised'] : v < 35 ? ['bad', 'Very low'] : v < 36 ? ['warn', 'Low'] : ['good', 'Normal']);
  // a core marker on Myo's own scale, read clinically: in the normal range is healthy here
  function labBand(s, id, v) {
    if (id === 'glu') return v >= 126 ? ['bad', 'Diabetes range'] : v >= 100 ? ['warn', 'Prediabetes range'] : v < 70 ? ['warn', 'Low'] : ['good', 'Normal'];
    if (id === 'a1c') return v >= 6.5 ? ['bad', 'Diabetes range'] : v >= 5.7 ? ['warn', 'Prediabetes range'] : ['good', 'Normal'];
    if (id === 'tg') return v >= 500 ? ['bad', 'Very high'] : v >= 200 ? ['warn', 'High'] : v >= 150 ? ['warn', 'Borderline high'] : ['good', 'Normal'];
    if (id === 'crp') return v > 10 ? ['warn', 'Very high: often a recent infection'] : v > 3 ? ['warn', 'High-risk band'] : v >= 1 ? ['good', 'Average-risk band'] : ['good', 'Low-risk band'];
    if (id === 'egfr') return v < 60 ? ['bad', 'Reduced'] : v < 90 ? ['warn', 'Mildly reduced'] : ['good', 'Normal'];
    const m = (s.markers || []).find((x) => x.id === id);
    if (m && OS.markerEval) { const e = OS.markerEval(m); return e.tier === 'danger' ? ['bad', 'Red flag'] : e.tier === 'out' ? ['warn', 'Outside the normal range'] : e.tier === 'error' ? ['warn', 'Check this value'] : e.tier === 'normal' ? ['good', 'In the normal range'] : ['good', e.label]; }
    const r = OS.record && OS.record.status ? OS.record.status(s, id) : null; return r ? [r.st === 'muted' ? 'muted' : r.st, r.label] : ['muted', 'Result'];
  }

  /* ── the full BMI scan: size, fat, lean, energy and shape from whatever is measured ── */
  function bodyOf(G) {
    const B = { list: [] }, hm = G.h ? G.h / 100 : null, w = G.w ? G.w.v : null, F = G.sex === 'F';
    if (hm && w) { B.bmi = w / (hm * hm); B.prime = B.bmi / (G.low ? 23 : 25); B.range = [18.5 * hm * hm, (G.low ? 22.9 : 24.9) * hm * hm]; B.bsa = Math.sqrt((G.h * w) / 3600); }
    const g = G.scan ? G.scan.g || {} : {}, wc = G.waist ? G.waist.v : null, lg = Math.log10, inch = (x) => x / 2.54;
    const fresh = (d, n) => d && daysAgo(d) <= n;
    if (G.dexa) B.list.push({ k: 'dexa', name: 'DEXA scan', v: G.dexa.D.bf, d: G.dexa.x.d, note: 'The reference method for body fat.', go: 'bodycomp', rank: fresh(G.dexa.x.d, 180) ? 1 : 3 });
    if (G.bia) B.list.push({ k: 'bia', name: 'Smart scale', v: G.bia.D.bf, d: G.bia.x.d, note: 'Bioimpedance: changes with hydration; compare at the same time of day.', go: 'bodycomp', rank: fresh(G.bia.x.d, 120) ? 2 : 4 });
    if (G.h && g.waist && g.neck && g.waist > g.neck && (!F || g.hip)) {
      const v = F ? 163.205 * lg(inch(g.waist + g.hip - g.neck)) - 97.684 * lg(inch(G.h)) - 78.387 : 86.01 * lg(inch(g.waist - g.neck)) - 70.041 * lg(inch(G.h)) + 36.76;
      if (v > 3 && v < 60) B.list.push({ k: 'navy', name: 'US Navy formula', v, d: G.scan.d, note: `Neck, waist${F ? ', hips' : ''} and height from your 3D body scan.`, go: 'bodyscan', rank: 5 });
    }
    if (G.h && wc) { const v = (F ? 76 : 64) - 20 * (G.h / wc); if (v > 3 && v < 60) B.list.push({ k: 'rfm', name: 'Relative fat mass (RFM)', v, d: G.waist.d, note: 'Waist and height only.', go: G.waist.go, rank: 6 }); }
    if (B.bmi && G.age) {
      const b = B.bmi, a = G.age, x = F ? 1 : 0;
      const v = -44.988 + 0.503 * a + 10.689 * x + 3.172 * b - 0.026 * b * b + 0.181 * b * x - 0.02 * b * a - 0.005 * b * b * x + 0.00021 * b * b * a;
      if (v > 3 && v < 65) B.list.push({ k: 'cun', name: 'CUN-BAE (from BMI)', v, d: G.w.d, note: 'From BMI, age and sex only: a population average for your BMI.', go: 'bodycheck', rank: 7 });
    }
    B.list.sort((a, b) => a.rank - b.rank); B.best = B.list[0] || null;
    if (B.best && w) {
      const bf = B.best.v; B.fat = (w * bf) / 100; B.ffm = w - B.fat;
      if (hm) { B.fmi = B.fat / (hm * hm); B.ffmi = B.ffm / (hm * hm); }
      B.leanReal = B.best.k !== 'cun';
    }
    if (G.dexa && G.dexa.D.almi != null) B.almi = G.dexa.D.almi;
    if (w && G.h && G.age) B.bmrM = 10 * w + 6.25 * G.h - 5 * G.age + (F ? -161 : 5);
    if (B.ffm && B.leanReal) B.bmrK = 370 + 21.6 * B.ffm;
    const bmr = B.bmrK || B.bmrM; if (bmr) B.tdee = bmr * G.activity;
    if (wc && G.h) { B.whtr = wc / G.h; const r = wc / (2 * Math.PI), q = 1 - (r * r) / ((0.5 * G.h) ** 2); if (q > 0) B.bri = 364.2 - 365.5 * Math.sqrt(q); }
    if (wc && g.hip) B.whr = wc / g.hip;
    if (G.bcLast && num(G.bcLast.vatR) != null) B.vatR = { v: +G.bcLast.vatR, d: G.bcLast.d };
    return B;
  }

  /* ── the eight parts ── */
  const it = (name, x, val, unit, band, note, extra) => ({ name, val, unit, st: band[0], label: band[1], src: x && x.src, d: x && x.d, go: x && x.go, old: x && x.d && daysAgo(x.d) > 365, note, ...(extra || {}) });
  const miss = (name, how, go, test) => ({ name, miss: true, how, go, test });
  function domains(G) {
    const B = bodyOf(G), F = G.sex === 'F', S = G.s, out = [], lab = (id) => G.labs[id];
    const push = (k, title, ic, items) => out.push({ k, title, icon: ic, items });
    // 1 · body size and fat
    const b1 = [];
    if (B.bmi) { const band = bmiBand(B.bmi, G.low); const lean = B.bmi >= (G.low ? 23 : 25) && B.best && B.best.k !== 'cun' && bfBand(B.best.v, G.sex, G.age)[0] === 'good'; b1.push(it('BMI', G.w, f1(B.bmi), 'kg/m²', lean ? ['good', 'Above 25, but lean'] : band, lean ? 'Your body fat is in the healthy range, so the extra weight is likely muscle, not fat.' : G.low ? 'NICE action points for your ancestry: 23 and 27.5.' : '', { src: `${G.w.src}${G.set ? '' : ', with a default height'}` })); }
    else b1.push(miss('BMI', G.h ? 'Add your weight' : 'Add your height and weight', 'bodycheck', 'size'));
    if (G.waist) b1.push(it('Waist', G.waist, f1(G.waist.v), 'cm', waistBand(G.waist.v, G), `Cut-offs ${waistCut(G).join(' and ')} cm (WHO${G.asian && !F ? ', IDF for Asian men' : ''}).`));
    else b1.push(miss('Waist', 'A photo scan, 3D scan file or tape', 'bodyscan'));
    if (B.whtr) b1.push(it('Waist to height', G.waist, f2(B.whtr), '', whtrBand(B.whtr), 'Keep your waist under half your height (NICE).'));
    else b1.push(miss('Waist to height', 'Needs your waist and height', 'bodyscan'));
    if (B.best) b1.push(it('Body fat', { src: B.best.name, d: B.best.d, go: B.best.go }, f1(B.best.v), '%', B.best.k === 'cun' ? ['muted', 'Estimate from BMI'] : bfBand(B.best.v, G.sex, G.age), `Healthy range for your age and sex: ${GAL[G.sex].find((x) => (G.age || 35) <= x[0]).slice(1, 3).map((v, i) => (i ? v - 1 : v)).join('–')}% (Gallagher 2000).`));
    else b1.push(miss('Body fat', 'A smart scale, DEXA or a 3D body scan', 'bodycomp'));
    if (B.bri) b1.push(it('Body roundness index', G.waist, f2(B.bri), '', briBand(B.bri), B.bri < 3.41 ? 'In US adults risk was lowest between about 3.4 and 5.5 (Zhang 2024); the slimmest group’s extra risk was small and likely reflects illness-related weight loss, so a low value alone is not a concern.' : 'In US adults risk of death was lowest between about 3.4 and 5.5 (Zhang 2024).'));
    if (B.vatR) b1.push(it('Visceral fat rating', { src: 'Smart scale', d: B.vatR.d, go: 'bodycomp' }, f0(B.vatR.v), '', ['muted', 'Scale’s own scale'], 'Each brand uses its own scale; follow the change over time.'));
    push('size', 'Body size and fat', 'scale', b1);
    // 2 · muscle and strength
    const b2 = [];
    if (B.ffmi && B.leanReal) b2.push(it('Lean mass index (FFMI)', { src: B.best.name, d: B.best.d, go: B.best.go }, f1(B.ffmi), 'kg/m²', B.ffmi < (F ? 15 : 17) ? ['warn', 'Low'] : ['good', 'Above the low cut-off'], `ESPEN low cut-off: under ${F ? 15 : 17}.`));
    else b2.push(miss('Lean mass index (FFMI)', 'Needs a measured body fat: smart scale, DEXA or a 3D body scan', 'bodycomp'));
    if (B.almi != null) b2.push(it('Limb muscle index (ALMI)', { src: 'DEXA', d: G.dexa.x.d, go: 'bodycomp' }, f2(B.almi), 'kg/m²', B.almi < (F ? 5.5 : 7.0) ? ['warn', 'Low muscle'] : ['good', 'Above the low cut-off'], `EWGSOP2 low cut-off: under ${F ? 5.5 : 7.0}.`));
    if (G.grip) b2.push(it('Grip strength', G.grip, f1(G.grip.v), 'kg', G.grip.v < (F ? 16 : 27) ? ['warn', 'Low strength'] : ['good', 'Above the low cut-off'], `EWGSOP2 low cut-off: under ${F ? 16 : 27} kg.`));
    else b2.push(miss('Grip strength', 'A hand grip meter (dynamometer), typed in', 'bodycheck', 'tests'));
    if (G.sts) b2.push(it('Five-times sit-to-stand', G.sts, f1(G.sts.v), 's', G.sts.v > 15 ? ['warn', 'Slower than 15 s'] : ['good', '15 s or faster'], 'Over 15 seconds suggests low leg strength (EWGSOP2).'));
    else b2.push(miss('Five-times sit-to-stand', 'A one-minute test with a chair and your phone', 'bodycheck', 'tests'));
    if (G.walk) b2.push(it('Walking speed', G.walk, f2(G.walk.v), 'm/s', G.walk.v <= 0.8 ? ['warn', 'Slow'] : ['good', 'Above 0.8 m/s'], '0.8 m/s or slower marks low physical performance (EWGSOP2).'));
    else b2.push(miss('Walking speed', 'A 4-metre walk, timed on your phone', 'bodycheck', 'tests'));
    if (G.bal) b2.push(it('Single-leg balance', G.bal, f0(G.bal.v), 's', G.bal.v < 10 ? ['warn', 'Under 10 s'] : ['good', '10 s or more'], 'Not managing 10 seconds was linked to higher mortality in adults 51 to 75 (Araujo 2022).'));
    else b2.push(miss('Single-leg balance', 'The balance test in Human function', 'function'));
    push('muscle', 'Muscle and strength', 'athlete', b2);
    // 3 · vital signs
    const b3 = [];
    if (G.rhr) b3.push(it('Resting pulse', G.rhr, f0(G.rhr.v), 'bpm', hrBand(G.rhr.v), ''));
    else b3.push(miss('Resting pulse', 'Your phone camera (Live sensors), a face scan or a wearable', 'stream'));
    if (G.bp) b3.push(it('Blood pressure', G.bp, `${f0(G.bp.v)}/${f0(G.bp.v2)}`, 'mmHg', bpBand(G.bp.v, G.bp.v2), G.bp.v >= 180 || G.bp.v2 >= 120 ? 'Rest 5 minutes and measure again. With chest pain, breathlessness, weakness or changes in vision or speech, call emergency services now.' : 'Categories from the AHA/ACC 2017 guideline.'));
    else b3.push(miss('Blood pressure', 'An upper-arm cuff, typed in or over Bluetooth', 'bodycheck', 'tests'));
    if (G.spo2) b3.push(it('Oxygen saturation', G.spo2, f0(G.spo2.v), '%', spo2Band(G.spo2.v), 'Finger oximeters can read high on darker skin; trust how you feel too.'));
    else b3.push(miss('Oxygen saturation', 'A finger pulse oximeter', 'bodycheck', 'tests'));
    if (G.rr) b3.push(it('Breathing rate', G.rr, f0(G.rr.v), '/min', rrBand(G.rr.v), 'At rest, adults usually breathe 12 to 20 times a minute.'));
    else b3.push(miss('Breathing rate', 'Your phone on your belly (Live sensors), or count for a minute', 'stream'));
    if (G.temp) b3.push(it('Temperature', G.temp, f1(G.temp.v), '°C', tempBand(G.temp.v), ''));
    else b3.push(miss('Temperature', 'A thermometer, typed in', 'bodycheck', 'tests'));
    push('vitals', 'Vital signs', 'heart', b3);
    // 4 · heart and fitness
    const b4 = [];
    if (G.vo2) { const fa = G.fitAge, a = G.age; b4.push(it('VO₂max', G.vo2, f1(G.vo2.v), 'mL/kg/min', fa == null || !a ? ['muted', 'Fitness level'] : fa <= a ? ['good', `Fitness age ${Math.round(fa)}`] : ['warn', `Fitness age ${Math.round(fa)}`], 'The strongest single fitness predictor of a long life.')); }
    else b4.push(miss('VO₂max', 'The 3-minute step test, a watch or a lab test', 'bodycheck', 'tests'));
    if (G.hrv) b4.push(it('Heart rate variability', G.hrv, f0(G.hrv.v), 'ms', G.hrv.base ? (G.hrv.v >= G.hrv.base * 0.9 ? ['good', 'Near your baseline'] : ['warn', 'Below your baseline']) : ['muted', 'Baseline still building'], G.hrv.base ? `Your baseline: ${f0(G.hrv.base)} ms. Compare with yourself, not with others.` : ''));
    else b4.push(miss('Heart rate variability', 'A ring, strap or watch, or a chest strap in Live sensors', 'wearables'));
    if (G.steps) b4.push(it('Steps', G.steps, Math.round(G.steps.v).toLocaleString(), 'today', G.steps.v >= 8000 ? ['good', '8,000 or more'] : ['warn', 'Under 8,000'], 'Benefits level off around 6,000 to 8,000 a day over 60 and 8,000 to 10,000 under 60 (Paluch 2022).'));
    else b4.push(miss('Steps', 'A wearable, or Apple Health or Health Connect in the Myo app', 'wearables'));
    push('fitness', 'Heart and fitness', 'longevity', b4);
    // 5 · blood sugar and fats, with the metabolic syndrome count
    const b5 = [], LB = (id, name, unit, note) => { const x = lab(id); if (x) b5.push(it(name, x, id === 'a1c' ? f1(x.v) : f0(x.v), unit, labBand(S, id, x.v), note)); else b5.push(miss(name, 'A blood test, imported or typed', 'record')); };
    LB('glu', 'Fasting glucose', 'mg/dL', 'ADA: 100 to 125 is the prediabetes range; 126 or more needs a repeat test.');
    LB('a1c', 'HbA1c', '%', 'ADA: 5.7 to 6.4 is the prediabetes range.');
    if (lab('glu') && lab('ins')) { const hm = (lab('glu').v * lab('ins').v) / 405; b5.push(it('Insulin resistance (HOMA-IR)', { src: 'From glucose and insulin', d: lab('ins').d, go: 'record' }, f2(hm), '', hm > 2.5 ? ['warn', 'Suggests insulin resistance'] : ['good', 'Insulin-sensitive range'], 'Glucose × insulin ÷ 405; cut-offs differ between studies.')); }
    LB('tg', 'Triglycerides', 'mg/dL', '');
    const hdl = lab('hdl'); if (hdl) b5.push(it('HDL cholesterol', hdl, f0(hdl.v), 'mg/dL', hdl.v < (F ? 50 : 40) ? ['warn', 'Low'] : ['good', 'Above the low cut-off'], `Low is under ${F ? 50 : 40} mg/dL.`)); else b5.push(miss('HDL cholesterol', 'A blood test, imported or typed', 'record'));
    LB('apob', 'ApoB', 'mg/dL', ''); LB('ldl', 'LDL cholesterol', 'mg/dL', '');
    const ms = msOf(G, B);
    b5.push(ms.n ? it('Metabolic syndrome criteria', { src: `${ms.n} of 5 measured`, d: null, go: 'bodycheck' }, `${ms.met}`, `of ${ms.n}`, ms.met >= 3 ? ['bad', 'Meets the definition'] : ms.met ? ['warn', `${ms.met} criterion${ms.met > 1 ? 'a' : ''} met`] : ms.n === 5 ? ['good', 'None met'] : ['good', 'None met so far'], `Met: ${ms.list.filter((x) => x[1] === true).map((x) => x[0]).join(', ') || 'none'}. ${ms.n < 5 ? `Not measured: ${ms.list.filter((x) => x[1] == null).map((x) => x[0]).join(', ')}.` : ''} Three of five is the definition (2009 joint statement).`) : miss('Metabolic syndrome criteria', 'Waist, blood pressure and a fasting lipid and glucose test', 'record'));
    push('metabolic', 'Blood sugar and fats', 'chem', b5);
    // 6 · blood, liver, kidneys and inflammation
    const b6 = [], LO = (id, name, unit, note) => { const x = lab(id); if (x) b6.push(it(name, x, id === 'hgb' || id === 'tsh' ? f1(x.v) : f0(x.v), unit, labBand(S, id, x.v), note)); else b6.push(miss(name, 'A blood test, imported or typed', 'record')); };
    const crp = lab('crp'); if (crp) b6.push(it('hs-CRP (inflammation)', crp, f1(crp.v), 'mg/L', labBand(S, 'crp', crp.v), 'AHA/CDC: under 1 low, 1 to 3 average, over 3 high cardiovascular risk. Over 10, retest when you are well.')); else b6.push(miss('hs-CRP (inflammation)', 'A blood test, imported or typed', 'record'));
    LO('egfr', 'Kidney filtration (eGFR)', 'mL/min', 'Under 60 for three months defines chronic kidney disease (KDIGO).');
    LO('alt', 'Liver enzyme ALT', 'U/L', ''); LO('hgb', 'Hemoglobin', 'g/dL', ''); LO('ferr', 'Ferritin (iron stores)', 'ng/mL', ''); LO('vitd', 'Vitamin D', 'ng/mL', ''); LO('tsh', 'Thyroid (TSH)', 'mIU/L', '');
    push('organs', 'Blood, organs and inflammation', 'record', b6);
    // 7 · recovery and sleep
    const b7 = [];
    if (G.sleepH) b7.push(it('Sleep', G.sleepH, f1(G.sleepH.v), 'h', G.sleepH.v < 6 ? ['warn', 'Short'] : G.sleepH.v < 7 ? ['warn', 'Under 7 hours'] : G.sleepH.v > 10 ? ['warn', 'Long'] : G.sleepH.v > 9 ? ['warn', 'Over 9 hours'] : ['good', '7 to 9 hours'], 'Adults need 7 to 9 hours (AASM).'));
    else b7.push(miss('Sleep', 'A wearable, or the sleep diary', 'sleep'));
    if (G.sleepScore) b7.push(it('Sleep score', G.sleepScore, f0(G.sleepScore.v), '/100', G.sleepScore.v >= 80 ? ['good', 'Good'] : G.sleepScore.v >= 60 ? ['warn', 'Fair'] : ['warn', 'Low'], 'Your device’s own score.'));
    if (G.ready) b7.push(it('Readiness', G.ready, f0(G.ready.v), '/100', G.ready.v >= 70 ? ['good', 'Ready'] : G.ready.v >= 50 ? ['warn', 'Go easier'] : ['warn', 'Recover today'], 'From HRV, resting pulse and sleep against your own baseline.'));
    else b7.push(miss('Readiness', 'Needs HRV, resting pulse and sleep from a wearable', 'wearables'));
    push('recovery', 'Recovery and sleep', 'sleep', b7);
    // 8 · mind and energy
    const b8 = [];
    if (G.who5) b8.push(it('Well-being (WHO-5)', G.who5, f0(G.who5.v), '%', G.who5.v <= 28 ? ['bad', 'Very low'] : G.who5.v <= 50 ? ['warn', 'Low'] : ['good', 'Good'], G.who5.v <= 28 ? 'A score this low is a reason to talk to your doctor or someone you trust.' : 'Below 50% suggests low well-being (Topp 2015).'));
    else b8.push(miss('Well-being (WHO-5)', 'Five questions, 1 minute', 'mind'));
    if (G.phq9) b8.push(it('Mood (PHQ-9)', G.phq9, f0(G.phq9.v), '/27', G.phq9.v >= 10 ? ['bad', G.phq9.v >= 20 ? 'Severe range' : G.phq9.v >= 15 ? 'Moderately severe range' : 'Moderate range'] : G.phq9.v >= 5 ? ['warn', 'Mild range'] : ['good', 'Minimal'], 'A screening score, not a diagnosis.'));
    if (G.gad7) b8.push(it('Anxiety (GAD-7)', G.gad7, f0(G.gad7.v), '/21', G.gad7.v >= 10 ? ['bad', G.gad7.v >= 15 ? 'Severe range' : 'Moderate range'] : G.gad7.v >= 5 ? ['warn', 'Mild range'] : ['good', 'Minimal'], 'A screening score, not a diagnosis.'));
    if (G.energy) b8.push(it('Energy', G.energy, f1(G.energy.v), '/5', G.energy.v < 2.5 ? ['warn', 'Low'] : ['good', 'Steady'], 'Average of your daily check-ins.'));
    else b8.push(miss('Energy and stress', 'A 20-second daily check-in', 'function'));
    if (G.stress) b8.push(it('Stress', G.stress, f1(G.stress.v), '/5', G.stress.v > 3.5 ? ['warn', 'High'] : ['good', 'Manageable'], 'Average of your daily check-ins.'));
    push('mind', 'Mind and energy', 'mind', b8);
    return { B, out, ms };
  }
  // metabolic syndrome, harmonized definition (Alberti 2009): waist, triglycerides, HDL, blood pressure, fasting glucose
  function msOf(G, B) {
    const F = G.sex === 'F', w = G.waist ? G.waist.v : null, wc = G.asian ? (F ? 80 : 90) : (F ? 88 : 102), L = G.labs;
    const list = [
      ['waist', w == null ? null : w >= wc], ['triglycerides', L.tg ? L.tg.v >= 150 : null], ['HDL', L.hdl ? L.hdl.v < (F ? 50 : 40) : null],
      ['blood pressure', G.bp ? G.bp.v >= 130 || G.bp.v2 >= 85 : null], ['fasting glucose', L.glu ? L.glu.v >= 100 : null]
    ];
    return { list, n: list.filter((x) => x[1] != null).length, met: list.filter((x) => x[1] === true).length, B };
  }
  function worst(items) {
    const have = items.filter((x) => !x.miss);
    if (!have.length) return ['muted', 'Not measured yet'];
    if (have.some((x) => x.st === 'bad')) return ['bad', 'Discuss with a clinician'];
    if (have.some((x) => x.st === 'warn')) return ['warn', 'Watch'];
    if (have.some((x) => x.st === 'good')) return ['good', 'Healthy'];
    return ['muted', 'For information'];
  }

  /* ── the page ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const has = (r) => !!(OS.views && OS.views[r]);
  const go = (x, text) => (x.test ? `<button class="linklike" data-act="bk-tab" data-t="${x.test}">${esc(text)}</button>` : x.go && x.go !== 'bodycheck' && has(x.go) ? `<a class="linklike" href="#${x.go}">${esc(text)}</a>` : '');
  const row = (x) => `<li class="bk-it"><div class="bk-n"><b>${esc(x.name)}</b><span class="fine">${esc(x.src || '')}${x.d ? ` · ${esc(fmt(x.d))}` : ''}${x.old ? ' · over a year old' : ''}</span></div>
    <div class="bk-v"><b class="num">${esc(x.val)}</b>${x.unit ? `<small> ${esc(x.unit)}</small>` : ''}</div><div class="bk-p">${pill(x.st, x.label)}</div>${x.note ? `<p class="fine bk-note">${esc(x.note)}</p>` : ''}</li>`;
  const mrow = (x) => `<li><span>${esc(x.name)}</span><span class="fine">${esc(x.how)}</span>${go(x, x.test ? 'Do it here' : 'Add it')}</li>`;
  function domCard(D) {
    const have = D.items.filter((x) => !x.miss), gaps = D.items.filter((x) => x.miss), st = worst(D.items);
    return `<section class="card bk-dom" id="bk-${D.k}"><div class="card-h"><h2>${icon(D.icon, 16)} ${esc(D.title)}</h2>${pill(st[0], st[1])}</div>
      <p class="fine">${have.length} of ${D.items.length} measured</p>
      ${have.length ? `<ul class="bk-list">${have.map(row).join('')}</ul>` : ''}
      ${gaps.length ? `<details class="bk-gaps" ${have.length ? '' : 'open'}><summary>Not measured yet (${gaps.length})</summary><ul class="bk-misses">${gaps.map(mrow).join('')}</ul></details>` : ''}</section>`;
  }
  const PRIORITY = ['BMI', 'Waist', 'Blood pressure', 'Resting pulse', 'Five-times sit-to-stand', 'VO₂max', 'Fasting glucose', 'HbA1c', 'Body fat', 'Well-being (WHO-5)', 'Oxygen saturation', 'Sleep', 'Grip strength', 'Walking speed'];
  function checkTab(s, G) {
    const { out } = domains(G), all = out.flatMap((D) => D.items.map((x) => ({ ...x, dom: D.title }))), have = all.filter((x) => !x.miss);
    const n = { good: have.filter((x) => x.st === 'good').length, warn: have.filter((x) => x.st === 'warn').length, bad: have.filter((x) => x.st === 'bad').length };
    const cov = Math.round((have.length / all.length) * 100), srcs = new Set(have.map((x) => x.go)).size;
    const look = [...have.filter((x) => x.st === 'bad'), ...have.filter((x) => x.st === 'warn')].slice(0, 6);
    const next = all.filter((x) => x.miss).sort((a, b) => (PRIORITY.indexOf(a.name) + 1 || 99) - (PRIORITY.indexOf(b.name) + 1 || 99)).slice(0, 5);
    const urgent = G.bp && (G.bp.v >= 180 || G.bp.v2 >= 120) && daysAgo(G.bp.d) <= 2, bpFlag = G.flags.some((f) => /blood pressure/i.test(f.name || ''));
    return `${G.flags.length || urgent ? `<div class="redflag" role="alert"><div class="rf-h">${icon('alert', 18)}<b>Get in-person care today</b></div><ul>${G.flags.map((f) => `<li><b>${esc(f.name)} ${esc(String(f.value))} ${esc(f.unit || '')}.</b> ${esc(f.why || '')}.</li>`).join('')}${urgent && !bpFlag ? `<li><b>Blood pressure ${f0(G.bp.v)}/${f0(G.bp.v2)} mmHg.</b></li>` : ''}</ul>${urgent ? '<p>For blood pressure this high: rest 5 minutes and measure again. With chest pain, breathlessness, weakness, or changes in vision or speech, call emergency services now.</p>' : ''}${has('emergency') ? '<p><a class="btn sm" href="#emergency">Emergency and first aid</a></p>' : ''}</div>` : ''}
      ${s.sample ? '<p class="small bk-sample">You are looking at the sample member’s data. Start with your own data from Profile to see your check.</p>' : ''}
      <div class="grid g-2-1">
        ${card('Your physiological picture', `${have.length} readings from ${srcs} source${srcs === 1 ? '' : 's'}`, `<div class="bk-sum"><div class="bk-ring">${OS.ring(cov, 112, 9, 'Body check coverage')}<span><b class="num">${cov}%</b><small>measured</small></span></div>
          <ul class="bk-counts"><li>${pill('good', `${n.good} healthy`)}</li><li>${pill('warn', `${n.warn} to watch`)}</li><li>${pill('bad', `${n.bad} to discuss`)}</li><li>${pill('muted', `${all.length - have.length} not measured`)}</li></ul></div>
          <div class="bk-bars">${out.map((D) => { const st = worst(D.items), h = D.items.filter((x) => !x.miss).length; return `<button type="button" class="bk-bar" data-act="bk-jump" data-k="${D.k}" aria-label="${esc(D.title)}: ${h} of ${D.items.length} measured, ${esc(st[1])}"><span>${esc(D.title)}</span><i class="bk-meter" aria-hidden="true"><i class="st-${st[0]}" style="width:${Math.round((h / D.items.length) * 100)}%"></i></i>${pill(st[0], st[1])}</button>`; }).join('')}</div>
          <p class="fine">Each reading is set against a published screening cut-off. Bars show how much of each part is measured. Estimates and screening, not a diagnosis.</p>`)}
        ${card('Look at first', look.length ? `${look.length} reading${look.length > 1 ? 's' : ''}` : '', look.length ? `<ul class="bk-look">${look.map((x) => `<li>${pill(x.st, x.label)} <b>${esc(x.name)}</b> <span class="num">${esc(x.val)}${x.unit ? ' ' + esc(x.unit) : ''}</span><span class="fine">${esc(x.dom)}</span></li>`).join('')}</ul><p class="fine">If a reading surprises you, measure it again before acting on it. Bring anything marked “discuss” to your next appointment${has('care') ? ' (Care can add it to your visit notes)' : ''}.</p>` : `<p class="small">${have.length ? 'Nothing measured is outside its screening cut-off.' : 'Nothing measured yet.'}</p>`)}
      </div>
      ${next.length ? card('Measure next', 'Biggest gaps first', `<ol class="bk-next">${next.map((x) => `<li><b>${esc(x.name)}</b> <span class="fine">${esc(x.how)}</span> ${go(x, x.test ? 'Do it here' : 'Add it')}</li>`).join('')}</ol>`) : ''}
      <div class="grid g-2 bk-doms">${out.map(domCard).join('')}</div>`;
  }

  /* ── BMI and body ── */
  function bmiBar(B, G) {
    const lo = 15, hi = 42, x = (v) => ((clamp(v, lo, hi) - lo) / (hi - lo)) * 100, o = G.low ? 23 : 25, ob = G.low ? 27.5 : 30;
    const seg = [[lo, 18.5, 'warn', 'Under'], [18.5, o, 'good', 'Healthy'], [o, ob, 'warn', 'Over'], [ob, hi, 'bad', 'Obesity']];
    return `<svg class="bk-bmi" viewBox="0 0 100 18" preserveAspectRatio="none" role="img" aria-label="BMI ${f1(B.bmi)} on a scale from ${lo} to ${hi}">${seg.map(([a, b, st]) => `<rect class="st-${st}" x="${x(a) + 0.3}" y="4" width="${x(b) - x(a) - 0.6}" height="7" rx="1.5"/>`).join('')}<path class="bk-mark" d="M${x(B.bmi) - 1.6} 0 L${x(B.bmi) + 1.6} 0 L${x(B.bmi)} 3.6 Z"/><rect class="bk-mark" x="${x(B.bmi) - 0.35}" y="3" width="0.7" height="10"/></svg>
      <div class="bk-bmi-l">${seg.map(([a, b, , l]) => `<span style="left:${x(a)}%;width:${x(b) - x(a)}%">${l}</span>`).join('')}</div>
      <div class="bk-bmi-n">${[18.5, o, ob].map((v) => `<span style="left:${x(v)}%">${v}</span>`).join('')}</div>`;
  }
  const kv = (rows) => `<dl class="bs-kv">${rows.filter(Boolean).map(([n, v, sub, b]) => `<div><dt>${esc(n)}</dt><dd class="num">${esc(v)}</dd>${b ? `<dd>${pill(b[0], b[1])}</dd>` : ''}${sub ? `<dd class="fine">${esc(sub)}</dd>` : ''}</div>`).join('')}</dl>`;
  function sizeTab(s, G) {
    const B = bodyOf(G), F = G.sex === 'F', p = s.profile || {}, g = G.scan ? G.scan.g : {};
    const band = B.bmi ? bmiBand(B.bmi, G.low) : null, bfb = B.best && B.best.k !== 'cun' ? bfBand(B.best.v, G.sex, G.age) : null;
    const leanBmi = B.bmi && band[0] !== 'good' && B.bmi >= 25 && bfb && bfb[0] === 'good';
    const basics = `<form data-submit="bk-basics" class="form-grid bk-basics">
        <label class="field"><span>Age</span><input name="age" type="number" min="18" max="110" step="1" value="${G.set ? esc(String(p.age || '')) : ''}" required></label>
        <label class="field"><span>Height (cm)</span><input name="h" type="number" min="100" max="230" step="0.5" value="${G.set ? esc(String(p.heightCm || '')) : ''}" required inputmode="decimal"></label>
        <label class="field"><span>Weight (kg)</span><input name="w" type="number" min="25" max="350" step="0.1" value="${G.w ? esc(f1(G.w.v)) : ''}" required inputmode="decimal"></label>
        <label class="field"><span>Reference ranges</span><select name="sex"><option value="F" ${F ? 'selected' : ''}>Female physiology</option><option value="M" ${F ? '' : 'selected'}>Male physiology</option></select></label>
        <div class="form-end"><button class="btn">Save</button></div></form><p class="fine">Saved to your profile. Body-fat formulas and cut-offs differ by physiology, so Myo asks which ranges to use.</p>`;
    return `<div class="grid g-2-1">
      ${card('Your BMI', B.bmi ? `${esc(G.w.src)}${G.w.d ? ' · ' + esc(fmt(G.w.d)) : ''}` : 'Body mass index', B.bmi ? `<div class="bk-bmi-top"><b class="num bk-big">${f1(B.bmi)}</b><small>kg/m²</small> ${pill(leanBmi ? 'good' : band[0], leanBmi ? 'Above 25, but lean' : band[1])}</div>${bmiBar(B, G)}
          ${kv([['Weight', `${f1(G.w.v)} kg`, ''], ['Height', `${f1(G.h)} cm`, G.set ? '' : 'From your scan'], ['Healthy weight for your height', `${f0(B.range[0])}–${f0(B.range[1])} kg`, `BMI 18.5 to ${G.low ? '22.9' : '24.9'}`], ['BMI Prime', f2(B.prime), `Your BMI ÷ ${G.low ? 23 : 25}; under 1.00 is in range`]])}
          ${leanBmi ? '<p class="small">Your BMI is over 25 but your measured body fat is in the healthy range: the extra weight is most likely muscle. That is what BMI can’t see.</p>' : ''}${G.low ? '<p class="fine">For your ancestry NICE uses lower action points (23 and 27.5), because health risks start at a lower BMI.</p>' : '<p class="fine">For South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean family backgrounds NICE uses 23 and 27.5. Set your ancestry in Health record › Intrinsic.</p>'}`
          : `<p class="small">Two numbers make your BMI: height and weight. Add them here; the rest of this page fills in from your scan, scale and tape.</p>${basics}`)}
      ${card('Update', 'Weigh in or correct your details', `<form data-submit="bk-weigh" class="row bk-weigh"><label class="field"><span>Today’s weight (kg)</span><input name="w" type="number" min="25" max="350" step="0.1" required inputmode="decimal"></label><label class="field"><span>Waist (cm, optional)</span><input name="waist" type="number" min="40" max="250" step="0.5" inputmode="decimal"></label><button class="btn">Save</button></form>
        <p class="fine">Weigh at the same time of day, after the toilet, before eating. Saved with your health-record vitals.</p>${B.bmi ? `<details class="bk-gaps"><summary>Age, height and reference ranges</summary>${basics}</details>` : ''}`)}
    </div>
    <div class="grid g-2">
      ${card('Body fat', B.list.length ? `${B.list.length} estimate${B.list.length > 1 ? 's' : ''}` : '', B.list.length ? `<div class="bk-bf">${pill(bfb ? bfb[0] : 'muted', bfb ? bfb[1] : 'Estimate from BMI')} <b class="num bk-big">${f1(B.best.v)}%</b><span class="fine">best estimate: ${esc(B.best.name)}</span></div>
          <table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Method</th><th scope="col" class="num">Body fat</th><th scope="col">Date</th></tr></thead><tbody>${B.list.map((x, i) => `<tr><th scope="row">${esc(x.name)}${i === 0 ? ' ' + pill('good', 'used') : ''}<span class="fine block">${esc(x.note)}</span></th><td class="num">${f1(x.v)}%</td><td>${x.d ? esc(fmt(x.d)) : '–'}</td></tr>`).join('')}</tbody></table>
          <p class="fine">Myo uses the most direct recent method: DEXA, then a smart scale, then your 3D body scan (US Navy, RFM), then BMI alone. Healthy range for your age and sex: ${GAL[G.sex].find((x) => (G.age || 35) <= x[0]).slice(1, 3).map((v, i) => (i ? v - 1 : v)).join('–')}%.</p>`
        : `<p class="small">Add a 3D body scan, a smart-scale reading or a DEXA scan, or your age with your BMI, to estimate body fat.</p><div class="row">${has('bodyscan') ? '<a class="btn sm" href="#bodyscan">3D body scan</a>' : ''}${has('bodycomp') ? '<a class="btn ghost sm" href="#bodycomp">Smart scale or DEXA</a>' : ''}</div>`)}
      ${card('Fat, lean and energy', B.best ? `From ${esc(B.best.name)}` : '', B.best && G.w ? kv([
          ['Fat mass', `${f1(B.fat)} kg`, ''], ['Lean (fat-free) mass', `${f1(B.ffm)} kg`, 'Muscle, organs, bone and water'],
          B.fmi != null ? ['Fat mass index', `${f1(B.fmi)} kg/m²`, F ? 'Kelly 2009: about 5 to 9 is typical for women' : 'Kelly 2009: about 3 to 6 is typical for men'] : null,
          B.ffmi != null ? ['Lean mass index (FFMI)', `${f1(B.ffmi)} kg/m²`, `Low under ${F ? 15 : 17} (ESPEN)`, B.leanReal ? (B.ffmi < (F ? 15 : 17) ? ['warn', 'Low'] : ['good', 'Above the low cut-off']) : null] : null,
          B.almi != null ? ['Limb muscle index (ALMI)', `${f2(B.almi)} kg/m²`, 'From DEXA', B.almi < (F ? 5.5 : 7) ? ['warn', 'Low muscle'] : ['good', 'Above the low cut-off']] : null,
          B.bmrK ? ['Resting energy (Katch-McArdle)', `${f0(B.bmrK)} kcal`, 'From your lean mass'] : null,
          B.bmrM ? ['Resting energy (Mifflin-St Jeor)', `${f0(B.bmrM)} kcal`, 'From weight, height, age and sex'] : null,
          B.tdee ? ['Daily energy use', `${f0(B.tdee)} kcal`, `Resting × ${f2(G.activity)} for your activity`] : null,
          B.bsa ? ['Body surface area', `${f2(B.bsa)} m²`, 'Mosteller'] : null
        ]) + (B.leanReal ? '' : '<p class="fine">Lean mass from a BMI-based estimate is only a guide; a measured body fat makes it yours.</p>') : '<p class="small">Needs your weight and a body-fat estimate.</p>')}
      ${card('Shape and risk', G.waist ? `Waist from ${esc(G.waist.src)}` : '', G.waist ? kv([
          ['Waist', `${f1(G.waist.v)} cm`, `Cut-offs ${waistCut(G).join(' / ')} cm`, waistBand(G.waist.v, G)],
          B.whtr ? ['Waist to height', f2(B.whtr), 'Under 0.50 (NICE)', whtrBand(B.whtr)] : null,
          B.whr ? ['Waist to hip', f2(B.whr), `WHO cut-off ${F ? '0.85' : '0.90'}`, B.whr >= (F ? 0.85 : 0.9) ? ['warn', 'Above the cut-off'] : ['good', 'Below the cut-off']] : null,
          B.bri ? ['Body roundness index', f2(B.bri), 'Lowest risk about 3.4 to 5.5', briBand(B.bri)] : null,
          B.vatR ? ['Visceral fat rating', f0(B.vatR.v), 'Your scale’s own scale'] : null,
          g.neck ? ['Neck', `${f1(g.neck)} cm`, 'From your 3D body scan'] : null
        ]) + '<p class="fine">Fat around the middle carries more risk than the same weight elsewhere, which is why waist measures add to BMI.</p>' : `<p class="small">Measure your waist to see waist-to-height, waist-to-hip and the body roundness index.</p>${has('bodyscan') ? '<a class="btn sm" href="#bodyscan">Scan or tape your waist</a>' : ''}`)}
      ${card('What BMI can and can’t tell you', '', `<ul class="bs-list"><li>BMI is weight for height. It can’t tell muscle from fat, or where the fat sits.</li><li>Waist measures and body fat fill that gap: this page puts them next to your BMI.</li><li>For older adults a BMI a little above 25 is often not a concern; muscle and strength matter more.</li><li>BMI is not for children, pregnancy, or athletes with a lot of muscle without a body-fat measure.</li></ul>`)}
    </div>`;
  }

  /* ── phone tests ── */
  const A = { ctx: null };
  const ac = () => { try { return A.ctx || (A.ctx = new (window.AudioContext || window.webkitAudioContext)()); } catch { return null; } };
  function tone(f, ms, at) { const C = ac(); if (!C) return; try { const o = C.createOscillator(), g = C.createGain(); o.frequency.value = f; g.gain.value = 0.1; o.connect(g); g.connect(C.destination); const t = at || C.currentTime; o.start(t); o.stop(t + ms / 1000); } catch { /* no sound */ } }
  const now = () => performance.now();
  const mmss = (sec) => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.floor(Math.max(0, sec) % 60)).padStart(2, '0')}`;
  async function lock() { try { if (navigator.wakeLock) BK.wl = await navigator.wakeLock.request('screen'); } catch { BK.wl = null; } }
  function unlock() { try { if (BK.wl) BK.wl.release(); } catch { /* */ } BK.wl = null; }
  function stopRun() { const R = BK.run; if (R && R.timer) clearInterval(R.timer); if (R) R.timer = 0; unlock(); }
  function startRun(t) {
    stopRun(); const C = ac(); if (C && C.state === 'suspended') C.resume();
    const F = (OS.state.profile || {}).sex === 'F', R = BK.run = { t, phase: t === 'step' ? 'step' : 'go', t0: now(), res: null, timer: 0 };
    if (t === 'step') { R.bpm = F ? 88 : 96; R.next = C ? C.currentTime + 0.15 : 0; R.beat = 0; lock(); } else tone(880, 160);
    R.timer = setInterval(() => tick(R), 50); OS.render();
  }
  function tick(R) {
    if (BK.run !== R) { clearInterval(R.timer); return; }
    const el = document.querySelector('.bk-clock'), C = A.ctx, sec = (now() - R.t0) / 1000;
    if (R.phase === 'go') { if (el) el.textContent = `${sec.toFixed(1)} s`; if (sec > 120) { stopRun(); R.phase = 'idle'; OS.render(); } return; }
    if (R.phase === 'step') {
      if (C) while (R.next < C.currentTime + 0.25) { tone(R.beat % 4 === 0 ? 1046 : 740, 55, R.next); R.next += 60 / R.bpm; R.beat++; }
      if (el) el.textContent = mmss(180 - sec);
      const cue = document.querySelector('.bk-cue'); if (cue) cue.textContent = ['Up', 'up', 'down', 'down'][Math.max(0, R.beat - 1) % 4];
      if (sec >= 180) { tone(1320, 450); R.phase = 'rest'; R.t1 = now(); OS.render(); }
      return;
    }
    if (R.phase === 'rest') { const left = 5 - (now() - R.t1) / 1000; if (el) el.textContent = `${Math.ceil(left)}`; if (left <= 0) { tone(990, 250); R.phase = 'count'; R.t2 = now(); OS.render(); } return; }
    if (R.phase === 'count') { const left = 15 - (now() - R.t2) / 1000; if (el) el.textContent = `${Math.ceil(left)} s`; if (left <= 0) { tone(1320, 600); R.phase = 'enter'; stopRun(); OS.render(); } }
  }
  const vo2Step = (hr, F) => (F ? 65.81 - 0.1847 * hr : 111.33 - 0.42 * hr);
  function timerCard(t, title, aside, how, unit) {
    const R = BK.run && BK.run.t === t ? BK.run : null, last = lastTest(OS.state, t);
    const res = R && R.phase === 'done' ? R.res : null, val = res == null ? null : t === 'walk' ? 4 / res : res;
    return card(title, aside, `<ol class="bk-how">${how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="bk-timer">${R && R.phase === 'go' ? `<b class="bk-clock num" aria-live="off">0.0 s</b><button class="btn bk-stop" data-act="bk-stop">Stop</button>`
        : res != null ? `<p class="bk-res"><b class="num">${t === 'walk' ? `${f2(val)} m/s` : `${f1(res)} s`}</b>${t === 'walk' ? ` <span class="fine">${f1(res)} s for 4 m</span>` : ''}</p><div class="row"><button class="btn" data-act="bk-save" data-t="${t}">Save</button><button class="btn ghost" data-act="bk-go" data-t="${t}">Try again</button></div>`
        : `<button class="btn bk-start" data-act="bk-go" data-t="${t}" ${BK.run && BK.run.timer ? 'disabled' : ''}>${icon('play', 14)} Start</button>`}</div>
      ${last ? `<p class="fine">Last: ${t === 'walk' ? `${f2(last.v)} m/s` : `${f1(last.v)} s`} on ${esc(fmt(last.d))}${unit ? ` · ${esc(unit)}` : ''}</p>` : ''}`);
  }
  function stepCard(G) {
    const R = BK.run && BK.run.t === 'step' ? BK.run : null, F = G.sex === 'F', last = lastTest(G.s, 'step');
    let body;
    if (!R || R.phase === 'idle') body = `<ol class="bk-how"><li>Use a sturdy step or bench about 41 cm (16 in) high: a normal stair is too low.</li><li>Myo beats time at ${F ? 22 : 24} steps a minute: up, up, down, down. Keep going for 3 minutes.</li><li>When it stops, stand still and find your pulse at the wrist or neck. Count the beats in the 15 seconds Myo times for you.</li></ol>
      <label class="bk-ok"><input type="checkbox" data-change="bk-step-ok" ${BK.stepOk ? 'checked' : ''}> I have no heart or lung condition, chest pain, dizziness or injury that makes hard stepping unsafe, and I’m not pregnant.</label>
      <button class="btn bk-start" data-act="bk-go" data-t="step" ${BK.stepOk && !(BK.run && BK.run.timer) ? '' : 'disabled'}>${icon('play', 14)} Start the 3 minutes</button><p class="fine">Stop at once if you feel unwell. Uses ${F ? 'female' : 'male'} reference equations (McArdle 1972); change Reference ranges in BMI and body.</p>`;
    else if (R.phase === 'step') body = `<div class="bk-timer"><b class="bk-clock num">3:00</b><span class="bk-cue" aria-hidden="true">Up</span><button class="btn ghost bk-stop" data-act="bk-cancel">Stop the test</button></div><p class="fine">Keep the screen on. Up, up, down, down with the beat.</p>`;
    else if (R.phase === 'rest') body = `<div class="bk-timer"><b class="bk-clock num">5</b><span>Stand still and find your pulse. Counting starts at the beep.</span></div>`;
    else if (R.phase === 'count') body = `<div class="bk-timer"><b class="bk-clock num">15 s</b><span>Count every beat until the long beep.</span></div>`;
    else body = `<form data-submit="bk-step-hr" class="row"><label class="field"><span>Beats you counted in 15 s</span><input name="n" type="number" min="15" max="55" step="1" required inputmode="numeric" autofocus></label><button class="btn">See my result</button></form>
      ${R.res ? `<p class="bk-res"><b class="num">${f1(R.res.vo2)}</b> mL/kg/min <span class="fine">recovery pulse ${R.res.hr} bpm</span></p><div class="row"><button class="btn" data-act="bk-save" data-t="step">Save</button><button class="btn ghost" data-act="bk-cancel">Discard</button></div>` : ''}`;
    return card('3-minute step test', 'Fitness: VO₂max estimate', `${body}${last ? `<p class="fine">Last: ${f1(last.v)} mL/kg/min on ${esc(fmt(last.d))}.</p>` : ''}`);
  }
  function testsTab(s, G) {
    const L = ((s.bodycheck && s.bodycheck.tests) || []).slice().sort((a, b) => String(b.at || b.d).localeCompare(String(a.at || a.d))).slice(0, 12);
    const phone = [['stream', 'Pulse from your fingertip', 'Live sensors: camera and torch'], ['face', 'Pulse from your face', 'Face and voice: front camera'], ['stream', 'Breathing rate', 'Live sensors: phone on your belly'], ['function', 'Balance and reaction time', 'Human function'], ['senses', 'Vision and hearing checks', 'Senses'], ['mind', 'Well-being and mood', 'Mind: WHO-5, PHQ-9, GAD-7'], ['bodyscan', 'Your body shape', '3D body scan: two photos']].filter((x) => has(x[0]));
    return `<div class="grid g-2">
      ${timerCard('sts', 'Five-times sit-to-stand', 'Leg strength · 1 minute', ['Sit on a firm chair without arms, back against it, arms crossed on your chest.', 'Tap Start and stand up fully, then sit down. Do it 5 times as fast as you safely can.', 'Tap Stop as you sit down the fifth time.'], '15 s or faster is the EWGSOP2 cut-off')}
      ${timerCard('walk', '4-metre walk', 'Walking speed · 1 minute', ['Mark 4 metres on a flat floor, with a metre or two to get going before the start.', 'Walk at your usual pace. Tap Start as your front foot crosses the start line.', 'Tap Stop as it crosses the 4-metre line.'], 'the EWGSOP2 cut-off is 0.8 m/s')}
      ${stepCard(G)}
      ${card('Readings from a device', 'Cuff, oximeter, thermometer, scale, tape, grip meter', `<form data-submit="bk-read" class="form-grid">
          <label class="field"><span>Date</span><input name="d" type="date" max="${dayKey()}" value="${dayKey()}"></label>
          <label class="field"><span>Blood pressure, top (mmHg)</span><input name="sbp" type="number" min="60" max="300" inputmode="numeric"></label><label class="field"><span>Blood pressure, bottom (mmHg)</span><input name="dbp" type="number" min="30" max="200" inputmode="numeric"></label>
          <label class="field"><span>Resting pulse (bpm)</span><input name="hr" type="number" min="20" max="250" inputmode="numeric"></label><label class="field"><span>Oxygen saturation (%)</span><input name="spo2" type="number" min="50" max="100" inputmode="numeric"></label>
          <label class="field"><span>Breaths a minute</span><input name="rr" type="number" min="4" max="60" inputmode="numeric"></label><label class="field"><span>Temperature (°C)</span><input name="temp" type="number" min="30" max="45" step="0.1" inputmode="decimal"></label>
          <label class="field"><span>Grip, best hand (kg)</span><input name="grip" type="number" min="2" max="120" step="0.5" inputmode="decimal"></label>
          <div class="form-end"><button class="btn">Save readings</button></div></form>
        <p class="fine">Blood pressure: sit for 5 minutes, back supported, arm at heart level; take two readings a minute apart and enter the second. Bluetooth cuffs, oximeters and thermometers also connect in ${has('connect') ? '<a href="#connect">Connect</a>' : 'Connect'}.</p>`)}
      ${card('More checks with just your phone', '', `<ul class="bk-phone">${phone.map(([r, n, sub]) => `<li><a href="#${r}"><b>${esc(n)}</b><span class="fine">${esc(sub)}</span></a></li>`).join('')}</ul>`)}
      ${card('Your results', L.length ? `${L.length} recent` : '', L.length ? `<table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Test</th><th scope="col" class="num">Result</th><th scope="col"><span class="sr">Delete</span></th></tr></thead><tbody>${L.map((x) => `<tr><td>${esc(fmt(x.d))}</td><td>${esc((TEST[x.t] || [x.t])[0])}</td><td class="num">${x.t === 'walk' ? f2(x.v) : f1(x.v)} ${esc((TEST[x.t] || [, ''])[1])}</td><td><button class="icon-btn" data-act="bk-del" data-id="${esc(x.id)}" aria-label="Delete this result">${icon('x', 14)}</button></td></tr>`).join('')}</tbody></table>` : '<p class="small">Your saved test results appear here.</p>')}
    </div>`;
  }

  /* ── every input ── */
  const INPUTS = [
    ['Your phone', [
      ['3D body scan from two photos', 'Girths, waist, shoulder width, body-fat estimates', 'bodyscan', (G) => G.scan],
      ['Pulse from the camera', 'Resting pulse, pulse variability, perfusion', 'stream', (G) => G.rhr && G.rhr.go === 'stream'],
      ['Face scan', 'Pulse from the face, blink rate', 'face', (G) => G.rhr && G.rhr.go === 'face'],
      ['Breathing with the motion sensors', 'Breaths a minute', 'stream', (G) => G.rr && G.rr.go === 'stream'],
      ['Sit-to-stand, walk and step tests', 'Leg strength, walking speed, VO₂max', 'bodycheck', (G) => G.sts || G.walk || G.stepT],
      ['Balance, reaction and memory tests', 'Single-leg balance, reaction time, digit span', 'function', (G) => G.bal],
      ['Vision and hearing checks', 'Amsler grid, tone check', 'senses', null],
      ['Mood and well-being questionnaires', 'WHO-5, PHQ-9, GAD-7', 'mind', (G) => G.who5 || G.phq9 || G.gad7],
      ['Daily check-in', 'Mood, energy, stress, focus', 'function', (G) => G.energy],
      ['Sleep diary', 'Sleep, naps, caffeine and alcohol timing', 'sleep', null],
      ['Food log and barcode scanner', 'Energy, protein, ultra-processed food', 'food', null]
    ]],
    ['A home device', [
      ['Smart scale', 'Weight, body fat, muscle, water', 'bodycomp', (G) => G.bia],
      ['Blood pressure cuff', 'Blood pressure, pulse', 'connect', (G) => G.bp],
      ['Pulse oximeter', 'Oxygen saturation', 'connect', (G) => G.spo2],
      ['Thermometer', 'Temperature', 'connect', (G) => G.temp],
      ['Heart-rate strap', 'Heart rate, beat-to-beat variability', 'stream', null],
      ['Grip meter (dynamometer)', 'Grip strength', 'bodycheck', (G) => G.grip],
      ['Tape measure', 'Waist, hips, neck, limbs', 'bodyscan', (G) => G.waist],
      ['3D scanning app or body scanner', 'Your full shape (OBJ, PLY, STL)', 'bodyscan', (G) => G.scan && G.scan.src === 'mesh'],
      ['Pocket Doppler', 'Blood flow in an artery or vein', 'flow', null]
    ]],
    ['A wearable', [
      ['Ring, strap or watch', 'HRV, resting pulse, sleep, readiness, steps', 'wearables', (G) => G.hrv || G.sleepH],
      ['Apple Health or Health Connect', 'Steps, sleep, heart rate, weight (Myo phone app)', 'connect', null],
      ['Watch VO₂max', 'Cardio fitness estimate', 'longevity', (G) => G.vo2 && G.vo2.go === 'longevity']
    ]],
    ['A clinic or lab', [
      ['Blood tests', 'Glucose, HbA1c, lipids, CRP, kidney, liver, blood count, hormones', 'record', (G) => Object.values(G.labs).some(Boolean)],
      ['DEXA scan', 'Body fat, lean mass, bone density, visceral fat', 'bodycomp', (G) => G.dexa],
      ['Lab VO₂max test', 'Measured cardio fitness', 'longevity', (G) => G.vo2 && /^Measured/.test(G.vo2.src)],
      ['Medical imaging', 'CT, MRI, DEXA and X-ray files', 'imaging', null],
      ['Ultrasound', 'Live images from a USB probe or capture', 'ultrasound', null]
    ]]
  ];
  function inputsTab(G) {
    const rows = INPUTS.map(([g, L]) => [g, L.filter((x) => has(x[2]) || x[2] === 'bodycheck')]), total = rows.reduce((a, [, L]) => a + L.length, 0);
    const got = rows.reduce((a, [, L]) => a + L.filter((x) => x[3] && x[3](G)).length, 0);
    return `${card('Everything Myo can read about your body', `${total} inputs · ${got} with data`, `<p class="small">The more of these you add, the fuller your check. Start with what you already own: most people can cover half of the check with just a phone, a tape and a chair.</p>`)}
      <div class="grid g-2">${rows.map(([g, L]) => card(esc(g), `${L.length}`, `<ul class="bk-inputs">${L.map(([n, what, r, fn]) => { const ok = fn ? !!fn(G) : null; return `<li><span class="bk-in-n">${r === 'bodycheck' ? `<button class="linklike" data-act="bk-tab" data-t="tests">${esc(n)}</button>` : `<a href="#${r}">${esc(n)}</a>`}<span class="fine">${esc(what)}</span></span>${ok ? pill('good', 'Have data') : ok === false ? pill('muted', 'Not yet') : ''}</li>`; }).join('')}</ul>`)).join('')}</div>`;
  }

  /* ── how it works ── */
  const SRC = [
    ['WHO. Obesity: preventing and managing the global epidemic (TRS 894), 2000.', 'https://iris.who.int/search?query=Obesity%20preventing%20and%20managing%20the%20global%20epidemic'],
    ['WHO expert consultation. Appropriate body-mass index for Asian populations. Lancet 2004.', 'appropriate body-mass index for Asian populations and its implications for policy and intervention strategies'],
    ['NICE. Overweight and obesity management (waist-to-height ratio; lower BMI thresholds by ethnicity).', 'https://www.nice.org.uk/search?q=overweight+and+obesity+management'],
    ['WHO. Waist circumference and waist-hip ratio: report of a WHO expert consultation, 2008.', 'https://iris.who.int/search?query=Waist%20circumference%20and%20waist-hip%20ratio'],
    ['Thomas DM et al. Relationships between body roundness with body fat and visceral adipose tissue. Obesity 2013.', 'Relationships between body roundness with body fat and visceral adipose tissue emerging from a new geometrical model'],
    ['Zhang X et al. Body roundness index and all-cause mortality among US adults. JAMA Netw Open 2024.', 'Body Roundness Index and All-Cause Mortality Among US Adults'],
    ['Gallagher D et al. Healthy percentage body fat ranges. Am J Clin Nutr 2000.', 'Healthy percentage body fat ranges: an approach for developing guidelines based on body mass index'],
    ['Gómez-Ambrosi J et al. Clinical usefulness of a new equation for estimating body fat (CUN-BAE). Diabetes Care 2012.', 'Clinical usefulness of a new equation for estimating body fat'],
    ['Hodgdon JA, Beckett MB. Prediction of percent body fat for US Navy men and women, 1984.', 'Hodgdon Beckett prediction of percent body fat US Navy'],
    ['Woolcott OO, Bergman RN. Relative fat mass (RFM) as a new estimator of whole-body fat percentage. Sci Rep 2018.', 'Relative fat mass (RFM) as a new estimator of whole-body fat percentage'],
    ['Mifflin MD et al. A new predictive equation for resting energy expenditure. Am J Clin Nutr 1990.', 'A new predictive equation for resting energy expenditure in healthy individuals'],
    ['Mosteller RD. Simplified calculation of body-surface area. N Engl J Med 1987.', 'Simplified calculation of body-surface area'],
    ['Kelly TL et al. Dual energy X-ray absorptiometry body composition reference values from NHANES. PLoS One 2009.', 'Dual energy X-Ray absorptiometry body composition reference values from NHANES'],
    ['Cederholm T et al. Diagnostic criteria for malnutrition: an ESPEN consensus statement. Clin Nutr 2015.', 'Diagnostic criteria for malnutrition - An ESPEN Consensus Statement'],
    ['Cruz-Jentoft AJ et al. Sarcopenia: revised European consensus (EWGSOP2). Age Ageing 2019.', 'Sarcopenia: revised European consensus on definition and diagnosis'],
    ['Whelton PK et al. 2017 ACC/AHA high blood pressure guideline. Hypertension 2018.', '2017 ACC/AHA/AAPA/ABC/ACPM/AGS/APhA/ASH/ASPC/NMA/PCNA Guideline for the Prevention, Detection, Evaluation, and Management of High Blood Pressure in Adults'],
    ['American Diabetes Association. Diagnosis and classification of diabetes: Standards of Care.', 'American Diabetes Association Standards of Care Diagnosis and Classification of Diabetes'],
    ['Alberti KG et al. Harmonizing the metabolic syndrome. Circulation 2009.', 'Harmonizing the metabolic syndrome: a joint interim statement'],
    ['Matthews DR et al. Homeostasis model assessment (HOMA). Diabetologia 1985.', 'Homeostasis model assessment: insulin resistance and beta-cell function from fasting plasma glucose and insulin concentrations in man'],
    ['Pearson TA et al. Markers of inflammation and cardiovascular disease (AHA/CDC). Circulation 2003.', 'Markers of inflammation and cardiovascular disease: application to clinical and public health practice'],
    ['McArdle WD et al. Reliability and interrelationships between maximal oxygen intake, physical work capacity and step-test scores in college women. Med Sci Sports 1972.', 'McArdle reliability step-test scores college women 1972'],
    ['Araujo CG et al. Successful 10-second one-legged stance performance predicts survival. Br J Sports Med 2022.', 'Successful 10-second one-legged stance performance predicts survival in middle-aged and older individuals'],
    ['Paluch AE et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. Lancet Public Health 2022.', 'Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts'],
    ['Topp CW et al. The WHO-5 Well-Being Index: a systematic review. Psychother Psychosom 2015.', 'The WHO-5 Well-Being Index: a systematic review of the literature'],
    ['Sjoding MW et al. Racial bias in pulse oximetry measurement. N Engl J Med 2020.', 'Racial Bias in Pulse Oximetry Measurement'],
    ['Watson NF et al. Recommended amount of sleep for a healthy adult (AASM/SRS). Sleep 2015.', 'Recommended Amount of Sleep for a Healthy Adult: A Joint Consensus Statement']
  ];
  const link = (x) => (/^https:/.test(x[1]) ? x[1] : `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(x[1])}`);
  function how() {
    return `<div class="grid g-2">${card('How the check works', '', `<ul class="bs-how">
        <li><b>One place for every reading.</b> Myo reads what you have already given it: your profile, 3D body scan, smart scale and DEXA, health-record vitals and labs, wearables, Live sensors, face scans, Longevity, Human function and Mind. It saves only the results of the tests on this page.</li>
        <li><b>Newest first.</b> Each reading is the most recent one, with its source and date. Readings over a year old are marked.</li>
        <li><b>Screening cut-offs.</b> Each reading is set against a published cut-off: Healthy, Watch, or Discuss with a clinician. A part of the body takes its worst reading. These are screening levels for adults, not a diagnosis, and one reading is never the whole story.</li>
        <li><b>BMI.</b> Weight ÷ height². WHO classes 18.5, 25, 30, 35 and 40; for South Asian, Chinese, other Asian, Middle Eastern, Black African or African-Caribbean backgrounds NICE uses 23 and 27.5, set from your ancestry in the health record.</li>
        <li><b>Body fat.</b> DEXA (within 6 months), then a smart scale (within 4 months), then the US Navy formula from your scan’s neck, waist and hips, then relative fat mass from waist and height, then CUN-BAE from BMI, age and sex. Ranges by age and sex from Gallagher 2000.</li>
        <li><b>Lean and energy.</b> Fat-free mass = weight − fat; FFMI and FMI divide by height². Resting energy: Katch-McArdle 370 + 21.6 × lean mass, or Mifflin-St Jeor; daily use multiplies by your activity level. Body surface area: Mosteller.</li>
        <li><b>Shape.</b> Waist cut-offs 94/102 cm (men; 90 for Asian men) and 80/88 cm (women); waist-to-height under 0.5; waist-to-hip 0.90/0.85; body roundness index 364.2 − 365.5 × √(1 − (waist ÷ 2π)² ÷ (½ height)²).</li>
        <li><b>Strength and movement.</b> EWGSOP2: grip under 27/16 kg, sit-to-stand over 15 s, walking 0.8 m/s or slower, limb muscle index under 7.0/5.5 kg/m². Lean mass index under 17/15 kg/m² (ESPEN).</li>
        <li><b>Step test.</b> Queens College: 3 minutes at 24 (male) or 22 (female) steps a minute on a 41 cm step, then the pulse from 5 to 20 seconds after: VO₂max = 111.33 − 0.42 × pulse (male) or 65.81 − 0.1847 × pulse (female). Within about 10% of a lab test on average, and less accurate for people on heart-rate-lowering medicines.</li>
        <li><b>Blood.</b> ADA glucose and HbA1c ranges; HOMA-IR; the 2009 harmonized metabolic syndrome criteria (3 of 5); AHA/CDC hs-CRP bands; KDIGO eGFR; other markers on Myo’s normal ranges.</li>
        <li><b>Not a diagnosis.</b> Nothing here diagnoses a condition or suggests, starts or changes a medicine. Take anything marked “discuss” to a clinician, and anything urgent to urgent care.</li></ul>`)}
      ${card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map((x) => `<li><a href="${esc(link(x))}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}</div>`;
  }

  OS.register('bodycheck', {
    title: 'Full body check', icon: 'target',
    render(s) {
      ensure(s); const G = gather(s);
      const body = { check: () => checkTab(s, G), size: () => sizeTab(s, G), tests: () => testsTab(s, G), inputs: () => inputsTab(G), how }[BK.tab] || (() => checkTab(s, G));
      return `${OS.ui.head('BMI, body and every input', 'Full body check', 'Your BMI and measured shape read together with your vital signs, fitness, strength, blood tests, sleep and mind: each against a published cut-off, with what to measure next.')}
        <div class="seg kt-tabs" role="group" aria-label="Full body check">${TABS.map(([k, l]) => `<button class="${BK.tab === k ? 'on' : ''}" data-act="bk-tab" data-t="${k}" aria-pressed="${BK.tab === k}">${l}</button>`).join('')}</div>
        ${body()}`;
    },
    mount() {
      if (BK.run && BK.run.timer) { const el = document.querySelector('.bk-clock'); if (el) tick(BK.run); }
      return () => { if (location.hash !== '#bodycheck') { stopRun(); BK.run = null; } };
    }
  });

  /* ── actions ── */
  OS.act('bk-tab', (el) => { BK.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.act('bk-jump', (el) => { const t = document.getElementById(`bk-${el.dataset.k}`); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  OS.act('bk-go', (el) => startRun(el.dataset.t));
  OS.act('bk-stop', () => { const R = BK.run; if (!R) return; R.res = (now() - R.t0) / 1000; stopRun(); tone(1320, 200); R.phase = R.res < 1 ? 'idle' : 'done'; OS.render(); });
  OS.act('bk-cancel', () => { stopRun(); BK.run = null; OS.render(); });
  OS.change('bk-step-ok', (el) => { BK.stepOk = !!el.checked; OS.render(); });
  OS.act('bk-step-hr', (f) => {
    const R = BK.run, n = +f.elements.n.value; if (!R || !(n >= 15 && n <= 55)) return;
    const hr = n * 4, F = (OS.state.profile || {}).sex === 'F', v = vo2Step(hr, F);
    R.res = { hr, vo2: clamp(v, 10, 90) }; OS.render();
  });
  OS.act('bk-save', (el) => {
    const R = BK.run, t = el.dataset.t; if (!R || R.t !== t || R.res == null) return;
    const v = t === 'step' ? Math.round(R.res.vo2 * 10) / 10 : t === 'walk' ? Math.round((4 / R.res) * 100) / 100 : Math.round(R.res * 10) / 10;
    const extra = t === 'step' ? { hr: R.res.hr } : { s: Math.round(R.res * 10) / 10 };
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t, v, d: dayKey(), at: new Date().toISOString(), ...extra }); ensure(s).tests = s.bodycheck.tests.slice(-300); }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', TEST[t][0], `${t === 'walk' ? v.toFixed(2) : v} ${TEST[t][1]}`, { route: 'bodycheck' });
    BK.run = null; OS.toast(`${TEST[t][0]} saved.`); OS.render();
  });
  OS.act('bk-del', (el) => { OS.update((s) => { const B = ensure(s); B.tests = B.tests.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Result deleted.'); });
  OS.act('bk-basics', (f) => {
    const E = f.elements, age = num(E.age.value), h = num(E.h.value), w = num(E.w.value), sex = E.sex.value === 'F' ? 'F' : 'M';
    if (!age || !h || !w || age < 18 || age > 110 || h < 100 || h > 230 || w < 25 || w > 350) { OS.toast('Check the numbers: age 18 to 110, height 100 to 230 cm, weight 25 to 350 kg.'); return; }
    OS.update((s) => { Object.assign(s.profile, { age: Math.round(age), heightCm: h, weightKg: w, sex }); delete s.profile.unset; }, { keepSample: true });
    OS.toast('Saved to your profile.');
  });
  OS.act('bk-weigh', (f) => {
    const E = f.elements, w = num(E.w.value), waist = num(E.waist.value);
    if (!w || w < 25 || w > 350) { OS.toast('Type a weight between 25 and 350 kg.'); return; }
    const v = { d: dayKey(), sbp: null, dbp: null, hr: null, temp: null, spo2: null, rr: null, waist: waist && waist >= 40 && waist <= 250 ? waist : null, w };
    OS.update((s) => { if (OS.record && OS.record.addVital) OS.record.addVital(s, v); else s.profile.weightKg = w; }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', 'Weigh-in', `${w} kg${v.waist ? ` · waist ${v.waist} cm` : ''}`, { route: 'bodycheck' });
    OS.toast('Weight saved.');
  });
  OS.act('bk-read', (f) => {
    const E = f.elements, n = (k, lo, hi) => { const x = num(E[k].value); return x != null && x >= lo && x <= hi ? x : null; };
    const v = { d: E.d.value || dayKey(), sbp: n('sbp', 60, 300), dbp: n('dbp', 30, 200), hr: n('hr', 20, 250), temp: n('temp', 30, 45), spo2: n('spo2', 50, 100), rr: n('rr', 4, 60), waist: null, w: null }, grip = n('grip', 2, 120);
    const anyV = ['sbp', 'dbp', 'hr', 'temp', 'spo2', 'rr'].some((k) => v[k] != null);
    if (!anyV && grip == null) { OS.toast('Type at least one reading.'); return; }
    OS.update((s) => {
      if (anyV && OS.record && OS.record.addVital) OS.record.addVital(s, v);
      if (grip != null) { ensure(s).tests.push({ id: uid(), t: 'grip', v: grip, d: v.d, at: new Date().toISOString() }); if (OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).grip = grip; }
    }, { keepSample: true });
    if (OS.logEvent) OS.logEvent('body', 'Readings', [v.sbp && `BP ${v.sbp}/${v.dbp || '–'}`, v.hr && `pulse ${v.hr}`, v.spo2 && `SpO₂ ${v.spo2}%`, v.temp && `${v.temp} °C`, v.rr && `${v.rr} breaths/min`, grip != null && `grip ${grip} kg`].filter(Boolean).join(' · '), { route: 'bodycheck' });
    const fl = OS.record && OS.record.flags ? OS.record.flags(OS.state) : [];
    OS.toast(fl.length ? `${fl[0].name} needs urgent assessment.` : 'Readings saved.');
    f.reset();
  });

  OS.bodycheck = {
    gather, body: bodyOf, domains, msOf, vo2Step, bmiBand, bfBand, state: BK, TEST,
    // read-only views for the engines (Aging, Optimize, the learning model, Myo AI): the newest phone result of each
    // test, and one test's dated results, oldest first
    latest(s) { return Object.fromEntries(Object.keys(TEST).map((t) => { const x = lastTest(s, t); return [t, x ? { v: +x.v, d: x.d, name: TEST[t][0], unit: TEST[t][1] } : null]; })); },
    series: (s, t) => tests(s, t).map((x) => ({ d: x.d, v: +x.v })),
    status(s) {
      const G = gather(s), B = bodyOf(G), D = domains(G).out.flatMap((x) => x.items).filter((x) => !x.miss), watch = D.filter((x) => x.st === 'warn' || x.st === 'bad').length;
      return B.bmi ? [`BMI ${f1(B.bmi)} · ${watch ? `${watch} to watch` : 'nothing flagged'}`, watch ? 'warn' : 'good'] : ['Add height and weight for your BMI', 'muted'];
    }
  };
})();
