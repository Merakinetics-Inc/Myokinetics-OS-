/* ═══ MYO — 3D BODY SCAN: your measured shape, which your digital twin takes on ═══
   Photo scan   · a front and a side photo (chosen, or taken with Myo's 10-second camera timer) and your height. MediaPipe Pose
                  Landmarker finds 33 body points and the body's outline on this device. Myo reads the outline's width (front)
                  and depth (side) at the neck, chest, waist, hips, thigh, calf and upper arm, scales them by your height and
                  turns each width and depth into a girth with Ramanujan's ellipse formula. Every edge can be dragged before saving.
   3D scan file · an OBJ, PLY or STL from a 3D scanning app (a phone with a depth sensor, say) or a body scanner. Myo finds which
                  way is up and the units, trims a floor, slices the body at the same levels and measures around the convex
                  outline of each slice, the way a tape spans hollows.
   Tape         · typed tape-measure girths. A tape check within a week of a photo scan sets a personal correction for photos.
   Your shape   · girths and their change, waist-to-height and waist-to-hip ratios, two body-fat estimates (US Navy, RFM), left
                  and right differences, a turning 3D figure of your measured shape, and the digital twin, which is reshaped from
                  your latest scan at every level.
   Privacy      · photos and scan files are read in the browser and never saved or sent anywhere; only the measurements are
                  kept (s.bodyscan), with the rest of your Myo data: in Download my data, removed by Delete my data.
   Estimates, not a diagnosis: photo girths are typically within a few centimetres of a tape, not exact. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, clamp, uid } = OS;
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const POSE = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
  const KEYS = [['neck', 'Neck'], ['chest', 'Chest'], ['waist', 'Waist'], ['hip', 'Hips'], ['thigh', 'Thigh'], ['calf', 'Calf'], ['arm', 'Upper arm']];
  const NAME = Object.fromEntries(KEYS);
  // plausible adult girths (cm): outside these an edge is probably wrong
  const OK = { neck: [25, 60], chest: [60, 175], waist: [50, 175], hip: [60, 185], thigh: [30, 95], calf: [20, 65], arm: [15, 60] };
  // typical depth-to-width ratio of each cross-section, used only to draw a typed girth
  const ASPECT = { neck: 0.95, chest: 0.7, waist: 0.74, hip: 0.8, thigh: 1, calf: 1, arm: 1 };
  // girth as a share of height for a neutral figure, where a level hasn't been measured
  const NEUTRAL = { neck: 0.215, chest: 0.55, waist: 0.47, hip: 0.57, thigh: 0.33, calf: 0.21, arm: 0.18 };
  // at the chest and hips a body's cross-section is fuller than an ellipse (flatter sides); measured on Myo's 3D model
  const FULL = { chest: 1.035, hip: 1.035 };
  // an upper arm is deeper front to back than it is wide, and the side photo can't see it apart from the body
  const ARM_DEPTH = 1.2;
  const SRC = { photo: 'Photo scan', mesh: '3D scan file', tape: 'Tape measure' };
  const TABS = [['shape', 'Your shape'], ['photo', 'Photo scan'], ['file', '3D scan file'], ['tape', 'Tape measure'], ['how', 'How it works']];
  const BS = { tab: null, h: '', front: null, side: null, res: null, busy: '', err: '', ex: false, truth: null, mesh: null, meshErr: '', cam: { on: false, stream: null, facing: 'environment', n: 0, timer: 0 }, yaw: 0.5, drag: null, use: true };
  const r1 = (x) => Math.round(x * 10) / 10;
  const f1 = (x) => (x == null || !Number.isFinite(x) ? '–' : (Math.round(x * 10) / 10).toFixed(1));
  const ell = (W, D) => { const a = W / 2, b = D / 2, h = ((a - b) / (a + b)) ** 2; return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h))); };
  const fmt = (k) => OS.fmtDate ? OS.fmtDate(k) : k;
  const sexOf = (s) => (s.profile && s.profile.sex === 'F' ? 'F' : 'M');

  /* ── stored scans ── */
  function ensure(s) { if (!s.bodyscan || typeof s.bodyscan !== 'object') s.bodyscan = {}; const B = s.bodyscan; if (!Array.isArray(B.scans)) B.scans = []; if (!B.cal || typeof B.cal !== 'object') B.cal = {}; return B; }
  const scans = (s) => ((s.bodyscan && s.bodyscan.scans) || []).slice().sort((a, b) => a.d.localeCompare(b.d) || (a.at || '').localeCompare(b.at || ''));
  // a photo scan with the member's tape correction applied
  function fixed(sc, cal) {
    if (!sc) return null; const g = { ...sc.g };
    if (sc.src === 'photo' && cal) KEYS.forEach(([k]) => { if (g[k] != null && cal[k]) g[k] = r1(g[k] * cal[k]); });
    return { ...sc, g, corrected: sc.src === 'photo' && cal && KEYS.some(([k]) => sc.g[k] != null && cal[k]) };
  }
  // your shape now: the newest value of each girth from scans in the 90 days before the latest one, so a quick tape
  // check of the waist doesn't drop the other girths a photo or 3D scan measured
  function shapeFrom(L, cal) {
    if (!L.length) return null; const top = L[L.length - 1], cut = dayKey(addDays(new Date(`${top.d}T12:00:00`), -90)), g = {}, from = {};
    let W = null, D = null, sh = null, lr = null;
    for (let i = L.length - 1; i >= 0; i--) {
      const x = fixed(L[i], cal); if (x.d < cut) break;
      KEYS.forEach(([k]) => { if (g[k] == null && x.g[k] != null) { g[k] = x.g[k]; from[k] = x.id; } });
      if (sh == null && x.sh) sh = x.sh; if (!W && x.W) { W = x.W; D = x.D; } if (!lr && x.lr) lr = x.lr;
    }
    return { ...fixed(top, cal), g, sh, W, D, lr, from, parts: new Set(Object.values(from)).size, corrected: KEYS.some(([k]) => from[k] && cal && cal[k] && (L.find((x) => x.id === from[k]) || {}).src === 'photo') };
  }
  function latest(s) { return shapeFrom(scans(s), (s.bodyscan || {}).cal); }

  /* ── pose and outline (MediaPipe, on this device) ── */
  let LM = null, LMp = null;
  function loadPose() {
    if (LM) return Promise.resolve(LM);
    if (!LMp) LMp = (async () => {
      const vision = await import(MP + '/vision_bundle.mjs'), files = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
      const mk = (d) => vision.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: POSE, delegate: d }, runningMode: 'IMAGE', numPoses: 1, outputSegmentationMasks: true });
      try { LM = await mk('GPU'); } catch { LM = await mk('CPU'); }
      return LM;
    })().catch((e) => { LMp = null; throw e; });
    return LMp;
  }
  // photos are scaled to at most 1024 px tall before measuring
  function toCanvas(img) {
    const w0 = img.naturalWidth || img.videoWidth || img.width, h0 = img.naturalHeight || img.videoHeight || img.height, k = Math.min(1, 1024 / h0);
    const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  }
  function maskOf(mk) { const w = mk.width, h = mk.height, f = mk.getAsFloat32Array(), a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = f[i] > 0.5 ? 1 : 0; return { w, h, a }; }
  function runs(M, y) {
    y = Math.round(y); if (y < 0 || y >= M.h) return [];
    const o = y * M.w, out = []; let s = -1;
    for (let x = 0; x <= M.w; x++) { const on = x < M.w && M.a[o + x]; if (on && s < 0) s = x; else if (!on && s >= 0) { if (x - s >= 3) out.push([s, x - 1]); s = -1; } }
    return out;
  }
  const gap = (r, x) => (x < r[0] ? r[0] - x : x > r[1] ? x - r[1] : 0);
  const runNear = (R, x) => R.reduce((b, r) => (!b || gap(r, x) < gap(b, x) ? r : b), null);
  const longest = (R) => R.reduce((b, r) => (!b || r[1] - r[0] > b[1] - b[0] ? r : b), null);
  const hSeg = (k, y, r) => { const cx = (r[0] + r[1] + 1) / 2; return { k, c: [cx, y], d: [1, 0], t0: r[0] - cx, t1: r[1] + 1 - cx }; };
  function scanRows(y0, y1, get, pick) {
    let best = null;
    for (let y = Math.round(y0); y <= Math.round(y1); y++) { const r = get(y); if (!r) continue; const w = r[1] - r[0]; if (!best || (pick === 'min' ? w < best.w : w > best.w)) best = { y, r, w }; }
    return best;
  }
  function extent(M, L) {
    const xs = L.filter((p) => p.visibility == null || p.visibility > 0.3).map((p) => p.x * M.w);
    const lo = Math.min(...xs), hi = Math.max(...xs), pad = (hi - lo) * 0.6 + 20; let top = -1, bot = -1;
    for (let y = 0; y < M.h; y++) if (runs(M, y).some((r) => r[1] >= lo - pad && r[0] <= hi + pad)) { if (top < 0) top = y; bot = y; }
    return { top, bot };
  }
  async function detect(cv) {
    const lm = await loadPose(), r = lm.detect(cv);
    try {
      if (!r.landmarks || !r.landmarks.length || !r.segmentationMasks || !r.segmentationMasks.length) return null;
      const M = maskOf(r.segmentationMasks[0]), L = r.landmarks[0], e = extent(M, L);
      return e.top < 0 ? null : { M, lm: L, ...e };
    } finally { (r.segmentationMasks || []).forEach((m) => { try { m.close(); } catch { /* already closed */ } }); }
  }
  function tint(M) {
    const c = document.createElement('canvas'); c.width = M.w; c.height = M.h; const x = c.getContext('2d'), im = x.createImageData(M.w, M.h);
    for (let i = 0; i < M.a.length; i++) if (M.a[i]) { im.data[i * 4] = 40; im.data[i * 4 + 1] = 120; im.data[i * 4 + 2] = 220; im.data[i * 4 + 3] = 70; }
    x.putImageData(im, 0, 0); return c;
  }

  /* ── where to measure: the front photo ── */
  function front(det) {
    const M = det.M, L = det.lm, P = (i) => [L[i].x * M.w, L[i].y * M.h], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const S = mid(P(11), P(12)), Hp = mid(P(23), P(24)), K = mid(P(25), P(26)), A = mid(P(27), P(28)), Mo = mid(P(9), P(10));
    const span = Hp[1] - S[1], cx = (S[0] + Hp[0]) / 2, segs = [], warn = [];
    const at = (x) => (y) => runNear(runs(M, y), x), clipped = new Set();
    // where an arm touches the body, cut the torso's edge at the arm's inner side, found from the line of the arm
    const armX = (y, ids) => { const p = ids.map(P); for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); } return null; };
    const hw = 0.022 * (det.bot - det.top);
    const torso = (y) => {
      const r = runNear(runs(M, y), cx); if (!r) return null; let [a, b] = r, cut = false;
      for (const ids of [[11, 13, 15, 19], [12, 14, 16, 20]]) { const x = armX(y, ids); if (x == null) continue; if (x < cx && a < x + hw) { a = Math.round(x + hw); cut = true; } if (x > cx && b > x - hw) { b = Math.round(x - hw); cut = true; } }
      if (b - a < 4) return null; const o = [a, b]; o.cut = cut; return o;
    };
    const add = (k, b) => { if (b && b.r) { segs.push(hSeg(k, b.y, b.r)); if (b.r.cut) clipped.add(k); } else warn.push(k); };
    add('neck', scanRows(Mo[1] + 0.35 * (S[1] - Mo[1]), S[1] - 0.15 * (S[1] - Mo[1]), at(S[0]), 'min'));
    const shY = S[1] + 0.06 * span; add('sh', { y: shY, r: at(cx)(shY) });
    const chY = S[1] + 0.3 * span; add('chest', { y: chY, r: torso(chY) });
    add('waist', scanRows(S[1] + 0.5 * span, S[1] + 0.85 * span, torso, 'min'));
    add('hip', scanRows(Hp[1] - 0.08 * span, Hp[1] + 0.15 * (K[1] - Hp[1]), torso, 'max'));
    // legs: each leg's run is the one nearest the line from its hip (or knee) to its knee (or ankle); touching legs are split between them
    const along = (a, b, y) => { const p = P(a), q = P(b), t = (y - p[1]) / ((q[1] - p[1]) || 1); return p[0] + (q[0] - p[0]) * t; };
    const leg = (y, side, upper) => {
      const R = runs(M, y), xl = upper ? along(23, 25, y) : along(25, 27, y), xr = upper ? along(24, 26, y) : along(26, 28, y);
      const rl = runNear(R, xl), rr = runNear(R, xr); if (!rl || !rr) return null;
      if (rl === rr) { const m = Math.round((xl + xr) / 2), x = side === 'L' ? xl : xr; return x < m ? [rl[0], m - 1] : [m, rl[1]]; }
      return side === 'L' ? rl : rr;
    };
    const thY = Hp[1] + 0.3 * (K[1] - Hp[1]);
    ['L', 'R'].forEach((sd) => { add('thigh' + sd, { y: thY, r: leg(thY, sd, true) }); add('calf' + sd, scanRows(K[1] + 0.15 * (A[1] - K[1]), K[1] + 0.55 * (A[1] - K[1]), (y) => leg(y, sd, false), 'max')); });
    // upper arm: cuts straight across the arm from 35% to 75% of the way from shoulder to elbow; small holes in the
    // outline are bridged, a cut that runs on into the body is dropped, and the middle width is kept
    const arm = (si, ei, k) => {
      const s = P(si), e = P(ei), len = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, d = [-(e[1] - s[1]) / len, (e[0] - s[0]) / len], lim = 0.05 * (det.bot - det.top);
      const on = (c, t) => { const x = Math.round(c[0] + d[0] * t), y = Math.round(c[1] + d[1] * t); return x >= 0 && y >= 0 && x < M.w && y < M.h && M.a[y * M.w + x]; };
      const edge = (c, t, dir) => { let miss = 0, last = t; for (let q = t; Math.abs(q) <= lim; q += dir) { if (on(c, q)) { last = q; miss = 0; } else if (++miss > 3) return last; } return null; };
      const got = [];
      for (let f = 0.35; f <= 0.751; f += 0.05) {
        const c = [s[0] + (e[0] - s[0]) * f, s[1] + (e[1] - s[1]) * f]; let t = null;
        for (let q = 0; q < 15 && t == null; q++) { if (on(c, q)) t = q; else if (on(c, -q)) t = -q; }
        if (t == null) continue; const a = edge(c, t, -1), b = edge(c, t, 1); if (a == null || b == null) continue;
        got.push({ c, t0: a, t1: b + 1, w: b + 1 - a });
      }
      if (!got.length) return warn.push(k);
      got.sort((p, q) => p.w - q.w); const m = got[Math.floor(got.length / 2)];
      segs.push({ k, c: m.c, d, t0: m.t0, t1: m.t1 });
    };
    arm(11, 13, 'armL'); arm(12, 14, 'armR');
    const turned = Math.abs(P(11)[0] - P(12)[0]) / ((det.bot - det.top) || 1) < 0.12;
    const lowVis = [0, 11, 12, 23, 24, 25, 26, 27, 28].some((i) => L[i].visibility != null && L[i].visibility < 0.5);
    return { segs, warn, turned, lowVis, clipped: [...clipped] };
  }
  /* ── the side photo, at the same heights ── */
  function side(det, fr) {
    const M = det.M, segs = [], warn = [], H = det.bot - det.top, get = (y) => longest(runs(M, y));
    const opts = { neck: [0.012, 'min'], chest: [0, null], waist: [0, null], hip: [0.02, 'max'], thigh: [0, null], calf: [0.03, 'max'] };
    Object.entries(opts).forEach(([k, [w, p]]) => {
      if (fr[k] == null) return; const yc = det.top + fr[k] * H;
      const b = p ? scanRows(yc - w * H, yc + w * H, get, p) : { y: yc, r: get(yc) };
      if (b && b.r) segs.push(hSeg(k, b.y, b.r)); else warn.push(k);
    });
    const L = det.lm, wide = Math.abs(L[11].x - L[12].x) * M.w / (H || 1) > 0.12;
    return { segs, warn, wide };
  }
  function fracs(F) {
    const y = (k) => { const s = F.segs.find((q) => q.k === k); return s ? (s.c[1] - F.det.top) / (F.det.bot - F.det.top) : null; };
    const avg = (a, b) => (a != null && b != null ? (a + b) / 2 : a ?? b);
    return { neck: y('neck'), chest: y('chest'), waist: y('waist'), hip: y('hip'), thigh: avg(y('thighL'), y('thighR')), calf: avg(y('calfL'), y('calfR')) };
  }
  function compute() {
    const F = BS.front, S = BS.side, h = +BS.h;
    if (!F || !S || !F.segs || !S.segs || !(h >= 100 && h <= 230)) return null;
    const cmF = h / (F.det.bot - F.det.top), cmS = h / (S.det.bot - S.det.top);
    const w = (X, k, cm) => { const s = X.segs.find((q) => q.k === k); return s ? (s.t1 - s.t0) * cm : null; };
    const pair = (a, b) => (a != null && b != null ? (a + b) / 2 : a ?? b);
    const W = {}, D = {}, lr = { arm: [w(F, 'armL', cmF), w(F, 'armR', cmF)], thigh: [w(F, 'thighL', cmF), w(F, 'thighR', cmF)], calf: [w(F, 'calfL', cmF), w(F, 'calfR', cmF)] };
    ['neck', 'sh', 'chest', 'waist', 'hip'].forEach((k) => { W[k] = w(F, k, cmF); });
    W.thigh = pair(...lr.thigh); W.calf = pair(...lr.calf); W.arm = pair(...lr.arm);
    ['neck', 'chest', 'waist', 'hip', 'thigh', 'calf'].forEach((k) => { D[k] = w(S, k, cmS); });
    const g = {}; ['neck', 'chest', 'waist', 'hip', 'thigh', 'calf'].forEach((k) => { if (W[k] && D[k]) g[k] = r1(ell(W[k], D[k]) * (FULL[k] || 1)); });
    if (W.arm) g.arm = r1(ell(W.arm, W.arm * ARM_DEPTH));
    const rnd = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => [k, r1(v)]));
    const odd = KEYS.filter(([k]) => g[k] != null && (g[k] < OK[k][0] || g[k] > OK[k][1])).map(([k]) => k);
    return { W: rnd(W), D: rnd(D), g, sh: W.sh ? r1(W.sh) : null, lr: Object.fromEntries(Object.entries(lr).map(([k, v]) => [k, v.map((x) => (x == null ? null : r1(x)))])), odd };
  }
  async function measure() {
    BS.err = ''; BS.res = null;
    if (!(+BS.h >= 100 && +BS.h <= 230)) { BS.err = 'Add your height (100 to 230 cm) first: it sets the scale.'; return OS.render(); }
    if (!BS.front || !BS.side) { BS.err = 'Add a front and a side photo.'; return OS.render(); }
    BS.busy = 'Loading the body model (about 9 MB, once)…'; OS.render();
    try {
      await loadPose(); BS.busy = 'Finding your outline…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
      const dF = await detect(BS.front.cv), dS = await detect(BS.side.cv);
      if (!dF || !dS) { BS.busy = ''; BS.err = `Myo couldn't find a whole body in the ${!dF ? 'front' : 'side'} photo. Stand fully in the frame, head to feet, against a plain background.`; return OS.render(); }
      const fr = front(dF); BS.front.det = dF; BS.front.segs = fr.segs; BS.front.tint = tint(dF.M);
      const sd = side(dS, fracs(BS.front)); BS.side.det = dS; BS.side.segs = sd.segs; BS.side.tint = tint(dS.M);
      BS.warn = [...(fr.turned ? ['The front photo looks turned sideways. Face the camera square on.'] : []), ...(sd.wide ? ['The side photo looks turned towards the camera. Stand side-on.'] : []),
        ...(fr.lowVis ? ['Part of your body was hard to see in the front photo. Check the edges below.'] : []), ...(fr.clipped.length ? [`Your arms touched your sides at the ${fr.clipped.map((k) => NAME[k].toLowerCase()).join(' and ')}, so Myo cut them off along the line of the arm. Check ${fr.clipped.length > 1 ? 'those edges' : 'that edge'}, or hold your arms further out.`] : []), ...([...fr.warn, ...sd.warn].length ? [`Myo couldn't place: ${[...new Set([...fr.warn, ...sd.warn].map((k) => (NAME[k.replace(/[LR]$/, '')] || (k === 'sh' ? 'Shoulders' : k)).toLowerCase()))].join(', ')}.`] : [])];
      BS.res = compute(); BS.busy = '';
    } catch (e) { BS.busy = ''; BS.err = `The body model couldn't load (${(e && e.message) || 'no connection'}). It needs a connection the first time. You can still use a 3D scan file or a tape measure.`; }
    OS.render();
  }

  /* ── 3D scan files: OBJ, PLY, STL (points, and triangles where the file has them) ── */
  function parseOBJ(buf) {
    const t = new TextDecoder().decode(buf), P = [], T = []; let i = 0;
    while (i < t.length) {
      let j = t.indexOf('\n', i); if (j < 0) j = t.length;
      const c0 = t.charCodeAt(i), c1 = t.charCodeAt(i + 1);
      if (c0 === 118 && c1 === 32) { const p = t.slice(i + 2, j).trim().split(/\s+/); P.push(+p[0], +p[1], +p[2]); }
      else if (c0 === 102 && c1 === 32) { const nv = P.length / 3, f = t.slice(i + 2, j).trim().split(/\s+/).map((q) => { const v = parseInt(q, 10); return v < 0 ? nv + v : v - 1; }); for (let k = 1; k + 1 < f.length; k++) T.push(f[0], f[k], f[k + 1]); }
      i = j + 1;
    }
    return { P: new Float32Array(P), T: T.length ? Uint32Array.from(T) : null };
  }
  function parseSTL(buf) {
    const dv = new DataView(buf); let P = null;
    if (buf.byteLength >= 84) { const n = dv.getUint32(80, true); if (84 + n * 50 === buf.byteLength) { P = new Float32Array(n * 9); for (let t = 0; t < n; t++) for (let v = 0; v < 9; v++) P[t * 9 + v] = dv.getFloat32(84 + t * 50 + 12 + v * 4, true); } }
    if (!P) { const t = new TextDecoder().decode(buf), out = [], re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g; let m; while ((m = re.exec(t))) out.push(+m[1], +m[2], +m[3]); P = new Float32Array(out); }
    const T = new Uint32Array(P.length / 3); for (let i = 0; i < T.length; i++) T[i] = i;
    return { P, T };
  }
  function parsePLY(buf) {
    const u8 = new Uint8Array(buf), head = new TextDecoder().decode(u8.slice(0, Math.min(u8.length, 8192))), end = head.indexOf('end_header');
    if (!head.startsWith('ply') || end < 0) throw new Error('This isn’t a PLY file Myo can read.');
    const lines = head.slice(0, end).split(/\r?\n/), fmtL = (lines.find((l) => l.startsWith('format')) || '').split(/\s+/)[1] || '';
    const SZ = { char: 1, int8: 1, uchar: 1, uint8: 1, short: 2, int16: 2, ushort: 2, uint16: 2, int: 4, int32: 4, uint: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
    const els = [];
    lines.forEach((l) => { const p = l.trim().split(/\s+/); if (p[0] === 'element') els.push({ name: p[1], n: +p[2], props: [] }); else if (p[0] === 'property' && els.length) els[els.length - 1].props.push(p[1] === 'list' ? { list: true, ct: p[2], it: p[3], name: p[4] } : { ty: p[1], name: p[2] }); });
    const V = els.find((e) => e.name === 'vertex'); if (!V || !V.n) throw new Error('No points in this PLY file.');
    const ix = ['x', 'y', 'z'].map((k) => V.props.findIndex((p) => p.name === k)); if (ix.some((i) => i < 0)) throw new Error('No x, y, z in this PLY file.');
    if (V.props.some((p) => p.list)) throw new Error('This PLY file stores its points in a way Myo can’t read.');
    let off = end + 'end_header'.length; while (off < u8.length && u8[off] !== 10) off++; off++;
    const P = new Float32Array(V.n * 3), T = [], isFace = (e, p) => e.name === 'face' && /^vertex_ind/.test(p.name);
    if (fmtL === 'ascii') {
      const rows = new TextDecoder().decode(u8.slice(off)).split(/\r?\n/); let r = 0;
      for (const e of els) for (let k = 0; k < e.n && r < rows.length; k++, r++) {
        const p = rows[r].trim().split(/\s+/);
        if (e === V) { P[k * 3] = +p[ix[0]]; P[k * 3 + 1] = +p[ix[1]]; P[k * 3 + 2] = +p[ix[2]]; }
        else if (e.props[0] && isFace(e, e.props[0])) { const c = +p[0]; for (let q = 2; q < c; q++) T.push(+p[1], +p[q], +p[q + 1]); }
      }
      return { P, T: T.length ? Uint32Array.from(T) : null };
    }
    const le = fmtL === 'binary_little_endian', dv = new DataView(buf);
    const rd = (o, ty) => { switch (ty) { case 'char': case 'int8': return dv.getInt8(o); case 'uchar': case 'uint8': return dv.getUint8(o); case 'short': case 'int16': return dv.getInt16(o, le); case 'ushort': case 'uint16': return dv.getUint16(o, le); case 'int': case 'int32': return dv.getInt32(o, le); case 'uint': case 'uint32': return dv.getUint32(o, le); case 'float': case 'float32': return dv.getFloat32(o, le); default: return dv.getFloat64(o, le); } };
    let o = off;
    for (const e of els) {
      if (e.props.every((p) => !p.list)) {
        const offs = [], stride = e.props.reduce((a, p) => { offs.push(a); return a + (SZ[p.ty] || 4); }, 0);
        if (e === V) { for (let k = 0; k < e.n && o + stride <= buf.byteLength; k++, o += stride) for (let a = 0; a < 3; a++) P[k * 3 + a] = rd(o + offs[ix[a]], V.props[ix[a]].ty); }
        else o += stride * e.n;
        continue;
      }
      for (let k = 0; k < e.n && o < buf.byteLength; k++) for (const p of e.props) {
        if (!p.list) { o += SZ[p.ty] || 4; continue; }
        const c = rd(o, p.ct), s = SZ[p.it] || 4; o += SZ[p.ct] || 1;
        if (isFace(e, p)) { const a0 = rd(o, p.it); for (let q = 1; q + 1 < c; q++) T.push(a0, rd(o + q * s, p.it), rd(o + (q + 1) * s, p.it)); }
        o += c * s;
      }
    }
    return { P, T: T.length ? Uint32Array.from(T) : null };
  }
  // convex hull of [x0,y0,x1,y1,...]: indices in order (Andrew's monotone chain)
  function hull(xy) {
    const n = xy.length / 2; if (n < 3) return [];
    const id = Array.from({ length: n }, (_, i) => i).sort((a, b) => xy[2 * a] - xy[2 * b] || xy[2 * a + 1] - xy[2 * b + 1]);
    const cr = (o, a, b) => (xy[2 * a] - xy[2 * o]) * (xy[2 * b + 1] - xy[2 * o + 1]) - (xy[2 * a + 1] - xy[2 * o + 1]) * (xy[2 * b] - xy[2 * o]);
    const lo = [], up = [];
    for (const p of id) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let k = id.length - 1; k >= 0; k--) { const p = id[k]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  const perim = (xy, H) => { let s = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; s += Math.hypot(xy[2 * a] - xy[2 * b], xy[2 * a + 1] - xy[2 * b + 1]); } return s; };
  // groups of nearby points in one slice (8-connected grid cells)
  function clusters(xy, cell) {
    const n = xy.length / 2; let mx = Infinity, my = Infinity; for (let i = 0; i < n; i++) { mx = Math.min(mx, xy[2 * i]); my = Math.min(my, xy[2 * i + 1]); }
    const G = new Map(), key = (i, j) => i * 65536 + j;
    for (let p = 0; p < n; p++) { const k = key(Math.floor((xy[2 * p] - mx) / cell) + 1, Math.floor((xy[2 * p + 1] - my) / cell) + 1); let a = G.get(k); if (!a) G.set(k, a = []); a.push(p); }
    const seen = new Set(), out = [];
    for (const k0 of G.keys()) {
      if (seen.has(k0)) continue; seen.add(k0); const st = [k0], pts = [];
      while (st.length) { const k = st.pop(); pts.push(...G.get(k)); const i = Math.floor(k / 65536), j = k % 65536; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = key(i + a, j + b); if (G.has(q) && !seen.has(q)) { seen.add(q); st.push(q); } } }
      const sub = new Float64Array(pts.length * 2); let cx = 0, cy = 0; pts.forEach((p, i) => { sub[2 * i] = xy[2 * p]; sub[2 * i + 1] = xy[2 * p + 1]; cx += xy[2 * p]; cy += xy[2 * p + 1]; });
      out.push({ xy: sub, n: pts.length, c: [cx / pts.length, cy / pts.length] });
    }
    return out;
  }
  function joined(xy, par, bridge) {
    const n = xy.length / 2, fd = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, un = (a, b) => { a = fd(a); b = fd(b); if (a !== b) par[b] = a; };
    if (bridge > 0) {
      const G = new Map(), key = (i, j) => i * 1048576 + j, cx = (p) => Math.floor(xy[2 * p] / bridge) + 524288, cy = (p) => Math.floor(xy[2 * p + 1] / bridge) + 524288;
      for (let p = 0; p < n; p++) { const k = key(cx(p), cy(p)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(p); }
      for (let p = 0; p < n; p++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = G.get(key(cx(p) + a, cy(p) + b)); if (L) for (const q of L) if (q > p && Math.hypot(xy[2 * p] - xy[2 * q], xy[2 * p + 1] - xy[2 * q + 1]) <= bridge) un(p, q); }
    }
    const M = new Map(); for (let p = 0; p < n; p++) { const r = fd(p); let a = M.get(r); if (!a) M.set(r, a = []); a.push(p); }
    return [...M.values()].map((pts) => { const sub = new Float64Array(pts.length * 2); let cx2 = 0, cy2 = 0; pts.forEach((p, i) => { sub[2 * i] = xy[2 * p]; sub[2 * i + 1] = xy[2 * p + 1]; cx2 += xy[2 * p]; cy2 += xy[2 * p + 1]; }); return { xy: sub, n: pts.length, c: [cx2 / pts.length, cy2 / pts.length] }; });
  }
  /* A scan (or Myo's own model) measured: P is x,y,z per point; T, if the scan has them, its triangles. A mesh is cut by a
     plane at each level, which gives the exact outline; a bare point cloud is cut as a thin slab of points. */
  function analyse(P, hCm, T) {
    const n = P.length / 3; if (n < 500) throw new Error('This file has too few points to be a body scan.');
    const step = T ? 1 : Math.max(1, Math.floor(n / 600000)), bs = Math.max(1, Math.floor(n / 300000)), mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i += bs) for (let a = 0; a < 3; a++) { const v = P[i * 3 + a]; if (Number.isFinite(v)) { if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; } }
    const ext = [0, 1, 2].map((a) => mx[a] - mn[a]), up = ext.indexOf(Math.max(...ext)), ax = [0, 1, 2].filter((a) => a !== up);
    if (!(ext[up] > 0)) throw new Error('This file has no shape to measure.');
    // the width of each of 240 bands along the long axis, to trim a floor and tell head from feet
    const NB = 240, bw = ext[up] / NB, bl = new Float64Array(NB * 4).fill(NaN), cnt = new Uint32Array(NB);
    for (let i = 0; i < n; i += bs) {
      const b = Math.min(NB - 1, Math.floor((P[i * 3 + up] - mn[up]) / bw)); if (!(b >= 0)) continue;
      const u = P[i * 3 + ax[0]], v = P[i * 3 + ax[1]], o = b * 4; cnt[b]++;
      if (!(u >= bl[o])) bl[o] = u; if (!(u <= bl[o + 1])) bl[o + 1] = u; if (!(v >= bl[o + 2])) bl[o + 2] = v; if (!(v <= bl[o + 3])) bl[o + 3] = v;
    }
    const wid = (b) => (cnt[b] ? Math.max(bl[b * 4 + 1] - bl[b * 4], bl[b * 4 + 3] - bl[b * 4 + 2]) : 0);
    let lo = 0, hi = NB - 1; const rLo = wid(Math.round(NB * 0.1)) || 1e-9, rHi = wid(Math.round(NB * 0.9)) || 1e-9;
    while (lo < NB * 0.06 && (!cnt[lo] || wid(lo) > 1.6 * rLo)) lo++;
    while (hi > NB * 0.94 && (!cnt[hi] || wid(hi) > 1.6 * rHi)) hi--;
    // feet are far wider than the crown of the head: compare the last few bands at each end
    const span = hi - lo + 1, endW = (from, dir) => { let a = 0; for (let k = 1; k <= Math.max(2, Math.round(span * 0.04)); k++) a += wid(from + dir * k); return a; }, headTop = endW(hi, -1) <= endW(lo, 1);
    const y0 = mn[up] + lo * bw, y1 = mn[up] + (hi + 1) * bw, E = y1 - y0;
    const unit = E >= 1 && E <= 2.5 ? [1, 'metres'] : E >= 100 && E <= 250 ? [0.01, 'centimetres'] : E >= 1000 && E <= 2500 ? [0.001, 'millimetres'] : E >= 39 && E <= 99 ? [0.0254, 'inches'] : null;
    const sc = unit ? unit[0] : (hCm > 100 ? hCm / 100 : 1.7) / E, H = E * sc;
    // body coordinates in metres: height from the feet, and the two horizontal axes
    const N = Math.ceil(n / step), hs = new Float32Array(N), us = new Float32Array(N), vs = new Float32Array(N);
    for (let k = 0, i = 0; i < n; i += step, k++) { hs[k] = (headTop ? P[i * 3 + up] - y0 : y1 - P[i * 3 + up]) * sc; us[k] = P[i * 3 + ax[0]] * sc; vs[k] = P[i * 3 + ax[1]] * sc; }
    const BW = 0.002, NB2 = Math.ceil(H / BW) + 1, bin = (h) => Math.min(NB2 - 1, Math.max(0, Math.floor(h / BW)));
    let slice;
    if (T) {
      // triangles listed under every 2 mm band they cross, so a cut only looks at its own band
      const nt = T.length / 3, ta = new Int32Array(nt), tb = new Int32Array(nt), start = new Uint32Array(NB2 + 1);
      for (let t = 0; t < nt; t++) {
        const a = T[3 * t], b = T[3 * t + 1], c = T[3 * t + 2]; ta[t] = 1; tb[t] = 0;
        if (a >= N || b >= N || c >= N) continue;
        const lo2 = Math.min(hs[a], hs[b], hs[c]), hi2 = Math.max(hs[a], hs[b], hs[c]); if (!(hi2 >= 0 && lo2 <= H)) continue;
        ta[t] = bin(lo2); tb[t] = bin(hi2); for (let q = ta[t]; q <= tb[t]; q++) start[q + 1]++;
      }
      for (let q = 0; q < NB2; q++) start[q + 1] += start[q];
      const list = new Uint32Array(start[NB2]), fill = start.slice(0, NB2);
      for (let t = 0; t < nt; t++) for (let q = ta[t]; q <= tb[t]; q++) list[fill[q]++] = t;
      slice = (f) => {
        const y = f * H, b = bin(y), xy = [], par = [], seen = new Map();
        const at = (i, j) => { const k = i < j ? i * N + j : j * N + i, o = seen.get(k); if (o != null) return o; const di = hs[i] - y, dj = hs[j] - y, s2 = di / (di - dj), p = xy.length / 2; xy.push(us[i] + (us[j] - us[i]) * s2, vs[i] + (vs[j] - vs[i]) * s2); par.push(p); seen.set(k, p); return p; };
        for (let k = start[b]; k < start[b + 1]; k++) {
          const t = list[k], id = [T[3 * t], T[3 * t + 1], T[3 * t + 2]], got = [];
          for (let e = 0; e < 3; e++) { const i = id[e], j = id[(e + 1) % 3]; if ((hs[i] - y < 0) !== (hs[j] - y < 0)) got.push(at(i, j)); }
          if (got.length === 2) { const r0 = got[0], r1b = got[1]; let a = r0, c = r1b; while (par[a] !== a) a = par[a]; while (par[c] !== c) c = par[c]; if (a !== c) par[c] = a; }
        }
        return { xy: new Float64Array(xy), par };
      };
    } else {
      const start = new Uint32Array(NB2 + 1), order = new Uint32Array(N); let m = 0;
      for (let i = 0; i < N; i++) if (hs[i] >= 0 && hs[i] <= H) start[bin(hs[i]) + 1]++;
      for (let q = 0; q < NB2; q++) start[q + 1] += start[q];
      const fill = start.slice(0, NB2); for (let i = 0; i < N; i++) if (hs[i] >= 0 && hs[i] <= H) { order[fill[bin(hs[i])]++] = i; m++; }
      slice = (f) => {
        let d = Math.max(0.002, 0.0025 * H), xy = [];
        for (let tries = 0; tries < 3; tries++, d *= 2) {
          xy = []; const a = bin(f * H - d), b = bin(f * H + d);
          for (let k = start[a]; k < start[b + 1]; k++) { const i = order[k]; if (Math.abs(hs[i] - f * H) <= d) xy.push(us[i], vs[i]); }
          if (xy.length >= 500) break;
        }
        const arr = new Float64Array(xy), Hh = hull(arr);
        return { xy: arr, cell: clamp((1.8 * perim(arr, Hh)) / Math.max(1, arr.length / 2), 0.006, 0.03) };
      };
      void m;
    }
    const spread = (xy, a) => { let l2 = Infinity, h2 = -Infinity; for (let i = a; i < xy.length; i += 2) { l2 = Math.min(l2, xy[i]); h2 = Math.max(h2, xy[i]); } return h2 - l2; };
    const mid = slice(0.52).xy, C = [0, 0]; for (let i = 0; i < mid.length; i += 2) { C[0] += mid[i]; C[1] += mid[i + 1]; } C[0] /= Math.max(1, mid.length / 2); C[1] /= Math.max(1, mid.length / 2);
    const shs = slice(0.8).xy, lat = spread(shs, 0) >= spread(shs, 1) ? 0 : 1;
    // the pieces a cut makes (torso, legs, arms, hands), without specks
    const parts = (f) => { const S = slice(f); if (S.xy.length < 24) return []; const cl = S.par ? joined(S.xy, S.par, 0.01) : clusters(S.xy, S.cell), big = Math.max(...cl.map((c) => c.n)); return cl.filter((c) => c.n >= Math.max(6, big * 0.12)); };
    const ringOf = (c, f) => { const Hh = hull(c.xy); return { per: perim(c.xy, Hh) * 100, f, poly: Hh.map((i) => [c.xy[2 * i], c.xy[2 * i + 1]]), c: c.c, lw: spread(c.xy, lat), dw: spread(c.xy, 1 - lat) }; };
    const near = (c) => Math.hypot(c.c[0] - C[0], c.c[1] - C[1]);
    const torsoOf = (P2) => P2.reduce((b, c) => (!b || near(c) < near(b) ? c : b), null);
    const torso = (f) => {
      const P2 = parts(f); if (!P2.length) return null;
      const mid2 = P2.filter((c) => Math.abs(c.c[lat] - C[lat]) < 0.09 * H), use = mid2.length ? mid2 : [torsoOf(P2)];
      if (use.length === 1) return ringOf(use[0], f);
      const n2 = use.reduce((a, c) => a + c.n, 0), xy = new Float64Array(n2 * 2); let o = 0, cx = 0, cy = 0;
      use.forEach((c) => { xy.set(c.xy, o); o += c.xy.length; cx += c.c[0] * c.n; cy += c.c[1] * c.n; });
      return ringOf({ xy, n: n2, c: [cx / n2, cy / n2] }, f);
    };
    const legs = (f) => {
      const all = parts(f), big = Math.max(0, ...all.map((c) => c.n)), P2 = all.filter((c) => c.n >= big * 0.3).sort((a, b) => Math.abs(a.c[lat] - C[lat]) - Math.abs(b.c[lat] - C[lat])).slice(0, 2);
      if (P2.length === 2) return P2.map((c) => ringOf(c, f));
      if (!P2.length) return [];
      // legs touching: split the one piece down the middle
      const c = P2[0], L2 = [], R2 = []; for (let i = 0; i < c.n; i++) (c.xy[2 * i + lat] < C[lat] ? L2 : R2).push(c.xy[2 * i], c.xy[2 * i + 1]);
      return [L2, R2].filter((a) => a.length >= 16).map((a) => { const xy = new Float64Array(a); let cx = 0, cy = 0; for (let i = 0; i < xy.length; i += 2) { cx += xy[i]; cy += xy[i + 1]; } return ringOf({ xy, n: xy.length / 2, c: [cx / (xy.length / 2), cy / (xy.length / 2)] }, f); });
    };
    const arms = (f) => { const P2 = parts(f); if (P2.length < 2) return []; const t = torsoOf(P2); return P2.filter((c) => c !== t && c.n >= t.n * 0.15 && Math.abs(c.c[lat] - C[lat]) > 0.08).sort((a, b) => b.n - a.n).slice(0, 2).map((c) => ringOf(c, f)); };
    const best = (lo2, hi2, fn, pick) => { let b = null; for (let f = lo2; f <= hi2 + 1e-9; f += 0.005) { const r = fn(f); if (r && r.per > 8 && (!b || (pick === 'min' ? r.per < b.per : r.per > b.per))) b = r; } return b; };
    const meanRing = (lo2, hi2, fn) => { let b = null; for (let f = lo2; f <= hi2 + 1e-9; f += 0.005) { const R = fn(f); if (R.length === 2) { const m = (R[0].per + R[1].per) / 2; if (!b || m > b.m) b = { m, R }; } } return b; };
    const rings = [], g = {}, W = {}, D = {}, at = {}, warn = [];
    const keep = (k, r) => { if (r) { g[k] = r1(r.per); W[k] = r1(r.lw * 100); D[k] = r1(r.dw * 100); at[k] = r.f; rings.push({ k, f: r.f, poly: r.poly }); } else warn.push(k); };
    keep('neck', best(0.815, 0.865, torso, 'min'));
    const ch = best(0.7, 0.74, torso, 'max'); keep('chest', ch); if (ch && ch.lw > 0.3 * H) warn.push('chest-arms');
    keep('waist', best(0.57, 0.66, torso, 'min')); keep('hip', best(0.48, 0.55, torso, 'max'));
    const th = meanRing(0.38, 0.45, legs), ca = meanRing(0.16, 0.26, legs), ar = meanRing(0.64, 0.74, arms);
    if (ar) ar.R.forEach((r) => {
      const R2 = arms(r.f - 0.03); if (!R2.length) return;
      const q = R2.reduce((b2, c) => (!b2 || Math.hypot(c.c[0] - r.c[0], c.c[1] - r.c[1]) < Math.hypot(b2.c[0] - r.c[0], b2.c[1] - r.c[1]) ? c : b2), null);
      const th2 = Math.min(Math.atan2(Math.hypot(q.c[0] - r.c[0], q.c[1] - r.c[1]), 0.03 * H), 0.8);
      r.per *= ell(r.lw * Math.cos(th2), r.dw) / ell(r.lw, r.dw);
    });
    if (ar) ar.m = ar.R.reduce((a, r) => a + r.per, 0) / ar.R.length;
    [['thigh', th], ['calf', ca], ['arm', ar]].forEach(([k, b]) => { if (b) { g[k] = r1(b.m); at[k] = b.R[0].f; b.R.forEach((r) => rings.push({ k, f: r.f, poly: r.poly })); } else warn.push(k); });
    let shW = 0; for (let f = 0.78; f <= 0.83; f += 0.005) { const xy = slice(f).xy; if (xy.length > 20) shW = Math.max(shW, spread(xy, lat)); }
    // a light point cloud to draw
    const pts = [], every = Math.max(1, Math.floor(N / 7000)); for (let i = 0; i < N; i += every) if (hs[i] >= 0 && hs[i] <= H) pts.push(lat === 0 ? us[i] - C[0] : vs[i] - C[1], hs[i], lat === 0 ? vs[i] - C[1] : us[i] - C[0]);
    return { h: r1(H * 100), g, W, D, at, sh: shW ? r1(shW * 100) : null, unit: unit ? unit[1] : null, fitted: !unit, warn, mesh: !!T, pts: new Float32Array(pts), H,
      rings: rings.map((r) => ({ k: r.k, y: r.f * H, poly: r.poly.map(([u, v]) => (lat === 0 ? [u - C[0], v - C[1]] : [v - C[1], u - C[0]])) })), odd: KEYS.filter(([k]) => g[k] != null && (g[k] < OK[k][0] || g[k] > OK[k][1])).map(([k]) => k) };
  }

  /* ── Myo's own neutral model, for the examples (rendered and sliced on this device) ── */
  async function model() {
    if (!OS.Anatomy || !OS.Anatomy.load) throw new Error('The model isn’t in this version.');
    if (OS.Anatomy.webglOK && !OS.Anatomy.webglOK()) throw new Error('3D is off in this browser.');
    const sk = await OS.Anatomy.load('skin'), src = sk.g.attributes.position.array, pos = new Float32Array(src);
    let y0 = Infinity, y1 = -Infinity; for (let i = 1; i < pos.length; i += 3) { y0 = Math.min(y0, pos[i]); y1 = Math.max(y1, pos[i]); }
    const H = y1 - y0, th = (22 * Math.PI) / 180, arm = new Uint8Array(pos.length / 3), reg = OS.twin && OS.twin.prep ? OS.twin.prep(pos).reg : null;
    // arms out about 22°, as the scan asks people to stand; the skin is cut where arm meets body so the arms swing free
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], h = (pos[i + 1] - y0) / H; if (reg ? reg[i / 3] < 3 : !(h > 0.45 && h < 0.82 && Math.abs(x) > 0.185)) continue;
      const sgn = x > 0 ? 1 : -1, px = 0.17 * sgn, py = y0 + 0.8 * H, dx = x - px, dy = pos[i + 1] - py, a = th * sgn;
      pos[i] = px + dx * Math.cos(a) - dy * Math.sin(a); pos[i + 1] = py + dx * Math.sin(a) + dy * Math.cos(a); arm[i / 3] = 1;
    }
    const src2 = sk.g.index.array, keep = [];
    for (let t = 0; t < src2.length; t += 3) { const a = arm[src2[t]], b = arm[src2[t + 1]], c = arm[src2[t + 2]]; if (a === b && b === c) keep.push(src2[t], src2[t + 1], src2[t + 2]); }
    return { pos, index: { array: Uint32Array.from(keep) }, H };
  }
  async function exampleShots() {
    const M = await model(), T = await OS.Anatomy.three(), W = 560, Hh = 1000;
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, Hh, false); r.setClearColor(0xeef0f3);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(M.pos, 3)); g.setIndex(new T.BufferAttribute(M.index.array, 1)); g.computeBoundingBox();
    const bb = g.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, cz = (bb.min.z + bb.max.z) / 2, hh = ((bb.max.y - bb.min.y) * 1.12) / 2;
    const sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x667788, 1.5)); const dl = new T.DirectionalLight(0xffffff, 1.3); dl.position.set(1, 2, 3); sc.add(dl);
    sc.add(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xb58f78, roughness: 0.7, flatShading: true, side: T.DoubleSide })));
    const cam = new T.OrthographicCamera(-hh * (W / Hh), hh * (W / Hh), hh, -hh, 0.01, 30), shot = (x, z) => { cam.position.set(x, cy, z); cam.lookAt(cx, cy, cz); r.render(sc, cam); const c = document.createElement('canvas'); c.width = W; c.height = Hh; c.getContext('2d').drawImage(r.domElement, 0, 0); return c; };
    const f = shot(cx, cz + 6), s = shot(cx + 6, cz); g.dispose(); r.dispose(); try { r.forceContextLoss(); } catch { /* fine */ }
    return { f, s, h: r1((bb.max.y - bb.min.y) * 100), M };
  }

  /* ── a turning figure: rings of your measured shape, or a scan's points ── */
  function shapeOf(sc) {
    const H = sc.h || 170, g = sc.g || {}, wd = (k) => {
      if (sc.W && sc.W[k] && sc.D && sc.D[k]) { const q = g[k] ? g[k] / ell(sc.W[k], sc.D[k]) : 1; return [sc.W[k] * q, sc.D[k] * q]; }
      const G = g[k] || NEUTRAL[k] * H, r = ASPECT[k], a = G / (ell(2, 2 * r) / 1); return [2 * a, 2 * a * r];
    };
    const rings = [], chain = (list) => { const c = []; list.forEach(([y, cx, W, D, hi]) => { c.push(rings.length); rings.push({ y, cx, W, D, hi }); }); return c; };
    const [nW, nD] = wd('neck'), [cW, cD] = wd('chest'), [wW, wD2] = wd('waist'), [hW, hD] = wd('hip'), [tW, tD] = wd('thigh'), [kW, kD] = wd('calf'), [aW] = wd('arm'), sh = sc.sh || 0.255 * H, hd = (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.935) / 0.065) ** 2));
    const chains = [];
    chains.push(chain([[1, 0, 0.6, 0.7], [0.985, 0, 0.089 * H * hd(0.985), 0.11 * H * hd(0.985)], [0.955, 0, 0.089 * H * hd(0.955), 0.11 * H * hd(0.955)], [0.92, 0, 0.089 * H * hd(0.92), 0.11 * H * hd(0.92)], [0.885, 0, 0.083 * H * hd(0.885), 0.1 * H * hd(0.885)]].map(([y, cx, W, D]) => [y * H, cx, W, D, false])
      .concat([[0.845 * H, 0, nW, nD, !!g.neck], [0.81 * H, 0, sh, cD * 0.85, false], [0.72 * H, 0, cW, cD, !!g.chest], [0.61 * H, 0, wW, wD2, !!g.waist], [0.5 * H, 0, hW, hD, !!g.hip], [0.465 * H, 0, hW * 0.95, hD * 0.92, false]])));
    [-1, 1].forEach((sd) => {
      const lx = (sd * hW) / 4.2;
      chains.push(chain([[0.455 * H, lx, tW * 1.05, tD * 1.05, false], [0.42 * H, lx, tW, tD, !!g.thigh], [0.285 * H, lx, (tW + kW) * 0.4, (tD + kD) * 0.4, false], [0.21 * H, lx, kW, kD, !!g.calf], [0.06 * H, lx, kW * 0.42, kD * 0.42, false], [0.015 * H, lx, kW * 0.5, kD * 0.6, false]]));
      const ax = (y) => sd * (sh / 2 - aW / 2 + (0.8 * H - y) * 0.12);
      chains.push(chain([[0.79 * H, ax(0.79 * H), aW * 1.1, aW * 1.1, false], [0.72 * H, ax(0.72 * H), aW, aW, !!g.arm], [0.63 * H, ax(0.63 * H), aW * 0.78, aW * 0.78, false], [0.57 * H, ax(0.57 * H), aW * 0.82, aW * 0.82, false], [0.49 * H, ax(0.49 * H), aW * 0.55, aW * 0.55, false], [0.44 * H, ax(0.44 * H), aW * 0.6, aW * 0.45, false]]));
    });
    const NP = 28; rings.forEach((r) => { r.p = []; for (let i = 0; i < NP; i++) { const t = (i / NP) * Math.PI * 2; r.p.push([r.cx + (Math.cos(t) * r.W) / 2, (Math.sin(t) * r.D) / 2]); } });
    return { H, rings, chains, cm: true };
  }
  function drawFig(cv, F, yaw) {
    const x = cv.getContext('2d'), w = cv.width, h = cv.height, cs = getComputedStyle(cv), acc = cs.getPropertyValue('--accent').trim() || '#2a78d6', mut = cs.getPropertyValue('--muted').trim() || '#8892a0';
    x.clearRect(0, 0, w, h); const k = F.cm ? 1 : 100, sc = (h - 24) / (F.H * k), cy = h - 12, cx = w / 2, co = Math.cos(yaw), si = Math.sin(yaw);
    const P = (X, Y, Z) => { const xr = X * co - Z * si, zr = X * si + Z * co; return [cx + xr * k * sc, cy - Y * k * sc, zr]; };
    if (F.pts) { x.fillStyle = mut; for (let i = 0; i < F.pts.length; i += 3) { const p = P(F.pts[i], F.pts[i + 1], F.pts[i + 2]); x.globalAlpha = 0.25 + 0.35 * clamp(0.5 - p[2] * 2, 0, 1); x.fillRect(p[0], p[1], 1.4, 1.4); } x.globalAlpha = 1; }
    const line = (pts, col, lw, a) => { x.strokeStyle = col; x.lineWidth = lw; x.globalAlpha = a; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke(); x.globalAlpha = 1; };
    if (F.rings && F.chains) {
      F.chains.forEach((ch) => { for (let j = 0; j < 28; j += 2) line(ch.map((ri) => { const r = F.rings[ri]; return P(r.p[j][0], r.y, r.p[j][1]); }), mut, 1, 0.35); });
      F.rings.forEach((r) => line(r.p.concat([r.p[0]]).map(([a, b]) => P(a, r.y, b)), r.hi ? acc : mut, r.hi ? 2 : 1, r.hi ? 1 : 0.55));
    }
    if (F.scanRings) F.scanRings.forEach((r) => line(r.poly.concat([r.poly[0]]).map(([a, b]) => P(a, r.y, b)), acc, 2, 1));
  }

  /* ── camera with a timer, for scanning on your own ── */
  function stopCam() { const C = BS.cam; clearInterval(C.timer); C.timer = 0; C.n = 0; if (C.stream) C.stream.getTracks().forEach((t) => t.stop()); C.stream = null; C.on = false; }
  async function startCam() {
    const C = BS.cam; if (C.stream) C.stream.getTracks().forEach((t) => t.stop());
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { BS.err = "This browser can't use a camera here. Choose photos instead."; return OS.render(); }
    try { C.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: C.facing, width: { ideal: 1080 }, height: { ideal: 1920 } }, audio: false }); C.on = true; BS.err = ''; }
    catch { C.on = false; BS.err = 'Myo couldn’t open the camera. Allow camera access, or choose photos instead.'; }
    OS.render();
  }
  function beep(f = 880, ms = 120) { try { const A = beep.a || (beep.a = new (window.AudioContext || window.webkitAudioContext)()), o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + ms / 1000); } catch { /* no sound */ } }
  function timed(slot) {
    const C = BS.cam; clearInterval(C.timer); C.n = 10; C.slot = slot; beep(660);
    const show = () => { const el = document.querySelector('.bs-count'); if (el) { el.hidden = !C.n; el.textContent = C.n ? String(C.n) : ''; } };
    show();
    C.timer = setInterval(() => {
      C.n--; show(); if (C.n > 0 && C.n <= 3) beep(880);
      if (C.n > 0) return;
      clearInterval(C.timer); C.timer = 0; beep(1320, 220);
      const v = document.querySelector('.bs-video'); if (!v || !v.videoWidth) return;
      setSlot(slot, toCanvas(v), slot === 'front' ? 'Camera, front' : 'Camera, side');
      OS.toast(slot === 'front' ? 'Front photo taken. Now turn side-on.' : 'Side photo taken.'); OS.render();
    }, 1000);
  }
  function setSlot(slot, cv, name) { BS[slot] = { cv, name }; BS.res = null; BS.ex = false; BS.truth = null; }

  /* ── the page ── */
  const card = (title, aside, body, cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${title}</h2>${aside ? `<span class="muted small">${aside}</span>` : ''}</div>${body}</section>`;
  function girthTable(g, prev, extra = {}) {
    const rows = KEYS.filter(([k]) => g[k] != null || extra[k]);
    return `<table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Girth</th><th scope="col" class="num">cm</th>${prev ? '<th scope="col" class="num">Change</th>' : ''}${extra.head ? `<th scope="col" class="num">${esc(extra.head)}</th>` : ''}</tr></thead><tbody>
      ${rows.map(([k, n]) => `<tr><th scope="row">${n}</th><td class="num">${f1(g[k])}</td>${prev ? `<td class="num">${prev[k] != null && g[k] != null ? `${g[k] - prev[k] > 0 ? '+' : g[k] - prev[k] < 0 ? '−' : ''}${f1(Math.abs(g[k] - prev[k]))}` : '–'}</td>` : ''}${extra.head ? `<td class="num">${f1(extra.vals && extra.vals[k])}</td>` : ''}</tr>`).join('')}
    </tbody></table>`;
  }
  function ratios(s, sc) {
    const g = sc.g, h = sc.h || +(s.profile && s.profile.heightCm) || null, sex = sexOf(s), out = [];
    if (OS.bodycheck) { try { const G = OS.bodycheck.gather(s), B = OS.bodycheck.body(G); if (B.bmi) out.push(['BMI', B.bmi.toFixed(1), OS.bodycheck.bmiBand(B.bmi, G.low), `Weight ${(Math.round(G.w.v * 10) / 10).toFixed(1)} kg (${G.w.src.toLowerCase()}) for ${Math.round(G.h)} cm. Healthy weight for your height: ${Math.round(B.range[0])}–${Math.round(B.range[1])} kg.`]); } catch { /* the check never blocks the scan */ } }
    if (g.waist && h) { const r = g.waist / h; out.push(['Waist to height', r.toFixed(2), r >= 0.6 ? ['bad', 'High'] : r >= 0.5 ? ['warn', 'Raised'] : ['good', 'Healthy range'], 'Keep your waist under half your height (NICE).']); }
    if (g.waist && g.hip) { const r = g.waist / g.hip, cut = sex === 'F' ? 0.85 : 0.9; out.push(['Waist to hip', r.toFixed(2), r >= cut ? ['warn', 'Above the WHO cut-off'] : ['good', 'Below the WHO cut-off'], `WHO cut-off ${cut.toFixed(2)} for ${sex === 'F' ? 'female' : 'male'} physiology.`]); }
    const lg = Math.log10, i = (x) => x / 2.54;
    if (g.waist && g.neck && h && (sex === 'M' || g.hip) && g.waist > g.neck) { const v = sex === 'M' ? 86.01 * lg(i(g.waist - g.neck)) - 70.041 * lg(i(h)) + 36.76 : 163.205 * lg(i(g.waist + g.hip - g.neck)) - 97.684 * lg(i(h)) - 78.387; if (v > 3 && v < 60) out.push(['Body fat (US Navy)', `${f1(v)}%`, ['muted', 'Estimate'], 'From neck, waist' + (sex === 'F' ? ', hips' : '') + ' and height.']); }
    if (g.waist && h) { const v = (sex === 'M' ? 64 : 76) - 20 * (h / g.waist); if (v > 3 && v < 60) out.push(['Body fat (RFM)', `${f1(v)}%`, ['muted', 'Estimate'], 'Relative fat mass, from waist and height.']); }
    return out;
  }
  function shapeTab(s) {
    const L = scans(s), cal = (s.bodyscan || {}).cal || {};
    if (!L.length) return `<div class="grid g-2">${card('Start with a scan', '', `<p class="small">Your shape gives your digital twin its body: neck, chest, waist, hips, thighs, calves and upper arms, measured, instead of estimated from weight alone.</p>
      <div class="row bs-starts"><button class="btn" data-act="bs-tab" data-t="photo">${icon('upload', 14)} Photo scan</button><button class="btn ghost" data-act="bs-tab" data-t="file">3D scan file</button><button class="btn ghost" data-act="bs-tab" data-t="tape">Tape measure</button></div>
      <p class="fine">Two photos take about a minute; photos are never saved or sent anywhere.</p>`)}
      ${card('What you get', '', `<ul class="bs-list"><li>Seven girths and your shoulder width</li><li>Waist-to-height and waist-to-hip ratios, with the NICE and WHO cut-offs</li><li>Your BMI, and two body-fat estimates (US Navy and RFM)</li><li>Left and right differences in arms, thighs and calves</li><li>Your digital twin, reshaped to you at every level</li></ul>`)}</div>`;
    const cur = shapeFrom(L, cal), prev = L.length > 1 ? shapeFrom(L.slice(0, -1), cal) : null, R = ratios(s, cur);
    const lrRows = cur.lr ? Object.entries(cur.lr).filter(([, v]) => v[0] && v[1]).map(([k, v]) => { const d = (Math.abs(v[0] - v[1]) / ((v[0] + v[1]) / 2)) * 100; return `<li><b>${NAME[k]}</b> left ${f1(v[0])} cm, right ${f1(v[1])} cm wide${d >= 6 ? ` · ${pill('warn', `${Math.round(d)}% apart`)}` : ''}</li>`; }) : [];
    return `<div class="grid g-2-1">
      ${card('Your measured shape', `${cur.parts > 1 ? 'Newest of each girth' : SRC[cur.src]} · ${esc(fmt(cur.d))}`, `<div class="bs-fig"><canvas class="bs-cv" data-bs-fig="cur" width="300" height="420" role="img" aria-label="Your measured shape in 3D, turning. Drag to turn it."></canvas>
        <div>${girthTable(cur.g, prev && prev.g)}${cur.sh ? `<p class="small">Shoulder width ${f1(cur.sh)} cm.</p>` : ''}${cur.corrected ? '<p class="fine">Corrected with your tape check.</p>' : ''}${prev ? `<p class="fine">Change since ${esc(fmt(prev.d))}.</p>` : ''}</div></div>`)}
      ${card('Your digital twin', '', `<p class="small">Your twin's body now takes its shape from this scan at every level: the seven girths${cur.sh ? ' and shoulder width' : ''}, with your height, weight and body fat. When you ask your twin a question, these measurements go with your other numbers.</p>
        <a class="btn" href="#twin">${icon('twin', 14)} Open your digital twin</a><p class="fine">Scan again in about four weeks, in the same clothes and place, to see your shape change.</p>`)}
    </div>
    <div class="grid g-2">
      ${card('What the numbers say', 'Estimates, not a diagnosis', `${R.length ? `<dl class="bs-kv">${R.map(([n, v, [t, l], note]) => `<div><dt>${n}</dt><dd class="num">${esc(v)}</dd><dd>${pill(t, l)}</dd><dd class="fine">${esc(note)}</dd></div>`).join('')}</dl>` : '<p class="small">Add a waist to see ratios.</p>'}${OS.views.bodycheck ? `<p class="bs-check"><a class="btn sm" href="#bodycheck">${icon('target', 14)} Your full body check</a> <span class="fine">BMI, body fat, lean mass and every other reading against published cut-offs</span></p>` : ''}`)}
      ${card('Left and right', 'From the front photo', lrRows.length ? `<ul class="bs-list">${lrRows.join('')}</ul><p class="fine">Widths seen from the front. A difference of a few percent is normal, especially on your dominant side.</p>` : '<p class="small">A photo scan shows left and right separately.</p>')}
    </div>
    ${card('History', `${L.length} scan${L.length > 1 ? 's' : ''}`, `<div class="bs-scroll"><table class="cp-tbl bs-tbl"><thead><tr><th scope="col">Date</th><th scope="col">Source</th>${KEYS.map(([, n]) => `<th scope="col" class="num">${n}</th>`).join('')}<th scope="col"><span class="sr">Delete</span></th></tr></thead><tbody>
      ${L.slice().reverse().map((x) => { const y = fixed(x, cal); return `<tr><td>${esc(fmt(x.d))}</td><td>${SRC[x.src]}</td>${KEYS.map(([k]) => `<td class="num">${f1(y.g[k])}</td>`).join('')}<td><button class="icon-btn" data-act="bs-del" data-id="${esc(x.id)}" aria-label="Delete the scan from ${esc(fmt(x.d))}">${icon('x', 14)}</button></td></tr>`; }).join('')}
    </tbody></table></div>${Object.keys(cal).some((k) => NAME[k]) ? `<p class="fine">Photo scans are corrected by your tape check of ${esc(fmt(cal.from || ''))}: ${KEYS.filter(([k]) => cal[k]).map(([k, n]) => `${n.toLowerCase()} ×${cal[k].toFixed(2)}`).join(', ')}. <button class="linklike" data-act="bs-uncal">Remove the correction</button></p>` : ''}`)}`;
  }
  function slotTile(slot, label, how) {
    const S = BS[slot];
    return `<div class="bs-slot"><b>${label}</b><span class="fine">${how}</span>${S ? `<span class="small">${icon('check', 13)} ${esc(S.name || 'Photo added')}</span>` : ''}
      <label class="field bs-file"><span>${S ? 'Choose another' : 'Choose a photo'}</span><input type="file" accept="image/*" data-change="bs-file" data-slot="${slot}"></label></div>`;
  }
  function editCard() {
    if (!BS.res) return '';
    const R = BS.res, cal = (OS.state.bodyscan || {}).cal || {}, fixedG = fixed({ src: 'photo', g: R.g }, cal).g, corr = KEYS.some(([k]) => R.g[k] != null && cal[k]);
    return `${BS.warn && BS.warn.length ? `<div class="banner warn">${BS.warn.map((w) => `<p class="small">${esc(w)}</p>`).join('')}</div>` : ''}
      <div class="grid g-2-1 bs-edit">
        <section class="card"><div class="card-h"><h2>Check the edges</h2><span class="muted small">Drag any dot</span></div>
          <div class="bs-pair"><figure><canvas class="bs-ed" data-bs-ed="front" role="img" aria-label="Front photo with the measured edges"></canvas><figcaption class="fine">Front: widths</figcaption></figure>
          <figure><canvas class="bs-ed" data-bs-ed="side" role="img" aria-label="Side photo with the measured edges"></canvas><figcaption class="fine">Side: depths</figcaption></figure></div>
          <p class="fine">Blue shows the outline Myo found. Each line should run from skin to skin across the body; move a dot if hair, loose clothing or an arm moved an edge.</p></section>
        <section class="card"><div class="card-h"><h2>${BS.ex ? 'Example result' : 'Your girths'}</h2><span class="muted small">${BS.ex ? 'Myo’s model' : corr ? 'With your tape correction' : 'From the photos'}</span></div>
          <div class="bs-live">${liveTable(fixedG)}</div>
          ${BS.ex ? '<p class="fine">This is Myo’s neutral model, photographed and measured the same way. The right column is the model sliced in 3D. Most girths land within a few percent; the upper arm reads lowest, because a photo sees an arm only from the front. Examples aren’t saved.</p>'
            : `<label class="nr-check"><input type="checkbox" data-change="bs-use" ${BS.use ? 'checked' : ''}> Use this waist across Myo (Longevity and Optimize)</label><div class="row"><button class="btn" data-act="bs-save-photo">${icon('check', 14)} Save scan</button><button class="btn ghost" data-act="bs-clear">Start again</button></div>`}
        </section></div>`;
  }
  function liveTable(g) {
    const R = BS.res; return `${girthTable(g, null, BS.truth ? { head: 'Model, sliced', vals: BS.truth.g } : {})}${R && R.sh ? `<p class="small">Shoulder width ${f1(R.sh)} cm.</p>` : ''}${R && R.odd && R.odd.length ? `<p class="small">${pill('warn', 'Check')} ${R.odd.map((k) => NAME[k].toLowerCase()).join(', ')} look${R.odd.length > 1 ? '' : 's'} out of range: move ${R.odd.length > 1 ? 'those edges' : 'that edge'}.</p>` : ''}`;
  }
  function photoTab(s) {
    const C = BS.cam, h = BS.h || '';
    return `<div class="grid g-2-1">
      ${card('Photo scan', 'Front and side', `<form class="bs-h" data-submit="bs-h-go"><label class="field"><span>Your height (cm)</span><input type="number" min="100" max="230" step="0.5" value="${esc(h)}" data-change="bs-h" inputmode="decimal"></label></form>
        <div class="bs-slots">${slotTile('front', '1 · Front', 'Face the camera, feet hip-width apart, arms out from your sides')}${slotTile('side', '2 · Side', 'Turn side-on, feet together, arms straight down')}</div>
        <div class="row"><button class="btn" data-act="bs-measure" ${BS.front && BS.side && !BS.busy ? '' : 'disabled'}>${icon('target', 14)} Measure</button>
          <button class="btn ghost" data-act="bs-cam">${C.on ? 'Close the camera' : 'Use the camera, with a timer'}</button><button class="linklike" data-act="bs-example">Try it on Myo’s model</button></div>
        ${BS.busy ? `<p class="small" role="status">${esc(BS.busy)}</p>` : ''}${BS.err ? `<p class="small acct-err" role="alert">${esc(BS.err)}</p>` : ''}
        <p class="fine">Photos stay in this browser tab: they are never saved or sent anywhere, and are gone when you close it.</p>`)}
      ${card('For a good scan', '', `<ul class="bs-list"><li>Tight clothes or underwear; hair up, off your neck</li><li>A plain wall, good light, nothing else in the frame</li><li>Phone upright at waist height, 2 to 3 metres away, your whole body in view</li><li>Stand tall, breathe out gently, relax your belly</li><li>Same clothes, place and time of day each time, for fair comparisons</li></ul>`)}
    </div>
    ${C.on ? `<section class="card bs-camc"><div class="card-h"><h2>Camera</h2><span class="muted small">Prop your phone up and step back</span></div>
      <div class="bs-camv"><video class="bs-video ${C.facing === 'user' ? 'mirror' : ''}" playsinline muted autoplay></video><span class="bs-count" aria-live="assertive" hidden></span></div>
      <div class="row"><button class="btn" data-act="bs-shoot" data-slot="front">Front photo in 10 s</button><button class="btn" data-act="bs-shoot" data-slot="side">Side photo in 10 s</button><button class="btn ghost" data-act="bs-flip">Switch camera</button></div>
      <p class="fine">Three beeps, then a long beep as the photo is taken.</p></section>` : ''}
    ${editCard()}`;
  }
  function fileTab() {
    const M = BS.mesh;
    return `<div class="grid g-2-1">
      ${card('Open a 3D scan', 'OBJ, PLY or STL', `<p class="small">Scan yourself with a 3D scanning app (phones with a depth sensor make the best scans) or a body scanner, export the scan, and open it here. Myo slices it at the same seven levels and measures around each slice, the way a tape would.</p>
        <label class="field bs-file"><span>Choose a scan file</span><input type="file" accept=".obj,.ply,.stl" data-change="bs-mesh"></label>
        <div class="row"><button class="linklike" data-act="bs-mesh-ex">Slice Myo’s model instead</button></div>
        ${BS.busy && BS.tab === 'file' ? `<p class="small" role="status">${esc(BS.busy)}</p>` : ''}${BS.meshErr ? `<p class="small acct-err" role="alert">${esc(BS.meshErr)}</p>` : ''}
        <p class="fine">The file is read in this browser and never uploaded or saved; only the measurements are kept.</p>`)}
      ${card('For a good 3D scan', '', `<ul class="bs-list"><li>Stand with arms out from your sides and feet hip-width apart</li><li>Tight clothes, hair up</li><li>Scan all the way round, head to feet</li><li>Crop the floor if your app lets you; Myo also trims a flat floor</li><li>Export a mesh (with faces) if you can: it measures more exactly than a bare point cloud</li></ul>`)}
    </div>
    ${M ? `<div class="grid g-2-1">
      ${card(M.ex ? 'Myo’s model, sliced' : 'Your scan', `${f1(M.h)} cm tall${M.unit ? `, in ${M.unit}` : ''}`, `<canvas class="bs-cv" data-bs-fig="mesh" width="300" height="420" role="img" aria-label="The scan's points with the measured slices, turning. Drag to turn it."></canvas>
        ${M.fitted ? '<p class="small">Myo couldn’t tell the units, so the scan was scaled to your height.</p>' : ''}`)}
      ${card('Measured girths', 'Around each slice', `${girthTable(M.g)}${M.sh ? `<p class="small">Shoulder width ${f1(M.sh)} cm.</p>` : ''}
        ${M.warn.includes('chest-arms') ? '<p class="small">Your arms may be touching your chest in this scan; the chest may read high.</p>' : ''}${M.odd.length ? `<p class="small">${pill('warn', 'Check')} ${M.odd.map((k) => NAME[k].toLowerCase()).join(', ')} out of range.</p>` : ''}
        ${M.ex ? '<p class="fine">An example: not saved.</p>' : `<label class="nr-check"><input type="checkbox" data-change="bs-use" ${BS.use ? 'checked' : ''}> Use this waist across Myo</label><div class="row"><button class="btn" data-act="bs-save-mesh">${icon('check', 14)} Save scan</button></div>`}`)}
    </div>` : ''}`;
  }
  function tapeTab(s) {
    const L = scans(s), last = L.length ? L[L.length - 1] : null, ph = [...L].reverse().find((x) => x.src === 'photo');
    return `<div class="grid g-2-1">
      ${card('Tape measure', 'In centimetres', `<form data-submit="bs-tape" class="form-grid">
        <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}"></label>
        ${KEYS.map(([k, n]) => `<label class="field"><span>${n}</span><input name="${k}" type="number" min="10" max="200" step="0.1" inputmode="decimal" placeholder="${last && last.g[k] != null ? f1(last.g[k]) : ''}"></label>`).join('')}
        <label class="nr-check bs-wide"><input type="checkbox" name="use" ${BS.use ? 'checked' : ''}> Use this waist across Myo</label>
        <div class="form-end"><button class="btn sm">${icon('check', 14)} Save</button></div></form>
        <p class="fine">Fill in what you have; waist is the one that matters most.${ph ? ` A tape check within a week of your photo scan of ${esc(fmt(ph.d))} also corrects your photo scans.` : ''}</p>`)}
      ${card('Where to measure', '', `<ul class="bs-list"><li><b>Neck</b> just below the Adam’s apple, tape level</li><li><b>Chest</b> under the armpits, after breathing out</li><li><b>Waist</b> the narrowest point between ribs and hips (or at the navel), after breathing out</li><li><b>Hips</b> the widest point of the buttocks</li><li><b>Thigh</b> just below the buttock crease</li><li><b>Calf</b> the widest point</li><li><b>Upper arm</b> halfway between shoulder and elbow, relaxed</li></ul><p class="fine">Snug on the skin, not pressing in, and level all the way round.</p>`)}
    </div>`;
  }
  const SOURCES = [
    ['Smith B, McCarthy C, Dechenaud ME, Wong MC, Shepherd J, Heymsfield SB. Anthropometric evaluation of a 3D scanning mobile application. Obesity. 2022.', 'pm'],
    ['Ng BK, Hinton BJ, Fan B, Kanaya AM, Shepherd JA. Clinical anthropometrics and body composition from 3D whole-body surface scans. Eur J Clin Nutr. 2016.', 'pm'],
    ['Bazarevsky V, Grishchenko I, Raveendran K, et al. BlazePose: On-device real-time body pose tracking. 2020.', 'sc'],
    ['Lugaresi C, Tang J, Nash H, et al. MediaPipe: A framework for building perception pipelines. 2019.', 'sc'],
    ['Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012.', 'pm'],
    ['National Institute for Health and Care Excellence. Obesity: identification, assessment and management (CG189), waist-to-height ratio update. 2022.', 'sc'],
    ['World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation. 2008.', 'sc'],
    ['Woolcott OO, Bergman RN. Relative fat mass (RFM) as a new estimator of whole-body fat percentage. Sci Rep. 2018.', 'pm'],
    ['Hodgdon JA, Beckett MB. Prediction of percent body fat for U.S. Navy men from body circumferences and height. 1984.', 'sc'],
    ['Ramanujan S. Modular equations and approximations to π. Q J Math. 1914.', 'sc'],
    ['Lohman TG, Roche AF, Martorell R. Anthropometric standardization reference manual. 1988.', 'sc']
  ];
  function how() {
    const link = ([t, w]) => { const q = encodeURIComponent(t.replace(/^[^.]+\.\s*/, '').replace(/\.\s*[^.]*\d{4}\.$/, '')); return w === 'pm' ? `https://pubmed.ncbi.nlm.nih.gov/?term=${q}` : `https://scholar.google.com/scholar?q=${q}`; };
    return `<div class="grid g-2">${card('How a photo becomes a girth', '', `<ul class="bs-how">
      <li><b>Outline and body points.</b> MediaPipe Pose Landmarker, a model that runs in your browser, finds 33 points on your body and your outline in each photo.</li>
      <li><b>Scale.</b> Your height, from the top of your head to your feet in the photo, turns pixels into centimetres. Each photo is scaled by itself.</li>
      <li><b>Where.</b> The body points place each level: the narrowest point of the neck, under the arms for the chest, the narrowest point between ribs and hips for the waist, the widest point of the hips, the upper thigh, the widest point of the calf and halfway down the upper arm. The side photo is read at the same heights.</li>
      <li><b>Girth.</b> A width from the front and a depth from the side make an ellipse; Ramanujan’s formula gives its circumference. Chest and hips are fuller than an ellipse, so those two are raised 3.5% (measured on Myo’s 3D model). The side photo can’t see an arm apart from the body, so the upper arm is taken as 1.2 times deeper than it is wide; it is the least certain girth.</li>
      <li><b>3D scan files.</b> Myo slices the scan at the same levels and measures around the convex outline of each slice, the way a tape bridges hollows.</li>
      <li><b>Your twin.</b> The digital twin reshapes its body band by band so its girths match yours, then moves from there with your plan.</li></ul>`)}
      ${card('How accurate it is', '', `<ul class="bs-how">
      <li><b>A few centimetres.</b> Real bodies aren’t ellipses, and hair, clothes, posture, breathing and the camera’s angle all move an edge. Expect photo girths to be within a few centimetres of a tape, not exact.</li>
      <li><b>Trends beat single numbers.</b> Scans taken the same way are more consistent with each other than with a tape, so a change over weeks means more than one reading.</li>
      <li><b>Depth scans do better.</b> In a study of a phone 3D scanning app, girths were nearly as repeatable as a tape and close to a 20-camera body scanner.</li>
      <li><b>Correct it once.</b> A tape check within a week of a photo scan teaches Myo your personal offset, level by level.</li>
      <li><b>Not a diagnosis.</b> Ratios and body-fat estimates are screening numbers. Body-fat formulas from girths can be several points off; a DEXA scan on Body composition is more accurate.</li>
      <li><b>Private.</b> Photos and scan files are read in your browser and never saved or sent. Only the measurements are kept, with your other Myo data: in Download my data, removed by Delete my data.</li></ul>`)}</div>
      ${card('Sources', '', `<ol class="bs-src">${SOURCES.map((x) => `<li><a href="${link(x)}" target="_blank" rel="noopener">${esc(x[0])}</a></li>`).join('')}</ol>`)}`;
  }

  OS.register('bodyscan', {
    title: '3D body scan', icon: 'bodyscan',
    render(s) {
      if (!BS.tab) BS.tab = scans(s).length ? 'shape' : 'photo';
      if (!BS.h) BS.h = (s.profile && +s.profile.heightCm) || '';
      const body = { shape: shapeTab, photo: photoTab, file: fileTab, tape: tapeTab, how }[BS.tab](s);
      return `${OS.ui.head('Your measured shape', '3D body scan', 'Measure your neck, chest, waist, hips, thighs, calves and arms from two photos or a 3D scan file, and give your digital twin your real shape. Photos never leave your device.')}
        <div class="seg kt-tabs" role="group" aria-label="3D body scan">${TABS.map(([k, l]) => `<button class="${BS.tab === k ? 'on' : ''}" data-act="bs-tab" data-t="${k}" aria-pressed="${BS.tab === k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root, s) {
      let raf = 0, alive = true; const figs = [];
      root.querySelectorAll('[data-bs-fig]').forEach((cv) => {
        const which = cv.dataset.bsFig, cur = which === 'cur' ? latest(s) : null;
        const F = which === 'mesh' && BS.mesh ? { H: BS.mesh.H, pts: BS.mesh.pts, scanRings: BS.mesh.rings } : cur ? (cur.src === 'mesh' && BS.mesh && BS.mesh.savedId === cur.id ? { H: BS.mesh.H, pts: BS.mesh.pts, scanRings: BS.mesh.rings } : shapeOf(cur)) : null;
        if (!F) return; const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 300; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 1.4 * dpr);
        figs.push({ cv, F }); let dx = null;
        cv.addEventListener('pointerdown', (e) => { dx = e.clientX; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', (e) => { if (dx == null) return; BS.yaw += (e.clientX - dx) * 0.012; dx = e.clientX; drawFig(cv, F, BS.yaw); });
        cv.addEventListener('pointerup', () => { dx = null; }); cv.addEventListener('pointercancel', () => { dx = null; });
        drawFig(cv, F, BS.yaw);
      });
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (figs.length && !calm) { const tick = () => { if (!alive) return; BS.yaw += 0.006; figs.forEach((f) => drawFig(f.cv, f.F, BS.yaw)); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
      // the photo edges, draggable
      root.querySelectorAll('[data-bs-ed]').forEach((cv) => {
        const S = BS[cv.dataset.bsEd]; if (!S || !S.cv) return; cv.width = S.cv.width; cv.height = S.cv.height;
        const draw = () => edDraw(cv, S); draw();
        const pt = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height, cv.width / r.width]; };
        cv.addEventListener('pointerdown', (e) => {
          const [x, y, k] = pt(e); let best = null;
          const reach = (e.pointerType === 'touch' ? 30 : 22) * k;   // a fingertip needs a bigger target than a mouse
          (S.segs || []).forEach((sg) => ['t0', 't1'].forEach((end) => { const px = sg.c[0] + sg.d[0] * sg[end], py = sg.c[1] + sg.d[1] * sg[end], dd = Math.hypot(px - x, py - y); if (dd < reach && (!best || dd < best.dd)) best = { sg, end, dd }; }));
          if (best) { best.off = best.sg[best.end] - ((x - best.sg.c[0]) * best.sg.d[0] + (y - best.sg.c[1]) * best.sg.d[1]); BS.drag = best; try { cv.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } e.preventDefault(); }   // keep the grab offset: the edge moves with the finger, it does not jump to it
        });
        cv.addEventListener('pointermove', (e) => {
          if (!BS.drag) return; const [x, y] = pt(e), sg = BS.drag.sg, t = (x - sg.c[0]) * sg.d[0] + (y - sg.c[1]) * sg.d[1] + (BS.drag.off || 0);
          if (BS.drag.end === 't0') sg.t0 = Math.min(t, sg.t1 - 4); else sg.t1 = Math.max(t, sg.t0 + 4); sg.edited = true;
          draw(); BS.res = compute(); const el = root.querySelector('.bs-live'); if (el && BS.res) el.innerHTML = liveTable(fixed({ src: 'photo', g: BS.res.g }, (OS.state.bodyscan || {}).cal).g);
        });
        const up = () => { BS.drag = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      });
      const v = root.querySelector('.bs-video'); if (v && BS.cam.stream) { v.srcObject = BS.cam.stream; v.play().catch(() => { /* autoplay */ }); }
      if (BS.cam.n) { const el = root.querySelector('.bs-count'); if (el) { el.hidden = false; el.textContent = String(BS.cam.n); } }
      return () => { alive = false; cancelAnimationFrame(raf); if (location.hash !== '#bodyscan') stopCam(); };
    }
  });
  function edDraw(cv, S) {
    const x = cv.getContext('2d'), k = cv.width / (cv.clientWidth || cv.width);
    x.drawImage(S.cv, 0, 0); if (S.tint) x.drawImage(S.tint, 0, 0);
    (S.segs || []).forEach((sg) => {
      const a = [sg.c[0] + sg.d[0] * sg.t0, sg.c[1] + sg.d[1] * sg.t0], b = [sg.c[0] + sg.d[0] * sg.t1, sg.c[1] + sg.d[1] * sg.t1];
      x.strokeStyle = '#ffffff'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      x.strokeStyle = sg.edited ? '#d95926' : '#1d5fb0'; x.lineWidth = 2 * k; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      [a, b].forEach((p) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(p[0], p[1], 7 * k, 0, Math.PI * 2); x.fill(); x.fillStyle = sg.edited ? '#d95926' : '#1d5fb0'; x.beginPath(); x.arc(p[0], p[1], 4.5 * k, 0, Math.PI * 2); x.fill(); });
    });
  }

  /* ── actions ── */
  OS.act('bs-tab', (el) => { BS.tab = el.dataset.t; BS.err = ''; if (BS.tab !== 'photo') stopCam(); OS.render(); window.scrollTo(0, 0); });
  OS.change('bs-h', (el) => { BS.h = el.value; if (BS.front && BS.front.segs) { BS.res = compute(); } });
  OS.act('bs-h-go', (f) => { const i = f.querySelector('input'); if (i) i.blur(); });   // Enter: keep the height, don't reload
  OS.change('bs-use', (el) => { BS.use = !!el.checked; });
  OS.change('bs-file', (el) => {
    const f = el.files && el.files[0], slot = el.dataset.slot; if (!f) return;
    if (!/^image\//.test(f.type)) { BS.err = 'That isn’t a photo.'; return OS.render(); }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => { setSlot(slot, toCanvas(img), f.name.slice(0, 60)); URL.revokeObjectURL(url); BS.err = ''; OS.render(); };
    img.onerror = () => { URL.revokeObjectURL(url); BS.err = 'This photo couldn’t be opened. Try a JPEG or PNG.'; OS.render(); };
    img.src = url;
  });
  OS.act('bs-measure', () => measure());
  OS.act('bs-cam', () => { if (BS.cam.on) { stopCam(); OS.render(); } else startCam(); });
  OS.act('bs-flip', () => { BS.cam.facing = BS.cam.facing === 'user' ? 'environment' : 'user'; startCam(); });
  OS.act('bs-shoot', (el) => timed(el.dataset.slot));
  OS.act('bs-clear', () => { BS.front = BS.side = BS.res = null; BS.ex = false; BS.truth = null; BS.warn = []; OS.render(); });
  OS.act('bs-example', async () => {
    BS.err = ''; BS.busy = 'Photographing Myo’s model…'; OS.render();
    try { const E = await exampleShots(); setSlot('front', E.f, 'Myo’s model, front'); setSlot('side', E.s, 'Myo’s model, side'); BS.h = E.h; BS.ex = true; BS.truth = analyse(E.M.pos, E.h, E.M.index.array); await measure(); BS.ex = true; OS.render(); }
    catch (e) { BS.busy = ''; BS.err = `The example couldn’t run (${(e && e.message) || 'unknown'}).`; OS.render(); }
  });
  OS.change('bs-mesh', async (el) => {
    const f = el.files && el.files[0]; if (!f) return; BS.meshErr = ''; BS.mesh = null;
    if (f.size > 300 * 1048576) { BS.meshErr = 'That file is over 300 MB. Export a lighter version (decimated) from your scanning app.'; return OS.render(); }
    if (!/\.(obj|ply|stl)$/i.test(f.name)) { BS.meshErr = 'Choose an OBJ, PLY or STL file.'; return OS.render(); }
    BS.busy = 'Reading the scan…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
    try {
      const buf = await f.arrayBuffer(), R = /\.stl$/i.test(f.name) ? parseSTL(buf) : /\.ply$/i.test(f.name) ? parsePLY(buf) : parseOBJ(buf);
      BS.busy = 'Slicing…'; OS.render(); await new Promise((r) => setTimeout(r, 30));
      BS.mesh = { ...analyse(R.P, +BS.h || +(OS.state.profile && OS.state.profile.heightCm) || 0, R.T), ex: false };
      if (!Object.keys(BS.mesh.g).length) { BS.meshErr = 'Myo couldn’t find a body to measure in this scan.'; BS.mesh = null; }
    } catch (e) { BS.meshErr = (e && e.message) || 'This file couldn’t be read.'; }
    BS.busy = ''; OS.render();
  });
  OS.act('bs-mesh-ex', async () => {
    BS.meshErr = ''; BS.busy = 'Slicing Myo’s model…'; OS.render();
    try { const M = await model(); BS.mesh = { ...analyse(M.pos, r1(M.H * 100), M.index.array), ex: true }; } catch (e) { BS.meshErr = `The example couldn’t run (${(e && e.message) || 'unknown'}).`; }
    BS.busy = ''; OS.render();
  });
  const useWaist = (s, w) => { if (w && OS.longevity && OS.longevity.ensure) OS.longevity.ensure(s).waist = Math.round(w * 2) / 2; };
  OS.act('bs-save-photo', () => {
    const R = BS.res; if (!R || BS.ex) return; if (!Object.keys(R.g).length) { OS.toast('Nothing to save yet.'); return; }
    const sc = { id: uid(), d: dayKey(), at: new Date().toISOString(), src: 'photo', h: r1(+BS.h), g: R.g, W: R.W, D: R.D, sh: R.sh, lr: R.lr, edited: [...(BS.front.segs || []), ...(BS.side.segs || [])].some((q) => q.edited) };
    OS.update((s) => { const B = ensure(s); B.scans.push(sc); if (BS.use) useWaist(s, fixed(sc, B.cal).g.waist); }, { keepSample: true });
    BS.front = BS.side = BS.res = null; BS.tab = 'shape'; OS.toast('Scan saved. Your twin now has your shape.'); OS.logEvent && OS.logEvent('note', '3D body scan', `Photo scan: waist ${f1(sc.g.waist)} cm`, { go: 'bodyscan' }); OS.render();
  });
  OS.act('bs-save-mesh', () => {
    const M = BS.mesh; if (!M || M.ex) return; const id = uid();
    OS.update((s) => { const B = ensure(s); B.scans.push({ id, d: dayKey(), at: new Date().toISOString(), src: 'mesh', h: M.h, g: M.g, W: M.W, D: M.D, sh: M.sh }); if (BS.use) useWaist(s, M.g.waist); }, { keepSample: true });
    M.savedId = id; BS.tab = 'shape'; OS.toast('Scan saved. Your twin now has your shape.'); OS.render();
  });
  OS.act('bs-tape', (f) => {
    const fd = new FormData(f), g = {}; KEYS.forEach(([k]) => { const v = parseFloat(fd.get(k)); if (Number.isFinite(v) && v >= 10 && v <= 200) g[k] = r1(v); });
    if (!Object.keys(g).length) { OS.toast('Add at least one girth.'); return; }
    const d = fd.get('d') || dayKey(); let note = '';
    OS.update((s) => {
      const B = ensure(s); B.scans.push({ id: uid(), d, at: new Date().toISOString(), src: 'tape', h: +(s.profile && s.profile.heightCm) || null, g });
      const near = B.scans.filter((x) => x.src === 'photo' && Math.abs((new Date(`${x.d}T12:00:00`) - new Date(`${d}T12:00:00`)) / 864e5) <= 7).sort((a, b) => Math.abs(new Date(a.d) - new Date(d)) - Math.abs(new Date(b.d) - new Date(d)))[0];
      if (near) { const cal = { from: d }; KEYS.forEach(([k]) => { if (g[k] && near.g[k]) cal[k] = Math.round(clamp(g[k] / near.g[k], 0.85, 1.15) * 1000) / 1000; }); if (Object.keys(cal).length > 1) { B.cal = cal; note = ' Your photo scans are now corrected by it.'; } }
      if (fd.get('use')) useWaist(s, g.waist);
    }, { keepSample: true });
    BS.tab = 'shape'; OS.toast(`Tape measurements saved.${note}`); OS.render();
  });
  OS.act('bs-del', (el) => { OS.update((s) => { const B = ensure(s); B.scans = B.scans.filter((x) => x.id !== el.dataset.id); }, { keepSample: true }); OS.toast('Scan deleted.'); });
  OS.act('bs-uncal', () => { OS.update((s) => { ensure(s).cal = {}; }, { keepSample: true }); OS.toast('Correction removed.'); });

  OS.bodyscan = {
    latest, analyse, parseOBJ, parsePLY, parseSTL, hull, perim, ell,
    status(s) { const c = latest(s); return c ? [`${c.g.waist != null ? `Waist ${f1(c.g.waist)} cm · ` : ''}${SRC[c.src].toLowerCase()} ${fmt(c.d)}`, 'good'] : ['Measure your shape for your twin', 'muted']; },
    calendar(s) { const c = latest(s); if (!c) return []; const due = dayKey(addDays(new Date(`${c.d}T12:00:00`), 28)), t = dayKey(); return [{ d: due < t ? t : due, title: due < t ? '3D body scan: time to measure again' : '3D body scan: measure again', cat: 'Body' }]; },
    state: BS
  };
})();
