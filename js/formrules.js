/* ═══ MYO — FORM RULES: the movement patterns behind the camera form check (AR-Vision) ═══
   A pattern turns the 17 MoveNet keypoints of one frame into joint angles and one rep signal (a joint angle or a
   height), counts a rep each time the signal leaves its start zone, passes its turn point and comes back, times the
   two halves of the rep (lowering and lifting), and checks the finished rep against the pattern's targets. A fault
   names the joints to light up, says what to change in plain words and points to a drill in the exercise directory.
   Holds (plank, wall sit) are timed instead of counted: Myo counts the seconds held in good form.
   Every pattern has a reference rig, a stick figure driven through the same rules, so the checks can be seen and
   tested without a camera. These are coaching estimates from a 2D camera, not clinical measurements. */
(function () {
  'use strict';
  const MIN = 0.3, R = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ok = (p) => !!(p && p.score >= MIN);
  const pick = (kp, n) => (ok(kp[n]) ? kp[n] : null);
  const angle = (a, b, c) => { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y]; const d = Math.hypot(...v1) * Math.hypot(...v2) || 1; return Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / d, -1, 1)) / R; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const midP = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, score: Math.min(a.score, b.score) });
  // tilt of the segment from lo up to up away from vertical: 0 upright, 90 level
  const lean = (lo, up) => Math.atan2(Math.abs(up.x - lo.x), lo.y - up.y) / R;
  // the same, signed: + when up sits ahead of lo in the direction the person faces
  const leanS = (lo, up, face) => Math.atan2((up.x - lo.x) * face, lo.y - up.y) / R;
  // bend at h away from the straight line a–c: + when h sits below the line (sag), − above it (pike, arch)
  function lineDev(a, h, c) {
    const d = 180 - angle(a, h, c), t = c.x !== a.x ? (h.x - a.x) / (c.x - a.x) : 0.5, ly = a.y + (c.y - a.y) * t;
    return h.y >= ly ? d : -d;
  }
  const conf = (kp, names) => names.reduce((s, n) => s + ((kp[n] && kp[n].score) || 0), 0);
  const sideOf = (kp, joints) => (conf(kp, joints.map((j) => 'left_' + j)) >= conf(kp, joints.map((j) => 'right_' + j)) ? 'left' : 'right');
  const other = (side) => (side === 'left' ? 'right' : 'left');
  function facing(kp, side) {
    const n = pick(kp, 'nose'), e = pick(kp, side + '_ear') || pick(kp, other(side) + '_ear'), s = pick(kp, side + '_shoulder');
    if (n && e) return n.x >= e.x ? 1 : -1;
    if (n && s) return n.x >= s.x ? 1 : -1;
    return 1;
  }
  const pts = (kp, side, joints) => joints.map((j) => pick(kp, side + '_' + j));
  function isFront(kp) {
    const LS = pick(kp, 'left_shoulder'), RS = pick(kp, 'right_shoulder'), LH = pick(kp, 'left_hip'), RH = pick(kp, 'right_hip');
    if (!LS || !RS) return false;
    const span = Math.abs(LS.x - RS.x), torso = LH && RH ? Math.abs((LH.y + RH.y) / 2 - (LS.y + RS.y) / 2) : span * 1.6;
    return span >= torso * 0.45;
  }
  const NO = (msg) => ({ ok: false, msg });
  const SIDE = (what) => `Turn side-on to the camera with ${what} in frame.`;
  const FRONT = (what) => `Face the camera square-on with ${what} in frame.`;
  const r0 = (v) => Math.round(v);
  const Side = (s) => (s === 'left' ? 'Left' : 'Right');
  // the largest of the numbers given, ignoring missing ones
  const mx = (...v) => { const f = v.filter((x) => typeof x === 'number' && Number.isFinite(x)); return f.length ? Math.max(...f) : undefined; };
  const mn = (...v) => { const f = v.filter((x) => typeof x === 'number' && Number.isFinite(x)); return f.length ? Math.min(...f) : undefined; };
  const rng = (a, k) => (a.max[k] != null && a.min[k] != null ? a.max[k] - a.min[k] : 0);

  /* ── the patterns ──────────────────────────────────────────────────
     start 'hi': the rep starts with the signal high (≥ hi) and turns at ≤ lo; start 'lo' the other way round.
     first: what the first half of the rep is ('ecc' lowering, 'con' lifting). An exercise can override start,
     thresholds and limits through its x settings in the exercise directory. */
  const P = {};

  P.squat = {
    name: 'Squat', view: 'Side-on, or facing the camera for knee tracking', start: 'hi', hi: 160, lo: 125, first: 'ecc',
    tip: 'Film side-on at hip height, 3–4 m away, whole body in frame. Face the camera instead to check that the knees track over the toes.',
    partial: 'Squat to at least a half squat for it to count.',
    frame(kp, mem) {
      if (isFront(kp)) {
        const Q = ['left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle', 'left_shoulder', 'right_shoulder'].map((n) => pick(kp, n));
        if (Q.some((x) => !x)) return NO(FRONT('hips, knees and ankles'));
        const [LH, RH, LK, RK, LA, RA, LS, RS] = Q;
        const leg = ((LA.y - LH.y) + (RA.y - RH.y)) / 2; mem.leg = Math.max(mem.leg || 0, leg);
        const r = leg / mem.leg, mid = (LH.x + RH.x) / 2;
        // knee caving in: bend of the leg toward the midline, from the front (the frontal-plane projection angle)
        const valg = (H, K, A) => { const d = 180 - angle(H, K, A), lx = H.x + (A.x - H.x) * ((K.y - H.y) / ((A.y - H.y) || 1)); return (K.x - lx) * Math.sign(mid - H.x) > 0 ? d : -d; };
        const span = Math.abs(LH.x - RH.x) || 1, sh = midP(LS, RS);
        return { ok: true, view: 'front', side: '', sig: 85 + (r - 0.55) / 0.45 * 90,
          m: { r, vL: valg(LH, LK, LA), vR: valg(RH, RK, RA), shift: Math.abs(sh.x - mid) / span * 100, tilt: Math.abs(LH.y - RH.y) / span * 100 },
          arcs: [['left_hip', 'left_knee', 'left_ankle', angle(LH, LK, LA)], ['right_hip', 'right_knee', 'right_ankle', angle(RH, RK, RA)]] };
      }
      const side = sideOf(kp, ['shoulder', 'hip', 'knee', 'ankle']), Q = pts(kp, side, ['shoulder', 'hip', 'knee', 'ankle']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, hip, knee and ankle'));
      const [S, H, K, A] = Q, knee = angle(H, K, A), hip = angle(S, H, K), shin = dist(K, A) || 1;
      return { ok: true, view: 'side', side, sig: knee,
        m: { knee, hip, torso: lean(H, S), drift: Math.abs(S.x - A.x) / shin * 100, below: H.y >= K.y - shin * 0.04 ? 1 : 0 },
        arcs: [[side + '_ankle', side + '_knee', side + '_hip', knee], [side + '_shoulder', side + '_hip', side + '_knee', hip]] };
    },
    span: 100,
    checks: [
      { id: 'depth', name: 'Depth', fix: 'goblet-squat', joints: (a) => (a.view === 'side' ? [a.side + '_hip', a.side + '_knee'] : ['left_hip', 'right_hip']),
        test: (a, X) => (a.view === 'side' ? (!a.max.below && a.min.knee > (X.depth || 95) ? 'bad' : false) : (a.min.r > 0.66 ? 'warn' : false)),
        cue: (a) => (a.view === 'side' ? `Hips stayed above parallel (knee bottomed at ${r0(a.min.knee)}°). Sit 2–3 inches deeper.` : 'Not quite to parallel from the front. Sit a little deeper, or film side-on for an exact depth check.') },
      { id: 'lean', name: 'Forward lean', sev: 'bad', fix: 'goblet-squat', joints: (a) => [a.side + '_shoulder', a.side + '_hip'],
        test: (a, X) => a.view === 'side' && a.max.torso > (X.torso || 50), cue: (a) => `Torso leaned ${r0(a.max.torso)}° forward. Keep the chest up and brace before you go down.` },
      { id: 'hipsfirst', name: 'Hips rising first', sev: 'warn', fix: 'box-squat', joints: (a) => [a.side + '_hip'],
        test: (a) => a.view === 'side' && a.t && a.p2max.torso - a.t.torso > 10, cue: (a) => `Hips rose faster than the chest on the way up (torso tipped ${r0(a.p2max.torso - a.t.torso)}° further). Drive the chest and hips up together.` },
      { id: 'balance', name: 'Weight drifting forward', sev: 'warn', fix: 'goblet-squat', joints: (a) => [a.side + '_shoulder', a.side + '_ankle'],
        test: (a) => a.view === 'side' && a.max.drift > 45, cue: (a) => `Shoulders drifted ${r0(a.max.drift)}% of a shin length ahead of the ankles. Keep the weight over the middle of the foot.` },
      { id: 'valgus', name: 'Knees caving in', fix: 'band-squat', joints: (a) => (a.max.vL >= a.max.vR ? ['left_knee'] : ['right_knee']),
        test: (a) => { if (a.view !== 'front') return false; const v = mx(a.max.vL, a.max.vR); return v > 15 ? 'bad' : v > 10 ? 'warn' : false; },
        cue: (a) => `${a.max.vL >= a.max.vR ? 'Left' : 'Right'} knee caved in ${r0(mx(a.max.vL, a.max.vR))}° at the bottom. Push the knees out over the toes.` },
      { id: 'shift', name: 'Shifting to one side', sev: 'warn', fix: 'goblet-squat', joints: () => ['left_hip', 'right_hip'],
        test: (a) => a.view === 'front' && a.max.shift > 12, cue: (a) => `Body shifted to one side (${r0(a.max.shift)}% of hip width). Keep the weight even on both feet.` }
    ],
    good: (a) => (a.view === 'side' ? `${a.max.below ? 'below parallel' : 'to depth'}, torso ${r0(a.max.torso)}°, knee ${r0(a.min.knee)}° at the bottom.` : `knees tracking (${r0(mx(a.max.vL, a.max.vR, 0))}° at most), weight even.`),
    key: (a) => (a.view === 'side' ? `knee ${r0(a.min.knee)}° · torso ${r0(a.max.torso)}°` : `depth ${r0((1 - a.min.r) * 100)}% · knees ${r0(a.max.vL)}°/${r0(a.max.vR)}°`),
    rows(f, last) {
      const m = f.m;
      if (f.view === 'front') return [['Left knee in', m.vL, '≤ 10°', m.vL <= 10 ? 'good' : m.vL <= 15 ? 'warn' : 'bad'], ['Right knee in', m.vR, '≤ 10°', m.vR <= 10 ? 'good' : m.vR <= 15 ? 'warn' : 'bad'],
        ['Squat depth', (1 - m.r) * 100, '≥ 34%', 'good', '%'], ['Side shift', m.shift, '≤ 12%', m.shift <= 12 ? 'good' : 'warn', '%']];
      return [['Knee, bottom of last rep', last && last.min.knee != null ? last.min.knee : m.knee, '≤ 95°', !last || last.min.knee == null ? 'good' : last.min.knee <= 95 || last.max.below ? 'good' : 'bad'],
        ['Hip angle', m.hip, 'live', 'good'], ['Torso lean', m.torso, '≤ 45°', m.torso <= 45 ? 'good' : m.torso <= 52 ? 'warn' : 'bad'],
        ['Shoulders ahead of ankles', m.drift, '≤ 30% shin', m.drift <= 30 ? 'good' : m.drift <= 45 ? 'warn' : 'bad', '%']];
    },
    demo: [['shallow', 'Shallow depth'], ['lean', 'Excess forward lean'], ['hipsfirst', 'Hips rise first'], ['fast', 'Rushed lowering']]
  };

  P.hinge = {
    name: 'Hip hinge', view: 'Side-on', start: 'hi', hi: 160, lo: 130, first: 'ecc',
    tip: 'Film side-on at hip height with the whole body and the weight in frame.',
    partial: 'Hinge further for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'hip', 'knee', 'ankle']), Q = pts(kp, side, ['shoulder', 'hip', 'knee', 'ankle']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, hip, knee and ankle'));
      const [S, H, K, A] = Q, W = pick(kp, side + '_wrist'), face = facing(kp, side), shin = dist(K, A) || 1;
      const hip = angle(S, H, K), knee = angle(H, K, A);
      return { ok: true, view: 'side', side, sig: hip,
        m: { hip, knee, torso: leanS(H, S, face), path: W ? Math.abs(W.x - (A.x + face * 0.15 * shin)) / shin * 100 : undefined },
        arcs: [[side + '_shoulder', side + '_hip', side + '_knee', hip], [side + '_hip', side + '_knee', side + '_ankle', knee]] };
    },
    span: 95,
    checks: [
      { id: 'knees', name: 'Too much knee bend', sev: 'warn', fix: 'hinge-drill', joints: (a) => [a.side + '_knee'],
        test: (a, X) => !!X.kneeMin && a.min.knee < X.kneeMin, cue: (a) => `Knees bent to ${r0(a.min.knee)}°: that turns the hinge into a squat. Push the hips back and keep a soft knee.` },
      { id: 'lockout', name: 'Unfinished lockout', sev: 'warn', fix: 'hip-thrust', joints: (a) => [a.side + '_hip'],
        test: (a) => mx(a.max.hip, a.end.max.hip) < 165, cue: (a) => `Hips finished at ${r0(mx(a.max.hip, a.end.max.hip))}°. Stand all the way up and squeeze the glutes.` },
      { id: 'leanback', name: 'Leaning back at the top', sev: 'warn', fix: null, joints: (a) => [a.side + '_shoulder'],
        test: (a) => mn(a.min.torso, a.end.min.torso) < -10, cue: (a) => `Leaned back ${r0(-mn(a.min.torso, a.end.min.torso))}° at the top. Finish tall with the ribs down.` },
      { id: 'path', name: 'Weight drifting away', sev: 'warn', fix: 'hinge-drill', joints: (a) => [a.side + '_wrist'],
        test: (a, X) => !X.noPath && mx(a.max.path, a.s && a.s.path) > 45, cue: (a) => `The weight drifted forward (${r0(mx(a.max.path, a.s && a.s.path))}% of a shin length). Keep it close, brushing the legs.` },
      { id: 'hipsfirst', name: 'Hips rising first', sev: 'warn', fix: 'hinge-drill', joints: (a) => [a.side + '_hip'],
        test: (a, X) => X.start === 'lo' && a.s && a.p1max.torso - a.s.torso > 8, cue: (a) => `Hips rose before the chest (torso tipped ${r0(a.p1max.torso - a.s.torso)}° flatter off the floor). Push the floor away and lift the chest and hips together.` }
    ],
    good: (a) => `hips back to ${r0(a.min.hip)}°, knee ${r0(a.min.knee)}°, locked out at ${r0(mx(a.max.hip, a.end.max.hip))}°.`,
    key: (a) => `hip ${r0(a.min.hip)}° · knee ${r0(a.min.knee)}°`,
    rows(f, last, X) {
      const m = f.m;
      return [['Hip angle', m.hip, 'live', 'good'], ['Knee angle', m.knee, X.kneeMin ? `≥ ${X.kneeMin}°` : 'live', X.kneeMin && m.knee < X.kneeMin ? 'warn' : 'good'],
        ['Torso from vertical', m.torso, 'live', m.torso < -10 ? 'warn' : 'good'],
        ...(m.path != null && !X.noPath ? [['Weight ahead of mid-foot', m.path, '≤ 45% shin', m.path <= 30 ? 'good' : m.path <= 45 ? 'warn' : 'bad', '%']] : [])];
    },
    demo: [['knees', 'Squatting the hinge'], ['path', 'Weight drifting'], ['lockout', 'Short lockout'], ['hipsfirst', 'Hips rise first (deadlift)'], ['fast', 'Rushed lowering']]
  };

  P.lunge = {
    name: 'Lunge', view: 'Side-on', start: 'hi', hi: 150, lo: 120, first: 'ecc',
    tip: 'Film side-on at hip height with both legs in frame. For walking lunges, walk across the camera view.',
    partial: 'Lunge lower for it to count.',
    frame(kp) {
      const Q = ['left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle'].map((n) => pick(kp, n));
      if (Q.some((x) => !x)) return NO(SIDE('both legs'));
      const [LH, RH, LK, RK, LA, RA] = Q, side = sideOf(kp, ['shoulder', 'hip']), S = pick(kp, side + '_shoulder');
      if (!S) return NO(SIDE('your shoulders and both legs'));
      const face = facing(kp, side), front = (LA.x - RA.x) * face >= 0 ? 'left' : 'right';
      const [fH, fK, fA, bH, bK, bA] = front === 'left' ? [LH, LK, LA, RH, RK, RA] : [RH, RK, RA, LH, LK, LA];
      const knee = angle(fH, fK, fA), back = angle(bH, bK, bA);
      return { ok: true, view: 'side', side: front, sig: knee, m: { knee, back, torso: lean(midP(LH, RH), S), frontL: front === 'left' ? 1 : 0 },
        arcs: [[front + '_hip', front + '_knee', front + '_ankle', knee], [other(front) + '_hip', other(front) + '_knee', other(front) + '_ankle', back]] };
    },
    span: 80,
    checks: [
      { id: 'depth', name: 'Depth', sev: 'warn', fix: 'split-squat', joints: (a) => [a.side + '_knee'],
        test: (a) => a.min.knee > 105, cue: (a) => `Front knee bottomed at ${r0(a.min.knee)}°. Sink until the back knee nearly touches the floor.` },
      { id: 'backknee', name: 'Back knee too straight', sev: 'warn', fix: 'split-squat', joints: (a) => [other(a.side) + '_knee'],
        test: (a) => a.min.back > 125, cue: (a) => `Back knee only bent to ${r0(a.min.back)}°. Drop it straight down under the hip.` },
      { id: 'torso', name: 'Leaning forward', sev: 'warn', fix: 'split-squat', joints: (a) => [a.side + '_hip', a.side + '_shoulder'],
        test: (a, X) => a.max.torso > (X.torso || 25), cue: (a) => `Torso leaned ${r0(a.max.torso)}°. Stay tall over the hips.` }
    ],
    good: (a) => `${Side(a.side).toLowerCase()} leg in front, knee ${r0(a.min.knee)}°, back knee ${r0(a.min.back)}°, torso ${r0(a.max.torso)}°.`,
    key: (a) => `${Side(a.side)} front · knee ${r0(a.min.knee)}°`,
    rows: (f) => [['Front knee', f.m.knee, '≈ 90° at the bottom', 'good'], ['Back knee', f.m.back, '≈ 90° at the bottom', 'good'], ['Torso lean', f.m.torso, '≤ 25°', f.m.torso <= 25 ? 'good' : f.m.torso <= 32 ? 'warn' : 'bad']],
    demo: [['shallow', 'Shallow lunge'], ['lean', 'Leaning forward'], ['fast', 'Rushed lowering']]
  };

  P.pushup = {
    name: 'Push-up', view: 'Side-on', start: 'hi', hi: 150, lo: 110, first: 'ecc',
    tip: 'Put the phone on the floor 2 m to your side so shoulders, hips and ankles are all in frame.',
    partial: 'Lower further for it to count.',
    frame(kp, mem, X) {
      const end = X.knees ? 'knee' : 'ankle', side = sideOf(kp, ['shoulder', 'elbow', 'wrist', 'hip']), Q = pts(kp, side, ['shoulder', 'elbow', 'wrist', 'hip', end]);
      if (Q.some((x) => !x)) return NO(SIDE(`shoulder, elbow, wrist, hip and ${end}`));
      const [S, E, W, H, A] = Q, elbow = angle(S, E, W);
      return { ok: true, view: 'side', side, sig: elbow, m: { elbow, line: lineDev(S, H, A) }, arcs: [[side + '_shoulder', side + '_elbow', side + '_wrist', elbow]] };
    },
    span: 85,
    checks: [
      { id: 'depth', name: 'Depth', fix: 'incline-push-up', joints: (a) => [a.side + '_elbow'],
        test: (a) => (a.min.elbow > 105 ? 'bad' : a.min.elbow > 92 ? 'warn' : false), cue: (a) => `Elbows only bent to ${r0(a.min.elbow)}°. Lower until the chest is a fist from the floor (about 90°).` },
      { id: 'sag', name: 'Hips sagging', fix: 'plank', joints: (a) => [a.side + '_hip'],
        test: (a) => (a.max.line > 12 ? 'bad' : a.max.line > 7 ? 'warn' : false), cue: (a) => `Hips sagged ${r0(a.max.line)}° below a straight line. Brace the abs and squeeze the glutes.` },
      { id: 'pike', name: 'Hips piking', fix: 'plank', joints: (a) => [a.side + '_hip'],
        test: (a) => (a.min.line < -12 ? 'bad' : a.min.line < -7 ? 'warn' : false), cue: (a) => `Hips piked ${r0(-a.min.line)}° above a straight line. Lower them so shoulders, hips and ankles line up.` },
      { id: 'lockout', name: 'Short lockout', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => mx(a.max.elbow, a.end.max.elbow) < 160, cue: () => 'Push all the way up to straight arms.' }
    ],
    good: (a) => `elbows to ${r0(a.min.elbow)}°, body line within ${r0(mx(Math.abs(a.max.line), Math.abs(a.min.line)))}° of straight.`,
    key: (a) => `elbow ${r0(a.min.elbow)}° · line ${r0(a.max.line)}°`,
    rows: (f) => [['Elbow', f.m.elbow, '≤ 90° bottom', 'good'], ['Body line (+ sag, − pike)', f.m.line, '±7°', Math.abs(f.m.line) <= 7 ? 'good' : Math.abs(f.m.line) <= 12 ? 'warn' : 'bad']],
    demo: [['shallow', 'Half reps'], ['sag', 'Hips sagging'], ['pike', 'Hips piking'], ['fast', 'Rushed lowering']]
  };

  P.bench = {
    name: 'Bench press', view: 'Side-on', start: 'hi', hi: 150, lo: 110, first: 'ecc',
    tip: 'Film side-on at bench height, 2–3 m away, with the arm nearest the camera, the bar and your hips in frame.',
    partial: 'Lower the weight further for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'elbow', 'wrist']), Q = pts(kp, side, ['shoulder', 'elbow', 'wrist']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, elbow and wrist'));
      const [S, E, W] = Q, H = pick(kp, side + '_hip'), elbow = angle(S, E, W);
      return { ok: true, view: 'side', side, sig: elbow, m: { elbow, stack: lean(E, W), hipY: H ? H.y / (dist(S, H) || 1) : undefined }, arcs: [[side + '_shoulder', side + '_elbow', side + '_wrist', elbow]] };
    },
    span: 90,
    checks: [
      { id: 'depth', name: 'Depth', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => a.min.elbow > 100, cue: (a) => `Elbows only reached ${r0(a.min.elbow)}°. Lower the weight to the chest.` },
      { id: 'stack', name: 'Wrist not over elbow', sev: 'warn', fix: 'dumbbell-bench-press', joints: (a) => [a.side + '_wrist', a.side + '_elbow'],
        test: (a) => a.t && a.t.stack > 20, cue: (a) => `At the bottom the forearm tilted ${r0(a.t.stack)}° from vertical. Keep the wrist stacked over the elbow.` },
      { id: 'hips', name: 'Hips off the bench', sev: 'warn', fix: null, joints: (a) => [a.side + '_hip'],
        test: (a) => a.s && a.s.hipY != null && a.s.hipY - a.min.hipY > 0.12, cue: () => 'Hips lifted off the bench. Keep them down and drive through the feet.' },
      { id: 'lockout', name: 'Short lockout', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => mx(a.max.elbow, a.end.max.elbow) < 160, cue: () => 'Press all the way to straight arms.' }
    ],
    good: (a) => `to the chest (elbow ${r0(a.min.elbow)}°), forearm ${r0(a.t ? a.t.stack : 0)}° from vertical.`,
    key: (a) => `elbow ${r0(a.min.elbow)}° · forearm ${r0(a.t ? a.t.stack : 0)}°`,
    rows: (f) => [['Elbow', f.m.elbow, '≤ 90° bottom', 'good'], ['Forearm from vertical', f.m.stack, '≤ 20°', f.m.stack <= 20 ? 'good' : f.m.stack <= 30 ? 'warn' : 'bad']],
    demo: [['shallow', 'Half reps'], ['stack', 'Bar path off'], ['hips', 'Hips lifting'], ['fast', 'Rushed lowering']]
  };

  P.press = {
    name: 'Overhead press', view: 'Facing the camera', start: 'hi', hi: 155, lo: 105, first: 'ecc',
    tip: 'Film from the front at chest height with both hands in frame at lockout. Start each set at lockout.',
    partial: 'Lower to about chin height for it to count.',
    frame(kp) {
      const Q = ['left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_wrist', 'right_wrist'].map((n) => pick(kp, n));
      if (Q.some((x) => !x)) return NO(FRONT('both shoulders, elbows and hands'));
      if (!isFront(kp)) return NO('Turn to face the camera square-on. The press check needs both shoulders side by side.');
      const [LS, RS, LE, RE, LW, RW] = Q, eL = angle(LS, LE, LW), eR = angle(RS, RE, RW);
      const tilt = Math.atan2(Math.abs(LS.y - RS.y), Math.abs(LS.x - RS.x) || 1) / R;
      return { ok: true, view: 'front', side: '', sig: Math.max(eL, eR),
        m: { eL, eR, tiltL: LS.y < RS.y ? tilt : 0, tiltR: RS.y < LS.y ? tilt : 0, tilt },
        arcs: [['right_shoulder', 'right_elbow', 'right_wrist', eR], ['left_shoulder', 'left_elbow', 'left_wrist', eL]] };
    },
    span: 95,
    checks: [
      { id: 'shrug', name: 'Shoulder shrug', sev: 'bad', fix: 'band-pull-apart', joints: (a) => [(mx(a.end.max.tiltL, a.max.tiltL) >= mx(a.end.max.tiltR, a.max.tiltR) ? 'left' : 'right') + '_shoulder'],
        test: (a) => mx(a.end.max.tilt, a.t && a.t.tilt) > 4,
        cue: (a) => `${mx(a.end.max.tiltL, a.max.tiltL) >= mx(a.end.max.tiltR, a.max.tiltR) ? 'Left' : 'Right'} shoulder rising ${r0(mx(a.end.max.tilt, a.t && a.t.tilt))}° at lockout. Pull the shoulder blade down before you press.` },
      { id: 'uneven', name: 'Uneven lockout', sev: 'bad', fix: 'dumbbell-shoulder-press', joints: (a) => [(mx(a.end.max.eL, a.s && a.s.eL) < mx(a.end.max.eR, a.s && a.s.eR) ? 'left' : 'right') + '_elbow'],
        test: (a) => Math.abs(mx(a.end.max.eL, a.s && a.s.eL) - mx(a.end.max.eR, a.s && a.s.eR)) > 12,
        cue: (a) => { const l = mx(a.end.max.eL, a.s && a.s.eL), r = mx(a.end.max.eR, a.s && a.s.eR); return `${l < r ? 'Left' : 'Right'} arm locks out ${r0(Math.abs(l - r))}° short of the other. Drive both to full extension.`; } },
      { id: 'lockout', name: 'Short lockout', sev: 'warn', fix: null, joints: () => ['left_elbow', 'right_elbow'],
        test: (a) => mx(a.end.max.eL, a.end.max.eR, a.s && a.s.eL, a.s && a.s.eR) < 160, cue: (a) => `Lockout reached ${r0(mx(a.end.max.eL, a.end.max.eR, a.s && a.s.eL, a.s && a.s.eR))}°. Finish each rep with straight arms.` },
      { id: 'depth', name: 'Depth', sev: 'warn', fix: null, joints: () => ['left_elbow', 'right_elbow'],
        test: (a, X) => a.ext > (X.depth || 95), cue: (a) => `Elbows stopped at ${r0(a.ext)}°. Lower to about chin height.` }
    ],
    good: (a) => { const l = mx(a.end.max.eL, a.s && a.s.eL) || 0, r = mx(a.end.max.eR, a.s && a.s.eR) || 0; return `full lockout, shoulders level, symmetry ${r0(clamp(100 - Math.abs(l - r) * 0.9 - (a.end.max.tilt || 0) * 1.6, 0, 100))}%.`; },
    key: (a) => `lockout ${r0(mx(a.end.max.eL, a.s && a.s.eL) || 0)}°/${r0(mx(a.end.max.eR, a.s && a.s.eR) || 0)}° · tilt ${r0(a.end.max.tilt || 0)}°`,
    rows(f, last) {
      const m = f.m, ls = last ? Math.abs((mx(last.end.max.eL, last.s && last.s.eL) || 0) - (mx(last.end.max.eR, last.s && last.s.eR) || 0)) : 0, sym = clamp(100 - ls * 0.9 - ((last && last.end.max.tilt) || 0) * 1.6, 0, 100);
      return [['Right elbow', m.eR, '≥ 165° top', 'good'], ['Left elbow', m.eL, '≥ 165° top', 'good'], ['Shoulder tilt', m.tilt, '≤ 3°', m.tilt <= 3 ? 'good' : m.tilt <= 6 ? 'warn' : 'bad'],
        ['Symmetry, last rep', sym, '≥ 95%', sym >= 95 ? 'good' : sym >= 88 ? 'warn' : 'bad', '%']];
    },
    demo: [['shrug', 'Left shoulder shrug'], ['uneven', 'Uneven lockout'], ['fast', 'Rushed lowering']]
  };

  P.row = {
    name: 'Row', view: 'Side-on', start: 'hi', hi: 145, lo: 100, first: 'con',
    tip: 'Film side-on at hip height with the working arm nearest the camera and your hips in frame.',
    partial: 'Pull further for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'elbow', 'wrist', 'hip']), Q = pts(kp, side, ['shoulder', 'elbow', 'wrist', 'hip']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, elbow, wrist and hip'));
      const [S, E, W, H] = Q, elbow = angle(S, E, W);
      return { ok: true, view: 'side', side, sig: elbow, m: { elbow, torso: lean(H, S) }, arcs: [[side + '_shoulder', side + '_elbow', side + '_wrist', elbow]] };
    },
    span: 95,
    checks: [
      { id: 'pull', name: 'Short pull', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => a.min.elbow > 90, cue: (a) => `Elbow only bent to ${r0(a.min.elbow)}°. Pull the hand to the lower ribs.` },
      { id: 'stretch', name: 'No full stretch', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => mx(a.s && a.s.elbow, a.end.max.elbow) < 150, cue: () => 'Let the arm straighten fully at the bottom.' },
      { id: 'swing', name: 'Body swinging', sev: 'bad', fix: 'chest-supported-row', joints: (a) => [a.side + '_shoulder', a.side + '_hip'],
        test: (a, X) => rng(a, 'torso') > (X.swing || 12), cue: (a) => `Torso moved ${r0(rng(a, 'torso'))}° to swing the weight. Lighten it and keep the chest still.` },
      { id: 'upright', name: 'Too upright', sev: 'warn', fix: null, joints: (a) => [a.side + '_hip'],
        test: (a, X) => !!X.torsoMin && a.min.torso < X.torsoMin, cue: (a) => `Torso rose to ${r0(a.min.torso)}° from vertical. Hinge to about 45° and stay there.` }
    ],
    good: (a) => `elbow to ${r0(a.min.elbow)}°, torso steady within ${r0(rng(a, 'torso'))}°.`,
    key: (a) => `elbow ${r0(a.min.elbow)}° · torso ±${r0(rng(a, 'torso'))}°`,
    rows: (f) => [['Elbow', f.m.elbow, '≤ 90° top', 'good'], ['Torso from vertical', f.m.torso, 'steady', 'good']],
    demo: [['short', 'Short pull'], ['swing', 'Swinging the torso'], ['fast', 'Rushed lowering']]
  };

  P.pull = {
    name: 'Vertical pull', view: 'Facing the camera', start: 'hi', hi: 150, lo: 95, first: 'con',
    tip: 'Film from the front, 3 m away, with the bar, both hands and your head in frame.',
    partial: 'Pull higher for it to count.',
    frame(kp) {
      const Q = ['left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_wrist', 'right_wrist', 'nose'].map((n) => pick(kp, n));
      if (Q.some((x) => !x)) return NO(FRONT('your head, both shoulders, elbows and hands'));
      const [LS, RS, LE, RE, LW, RW, N] = Q, eL = angle(LS, LE, LW), eR = angle(RS, RE, RW), ua = (dist(LS, LE) + dist(RS, RE)) / 2 || 1;
      const LH = pick(kp, 'left_hip'), RH = pick(kp, 'right_hip'), span = Math.abs(LS.x - RS.x) || 1, sh = midP(LS, RS);
      return { ok: true, view: 'front', side: '', sig: (eL + eR) / 2,
        m: { eL, eR, chin: (N.y - (LW.y + RW.y) / 2) / ua, asym: Math.abs(eL - eR), hipX: LH && RH ? (midP(LH, RH).x - sh.x) / span : undefined },
        arcs: [['left_shoulder', 'left_elbow', 'left_wrist', eL], ['right_shoulder', 'right_elbow', 'right_wrist', eR]] };
    },
    span: 115,
    checks: [
      { id: 'top', name: 'Short at the top', sev: 'bad', fix: 'assisted-pull-up', joints: () => ['nose'],
        test: (a, X) => a.min.chin > (X.top === 'chest' ? -0.35 : 0),
        cue: (a, X) => (X.top === 'chest' ? 'The bar stopped above the upper chest. Pull it all the way down, elbows to your sides.' : 'Chin stayed below the bar. Pull until the chin clears your hands.') },
      { id: 'hang', name: 'No full hang', sev: 'warn', fix: null, joints: () => ['left_elbow', 'right_elbow'],
        test: (a) => mx(a.s && a.s.eL, a.end.max.eL) < 155 || mx(a.s && a.s.eR, a.end.max.eR) < 155,
        cue: (a, X) => (X.top === 'chest' ? 'Let the arms straighten fully overhead between reps.' : 'Start each rep from a full hang with straight arms.') },
      { id: 'uneven', name: 'One arm pulling more', sev: 'warn', fix: null, joints: () => ['left_elbow', 'right_elbow'],
        test: (a) => a.t && a.t.asym > 15, cue: (a) => `One arm bent ${r0(a.t.asym)}° more than the other at the top. Pull evenly.` },
      { id: 'swing', name: 'Swinging', sev: 'warn', fix: 'assisted-pull-up', joints: () => ['left_hip', 'right_hip'],
        test: (a, X) => !!X.kip && rng(a, 'hipX') > 0.35, cue: (a) => `Body swinging (hips moved ${r0(rng(a, 'hipX') * 100)}% of shoulder width). Lower with control and keep the legs quiet.` }
    ],
    good: (a, X) => `${X.top === 'chest' ? 'bar to the chest' : 'chin over the bar'}, elbows to ${r0(a.ext)}°, both arms even.`,
    key: (a) => `elbows ${r0(a.ext)}° · ${a.min.chin <= 0 ? 'over' : 'under'} the bar`,
    rows: (f) => [['Left elbow', f.m.eL, '≥ 155° bottom', 'good'], ['Right elbow', f.m.eR, '≥ 155° bottom', 'good'], ['Arms uneven by', f.m.asym, '≤ 15°', f.m.asym <= 15 ? 'good' : 'warn']],
    demo: [['chin', 'Chin under the bar'], ['kip', 'Swinging'], ['fast', 'Dropping fast']]
  };

  P.curl = {
    name: 'Curl', view: 'Side-on', start: 'hi', hi: 140, lo: 80, first: 'con',
    tip: 'Film side-on at chest height with the working arm nearest the camera, from shoulder to hips.',
    partial: 'Curl higher for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'elbow', 'wrist', 'hip']), Q = pts(kp, side, ['shoulder', 'elbow', 'wrist', 'hip']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, elbow, wrist and hip'));
      const [S, E, W, H] = Q, elbow = angle(S, E, W);
      return { ok: true, view: 'side', side, sig: elbow, m: { elbow, drift: angle(H, S, E), torso: lean(H, S) }, arcs: [[side + '_shoulder', side + '_elbow', side + '_wrist', elbow]] };
    },
    span: 110,
    checks: [
      { id: 'top', name: 'Short at the top', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => a.min.elbow > 65, cue: (a) => `Elbow only closed to ${r0(a.min.elbow)}°. Curl all the way up.` },
      { id: 'bottom', name: 'No full stretch', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => mx(a.s && a.s.elbow, a.end.max.elbow) < 150, cue: (a) => `Arm only straightened to ${r0(mx(a.s && a.s.elbow, a.end.max.elbow))}°. Lower all the way.` },
      { id: 'drift', name: 'Elbow drifting forward', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow', a.side + '_shoulder'],
        test: (a) => a.max.drift > 25, cue: (a) => `Elbow drifted ${r0(a.max.drift)}° forward. Pin it to your side.` },
      { id: 'swing', name: 'Body swinging', sev: 'bad', fix: null, joints: (a) => [a.side + '_hip', a.side + '_shoulder'],
        test: (a) => rng(a, 'torso') > 8, cue: (a) => `Body swung ${r0(rng(a, 'torso'))}° to lift the weight. Lighten it and stand still.` }
    ],
    good: (a) => `full range (${r0(a.min.elbow)}° to ${r0(mx(a.s && a.s.elbow, a.end.max.elbow) || 0)}°), elbow pinned within ${r0(a.max.drift)}°.`,
    key: (a) => `elbow ${r0(a.min.elbow)}° · drift ${r0(a.max.drift)}°`,
    rows: (f) => [['Elbow', f.m.elbow, '≤ 60° top', 'good'], ['Upper arm from torso', f.m.drift, '≤ 25°', f.m.drift <= 25 ? 'good' : 'warn'], ['Torso lean', f.m.torso, 'steady', 'good']],
    demo: [['short', 'Half reps'], ['drift', 'Elbow drifting'], ['swing', 'Body swinging'], ['fast', 'Dropping fast']]
  };

  P.triceps = {
    name: 'Triceps extension', view: 'Side-on', start: 'lo', hi: 150, lo: 100, first: 'con',
    tip: 'Film side-on at chest height with the working arm nearest the camera.',
    partial: 'Straighten the arms further for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'elbow', 'wrist', 'hip']), Q = pts(kp, side, ['shoulder', 'elbow', 'wrist', 'hip']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, elbow, wrist and hip'));
      const [S, E, W, H] = Q, elbow = angle(S, E, W);
      return { ok: true, view: 'side', side, sig: elbow, m: { elbow, drift: angle(H, S, E), torso: lean(H, S) }, arcs: [[side + '_shoulder', side + '_elbow', side + '_wrist', elbow]] };
    },
    span: 100,
    checks: [
      { id: 'lockout', name: 'Short lockout', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow'],
        test: (a) => a.max.elbow < 160, cue: (a) => `Elbows reached ${r0(a.max.elbow)}°. Lock out fully at the bottom.` },
      { id: 'drift', name: 'Upper arms moving', sev: 'warn', fix: null, joints: (a) => [a.side + '_elbow', a.side + '_shoulder'],
        test: (a) => rng(a, 'drift') > 20, cue: (a) => `Upper arms swung ${r0(rng(a, 'drift'))}°. Keep them still at your sides.` },
      { id: 'lean', name: 'Leaning into it', sev: 'warn', fix: null, joints: (a) => [a.side + '_hip'],
        test: (a) => rng(a, 'torso') > 10, cue: (a) => `Torso moved ${r0(rng(a, 'torso'))}° to push. Stand tall and let the arms do the work.` }
    ],
    good: (a) => `locked out at ${r0(a.max.elbow)}°, upper arm still within ${r0(rng(a, 'drift'))}°.`,
    key: (a) => `lockout ${r0(a.max.elbow)}° · arm ±${r0(rng(a, 'drift'))}°`,
    rows: (f) => [['Elbow', f.m.elbow, '≥ 165° bottom', 'good'], ['Upper arm from torso', f.m.drift, 'steady', 'good']],
    demo: [['short', 'Short lockout'], ['drift', 'Elbows swinging'], ['lean', 'Leaning in'], ['fast', 'Rushed return']]
  };

  P.raise = {
    name: 'Lateral raise', view: 'Facing the camera', start: 'lo', hi: 70, lo: 30, first: 'con',
    tip: 'Film from the front at chest height with your head, both arms and hips in frame.',
    partial: 'Raise the arms higher for it to count.',
    frame(kp) {
      const Q = ['left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_hip', 'right_hip', 'nose'].map((n) => pick(kp, n));
      if (Q.some((x) => !x)) return NO(FRONT('your head, both arms and hips'));
      const [LS, RS, LE, RE, LH, RH, N] = Q, aL = angle(LH, LS, LE), aR = angle(RH, RS, RE), span = Math.abs(LS.x - RS.x) || 1;
      return { ok: true, view: 'front', side: '', sig: (aL + aR) / 2, m: { aL, aR, neck: ((LS.y + RS.y) / 2 - N.y) / span },
        arcs: [['left_hip', 'left_shoulder', 'left_elbow', aL], ['right_hip', 'right_shoulder', 'right_elbow', aR]] };
    },
    span: 75,
    checks: [
      { id: 'low', name: 'Not to shoulder height', sev: 'warn', fix: null, joints: () => ['left_shoulder', 'right_shoulder'],
        test: (a) => a.ext < 80, cue: (a) => `Arms reached ${r0(a.ext)}°. Raise to shoulder height (about 90°).` },
      { id: 'high', name: 'Too high', sev: 'warn', fix: null, joints: () => ['left_shoulder', 'right_shoulder'],
        test: (a) => a.ext > 105, cue: (a) => `Arms went to ${r0(a.ext)}°. Stop at shoulder height so the shoulders, not the traps, do the work.` },
      { id: 'shrug', name: 'Shoulders shrugging', sev: 'warn', fix: 'band-pull-apart', joints: () => ['left_shoulder', 'right_shoulder'],
        test: (a) => a.s && a.s.neck - a.min.neck > 0.08, cue: () => 'Shoulders shrugged up as you lifted. Keep them down and away from the ears.' },
      { id: 'uneven', name: 'Uneven arms', sev: 'warn', fix: null, joints: (a) => [(a.t && a.t.aL < a.t.aR ? 'left' : 'right') + '_elbow'],
        test: (a) => a.t && Math.abs(a.t.aL - a.t.aR) > 12, cue: (a) => `${a.t.aL < a.t.aR ? 'Left' : 'Right'} arm ${r0(Math.abs(a.t.aL - a.t.aR))}° lower at the top. Raise both evenly.` }
    ],
    good: (a) => `to ${r0(a.ext)}°, shoulders down, arms even.`,
    key: (a) => `top ${r0(a.ext)}° · L ${r0(a.t ? a.t.aL : 0)}° R ${r0(a.t ? a.t.aR : 0)}°`,
    rows: (f) => [['Left arm', f.m.aL, '≈ 90° top', f.m.aL > 105 ? 'warn' : 'good'], ['Right arm', f.m.aR, '≈ 90° top', f.m.aR > 105 ? 'warn' : 'good']],
    demo: [['high', 'Too high'], ['shrug', 'Shrugging'], ['uneven', 'Uneven arms'], ['fast', 'Dropping fast']]
  };

  P.bridge = {
    name: 'Hip thrust and bridge', view: 'Side-on', start: 'lo', hi: 160, lo: 140, first: 'con',
    tip: 'Film side-on at hip height with your shoulders, hips, knees and feet in frame.',
    partial: 'Drive the hips higher for it to count.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'hip', 'knee', 'ankle']), Q = pts(kp, side, ['shoulder', 'hip', 'knee', 'ankle']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, hip, knee and ankle'));
      const [S, H, K, A] = Q, hip = angle(S, H, K), knee = angle(H, K, A);
      return { ok: true, view: 'side', side, sig: hip, m: { hip, knee, arch: lineDev(S, H, K) }, arcs: [[side + '_shoulder', side + '_hip', side + '_knee', hip], [side + '_hip', side + '_knee', side + '_ankle', knee]] };
    },
    span: 70,
    checks: [
      { id: 'lockout', name: 'Hips not fully up', sev: 'warn', fix: 'glute-bridge', joints: (a) => [a.side + '_hip'],
        test: (a) => a.max.hip < 168, cue: (a) => `Hips stopped at ${r0(a.max.hip)}°. Drive up until shoulders, hips and knees line up.` },
      { id: 'arch', name: 'Arching at the top', sev: 'warn', fix: 'dead-bug', joints: (a) => [a.side + '_hip'],
        test: (a) => a.min.arch < -10, cue: () => 'Arching past straight at the top. Tuck the ribs down and squeeze the glutes.' },
      { id: 'shins', name: 'Feet placement', sev: 'warn', fix: null, joints: (a) => [a.side + '_knee', a.side + '_ankle'],
        test: (a) => a.t && (a.t.knee > 110 || a.t.knee < 70),
        cue: (a) => (a.t.knee > 110 ? `Shins angled forward (knee ${r0(a.t.knee)}°). Bring the feet closer so the shins are vertical at the top.` : `Feet too close (knee ${r0(a.t.knee)}°). Move them out until the shins are vertical at the top.`) }
    ],
    good: (a) => `hips up to ${r0(a.max.hip)}°, knee ${r0(a.t ? a.t.knee : 0)}° at the top.`,
    key: (a) => `hip ${r0(a.max.hip)}° · knee ${r0(a.t ? a.t.knee : 0)}°`,
    rows: (f) => [['Hip angle', f.m.hip, '≥ 170° top', 'good'], ['Knee angle', f.m.knee, '≈ 90° top', 'good']],
    demo: [['lockout', 'Hips stop short'], ['arch', 'Arching'], ['fast', 'Dropping fast']]
  };

  // holds: checked every frame, timed instead of counted
  P.plank = {
    name: 'Plank', view: 'Side-on', hold: true,
    tip: 'Put the phone on the floor 2 m to your side so shoulders, hips and ankles are all in frame.',
    frame(kp) {
      const side = sideOf(kp, ['shoulder', 'hip', 'ankle']), Q = pts(kp, side, ['shoulder', 'hip', 'ankle']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, hip and ankle'));
      const [S, H, A] = Q, line = lineDev(S, H, A);
      if (lean(A, S) < 45) return NO('Get into the plank position: forearms or hands on the floor, body in one line.');
      return { ok: true, view: 'side', side, m: { line }, arcs: [[side + '_shoulder', side + '_hip', side + '_ankle', 180 - Math.abs(line)]] };
    },
    checks: [
      { id: 'sag', name: 'Hips sagging', fix: 'dead-bug', joints: (a) => [a.side + '_hip'], test: (m) => (m.line > 12 ? 'bad' : m.line > 7 ? 'warn' : false), cue: (m) => `Hips sagging ${r0(m.line)}°. Brace the abs and squeeze the glutes.` },
      { id: 'pike', name: 'Hips piking', fix: null, joints: (a) => [a.side + '_hip'], test: (m) => (m.line < -12 ? 'bad' : m.line < -7 ? 'warn' : false), cue: (m) => `Hips piking ${r0(-m.line)}°. Lower them into one straight line.` }
    ],
    rows: (f) => [['Body line (+ sag, − pike)', f.m.line, '±7°', Math.abs(f.m.line) <= 7 ? 'good' : Math.abs(f.m.line) <= 12 ? 'warn' : 'bad']],
    demo: [['sag', 'Hips sagging'], ['pike', 'Hips piking']]
  };

  P.wallsit = {
    name: 'Wall sit', view: 'Side-on', hold: true,
    tip: 'Film side-on with your back on the wall and hips, knees and ankles in frame.',
    frame(kp) {
      const side = sideOf(kp, ['hip', 'knee', 'ankle']), Q = pts(kp, side, ['shoulder', 'hip', 'knee', 'ankle']);
      if (Q.some((x) => !x)) return NO(SIDE('shoulder, hip, knee and ankle'));
      const [, H, K, A] = Q, knee = angle(H, K, A);
      if (knee > 150) return NO('Slide down the wall until the thighs are level with the floor.');
      return { ok: true, view: 'side', side, m: { knee }, arcs: [[side + '_hip', side + '_knee', side + '_ankle', knee]] };
    },
    checks: [
      { id: 'high', name: 'Too high', fix: null, joints: (a) => [a.side + '_knee'], test: (m) => m.knee > 110 && 'warn', cue: (m) => `Knees at ${r0(m.knee)}°. Slide down toward 90°.` },
      { id: 'low', name: 'Too low', fix: null, joints: (a) => [a.side + '_knee'], test: (m) => m.knee < 75 && 'warn', cue: (m) => `Knees at ${r0(m.knee)}°, below 90°. Slide up a little.` }
    ],
    rows: (f) => [['Knee angle', f.m.knee, '≈ 90°', f.m.knee <= 110 && f.m.knee >= 75 ? 'good' : 'warn']],
    demo: [['high', 'Sitting too high']]
  };

  const TEMPO = { id: 'tempo', name: 'Rushed lowering', fix: null };
  const describe = (pat, id) => (id === 'tempo' ? TEMPO : ((P[pat] && P[pat].checks) || []).find((c) => c.id === id) || { id, name: id, fix: null });

  /* ── the analyzer: one per exercise and set ─────────────────────── */
  function makeAnalyzer(ex, opts = {}) {
    const pat = P[ex.pat], X = Object.assign({}, ex.x || {});
    const start = X.start || pat.start, first = X.first || (start === pat.start ? pat.first : pat.first === 'ecc' ? 'con' : 'ecc');
    const hi = X.hi || pat.hi, lo = X.lo || pat.lo; X.start = start;
    const cue = opts.onCue || (() => {}), target = opts.target || (() => 0);
    const st = { phase: 'init', reps: 0, list: [], hot: {}, hotUntil: 0, mem: {}, pend: null, a: null, sv: null, sm: null, tLeave: 0, ext: null, tTurn: 0, last: null, partialAt: 0,
      hold: pat.hold ? { t0: 0, last: 0, sec: 0, good: 0, faults: {}, since: {}, cueAt: {} } : null, view: '', side: '', frames: 0 };
    const inStart = (v) => (start === 'hi' ? v >= hi : v <= lo);
    const leftStart = (v) => (start === 'hi' ? v < hi - 6 : v > lo + 6);
    const inTurn = (v) => (start === 'hi' ? v <= lo : v >= hi);
    const further = (v, e) => (start === 'hi' ? v < e : v > e);
    const flash = (names, t) => { names.forEach((n) => { st.hot[n] = true; }); st.hotUntil = t + 1800; };
    const take = (o, k, v, f) => { if (typeof v !== 'number' || !Number.isFinite(v)) return; o[k] = o[k] == null ? v : f(o[k], v); };
    const feed = (a, m, p2) => { for (const k in m) { take(a.min, k, m[k], Math.min); take(a.max, k, m[k], Math.max); take(p2 ? a.p2max : a.p1max, k, m[k], Math.max); } };
    const acc = () => ({ min: {}, max: {}, p1max: {}, p2max: {}, end: { min: {}, max: {} } });
    const feedEnd = (a, m) => { for (const k in m) { take(a.end.min, k, m[k], Math.min); take(a.end.max, k, m[k], Math.max); } };

    // early: closed by a save while the last rep was still returning; when that return is the lowering, its time is cut
    // short, so the tempo check is skipped for that rep
    function finish(now, early) {
      const p = st.pend; st.pend = null; if (!p) return;
      const a = p.a, r = p.rep, faults = [], ph2 = Math.max(0, (p.tEnd - p.tTurnEnd) / 1000), r1 = (x) => Math.round(x * 10) / 10;
      r.ecc = r1(first === 'ecc' ? r.ph1 : ph2); r.con = r1(first === 'ecc' ? ph2 : r.ph1); delete r.ph1;
      for (const c of pat.checks) {
        let sev = false; try { sev = c.test(a, X); } catch { sev = false; }
        if (!sev) continue;
        faults.push({ id: c.id, sev: sev === true ? c.sev || 'warn' : sev, text: c.cue(a, X), joints: c.joints ? c.joints(a) : [] });
      }
      const tg = target();
      if (tg && X.tempo !== false && !(early && first === 'con') && r.ecc && r.ecc < tg * 0.65) faults.push({ id: 'tempo', sev: 'warn', text: `Lowering took ${r.ecc.toFixed(1)} s. Take ${tg} s to lower.`, joints: [] });
      r.faults = faults.map((f) => f.id); r.bad = faults.filter((f) => f.sev === 'bad').map((f) => f.id);
      r.score = Math.round(clamp(100 - faults.reduce((s, f) => s + (f.id === 'tempo' ? 6 : f.sev === 'bad' ? 22 : 10), 0), 0, 100));
      r.clean = !faults.length; r.key = pat.key ? pat.key(a, X) : ''; r.side = a.side; r.view = a.view;
      faults.forEach((f) => { flash(f.joints, now || p.tEnd); cue(f.sev, `Rep ${r.n}: ${f.text}`); });
      if (r.clean) cue('good', `Rep ${r.n}: ${pat.good(a, X)}`);
      st.list.push(r); st.last = a;
      if (opts.onRep) opts.onRep(r);
    }

    function holdStep(f, t) {
      const h = st.hold, dt = h.last && t - h.last < 1000 ? (t - h.last) / 1000 : 0; h.last = t; if (!h.t0) h.t0 = t;
      const on = [];
      for (const c of pat.checks) { const sev = c.test(f.m, X); if (sev) on.push({ c, sev: sev === true ? c.sev || 'warn' : sev }); }
      h.sec += dt; if (!on.length) h.good += dt;
      const live = new Set(on.map((o) => o.c.id));
      Object.keys(h.since).forEach((id) => { if (!live.has(id)) delete h.since[id]; });
      on.forEach(({ c, sev }) => {
        h.faults[c.id] = (h.faults[c.id] || 0) + dt; h.since[c.id] = h.since[c.id] || t;
        if (t - h.since[c.id] > 1000 && t - (h.cueAt[c.id] || 0) > 5000) { h.cueAt[c.id] = t; flash(c.joints({ side: f.side }), t); cue(sev, c.cue(f.m, X)); }
      });
      if (dt && !on.length && Math.floor(h.good / 10) > Math.floor((h.good - dt) / 10)) cue('good', `${Math.floor(h.good / 10) * 10} s in good form.`);
      return { ready: true, phase: on.length ? 'adjust' : 'holding', rom: 100, arcs: f.arcs, rows: pat.rows(f, null, X), view: f.view, side: f.side };
    }

    function step(kp, t) {
      if (t > st.hotUntil) st.hot = {};
      const f = pat.frame(kp, st.mem, X);
      if (!f.ok) return { ready: false, msg: f.msg };
      st.frames++; st.view = f.view; st.side = f.side;
      if (pat.hold) return holdStep(f, t);
      const v = f.sig, p = st.pend;
      // after a rep, keep timing the return until the joint settles back at the start position
      if (p) {
        if (start === 'hi' ? v > p.best + 1 : v < p.best - 1) { p.best = v; p.tEnd = t; }
        if (leftStart(v) || t - p.tEnd > 400 || t - p.at > 2500) finish(t); else feedEnd(p.a, f.m);
      }
      if (st.phase === 'init') { if (inStart(v)) { st.phase = 'start'; st.sv = v; st.tLeave = t; st.sm = f.m; } }
      else if (st.phase === 'start') {
        if (st.sv == null || further(st.sv, v)) { st.sv = v; st.sm = f.m; }
        // frames after the last moment at the start position belong to the rep (a hips-first deadlift shows here)
        if (Math.abs(v - st.sv) <= 4) { st.tLeave = t; st.pre = acc(); } else feed(st.pre || (st.pre = acc()), f.m, false);
        if (leftStart(v)) {
          st.a = Object.assign(st.pre || acc(), { s: st.sm || f.m, t: f.m, turned: false, side: f.side, view: f.view, t0: st.tLeave, sv: st.sv, ext: v });
          st.pre = null; st.ext = v; st.hist = [[t, v]]; st.sv = null; feed(st.a, f.m, false); st.phase = 'move';
        }
      } else {
        const a = st.a;
        if (further(v, st.ext)) { st.ext = v; a.t = f.m; a.ext = v; }
        st.hist.push([t, v]);
        feed(a, f.m, Math.abs(v - st.ext) > 6);
        if (inTurn(v)) a.turned = true;
        if (inStart(v)) {
          st.phase = 'start'; st.sv = v; st.tLeave = t; st.sm = f.m;
          const cover = Math.abs(st.ext - a.sv) / pat.span;
          if (a.turned) {
            st.reps++;
            // the turn: from the first to the last moment within 2° of the deepest point (the pause between is timed apart)
            const near = st.hist.filter(([, x]) => Math.abs(x - st.ext) <= 2), tTurn = near[0][0], tTurnEnd = near[near.length - 1][0];
            const rep = { n: st.reps, ph1: (tTurn - a.t0) / 1000, pause: Math.round((tTurnEnd - tTurn) / 100) / 10, rom: Math.round(clamp(cover * 100, 0, 100)), ext: Math.round(st.ext) };
            st.pend = { a, at: t, tEnd: t, best: v, tTurnEnd, rep }; feedEnd(a, f.m);
          } else if (cover > 0.3 && t - st.partialAt > 4000) { st.partialAt = t; cue('warn', `Partial rep, not counted. ${pat.partial}`); }
          st.a = null;
        }
      }
      const away = first === 'ecc' ? 'lowering' : 'lifting', back = first === 'ecc' ? 'lifting' : 'lowering';
      const live = st.phase === 'move' ? (Math.abs(v - st.ext) <= 3 ? away : back) : st.phase === 'init' ? 'get into position' : st.pend ? back : 'ready';
      return { ready: true, phase: live, rom: st.phase === 'move' ? clamp(Math.abs(v - st.a.sv) / pat.span * 100, 0, 100) : 0, arcs: f.arcs, rows: pat.rows(f, st.last, X), view: f.view, side: f.side, reps: st.reps };
    }

    // the set so far, in numbers: what gets saved to the training log. final closes a rep still settling at the
    // start position (on save); without it that rep waits, so its return is timed in full
    function summary(final) {
      if (pat.hold) {
        const h = st.hold; if (h.sec < 1) return null;
        const faults = {}; Object.entries(h.faults).forEach(([k, v]) => { if (v >= 1) faults[k] = Math.round(v); });
        const top = Object.entries(faults).sort((a, b) => b[1] - a[1])[0];
        return { hold: true, sec: Math.round(h.sec), good: Math.round(h.good), score: Math.round(h.good / h.sec * 100), faults, top: top ? top[0] : '', reps: 0, clean: 0, view: st.view };
      }
      if (final && st.pend) finish(null, true);
      const L = st.list; if (!L.length) return null;
      const n = L.length, avg = (k) => { const v = L.map((r) => r[k]).filter((x) => typeof x === 'number' && x > 0); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; };
      const faults = {}; L.forEach((r) => r.faults.forEach((id) => { faults[id] = (faults[id] || 0) + 1; }));
      const top = Object.entries(faults).sort((a, b) => b[1] - a[1])[0];
      // rep speed: the lifting half getting slower through the set (same range) is the usual sign of fatigue
      // (the two quickest of the first three reps against the last two, so one jittery frame does not swing it)
      const cons = L.map((r) => r.con).filter((x) => x > 0.15), mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
      const slow = cons.length >= 4 ? Math.max(0, Math.round((1 - mean(cons.slice(0, 3).sort((x, y) => x - y).slice(0, 2)) / mean(cons.slice(-2))) * 100)) : null;
      const sides = {}; L.forEach((r) => { if (r.side) sides[r.side] = (sides[r.side] || 0) + 1; });
      return { hold: false, reps: n, clean: L.filter((r) => r.clean).length, score: Math.round(L.reduce((a, r) => a + r.score, 0) / n), ecc: avg('ecc'), con: avg('con'), pause: avg('pause'), rom: Math.round(avg('rom') || 0), slow, faults, top: top ? top[0] : '', sides, view: st.view };
    }
    function reset() { st.phase = st.phase === 'init' ? 'init' : 'start'; st.reps = 0; st.list = []; st.pend = null; st.a = null; st.last = null; if (st.hold) st.hold = { t0: 0, last: 0, sec: 0, good: 0, faults: {}, since: {}, cueAt: {} }; }
    return { st, step, summary, reset, pattern: pat, X, first };
  }

  /* ── reference rigs: a stick figure per pattern, 600 × 440 stage ─── */
  const L = { shin: 96, thigh: 102, torso: 128, uarm: 74, farm: 70 };
  // a direction in degrees from vertical-up, + toward where the figure faces
  const go = (p, deg, len, face = 1) => [p[0] + face * Math.sin(deg * R) * len, p[1] - Math.cos(deg * R) * len];
  // two-segment reach from a to b: both joint positions, the caller picks which one (elbow or knee)
  function ik(a, b, L1, L2) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, L1 + L2 - 0.01), base = Math.atan2(dy, dx), t = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const c1 = [a[0] + L1 * Math.cos(base + t), a[1] + L1 * Math.sin(base + t)], c2 = [a[0] + L1 * Math.cos(base - t), a[1] + L1 * Math.sin(base - t)];
    const end = Math.hypot(dx, dy) > L1 + L2 ? [a[0] + dx / Math.hypot(dx, dy) * (L1 + L2), a[1] + dy / Math.hypot(dx, dy) * (L1 + L2)] : b;
    return { c1, c2, end };
  }
  const KP = (xy, sc = 0.95) => ({ x: xy[0], y: xy[1], score: sc });
  // side view: the near side is the left, the far side mirrors it a little behind (or uses its own points)
  function sideKp(p, face = 1) {
    const kp = {};
    ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle'].forEach((j) => { kp['left_' + j] = KP(p[j]); kp['right_' + j] = p[j + '2'] ? KP(p[j + '2'], 0.9) : KP([p[j][0] - face * 5, p[j][1] - 3], 0.45); });
    const up = Math.atan2(p.shoulder[1] - p.hip[1], p.shoulder[0] - p.hip[0]);
    const head = [p.shoulder[0] + Math.cos(up) * 32, p.shoulder[1] + Math.sin(up) * 32];
    kp.nose = KP([head[0] + face * 12, head[1] + 2]); kp.left_ear = KP([head[0] - face * 4, head[1]], 0.8); kp.right_ear = KP([head[0] - face * 4, head[1]], 0.2);
    kp.left_eye = KP([head[0] + face * 8, head[1] - 3], 0.2); kp.right_eye = KP([head[0] + face * 8, head[1] - 3], 0.1);
    return kp;
  }
  const floor = (y = 405) => (ctx, col) => { ctx.strokeStyle = col('--stage-grid'); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(560, y); ctx.stroke(); };
  const both = (...fns) => (ctx, col) => fns.forEach((f) => f(ctx, col));
  const line = (x1, y1, x2, y2, w = 6, c = '--stage-dim') => (ctx, col) => { ctx.strokeStyle = col(c); ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const label = (x, y, t) => (ctx, col) => { ctx.setLineDash([5, 5]); ctx.strokeStyle = col('--accent-2'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 140, y); ctx.lineTo(x + 140, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col('--accent-2'); ctx.font = '10px "Space Mono", ui-monospace, monospace'; ctx.fillText(t, x + 60, y - 6); };

  const RIG = {
    squat(q, F, ph) {
      const A = [250, 395], u = 1 - q, rise = ph === 3;
      const shin = lerp(3, F.shallow ? 26 : 32, q), thigh = lerp(-3, F.shallow ? -50 : -88, q);
      const torso = lerp(6, F.lean ? 62 : 40, q) + (F.hipsfirst && rise ? 30 * Math.sin(Math.PI * u) * (u < 0.6 ? 1 : 0.4) : 0);
      const K = go(A, shin, L.shin), H = go(K, thigh, L.thigh), S = go(H, torso, L.torso), E = go(S, torso + 150, L.uarm), W = go(E, torso - 30, L.farm);
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), label(K[0] - 20, K[1], 'PARALLEL')) };
    },
    hinge(q, F, ph, X) {
      const dl = X.start === 'lo', A = [250, 395], qq = dl ? 1 - q : q;           // a deadlift starts at the bottom
      const pull = dl && ph === 1;
      const kq = pull && F.hipsfirst ? Math.pow(qq, 2.2) : qq, tq = pull && F.hipsfirst ? Math.pow(qq, 0.6) : qq;
      const shin = lerp(2, dl ? 24 : F.knees ? 30 : 9, kq), thigh = lerp(-2, dl ? -62 : F.knees ? -55 : -30, kq);
      const torso = lerp(F.lockout ? 18 : 0, dl ? 58 : F.knees ? 55 : 76, tq) + (pull && F.hipsfirst ? 22 * Math.sin(Math.PI * Math.min(1, (1 - qq) * 1.8)) : 0);
      const K = go(A, shin, L.shin), H = go(K, thigh, L.thigh), S = go(H, torso, L.torso);
      const mid = [lerp(H[0], K[0], 0.55), lerp(H[1], K[1], 0.55)], low = [K[0], K[1] + (dl ? 34 : 18)];
      const tgt = [lerp(mid[0], low[0], qq) + 12 + (F.path ? 46 * qq : 0), lerp(mid[1], low[1], qq)];
      const r = ik(S, tgt, L.uarm, L.farm), E = r.c1[0] > r.c2[0] ? r.c1 : r.c2;
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: r.end }), scene: both(floor(), line(r.end[0] - 4, r.end[1], r.end[0] + 4, r.end[1], 14, '--stage-grid')) };
    },
    lunge(q, F) {
      const A1 = [340, 400], A2 = [150, 392], H = [lerp(252, 245, q), lerp(225, F.shallow ? 268 : 300, q)];
      const f = ik(A1, H, L.shin, L.thigh), K1 = f.c1[0] > f.c2[0] ? f.c1 : f.c2;
      const b = ik(A2, H, L.shin, L.thigh), K2 = b.c1[1] > b.c2[1] ? b.c1 : b.c2;
      const S = go(H, F.lean ? lerp(6, 34, q) : 4, L.torso), E = go(S, 178, L.uarm), W = go(E, 176, L.farm);
      return { kp: sideKp({ ankle: A1, knee: K1, hip: H, shoulder: S, elbow: E, wrist: W, ankle2: A2, knee2: K2, hip2: [H[0] - 3, H[1] - 2] }), scene: floor() };
    },
    pushup(q, F, ph, X) {
      const A = [120, 392], s = F.sag ? 7 : F.pike ? -7 : 0, top = 64, b = lerp(top, F.shallow ? 70 : 79, q);
      const K = go(A, b + s, L.shin), H = go(K, b + s, L.thigh), S = go(H, b - s * 1.55, L.torso);
      const St = go(go(go(A, top, L.shin), top, L.thigh), top, L.torso), W = [St[0] + 2, 393];
      const r = ik(S, W, L.uarm, L.farm), E = r.c1[0] < r.c2[0] ? r.c1 : r.c2;
      return { kp: sideKp({ ankle: X.knees ? [A[0] + 40, A[1] - 6] : A, knee: K, hip: H, shoulder: S, elbow: E, wrist: r.end }), scene: floor(396) };
    },
    bench(q, F, ph) {
      const S = [360, 300], H = [232, F.hips && ph === 3 ? 305 - 30 * Math.sin(Math.PI * (1 - q)) : 305], K = [150, 330], A = [128, 398];
      const W = [S[0] + lerp(4, -60 + (F.stack ? 48 : 0), q), S[1] - lerp(144, F.shallow ? 100 : 70, q)];
      const r = ik(S, W, L.uarm, L.farm), E = r.c1[1] > r.c2[1] ? r.c1 : r.c2;
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: r.end }), scene: both(floor(), line(170, 318, 420, 318, 12), line(190, 324, 190, 398, 5), line(400, 324, 400, 398, 5), line(r.end[0], r.end[1] - 2, r.end[0], r.end[1] + 2, 16, '--stage-grid')) };
    },
    row(q, F, ph) {
      const A = [250, 395], K = go(A, 12, L.shin), H = go(K, -30, L.thigh), pull = ph === 1;
      const torso = 62 - (F.swing && pull ? 22 * Math.sin(Math.PI * q) : 0), S = go(H, torso, L.torso);
      const k = q * (F.short ? 0.8 : 1), ua = lerp(176, 245, k), E = go(S, ua, L.uarm), W = go(E, ua + 180 + lerp(160, 75, k), L.farm);
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), line(W[0] - 3, W[1], W[0] + 3, W[1], 14, '--stage-grid')) };
    },
    curl(q, F, ph) {
      const A = [300, 395], K = go(A, 0, L.shin), H = go(K, 0, L.thigh), lift = ph === 1;
      const S = go(H, 2 + (F.swing && lift ? -14 * Math.sin(Math.PI * q) : 0), L.torso);
      const E = go(S, 180 - (F.drift ? 34 * q : 3 * q), L.uarm), W = go(E, lerp(178, F.short ? 75 : 36, q), L.farm);
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), line(W[0] - 2, W[1], W[0] + 2, W[1], 14, '--stage-grid')) };
    },
    triceps(q, F) {
      const A = [280, 395], K = go(A, 0, L.shin), H = go(K, 0, L.thigh), S = go(H, F.lean ? lerp(4, 20, q) : 4, L.torso);
      const E = go(S, 172 - (F.drift ? 36 * Math.sin(Math.PI * q) : 0), L.uarm), W = go(E, lerp(70, F.short ? 152 : 178, q), L.farm);
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), line(W[0], 30, W[0], W[1], 1.5, '--stage-grid'), line(W[0] - 8, W[1], W[0] + 8, W[1], 5)) };
    },
    bridge(q, F) {
      const S = [430, 290], A = [200, 398], H = [lerp(330, F.lockout ? 318 : 315, q), lerp(372, F.lockout ? 312 : F.arch ? 268 : 290, q)];
      const r = ik(A, H, L.shin, L.thigh), K = r.c1[1] < r.c2[1] ? r.c1 : r.c2;
      const E = [S[0] + 20, S[1] - 30], W = [H[0] + 10, H[1] - 12];
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), line(400, 304, 540, 304, 12), line(H[0] - 30, H[1] - 14, H[0] + 30, H[1] - 14, 6, '--stage-grid')) };
    },
    plank(q, F, ph, X, now) {
      const A = [120, 392], br = Math.sin((now || 0) / 700) * 0.8, b = 77 + br, s = F.sag ? 9 : F.pike ? -9 : 0;
      const K = go(A, b + s, L.shin), H = go(K, b + s, L.thigh), S = go(H, b - s * 1.55, L.torso), E = [S[0] + 2, 393], W = [S[0] + 66, 393];
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: floor(396) };
    },
    wallsit(q, F, ph, X, now) {
      const A = [330, 395], K = go(A, 2, L.shin), H = go(K, F.high ? -58 : -90 + Math.sin((now || 0) / 900) * 2, L.thigh), S = go(H, 0, L.torso), E = go(S, 175, L.uarm), W = go(E, 120, L.farm);
      return { kp: sideKp({ ankle: A, knee: K, hip: H, shoulder: S, elbow: E, wrist: W }), scene: both(floor(), line(H[0] - 14, 40, H[0] - 14, 405, 8)) };
    },
    // front views (person facing the camera: their left is on the right of the picture)
    press(q, F) {
      const cx = 300, sy = 200, half = 62, p = q, L1 = 82, L2 = 80;
      const SR = [cx - half, sy], SL = [cx + half, sy - (F.shrug ? 20 * (1 - p) : 0)];
      const wrist = (S, s, pp) => [S[0] + s * lerp(10, 75, pp), S[1] - lerp(161, 55, pp)];
      const WR = wrist(SR, -1, p), WL = wrist(SL, 1, F.uneven ? clamp(p + (1 - p) * 0.18, 0, 1) : p);
      const elbow = (S, W, out) => { const r = ik(S, W, L1, L2); return (r.c1[0] - S[0]) * out > (r.c2[0] - S[0]) * out ? r.c1 : r.c2; };
      const kp = { nose: KP([cx, sy - 48]), left_eye: KP([cx + 8, sy - 54], 0), right_eye: KP([cx - 8, sy - 54], 0), left_ear: KP([cx + 18, sy - 50], 0), right_ear: KP([cx - 18, sy - 50], 0),
        right_shoulder: KP(SR), left_shoulder: KP(SL), right_elbow: KP(elbow(SR, WR, -1)), left_elbow: KP(elbow(SL, WL, 1)), right_wrist: KP(WR), left_wrist: KP(WL),
        right_hip: KP([cx - 38, 330]), left_hip: KP([cx + 38, 330]), right_knee: KP([cx - 60, 350]), left_knee: KP([cx + 60, 350]), right_ankle: KP([cx - 66, 410]), left_ankle: KP([cx + 66, 410]) };
      const scene = both((ctx, col) => { ctx.strokeStyle = col('--stage-grid'); ctx.lineCap = 'round'; ctx.lineWidth = 6; [[cx - 175, 40, cx - 175, 410], [cx + 175, 40, cx + 175, 410]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }); },
        line(cx - 175, WR[1], WR[0] - 8, WR[1], 3), line(cx + 175, WL[1], WL[0] + 8, WL[1], 3), line(cx - 70, 342, cx + 70, 342, 8), label(cx, sy - 161, 'LOCKOUT TARGET'));
      return { kp, scene };
    },
    pull(q, F, ph, X, now) {
      const cx = 300, half = 62, bar = 70, chest = X.top === 'chest';
      let SY, wx = 100, wy = bar;
      if (chest) { SY = 230; wy = lerp(92, F.chin ? 185 : 240, q); wx = lerp(105, 85, q); }
      else SY = lerp(208, F.chin ? 150 : 100, q);
      const sway = F.kip ? 30 * Math.sin((now || 0) / 420) : 0;
      const LS = [cx + half, SY], RS = [cx - half, SY], LW = [cx + wx, wy], RW = [cx - wx, wy];
      const el = (S, W, out) => { const r = ik(S, W, L.uarm, L.farm); return [(r.c1[0] - S[0]) * out > (r.c2[0] - S[0]) * out ? r.c1 : r.c2, r.end]; };
      const [LE, LWe] = el(LS, LW, 1), [RE, RWe] = el(RS, RW, -1);
      const hy = SY + 120, ky = hy + (chest ? 18 : 80), ay = ky + (chest ? 90 : 60);
      const kp = { nose: KP([cx, SY - 48]), left_eye: KP([cx + 8, SY - 54], 0.2), right_eye: KP([cx - 8, SY - 54], 0.2), left_ear: KP([cx + 18, SY - 50], 0.2), right_ear: KP([cx - 18, SY - 50], 0.2),
        left_shoulder: KP(LS), right_shoulder: KP(RS), left_elbow: KP(LE), right_elbow: KP(RE), left_wrist: KP(LWe), right_wrist: KP(RWe),
        left_hip: KP([cx + 38 + sway, hy]), right_hip: KP([cx - 38 + sway, hy]), left_knee: KP([cx + 44 + sway * 1.4, ky]), right_knee: KP([cx - 44 + sway * 1.4, ky]), left_ankle: KP([cx + 40 + sway * 1.8, ay]), right_ankle: KP([cx - 40 + sway * 1.8, ay]) };
      const scene = chest ? both(line(cx - 130, wy, cx + 130, wy, 5), line(cx, 20, cx, wy, 1.5, '--stage-grid'), line(cx - 80, hy + 14, cx + 80, hy + 14, 10)) : both(line(cx - 170, bar, cx + 170, bar, 6), label(cx, bar, 'BAR'));
      return { kp, scene };
    },
    raise(q, F) {
      const cx = 300, half = 62, sy = 200 - (F.shrug ? 16 * q : 0), top = F.high ? 122 : 90;
      const LS = [cx + half, sy], RS = [cx - half, sy], aL = lerp(14, top, q), aR = lerp(14, F.uneven ? top * 0.8 : top, q);
      const arm = (S, a, s) => { const E = [S[0] + s * Math.sin(a * R) * L.uarm, S[1] + Math.cos(a * R) * L.uarm]; const W = [E[0] + s * Math.sin((a - 8) * R) * L.farm, E[1] + Math.cos((a - 8) * R) * L.farm]; return [E, W]; };
      const [LE, LW] = arm(LS, aL, 1), [RE, RW] = arm(RS, aR, -1);
      const kp = { nose: KP([cx, 152]), left_eye: KP([cx + 8, 146], 0.2), right_eye: KP([cx - 8, 146], 0.2), left_ear: KP([cx + 18, 150], 0.2), right_ear: KP([cx - 18, 150], 0.2),
        left_shoulder: KP(LS), right_shoulder: KP(RS), left_elbow: KP(LE), right_elbow: KP(RE), left_wrist: KP(LW), right_wrist: KP(RW),
        left_hip: KP([cx + 55, 310]), right_hip: KP([cx - 55, 310]), left_knee: KP([cx + 50, 360]), right_knee: KP([cx - 50, 360]), left_ankle: KP([cx + 48, 410]), right_ankle: KP([cx - 48, 410]) };
      return { kp, scene: both(floor(412), label(cx, sy, 'SHOULDER HEIGHT')) };
    }
  };
  // the demo motion for a pattern: q 0 → 1 → 0 with a pause at each end; ph is the segment (0 start, 1 first half, 2 turn, 3 second half)
  function demoQ(t, first, tempo, fast) {
    const lowerT = fast ? 0.9 : tempo || 2, segs = [0.6, first === 'ecc' ? lowerT : 1.0, 0.35, first === 'ecc' ? 1.0 : lowerT], total = segs.reduce((a, b) => a + b, 0);
    const tt = (t / 1000) % total; let acc = 0, i = 0; while (i < 3 && tt > acc + segs[i]) { acc += segs[i]; i++; }
    const f = (tt - acc) / segs[i], ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
    return { q: i === 0 ? 0 : i === 1 ? ease(f) : i === 2 ? 1 : 1 - ease(f), ph: i };
  }
  function rig(ex, t, F = {}, tempo = 3) {
    const pat = P[ex.pat], X = Object.assign({}, ex.x || {}); X.start = X.start || pat.start;
    const first = X.first || (X.start === pat.start ? pat.first : pat.first === 'ecc' ? 'con' : 'ecc');
    const { q, ph } = pat.hold ? { q: 0, ph: 0 } : demoQ(t, first, tempo, F.fast);
    return RIG[ex.pat](q, F, ph, X, t);
  }

  OS.formRules = { PATTERNS: P, makeAnalyzer, rig, describe, angle, MIN };
})();
