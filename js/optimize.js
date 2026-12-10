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
