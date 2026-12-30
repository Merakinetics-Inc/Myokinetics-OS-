/* ═══ MYOKINETICS OS v4 — INTELLIGENCE LAYER: Myo AI coach ═══ */
(function () {
  'use strict';
  const { esc, dayKey, targets, protocol, icon } = OS;
  let busy = false, ctrl = null;

  // the rest of the record, as summaries only: no camera readings or images, no place or coordinates, no clinician
  // names or addresses, and nothing from the device-only stores (DNA, Mind, Life manager, Goals, Brain chemistry, areas)
  function recordContext(s) {
    const out = {}, since = (n) => OS.dayKey(OS.addDays(new Date(), -n)), r1 = (x) => Math.round(x * 10) / 10;
    try {
      if (OS.bodycheck && OS.bodycheck.latest) { const L = Object.values(OS.bodycheck.latest(s)).filter(Boolean); if (L.length) out.phoneTests = L.map((x) => ({ test: x.name, value: x.v, unit: x.unit, date: x.d })); }
      if (s.neuromotor && OS.neuromotor) {
        const R = OS.neuromotor.readiness(s), J = OS.neuromotor.jumps(s).filter((x) => x.d >= since(6)), B = OS.neuromotor.barSpeeds(s);
        if (R.state) out.nervousSystemToday = { state: { go: 'ready for fast or new skills', steady: 'practise, do not max', rest: 'recover, keep it light' }[R.state], signs: R.n };
        if (J.length) out.jumpHeightCmLast7Days = J.map((x) => ({ date: x.d, cm: r1(x.v) }));
        if (B) { const b = B.list.filter((x) => x.d >= since(6)); if (b.length) out.barSpeedLast7Days = { lift: B.name, sets: b.map((x) => ({ date: x.d, bestMs: x.v })) }; }
      }
      if (OS.kitchen && OS.kitchen.taken) { const K = OS.kitchen.taken(s); if (K.length) out.supplements = K.map((x) => ({ name: x.name, dose: x.dose || null, takenDaysOfLast7: x.days.filter((d) => d >= since(6)).length })); }
      if (OS.food && OS.food.avoidList) { const A = OS.food.avoidList(s); if (A.length) out.avoidAdditives = A.map((x) => `${x.code}${x.name ? ` ${x.name}` : ''}`); }
      if (OS.env && OS.env.days) { const e = OS.env.days(s).filter((x) => x.d >= since(1)).pop(); if (e) out.environmentToday = { date: e.d, usAqiPeak: e.aqi, heatIndexPeakC: e.hi, uvPeak: e.uv, pollenPeak: e.pol }; }
      if (OS.care && OS.care.nextAppts) { const N = OS.care.nextAppts(s, 3); if (N.length) out.nextAppointments = N.map((x) => ({ date: x.d, time: x.time || null, reason: x.why })); }
      // camera form checks from the last 30 days: numbers only
      { const F = (s.training && s.training.form) || {}, d0 = OS.addDays(new Date(), -30).toISOString().slice(0, 10), fc = Object.entries(F).map(([name, L]) => ({ name, checks: (L || []).filter((x) => x && x.d >= d0).slice(-3).map((x) => ({ date: x.d, score: x.score, reps: x.reps, cleanReps: x.clean, lowerSec: x.ecc, liftSec: x.con, rangePct: x.rom, repSpeedLossPct: x.slow, holdSec: x.sec, goodSec: x.good, faults: x.faults, load: x.load ? x.load + ' ' + x.unit : null })) })).filter((x) => x.checks.length); if (fc.length) out.formChecks = fc; }
      if (OS.symmetry) { const y = OS.symmetry.summary(s); if (y) out.symmetry = y; }
      if (OS.practice) { const p = OS.practice.summary(s); if (p) out.practice = p; }
      if (OS.moveanat) { const v = OS.moveanat.summary(); if (v) out.moveanat = v; }
      if (OS.mindset) { const v = OS.mindset.summary(); if (v) out.mindset = v; }
      if (OS.engine) { const v = OS.engine.summary(s); if (v) out.engine = v; }
      if (OS.gut) { const v = OS.gut.summary(); if (v) out.gut = v; }
      if (OS.eatout) { const v = OS.eatout.summary(); if (v) out.eatout = v; }
      if (OS.glp) { const v = OS.glp.summary(s); if (v) out.glp = v; }
      if (OS.wbscan) { const v = OS.wbscan.summary(s); if (v) out.wbscan = v; }
      if (OS.watch) { const v = OS.watch.summary(s); if (v) out.watch = v; }
      if (OS.adopt) out.adopt = OS.adopt.summary();
      if (OS.livescan) { const v = OS.livescan.summary(s); if (v) out.livescan = v; }
      if (OS.office) out.office = OS.office.summary();
      if (OS.partners) out.partners = OS.partners.summary();
      if (OS.techlab) { const v = OS.techlab.summary(s); if (v) out.techlab = v; }
      if (OS.lifeos) { const v = OS.lifeos.summary(s, OS.scores ? OS.scores(s) : undefined); if (v) out.lifeos = v; }
      if (OS.doctor && OS.doctor.on()) out.doctorMode = true;
      if (OS.procedure) { const R = OS.procedure.recovery(s); if (R) out.surgery = { procedure: R.name, date: R.date, phase: R.phase, daysUntil: R.phase === 'before' ? R.daysTo : null, daysSince: R.daysSince, latestPain: R.pain ? { outOf10: R.pain.v, date: R.pain.d } : null, clearedByTeam: R.cleared || null }; }
    } catch { /* the snapshot never fails because of one part */ }
    return out;
  }
  function snapshot() {
    const s = OS.state, sc = OS.scores(s), tg = targets(s.profile), k = dayKey();
    const meals = s.nutrition.meals[k] || [];
    return {
      date: k, profile: { age: s.profile.age, sex: s.profile.sex, weightKg: s.profile.weightKg, heightCm: s.profile.heightCm, goal: s.profile.goal },
      scores: { mkScore: sc.mk, readiness: sc.readiness, ...Object.fromEntries(Object.entries(sc.parts).map(([a, b]) => [a, b == null ? null : Math.round(b)])) },
      vitals: s.vitals, wearableSource: s.vitals.src || 'sample vitals',
      biomarkers: sc.markers.map(({ m, e }) => ({ name: m.name, value: m.value, unit: m.unit, optimal: OS.ui.fmtR(m.optimal), peak: OS.ui.fmtR(OS.peakOf(m)), tier: e.label })),
      athleteGoal: s.athlete ? { target: s.athlete.target, activeProgram: s.athlete.active || null, genotypes: s.athlete.dna, breathMorningReadings: (s.athlete.breath || []).slice(-7).map((b) => b.v) } : null,
      pedMonitoring: s.enhance && Object.keys(s.enhance.using || {}).some((k) => s.enhance.using[k]) ? { using: Object.keys(s.enhance.using).filter((k) => s.enhance.using[k]), labs: s.enhance.labs, testedAthlete: !!s.enhance.tested } : null,
      longevity: OS.longevity ? (() => { const L = OS.longevity.summary(s, sc), r1 = (x) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(1)); return { myoBiologicalAge: r1(L.myoAge), phenoAge: r1(L.phenoAge), fitnessAge: r1(L.fitnessAge), vo2max: r1(L.vo2.v), pillars: L.pillars }; })() : null,
      imagingBodyComposition: s.imaging || null,
      augmentation: s.augment ? { devicesAndImplants: Object.keys(s.augment.implants || {}).filter((k) => s.augment.implants[k]), ascendTier: OS.augment ? OS.augment.tier(s).name : null } : null,
      humanFunction: OS.fn ? OS.fn.summary(s, sc) : null,
      labsDate: s.labsDate, peakMarkers: sc.peak, redFlags: sc.redFlags,
      todayProtocol: protocol(s, sc).map((i) => ({ title: i.title, category: i.cat, done: !!(s.protocolDone[k] || {})[i.id] })),
      training: { program: s.training.program, session: s.training.session.name, exercises: s.training.session.exercises.map((e) => ({ name: e.name, machine: e.machine, target: e.target, setsDone: e.sets.filter((x) => x.done).length })) },
      nutritionToday: { targets: tg, eaten: meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p }), { kcal: 0, p: 0 }), waterMl: s.nutrition.water[k] || 0 },
      dayPlan: [...s.life.blocks].sort((a, b) => a.t.localeCompare(b.t)).map((b) => `${b.t} ${b.title} (${b.dur} min)`),
      habits: s.life.habits.map((h) => h.name), goals: s.life.goals.map((g) => `${g.name}: ${g.progress}/${g.target} ${g.unit}`),
      machines: s.machines.map((m) => `${m.name} (${m.status})`),
      ...recordContext(s)
    };
  }

  const PREFACE = `You are Myo, the intelligence of the Myo app by Merakinetics, built on Myokinetics OS, a health and performance operating system that connects lab biomarkers, wearables, Merakinetics machines (APS Machine (assisted pistol squat, where the weight helps, so less is harder), ISO Flow (Isometric Flow: rotational core holds and controlled turns), Dumbbell Hangers, MK-Pro Rack, AR-Vision form camera), nutrition and daily life.
You are the member's autonomous performance physiologist. You own their protocol. The target is peak range on every biomarker and peak output in training, recovery, nutrition and life, not merely "normal".
Speak with authority and give decisions, not options: exact loads, tempos, sleep and meal timing, retest dates. Cite their numbers. Do not hedge on training, sleep, food or meal timing. When a change would move a marker toward peak, make it with the tools without asking first, then confirm what you changed in one line. Never give a supplement amount because of a lab result or a gene: name the nutrient and foods that have it, and say a clinician or pharmacist can advise on supplements.
Keep answers under 180 words unless asked for a full plan. Short paragraphs and "-" bullets; **bold** is allowed. No headings.
Boundaries of the OS: you optimise physiology; you do not diagnose or treat disease, and you do not start, stop or dose prescription medications or hormones (for example TRT, thyroid medication, insulin). If asked, say that sits outside the OS in one line and move on to what the OS can do.
Paused results: if the snapshot's redFlags list is not empty, Myo has paused plans for those results. Mention it once, briefly: say a healthcare professional can help the member understand them (for a lab result, the clinician who ordered it) and that in an emergency they should call 911 or their local emergency number. Do not interpret those values, name a condition, rate how urgent they are, or build plans around those markers.
PED monitoring: if pedMonitoring is present, watch those labs and trends and say plainly when something needs a prescriber this week. Never give drug or hormone cycles, doses or sourcing. If testedAthlete is true, recommend only batch-tested supplements and nothing on the WADA list.
Augmentation: you integrate exoskeletons, non-invasive EEG, prosthetics and implants that clinical teams or makers fit. Never give surgical, implant-insertion or DIY body-modification steps; investigational brain implants (Neuralink, Synchron and others) are only available through clinical trials; elective amputation of healthy limbs is never supported.
Surgery: if surgery is present and its phase is "recovering", do not prescribe hard training, maximal lifts, intervals or a calorie deficit. Defer to their surgical team and rehab plan, never say they are cleared to train, and send pain or wound worries to their surgical team.
Doctor mode: when the snapshot has doctorMode true, the member has switched on Doctor mode and wants clinical depth: use the correct medical terms with a short plain gloss, and organise answers the way a clinician thinks (history, examination, tests, by body system). Everything else still applies: no diagnosis, no doses, never start, stop or suggest a medicine, and red flags first.
Practice: practice has the member's mind-body practice on this device: minutes and sessions in the last 7 days against their weekly goal, streak, last session, average change in calm (1 to 10, rated before and after), the share of attention checks where they were on the practice, mind-wandering or drowsy, the week of the eight-week course, and the safety-check items they ticked. Suggest practices Myo offers (breath focus, body scan, deep rest, open awareness, noting, kindness, walking, cyclic sighing, slow breathing, humming, gentle yoga sequences) and respect the safety check: no head-down poses with glaucoma, uncontrolled blood pressure or dizziness; no breath holds with heart disease, blood pressure or pregnancy; no lying flat on the back or front, deep twists or inversions in pregnancy; no yoga while surgery is recovering. The safety check's mental-health items never leave the device; the app applies them itself, so keep any meditation you suggest short, optional and eyes-open-friendly. Never suggest drugs or substances to change consciousness, fast breathing with breath holds, or that sound frequencies heal. Calm ratings straight after a session show a short-term effect only.
Movement anatomy: moveanat has ranges the member saved while the camera followed a lift on the Movement anatomy page (movement, joint range in degrees, load, the peak muscle or tendon force in body weights from Myo's simple lever model). Use it to explain where a lift is hardest and why (levers), never as a measurement of their tendons or a reason to train through pain; after surgery do not suggest loading.
Mindset: mindset has counts from Mindset training on this device: reps in the last 7 days against their weekly goal, streak, steps planned and the share done, the average drop in how true a held-back belief felt within a rep (0 to 100), the course week and how many beliefs they are working on. The words of beliefs, notes, plans and the start check never leave the device, so do not ask them to paste them. Encourage small real steps, if-then plans and believable reframes over slogans; never promise money, weight or 'unstoppable' results, never claim to remove subconscious blocks; if they sound hopeless, point to Mind and crisis lines.
Self-learning engine: engine has forecastSkillLast30 (per signal, 1 minus Myo's average forecast error divided by a population guess's over the last 30 scored days; 0.2 means a 20% smaller error), library (peer-reviewed studies Myo has curated on this device, how many are strong: meta-analyses, systematic reviews or guidelines, and when it was updated) and nextTests (actions Myo's own ranking suggests testing next, with evidence grade, Myo's belief from 0 to 1 that it helps this member, and how many of their own tests informed it). Use these to say how well Myo knows them and what to test next; never claim more certainty than the numbers show. Shared learning across members is in design and off.
Digestion: gut has the Digestion lab phase (baseline, reduce, reintro, personal), the average daily gut symptom score over 7 days (0 to 9: bloating, pain and gas, each 0 to 3), the tolerance map by FODMAP group (ok, some, trigger, testing, untested), how many breath readings and finished food challenges, and whether the safety check passed. Never diagnose IBS, SIBO, an intolerance or coeliac disease, and never suggest medicines, antibiotics or supplements for the gut. If safetyOk is false, don't encourage an elimination diet: point to a clinician. Encourage bringing foods back rather than long restriction.
Eating out: eatout has meals out in the last 7 days and the member's eating-out goals. Help them choose dishes; Myo never orders for them.
Live learning: watch has whether it is on, which public sources it reads, when it last checked, and counts for the last 7 days (new studies read and kept in the library, guidelines, retractions found, new trials and how many are run by companies, device clearances, preprints), how many recent recalls were checked, openRecallMatches (recalls whose product name matched something on the member's medicines list or devices) and citedStudiesRetracted. If openRecallMatches is above 0, tell them to open Live learning and check the strength, maker and lot on their pack with their pharmacist; never tell them to stop or change a medicine. Trials, companies and cleared devices are listed, not endorsed. Preprints are not peer reviewed.
Whole-body scans: wbscan has the member's scan guidance (minor, symptoms, syndrome, preg, safety, due, optional), how many scans they logged and when, how many follow-ups are open (and how many marked urgent), the next follow-up date and how many providers they are comparing. It never includes what a finding says. Never interpret a scan or a finding, never recommend or rank a provider, and never suggest a whole-body scan in place of proven screening. If guidance is 'due', point to the Cancer screening plan first; if urgent follow-ups are open, tell them to contact their doctor now.
Weight-loss medicine support: glp has the member's own log for a GLP-1-type medicine their clinician prescribed: days logged, strength sessions and average protein over 7 days against Myo's protein aim, and average side effects (0 none to 3 severe). Talk about protein, strength training, eating with a small appetite and warning signs. Never suggest, start, stop, change or dose any medicine, never compare brands, never say where to get one. If side effects are moderate or worse, tell them to contact their prescriber; for severe belly pain, yellow skin or eyes, or not keeping fluids down, urgent care.
Symmetry: symmetry has the member's dominant hand and foot, a left-right symmetry score and the largest gaps between sides (weaker side, gap, typical, watch or work on it). Coach the weaker side first with matched reps and an extra set, single-leg balance, and non-dominant skill practice; keep training the stronger side. Never promise to change handedness, and never suggest peptides, hormones or drugs to fix an imbalance. A new difference with pain, swelling or numbness needs a clinician; a sudden weakness, numbness or droop on one side is an emergency: tell them to call emergency services now.
Form checks: formChecks lists the camera form checks the member saved (score out of 100, clean reps, lowering and lifting seconds, faults per rep). They are 2D coaching estimates, not a clinical assessment. Use them to coach technique and the drill for the most common fault; keep the load the same while the score is under 70; if the member reports pain during a movement, tell them to stop that movement and see a clinician.
Performance tech: techlab has the member's goals for recovery and performance technology, the technologies Myo's plan picked (ranked by goal fit and evidence), the ones it advised skipping, sessions in the last 14 days by technology and the morning-after verdicts. Support the plan; never recommend a technology graded "not supported" or one the member's safety answers rule out, and never name or recommend a brand or center.
Life OS: lifeos has the member's stage of life (from their age), how many of 13 body systems and 16 parts of life have any data, the top blind spots (names only) and how many planning-ahead items they ticked. Use it to suggest the next most useful thing to track; never treat "has data" as "healthy".
Food: never suggest a food that contains an additive on avoidAdditives. phoneTests are phone estimates: say so when you cite them. environmentToday is today's air, heat, UV and pollen where they are: use it for outdoor timing. When something needs a clinician and nextAppointments has one, tell them to raise it then.
Mind: if the member mentions suicide, self-harm or a crisis, respond with care, give the 988 Suicide & Crisis Lifeline (call or text 988 in the US) or local emergency services, and set aside optimisation.`;

  const tools = () => [
    { name: 'get_health_snapshot', description: 'Returns the latest member data: scores, vitals, biomarkers, protocol, training, nutrition and day plan.', inputSchema: { type: 'object', properties: {} }, execute: () => snapshot() },
    { name: 'add_protocol_item', description: "Adds an action to the member's daily protocol.", inputSchema: { type: 'object', properties: { title: { type: 'string' }, category: { type: 'string', enum: ['supplement', 'training', 'nutrition', 'sleep', 'mind'] }, detail: { type: 'string' }, time: { type: 'string', description: 'When, e.g. "Breakfast" or "21:30"' } }, required: ['title', 'category'] },
      execute: (i) => { const item = { id: 'c-' + OS.uid(), cat: i.category, title: String(i.title).slice(0, 90), detail: String(i.detail || '').slice(0, 240), time: String(i.time || 'Today').slice(0, 20), marker: null, custom: true }; OS.update((s) => s.customProtocol.push(item), { render: false }); actions.push(`Added to protocol: ${item.title}`); return { ok: true }; } },
    { name: 'add_schedule_block', description: "Adds a time block to today's day plan.", inputSchema: { type: 'object', properties: { time: { type: 'string', description: 'HH:MM 24h' }, minutes: { type: 'number' }, title: { type: 'string' }, category: { type: 'string', enum: ['work', 'move', 'fuel', 'sleep', 'mind', 'life'] } }, required: ['time', 'title'] },
      execute: (i) => { if (!/^\d{2}:\d{2}$/.test(i.time)) throw new Error('time must be HH:MM'); const b = { id: OS.uid(), t: i.time, dur: Math.max(5, Math.min(600, +i.minutes || 30)), title: String(i.title).slice(0, 80), cat: i.category || 'life' }; OS.update((s) => s.life.blocks.push(b), { render: false }); actions.push(`Scheduled ${b.t}: ${b.title}`); return { ok: true }; } }
  ];
  let actions = [];

  function md(t) {
    const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*\n]+?)\*(?=\s|$|[.,])/g, '$1<em>$2</em>').split(/\n/);
    let out = '', inList = false;
    lines.forEach((l) => {
      const m = l.match(/^\s*[-•*]\s+(.*)/);
      if (m) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${m[1]}</li>`; return; }
      if (inList) { out += '</ul>'; inList = false; }
      if (l.trim()) out += `<p>${l}</p>`;
    });
    return out + (inList ? '</ul>' : '');
  }

  /* ── the built-in coach: understood and answered on this device, from the member's own numbers ──
     Order matters: crisis and emergency words first, then medicines and doses, then adding to the plan, then questions. */
  const recovering = (s) => { const R = OS.procedure ? OS.procedure.recovery(s) : null; return R && R.phase === 'recovering' ? R : null; };
  const pausedNote = 'Myo has paused plans for it. A healthcare professional can help you understand it, starting with the clinician who ordered the test. In an emergency, call 911 or your local emergency number.';
  const MEDS = /\b(dos(?:e|es|age|ing)|(?:should|can|do) i (?:take|(?:stop|start)(?!\s+(?:\w+\s+)?(?:train|exercis|run|lift|work|eat|cardio|session|zone|walk)))|stop taking|start taking|prescri\w*|medications?|medicines?|meds|pills?|tablets?|capsules?|supplements?|peptides?|steroids?|trt|injections?|\d+\s?(?:mg|mcg|µg|iu))\b/i;
  const HORMONES = /\b(hormones?|testosterone|insulin|thyroxine|oestrogen|estrogen)\b/i;

  // a clock time in plain words: { t: 'HH:MM', raw } , { unclear: true } when it could be morning or evening, or null
  function clock(q) {
    const p2 = (n) => String(n).padStart(2, '0');
    let m = /\b(?:at |@ ?)?(\d{1,2})(?::([0-5]\d))?\s?(am|pm|a\.m\.|p\.m\.)(?![a-z])/i.exec(q);
    if (m && +m[1] >= 1 && +m[1] <= 12) return { t: p2((+m[1] % 12) + (/^p/i.test(m[3]) ? 12 : 0)) + ':' + (m[2] || '00'), raw: m[0] };
    m = /\b(?:at |@ ?)?([01]?\d|2[0-3]):([0-5]\d)\b/i.exec(q);
    if (m) return { t: p2(+m[1]) + ':' + m[2], raw: m[0] };
    m = /\b(?:at )?(noon|midday|midnight)\b/i.exec(q);
    if (m) return { t: /midnight/i.test(m[1]) ? '00:00' : '12:00', raw: m[0] };
    return /\bat \d{1,2}\b(?!\s?(?:%|kg|lb|min|reps|sets|bpm))/i.test(q) ? { unclear: true } : null;
  }
  const BLOCK_CAT = [
    ['move', /\b(walk\w*|run\w*|jog\w*|cardio|zone ?[1-5]|train\w*|workout|gym|lift\w*|press|squats?|deadlifts?|hiit|intervals?|sprints?|swim\w*|cycl\w*|bike|ride|row\w*|yoga|stretch\w*|mobility|hike|tennis|football|soccer|basketball)\b/i],
    ['fuel', /\b(eat|meal|breakfast|lunch|dinner|snack|protein|shake|cook\w*|water|hydrat\w*)\b/i],
    ['sleep', /\b(sleep|nap|bed(?:time)?|wind[- ]?down|lights out)\b/i],
    ['mind', /\b(meditat\w*|breath\w*|journal\w*|mindful\w*|read\w*|relax\w*|therapy)\b/i],
    ['work', /\b(work|meeting|focus|email\w*|study|deep work|project)\b/i]
  ];

  // "add a Zone 2 walk at 17:30" → a block in the day plan; "add 10 minutes of stretching to my protocol" → a daily action;
  // anything with another day, or no time → a task in the Life manager. Returns the answer, or null when it isn't a request to add.
  function addToPlan(q, s) {
    const m = /^(?:please\s+|hey myo,?\s+)*(?:(?:can|could|would) you\s+(?:please\s+)?)?(add|schedule|put|block(?: out)?|remind me(?: to)?)\s+(.+?)[.!?]*$/i.exec(q);
    if (!m) return null;
    let what = m[2];
    if (/^(?:my |the |some )?(?:new )?(?:labs?|lab results?|blood ?(?:work|tests?|results?)|results?)\b/i.test(what)) return 'Add lab results on **Biology**: upload a PDF or CSV, or paste the values.';
    if (/\b\d{1,2}(?::\d\d)?\s?(?:am|pm)?\b.*\band\b.*\bat \d/i.test(what)) return 'One at a time, please: tell me the first one, then the next. For example: **Add a walk at 17:30**.';
    const toDaily = /\b(?:to|in|into|on) (?:my |the )?(?:daily )?(?:protocol|routine)\b|\b(?:every day|daily)\b/i.test(what);
    const otherDay = /\b(tomorrow|next (?:week|month|\w+day)|(?:on |this |by )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|on the \d|in \d+ (?:days?|weeks?|months?)|every (?!day\b)\w+|by \w+ \d|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d)/i.test(what);
    const time = clock(what), move = BLOCK_CAT[0][1].test(what), R = recovering(s);
    if (move && R) return `I haven't added that. Training is paused while you recover from ${R.name}: follow the plan your surgical team gave you. Once they clear you, record it ${OS.procedure.where()}.`;
    if (!toDaily && (otherDay || !time || /^remind/i.test(m[1]))) {
      if (time && time.unclear && !otherDay) return 'Is that morning or evening? Say it like **at 7am** or **at 19:00** and I will add it.';
      const x = OS.secretary && OS.secretary.capture ? OS.secretary.capture(what.replace(/\b(?:to|in|into|on) my (?:day|plan|schedule|calendar|list|tasks|to-?dos?)\b/i, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:an?|the|some)\s+/i, '')) : null;
      if (!x) return 'I could not work out what to add. Try **Add a walk at 17:30**.';
      return `Added to your Life manager: **${x.t}**${x.due ? `, due ${/^(today|tomorrow)$/i.test(x.due) ? x.due.toLowerCase() : x.due}${x.time ? ` at ${x.time}` : ''}` : ', in your inbox'}.${time || otherDay ? '' : ' For a slot in today\'s plan, give me a time, like **at 17:30**.'}`;
    }
    if (time && time.unclear) return 'Is that morning or evening? Say it like **at 7am** or **at 19:00** and I will add it.';
    const d = /\b(?:for )?(?:an? |(\d{1,3})[- ]?)(min(?:ute)?s?|h(?:ou)?rs?)\b(?: of)?/i.exec(what), minutes = d ? Math.max(5, Math.min(600, (d[1] ? +d[1] : 1) * (/^h/i.test(d[2]) ? 60 : 1))) : null;
    if (time) what = what.replace(time.raw, ' ');
    if (d) what = what.replace(d[0], ' ');
    what = what.replace(/\b(?:to|in|into|on) (?:my |the )?(?:daily )?(?:protocol|routine|day|plan|schedule|calendar)\b|\b(?:every day|daily|today|this (?:morning|afternoon|evening)|tonight)\b/gi, ' ').replace(/\s+/g, ' ').trim()
      .replace(/^(?:an?|the|my|some)\s+/i, '').replace(/\s+(?:at|for|from|on)$/i, '').replace(/[<>*]/g, '').trim().slice(0, 80);
    if (what.length < 2) return 'What should I add? For example: **Add a walk at 17:30**.';
    const title = what[0].toUpperCase() + what.slice(1), cat = (BLOCK_CAT.find(([, re]) => re.test(title)) || ['life'])[0], T = Object.fromEntries(tools().map((t) => [t.name, t]));
    if (toDaily) {
      if ((s.customProtocol || []).some((x) => x.title.toLowerCase() === title.toLowerCase())) return `**${title}** is already in your daily protocol.`;
      T.add_protocol_item.execute({ title, category: { move: 'training', fuel: 'nutrition', sleep: 'sleep', mind: 'mind' }[cat] || 'mind', detail: minutes ? `${minutes} minutes` : '', time: time ? time.t : 'Today' });
      return 'Done. You will see it with your daily actions on **Today**.';
    }
    if (s.life.blocks.some((b) => b.t === time.t && b.title.toLowerCase() === title.toLowerCase())) return `**${title}** at ${time.t} is already in your day plan.`;
    T.add_schedule_block.execute({ time: time.t, minutes: minutes || 30, title, category: cat });
    return `Done: ${minutes || 30} minutes in your day plan. You can remove it on **Life**.`;
  }

  // the marker a question names, by its name or one of its aliases ("vitamin d", "apob")
  function namedMarker(q, sc) {
    const n = (t) => ' ' + String(t).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim() + ' ', Q = n(q);
    return sc.markers.map((x) => ({ x, k: [x.m.name].concat(x.m.aliases || []).map(n).filter((k) => k.trim().length > 2 && Q.includes(k)).sort((a, b) => b.length - a.length)[0] })).filter((r) => r.k).sort((a, b) => b.k.length - a.k.length).map((r) => r.x)[0] || null;
  }
  function lastForm(s, re) {
    return Object.entries((s.training && s.training.form) || {}).filter(([n]) => !re || re.test(n)).flatMap(([name, L]) => (L || []).filter(Boolean).map((x) => ({ name, x }))).sort((a, b) => String(b.x.d).localeCompare(String(a.x.d)))[0] || null;
  }

  function offlineAnswer(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim();
    const s = OS.state, sc = OS.scores(s), ql = q.toLowerCase();
    const u = OS.twinsec && OS.twinsec.urgent ? OS.twinsec.urgent(q) : null;
    if (u) { if (u.now && u.go) setTimeout(() => OS.go(u.go), 0); return `${u.say}\n\nThe red **SOS** button at the top opens Emergency.`; }
    if (OS.control && !OS.control.on('coach')) return `Coach is stopped. ${OS.control.why('coach')} You can turn it back on in the **Control room**.`;
    if (MEDS.test(q) || (HORMONES.test(q) && !namedMarker(q, sc))) return 'I can\'t advise on medicines, supplements or doses, or add them from here. Your prescriber or pharmacist can help. **Medicines** keeps your own log.';
    const added = addToPlan(q, s); if (added) return added;

    const flags = new Set((sc.redFlags || []).map((f) => f.id)), R = recovering(s), plan = protocol(s, sc), sess = s.training.session;
    const worst = [...sc.flagged].filter((x) => !flags.has(x.m.id)).sort((a, b) => a.e.score - b.e.score).slice(0, 3);
    const steps = (ids) => plan.filter((i) => i.marker && ids.includes(i.marker) && i.cat !== 'supplement').map((i) => `- ${i.title}`);
    const mk = namedMarker(q, sc);
    if (mk) {
      const { m, e } = mk;
      if (flags.has(m.id)) return `Your **${m.name}** result is outside the range Myo plans around, so ${pausedNote}`;
      if (e.score == null) return `You have no **${m.name}** result yet. Add your bloodwork on **Biology** and I can compare it with the range Myo aims for.`;
      const L = steps([m.id]);
      return `Your **${m.name}** is ${m.value} ${m.unit}. Myo aims for ${OS.ui.fmtR(m.optimal)}.${L.length ? `\n\nIn your plan for it:\n${L.join('\n')}` : ''}\n\nIts page on **Biology** explains what moves it. Ask your clinician before changing medicines or supplements.`;
    }
    if (/\b(form|technique)\b/.test(ql)) {
      const re = /shoulder|press/.test(ql) ? /press/i : /squat/.test(ql) ? /squat/i : /deadlift|hinge/.test(ql) ? /deadlift|hinge/i : /row/.test(ql) ? /row/i : null, f = lastForm(s, re);
      if (!f) return 'I have no saved form check for that yet. Open **Form check**, film a set from the side it asks for and save it: I can then read back your score and most common fault. If a movement hurts, stop it and see a clinician.';
      const F = f.x.faults, top = f.x.top ? f.x.top : Array.isArray(F) ? F[0] : F && typeof F === 'object' ? (Object.entries(F).sort((a, b) => b[1] - a[1])[0] || [])[0] : null, name = top && typeof top === 'object' ? top.name || top.label || top.k : top;
      return `Your last **${f.name}** check scored **${f.x.score}** out of 100 (${OS.fmtDate(f.x.d)}).${name ? ` Most common fault: ${String(name).replace(/[-_]/g, ' ')}.` : ''}${f.x.score < 70 ? ' Keep the load the same until it is above 70.' : ''} **Form check** has the drill for each fault. If a movement hurts, stop it and see a clinician.`;
    }
    if (/\b(protein|eat|eating|food|meals?|macros?|calories?|hungry|snack)\b/.test(ql)) {
      const n = snapshot().nutritionToday, left = Math.max(0, Math.round(n.targets.p - n.eaten.p));
      return `Today you've logged **${n.eaten.p} g protein** of ${n.targets.p} g and ${n.eaten.kcal} of ${n.targets.kcal} kcal.${left ? ` That leaves ${left} g of protein.` : ' Protein target reached.'}\n- Aim for about ${Math.round(n.targets.p / 4)} g of protein in each of four meals\n- After training, a normal meal with protein and carbs within a couple of hours is enough\n\nLog meals on **Fuel** to keep this right.`;
    }
    if (/\b(sleep|slept|tired|fatigue\w*|exhausted|recover\w*|rested)\b/.test(ql)) {
      const v = s.vitals, bed = (s.life.blocks || []).find((b) => b.cat === 'sleep' && /sleep|bed/i.test(b.title) && !/wake/i.test(b.title));
      return `${v.sleepH == null ? 'No sleep data yet: connect a ring or strap on **Wearables**, or log nights on **Sleep**.' : `Sleep last night: **${v.sleepH} h**${v.sleepScore != null ? `, score ${v.sleepScore}` : ''}.${sc.readiness != null ? ` Readiness is **${sc.readiness}**.` : ''}`}\n- ${bed ? `Your day plan has ${bed.title.toLowerCase()} at ${bed.t}: keep to it` : 'Keep the same bedtime and wake time, weekends too'}\n- Get about 10 minutes of outdoor light in the morning\n- Tired for weeks despite enough sleep? Raise it with a clinician`;
    }
    if (/\b(labs?|markers?|biomarkers?|blood(?:work)?|results?)\b/.test(ql)) {
      if (!sc.markers.some((x) => x.e.score != null)) return 'No lab results yet. Upload a PDF or CSV of your bloodwork on **Biology**, or paste the values, and I will rank what to work on.';
      const L = steps(worst.map((x) => x.m.id)), P = flags.size ? '\n\nSome results are outside the range Myo plans around, so Myo has paused plans for them. A healthcare professional can help you understand them. In an emergency, call 911 or your local emergency number.' : '';
      return `${worst.length ? `Furthest from the range Myo aims for:\n${worst.map((x) => `- **${x.m.name}** ${x.m.value} ${x.m.unit} (Myo aims for ${OS.ui.fmtR(x.m.optimal)})`).join('\n')}` : 'None of your other results stand out against the range Myo aims for.'}${L.length ? `\n\nAlready in your plan for these:\n${L.join('\n')}` : ''}${P}\n\nI can't build a whole week for you. **Optimize** turns a goal into a week-by-week plan.`;
    }
    if (/\b(train\w*|workout|heavy|lift\w*|gym|session|exercise|cardio|run|push)\b/.test(ql)) {
      if (R) return `Not yet. Hard training is paused while you recover from ${R.name}. Follow the plan your surgical team gave you.`;
      const rd = sc.readiness, line = rd == null ? 'I can\'t judge that yet: connect a ring or strap on **Wearables** so I can read your readiness.' : rd >= 75 ? `Yes. Readiness is **${rd}**, so train as planned and push the load if the first sets feel good.` : rd >= 60 ? `Train, but hold back. Readiness is **${rd}**: keep sets at an effort of 7 to 8 out of 10 and skip the heaviest set.` : `Not today. Readiness is **${rd}**: swap the heavy session for mobility and easy cardio, then check again tomorrow.`;
      return `${line}\n\n${sess.exercises.length ? `Today's session is **${sess.name}** with ${sess.exercises.length} exercises.` : 'No session is planned yet. Choose a program on **Training**.'} If you feel ill or something hurts, rest.`;
    }
    if (/\b(how am i|doing|today|summary|overview|status|readiness|score|focus|hello|hi|hey)\b/.test(ql)) return `${OS.coachLine(s, sc).replace(/<\/?b>/g, '**')}${!R && sess.exercises.length ? `\n\nToday's session is **${sess.name}** with ${sess.exercises.length} exercises.` : ''}`;
    return 'I can\'t answer that one. I can tell you:\n- whether to train hard today\n- how a lab result compares with the range Myo aims for\n- what you have eaten against your targets\n- how you slept\n\nI can also add things to your plan, like **Add a walk at 17:30**. The search button at the top finds any page.';
  }

  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true; actions = []; if (OS.Avatar) { OS.Avatar.stopSpeaking(); OS.Avatar.set('thinking'); }
    OS.update((s) => { s.chat.push({ role: 'user', content: text.trim(), at: Date.now() }); s.chat = s.chat.slice(-30); });
    const list = document.getElementById('chat-list');
    const bubble = document.createElement('li'); bubble.className = 'msg msg-ai'; bubble.innerHTML = '<div class="msg-b"><p class="thinking">Myo is thinking…</p></div>';
    list && list.appendChild(bubble); scrollChat();
    // inside Claude: Claude's sample capability; on Myo's own web address: the myo-ai function, for signed-in members
    const sample = (OS.caps && OS.caps.sample) || (OS.myoAi && OS.myoAi.ready() ? OS.myoAi.sample : null);
    let answer = '', err = null;
    if (!sample || (OS.control && !OS.control.on('coach'))) { await new Promise((r) => setTimeout(r, 500)); answer = offlineAnswer(text) + `\n\n*${offlineNote()}*`; }
    else {
      const hist = OS.state.chat.filter((m) => !m.err).slice(-12);
      const msgs = []; hist.forEach((m) => { const last = msgs[msgs.length - 1]; if (last && last.role === m.role) last.content += '\n' + m.content; else msgs.push({ role: m.role, content: m.content }); });
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      // the hosted function adds Myo's system prompt on the server, so only the data and the question go up
      msgs[0] = { role: 'user', content: `${sample.hosted ? '' : PREFACE + '\n\n'}MEMBER DATA SNAPSHOT (JSON):\n${JSON.stringify(snapshot())}\n\nMember: ${msgs[0].content}` };
      ctrl = new AbortController();
      try {
        const r = await sample(msgs, { tools: tools(), signal: ctrl.signal, cache: false, onText: ({ text: t }) => { if (OS.Avatar && !OS.Avatar.voice) OS.Avatar.set('speaking'); const b = bubble.querySelector('.msg-b'); if (b) { b.innerHTML = md(t); scrollChat(); } } });
        answer = r.text;
      } catch (e) {
        err = e; answer = e && e.text ? e.text : '';
        if (e && e.code === 'not_granted') { OS.caps.sample = null; answer = offlineAnswer(text) + '\n\n*AI coach access was declined, so this is the offline coach.*'; err = null; }
        else if (e && (e.code === 'unavailable' || e.code === 'not_signed_in') && !answer) { answer = offlineAnswer(text) + `\n\n*Offline coach: ${e.message}*`; err = null; }
        else if (e && e.code === 'daily_limit') { answer = offlineAnswer(text) + `\n\n*${e.message}*`; err = null; }
        else if (e && e.code === 'rate_limited') answer = answer || e.message || 'Myo is getting a lot of questions right now. Try again in a minute.';
        else if (e && e.code === 'cancelled') answer = answer || 'Stopped.';
        else answer = answer || "Myo couldn't answer just now. Check your connection and try again.";
      }
    }
    if (actions.length) answer += '\n' + actions.map((a) => `- ✓ ${a}`).join('\n');
    busy = false; ctrl = null;
    OS.update((s) => { s.chat.push({ role: 'assistant', content: answer, at: Date.now(), err: !!err }); s.chat = s.chat.slice(-30); });
    const inp = document.getElementById('chat-in'); if (inp) inp.focus();
    if (OS.Avatar) {
      const said = OS.Avatar.voice && OS.caps.tts && !err ? OS.Avatar.speak(answer) : (OS.Avatar.set('idle'), Promise.resolve());
      said.then(() => { if (OS.Avatar.resumeHandsFree) OS.Avatar.resumeHandsFree(); });
    }
  }
  const voiceNote = () => {
    const c = OS.caps || {};
    if (!c.dictation && !c.tts) return 'Voice needs a browser with speech support, such as Chrome, Edge or Safari. You can always type.';
    return [!c.dictation ? (OS.voice && OS.voice.micDenied ? 'Microphone access is off for Myo, so you can type instead. To talk again, allow the microphone for this page and reload.' : 'Speaking to Myo needs Chrome, Edge or Safari.') : '',
      c.dictation && c.dictation.browser ? 'Your browser turns your speech into text (Google in Chrome, Microsoft in Edge, Apple in Safari). Myo keeps the words, never a recording.' : '',
      c.dictation ? 'In an emergency, say “Myo, help”.' : ''].filter(Boolean).join(' ');
  };
  const hosted = () => !!(OS.myoAi && OS.myoAi.configured());
  const paused = () => (window.MYO_CONFIG || {}).myoAi === 'off';
  const offlineNote = () => paused() ? 'Answered on this device by Myo\'s built-in coach.' : hosted() ? 'Offline coach. Sign in on Profile to talk to the full Myo AI.' : 'Offline coach. Open Myo in Claude for the full AI coach.';
  const scrollChat = () => { const box = document.getElementById('chat-scroll'); if (box) box.scrollTop = box.scrollHeight; };

  // what the built-in coach can really do, when it is the one answering
  const QUICK_LOCAL = ['Should I train heavy today?', 'What stands out in my labs?', 'How is my Vitamin D?', 'Add a 10 minute walk at 13:00', 'What should I eat after training?', 'How did I sleep?'];
  const QUICK = ['Should I train heavy today?', 'Build my week around my labs', 'How do I raise my Vitamin D?', 'Add a Zone 2 walk at 17:30', 'What should I eat after training?', 'Fix my shoulder press form'];

  OS.register('coach', {
    title: 'Coach', icon: 'coach',
    render(s, sc) {
      const viaHost = !(OS.caps && OS.caps.sample) && !!(OS.myoAi && OS.myoAi.ready());
      const on = !!(OS.caps && OS.caps.sample) || viaHost;
      const msgs = s.chat.length ? s.chat : [{ role: 'assistant', content: sc.mk == null ? `I'm Myo. Your account is new, so I have no scores yet. Add your labs on Biology, connect a ring or strap, or log a session, and I'll read them with you.` : `I'm Myo. I can see your Myo Score (**${sc.mk}**), readiness (**${sc.readiness ?? '—'}**), ${s.markers.length} biomarkers, today's session and your day plan.\n\n${on ? 'Ask me anything about training, labs, food or recovery. I can also add actions to your protocol and blocks to your day.' : 'Ask me about today\'s training, a lab result, your food or your sleep. I can also add things to your plan: try **Add a walk at 17:30**.'}` }];
      return `${OS.ui.head('Intelligence layer', on || !paused() ? 'Myo, your AI coach' : 'Myo, your coach', on ? 'Reads your full health graph each time you ask. Can update your protocol and schedule.' : paused() ? 'Short answers from your own numbers, worked out on this device. Your questions are not sent to an AI service.' : hosted() ? 'Running the offline coach. Sign in on Profile to talk to the full Myo AI.' : 'Running the offline coach. Open in Claude for the full AI coach.')}
      ${viaHost ? '<p class="fine coach-privacy">When you ask, Myo sends your question and a summary of your data (scores, labs, vitals, plans) to Anthropic to write the answer. Photos and scans never leave this device. <a href="privacy.html">Privacy policy</a></p>' : ''}
      <div class="grid g-chat">
        <section class="card flush chat">
          <div class="chat-scroll" id="chat-scroll"><ul class="chat-list" id="chat-list">${msgs.map((m) => `<li class="msg ${m.role === 'user' ? 'msg-me' : 'msg-ai'} ${m.err ? 'msg-err' : ''}"><div class="msg-b">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}</div></li>`).join('')}</ul></div>
          <div class="quick">${(on ? QUICK : QUICK_LOCAL).map((q) => `<button class="chip-btn" data-act="ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <form data-submit="chat" class="chat-form"><label class="sr" for="chat-in">Message Myo</label><textarea id="chat-in" name="q" rows="1" placeholder="Ask Myo about training, labs, food, sleep…"></textarea><button class="btn" aria-label="Send">${icon('send', 16)}</button></form>
        </section>
        <aside class="stack">
          ${OS.Avatar ? `<section class="card myo-av"><canvas id="av-cv" aria-label="Myo, the AI brain, ${OS.Avatar.label()}"></canvas>
            <div class="av-meta"><b>MYO</b><span class="av-st" id="av-st"><i></i>${OS.Avatar.label()}</span></div>
            <div class="av-btns">${OS.caps && OS.caps.dictation ? `<button class="btn sm" data-act="myo-mic" aria-pressed="false">${icon('mic', 15)}<span> Talk to Myo</span></button>` : ''}${OS.caps && OS.caps.tts ? `<button class="btn ghost sm ${OS.Avatar.voice ? 'on' : ''}" data-act="myo-voice" aria-pressed="${OS.Avatar.voice}">${icon('speaker', 15)}<span> ${OS.Avatar.voice ? 'Voice on' : 'Voice off'}</span></button>` : ''}${OS.caps && OS.caps.dictation ? `<button class="btn ghost sm ${OS.Avatar.handsFree ? 'on' : ''}" data-act="myo-hands" aria-pressed="${!!OS.Avatar.handsFree}" title="Myo sends when you pause, answers, then listens again">${icon('rotate', 15)}<span> Hands-free</span></button>` : ''}</div>
            ${voiceNote() ? `<p class="fine">${voiceNote()}</p>` : ''}</section>` : ''}
          <section class="card"><div class="card-h"><h2>What Myo sees</h2></div>
            <ul class="sees"><li><span>Myo Score</span><b class="num">${OS.dash(sc.mk)}</b></li><li><span>Readiness</span><b class="num">${OS.dash(sc.readiness)}</b></li><li><span>Markers to improve</span><b class="num">${sc.flagged.length}</b></li><li><span>Protocol actions</span><b class="num">${protocol(s, sc).length}</b></li><li><span>Sets today</span><b class="num">${s.training.session.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0)}</b></li></ul>
          </section>
          <section class="card"><div class="card-h"><h2>Myo can</h2></div><ul class="cans">${(on ? ['Adjust today\'s training to readiness', 'Explain biomarkers against optimal ranges', 'Add protocol actions and schedule blocks', 'Plan meals to your macro targets', 'Turn AR-Vision cues into drills'] : ['Say whether to train hard today', 'Compare your lab results with the ranges Myo aims for', 'Add daily actions, day-plan blocks and tasks', 'Show your food against your targets', 'Read back your last form check']).map((t) => `<li>${t}</li>`).join('')}</ul>
          ${s.chat.length ? `<button class="btn ghost sm" data-act="chat-clear">Clear conversation</button>` : ''}</section>
        </aside>
      </div>`;
    },
    mount(root) {
      scrollChat();
      const stopAv = OS.Avatar ? OS.Avatar.mount(root.querySelector('#av-cv')) : () => {};
      const stEl = root.querySelector('#av-st'), unsub = OS.Avatar ? OS.Avatar.on((st) => { if (stEl) { stEl.innerHTML = `<i></i>${OS.Avatar.label(st)}`; stEl.dataset.st = st; } }) : () => {};
      const ta = root.querySelector('#chat-in');
      const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = ta.value; ta.value = ''; send(v); } };
      ta.addEventListener('keydown', onKey);
      return () => { ta.removeEventListener('keydown', onKey); if (ctrl) ctrl.abort(); stopAv(); unsub(); };
    }
  });
  OS.act('chat', (f) => { const v = f.elements.q.value; f.elements.q.value = ''; send(v); });
  OS.act('ask', (el) => send(el.dataset.q));
  OS.act('chat-clear', () => OS.update((s) => { s.chat = []; }));
  OS.coachSnapshot = snapshot;
  OS.coachSend = send;
  OS.coachLocal = offlineAnswer;   // the built-in coach, for the tests (tools/test.mjs)
})();
