/* ═══ MYO — LIVING CELLS: what your cells are doing, drawn as they move ═══
   Watch       · five animated scenes: blood, heart muscle, working muscle, nerve and immune cells. Blood and heart run
                 at the member's pulse (live with a chest strap, js/strap.js), muscle works harder as the pulse rises
                 above rest, and the number of blood and immune cells drawn follows the latest blood count (js/record.js)
   Whole body  · red cells made each second, worked out from the member's own red cell count and blood volume, next to
                 published averages for the whole body
   Microscope  · real cells: a USB microscope (or any camera) over the skin beside a fingernail shows blood moving in
                 capillaries. Pictures are processed on this device and never stored or sent
   What's real · for every scene, what is measured, what is worked out and what is only drawn
   No wearable, phone or blood test can watch single cells inside a living body, and every scene says so. Counts are
   shown as numbers with their source and date: never good or bad colours, never an alarm, no diagnosis (r0c).
   This page saves nothing. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const TABS = [['watch', 'Watch'], ['body', 'Whole body'], ['scope', 'Microscope'], ['real', 'What’s real']];
  const C = { tab: 'watch', scene: 'blood', play: null, pulse: null, sleep: false, opened: 0 };
  const has = (r) => !!OS.views[r];
  const still = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const playing = () => (C.play == null ? !still() : C.play);

  const SRC = {
    turn: ['Sender and Milo, “The distribution of cellular turnover in the human body”, Nature Medicine 2021', 'https://www.nature.com/articles/s41591-020-01182-9', 'About 330 billion cells replaced a day, most of them blood cells'],
    count: ['Hatton and colleagues, “The human cell count and size distribution”, PNAS 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10523466/', 'About 36 trillion cells in a reference man and 28 trillion in a reference woman'],
    vol: ['Nadler, Hidalgo and Bloch, “Prediction of blood volume in normal human adults”, Surgery 1962', 'https://pubmed.ncbi.nlm.nih.gov/21936146/', 'Blood volume from height, weight and sex'],
    life: ['Franco, “Measurement of red cell lifespan and aging”, Transfusion Medicine and Hemotherapy 2012', 'https://pubmed.ncbi.nlm.nih.gov/23801920/', 'How red cell lifespan is measured. Myo uses the usual figure of about 120 days'],
    heart: ['Bergmann and colleagues, “Dynamics of cell generation and turnover in the human heart”, Cell 2015', 'https://pubmed.ncbi.nlm.nih.gov/26073943/', 'Fewer than 1% of heart muscle cells are replaced each year in adults'],
    cap: ['Aguiar and colleagues, nailfold videocapillaroscopy study, Angiology 2006', 'https://pubmed.ncbi.nlm.nih.gov/17067982/', 'Red cells moved at about 0.9 mm a second at rest in 14 healthy volunteers']
  };
  const cite = (k) => `<sup class="ai-cite"><a href="${SRC[k][1]}" target="_blank" rel="noopener" title="${esc(SRC[k][0])}">source<span class="sr"> (opens a new tab)</span></a></sup>`;

  /* ── the member's numbers ── */
  const lab = (s, id) => { try { const x = OS.record && OS.record.valueOf(s, id); return x && Number.isFinite(+x.v) && +x.v > 0 ? { v: +x.v, d: x.d || null } : null; } catch { return null; } };
  const sig = (s) => { try { return OS.twinlive ? OS.twinlive.signals(s) : []; } catch { return []; } };
  function pulseOf(s) {
    const S = sig(s), L = S.find((x) => x.k === 'live'), r = S.find((x) => x.k === 'rhr');
    const rest = r ? clamp(r.raw, 30, 130) : null;
    if (L) return { hr: L.raw, rest, kind: 'live', src: `${L.src}, live` };
    if (C.pulse) return { hr: C.pulse, rest, kind: 'try', src: 'the slider, not a reading' };
    if (r) return { hr: rest, rest, kind: 'rest', src: `${r.src}${r.when ? `, ${r.when}` : ''}` };
    return { hr: 65, rest: null, kind: 'none', src: 'a typical resting pulse, until you add yours' };
  }
  // 0 at rest, 1 at the top of the pulse reserve (highest pulse estimated as 208 − 0.7 × age)
  function effortOf(hr, rest, age) { const lo = rest || 65, hi = Math.max(lo + 30, 208 - 0.7 * (+age || 35)); return clamp((hr - lo) / (hi - lo), 0, 1); }
  // Nadler 1962: litres, from height in metres and weight in kilograms
  function bloodLitres(p) {
    const h = +p.heightCm / 100, w = +p.weightKg; if (!(h > 1 && h < 2.4 && w > 30 && w < 300)) return null;
    return p.sex === 'F' ? 0.3561 * h ** 3 + 0.03308 * w + 0.1833 : 0.3669 * h ** 3 + 0.03219 * w + 0.6041;
  }
  // rbc in millions per microlitre. A steady body replaces its red cells once per lifespan (about 120 days)
  const redTotal = (rbc, litres) => rbc * 1e6 * litres * 1e6;
  const redPerSecond = (rbc, litres) => redTotal(rbc, litres) / (120 * 86400);
  const words = (n) => (n >= 1e12 ? `${(n / 1e12).toFixed(1)} trillion` : n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString());
  const when = (x) => (x.d ? (OS.fmtDate ? OS.fmtDate(x.d) : x.d) : 'no date');

  /* ── scenes ── */
  const SCENES = {
    blood: { name: 'Blood', size: 'About 0.1 mm across', about: 'Red cells carry oxygen, squeezing and tumbling with each heartbeat. White cells roll along the wall looking for trouble. Platelets are the small pieces that plug leaks.',
      speed: 'The rhythm is your pulse. The flow is slowed so you can follow single cells.',
      drawn: 'White cells and platelets are drawn far more often than they occur: real blood has hundreds of red cells for every white one. Shapes, paths and speed are illustration.' },
    heart: { name: 'Heart muscle', size: 'Each cell is about 0.1 mm long', about: 'Before every beat a wave of charge passes from cell to cell. Calcium floods in, the cell shortens, then calcium is pumped back out and it relaxes. Almost all of these cells last a lifetime.', cite: 'heart',
      speed: 'One wave for each beat, at your pulse. The wave is slowed so you can see it cross.',
      drawn: 'The calcium glow, how far cells shorten and the wave’s path are illustration. A pulse sensor knows when a beat came, not what each cell did.' },
    muscle: { name: 'Working muscle', size: 'About 0.01 mm across', about: 'Inside a muscle cell, thick and thin filaments slide past each other to shorten it. The bean shapes are mitochondria, which use oxygen to make ATP, the fuel each stroke spends.',
      speed: 'It works harder as your pulse climbs above rest.',
      drawn: 'Effort is judged from pulse alone, which also rises with heat, stress and caffeine. The number of sparks is illustration, not a measure of your ATP.' },
    nerve: { name: 'Nerve cells', size: 'Cell bodies are about 0.02 mm across', about: 'Each cell adds up the signals it receives. Past a tipping point it fires, and the pulse runs down its branches to the next cells. Awake, cells fire out of step. In deep sleep they fall silent and fire together in slow waves.',
      speed: 'Slowed down. Choose awake or deep sleep.',
      drawn: 'Nothing here comes from your data. No wearable can tell Myo when a single brain cell fires.' },
    immune: { name: 'Immune cells', size: 'About 0.1 mm across', about: 'Neutrophils crawl toward the chemical trail bacteria leave, then swallow them. Lymphocytes, the round cells with a large centre, check for threats they recognise.',
      speed: 'Sped up. A real neutrophil takes minutes to crawl this far.',
      drawn: 'The bacteria are part of the scene and never mean you have an infection. A blood count samples cells passing through your blood, not cells at work in your tissues.' }
  };
  const ORDER = Object.keys(SCENES);

  let W = 0, H = 0, g = null, cv = null, raf = 0, tick = 0, T = 0, phase = 0, last = 0, P = null, fx = {}, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const rr = (a, b) => a + (b - a) * rnd();
  const beatShape = (p) => { const x = p % 1; return x < 0.12 ? x / 0.12 : Math.exp(-(x - 0.12) * 5.5); };

  function params(s) {
    const pu = pulseOf(s), p = s.profile || {}, L = { rbc: lab(s, 'rbc'), wbc: lab(s, 'wbc'), plt: lab(s, 'plt'), neut: lab(s, 'neut'), lymph: lab(s, 'lymph') };
    return { ...pu, effort: effortOf(pu.hr, pu.rest, p.age), L };
  }
  const nOf = (x, usual, n, lo, hi) => Math.round(clamp((x ? x.v / usual : 1) * n, lo, hi));

  function build(k) {
    seed = 7; fx = {}; const L = P.L, area = clamp(W / 760, 0.5, 1.15);
    if (k === 'blood') {
      const R = clamp(H * 0.062, 15, 26), one = (t, r) => ({ t, r, x: rr(0, W), y: rr(-0.82, 0.82), a: rr(0, TAU), w: rr(-1, 1), z: rr(0.72, 1.12) });
      fx.cells = Array.from({ length: Math.round(nOf(L.rbc, 4.9, 58, 26, 84) * area) }, () => one('r', R)).concat(Array.from({ length: nOf(L.plt, 260, 9, 3, 18) }, () => one('p', R * 0.3)));
      fx.white = Array.from({ length: nOf(L.wbc, 6.5, 2, 1, 5) }, (_, i) => ({ t: 'w', r: R * 1.55, x: rr(0, W), y: i % 2 ? 0.8 : -0.8, a: 0, z: 1 }));
      fx.cells.sort((a, b) => a.z - b.z);
    } else if (k === 'heart') {
      const rows = 5, h = H / rows; fx.rows = [];
      for (let r = -1; r <= rows; r++) { const row = []; let x = -rr(20, 120); while (x < W + 140) { const w = rr(120, 190) * clamp(area, 0.7, 1); row.push({ x, w, n: rr(0.38, 0.62) }); x += w; } fx.rows.push({ y: r * h, h, row }); }
    } else if (k === 'muscle') {
      fx.mito = Array.from({ length: Math.round(11 * area) }, (_, i) => ({ x: ((i + 0.5) / Math.round(11 * area)) * W + rr(-14, 14), row: i % 2, r: rr(17, 25), a: rr(-0.25, 0.25), p: rr(0, 1) })); fx.atp = []; fx.work = 0;
    } else if (k === 'nerve') {
      const n = W < 520 ? 7 : 11; fx.n = [];
      for (let i = 0; i < n; i++) { let b = null; for (let t = 0; t < 30; t++) { const c = { x: rr(0.07, 0.93) * W, y: rr(0.13, 0.87) * H }, d = Math.min(9999, ...fx.n.map((o) => Math.hypot(o.x - c.x, o.y - c.y))); if (!b || d > b.d) b = { ...c, d }; } fx.n.push({ x: b.x, y: b.y, r: rr(11, 16), v: rr(0, 0.9), glow: 0, rate: rr(0.25, 0.6), rays: Array.from({ length: 6 }, (_, j) => [(j / 6) * TAU + rr(-0.35, 0.35), rr(24, 46), rr(-0.5, 0.5)]) }); }
      fx.e = []; fx.n.forEach((a, i) => fx.n.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 2).forEach(([j, d]) => fx.e.push({ i, j, d, bx: rr(-0.22, 0.22), run: [] })));
    } else {
      const c = (t, r) => ({ t, r, x: rr(0.08, 0.92) * W, y: rr(0.12, 0.88) * H, a: rr(0, TAU), s: rr(0, 9), eat: 0 });
      fx.im = Array.from({ length: nOf(L.neut, 3.8, 4, 2, 8) }, () => c('n', 24)).concat(Array.from({ length: nOf(L.lymph, 2, 3, 1, 6) }, () => c('l', 16)));
      fx.bug = Array.from({ length: 9 }, () => c('b', 6)); fx.rbc = Array.from({ length: 5 }, () => c('r', 15));
      fx.fib = Array.from({ length: 13 }, () => [rr(-0.1, 1) * W, rr(0, 1) * H, rr(0.2, 0.5) * W, rr(-60, 60), rr(-50, 50)]);
    }
  }

  const ball = (x, y, r, a, b) => { const G = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; };
  function backdrop(a, b) { const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, a); G.addColorStop(0.5, b); G.addColorStop(1, a); g.fillStyle = G; g.fillRect(0, 0, W, H); }
  function redCell(x, y, r, a, tilt, alpha) {
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = alpha; const sq = mix(0.34, 1, Math.abs(tilt));
    g.scale(1, sq); g.beginPath(); g.arc(0, 0, r, 0, TAU); ball(0, 0, r, '#ff8576', '#a81528'); g.fill();
    g.beginPath(); g.arc(0, 0, r * 0.5, 0, TAU); const G = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.55); G.addColorStop(0, 'rgba(112,8,24,.62)'); G.addColorStop(1, 'rgba(112,8,24,0)'); g.fillStyle = G; g.fill(); g.restore();
  }
  function whiteCell(x, y, r, t, kind, a) {
    g.save(); g.translate(x, y); g.beginPath();
    for (let i = 0; i <= 28; i++) { const q = (i / 28) * TAU, lead = kind === 'n' ? 1 + 0.26 * Math.max(0, Math.cos(q - a)) : 1, k = r * lead * (1 + 0.05 * Math.sin(q * 5 + t * 2) + 0.04 * Math.sin(q * 3 - t * 1.4)); const px = Math.cos(q) * k, py = Math.sin(q) * k; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.closePath(); ball(0, 0, r * 1.25, 'rgba(236,250,255,.95)', 'rgba(104,176,204,.62)'); g.fill(); g.strokeStyle = 'rgba(214,246,255,.8)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(86,70,176,.8)';
    if (kind === 'l') { g.beginPath(); g.arc(0, 0, r * 0.7, 0, TAU); g.fill(); } else [[-0.32, -0.22], [0.06, 0.16], [0.36, -0.2]].forEach(([u, v]) => { g.beginPath(); g.arc(u * r, v * r, r * 0.27, 0, TAU); g.fill(); });
    g.restore();
  }

  const DRAW = {
    blood(dt) {
      const b = beatShape(phase), v = (34 + 128 * b) * (1 + P.effort * 0.9), wall = H * 0.085, half = H / 2 - wall - 8;
      backdrop('#22060f', '#4c0d1a');
      for (const c of fx.white) { c.x += dt * v * 0.13; c.a += dt * v * 0.006; if (c.x > W + 60) { c.x = -60; } }
      const edge = (top) => { g.beginPath(); g.moveTo(0, top ? 0 : H); for (let x = 0; x <= W + 20; x += 20) { const y = wall + Math.sin(x / 74) * 3 + b * 3; g.lineTo(x, top ? wall * 2 - y : H - (wall * 2 - y)); } g.lineTo(W, top ? 0 : H); g.closePath(); g.fillStyle = '#8d3a4a'; g.fill(); g.strokeStyle = '#d98a93'; g.lineWidth = 2; g.stroke(); for (let x = 40; x < W; x += 118) { g.beginPath(); g.ellipse(x, top ? wall * 0.52 : H - wall * 0.52, 20, 5, 0, 0, TAU); g.fillStyle = 'rgba(72,20,50,.75)'; g.fill(); } };
      for (const c of fx.cells) {
        const prof = 1 - 0.62 * c.y * c.y; c.x += dt * v * prof * c.z; c.a += dt * c.w * (0.35 + b); if (c.x > W + 40) { c.x = -40; c.y = rr(-0.82, 0.82); }
        const y = H / 2 + c.y * half + Math.sin(T * 1.3 + c.w * 9) * 2.5;
        if (c.t === 'r') redCell(c.x, y, c.r * c.z, c.a, Math.sin(T * 0.8 * c.w + c.a), 0.55 + 0.42 * c.z - 0.05); else { g.beginPath(); g.ellipse(c.x, y, c.r * 1.25, c.r * 0.85, c.a, 0, TAU); ball(c.x, y, c.r * 1.3, '#ffe9b8', '#d59a4a'); g.fill(); }
      }
      edge(true); edge(false);
      for (const c of fx.white) whiteCell(c.x, H / 2 + c.y * (half - c.r * 0.55), c.r, T, 'w', c.a);
    },
    heart() {
      backdrop('#1a0714', '#2b0b1a'); const p = phase % 1, front = p * 1.9;
      fx.rows.forEach((R, ri) => R.row.forEach((c) => {
        const d = front - (c.x + c.w / 2) / W * 0.75 - ri * 0.03, ca = d < 0 ? 0 : d < 0.13 ? d / 0.13 : Math.exp(-(d - 0.13) * 3.6), sh = 0.11 * ca, x = c.x + c.w * sh / 2, w = c.w * (1 - sh), h = R.h * (0.82 + sh * 0.7), y = R.y + (R.h - h) / 2;
        const G = g.createLinearGradient(x, y, x, y + h), m = (a, b) => Math.round(mix(a, b, ca)); G.addColorStop(0, `rgb(${m(122, 255)},${m(34, 176)},${m(54, 96)})`); G.addColorStop(1, `rgb(${m(82, 214)},${m(18, 84)},${m(40, 62)})`);
        g.beginPath(); if (g.roundRect) g.roundRect(x + 2, y, Math.max(4, w - 4), h, 13); else g.rect(x + 2, y, w - 4, h); g.fillStyle = G; g.fill();
        g.save(); g.clip(); g.strokeStyle = `rgba(255,220,205,${0.1 + ca * 0.16})`; g.lineWidth = 2; g.beginPath(); const step = 9 * (1 - sh * 1.6); for (let q = x + 8; q < x + w - 4; q += step) { g.moveTo(q, y); g.lineTo(q, y + h); } g.stroke(); g.restore();
        g.beginPath(); g.ellipse(x + w * c.n, y + h / 2, 15, 8, 0, 0, TAU); g.fillStyle = 'rgba(70,26,92,.85)'; g.fill();
        g.fillStyle = 'rgba(255,214,190,.75)'; g.fillRect(x + w - 3, y + h * 0.12, 3, h * 0.76);
      }));
    },
    muscle(dt) {
      backdrop('#0c1230', '#131a44'); const e = P.effort; fx.work += dt * (0.22 + e * 1.5);
      const con = (0.5 - 0.5 * Math.cos(fx.work * TAU)) * (0.28 + 0.72 * e), sarc = mix(150, 112, con), rows = 4, band = H * 0.62, y0 = (H - band) / 2, rh = band / rows, mid = W / 2;
      for (let r = 0; r < rows; r++) {
        const cy = y0 + rh * (r + 0.5); g.fillStyle = 'rgba(255,120,130,.07)'; g.fillRect(0, cy - rh * 0.44, W, rh * 0.88);
        for (let i = -Math.ceil(mid / sarc) - 1; i <= Math.ceil(mid / sarc) + 1; i++) {
          const z = mid + i * sarc; g.fillStyle = '#ffd9a0'; g.fillRect(z - 2, cy - rh * 0.42, 4, rh * 0.84);
          for (let f = -1; f <= 1; f++) {
            const fy = cy + f * rh * 0.27; g.strokeStyle = '#5fd6ee'; g.lineWidth = 2; g.beginPath(); g.moveTo(z, fy - 5); g.lineTo(z + 54, fy - 5); g.moveTo(z + sarc, fy + 5); g.lineTo(z + sarc - 54, fy + 5); g.stroke();
            g.strokeStyle = '#ff6f7d'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(z + sarc / 2 - 40, fy); g.lineTo(z + sarc / 2 + 40, fy); g.stroke(); g.lineCap = 'butt';
          }
        }
      }
      fx.mito.forEach((m) => {
        const y = m.row ? H - y0 * 0.48 : y0 * 0.48, glow = 0.35 + 0.65 * e; g.save(); g.translate(m.x, y); g.rotate(m.a); g.shadowColor = '#ffb14a'; g.shadowBlur = 6 + 20 * glow; g.beginPath(); g.ellipse(0, 0, m.r * 1.6, m.r * 0.72, 0, 0, TAU); ball(0, 0, m.r * 1.7, '#ffcf83', '#a9521d'); g.fill(); g.shadowBlur = 0;
        g.strokeStyle = 'rgba(92,36,10,.75)'; g.lineWidth = 2; g.beginPath(); for (let q = -m.r * 1.2; q <= m.r * 1.2; q += 3) { const v = Math.sin(q * 0.62) * m.r * 0.4; if (q === -m.r * 1.2) g.moveTo(q, v); else g.lineTo(q, v); } g.stroke(); g.restore();
        m.p += dt * (0.35 + e * 3.4); while (m.p > 1) { m.p -= 1; if (fx.atp.length < 160) fx.atp.push({ x: m.x + rr(-14, 14), y, to: H / 2 + rr(-band / 2, band / 2) * 0.9, t: 0, dx: rr(-46, 46) }); }
      });
      fx.atp = fx.atp.filter((a) => (a.t += dt * 0.75) < 1); fx.atp.forEach((a) => { g.beginPath(); g.arc(a.x + a.dx * a.t, mix(a.y, a.to, a.t), 3.1, 0, TAU); g.fillStyle = `rgba(255,240,150,${1 - a.t * 0.8})`; g.fill(); });
    },
    nerve(dt) {
      backdrop('#04101f', '#071c33'); const wave = C.sleep ? Math.max(0, Math.sin(T * TAU / 2.2)) ** 3 : 0;
      const curve = (e, t) => { const a = fx.n[e.i], b = fx.n[e.j], mx = (a.x + b.x) / 2 + (b.y - a.y) * e.bx, my = (a.y + b.y) / 2 - (b.x - a.x) * e.bx, u = 1 - t; return [u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y, mx, my]; };
      fx.e.forEach((e) => { const a = fx.n[e.i], b = fx.n[e.j], c = curve(e, 0); g.strokeStyle = 'rgba(88,190,214,.42)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c[2], c[3], b.x, b.y); g.stroke(); });
      fx.n.forEach((n, i) => {
        n.v += dt * (C.sleep ? wave * 2.6 : n.rate); n.glow = Math.max(0, n.glow - dt * 2.6);
        if (n.v >= 1) { n.v = C.sleep ? -0.15 : rr(0, 0.2); n.glow = 1; fx.e.forEach((e) => { if (e.i === i) e.run.push(0); }); }
        g.strokeStyle = `rgba(${Math.round(mix(110, 255, n.glow))},${Math.round(mix(205, 240, n.glow))},222,.8)`; n.rays.forEach(([a, l, k]) => { g.lineWidth = 3; g.beginPath(); g.moveTo(n.x, n.y); const x = n.x + Math.cos(a) * l, y = n.y + Math.sin(a) * l; g.quadraticCurveTo(n.x + Math.cos(a + k) * l * 0.6, n.y + Math.sin(a + k) * l * 0.6, x, y); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 0.6) * l * 0.4, y + Math.sin(a + 0.6) * l * 0.4); g.moveTo(x, y); g.lineTo(x + Math.cos(a - 0.5) * l * 0.45, y + Math.sin(a - 0.5) * l * 0.45); g.stroke(); });
        g.save(); g.shadowColor = '#8ff6ff'; g.shadowBlur = 8 + 34 * n.glow; g.beginPath(); g.arc(n.x, n.y, n.r * (1 + n.glow * 0.12), 0, TAU); ball(n.x, n.y, n.r, n.glow > 0.35 ? '#ffffff' : '#a5f2ee', n.glow > 0.35 ? '#5fe9e0' : '#1d7f93'); g.fill(); g.restore(); g.beginPath(); g.arc(n.x, n.y, n.r * 0.36, 0, TAU); g.fillStyle = 'rgba(10,46,82,.7)'; g.fill();
      });
      fx.e.forEach((e) => { e.run = e.run.map((t) => t + dt * 170 / Math.max(80, e.d)).filter((t) => { if (t < 1) return true; if (!C.sleep) fx.n[e.j].v += 0.16; return false; }); e.run.forEach((t) => { const [x, y] = curve(e, t); g.save(); g.shadowColor = '#fff2a8'; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, 4.2, 0, TAU); g.fillStyle = '#fff7cf'; g.fill(); g.restore(); }); });
    },
    immune(dt) {
      backdrop('#0e1428', '#1a2140'); g.strokeStyle = 'rgba(190,176,220,.15)'; g.lineWidth = 5; fx.fib.forEach(([x, y, l, a, b]) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + a, x + l * 0.7, y + b, x + l, y + a * 0.4); g.stroke(); });
      fx.rbc.forEach((c) => redCell(c.x, c.y, c.r, c.a, 0.8, 0.5));
      fx.bug.forEach((b) => { b.a += dt * Math.sin(T * 1.7 + b.s) * 2; b.x = clamp(b.x + Math.cos(b.a) * dt * 9, 12, W - 12); b.y = clamp(b.y + Math.sin(b.a) * dt * 9, 12, H - 12); b.eat = Math.max(0, b.eat - dt); if (b.eat) return; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.strokeStyle = '#9be15d'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-15, 5 * Math.sin(T * 9 + b.s), -21, 0); g.stroke(); g.restore(); });
      fx.im.forEach((c) => {
        let aim = c.a + Math.sin(T * 0.5 + c.s) * 0.7, v = 11;
        if (c.t === 'n') { const near = fx.bug.filter((b) => !b.eat).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (near) { aim = Math.atan2(near.y - c.y, near.x - c.x); v = 24; if (Math.hypot(near.x - c.x, near.y - c.y) < c.r * 0.9) { near.eat = 7; near.x = rr(0.06, 0.94) * W; near.y = rnd() < 0.5 ? 14 : H - 14; } } }
        c.a += Math.atan2(Math.sin(aim - c.a), Math.cos(aim - c.a)) * Math.min(1, dt * 1.5); c.x += Math.cos(c.a) * v * dt; c.y += Math.sin(c.a) * v * dt; if (c.x < c.r || c.x > W - c.r || c.y < c.r || c.y > H - c.r) { c.x = clamp(c.x, c.r, W - c.r); c.y = clamp(c.y, c.r, H - c.r); c.a += Math.PI * 0.6; }
        fx.im.forEach((o) => { if (o === c) return; const d = Math.hypot(c.x - o.x, c.y - o.y), m = (c.r + o.r) * 1.05; if (d > 0 && d < m) { c.x += ((c.x - o.x) / d) * (m - d) * 0.3; c.y += ((c.y - o.y) / d) * (m - d) * 0.3; } });
        whiteCell(c.x, c.y, c.r, T + c.s, c.t, c.a);
      });
    }
  };

  function size() {
    const b = cv.getBoundingClientRect(), r = Math.min(2, window.devicePixelRatio || 1); W = Math.max(280, b.width); H = Math.max(200, b.height);
    cv.width = Math.round(W * r); cv.height = Math.round(H * r); g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); build(C.scene);
  }
  function paintOnce(dt) { T += dt; phase += dt * P.hr / 60; DRAW[C.scene](dt); }
  function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; paintOnce(dt); }
  const setText = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== t) e.textContent = t; };
  function refresh() {
    P = params(OS.state); setText('cel-hr', String(Math.round(P.hr))); setText('cel-src', P.src); setText('cel-eff', `${Math.round(P.effort * 100)}%`);
    const b = document.getElementById('cel-kind'); if (b) { b.textContent = KIND[P.kind]; b.dataset.k = P.kind; }
  }
  const KIND = { live: 'Live', rest: 'Your resting pulse', try: 'Trying a pulse', none: 'Example pulse' };

  function watchTab(s) {
    const p = P = params(s), S = SCENES[C.scene], L = p.L, on = playing();
    const cells = { blood: [['Red cells', L.rbc, 'million per µL'], ['White cells', L.wbc, 'thousand per µL'], ['Platelets', L.plt, 'thousand per µL']], immune: [['Neutrophils', L.neut, 'thousand per µL'], ['Lymphocytes', L.lymph, 'thousand per µL']] }[C.scene] || [];
    const usesPulse = ['blood', 'heart', 'muscle'].includes(C.scene);
    const facts = (usesPulse ? [`<div><dt>Pulse</dt><dd><b class="num" id="cel-hr">${Math.round(p.hr)}</b> bpm <span class="cel-kind" id="cel-kind" data-k="${p.kind}">${KIND[p.kind]}</span><small>From <span id="cel-src">${esc(p.src)}</span></small></dd></div>`] : [])
      .concat(C.scene === 'muscle' ? [`<div><dt>Effort in this scene</dt><dd><b class="num" id="cel-eff">${Math.round(p.effort * 100)}%</b><small>Of the way from your resting pulse to an estimated highest pulse</small></dd></div>`] : [])
      .concat(cells.map(([n, x, u]) => `<div><dt>${n}</dt><dd>${x ? `<b class="num">${esc(String(x.v))}</b> ${u}<small>${s.sample ? 'Sample data' : 'Your blood count'}, ${esc(when(x))}</small>` : `Typical number drawn<small>No result in your record</small>`}</dd></div>`));
    const st = OS.strap, canStrap = usesPulse && st && st.ok;
    return `<div class="seg cel-scenes" role="tablist" aria-label="Cells to watch">${ORDER.map((k) => `<button role="tab" aria-selected="${C.scene === k}" data-act="cel-scene" data-k="${k}">${SCENES[k].name}</button>`).join('')}</div>
      <section class="card cel-main"><div class="cel-stage"><canvas id="cel-cv" role="img" aria-label="Animated drawing: ${esc(S.name)}. ${esc(S.about)}"></canvas>
          <span class="cel-tag">Animation, not a view inside you</span>
          <button class="btn sm cel-play" data-act="cel-play" aria-pressed="${on}">${on ? 'Pause' : 'Play'}</button></div>
        <div class="cel-under"><div><h2>${esc(S.name)}</h2><p>${esc(S.about)}${S.cite ? cite(S.cite) : ''}</p><p class="small muted">${esc(S.size)}. ${esc(S.speed)}</p>
            ${C.scene === 'nerve' ? `<div class="row"><button class="btn ${C.sleep ? 'ghost' : ''} sm" data-act="cel-sleep" data-v="0" aria-pressed="${!C.sleep}">Awake</button><button class="btn ${C.sleep ? '' : 'ghost'} sm" data-act="cel-sleep" data-v="1" aria-pressed="${C.sleep}">Deep sleep</button></div>` : ''}
            ${usesPulse && p.kind !== 'live' ? `<div class="cel-try"><label for="cel-pulse">Try another pulse</label><input id="cel-pulse" type="range" min="40" max="190" step="1" value="${Math.round(p.hr)}">${C.pulse ? '<button class="btn ghost sm" data-act="cel-reset">Back to my pulse</button>' : ''}</div>` : ''}
            ${canStrap ? `<div class="row">${st.on ? `<button class="btn ghost sm" data-act="cel-strap-off">Disconnect ${esc(st.name)}</button>` : `<button class="btn sm" data-act="cel-strap" ${st.state === 'connecting' ? 'disabled' : ''}>${icon('wearable', 15)} ${st.state === 'connecting' ? 'Connecting…' : 'Use my live pulse'}</button>`}</div>` : ''}
            ${usesPulse && st && !st.ok ? '<p class="fine">For a live pulse, open Myo in Chrome or Edge on a computer or Android phone and connect a chest strap.</p>' : ''}</div>
          <div>${facts.length ? `<dl class="cel-facts">${facts.join('')}</dl>` : '<p class="small">This scene runs on its own. Nothing in it comes from your data.</p>'}
            ${cells.some(([, x]) => !x) && has('record') ? '<a class="btn ghost sm" href="#record">Add a blood count</a>' : ''}</div></div>
        <p class="fine"><b>What’s only drawn:</b> ${esc(S.drawn)}</p></section>`;
  }

  /* ── whole body ── */
  const TURN = 330e9 / 86400;
  function bodyNums(s) {
    const p = s.profile || {}, set = !p.unset, lit = set ? bloodLitres(p) : null, rbc = lab(s, 'rbc'), wbc = lab(s, 'wbc');
    return { lit, rbc, wbc, per: lit && rbc ? redPerSecond(rbc.v, lit) : null, total: lit && rbc ? redTotal(rbc.v, lit) : null, white: lit && wbc ? wbc.v * 1e3 * lit * 1e6 : null };
  }
  function bodyTab(s) {
    const B = bodyNums(s), need = [!B.lit && ['your height and weight', 'profile'], !B.rbc && ['a red cell count', 'record']].filter(Boolean);
    return `<section class="card"><div class="card-h"><h2>Since you opened this page</h2><span class="muted small"><span id="cel-sec">0</span> seconds</span></div>
        <div class="cel-count"><div><b class="num" id="cel-all">0</b><span>cells replaced in an average adult body${cite('turn')}</span></div>
          ${B.per ? `<div><b class="num" id="cel-red">0</b><span>red cells made, worked out for ${s.sample ? 'the sample member' : 'you'}</span></div>` : ''}</div>
        <p class="fine">These count up from averages. They aren’t readings, and nothing in your body is being counted.</p></section>
      <section class="card"><div class="card-h"><h2>${s.sample ? 'The sample member’s blood' : 'Your blood'}</h2>${pill('muted', 'Estimate')}</div>
        ${B.lit || B.rbc ? `<dl class="cel-facts wide">
          ${B.lit ? `<div><dt>Blood volume</dt><dd><b class="num">${B.lit.toFixed(1)}</b> litres<small>From height, weight and sex${cite('vol')}</small></dd></div>` : ''}
          ${B.total ? `<div><dt>Red cells in it</dt><dd><b class="num">${words(B.total)}</b><small>Red cell count of ${B.rbc.v}, ${esc(when(B.rbc))}, times blood volume</small></dd></div><div><dt>Red cells made</dt><dd><b class="num">${words(B.per)}</b> a second<small>If each lasts about 120 days${cite('life')}</small></dd></div>` : ''}
          ${B.white ? `<div><dt>White cells in it</dt><dd><b class="num">${words(B.white)}</b><small>Most of the body’s white cells are in tissues, not blood</small></dd></div>` : ''}</dl>` : ''}
        ${need.length ? `<p class="small">Add ${need.map((x) => x[0]).join(' and ')} to work out your own numbers.</p><div class="row">${need.filter((x) => has(x[1])).map((x) => `<a class="btn ghost sm" href="#${x[1]}">${x[1] === 'profile' ? 'Open your profile' : 'Add a blood count'}</a>`).join('')}</div>` : ''}
        <p class="fine">Assumes a steady body. Bleeding, a blood donation, altitude, pregnancy, training and some conditions change how fast red cells are made.</p></section>
      <section class="card"><div class="card-h"><h2>The whole body</h2></div><p class="small">An adult body holds about 36 trillion cells in a reference man and 28 trillion in a reference woman.${cite('count')} About 330 billion are replaced each day, close to 4 million a second, and most of those are blood cells.${cite('turn')} Heart muscle is the opposite: fewer than 1 in 100 of its cells are replaced in a year.${cite('heart')}</p></section>`;
  }

  /* ── microscope: a real camera, processed here, never saved ── */
  const M = { stream: null, video: null, id: '', cams: [], view: 'contrast', zoom: 1, busy: false, err: '', prev: null, heat: null, token: 0, frozen: false, small: null };
  function stopCam() { M.token++; if (M.stream) M.stream.getTracks().forEach((t) => t.stop()); if (M.video) M.video.srcObject = null; M.stream = null; M.video = null; M.prev = null; M.heat = null; M.busy = false; M.frozen = false; }
  async function startCam(id) {
    stopCam(); const tk = M.token; M.err = ''; M.id = id || ''; M.busy = true; OS.render();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser can’t open a camera.');
      const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(id ? { deviceId: { exact: id } } : { facingMode: 'environment' }), width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (tk !== M.token || OS.current !== 'cells' || C.tab !== 'scope') { st.getTracks().forEach((t) => t.stop()); return; }
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = st; M.stream = st; M.video = v; st.getVideoTracks()[0].addEventListener('ended', () => { if (M.stream === st) { stopCam(); M.err = 'The camera was disconnected.'; if (OS.current === 'cells') OS.render(); } });
      await v.play(); if (tk !== M.token) return;
      M.cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); const set = st.getVideoTracks()[0].getSettings(); M.id = set.deviceId || M.id; M.busy = false; if (OS.current === 'cells') OS.render();
    } catch (e) {
      if (tk !== M.token) return; stopCam(); const n = e && e.name;
      M.err = n === 'NotAllowedError' ? 'Camera access was declined. Allow it in your browser’s site settings, then try again.' : n === 'NotFoundError' || n === 'OverconstrainedError' ? 'No camera found. Plug in the microscope, then try again.' : n === 'NotReadableError' ? 'Another app is using that camera. Close it, then try again.' : (e && e.message) || 'The camera didn’t start.';
      if (OS.current === 'cells') OS.render();
    }
  }
  // green light is absorbed by haemoglobin, so stretching the green channel makes blood stand out dark
  function enhance(d, n) { const h = new Uint32Array(256); for (let i = 1; i < d.length; i += 4) h[d[i]]++; const cut = n * 0.01; let lo = 0, hi = 255, c = 0; while (lo < 254 && (c += h[lo]) < cut) lo++; c = 0; while (hi > lo + 1 && (c += h[hi]) < cut) hi--; const k = 255 / (hi - lo); for (let i = 0; i < d.length; i += 4) { const v = clamp((d[i + 1] - lo) * k, 0, 255); d[i] = d[i + 1] = d[i + 2] = v; } }
  function movement(d, st) { const n = d.length / 4; if (!st.prev || st.prev.length !== n) { st.prev = new Float32Array(n); st.heat = new Float32Array(n); for (let i = 0; i < n; i++) st.prev[i] = d[i * 4 + 1]; } for (let i = 0; i < n; i++) { const v = d[i * 4 + 1], q = Math.abs(v - st.prev[i]); st.prev[i] = v; st.heat[i] = st.heat[i] * 0.86 + (q > 7 ? q : 0) * 0.5; const e = clamp(st.heat[i] / 26, 0, 1), b = v * 0.55; d[i * 4] = b * (1 - e) + 62 * e; d[i * 4 + 1] = b * (1 - e) + 232 * e; d[i * 4 + 2] = b * (1 - e) + 220 * e; } }
  function scopeLoop() {
    raf = requestAnimationFrame(scopeLoop); const v = M.video, c = document.getElementById('cel-scope'); if (!v || !c || M.frozen || v.readyState < 2 || !v.videoWidth) return;
    const w = 640, h = Math.round(w * v.videoHeight / v.videoWidth); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; M.prev = null; }
    const x = c.getContext('2d', { willReadFrequently: true }), sw = v.videoWidth / M.zoom, sh = v.videoHeight / M.zoom; x.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, w, h);
    if (M.view === 'plain') return; const im = x.getImageData(0, 0, w, h); if (M.view === 'contrast') enhance(im.data, w * h); else movement(im.data, M); x.putImageData(im, 0, 0);
  }
  function scopeTab() {
    const on = !!M.stream && !M.busy, V = [['plain', 'As seen'], ['contrast', 'Blood contrast'], ['move', 'Movement']];
    return `<section class="card"><div class="card-h"><h2>See real cells moving</h2>${on ? pill('good', 'Camera on') : ''}</div>
        <p>This is the one place at home where you can watch your own blood flow live. The skin beside a fingernail is thin, and its smallest vessels lie flat near the surface. Under a microscope of about 200× you see dark loops with red cells moving through them, single file or close to it.</p>
        ${M.err ? `<p class="banner" role="alert">${esc(M.err)}</p>` : ''}
        ${on ? `<div class="cel-stage scope"><canvas id="cel-scope" role="img" aria-label="Live picture from your camera"></canvas></div>
          <div class="cel-ctl"><div class="seg sm" role="group" aria-label="Picture">${V.map(([k, l]) => `<button aria-pressed="${M.view === k}" aria-selected="${M.view === k}" data-act="cel-view" data-k="${k}">${l}</button>`).join('')}</div>
            <label>Zoom <input id="cel-zoom" type="range" min="1" max="6" step="0.1" value="${M.zoom}"></label>
            ${M.cams.length > 1 ? `<label>Camera <select id="cel-cam">${M.cams.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === M.id ? 'selected' : ''}>${esc(d.label || `Camera ${i + 1}`)}</option>`).join('')}</select></label>` : ''}
            <button class="btn ghost sm" data-act="cel-freeze" aria-pressed="${M.frozen}">${M.frozen ? 'Resume' : 'Freeze'}</button><button class="btn ghost sm" data-act="cel-cam-off">Turn camera off</button></div>
          <p class="fine">${{ plain: 'The picture as the camera sends it.', contrast: 'Blood absorbs green light, so Myo shows the green part of the picture with the contrast stretched. Vessels look dark.', move: 'Teal marks what changed between frames. A shaking finger lights up everything, so rest your hand.' }[M.view]}</p>`
        : `<div class="row"><button class="btn" data-act="cel-cam" ${M.busy ? 'disabled' : ''}>${M.busy ? 'Starting…' : 'Open a camera'}</button></div>`}
        <p class="fine">The picture is processed on this device. Myo doesn’t record, save or send it, and the camera turns off when you leave this page.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>How to get a clear view</h2></div><ol class="cel-steps"><li>Use a USB microscope that works as a webcam. An ordinary phone or laptop camera can’t magnify enough to show capillaries.</li><li>Warm your hands. Cold closes these vessels down.</li><li>Put a drop of clear oil, such as baby oil, on the skin just behind the nail of your ring finger. It stops glare. Skip this on broken skin.</li><li>Rest the finger on the table, touch the microscope to the oil lightly, and focus slowly. Pressing hard stops the flow.</li></ol></section>
        <section class="card"><div class="card-h"><h2>What you can and can’t see</h2></div><ul class="nr-list"><li><b>You can see</b> vessel loops, moving columns of red cells and the gaps between them.</li><li><b>You may not see</b> each cell clearly. That depends on the lens, the focus and how still you are. Capillaries are harder to see in darker skin.</li><li><b>For scale:</b> red cells here moved at about 0.9 mm a second at rest in 14 healthy volunteers.${cite('cap')}</li><li><b>Myo doesn’t assess the picture.</b> Loop shapes vary between healthy people. Clinicians use trained readers and calibrated microscopes for this.</li></ul></section></div>`;
  }

  /* ── what's real ── */
  function realTab() {
    const R = [['Blood', 'Pulse. Red cell, white cell and platelet counts from your last blood test.', 'Red cells made each second, from your count, blood volume and a 120-day lifespan.', 'Every cell’s shape, position and speed.'],
      ['Heart muscle', 'When each beat comes, from a strap, or your average resting pulse.', 'Nothing.', 'The calcium wave and how far each cell shortens.'],
      ['Working muscle', 'Pulse.', 'Effort, from your pulse between rest and an age-based estimate of your highest.', 'Filaments, mitochondria and ATP.'],
      ['Nerve cells', 'Nothing.', 'Nothing.', 'All of it.'], ['Immune cells', 'Neutrophil and lymphocyte counts from your last blood test.', 'Nothing.', 'The bacteria, the chase and every cell’s path.'],
      ['Microscope', 'The live picture itself.', 'Contrast and movement, from that picture.', 'Nothing.']];
    return `<section class="card"><div class="card-h"><h2>What’s measured and what’s drawn</h2></div><p class="small">Nothing you can wear or buy can follow single cells inside a living body. So Myo takes the few signals it really has, works out what it fairly can, and draws the rest from biology.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">What is measured, worked out and drawn in each scene</caption><thead><tr><th scope="col">Scene</th><th scope="col">Measured</th><th scope="col">Worked out</th><th scope="col">Drawn</th></tr></thead><tbody>${R.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x) => `<td class="small">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>How cells are watched for real</h2></div><ul class="nr-list"><li><b>A blood test</b> counts millions of cells at one moment, outside the body.</li><li><b>Capillary microscopes</b> film blood moving in the skin, as on the Microscope tab.</li><li><b>Research microscopes</b> follow single living cells, mostly in animals, in tissue samples or during surgery.</li><li><b>Scans such as MRI and PET</b> show whole regions. Each dot in the picture covers a great many cells.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}<span class="sr"> (opens a new tab)</span></a> <span class="muted small">· ${esc(d)}</span></li>`).join('')}</ol>
        <p class="fine">Education, not medical advice. This page doesn’t diagnose anything, and it saves nothing on your device.</p></section>`;
  }

  OS.register('cells', {
    title: 'Living cells', icon: 'cells',
    render(s) {
      return `${OS.ui.head('Body · Cells', 'Living cells', 'Your cells at work, moving with your own pulse and blood count.', has('learn') ? '<a class="btn ghost" href="#learn">Learn biology</a>' : '')}
        <div class="cel"><div class="banner"><strong>A model, not a camera inside you.</strong> No wearable can watch single cells in a living body. These scenes are drawn from biology and run on the readings you have. To see your own blood moving for real, use the Microscope tab.</div>
          <div class="seg kt-tabs" role="tablist" aria-label="Living cells">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${C.tab === k}" data-act="cel-tab" data-t="${k}">${l}</button>`).join('')}</div>
          ${{ watch: watchTab, body: bodyTab, scope: scopeTab, real: realTab }[C.tab](s)}</div>`;
    },
    mount(root) {
      cancelAnimationFrame(raf); clearInterval(tick); if (!C.opened) C.opened = Date.now(); const off = []; let ro = null, seen = true, io = null;
      const run = () => { cancelAnimationFrame(raf); if (document.hidden || !seen) return; if (C.tab === 'watch' && playing()) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (C.tab === 'scope' && M.stream) raf = requestAnimationFrame(scopeLoop); };
      if (C.tab === 'watch') {
        cv = root.querySelector('#cel-cv'); size(); for (let i = 0; i < 40; i++) paintOnce(0.05);
        ro = new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (Math.abs(b.width - W) > 2 || Math.abs(b.height - H) > 2) { size(); paintOnce(0); } }); ro.observe(cv);
        io = new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v !== seen) { seen = v; run(); } }); io.observe(cv);
        const r = root.querySelector('#cel-pulse'); if (r) { r.addEventListener('input', () => { C.pulse = +r.value; refresh(); }); r.addEventListener('change', () => { OS.render(); const n = document.getElementById('cel-pulse'); if (n) n.focus(); }); }
        tick = setInterval(refresh, 1000);
        if (OS.strap) { let was = OS.strap.on; off.push(OS.strap.onChange(() => { if (OS.strap.on !== was) { was = OS.strap.on; if (OS.current === 'cells') setTimeout(() => OS.render(), 0); } else refresh(); })); }
      } else if (C.tab === 'body') {
        const B = bodyNums(OS.state), up = () => { const t = Math.max(0, (Date.now() - C.opened) / 1000); setText('cel-sec', Math.floor(t).toLocaleString()); setText('cel-all', Math.round(TURN * t).toLocaleString()); if (B.per) setText('cel-red', Math.round(B.per * t).toLocaleString()); };
        up(); tick = setInterval(up, playing() ? 100 : 5000);
      } else if (C.tab === 'scope') {
        const z = root.querySelector('#cel-zoom'), c = root.querySelector('#cel-cam'); if (z) z.addEventListener('input', () => { M.zoom = +z.value; M.prev = null; }); if (c) c.addEventListener('change', () => startCam(c.value));
      }
      const vis = () => run(); document.addEventListener('visibilitychange', vis); run();
      return () => { cancelAnimationFrame(raf); clearInterval(tick); document.removeEventListener('visibilitychange', vis); off.forEach((f) => f()); if (ro) ro.disconnect(); if (io) io.disconnect(); if (location.hash.slice(1) !== 'cells') stopCam(); };
    }
  });
  OS.on('route', (n) => { if (n === 'cells') { if (!C.opened) C.opened = Date.now(); } else { C.opened = 0; C.pulse = null; if (M.stream || M.busy) stopCam(); } });
  OS.act('cel-tab', (el) => { C.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'watch'; if (C.tab !== 'scope') stopCam(); if (!C.opened) C.opened = Date.now(); OS.render(); });
  OS.act('cel-scene', (el) => { if (SCENES[el.dataset.k]) C.scene = el.dataset.k; OS.render(); });
  OS.act('cel-play', () => { C.play = !playing(); OS.render(); const b = document.querySelector('[data-act="cel-play"]'); if (b) b.focus(); });
  OS.act('cel-sleep', (el) => { C.sleep = el.dataset.v === '1'; OS.render(); });
  OS.act('cel-reset', () => { C.pulse = null; OS.render(); });
  OS.act('cel-strap', () => { const p = OS.strap.connect(); OS.render(); p.then((n) => OS.toast(`${n} connected: the scene now runs at your pulse`)).catch((e) => OS.toast(e.message)).finally(() => { if (OS.current === 'cells') OS.render(); }); });
  OS.act('cel-strap-off', () => { OS.strap.disconnect(); OS.render(); });
  OS.act('cel-cam', () => startCam(''));
  OS.act('cel-cam-off', () => { stopCam(); OS.render(); });
  OS.act('cel-view', (el) => { M.view = el.dataset.k; M.prev = null; OS.render(); });
  OS.act('cel-freeze', () => { M.frozen = !M.frozen; const b = document.querySelector('[data-act="cel-freeze"]'); if (b) { b.textContent = M.frozen ? 'Resume' : 'Freeze'; b.setAttribute('aria-pressed', String(M.frozen)); } });

  OS.cells = { SCENES, SRC, TURN, bloodLitres, redTotal, redPerSecond, effortOf, params, enhance, movement, scope: M, stopCam };
})();
