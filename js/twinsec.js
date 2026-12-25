/* ═══ MYO — TWIN SECRETARY: your digital twin as a hologram that runs your day ═══
   A hologram of the member drawn from their own twin (js/twin.js): a gender-neutral glass body in the Myokinetics OS
   style (the five-arc dial, nerve-tree light), with each body-system layer lit where Myo has the member's data. It is
   also a life secretary across every part of Myo:
   Today      · a briefing from every desk, read or spoken: body and recovery, coaching, life admin, care, learning, mind.
   Ask        · type or talk: "add pay rent on the 1st of every month $1,200", "plan my day", "coach me", "teach me",
                "what's next in care", "how is my sleep". Requests are understood on this device and routed to the page
                that owns them; anything else can be handed to Myo AI coach, which keeps its summary-only rules.
   Desks      · coaching, education, life management, health, care, mind: what the twin looks after and the pages behind it.
   Week       · the next 7 days from Care and calendar (appointments, check-ups, tasks, bills, goal actions), one calendar file.
   Rules: the hologram shows where Myo has data, never good or bad colours and never an alarm (launch plan r0c). It does
   not diagnose, never advises on medicines or supplements, and gives no financial advice. Hard training stays paused
   after surgery (OS.procedure). All holograms are gender-neutral: no sex-specific anatomy, no reproductive organs.
   Privacy: only settings are stored, on this device (localStorage "myo-twinsec"). The conversation lives in memory for
   this visit and is never stored or sent. Speech uses the browser's or Claude's speech services (js/voice.js); Myo
   keeps only the words. Tasks you add go to the Life manager, which stays on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;
  const KEY = 'myo-twinsec';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const DESKS = [
    ['body', 'Body and recovery', 'twin'], ['coach', 'Coaching', 'training'], ['life', 'Life management', 'secretary'],
    ['care', 'Health and care', 'care'], ['learn', 'Education', 'learn'], ['mind', 'Mind and growth', 'mind']
  ];
  const prefs = () => {
    const d = read(), desks = {}; DESKS.forEach(([k]) => { desks[k] = !(d.desks && d.desks[k] === false); });
    return { name: String(d.name || 'Myo').replace(/[<>]/g, '').slice(0, 24) || 'Myo', still: !!d.still, talk: !!d.talk, desks };
  };
  const T = { tab: 'today', view: 'sec', db: 'all', dsrc: 'all', docks: true, pause: false, focus: null, log: [], line: '', st: 'idle', listening: false, heard: '', base: '', wired: false, fromVoice: false };
  const has = (n) => !!(OS.views[n] && (!OS.canSee || OS.canSee(n)));
  const safe = (f, d = null) => { try { const v = f(); return v == null ? d : v; } catch { return d; } };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const when = (d) => { const k = dayKey(), t = dayKey(addDays(new Date(), 1)); if (d === k) return 'today'; if (d === t) return 'tomorrow'; const n = Math.round((new Date(`${d}T12:00`) - new Date(`${k}T12:00`)) / 864e5); return n > 1 && n < 7 ? `on ${new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'long' })}` : `on ${fmtDate(d)}`; };

  /* ── the hologram: original vector art in the Myokinetics OS style, deterministic, drawn once ── */
  const HOLO = (() => {
    const C = { navy: '#040b22', sky: '#8fc3ff', royal: '#2563eb', blue: '#6b97ff', cyan: '#38bdf8', teal: '#22d3ee', violet: '#a78bfa', orange: '#fb8a4a', lime: '#a3d65c', pink: '#f472b6', ice: '#e0f2fe', fg: '#eaf1ff' };
    const RING = ['#38bdf8', '#a78bfa', '#fb923c', '#a3e635', '#6d8dff'];
    const f = (n) => (Math.round(n * 10) / 10).toString(), P = (p) => `${f(p[0])} ${f(p[1])}`;
    const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    function smooth(pts, closed = true) {
      const n = pts.length; if (n < 2) return '';
      const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
      let d = `M${P(pts[0])}`;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
        d += `C${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`;
      }
      return d + (closed ? 'Z' : '');
    }
    const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
    const whole = (half) => half.concat(mirror(half).slice(1, -1).reverse());
    function tree(R, x, y, ang, len, w, depth, o = {}, k = 0, out = []) {
      const spread = o.spread ?? 0.5, decay = o.decay ?? 0.72, curve = o.curve ?? 0.35, wd = o.wd ?? 0.68, kids = o.kids ?? 2;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, pn = (R() - 0.5) * len * curve;
      const cx = (x + x2) / 2 - Math.sin(ang) * pn, cy = (y + y2) / 2 + Math.cos(ang) * pn;
      out.push({ d: `M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}`, w, k, x2, y2 });
      if (depth > 0) {
        const n = kids + (o.third && R() < o.third ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const side = n === 1 ? (R() - 0.5) * 2 : (i / (n - 1)) * 2 - 1;
          tree(R, x2, y2, ang + side * spread * (0.6 + R() * 0.7) + (R() - 0.5) * 0.25, len * decay * (0.78 + R() * 0.44), Math.max(o.minW ?? 0.35, w * wd), depth - 1, o, k + 1, out);
        }
      }
      return out;
    }
    function resample(poly, step) {
      const out = [poly[0]];
      for (let i = 1; i < poly.length; i++) { const [ax, ay] = poly[i - 1], [bx, by] = poly[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step)); for (let j = 1; j <= n; j++) out.push([ax + (bx - ax) * j / n, ay + (by - ay) * j / n]); }
      return out;
    }
    function along(R, poly, o = {}) {
      const segs = [], pts = resample(poly, o.step ?? 14); let side = 1;
      for (let i = 1; i < pts.length - 1; i++) {
        if (R() > (o.p ?? 0.7)) continue;
        const dir = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]); side = -side;
        tree(R, pts[i][0], pts[i][1], dir + side * (0.6 + R() * 0.7), (o.len ?? 14) * (0.7 + R() * 0.6), o.w ?? 0.9, o.depth ?? 2, { spread: 0.55, decay: 0.7, curve: 0.5, wd: 0.7, minW: 0.3 }, 1, segs);
      }
      return segs;
    }
    const strokeSegs = (segs, col, op = 1, sc = 1) => { const by = {}; segs.forEach((s) => { const w = f(s.w * sc); (by[w] = by[w] || []).push(s.d); }); return Object.keys(by).sort((a, b) => b - a).map((w) => `<path d="${by[w].join('')}" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" fill="none" stroke-linecap="round"/>`).join(''); };
    const tips = (segs, col, r = 1.4, op = 0.9, every = 1, minK = 2) => segs.filter((s, i) => s.k >= minK && i % every === 0).map((s) => `<circle cx="${f(s.x2)}" cy="${f(s.y2)}" r="${r}" fill="${col}" fill-opacity="${op}"/>`).join('');
    const arc = (cx, cy, r, a0, a1) => { const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${f(x0)} ${f(y0)}A${f(r)} ${f(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}`; };
    function dial(R, o = {}) {
      let ticks = ''; const n = o.ticks ?? 90;
      for (let i = 0; i < n; i++) { const a = i * (360 / n) * Math.PI / 180; ticks += `M${f(R * 1.16 * Math.cos(a))} ${f(R * 1.16 * Math.sin(a))}L${f(R * 1.105 * Math.cos(a))} ${f(R * 1.105 * Math.sin(a))}`; }
      return `<path d="${ticks}" stroke="${C.sky}" stroke-opacity="${o.tickO ?? 0.35}" stroke-width="${f(Math.max(1, R * 0.008))}"/>`
        + `<circle r="${f(R * 0.9)}" fill="none" stroke="${C.sky}" stroke-opacity=".2" stroke-width="1"/>`
        + `<g class="ts-arcs" fill="none" stroke-width="${f(o.sw ?? R * 0.05)}" stroke-linecap="round">${RING.map((c, i) => `<path d="${arc(0, 0, R, -86 + i * 72, -24 + i * 72)}" stroke="${c}"/>`).join('')}</g>`;
    }

    // a gender-neutral figure: no sex-specific shape or anatomy anywhere (Merakinetics rule for every hologram)
    const HALF = [[0, 0], [21, 3], [33, 15], [39, 35], [40, 56], [37, 78], [31, 96], [22, 110], [15, 119], [15, 130], [18, 140], [34, 148], [58, 156], [82, 164], [98, 176], [106, 196], [109, 224], [112, 256], [116, 290], [121, 322], [128, 356], [135, 390], [141, 418], [147, 436], [152, 458], [150, 480], [142, 494], [132, 496], [126, 486], [124, 466], [120, 446], [115, 424], [106, 390], [98, 356], [92, 322], [88, 290], [84, 258], [80, 232], [79, 262], [76, 294], [71, 322], [72, 350], [78, 378], [85, 404], [88, 430], [88, 456], [85, 500], [80, 545], [74, 588], [72, 612], [73, 632], [76, 662], [73, 698], [66, 736], [58, 770], [60, 786], [68, 800], [66, 812], [52, 816], [36, 814], [31, 800], [31, 784], [33, 756], [31, 716], [28, 676], [24, 636], [22, 610], [20, 575], [16, 530], [10, 488], [4, 456], [0, 450]];
    const OUTLINE = smooth(whole(HALF));
    const ARM = [[0, 160], [40, 160], [86, 176], [100, 204], [104, 256], [109, 322], [120, 372], [132, 420], [140, 456], [140, 484]];
    const LEG = [[0, 430], [26, 446], [44, 470], [50, 530], [49, 612], [47, 690], [45, 770], [52, 806]];
    const SPINE = [[0, 92], [0, 140], [-1, 220], [1, 300], [0, 380], [0, 432]];
    const BRAIN = smooth([[0, 14], [16, 15], [28, 22], [34, 36], [35, 52], [31, 66], [20, 74], [8, 72], [0, 66], [-8, 72], [-20, 74], [-31, 66], [-35, 52], [-34, 36], [-28, 22], [-16, 15]]);

    function nerve() {
      const R = rng(7), col = C.cyan, bt = [], segs = [];
      for (let i = 0; i < 9; i++) tree(R, 0, 88, -Math.PI / 2 + (i - 4) * 0.3, 17, 1.7, 5, { spread: 0.48, decay: 0.74, curve: 0.55, third: 0.25 }, 0, bt);
      let trunks = `<path d="${smooth(SPINE, false)}" stroke="${col}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      [ARM, mirror(ARM), LEG, mirror(LEG)].forEach((p) => { trunks += `<path d="${smooth(p, false)}" stroke="${col}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; segs.push(...along(R, p, { step: 13, len: 15, depth: 2, w: 1, p: 0.8 })); });
      return `<clipPath id="tsh-brain"><path d="${BRAIN}"/></clipPath><path d="${BRAIN}" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-opacity=".8" stroke-width="1.3"/>`
        + `<g clip-path="url(#tsh-brain)">${strokeSegs(bt, col, 1)}${tips(bt, C.ice, 1, 0.9, 2, 4)}</g>${trunks}${strokeSegs(segs, col, 0.85)}${tips(segs, C.ice, 1.1, 0.8, 3)}`;
    }
    function vessel() {
      const R = rng(11), art = C.orange, vein = C.blue;
      const A = [[[12, 250], [10, 222], [0, 206], [-8, 214], [-6, 260], [-4, 330], [-2, 410], [0, 428]], [[2, 208], [8, 170], [12, 130], [16, 100]], [[-4, 210], [-8, 170], [-12, 130], [-16, 100]],
        [[6, 206], [50, 172], [92, 182], [104, 230], [108, 300], [118, 360], [130, 410], [138, 460]], [[-6, 210], [-50, 172], [-92, 182], [-104, 230], [-108, 300], [-118, 360], [-130, 410], [-138, 460]],
        [[0, 428], [22, 448], [40, 470], [46, 540], [45, 610], [44, 690], [44, 770], [50, 804]], [[0, 428], [-22, 448], [-40, 470], [-46, 540], [-45, 610], [-44, 690], [-44, 770], [-50, 804]]];
      let out = ''; const sa = [], sv = [];
      A.forEach((p) => {
        out += `<path d="${smooth(p, false)}" stroke="${art}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; sa.push(...along(R, p, { step: 12, len: 13, depth: 2, w: 1, p: 0.75 }));
        const v = p.map(([x, y]) => [x + (x >= 0 ? 4 : -4), y + 3]);
        out += `<path d="${smooth(v, false)}" stroke="${vein}" stroke-width="1.8" stroke-opacity=".9" fill="none" stroke-linecap="round"/>`; sv.push(...along(R, v, { step: 14, len: 11, depth: 2, w: 0.8, p: 0.6 }));
      });
      const heart = smooth([[0, 232], [14, 228], [30, 238], [36, 256], [28, 276], [12, 290], [-2, 280], [-8, 262], [-6, 244]]);
      return `${strokeSegs(sv, vein, 0.7)}${strokeSegs(sa, art, 0.85)}${out}<path class="ts-heart" d="${heart}" fill="${art}" fill-opacity=".35" stroke="${art}" stroke-width="1.4"/>`;
    }
    function lung() {
      const R = rng(5), col = C.sky, bl = [], br = [];
      tree(R, -6, 196, Math.PI * 0.72, 16, 1.8, 5, { spread: 0.55, decay: 0.74, curve: 0.4, third: 0.2 }, 0, bl);
      tree(R, 6, 196, Math.PI * 0.28, 16, 1.8, 5, { spread: 0.55, decay: 0.74, curve: 0.4, third: 0.2 }, 0, br);
      const L = smooth([[-14, 188], [-30, 186], [-48, 198], [-60, 226], [-66, 262], [-66, 296], [-56, 306], [-36, 302], [-18, 296], [-12, 270], [-12, 230]]) + smooth([[14, 190], [30, 186], [48, 198], [60, 226], [66, 262], [66, 298], [56, 308], [38, 304], [22, 300], [28, 282], [22, 262], [14, 250], [12, 220]]);
      return `<clipPath id="tsh-lungs"><path d="${L}"/></clipPath><path d="${L}" fill="${col}" fill-opacity=".26" stroke="${col}" stroke-width="2"/>`
        + `<g clip-path="url(#tsh-lungs)">${strokeSegs(bl, col, 1, 1.25)}${strokeSegs(br, col, 1, 1.25)}</g><path d="M0 128V192M0 192L-8 198M0 192L8 198" stroke="${col}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    }
    const lens = (x1, y1, x2, y2, w) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * w, ny = Math.cos(a) * w; return `M${f(x1)} ${f(y1)}Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)}Q${f(mx - nx)} ${f(my - ny)} ${f(x1)} ${f(y1)}Z`; };
    function muscle() {
      const col = C.blue, M = [[18, 128, 62, 160, 8], [86, 166, 106, 228, 13], [98, 232, 110, 314, 10], [112, 330, 136, 410, 9], [30, 268, 64, 372, 10], [40, 460, 54, 600, 17], [20, 472, 36, 604, 8], [56, 632, 60, 732, 10], [34, 640, 38, 724, 6], [60, 452, 66, 560, 5]];
      let d = M.map((m) => lens(...m)).join('') + 'M6 192C24 186 52 188 70 200C74 214 68 230 54 236C38 238 18 232 6 226Z';
      for (let r = 0; r < 4; r++) d += `M3 ${262 + r * 24}h22q3 0 3 4v14q0 4 -4 4h-21z`;
      return `<path d="${d}" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.2"/><path d="${d}" transform="scale(-1 1)" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1.2"/>`;
    }
    function bone() {
      const col = C.fg, skull = smooth([[0, 7], [18, 10], [29, 21], [34, 40], [33, 60], [29, 78], [22, 94], [12, 104], [0, 107], [-12, 104], [-22, 94], [-29, 78], [-33, 60], [-34, 40], [-29, 21], [-18, 10]]);
      let s = `<path d="${skull}" fill="${col}" fill-opacity=".06" stroke="${col}" stroke-width="1.4"/>`;
      for (let y = 116; y <= 432; y += 9) { const w = y < 180 ? 7 : y < 330 ? 9 : 11; s += `<rect x="${-w / 2}" y="${y}" width="${w}" height="6" rx="2.4" fill="${col}" fill-opacity=".5"/>`; }
      let ribs = ''; for (let i = 0; i < 10; i++) { const y = 182 + i * 12, ex = 58 - Math.abs(i - 4) * 2.2; ribs += `M7 ${y}C30 ${y - 7} ${f(ex + 6)} ${y + 4} ${f(ex)} ${y + 22}`; }
      s += `<g fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".75"><path d="${ribs}"/><path d="${ribs}" transform="scale(-1 1)"/></g>`;
      const pel = smooth([[0, 404], [-26, 396], [-58, 400], [-72, 418], [-66, 438], [-46, 446], [-30, 458], [-12, 460], [0, 452], [12, 460], [30, 458], [46, 446], [66, 438], [72, 418], [58, 400], [26, 396]]);
      s += `<path d="${pel}" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="1.4"/>`;
      const bones = [[[6, 158], [46, 152], [88, 168]], [[96, 184], [102, 250], [106, 318]], [[108, 326], [120, 372], [130, 414]], [[114, 324], [126, 370], [138, 412]], [[52, 446], [51, 530], [48, 604]], [[46, 622], [45, 700], [44, 770]], [[58, 624], [58, 700], [56, 768]]].map((p) => smooth(p, false)).join('');
      return s + `<g fill="none" stroke="${col}" stroke-linecap="round"><path d="${bones}" stroke-width="2.2"/><path d="${bones}" stroke-width="2.2" transform="scale(-1 1)"/></g>`;
    }
    function digest() {
      const R = rng(3), col = C.lime;
      const liver = smooth([[-64, 302], [-40, 298], [-10, 302], [18, 306], [28, 314], [10, 330], [-20, 342], [-48, 346], [-62, 336]]);
      const stomach = smooth([[16, 310], [36, 304], [54, 316], [56, 340], [44, 358], [22, 360], [8, 350], [16, 340], [32, 340], [38, 326], [28, 316]]);
      const colon = 'M-6 440C-30 440 -46 432 -46 410C-46 390 -48 372 -42 364C-20 356 20 356 42 364C48 372 46 392 46 410C46 428 34 436 18 438';
      let small = 'M-30 376', x = -30, y = 376, dir = 1;
      for (let r = 0; r < 6; r++) { for (let i = 0; i < 5; i++) { const nx = x + dir * 12, ny = y + (R() - 0.5) * 6; small += `Q${f((x + nx) / 2)} ${f(y - 8 * (i % 2 ? -1 : 1))} ${f(nx)} ${f(ny)}`; x = nx; y = ny; } y += 9; dir = -dir; small += `Q${f(x + dir * -8)} ${f(y - 4)} ${f(x)} ${f(y)}`; }
      return `<path d="${liver}" fill="${col}" fill-opacity=".16" stroke="${col}" stroke-width="1.3"/><path d="${stomach}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="1.4"/>`
        + `<path d="${colon}" stroke="${col}" stroke-width="7" stroke-opacity=".3" fill="none" stroke-linecap="round"/><path d="${colon}" stroke="${col}" stroke-width="1.4" fill="none"/>`
        + `<path d="${small}" stroke="${col}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-opacity=".9"/><path d="M0 128C2 180 2 250 4 296C6 304 14 308 22 308" stroke="${col}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    function hormone() {
      // pituitary, pineal, thyroid, thymus, adrenals and pancreas only: no reproductive glands in any hologram
      const col = C.violet;
      let s = `<path d="M-14 136C-18 146 -10 152 -2 146L0 142L2 146C10 152 18 146 14 136C10 132 4 138 0 140C-4 138 -10 132 -14 136Z" fill="${col}" fill-opacity=".5" stroke="${col}" stroke-width="1.2"/>`
        + `<path d="M-6 342Q16 328 46 334Q44 342 16 346Q2 348 -6 342Z" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="1.2"/>`;
      [[0, 56, 5.4], [0, 44, 3.9], [0, 198, 9], [-40, 318, 7.5], [40, 318, 7.5]].forEach(([x, y, r]) => { s += `<circle cx="${x}" cy="${y}" r="${f(r * 2.8)}" fill="${col}" fill-opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity=".8" stroke="${C.ice}" stroke-width=".8"/>`; });
      const sig = 'M0 56C30 90 60 150 92 200M0 142C40 160 70 250 80 330M-40 318C-60 360 -60 420 -50 520M40 318C60 380 56 450 48 560';
      return s + `<g stroke="${col}" stroke-width="1.8" fill="none" stroke-dasharray="2 6" stroke-linecap="round"><path d="${sig}"/><path d="${sig}" transform="scale(-1 1)"/></g>`;
    }
    function immune() {
      const R = rng(19), col = C.teal, segs = [];
      const paths = [[[0, 128], [-4, 200], [-6, 300], [-4, 400], [0, 432]], ARM.map(([x, y]) => [x + 6, y + 4]), mirror(ARM).map(([x, y]) => [x - 6, y + 4]), LEG.map(([x, y]) => [x + 6, y]), mirror(LEG).map(([x, y]) => [x - 6, y])];
      let s = '';
      paths.forEach((p) => { s += `<path d="${smooth(p, false)}" stroke="${col}" stroke-width="1.3" fill="none"/>`; segs.push(...along(R, p, { step: 16, len: 12, depth: 2, w: 0.7, p: 0.7 })); });
      [[-18, 128], [18, 128], [-24, 138], [24, 138], [-76, 230], [76, 230], [-70, 240], [70, 240], [-30, 444], [30, 444], [0, 300], [-10, 380], [10, 380], [-110, 322], [110, 322], [-24, 610], [24, 610]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" fill-opacity=".14"/><circle cx="${x}" cy="${y}" r="3" fill="${col}" stroke="${C.ice}" stroke-width=".7"/>`; });
      s += `<ellipse cx="58" cy="322" rx="8" ry="14" transform="rotate(20 58 322)" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.2"/>`;
      return strokeSegs(segs, col, 0.75) + s;
    }
    function kidney() {
      const col = C.pink, k = 'M-42 320C-54 320 -56 338 -54 346C-52 356 -44 358 -38 352C-34 346 -38 340 -34 334C-30 326 -34 320 -42 320Z';
      return `<path d="${k}" fill="${col}" fill-opacity=".4" stroke="${col}" stroke-width="1.4"/><path d="${k}" transform="scale(-1 1)" fill="${col}" fill-opacity=".4" stroke="${col}" stroke-width="1.4"/>`
        + `<path d="M-36 344C-30 380 -18 410 -8 432M36 344C30 380 18 410 8 432" stroke="${col}" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="440" rx="14" ry="10" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.4"/>`;
    }
    const DRAW = { bone, digest, kidney, lung, vessel, muscle, hormone, immune, nerve };
    let cache = '';
    function svg() {
      if (cache) return cache;
      const hs = 13, hh = hs * Math.sqrt(3), hex = `M0 ${f(hh / 2)}L${f(hs / 2)} 0H${f(hs * 1.5)}L${f(hs * 2)} ${f(hh / 2)}L${f(hs * 1.5)} ${f(hh)}H${f(hs / 2)}ZM${f(hs * 2)} ${f(hh / 2)}H${f(hs * 3)}`;
      const beam = 'M-150 842L-62 300L62 300L150 842Z';
      const dots = (() => { const R = rng(31); let s = ''; for (let i = 0; i < 26; i++) s += `<circle class="ts-dot" style="animation-delay:-${f(R() * 9)}s" cx="${f((R() - 0.5) * 360)}" cy="${f(80 + R() * 740)}" r="${f(0.8 + R() * 1.6)}" fill="${R() < 0.5 ? C.ice : C.cyan}"/>`; return s; })();
      cache = `<svg viewBox="-210 -70 420 960" xmlns="http://www.w3.org/2000/svg" focusable="false">
<defs>
<filter id="tsh-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<radialGradient id="tsh-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.royal}" stop-opacity=".5"/><stop offset=".6" stop-color="${C.royal}" stop-opacity=".12"/><stop offset="1" stop-color="${C.royal}" stop-opacity="0"/></radialGradient>
<linearGradient id="tsh-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.royal}" stop-opacity=".3"/><stop offset=".5" stop-color="${C.royal}" stop-opacity=".14"/><stop offset="1" stop-color="${C.royal}" stop-opacity=".24"/></linearGradient>
<linearGradient id="tsh-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ice}" stop-opacity=".85"/><stop offset=".5" stop-color="${C.sky}" stop-opacity=".45"/><stop offset="1" stop-color="${C.teal}" stop-opacity=".7"/></linearGradient>
<linearGradient id="tsh-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".22"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
<linearGradient id="tsh-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".85" stop-color="${C.cyan}" stop-opacity=".18"/><stop offset="1" stop-color="${C.ice}" stop-opacity=".7"/></linearGradient>
<pattern id="tsh-hex" width="39" height="22.5167" patternUnits="userSpaceOnUse"><path d="${hex}" stroke="${C.sky}" stroke-opacity=".28" stroke-width=".8" fill="none"/></pattern>
<clipPath id="tsh-body"><path d="${OUTLINE}"/></clipPath>
</defs>
<circle cx="0" cy="300" r="260" fill="url(#tsh-halo)"/>
<g transform="translate(0 262)"><g class="ts-dial">${dial(176, { sw: 6 })}</g></g>
<path class="ts-beam" d="${beam}" fill="url(#tsh-beam)"/>
<g transform="translate(0 846) scale(1 .2)"><g class="ts-floor">${dial(150, { sw: 9, tickO: 0.5 })}</g></g>
<g class="ts-body">
<path d="${OUTLINE}" fill="url(#tsh-glass)"/>
<rect x="-160" y="0" width="320" height="820" fill="url(#tsh-hex)" clip-path="url(#tsh-body)"/>
<path d="${OUTLINE}" fill="none" stroke="${C.sky}" stroke-opacity=".35" stroke-width="6" filter="url(#tsh-soft)"/>
${Object.keys(DRAW).map((k) => `<g class="ts-l" data-l="${k}">${DRAW[k]()}</g>`).join('\n')}
<g class="ts-sig" fill="none" stroke="${C.ice}" stroke-width="1.6" stroke-linecap="round">${[SPINE, ARM, mirror(ARM), LEG, mirror(LEG)].map((p) => `<path d="${smooth(p, false)}"/>`).join('')}</g>
<path d="${OUTLINE}" fill="none" stroke="url(#tsh-rim)" stroke-width="1.4"/>
</g>
${dots}
<rect class="ts-scan" x="-210" y="-110" width="420" height="44" fill="url(#tsh-scan)"/>
</svg>`;
      return cache;
    }
    function dashSvg(extra, vb) { return svg().replace('viewBox="-210 -70 420 960"', `viewBox="${vb}"`).replace('</svg>', `${extra}</svg>`); }
    return { svg, dial, dashSvg, C };
  })();

  /* ── which layers light up: a layer is lit when any of its twin systems has the member's data ── */
  const LAYERS = [
    ['nerve', 'Brain, sleep and nerves', '#38bdf8', ['brain', 'recovery'], 'mind'],
    ['vessel', 'Heart and blood vessels', '#fb8a4a', ['heart'], 'heart'],
    ['lung', 'Lungs and fitness', '#8fc3ff', ['fitness'], 'lungs'],
    ['muscle', 'Muscle', '#6b97ff', ['muscle'], 'bodycomp'],
    ['bone', 'Bone and nutrients', '#eaf1ff', ['bone'], 'bodycomp'],
    ['digest', 'Metabolism, gut and liver', '#a3d65c', ['metabolic', 'liver'], 'gut'],
    ['hormone', 'Hormones', '#a78bfa', ['hormones'], 'biology'],
    ['immune', 'Immune system', '#22d3ee', ['inflammation'], 'immune'],
    ['kidney', 'Kidneys', '#f472b6', ['kidneys'], 'kidneys']
  ];
  const twin = (s) => safe(() => { const B = OS.twin.baseline(s); return { B, Y: OS.twin.systems(s, B), C: OS.twin.completeness(s, B) }; }, { B: null, Y: [], C: null });
  function layerData(Y) {
    return LAYERS.map(([k, n, c, sys, go]) => {
      const S = Y.filter((y) => sys.includes(y.k)), parts = S.flatMap((y) => y.parts || []);
      return { k, n, c, sys, go: has(go) ? go : 'twin', on: S.some((y) => y.score != null), parts: [...new Set(parts.map((p) => p.k))] };
    });
  }


  /* ── the dashboard: every data point Myo holds, floating round the twin (labs, body, DNA, gut) ── */
  // where the needle-free Myo Chip would sit (a concept, shown as docks on the twin)
  const DOCKS = [['chest', 'Chest dock', 0, 222], ['ear', 'Ear dock', 40, 72], ['limb', 'Limb dock', 121, 370], ['belly', 'Belly dock', -20, 396]];
  const ANCHOR = { nerve: [0, 48], vessel: [16, 258], lung: [-42, 248], muscle: [96, 214], bone: [48, 540], digest: [-28, 322], hormone: [0, 142], immune: [58, 322], kidney: [-44, 338] };
  const DNA_L = { heart: 'vessel', metab: 'digest', nutri: 'bone', food: 'digest', brain: 'nerve', horm: 'hormone', fit: 'muscle', detox: 'digest', blood: 'immune' };
  const MK_L = { hgb: 'vessel', hb: 'vessel', hemoglobin: 'vessel', ferritin: 'vessel', ferr: 'vessel', ck: 'muscle', cpk: 'muscle' };
  const SRC_C = { Labs: '#38bdf8', DNA: '#a78bfa', Body: '#6d8dff', Gut: '#a3e635' };
  const BUCKET = { opt: 'Optimal', opp: 'Opportunity', pause: 'Plans paused' };
  const RANK = { pause: 0, opp: 1, opt: 2 };
  const trunc = (t, n) => { t = String(t == null ? '' : t); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
  const r1 = (n) => Math.round(n * 10) / 10;
  // a big number with a small unit, so "52.2 ml/kg/min" fits on a card
  const valOf = (v) => { const m = /^([<>≤≥]?[-\d.,/]+[%]?)\s+(.+)$/.exec(String(v)); return m ? `${esc(m[1])}<tspan class="ts-cvu" dx="6">${esc(trunc(m[2], 11))}</tspan>` : String(v).length > 9 ? `<tspan class="ts-cvt">${esc(trunc(v, 17))}</tspan>` : esc(v); };
  function points(s, sc, TW) {
    const out = [], seen = new Set(), layerOf = {};
    LAYERS.forEach(([k, , , sys]) => TW.Y.filter((y) => sys.includes(y.k)).forEach((y) => (y.mk || []).forEach((id) => { if (!layerOf[id]) layerOf[id] = k; })));
    (sc.markers || []).forEach(({ m, e }) => {
      if (e.score == null || seen.has(m.name)) return; seen.add(m.name);
      const b = e.tier === 'danger' ? 'pause' : (e.tier === 'peak' || e.tier === 'optimal') ? 'opt' : 'opp';
      out.push({ id: `m-${m.id}`, src: 'Labs', n: m.name, v: `${m.value} ${m.unit || ''}`.trim(), b, lab: e.label, l: layerOf[m.id] || MK_L[m.id] || null, go: 'biology' });
    });
    TW.Y.forEach((y) => (y.parts || []).forEach((p) => {
      if (p.st || seen.has(p.k)) return; seen.add(p.k);
      const L = LAYERS.find((x) => x[3].includes(y.k)), ok = p.v >= 85;
      out.push({ id: `b-${p.k}`, src: 'Body', n: p.k, v: p.lab || `${Math.round(p.v)}/100`, b: ok ? 'opt' : 'opp', lab: ok ? 'Optimal' : 'Room to improve', l: L ? L[0] : null, go: L && has(L[4]) ? L[4] : 'twin' });
    }));
    const D = safe(() => OS.dna.genes(s));
    if (D && D.n && OS.dna && OS.dna.V) OS.dna.V.forEach((v) => {
      const n = D.G[v.id]; if (v.hide || n == null || !v.gt) return;   // APOE stays hidden here, as on the DNA page
      const k = safe(() => OS.dna.verdict(s, v, n).k, 'typical'), g = String(v.gt[n] || '');
      out.push({ id: `d-${v.id}`, src: 'DNA', n: v.g, v: g.length === 2 ? `${g[0]}/${g[1]}` : g, b: ['act', 'know', 'doc'].includes(k) ? 'opp' : 'opt', lab: (v.say && v.say[n]) || v.w, l: DNA_L[Array.isArray(v.a) ? v.a[0] : v.a] || null, go: 'dna', ex: !!D.sample });
    });
    safe(() => (OS.gut && OS.gut.data().meals.length ? OS.gut.triggers() : []), []).forEach((t) => out.push({ id: `g-${t.k}`, src: 'Gut', n: t.name, v: t.s === 'trigger' ? 'Likely trigger' : 'Some effect', b: 'opp', lab: 'From your food and symptom log', l: 'digest', go: 'digest' }));
    return out;
  }
  // up to n cards, the ones worth a look first, spread across body systems
  function pick(list, n) {
    const by = {}; [...list].sort((a, b) => RANK[a.b] - RANK[b.b]).forEach((p) => { const k = p.l || 'x'; (by[k] = by[k] || []).push(p); });
    const keys = Object.keys(by), out = []; let i = 0;
    while (out.length < n && keys.some((k) => by[k].length)) { const k = keys[i++ % keys.length]; if (by[k].length) out.push(by[k].shift()); }
    return out;
  }
  function docksSvg() {
    const C = HOLO.C;
    return DOCKS.map(([, n, x, y]) => { const g = `<g class="ts-dock" transform="translate(${x} ${y})"><circle class="ts-dock-p" r="20" fill="none" stroke="${C.teal}" stroke-width="2"/><rect x="-10" y="-10" width="20" height="20" rx="5" fill="${C.navy}" stroke="${C.ice}" stroke-width="1.8"/><circle r="3.6" fill="${C.teal}"/></g>`; return has('chip') ? `<a href="#chip" aria-label="${esc(n)} for the Myo Chip, a concept">${g}</a>` : g; }).join('');
  }
  function dashExtra(sel, docks) {
    const C = HOLO.C, W = 240, H = 92, half = Math.ceil(sel.length / 2), L = [], R = [];
    const rings = `<g class="ts-orbit" fill="none"><ellipse cx="0" cy="116" rx="236" ry="32" stroke="${C.cyan}" stroke-opacity=".55" stroke-width="2.4" stroke-dasharray="70 16 6 16"/><ellipse class="ts-orbit2" cx="0" cy="590" rx="262" ry="40" stroke="${C.blue}" stroke-opacity=".38" stroke-width="2" stroke-dasharray="4 14"/></g>`;
    sel.map((p, i) => { const a = ANCHOR[p.l] || [0, 300]; return { p, a: [a[0], a[1] + ((i % 3) - 1) * 10] }; }).sort((x, y) => x.a[1] - y.a[1]).forEach((o) => {
      const want = o.a[0] < -4 ? L : o.a[0] > 4 ? R : (L.length <= R.length ? L : R);
      (want.length < half ? want : want === L ? R : L).push(o);
    });
    const place = (arr) => {
      let y = -60; arr.forEach((o) => { o.y = Math.max(y, o.a[1] - H / 2); y = o.y + H + 12; });
      const over = y - 12 - 880; if (over > 0) { arr.forEach((o) => { o.y -= over; }); y = -60; arr.forEach((o) => { o.y = Math.max(y, o.y); y = o.y + H + 12; }); }
    };
    place(L); place(R);
    const card = (o, side) => {
      const p = o.p, x0 = side === 'L' ? -540 : 300, c = SRC_C[p.src] || C.cyan, ex = side === 'L' ? x0 + W : x0, my = r1(o.y + H / 2), elbow = side === 'L' ? -200 : 200;
      const line = `<path class="ts-lead" d="M${ex} ${my}H${elbow}L${o.a[0]} ${o.a[1]}" stroke="${c}"/><circle class="ts-anc" cx="${o.a[0]}" cy="${o.a[1]}" r="5" fill="${c}"/>`;
      const body = `<g class="ts-card" data-b="${p.b}" transform="translate(${x0} ${r1(o.y)})"><rect width="${W}" height="${H}" rx="12" fill="#06112e" fill-opacity=".9" stroke="${c}" stroke-opacity=".8" stroke-width="1.6"/><rect y="12" width="4" height="${H - 24}" rx="2" fill="${c}"/>`
        + `<text x="18" y="26" class="ts-ck">${esc(trunc(`${p.src} · ${p.n}`, 18).toUpperCase())}</text><text x="18" y="60" class="ts-cv">${valOf(p.v)}</text><text x="18" y="81" class="ts-cs">${esc(trunc(p.lab, 26))}</text><circle cx="${W - 18}" cy="20" r="6" class="ts-cb"/></g>`;
      return { line, card: has(p.go) ? `<a href="#${p.go}" aria-label="${esc(`${p.n}: ${p.v}, ${BUCKET[p.b]}. Open ${OS.views[p.go].title}`)}">${body}</a>` : body };
    };
    const all = [...L.map((o) => card(o, 'L')), ...R.map((o) => card(o, 'R'))];
    return rings + all.map((x) => x.line).join('') + all.map((x) => x.card).join('') + (docks ? docksSvg() : '');
  }
  const TAGS = [['all', 'All'], ['opt', 'Optimal'], ['opp', 'Opportunity'], ['pause', 'Plans paused']];
  const rowOf = (p) => `<li data-q="${esc(`${p.n} ${p.src} ${p.v} ${p.lab || ''}`.toLowerCase())}"><a href="#${has(p.go) ? p.go : 'twin'}" style="--c:${SRC_C[p.src]}"><i></i><span><b>${esc(p.n)}</b><small>${esc(p.src)}${p.ex ? ' example' : ''} · ${esc(p.v)}</small></span><em class="ts-tg" data-b="${p.b}">${BUCKET[p.b]}</em></a></li>`;
  const viewSwitch = () => `<div class="ts-top"><div class="ts-view" role="group" aria-label="View">${[['sec', 'Secretary'], ['dash', 'Dashboard']].map(([k, l]) => `<button type="button" data-act="ts-view" data-v="${k}" aria-pressed="${(T.view === 'dash' ? 'dash' : 'sec') === k}">${l}</button>`).join('')}</div></div>`;
  function dashStage(s, sc, TW, L, pts) {
    const P = prefs(), narrow = typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches;
    const inSrc = pts.filter((p) => T.dsrc === 'all' || p.src === T.dsrc), shown = inSrc.filter((p) => T.db === 'all' || p.b === T.db), sel = narrow ? [] : pick(shown, 12);
    const SRCS = ['all', ...['Labs', 'Body', 'DNA', 'Gut'].filter((x) => pts.some((p) => p.src === x))], A = aware(s, sc, TW, pts), mk = sc.mk;
    const svg = narrow ? HOLO.dashSvg(T.docks ? docksSvg() : '', '-210 -70 420 960') : HOLO.dashSvg(dashExtra(sel, T.docks), '-560 -70 1120 960');
    return `<section class="card ts-stage ts-dash${P.still || T.pause ? ' still' : ''}" id="ts-stage" data-st="${T.st}" aria-label="${esc(P.name)}, your twin dashboard">
      ${viewSwitch()}
      <div class="ts-rail">
        <div class="ts-score"><span class="ts-k">Myo Score</span><div class="ts-sv"><b class="num">${mk == null ? '—' : mk}</b><small>/100</small></div><i class="ts-meter" aria-hidden="true"><i style="width:${mk || 0}%"></i></i>
          <p>Biology, recovery, training, nutrition and life together. A wellness summary, not a diagnosis.</p></div>
        <div class="ts-srcs" role="group" aria-label="Source">${SRCS.map((x) => `<button type="button" data-act="ts-dsrc" data-s="${x}" aria-pressed="${T.dsrc === x}">${x === 'all' ? 'All' : x} <small>${pts.filter((p) => x === 'all' || p.src === x).length}</small></button>`).join('')}</div>
        <label class="sr" for="ts-dq">Search data points</label><input id="ts-dq" type="search" class="ts-dq" placeholder="Search data points" autocomplete="off">
        <ol class="ts-dp" id="ts-dp" aria-label="Data points">${shown.map(rowOf).join('') || '<li class="ts-none">No data points here yet.</li>'}</ol>
      </div>
      <div class="ts-holo-wrap">
        ${(() => { const m = T.line && T.log.filter((x) => x.who === 'twin').slice(-1)[0]; return m ? `<div class="ts-dsay" aria-live="polite"><span id="ts-say">${esc(m.t)}</span>${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}</div>` : ''; })()}
        <div class="ts-hud"><span class="ts-pts"><i></i>${plural(pts.length, 'data point')} loaded</span><button type="button" class="ts-aw" data-act="ts-tab" data-t="aware">Sensing ${A.on} of ${A.total} sources · what your twin knows</button></div>
        <div class="ts-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}">${svg}</div><p class="sr">Your twin with ${sel.length} data points around it${T.docks ? ' and the four Myo Chip docks marked' : ''}. Every data point is also in the list.</p>
        <div class="ts-dfilt" role="group" aria-label="Show">${TAGS.map(([k, l]) => `<button type="button" data-act="ts-dfilt" data-b="${k}" aria-pressed="${T.db === k}">${l} <small>${inSrc.filter((p) => k === 'all' || p.b === k).length}</small></button>`).join('')}</div>
        <p class="ts-showing">${narrow ? `${shown.length} of ${pts.length} data points in the list below` : `Showing ${sel.length} of ${shown.length} on your twin · all ${shown.length} are in the list`}</p>
        <div class="ts-dctl"><button type="button" class="btn ghost sm" data-act="ts-pause">${icon(T.pause ? 'play' : 'pause', 14)}<span> ${T.pause ? 'Resume motion' : 'Pause motion'}</span></button><button type="button" class="btn ghost sm" data-act="ts-dreset">Reset</button><button type="button" class="btn ghost sm" data-act="ts-docks" aria-pressed="${T.docks}">Myo Chip docks</button></div>
        <p class="ts-tag">${T.docks ? `Squares mark where the Myo Chip would sit: a needle-free concept, not available${has('chip') ? ' · <a href="#chip">See the design</a>' : ''}` : 'A planning model built from your data, not a medical image'}</p>
      </div>
    </section>`;
  }

  /* ── awareness: the twin's model of itself. Not consciousness: what it senses, where its attention is, how sure it is ── */
  function aware(s, sc, TW, pts) {
    const last = (a) => (a.length ? a.slice().sort().slice(-1)[0] : null);
    const labs = (s.markers || []).filter((m) => OS.hasValue && OS.hasValue(m)), labD = last(labs.map((m) => m.date).filter(Boolean));
    const W = s.wear || {}, wk = ((OS.wear && OS.wear.KEYS) || []).filter((k) => W[k] && W[k].days && W[k].days.length), live = !!(TW.C && TW.C.live);
    const D = safe(() => OS.dna.genes(s)), tl = (s.training && s.training.log) || [], meals = s.nutrition && s.nutrition.meals ? Object.keys(s.nutrition.meals).filter((k) => (s.nutrition.meals[k] || []).length) : [];
    const brn = safe(() => OS.brainrec.read().log.length, 0) || 0, moods = Object.keys((s.life && s.life.mood) || {}), gut = safe(() => OS.gut.data().meals.length, 0), set = !(s.profile && s.profile.unset);
    const src = [
      ['Your profile', set ? 'on' : 'off', set ? 'Age, height and weight' : 'Not set up yet', 'profile'],
      ['Lab results', labs.length ? 'on' : 'off', labs.length ? `${plural(labs.length, 'result')}${labD ? `, latest ${fmtDate(labD)}` : ''}` : 'None yet', 'biology'],
      ['Wearable', live ? 'on' : wk.length ? 'old' : 'off', live ? 'Synced in the last 3 days' : wk.length ? 'Has data, but not syncing lately' : 'None connected', 'wearables'],
      ['DNA', D && D.n ? (D.sample ? 'ex' : 'on') : 'off', D && D.n ? `${D.n} variants${D.sample ? ', from the example file' : ''}` : 'No file loaded', 'dna'],
      ['Training log', tl.length ? 'on' : 'off', tl.length ? `${plural(tl.length, 'session')}${last(tl.map((x) => x.date).filter(Boolean)) ? `, last ${fmtDate(last(tl.map((x) => x.date).filter(Boolean)))}` : ''}` : 'Nothing logged', 'training'],
      ['Food log', meals.length ? 'on' : 'off', meals.length ? `${plural(meals.length, 'day')} logged` : 'Nothing logged', 'fuel'],
      ['Mood check-ins', moods.length ? 'on' : 'off', moods.length ? plural(moods.length, 'check-in') : 'None yet', 'mind'],
      ['Brain recordings', brn ? 'on' : 'off', brn ? `${brn} EEG ${brn === 1 ? 'summary' : 'summaries'} saved on this device` : 'No EEG file read yet', 'brainrec'],
      ['Gut log', gut ? 'on' : 'off', gut ? `${plural(gut, 'meal')} logged with symptoms` : 'Nothing logged', 'digest'],
      ['Myo Chip', 'concept', 'A needle-free design, not available yet', 'chip']
    ];
    const att = [];
    (sc.flagged || []).filter((x) => x.e.score != null).sort((a, b) => (b.m.weight || 1) * (100 - b.e.score) - (a.m.weight || 1) * (100 - a.e.score)).slice(0, 2)
      .forEach((x) => att.push([x.m.name, `${x.e.label} at ${`${x.m.value} ${x.m.unit || ''}`.trim()}. Of your lab results, it has one of the biggest gaps from your optimal range once weighted by how much it counts.`, 'biology']));
    if (sc.readiness != null && sc.readiness < 60) att.push(['Readiness', `${sc.readiness} today, below your usual. Your training plan for today takes it into account.`, 'today']);
    const PN = { biology: 'lab results', recovery: 'recovery data', training: 'training log', nutrition: 'food log', life: 'habits or mood check-ins' };
    Object.keys(PN).filter((k) => sc.parts && sc.parts[k] == null).slice(0, 2).forEach((k) => att.push([`No ${PN[k]}`, `Your Myo Score leaves ${k} out until there is data for it.`, { biology: 'biology', recovery: 'wearables', training: 'training', nutrition: 'fuel', life: 'life' }[k]]));
    const per = {}; pts.forEach((p) => { if (p.l) per[p.l] = (per[p.l] || 0) + 1; });
    const conf = LAYERS.map(([k, n]) => { const c = per[k] || 0; return { k, n, c, lvl: c >= 4 ? 'High' : c >= 2 ? 'Medium' : c ? 'Low' : 'None' }; });
    const blind = ((TW.C && TW.C.items) || []).filter((x) => !x[1]).map((x) => [x[0], x[3]]);
    const on = src.filter((x) => x[1] === 'on' || x[1] === 'ex').length;
    return { src, on, total: src.length - 1, att: att.slice(0, 4), conf, blind };
  }
  function awareTab(s, sc, TW, pts) {
    const A = aware(s, sc, TW, pts), P = prefs(), SL = { on: 'Live', ex: 'Example', old: 'Not syncing', off: 'Missing', concept: 'Concept' };
    const link = (go, t) => (go && has(go) ? `<a class="small" href="#${go}">${esc(t || `Open ${OS.views[go].title}`)}</a>` : '');
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What ${esc(P.name)} senses about you</h2><span class="muted small">${A.on} of ${A.total} sources</span></div>
        <ul class="ts-sense">${A.src.map(([n, st, d, go]) => `<li><span class="ts-sd" data-s="${st}">${SL[st]}</span><div><b>${esc(n)}</b><small>${esc(d)}</small></div>${link(go, st === 'off' ? 'Add' : 'Open')}</li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>Where its attention is</h2></div>
        ${A.att.length ? `<ol class="ts-att">${A.att.map(([t, why, go]) => `<li><b>${esc(t)}</b><p class="small">${esc(why)}</p>${link(go)}</li>`).join('')}</ol>` : '<p class="small muted">Nothing stands out: every result Myo has is in range, and every part of your Myo Score has data.</p>'}
        <p class="fine">Attention is worked out on your device from your own data each time you open this page.</p></section>
    </div>
    <section class="card"><div class="card-h"><h2>How sure it is, system by system</h2><span class="muted small">By how many of your data points it has</span></div>
      <ul class="ts-conf">${A.conf.map((c) => `<li><span>${esc(c.n)}</span><i class="ts-cbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round((c.c / 6) * 100))}%"></i></i><b>${c.lvl}</b><small>${plural(c.c, 'data point')}</small></li>`).join('')}</ul>
      <p class="fine">Confidence means how much of your own data Myo has for that system, not how healthy it is.</p></section>
    <div class="grid g-2">
      <section class="card"><div class="card-h"><h2>What it can’t know yet</h2></div>
        <ul class="ts-blind">${A.blind.map(([t, go]) => `<li><span>${esc(t)}</span>${link(go, 'Add')}</li>`).join('')}<li><span>Anything you haven’t measured or told it: how you feel today, your plans, the people in your life</span></li><li><span>Anything that needs a clinician: an exam, a diagnosis, a prescription</span></li></ul></section>
      <section class="card ts-honest"><div class="card-h"><h2>Is ${esc(P.name)} conscious?</h2></div>
        <p class="small"><b>No.</b> ${esc(P.name)} has no feelings, experiences or wants. “Awareness” here means a running model of itself: what it senses about you, where its attention is, how sure it is and what it can’t know, so you can see why it says what it says.</p>
        <ul class="small ts-how"><li>It can’t change its own safety rules. The learning engine can tune plans, never loosen a limit.</li><li>It says “I don’t know” when it has no data, instead of guessing.</li><li>It never diagnoses, and never advises on medicines, supplements or money.</li></ul></section>
    </div>`;
  }

  /* ── the briefing: one line per thing worth knowing today, from every desk ── */
  function brief(s, sc, TW) {
    const P = prefs(), k = dayKey(), out = [];
    const add = (desk, ic, t, go, tone) => { if (P.desks[desk]) out.push({ desk, ic, t, go: go && has(go) ? go : null, tone: tone || null }); };
    const R = OS.procedure ? safe(() => OS.procedure.recovery(s)) : null, paused = !!(R && R.phase === 'recovering');
    // body and recovery
    if (paused) add('body', 'surgery', `Hard training is paused while you recover from ${R.name} (day ${R.daysSince}). Gentle movement only until your surgical team clears you.`, has('surgery') ? 'surgery' : 'mode', 'warn');
    else if (R && R.phase === 'before' && R.daysTo <= 14) add('body', 'calendar', `${R.name} is ${R.daysTo === 1 ? 'tomorrow' : `in ${R.daysTo} days`}. Your pre-surgery checklist is on Care.`, has('surgery') ? 'surgery' : 'care');
    if (sc.readiness != null) add('body', 'heart', `Readiness ${Math.round(sc.readiness)} today: ${sc.readiness >= 75 ? 'a good day to push' : sc.readiness >= 60 ? 'a steady day' : 'recovery comes first today'}.`, 'today');
    else add('body', 'wearable', 'Connect a ring or strap and I can read your recovery every morning.', has('wearables') ? 'wearables' : 'connect');
    const lit = TW.Y.filter((y) => y.score != null).length, gap = TW.C ? TW.C.items.find((x) => !x[1]) : null;
    if (TW.Y.length) add('body', 'twin', `${lit} of ${TW.Y.length} body systems in your twin have your data${gap ? `. Next to add: ${gap[0].charAt(0).toLowerCase()}${gap[0].slice(1)}` : ''}.`, 'twin');
    // coaching
    const items = safe(() => OS.protocol(s, sc), []), done = (s.protocolDone || {})[k] || {}, nd = items.filter((i) => done[i.id]).length, nx = items.find((i) => !done[i.id]);
    if (items.length) add('coach', 'check', `${nd} of ${items.length} protocol actions done${nx ? `. Next: ${nx.title}${nx.time ? ` at ${nx.time}` : ''}` : ''}.`, 'today');
    const ex = (s.training && s.training.session && s.training.session.exercises) || [];
    if (!paused && ex.length) { const all = ex.flatMap((e) => e.sets || []), dn = all.filter((x) => x.done).length; add('coach', 'training', `Today’s session: ${plural(ex.length, 'exercise')}, ${dn} of ${all.length} sets done.`, 'training'); }
    const tg = safe(() => OS.targets(s.profile)), pr = ((s.nutrition && s.nutrition.meals && s.nutrition.meals[k]) || []).reduce((a, m) => a + (Number(m.p) || 0), 0);
    if (tg && tg.p) add('coach', 'fuel', `${Math.round(pr)} of ${tg.p} g protein so far today.`, 'fuel');
    // life management
    if (OS.secretary) {
      const st = safe(() => OS.secretary.status(s)); if (st) add('life', 'secretary', /^Tasks, bills/.test(st[0]) ? 'Your Life manager is empty. Tell me a task in plain words, like “pay rent on the 1st of every month”, and I’ll add it.' : `Life manager: ${st[0]}.`, 'secretary', st[1] === 'warn' ? 'warn' : null);
      const top = safe(() => OS.secretary.next(3), []); if (top.length) add('life', 'check', `Top of your list: ${top.map((x) => `${x.t}${x.late ? ' (overdue)' : ''}`).join('; ')}.`, 'secretary');
      const soon = dayKey(addDays(new Date(), 3)), bills = safe(() => OS.secretary.calendar(), []).filter((e) => e.cat !== 'Task' && e.d >= k && e.d <= soon).sort((a, b) => a.d.localeCompare(b.d));
      if (bills.length) add('life', 'calendar', `Coming round: ${bills.slice(0, 3).map((e) => `${e.title} ${when(e.d)}`).join(', ')}${bills.length > 3 ? ` and ${bills.length - 3} more` : ''}.`, 'secretary');
    }
    const H = (s.life && s.life.habits) || []; if (H.length) add('life', 'target', `${H.filter((h) => (h.log || {})[k]).length} of ${plural(H.length, 'habit')} ticked today.`, 'life');
    if (OS.compass) { const c = safe(() => OS.compass.status(s)); if (c) add('life', 'compass', /^Set a goal/.test(c[0]) ? 'No goals set yet. Pick one part of life and I’ll plan the first week of actions.' : `Goals: ${c[0]}.`, 'compass'); }
    // health and care
    const U = safe(() => OS.care.upcoming(s, 7), []).filter((e) => !e.routine && !['Task', 'Bill', 'Life admin'].includes(e.cat));
    if (U.length) add('care', 'calendar', `This week: ${U.slice(0, 3).map((e) => `${e.title}${e.time ? ` at ${e.time}` : ''} ${when(e.d)}`).join('; ')}.`, 'care');
    const cu = safe(() => OS.areas.checkups(s), []).filter((c) => c.overdue);
    if (cu.length) add('care', 'calendar', `${cu.map((c) => c.label).join(', ')} ${cu.length === 1 ? 'is' : 'are'} due. Book ${cu.length === 1 ? 'it' : 'them'} from Care.`, 'care');
    const m = OS.meds ? safe(() => OS.meds.status(s)) : null; if (m && m[1] === 'warn') add('care', 'meds', `${m[0]}.`, 'meds', 'warn');
    // education
    const ls = OS.learn ? safe(() => OS.learn.status(s)) : null; if (ls) add('learn', 'learn', `Learn biology: ${ls[0].charAt(0).toLowerCase()}${ls[0].slice(1)}.`, 'learn');
    if (has('academy') && OS.academy) { const a = safe(() => OS.academy.status()); add('learn', 'academy', a ? `Myo Academy: ${a[0]}.` : 'Myo Academy has six lessons and five cases when you want to go deeper.', 'academy'); }
    // mind and growth
    const mood = ((s.life && s.life.mood) || {})[k];
    add('mind', 'mind', mood ? `Mood logged today${Number(mood.stress) >= 4 ? '. Stress is high: a five-minute breathing practice may help' : ''}.` : 'How are you today? A ten-second mood check helps me plan your day.', mood && Number(mood.stress) >= 4 && has('practice') ? 'practice' : 'mind');
    const pc = OS.practice ? safe(() => OS.practice.status()) : null; if (pc) add('mind', 'wave', `Mind-body practice: ${pc[0].charAt(0).toLowerCase()}${pc[0].slice(1)}.`, 'practice');
    return out;
  }
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  const spoken = (items, n = 6) => `${greet()}. Here’s your day. ${items.slice(0, n).map((x) => x.t).join(' ')}`;

  /* ── asking: plain words understood on this device, routed to the page that owns them ── */
  const SYS_WORDS = [
    ['heart', /\b(heart|cholesterol|apob|ldl|blood pressure|circulation|cardiovascular)\b/i],
    ['fitness', /\b(lungs?|breathing capacity|vo2|fitness|endurance|stamina)\b/i],
    ['metabolic', /\b(metabolism|metabolic|blood sugar|glucose|a1c|insulin|waist)\b/i],
    ['liver', /\bliver\b/i], ['kidneys', /\bkidneys?\b/i],
    ['brain', /\b(brain|mood|memory|focus|b12|omega)\b/i],
    ['recovery', /\b(sleep|recovery|hrv|tired|fatigue|rested)\b/i],
    ['hormones', /\b(hormones?|thyroid|testosterone|cortisol|tsh)\b/i],
    ['inflammation', /\b(inflammation|immune|immunity|crp|ferritin)\b/i],
    ['muscle', /\b(muscles?|lean mass)\b/i], ['bone', /\b(bones?|vitamin d|calcium|magnesium)\b/i]
  ];
  // words that come before everything else, wherever the twin is asked (this page or the twin on every page)
  function urgent(q) {
    if (/\b(suicid\w*|kill myself|end my life|self[- ]?harm|hurt myself|want to die|better off dead)\b/i.test(q))
      return { say: 'I’m really glad you told me. If you might act on these thoughts, call or text 988 in the US, or your local emergency number, right now. You don’t have to go through this alone.', go: 'emergency', label: 'Open Emergency', crisis: true };
    if (OS.voice && OS.voice.matchHelp && safe(() => OS.voice.matchHelp(q), false))
      return { say: 'Opening Emergency. If anyone is in danger, call your local emergency number now.', go: 'emergency', label: 'Open Emergency', now: true };
    if (/\b(chest (?:pain|hurts|tightness)|heart attack|(?:can'?t|cannot|can’t|hard to|struggling to) breathe|having a stroke|face (?:is )?droop\w*|passed out|unconscious|overdos\w*|bleeding (?:a lot|badly|heavily)|severe allergic|anaphyla\w*)\b/i.test(q) && !/^\s*(?:please\s+)?(?:learn|teach|explain|tell me about|what (?:is|are|causes) (?:an? |the )?(?:chest|heart attack|stroke|overdos|anaphyl|severe)|how (?:do|can|to) .*prevent)|\b(?:risk of|family history of|history of)\b/i.test(q))
      return { say: 'That can be an emergency. If it is happening now, call 911 or your local emergency number. Don’t wait for me. Emergency has the call button and first-aid steps.', go: 'emergency', label: 'Open Emergency', crisis: true };
    return null;
  }
  function route(q, s, sc) {
    const P = prefs(), lower = q.toLowerCase(), R = OS.procedure ? safe(() => OS.procedure.recovery(s)) : null, paused = !!(R && R.phase === 'recovering');
    const ai = has('coach') ? q : null;
    const u = urgent(q); if (u) return u;
    // a task, said the way you'd say it: "remind me to call the dentist Friday", "pay rent on the 1st of every month $1,200"
    const tm = /^(?:please\s+)?(?:add|remind me(?: to)?|remember(?: to)?|to ?do:?|task:?|note to self:?|don'?t let me forget(?: to)?)\s+(.+)$/i.exec(q);
    const verb = /^(?:pay|call|email|text|book|buy|renew|cancel|pick up|drop off|schedule|send|return|file|post|order)\b/i.test(q);
    if ((tm || verb) && OS.secretary && OS.secretary.capture) {
      const x = safe(() => OS.secretary.capture(tm ? tm[1] : q));
      if (x) { const due = x.due ? (/^(today|tomorrow)$/i.test(x.due) ? x.due.toLowerCase() : x.due) : ''; return { say: `Added to your Life manager: “${x.t}”${due ? `, due ${due}${x.time ? ` at ${x.time}` : ''}` : ', in your inbox'}${x.rep ? `, ${x.rep}` : ''}${x.amt != null ? `, $${Number(x.amt).toLocaleString(undefined, { minimumFractionDigits: x.amt % 1 ? 2 : 0, maximumFractionDigits: 2 })}` : ''}.${x.masked ? ' I hid a long number in it.' : ''}`, go: 'secretary', label: 'Open Life manager' }; }
    }
    if (/\b(dose|dosage|should i (?:take|stop|start)|stop taking|start taking|prescri\w*|medication|medicines?|pills?|supplements?|peptides?)\b/i.test(q))
      return { say: 'I can’t advise on medicines, supplements or doses. Your prescriber or pharmacist can. I can show your medicine log and when refills are due.', go: has('meds') ? 'meds' : 'care', label: 'Open medicines' };
    if (/\b(invest\w*|stocks?|crypto\w*|should i buy|retire\w*|401k|mortgage|loan)\b/i.test(q))
      return { say: 'I don’t give financial advice. I can keep your bills, subscriptions and spending organised in the Life manager.', go: 'secretary', label: 'Open Life manager' };
    if (/\b(?:are|r) (?:you|u) (?:conscious|sentient|alive|self[- ]aware|aware|real|a person|human)\b|\b(?:conscious\w*|sentien\w*)\b/i.test(q))
      return { say: `No. I’m not conscious, and I have no feelings or experiences. What I do have is a model of myself: what I sense about you, where my attention is, how sure I am and what I can’t know. The Awareness tab shows it.`, tab: 'aware' };
    if (/\b(what do you know about me|how sure are you|confiden\w*|blind spots?|what can'?t you (?:see|know)|your attention|awareness)\b/i.test(lower)) {
      const TW = twin(s), A = aware(s, sc, TW, points(s, sc, TW)), low = A.conf.filter((c) => c.lvl === 'None' || c.lvl === 'Low').map((c) => c.n.toLowerCase());
      return { say: `I’m sensing ${A.on} of ${A.total} sources about you.${A.att.length ? ` My attention is on ${A.att[0][0]}.` : ''}${low.length ? ` I’m least sure about ${low.slice(0, 2).join(' and ')}.` : ''} The Awareness tab shows the rest.`, tab: 'aware' };
    }
    if (/\b(dashboard|data points?|all my data|my genes|genotypes?|blueprint)\b/i.test(lower)) {
      const TW = twin(s), n = points(s, sc, TW).length; T.db = 'all'; T.dsrc = 'all';
      return { say: n ? `Here’s your dashboard: ${plural(n, 'data point')} from your labs, body, DNA and gut, round your twin. Tap any card to open its page.` : 'Your dashboard is empty for now. Add lab results, a wearable or a DNA file and they’ll appear round your twin.', view: 'dash' };
    }
    if (/\b(?:myo )?chip\b|\bimplant\w*\b|\bpatch\b/i.test(lower))
      return { say: 'The Myo Chip is a concept, not a product yet: one small sealed chip that sits on the skin, with no needle, insertion or injection. It moves between four docks (chest, ear, limb and belly) and would feed your twin heart, breathing, brain-wave, muscle and gut signals. The squares on your dashboard show where it would sit.', view: 'dash', go: has('chip') ? 'chip' : null, label: 'Open the Myo Chip design' };
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you)\b/i.test(q) && q.length < 40)
      return { say: /thank/i.test(q) ? 'Any time. Tell me what else you need.' : `${greet()}. I’m ${P.name}, your twin. Ask me to plan your day, add a task, coach you or teach you something.` };
    if (/\b(brief\w*|plan my day|my day|today|what'?s (on|up|next)|morning)\b/i.test(lower)) {
      const items = brief(s, sc, twin(s)); return { say: spoken(items, 4), tab: 'today' };
    }
    if (/\b(this week|my week|calendar|schedule|upcoming|next few days)\b/i.test(lower)) {
      const E = week(s), n = E.length; return { say: n ? `${plural(n, 'thing')} in the next seven days. First: ${E.slice(0, 2).map((e) => `${e.title} ${when(e.d)}`).join(', then ')}.` : 'Nothing is booked for the next seven days.', tab: 'week' };
    }
    const sysHit = SYS_WORDS.find(([, re]) => re.test(q));
    if (sysHit) {
      const TW = twin(s), y = TW.Y.find((z) => z.k === sysHit[0]), L = LAYERS.find((l) => l[3].includes(sysHit[0]));
      if (y) {
        const parts = (y.parts || []).map((p) => p.k);
        return { say: parts.length ? `${y.n}: your twin has ${plural(parts.length, 'reading')} here (${parts.slice(0, 4).join(', ')}). It’s a planning model from your data, not a diagnosis. Open the twin to try what-ifs.` : `${y.n}: no data in your twin yet. A blood test or a wearable fills this in.`, go: 'twin', label: 'Open Digital twin', focus: L ? L[0] : null, ai };
      }
    }
    if (/\b(coach|workout|train\w*|exercise|session|gym|lift\w*|run|cardio|stretch\w*|mobility)\b/i.test(lower)) {
      if (paused) return { say: `Hard training is paused while you recover from ${R.name}. Follow the plan your surgical team gave you; your procedure page tracks the recovery.`, go: has('surgery') ? 'surgery' : 'mode', label: 'Open procedure care' };
      const ex = (s.training && s.training.session && s.training.session.exercises) || [];
      return { say: `${sc.readiness != null ? `Readiness is ${Math.round(sc.readiness)}. ` : ''}${ex.length ? `Today’s session has ${plural(ex.length, 'exercise')}: ${ex.slice(0, 3).map((e) => e.name).filter(Boolean).join(', ')}.` : 'No session is planned yet; Training builds one for today.'}`, go: 'training', label: 'Open Training', focus: 'muscle', ai };
    }
    if (/\b(teach|learn\w*|lesson|study|quiz|course|class|academy)\b/i.test(lower)) {
      const ls = OS.learn ? safe(() => OS.learn.status(s)) : null;
      return { say: ls && ls[1] !== 'muted' ? `${ls[0]}. Pick up where you left off in Learn biology.` : 'Learn biology has twelve short units, from molecules to your whole body, using your own numbers where it can.', go: 'learn', label: 'Open Learn biology', focus: 'nerve' };
    }
    if (/\b(goals?|habits?|decide|decision|priorit\w*)\b/i.test(lower)) {
      const c = OS.compass ? safe(() => OS.compass.status(s)) : null;
      return { say: c && !/^Set a goal/.test(c[0]) ? `Goals: ${c[0]}. Goals and decisions plans the week’s actions.` : 'No goals set yet. Goals and decisions turns one goal in any part of life into a week of actions.', go: 'compass', label: 'Open Goals' };
    }
    if (/\b(tasks?|to-?dos?|overdue|bills?|admin|errands?|money|budget|spending|subscriptions?)\b/i.test(lower)) {
      const st = OS.secretary ? safe(() => OS.secretary.status(s)) : null, top = OS.secretary ? safe(() => OS.secretary.next(3), []) : [];
      return { say: `${st ? `${st[0]}.` : ''}${top.length ? ` Top of your list: ${top.map((x) => x.t).join('; ')}.` : ' Your list is clear.'}`, go: 'secretary', label: 'Open Life manager' };
    }
    if (/\b(doctor|appointments?|check-?ups?|dentist|dental|eye exam|optician|hearing|care|screenings?|refills?|visit|clinic)\b/i.test(lower)) {
      const U = safe(() => OS.care.upcoming(s, 30), []).filter((e) => !e.routine && !['Task', 'Bill', 'Life admin'].includes(e.cat)), cu = safe(() => OS.areas.checkups(s), []).filter((c) => c.overdue);
      return { say: `${U.length ? `Next: ${U.slice(0, 2).map((e) => `${e.title} ${when(e.d)}`).join(', then ')}.` : 'Nothing booked in the next 30 days.'}${cu.length ? ` Due: ${cu.map((c) => c.label.toLowerCase()).join(', ')}.` : ''}`, go: 'care', label: 'Open Care' };
    }
    if (/\b(stress\w*|anxious|anxiety|calm|meditat\w*|breath(e|ing)|mindset|journal|lonely|sad|overwhelm\w*)\b/i.test(lower))
      return { say: 'Let’s slow down. Mind-body practice has breathing and meditation from one minute up, and Mind lets you note how you feel.', go: has('practice') ? 'practice' : 'mind', label: 'Open practice', focus: 'nerve' };
    return { say: ai && (window.MYO_CONFIG || {}).myoAi !== 'off' ? 'That one needs a fuller answer. Myo AI coach can take it, with only your summary numbers.' : 'I’m not sure which desk that belongs to. Try “plan my day”, “add …”, “coach me” or “teach me”.', ai: (window.MYO_CONFIG || {}).myoAi === 'off' ? null : ai };
  }
  function week(s) {
    const k = dayKey(), until = dayKey(addDays(new Date(), 6));
    return safe(() => OS.care.upcoming(s, 7), []).filter((e) => !e.routine && e.d >= k && e.d <= until).sort((a, b) => a.d.localeCompare(b.d) || String(a.time || '99').localeCompare(String(b.time || '99')));
  }

  /* ── voice and the hologram's state, changed in place so its animation keeps running ── */
  const LABEL = { idle: 'Ready', speaking: 'Speaking', listening: 'Listening', thinking: 'Thinking' };
  function setState(st) { T.st = st; const el = document.getElementById('ts-stage'); if (el) el.dataset.st = st; const l = document.getElementById('ts-st'); if (l) l.textContent = LABEL[st] || ''; }
  function setLine(t) { T.line = t; const el = document.getElementById('ts-say'); if (el) el.textContent = t; }
  const canSpeak = () => !!(OS.voice && (OS.voice.canSpeak || (OS.caps && OS.caps.tts)));
  function speak(t) {
    setLine(t); if (!canSpeak()) return;
    setState('speaking');
    OS.voice.say(t).then(() => { if (T.st === 'speaking') setState('idle'); });
  }
  function hush() { if (OS.voice) OS.voice.hush(); if (T.st === 'speaking') setState('idle'); }
  function wire() {
    const d = OS.caps && OS.caps.dictation; if (!d || T.wired) return d;
    T.wired = true;
    d.onPartial(({ text }) => { if (!T.listening || OS.current !== 'twinsec') return; const i = document.getElementById('ts-q'); if (i) i.value = `${T.base} ${text}`.trim(); });
    d.onFinal(({ text }) => { if (!T.listening || OS.current !== 'twinsec') return; if (OS.sos && OS.sos.heard && OS.sos.heard(text, 'twinsec')) return; T.base = `${T.base} ${text}`.trim(); const i = document.getElementById('ts-q'); if (i) i.value = T.base; });
    d.onState(({ state }) => {
      if (OS.current !== 'twinsec') return;
      const was = T.listening; if (state === 'listening') { if (was) setState('listening'); return; }
      if (!was) return;
      T.listening = false; if (OS.voice) OS.voice.releaseMic('twinsec'); setState('idle'); markMic();
      const i = document.getElementById('ts-q'), q = ((i && i.value) || T.base).trim(); T.base = ''; if (i) i.value = '';
      if (q) { T.fromVoice = true; respond(q); }
    });
    return d;
  }
  function markMic() { document.querySelectorAll('[data-act="ts-mic"]').forEach((b) => { b.setAttribute('aria-pressed', T.listening); b.classList.toggle('on', T.listening); const sp = b.querySelector('span'); if (sp) sp.textContent = T.listening ? 'Stop and send' : 'Talk'; }); }
  function respond(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!q) return;
    const s = OS.state, sc = OS.scores(s), r = route(q, s, sc), voice = T.fromVoice; T.fromVoice = false;
    T.log = T.log.concat([{ who: 'you', t: q }, { who: 'twin', t: r.say, go: r.go && has(r.go) ? r.go : null, label: r.label, ai: r.ai || null, crisis: !!r.crisis }]).slice(-12);
    if (r.focus !== undefined && r.focus !== null) T.focus = r.focus;
    if (r.tab) T.tab = r.tab;
    if (r.view) T.view = r.view;
    T.line = r.say;
    if (r.now && r.go) { OS.go(r.go); return; }
    OS.render();
    if (voice || prefs().talk) speak(r.say);
  }

  /* ── pieces ── */
  const CHIPS = ['Plan my day', 'Add call the dentist on Friday', 'Coach me', 'Teach me something', 'What’s this week?', 'How is my sleep?', 'What do you know about me?', 'Show my dashboard'];
  function stage(s, sc, TW, L, items) {
    const P = prefs(), lit = L.filter((l) => l.on).length, d = OS.caps && OS.caps.dictation, line = T.line || `${greet()}. I’m ${P.name}, your twin. ${items.length ? items[0].t : 'Ask me anything about your day.'}`;
    return `<section class="card ts-stage${P.still ? ' still' : ''}" id="ts-stage" data-st="${T.st}" aria-label="${esc(P.name)}, your twin">
      ${viewSwitch()}
      <div class="ts-holo-wrap">
        <div class="ts-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}"${T.focus ? ` data-focus="${T.focus}"` : ''} role="img" aria-label="Hologram of your twin. ${lit} of ${L.length} body-system layers lit because Myo has your data there.">${HOLO.svg()}</div>
        <div class="ts-wave" aria-hidden="true">${'<i></i>'.repeat(11)}</div>
        <p class="ts-tag">Lit where Myo has your data · a planning model, not a medical image</p>
      </div>
      <div class="ts-side">
        <div class="ts-who"><span class="ts-name">${esc(P.name)}</span><span class="ts-st" id="ts-st">${LABEL[T.st] || 'Ready'}</span></div>
        <p class="ts-say" id="ts-say" aria-live="polite">${esc(line)}</p>
        <div class="ts-btns">
          ${canSpeak() ? `<button class="btn sm" data-act="ts-brief">${icon('speaker', 15)}<span> Read my day aloud</span></button><button class="btn ghost sm" data-act="ts-hush">${icon('pause', 15)}<span> Stop</span></button>` : ''}
          ${d ? `<button class="btn ghost sm" data-act="ts-mic" aria-pressed="${T.listening}">${icon('mic', 15)}<span>${T.listening ? 'Stop and send' : 'Talk'}</span></button>` : ''}
        </div>
        <form class="ts-ask" data-submit="ts-ask" autocomplete="off"><label for="ts-q" class="sr">Tell ${esc(P.name)} what you need</label>
          <input id="ts-q" name="q" maxlength="300" placeholder="Tell ${esc(P.name)} what you need" enterkeyhint="send"><button class="btn sm" type="submit">${icon('send', 15)}<span class="sr">Send</span></button></form>
        <div class="ts-chips">${CHIPS.map((c) => `<button type="button" data-act="ts-try" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        ${T.log.length ? `<ol class="ts-log" aria-label="Conversation">${T.log.slice(-6).map((m) => `<li class="${m.who}"><span>${esc(m.t)}</span>${m.who === 'twin' && (m.go || m.ai) ? `<span class="ts-acts">${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}${m.ai && !m.crisis ? `<button class="btn ghost sm" data-act="ts-ai" data-q="${esc(m.ai)}">${icon('coach', 14)} Ask Coach</button>` : ''}</span>` : ''}</li>`).join('')}</ol>` : ''}
        <div class="ts-lg" role="group" aria-label="Body-system layers">${L.map((l) => `<button type="button" data-act="ts-layer" data-l="${l.k}" aria-pressed="${T.focus === l.k}" style="--c:${l.c}"><i></i><b>${esc(l.n)}</b><small>${l.on ? 'your data' : 'no data yet'}</small></button>`).join('')}</div>
      </div>
    </section>`;
  }
  function focusCard(L) {
    const l = L.find((x) => x.k === T.focus); if (!l) return '';
    return `<section class="card ts-focus" style="--c:${l.c}"><div class="card-h"><h2><i class="ts-dotc"></i>${esc(l.n)}</h2><button class="link small" data-act="ts-layer" data-l="${l.k}">Show all layers</button></div>
      <p class="small">${l.parts.length ? `Your twin reads ${esc(l.parts.join(', '))} here.` : 'Your twin has no data here yet.'} The light shows where Myo has your data, not whether anything is good or bad.</p>
      <div class="ar-links"><a class="btn ghost sm" href="#twin">${icon('twin', 14)} Open Digital twin</a>${l.go !== 'twin' ? `<a class="btn ghost sm" href="#${l.go}">${icon(OS.views[l.go].icon, 14)} Open ${esc(OS.views[l.go].title)}</a>` : ''}</div></section>`;
  }
  const DESK_LINKS = {
    body: ['twin', 'record', 'insights', 'whole', 'lifeos', 'optimize'],
    coach: ['training', 'exercises', 'ar', 'recovery', 'fuel', 'techlab', 'coach'],
    life: ['secretary', 'compass', 'care', 'family', 'work', 'journal', 'office'],
    care: ['care', 'meds', 'record', 'report', 'emergency'],
    learn: ['learn', 'pathways', 'academy', 'explorer', 'atlas', 'doctor', 'evidence', 'aibio'],
    mind: ['mind', 'practice', 'mindset', 'sleep', 'social']
  };
  const DESK_WHAT = {
    body: 'Keeps your twin current and tells you what to add next so it learns you faster.',
    coach: 'Plans training, food and recovery around how your body is today, and steps back after surgery.',
    life: 'Captures tasks in plain words, keeps bills and renewals on time, and turns goals into a week of actions.',
    care: 'Tracks appointments, check-ups and refills, and gets you ready for each visit.',
    learn: 'Teaches your own body, from molecules to whole systems, with your numbers wherever it can.',
    mind: 'Checks in on mood and stress and points you to a practice that fits the time you have.'
  };
  function todayTab(items) {
    if (!items.length) return '<section class="card"><p class="small muted">Every desk is switched off in settings. Turn one on under How it works.</p></section>';
    const by = DESKS.map(([k, n]) => [k, n, items.filter((x) => x.desk === k)]).filter((g) => g[2].length);
    return `<section class="card"><div class="card-h"><h2>Your briefing</h2>${canSpeak() ? `<button class="link small" data-act="ts-brief">Read it aloud</button>` : ''}</div>
      ${by.map(([k, n, xs]) => `<h3 class="ts-desk">${esc(n)}</h3><ul class="ts-brief">${xs.map((x) => `<li class="${x.tone === 'warn' ? 'warn' : ''}"><span class="ts-ic">${icon(x.ic, 17)}</span><p>${esc(x.t)}</p>${x.go ? `<a class="btn ghost sm" href="#${x.go}">Open</a>` : '<span></span>'}</li>`).join('')}</ul>`).join('')}
      <p class="fine">Built on this device from your own pages each time you open it. Nothing here is a diagnosis; readings are coloured only by whether they need your attention today, never as an alarm.</p></section>`;
  }
  function desksTab(s) {
    const P = prefs();
    return `<div class="ts-desks">${DESKS.map(([k, n]) => {
      const links = DESK_LINKS[k].filter(has);
      return `<section class="card"><div class="card-h"><h2>${esc(n)}</h2>${P.desks[k] ? pill('good', 'In your briefing') : pill('muted', 'Off')}</div><p class="small">${esc(DESK_WHAT[k])}</p>
        <div class="ar-links">${links.map((r) => `<a class="btn ghost sm" href="#${r}">${icon(OS.views[r].icon, 14)} ${esc(OS.views[r].title)}</a>`).join('')}</div></section>`;
    }).join('')}</div>`;
  }
  function weekTab(s) {
    const E = week(s), days = [...Array(7)].map((_, i) => dayKey(addDays(new Date(), i)));
    return `<section class="card"><div class="card-h"><h2>The next seven days</h2>${E.length ? `<button class="btn ghost sm" data-act="ts-ics">${icon('calendar', 14)} Add to my calendar</button>` : ''}</div>
      ${days.map((d) => { const xs = E.filter((e) => e.d === d); return `<div class="ts-day"><h3>${d === days[0] ? 'Today' : d === days[1] ? 'Tomorrow' : esc(new Date(`${d}T12:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))}</h3>${xs.length ? `<ul>${xs.map((e) => `<li><span class="num">${esc(e.time || '')}</span><span>${esc(e.title)}</span>${pill('muted', esc(e.cat || ''))}${e.go && has(e.go) ? `<a class="link small" href="#${e.go}">Open</a>` : ''}</li>`).join('')}</ul>` : '<p class="fine">Nothing booked.</p>'}</div>`; }).join('')}
      <p class="fine">From Care and calendar: appointments, check-ups, tasks, bills and goal actions. Daily routines are left out to keep it short; they stay on Care.</p></section>`;
  }
  function howTab() {
    const P = prefs();
    return `<div class="grid g-2">
      <section class="card"><h2>How your twin works</h2>
        <ul class="ts-how">
          <li><b>One twin, every desk.</b> It reads the pages Myo already has (your twin, Today, Training, Life manager, Goals, Care, Learn biology, Mind) and briefs you from them. It keeps no copy of your data.</li>
          <li><b>Understood on your device.</b> What you type or say is matched to a desk here, on your device. “Add …” and “remind me to …” become tasks in the Life manager.</li>
          <li><b>Myo AI only when you ask.</b> Anything else can go to Myo AI coach with one tap, under its usual rule: summary numbers only, never your Life manager, Goals, Mind or DNA text.</li>
          <li><b>The hologram.</b> A gender-neutral figure drawn from your twin. A layer lights up when Myo has your data for that system. It never shows good or bad colours and never raises an alarm.</li>
          <li><b>What it never does.</b> Diagnose, advise on medicines, supplements or doses, or give financial advice. After surgery it keeps hard training paused until your surgical team clears you.</li>
          <li><b>Voice.</b> Speech is turned into words by your browser’s speech service (Google in Chrome, Microsoft in Edge, Apple in Safari) or by Claude. Myo keeps only the words, never a recording.</li>
          <li><b>Dashboard.</b> Every data point Myo holds (labs, body measures, DNA and gut) floats round your twin, linked to the body system it belongs to. Filter by Optimal, Opportunity or Plans paused, or search the list. It’s a wellness summary, not a diagnosis.</li>
          <li><b>Awareness, not consciousness.</b> The Awareness tab is the twin’s model of itself: what it senses about you, where its attention is, how sure it is and what it can’t know. It isn’t conscious and has no feelings.</li>
          <li><b>Myo Chip docks.</b> The squares on the dashboard mark where the needle-free Myo Chip would sit (chest, ear, limb and belly). It’s a design, not a product: nothing is measured by it yet.</li>
          <li><b>Privacy.</b> Only these settings are stored, on this device. The conversation is kept for this visit only and is never stored or sent.</li>
        </ul></section>
      <section class="card"><h2>Settings</h2>
        <form class="stack-sm" data-submit="ts-set">
          <label class="field">Your twin’s name<input name="name" maxlength="24" value="${esc(P.name)}"></label>
          <fieldset class="ts-fs"><legend>Desks in your briefing</legend>${DESKS.map(([k, n]) => `<label class="ts-chk"><input type="checkbox" name="d_${k}" ${P.desks[k] ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset>
          <label class="ts-chk"><input type="checkbox" name="talk" ${P.talk ? 'checked' : ''}> Read typed replies aloud too</label>
          <label class="ts-chk"><input type="checkbox" name="still" ${P.still ? 'checked' : ''}> Keep the hologram still (less motion)</label>
          <button class="btn sm" type="submit">Save settings</button>
        </form></section></div>`;
  }

  OS.register('twinsec', {
    title: 'Twin secretary', icon: 'twinsec',
    mount(root) {
      const q = root && root.querySelector('#ts-dq'), list = root && root.querySelector('#ts-dp');
      if (q && list) q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); list.querySelectorAll('li[data-q]').forEach((li) => { li.hidden = !!v && !li.dataset.q.includes(v); }); });
      return () => { if (location.hash.slice(1) === 'twinsec') return; hush(); if (T.listening) { T.listening = false; const d = OS.caps && OS.caps.dictation; if (d) d.stop().catch(() => {}); if (OS.voice) OS.voice.releaseMic('twinsec'); } T.st = 'idle'; };
    },
    render(s, sc) {
      const TW = twin(s), L = layerData(TW.Y), items = brief(s, sc, TW);
      const pts = points(s, sc, TW), tabs = [['today', 'Today'], ['desks', 'Desks'], ['week', 'Week'], ['aware', 'Awareness'], ['how', 'How it works']], tab = tabs.some((x) => x[0] === T.tab) ? T.tab : 'today';
      const body = tab === 'desks' ? desksTab(s) : tab === 'week' ? weekTab(s) : tab === 'aware' ? awareTab(s, sc, TW, pts) : tab === 'how' ? howTab() : todayTab(items);
      return `${OS.ui.head('Your digital twin, your life secretary', 'Twin secretary', `A hologram of you, built from your own data, that briefs you, coaches you, teaches you and keeps life admin moving. Type or talk to it.${s.sample ? ' You are looking at the sample member’s data.' : ''}`, `<a class="btn ghost sm" href="#twin">${icon('twin', 14)} Digital twin</a>`)}
        ${T.view === 'dash' ? dashStage(s, sc, TW, L, pts) : `${stage(s, sc, TW, L, items)}${focusCard(L)}`}
        <div class="seg kt-tabs" role="tablist" aria-label="Twin secretary">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" data-act="ts-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });

  OS.act('ts-tab', (el) => { T.tab = el.dataset.t; OS.render(); if (el.closest && el.closest('#ts-stage')) { const b = document.querySelector('[role="tablist"][aria-label="Twin secretary"]'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  OS.act('ts-view', (el) => { T.view = el.dataset.v === 'dash' ? 'dash' : 'sec'; OS.render(); });
  OS.act('ts-dsrc', (el) => { T.dsrc = el.dataset.s || 'all'; OS.render(); });
  OS.act('ts-dfilt', (el) => { T.db = el.dataset.b || 'all'; OS.render(); });
  OS.act('ts-pause', () => { T.pause = !T.pause; OS.render(); });
  OS.act('ts-dreset', () => { T.db = 'all'; T.dsrc = 'all'; T.pause = false; T.docks = true; OS.render(); });
  OS.act('ts-docks', () => { T.docks = !T.docks; OS.render(); });
  OS.act('ts-ask', (f) => { const q = String(new FormData(f).get('q') || ''); respond(q); const i = document.getElementById('ts-q'); if (i) i.focus(); });
  OS.act('ts-try', (el) => respond(el.dataset.q));
  OS.act('ts-layer', (el) => { T.focus = T.focus === el.dataset.l ? null : el.dataset.l; OS.render(); });
  OS.act('ts-brief', () => { const s = OS.state, items = brief(s, OS.scores(s), twin(s)); speak(spoken(items)); });
  OS.act('ts-hush', () => hush());
  OS.act('ts-ai', (el) => { const q = el.dataset.q; OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q); }, 150); });
  // must start straight from the click: nothing awaited before d.start()
  OS.act('ts-mic', () => {
    const d = wire(); if (!d) return;
    if (!T.listening) {
      hush(); const i = document.getElementById('ts-q'); T.base = i ? i.value.trim() : ''; T.listening = true;
      if (OS.voice) OS.voice.claimMic('twinsec'); setState('listening'); markMic();
      d.start().catch((e) => { T.listening = false; if (OS.voice) OS.voice.releaseMic('twinsec'); setState('idle'); markMic(); if (e && e.code === 'not_granted') { OS.caps.dictation = null; OS.toast('Microphone access was declined. You can still type.'); OS.render(); } });
    } else d.stop().catch(() => {});
  });
  OS.act('ts-ics', () => {
    const E = week(OS.state); if (!E.length || !OS.care || !OS.care.ics) return;
    const text = OS.care.ics(E.map((e) => ({ d: e.d, time: e.time, dur: 30, title: e.title, where: e.where, desc: 'From Myo' }))), name = `myo-week-${dayKey()}.ics`, dl = OS.caps && OS.caps.downloads;
    if (dl) { dl.save({ filename: name, data: text }).then(() => OS.toast('Calendar file saved')).catch(() => {}); return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Calendar file downloaded: open it to add the week');
  });
  OS.act('ts-set', (f) => {
    const fd = new FormData(f), desks = {}; DESKS.forEach(([k]) => { desks[k] = fd.get(`d_${k}`) === 'on'; });
    write({ ...read(), name: String(fd.get('name') || '').replace(/[<>]/g, '').trim().slice(0, 24) || 'Myo', desks, talk: fd.get('talk') === 'on', still: fd.get('still') === 'on' });
    OS.render(); OS.toast('Settings saved on this device');
  });

  OS.twinsec = {
    read, points,
    // for the twin that follows the member around (js/twinlive.js): its name and settings, the hologram drawing, the
    // day’s lines, and an answer to a request, understood on this device by the same rules as this page
    prefs, urgent, holo: () => HOLO.svg(), lit: (s) => layerData(twin(s).Y).filter((l) => l.on).map((l) => l.k),
    lines: (s) => brief(s, OS.scores(s), twin(s)), greet,
    ask(q) { q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!q) return null; const r = route(q, OS.state, OS.scores(OS.state)); return { ...r, go: r.go && has(r.go) ? r.go : null }; },
    // the twin figure with the Myo Chip docks, for the Myo chip page
    figure(on) { return `<div class="ts-holo ts-fig" data-on="${esc((on || []).join(' '))}">${HOLO.dashSvg(docksSvg(), '-210 -70 420 960')}</div>`; },
    // the hologram lit where Myo has data, and its layers (name, colour, page, lit), for the Health dashboard (js/dashboard.js)
    body(s) { const L = layerData(twin(s).Y); return { html: `<div class="ts-holo dsh-holo" data-on="${L.filter((l) => l.on).map((l) => l.k).join(' ')}" role="img" aria-label="Hologram of your body. ${L.filter((l) => l.on).length} of ${L.length} body-system layers lit because Myo has your data there.">${HOLO.svg()}</div>`, layers: L }; },
    mark() { return `<svg viewBox="-70 -70 140 140" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true"><rect x="-62" y="-62" width="124" height="124" rx="30" fill="${HOLO.C.navy}" stroke="${HOLO.C.ice}" stroke-opacity=".7" stroke-width="2"/>${[-34, -12, 12, 34].map((p) => `<path d="M${p} -62v-6M${p} 62v6M-62 ${p}h-6M62 ${p}h6" stroke="${HOLO.C.sky}" stroke-width="3" stroke-linecap="round"/>`).join('')}<g>${HOLO.dial(36, { sw: 5, ticks: 48 })}</g><circle r="9" fill="${HOLO.C.teal}"/></svg>`; },
    status(s) { const TW = twin(s), lit = TW.Y.filter((y) => y.score != null).length; return TW.Y.length ? [`${lit} of ${TW.Y.length} systems lit · ask me anything`, lit >= 6 ? 'good' : 'muted'] : ['Your twin, briefing your day', 'muted']; }
  };
})();
