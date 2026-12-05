/* ═══ MYO — HEALTH GRAPH: everything Myo knows, drawn as one network ═══
   Nodes: days, journal entries, tags, pages linked from the journal, lab tests and scans, daily signals (sleep diary,
   check-ins, meals, sensor sessions), symptoms, training (exercises and sessions), medicines (days a dose was ticked)
   and habits (days done). Edges: an item and the day it happened, an entry and its #tags and [[links]], and a thin
   time line through the days. Built on the device from the record; nothing is sent anywhere.
   Colour marks one of three families (your notes, body data, what you do) and shape marks the type, so identity never
   rests on colour alone. Family colours are the validated wearables set (dataviz validator, all pairs, light #ffffff
   and dark #0a1530). Every node is also reachable from the lists beside the graph, for keyboards and screen readers.
   Force layout, pan, zoom and drag are hand-written on a canvas: no library. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, fmtDate } = OS;
  const GX = { range: 30, off: {}, sel: null };
  const RANGES = [14, 30, 90];
  const FAM = [['Days', '--muted'], ['Your notes', '--wv-oura'], ['Body data', '--wv-whoop'], ['What you do', '--wv-health']];
  const TYPES = {
    day: [0, 'dot', 'Days', 'Day'],
    entry: [1, 'circle', 'Journal entries', 'Journal entry'], tag: [1, 'diamond', 'Tags', 'Tag'], page: [1, 'square', 'Pages you linked', 'Page'],
    lab: [2, 'triangle', 'Lab tests and scans', 'Lab test or scan'], signal: [2, 'tridown', 'Daily signals', 'Daily signal'], symptom: [2, 'cross', 'Symptoms', 'Symptom'],
    training: [3, 'star', 'Training', 'Training'], med: [3, 'hex', 'Medicines', 'Medicine'], habit: [3, 'ring', 'Habits', 'Habit']
  };
  const ORDER = ['entry', 'tag', 'page', 'lab', 'signal', 'symptom', 'training', 'med', 'habit', 'day'];
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const norm = (x) => String(x || '').trim().toLowerCase();
  const head = (t) => String(t || '').split(' · ')[0].trim();

  /* ── the network ── */
  function build(s, range) {
    const N = new Map(), L = new Map(), from = dayKey(addDays(new Date(), -range + 1)), to = dayKey();
    const inR = (d) => !!d && d >= from && d <= to;
    const node = (id, type, label, extra) => { let n = N.get(id); if (!n) { n = { id, type, label: String(label || '').slice(0, 60), deg: 0, ...(extra || {}) }; N.set(id, n); } return n; };
    const link = (a, b, w = 1, spine) => { if (!a || !b || a.id === b.id) return; const k = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id; if (!L.has(k)) L.set(k, { a: a.id, b: b.id, w, spine: !!spine }); };
    const day = (d) => node('d:' + d, 'day', d === to ? 'Today' : fmtY(d), { d, route: 'logbook' });

    // journal: entries, their #tags and [[links]]
    const JR = OS.journal, JE = JR ? JR.ensure(s).entries : [], TG = JR ? JR.targets(s) : [];
    JE.forEach((e) => { if (!inR(e.d)) return; const n = node('e:' + e.id, 'entry', JR.titleOf(e), { ref: e.id, route: 'journal', d: e.d }); link(n, day(e.d)); JR.tagsOf(e.text).forEach((t) => link(n, node('t:' + t, 'tag', '#' + t, { tag: t, route: 'journal' }), 1.2)); });
    JE.forEach((e) => {
      const n = N.get('e:' + e.id); if (!n) return;
      JR.linksOf(e.text).forEach((name) => {
        const t = JR.resolve(s, name, TG); if (!t) return; let m = null;
        if (t.kind === 'entry') { const te = JE.find((x) => x.id === t.id); m = node('e:' + t.id, 'entry', t.name, { ref: t.id, route: 'journal', d: te && te.d }); if (te && inR(te.d)) link(m, day(te.d)); }
        else if (t.kind === 'page') m = node('p:' + t.route, 'page', t.name, { route: t.route });
        else if (t.kind === 'med') m = node('m:' + norm(t.name), 'med', t.name, { route: 'meds' });
        else if (t.kind === 'exercise') m = node('x:' + norm(t.name), 'training', t.name, { route: 'training' });
        else if (t.kind === 'marker') m = node('l:' + t.id, 'lab', t.name, { route: t.route === 'biology' ? 'biology' : 'record', ref: t.id });
        link(n, m, 1.4);
      });
    });
    // lab tests: every result day (the 24 scored markers and the Health record's other tests)
    (s.markers || []).forEach((m) => (m.history || []).forEach(([d, v]) => { if (inR(d) && (!OS.plausible || OS.plausible(m.id, v))) link(node('l:' + m.id, 'lab', m.name, { route: 'biology', ref: m.id }), day(d)); }));
    const RL = (s.record && s.record.labs) || {};
    Object.entries(RL).forEach(([id, rows]) => (rows || []).forEach(([d]) => { if (!inR(d) || (s.markers || []).some((m) => m.id === id)) return; const nm = OS.record && OS.record.nameOf ? OS.record.nameOf(id) : id; link(node('l:' + id, 'lab', nm, { route: 'record', ref: id }), day(d)); }));
    // training: exercises from the logger; sessions without exercise detail; Motion Lab, rehab, recovery
    const TH = (s.training && s.training.hist) || {}, exDays = new Set();
    Object.entries(TH).forEach(([name, H]) => (H || []).forEach((h) => { if (!inR(h.d)) return; exDays.add(h.d); link(node('x:' + norm(name), 'training', name, { route: 'training' }), day(h.d)); }));
    const LB = OS.logbook ? OS.logbook.entries(s) : [];
    LB.forEach((e) => {
      if (!inR(e.day) || e.go === 'journal') return;
      const t = head(e.title);
      if (e.cat === 'training') { if (e.go === 'training' && exDays.has(e.day)) return; link(node('x:s:' + norm(t), 'training', t, { route: e.go || 'training' }), day(e.day)); }
      else if (e.cat === 'symptom') link(node('s:' + norm(t), 'symptom', t, { route: 'logbook' }), day(e.day));
      else if (e.cat === 'scan') link(node('l:scan:' + norm(t), 'lab', t, { route: e.go || 'logbook' }), day(e.day));
      else if (e.cat === 'food') link(node('g:food', 'signal', 'Meals', { route: e.go || 'fuel' }), day(e.day));
      else if (['body', 'sleep', 'mind'].includes(e.cat)) link(node('g:' + e.cat + ':' + norm(t), 'signal', t, { route: e.go || 'logbook' }), day(e.day));
    });
    // medicines: days a dose was ticked
    const meds = (s.record && s.record.hist && s.record.hist.meds) || [];
    meds.forEach((m) => { if (!m || !m.name) return; Object.keys(m.taken || {}).forEach((d) => { if (inR(d) && (m.taken[d] || []).length) link(node('m:' + norm(m.name), 'med', m.name, { route: 'meds' }), day(d), 0.8); }); });
    // habits: days done
    ((s.life && s.life.habits) || []).forEach((h) => Object.entries(h.log || {}).forEach(([d, v]) => { if (v && inR(d)) link(node('h:' + h.id, 'habit', h.name, { route: 'life' }), day(d), 0.8); }));
    // a thin time line through the days
    const days = [...N.values()].filter((n) => n.type === 'day').sort((a, b) => a.d.localeCompare(b.d));
    for (let i = 1; i < days.length; i++) link(days[i - 1], days[i], 0.5, true);
    const links = [...L.values()];
    links.forEach((l) => { if (l.spine) return; N.get(l.a).deg++; N.get(l.b).deg++; });
    return { nodes: [...N.values()], links, from, to };
  }

  /* ── drawing ── */
  function shapePath(c, shape, x, y, r) {
    c.beginPath();
    if (shape === 'circle' || shape === 'dot' || shape === 'ring') c.arc(x, y, r, 0, Math.PI * 2);
    else if (shape === 'square') c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
    else if (shape === 'diamond') { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.2, y); c.lineTo(x, y + r * 1.2); c.lineTo(x - r * 1.2, y); c.closePath(); }
    else if (shape === 'triangle') { c.moveTo(x, y - r * 1.2); c.lineTo(x + r * 1.1, y + r * 0.8); c.lineTo(x - r * 1.1, y + r * 0.8); c.closePath(); }
    else if (shape === 'tridown') { c.moveTo(x, y + r * 1.2); c.lineTo(x + r * 1.1, y - r * 0.8); c.lineTo(x - r * 1.1, y - r * 0.8); c.closePath(); }
    else if (shape === 'hex') { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); } c.closePath(); }
    else if (shape === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.55 : r * 1.25; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
    else if (shape === 'cross') { const w = r * 0.42, l = r * 1.15; [[1, 1], [1, -1]].forEach(([p, q]) => { c.moveTo(x - l * p + w * q * 0.7, y - l * q - w * p * 0.7); c.lineTo(x + l * p + w * q * 0.7, y + l * q - w * p * 0.7); c.lineTo(x + l * p - w * q * 0.7, y + l * q + w * p * 0.7); c.lineTo(x - l * p - w * q * 0.7, y - l * q + w * p * 0.7); c.closePath(); }); }
  }
  const svgShape = (type, col) => {
    const sh = TYPES[type][1], s = 7;
    const p = sh === 'square' ? `<rect x="2" y="2" width="10" height="10"/>` : sh === 'diamond' ? `<path d="M7 0.5 13.5 7 7 13.5 0.5 7z"/>` : sh === 'triangle' ? `<path d="M7 1 13 12H1z"/>` : sh === 'tridown' ? `<path d="M7 13 13 2H1z"/>`
      : sh === 'hex' ? `<path d="M7 0.8 12.5 4v6.2L7 13.3 1.5 10.2V4z"/>` : sh === 'star' ? `<path d="M7 0.5 8.8 5.2 13.6 5.4 9.8 8.4 11.1 13.2 7 10.5 2.9 13.2 4.2 8.4 0.4 5.4 5.2 5.2z"/>` : sh === 'cross' ? `<path d="M2.4 0.6 7 5.2 11.6 0.6 13.4 2.4 8.8 7 13.4 11.6 11.6 13.4 7 8.8 2.4 13.4 0.6 11.6 5.2 7 0.6 2.4z"/>`
      : sh === 'ring' ? `<circle cx="7" cy="7" r="4.6" style="fill:none;stroke:${col};stroke-width:2.4"/>` : `<circle cx="7" cy="7" r="${sh === 'dot' ? 3.5 : 5.5}"/>`;
    return `<svg class="gx-sw" viewBox="0 0 14 14" width="${s * 2}" height="${s * 2}" aria-hidden="true" style="fill:${col}">${p}</svg>`;
  };
  const radius = (n) => (n.type === 'day' ? 3.2 : Math.min(15, 4.5 + Math.sqrt(n.deg) * 1.7));
  // never smaller on screen than 2.6 px for a day and 5 px for anything else, however far the view is zoomed out
  const rOn = (n, k) => Math.max(radius(n), (n.type === 'day' ? 2.6 : 5) / k);

  function Graph(wrap, G, onSelect) {
    const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d'), tip = wrap.querySelector('.gx-tip');
    const nodes = G.nodes, byId = new Map(nodes.map((n) => [n.id, n])), links = G.links.map((l) => ({ ...l, A: byId.get(l.a), B: byId.get(l.b) }));
    const nb = new Map(nodes.map((n) => [n.id, new Set()])); links.forEach((l) => { nb.get(l.a).add(l.b); nb.get(l.b).add(l.a); });
    let W = 0, H = 0, dpr = 1, k = 1, tx = 0, ty = 0, alpha = 1, raf = 0, hover = null, sel = null, drag = null, fitted = false, moved = false;
    const cols = () => { const cs = getComputedStyle(document.documentElement), g = (v, f) => cs.getPropertyValue(v).trim() || f; return { fam: FAM.map(([, v]) => g(v, '#888')), line: g('--line-2', '#999'), fg: g('--fg', '#111'), bg: g('--card-2', g('--bg', '#fff')), accent: g('--accent', '#2a78d6') }; };
    // start: days on a time line across the middle, everything else near the day it belongs to
    const dayNodes = nodes.filter((n) => n.type === 'day').sort((a, b) => a.d.localeCompare(b.d));
    const tall = wrap.clientWidth < Math.min(680, Math.max(380, wrap.clientWidth * 0.62)) * 1.05;
    dayNodes.forEach((n, i) => { const a = (i / Math.max(1, dayNodes.length - 1) - 0.5) * 520, b = Math.sin(i * 0.7) * 24; n.x = tall ? b : a; n.y = tall ? a : b; });
    nodes.forEach((n) => { if (n.type === 'day') return; const ns = [...nb.get(n.id)].map((id) => byId.get(id)).filter((m) => m.type === 'day'); const a = ns.length ? ns.reduce((t, m) => t + (tall ? m.y : m.x), 0) / ns.length : 0, b = (Math.random() - 0.5) * 220, c = a + (Math.random() - 0.5) * 120; n.x = tall ? b : c; n.y = tall ? c : b; n.vx = 0; n.vy = 0; });
    dayNodes.forEach((n) => { n.vx = 0; n.vy = 0; });
    function size() { const w = wrap.clientWidth, h = Math.round(Math.min(680, Math.max(380, w * 0.62))); dpr = window.devicePixelRatio || 1; W = w; H = h; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; if (!fitted) fit(); draw(); }
    function fit() {
      if (!nodes.length) return; let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      nodes.forEach((n) => { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
      const pad = 40, kk = Math.min((W - pad * 2) / Math.max(1, x1 - x0), (H - pad * 2) / Math.max(1, y1 - y0), 2.2);
      k = Math.max(0.2, kk); tx = W / 2 - ((x0 + x1) / 2) * k; ty = H / 2 - ((y0 + y1) / 2) * k;
    }
    function tick() {
      const n = nodes.length, cx = 0, cy = 0;
      for (let i = 0; i < n; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < n; j++) {
          const b = nodes[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 > 160000) continue; if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
          const f = (alpha * (a.type === 'day' && b.type === 'day' ? 120 : 260)) / d2;
          a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
        }
      }
      links.forEach((l) => {
        const a = l.A, b = l.B, dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const len = l.spine ? 22 : a.type === 'day' || b.type === 'day' ? 46 : 58, s = (l.spine ? 0.25 : 0.06 * l.w) * alpha, f = ((d - len) / d) * s;
        const ba = (b.deg + 1) / (a.deg + b.deg + 2);
        a.vx += dx * f * ba; a.vy += dy * f * ba; b.vx -= dx * f * (1 - ba); b.vy -= dy * f * (1 - ba);
      });
      nodes.forEach((p) => {
        p.vx += (cx - p.x) * 0.002 * alpha; p.vy += (cy - p.y) * 0.004 * alpha;
        if (p.fx != null) { p.x = p.fx; p.y = p.fy; p.vx = 0; p.vy = 0; return; }
        p.vx *= 0.62; p.vy *= 0.62; p.x += p.vx; p.y += p.vy;
      });
    }
    function loop() { tick(); alpha += (0.001 - alpha) * 0.03; if (!fitted && alpha < 0.12) { fitted = true; if (!moved) fit(); } const go = alpha > 0.004 || drag; if (!go && !moved) fit(); draw(); raf = go ? requestAnimationFrame(loop) : 0; }
    function reheat(a) { alpha = Math.max(alpha, a); if (!raf) raf = requestAnimationFrame(loop); }
    function draw() {
      if (!W) return; const C = cols(), focus = sel || hover, near = focus ? nb.get(focus.id) : null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(tx, ty); ctx.scale(k, k);
      ctx.lineWidth = 1 / k;
      links.forEach((l) => {
        const on = focus && (l.a === focus.id || l.b === focus.id);
        ctx.globalAlpha = focus ? (on ? 0.95 : 0.08) : l.spine ? 0.35 : 0.45; ctx.strokeStyle = on ? C.accent : C.line; ctx.lineWidth = (on ? 1.6 : l.spine ? 1.4 : 1) / k;
        ctx.beginPath(); ctx.moveTo(l.A.x, l.A.y); ctx.lineTo(l.B.x, l.B.y); ctx.stroke();
      });
      nodes.forEach((n) => {
        const [fam, sh] = TYPES[n.type], r = rOn(n, k), dim = focus && n !== focus && !near.has(n.id);
        ctx.globalAlpha = dim ? 0.18 : n.type === 'day' ? 0.75 : 1;
        shapePath(ctx, sh, n.x, n.y, r);
        if (sh === 'ring') { ctx.lineWidth = 2.4 / Math.max(k, 0.6); ctx.strokeStyle = C.fam[fam]; ctx.stroke(); }
        else { ctx.fillStyle = C.fam[fam]; ctx.fill(); ctx.lineWidth = 1.5 / k; ctx.strokeStyle = C.bg; ctx.stroke(); }
        if (n === sel) { ctx.globalAlpha = 1; ctx.lineWidth = 2 / k; ctx.strokeStyle = C.fg; ctx.beginPath(); ctx.arc(n.x, n.y, r + 4 / k + 2, 0, Math.PI * 2); ctx.stroke(); }
      });
      // labels: the focus and its neighbours, otherwise the best-connected items; text ink with a halo, no overlaps
      ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = 11.5; ctx.font = `500 ${fs}px Inter, system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const cand = focus ? [focus, ...[...near].map((id) => byId.get(id))] : nodes.filter((n) => n.type !== 'day').sort((a, b) => b.deg - a.deg).slice(0, 14);
      const boxes = [];
      cand.forEach((n) => {
        const sx = n.x * k + tx, sy = n.y * k + ty, r = rOn(n, k) * k; if (sx < -50 || sx > W + 50 || sy < -20 || sy > H + 20) return;
        const t = n.label, w = ctx.measureText(t).width; let x = sx + r + 5; if (x + w > W - 4) x = sx - r - 5 - w; if (x < 4) x = Math.max(4, Math.min(W - 4 - w, sx + r + 5)); const b = [x - 2, sy - fs / 2 - 2, x + w + 2, sy + fs / 2 + 2];
        if (boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]))) return; boxes.push(b);
        ctx.lineWidth = 3.5; ctx.strokeStyle = C.bg; ctx.strokeText(t, x, sy); ctx.fillStyle = C.fg; ctx.fillText(t, x, sy);
      });
    }
    const toWorld = (px, py) => [(px - tx) / k, (py - ty) / k];
    function hit(px, py) { const [x, y] = toWorld(px, py); let best = null, bd = Infinity; nodes.forEach((n) => { const r = rOn(n, k) + 5 / k, d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < r * r && d < bd) { bd = d; best = n; } }); return best; }
    function showTip(n, px, py) {
      if (!n) { tip.hidden = true; return; }
      tip.hidden = false; tip.innerHTML = `<b>${esc(n.label)}</b><span>${esc(TYPES[n.type][3])} · ${n.deg} link${n.deg === 1 ? '' : 's'}</span>`;
      const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.left = Math.min(W - tw - 6, Math.max(6, px + 14)) + 'px'; tip.style.top = Math.max(6, py - th - 10) + 'px';
    }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let down = null;
    cv.addEventListener('pointerdown', (e) => { const [px, py] = pos(e), n = hit(px, py); down = { px, py, n, tx, ty, moved: false }; cv.setPointerCapture(e.pointerId); if (n) { moved = true; drag = n; n.fx = n.x; n.fy = n.y; reheat(0.25); } });
    cv.addEventListener('pointermove', (e) => {
      const [px, py] = pos(e);
      if (down) {
        if (Math.abs(px - down.px) + Math.abs(py - down.py) > 4) down.moved = true;
        if (drag) { const [x, y] = toWorld(px, py); drag.fx = x; drag.fy = y; reheat(0.2); }
        else if (down.moved) { moved = true; tx = down.tx + px - down.px; ty = down.ty + py - down.py; draw(); }
        showTip(null); return;
      }
      const n = hit(px, py); if (n !== hover) { hover = n; cv.style.cursor = n ? 'pointer' : 'grab'; draw(); } showTip(n, px, py);
    });
    const end = () => { if (!down) return; const d = down; down = null; if (drag) { drag.fx = null; drag.fy = null; drag = null; reheat(0.05); } if (!d.moved) select(d.n || null); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', () => { if (!down && hover) { hover = null; draw(); } showTip(null); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const [px, py] = pos(e); zoomAt(px, py, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    function zoomAt(px, py, f) { moved = true; const nk = Math.min(6, Math.max(0.15, k * f)); tx = px - ((px - tx) * nk) / k; ty = py - ((py - ty) * nk) / k; k = nk; draw(); }
    function select(n, center) {
      sel = n; GX.sel = n ? n.id : null; hover = null; showTip(null); draw(); onSelect(n, n ? [...nb.get(n.id)].map((id) => byId.get(id)) : []);
      if (n && center) { moved = true; tx = W / 2 - n.x * k; ty = H / 2 - n.y * k; draw(); }
    }
    const ro = new ResizeObserver(() => size()); ro.observe(wrap); size();
    raf = requestAnimationFrame(loop);
    return {
      byId, select: (id, center) => select(byId.get(id) || null, center), zoom: (f) => zoomAt(W / 2, H / 2, f), fit: () => { moved = false; fit(); draw(); },
      destroy: () => { cancelAnimationFrame(raf); ro.disconnect(); }
    };
  }

  /* ── page ── */
  function selHTML(n, near) {
    if (!n) return '<p class="muted small">Tap a shape in the graph, or an item in a list, to see what it connects to.</p>';
    const groups = {}; near.forEach((m) => { (groups[m.type] = groups[m.type] || []).push(m); });
    const open = n.type === 'day' ? `<a class="btn ghost sm" href="#logbook">Open the log book</a>` : n.type === 'entry' ? `<button class="btn ghost sm" data-act="jr-open" data-id="${esc(n.ref)}">Open entry</button>` : n.type === 'tag' ? `<button class="btn ghost sm" data-act="jr-tag" data-tag="${esc(n.tag)}">See entries tagged ${esc(n.label)}</button>` : n.route ? `<a class="btn ghost sm" href="#${esc(n.route)}">Open ${esc((OS.views[n.route] || {}).title || 'page')}</a>` : '';
    return `<div class="gx-selh">${svgShape(n.type, `var(${FAM[TYPES[n.type][0]][1]})`)}<div><b>${esc(n.label)}</b><span class="muted small block">${esc(TYPES[n.type][3])} · ${n.deg} link${n.deg === 1 ? '' : 's'}</span></div></div>
      ${open}
      ${ORDER.filter((t) => groups[t]).map((t) => `<p class="gx-gl small muted">${esc(TYPES[t][2])}</p><div class="gx-nbs">${groups[t].sort((a, b) => (t === 'day' ? b.d.localeCompare(a.d) : b.deg - a.deg)).slice(0, 24).map((m) => `<button class="gx-nb" data-gx="${esc(m.id)}">${esc(m.label)}</button>`).join('')}${groups[t].length > 24 ? `<span class="muted small">+${groups[t].length - 24}</span>` : ''}</div>`).join('')}`;
  }

  let live = null;
  OS.register('graph', {
    title: 'Health graph', icon: 'graph',
    render(s) {
      const G = build(s, GX.range), cnt = {}; G.nodes.forEach((n) => { cnt[n.type] = (cnt[n.type] || 0) + 1; });
      const shown = G.nodes.filter((n) => !GX.off[n.type]), items = shown.filter((n) => n.type !== 'day');
      const edges = G.links.filter((l) => !l.spine).length;
      const top = items.slice().sort((a, b) => b.deg - a.deg).slice(0, 10);
      return `${OS.ui.head('How your data connects', 'Health graph', `Last ${GX.range} days · ${items.length} items · ${edges} links`, `<a class="btn ghost" href="#journal">${icon('journal', 16)} Journal</a>`)}
      ${OS.ui.sampleBanner ? OS.ui.sampleBanner(s) : ''}
      <div class="gx-bar">
        <span class="tr-chips" role="group" aria-label="Time range">${RANGES.map((r) => `<button class="tr-chip" data-act="gx-range" data-v="${r}" aria-pressed="${GX.range === r}">${r} days</button>`).join('')}</span>
        <span class="gx-legend" role="group" aria-label="Show or hide each kind of item">${ORDER.filter((t) => cnt[t]).map((t) => `<button class="gx-lg" data-act="gx-type" data-t="${t}" aria-pressed="${!GX.off[t]}">${svgShape(t, `var(${FAM[TYPES[t][0]][1]})`)}${esc(TYPES[t][2])} <span class="muted num">${cnt[t]}</span></button>`).join('')}</span>
      </div>
      <div class="grid g-2-1">
        <div class="stack">
          ${items.length ? `<section class="card gx-card"><div class="gx-wrap"><canvas role="img" aria-label="Health graph: ${items.length} items from the last ${GX.range} days joined by ${edges} links. The lists beside it hold the same items."></canvas><div class="gx-tip" hidden></div>
            <div class="gx-zoom"><button class="icon-btn" data-gxz="in" aria-label="Zoom in">${icon('plus', 16)}</button><button class="icon-btn" data-gxz="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="btn ghost sm" data-gxz="fit">Fit</button></div></div>
            <p class="fine">Drag to move around, scroll or use + and − to zoom, drag a shape to pull it. Colour shows the family (blue your notes, orange body data, green what you do, grey days); shape shows the kind.</p></section>`
          : `<section class="card"><h2>Nothing to connect yet</h2><p class="small">In the last ${GX.range} days Myo has no journal entries, workouts, lab results, check-ins, doses or habits to draw${Object.keys(GX.off).some((t) => GX.off[t]) ? ' with the kinds you have switched on' : ''}. Write a <a href="#journal">journal entry</a> or log a workout and it shows up here.</p></section>`}
          <details class="card gx-list"><summary class="card-h"><h2>Everything as a list</h2><span class="muted small">${items.length} items</span></summary>
            <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Item</th><th>Kind</th><th class="num">Links</th></tr></thead><tbody>${items.slice().sort((a, b) => b.deg - a.deg || a.label.localeCompare(b.label)).slice(0, 300).map((n) => `<tr><td><button class="gx-nb" data-gx="${esc(n.id)}">${esc(n.label)}</button></td><td class="small">${esc(TYPES[n.type][3])}</td><td class="num">${n.deg}</td></tr>`).join('')}</tbody></table></div></details>
        </div>
        <div class="stack">
          <section class="card"><div class="card-h"><h2>Selected</h2></div>
            <label class="sr" for="gx-q">Find an item</label><input id="gx-q" type="search" placeholder="Find an item" autocomplete="off">
            <div id="gx-sel" aria-live="polite">${selHTML(null, [])}</div></section>
          ${top.length ? `<section class="card"><div class="card-h"><h2>Most connected</h2></div><ol class="gx-top">${top.map((n) => `<li><button class="gx-nb" data-gx="${esc(n.id)}">${svgShape(n.type, `var(${FAM[TYPES[n.type][0]][1]})`)}${esc(n.label)}</button><span class="num muted">${n.deg}</span></li>`).join('')}</ol></section>` : ''}
          <p class="fine">Drawn on this device from your record: journal entries and their #tags and [[links]], lab results, check-ins, sleep diary, meals, symptoms, training, doses you ticked and habits. A link means two things share a day or a mention. It doesn't mean one caused the other.</p>
        </div>
      </div>`;
    },
    mount(root, s) {
      const wrap = root.querySelector('.gx-wrap'), out = root.querySelector('#gx-sel');
      const G = build(s, GX.range); G.nodes = G.nodes.filter((n) => !GX.off[n.type]); const keep = new Set(G.nodes.map((n) => n.id)); G.links = G.links.filter((l) => keep.has(l.a) && keep.has(l.b));
      const onSel = (n, near) => { if (out) out.innerHTML = selHTML(n, near); };
      live = wrap ? Graph(wrap, G, onSel) : null;
      const pick = (id) => { if (live && live.byId.has(id)) live.select(id, true); };
      const clicks = (e) => {
        const b = e.target.closest('[data-gx]'); if (b) { pick(b.dataset.gx); if (wrap) wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
        const z = e.target.closest('[data-gxz]'); if (z && live) { if (z.dataset.gxz === 'fit') live.fit(); else live.zoom(z.dataset.gxz === 'in' ? 1.3 : 1 / 1.3); }
      };
      const box = root.querySelector('.grid'); if (box) box.addEventListener('click', clicks);
      const q = root.querySelector('#gx-q');
      if (q) q.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const v = norm(q.value); if (!v || !live) return; const m = G.nodes.filter((n) => norm(n.label).includes(v)).sort((a, b) => (norm(a.label) === v ? -1 : 0) - (norm(b.label) === v ? -1 : 0) || b.deg - a.deg)[0]; if (m) pick(m.id); else if (out) out.innerHTML = `<p class="muted small">Nothing called "${esc(q.value)}" in the last ${GX.range} days.</p>`; });
      if (GX.sel && live && live.byId.has(GX.sel)) live.select(GX.sel); else GX.sel = null;
      return () => { if (live) live.destroy(); live = null; if (box) box.removeEventListener('click', clicks); };
    }
  });
  OS.act('gx-range', (el) => { const v = +el.dataset.v; if (RANGES.includes(v)) { GX.range = v; OS.render(); } });
  OS.act('gx-type', (el) => { const t = el.dataset.t; GX.off[t] = !GX.off[t]; OS.render(); });

  OS.graph = {
    build,
    status(s) { const G = build(s, 30), items = G.nodes.filter((n) => n.type !== 'day').length, e = G.links.filter((l) => !l.spine).length; return items ? [`${items} items, ${e} links in 30 days`, 'good'] : null; }
  };
})();
