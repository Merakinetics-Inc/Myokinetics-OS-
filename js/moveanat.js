/* ═══ MYO — MOVEMENT ANATOMY: inside five lifts, the levers that decide how hard a muscle works ═══
   Pick a movement (biceps curl, push-up, calf raise, squat, hip hinge) and drag the joint, press Play, or let the
   camera follow your own joint (MoveNet, js/ar.js; frames are analysed on the device and never stored). A schematic
   joint shows the bones, the working muscle and its tendon, the muscle's lever (its moment arm) and the load's lever,
   and the numbers update as the joint moves: joint angle, both levers, joint torque, the muscle or tendon force in
   newtons and in body weights, and how far the muscle has shortened or lengthened. A force curve across the range
   shows where the movement is hardest. Tap a muscle, tendon, bone, joint or the load for its card.
   The model: segment lengths and masses scaled from height and weight with standard anthropometric ratios, moment
   arms from published curves (Murray 1995 elbow, Maganaris 1998 Achilles, Krevolin 2004 patellar tendon, Nemeth
   1985 hip extensors), static and planar. A teaching model, not a measurement of your body; OpenSim-style models do
   the full job. Saved ranges stay on this device (localStorage "myo-moveanat"); Myo AI gets numbers only.
   After surgery, camera tracking is paused until the surgical team's go-ahead is recorded; the diagrams stay open. */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-moveanat';
  let MEM = null;
  const read = () => { if (MEM) return MEM; try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); MEM = null; } catch { MEM = d; } };
  function data() {
    const d = read();
    d.log = Array.isArray(d.log) ? d.log.filter((x) => x && typeof x.d === 'string' && MOVES[x.move]) : [];
    d.prefs = Object.assign({ move: 'curl', kg: {}, legs: 1 }, d.prefs || {});
    return d;
  }
  const save = (fn) => { const d = data(); fn(d); d.log = d.log.slice(-100); write(d); };
  const G = 9.81, R = Math.PI / 180;

  const SRC = {
    murray95: ['Variation of muscle moment arms with elbow and forearm position', 7775488, 'Murray 1995'],
    murray02: ['Scaling of peak moment arms of elbow muscles with upper extremity bone dimensions', 11747879, 'Murray 2002'],
    magan98: ['Changes in Achilles tendon moment arm from rest to maximum isometric plantarflexion: in vivo observations in man', 9660906, 'Maganaris 1998'],
    magan00: ['In vivo measurement-based estimations of the human Achilles tendon moment arm', 11138576, 'Maganaris 2000'],
    finni: ['Achilles tendon loading during walking: application of a novel optic fiber technique', 9535592, 'Finni 1998'],
    hebert: ['Scientific bases and clinical utilisation of the calf-raise test', 19897168, 'Hébert-Losier 2009'],
    krev: ['Moment arm of the patellar tendon in the human knee', 15047009, 'Krevolin 2004'],
    escam: ['Knee biomechanics of the dynamic squat exercise', 11194098, 'Escamilla 2001'],
    bryan: ['Effect of squat depth and barbell load on relative muscular effort in squatting', 22797000, 'Bryanton 2012'],
    ebben: ['Kinetic analysis of several variations of push-ups', 21873902, 'Ebben 2011'],
    nemeth: ['In vivo moment arm lengths for hip extensor muscles at different angles of hip flexion', 3988782, 'Németh 1985'],
    gordon: ['The variation in isometric tension with sarcomere length in vertebrate muscle fibres', 5921536, 'Gordon 1966'],
    lieber: ['Clinical significance of skeletal muscle architecture', 11210948, 'Lieber 2001'],
    delp: ['OpenSim: open-source software to create and analyze dynamic simulations of movement', 18018689, 'Delp 2007'],
    pedrosa: ['Training in the initial range of motion promotes greater muscle adaptations than at final in the arm curl', 36828324, 'Pedrosa 2023']
  };
  const pm = (k) => `https://pubmed.ncbi.nlm.nih.gov/${SRC[k][1]}/`;
  const cite = (keys) => ` <span class="pr-cite">(${keys.map((k) => `<a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][2])}</a>`).join('; ')})</span>`;

  /* ── body: segment lengths (m) and masses from height (m) and weight (kg), standard anthropometric ratios ── */
  function body(h, w) {
    const s = h / 1.75;
    return { h, w, s, upper: 0.186 * h, fore: 0.146 * h, grip: 0.2 * h, palm: 0.16 * h, thigh: 0.245 * h, shank: 0.246 * h, fore2ball: 0.074 * h, heel2ball: 0.106 * h, trunk: 0.288 * h, arm: 0.386 * h, midfoot: 0.035 * h };
  }

  /* ── the five movements. a = joint angle in degrees; B = body; kg = added load; legs (calf raise) ── */
  const MOVES = {
    curl: {
      n: 'Biceps curl', joint: 'Elbow', what: 'Elbow bend', lo: 0, hi: 145, from: 10, to: 135, muscle: 'Biceps', grows: 'shortens', loadN: 'Dumbbell', kgs: [0, 5, 10, 15, 20], kg0: 10,
      marm: (a, B) => (0.016 + 0.030 * Math.sin(Math.PI * a / 200)) * B.s,
      larm: (a, B) => B.grip * Math.sin(a * R),
      torque: (a, B, kg) => G * (kg * B.grip + 0.022 * B.w * 0.682 * B.fore) * Math.sin(a * R),
      cam: ['shoulder', 'elbow', 'wrist'], camTip: 'Stand side-on to the camera with your whole arm in frame.',
      parts: {
        muscle: ['Biceps brachii', 'Two heads start on the shoulder blade and join into one muscle that bends the elbow and turns the palm up. Brachialis, underneath, bends the elbow whatever the palm does.'],
        tendon: ['Distal biceps tendon', 'Carries the biceps\' pull to the radius, a few centimetres below the elbow. It can tear with a sudden heavy load on a bent elbow.'],
        bone: ['Humerus, radius and ulna', 'The upper arm bone stays still; the forearm bones swing around the elbow like a door on its hinge.'],
        joint: ['Elbow', 'A hinge joint: the ulna wraps around a spool on the end of the humerus, so it moves in one plane.'],
        load: ['Dumbbell and forearm', 'Their weight acts straight down. Its lever is the horizontal distance from the elbow, longest when the forearm is level.']
      },
      facts: () => [`The biceps attaches about 4–5 cm from the elbow at its best angle and under 2 cm with the arm straight, and its lever scales with arm size.${cite(['murray95', 'murray02'])}`,
        'The dumbbell\'s lever is 20 cm or more when the forearm is level, so the biceps pulls many times the weight in your hand.',
        `The curl is hardest around 90–100°, where the dumbbell's lever is longest. One trial found curls in the first, arm-straighter half of the range built more muscle than the last half.${cite(['pedrosa'])}`]
    },
    pushup: {
      n: 'Push-up', joint: 'Elbow', what: 'Elbow bend', lo: 0, hi: 100, from: 5, to: 90, muscle: 'Triceps', grows: 'lengthens', loadN: 'Weight vest', kgs: [0, 5, 10, 20], kg0: 0,
      marm: (a, B) => (0.021 - 0.003 * a / 100) * B.s,
      larm: (a, B) => { const f = (180 - a) * R, D = Math.sqrt(B.upper ** 2 + B.palm ** 2 - 2 * B.upper * B.palm * Math.cos(f)); return D ? B.upper * B.palm * Math.sin(f) / D : 0; },
      torque(a, B, kg) { return 0.32 * (B.w + kg) * G * this.larm(a, B); },
      cam: ['shoulder', 'elbow', 'wrist'], camTip: 'Put the phone on the floor side-on, about 2 m away, with your whole body in frame.',
      parts: {
        muscle: ['Triceps brachii', 'Three heads on the back of the arm straighten the elbow. In a push-up it works with the chest and the front of the shoulder.'],
        tendon: ['Triceps tendon', 'Attaches to the point of the elbow (the olecranon), only about 2 cm behind the hinge.'],
        bone: ['Humerus and forearm', 'The hand is planted, so the forearm stays near upright while the upper arm swings back as you lower.'],
        joint: ['Elbow', 'The same hinge as in the curl, now pushed open by the triceps.'],
        load: ['Push through the hand', 'About two thirds of body weight goes through the hands. The further the elbow sits behind the line of that push, the harder the triceps works.']
      },
      facts: () => [`In a standard push-up the hands carry about two thirds of body weight.${cite(['ebben'])}`,
        `The triceps pulls on the point of the elbow about 2 cm from the hinge.${cite(['murray95'])} At the bottom the elbow sits around 20 cm behind the line of the push, so the triceps pulls about ten times the push of each hand.`,
        'Hands on a bench move weight to the feet and make it easier; feet raised does the opposite.']
    },
    calf: {
      n: 'Calf raise', joint: 'Ankle', what: 'Heel lift (ankle pointing)', lo: 0, hi: 40, from: 0, to: 30, muscle: 'Calf', grows: 'shortens', loadN: 'Extra weight', kgs: [0, 10, 20], kg0: 0,
      marm: (a, B) => (0.05 + 0.01 * a / 40) * B.s,
      larm: (a, B) => B.fore2ball * Math.cos(a * R),
      torque(a, B, kg, legs) { return (B.w + kg) * G / (legs || 1) * this.larm(a, B); },
      cam: ['knee', 'ankle'], camTip: 'Stand side-on with your feet and knees in frame and hold still for a second first.',
      parts: {
        muscle: ['Gastrocnemius and soleus', 'The two calf muscles. Gastrocnemius crosses the knee as well; soleus, underneath, does more with the knee bent.'],
        tendon: ['Achilles tendon', 'The thickest tendon in the body, joining both calf muscles to the heel bone. It stretches and recoils like a spring when you walk and run.'],
        bone: ['Tibia and foot', 'The shin bone carries body weight down to the ankle; the foot acts as a lever that tips over the ball of the foot.'],
        joint: ['Ankle', 'The talus sits in a socket made by the tibia and fibula and rocks up and down.'],
        load: ['Body weight over the ball of the foot', 'You tip up around the ball of the foot, so the load\'s lever is the distance from the ankle to the ball of the foot, 12–13 cm in an adult.']
      },
      facts: (legs) => [`The Achilles tendon's lever is about 5 cm, and it gets longer as the foot points and the calf contracts.${cite(['magan98', 'magan00'])}`,
        `${legs === 2 ? 'On two feet each Achilles shares the load; on one foot' : 'On one foot'} it pulls around twice body weight or more, and even walking loads it substantially.${cite(['finni'])}`,
        `Clinicians count single-leg raises to fatigue as a test of calf endurance.${cite(['hebert'])}`]
    },
    squat: {
      n: 'Squat', joint: 'Knee', what: 'Knee bend', lo: 0, hi: 130, from: 5, to: 100, muscle: 'Quadriceps', grows: 'lengthens', loadN: 'Barbell', kgs: [0, 20, 40, 60, 100], kg0: 0,
      marm: (a, B) => (0.04 + 0.008 * Math.sin(Math.PI * Math.min(a, 120) / 120)) * B.s,
      larm: (a, B) => Math.max(0, B.shank * Math.sin(0.4 * a * R) - B.midfoot),
      torque(a, B, kg) { return (0.439 * B.w + kg / 2) * G * this.larm(a, B); },
      cam: ['hip', 'knee', 'ankle'], camTip: 'Film side-on at hip height with your whole body in frame.',
      parts: {
        muscle: ['Quadriceps', 'Four muscles on the front of the thigh that straighten the knee. Rectus femoris also crosses the hip.'],
        tendon: ['Patellar tendon', 'Runs from the kneecap to the top of the shin. The kneecap holds the pull away from the joint, which lengthens its lever.'],
        bone: ['Femur, tibia and patella', 'The thigh and shin bones; the kneecap is a bone that grows inside the quadriceps tendon.'],
        joint: ['Knee', 'Mostly a hinge, with a little rolling and gliding as it bends.'],
        load: ['Body weight above the knees', 'Your centre of mass stays over the middle of the foot. As the knees travel forward, the horizontal distance from knee to that line grows, and so does knee torque.']
      },
      facts: () => [`The patellar tendon's lever is about 4–5 cm across the squat.${cite(['krev'])}`,
        `Knee load rises with depth and with how far the knees travel forward; leaning forward moves load to the hips.${cite(['escam'])}`,
        `Deeper squats ask more of the hip extensors relative to their maximum, at the same load.${cite(['bryan'])}`]
    },
    hinge: {
      n: 'Hip hinge', joint: 'Hip', what: 'Forward lean at the hip', lo: 0, hi: 90, from: 5, to: 80, muscle: 'Hamstrings and glutes', grows: 'lengthens', loadN: 'Barbell', kgs: [0, 20, 40, 60, 100], kg0: 20,
      marm: (a, B) => (0.065 - 0.01 * a / 90) * B.s,
      larm: (a, B) => B.trunk * Math.sin(a * R),
      torque: (a, B, kg) => G * (0.678 * B.w * 0.626 + kg) * B.trunk * Math.sin(a * R) / 2,
      cam: ['shoulder', 'hip', 'knee'], camTip: 'Film side-on at hip height with your whole body in frame.',
      parts: {
        muscle: ['Hamstrings and gluteus maximus', 'The hamstrings run from the sit bone to below the knee; the glutes from the pelvis to the top of the thigh. Both pull the trunk back up.'],
        tendon: ['Hamstring tendons', 'Start at the sit bone (ischial tuberosity), behind and below the hip joint.'],
        bone: ['Pelvis, femur and spine', 'The pelvis tips forward over the thighs while the spine stays long.'],
        joint: ['Hip', 'A ball and socket. In a hinge it moves like a hinge, bending forward and back.'],
        load: ['Bar and upper body', 'The bar hangs from the shoulders. Its horizontal distance from the hip, and the trunk\'s own weight, set the hip torque. Keep the bar close to the legs.']
      },
      facts: () => [`Hip extensor levers change with hip angle.${cite(['nemeth'])}`,
        'The bar\'s horizontal distance from the hip decides the hip torque, which is why a bar that drifts forward feels so much heavier.',
        'The back muscles work hard in a hinge too; this model does not include the spine.']
    }
  };
  const ORDER = ['curl', 'pushup', 'calf', 'squat', 'hinge'];

  const MA = { move: null, ang: null, part: 'muscle', play: false, raf: 0, dir: 1, cam: null, stream: null, camLo: null, camHi: null, camErr: '', base: null };
  const PARTS = [['muscle', 'Muscle'], ['tendon', 'Tendon'], ['bone', 'Bones'], ['joint', 'Joint'], ['load', 'Load']];

  /* ── who and what ── */
  function who(s) {
    const p = (s && s.profile) || {}, set = !p.unset, d = data();
    const h = Number(d.prefs.h) || (set && Number(p.heightCm)) || 175, w = Number(d.prefs.w) || (set && Number(p.weightKg)) || 75;
    return { h: Math.min(220, Math.max(120, h)), w: Math.min(250, Math.max(30, w)), fromProfile: !d.prefs.h && set && !!p.heightCm };
  }
  function recovering(s) { try { const r = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(s) : null; return r && r.phase === 'recovering' ? r : null; } catch { return null; } }
  const cur = () => { const d = data(); if (!MA.move) MA.move = MOVES[d.prefs.move] ? d.prefs.move : 'curl'; return MOVES[MA.move]; };
  const kgOf = (k) => { const d = data(), v = d.prefs.kg[k]; return Number.isFinite(+v) && v !== null && v !== '' ? +v : MOVES[k].kg0; };
  const legsOf = () => (data().prefs.legs === 2 ? 2 : 1);

  function calc(k, a, B, kg, legs) {
    const M = MOVES[k], r = M.marm(a, B), L = M.larm(a, B), T = M.torque.call(M, a, B, kg, legs), F = r ? T / r : 0;
    let dl = 0; const lo = Math.min(a, M.from), hi = Math.max(a, M.from);
    for (let x = lo; x < hi; x += 0.5) dl += M.marm(x + 0.25, B) * 0.5 * R;
    if (a < M.from) dl = -dl;
    return { r, L, T, F, bw: F / (B.w * G), dl, rise: k === 'calf' ? B.heel2ball * Math.sin(a * R) : null };
  }
  function curve(k, B, kg, legs) { const M = MOVES[k], pts = []; for (let a = M.lo; a <= M.hi; a += 1) pts.push([a, calc(k, a, B, kg, legs).bw]); return pts; }

  /* ── drawing helpers (SVG, 360 × 300) ── */
  const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const len = (v) => Math.hypot(v[0], v[1]), unit = (v) => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; }, nrm = (v) => [-v[1], v[0]];
  const foot = (p, a, b) => { const ab = sub(b, a), t = ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / ((ab[0] ** 2 + ab[1] ** 2) || 1); return [a[0] + ab[0] * t, a[1] + ab[1] * t]; };
  const f1 = (n) => n.toFixed(1);
  const part = (p, title, inner) => `<g class="ma-part${MA.part === p ? ' on' : ''}" data-act="ma-part" data-p="${p}" role="button" tabindex="0" aria-label="${esc(title)}"><title>${esc(title)}</title>${inner}</g>`;
  const ln = (a, b, cls, w) => `<line class="${cls}" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"${w ? ` stroke-width="${w}"` : ''}/>`;
  const bone = (a, b, w) => ln(a, b, 'ma-bone', w) + ln(a, b, 'ma-hit', Math.max(w, 18));
  const belly = (o, i, bulge, w, side = 1) => { const m = [(o[0] + i[0]) / 2, (o[1] + i[1]) / 2], c = add(m, nrm(unit(sub(i, o))), bulge * side); return `<path class="ma-muscle" d="M${f1(o[0])} ${f1(o[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(i[0])} ${f1(i[1])}" stroke-width="${f1(w)}"/><path class="ma-hit" d="M${f1(o[0])} ${f1(o[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(i[0])} ${f1(i[1])}" stroke-width="${f1(Math.max(w, 18))}"/>`; };
  const arrow = (from, to, cls = 'ma-force') => `<line class="${cls}" x1="${f1(from[0])}" y1="${f1(from[1])}" x2="${f1(to[0])}" y2="${f1(to[1])}" marker-end="url(#ma-arr)"/>`;
  const txt = (p, t, cls = 'ma-lab', anchor = 'start') => `<text class="${cls}" x="${f1(p[0])}" y="${f1(p[1])}" text-anchor="${anchor}">${esc(t)}</text>`;
  const jointC = (j, title) => part('joint', title, `<circle class="ma-joint" cx="${f1(j[0])}" cy="${f1(j[1])}" r="7"/><circle class="ma-hit" cx="${f1(j[0])}" cy="${f1(j[1])}" r="13"/>`);
  // the muscle's lever: perpendicular from the joint to the line of pull, and the load's lever: horizontal from the joint to the load's line
  function levers(J, ins, org, loadX, C) {
    const F = foot(J, ins, org), dirL = unit(sub(org, ins)), far = add(ins, dirL, len(sub(org, ins)) * 1.15), near = add(ins, dirL, -16);
    // the lines only: their lengths are in the key under the figure, so no label lands on a joint name
    return `${ln(near, far, 'ma-pull')}${loadX == null ? '' : ln(J, [loadX, J[1]], 'ma-L')}${ln(J, F, 'ma-r')}`;
  }
  const muscleW = (C, k) => { const g = MOVES[k].grows === 'shortens' ? Math.max(0, C.dl) : Math.max(0, -C.dl); return [8 + g * 260, 12 + g * 140]; };   // a shorter muscle looks thicker

  function fig(k, a, B, C) {
    const M = MOVES[k]; let out = '';
    if (k === 'curl') {
      const s = 360, S = [150, 22], J = [150, 22 + s * B.upper * 0.96], d = [Math.sin(a * R), Math.cos(a * R)], H = add(J, d, s * B.grip * 0.92);
      const O = [S[0] + 12, S[1] + 14], I = add(J, d, s * 0.05), T = add(O, sub(I, O), 0.74), [bul, w] = muscleW(C, k);
      out += part('bone', 'Humerus, radius and ulna', bone(S, J, 14) + bone(J, H, 11));
      out += part('muscle', 'Biceps', belly(O, T, bul, w, -1));
      out += part('tendon', 'Distal biceps tendon', ln(T, I, 'ma-tendon') + ln(T, I, 'ma-hit', 14));
      out += jointC(J, 'Elbow');
      out += part('load', 'Dumbbell', `<rect class="ma-weight" x="${f1(H[0] - 14)}" y="${f1(H[1] - 9)}" width="28" height="18" rx="5"/>${arrow(add(H, [0, 12]), add(H, [0, 46]))}`);
      out += levers(J, I, O, H[0], C);
      out += txt(add(S, [-12, 40]), 'Humerus', 'ma-lab', 'end') + txt(add(add(J, d, s * B.grip * 0.55), nrm(d), 16), 'Forearm', 'ma-lab', 'middle') + txt(add(O, [14, 34]), 'Biceps') + txt(add(J, [-12, 4]), 'Elbow', 'ma-lab', 'end');
    } else if (k === 'pushup') {
      const s = 380, Hh = [205, 268], f = (180 - a) * R, D = Math.sqrt(B.upper ** 2 + B.palm ** 2 - 2 * B.upper * B.palm * Math.cos(f)), S = [Hh[0], Hh[1] - s * D];
      const p = (B.palm ** 2 - B.upper ** 2 + D ** 2) / (2 * D), e = Math.sqrt(Math.max(0, B.palm ** 2 - p ** 2)), J = [Hh[0] - s * e, Hh[1] - s * p];
      const Ol = add(J, unit(sub(J, Hh)), 10), Or = add(add(S, unit(sub(J, S)), 26), nrm(unit(sub(J, S))), 9), T = add(Or, sub(Ol, Or), 0.7), [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${Hh[1] + 1}" x2="350" y2="${Hh[1] + 1}"/>${ln(S, [24, Hh[1] - 8], 'ma-body')}`;
      out += part('bone', 'Humerus and forearm', bone(Hh, J, 11) + bone(J, S, 14));
      out += part('muscle', 'Triceps', belly(Or, T, bul, w, 1));
      out += part('tendon', 'Triceps tendon', ln(T, Ol, 'ma-tendon') + ln(T, Ol, 'ma-hit', 14));
      out += jointC(J, 'Elbow');
      out += part('load', 'Push through the hand', arrow(add(Hh, [0, 30]), add(Hh, [0, 4]), 'ma-force up'));
      out += levers(J, Ol, Or, Hh[0], C);
      out += txt(add(S, [10, -6]), 'Shoulder') + txt(add(J, [-12, -8]), 'Elbow', 'ma-lab', 'end') + txt(add(Hh, [10, -4]), 'Hand');
    } else if (k === 'calf') {
      const s = 520, Bl = [230, 262], h = s * B.heel2ball, fa = s * B.fore2ball, ah = s * 0.04 * B.s, c = Math.cos(a * R), sn = Math.sin(a * R);
      const heel = [Bl[0] - h * c, Bl[1] - h * sn], J = [Bl[0] - fa * c + ah * sn, Bl[1] - (fa * sn + ah * c)], K = [J[0], Math.max(20, J[1] - s * B.shank * 0.42)];
      const Ci = add(heel, [2, -8]), MTJ = [J[0] - 18, J[1] - 78], top = [K[0] - 12, K[1] + 8], [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${Bl[1] + 1}" x2="350" y2="${Bl[1] + 1}"/>`;
      out += part('bone', 'Tibia and foot', bone(K, J, 14) + `<path class="ma-bone" d="M${f1(heel[0])} ${f1(heel[1])}L${f1(J[0])} ${f1(J[1] + 6)}L${f1(Bl[0])} ${f1(Bl[1] - 4)}" stroke-width="10" fill="none"/>` + ln(heel, Bl, 'ma-hit', 18));
      out += part('muscle', 'Calf muscles', belly(top, MTJ, bul * 1.1, w * 1.2, 1));
      out += part('tendon', 'Achilles tendon', ln(MTJ, Ci, 'ma-tendon') + ln(MTJ, Ci, 'ma-hit', 14));
      out += jointC(J, 'Ankle');
      out += part('load', 'Body weight over the ball of the foot', arrow(add(K, [26, 30]), add(J, [26, -6])) + arrow(add(Bl, [0, 30]), add(Bl, [0, 4]), 'ma-force up'));
      out += levers(J, Ci, MTJ, Bl[0], C);
      out += txt(add(K, [10, 40]), 'Shin') + txt(add(top, [-14, 40]), 'Calf', 'ma-lab', 'end') + txt(add(Ci, [-8, -20]), 'Achilles', 'ma-lab', 'end') + txt(add(Bl, [8, -8]), 'Ball of foot');
    } else if (k === 'squat') {
      const s = 170, A = [150, 268], tau = 0.4 * a * R, beta = 0.6 * a * R, K = add(A, [Math.sin(tau), -Math.cos(tau)], s * B.shank), Hp = add(K, [-Math.sin(beta), -Math.cos(beta)], s * B.thigh);
      const Sh = add(Hp, [Math.sin(tau), -Math.cos(tau)], s * B.trunk * 0.9), td = unit(sub(Hp, K)), front = nrm(td);
      const P = add(K, unit(add(front, [0.4, 0])), 12), Qo = add(add(Hp, td, -s * B.thigh * 0.2), front, 8), Tt = add(add(K, unit(sub(A, K)), 18), [6, 0]), [bul, w] = muscleW(C, k), mf = A[0] + s * B.midfoot;
      out += `<line class="ma-floor" x1="10" y1="${A[1] + 6}" x2="350" y2="${A[1] + 6}"/>${ln(Hp, Sh, 'ma-body')}`;
      out += part('bone', 'Femur, tibia and patella', bone(A, K, 13) + bone(K, Hp, 15) + ln([A[0] - 10, A[1] + 3], [A[0] + 30, A[1] + 3], 'ma-bone', 8));
      out += part('muscle', 'Quadriceps', belly(Qo, P, bul, w, 1));
      out += part('tendon', 'Patellar tendon', ln(P, Tt, 'ma-tendon') + `<circle class="ma-pat" cx="${f1(P[0])}" cy="${f1(P[1])}" r="5"/>` + ln(P, Tt, 'ma-hit', 14));
      out += jointC(K, 'Knee');
      out += part('load', 'Body weight above the knees', `<line class="ma-com" x1="${f1(mf)}" y1="${f1(Math.min(Hp[1], Sh[1]) - 10)}" x2="${f1(mf)}" y2="${A[1]}"/>${arrow([mf, Hp[1] - 30], [mf, Hp[1] + 6])}`);
      out += levers(K, Tt, P, mf, C);
      out += txt(add(K, [12, 4]), 'Knee') + txt(add(Hp, [-10, -6]), 'Hip', 'ma-lab', 'end') + txt(add(Qo, [10, 22]), 'Quadriceps');
    } else {
      const s = 170, A = [175, 268], K = add(A, [Math.sin(8 * R), -Math.cos(8 * R)], s * B.shank), Hp = add(K, [-Math.sin(7 * R), -Math.cos(7 * R)], s * B.thigh);
      const tdir = [Math.sin(a * R), -Math.cos(a * R)], Sh = add(Hp, tdir, s * B.trunk), bar = add(Sh, [0, s * B.arm * 0.95]), back = nrm(tdir).map((v) => -v);
      const Is = add(Hp, [-9, 8]), Hi = add(K, [-7, 16]), Sa = add(add(Hp, tdir, 18), back, 12), Gi = add(Hp, unit(sub(K, Hp)), 30), [bul, w] = muscleW(C, k);
      out += `<line class="ma-floor" x1="10" y1="${A[1] + 6}" x2="350" y2="${A[1] + 6}"/>${ln(Sh, bar, 'ma-body')}`;
      out += part('bone', 'Pelvis, femur and spine', bone(A, K, 13) + bone(K, Hp, 15) + bone(Hp, Sh, 12));
      out += part('muscle', 'Hamstrings and gluteus maximus', belly(Is, Hi, bul, w, 1) + belly(Sa, add(Gi, back, 6), bul * 0.6, w * 0.8, 1));
      out += part('tendon', 'Hamstring tendons', `<circle class="ma-pat" cx="${f1(Is[0])}" cy="${f1(Is[1])}" r="4"/>` + ln(Is, add(Is, unit(sub(Hi, Is)), 14), 'ma-tendon'));
      out += jointC(Hp, 'Hip');
      out += part('load', 'Bar and upper body', `<rect class="ma-weight" x="${f1(bar[0] - 16)}" y="${f1(bar[1] - 6)}" width="32" height="12" rx="5"/>${arrow(add(bar, [0, 8]), add(bar, [0, 40]))}`);
      out += levers(Hp, Hi, Is, bar[0], C);
      out += txt(add(Hp, [-14, -4]), 'Hip', 'ma-lab', 'end') + txt(add(Is, [-12, 46]), 'Hamstrings', 'ma-lab', 'end') + txt(add(Sh, [10, 0]), 'Shoulders');
    }
    out += `<g class="ma-key"><line class="ma-r" x1="14" y1="311" x2="34" y2="311"/><text class="ma-lab" x="40" y="315">Muscle lever ${(C.r * 100).toFixed(1)} cm</text>
      <line class="ma-L" x1="186" y1="311" x2="206" y2="311"/><text class="ma-lab" x="212" y="315">Load lever ${(C.L * 100).toFixed(1)} cm</text></g>`;
    return `<svg class="ma-fig" viewBox="0 0 360 326" role="img" aria-label="${esc(M.n)} at ${Math.round(a)}°: schematic ${esc(M.joint.toLowerCase())} with the ${esc(M.muscle.toLowerCase())}, its lever and the load's lever">
      <defs><marker id="ma-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ma-arrhead"/></marker></defs>${out}</svg>`;
  }

  function chart(k, B, kg, legs, a) {
    const pts = curve(k, B, kg, legs), M = MOVES[k], W = 520, H = 170, X0 = 44, X1 = 510, Y0 = 14, Y1 = 136;
    const hi = Math.max(0.5, ...pts.map((p) => p[1])) * 1.1, sx = (x) => X0 + (x - M.lo) / (M.hi - M.lo) * (X1 - X0), sy = (v) => Y1 - v / hi * (Y1 - Y0);
    const peak = pts.reduce((m, p) => (p[1] > m[1] ? p : m), pts[0]), c = calc(k, a, B, kg, legs), step = hi > 8 ? 2 : hi > 4 ? 1 : 0.5;
    const yt = []; for (let v = 0; v <= hi; v += step) yt.push(v);
    MA._ch = { sx, sy, X0, X1, lo: M.lo, hi: M.hi };
    return `<svg class="brc-chart ma-chart" id="ma-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M.muscle)} force across the range: hardest at ${peak[0]}°, ${peak[1].toFixed(1)} times body weight">
      ${yt.map((v) => `<line class="br-grid" x1="${X0}" x2="${X1}" y1="${f1(sy(v))}" y2="${f1(sy(v))}"/><text class="br-ax" x="${X0 - 6}" y="${f1(sy(v) + 4)}" text-anchor="end">${v}×</text>`).join('')}
      ${[0, 0.25, 0.5, 0.75, 1].map((t) => { const x = Math.round(M.lo + t * (M.hi - M.lo)); return `<text class="br-ax" x="${f1(sx(x))}" y="${Y1 + 15}" text-anchor="middle">${x}°</text>`; }).join('')}
      <text class="br-ax" x="${(X0 + X1) / 2}" y="${H - 2}" text-anchor="middle">${esc(M.what)}</text>
      <path class="br-line" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${f1(sx(p[0]))} ${f1(sy(p[1]))}`).join('')}"/>
      <g class="ma-peak"><circle cx="${f1(sx(peak[0]))}" cy="${f1(sy(peak[1]))}" r="4"/><text class="br-ax" x="${f1(sx(peak[0]))}" y="${f1(sy(peak[1]) - 8)}" text-anchor="middle">hardest ${peak[0]}°</text></g>
      <g id="ma-now"><line class="br-cross" x1="${f1(sx(a))}" x2="${f1(sx(a))}" y1="${Y0}" y2="${Y1}"/><circle class="br-peak" cx="${f1(sx(a))}" cy="${f1(sy(c.bw))}" r="5"/></g>
      ${MA.camLo != null ? `<rect class="ma-range" x="${f1(sx(MA.camLo))}" y="${Y1 - 4}" width="${f1(Math.max(2, sx(MA.camHi) - sx(MA.camLo)))}" height="4"/>` : ''}
    </svg>`;
  }

  function nums(k, a, B, kg, legs) {
    const M = MOVES[k], c = calc(k, a, B, kg, legs), N = Math.round(c.F), ratio = c.r ? c.L / c.r : 0;
    const dl = Math.abs(c.dl * 100), way = (c.dl >= 0) === (M.grows === 'shortens') ? 'shorter' : 'longer';
    const rows = [[M.what, `${Math.round(a)}°`], ['Muscle lever', `${(c.r * 100).toFixed(1)} cm`], ['Load lever', `${(c.L * 100).toFixed(1)} cm`], ['Joint torque', `${Math.round(c.T)} N·m`],
      [`${k === 'calf' ? 'Achilles' : M.muscle} force`, `${N.toLocaleString()} N · ${c.bw.toFixed(1)}× body weight`], ['Length change', `${dl.toFixed(1)} cm ${way} than at ${M.from}°`]];
    if (k === 'calf') rows.push(['Heel rise', `${Math.round(c.rise * 1000)} mm`]);
    return `<dl class="ma-nums">${rows.map(([l, v]) => `<dt>${esc(l)}</dt><dd class="num">${esc(v)}</dd>`).join('')}</dl>
      <p class="fine">${ratio > 0.5 ? `The load's lever is ${ratio.toFixed(1)} times the muscle's, so the muscle pulls about ${ratio.toFixed(1)} times the load.` : 'Here the load sits almost over the joint, so the muscle barely has to pull.'}</p>`;
  }
  function card(k) { const [t, x] = MOVES[k].parts[MA.part]; return `<h3 style="margin:0 0 4px">${esc(t)}</h3><p style="margin:0">${esc(x)}</p>`; }

  /* ── live painting without a full render (slider, play, camera) ── */
  function paint() {
    const k = MA.move, B = body(who(OS.state).h / 100, who(OS.state).w), kg = kgOf(k), legs = legsOf(), a = MA.ang;
    const f = document.getElementById('ma-figbox'), n = document.getElementById('ma-numbox'), sl = document.getElementById('ma-ang'), now = document.getElementById('ma-now');
    const c = calc(k, a, B, kg, legs);
    if (f) f.innerHTML = fig(k, a, B, c);
    if (n) n.innerHTML = nums(k, a, B, kg, legs);
    if (sl && +sl.value !== Math.round(a)) sl.value = Math.round(a);
    if (sl) sl.setAttribute('aria-valuetext', `${Math.round(a)} degrees`);
    if (now && MA._ch) { const x = MA._ch.sx(a), y = MA._ch.sy(c.bw); now.innerHTML = `<line class="br-cross" x1="${f1(x)}" x2="${f1(x)}" y1="14" y2="136"/><circle class="br-peak" cx="${f1(x)}" cy="${f1(y)}" r="5"/>`; }
  }
  function stopPlay() { MA.play = false; if (MA.raf) cancelAnimationFrame(MA.raf); MA.raf = 0; const b = document.getElementById('ma-play'); if (b) { b.innerHTML = `${icon('play', 14)} Play`; b.setAttribute('aria-pressed', 'false'); } }
  function startPlay() {
    const M = MOVES[MA.move]; MA.play = true; let last = performance.now();
    const b = document.getElementById('ma-play'); if (b) { b.innerHTML = `${icon('pause', 14)} Pause`; b.setAttribute('aria-pressed', 'true'); }
    const step = (t) => {
      if (!MA.play) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      MA.ang += MA.dir * (M.to - M.from) / 1.6 * dt;
      if (MA.ang >= M.to) { MA.ang = M.to; MA.dir = -1; } if (MA.ang <= M.from) { MA.ang = M.from; MA.dir = 1; }
      paint(); MA.raf = requestAnimationFrame(step);
    };
    MA.raf = requestAnimationFrame(step);
  }

  /* ── camera: follow the member's own joint with the pose model (frames never leave the device) ── */
  const ang3 = (a, b, c) => { const v1 = sub(a, b), v2 = sub(c, b), d = (v1[0] * v2[0] + v1[1] * v2[1]) / ((len(v1) * len(v2)) || 1); return Math.acos(Math.max(-1, Math.min(1, d))) / R; };
  function angleFrom(kp, k) {
    const M = MOVES[k], side = ['left', 'right'].map((sd) => [sd, Math.min(...M.cam.map((j) => (kp[`${sd}_${j}`] || {}).score || 0))]).sort((x, y) => y[1] - x[1])[0];
    if (side[1] < 0.3) return null;
    const P = (j) => { const q = kp[`${side[0]}_${j}`]; return [q.x, q.y]; };
    if (k === 'curl' || k === 'pushup') return 180 - ang3(P('shoulder'), P('elbow'), P('wrist'));
    if (k === 'squat') return 180 - ang3(P('hip'), P('knee'), P('ankle'));
    if (k === 'hinge') { const v = sub(P('shoulder'), P('hip')); return Math.abs(Math.atan2(v[0], -v[1])) / R; }
    // calf raise: the ankle rises by (ankle to ball of foot) × sin(angle); scale pixels with the shin
    const kn = P('knee'), an = P('ankle'), shin = len(sub(kn, an)); if (!shin) return null;
    if (!MA.base || MA.base.n < 15) { MA.base = MA.base || { y: 0, n: 0 }; MA.base.y = (MA.base.y * MA.base.n + an[1]) / (MA.base.n + 1); MA.base.n++; return 0; }
    const B = body(who(OS.state).h / 100, 75), rise = (MA.base.y - an[1]) / shin * B.shank;
    return Math.asin(Math.max(0, Math.min(1, rise / B.fore2ball))) / R;
  }
  async function camStart() {
    if (recovering(OS.state)) { OS.toast('Camera tracking is paused while you recover from your procedure.'); return; }
    if (!OS.Pose) { MA.camErr = 'The pose model is not part of this build.'; OS.render(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { MA.camErr = 'This browser cannot open the camera.'; OS.render(); return; }
    stopPlay(); MA.camErr = ''; MA.cam = { status: 'Opening the camera…', ema: null, busy: false, last: 0 }; MA.camLo = MA.camHi = null; MA.base = null; OS.render();
    try { MA.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }); }
    catch { MA.cam = null; MA.camErr = 'The camera did not open. Check that Myo is allowed to use it.'; OS.render(); return; }
    attach();
    try { await OS.Pose.load((t) => { if (MA.cam) { MA.cam.status = t; const el = document.getElementById('ma-camstat'); if (el) el.textContent = t; } }); }
    catch (e) { camStop(); MA.camErr = (e && e.message) || 'The pose model did not load.'; OS.render(); return; }
    if (!MA.cam) return;
    MA.cam.status = `Tracking. ${MOVES[MA.move].camTip}`; const el = document.getElementById('ma-camstat'); if (el) el.textContent = MA.cam.status;
    loop();
  }
  function attach() { const v = document.getElementById('ma-video'); if (v && MA.stream && v.srcObject !== MA.stream) { v.srcObject = MA.stream; v.play().catch(() => {}); } }
  function loop() {
    if (!MA.cam || !MA.stream) return;
    MA.raf = requestAnimationFrame(async (t) => {
      const v = document.getElementById('ma-video'), cv = document.getElementById('ma-cam');
      if (MA.cam && !MA.cam.busy && v && v.readyState >= 2 && t - MA.cam.last > 66 && OS.Pose.model) {
        MA.cam.busy = true; MA.cam.last = t;
        try {
          const w = v.videoWidth, h = v.videoHeight, kp = await OS.Pose.estimate(v, w, h);
          if (cv && MA.cam) {
            cv.width = w; cv.height = h; const ctx = cv.getContext('2d');
            ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.drawImage(v, 0, 0, w, h); ctx.restore();
            const M = MOVES[MA.move], side = ['left', 'right'].map((sd) => [sd, Math.min(...M.cam.map((j) => (kp[`${sd}_${j}`] || {}).score || 0))]).sort((x, y) => y[1] - x[1])[0];
            if (side[1] >= 0.3) {
              const pts = M.cam.map((j) => kp[`${side[0]}_${j}`]).map((q) => [w - q.x, q.y]);
              ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#0aa5b8'; ctx.lineWidth = Math.max(3, w / 160); ctx.beginPath();
              pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
              ctx.fillStyle = '#fff'; pts.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(4, w / 110), 0, 7); ctx.fill(); });
            }
          }
          const raw = MA.cam ? angleFrom(kp, MA.move) : null;
          if (raw != null && MA.cam) {
            const M = MOVES[MA.move], v2 = Math.max(M.lo, Math.min(M.hi, raw));
            MA.cam.ema = MA.cam.ema == null ? v2 : MA.cam.ema * 0.6 + v2 * 0.4; MA.ang = MA.cam.ema;
            MA.camLo = MA.camLo == null ? MA.ang : Math.min(MA.camLo, MA.ang); MA.camHi = MA.camHi == null ? MA.ang : Math.max(MA.camHi, MA.ang);
            paint();
            const rg = document.getElementById('ma-camrange'); if (rg) rg.textContent = `This set: ${Math.round(MA.camLo)}° to ${Math.round(MA.camHi)}°`;
          }
        } catch { /* skip a frame */ }
        if (MA.cam) MA.cam.busy = false;
      }
      loop();
    });
  }
  function camStop() { if (MA.stream) MA.stream.getTracks().forEach((tr) => tr.stop()); MA.stream = null; MA.cam = null; if (MA.raf) cancelAnimationFrame(MA.raf); MA.raf = 0; }

  /* ── page ── */
  function sourcesBlock() {
    const groups = [['Elbow', ['murray95', 'murray02', 'ebben', 'pedrosa']], ['Ankle', ['magan98', 'magan00', 'finni', 'hebert']], ['Knee and hip', ['krev', 'escam', 'bryan', 'nemeth']], ['Muscle and models', ['gordon', 'lieber', 'delp']]];
    return `<div class="pr-src">${groups.map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map((k) => `<li><a href="${pm(k)}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a> <span class="fine">${esc(SRC[k][2])}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
  }
  OS.register('moveanat', {
    title: 'Movement anatomy', icon: 'atlas',
    render(s) {
      const M = cur(), k = MA.move, W = who(s), B = body(W.h / 100, W.w), kg = kgOf(k), legs = legsOf(), rec = recovering(s), d = data();
      if (MA.ang == null || MA.ang < M.lo || MA.ang > M.hi) MA.ang = Math.round((M.from + M.to) / 2);
      const pts = curve(k, B, kg, legs), peak = pts.reduce((m, p) => (p[1] > m[1] ? p : m), pts[0]);
      const recent = d.log.filter((x) => x.move === k).slice(-5).reverse();
      return `${OS.ui.head('Training · anatomy', 'Movement anatomy', 'See inside a lift: the muscle, its tendon and the levers that decide how hard it works, live as the joint moves. Drag the joint, press Play, or let the camera follow your own.',
        `<div class="hstat"><span>Hardest point</span><b class="num">${peak[0]}°</b></div><div class="hstat"><span>Peak pull</span><b class="num">${peak[1].toFixed(1)}×</b></div>`)}
        <div class="seg kt-tabs pr-tabs" role="tablist" aria-label="Movement">${ORDER.map((m) => `<button role="tab" aria-selected="${k === m}" class="${k === m ? 'on' : ''}" data-act="ma-move" data-k="${m}">${MOVES[m].n}</button>`).join('')}</div>
        ${rec ? `<p class="pr-notes" style="list-style:none;padding-left:10px">You are recovering from ${esc(rec.name || 'a procedure')}. The diagrams stay open to learn from; camera tracking is paused, and Myo does not clear exercise after surgery. Check with your surgical team before loading this movement.</p>` : ''}
        <div class="ma-wrap">
          <section class="card ma-stage">
            <div id="ma-figbox">${fig(k, MA.ang, B, calc(k, MA.ang, B, kg, legs))}</div>
            <label class="ma-slider"><span class="fine">${esc(M.what)}</span><input type="range" id="ma-ang" min="${M.lo}" max="${M.hi}" step="1" value="${Math.round(MA.ang)}" aria-label="${esc(M.what)} in degrees"></label>
            <div class="pr-chips"><button type="button" id="ma-play" data-act="ma-play" aria-pressed="${MA.play}">${icon(MA.play ? 'pause' : 'play', 14)} ${MA.play ? 'Pause' : 'Play'}</button>
              <button type="button" data-act="ma-set" data-v="${M.from}">Start position</button><button type="button" data-act="ma-set" data-v="${peak[0]}">Hardest point</button><button type="button" data-act="ma-set" data-v="${M.to}">End position</button></div>
            <p class="fine">Schematic drawing. The numbers come from published lever curves and your height and weight, not from your own scan.</p>
          </section>
          <section class="card">
            <div id="ma-numbox">${nums(k, MA.ang, B, kg, legs)}</div>
            <div class="pr-opt"><span class="fine">${esc(M.loadN)}${k === 'calf' ? '' : ' (kg)'}</span><div class="pr-chips" role="group" aria-label="${esc(M.loadN)}">${M.kgs.map((v) => `<button type="button" aria-pressed="${kg === v}" data-act="ma-kg" data-v="${v}">${v ? `${v} kg` : 'None'}</button>`).join('')}</div></div>
            ${k === 'calf' ? `<div class="pr-opt"><span class="fine">Feet</span><div class="pr-chips" role="group" aria-label="Feet"><button type="button" aria-pressed="${legs === 1}" data-act="ma-legs" data-v="1">One foot</button><button type="button" aria-pressed="${legs === 2}" data-act="ma-legs" data-v="2">Two feet</button></div></div>` : ''}
            <div class="ma-who"><label class="field"><span>Height (cm)</span><input type="number" min="120" max="220" step="1" value="${Math.round(W.h)}" data-change="ma-h" inputmode="numeric"></label><label class="field"><span>Weight (kg)</span><input type="number" min="30" max="250" step="1" value="${Math.round(W.w)}" data-change="ma-w" inputmode="numeric"></label></div>
            <p class="fine">${W.fromProfile ? 'From your profile.' : 'Change these to match you; they stay on this device.'}</p>
            <div class="pr-chips" role="group" aria-label="Parts">${PARTS.map(([p, l]) => `<button type="button" aria-pressed="${MA.part === p}" data-act="ma-part" data-p="${p}">${l}</button>`).join('')}</div>
            <div class="ma-card" id="ma-card" aria-live="polite">${card(k)}</div>
          </section>
        </div>
        <section class="card"><h3 class="pr-h" style="margin-top:0">${esc(k === 'calf' ? 'Achilles' : M.muscle)} force across the movement, in body weights</h3>${chart(k, B, kg, legs, MA.ang)}
          <p class="fine br-tip" id="ma-tip" aria-live="polite">Point at or tap the curve to move the joint there.</p></section>
        <section class="card"><h3 class="pr-h" style="margin-top:0">Follow your own ${esc(M.joint.toLowerCase())}</h3>
          ${MA.cam ? `<div class="ma-camwrap"><video id="ma-video" playsinline muted hidden></video><canvas id="ma-cam" class="ma-cam" aria-label="Camera view with the tracked joint"></canvas></div>
            <p class="fine" id="ma-camstat" aria-live="polite">${esc(MA.cam.status)}</p><p class="fine" id="ma-camrange">${MA.camLo != null ? `This set: ${Math.round(MA.camLo)}° to ${Math.round(MA.camHi)}°` : ''}</p>
            <div class="pr-chips"><button type="button" data-act="ma-cam-stop">Stop the camera</button>${MA.camLo != null ? `<button type="button" data-act="ma-save">${icon('check', 14)} Save this range</button>` : ''}</div>`
          : `<p class="fine">${esc(M.camTip)} The pose model runs on this device; frames are never stored or sent.</p>
            ${MA.camErr ? `<p class="pill bad" role="alert">${esc(MA.camErr)}</p>` : ''}
            <button class="btn" data-act="ma-cam" ${rec ? 'disabled' : ''}>${icon('ar', 15)} Track with the camera</button>`}
          ${recent.length ? `<h3 class="pr-h">Saved ranges</h3><ul class="pr-log">${recent.map((e) => `<li><b>${esc(e.d)}</b> <span class="num">${e.lo}° to ${e.hi}°</span> <span class="fine">${e.kg ? `${e.kg} kg · ` : ''}peak pull ${e.peak}× body weight</span></li>`).join('')}</ul>` : ''}
        </section>
        <section class="card"><h3 class="pr-h" style="margin-top:0">What the numbers mean</h3><ul class="ma-facts">${M.facts(legs).map((f) => `<li>${f}</li>`).join('')}</ul></section>
        <div class="pr-grid">
          <section class="card"><h3 style="margin-top:0">Levers in one line</h3><p>Torque is force times lever. Muscles attach close to joints, so their levers are short: they pull many times the load, and in return a small shortening swings the hand or foot a long way, fast.</p></section>
          <section class="card"><h3 style="margin-top:0">Why the hard part moves</h3><p>Both levers change as the joint turns, and a muscle is strongest in the middle of its length.${cite(['gordon', 'lieber'])} Where the load's lever is long and the muscle's is short is where a lift sticks.</p></section>
          <section class="card"><h3 style="margin-top:0">What this model leaves out</h3><p>Other muscles sharing the work, opposing muscles, speed, momentum and your own bone sizes. Research models such as OpenSim simulate all of this.${cite(['delp'])} Myo's is a teaching model.</p></section>
        </div>
        <section class="card"><h3 class="pr-h" style="margin-top:0">Sources</h3>${sourcesBlock()}</section>`;
    },
    mount(root) {
      const off = [], sl = root.querySelector('#ma-ang'), ch = root.querySelector('#ma-chart');
      if (sl) { const on = () => { stopPlay(); MA.ang = +sl.value; paint(); }; sl.addEventListener('input', on); off.push(() => sl.removeEventListener('input', on)); }
      if (ch && MA._ch) {
        const tip = root.querySelector('#ma-tip'), C = MA._ch;
        const at = (e) => { const r = ch.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520; return Math.round(Math.max(C.lo, Math.min(C.hi, C.lo + (x - C.X0) / (C.X1 - C.X0) * (C.hi - C.lo)))); };
        const mv = (e) => { const a = at(e), W = who(OS.state), c = calc(MA.move, a, body(W.h / 100, W.w), kgOf(MA.move), legsOf()); tip.textContent = `${a}°: ${c.bw.toFixed(1)}× body weight (${Math.round(c.F).toLocaleString()} N)`; if (e.buttons || e.pointerType === 'touch') { stopPlay(); MA.ang = a; paint(); } };
        const dn = (e) => { stopPlay(); MA.ang = at(e); paint(); };
        ch.addEventListener('pointermove', mv); ch.addEventListener('pointerdown', dn);
        off.push(() => { ch.removeEventListener('pointermove', mv); ch.removeEventListener('pointerdown', dn); });
      }
      if (MA.cam) attach();
      if (MA.play) startPlay();
      return () => {
        off.forEach((f) => f());
        if (MA.raf && !MA.cam) { cancelAnimationFrame(MA.raf); MA.raf = 0; }
        if (location.hash.slice(1).split('?')[0] !== 'moveanat') { camStop(); stopPlay(); }
      };
    }
  });

  /* ── actions ── */
  OS.act('ma-move', (el) => { if (MA.cam) camStop(); stopPlay(); MA.move = el.dataset.k; MA.ang = null; MA.camLo = MA.camHi = null; MA.part = 'muscle'; save((d) => { d.prefs.move = MA.move; }); OS.render(); });
  OS.act('ma-part', (el) => { MA.part = el.dataset.p; const c = document.getElementById('ma-card'); if (c) c.innerHTML = card(MA.move); document.querySelectorAll('[data-act="ma-part"]').forEach((b) => { if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.p === MA.part)); else b.classList.toggle('on', b.dataset.p === MA.part); }); });
  OS.act('ma-play', () => { if (MA.cam) return; if (MA.play) stopPlay(); else startPlay(); });
  OS.act('ma-set', (el) => { stopPlay(); MA.ang = +el.dataset.v; paint(); });
  OS.act('ma-kg', (el) => { const v = +el.dataset.v; save((d) => { d.prefs.kg[MA.move] = v; }); OS.render(); });
  OS.act('ma-legs', (el) => { save((d) => { d.prefs.legs = +el.dataset.v === 2 ? 2 : 1; }); OS.render(); });
  OS.change('ma-h', (el) => { const v = +el.value; save((d) => { if (v >= 120 && v <= 220) d.prefs.h = v; else delete d.prefs.h; }); OS.render(); });
  OS.change('ma-w', (el) => { const v = +el.value; save((d) => { if (v >= 30 && v <= 250) d.prefs.w = v; else delete d.prefs.w; }); OS.render(); });
  OS.act('ma-cam', () => { camStart(); });
  OS.act('ma-cam-stop', () => { camStop(); OS.render(); });
  OS.act('ma-save', () => {
    if (MA.camLo == null) return;
    const k = MA.move, W = who(OS.state), B = body(W.h / 100, W.w), kg = kgOf(k), lo = Math.round(MA.camLo), hi = Math.round(MA.camHi);
    let peak = 0; for (let a = lo; a <= hi; a++) peak = Math.max(peak, calc(k, a, B, kg, legsOf()).bw);
    save((d) => d.log.push({ d: dayKey(), move: k, lo, hi, kg, peak: +peak.toFixed(1) }));
    OS.toast(`Saved ${MOVES[k].n.toLowerCase()} range ${lo}° to ${hi}°`); MA.camLo = MA.camHi = null; OS.render();
  });

  OS.moveanat = {
    SRC, MOVES, read, write: (d) => write(d), body, calc: (k, a, h, w, kg, legs) => calc(k, a, body((h || 175) / 100, w || 75), kg || 0, legs || 1), curve,
    status() { const d = data(), n = d.log.length; return n ? [`${n} range${n === 1 ? '' : 's'} saved`, 'muted'] : ['Levers inside five lifts', 'muted']; },
    summary() {
      const d = data(); if (!d.log.length) return null;
      return { savedRanges: d.log.length, recent: d.log.slice(-5).map((e) => ({ date: e.d, movement: MOVES[e.move].n, rangeDeg: [e.lo, e.hi], loadKg: e.kg || 0, peakMuscleForceBodyWeights: e.peak })) };
    },
    get state() { return MA; }
  };
})();
