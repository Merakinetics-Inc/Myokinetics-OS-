/* ═══ MYO — SYMMETRY LAB: left-right imbalances, dominant and non-dominant sides, and neural retraining ═══
   Your sides · which hand, foot and eye lead (Edinburgh Handedness Inventory short form), every left-right measure
                in one chart with the weaker side, the gap and a symmetry score.
   Test       · phone tests (finger tapping per hand on the touch screen, one-leg sway with the motion sensors) and
                typed tests (grip, hops, reach, ankle, calf raises, bridges, side plank, one-leg stand). It also reads
                left and right from the 3D body scan (girths) and Motion lab (knee tracking).
   Plan       · the gaps worth working on, turned into a week: weaker side first with matched reps, balance, ankle
                mobility, knee control, non-dominant skill practice and mental rehearsal, with a retest date.
   Retrain    · non-dominant skill practice built on the principles of experience-dependent plasticity, a practice
                log and the non-dominant hand's progress against the dominant one.
   Saves only its own data (s.symmetry); camera and sensor samples are never stored, only the numbers they give.
   Training estimates, not a diagnosis. A sudden weakness, numbness or droop on one side is an emergency.
   Paused after surgery until the member records their surgical team's go-ahead. Myo never suggests medicines,
   hormones or peptides, and never tries to change anyone's handedness. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;
  const uid = () => (OS.uid ? OS.uid() : Math.random().toString(36).slice(2, 10));
  const num = (v) => v !== '' && v != null && Number.isFinite(+v);
  const r1 = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  const SIDE = { L: 'left', R: 'right' };
  const Cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const now = () => performance.now();

  /* ── sources: every claim on the page links to its PubMed record ── */
  const SRC = {
    bishop18: ['Bishop C, Turner A, Read P. Effects of inter-limb asymmetries on physical and sports performance: a systematic review. J Sports Sci 2018', 28767317],
    bishop20: ['Bishop C et al. Comparing the magnitude and direction of asymmetry during the squat, countermovement and drop jump tests in elite youth female soccer players. J Sports Sci 2020', 31354103],
    helme21: ['Helme M et al. Does lower-limb asymmetry increase injury risk in sport? A systematic review. Phys Ther Sport 2021', 33770741],
    croisier08: ['Croisier JL et al. Strength imbalances and prevention of hamstring injury in professional soccer players: a prospective study. Am J Sports Med 2008', 18448578],
    kleim08: ['Kleim JA, Jones TA. Principles of experience-dependent neural plasticity: implications for rehabilitation after brain damage. J Speech Lang Hear Res 2008', 18230848],
    manca17: ['Manca A et al. Cross-education of muscular strength following unilateral resistance training: a meta-analysis. Eur J Appl Physiol 2017', 28936703],
    green18: ['Green LA, Gabriel DA. The cross education of strength and skill following unilateral strength training in the upper and lower limbs. J Neurophysiol 2018', 29668382],
    hendy12: ['Hendy AM, Spittle M, Kidgell DJ. Cross education and immobilisation: mechanisms and implications for injury rehabilitation. J Sci Med Sport 2012', 21924681],
    farthing09: ['Farthing JP et al. Strength training the free limb attenuates strength loss during unilateral immobilization. J Appl Physiol 2009', 19150859],
    magnus13: ['Magnus CR et al. Cross-education for improving strength and mobility after distal radius fractures: a randomized controlled trial. Arch Phys Med Rehabil 2013', 23529145],
    rang04: ['Ranganathan VK et al. From mental power to muscle power: gaining strength by using the mind. Neuropsychologia 2004', 14998709],
    paravlic18: ['Paravlic AH et al. Effects and dose-response relationships of motor imagery practice on strength development in healthy adult populations: a systematic review and meta-analysis. Sports Med 2018', 29541965],
    walker02: ['Walker MP et al. Practice with sleep makes perfect: sleep-dependent motor skill learning. Neuron 2002', 12123620],
    roig12: ['Roig M et al. A single bout of exercise improves motor memory. PLoS One 2012', 22973462],
    szuhany15: ['Szuhany KL et al. A meta-analytic review of the effects of exercise on brain-derived neurotrophic factor. J Psychiatr Res 2015', 25455510],
    gonzalo17: ['Gonzalo-Skok O et al. Single-leg power output and between-limbs imbalances in team-sport players: unilateral versus bilateral combined resistance training. Int J Sports Physiol Perform 2017', 27140680],
    speirs16: ['Speirs DE et al. Unilateral vs. bilateral squat training for strength, sprints, and agility in academy rugby players. J Strength Cond Res 2016', 26200193],
    skarabot16: ['Škarabot J et al. Bilateral deficit in maximal force production. Eur J Appl Physiol 2016', 27582260],
    plisky06: ['Plisky PJ et al. Star Excursion Balance Test as a predictor of lower extremity injury in high school basketball players. J Orthop Sports Phys Ther 2006', 17193868],
    noyes91: ['Noyes FR et al. Abnormal lower limb symmetry determined by function hop tests after anterior cruciate ligament rupture. Am J Sports Med 1991', 1962720],
    hupperets09: ['Hupperets MD et al. Effect of unsupervised home based proprioceptive training on recurrences of ankle sprain: randomised controlled trial. BMJ 2009', 19589822],
    lauersen14: ['Lauersen JB et al. The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of randomised controlled trials. Br J Sports Med 2014', 24100287],
    petersen89: ['Petersen P et al. Grip strength and hand dominance: challenging the 10% rule. Am J Occup Ther 1989', 2750859],
    veale14: ['Veale JF. Edinburgh Handedness Inventory – Short Form: a revised version based on confirmatory factor analysis. Laterality 2014', 23659650],
    oldfield71: ['Oldfield RC. The assessment and analysis of handedness: the Edinburgh inventory. Neuropsychologia 1971', 5146491],
    ruff93: ['Ruff RM, Parker SB. Gender- and age-specific changes in motor speed and eye-hand coordination in adults: normative values for the Finger Tapping and Grooved Pegboard Tests. Percept Mot Skills 1993', 8337069],
    springer07: ['Springer BA et al. Normative values for the unipedal stance test with eyes open and closed. J Geriatr Phys Ther 2007', 19839175],
    bennell98: ['Bennell KL et al. Intra-rater and inter-rater reliability of a weight-bearing lunge measure of ankle dorsiflexion. Aust J Physiother 1998', 11676731],
    kosse15: ['Kosse NM et al. Validity and reliability of gait and postural control analysis using the tri-axial accelerometer of the iPod touch. Ann Biomed Eng 2015', 25549774],
    thieme18: ['Thieme H et al. Mirror therapy for improving motor function after stroke. Cochrane Database Syst Rev 2018', 29993119],
    morton18: ['Morton RW et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults. Br J Sports Med 2018', 28698222],
    avgerinos18: ['Avgerinos KI et al. Effects of creatine supplementation on cognitive function of healthy individuals: a systematic review of randomized controlled trials. Exp Gerontol 2018', 29704637]
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const short = (k) => { const t = SRC[k][0], a = t.split(/[ ,.]/)[0], y = (t.match(/(19|20)\d\d(?!.*(19|20)\d\d)/) || [''])[0]; return `${a} ${y}`; };
  const cite = (keys) => (keys && keys.length ? ` <span class="sy-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(short(k))}</a>`).join('; ')})</span>` : '');
  const EXAMINE = [['Creatine: evidence summary', 'https://examine.com/supplements/creatine/'], ['Protein intake guide', 'https://examine.com/guides/protein-intake/']];

  /* ── the tests ──
     kind: what it measures; limb: arm, leg or trunk; better: 'hi' (more is better) or 'lo';
     gap: percent of the better side, or 'abs' in the test's own unit; ok and flag: Myo's working limits for the gap
     (typical up to ok, worth working on from flag); dom: extra allowance when the non-dominant side is the weaker one,
     because the dominant hand is normally a little stronger and faster. */
  const TESTS = {
    tap: { n: 'Finger tapping', u: 'taps / 10 s', kind: 'dexterity', limb: 'arm', better: 'hi', ok: 10, flag: 20, dom: 5, phone: true, src: ['ruff93'],
      how: 'On this page: tap the pad with your index finger as fast as you can for 10 seconds, one hand, then the other. Rest the hand on the table.' },
    grip: { n: 'Grip strength', u: 'kg', kind: 'strength', limb: 'arm', better: 'hi', ok: 10, flag: 20, dom: 5, src: ['petersen89'],
      how: 'A hand grip meter (dynamometer): sit, elbow bent at a right angle by your side, squeeze as hard as you can for 3 seconds. Best of 3 on each hand, a minute apart.' },
    sway: { n: 'One-leg sway (phone)', u: 'mg', kind: 'balance', limb: 'leg', better: 'lo', ok: 15, flag: 30, phone: true, src: ['kosse15'],
      how: 'On this page: hold the phone flat against your chest with both hands and stand on one leg for 20 seconds. Lower sway is steadier.' },
    stance: { n: 'One-leg stand, eyes closed', u: 's', kind: 'balance', limb: 'leg', better: 'hi', ok: 15, flag: 30, cap: 60, src: ['springer07'],
      how: 'Next to a wall, arms crossed, lift one foot. Start timing when you close your eyes; stop when the foot touches down, the arms uncross or at 60 s. Best of 3. The left result is standing on your left leg.' },
    hop: { n: 'Single-leg hop for distance', u: 'cm', kind: 'power', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true, src: ['noyes91'],
      how: 'Toes at a line, hop forward as far as you can and land on the same leg. Hold the landing for 2 seconds or it doesn’t count. Measure to the heel, best of 3. Skip it if a knee or ankle hurts.' },
    thop: { n: 'Triple hop for distance', u: 'cm', kind: 'power', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true, src: ['noyes91'],
      how: 'Three hops in a row on the same leg, as far as you can, holding the last landing for 2 seconds. Measure to the heel, best of 2. Skip it if a knee or ankle hurts.' },
    reach: { n: 'Forward reach on one leg', u: 'cm', kind: 'balance', limb: 'leg', better: 'hi', gap: 'abs', ok: 2, flag: 4, load: true, src: ['plisky06'],
      how: 'Shoes off, stand on one leg with the toes at a line. Reach the other foot straight forward along the floor as far as you can, touch lightly and come back without putting weight on it. Best of 3. The left result is standing on your left leg.' },
    ktw: { n: 'Knee to wall (ankle bend)', u: 'cm', kind: 'mobility', limb: 'leg', better: 'hi', gap: 'abs', ok: 1.5, flag: 3, src: ['bennell98'],
      how: 'Face a wall in a half-kneel, front foot pointing at the wall. Bend the knee to touch the wall with the heel down; slide the foot back until it’s the furthest you can still touch. Measure big toe to wall.' },
    calf: { n: 'Single-leg calf raises', u: 'reps', kind: 'strength', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'Fingertips on a wall, on one foot: rise all the way up and down, one every 2 seconds, until you can’t reach full height. Count the full ones.' },
    bridge: { n: 'Single-leg glute bridge', u: 'reps', kind: 'strength', limb: 'leg', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'On your back, one knee bent, the other leg straight in the air. Lift the hips until the body is straight, lower, repeat to the last full rep. The left result is pushing through your left foot.' },
    splank: { n: 'Side plank hold', u: 's', kind: 'strength', limb: 'trunk', better: 'hi', ok: 10, flag: 15, load: true,
      how: 'On one forearm, body in a straight line, until the hips drop. The left result is lying on your left side.' },
    // read from other pages
    valgus: { n: 'Knee tracking (Motion lab)', u: '° inward', kind: 'control', limb: 'leg', better: 'lo', gap: 'abs', ok: 5, flag: 10, from: 'motion',
      how: 'From Motion lab’s overhead squat, or a single-leg squat on each leg: how far each knee drifts inside the foot.' },
    armG: { n: 'Upper arm girth (3D scan)', u: 'cm', kind: 'size', limb: 'arm', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' },
    thighG: { n: 'Thigh girth (3D scan)', u: 'cm', kind: 'size', limb: 'leg', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' },
    calfG: { n: 'Calf girth (3D scan)', u: 'cm', kind: 'size', limb: 'leg', better: 'hi', ok: 4, flag: 8, w: 0.5, from: 'bodyscan', how: 'From your 3D body scan.' }
  };
  const TYPED = ['grip', 'stance', 'hop', 'thop', 'reach', 'ktw', 'calf', 'bridge', 'splank'];

  /* ── Edinburgh Handedness Inventory, short form (Veale 2014): four items, laterality quotient −100 to +100 ── */
  const EHI = [['write', 'Writing'], ['throw', 'Throwing'], ['brush', 'Toothbrush'], ['spoon', 'Spoon']];
  const EHI_A = [[100, 'Right, always'], [50, 'Right, usually'], [0, 'Both equally'], [-50, 'Left, usually'], [-100, 'Left, always']];
  function handedness(P) {
    const v = EHI.map(([k]) => P.ehi && P.ehi[k]).filter(num).map(Number);
    if (v.length < 4) return null;
    const lq = Math.round(v.reduce((a, b) => a + b, 0) / 4);
    return { lq, hand: lq >= 61 ? 'R' : lq <= -61 ? 'L' : 'M', label: lq >= 61 ? 'Right-handed' : lq <= -61 ? 'Left-handed' : 'Mixed-handed' };
  }

  /* ── state ── */
  function ensure(s) {
    if (!s.symmetry || typeof s.symmetry !== 'object') s.symmetry = {};
    const S = s.symmetry;
    if (!S.profile || typeof S.profile !== 'object') S.profile = { ehi: {}, foot: '', eye: '', goal: 'even' };
    if (!S.profile.ehi) S.profile.ehi = {};
    if (!Array.isArray(S.tests)) S.tests = [];
    if (!Array.isArray(S.practice)) S.practice = [];
    if (!Array.isArray(S.skills)) S.skills = [];
    if (!S.ticks || typeof S.ticks !== 'object') S.ticks = {};
    return S;
  }
  const domHand = (s) => { const H = handedness(ensure(s).profile); return H && H.hand !== 'M' ? H.hand : null; };
  const domFoot = (s) => ((ensure(s).profile.foot === 'L' || ensure(s).profile.foot === 'R') ? ensure(s).profile.foot : null);
  const domOf = (s, limb) => (limb === 'arm' ? domHand(s) : limb === 'leg' ? domFoot(s) : null);
  const recovering = (s) => { const R = OS.procedure ? OS.procedure.recovery(s) : null; return R && R.phase === 'recovering' ? R : null; };

  /* ── the gap between sides ── */
  function gapOf(T, L, R, dom, goal) {
    if (!num(L) || !num(R)) return null;
    L = +L; R = +R;
    const hi = Math.max(L, R), lo = Math.min(L, R);
    const weak = L === R ? null : T.better === 'hi' ? (L < R ? 'L' : 'R') : (L > R ? 'L' : 'R');
    const v = T.gap === 'abs' ? hi - lo : hi > 0 ? ((hi - lo) / hi) * 100 : 0;
    // the better side's performance taken as 100%: how far the weaker side reaches
    const share = T.better === 'hi' ? (hi > 0 ? (lo / hi) * 100 : 100) : (hi > 0 ? (lo / hi) * 100 : 100);
    let ok = T.ok, flag = T.flag;
    const nonDomWeaker = dom && weak && weak !== dom;
    if (nonDomWeaker && T.dom) { ok += T.dom; flag += T.dom; }
    // a one-sided sport: the dominant arm's edge is part of the sport, so only a big gap or a weaker dominant arm counts
    if (goal === 'sport' && T.limb === 'arm' && nonDomWeaker) { ok += 10; flag += 10; }
    const status = v <= ok ? 'good' : v < flag ? 'warn' : 'bad';
    return { v: r1(v), weak, share: Math.round(share), ok, flag, status, expected: nonDomWeaker && status === 'good' && v > 0 };
  }
  function partScore(g) {
    const v = g.v, ok = g.ok, flag = g.flag;
    if (v <= ok) return 100;
    if (v <= flag) return 100 - (30 * (v - ok)) / (flag - ok);
    if (v <= 2 * flag) return 70 - (50 * (v - flag)) / flag;
    return Math.max(0, 20 - (20 * (v - 2 * flag)) / flag);
  }

  /* ── every left-right measure Myo has, newest of each, as of a day ── */
  function measures(s, asOf) {
    const S = ensure(s), P = S.profile, out = {}, until = asOf || dayKey();
    const put = (t, L, R, d, src, go, extra) => {
      const T = TESTS[t]; if (!T || !num(L) || !num(R) || (d && d > until)) return;
      if (out[t] && d && out[t].d && d < out[t].d) return;
      out[t] = { t, L: +L, R: +R, d, src, go, extra: extra || null, g: gapOf(T, L, R, domOf(s, T.limb), P.goal) };
    };
    S.tests.forEach((x) => { if (x && x.t && x.d) put(x.t, x.L, x.R, x.d, 'Symmetry lab', 'symmetry', x.extra); });
    // 3D body scan girths [left, right]
    try {
      if (OS.bodyscan && OS.bodyscan.latest) {
        const c = OS.bodyscan.latest(s);
        if (c && c.lr) [['arm', 'armG'], ['thigh', 'thighG'], ['calf', 'calfG']].forEach(([k, t]) => { const v = c.lr[k]; if (v && num(v[0]) && num(v[1])) put(t, v[0], v[1], c.d || null, '3D body scan', 'bodyscan'); });
      }
    } catch { /* no scan */ }
    // Motion lab: knees in an overhead squat, or one single-leg squat on each leg within two weeks
    const log = ((s.motion && s.motion.log) || []).filter((l) => l && l.src !== 'demo' && l.d && l.data && String(l.d).slice(0, 10) <= until);
    const ohs = log.filter((l) => l.test === 'ohs' && num(l.data.vL) && num(l.data.vR)).pop();
    if (ohs) put('valgus', r1(ohs.data.vL), r1(ohs.data.vR), String(ohs.d).slice(0, 10), 'Motion lab', 'motion', { test: 'Overhead squat' });
    const sl = (side) => log.filter((l) => l.test === 'sls' && l.data.stance === side && num(side === 'left' ? l.data.vL : l.data.vR)).pop();
    const a = sl('left'), b = sl('right');
    if (a && b) {
      const da = String(a.d).slice(0, 10), db = String(b.d).slice(0, 10), gapDays = Math.abs(Date.parse(da) - Date.parse(db)) / 864e5;
      const d = da > db ? da : db;
      if (gapDays <= 14 && (!out.valgus || d >= out.valgus.d)) { delete out.valgus; put('valgus', r1(a.data.vL), r1(b.data.vR), d, 'Motion lab', 'motion', { test: 'Single-leg squat' }); }
    }
    // only measures from the last 6 months count
    const d0 = dayKey(OS.addDays(new Date(`${until}T12:00:00`), -183));
    Object.keys(out).forEach((k) => { if (out[k].d && out[k].d < d0) delete out[k]; });
    return out;
  }
  function score(s, asOf) {
    const M = Object.values(measures(s, asOf)).filter((m) => m.g);
    if (M.length < 2) return { score: null, n: M.length, M };
    let w = 0, t = 0;
    M.forEach((m) => { const k = TESTS[m.t].w || 1; w += k; t += k * partScore(m.g); });
    return { score: Math.round(t / w), n: M.length, M };
  }
  // the score on each day a test was saved, for Insights
  function history(s) {
    const days = [...new Set(ensure(s).tests.map((x) => x && x.d).filter(Boolean))].sort();
    return days.map((d) => ({ d, v: score(s, d).score })).filter((x) => x.v != null);
  }
  const gapsToWork = (s) => Object.values(measures(s)).filter((m) => m.g && m.g.status !== 'good').sort((a, b) => partScore(a.g) - partScore(b.g));

  /* ── the plan: each gap worth working on becomes training aimed at the weaker side ── */
  const ACT = {
    legs: { title: 'Single-leg strength, weaker side first', ex: ['split-squat', 'single-leg-rdl', 'step-up', 'single-leg-glute-bridge'], days: 2,
      dose: 'Two or three times a week. Start every exercise on the weaker side, do the same reps on the stronger side, then one extra set on the weaker side only.', src: ['gonzalo17', 'speirs16'] },
    calves: { title: 'Single-leg calf work', ex: ['calf-raise'], days: 3, dose: 'Three times a week: 3 sets of single-leg calf raises, weaker side first, same reps on both, slow on the way down.', src: ['gonzalo17'] },
    arms: { title: 'One-arm strength, weaker side first', ex: ['dumbbell-row', 'dumbbell-shoulder-press', 'hammer-curl', 'farmer-carry'], days: 2,
      dose: 'Two or three times a week with dumbbells, one arm at a time. Weaker arm first, match its reps with the stronger arm, one extra set for the weaker arm.', src: ['gonzalo17'] },
    trunk: { title: 'Side-to-side trunk strength', ex: ['side-plank', 'pallof-press'], days: 3, dose: 'Three times a week: side planks and anti-rotation presses, the weaker side first and held as long as the stronger side.', src: [] },
    balance: { title: 'Single-leg balance training', ex: [], days: 3, dose: 'Three times a week, about 10 minutes: 30-second holds on each leg, eyes open, then eyes closed, then on a cushion. Finish on the less steady leg.', src: ['hupperets09', 'lauersen14'] },
    ankle: { title: 'Ankle bend on the tighter side', ex: ['ankle-rock'], days: 7, dose: 'Every day: 2 sets of 15 slow knee-to-wall rocks on the tighter ankle, 1 set on the other.', src: ['bennell98'] },
    knees: { title: 'Knee control on one leg', ex: ['single-leg-squat', 'step-up'], days: 3, dose: 'Three times a week: slow single-leg squats to a box and step-ups, knee over the middle toes, weaker side first. Film one set in Form check or Motion lab.', src: ['lauersen14'] },
    hands: { title: 'Non-dominant hand skill practice', ex: [], days: 7, dose: 'Every day, about 10 minutes in short blocks: the skills you chose in Retrain. Hard enough that you make some mistakes.', src: ['kleim08', 'walker02'] },
    imagery: { title: 'Mental rehearsal for the weaker side', ex: [], days: 3, dose: 'Three times a week, about 15 minutes: picture slow, hard contractions of the weaker side in detail, 2 or 3 sets of about 25. It adds to training; it doesn’t replace it.', src: ['paravlic18', 'rang04'] },
    retest: { title: 'Retest in 4 weeks', ex: [], days: 0, dose: 'The same tests, at the same time of day, in the same shoes, with the same warm-up.', src: [] }
  };
  function actionFor(T) {
    if (T.kind === 'dexterity') return 'hands';
    if (T.kind === 'balance') return 'balance';
    if (T.kind === 'mobility') return 'ankle';
    if (T.kind === 'control') return 'knees';
    if (T.limb === 'arm') return 'arms';
    if (T.limb === 'trunk') return 'trunk';
    return T === TESTS.calf || T === TESTS.calfG ? 'calves' : 'legs';
  }
  function plan(s) {
    const S = ensure(s), R = recovering(s);
    if (R) return { paused: true, rec: R, items: [] };
    const G = gapsToWork(s), by = {};
    G.forEach((m) => { const k = actionFor(TESTS[m.t]); (by[k] = by[k] || []).push(m); });
    const items = Object.keys(ACT).filter((k) => by[k]).map((k) => ({ id: k, ...ACT[k], why: by[k] }));
    if (items.some((i) => ['legs', 'arms', 'calves', 'trunk'].includes(i.id))) items.push({ id: 'imagery', ...ACT.imagery, why: [] });
    if (S.skills.length && !items.some((i) => i.id === 'hands')) items.push({ id: 'hands', ...ACT.hands, why: [] });
    const last = S.tests.map((x) => x.d).sort().pop();
    if (items.length) items.push({ id: 'retest', ...ACT.retest, why: [], due: last ? dayKey(OS.addDays(new Date(`${last}T12:00:00`), 28)) : null });
    return { paused: false, items, n: Object.keys(measures(s)).length };
  }

  /* ── phone tests: pure maths, so they can be checked without a phone ── */
  // taps: times in ms from the first tap; the first 10 s count
  function tapStats(times, dur = 10000) {
    const T = times.filter((t) => t >= 0 && t <= dur);
    const iv = T.slice(1).map((t, i) => t - T[i]).filter((x) => x > 0);
    const m = iv.length ? iv.reduce((a, b) => a + b, 0) / iv.length : null;
    const sd = iv.length > 1 ? Math.sqrt(iv.reduce((a, b) => a + (b - m) ** 2, 0) / (iv.length - 1)) : null;
    return { taps: T.length, cv: m && sd != null ? r1((sd / m) * 100) : null, rate: m ? r1(1000 / m) : null };
  }
  // sway: samples {t (ms), x, y, z} of movement acceleration in m/s², phone flat on the chest (y up the screen);
  // root mean square of the two horizontal axes after the first second, in milli-g
  function swayStats(samples, held) {
    const S = samples.filter((p) => p.t >= 1000 && (held == null || p.t <= held * 1000));
    if (S.length < 20) return null;
    const mx = S.reduce((a, p) => a + p.x, 0) / S.length, mz = S.reduce((a, p) => a + p.z, 0) / S.length;
    const ms = S.reduce((a, p) => a + (p.x - mx) ** 2 + (p.z - mz) ** 2, 0) / S.length;
    const dur = (S[S.length - 1].t - S[0].t) / 1000;
    return { mg: Math.round((Math.sqrt(ms) / 9.80665) * 1000 * 10) / 10, n: S.length, hz: dur > 0 ? Math.round(S.length / dur) : null };
  }

  /* ── run-time state for the phone tests (lives across re-renders of this page) ── */
  const SY = { tab: 'sides', open: '', tap: { hand: 'R', phase: 'idle', times: [], t0: 0, res: {} }, sway: { leg: 'R', phase: 'idle', samples: [], t0: 0, res: {}, eyes: 'open' } };
  const TABS = [['sides', 'Your sides'], ['test', 'Test'], ['plan', 'Plan'], ['retrain', 'Retrain'], ['how', 'How it works']];

  /* ── chart: each side as a share of the better side, so tests in different units sit together ── */
  function chart(s, M) {
    const rows = M.filter((m) => m.g);
    if (!rows.length) return '<p class="muted small">No left and right results yet. Start with the tests on the Test tab.</p>';
    // each side as a share of the better side (100%), so tests in different units sit together
    const share = (m, side) => { const T = TESTS[m.t], v = m[side], o = m[side === 'L' ? 'R' : 'L'], hi = Math.max(v, o), lo = Math.min(v, o); return Math.round((T.better === 'hi' ? (hi > 0 ? v / hi : 1) : (v > 0 ? lo / v : 1)) * 100); };
    const body = rows.map((m) => {
      const T = TESTS[m.t], D = domOf(s, T.limb), l = share(m, 'L'), r = share(m, 'R');
      const mark = (sd) => `${D === sd ? ' <abbr title="Dominant side">D</abbr>' : ''}${m.g.weak === sd && m.g.status !== 'good' ? ' <span title="Weaker side, worth working on">▼</span>' : ''}`;
      const tip = `${T.n}: left ${r1(m.L)}, right ${r1(m.R)} ${T.u}. ${m.g.weak ? `${Cap(SIDE[m.g.weak])} side weaker by ${m.g.v}${T.gap === 'abs' ? ` ${T.u}` : '%'}` : 'Even'}.`;
      return `<div class="sy-bf-row" title="${esc(tip)}"><span class="sy-bf-lab">${esc(T.n)}</span>
        <span class="sy-bf-l"><b class="num">${r1(m.L)}${mark('L')}</b><span class="sy-bf-track"><i style="width:${l}%"></i></span></span>
        <span class="sy-bf-r"><span class="sy-bf-track"><i style="width:${r}%"></i></span><b class="num">${r1(m.R)}${mark('R')}</b></span></div>`;
    }).join('');
    return `<div class="sy-bf" role="group" aria-label="Left and right results"><div class="sy-bf-row sy-bf-hd" aria-hidden="true"><span class="sy-bf-lab"></span><span class="sy-bf-l"><b>Left</b></span><span class="sy-bf-r"><b>Right</b></span></div>${body}</div>
      <p class="fine">Each bar is that side as a share of the better side, so tests in different units can sit together; the numbers are your results. D marks your dominant side and ▼ a weaker side worth working on. Hover a row for the gap.</p>`;
  }
  function table(s, M) {
    if (!M.length) return '';
    return `<div class="tbl-wrap"><table class="tbl compact sy-tbl"><thead><tr><th>Test</th><th class="r">Left</th><th class="r">Right</th><th class="r">Gap</th><th>Weaker</th><th></th><th>From</th></tr></thead><tbody>${M.map((m) => {
      const T = TESTS[m.t], g = m.g, D = domOf(s, T.limb);
      const gap = `${g.v}${T.gap === 'abs' ? ` ${T.u.replace(/ inward$/, '')}` : '%'}`;
      const st = g.status === 'good' ? pill('good', g.expected ? 'Expected' : 'Typical') : g.status === 'warn' ? pill('warn', 'Watch') : pill('bad', 'Work on it');
      return `<tr><td>${esc(T.n)}<span class="muted small"> · ${esc(T.u)}</span></td><td class="r num">${r1(m.L)}${D === 'L' ? ' <abbr title="Dominant side">D</abbr>' : ''}</td><td class="r num">${r1(m.R)}${D === 'R' ? ' <abbr title="Dominant side">D</abbr>' : ''}</td><td class="r num">${esc(gap)}</td><td>${g.weak ? `${SIDE[g.weak]}${D && g.weak !== D ? ' (non-dominant)' : D ? ' (dominant)' : ''}` : 'even'}</td><td>${st}</td><td class="small">${m.go && m.go !== 'symmetry' ? `<a href="#${m.go}">${esc(m.src)}</a>` : esc(m.src)}${m.d ? ` · ${esc(fmtDate(m.d))}` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  const stroke = () => `<p class="banner bad sy-stroke" role="note">${icon('sos', 15)} <b>A sudden weakness, numbness or droop on one side, or sudden trouble speaking or seeing, is an emergency.</b> Call emergency services now; don’t test or train it. <a href="#emergency">Emergency</a></p>`;

  /* ── tabs ── */
  function sidesTab(s) {
    const S = ensure(s), P = S.profile, H = handedness(P), sc = score(s), M = Object.values(sc.M).sort((a, b) => partScore(a.g) - partScore(b.g));
    const sel = (k) => `<label class="field"><span>${esc(EHI.find((x) => x[0] === k)[1])}</span><select data-change="sy-ehi" data-k="${k}"><option value="">Choose</option>${EHI_A.map(([v, l]) => `<option value="${v}" ${String(P.ehi[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
    const work = M.filter((m) => m.g.status !== 'good');
    return `<div class="grid g-2">
      ${card(`${icon('mirror', 16)} Your sides`, H ? `Laterality quotient ${H.lq > 0 ? '+' : ''}${H.lq}` : '', `
        <p class="small">${H ? `<b>${H.label}</b>` : 'Which hand do you use for each of these?'}${domFoot(s) ? ` · <b>${SIDE[domFoot(s)]}-footed</b>` : ''}${P.eye ? ` · <b>${SIDE[P.eye]} eye</b> leads` : ''}</p>
        <div class="form-grid sy-ehi">${EHI.map(([k]) => sel(k)).join('')}</div>
        <div class="form-grid">
          <label class="field"><span>Foot you kick a ball with</span><select data-change="sy-prof" data-k="foot"><option value="">Choose</option><option value="R" ${P.foot === 'R' ? 'selected' : ''}>Right</option><option value="L" ${P.foot === 'L' ? 'selected' : ''}>Left</option></select></label>
          <label class="field"><span>Eye that leads</span><select data-change="sy-prof" data-k="eye"><option value="">Not checked</option><option value="R" ${P.eye === 'R' ? 'selected' : ''}>Right</option><option value="L" ${P.eye === 'L' ? 'selected' : ''}>Left</option></select></label>
          <label class="field"><span>Your aim</span><select data-change="sy-prof" data-k="goal"><option value="even" ${P.goal !== 'sport' ? 'selected' : ''}>Even out both sides</option><option value="sport" ${P.goal === 'sport' ? 'selected' : ''}>One-sided sport: keep my dominant arm’s edge</option></select></label>
        </div>
        <p class="fine">Eye check: make a small triangle with your hands at arm’s length around a distant object, then close one eye. The eye that still sees the object in the triangle leads. Handedness by the Edinburgh inventory short form${cite(['veale14', 'oldfield71'])}.</p>`)}
      ${card('Symmetry score', sc.score != null ? `${sc.n} tests` : '', sc.score != null ? `
        <div class="sy-score"><b class="num">${sc.score}</b><span>/100</span></div>
        <p class="small">${work.length ? `${work.length} gap${work.length === 1 ? '' : 's'} worth working on: ${work.slice(0, 3).map((m) => `${esc(TESTS[m.t].n.toLowerCase())} (${SIDE[m.g.weak]} weaker)`).join(', ')}.` : 'Every gap is within the typical range.'}</p>
        <div class="row"><button class="btn sm" data-act="sy-tab" data-t="plan">See the plan</button><button class="btn ghost sm" data-act="sy-tab" data-t="test">Test again</button></div>
        <p class="fine">100 means every gap is within the typical range. Myo calls a gap typical up to about 10% (a little more when your non-dominant hand is the weaker one) and worth working on from about 15%. These are working limits, not proven injury thresholds: studies disagree on how much asymmetry matters${cite(['bishop18', 'helme21'])}.</p>` : `<p class="small">Run at least two tests to get a score. Four good ones to start: finger tapping and one-leg sway on this phone, grip strength if you have a grip meter, and the single-leg calf raise.</p><button class="btn sm" data-act="sy-tab" data-t="test">Start testing</button>`)}
    </div>
    ${card('Left and right', M.length ? `${M.length} measures` : '', `${chart(s, M)}${table(s, M)}`)}
    ${stroke()}`;
  }

  function tapPanel() {
    const T = SY.tap, other = T.hand === 'L' ? 'R' : 'L', res = T.res;
    const pad = T.phase === 'run' ? `<b class="num" id="sy-tap-n">${T.times.length}</b><span id="sy-tap-left">10.0 s</span>` : T.phase === 'done' ? `<b class="num">${res[T.hand] ? res[T.hand].taps : 0}</b><span>${Cap(SIDE[T.hand])} hand done. ${res[other] ? 'Both hands done: save below.' : `Now the ${SIDE[other]} hand.`}</span>` : `<b>Tap to start</b><span>${Cap(SIDE[T.hand])} index finger, as fast as you can for 10 seconds.</span>`;
    return `<div class="seg" role="group" aria-label="Hand"><button class="${T.hand === 'L' ? 'on' : ''}" data-act="sy-tap-hand" data-h="L" aria-pressed="${T.hand === 'L'}">Left hand</button><button class="${T.hand === 'R' ? 'on' : ''}" data-act="sy-tap-hand" data-h="R" aria-pressed="${T.hand === 'R'}">Right hand</button></div>
      <button class="fn-pad sy-pad ${T.phase}" id="sy-pad" type="button" aria-live="polite">${pad}</button>
      <p class="small">${['L', 'R'].map((h) => `${Cap(SIDE[h])}: ${res[h] ? `<b class="num">${res[h].taps}</b> taps${res[h].cv != null ? `, rhythm varies ${res[h].cv}%` : ''}` : '—'}`).join(' · ')}</p>
      <div class="row"><button class="btn sm" data-act="sy-tap-save" ${res.L && res.R ? '' : 'disabled'}>Save both hands</button>${res.L || res.R ? '<button class="btn ghost sm" data-act="sy-tap-reset">Start over</button>' : ''}</div>`;
  }
  function swayPanel() {
    const W = SY.sway, other = W.leg === 'L' ? 'R' : 'L', res = W.res;
    const has = typeof DeviceMotionEvent !== 'undefined';
    const body = W.phase === 'count' ? `<b class="num" id="sy-sw-t">3</b><span>Lift the ${SIDE[W.leg] === 'left' ? 'right' : 'left'} foot and hold still.</span>`
      : W.phase === 'run' ? `<b class="num" id="sy-sw-t">20</b><span>Standing on your ${SIDE[W.leg]} leg. Tap if your foot touches down.</span>`
      : W.phase === 'done' && W.err ? `<b>Couldn’t measure</b><span>${esc(W.err)}</span>`
      : W.phase === 'done' ? `<b class="num">${res[W.leg] ? res[W.leg].mg : '—'} mg</b><span>${Cap(SIDE[W.leg])} leg done${res[W.leg] && res[W.leg].held < 20 ? `, foot down at ${res[W.leg].held} s` : ''}. ${res[other] ? 'Both legs done: save below.' : `Now the ${SIDE[other]} leg.`}</span>`
      : `<b>Start</b><span>Phone flat against your chest, screen out, both hands on it. Stand next to a wall. A 3-second count, then 20 seconds on your ${SIDE[W.leg]} leg.</span>`;
    return `${has ? '' : '<p class="small muted">This device has no motion sensors. Open Myo on your phone, or use the one-leg stand with a timer below.</p>'}
      <div class="row"><div class="seg" role="group" aria-label="Leg"><button class="${W.leg === 'L' ? 'on' : ''}" data-act="sy-sw-leg" data-l="L" aria-pressed="${W.leg === 'L'}">Left leg</button><button class="${W.leg === 'R' ? 'on' : ''}" data-act="sy-sw-leg" data-l="R" aria-pressed="${W.leg === 'R'}">Right leg</button></div>
      <div class="seg" role="group" aria-label="Eyes"><button class="${W.eyes === 'open' ? 'on' : ''}" data-act="sy-sw-eyes" data-e="open">Eyes open</button><button class="${W.eyes === 'closed' ? 'on' : ''}" data-act="sy-sw-eyes" data-e="closed">Eyes closed</button></div></div>
      <button class="fn-pad sy-pad ${W.phase}" data-act="sy-sw-go" type="button" aria-live="polite" ${has ? '' : 'disabled'}>${body}</button>
      <p class="small">${['L', 'R'].map((h) => `${Cap(SIDE[h])}: ${res[h] ? `<b class="num">${res[h].mg}</b> mg${res[h].held < 20 ? ` (${res[h].held} s)` : ''}` : '—'}`).join(' · ')}</p>
      <div class="row"><button class="btn sm" data-act="sy-sw-save" ${res.L && res.R ? '' : 'disabled'}>Save both legs</button>${res.L || res.R ? '<button class="btn ghost sm" data-act="sy-sw-reset">Start over</button>' : ''}</div>`;
  }
  function testTab(s) {
    const S = ensure(s), R = recovering(s), M = measures(s);
    const last = (t) => { const m = M[t]; return m ? `L ${r1(m.L)} · R ${r1(m.R)} ${TESTS[t].u}, ${fmtDate(m.d)}` : 'not tested'; };
    if (R) return `${card(`${icon('alert', 16)} Tests paused`, '', `<p class="small">You are recovering from ${esc(R.name || 'your procedure')}${R.daysSince != null ? ` (day ${R.daysSince})` : ''}. Hops, one-leg tests and strength tests load the healing area, so Myo pauses them until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'in Procedure care')}. Follow the rehab plan your team gave you.</p>`)}${stroke()}`;
    const typed = TYPED.map((t) => { const T = TESTS[t]; return `<details class="sy-test" ${SY.open === t ? 'open' : ''}><summary><b>${esc(T.n)}</b> <span class="muted small">${esc(last(t))}</span></summary>
      <p class="small">${esc(T.how)}${cite(T.src)}</p>
      <form data-submit="sy-typed" data-t="${t}" class="form-grid"><label class="field"><span>Left (${esc(T.u)})</span><input name="L" type="number" min="0" max="${T.cap || 999}" step="0.1" inputmode="decimal" required></label><label class="field"><span>Right (${esc(T.u)})</span><input name="R" type="number" min="0" max="${T.cap || 999}" step="0.1" inputmode="decimal" required></label><label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}" max="${dayKey()}"></label><div class="form-end"><button class="btn sm">Save</button></div></form></details>`; }).join('');
    const hist = S.tests.slice().sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 30);
    return `<p class="small">Warm up for 5 minutes first. Test both sides the same way, and stop any test that hurts.</p>
      <div class="grid g-2">
        ${card(`${icon('target', 16)} Finger tapping`, last('tap'), `<p class="small">${esc(TESTS.tap.how)}${cite(TESTS.tap.src)}</p>${tapPanel()}`)}
        ${card(`${icon('motion', 16)} One-leg sway`, last('sway'), `<p class="small">${esc(TESTS.sway.how)}${cite(TESTS.sway.src)}</p>${swayPanel()}`)}
      </div>
      ${card('Typed tests', `${TYPED.filter((t) => M[t]).length} of ${TYPED.length} done`, `<p class="small">Tests with a tape, a timer or a grip meter. Open one to see how to do it.</p>${typed}`)}
      ${card('From other pages', '', `<ul class="sy-from small">
        <li><b>Knee tracking</b> · ${esc(last('valgus'))}. <a href="#motion">Motion lab</a>: an overhead squat, or a single-leg squat on each leg.</li>
        <li><b>Arm, thigh and calf girths</b> · ${esc(M.armG || M.thighG || M.calfG ? 'from your latest scan' : 'no scan yet')}. <a href="#bodyscan">3D body scan</a>.</li>
        <li><b>Form check</b> reads each arm separately on raises and presses filmed from the front: <a href="#ar">Form check</a>.</li></ul>`)}
      ${hist.length ? card('Saved results', `${S.tests.length}`, `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Test</th><th class="r">Left</th><th class="r">Right</th><th></th></tr></thead><tbody>${hist.map((x) => `<tr><td class="num">${esc(fmtDate(x.d))}</td><td>${esc((TESTS[x.t] || { n: x.t }).n)}${x.extra && x.extra.eyes ? ` <span class="muted small">eyes ${esc(x.extra.eyes)}</span>` : ''}</td><td class="r num">${r1(x.L)}</td><td class="r num">${r1(x.R)}</td><td class="r"><button class="link small" data-act="sy-del" data-id="${esc(x.id)}" aria-label="Delete this result">Delete</button></td></tr>`).join('')}</tbody></table></div>`) : ''}
      ${stroke()}`;
  }

  function planTab(s) {
    const S = ensure(s), PL = plan(s), k = dayKey(), tk = S.ticks[k] || {};
    if (PL.paused) return `${card(`${icon('alert', 16)} Plan paused`, '', `<p class="small">You are recovering from ${esc(PL.rec.name || 'your procedure')}${PL.rec.daysSince != null ? ` (day ${PL.rec.daysSince})` : ''}. Myo won’t plan training until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'in Procedure care')}.</p>
      <p class="small">If one arm or leg can’t be trained, training the other side helped keep strength in it in studies (cross-education)${cite(['farthing09', 'magnus13', 'hendy12'])}. Ask your surgeon or physiotherapist whether that’s right for you before you try it.</p>`)}${nutrition()}${stroke()}`;
    if (!PL.items.length) return `${card('Plan', '', PL.n ? '<p class="small">Every gap Myo has is within the typical range, so there’s nothing to even out. Keep training both sides and retest in a month. To keep improving your non-dominant hand anyway, pick skills on the Retrain tab.</p>' : '<p class="small">Run a few tests first: the plan is built from your own gaps.</p><button class="btn sm" data-act="sy-tab" data-t="test">Start testing</button>')}${nutrition()}${stroke()}`;
    const week = []; for (let i = 0; i < 7; i++) { const d = dayKey(OS.addDays(new Date(), -i)); week.push(S.ticks[d] || {}); }
    const items = PL.items.map((it) => {
      const done = week.filter((w) => w[it.id]).length;
      const why = it.why.map((m) => { const T = TESTS[m.t]; return `${esc(T.n)}: ${SIDE[m.g.weak]} weaker by ${m.g.v}${T.gap === 'abs' ? ` ${esc(T.u.replace(/ inward$/, ''))}` : '%'}`; }).join(' · ');
      const ex = it.ex.map((id) => OS.exlib && OS.exlib.byId(id)).filter(Boolean);
      return `<li class="sy-item"><label class="sy-tick"><input type="checkbox" data-change="sy-tick" data-id="${it.id}" ${tk[it.id] ? 'checked' : ''} ${it.id === 'retest' ? 'disabled' : ''}> <b>${esc(it.title)}</b></label>
        ${why ? `<p class="small muted">${why}</p>` : ''}<p class="small">${esc(it.dose)}${it.due ? ` Due ${esc(fmtDate(it.due))}.` : ''}${cite(it.src)}</p>
        ${ex.length ? `<p class="small">${ex.map((e) => `<span class="chip-btn">${esc(e.name)}</span>`).join(' ')} <button class="link small" data-act="sy-add" data-id="${it.id}">Add to today’s session</button></p>` : ''}
        ${it.days ? `<p class="fine">This week: ${done} of ${it.days} day${it.days === 1 ? '' : 's'}</p>` : ''}</li>`;
    }).join('');
    return `${card(`${icon('target', 16)} Your plan`, `${PL.items.length - 1} part${PL.items.length === 2 ? '' : 's'}`, `<p class="small">Built from the gaps worth working on. Tick each part on the days you do it.</p><ol class="sy-plan">${items}</ol>
      <p class="fine">Training one side on its own evened out the legs better than two-legged training in a trial with basketball players${cite(['gonzalo17'])}; the extra sets for the weaker side follow that idea. Two-legged lifts still build strength well, so keep them too${cite(['speirs16'])}. Keep the stronger side training: the aim is to bring the weaker side up, not the stronger side down.</p>`)}
      ${nutrition()}${stroke()}`;
  }
  function nutrition() {
    return card('Supplements, peptides and drugs', '', `<p class="small"><b>No supplement, peptide or drug evens out your two sides; practice and training do.</b> Getting enough protein supports the strength you gain from training${cite(['morton18'])}. For creatine, trials on memory and thinking are mixed${cite(['avgerinos18'])}.</p>
      <p class="small">Clinics online sell compounded peptides such as sermorelin and NAD+ shots as performance treatments. These are prescription treatments: Myo doesn’t recommend, start or dose them, and none has been shown to fix a left-right imbalance. If you’re considering one, talk with your own doctor.</p>
      <p class="fine">Further reading on supplement evidence: ${EXAMINE.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`).join(' · ')} (Examine.com, an independent research summary site).</p>`);
  }

  const SKILLS = [['write', 'Writing', 'A sentence a day with the non-dominant hand: slowly and neatly first, then a little faster.'], ['brush', 'Brushing teeth', 'Every morning and night with the non-dominant hand.'], ['eat', 'Eating', 'One meal a day with the fork or spoon in the non-dominant hand.'],
    ['throw', 'Throw and catch', 'Against a wall, 5 minutes: underarm first, then overarm.'], ['dribble', 'Dribbling', 'A ball, standing then walking, non-dominant hand or foot only.'], ['mouse', 'Mouse', 'Switch the mouse to the other side for an hour of easy work.'],
    ['kick', 'Kicking', 'Pass a ball against a wall with the other foot, 5 minutes.'], ['tap', 'Tapping drill', 'Three 10-second tapping rounds with the non-dominant hand on the Test tab.'], ['sport', 'Your sport skill', 'A skill from your sport, done on the non-dominant side at an easy pace.']];
  function retrainTab(s) {
    const S = ensure(s), k = dayKey(), D = domHand(s), nd = D ? (D === 'R' ? 'L' : 'R') : null;
    const taps = S.tests.filter((x) => x.t === 'tap' && num(x.L) && num(x.R)).sort((a, b) => (a.d < b.d ? -1 : 1));
    const prog = nd && taps.length ? taps.map((x) => ({ d: x.d, v: Math.round((x[nd] / Math.max(1, x[D])) * 100) })) : [];
    const d7 = dayKey(OS.addDays(new Date(), -6)), wk = S.practice.filter((p) => p.d >= d7), mins = wk.reduce((a, p) => a + (+p.min || 0), 0);
    const days = new Set(wk.map((p) => p.d)).size;
    const weeks = []; for (let i = 7; i >= 0; i--) { const a = dayKey(OS.addDays(new Date(), -7 * i - 6)), b = dayKey(OS.addDays(new Date(), -7 * i)); weeks.push(S.practice.filter((p) => p.d >= a && p.d <= b).reduce((x, p) => x + (+p.min || 0), 0)); }
    const mx = Math.max(30, ...weeks);
    const bars = `<svg viewBox="0 0 320 90" class="sy-wk" role="img" aria-label="Practice minutes per week, last 8 weeks">${weeks.map((m, i) => `<g><title>${m} minutes</title><rect x="${8 + i * 39}" y="${70 - (m / mx) * 60}" width="28" height="${Math.max(1, (m / mx) * 60)}" rx="4" class="sy-L"/><text x="${22 + i * 39}" y="84" text-anchor="middle" class="sy-v">${m}</text></g>`).join('')}</svg>`;
    const R = recovering(s);
    return `<div class="grid g-2">
      ${card(`${icon('neural', 16)} Retrain your non-dominant side`, nd ? `Non-dominant: ${SIDE[nd]} hand` : '', `
        <p class="small">Practice makes the non-dominant hand and leg faster, steadier and stronger, and some of what one side learns carries across to the other${cite(['manca17', 'green18'])}. It doesn’t switch which hand leads, and Myo never tries to change your handedness.</p>
        <p class="small"><b>Pick the skills you’ll practise:</b></p>
        <div class="sy-skills">${SKILLS.map(([id, n, h]) => `<label class="sy-skill"><input type="checkbox" data-change="sy-skill" data-id="${id}" ${S.skills.includes(id) ? 'checked' : ''}> <b>${esc(n)}</b> <span class="muted small">${esc(h)}</span></label>`).join('')}</div>
        <form data-submit="sy-practice" class="form-grid"><label class="field"><span>Skill</span><select name="skill">${SKILLS.filter(([id]) => !S.skills.length || S.skills.includes(id)).map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></label>
          <label class="field"><span>Minutes</span><input name="min" type="number" min="1" max="180" value="10" inputmode="numeric" required></label>
          <label class="field"><span>How hard</span><select name="hard"><option value="1">Too easy</option><option value="2" selected>Just right: some mistakes</option><option value="3">Too hard</option></select></label>
          <div class="form-end"><button class="btn sm">Log practice</button></div></form>
        <p class="small">This week: <b class="num">${mins}</b> minutes on <b class="num">${days}</b> day${days === 1 ? '' : 's'}.${wk.length && wk.filter((p) => +p.hard === 1).length > wk.length / 2 ? ' Most sessions felt too easy: make them harder (faster, smaller targets, eyes off the hand).' : wk.length && wk.filter((p) => +p.hard === 3).length > wk.length / 2 ? ' Most sessions felt too hard: slow down until you make only a few mistakes.' : ''}</p>${bars}`)}
      ${card('Non-dominant hand progress', prog.length ? `${prog.length} tapping test${prog.length === 1 ? '' : 's'}` : '', prog.length ? `
        <p class="small">Your ${SIDE[nd]} hand taps at <b class="num">${prog[prog.length - 1].v}%</b> of your ${SIDE[D]} hand${prog.length > 1 ? `, from ${prog[0].v}% on ${esc(fmtDate(prog[0].d))}` : ''}.</p>
        <ul class="sy-prog small">${prog.slice(-6).map((p) => `<li><span class="num">${esc(fmtDate(p.d))}</span><span class="sy-bar"><i style="width:${clamp(p.v, 0, 120) / 1.2}%"></i></span><b class="num">${p.v}%</b></li>`).join('')}</ul>
        <p class="fine">The dominant hand is usually a little faster${cite(['ruff93'])}, so the aim is to close the gap, not to pass it. Retest weekly at the same time of day.</p>` : `<p class="small">${D ? 'Do the finger tapping test on the Test tab to track your non-dominant hand.' : 'Answer the handedness questions on Your sides, then do the finger tapping test.'}</p>`)}
    </div>
    ${card('How the nervous system rewires with practice', '', `<ul class="bk-how">
      <li><b>Use it and it improves; skip it and it fades.</b> Skills change the brain’s wiring only when practised, and they fade without practice${cite(['kleim08'])}.</li>
      <li><b>Specific, repeated, hard enough.</b> You get better at what you practise, it takes many repetitions over weeks, and practice should be challenging enough to make some mistakes${cite(['kleim08'])}.</li>
      <li><b>Sleep sets it in.</b> After a night’s sleep, a practised finger sequence was about 20% faster with no loss of accuracy; the same hours awake gave no gain${cite(['walker02'])}. Practise in the evening when you can.</li>
      <li><b>A short hard effort after practice.</b> One bout of intense exercise right after practice improved how well a skill was kept a week later${cite(['roig12'])}; exercise also raises BDNF, a growth factor for nerve cells${cite(['szuhany15'])}.${R ? ' <i>Paused while you recover from surgery.</i>' : ''}</li>
      <li><b>Rehearse in your head.</b> Imagining strong contractions built strength in trials, less than real training but more than nothing: about 15 minutes, 3 times a week${cite(['paravlic18', 'rang04'])}.</li>
      </ul>`)}
    ${card('If one side can’t train', '', `<p class="small">Training one limb also made the untrained limb stronger, by about 12% on average across 31 studies${cite(['manca17'])}. With an arm in a cast, training the free arm kept the cast arm’s strength, and after wrist fractures it sped up recovery of strength and movement${cite(['farthing09', 'magnus13'])}. After an injury or surgery, ask your doctor or physiotherapist before you do this.</p>
      <p class="small">Mirror therapy, where a mirror makes the moving hand look like the other one, is a clinical treatment after stroke with moderate-quality evidence${cite(['thieme18'])}. Do it with a therapist.</p>`)}
    ${stroke()}`;
  }

  function howTab() {
    return `${card('How it works', '', `<ul class="bk-how">
      <li><b>The gap.</b> For each test, the difference between sides as a percentage of the better side (in centimetres or degrees for reach, ankle bend and knee tracking). The weaker side is the lower score, or the higher one where less is better (sway, knee drift).</li>
      <li><b>Typical or worth working on.</b> Myo’s working limits: up to about 10% is typical and from about 15% is worth working on. Grip and tapping allow more (worth working on from 20%, and 5 points more again when the non-dominant hand is the weaker one), because the dominant hand is normally ahead: grip was about 13% stronger in right-handers, with left-handers about even${cite(['petersen89'])}. Reach on one leg uses 4 cm, the difference linked to more leg injuries in high-school basketball players${cite(['plisky06'])}. After knee ligament injuries, hop scores under 85% of the other leg were classed as abnormal${cite(['noyes91'])}.</li>
      <li><b>How much it matters.</b> Strength differences have been linked to poorer jumping, kicking and cycling, but only in associative studies${cite(['bishop18'])}. Across 31 studies, the link between leg asymmetry and injury was moderate to low quality and inconsistent${cite(['helme21'])}. In professional footballers, correcting hamstring strength imbalances brought injury rates back to normal${cite(['croisier08'])}. Asymmetry also changes from test to test, so Myo looks across several${cite(['bishop20'])}.</li>
      <li><b>Both legs together.</b> Many people produce less force with both limbs at once than their two single limbs add up to, though it varies from person to person (the bilateral deficit), so single-limb tests are the fair comparison${cite(['skarabot16'])}.</li>
      <li><b>Symmetry score.</b> Each test scores 100 inside the typical range, 70 at the working limit and less beyond it; scan girths count half. Results older than 6 months are left out.</li>
      <li><b>Phone tests.</b> Tapping counts touches in 10 seconds and how much the rhythm varies. Sway uses the phone’s motion sensors: the root mean square of side-to-side and front-to-back movement after the first second, in thousandths of g. Phone accelerometers measure standing sway validly${cite(['kosse15'])}; compare yourself with yourself, on the same phone. Nothing but the numbers is saved.</li>
      <li><b>Not a diagnosis.</b> Training estimates. A new difference between sides with pain, swelling, numbness or tingling needs a clinician, and a sudden one needs emergency care.</li></ul>`)}
      ${card('Sources', `${Object.keys(SRC).length}`, `<ol class="bs-src">${Object.keys(SRC).map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ol>`)}
      ${stroke()}`;
  }

  OS.register('symmetry', {
    title: 'Symmetry lab', icon: 'mirror',
    render(s) {
      ensure(s);
      const body = { sides: sidesTab, test: testTab, plan: planTab, retrain: retrainTab, how: howTab }[SY.tab] || sidesTab;
      return `${OS.ui.head('Left, right and the nervous system', 'Symmetry lab', 'Find the differences between your left and right sides, train the weaker side, and build skill on your non-dominant side, with every step linked to its research.')}
        <div class="seg kt-tabs" role="group" aria-label="Symmetry lab">${TABS.map(([k, l]) => `<button class="${SY.tab === k ? 'on' : ''}" data-act="sy-tab" data-t="${k}" aria-pressed="${SY.tab === k}">${l}</button>`).join('')}</div>
        ${body(s)}`;
    },
    mount(root) {
      const pad = root.querySelector('#sy-pad');
      const onDown = (e) => { if (e.isPrimary === false) return; e.preventDefault(); tapHit(); };
      if (pad) pad.addEventListener('pointerdown', onDown);
      return () => { if (pad) pad.removeEventListener('pointerdown', onDown); if (location.hash !== '#symmetry') { stopTap(); stopSway(); } };
    }
  });

  /* ── tapping run-time ── */
  function stopTap() { const T = SY.tap; if (T.iv) clearInterval(T.iv); T.iv = 0; if (T.phase === 'run') T.phase = 'idle'; }
  function tapHit() {
    const T = SY.tap;
    if (T.phase === 'run') { T.times.push(now() - T.t0); const n = document.getElementById('sy-tap-n'); if (n) n.textContent = T.times.length; return; }
    if (T.phase === 'done' && T.res[T.hand] && T.res[T.hand === 'L' ? 'R' : 'L']) return;
    if (T.phase === 'done') T.hand = T.hand === 'L' ? 'R' : 'L';
    T.phase = 'run'; T.times = [0]; T.t0 = now(); OS.render();
    T.iv = setInterval(() => {
      const left = 10 - (now() - T.t0) / 1000, el = document.getElementById('sy-tap-left');
      if (el) el.textContent = `${Math.max(0, left).toFixed(1)} s`;
      if (left <= 0) tapEnd();
    }, 100);
  }
  function tapEnd() { const T = SY.tap; clearInterval(T.iv); T.iv = 0; T.res[T.hand] = tapStats(T.times); T.phase = 'done'; OS.render(); }
  OS.act('sy-tap-hand', (el) => { stopTap(); SY.tap.hand = el.dataset.h; SY.tap.phase = 'idle'; OS.render(); });
  OS.act('sy-tap-reset', () => { stopTap(); SY.tap.res = {}; SY.tap.phase = 'idle'; OS.render(); });
  OS.act('sy-tap-save', () => {
    const r = SY.tap.res; if (!r.L || !r.R) return;
    OS.update((s) => {
      ensure(s).tests.push({ id: uid(), t: 'tap', d: dayKey(), L: r.L.taps, R: r.R.taps, extra: { cvL: r.L.cv, cvR: r.R.cv } });
      // the dominant hand's count also feeds Human function's tapping test (nervous system readiness)
      const D = domHand(s) || (r.L.taps > r.R.taps ? 'L' : 'R');
      if (!s.fn && !s.sample) s.fn = { checkins: [], tests: [], analysis: null, shareNotes: false };   // same shape as Human function makes
      if (s.fn && Array.isArray(s.fn.tests)) s.fn.tests.push({ t: 'tap', v: r[D].taps, d: dayKey() });
    });
    if (OS.logEvent) OS.logEvent('training', 'Finger tapping, both hands', `left ${r.L.taps}, right ${r.R.taps} taps in 10 s`, { route: 'symmetry' });
    SY.tap.res = {}; SY.tap.phase = 'idle'; OS.toast('Saved: finger tapping, both hands.'); OS.render();
  });

  /* ── sway run-time ── */
  function stopSway() { const W = SY.sway; if (W.on) window.removeEventListener('devicemotion', W.on); W.on = null; if (W.iv) clearInterval(W.iv); W.iv = 0; if (W.phase === 'run' || W.phase === 'count') W.phase = 'idle'; }
  function tone(f, ms) { try { const c = SY.ac || (SY.ac = new (window.AudioContext || window.webkitAudioContext)()); const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + ms / 1000); } catch { /* no audio */ } }
  async function swayGo() {
    const W = SY.sway;
    if (W.phase === 'run') { swayEnd(r1((now() - W.t0) / 1000)); return; }
    if (W.phase === 'count') return;
    if (W.phase === 'done' && W.res[W.leg] && !W.res[W.leg === 'L' ? 'R' : 'L']) W.leg = W.leg === 'L' ? 'R' : 'L';
    W.err = '';
    if (typeof DeviceMotionEvent === 'undefined') return;
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { const p = await DeviceMotionEvent.requestPermission(); if (p !== 'granted') { W.phase = 'done'; W.err = 'Motion access wasn’t allowed. Allow it in your browser settings and try again.'; OS.render(); return; } } catch { W.phase = 'done'; W.err = 'Motion access wasn’t allowed.'; OS.render(); return; }
    }
    W.samples = []; W.phase = 'count'; W.t0 = now(); OS.render(); tone(660, 120);
    let gx = null, gy = null, gz = null;
    W.on = (e) => {
      if (W.phase !== 'run') return;
      let a = e.acceleration;
      if (!a || a.x == null) {   // no gravity-free signal: take gravity out with a slow running mean
        const g = e.accelerationIncludingGravity; if (!g || g.x == null) return;
        if (gx == null) { gx = g.x; gy = g.y; gz = g.z; }
        gx += 0.02 * (g.x - gx); gy += 0.02 * (g.y - gy); gz += 0.02 * (g.z - gz);
        a = { x: g.x - gx, y: g.y - gy, z: g.z - gz };
      }
      W.samples.push({ t: now() - W.t0, x: +a.x || 0, y: +a.y || 0, z: +a.z || 0 });
    };
    window.addEventListener('devicemotion', W.on);
    W.iv = setInterval(() => {
      const el = document.getElementById('sy-sw-t'), t = (now() - W.t0) / 1000;
      if (W.phase === 'count') { if (el) el.textContent = Math.max(1, Math.ceil(3 - t)); if (t >= 3) { W.phase = 'run'; W.t0 = now(); tone(880, 200); OS.render(); } return; }
      if (el) el.textContent = Math.max(0, Math.ceil(20 - t));
      if (t >= 20) swayEnd(20);
    }, 100);
  }
  function swayEnd(held) {
    const W = SY.sway; const samples = W.samples; stopSway(); tone(1320, 200);
    const st = swayStats(samples, held);
    if (!st) { W.phase = 'done'; W.err = held < 3 ? 'The foot touched down too early to measure. Try again next to a wall.' : 'No motion data arrived. Check that motion access is allowed.'; OS.render(); return; }
    W.res[W.leg] = { mg: st.mg, held: Math.min(20, held), hz: st.hz }; W.phase = 'done'; OS.render();
  }
  OS.act('sy-sw-go', () => { swayGo(); });
  OS.act('sy-sw-leg', (el) => { stopSway(); SY.sway.leg = el.dataset.l; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-eyes', (el) => { stopSway(); SY.sway.eyes = el.dataset.e; SY.sway.res = {}; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-reset', () => { stopSway(); SY.sway.res = {}; SY.sway.phase = 'idle'; OS.render(); });
  OS.act('sy-sw-save', () => {
    const W = SY.sway, r = W.res; if (!r.L || !r.R) return;
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t: 'sway', d: dayKey(), L: r.L.mg, R: r.R.mg, extra: { eyes: W.eyes, heldL: r.L.held, heldR: r.R.held } }); });
    if (OS.logEvent) OS.logEvent('training', 'One-leg sway, both legs', `left ${r.L.mg} mg, right ${r.R.mg} mg, eyes ${W.eyes}`, { route: 'symmetry' });
    W.res = {}; W.phase = 'idle'; OS.toast('Saved: one-leg sway, both legs.'); OS.render();
  });

  /* ── other actions ── */
  OS.act('sy-tab', (el) => { SY.tab = el.dataset.t; OS.render(); window.scrollTo(0, 0); });
  OS.change('sy-ehi', (el) => { const v = el.value; OS.update((s) => { const P = ensure(s).profile; if (v === '') delete P.ehi[el.dataset.k]; else P.ehi[el.dataset.k] = +v; }); });
  OS.change('sy-prof', (el) => { const v = el.value; OS.update((s) => { ensure(s).profile[el.dataset.k] = v; }); });
  OS.act('sy-typed', (f) => {
    const t = f.dataset.t, T = TESTS[t]; if (!T) return;
    const L = +f.elements.L.value, R = +f.elements.R.value, d = f.elements.d.value || dayKey();
    if (!(L >= 0 && R >= 0) || (T.cap && (L > T.cap || R > T.cap))) { OS.toast('Type a result for each side.'); return; }
    if (d > dayKey()) { OS.toast('The date can’t be in the future.'); return; }
    SY.open = t;
    OS.update((s) => { ensure(s).tests.push({ id: uid(), t, d, L: r1(L), R: r1(R) }); });
    if (OS.logEvent) OS.logEvent('training', T.n, `left ${r1(L)}, right ${r1(R)} ${T.u}`, { route: 'symmetry' });
    OS.toast(`Saved: ${T.n.toLowerCase()}.`);
  });
  OS.act('sy-del', (el) => { if (!confirm('Delete this result?')) return; OS.update((s) => { const S = ensure(s); S.tests = S.tests.filter((x) => x.id !== el.dataset.id); }); });
  OS.change('sy-tick', (el) => { const on = !!el.checked; OS.update((s) => { const S = ensure(s), k = dayKey(); S.ticks[k] = S.ticks[k] || {}; if (on) S.ticks[k][el.dataset.id] = true; else delete S.ticks[k][el.dataset.id]; const keep = dayKey(OS.addDays(new Date(), -60)); Object.keys(S.ticks).forEach((d) => { if (d < keep) delete S.ticks[d]; }); }); });
  OS.act('sy-add', (el) => {
    const a = ACT[el.dataset.id]; if (!a || !OS.exlib) return;
    const ex = a.ex.slice(0, 2).map((id) => OS.exlib.byId(id)).filter(Boolean);
    ex.forEach((e) => OS.exlib.addToSession(e));
    if (ex.length) OS.toast(`Added ${ex.map((e) => e.name).join(' and ')} to today’s session. Weaker side first.`);
  });
  OS.change('sy-skill', (el) => { const on = !!el.checked; OS.update((s) => { const S = ensure(s); S.skills = S.skills.filter((x) => x !== el.dataset.id); if (on) S.skills.push(el.dataset.id); }); });
  OS.act('sy-practice', (f) => {
    const min = +f.elements.min.value; if (!(min >= 1 && min <= 180)) return;
    OS.update((s) => { const S = ensure(s); S.practice.push({ d: dayKey(), skill: f.elements.skill.value, min: Math.round(min), hard: +f.elements.hard.value }); S.practice = S.practice.slice(-400); });
    OS.toast(`Logged ${Math.round(min)} minutes of practice.`);
  });

  /* ── read-only views for the engines (Insights, Myo AI) ── */
  OS.symmetry = {
    // the four-week retest, for the calendar in Care (none while recovering from surgery)
    calendar(s) { const r = plan(s).items.find((i) => i.id === 'retest'), on = dayKey(); return r && r.due ? [{ d: r.due < on ? on : r.due, title: 'Repeat your symmetry tests', cat: 'Training' }] : []; },
    TESTS, SRC, ensure, handedness, gapOf, measures, score, history, plan, tapStats, swayStats,
    // for Myo AI: dominance, the score and the largest gaps
    summary(s) {
      const S = ensure(s), H = handedness(S.profile), sc = score(s);
      const gaps = Object.values(measures(s)).filter((m) => m.g).sort((a, b) => partScore(a.g) - partScore(b.g)).slice(0, 5)
        .map((m) => ({ test: TESTS[m.t].n, left: m.L, right: m.R, unit: TESTS[m.t].u, weakerSide: m.g.weak ? SIDE[m.g.weak] : 'even', gap: `${m.g.v}${TESTS[m.t].gap === 'abs' ? ` ${TESTS[m.t].u}` : '%'}`, status: m.g.status === 'good' ? 'typical' : m.g.status === 'warn' ? 'watch' : 'work on it', date: m.d }));
      const d7 = dayKey(OS.addDays(new Date(), -6));
      if (!gaps.length && !H && !S.practice.length) return null;
      return { score: sc.score, dominantHand: H ? H.label : null, lateralityQuotient: H ? H.lq : null, dominantFoot: domFoot(s) ? SIDE[domFoot(s)] : null, aim: S.profile.goal === 'sport' ? 'one-sided sport' : 'even out both sides', gaps, nonDominantPracticeMinutes7d: S.practice.filter((p) => p.d >= d7).reduce((a, p) => a + (+p.min || 0), 0) };
    },
    status(s) {
      const sc = score(s);
      return sc.score != null ? [`Symmetry ${sc.score}/100 · ${sc.n} tests`, sc.score >= 85 ? 'good' : 'warn'] : ['Test your left and right sides', 'muted'];
    }
  };
})();
