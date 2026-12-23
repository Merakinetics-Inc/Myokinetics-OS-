/* Myo page scripts, bundle 1: 30 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[1] = [[4,"core.js"],[609,"native.js"],[710,"anatomy.js"],[805,"health.js"],[1409,"sections.js"],[1419,"modmenu.js"],[1485,"coremenu.js"],[1656,"train.js"],[2190,"videos.js"],[2314,"formrules.js"],[3074,"exlib.js"],[3327,"ar.js"],[3722,"scan.js"],[4184,"athlete.js"],[4505,"enhance.js"],[4675,"longevity.js"],[4977,"wearables.js"],[5477,"imaging.js"],[6149,"function.js"],[6329,"augment.js"],[6529,"anatomy3d.js"],[7139,"onboard.js"],[7332,"welcome.js"],[7473,"setup.js"],[7806,"recovery.js"],[8084,"pt.js"],[8221,"sleep.js"],[8554,"looks.js"],[8996,"connect.js"],[9568,"avatar.js"]];
try {
/* ═══════════════════════════════════════════════════════════════════
   MYOKINETICS OS v4 — CORE
   State store · persistence adapter · score engine · protocol engine
   · router · DOM helpers. Every view module registers into OS.views.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── helpers ─────────────────────────────────────────────────────── */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const uid = () => Math.random().toString(36).slice(2, 9);
  const dayKey = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtDate = (k) => new Date(k + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const fmt = (n, d = 0) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: d });

  function spark(vals, w = 120, h = 32, opts = {}) {
    if (!vals.length) return '';
    const min = opts.min ?? Math.min(...vals), max = opts.max ?? Math.max(...vals);
    const span = max - min || 1, pad = 3;
    const pts = vals.map((v, i) => [pad + (i * (w - pad * 2)) / Math.max(1, vals.length - 1), h - pad - ((v - min) / span) * (h - pad * 2)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ` L${pts[pts.length - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`;
    const last = pts[pts.length - 1];
    const col = opts.color || 'var(--accent)';
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
      <path d="${area}" fill="${col}" opacity=".12"/>
      <path d="${line}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.6" fill="${col}"/></svg>`;
  }

  function ring(value, size = 120, stroke = 9, label = '') {
    const none = value == null || !Number.isFinite(Number(value));
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - (none ? 0 : clamp(value, 0, 100)) / 100);
    return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(label)} ${none ? 'not scored yet' : Math.round(value) + ' of 100'}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  }

  const pill = (status, text) => `<span class="pill pill-${status}">${esc(text)}</span>`;

  /* ── icons (24px stroke) ─────────────────────────────────────────── */
  const ICONS = {
    flame: '<path d="M12 3c.6 3.200 4.800 5 4.800 10.200A4.900 4.900 0 0 1 12 18.500a4.900 4.900 0 0 1-4.800-5.300c0-2 1-3.400 2-4.500.2 1.500.9 2.300 1.700 2.600C10.500 8.500 10.800 5.500 12 3z"/><path d="M7 21h10"/>',
    moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
    today: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    biology: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6"/><path d="M17 3c0 6-10 6-10 12"/><path d="M8.5 7h7M8.5 17h7"/>',
    training: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
    machines: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M12 15v3"/>',
    ar: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="9" r="2"/><path d="M12 11v4M9 13l3-1 3 1M10 19l2-4 2 4"/>',
    gym: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 12h7v9M14 3v6h7"/>',
    fuel: '<path d="M12 21c-4 0-7-3-7-7 0-5 7-11 7-11s7 6 7 11c0 4-3 7-7 7z"/>',
    life: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    coach: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>',
    system: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="8.5" y="14" width="7" height="7"/><path d="M6.5 10v2h11v-2M12 12v2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    rotate: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    office: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    partners: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    consult: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M6 14h3l1.5-3 3 6 1.5-3h3"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
    send: '<path d="M4 12l16-8-6 16-2-7z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    athlete: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 21h6M10 17h4"/>',
    wearable: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.5l1.5 1"/>',
    imaging: '<rect x="3" y="3" width="18" height="18" rx="3"/><ellipse cx="12" cy="12" rx="5" ry="7"/><path d="M12 5v14M7.5 9.5h9M7.5 14.5h9"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
    mirror: '<rect x="5" y="2" width="14" height="20" rx="3"/><circle cx="12" cy="7" r="2"/><path d="M12 9v6M9 11.5h6M9 13.5h6M10 19l2-4 2 4"/>',
    function: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    augment: '<rect x="7" y="7" width="10" height="10" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
    longevity: '<path d="M6 3h12M6 21h12"/><path d="M7 3v2a5 5 0 0 0 10 0V3M7 21v-2a5 5 0 0 1 10 0v2"/>',
    stack: '<path d="M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z"/><path d="M7 7l7 7"/>',
    body: '<circle cx="12" cy="4.2" r="2.1"/><path d="M12 6.6v7.2M7.5 9.2c1.6.8 3 1.2 4.5 1.2s2.9-.4 4.5-1.2M9.6 21l2.4-7.2 2.4 7.2"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5h4v5"/>',
    recovery: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    looks: '<path d="M12 3l2.2 5.6L20 11l-5.8 2.4L12 19l-2.2-5.6L4 11l5.8-2.4z"/><path d="M19 3v4M17 5h4"/>',
    alert: '<path d="M12 4L2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    sleep: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M16 3h3l-3 4h3"/>',
    pt: '<path d="M7 3v6a5 5 0 0 0 10 0V3M12 14v7M9 21h6"/><circle cx="12" cy="9" r="1.5"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.7 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.1-4-7.4-9-7.4z"/><circle cx="7.5" cy="11" r="1.1"/><circle cx="10.2" cy="7.3" r="1.1"/><circle cx="14.6" cy="7.3" r="1.1"/><circle cx="17" cy="11" r="1.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    myo: '<circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.3"/><path d="M12 7.8V3.5M12 16.2v4.3M7.8 12H3.5M16.2 12h4.3M9 9 6 6M15 15l3 3"/><circle cx="12" cy="3" r=".9"/><circle cx="21" cy="12" r=".9"/><circle cx="3" cy="12" r=".9"/><circle cx="12" cy="21" r=".9"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    report: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 15.5h7M9 19h4"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    kitchen: '<path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M2 11h20M9 4c0 1.5 1 1.5 1 3M13 4c0 1.5 1 1.5 1 3"/>',
    motion: '<circle cx="13" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M11 15l1-5 4 2 3-1M12 10l-4 1-2 3"/><path d="M3 8h3M2 12h3"/>',
    pathway: '<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.2 6h9.6M6.2 8l4.6 8M17.8 8l-4.6 8"/>',
    evidence: '<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4"/><circle cx="11" cy="13" r="3"/><path d="M13.2 15.2 16 18"/>',
    score: '<path d="M4.5 16a8 8 0 1 1 15 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.3"/>',
    mode: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/><path d="M4 12h3M17 12h3"/>',
    mind: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/><path d="M3 12.5h4.5l1.8-2.6 2.6 5 1.9-3.2h7.2"/>',
    stream: '<circle cx="4.5" cy="12" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="19.5" cy="12" r="2"/><path d="M6.2 10.8 10.3 7.2M6.2 13.2l4.1 3.6M13.7 7.2l4.1 3.6M13.7 16.8l4.1-3.6"/>',
    logbook: '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v18M11 8h4.5M11 12h4.5M11 16h3"/>',
    twin: '<circle cx="7.5" cy="5" r="2.2"/><path d="M7.5 8v6M4.5 11h6M7.5 14l-2 6M7.5 14l2 6"/><circle cx="16.5" cy="5" r="2.2" stroke-dasharray="2 1.6"/><path d="M16.5 8v6M13.5 11h6M16.5 14l-2 6M16.5 14l2 6" stroke-dasharray="2 1.6"/>',
    surgery: '<path d="M4 20l9.5-9.5"/><path d="M13.5 10.5l5-5a2 2 0 0 1 2.8 2.8l-5 5z"/><path d="M5 5h4M7 3v4"/>',
    face: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="9.5" cy="10" r=".8"/><circle cx="14.5" cy="10" r=".8"/><path d="M9 14.5c1.6 1.4 4.4 1.4 6 0"/>',
    cases: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M9 3.5h6v3H9z"/><path d="M8 11h3M8 15h3"/><path d="m13.5 11.5 1.5 1.5 3-3"/><path d="m13.5 15.5 1.5 1.5 3-3"/>',
    academy: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3V11"/><path d="M21.5 9v5"/>',
    insights: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/><circle cx="19" cy="6" r="2.5"/><path d="M17.2 7.8 15 10"/>',
    cycle: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 7.6 5.5"/><circle cx="19.6" cy="9.5" r="1.6"/><path d="M12 9.5c1.5 1.7 2.2 2.9 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-.9.7-2.1 2.2-3.8z"/>',
    env: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14M3.8 3.8l1 1M11.2 11.2l1 1M3.8 12.2l1-1M11.2 4.8l1-1"/><path d="M10 20h9a3 3 0 0 0 0-6 4.5 4.5 0 0 0-8.6-1.5A3.8 3.8 0 0 0 10 20z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17h2"/>',
    phone: '<path d="M5 4h3.5l1.5 4.5-2.2 1.3a11 11 0 0 0 6.4 6.4l1.3-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/>',
    sos: '<path d="M12 3.5 21 19H3z"/><path d="M12 10v4.2M12 16.6v.4"/>',
    farm: '<path d="M12 21V11"/><path d="M12 11c0-3.5 2.5-6 6.5-6 0 3.8-2.6 6-6.5 6z"/><path d="M12 14c0-2.8-2-4.8-5.5-4.8 0 3 2.1 4.8 5.5 4.8z"/><path d="M4 21h16"/>',
    chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>',
    flow: '<path d="M3 8c3-2 6 2 9 0s6-2 9 0"/><path d="M3 16c3-2 6 2 9 0s6-2 9 0"/><path d="M7 12h9M13.5 9.5 16 12l-2.5 2.5"/>',
    ultrasound: '<rect x="9" y="2.5" width="6" height="7" rx="1.5"/><path d="M12 11.5 5.5 19a10 10 0 0 0 13 0z"/><path d="M9.5 16.5h5"/>',
    pregnancy: '<circle cx="11" cy="4.5" r="2"/><path d="M9.5 8.5c-1.2 2-1.2 4.5.5 6L9 21"/><path d="M12.5 8.5c3.4.8 5.4 3.6 4.4 6.5-.7 2.1-2.8 2.6-4.4 1.8l.5 4.2"/>',
    wave: '<path d="M3 12h5"/><path d="M11 8.5a4.5 4.5 0 0 1 0 7"/><path d="M14.5 5.5a9 9 0 0 1 0 13"/><path d="M18 3a12.5 12.5 0 0 1 0 18"/>',
    atlas: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><circle cx="12" cy="8.5" r="2"/><path d="M12 10.5v4.5M9.5 12.5h5"/>',
    scale: '<rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8 10.5a5 5 0 0 1 8 0"/><path d="M12 10.6l1.8-2.1"/>',
    bci: '<path d="M12 5.5a3 3 0 0 0-5.6-1.1A3 3 0 0 0 4 9a3 3 0 0 0 .4 5.3A3 3 0 0 0 8.6 19 2.6 2.6 0 0 0 12 18.4z"/><path d="M12 5.5a3 3 0 0 1 5.6-1.1A3 3 0 0 1 20 9"/><path d="M14 13h2l1.2-2.6 1.6 5 1.2-2.4H22"/>',
    dna: '<path d="M7 3c0 4.5 10 4.5 10 9s-10 4.5-10 9"/><path d="M17 3c0 4.5-10 4.5-10 9s10 4.5 10 9"/><path d="M8.6 4.6h6.8M8.6 19.4h6.8M8.3 12h7.4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
    cancer: '<path d="M12 13.2c-2.6-3-4-5.4-4-7.2a4 4 0 0 1 8 0c0 1.8-1.4 4.2-4 7.2z"/><path d="M12 13.2 7.5 21M12 13.2 16.5 21"/>',
    record: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M12 10.5v5M9.5 13h5"/>',
    organoid: '<circle cx="12" cy="12" r="8.5"/><circle cx="9.5" cy="10" r="1.6"/><circle cx="14.5" cy="9.5" r="1.3"/><circle cx="12.5" cy="14.5" r="1.6"/><path d="M10.8 11.2l1.3 1.9M13.4 10.4l-.6 2.6M3.5 12H1.5M22.5 12h-2M12 3.5V1.5M12 22.5v-2"/>',
    bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
    neural: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.7 7.1l3.3 3.3M6.7 16.9l3.3-3.3M14 10.4l3.3-3.3M14 13.6l3.3 3.3M7 6h10"/>',
    journal: '<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M10 8h5M10 12h5"/>',
    graph: '<circle cx="6" cy="7" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="17" r="2.6"/><circle cx="19.5" cy="16" r="1.6"/><path d="M8.2 7.8l2.6 7M16 7.3l-3 7.6M8.3 6.8l7.4-.6M14.6 16.7l3.3-.6"/>',
    meds: '<rect x="2.6" y="8.4" width="18.8" height="7.2" rx="3.6" transform="rotate(-40 12 12)"/><path d="M9.6 9.1l4.8 5.8"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2"/>',
    model: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="5.5" r="2"/><circle cx="12" cy="18.5" r="2"/><circle cx="19" cy="12" r="2"/><path d="M6.6 10.7 10.4 7M6.6 13.3l3.8 3.7M13.6 7l3.8 3.7M13.6 17l3.8-3.7M12 7.5v9"/>',
    aibio: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17" r="2.2"/><circle cx="12" cy="11" r="1.6"/><path d="M8 8l2.7 2.2M16 8l-2.7 2.2M12 12.6v2.2"/>',
    explorer: '<circle cx="12" cy="12" r="2.6"/><path d="M12 9.4V3.5M10 13.6l-5 4.5M14 13.6l5 4.5M9.6 11 4 9M14.4 11 20 9"/><circle cx="12" cy="3.5" r="1"/><circle cx="5" cy="18.1" r="1"/><circle cx="19" cy="18.1" r="1"/>',
    learn: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
    lungs: '<path d="M12 3.5V12M12 12l-2.2-2M12 12l2.2-2"/><path d="M9 7C6 7.2 4 10.5 4 15c0 2.8 1 4.5 2.8 4.5C8.6 19.5 10 18 10 15V9.5"/><path d="M15 7c3 .2 5 3.5 5 8 0 2.8-1 4.5-2.8 4.5-1.8 0-3.2-1.5-3.2-4.5V9.5"/>',
    immune: '<path d="M12 21v-8M12 13 7.5 8.5M12 13l4.5-4.5"/><path d="M5 11l4-4M15 7l4 4"/><circle cx="12" cy="13" r="1"/>',
    gut: '<path d="M7 4h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7a2.5 2.5 0 0 1 0 5h-4"/>',
    kidney: '<path d="M9 4c-3 0-5 3.5-5 8s2 8 5 8 4-2 4-4-1.5-2.5-1.5-4S13 9 13 7.5 11.5 4 9 4z"/><path d="M12.6 12h3.4c1.6 0 3 1.2 3 3v5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    sexual: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3.5 19.5c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/><path d="M15 14.2c.6-.2 1.3-.3 2-.3 2.4 0 4 1.8 4 4.6"/>',
    glass: '<path d="M7 3.5h10l-1 8a4 4 0 0 1-8 0l-1-8z"/><path d="M12 15.5v5M8.5 20.5h7M7.4 7h9.2"/>',
    work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5v-2A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
    family: '<circle cx="8" cy="6.5" r="2.5"/><circle cx="16" cy="6.5" r="2.5"/><circle cx="12" cy="13" r="1.8"/><path d="M4 19.5c0-3.5 1.6-6.5 4-6.5M20 19.5c0-3.5-1.6-6.5-4-6.5M9.5 20c0-2 1.1-3.6 2.5-3.6s2.5 1.6 2.5 3.6"/>',
    bag: '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/><circle cx="12" cy="12" r="0.9"/>',
    secretary: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 12l2 2 4-4"/><path d="M9 17h6"/>',
    bodyscan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="7.4" r="1.6"/><path d="M12 9.4v5M9.6 11.4h4.8M12 14.4l-1.5 3.4M12 14.4l1.5 3.4"/><path d="M6.5 12h11" stroke-dasharray="1.4 1.6"/>',
    chem: '<path d="M12 4.6a3.4 3.4 0 0 0-6.5 1.5A3.2 3.2 0 0 0 4 11.6a3.4 3.4 0 0 0 2.2 5.6A3.4 3.4 0 0 0 12 19z"/><path d="M12 4.6a3.4 3.4 0 0 1 6.5 1.5 3.2 3.2 0 0 1 1.5 5.5 3.4 3.4 0 0 1-2.2 5.6A3.4 3.4 0 0 1 12 19z"/><path d="M12 4.6V19"/><circle cx="8.4" cy="10.4" r="1.1"/><circle cx="15.6" cy="13.6" r="1.1"/>',
    tooth: '<path d="M7.5 3.5c-2.4 0-4 1.9-4 4.4 0 2.2 1 3.6 1.6 5.4.7 2.2.8 7.2 2.6 7.2 1.6 0 1.6-4.6 3.3-4.6h2c1.7 0 1.7 4.6 3.3 4.6 1.8 0 1.9-5 2.6-7.2.6-1.8 1.6-3.2 1.6-5.4 0-2.5-1.6-4.4-4-4.4-1.8 0-2.7 1-4.5 1s-2.7-1-4.5-1z"/>',
    techlab: '<path d="M4 20h16"/><path d="M6 20v-6h3v6M10.5 20V9h3v11M15 20v-8h3v8"/><path d="M12 3.5l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 5.8l2-.3z"/>',
    twinsec: '<circle cx="12" cy="5.5" r="2.2"/><path d="M9 21v-6l-1.4-1.2v-3.3a2.3 2.3 0 0 1 2.3-2.3h4.2a2.3 2.3 0 0 1 2.3 2.3v3.3L15 15v6"/><ellipse cx="12" cy="21" rx="7.5" ry="1.6"/><path d="M4.6 9.6a8.5 8.5 0 0 1 2-4.2M19.4 9.6a8.5 8.5 0 0 0-2-4.2"/>',
    lifeos: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18"/><circle cx="12" cy="7.5" r="1.6"/><circle cx="12" cy="16.5" r="1.6"/><path d="M7 12h10"/>',
    dashboard: '<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5" rx="1.5"/><rect x="13.5" y="11" width="7.5" height="10" rx="1.5"/><rect x="3" y="15" width="7.5" height="6" rx="1.5"/>',
    whole: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4"/>'
  };
  const icon = (n, s = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ── seed data (sample member, clearly labelled in UI) ───────────── */
  function seed() {
    const t = new Date();
    const k = (n) => dayKey(addDays(t, n));
    const M = (id, name, system, unit, value, normal, optimal, weight, prev, aliases = []) => ({
      id, name, system, unit, value, normal, optimal, weight, aliases,
      history: [[k(-270), prev[0]], [k(-180), prev[1]], [k(-39), value]]
    });
    const markers = [
      M('apob', 'ApoB', 'Cardiometabolic', 'mg/dL', 92, [null, 130], [null, 80], 3, [104, 98], ['apolipoprotein b']),
      M('ldl', 'LDL-C', 'Cardiometabolic', 'mg/dL', 118, [null, 130], [null, 100], 2, [131, 124], ['ldl', 'ldl cholesterol']),
      M('hdl', 'HDL-C', 'Cardiometabolic', 'mg/dL', 52, [40, null], [55, null], 2, [47, 50], ['hdl', 'hdl cholesterol']),
      M('tg', 'Triglycerides', 'Cardiometabolic', 'mg/dL', 104, [null, 150], [null, 90], 2, [142, 121], ['trig']),
      M('lpa', 'Lp(a)', 'Cardiometabolic', 'nmol/L', 18, [null, 75], [null, 30], 1, [19, 18], ['lipoprotein a']),
      M('a1c', 'HbA1c', 'Metabolic', '%', 5.4, [null, 5.7], [4.6, 5.3], 3, [5.6, 5.5], ['hemoglobin a1c', 'a1c']),
      M('glu', 'Fasting glucose', 'Metabolic', 'mg/dL', 91, [70, 99], [75, 90], 2, [97, 94], ['glucose']),
      M('ins', 'Fasting insulin', 'Metabolic', 'µIU/mL', 8.1, [2.6, 24.9], [2, 6], 2, [11.4, 9.6], ['insulin']),
      M('crp', 'hs-CRP', 'Inflammation', 'mg/L', 1.3, [null, 3], [null, 1], 3, [2.4, 1.8], ['crp', 'c-reactive protein']),
      M('hcy', 'Homocysteine', 'Inflammation', 'µmol/L', 9.6, [null, 15], [null, 8], 1, [11.2, 10.1], []),
      M('tt', 'Total testosterone', 'Hormonal', 'ng/dL', 548, [264, 916], [600, 900], 2, [497, 520], ['testosterone']),
      M('ft', 'Free testosterone', 'Hormonal', 'ng/dL', 12.1, [8.7, 25.1], [15, 25], 2, [10.4, 11.3], []),
      M('cort', 'Cortisol (AM)', 'Hormonal', 'µg/dL', 17.2, [6.2, 19.4], [10, 18], 1, [19.1, 18.0], ['cortisol']),
      M('tsh', 'TSH', 'Thyroid', 'mIU/L', 2.1, [0.45, 4.5], [0.5, 2.5], 2, [2.4, 2.2], []),
      M('ft3', 'Free T3', 'Thyroid', 'pg/mL', 3.2, [2.0, 4.4], [3.0, 4.0], 1, [3.0, 3.1], ['ft3']),
      M('vitd', 'Vitamin D (25-OH)', 'Nutrients', 'ng/mL', 31, [30, 100], [40, 60], 3, [22, 26], ['vitamin d', '25-oh vitamin d']),
      M('ferr', 'Ferritin', 'Nutrients', 'ng/mL', 96, [30, 400], [50, 150], 2, [88, 91], []),
      M('b12', 'Vitamin B12', 'Nutrients', 'pg/mL', 512, [232, 1245], [500, 1000], 1, [430, 470], ['b12']),
      M('mg', 'RBC magnesium', 'Nutrients', 'mg/dL', 4.7, [4.2, 6.8], [5.2, 6.5], 2, [4.5, 4.6], ['magnesium']),
      M('o3', 'Omega-3 index', 'Nutrients', '%', 5.1, [4, null], [8, 12], 2, [4.2, 4.6], ['omega-3', 'omega 3 index']),
      M('alt', 'ALT', 'Liver & kidney', 'U/L', 26, [0, 44], [null, 25], 1, [31, 28], []),
      M('egfr', 'eGFR', 'Liver & kidney', 'mL/min', 104, [60, null], [90, null], 1, [101, 103], []),
      M('hgb', 'Hemoglobin', 'Blood', 'g/dL', 15.1, [13, 17], [14, 16], 1, [14.8, 15.0], []),
      M('ck', 'Creatine kinase', 'Muscle', 'U/L', 236, [44, 1083], [null, 300], 1, [410, 280], ['ck'])
    ];

    const ex = (id, name, machine, sets, reps, load, unit, done = 0) => ({
      id, name, machine, target: { sets, reps, load, unit },
      sets: Array.from({ length: sets }, (_, i) => ({ w: load, r: i < done ? reps : '', rpe: i < done ? [7, 7.5, 8, 8.5][i] : '', done: i < done }))
    });

    const meals = {};
    [[-3, [['Greek yogurt bowl', 520, 42, 58, 12], ['Chicken rice bowl', 760, 58, 88, 18], ['Salmon + potatoes', 820, 52, 70, 32], ['Whey + banana', 310, 30, 38, 4]]],
     [-2, [['Egg scramble + toast', 610, 38, 46, 28], ['Turkey wrap', 640, 46, 62, 20], ['Steak + rice', 880, 62, 84, 30]]],
     [-1, [['Oats + whey', 540, 40, 72, 10], ['Poke bowl', 720, 48, 86, 18], ['Chicken pasta', 840, 58, 92, 22], ['Cottage cheese', 220, 28, 10, 6]]],
     [0, [['Greek yogurt bowl', 520, 42, 58, 12], ['Pre-workout shake', 280, 30, 32, 4]]]]
      .forEach(([d, arr]) => { meals[k(d)] = arr.map(([name, kcal, p, c, f]) => ({ id: uid(), name, kcal, p, c, f })); });

    const habitLog = (pattern) => { const o = {}; pattern.forEach((v, i) => { if (v) o[k(i - 6)] = true; }); return o; };

    return {
      v: 4,
      sample: true,
      profile: { name: 'Sample Member', initials: 'SM', age: 34, sex: 'M', weightKg: 82, heightCm: 180, goal: 'recomp', activity: 1.55 },
      markers, labsDate: k(-39), retestDays: 90,
      wearables: { oura: true, whoop: false, apple: true, garmin: false },
      vitals: { hrv: 68, hrvBase: 62, rhr: 54, rhrBase: 56, sleepH: 7.4, sleepScore: 86, steps: 8420, hrvTrend: [58, 61, 60, 64, 59, 66, 68] },
      protocolDone: { [k(0)]: { 'p-vitd': true, 'p-light': true } },
      customProtocol: [],
      training: {
        program: { name: 'Hypertrophy Block A', week: 4, weeks: 8, perWeek: 4, focus: 'Upper push · bilateral balance' },
        programs: [
          { name: 'Hypertrophy Block A', detail: 'Upper/lower split, 4 sessions a week. APS Machine + ISO Flow + Dumbbell Hangers.', tag: 'Week 4 of 8' },
          { name: 'Unilateral Mastery', detail: 'Single-leg progression with bilateral force matching. Rehab and performance.', tag: 'Phase 2' },
          { name: 'Rotational Power', detail: 'ISO Flow isokinetic rotation work with torque and symmetry tracking.', tag: 'Sport' }
        ],
        session: {
          name: 'Upper Push', date: k(0),
          exercises: [
            ex('e1', 'APS Shoulder Press', 'aps', 4, 8, 95, 'lb', 4),
            ex('e2', 'Incline Dumbbell Press', 'hangers', 4, 10, 40, 'lb', 2),
            ex('e3', 'ISO Flow Cable Fly', 'isoflow', 3, 12, 35, 'lb'),
            ex('e4', 'ISO Flow Rotational Press', 'isoflow', 3, 10, 30, 'lb'),
            ex('e5', 'Rope Triceps Extension', 'isoflow', 3, 12, 45, 'lb')
          ]
        },
        log: [-26, -24, -22, -21, -19, -17, -15, -14, -12, -10, -8, -7, -5, -3, -1].map((d, i) => ({ date: k(d), name: ['Upper Push', 'Lower', 'Upper Pull', 'Lower'][i % 4], volume: 8200 + i * 180 + (i % 3) * 400, sets: 20 + (i % 4) }))
      },
      machines: [
        { id: 'aps', name: 'APS Machine 2.0', kind: 'Adaptive Shoulder Press', link: 'BLE 5.0 · MQTT/TLS', status: 'online', fw: '2.4.1', sensors: 'Bilateral load cells, ROM encoder, rep velocity', metric: 'Force L/R', unit: 'N', base: 420 },
        { id: 'isoflow', name: 'ISO Flow', kind: 'Isokinetic cable system', link: 'BLE 5.0 · MQTT/TLS', status: 'online', fw: '1.9.0', sensors: 'Torque transducer, cable speed, symmetry', metric: 'Torque', unit: 'Nm', base: 260 },
        { id: 'hangers', name: 'Dumbbell Hangers', kind: 'Smart storage rack', link: 'BLE 5.0', status: 'beta', fw: '0.6.2', sensors: 'Pair-lifted detection (prototype)', metric: 'Pair in use', unit: 'lb', base: 40 },
        { id: 'rack', name: 'MK-Pro Rack System', kind: 'Modular power rack', link: 'via AR-Vision', status: 'idle', fw: '—', sensors: 'Bar path from AR-Vision camera', metric: 'Bar speed', unit: 'm/s', base: 0.6 },
        { id: 'arv', name: 'AR-Vision Module v2.4', kind: 'LiDAR + RGB pose camera', link: 'Wi-Fi 6 · local edge', status: 'online', fw: '2.4.0', sensors: '2.4M LiDAR pts/s, 33-joint pose', metric: 'Tracking', unit: '%', base: 98 },
        { id: 'ftms', name: 'Third-party cardio', kind: 'Any Bluetooth FTMS bike, rower or treadmill', link: 'BLE FTMS profile', status: 'planned', fw: '—', sensors: 'Power, cadence, speed, HR', metric: 'Power', unit: 'W', base: 180 }
      ],
      nutrition: { meals, water: { [k(0)]: 1250 } },
      life: {
        habits: [
          { id: 'h1', name: 'Morning light, 10 min', cat: 'sleep', log: habitLog([1, 1, 0, 1, 1, 1, 1]) },
          { id: 'h2', name: 'Train or walk 8k steps', cat: 'move', log: habitLog([1, 1, 1, 0, 1, 1, 0]) },
          { id: 'h3', name: 'Protein at every meal', cat: 'fuel', log: habitLog([1, 0, 1, 1, 1, 0, 1]) },
          { id: 'h4', name: 'Screens off by 22:30', cat: 'sleep', log: habitLog([0, 1, 1, 0, 1, 1, 0]) },
          { id: 'h5', name: '10 min breathwork', cat: 'mind', log: habitLog([1, 0, 0, 1, 1, 0, 0]) }
        ],
        blocks: [
          { id: uid(), t: '06:30', dur: 20, title: 'Wake · morning light walk', cat: 'sleep' },
          { id: uid(), t: '07:15', dur: 30, title: 'Breakfast · 40 g protein', cat: 'fuel' },
          { id: uid(), t: '08:00', dur: 180, title: 'Deep work · product engineering', cat: 'work' },
          { id: uid(), t: '11:30', dur: 70, title: 'Upper Push session', cat: 'move' },
          { id: uid(), t: '12:45', dur: 45, title: 'Lunch · post-workout carbs', cat: 'fuel' },
          { id: uid(), t: '14:00', dur: 150, title: 'Meetings · investor calls', cat: 'work' },
          { id: uid(), t: '17:30', dur: 30, title: 'Zone 2 walk', cat: 'move' },
          { id: uid(), t: '19:00', dur: 60, title: 'Dinner · family', cat: 'life' },
          { id: uid(), t: '21:45', dur: 15, title: 'Breathwork · wind down', cat: 'mind' },
          { id: uid(), t: '22:30', dur: 480, title: 'Sleep window', cat: 'sleep' }
        ],
        goals: [
          { id: 'g1', name: 'Raise Vitamin D to 40+ ng/mL', progress: 31, target: 40, unit: 'ng/mL', start: 22 },
          { id: 'g2', name: 'APS Shoulder Press 8RM', progress: 95, target: 115, unit: 'lb', start: 75 },
          { id: 'g3', name: 'Average 7.5 h sleep', progress: 7.2, target: 7.5, unit: 'h', start: 6.4 },
          { id: 'g4', name: 'Bodyweight for recomposition', progress: 82, target: 80, unit: 'kg', start: 85 }
        ],
        mood: { [k(-2)]: { mood: 4, stress: 3 }, [k(-1)]: { mood: 3, stress: 4 } }
      },
      gym: { name: 'Studio floor A', w: 50, l: 35, clear: 3, items: [
        { id: uid(), type: 'aps', x: 3, y: 3, rot: 0 }, { id: uid(), type: 'aps', x: 11, y: 3, rot: 0 },
        { id: uid(), type: 'iso', x: 20, y: 3, rot: 0 }, { id: uid(), type: 'iso', x: 30, y: 3, rot: 0 },
        { id: uid(), type: 'rack', x: 40, y: 3, rot: 0 }, { id: uid(), type: 'hangers', x: 3, y: 30, rot: 0 },
        { id: uid(), type: 'bench', x: 5, y: 22, rot: 0 }, { id: uid(), type: 'bench', x: 10, y: 22, rot: 0 },
        { id: uid(), type: 'turf', x: 18, y: 17, rot: 1 }, { id: uid(), type: 'tread', x: 44, y: 18, rot: 0 },
        { id: uid(), type: 'arv', x: 26, y: 13, rot: 0 }
      ] },
      chat: []
    };
  }

  /* ── a member's own start: the catalogue stays (markers, machines, programs), everything personal is empty ── */
  function blank() {
    const s = seed();
    s.sample = false; s.fresh = true; delete s.sampleEdited;
    // neutral body numbers keep the calculators working until the member saves their profile (profile.unset)
    s.profile = { name: '', initials: '', age: 35, sex: 'M', weightKg: 75, heightCm: 175, goal: 'recomp', activity: 1.55, unset: true };
    s.markers.forEach((m) => { m.value = null; m.history = []; });
    s.labsDate = null;
    s.wearables = { oura: false, whoop: false, apple: false, garmin: false };
    s.vitals = { hrv: null, hrvBase: null, rhr: null, rhrBase: null, sleepH: null, sleepScore: null, steps: null, hrvTrend: [] };
    s.protocolDone = {}; s.customProtocol = [];
    s.training.program = { name: 'No program yet', week: 1, weeks: 8, perWeek: 3, focus: 'Pick a program to start' };
    s.training.session = { name: 'No session planned', date: dayKey(), exercises: [] };
    s.training.log = [];
    s.nutrition = { meals: {}, water: {} };
    s.life = { habits: [], blocks: [], goals: [], mood: {} };
    s.gym = { name: 'My floor', w: 40, l: 30, clear: 3, items: [] };
    s.chat = [];
    return s;
  }
  // a number for display, or an em dash when there is no data yet
  const dash = (x, d) => (x == null || x === '' || !Number.isFinite(Number(x)) ? '—' : d == null ? String(x) : Number(x).toFixed(d));
  const hasValue = (m) => m && m.value != null && m.value !== '' && Number.isFinite(Number(m.value));

  /* ── score engine ────────────────────────────────────────────────── */
  const inRange = (v, r) => (r[0] == null || v >= r[0]) && (r[1] == null || v <= r[1]);
  // Peak tier: the top of the performance / longevity range, inside optimal. Keyed by marker id.
  const PEAK = {
    apob: [null, 60], ldl: [null, 70], hdl: [60, null], tg: [null, 70], lpa: [null, 30], a1c: [4.6, 5.1], glu: [75, 86], ins: [2, 5],
    crp: [null, 0.5], hcy: [null, 7], tt: [700, 900], ft: [18, 25], cort: [10, 16], tsh: [0.8, 2.0], ft3: [3.3, 4.0], vitd: [50, 60],
    ferr: [70, 150], b12: [600, 1000], mg: [5.6, 6.5], o3: [10, 12], alt: [null, 20], egfr: [100, null], hgb: [14.5, 16], ck: [null, 300]
  };
  const peakOf = (m) => m.peak || PEAK[m.id] || m.optimal;
  // Paused results: values Myo won't build plans around. Myo pauses that marker and says so in neutral words (no
  // diagnosis, no urgency, no threshold shown: launch plan item r0c). The why text is replaced in redFlags() below.
  const DANGER = {
    glu: [54, 300, 'Blood glucose at this level can be dangerous'], a1c: [null, 10, 'HbA1c this high means blood sugar is badly out of control'],
    hgb: [8, 20, 'Hemoglobin this far out of range can be dangerous'], egfr: [30, null, 'Kidney filtration this low needs urgent assessment'],
    alt: [null, 200, 'A liver enzyme this high needs urgent assessment'], ck: [null, 5000, 'Creatine kinase this high can mean muscle breakdown that harms the kidneys'],
    tsh: [0.1, 10, 'Thyroid signalling this far out of range needs assessment'], ferr: [10, 1000, 'Iron stores this far out of range need assessment'],
    b12: [150, null, 'B12 this low can cause nerve damage'], vitd: [10, null, 'Vitamin D this low needs assessment'],
    crp: [null, 50, 'Inflammation this high can mean an acute infection']
  };
  // The widest values a real result can take (beyond the most extreme lab reports). Anything outside is an ID, a phone
  // number or a typo read into the wrong field: set aside for the member to correct, never scored, never a red flag.
  // Keep in step with PLAUSIBLE in supabase/functions/ingest/normalize.ts.
  const PLAUSIBLE = { apob: [5, 400], ldl: [5, 1000], hdl: [2, 250], tg: [5, 10000], lpa: [0, 1000], a1c: [2, 25], glu: [5, 2000], ins: [0, 1000], crp: [0, 500], hcy: [0, 500], tt: [0, 5000], ft: [0, 500], cort: [0, 200], tsh: [0, 1000], ft3: [0, 50], vitd: [0, 500], ferr: [0, 100000], b12: [0, 20000], mg: [0.5, 20], o3: [0, 30], alt: [0, 20000], egfr: [0, 250], hgb: [1, 30], ck: [0, 1000000] };
  const plausible = (id, v) => { const x = Number(v), r = PLAUSIBLE[id]; return Number.isFinite(x) && (!r || (x >= r[0] && x <= r[1])); };
  function redFlags(s) {
    const out = [];
    s.markers.forEach((m) => { const d = DANGER[m.id]; if (!d || !hasValue(m) || !plausible(m.id, m.value)) return; const v = Number(m.value); if ((d[0] != null && v < d[0]) || (d[1] != null && v > d[1])) out.push({ id: m.id, name: m.name, value: v, unit: m.unit, why: d[2] }); });
    const vt = s.vitals || {};
    const el = (s.enhance && s.enhance.labs) || {};
    if (el.hct >= 60 && el.hct <= 85) out.push({ id: 'hct', name: 'Hematocrit', value: el.hct, unit: '%', why: 'Blood this thick sharply raises the risk of clots and stroke' });
    if ((el.sbp >= 180 && el.sbp <= 320) || (el.dbp >= 120 && el.dbp <= 220)) out.push({ id: 'bp', name: 'Blood pressure', value: `${el.sbp || '?'}/${el.dbp || '?'}`, unit: 'mmHg', why: 'Blood pressure this high is a hypertensive crisis' });
    if (vt.rhr && vt.rhr >= 20 && vt.rhr <= 250 && (vt.rhr > 120 || vt.rhr < 35)) out.push({ id: 'rhr', name: 'Resting heart rate', value: vt.rhr, unit: 'bpm', why: 'A resting heart rate this far out of range needs assessment' });
    // other modules add their own checks (js/record.js: lab panels and vitals); one flag per id
    ((typeof window !== 'undefined' && window.OS && window.OS.flagHooks) || []).forEach((fn) => { try { (fn(s) || []).forEach((f) => { if (!out.some((o) => o.id === f.id)) out.push(f); }); } catch { /* a module's check never blocks the core ones */ } });
    // the member sees a pause, never a diagnosis or a call to act on a value (r0c)
    out.forEach((f) => { f.why = PAUSE_WHY; });
    return out;
  }
  const TERMS = 'Myo, built on Myokinetics OS, is a physician-optional performance and wellness system. It measures, scores and optimises your physiology toward peak ranges and runs your protocol for you. It does not diagnose or treat disease, and it does not start, stop or dose prescription medications or hormones. If a lab value or vital is outside the range Myo plans around, Myo stops building plans for it and says so. A healthcare professional can help you understand any reading or result. In an emergency, call 911 or your local emergency number.'
  // one plain safety line for pages that show readings or results (launch plan item r0c): never triggered by a value
  const PAUSE_WHY = 'Outside the range Myo plans around, so Myo has paused plans for it';
  const SAFETY = 'Readings and results in Myo are for wellness, not diagnosis. A healthcare professional can help you understand them. If you feel very unwell, or in an emergency, call 911 or your local emergency number.';
  const safetyNote = (cls = '') => `<div class="safety-note ${cls}" role="note">${icon('alert', 16)}<span>${esc(SAFETY)}${OS.views.emergency && !OS.OMITTED.includes('emergency') ? ' <a href="#emergency">Emergency</a>' : ''}</span></div>`;;
  // distance from a value to a range, normalised by a reference width
  const gap = (v, r, width) => { const d = r[0] != null && v < r[0] ? r[0] - v : r[1] != null && v > r[1] ? v - r[1] : 0; return clamp(d / (width || 1), 0, 1); };
  function markerEval(m) {
    if (!hasValue(m)) return { status: 'muted', tier: 'none', label: 'No result yet', score: null };
    if (!plausible(m.id, m.value)) return { status: 'warn', tier: 'error', label: 'Check this value', score: null };
    const v = Number(m.value), pk = peakOf(m), o = m.optimal;
    const ow = ((o[1] ?? (o[0] ?? v) * 1.5) - (o[0] ?? 0)) || Math.abs(v) || 1;
    if (DANGER[m.id] && ((DANGER[m.id][0] != null && v < DANGER[m.id][0]) || (DANGER[m.id][1] != null && v > DANGER[m.id][1]))) return { status: 'bad', tier: 'danger', label: 'Plans paused', score: 20 };
    if (inRange(v, pk)) return { status: 'good', tier: 'peak', label: 'Peak', score: 100 };
    if (inRange(v, o)) return { status: 'good', tier: 'optimal', label: 'Optimal', score: Math.round(88 + 11 * (1 - gap(v, pk, ow * 0.6))) };
    if (inRange(v, m.normal)) {
      const width = (m.normal[1] ?? (o[1] ?? v) * 1.5) - (m.normal[0] ?? 0) || 1;
      return { status: 'warn', tier: 'normal', label: 'Below optimal', score: Math.round(60 + 25 * (1 - gap(v, o, width * 0.5))) };
    }
    return { status: 'bad', tier: 'out', label: 'Out of range', score: 35 };
  }
  // Every part is null until there is data for it, and the Myo Score averages only the parts that have data:
  // a new member sees "—", never a made-up number.
  function scores(s) {
    const mk = s.markers.map((m) => ({ m, e: markerEval(m) }));
    const scored = mk.filter((x) => x.e.score != null);
    const tw = scored.reduce((a, x) => a + x.m.weight, 0);
    const biology = tw ? scored.reduce((a, x) => a + x.e.score * x.m.weight, 0) / tw : null;
    const vt = s.vitals || {};
    const num = (x) => (x == null || x === '' ? null : Number.isFinite(Number(x)) ? Number(x) : null);
    const hrv = num(vt.hrv), rhr = num(vt.rhr), sleepH = num(vt.sleepH);
    let readiness = null;
    if (hrv != null || rhr != null || sleepH != null) {
      const hb = num(vt.hrvBase) ?? hrv, rb = num(vt.rhrBase) ?? rhr, ss = num(vt.sleepScore);
      readiness = clamp(70 + (hrv != null && hb ? (hrv / hb - 1) * 60 : 0) + (rhr != null && rb != null ? (rb - rhr) * 2.5 : 0) + (sleepH != null ? (sleepH - 7) * 8 : 0) + (ss != null ? (ss - 80) * 0.5 : 0), 0, 100);
    }
    const since = dayKey(addDays(new Date(), -7));
    const log = s.training.log || [], sesEx = (s.training.session && s.training.session.exercises) || [];
    const sessions7 = log.filter((l) => l.date >= since).length;
    const ses = sesEx.flatMap((e) => e.sets);
    const sessionPct = ses.filter((x) => x.done).length / Math.max(1, ses.length);
    const training = log.length || ses.some((x) => x.done) ? clamp((sessions7 / (s.training.program.perWeek || 3)) * 85 + sessionPct * 15, 0, 100) : null;
    const tg = targets(s.profile);
    // the last three full days, plus today so far: today's meals count against the share of the day's targets
    // that would be eaten by now (the eating day taken as 7:00 to 21:00, never less than a third), so a meal moves the score at once
    const now = new Date(), share = clamp((now.getHours() + now.getMinutes() / 60 - 7) / 14, 1 / 3, 1);
    const days = [-3, -2, -1].map((d) => [s.nutrition.meals[dayKey(addDays(now, d))] || [], 1]).concat([[s.nutrition.meals[dayKey(now)] || [], share]]).filter(([ms]) => ms.length);
    const nutrition = days.length ? clamp(days.reduce((a, [ms, f]) => {
      const kcal = ms.reduce((x, m) => x + (Number(m.kcal) || 0), 0), p = ms.reduce((x, m) => x + (Number(m.p) || 0), 0), tk = tg.kcal * f, tp = tg.p * f;
      return a + (clamp(p / tp, 0, 1.1) * 55 + (1 - clamp(Math.abs(kcal - tk) / tk, 0, 1)) * 45);
    }, 0) / days.length, 0, 100) : null;
    const keys = Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), i - 6)));
    // a check-in can hold mood, stress or both (each is one tap): a missing one counts as the middle of the scale
    const mood = s.life.mood || {}, moods = Object.keys(mood).sort().map((k) => mood[k])
      .filter((m) => m && (num(m.mood) != null || num(m.stress) != null)).slice(-5);
    const habits = s.life.habits || [];
    const hab = habits.length ? habits.reduce((a, h) => a + keys.filter((kk) => h.log[kk]).length, 0) / (habits.length * 7) : null;
    const moodAvg = moods.length ? moods.reduce((a, m) => a + ((num(m.mood) ?? 3) * 2 - (num(m.stress) ?? 3) + 3), 0) / moods.length / 10 : null;
    const life = hab == null && moodAvg == null ? null : clamp((hab ?? 0.5) * 70 + (moodAvg ?? 0.6) * 30, 0, 100);
    const parts = { biology, recovery: readiness, training, nutrition, life };
    const W = { biology: 0.3, recovery: 0.2, training: 0.2, nutrition: 0.15, life: 0.15 };
    const have = Object.keys(W).filter((k) => parts[k] != null), ww = have.reduce((a, k) => a + W[k], 0);
    const mkScore = ww ? have.reduce((a, k) => a + parts[k] * W[k], 0) / ww : null;
    const r = (x) => (x == null ? null : Math.round(x));
    return { mk: r(mkScore), parts, readiness: r(readiness), markers: mk, flagged: scored.filter((x) => x.e.status !== 'good'), suspect: mk.filter((x) => x.e.tier === 'error'), peak: scored.filter((x) => x.e.tier === 'peak').length, redFlags: redFlags(s), empty: !have.length };
  }

  // a reading typed in by hand (resting pulse, a diary night) moves today's readiness like a wearable sync does,
  // when it is for today or last night and no ring or strap has already measured that day
  function typedVital(s, key, value, d = dayKey()) {
    const v = Number(value);
    if (value == null || value === '' || !Number.isFinite(v)) return false;
    if (d !== dayKey() && d !== dayKey(addDays(new Date(), -1))) return false;
    const vt = (s.vitals = s.vitals || {}), wd = /(\d{4}-\d{2}-\d{2})$/.exec(vt.src || '');
    if (wd && wd[1] >= d && vt[key] != null) return false;
    vt[key] = v;
    return true;
  }
  const headline = (s) => { try { const x = scores(s); return { mk: x.mk, readiness: x.readiness }; } catch { return null; } };

  function targets(p) {
    const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'F' ? -161 : 5);
    const adj = { cut: -400, recomp: 0, gain: 300 }[p.goal] ?? 0;
    const kcal = Math.round((bmr * (p.activity || 1.55) + adj) / 10) * 10;
    const prot = Math.round(p.weightKg * 2.0), fat = Math.round(p.weightKg * 0.9);
    const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    return { kcal, p: prot, f: fat, c: carb, water: Math.round(p.weightKg * 35 / 250) * 250 };
  }

  /* ── protocol engine: biomarkers + readiness → today's plan ─────── */
  const RULES = [
    { id: 'p-vitd', when: (g) => g('vitd') < 40, cat: 'supplement', time: 'Breakfast', title: 'Vitamin D3 5,000 IU + K2 100 mcg', detail: 'Take with a meal that has fat. Retest in 90 days, target 40–60 ng/mL.', marker: 'vitd' },
    { id: 'p-o3', when: (g) => g('o3') < 8, cat: 'supplement', time: 'Dinner', title: 'Omega-3, 2 g EPA + DHA', detail: 'Supports Omega-3 index toward 8%+ and lowers triglycerides.', marker: 'o3' },
    { id: 'p-mg', when: (g) => g('mg') < 5.2, cat: 'supplement', time: 'Bedtime', title: 'Magnesium glycinate, 400 mg', detail: 'Before bed. Supports sleep quality and RBC magnesium.', marker: 'mg' },
    { id: 'p-z2', when: (g) => g('apob') > 80 || g('ins') > 6, cat: 'training', time: 'Evening', title: 'Zone 2 cardio, 30 min', detail: 'Conversational pace (about 60–70% HRmax). Builds insulin sensitivity and supports lipids. 150 min a week.', marker: 'apob' },
    { id: 'p-fiber', when: (g) => g('ldl') > 100 || g('apob') > 80, cat: 'nutrition', time: 'All day', title: 'Fiber 35 g, including 10 g soluble', detail: 'Oats, beans, psyllium, berries. Lowers LDL and ApoB over 8–12 weeks.', marker: 'ldl' },
    { id: 'p-crp', when: (g) => g('crp') > 1, cat: 'nutrition', time: 'All day', title: 'Two servings oily fish or leafy greens', detail: 'Anti-inflammatory pattern while hs-CRP is above 1.0 mg/L.', marker: 'crp' },
    { id: 'p-hcy', when: (g) => g('hcy') > 8, cat: 'supplement', time: 'Breakfast', title: 'Methylated B-complex', detail: 'Folate, B6 and B12 support homocysteine clearance.', marker: 'hcy' },
    { id: 'p-cort', when: (g) => g('cort') > 18 || g('ft') < 15, cat: 'sleep', time: '22:30', title: 'Sleep window 22:30 → 06:30', detail: 'Eight hours in bed. Sleep debt suppresses testosterone and raises AM cortisol.', marker: 'ft' },
    { id: 'p-light', when: () => true, cat: 'sleep', time: '06:45', title: 'Morning light, 10 minutes outdoors', detail: 'Anchors circadian rhythm. Improves sleep onset tonight.', marker: null },
    { id: 'p-breath', when: (g) => g('cort') > 16, cat: 'mind', time: '21:45', title: 'Box breathing, 4-4-4-4 for 5 minutes', detail: 'Downshifts the nervous system before sleep.', marker: 'cort' }
  ];
  function protocol(s, sc) {
    const g = (id) => Number((s.markers.find((m) => m.id === id) || {}).value ?? NaN);
    const flagged = new Set((sc.redFlags || redFlags(s)).map((f) => f.id));
    const items = RULES.filter((r) => { try { return !flagged.has(r.marker) && r.when(g); } catch { return false; } }).map((r) => ({ ...r }));
    const rd = sc.readiness;
    const sess = s.training.session;
    if (!sess.exercises.length) items.unshift({ id: 'p-train', cat: 'training', time: 'Today', title: 'Choose a training program', detail: 'Pick a program on Training and Myo builds each session around your readiness.', marker: null, route: 'training' });
    else if (rd == null) items.unshift({ id: 'p-train', cat: 'training', time: '11:30', title: `${sess.name} · ${s.training.program.name}`, detail: `${sess.exercises.length} exercises. Connect a ring or strap and Myo will adjust the load to your readiness each day.`, marker: null, route: 'training' });
    else items.unshift(rd >= 60
      ? { id: 'p-train', cat: 'training', time: '11:30', title: `${sess.name} · ${s.training.program.name}`, detail: `Readiness ${rd}. Train as written: ${sess.exercises.length} exercises on APS Machine, ISO Flow and Dumbbell Hangers.`, marker: null, route: 'training' }
      : { id: 'p-train', cat: 'training', time: '11:30', title: 'Recovery session instead of Upper Push', detail: `Readiness ${rd} is below 60. Swap to 30 min mobility plus Zone 2 and push the heavy session 24 h.`, marker: null, route: 'training' });
    const tg = targets(s.profile);
    items.push({ id: 'p-prot', cat: 'nutrition', time: 'All day', title: `Protein ${tg.p} g across 4 meals`, detail: `About ${Math.round(tg.p / 4)} g per meal (2.0 g/kg). Track it in Fuel.`, marker: null, route: 'fuel' });
    return items.concat(s.customProtocol || []);
  }

  /* ── persistence adapter: Claude account (db) | Myo account (Supabase, js/auth.js) → device (localStorage) ── */
  const LS_KEY = 'myokinetics-os-v4';
  const Persist = {
    mode: 'memory', ref: null, cloud: null, timer: null,
    loadLocal() { try { const raw = localStorage.getItem(LS_KEY); if (raw) { this.mode = 'device'; return JSON.parse(raw); } this.mode = 'device'; } catch { this.mode = 'memory'; } return null; },
    async connect() {
      try {
        if (!window.claude || !window.claude.use) return null;
        const [user, db] = await Promise.all([window.claude.use('user'), window.claude.use('db')]);
        if (!user || !db) return null;
        const id = await user.id();
        if (!id) return null;
        this.ref = db.doc(`data/users/${id}/os/state`);
        const snap = await Promise.race([this.ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
        this.mode = 'account';
        if (snap.exists) { const d = snap.data(); if (d && d.json) return JSON.parse(d.json); }
      } catch (e) { this.ref = null; }
      return null;
    },
    save(state) {
      clearTimeout(this.timer);
      this.timer = setTimeout(async () => {
        state._savedAt = Date.now();
        const json = JSON.stringify(state), cloudJson = window.OS && OS.privacy ? JSON.stringify(OS.privacy.strip(state)) : json;   // device-only data never leaves the device (js/record.js)
        try { localStorage.setItem(LS_KEY, json); } catch {}
        if (this.ref) { try { await this.ref.set({ json: cloudJson, updatedAt: new Date().toISOString() }); } catch (e) { /* keep device copy */ } }
        if (this.cloud) { try { await this.cloud.save(state); } catch (e) { /* auth.js reports sync errors */ } }
        OS.emit('saved');
      }, 700);
    }
  };

  /* ── diagnostics: the last 25 errors, kept for this tab only, with no member data ── */
  const errors = [];
  try { JSON.parse(sessionStorage.getItem('myo-errors') || '[]').forEach((e) => errors.push(e)); } catch { /* none */ }
  function logError(kind, msg, where) {
    if (/ResizeObserver loop/.test(String(msg))) return;   // a harmless browser notice, not an app error
    errors.push({ at: new Date().toISOString(), kind, msg: String(msg || '').slice(0, 240), where: String(where || '').slice(0, 120) });
    while (errors.length > 25) errors.shift();
    try { sessionStorage.setItem('myo-errors', JSON.stringify(errors)); } catch { /* memory only */ }
  }
  // hosted builds join the page scripts into bundles (tools/bundle-scripts.mjs): name the source file and line, as before
  const errorAt = (file, line) => {
    const b = /^myo-(\d+)\.[0-9a-f]+\.js$/.exec(file), parts = b && self.__myoParts && self.__myoParts[b[1]];
    if (parts) for (let i = parts.length - 1; i >= 0; i--) if (line >= parts[i][0]) return `${parts[i][1]}:${line - parts[i][0] + 1}`;
    return `${file}:${line}`;
  };
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('error', (e) => logError('error', e.message, e.filename ? errorAt(String(e.filename).split('/').pop(), e.lineno) : ''));
    window.addEventListener('unhandledrejection', (e) => logError('promise', e.reason && (e.reason.message || e.reason), ''));
  }

  /* ── OS kernel: store, bus, router ───────────────────────────────── */
  const listeners = {};
  const OS = {
    VERSION: '2.11.0', BUILD: 108, CHANNEL: 'beta', errors, logError,
    // App Store / Google Play builds (tools/build-site.ps1 -Store): pages in data-omit are left out of the build
    STORE: document.documentElement.dataset.build === 'store',
    OMITTED: (document.documentElement.dataset.omit || '').split(/\s+/).filter(Boolean),
    esc, clamp, lerp, uid, dayKey, addDays, fmtDate, fmt, spark, ring, pill, icon,
    seed, blank, hasValue, plausible, PLAUSIBLE, dash, scores, targets, typedVital, protocol, markerEval, Persist, peakOf, redFlags, TERMS, SAFETY, PAUSE_WHY, safetyNote,
    views: {}, order: [], acts: {}, changes: {},
    state: null, current: null, cleanup: null,
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    emit(ev, d) { (listeners[ev] || []).forEach((f) => f(d)); },
    register(name, view) { this.views[name] = view; if (!view.hidden) this.order.push(name); },
    act(name, fn) { this.acts[name] = fn; },
    change(name, fn) { this.changes[name] = fn; },
    // one line on the Log book timeline: imports, scans, changes that move your numbers
    logEvent(cat, title, text, extra = {}) { if (!this.state) return; this.update((s) => { s.events = (s.events || []).concat([{ at: new Date().toISOString(), cat, title, text, ...extra }]).slice(-1500); }, { keepSample: true, render: false, quiet: true }); },
    update(fn, opts = {}) {
      const was = opts.quiet ? null : headline(this.state);
      fn(this.state);
      if (this.state.sample && !opts.keepSample) this.state.sampleEdited = true;
      Persist.save(this.state);
      if (opts.render !== false) this.render();
      else this.emit('header');
      if (was) this.moved(was, headline(this.state));
    },
    // live feedback: when a save moves the Myo Score or readiness, say so in the header and in the message that confirms the save
    moved(was, now) {
      if (!now) return;
      const bits = [], d = (k, label) => { if (now[k] !== was[k]) bits.push(`${label} ${was[k] ?? '—'} → ${now[k] ?? '—'}`); };
      d('mk', 'Myo Score'); d('readiness', 'readiness');
      if (!bits.length) return;
      const text = bits.join(' · '), delta = { text, at: Date.now(), shown: false };
      this._delta = delta;
      this.emit('delta', { was, now, text });
      // a save with no message of its own still shows what changed
      setTimeout(() => { if (this._delta === delta && !delta.shown) this.toast(''); }, 80);
    },
    go(name) { if (location.hash.slice(1) !== name) location.hash = name; else this.render(); },
    render() {
      const asked = location.hash.slice(1), name = this.views[asked] ? asked : 'today';
      if (asked !== name && this.OMITTED.includes(asked)) setTimeout(() => this.toast("That feature isn't in this version of Myo."), 0);
      const root = document.getElementById('view');
      const scroller = document.getElementById('main');
      const same = name === this.current;
      const keep = same ? scroller.scrollTop : 0;
      if (this.cleanup) { try { this.cleanup(); } catch {} this.cleanup = null; }
      this.current = name;
      const v = this.views[name];
      const sc = scores(this.state);
      // one page failing must never blank the app: show what broke and keep navigation working
      try {
        root.innerHTML = v.render(this.state, sc);
        // links and buttons to pages this build left out disappear instead of leading nowhere
        if (this.OMITTED.length) root.querySelectorAll(this.OMITTED.map((n) => `a[href="#${n}"],[data-go="${n}"],[data-to="${n}"]`).join(',')).forEach((el) => { el.hidden = true; });
        const c = v.mount && v.mount(root, this.state, sc);
        if (typeof c === 'function') this.cleanup = c;
      } catch (e) {
        console.error('[Myo] page failed:', name, e);
        logError('page', (e && e.message) || String(e), name);
        root.innerHTML = `<section class="card"><h2>This page couldn't load</h2><p class="small">${esc((e && e.message) || String(e))}</p><p class="fine">Your data is safe. Try another page, or reload.</p></section>`;
      }
      scroller.scrollTop = keep;
      document.title = v.title && name !== 'today' ? `${v.title} · Myo` : 'Myo';
      // a new page: move keyboard and screen-reader focus to its heading (not on re-renders of the same page)
      if (!same && this._routed) { const h = root.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch { /* old browsers */ } } }
      this._routed = true;
      this.emit('route', name);
      this.emit('header');
    },
    toast(msg) {
      const dl = this._delta;
      if (dl && !dl.shown && Date.now() - dl.at < 1500) { dl.shown = true; msg = msg ? `${String(msg).replace(/\.\s*$/, '')} · ${dl.text}` : dl.text[0].toUpperCase() + dl.text.slice(1); }
      if (!msg) return;
      const t = document.getElementById('toast');
      t.textContent = msg; t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
      clearTimeout(this._tt); this._tt = setTimeout(() => { t.hidden = true; }, 2600);
    }
  };
  window.OS = OS;
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — NATIVE: runs only inside the Myo app for iPhone and Android (Capacitor shell, folder "Myo Native") ═══
   - Sign-in hand-off: Google and Apple sign-in open in the system browser (Google refuses in-app web views) and come
     back to the app on com.merakinetics.myo://auth, where js/auth.js finishes the PKCE code exchange.
   - Apple Health (iPhone) and Health Connect (Android), read-only: daily steps, active energy, sleep (with deep and REM),
     resting HR, HRV, SpO₂, breathing rate, weight and body fat, as the same daily rows Oura and WHOOP use
     (js/wearables.js, source "health"). Nothing is written back to the phone's health store.
   - Store builds (tools/build-site.ps1 -Native -Store) mark <html data-build="store"> and leave out the pages listed
     in data-omit; js/core.js reads both.
   On the web this file only sets OS.native.on = false, so every page can ask OS.native safely. */
(function () {
  'use strict';
  const C = window.Capacitor;
  const on = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
  const SCHEME = 'com.merakinetics.myo';
  const platform = on ? C.getPlatform() : 'web';
  const N = OS.native = {
    on, platform, scheme: SCHEME,
    redirect: SCHEME + '://auth',
    // what the phone's own health store is called, for labels
    get healthName() { return this.platform === 'android' ? 'Health Connect' : 'Apple Health'; },
    health: null, openAuth: null
  };
  if (!on) return;
  document.documentElement.classList.add('native', 'native-' + platform);

  const plug = (n) => C.registerPlugin(n);
  const App = plug('App'), Browser = plug('Browser'), Health = plug('Health');

  /* ── sign-in hand-off ── */
  N.openAuth = (url) => Browser.open({ url, presentationStyle: 'popover' });
  const handle = async (url) => {
    if (!url || url.indexOf(SCHEME + '://') !== 0) return;
    try { await Browser.close(); } catch { /* already closed */ }
    if (OS.auth && OS.auth.finishRedirect) OS.auth.finishRedirect(url);
  };
  App.addListener('appUrlOpen', (e) => handle(e && e.url));
  // a cold start from a sign-in link: the listener above was not there yet
  App.getLaunchUrl().then((r) => handle(r && r.url)).catch(() => {});

  /* ── Apple Health / Health Connect ── */
  const READ = ['steps', 'calories', 'sleep', 'restingHeartRate', 'heartRateVariability', 'oxygenSaturation', 'respiratoryRate', 'weight', 'bodyFat'];
  const dk = (iso) => OS.dayKey(new Date(iso));
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const safe = async (f) => { try { return await f(); } catch { return null; } };

  async function available() {
    try { const r = await Health.isAvailable(); return { ok: !!(r && r.available), reason: (r && r.reason) || '' }; }
    catch (e) { return { ok: false, reason: (e && e.message) || '' }; }
  }
  // asks once; iPhone never says which types were refused (privacy), so reading simply returns less
  async function connect() {
    const a = await available();
    if (!a.ok) throw new Error(platform === 'android'
      ? 'Health Connect is not set up on this phone. Install "Health Connect by Android" from Google Play (built in from Android 14), then try again.'
      : `Apple Health is not available on this device${a.reason ? ` (${a.reason})` : ''}.`);
    await Health.requestAuthorization({ read: READ, write: [] });
  }
  // the last n days as Myo daily rows: { d, steps, kcal, sleepH, deepH, remH, rhr, hrv, spo2, resp, weightKg, bodyFat }
  async function readDays(n = 30) {
    const start = OS.addDays(new Date(), -n); start.setHours(0, 0, 0, 0);
    const q = { startDate: start.toISOString(), endDate: new Date().toISOString() };
    const days = {}, row = (d) => days[d] || (days[d] = { d });
    // daily totals
    for (const [type, key] of [['steps', 'steps'], ['calories', 'kcal']]) {
      const r = await safe(() => Health.queryAggregated({ ...q, dataType: type, bucket: 'day', aggregation: 'sum' }));
      ((r && r.samples) || []).forEach((x) => { if (x.value != null && x.value > 0) row(dk(x.startDate))[key] = x.value; });
    }
    // one value per day from individual samples
    const perDay = async (type, key, pick) => {
      const r = await safe(() => Health.readSamples({ ...q, dataType: type, limit: 5000, ascending: true }));
      const by = {};
      ((r && r.samples) || []).forEach((x) => { if (x.value == null || !isFinite(x.value)) return; const d = dk(x.endDate || x.startDate); (by[d] = by[d] || []).push(x.value); });
      Object.entries(by).forEach(([d, v]) => { row(d)[key] = pick(v); });
    };
    await perDay('restingHeartRate', 'rhr', (v) => Math.min(...v));
    await perDay('heartRateVariability', 'hrv', mean);   // iPhone reports SDNN, Android RMSSD: compare each with its own baseline
    await perDay('oxygenSaturation', 'spo2', mean);
    await perDay('respiratoryRate', 'resp', mean);
    await perDay('weight', 'weightKg', (v) => v[v.length - 1]);
    await perDay('bodyFat', 'bodyFat', (v) => v[v.length - 1]);
    // sleep: a night belongs to the day you wake up. Several apps can write the same night (watch, ring, phone),
    // so each source is totalled on its own and the fullest one is kept, never added together.
    const sl = await safe(() => Health.readSamples({ ...q, dataType: 'sleep', limit: 5000, ascending: true }));
    const nights = {};
    ((sl && sl.samples) || []).forEach((x) => {
      const d = dk(x.endDate), src = x.sourceId || x.sourceName || 'phone';
      const t = ((nights[d] = nights[d] || {})[src] = nights[d][src] || { asleep: 0, deep: 0, rem: 0 });
      const segs = x.hasStageData && x.stages && x.stages.length ? x.stages.map((st) => [st.stage, st.durationMinutes]) : [[x.sleepState || 'asleep', x.value]];
      segs.forEach(([st, min]) => { if (!min || st === 'awake' || st === 'inBed') return; t.asleep += min; if (st === 'deep') t.deep += min; if (st === 'rem') t.rem += min; });
    });
    Object.entries(nights).forEach(([d, bySrc]) => {
      const best = Object.values(bySrc).sort((a, b) => b.asleep - a.asleep)[0];
      if (!best || best.asleep < 60) return;   // under an hour is a nap, not the night
      const r = row(d); r.sleepH = best.asleep / 60; if (best.deep) r.deepH = best.deep / 60; if (best.rem) r.remH = best.rem / 60;
    });
    return Object.values(days).filter((r) => Object.keys(r).length > 1).sort((a, b) => a.d.localeCompare(b.d));
  }
  N.health = { available, connect, readDays, types: READ };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — ANATOMY: original holographic body art drawn as SVG ═══
   bodyMap()  → front-facing x-ray body with clickable biomarker-system markers
   muscleMap() → same body with muscle groups lit by training load */
(function () {
  'use strict';
  const { esc } = OS;
  let n = 0;

  // skeleton of the figure, viewBox 0 0 200 440, figure faces the viewer (its right = screen left)
  const J = {
    head: [100, 40], neckTop: [100, 60], neckBot: [100, 76],
    shR: [70, 88], shL: [130, 88], elR: [57, 152], elL: [143, 152], wrR: [50, 210], wrL: [150, 210], haR: [47, 230], haL: [153, 230],
    hipR: [86, 214], hipL: [114, 214], knR: [83, 312], knL: [117, 312], anR: [82, 402], anL: [118, 402], ftR: [75, 420], ftL: [125, 420]
  };
  const P = (a) => a.join(' ');
  const line = (a, b, w, extra = '') => `<path d="M${P(a)} L${P(b)}" stroke-width="${w}" ${extra}/>`;
  const TORSO = `M70 82 C84 77 116 77 130 82 C137 96 134 122 128 142 C123 162 118 178 117 192 C121 202 123 210 121 220 L79 220 C77 210 79 202 83 192 C82 178 77 162 72 142 C66 122 63 96 70 82 Z`;

  function figure(id, opts = {}) {
    const limbs = [
      [J.shR, J.elR, 17], [J.elR, J.wrR, 13], [J.wrR, J.haR, 11], [J.shL, J.elL, 17], [J.elL, J.wrL, 13], [J.wrL, J.haL, 11],
      [J.hipR, J.knR, 27], [J.knR, J.anR, 18], [J.anR, J.ftR, 10], [J.hipL, J.knL, 27], [J.knL, J.anL, 18], [J.anL, J.ftL, 10], [J.neckTop, J.neckBot, 15]
    ];
    const body = `<path d="${TORSO}"/>${limbs.map(([a, b, w]) => line(a, b, w)).join('')}<ellipse cx="100" cy="38" rx="17" ry="21"/>`;
    const glowBody = `<path d="${TORSO}" stroke-width="10"/>${limbs.map(([a, b, w]) => line(a, b, w + 10)).join('')}<ellipse cx="100" cy="38" rx="19" ry="23" stroke-width="10"/>`;
    // x-ray structure: skull, spine, ribs, pelvis, long bones, vessel lines
    const ribs = Array.from({ length: 6 }, (_, i) => { const y = 96 + i * 11, w = 24 - Math.abs(i - 2) * 1.5; return `<path d="M100 ${y} C${100 - w} ${y - 4} ${100 - w - 4} ${y + 6} ${100 - w + 2} ${y + 9}"/><path d="M100 ${y} C${100 + w} ${y - 4} ${100 + w + 4} ${y + 6} ${100 + w - 2} ${y + 9}"/>`; }).join('');
    const bones = [[J.shR, J.elR], [J.elR, J.wrR], [J.shL, J.elL], [J.elL, J.wrL], [J.hipR, J.knR], [J.knR, J.anR], [J.hipL, J.knL], [J.knL, J.anL]].map(([a, b]) => line(a, b, 1.6)).join('');
    const xray = `<g class="an-bone" fill="none">
        <ellipse cx="100" cy="36" rx="11" ry="14"/><path d="M92 46 Q100 54 108 46"/>
        <path d="M100 62 L100 206" stroke-dasharray="2.2 1.6" stroke-width="2"/>${ribs}
        <path d="M76 88 L124 88"/><path d="M84 200 C90 216 110 216 116 200"/><path d="M80 204 C82 194 92 192 100 198 C108 192 118 194 120 204"/>${bones}
        ${[J.elR, J.elL, J.knR, J.knL, J.shR, J.shL].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('')}
      </g>
      <g class="an-vessel" fill="none">
        <path d="M104 96 C112 104 112 118 106 128 C98 140 96 170 98 200 C96 240 92 280 86 312"/>
        <path d="M98 200 C102 240 108 280 114 312"/><path d="M100 82 C88 84 76 100 66 120 C60 140 56 180 52 210"/><path d="M100 82 C112 84 124 100 134 120 C140 140 144 180 148 210"/>
        <path d="M100 76 L100 58 M96 70 C92 60 92 50 94 42 M104 70 C108 60 108 50 106 42"/>
      </g>`;
    return `<defs>
        <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--holo-1)"/><stop offset=".55" stop-color="var(--holo-2)"/><stop offset="1" stop-color="var(--holo-1)"/></linearGradient>
        <radialGradient id="${id}-r" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="var(--holo-2)" stop-opacity=".45"/><stop offset="1" stop-color="var(--holo-2)" stop-opacity="0"/></radialGradient>
        <filter id="${id}-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
        <pattern id="${id}-p" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="var(--holo-2)" opacity=".35"/></pattern>
      </defs>
      <rect x="-40" y="-20" width="280" height="480" fill="url(#${id}-p)" opacity="${opts.dots === false ? 0 : 0.5}"/>
      <ellipse cx="100" cy="190" rx="110" ry="220" fill="url(#${id}-r)"/>
      <g class="an-glow" fill="var(--holo-2)" stroke="var(--holo-2)" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}-b)" opacity=".55">${glowBody}</g>
      <g class="an-body" fill="url(#${id}-g)" stroke="url(#${id}-g)" stroke-linecap="round" stroke-linejoin="round" opacity=".9">${body}</g>
      <g class="an-skin" fill="none" stroke="var(--holo-3)" stroke-width=".8" opacity=".55"><path d="${TORSO}"/><ellipse cx="100" cy="38" rx="17" ry="21"/></g>
      ${xray}
      <ellipse cx="100" cy="428" rx="46" ry="6" fill="var(--holo-2)" opacity=".25"/>`;
  }

  // where each biomarker system lives on the body
  const SYS_POS = {
    'Thyroid': [100, 70], 'Cardiometabolic': [111, 106], 'Liver & kidney': [87, 130], 'Metabolic': [104, 146], 'Nutrients': [96, 166],
    'Hormonal': [100, 190], 'Blood': [58, 158], 'Muscle': [115, 262], 'Inflammation': [83, 312]
  };

  // systems: [{ sy, score, status }] · selected: name · act: data-act for clicks
  function bodyMap(systems, selected, act = 'sys') {
    const id = 'bm' + (++n);
    const marks = systems.filter((s) => SYS_POS[s.sy]).map((s) => {
      const [x, y] = SYS_POS[s.sy], on = s.sy === selected;
      return `<g class="an-mark st-${s.status} ${on ? 'on' : ''}" data-act="${act}" data-sys="${esc(s.sy)}" tabindex="0" role="button" aria-label="${esc(s.sy)}, score ${Math.round(s.score)}">
        <circle class="an-pulse" cx="${x}" cy="${y}" r="9"/><circle class="an-dot" cx="${x}" cy="${y}" r="${on ? 8 : 6.2}"/>
        <text x="${x}" y="${y + 2.6}" text-anchor="middle">${s.status === 'good' ? 'A' : s.status === 'warn' ? 'B' : 'C'}</text>
        ${on ? `<path d="M${x + 9} ${y} L${x < 100 ? x - 36 : x + 30} ${y - 18}" class="an-lead"/><text class="an-label" x="${x < 100 ? x - 38 : x + 32}" y="${y - 21}" text-anchor="${x < 100 ? 'end' : 'start'}">${esc(s.sy)} ${Math.round(s.score)}</text>` : ''}
        <title>${esc(s.sy)} · ${Math.round(s.score)}</title></g>`;
    }).join('');
    return `<svg class="anatomy" viewBox="-30 -8 260 448" role="img" aria-label="Body map of biomarker systems">${figure(id)}${marks}</svg>`;
  }

  // muscle groups (front view) as soft ellipses over the figure
  const MUSCLES = {
    delts: [[70, 92, 10, 13], [130, 92, 10, 13]], chest: [[88, 106, 14, 11], [112, 106, 14, 11]], biceps: [[62, 122, 7, 17], [138, 122, 7, 17]],
    triceps: [[58, 128, 6, 18], [142, 128, 6, 18]], forearms: [[54, 182, 6, 20], [146, 182, 6, 20]], core: [[100, 158, 13, 30]], obliques: [[82, 160, 6, 20], [118, 160, 6, 20]],
    quads: [[86, 262, 12, 38], [114, 262, 12, 38]], adductors: [[95, 250, 4, 24], [105, 250, 4, 24]], calves: [[82, 352, 8, 24], [118, 352, 8, 24]]
  };
  const MUSCLE_NAMES = { delts: 'Deltoids', chest: 'Chest', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', core: 'Core', obliques: 'Obliques', quads: 'Quads', adductors: 'Adductors', calves: 'Calves', rotator: 'Rotator cuff', glutes: 'Glutes', hamstrings: 'Hamstrings', back: 'Lower back', neck: 'Neck', tibialis: 'Shins', upperback: 'Upper back', lats: 'Lats' };
  function muscleMap(load) {
    const id = 'mm' + (++n);
    const regions = Object.entries(MUSCLES).map(([m, els]) => {
      const v = Math.max(0, Math.min(1, load[m] || 0));
      if (v < 0.05) return '';
      return els.map(([cx, cy, rx, ry]) => `<ellipse class="an-musc" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" style="opacity:${(0.25 + v * 0.75).toFixed(2)}"><title>${MUSCLE_NAMES[m]} ${Math.round(v * 100)}%</title></ellipse>`).join('');
    }).join('');
    return `<svg class="anatomy" viewBox="-30 -8 260 448" role="img" aria-label="Muscle activation map">${figure(id, { dots: false })}<g filter="url(#${id}-b)" opacity=".7">${regions}</g><g>${regions}</g></svg>`;
  }

  OS.anatomy = { bodyMap, muscleMap, MUSCLE_NAMES };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — HEALTH LAYER: Today · Biology · Fuel · Life · Profile ═══ */
(function () {
  'use strict';
  const { esc, clamp, dayKey, addDays, fmtDate, fmt, spark, ring, pill, icon, targets, protocol, markerEval, dash: D } = OS;
  const vs = (a, b, unit = '') => (a == null || b == null ? '' : `${a - b >= 0 ? '+' : ''}${Math.round((a - b) * 10) / 10}${unit} vs base`);

  const CAT = { supplement: 'Supplement', training: 'Training', nutrition: 'Nutrition', sleep: 'Sleep', mind: 'Mind', move: 'Move', fuel: 'Fuel', work: 'Work', life: 'Life' };
  const catChip = (c) => `<span class="chip chip-${c}">${esc(CAT[c] || c)}</span>`;
  // "Start with my own data": two steps, then the member's own empty Myo (OS.blank) replaces the sample member
  let freshAsk = false;
  const freshConfirm = () => `<div class="confirm fresh-confirm" role="group" aria-label="Start with your own data"><p><b>Clear the sample member?</b> This removes the example labs, wearable nights, meals, training log, day plan and goals so Myo starts empty with your own data. Your appearance settings and progress photos stay. You can bring the sample back from Profile.</p><div class="row"><button class="btn" data-act="fresh">Yes, start with my own data</button><button class="btn ghost" data-act="fresh-cancel">Keep the sample</button></div></div>`;
  const sampleBanner = (s) => s.sample ? `<div class="banner sample-banner" role="note"><div><strong>Sample member profile.</strong> Every number here is example data so you can see the system working.</div>
    ${freshAsk ? freshConfirm() : `<div class="row"><button class="btn sm" data-act="fresh-ask">Start with my own data</button><button class="link small" data-act="go" data-to="profile">Edit profile instead</button></div>`}</div>` : '';
  OS.sampleBanner = sampleBanner;
  OS.act('fresh-ask', () => { freshAsk = true; OS.render(); });
  OS.act('fresh-cancel', () => { freshAsk = false; OS.render(); });
  OS.act('fresh', () => {
    const old = OS.state, keep = { termsAccepted: old.termsAccepted, welcomed: old.welcomed };
    freshAsk = false;
    OS.state = Object.assign(OS.blank(), keep);
    OS.Persist.save(OS.state);   // signed in, this also replaces the sample in the member's account
    if (OS.setup) { OS.setup.start('intro'); OS.toast('Started fresh. Choose how you want to use Myo, then add what you like.'); return; }
    OS.go('welcome');
    OS.toast('Started fresh. Begin with your profile, then labs and a wearable.');
  });
  const head = (eyebrow, title, sub = '', right = '') => `<header class="vhead"><div><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${right ? `<div class="vhead-r">${right}</div>` : ''}</header>`;

  function rangeBar(m) {
    const v = OS.hasValue(m) ? Number(m.value) : null;
    const nums = [m.normal[0], m.normal[1], m.optimal[0], m.optimal[1], v].filter((x) => x != null);
    let lo = Math.min(...nums), hi = Math.max(...nums);
    const span = hi - lo || Math.abs(hi) || 1;
    lo = Math.max(0, lo - span * 0.25); hi = hi + span * 0.25;
    const X = (x) => clamp(((x - lo) / (hi - lo)) * 100, 0, 100);
    const band = (r, cls) => { const a = X(r[0] ?? lo), b = X(r[1] ?? hi); return `<span class="rb-${cls}" style="left:${a}%;width:${Math.max(1, b - a)}%"></span>`; };
    const e = markerEval(m);
    return `<div class="rbar" title="Normal ${fmtR(m.normal)} · Optimal ${fmtR(m.optimal)} · Peak ${fmtR(OS.peakOf(m))} ${esc(m.unit)}">${band(m.normal, 'normal')}${band(m.optimal, 'opt')}${band(OS.peakOf(m), 'peak')}<span class="rb-tick rb-${e.status}" style="left:${X(v)}%"></span></div>`;
  }
  function systemsOf(s, sc) {
    return [...new Set(s.markers.map((m) => m.system))].map((sy) => {
      const xs = sc.markers.filter((x) => x.m.system === sy), w = xs.reduce((a, x) => a + x.m.weight, 0);
      const sx = xs.filter((x) => x.e.score != null), sw = sx.reduce((a, x) => a + x.m.weight, 0);
      const score = sw ? sx.reduce((a, x) => a + x.e.score * x.m.weight, 0) / sw : null, bad = xs.filter((x) => x.e.status === 'bad').length, warn = xs.filter((x) => x.e.status === 'warn').length;
      return { sy, n: xs.length, score, bad: bad + warn, status: !sx.length ? 'muted' : bad ? 'bad' : warn ? 'warn' : 'good', xs };
    });
  }
  // results Myo won't plan around: a neutral pause notice, never a diagnosis or a call to act on a value (launch plan r0c)
  const redFlagBanner = (sc) => { const F = sc.redFlags || [], n = F.length, many = n > 1; return (n ? `<div class="redflag paused" role="note"><div class="rf-h">${icon('biology', 18)}<b>Plans paused for ${many ? `${n} results` : 'one result'}</b></div>
    <ul>${F.map((f) => `<li><b>${esc(f.name)} ${esc(String(f.value))} ${esc(f.unit || '')}</b></li>`).join('')}</ul>
    <p>${many ? 'These are' : 'This is'} outside the range Myo plans around, so Myo won't build plans for ${many ? 'them' : 'it'}. A healthcare professional can help you understand ${many ? 'them' : 'it'}; for a lab result, that's the clinician who ordered the test. If you feel very unwell, or in an emergency, call 911 or your local emergency number.</p></div>` : '') + suspectBanner(sc); };
  // a value no real result can take is set aside: usually an ID or phone number read from the report
  const suspectBanner = (sc) => sc.suspect && sc.suspect.length ? `<div class="banner warn" role="note"><b>${sc.suspect.length > 1 ? `${sc.suspect.length} results look wrong` : 'A result looks wrong'}.</b> ${sc.suspect.map(({ m }) => `${esc(m.name)} ${esc(Number(m.value).toLocaleString())} ${esc(m.unit)}`).join('; ')} ${sc.suspect.length > 1 ? 'are' : 'is'} outside any possible range, so Myo has set ${sc.suspect.length > 1 ? 'them' : 'it'} aside: not scored and not a red flag. This usually means an ID or reference number was read from the report. <a href="#biology">Correct it on Biology</a> with the value from your report.</div>` : '';
  const termsCard = (s) => s.termsAccepted ? '' : `<div class="terms-card" role="note"><div><b>How Myo works</b><p>${esc(OS.TERMS)}</p></div><button class="btn" data-act="terms-accept">Got it</button></div>`;
  OS.act('terms-accept', () => OS.update((s) => { s.termsAccepted = new Date().toISOString(); }, { keepSample: true }));
  const fmtR = (r) => r[0] == null ? `< ${r[1]}` : r[1] == null ? `> ${r[0]}` : `${r[0]}–${r[1]}`;

  /* ═══ TODAY ═══════════════════════════════════════════════════════ */
  OS.register('today', {
    title: 'Today', icon: 'today',
    mount(root, s, sc) { const a3d = OS.Anatomy ? OS.Anatomy.mountAll(root) : null; if (OS.Scan) OS.Scan.mount(root, s, sc); return () => { if (a3d) a3d(); }; },
    render(s, sc) {
      const today = dayKey();
      const done = s.protocolDone[today] || {};
      const items = protocol(s, sc);
      const doneN = items.filter((i) => done[i.id]).length;
      const P = sc.parts;
      const bars = [['Biology', P.biology, 'biology'], ['Recovery', P.recovery, 'biology'], ['Training', P.training, 'training'], ['Nutrition', P.nutrition, 'fuel'], ['Life', P.life, 'life']]
        .map(([n, v, r]) => `<button class="sbar" data-act="go" data-to="${r}"><span>${n}</span><span class="sbar-track"><span style="width:${v == null ? 0 : v.toFixed(0)}%"></span></span><b class="num">${D(v, 0)}</b></button>`).join('');
      const vt = s.vitals;
      const now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
      const blocks = [...s.life.blocks].sort((a, b) => a.t.localeCompare(b.t));
      const toM = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
      const cur = blocks.find((b) => mins >= toM(b.t) && mins < toM(b.t) + b.dur);
      const next = blocks.find((b) => toM(b.t) > mins);
      const ses = s.training.session.exercises;
      const setsAll = ses.flatMap((e) => e.sets), setsDone = setsAll.filter((x) => x.done).length;
      const flagged = sc.flagged.sort((a, b) => a.e.score - b.e.score).slice(0, 4);
      const insight = coachLine(s, sc);
      const grouped = items.map((i) => `
        <li class="proto ${done[i.id] ? 'is-done' : ''}">
          <button class="check" data-act="proto-toggle" data-id="${esc(i.id)}" aria-pressed="${!!done[i.id]}" aria-label="Mark ${esc(i.title)} done">${icon('check', 16)}</button>
          <div class="proto-body"><div class="proto-top">${catChip(i.cat)}<span class="proto-time num">${esc(i.time || '')}</span></div>
          <p class="proto-title">${esc(i.title)}</p><p class="proto-detail">${esc(i.detail || '')}</p>
          ${i.marker ? `<button class="link small" data-act="go" data-to="biology">Linked marker: ${esc((s.markers.find((m) => m.id === i.marker) || {}).name || i.marker)}</button>` : ''}
          ${i.route ? `<button class="link small" data-act="go" data-to="${i.route}">Open ${esc(OS.views[i.route].title)}</button>` : ''}</div>
        </li>`).join('');
      return `${redFlagBanner(sc)}${OS.watch ? OS.watch.banner(s, 'today') : ''}${termsCard(s)}${sampleBanner(s)}
      ${head(now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }), 'Command center', `${doneN} of ${items.length} protocol actions done · ${sc.readiness == null ? 'connect a ring or strap for readiness' : 'readiness ' + sc.readiness}`)}
      ${!sc.redFlags.length && OS.onboard ? OS.onboard.todayCard(s) : ''}
      ${!sc.redFlags.length && OS.learning && OS.learning.nextCard ? OS.learning.nextCard(s) : ''}
      ${commandStage(s, sc, items, done, setsDone)}
      ${OS.Scan ? OS.Scan.insight(s, sc, systemsOf(s, sc)) : ''}
      <div class="grid g-3">
        <section class="card">
          <div class="card-h"><h2>Your body, scored</h2><button class="link small" data-act="go" data-to="biology">Biology</button></div>
          <div class="score-body"><div class="score-ring">${ring(sc.mk, 148, 10, 'Myo Score')}<div class="score-num"><b class="num">${D(sc.mk)}</b><span>${sc.mk == null ? 'Add data' : 'Myo Score'}</span></div></div>
          <div class="sbars">${bars}</div></div>
        </section>
        <section class="card">
          <div class="card-h"><h2>Readiness</h2>${sc.readiness == null ? pill('muted', 'No data yet') : pill(sc.readiness >= 75 ? 'good' : sc.readiness >= 60 ? 'warn' : 'bad', sc.readiness >= 75 ? 'Primed' : sc.readiness >= 60 ? 'Moderate' : 'Recover')}</div>
          <div class="big num">${D(sc.readiness)}<small>/100</small></div>
          <div class="kv3">
            <div><span>HRV</span><b class="num">${D(vt.hrv)} ms</b><em class="${vt.hrv >= vt.hrvBase ? 'up' : 'down'}">${vs(vt.hrv, vt.hrvBase)}</em></div>
            <div><span>Resting HR</span><b class="num">${D(vt.rhr)} bpm</b><em class="${vt.rhr <= vt.rhrBase ? 'up' : 'down'}">${vs(vt.rhr, vt.rhrBase)}</em></div>
            <div><span>Sleep</span><b class="num">${D(vt.sleepH)} h</b><em>${vt.sleepScore == null ? '' : 'score ' + vt.sleepScore}</em></div>
          </div>
          <div class="spark-row"><span class="muted small">HRV, 7 days</span>${spark(vt.hrvTrend, 160, 34)}</div>
        </section>
        <section class="card">
          <div class="card-h"><h2>Right now</h2><button class="link small" data-act="go" data-to="life">Open day plan</button></div>
          ${cur ? `<div class="now-block">${catChip(cur.cat)}<p class="now-title">${esc(cur.title)}</p><p class="muted num">${cur.t} · ${cur.dur} min</p></div>` : `<p class="muted">Nothing scheduled this minute.</p>`}
          ${next ? `<div class="next-block"><span class="eyebrow">Next · ${next.t}</span><p>${esc(next.title)}</p></div>` : ''}
          <div class="mini-prog"><span>Session</span><span class="sbar-track"><span style="width:${setsAll.length ? (setsDone / setsAll.length * 100).toFixed(0) : 0}%"></span></span><b class="num">${setsDone}/${setsAll.length} sets</b></div>
        </section>
      </div>

      <div class="grid g-2-1">
        <section class="card">
          <div class="card-h"><h2>Today's protocol</h2><span class="muted small">Your plan to move every marker toward peak</span></div>
          <ol class="proto-list">${grouped}</ol>
          <p class="fine">Built from your biomarkers, readiness and goals. Myo rewrites it after every retest and every wearable sync.</p>
        </section>
        <div class="stack">
          <section class="card insight">
            <div class="card-h"><h2>Myo says</h2><span class="chip chip-ai">AI coach</span></div>
            <p>${insight}</p>
            <button class="btn" data-act="go" data-to="coach">${icon('coach', 16)} Ask Myo</button>
          </section>
          <section class="card">
            <div class="card-h"><h2>Needs attention</h2><button class="link small" data-act="go" data-to="biology">All ${s.markers.length} markers</button></div>
            <ul class="flag-list">${flagged.map((x) => `<li><div><b>${esc(x.m.name)}</b><span class="muted small">${esc(x.m.system)}</span></div><div class="flag-v"><span class="num">${x.m.value} ${esc(x.m.unit)}</span>${pill(x.e.status, x.e.tier === 'danger' ? 'Red flag' : x.e.status === 'bad' ? 'Out' : 'Below optimal')}</div></li>`).join('') || '<li class="muted">All markers optimal.</li>'}</ul>
          </section>
          <section class="card">
            <div class="card-h"><h2>Equipment</h2><button class="link small" data-act="go" data-to="machines">Fleet</button></div>
            <ul class="mach-mini">${s.machines.slice(0, 5).map((m) => `<li><span class="dot dot-${m.status}"></span><span>${esc(m.name)}</span><span class="muted small">${esc(statusText(m.status))}</span></li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
    }
  });

  /* ═══ COMMAND STAGE — holographic body with floating glass readouts ═══ */
  function smoothPath(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; }
    return d;
  }
  function ecg(w = 180, h = 40) {
    const beat = (x) => `L${x} 24 L${x + 8} 24 Q${x + 11} 18 ${x + 14} 24 L${x + 20} 24 L${x + 23} 28 L${x + 27} 4 L${x + 31} 34 L${x + 34} 24 L${x + 42} 24 Q${x + 48} 15 ${x + 54} 24`;
    return `<svg class="cc-ecg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 ${beat(4)} ${beat(62)} ${beat(120)} L${w} 24"/></svg>`;
  }
  const doseRe = /^(.*?),?\s+(\d[\d,.]*\s?(?:IU|mg|mcg|g)\b.*)$/;

  /* ── Core modules around the body: one master drop-down card each for Body, Training and Life (left) and Myo and More
     (right), plus Find any page. Each opens js/coremenu.js: every page in that module, and the chosen page's tabs and
     sections. Replaces the 117 squares of 2.7.0 so the page stays clear; the live numbers they showed move into the
     menus (OS.hubVals). ── */
  const CORE = { body: ['body', 'l'], training: ['training', 'l'], life: ['life', 'l'], myo: ['myo', 'r'], more: ['system', 'r'] };
  function coreModules(s, sc, setsDone) {
    const groups = (OS.navGroups ? OS.navGroups() : []).filter((g) => CORE[g.k]);
    if (!groups.length) return '';
    const vt = s.vitals, water = s.nutrition.water[dayKey()] || 0, good = sc.markers.filter((x) => x.e.status === 'good').length;
    // a live number beside the pages where Myo already has one (shown in the master menus)
    OS.hubVals = {
      score: sc.mk != null ? String(Math.round(sc.mk)) : '', dashboard: sc.readiness != null ? String(Math.round(sc.readiness)) : '',
      sleep: vt.sleepH != null ? `${vt.sleepH} h` : '', heart: vt.rhr != null ? `${vt.rhr} bpm` : '',
      biology: sc.markers.length ? `${good}/${sc.markers.length}` : '', training: setsDone ? `${setsDone} sets` : '',
      fuel: water ? `${(water / 1000).toFixed(1)} L` : ''
    };
    const line = {
      body: sc.markers.length ? `${good} of ${sc.markers.length} markers on target` : 'Labs, record, organs, scans',
      training: setsDone ? `${setsDone} sets done today` : 'Sessions, form, labs, gear',
      life: water ? `${(water / 1000).toFixed(1)} L water today` : 'Food, mind, habits, family',
      myo: sc.mk != null ? `Myo Score ${Math.round(sc.mk)}${sc.readiness != null ? ` · ready ${Math.round(sc.readiness)}` : ''}` : 'Hub, dashboard, twin, insights',
      more: 'Care, emergency, reports, learning'
    };
    const chev = '<svg class="cxm-c" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 3l3 3-3 3"/></svg>';
    const card = (g) => { const ic = (OS.views[CORE[g.k][0]] || {}).icon || CORE[g.k][0];
      return `<button type="button" class="cxm cx-t" data-g="${g.k}" data-side="${CORE[g.k][1]}" aria-haspopup="menu" aria-expanded="false">
        <span class="cxm-ic" aria-hidden="true">${icon(ic, 20)}</span><span class="cxm-tx"><b>${esc(g.label)} <span class="cxm-n num">${g.items.length}</span></b><small>${esc(line[g.k])}</small></span>${chev}</button>`; };
    const side = (k) => groups.filter((g) => CORE[g.k][1] === k).map(card).join('');
    const find = `<button type="button" class="cxm cxm-find" data-act="find" aria-haspopup="dialog"><span class="cxm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></span><span class="cxm-tx"><b>Find any page</b><small>Search all of Myo<span class="cxm-kbd"> · Ctrl K</span></small></span></button>`;
    return {
      left: `<nav class="cxw cxw-l" aria-label="Core modules">${side('l')}</nav>`,
      right: `<nav class="cxw cxw-r" aria-label="More core modules">${side('r')}${find}</nav>`
    };
  }

  function commandStage(s, sc, items, done, setsDone) {
    const vt = s.vitals, today = dayKey(), tg = targets(s.profile);
    const water = s.nutrition.water[today] || 0, wf = clamp(water / tg.water, 0, 1);
    const P = sc.parts;
    const parts = [['B', 'Biology', P.biology], ['R', 'Recovery', P.recovery], ['T', 'Training', P.training], ['N', 'Nutrition', P.nutrition], ['L', 'Life', P.life]];
    const tr = (vt.hrvTrend || []).filter((v) => v != null), tmax = Math.max(...tr), tmin = Math.min(...tr) * 0.8;
    const hrvBars = tr.map((v, i) => `<i style="height:${tmax > tmin ? (((v - tmin) / (tmax - tmin)) * 100).toFixed(0) : 50}%" class="${i === tr.length - 1 ? 'on' : ''}"></i>`).join('');
    const wpts = [0.04, 0.16, 0.22, 0.4, 0.5, 0.74, 1].map((f, i) => [i * 30, 46 - (f * wf * 40 + 3)]);
    const wline = smoothPath(wpts);
    const active = Math.round((vt.steps || 0) * 0.04 + setsDone * 9);
    const supps = items.filter((i) => i.cat === 'supplement').slice(0, 3).map((i) => {
      const m = i.title.match(doseRe), name = m ? m[1] : i.title, dose = m ? m[2] : '';
      return `<li><button class="cc-supp ${done[i.id] ? 'is-done' : ''}" data-act="proto-toggle" data-id="${esc(i.id)}" aria-pressed="${!!done[i.id]}">
        <span class="cc-supp-top"><b>${esc(name)}</b><span class="num">${esc(dose)}</span></span>
        <span class="cc-supp-sub">${done[i.id] ? 'Taken' : esc(i.time || '')} · ${esc((i.detail || '').split('.')[0])}</span></button></li>`;
    }).join('');
    const sync = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`;
    const SC = OS.Scan, systems = systemsOf(s, sc), fig = `${OS.anatomy.bodyMap(systems, null, 'go-sys')}<div class="cc-scan" aria-hidden="true"></div>`;
    const mods = coreModules(s, sc, setsDone);
    return `<section class="cc-stage mode-${SC ? SC.mode : 'holo'}${mods ? ' has-mods' : ''}" aria-label="Body command center">
      <div class="cc-gridbg" aria-hidden="true"></div>
      <div class="cc-top"><p class="cc-hud" aria-hidden="true"><span class="cc-live"></span>MK-OS // ${SC && SC.mode === '3d' ? 'ANATOMY · BODYPARTS3D' : SC && SC.mode === 'camera' ? 'PROGRESS CAMERA' : SC && SC.mode === 'anatomy' ? 'ANATOMY LAYERS' : 'BODY SCAN'} · ${s.markers.length} MARKERS · SYNC ${sync}</p>${SC ? SC.modeSeg() : ''}</div>
      ${mods ? mods.left + mods.right : ''}
      <div class="cc-fig">
        <div class="cc-orbit" aria-hidden="true"><i></i><i></i><i></i></div>
        ${SC ? SC.center(s, sc, systems, fig) : fig}
      </div>

      <button class="gc a-score" data-act="go" data-to="biology">
        <span class="gc-h">${icon('biology', 15)} Myo Score</span>
        <span class="gc-bars gc-bars-l">${parts.map(([k, n, v]) => `<i style="height:${v == null ? 0 : v.toFixed(0)}%" title="${n} ${D(v, 0)}"><em>${k}</em></i>`).join('')}</span>
        <span class="gc-v"><b class="num">${D(sc.mk)}</b><small>/100</small></span>
      </button>

      <div class="gc a-ready">
        <span class="gc-h">${icon('today', 15)} Readiness</span>
        <span class="gc-bars">${hrvBars}</span>
        <span class="gc-v"><b class="num">${D(sc.readiness)}</b><small>/100</small></span>
        <span class="gc-f">${vt.hrv == null ? 'Connect a ring or strap' : `HRV ${vt.hrv} ms ${vs(vt.hrv, vt.hrvBase) ? '· ' + vs(vt.hrv, vt.hrvBase) : ''}`}</span>
      </div>

      <div class="gc a-hyd">
        <span class="gc-h">${icon('fuel', 15)} Hydration</span>
        <svg class="gc-area" viewBox="0 0 180 48" preserveAspectRatio="none" aria-hidden="true"><path class="fill" d="${wline} L180 48 L0 48 Z"/><path class="ln" d="${wline}"/></svg>
        <span class="gc-v"><b class="num">${(water / 1000).toFixed(water % 1000 ? 2 : 1).replace(/0$/, '')}</b><small>Liters</small></span>
        <span class="gc-row"><span class="gc-f">of ${(tg.water / 1000).toFixed(1)} L target</span><button class="gc-add" data-act="water" data-ml="250" aria-label="Log 250 ml of water">+250 ml</button></span>
      </div>

      <div class="gc a-hr">
        <span class="gc-h">${icon('biology', 15)} Resting HR</span>
        ${ecg()}
        <span class="gc-v"><b class="num">${D(vt.rhr)}</b><small>BPM</small></span>
        <span class="gc-f">${vt.rhr == null ? 'Connect a ring or strap' : `${vs(vt.rhr, vt.rhrBase).replace(' vs base', ' vs baseline')}${vt.sleepH == null ? '' : ' · sleep ' + vt.sleepH + ' h'}`}</span>
      </div>

      <div class="gc gc-dark a-supp">
        <span class="gc-h">Today's stack <span class="gc-tag">Protocol</span></span>
        <ul class="cc-supps">${supps || '<li class="gc-f">No supplements in today\'s protocol.</li>'}</ul>
      </div>

      <button class="gc a-cal" data-act="go" data-to="training">
        <span class="gc-h">${icon('training', 15)} Active cals</span>
        <span class="gc-v"><b class="num">${fmt(active)}</b><small>kcal</small></span>
        <span class="gc-f">${fmt(vt.steps)} steps · ${setsDone} sets done</span>
      </button>

      <p class="cc-hud cc-hud-b" aria-hidden="true">${s.vitals.src ? (/sample/.test(s.vitals.src) ? 'SAMPLE FEED · ' : 'LIVE DATA · ') : s.sample ? 'SAMPLE FEED · ' : ''}${Object.entries(s.wearables).filter(([, v]) => v).map(([k]) => k.toUpperCase()).join(' + ')} · TAP A MARKER TO OPEN ITS SYSTEM</p>
    </section>`;
  }
  const statusText = (st) => ({ online: 'Connected', idle: 'Idle', beta: 'Beta', planned: 'Planned', offline: 'Offline' }[st] || st);
  OS.statusText = statusText;

  function coachLine(s, sc) {
    const flags = new Set((sc.redFlags || []).map((f) => f.id)), R = OS.procedure ? OS.procedure.recovery(s) : null;
    const worst = [...sc.flagged].filter((x) => !flags.has(x.m.id)).sort((a, b) => a.e.score - b.e.score)[0];
    const vt = s.vitals;
    const parts = [];
    if (R && R.phase === 'recovering') parts.push(`Hard training is paused while you recover from ${esc(R.name)}. Follow the plan your surgical team gave you.`);
    else if (sc.readiness == null) parts.push(sc.empty ? 'Welcome to Myo. Add your labs, connect a ring or strap, and log a session: your scores and daily plan build from your own data.' : 'Connect a ring or strap so Myo can read your readiness each morning.');
    else if (sc.readiness >= 75) parts.push(!Number.isFinite(vt.hrv - vt.hrvBase) || vt.hrv == null || vt.hrvBase == null || vt.sleepH == null ? `Readiness is ${sc.readiness}, so today is a good day to train as planned and push the load.` : `HRV is ${vt.hrv - vt.hrvBase >= 0 ? 'up ' + (vt.hrv - vt.hrvBase) : 'down ' + (vt.hrvBase - vt.hrv)} ms on your baseline and you slept ${vt.sleepH} h, so today is a good day to train as planned and push the load.`);
    else if (sc.readiness >= 60) parts.push(`Readiness is ${sc.readiness}. Keep today's working sets at RPE 7–8 and skip any top set.`);
    else parts.push(`Readiness is ${sc.readiness}. Swap the heavy session for mobility and Zone 2, then retest readiness tomorrow.`);
    if (worst) parts.push(`Your biggest lever in the labs is <b>${esc(worst.m.name)}</b> at ${worst.m.value} ${esc(worst.m.unit)} (optimal ${fmtR(worst.m.optimal)}).`);
    // example data only: a real member's form checks are on Form check
    if (s.sample && s.training.session.exercises[0] && !(R && R.phase === 'recovering')) parts.push('AR-Vision flagged left shoulder elevation last session. Do 2 sets of band external rotations before pressing.');
    return parts.join(' ');
  }
  OS.coachLine = coachLine;

  OS.act('proto-toggle', (el) => { const id = el.dataset.id, k = dayKey(); OS.update((s) => { s.protocolDone[k] = s.protocolDone[k] || {}; s.protocolDone[k][id] = !s.protocolDone[k][id]; }); });
  OS.act('go', (el) => OS.go(el.dataset.to));

  /* ═══ BIOLOGY ═════════════════════════════════════════════════════ */
  let sysFilter = 'All', editId = null;
  OS.register('biology', {
    title: 'Biology', icon: 'biology',
    mount(root) { return OS.Anatomy ? OS.Anatomy.mountAll(root) : undefined; },
    render(s, sc) {
      const systems = [...new Set(s.markers.map((m) => m.system))];
      const bySys = systemsOf(s, sc);
      const optimal = sc.markers.filter((x) => x.e.status === 'good').length, peakN = sc.peak;
      const due = s.labsDate ? dayKey(addDays(new Date(s.labsDate + 'T12:00:00'), s.retestDays)) : null;
      const daysLeft = due ? Math.round((new Date(due + 'T12:00:00') - new Date()) / 864e5) : null;
      const rows = sc.markers.filter((x) => sysFilter === 'All' || x.m.system === sysFilter).map(({ m, e }) => `
        <tr>
          <td><b>${esc(m.name)}</b><span class="muted small block">${esc(m.system)}</span></td>
          <td class="num">${editId === m.id
            ? `<form data-submit="marker-save" data-id="${m.id}" class="inline-edit"><label class="sr" for="mv-${m.id}">New value</label><input id="mv-${m.id}" name="v" type="number" step="any" value="${m.value ?? ''}" autofocus><button class="btn sm">Save</button></form>`
            : `<button class="valbtn" data-act="marker-edit" data-id="${m.id}" title="Edit value"><b>${D(m.value)}</b> <span class="muted">${esc(m.unit)}</span></button>`}</td>
          <td class="rcell">${rangeBar(m)}<span class="muted small">optimal ${fmtR(m.optimal)}</span></td>
          <td>${pill(e.tier === 'peak' ? 'peak' : e.status, e.label)}</td>
          <td class="tcell">${spark(m.history.map((h) => h[1]), 90, 26, { color: e.status === 'good' ? 'var(--good)' : e.status === 'warn' ? 'var(--warn)' : 'var(--bad)' })}</td>
        </tr>`).join('');
      const wear = [['oura', 'Oura Ring', 'Sleep, HRV, temperature'], ['whoop', 'WHOOP', 'Strain, recovery, HRV'], ['apple', 'Apple Health', 'Steps, workouts, HR'], ['garmin', 'Garmin Connect', 'Training load, VO2max']];
      return `${sampleBanner(s)}
      ${redFlagBanner(sc)}${head('Biology layer · labs → score → protocol → retest', 'Biomarkers', `${s.markers.length} markers across ${systems.length} systems · ${s.labsDate ? 'last labs ' + fmtDate(s.labsDate) : 'no labs yet: import a PDF or CSV below'}`,
        `<div class="hstat"><span>Biology score</span><b class="num">${D(sc.parts.biology, 0)}</b></div><div class="hstat"><span>At peak</span><b class="num">${peakN}/${s.markers.length}</b></div><div class="hstat"><span>Optimal+</span><b class="num">${optimal}/${s.markers.length}</b></div><div class="hstat"><span>Retest</span><b class="num">${daysLeft == null ? '—' : daysLeft > 0 ? daysLeft + ' d' : 'Due'}</b></div>`)}
      <div class="grid g-body">
        <section class="card holo body-card" aria-label="3D body">
          ${OS.Anatomy ? '<div class="a3d" data-a3d="compact" data-systems="skin,cardiovascular,digestive,urinary,endocrine"></div>' : OS.anatomy.bodyMap(bySys, sysFilter === 'All' ? null : sysFilter)}
        </section>
        <section class="card sys-detail">
          <p class="muted small">${bySys.filter((x) => x.status === 'good').length} of ${bySys.length} systems optimal · tap a marker on the body</p>
          <div class="sys-chips">
            <button class="schip ${sysFilter === 'All' ? 'on' : ''}" data-act="sys" data-sys="All">All systems</button>
            ${bySys.map((x) => `<button class="schip ${sysFilter === x.sy ? 'on' : ''}" data-act="sys" data-sys="${esc(x.sy)}"><i class="st-${x.status}"></i>${esc(x.sy)}</button>`).join('')}
          </div>
          ${(() => {
            const cur = bySys.find((x) => x.sy === sysFilter);
            const list = cur ? cur.xs : [...sc.flagged].sort((a, b) => a.e.score - b.e.score).slice(0, 5);
            return `<div class="sys-head"><div><span class="eyebrow">${cur ? 'System' : 'Biggest levers'}</span><h2 class="sys-name">${esc(cur ? cur.sy : 'Across all systems')}</h2></div>${cur ? pill(cur.status, cur.status === 'good' ? 'Optimal' : cur.status === 'warn' ? 'Near optimal' : 'Needs work') : ''}<b class="num sys-score">${D(cur ? cur.score : sc.parts.biology, 0)}</b></div>
            <ul class="sys-list">${list.map(({ m, e }) => `<li><div class="sys-li-h"><b>${esc(m.name)}</b>${pill(e.tier === 'peak' ? 'peak' : e.status, e.label)}</div>
              <div class="sys-kv"><span><em>Where you stand</em><b class="num">${D(m.value)} <small>${esc(m.unit)}</small></b></span><span><em>Optimal range</em><b class="num">${fmtR(m.optimal)} <small>${esc(m.unit)}</small></b></span></div>${rangeBar(m)}</li>`).join('') || `<li class="muted">${sc.markers.some((x) => x.e.score != null) ? 'Every marker in range.' : 'No lab results yet. Import them below.'}</li>`}</ul>`;
          })()}
        </section>
      </div>
      <section class="card flush">
        <div class="card-h pad"><h2>${esc(sysFilter === 'All' ? 'All biomarkers' : sysFilter)}</h2><span class="legend"><i class="lg-normal"></i>Lab normal <i class="lg-opt"></i>Optimal <i class="lg-peak"></i>Peak</span></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marker</th><th>Value</th><th>Range</th><th>Status</th><th>Trend</th></tr></thead><tbody>${rows}</tbody></table></div>
      </section>
      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>Import lab results</h2><span class="muted small">PDF, CSV or pasted text</span></div>
          <p class="muted small">Choose a lab PDF (read on this device, never uploaded) or a CSV, or paste one marker per line: <code>name, value</code>. Works with Quest, Labcorp, Function Health or any panel. Names are matched to the ${s.markers.length} markers above.</p>
          <form data-submit="labs-import" class="stack-sm">
            <label class="sr" for="labs-text">Lab results</label>
            <textarea id="labs-text" name="t" rows="5" placeholder="Vitamin D, 38&#10;ApoB, 84&#10;hs-CRP, 0.9"></textarea>
            <div class="row"><label class="btn ghost file">${icon('upload', 16)} Choose file<input id="labs-file" type="file" accept=".pdf,.csv,.txt,application/pdf,text/csv,text/plain" data-change="labs-file"></label><label class="field-inline" for="labs-date">Draw date <input id="labs-date" name="d" type="date" value="${dayKey()}"></label><button class="btn">Import</button></div>
          </form>
        </section>
        <section class="card">
          <div class="card-h"><h2>Wearables</h2><a class="link small" href="#wearables">Connect Oura or WHOOP →</a></div>
          <ul class="wear">${wear.map(([id, n, d]) => `<li><div><b>${n}</b><span class="muted small block">${d}</span></div><button class="toggle" role="switch" aria-checked="${!!s.wearables[id]}" data-act="wear" data-id="${id}" aria-label="${n}"><span></span></button></li>`).join('')}</ul>
          <p class="fine">${s.vitals.src ? 'Readiness runs on ' + esc(s.vitals.src) + '.' : 'Readiness runs on sample vitals until you connect Oura or WHOOP on the Wearables page.'}</p>
        </section>
      </div>
      <p class="fine">Optimal and peak ranges follow performance and longevity research and sit well inside lab reference ranges. Peak is where the OS aims you.</p>`;
    }
  });
  OS.act('sys', (el) => { sysFilter = el.dataset.sys; OS.render(); });
  OS.act('go-sys', (el) => { sysFilter = el.dataset.sys; OS.go('biology'); });
  OS.act('marker-edit', (el) => { editId = el.dataset.id; OS.render(); });
  OS.act('marker-save', (form) => {
    const v = parseFloat(form.querySelector('input').value), id = form.dataset.id; editId = null;
    if (!isFinite(v)) return OS.render();
    if (!OS.plausible(id, v)) { const r = OS.PLAUSIBLE[id]; OS.toast(`That value isn't possible for this marker${r ? ` (${r[0]}–${r[1]})` : ''}. Check the report.`); return OS.render(); }
    OS.update((s) => { const m = s.markers.find((x) => x.id === id); m.value = v; const k = dayKey(); const h = m.history; if (h.length && h[h.length - 1][0] === k) h[h.length - 1][1] = v; else h.push([k, v]); });
    OS.toast('Marker updated. Protocol recalculated.');
  });
  OS.act('wear', (el) => OS.update((s) => { s.wearables[el.dataset.id] = !s.wearables[el.dataset.id]; }));
  // PDF lab reports: pdf.js reads the text on-device (no upload); each row becomes "name, value"
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  let pdfP = null;
  function loadPdf() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfP) pdfP = new Promise((res, rej) => {
      const add = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Couldn't load the PDF reader. Check your connection.")); document.head.appendChild(s); });
      // the worker script runs on this page (pdf.js "fake worker"), since the page may not start workers from a CDN
      add(PDFJS + 'pdf.min.js').then(() => add(PDFJS + 'pdf.worker.min.js')).then(() => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; res(window.pdfjsLib); }).catch((e) => { pdfP = null; rej(e); });
    });
    return pdfP;
  }
  async function pdfToLines(file) {
    const lib = await loadPdf(), doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), disableWorker: true, isEvalSupported: false }).promise, out = [];
    for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
      const tc = await (await doc.getPage(n)).getTextContent(), rows = new Map();
      tc.items.forEach((it) => { const y = Math.round(it.transform[5] / 3); const r = rows.get(y) || []; r.push([it.transform[4], it.str]); rows.set(y, r); });
      [...rows.entries()].sort((a, b) => b[0] - a[0]).forEach(([, r]) => { const line = r.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join(' ').replace(/\s+/g, ' ').trim(); if (line) out.push(line); });
    }
    return out;
  }
  OS.pdfToLines = pdfToLines; // shared with the Sleep page's report reader
  // "Vitamin D, 25-OH  38  ng/mL  30-100" → "Vitamin D, 25-OH, 38"
  const rowToPair = (line) => { const m = line.match(/^([A-Za-z][A-Za-z0-9 ()\-\/,.%+]*?[A-Za-z)])\s*[:,]?\s+([<>]?\s*\d{1,6}(?:\.\d+)?)(?:\s|$)/); return m ? `${m[1].replace(/,\s*$/, '')}, ${m[2].replace(/[<>\s]/g, '')}` : null; };
  OS.change('labs-file', async (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    const ta = document.getElementById('labs-text');
    if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
      ta.value = 'Reading PDF on this device…';
      try { const pairs = (await pdfToLines(f)).map(rowToPair).filter(Boolean); ta.value = pairs.join('\n'); OS.toast(pairs.length ? `Found ${pairs.length} result rows. Check them, then Import.` : 'No result rows found in that PDF. Paste the values instead.'); }
      catch (e) { ta.value = ''; OS.toast(e.message || "Couldn't read that PDF."); }
      return;
    }
    const r = new FileReader(); r.onload = () => { ta.value = String(r.result).slice(0, 20000); }; r.readAsText(f);
  });
  const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  OS.act('labs-import', (form) => {
    const text = form.querySelector('textarea').value, date = form.querySelector('input[type=date]').value || dayKey();
    const hits = [], miss = [], odd = [];
    // a short code (ALT, CK, TSH) must stand as its own word in the label: "Health ID" contains "alt" but isn't ALT
    const word = (label, w) => {
      if (w.length > 4) return norm(label).includes(w);
      const t = label.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);   // "LDL-C (calc)" → ldl, c, calc: "ldl"+"c" spells ldlc
      for (let i = 0; i < t.length; i++) { let acc = ''; for (let j = i; j < t.length && acc.length < w.length; j++) { acc += t[j]; if (acc === w) return true; } }
      return false;
    };
    OS.update((s) => {
      text.split(/\r?\n/).forEach((line) => {
        // the value must be a clean number; otherwise read the whole row ("Vitamin D, 25-Hydroxy 41 ng/mL 30-100")
        const clean = (p) => /^[<>]?\s*\d{1,6}(\.\d+)?$/.test(p);
        let parts = line.split(/[,\t;]/).map((p) => p.trim()).filter(Boolean);
        if (parts.length < 2 || !parts.slice(1).some(clean)) { const pr = rowToPair(line.replace(/[\t;]/g, ' ')); if (!pr) return; const i = pr.lastIndexOf(', '); parts = [pr.slice(0, i), pr.slice(i + 2)]; }
        const val = parseFloat((parts.slice(1).find(clean) || '').replace(/[<>\s]/g, ''));
        if (!isFinite(val)) return;
        const key = norm(parts[0]);
        // an exact name in the Health record's panels (Non-HDL cholesterol, Free T4…) wins over a loose match to a scored marker
        const exact = s.markers.find((mm) => norm(mm.name) === key || norm(mm.id) === key || mm.aliases.some((a) => norm(a) === key));
        const panelExact = !exact && OS.record && OS.record.match(parts[0], true);
        const m = exact || (panelExact ? null :
                  s.markers.find((mm) => key.length > 3 && (norm(mm.name).includes(key) || word(parts[0], norm(mm.name)))) ||
                  s.markers.map((mm) => [mm, Math.max(0, ...mm.aliases.map((a) => norm(a)).filter((a) => a.length > 3 && key.includes(a)).map((a) => a.length))]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0])[0]);
        if (!m) {
          const r = OS.record && OS.record.importRow(s, parts[0], val, date);   // lab panels beyond the 24 scored markers (js/record.js)
          if (r && r.hit) hits.push(r.hit); else if (r && r.odd) odd.push(r.odd); else miss.push(parts[0]);
          return;
        }
        if (!OS.plausible(m.id, val)) { odd.push(`${m.name} ${val}`); return; }
        m.value = val; m.history.push([date, val]); m.history.sort((a, b) => a[0].localeCompare(b[0])); hits.push(m.name);
      });
      if (hits.length) { s.labsDate = !s.labsDate || date > s.labsDate ? date : s.labsDate; s.fresh = false; s.sample = false; s.labsImported = date; }
    });
    OS.toast(hits.length ? `Imported ${hits.length} marker${hits.length > 1 ? 's' : ''}${odd.length ? `. Skipped as impossible: ${odd.slice(0, 2).join(', ')}` : ''}${miss.length ? `. Not matched: ${miss.slice(0, 3).join(', ')}` : ''}.` : odd.length ? `Nothing imported: ${odd.slice(0, 2).join(', ')} can't be a real result. Check the values.` : 'No markers matched. Use one "name, value" per line.');
  });

  /* ═══ FUEL ════════════════════════════════════════════════════════ */
  OS.register('fuel', {
    title: 'Fuel', icon: 'fuel',
    render(s, sc) {
      const k = dayKey(), tg = targets(s.profile);
      const meals = s.nutrition.meals[k] || [];
      const sum = meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }), { kcal: 0, p: 0, c: 0, f: 0 });
      const water = s.nutrition.water[k] || 0;
      const macro = (n, v, t, u) => `<div class="macro"><div class="macro-h"><span>${n}</span><b class="num">${fmt(v)}<small> / ${fmt(t)} ${u}</small></b></div><span class="sbar-track lg"><span style="width:${clamp(v / t * 100, 0, 100).toFixed(0)}%"></span></span></div>`;
      const supps = protocol(s, sc).filter((i) => i.cat === 'supplement');
      const done = s.protocolDone[k] || {};
      const presets = [['Whey shake', 140, 25, 4, 2], ['Chicken breast 6 oz', 280, 52, 0, 6], ['Rice, 1 cup', 205, 4, 45, 0], ['Eggs ×3', 215, 18, 1, 15], ['Greek yogurt', 150, 20, 8, 4], ['Banana', 105, 1, 27, 0]];
      const week = [-6, -5, -4, -3, -2, -1, 0].map((d) => { const ms = s.nutrition.meals[dayKey(addDays(new Date(), d))] || []; return ms.reduce((a, m) => a + m.p, 0); });
      return `${head('Nutrition · hydration · supplements', 'Fuel', `Targets for ${s.profile.weightKg} kg, goal: ${esc({ cut: 'fat loss', recomp: 'recomposition', gain: 'muscle gain' }[s.profile.goal])}`, `<div class="hstat"><span>Nutrition score</span><b class="num">${D(sc.parts.nutrition, 0)}</b></div>`)}
      <div class="grid g-2-1">
        <section class="card">
          <div class="card-h"><h2>Today</h2><span class="num muted">${fmt(sum.kcal)} / ${fmt(tg.kcal)} kcal</span></div>
          <div class="macros">${macro('Protein', sum.p, tg.p, 'g')}${macro('Carbs', sum.c, tg.c, 'g')}${macro('Fat', sum.f, tg.f, 'g')}${macro('Energy', sum.kcal, tg.kcal, 'kcal')}</div>
          <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Meal</th><th class="r">kcal</th><th class="r">P</th><th class="r">C</th><th class="r">F</th><th></th></tr></thead>
          <tbody>${meals.map((m) => `<tr><td>${esc(m.name)}</td><td class="r num">${m.kcal}</td><td class="r num">${m.p}</td><td class="r num">${m.c}</td><td class="r num">${m.f}</td><td class="r"><button class="icon-btn" data-act="meal-del" data-id="${m.id}" aria-label="Remove ${esc(m.name)}">${icon('x', 14)}</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No meals logged yet today.</td></tr>'}</tbody></table></div>
          <form data-submit="meal-add" class="meal-form">
            <label class="sr" for="meal-n">Meal</label><input id="meal-n" name="n" placeholder="Meal name" required>
            <label class="sr" for="meal-k">kcal</label><input id="meal-k" name="k" type="number" min="0" placeholder="kcal" required>
            <label class="sr" for="meal-p">Protein</label><input id="meal-p" name="p" type="number" min="0" placeholder="P g">
            <label class="sr" for="meal-c">Carbs</label><input id="meal-c" name="c" type="number" min="0" placeholder="C g">
            <label class="sr" for="meal-f">Fat</label><input id="meal-f" name="f" type="number" min="0" placeholder="F g">
            <button class="btn">${icon('plus', 16)} Log</button>
          </form>
          <div class="presets"><span class="muted small">Quick add</span>${presets.map((p, i) => `<button class="chip-btn" data-act="meal-preset" data-i="${i}">${esc(p[0])}</button>`).join('')}</div>
        </section>
        <div class="stack">
          <section class="card">
            <div class="card-h"><h2>Hydration</h2><span class="num muted">${fmt(water)} / ${fmt(tg.water)} ml</span></div>
            <div class="water"><div class="water-fill" style="height:${clamp(water / tg.water * 100, 0, 100).toFixed(0)}%"></div><b class="num">${Math.round(water / tg.water * 100)}%</b></div>
            <div class="row center"><button class="btn ghost" data-act="water" data-ml="-250">−250</button><button class="btn" data-act="water" data-ml="250">+250 ml</button><button class="btn" data-act="water" data-ml="500">+500 ml</button></div>
          </section>
          <section class="card">
            <div class="card-h"><h2>Supplement stack</h2><span class="muted small">From protocol</span></div>
            <ul class="supp">${supps.map((i) => `<li class="${done[i.id] ? 'is-done' : ''}"><button class="check" data-act="proto-toggle" data-id="${i.id}" aria-pressed="${!!done[i.id]}" aria-label="Mark ${esc(i.title)} taken">${icon('check', 14)}</button><div><b>${esc(i.title)}</b><span class="muted small block">${esc(i.time)}</span></div></li>`).join('') || '<li class="muted">No supplements indicated by your labs.</li>'}</ul>
          </section>
          <section class="card"><div class="card-h"><h2>Protein, 7 days</h2><span class="muted small">target ${tg.p} g</span></div>${spark(week, 260, 60, { min: 0 })}</section>
        </div>
      </div>`;
    }
  });
  const PRESETS = [['Whey shake', 140, 25, 4, 2], ['Chicken breast 6 oz', 280, 52, 0, 6], ['Rice, 1 cup', 205, 4, 45, 0], ['Eggs ×3', 215, 18, 1, 15], ['Greek yogurt', 150, 20, 8, 4], ['Banana', 105, 1, 27, 0]];
  const addMeal = (m) => OS.update((s) => { const k = dayKey(); (s.nutrition.meals[k] = s.nutrition.meals[k] || []).push({ id: OS.uid(), ...m }); });
  OS.act('meal-add', (f) => { const g = (n) => Math.max(0, parseFloat(f.elements[n].value) || 0); addMeal({ name: f.elements.n.value.trim() || 'Meal', kcal: g('k'), p: g('p'), c: g('c'), f: g('f') }); OS.toast('Meal logged'); });
  OS.act('meal-preset', (el) => { const p = PRESETS[+el.dataset.i]; addMeal({ name: p[0], kcal: p[1], p: p[2], c: p[3], f: p[4] }); });
  OS.act('meal-del', (el) => OS.update((s) => { const k = dayKey(); s.nutrition.meals[k] = (s.nutrition.meals[k] || []).filter((m) => m.id !== el.dataset.id); }));
  OS.act('water', (el) => OS.update((s) => { const k = dayKey(); s.nutrition.water[k] = Math.max(0, (s.nutrition.water[k] || 0) + +el.dataset.ml); }));

  /* ═══ LIFE ════════════════════════════════════════════════════════ */
  let breath = null;
  OS.register('life', {
    title: 'Life', icon: 'life',
    render(s, sc) {
      const k = dayKey();
      const days = Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), i - 6)));
      const blocks = [...s.life.blocks].sort((a, b) => a.t.localeCompare(b.t));
      const now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
      const toM = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5);
      const streak = (h) => { let n = 0; for (let i = 0; i < 365; i++) { if (h.log[dayKey(addDays(new Date(), -i))]) n++; else if (i > 0) break; } return n; };
      const mood = s.life.mood[k] || {};
      const scale = (key, label, val) => `<div class="scale"><span>${label}</span><div class="seg" role="group" aria-label="${label}">${[1, 2, 3, 4, 5].map((n) => `<button class="${val === n ? 'on' : ''}" data-act="mood" data-k="${key}" data-v="${n}" aria-pressed="${val === n}">${n}</button>`).join('')}</div></div>`;
      return `${head('Schedule · habits · goals · mind', 'Life', 'Your day, built around training and recovery', `<div class="hstat"><span>Life score</span><b class="num">${D(sc.parts.life, 0)}</b></div>`)}
      <div class="grid g-2-1">
        <section class="card">
          <div class="card-h"><h2>Day plan</h2><span class="muted small">${blocks.length} blocks</span></div>
          <ol class="timeline">${blocks.map((b) => { const st = toM(b.t), en = st + b.dur; const live = mins >= st && mins < en; const past = mins >= en; return `<li class="tl ${live ? 'live' : ''} ${past ? 'past' : ''}"><span class="tl-t num">${b.t}</span><span class="tl-dot dot-${b.cat}"></span><div class="tl-b">${catChip(b.cat)}<p>${esc(b.title)}</p><span class="muted small num">${b.dur} min</span></div><button class="icon-btn" data-act="block-del" data-id="${b.id}" aria-label="Remove ${esc(b.title)}">${icon('x', 14)}</button></li>`; }).join('')}</ol>
          <form data-submit="block-add" class="block-form">
            <label class="sr" for="blk-t">Start</label><input id="blk-t" name="t" type="time" value="${String(now.getHours() + 1).padStart(2, '0').slice(-2)}:00" required>
            <label class="sr" for="blk-d">Minutes</label><input id="blk-d" name="d" type="number" min="5" step="5" value="30" required>
            <label class="sr" for="blk-n">Title</label><input id="blk-n" name="n" placeholder="What's the block?" required>
            <label class="sr" for="blk-c">Category</label><select id="blk-c" name="c">${['work', 'move', 'fuel', 'sleep', 'mind', 'life'].map((c) => `<option value="${c}">${CAT[c]}</option>`).join('')}</select>
            <button class="btn">${icon('plus', 16)} Add</button>
          </form>
        </section>
        <div class="stack">
          <section class="card">
            <div class="card-h"><h2>Check-in</h2><span class="muted small">Today</span></div>
            ${scale('mood', 'Mood', mood.mood)}${scale('stress', 'Stress', mood.stress)}
          </section>
          <section class="card breath-card">
            <div class="card-h"><h2>Box breathing</h2><span class="muted small">4 · 4 · 4 · 4</span></div>
            <div class="breath"><div class="breath-orb" id="orb"></div><span id="breath-label">Ready</span></div>
            <button class="btn" data-act="breath" id="breath-btn">${icon('play', 16)} Start 5 min</button>
          </section>
        </div>
      </div>
      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>Habits</h2><span class="muted small">Last 7 days</span></div>
          <div class="habits"><div class="hab-days"><span></span>${days.map((d) => `<span class="small muted">${new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</span>`).join('')}<span class="small muted">Streak</span></div>
          ${s.life.habits.map((h) => `<div class="hab-row"><span class="hab-n">${esc(h.name)}</span>${days.map((d) => `<button class="hab-cell ${h.log[d] ? 'on' : ''}" data-act="habit" data-id="${h.id}" data-day="${d}" aria-pressed="${!!h.log[d]}" aria-label="${esc(h.name)} on ${fmtDate(d)}"></button>`).join('')}<b class="num">${streak(h)}</b></div>`).join('')}</div>
          <form data-submit="habit-add" class="row"><label class="sr" for="hab-n">New habit</label><input id="hab-n" name="n" placeholder="New habit" required><button class="btn ghost">${icon('plus', 16)} Add habit</button></form>
        </section>
        <section class="card">
          <div class="card-h"><h2>Goals</h2><span class="muted small">Linked to labs and training</span></div>
          <ul class="goals">${s.life.goals.map((g) => { const pct = clamp((g.progress - g.start) / (g.target - g.start) * 100, 0, 100); return `<li><div class="goal-h"><b>${esc(g.name)}</b><span class="num">${g.progress} → ${g.target} ${esc(g.unit)}</span></div><span class="sbar-track lg"><span style="width:${pct.toFixed(0)}%"></span></span><div class="goal-ctl"><span class="muted small num">${pct.toFixed(0)}%</span><button class="icon-btn" data-act="goal" data-id="${g.id}" data-d="-1" aria-label="Decrease">−</button><button class="icon-btn" data-act="goal" data-id="${g.id}" data-d="1" aria-label="Increase">+</button></div></li>`; }).join('')}</ul>
        </section>
      </div>`;
    },
    mount() { return () => { if (breath) { clearInterval(breath.t); breath = null; } }; }
  });
  OS.act('block-add', (f) => OS.update((s) => s.life.blocks.push({ id: OS.uid(), t: f.elements.t.value, dur: +f.elements.d.value || 30, title: f.elements.n.value.trim(), cat: f.elements.c.value })));
  OS.act('block-del', (el) => OS.update((s) => { s.life.blocks = s.life.blocks.filter((b) => b.id !== el.dataset.id); }));
  OS.act('habit', (el) => OS.update((s) => { const h = s.life.habits.find((x) => x.id === el.dataset.id); h.log[el.dataset.day] = !h.log[el.dataset.day]; if (!h.log[el.dataset.day]) delete h.log[el.dataset.day]; }));
  OS.act('habit-add', (f) => OS.update((s) => s.life.habits.push({ id: OS.uid(), name: f.elements.n.value.trim(), cat: 'life', log: {} })));
  OS.act('goal', (el) => OS.update((s) => { const g = s.life.goals.find((x) => x.id === el.dataset.id); const step = Math.abs(g.target - g.start) > 20 ? 5 : Math.abs(g.target - g.start) > 4 ? 1 : 0.1; g.progress = Math.round((g.progress + step * +el.dataset.d) * 10) / 10; }));
  OS.act('mood', (el) => OS.update((s) => { const k = dayKey(); s.life.mood[k] = s.life.mood[k] || {}; s.life.mood[k][el.dataset.k] = +el.dataset.v; }));
  OS.act('breath', () => {
    const lbl = document.getElementById('breath-label'), orb = document.getElementById('orb'), btn = document.getElementById('breath-btn');
    if (breath) { clearInterval(breath.t); breath = null; lbl.textContent = 'Ready'; orb.style.transform = 'scale(.55)'; btn.innerHTML = icon('play', 16) + ' Start 5 min'; return; }
    const phases = [['Breathe in', 1], ['Hold', 1], ['Breathe out', 0.55], ['Hold', 0.55]];
    let i = 0, sec = 0; const end = Date.now() + 300000;
    const tick = () => {
      if (Date.now() > end) { OS.acts.breath(); OS.toast('Breathwork done'); return; }
      const ph = phases[Math.floor(i / 4) % 4]; lbl.textContent = `${ph[0]} · ${4 - (i % 4)}`; orb.style.transform = `scale(${ph[1]})`; i++; sec++;
    };
    breath = { t: setInterval(tick, 1000) }; tick(); btn.innerHTML = icon('pause', 16) + ' Stop';
  });

  /* ═══ PROFILE (hidden route) ══════════════════════════════════════ */
  OS.register('profile', {
    title: 'Profile', icon: 'user', hidden: true,
    render(s) {
      const p = s.profile, mode = OS.Persist.mode;
      const f = (id, label, input) => `<label class="field" for="${id}"><span>${label}</span>${input}</label>`;
      return `${head('Member', 'Profile and data', '')}
      ${OS.setup ? OS.setup.profileCard(s) : ''}
      ${OS.auth ? OS.auth.card() : ''}
      ${OS.roles ? OS.roles.card() : ''}
      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>About you</h2></div>
          <form data-submit="profile-save" class="form-grid">
            ${f('pf-name', 'Name', `<input id="pf-name" name="name" value="${esc(p.name)}">`)}
            ${f('pf-age', 'Age', `<input id="pf-age" name="age" type="number" min="14" max="99" value="${p.age}">`)}
            ${f('pf-sex', 'Sex (for reference ranges)', `<select id="pf-sex" name="sex"><option value="M" ${p.sex === 'M' ? 'selected' : ''}>Male</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Female</option></select>`)}
            ${f('pf-w', 'Weight (kg)', `<input id="pf-w" name="w" type="number" step="0.1" value="${p.weightKg}">`)}
            ${f('pf-h', 'Height (cm)', `<input id="pf-h" name="h" type="number" value="${p.heightCm}">`)}
            ${f('pf-goal', 'Goal', `<select id="pf-goal" name="goal">${[['cut', 'Fat loss'], ['recomp', 'Recomposition'], ['gain', 'Muscle gain']].map(([v, l]) => `<option value="${v}" ${p.goal === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
            ${f('pf-act', 'Activity level', `<select id="pf-act" name="act">${[[1.375, 'Light'], [1.55, 'Moderate'], [1.725, 'High'], [1.9, 'Athlete']].map(([v, l]) => `<option value="${v}" ${p.activity == v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
            <div class="form-end"><button class="btn">Save profile</button></div>
          </form>
        </section>
        <section class="card">
          <div class="card-h"><h2>Your data</h2></div>
          <p class="fine"><b>Terms.</b> ${esc(OS.TERMS)}</p>
          <p>${mode === 'cloud' ? 'Synced to your Myo account. Only you can read your row, on any device where you sign in.' : mode === 'account' ? 'Saved privately to your Claude account. Only you can read it, on any device.' : mode === 'device' ? (OS.auth && OS.auth.url && !(window.claude && window.claude.use) ? 'Saved in this browser only. Sign in to your Myo account above to sync it to your other devices.' : 'Saved in this browser only. Open the app in Claude while signed in to sync it to your account.') : 'Storage is unavailable in this view. Changes last until you close the page.'}</p>
          ${s.sample ? (freshAsk ? freshConfirm() : '<div class="row"><button class="btn" data-act="fresh-ask">Start with my own data</button></div>') : ''}
          <div class="row"><button class="btn ghost" data-act="reset-ask">${s.sample ? 'Reset the sample' : 'Reset to sample data'}</button></div>
          <div id="reset-confirm" hidden class="confirm"><p>This replaces everything you've logged with the sample member${OS.auth && OS.auth.user ? ', on this device and in your Myo account' : ''}. You can't undo it.</p><div class="row"><button class="btn danger" data-act="reset">Replace my data</button><button class="btn ghost" data-act="reset-cancel">Keep my data</button></div></div>
        </section>
      </div>
      ${OS.rights ? OS.rights.card(s) : ''}`;
    }
  });
  OS.act('profile-save', (f) => {
    const e = f.elements;
    OS.update((s) => { const p = s.profile; p.name = e.name.value.trim() || p.name; p.initials = p.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(); p.age = +e.age.value || p.age; p.sex = e.sex.value; p.weightKg = +e.w.value || p.weightKg; p.heightCm = +e.h.value || p.heightCm; p.goal = e.goal.value; p.activity = +e.act.value; delete p.unset; p.filled = { age: true, h: true, w: true }; if (e.sex.value === 'F' || e.sex.value === 'M') delete p.sexUnset; s.sample = false; });
    OS.toast('Profile saved. Targets recalculated.');
  });
  OS.act('reset-ask', () => { document.getElementById('reset-confirm').hidden = false; });
  OS.act('reset-cancel', () => { document.getElementById('reset-confirm').hidden = true; });
  OS.act('reset', () => { OS.state = OS.seed(); OS.Persist.save(OS.state); OS.go('today'); OS.toast('Sample data restored'); });

  OS.ui = { head, catChip, sampleBanner, fmtR, systemsOf };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — SECTIONS: every page's tabs and section headings (generated, do not edit) ═══
   Written by tools/build-sections.mjs from the running app with the sample member; rerun it after adding a page, a tab
   or a section heading. Today's module squares (js/health.js) show these in each square's drop-down menu.
   t: [label, the tab button's data attributes]  ·  h: section headings, in page order */
(function () {
  'use strict';
  OS.sections = {"whole":{"t":[["Body systems",{"act":"wh-tab","t":"body"}],["Life",{"act":"wh-tab","t":"life"}],["Start here",{"act":"wh-tab","t":"next"}]],"h":["Nervous","Endocrine","Heart and blood vessels","Respiratory","Immune and lymphatic","Digestive","Kidneys and urinary","Muscular","Skeletal","Skin","Reproductive","Senses"]},"record":{"t":[["Overview",{"act":"rc-tab","t":"over"}],["Lab panels",{"act":"rc-tab","t":"labs"}],["Hormones",{"act":"rc-tab","t":"horm"}],["Medical history",{"act":"rc-tab","t":"hist"}],["Intrinsic",{"act":"rc-tab","t":"intr"}],["Extrinsic",{"act":"rc-tab","t":"extr"}],["Vitals",{"act":"rc-tab","t":"vitals"}]],"h":["Calculated from your labs","Bring in a whole report"]},"dna":{"t":[],"h":["Start here"]},"scorecard":{"t":[],"h":["Your next blood draw","Add results"]},"body":{"t":[["Anatomy",{"act":"body-view","v":"anatomy"}],["Life dashboard",{"act":"body-view","v":"life"}]],"h":["Organs with your data","How to use it"]},"atlas":{"t":[["How it works",{"act":"at-tab","t":"systems"}],["How it connects",{"act":"at-tab","t":"connect"}],["Embryo to end of life",{"act":"at-tab","t":"life"}],["Your stage",{"act":"at-tab","t":"you"}],["End of life",{"act":"at-tab","t":"eol"}]],"h":["Nervous system","Across a life","Talks to","Your nervous"]},"doctor":{"t":[["Systems",{"act":"dm-tab","t":"systems"}],["Cell to corpse",{"act":"dm-tab","t":"life"}],["Your chart",{"act":"dm-tab","t":"chart"}],["How it works",{"act":"dm-tab","t":"how"}]],"h":["Nervous: cell to system","What a clinician does","Your results for this system","Red flags","Nervous: from embryo to after death"]},"explorer":{"t":[],"h":["Go further: NeuroUnknown"]},"aibio":{"t":[],"h":[]},"learn":{"t":[["Units",{"act":"le-tab","t":"units"}],["Review",{"act":"le-tab","t":"review"}],["Lesson attention",{"act":"le-tab","t":"attn"}]],"h":["Go further: NeuroUnknown"]},"heart":{"t":[["Anatomy",{"act":"ht-tab","t":"anatomy"}],["Cycle",{"act":"ht-tab","t":"cycle"}],["Rhythm",{"act":"ht-tab","t":"rhythm"}],["Coronary views",{"act":"ht-tab","t":"coronary"}],["Your heart",{"act":"ht-tab","t":"you"}]],"h":["Inside the heart","Tap a part"]},"flow":{"t":[["Circulation",{"act":"fl-tab","t":"circ"}],["Doppler monitor",{"act":"fl-tab","t":"doppler"}],["Perfusion",{"act":"fl-tab","t":"perf"}],["Vascular scans",{"act":"fl-tab","t":"scans"}]],"h":["Your circulation","Pressure falls along the way","Speed follows the total width","Where the blood is","Arteries, veins, capillaries, lymph"]},"lungs":{"t":[["Overview",{"act":"ar-tab","r":"lungs","t":"over"}],["Check",{"act":"ar-tab","r":"lungs","t":"check"}],["Log",{"act":"ar-tab","r":"lungs","t":"log"}],["Learn",{"act":"ar-tab","r":"lungs","t":"learn"}],["Get help",{"act":"ar-tab","r":"lungs","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"immune":{"t":[["Overview",{"act":"ar-tab","r":"immune","t":"over"}],["Log",{"act":"ar-tab","r":"immune","t":"log"}],["Learn",{"act":"ar-tab","r":"immune","t":"learn"}],["Get help",{"act":"ar-tab","r":"immune","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"gut":{"t":[["Overview",{"act":"ar-tab","r":"gut","t":"over"}],["Log",{"act":"ar-tab","r":"gut","t":"log"}],["Learn",{"act":"ar-tab","r":"gut","t":"learn"}],["Get help",{"act":"ar-tab","r":"gut","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"kidneys":{"t":[["Overview",{"act":"ar-tab","r":"kidneys","t":"over"}],["Log",{"act":"ar-tab","r":"kidneys","t":"log"}],["Learn",{"act":"ar-tab","r":"kidneys","t":"learn"}],["Get help",{"act":"ar-tab","r":"kidneys","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"oral":{"t":[["Overview",{"act":"ar-tab","r":"oral","t":"over"}],["Log",{"act":"ar-tab","r":"oral","t":"log"}],["Learn",{"act":"ar-tab","r":"oral","t":"learn"}],["Get help",{"act":"ar-tab","r":"oral","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"senses":{"t":[["Overview",{"act":"ar-tab","r":"senses","t":"over"}],["Check",{"act":"ar-tab","r":"senses","t":"check"}],["Log",{"act":"ar-tab","r":"senses","t":"log"}],["Learn",{"act":"ar-tab","r":"senses","t":"learn"}],["Get help",{"act":"ar-tab","r":"senses","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"sexual":{"t":[["Overview",{"act":"ar-tab","r":"sexual","t":"over"}],["Log",{"act":"ar-tab","r":"sexual","t":"log"}],["Learn",{"act":"ar-tab","r":"sexual","t":"learn"}],["Get help",{"act":"ar-tab","r":"sexual","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"bodycomp":{"t":[["Overview",{"act":"bc-tab","t":"overview"}],["Smart scale",{"act":"bc-tab","t":"scale"}],["DEXA",{"act":"bc-tab","t":"dexa"}],["Scale vs DEXA",{"act":"bc-tab","t":"compare"}]],"h":["Latest","Change over time","Regions","For your height"]},"bodyscan":{"t":[],"h":["Photo scan","For a good scan"]},"bodycheck":{"t":[],"h":["Your physiological picture","Look at first","Measure next","Body size and fat","Muscle and strength","Vital signs","Heart and fitness","Blood sugar and fats","Blood, organs and inflammation","Recovery and sleep","Mind and energy"]},"livescan":{"t":[["Scan",{"act":"lsc-tab","t":"scan"}],["History",{"act":"lsc-tab","t":"history"}],["Skin spots",{"act":"lsc-tab","t":"skin"}]],"h":[]},"biology":{"t":[],"h":["Across all systems","All biomarkers","Import lab results","Wearables"]},"biochem":{"t":[],"h":[]},"metab":{"t":[["Results",{"act":"mtb-tab","t":"res"}],["Fuel",{"act":"mtb-tab","t":"fuel"}],["Zones",{"act":"mtb-tab","t":"zones"}],["Add a test",{"act":"mtb-tab","t":"add"}],["How it works",{"act":"mtb-tab","t":"how"}]],"h":["No metabolic test yet"]},"sleep":{"t":[],"h":["Last night","Your nights","Upload sleep data","Signs of sleep apnea","Also see a sleep clinician for"]},"looks":{"t":[],"h":["Measurements","Where you are now"]},"recovery":{"t":[],"h":["Today: Strength day","This week","Sonosphere","Heat, cold, light and tools","Safety check","Recent sessions"]},"wave":{"t":[["Sessions",{"act":"wv-tab","t":"log"}],["Progress",{"act":"wv-tab","t":"trend"}],["How it works",{"act":"wv-tab","t":"learn"}]],"h":["Log a session","Your sessions"]},"pt":{"t":[],"h":["Front-of-knee pain (patellofemoral)","How much pain is OK","Today's check-in","Red-flag check"]},"surgery":{"t":[["My surgery",{"act":"sg-tab","t":"me"}],["Day of surgery",{"act":"sg-tab","t":"day"}],["Recovery",{"act":"sg-tab","t":"recover"}],["OR board · teams",{"act":"sg-tab","t":"or"}]],"h":["Your surgery","Getting ready","Milestones","Prehab readiness","Questions for your surgeon"]},"imaging":{"t":[],"h":["Body composition on this slice","What opens here","Medivis"]},"wbscan":{"t":[["Should I?",{"act":"wb-tab","t":"decide"}],["Compare scans",{"act":"wb-tab","t":"types"}],["Compare providers",{"act":"wb-tab","t":"prov"}],["Your results",{"act":"wb-tab","t":"results"}],["Science",{"act":"wb-tab","t":"science"}]],"h":["A few questions","For you"]},"function":{"t":[],"h":["Function profile","Today's check-in","Function tests","Movement","Thoughts and mind","Behaviour","Myo's function analysis"]},"longevity":{"t":[],"h":["Pace of aging","Healthspan pillars","Your numbers","Longevity protocol","Longevity targets","PhenoAge labs","Screening timeline","Geroprotectors","Myo's longevity plan"]},"wearables":{"t":[],"h":["Oura Ring","WHOOP","What drives readiness","Myo's read on your wearables"]},"training":{"t":[],"h":["Add an exercise","Exercise video library","Form focus","Personal records","Block progress","Session volume","Programs"]},"liftcoach":{"t":[["Lift",{"act":"lfc-tab","t":"lift"}],["Bring in your sets",{"act":"lfc-tab","t":"import"}],["Sensors and connections",{"act":"lfc-tab","t":"sensors"}],["How it works",{"act":"lfc-tab","t":"how"}]],"h":["Your next set"]},"exercises":{"t":[],"h":["Recommended for you","Squat and legs","Hinge","Lunge and single-leg","Push","Shoulders","Pull","Arms","Glutes","Core","Jumps and power","Mobility"]},"ar":{"t":[],"h":["This set","Correction feed","Joint angles","Tracked inputs","What it checks"]},"moveanat":{"t":[["Biceps curl",{"act":"ma-move","k":"curl"}],["Push-up",{"act":"ma-move","k":"pushup"}],["Calf raise",{"act":"ma-move","k":"calf"}],["Squat",{"act":"ma-move","k":"squat"}],["Hip hinge",{"act":"ma-move","k":"hinge"}]],"h":[]},"motion":{"t":[["Countermovement jump",{"act":"ml-test","v":"cmj"}],["Drop jump",{"act":"ml-test","v":"drop"}],["Overhead squat",{"act":"ml-test","v":"ohs"}],["Single-leg squat",{"act":"ml-test","v":"sls"}]],"h":["Countermovement jump","Live vectors","Environment","Saved results"]},"biomech":{"t":[],"h":["Open a motion file","Getting a file from OpenCap","What this is"]},"neuromotor":{"t":[],"h":["Your nervous system today","Where each lift is in its adaptation","Lately"]},"symmetry":{"t":[],"h":["Your sides","Symmetry score","Left and right"]},"athlete":{"t":[],"h":["You vs. CrossFitter","Fuel","Stack and recovery","Genetic profile","Benchmarks","Myo's full plan"]},"machines":{"t":[],"h":["Device","Connection protocol"]},"gym":{"t":[],"h":["Add equipment","Layout check","Room","Equipment schedule"]},"techlab":{"t":[["Your plan",{"act":"tl-tab","t":"plan"}],["Technologies",{"act":"tl-tab","t":"tech"}],["Does it work for you",{"act":"tl-tab","t":"work"}],["Choosing a center",{"act":"tl-tab","t":"center"}]],"h":[]},"myo":{"t":[],"h":["Body and biology","Sleep and recovery","Data and devices","Your day","Training","Fuel, life and looks"]},"dashboard":{"t":[],"h":["Your body today","Training load","Vitals","Glucose","Sleep","Biomarker trends","What stands out","Readiness"]},"twinlive":{"t":[],"h":["Show it on","Your assistant on every page","What moves it"]},"twinsec":{"t":[["Today",{"act":"ts-tab","t":"today"}],["Desks",{"act":"ts-tab","t":"desks"}],["Week",{"act":"ts-tab","t":"week"}],["Awareness",{"act":"ts-tab","t":"aware"}],["How it works",{"act":"ts-tab","t":"how"}]],"h":["Your briefing"]},"lifeos":{"t":[["Your OS",{"act":"lo-tab","t":"os"}],["Cell to corpse",{"act":"lo-tab","t":"span"}],["Every system",{"act":"lo-tab","t":"systems"}],["How it learns",{"act":"lo-tab","t":"learn"}]],"h":["The loop Myo runs for you","Next best step"]},"optimize":{"t":[],"h":["Your goals"]},"compass":{"t":[["Compass",{"act":"cp-tab","t":"compass"}],["Goals",{"act":"cp-tab","t":"goals"}],["Plan my week",{"act":"cp-tab","t":"week"}],["Decide",{"act":"cp-tab","t":"decide"}],["How it works",{"act":"cp-tab","t":"how"}]],"h":["Big decisions today?","Where a goal would help most","Your goals","A note from future you","Myo across your life"]},"secretary":{"t":[["Today",{"act":"sx-tab","t":"today"}],["Tasks",{"act":"sx-tab","t":"tasks"}],["Life admin",{"act":"sx-tab","t":"admin"}],["Money",{"act":"sx-tab","t":"money"}],["Weekly review",{"act":"sx-tab","t":"review"}],["How it works",{"act":"sx-tab","t":"how"}]],"h":["Your briefing","Life load","Today’s top three","Add anything","Habits today","Room today"]},"learning":{"t":[["Your model",{"act":"lm-tab","t":"model"}],["Architecture",{"act":"lm-tab","t":"arch"}]],"h":["Your baselines","How fast Myo learns you","What would teach Myo most","Patterns learned","Responses learned","Lab set points"]},"engine":{"t":[["The loop",{"act":"en-tab","t":"loop"}],["Forecasts",{"act":"en-tab","t":"forecast"}],["Best next test",{"act":"en-tab","t":"next"}],["Research",{"act":"en-tab","t":"lib"}],["Ask the research",{"act":"en-tab","t":"search"}],["Model card",{"act":"en-tab","t":"card"}]],"h":["How Myo trains itself","What it learns from","Is it getting better?"]},"watch":{"t":[["What's new",{"act":"wt-tab","t":"feed"}],["Sources",{"act":"wt-tab","t":"sources"}],["What changed",{"act":"wt-tab","t":"changes"}]],"h":["What Myo found"]},"twin":{"t":[],"h":["Body systems","What if: run your plan forward","Ask your twin","What your twin is built from"]},"insights":{"t":[["This week",{"act":"in-tab","t":"week"}],["Patterns",{"act":"in-tab","t":"pat"}],["Experiments",{"act":"in-tab","t":"exp"}],["Does it work?",{"act":"in-tab","t":"proof"}]],"h":["This week against last week"]},"graph":{"t":[],"h":["Everything as a list","Selected","Most connected"]},"mode":{"t":[],"h":[]},"score":{"t":[],"h":["Trend"]},"stream":{"t":[],"h":["Sessions","Body signals and where they come from","Every input on this device"]},"face":{"t":[["Silent commands",{"act":"fv-tab","t":"silent"}],["Face scan",{"act":"fv-tab","t":"vitals"}],["Voice in noise",{"act":"fv-tab","t":"voice"}]],"h":["Talk to Myo without a sound","How well it works"]},"brainrec":{"t":[["Devices",{"act":"br-tab","t":"devices"}],["One model",{"act":"br-tab","t":"model"}],["Your file",{"act":"br-tab","t":"file"}],["Limits and rights",{"act":"br-tab","t":"limits"}]],"h":["EEG Electroencephalography","Go further: NeuroUnknown"]},"bci":{"t":[["Interface stack",{"act":"bci-tab","t":"stack"}],["Signal lab",{"act":"bci-tab","t":"lab"}],["Decoder",{"act":"bci-tab","t":"decode"}],["Implant design",{"act":"bci-tab","t":"design"}],["Myo Neural API",{"act":"bci-tab","t":"api"}],["Roadmap & rights",{"act":"bci-tab","t":"road"}]],"h":["The Myo neural interface stack","Device classes"]},"chip":{"t":[["Design",{"act":"ch-tab","t":"design"}],["Architecture",{"act":"ch-tab","t":"arch"}],["Hardware and power",{"act":"ch-tab","t":"hw"}],["Neuromorphic sensing",{"act":"ch-tab","t":"neuro"}],["Protocol simulator",{"act":"ch-tab","t":"proto"}],["Server",{"act":"ch-tab","t":"server"}],["Safety and regulation",{"act":"ch-tab","t":"safety"}]],"h":["One chip. Four places on the skin. No needles.","Where it sits","Why it can lead without a needle","What it can’t sense","How it compares, by kind of device"]},"biocompute":{"t":[["What it is",{"act":"bx-tab","t":"about"}],["Organoid lab",{"act":"bx-tab","t":"lab"}],["Experiments",{"act":"bx-tab","t":"exp"}],["Biocompute API",{"act":"bx-tab","t":"api"}],["Ethics and sources",{"act":"bx-tab","t":"ethics"}]],"h":["Computing with living neurons","How a biocomputer works","One remote lab, by the numbers","Next to Myo's other neuro pages","What it means for your health"]},"brainai":{"t":[["What it is",{"act":"ba-tab","t":"about"}],["Learning lab",{"act":"ba-tab","t":"lab"}],["Experiments",{"act":"ba-tab","t":"exp"}],["Rhythm brains",{"act":"ba-tab","t":"rhythm"}],["Brain API",{"act":"ba-tab","t":"api"}],["Limits and sources",{"act":"ba-tab","t":"limits"}]],"h":["AI built from spikes","The loop, every millisecond","Six learning rules, and where they come from","Next to deep learning","One robot brain, by the numbers","Next to Myo's other neuro pages","What it means for your brain"]},"coach":{"t":[],"h":["What Myo sees","Myo can"]},"fuel":{"t":[],"h":["Today","Hydration","Supplement stack"]},"kitchen":{"t":[["Track",{"act":"kit-tab","t":"track"}],["Recipes",{"act":"kit-tab","t":"recipes"}],["Week plan",{"act":"kit-tab","t":"plan"}],["Supplements",{"act":"kit-tab","t":"supps"}],["Meal-prep partners",{"act":"kit-tab","t":"partners"}],["How to track",{"act":"kit-tab","t":"guide"}]],"h":["Today","Add food"]},"food":{"t":[["Grow",{"act":"fd-tab","t":"grow"}],["Harvest and pantry",{"act":"fd-tab","t":"harvest"}],["Scan",{"act":"fd-tab","t":"scan"}],["Additives",{"act":"fd-tab","t":"add"}],["Pesticides",{"act":"fd-tab","t":"pest"}]],"h":["Your frost dates","Planting calendar","Add a planting","Growing now"]},"digest":{"t":[["Today",{"act":"gt-tab","t":"today"}],["Plan and challenges",{"act":"gt-tab","t":"plan"}],["Your map",{"act":"gt-tab","t":"map"}],["Science",{"act":"gt-tab","t":"science"}]],"h":["Phase: Baseline","Log a meal","How does your gut feel?","Breath reading","Today"]},"eatout":{"t":[["What to order",{"act":"eo-tab","t":"picks"}],["Check a menu",{"act":"eo-tab","t":"menu"}],["Science",{"act":"eo-tab","t":"science"}]],"h":["Where are you eating?","Mexican: good orders for you","Anywhere"]},"life":{"t":[],"h":["Day plan","Check-in","Box breathing","Habits","Goals"]},"mind":{"t":[["Check in",{"act":"mind-tab","t":"checkin"}],["Self-checks",{"act":"mind-tab","t":"checks"}],["Strategies",{"act":"mind-tab","t":"tools"}],["Guides",{"act":"mind-tab","t":"guides"}],["Get help",{"act":"mind-tab","t":"help"}]],"h":["How are you today?"]},"emotions":{"t":[["Log a moment",{"act":"emo-tab","t":"now"}],["Your patterns",{"act":"emo-tab","t":"patterns"}],["Families and methods",{"act":"emo-tab","t":"learn"}]],"h":["What’s happening?","Steer what happens next"]},"practice":{"t":[["Today",{"act":"pr-tab","t":"today"}],["Meditation",{"act":"pr-tab","t":"meditate"}],["Yoga",{"act":"pr-tab","t":"yoga"}],["Sound",{"act":"pr-tab","t":"sound"}],["Consciousness",{"act":"pr-tab","t":"mind"}],["Progress",{"act":"pr-tab","t":"progress"}]],"h":["Today's practice","This week","Eight-week course","Safety check"]},"breathlab":{"t":[["Breathe",{"act":"blab-tab","t":"go"}],["Find your pace",{"act":"blab-tab","t":"find"}],["Check",{"act":"blab-tab","t":"check"}],["Under pressure",{"act":"blab-tab","t":"press"}],["How it works",{"act":"blab-tab","t":"how"}]],"h":["Choose a rhythm"]},"mindset":{"t":[["Today",{"act":"ms-tab","t":"today"}],["Plan",{"act":"ms-tab","t":"plan"}],["Progress",{"act":"ms-tab","t":"progress"}],["The science",{"act":"ms-tab","t":"science"}]],"h":[]},"design":{"t":[],"h":["Your birth details","What this is, honestly"]},"neuro":{"t":[["Now",{"act":"nr-tab","t":"now"}],["Log today",{"act":"nr-tab","t":"log"}],["Predict",{"act":"nr-tab","t":"predict"}],["Guide",{"act":"nr-tab","t":"guide"}],["How it works",{"act":"nr-tab","t":"how"}]],"h":["What would help most today","Why, input by input"]},"social":{"t":[["Overview",{"act":"ar-tab","r":"social","t":"over"}],["Check",{"act":"ar-tab","r":"social","t":"check"}],["Log",{"act":"ar-tab","r":"social","t":"log"}],["Learn",{"act":"ar-tab","r":"social","t":"learn"}],["Get help",{"act":"ar-tab","r":"social","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"substances":{"t":[["Overview",{"act":"ar-tab","r":"substances","t":"over"}],["Check",{"act":"ar-tab","r":"substances","t":"check"}],["Log",{"act":"ar-tab","r":"substances","t":"log"}],["Learn",{"act":"ar-tab","r":"substances","t":"learn"}],["Get help",{"act":"ar-tab","r":"substances","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"work":{"t":[["Overview",{"act":"ar-tab","r":"work","t":"over"}],["Check",{"act":"ar-tab","r":"work","t":"check"}],["Log",{"act":"ar-tab","r":"work","t":"log"}],["Learn",{"act":"ar-tab","r":"work","t":"learn"}],["Get help",{"act":"ar-tab","r":"work","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"family":{"t":[["Overview",{"act":"ar-tab","r":"family","t":"over"}],["Check",{"act":"ar-tab","r":"family","t":"check"}],["Log",{"act":"ar-tab","r":"family","t":"log"}],["Learn",{"act":"ar-tab","r":"family","t":"learn"}],["Get help",{"act":"ar-tab","r":"family","t":"help"}]],"h":["What Myo tracks","This week","Get help now if…"]},"cycle":{"t":[["Calendar",{"act":"cy-tab","t":"cal"}],["This cycle",{"act":"cy-tab","t":"now"}],["History",{"act":"cy-tab","t":"hist"}],["Life stage",{"act":"cy-tab","t":"stage"}],["When to get help",{"act":"cy-tab","t":"care"}]],"h":["Start tracking"]},"pregnancy":{"t":[["This week",{"act":"pg-tab","t":"week"}],["Scans",{"act":"pg-tab","t":"scans"}],["Growth",{"act":"pg-tab","t":"growth"}],["Live ultrasound",{"act":"pg-tab","t":"live"}],["Care and red flags",{"act":"pg-tab","t":"care"}]],"h":["Start tracking a pregnancy"]},"env":{"t":[],"h":["Place"]},"journal":{"t":[],"h":["New entry","YESTERDAY","How links work","Tags"]},"logbook":{"t":[],"h":["Timeline"]},"enhance":{"t":[],"h":[]},"education":{"t":[],"h":["Your learning","How Myo teaches","Learning paths","Library","Every teaching page"]},"governance":{"t":[],"h":["Your data","Who can do what","Safety rules every page follows","How AI is used","Evidence","Accountability"]},"emergency":{"t":[["Now",{"act":"em-tab","t":"now"}],["CPR coach",{"act":"em-tab","t":"cpr"}],["Seizure timer",{"act":"em-tab","t":"seizure"}],["Medical ID",{"act":"em-tab","t":"id"}],["Prepare",{"act":"em-tab","t":"prep"}]],"h":["What's happening?","Your location"]},"afterdeath":{"t":[["The first hours",{"act":"aft-tab","t":"hours"}],["Caring for the body",{"act":"aft-tab","t":"care"}],["Options for the body",{"act":"aft-tab","t":"options"}],["Faith traditions",{"act":"aft-tab","t":"faith"}],["My wishes",{"act":"aft-tab","t":"wishes"}],["Sources",{"act":"aft-tab","t":"sources"}]],"h":["If the death was expected","If it was sudden or you’re not sure","The legal steps, in general","Time-critical choices","Find these early"]},"meds":{"t":[],"h":["Today","Refills","Doses taken","Your list","Add a medicine or supplement"]},"glp":{"t":[["This week",{"act":"gl-tab","t":"week"}],["Muscle and food",{"act":"gl-tab","t":"muscle"}],["Safety",{"act":"gl-tab","t":"safe"}],["Next visit",{"act":"gl-tab","t":"visit"}]],"h":["Today","This week","Sources"]},"care":{"t":[["Upcoming",{"act":"ca-tab","t":"up"}],["Appointments",{"act":"ca-tab","t":"visits"}],["Care team",{"act":"ca-tab","t":"team"}],["Visit prep",{"act":"ca-tab","t":"prep"}],["Routines",{"act":"ca-tab","t":"routines"}]],"h":["Check-ups","Screenings for your age"]},"market":{"t":[["For you",{"act":"mk-tab","t":"you"}],["Tests",{"act":"mk-tab","t":"tests"}],["Supplements",{"act":"mk-tab","t":"supps"}],["Devices",{"act":"mk-tab","t":"devices"}],["People",{"act":"mk-tab","t":"people"}],["Sell on Myo",{"act":"mk-tab","t":"sell"}]],"h":["Saved nothing yet"]},"cancer":{"t":[["Screening plan",{"act":"cx-tab","t":"plan"}],["Warning signs",{"act":"cx-tab","t":"signs"}],["Your data",{"act":"cx-tab","t":"data"}],["Tests explained",{"act":"cx-tab","t":"tests"}],["Results",{"act":"cx-tab","t":"log"}]],"h":["Your screening plan","About you","Lower your risk"]},"cases":{"t":[["Assess",{"act":"cs-tab","t":"assess"}],["Myo AI draft",{"act":"cs-tab","t":"agent"}],["Evidence",{"act":"cs-tab","t":"evidence"}],["Case records",{"act":"cs-tab","t":"records"}]],"h":[]},"academy":{"t":[["Lessons",{"act":"ac-tab","t":"learn"}],["Practice cases",{"act":"ac-tab","t":"practice"}],["Evaluation",{"act":"ac-tab","t":"eval"}],["Certificate",{"act":"ac-tab","t":"cert"}]],"h":[]},"connect":{"t":[["Catalogue",{"act":"ig-tab","t":"cat"}],["Vielight",{"act":"ig-tab","t":"vielight"}],["Bluetooth",{"act":"ig-tab","t":"ble"}],["API",{"act":"ig-tab","t":"api"}],["Console",{"act":"ig-tab","t":"console"}]],"h":["Device and data catalogue"]},"office":{"t":[["Export",{"act":"of-tab","t":"export"}],["Import",{"act":"of-tab","t":"import"}],["How it works",{"act":"of-tab","t":"how"}]],"h":[]},"adopt":{"t":[["Markets",{"act":"ad-tab","t":"markets"}],["Standards",{"act":"ad-tab","t":"standards"}],["Connect a record",{"act":"ad-tab","t":"connect"}],["Export",{"act":"ad-tab","t":"export"}],["Pilot kit",{"act":"ad-tab","t":"pilot"}]],"h":[]},"facility":{"t":[["Setup",{"act":"fac-tab","t":"setup"}],["Recovery suite",{"act":"fac-tab","t":"suite"}],["Members",{"act":"fac-tab","t":"members"}],["Integrations",{"act":"fac-tab","t":"integ"}],["Reports",{"act":"fac-tab","t":"reports"}]],"h":["Facility account","Your facility"]},"partners":{"t":[["Listings",{"act":"pt-tab","t":"listings"}],["Listing kit",{"act":"pt-tab","t":"kit"}],["Marketplaces",{"act":"pt-tab","t":"markets"}],["Partner program",{"act":"pt-tab","t":"program"}],["Plan",{"act":"pt-tab","t":"plan"}]],"h":[]},"consult":{"t":[["Program audit",{"act":"lc-tab","t":"audit"}],["Member journey",{"act":"lc-tab","t":"journey"}],["Outcomes",{"act":"lc-tab","t":"outcomes"}],["Claims check",{"act":"lc-tab","t":"claims"}],["Economics",{"act":"lc-tab","t":"money"}],["Work with Myo",{"act":"lc-tab","t":"engage"}]],"h":["What does the program offer?"]},"evidence":{"t":[],"h":["New studies","Review queue"]},"report":{"t":[],"h":["Lab results","Vitals and sleep","Training and fuel","Today’s protocol"]},"augment":{"t":[],"h":["My devices and implants","Boundaries"]},"system":{"t":[],"h":["This app","MVP readiness","The core loop","Data model","Topology"]},"beta":{"t":[],"h":["Send feedback","How the beta works","Missions","Not live yet"]}};
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — MODULE DETAIL: what a page holds, and landing on one of its tabs or sections ═══
   Shared by the core-module master menus on Today (js/coremenu.js). detail() builds a page's panel: its icon, live number
   (OS.hubVals, set by js/health.js), description, an Open link, its tabs and its section headings (js/sections.js,
   generated by tools/build-sections.mjs). jump() opens the page on a tab, or scrolls to a section and flashes its card,
   then puts focus there. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const REDUCED = '(prefers-reduced-motion: reduce)';
  const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
  let pending = null;
  const groupOf = (n) => (OS.navGroups ? OS.navGroups() : []).find((g) => g.items.includes(n));
  const valOf = (n) => ((OS.hubVals || {})[n] || '');

  // the inside of a module menu: header, description, Open, the page's tabs and sections. Shared with the core-module
  // master menus (js/coremenu.js), which pass their own id prefix so the two menus never share an id.
  function detail(n, val, p = 'hm-pop') {
    const v = OS.views[n], g = groupOf(n), sec = (OS.sections || {})[n] || { t: [], h: [] }, desc = (OS.navDesc || {})[n] || '';
    const chev = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 3l3 3-3 3"/></svg>';
    const tabs = sec.t.map(([t], i) => `<button type="button" role="menuitem" tabindex="-1" data-r="${n}" data-k="t" data-i="${i}"><span>${esc(t)}</span>${chev}</button>`).join('');
    const heads = sec.h.map((t, i) => `<button type="button" role="menuitem" tabindex="-1" data-r="${n}" data-k="h" data-i="${i}"><span>${esc(t)}</span>${chev}</button>`).join('');
    return `<div class="hm-pop-hd">
        <span class="hm-pop-ic" aria-hidden="true">${icon(v.icon, 22)}</span>
        <span class="hm-pop-tt"><b id="${p}-h">${esc(v.title)}</b><small>${esc(g ? g.label : '')}</small></span>
        ${val ? `<span class="hm-pop-v num">${esc(val)}</span>` : ''}
      </div>
      ${desc ? `<p class="hm-pop-d" id="${p}-d">${esc(desc)}</p>` : ''}
      <div class="hm-pop-m" role="menu" aria-labelledby="${p}-h"${desc ? ` aria-describedby="${p}-d"` : ''}>
        <a class="hm-pop-open" role="menuitem" tabindex="-1" href="#${n}" data-r="${n}" data-k="o"><span>Open ${esc(v.title)}</span><kbd aria-hidden="true">↵</kbd></a>
        ${tabs ? `<div role="group" aria-labelledby="${p}-gt"><p class="hm-pop-sh" id="${p}-gt">Tabs</p>${tabs}</div>` : ''}
        ${heads ? `<div role="group" aria-labelledby="${p}-gh"><p class="hm-pop-sh" id="${p}-gh">${tabs ? `On the ${esc(sec.t[0][0])} tab` : 'On this page'}</p>${heads}</div>` : ''}
        ${!tabs && !heads ? '<p class="hm-pop-none">One screen, no separate sections.</p>' : ''}
      </div>`;
  }

  function jump(n, k, i) {
    const sec = (OS.sections || {})[n]; if (!sec) return;
    pending = { n, k, i, sec };
    if (OS.current === n) setTimeout(land, 0); else OS.go(n);
  }
  function land() {
    const p = pending; pending = null; if (!p) return;
    const v = document.getElementById('view'); if (!v) return;
    const smooth = mq(REDUCED) ? 'auto' : 'smooth';
    if (p.k === 't') {
      const [label, d] = p.sec.t[p.i] || [];
      const find = () => [...v.querySelectorAll('[role="tab"]')].find((b) => Object.entries(d || {}).every(([key, x]) => b.dataset[key] === x))
        || [...v.querySelectorAll('[role="tab"]')].find((b) => (b.textContent || '').trim().startsWith(label || '\u0000'));
      const b = find(); if (!b) return;
      if (b.getAttribute('aria-selected') !== 'true') b.click();
      requestAnimationFrame(() => { const nb = find(); if (nb) { nb.scrollIntoView({ block: 'nearest', behavior: smooth }); nb.focus({ preventScroll: true }); } });
    } else if (p.k === 'h') {
      const want = String(p.sec.h[p.i] || '').toLowerCase(), hs = [...v.querySelectorAll('h2')];
      const h = hs.find((x) => x.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === want) || hs.find((x) => x.textContent.toLowerCase().includes(want));
      if (!h) return;
      h.style.scrollMarginTop = '14px'; h.setAttribute('tabindex', '-1');
      h.scrollIntoView({ block: 'start', behavior: smooth }); h.focus({ preventScroll: true });
      const card = h.closest('.card, section') || h; card.classList.remove('hm-flash'); void card.offsetWidth; card.classList.add('hm-flash');
      setTimeout(() => card.classList.remove('hm-flash'), 1700);
    }
  }
  OS.on('route', () => { if (pending && OS.current === pending.n) setTimeout(land, 40); });
  OS.modmenu = { detail, valOf, jump, groupOf };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — CORE MENUS: one master drop-down per core module (Body, Training, Myo, Life, More) ═══
   The cards sit around the body on Today (js/health.js coreModules): Body, Training and Life on the left, Myo and More on
   the right. Each master drop-down is master-detail: every page in that module on the left, and the one you point at (or
   move to with the keyboard) on the right, with Open, its tabs and its sections (js/modmenu.js). On wide screens the
   panel opens beside its card, over the body; on narrower ones below or above it; phones get a bottom sheet that
   drills in (the list, then a page with a Back button).
   Keyboard: on a card, Down/Enter/Space open (Up opens at the end). In the list, Up/Down/Home/End and letters choose
   (the detail follows), Enter opens the page, Right goes into its tabs and sections, Left moves to the previous core
   module. In the detail, Left or Escape comes back to the list. Escape or Tab closes and returns to the card. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const PHONE = '(max-width: 560px)';
  const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const chev = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 3l3 3-3 3"/></svg>';
  let pop = null, scrim = null, trig = null, sel = null, hoverT = 0, raf = 0;

  const groups = () => (OS.navGroups ? OS.navGroups() : []).filter((g) => ['body', 'training', 'myo', 'life', 'more'].includes(g.k));
  const list = () => (pop ? [...pop.querySelectorAll('.cx-list [role="menuitem"]')] : []);
  const detailItems = () => (pop ? [...pop.querySelectorAll('.cx-detail [role="menuitem"]')] : []);
  const MM = () => OS.modmenu || {};

  function build() {
    if (pop) return;
    scrim = document.createElement('div'); scrim.className = 'hm-scrim'; scrim.hidden = true;
    pop = document.createElement('div'); pop.className = 'cx-pop'; pop.hidden = true;
    document.body.append(scrim, pop);
    scrim.addEventListener('click', () => close(true));
    pop.addEventListener('keydown', onKey);
    pop.addEventListener('click', onClick);
    pop.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || pop.classList.contains('is-sheet')) return;
      const it = e.target.closest('.cx-list .cx-i'); if (!it || it.dataset.r === sel) return;
      clearTimeout(hoverT); hoverT = setTimeout(() => select(it.dataset.r, false), 70);
    });
    pop.addEventListener('pointerleave', () => clearTimeout(hoverT));
  }

  function panel(g) {
    const items = g.items.map((n) => {
      const v = OS.views[n], val = MM().valOf ? MM().valOf(n) : '';
      return `<button type="button" class="cx-i" role="menuitem" tabindex="-1" data-r="${n}" aria-haspopup="menu" aria-expanded="false">
        <span class="cx-ic" aria-hidden="true">${icon(v.icon, 17)}</span><span class="cx-n">${esc(v.title)}</span>${val ? `<span class="cx-v num">${esc(val)}</span>` : ''}${chev}</button>`;
    }).join('');
    return `<span class="hm-pop-grip" aria-hidden="true"></span>
      <div class="cx-hd"><span class="cx-dot" aria-hidden="true"></span><b id="cx-h">${esc(g.label)}</b><small>${g.items.length} pages</small>
        <span class="cx-keys" aria-hidden="true">↑↓ choose · → sections · ↵ open</span></div>
      <div class="cx-cols">
        <div class="cx-list" role="menu" aria-labelledby="cx-h">${items}</div>
        <div class="cx-detail"><button type="button" class="cx-back" data-back="1"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7.5 3l-3 3 3 3"/></svg> ${esc(g.label)}</button><div class="cx-dbody"></div></div>
      </div>`;
  }

  function select(n, drill) {
    if (!pop || !n) return;
    sel = n;
    list().forEach((b) => { if (b.dataset.r) { const on = b.dataset.r === n; b.classList.toggle('is-sel', on); b.setAttribute('aria-expanded', String(on)); } });
    const body = pop.querySelector('.cx-dbody');
    if (body && MM().detail) body.innerHTML = MM().detail(n, MM().valOf ? MM().valOf(n) : '', 'cx-d');
    const cols = pop.querySelector('.cx-cols');
    if (cols) cols.classList.toggle('is-detail', !!drill && pop.classList.contains('is-sheet'));
  }

  function open(t, focus = 'first') {
    build();
    const g = groups().find((x) => x.k === t.dataset.g); if (!g) return;
    if (trig && trig !== t) trig.setAttribute('aria-expanded', 'false');
    trig = t; t.setAttribute('aria-expanded', 'true');
    pop.dataset.g = g.k; pop.innerHTML = panel(g);
    const sheet = mq(PHONE);
    pop.classList.toggle('is-sheet', sheet); scrim.hidden = !sheet;
    pop.hidden = false; pop.classList.remove('is-in');
    select(g.items[0], false);
    place(); void pop.offsetWidth; pop.classList.add('is-in');
    const L = list();
    if (focus) { const f = focus === 'last' ? L[L.length - 1] : L[0]; if (f) { f.focus({ preventScroll: true }); if (f.dataset.r) select(f.dataset.r, false); } }
  }
  function close(refocus) {
    if (!pop || pop.hidden) return;
    clearTimeout(hoverT);
    pop.hidden = true; scrim.hidden = true; pop.classList.remove('is-in');
    const t = trig; trig = null; sel = null;
    if (t) { t.setAttribute('aria-expanded', 'false'); if (refocus && t.isConnected) t.focus({ preventScroll: true }); }
  }
  OS.coremenu = { close, isOpen: () => !!(pop && !pop.hidden) };

  // wide screens: beside the card, over the body (left cards open rightwards); narrower: under or over the card
  function place() {
    if (!pop || pop.hidden || !trig) return;
    if (pop.classList.contains('is-sheet')) { pop.style.cssText = ''; return; }
    const r = trig.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 8, gap = 10;
    if (!trig.isConnected || r.bottom < 0 || r.top > vh) { close(false); return; }
    const w = Math.min(720, vw - 2 * m);
    let h = Math.min(600, vh - 2 * m), left, top;
    if (vw > 1100 && trig.dataset.side) {
      left = trig.dataset.side === 'l' ? r.right + gap : r.left - gap - w;
      top = r.top - 60;
      pop.dataset.side = trig.dataset.side === 'l' ? 'right' : 'left';
    } else {
      const below = vh - r.bottom - gap - m, above = r.top - gap - m, up = below < 320 && above > below;
      h = Math.max(260, Math.min(h, up ? above : below));
      left = r.left + r.width / 2 - w / 2; top = up ? r.top - gap - h : r.bottom + gap;
      pop.dataset.side = up ? 'up' : 'down';
    }
    left = Math.max(m, Math.min(vw - m - w, left)); top = Math.max(m, Math.min(vh - m - h, top));
    pop.style.width = `${w}px`; pop.style.height = `${h}px`; pop.style.left = `${Math.round(left)}px`; pop.style.top = `${Math.round(top)}px`;
  }
  const replace = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };

  function go(n) { close(false); OS.go(n); }
  function onClick(e) {
    if (e.target.closest('[data-back]')) { pop.querySelector('.cx-cols').classList.remove('is-detail'); const it = list().find((b) => b.dataset.r === sel); if (it) it.focus(); return; }
    const it = e.target.closest('.cx-list .cx-i');
    if (it) {
      e.preventDefault();
      // phones drill in; a touch on a wider screen first shows the detail, a second touch opens; a mouse click opens
      const touch = e.pointerType === 'touch' || (e.pointerType == null && matchMedia('(hover: none)').matches);
      if (pop.classList.contains('is-sheet')) { select(it.dataset.r, true); const f = detailItems()[0]; if (f) f.focus({ preventScroll: true }); return; }
      if (touch && sel !== it.dataset.r) { select(it.dataset.r, false); return; }
      go(it.dataset.r); return;
    }
    const d = e.target.closest('.cx-detail [role="menuitem"]'); if (!d) return;
    if (d.dataset.k === 'o') { close(false); return; } // the Open link navigates by itself
    e.preventDefault(); close(false);
    if (MM().jump) MM().jump(d.dataset.r, d.dataset.k, Number(d.dataset.i));
  }
  function moveIn(arr, i, j) { const el = arr[(j + arr.length) % arr.length]; if (el) { el.focus(); el.scrollIntoView({ block: 'nearest' }); if (el.dataset.r && el.classList.contains('cx-i')) select(el.dataset.r, false); } }
  function typeahead(arr, i, key) {
    const ch = key.toLowerCase(), order = arr.slice(i + 1).concat(arr.slice(0, i + 1));
    return order.find((el) => (el.textContent || '').trim().toLowerCase().startsWith(ch));
  }
  function sibling(dir) {
    const ts = [...document.querySelectorAll('.cc-stage .cx-t')], i = ts.indexOf(trig);
    return ts[(i + dir + ts.length) % ts.length];
  }
  function onKey(e) {
    const a = document.activeElement, inList = !!(a && a.closest('.cx-list')), arr = inList ? list() : detailItems(), i = arr.indexOf(a);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!inList && a && a.closest('.cx-detail')) { backToList(); return; } close(true); return; }
    if (e.key === 'Tab') { e.preventDefault(); close(true); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); moveIn(arr, i, i + 1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); moveIn(arr, i, i - 1); return; }
    if (e.key === 'Home') { e.preventDefault(); moveIn(arr, i, 0); return; }
    if (e.key === 'End') { e.preventDefault(); moveIn(arr, i, arr.length - 1); return; }
    if (inList && e.key === 'ArrowRight' && a.dataset.r) { e.preventDefault(); select(a.dataset.r, true); const f = detailItems()[0]; if (f) f.focus(); return; }
    if (inList && e.key === 'ArrowLeft') { e.preventDefault(); const s = sibling(-1); if (s) { s.focus(); open(s); } return; }
    if (!inList && e.key === 'ArrowLeft') { e.preventDefault(); backToList(); return; }
    if (inList && (e.key === 'Enter' || e.key === ' ') && a.dataset.r) { e.preventDefault(); if (pop.classList.contains('is-sheet') && e.key === ' ') { select(a.dataset.r, true); const f = detailItems()[0]; if (f) f.focus(); } else go(a.dataset.r); return; }
    if ((e.key === ' ') && a && a.tagName === 'A') { e.preventDefault(); a.click(); return; }
    if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { const hit = typeahead(arr, i, e.key); if (hit) { e.preventDefault(); moveIn(arr, i, arr.indexOf(hit)); } }
  }
  function backToList() { const cols = pop.querySelector('.cx-cols'); if (cols) cols.classList.remove('is-detail'); const it = list().find((b) => b.dataset.r === sel) || list()[0]; if (it) it.focus(); }

  // the cards: click toggles the master menu
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.cc-stage .cx-t');
    if (t) { e.preventDefault(); if (trig === t && pop && !pop.hidden) close(true); else open(t, 'first'); return; }
    if (pop && !pop.hidden && !pop.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('.cc-stage .cx-t'); if (!t) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(t, 'first'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open(t, 'last'); }
    else if (e.key === 'Escape') { close(true); }
  });
  OS.on('route', () => close(false));
  const scroller = document.getElementById('main');
  if (scroller) scroller.addEventListener('scroll', replace, { passive: true });
  window.addEventListener('resize', () => { if (pop && !pop.hidden) { if (pop.classList.contains('is-sheet') !== mq(PHONE)) close(false); else replace(); } });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — PERFORMANCE LAYER: Training · Machines · AR-Vision ═══
   Training is a live workout logger. The session clock and the rest and hold timers stay pinned at the top while
   you scroll, and chime (and vibrate) when time is up, also from another page. Every exercise shows what you did
   last time and today's weight with the reason for it, keeps its history, and marks personal records (estimated
   one-rep max, or the longest hold). Members add their own exercises; holds are timed in seconds. */
(function () {
  'use strict';
  const { esc, clamp, lerp, dayKey, fmtDate, fmt, pill, icon, uid } = OS;
  const H = () => OS.ui;
  const e1rm = (w, r) => (r > 0 ? w * (1 + r / 30) : 0);
  const MUSCLE_LOAD = {
    'APS Shoulder Press': { delts: 1, triceps: 0.7, chest: 0.3, core: 0.3 }, 'Incline Dumbbell Press': { chest: 1, delts: 0.6, triceps: 0.5 },
    'ISO Flow Cable Fly': { chest: 0.9, delts: 0.3, biceps: 0.2 }, 'ISO Flow Rotational Press': { core: 1, obliques: 0.9, chest: 0.4, delts: 0.4 },
    'Rope Triceps Extension': { triceps: 1, forearms: 0.3 }, 'Rack Squat': { quads: 1, adductors: 0.6, core: 0.5, calves: 0.3 }
  };
  function muscleLoad(ses) {
    const done = {}, plan = {};
    ses.exercises.forEach((e) => { const m = MUSCLE_LOAD[e.name] || ((xdOf(e) || {}).mus) || {}; const f = e.sets.filter((x) => x.done).length / Math.max(1, e.sets.length); Object.entries(m).forEach(([k, v]) => { done[k] = (done[k] || 0) + v * f; plan[k] = (plan[k] || 0) + v; }); });
    const max = Math.max(1, ...Object.values(plan)); const out = {};
    Object.keys(plan).forEach((k) => { out[k] = { done: done[k] / max, plan: plan[k] / max }; });
    return out;
  }
  // the directory entry for a session exercise (by its link, else its name)
  const xdOf = (e) => (OS.exlib ? (e.xd && OS.exlib.byId(e.xd)) || OS.exlib.find(e.name) : null);
  // today's saved form checks for an exercise: the average score, used to hold the weight until the form is clean
  function formToday(T, name, d = dayKey()) { const L = ((T.form && T.form[name]) || []).filter((x) => x && x.d === d); return L.length ? { n: L.length, score: Math.round(L.reduce((a, x) => a + (+x.score || 0), 0) / L.length) } : null; }
  const machineOf = (s, id) => (!id || id === 'free' ? { name: 'Free weights or bodyweight', status: '' } : s.machines.find((m) => m.id === id) || { name: id, status: 'offline' });

  /* ── logger helpers ── */
  const isHold = (e) => e.target.unit === 's';
  const INC = { lb: 2.5, kg: 1.25, s: 5 };
  const step = (e) => INC[e.target.unit] || 2.5;
  const fw = (x) => Number(x).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const doneSets = (e) => e.sets.filter((x) => x.done);
  const setScore = (e, x) => (isHold(e) ? +x.w || 0 : e1rm(+x.w || 0, +x.r || 0));   // what a record is measured in
  const volOf = (ses) => ses.exercises.reduce((a, e) => a + (isHold(e) ? 0 : doneSets(e).reduce((b, x) => b + (+x.w || 0) * (+x.r || 0), 0)), 0);
  const mmss = (ms) => { const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const REST = [60, 90, 120, 180];
  const restTxt = (v) => (v < 120 ? v + ' s' : v / 60 + ' min');

  // per-exercise history, keyed by exercise name: [{ d, unit, sets: [[load, reps, rpe]], best }] oldest first
  function ensure(s) {
    const T = s.training;
    if (!T.hist || typeof T.hist !== 'object' || Array.isArray(T.hist)) {
      T.hist = {};
      // sample member only: four earlier runs of today's session, one load step apart, so "last time" and records show
      if (s.sample) {
        const days = (T.log || []).filter((l) => l.name === T.session.name && l.date < dayKey()).map((l) => l.date).sort().slice(-4);
        T.session.exercises.forEach((e) => {
          if (isHold(e) || !days.length) return;
          T.hist[e.name] = days.map((d, k) => {
            const w = Math.max(step(e), e.target.load - (days.length - k) * step(e)), n = e.target.sets;
            const sets = Array.from({ length: n }, (_, i) => [w, i === n - 1 && k % 2 ? e.target.reps - 1 : e.target.reps, [7, 7.5, 8, 8][Math.min(i, 3)]]);
            return { d, unit: e.target.unit, sets, best: Math.round(Math.max(...sets.map(([a, r]) => e1rm(a, r))) * 10) / 10 };
          });
        });
      }
    }
    if (!REST.includes(T.restSec)) T.restSec = 90;
    return T;
  }
  const histOf = (T, name) => (T.hist && T.hist[name]) || [];
  const lastOf = (T, name, before) => histOf(T, name).filter((h) => h.d < before).slice(-1)[0] || null;
  const recordOf = (T, name, before) => histOf(T, name).filter((h) => !before || h.d < before).reduce((b, h) => (!b || h.best > b.best ? h : b), null);
  function setsTxt(sets, hold, unit) {
    if (hold) return sets.map(([w]) => fw(w) + ' s').join(', ');
    const ws = new Set(sets.map(([w]) => w));
    return ws.size === 1 ? `${fw(sets[0][0])}${unit ? ' ' + unit : ''} × ${sets.map(([, r]) => r).join(', ')}` : sets.map(([w, r]) => `${fw(w)}×${r}`).join(', ') + (unit ? ' ' + unit : '');
  }

  // next session's load from how this one went: every set at the target reps and RPE 8 or less → up one step
  // (at least 2.5%); reps short on half the sets or more → down 5%; anything else → the same load again
  // a camera form check that scored under 70 today keeps the weight the same, whatever the reps say
  function nextLoad(e, d, form) {
    const T = e.target, inc = step(e), load = T.prev != null ? T.prev : T.load;
    if (!d.length) return { load, why: '', dir: 0 };
    const r = nextLoad0(e, d, T, inc, load);
    if (r.dir > 0 && form && form.score < 70) return { load, why: `the reps were there but your form check scored ${form.score}/100, so the same weight until the form is clean`, dir: 0 };
    // after surgery, hard training stays paused: the weight never steps up until the surgical team clears training (mode.js)
    const R = OS.procedure && OS.state ? OS.procedure.recovery(OS.state) : null;
    if (r.dir > 0 && R && R.phase === 'recovering') return { load, why: `the reps were there, but you are ${R.daysSince} day${R.daysSince === 1 ? '' : 's'} after surgery, so the same weight until your surgical team clears you`, dir: 0 };
    return r;
  }
  function nextLoad0(e, d, T, inc, load) {
    if (isHold(e)) {
      return d.length >= T.sets && d.every((x) => +x.w >= load) ? { load: load + inc, why: `every hold reached ${fw(load)} s`, dir: 1 } : { load, why: `not every hold reached ${fw(load)} s`, dir: 0 };
    }
    const short = d.filter((x) => (+x.r || 0) < T.reps).length;
    if (d.length >= T.sets && !short && d.every((x) => +x.rpe && +x.rpe <= 8)) return { load: Math.max(load + inc, Math.round(load * 1.025 / inc) * inc), why: `every set hit ${T.reps} reps at RPE 8 or less`, dir: 1 };
    if (short * 2 >= d.length) return { load: Math.max(inc, Math.round(load * 0.95 / inc) * inc), why: `${short} of ${d.length} sets fell short of ${T.reps} reps`, dir: -1 };
    return { load, why: d.length < T.sets ? `${d.length} of ${T.sets} sets were done` : d.some((x) => +x.rpe >= 9.5) ? 'the last sets were close to your limit' : 'not every set was at RPE 8 or less', dir: 0 };
  }
  const dirTxt = (n) => (n.dir > 0 ? 'up' : n.dir < 0 ? 'down' : 'same weight');

  /* ── timers: they live outside the page, so a rest that ends on another page still chimes ── */
  const TM = { rest: null, hold: null, over: 0, int: 0 };
  let AC = null;
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch { AC = null; } }
  function tone(f, dur, at = 0, vol = 0.2) {
    try { unlock(); if (!AC) return; const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.05); } catch { /* no audio */ }
  }
  function chime() { tone(880, 0.25); tone(1320, 0.45, 0.22); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([200, 100, 200]); } catch { /* no vibration */ } }
  function notify(body) { try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('Myo', { body, icon: 'icons/icon-192.png', tag: 'myo-train' }); } catch { /* no notifications */ } }
  const running = (ses) => !!(ses.startedAt && !ses.finishedAt);
  function startRest(sec) { TM.rest = { end: Date.now() + sec * 1000, total: sec }; TM.over = 0; loop(); paint(); }
  function loop() {
    if (TM.int) return;
    TM.int = setInterval(() => {
      const now = Date.now(), bar = document.getElementById('tr-bar');
      if (TM.rest && now >= TM.rest.end) { TM.rest = null; TM.over = now; chime(); notify('Rest is over. Next set.'); if (!bar) OS.toast('Rest is over. Next set.'); }
      if (TM.hold) {
        const left = Math.ceil((TM.hold.end - now) / 1000);
        if (left >= 1 && left <= 3 && TM.hold.beep !== left) { TM.hold.beep = left; tone(660, 0.12, 0, 0.14); }
        if (now >= TM.hold.end) holdEnd(true);
      }
      paint();
      if (!TM.rest && !TM.hold && (!TM.over || now - TM.over > 6000) && !(bar && running(OS.state.training.session))) { clearInterval(TM.int); TM.int = 0; paint(); }
    }, 250);
  }

  /* ── the pinned session bar ── */
  function barSig(s) {
    const ses = s.training.session, all = ses.exercises.flatMap((e) => e.sets);
    return [!!ses.startedAt, !!ses.finishedAt, ses.saved || '', TM.rest ? 'r' + TM.rest.total : '', TM.hold ? 'h' + TM.hold.e + '.' + TM.hold.i : '', TM.over && Date.now() - TM.over < 6000 ? 'o' : '', s.training.restSec, all.filter((x) => x.done).length + '/' + all.length].join('|');
  }
  function barHTML(s) {
    const T = s.training, ses = T.session, now = Date.now(), d = dayKey();
    const all = ses.exercises.flatMap((e) => e.sets), dn = all.filter((x) => x.done).length;
    const stale = ses.saved || (ses.date && ses.date < d && dn);
    const clock = ses.startedAt
      ? `<span class="tr-clock"><span class="eyebrow">${ses.finishedAt ? 'Session took' : 'Session'}</span><b class="num" data-tr="clock">${mmss((ses.finishedAt || now) - ses.startedAt)}</b></span>`
      : ses.exercises.length ? `<button class="btn sm" data-act="tr-start">${icon('play', 14)} Start session</button>` : '';
    let mid;
    if (TM.hold) {
      const ex = ses.exercises[TM.hold.e];
      mid = `<span class="tr-hold"><span class="eyebrow">Hold · ${esc(ex ? ex.name : '')} · set ${TM.hold.i + 1}</span><b class="num" data-tr="hold">${mmss(TM.hold.end - now)}</b><span class="muted small">of ${TM.hold.total} s</span><button class="btn sm" data-act="tr-hold-stop">${icon('pause', 14)} Stop</button></span>`;
    } else if (TM.rest) {
      mid = `<span class="tr-rest on"><span class="eyebrow">Rest</span><b class="num" data-tr="rest">${mmss(TM.rest.end - now)}</b><span class="tr-prog" aria-hidden="true"><i data-tr="rest-p"></i></span><button class="btn ghost sm" data-act="tr-rest-adj" data-d="-15">−15 s</button><button class="btn ghost sm" data-act="tr-rest-adj" data-d="15">+15 s</button><button class="btn ghost sm" data-act="tr-rest-skip">Skip</button></span>`;
    } else if (TM.over && now - TM.over < 6000) {
      mid = `<span class="tr-rest go" role="status"><b>Rest over · next set</b></span>`;
    } else if (ses.exercises.length && !ses.saved) {
      mid = `<span class="tr-rest"><span class="eyebrow">Rest after each set</span><span class="tr-chips">${REST.map((v) => `<button class="tr-chip" data-act="tr-rest-set" data-v="${v}" aria-pressed="${T.restSec === v}">${restTxt(v)}</button>`).join('')}</span><button class="link small" data-act="tr-rest-go">Rest now</button></span>`;
    } else mid = '';
    const right = stale
      ? `<span class="muted small">${ses.saved ? `Saved ${ses.saved === d ? 'today' : fmtY(ses.saved)}` : `From ${fmtY(ses.date)}`}</span><button class="btn sm" data-act="tr-new">${icon('plus', 14)} New session</button>`
      : ses.exercises.length ? `<span class="num small">${dn}/${all.length} sets</span>` : '';
    return `${clock}${mid}<span class="tr-sp"></span>${right}`;
  }
  function paint() {
    const bar = document.getElementById('tr-bar'); if (!bar) return;
    const s = OS.state, k = barSig(s), now = Date.now(), ses = s.training.session;
    if (bar.dataset.sig !== k) { bar.dataset.sig = k; bar.innerHTML = barHTML(s); }
    const c = bar.querySelector('[data-tr="clock"]'); if (c && ses.startedAt) c.textContent = mmss((ses.finishedAt || now) - ses.startedAt);
    const r = bar.querySelector('[data-tr="rest"]'); if (r && TM.rest) r.textContent = mmss(TM.rest.end - now);
    const p = bar.querySelector('[data-tr="rest-p"]'); if (p && TM.rest) p.style.width = clamp((1 - (TM.rest.end - now) / (TM.rest.total * 1000)) * 100, 0, 100).toFixed(1) + '%';
    const h = bar.querySelector('[data-tr="hold"]'); if (h && TM.hold) h.textContent = mmss(TM.hold.end - now);
  }

  /* ── one exercise ── */
  function exCard(s, e, ei) {
    const T = s.training, ses = T.session, d = dayKey(), m = machineOf(s, e.machine), hold = isHold(e), u = hold ? 's' : e.target.unit;
    const dn = doneSets(e), allDone = e.sets.length && e.sets.every((x) => x.done);
    const best = hold ? Math.max(0, ...dn.map((x) => +x.w || 0)) : Math.max(0, ...dn.map((x) => e1rm(+x.w, +x.r)));
    const last = lastOf(T, e.name, ses.saved === d ? d : (ses.date || d) < d ? ses.date : d);
    const H2 = histOf(T, e.name), rec = recordOf(T, e.name);
    const saved = ses.saved === d && e.target.prev != null;
    const tgt = hold ? `${e.target.sets} × ${fw(saved ? e.target.prev : e.target.load)} s hold` : `${e.target.sets}×${e.target.reps} @ ${fw(saved ? e.target.prev : e.target.load)} ${esc(u)}`;
    const xd = xdOf(e), fx = OS.exlib ? OS.exlib.formOf(s, e.name) : null, fT = formToday(T, e.name);
    const nx = allDone && !saved ? nextLoad(e, dn, fT) : null;
    const lastLine = last ? `<p class="tr-last muted">${icon('history', 13)} Last time, ${fmtY(last.d)}: <span class="mono">${esc(setsTxt(last.sets, hold, last.unit || u))}</span>${last.sets.some((x) => x[2]) ? ` · RPE ${fw(Math.max(...last.sets.map((x) => +x[2] || 0)))} at most` : ''}</p>` : '';
    const why = !allDone && !saved ? (e.target.why
      ? `<span class="ai-note">${icon('coach', 14)} Today ${fw(e.target.load)} ${esc(u)}. ${esc(e.target.why)}.</span>`
      : !H2.length && !hold ? `<span class="ai-note">${icon('coach', 14)} First time: pick a weight you could lift 2 or 3 more times than ${e.target.reps} reps (RPE 7 to 8).</span>` : '') : '';
    const spark = H2.length >= 2 ? (() => { const pts = H2.slice(-12).map((h) => h.best), lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1; return `<svg class="tr-spark" viewBox="0 0 90 22" aria-hidden="true"><polyline fill="none" stroke="var(--accent)" stroke-width="1.6" points="${pts.map((v, i) => `${(i / (pts.length - 1)) * 88 + 1},${20 - ((v - lo) / sp) * 18}`).join(' ')}"/></svg>`; })() : '';
    const hist = H2.length ? `<details class="tr-hist"><summary>${H2.length} saved session${H2.length > 1 ? 's' : ''} · best ${hold ? fw(rec.best) + ' s' : 'e1RM ' + fw(Math.round(rec.best)) + ' ' + esc(rec.unit || u)} ${spark}</summary>
      <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Sets</th><th>${hold ? 'Longest' : 'e1RM'}</th></tr></thead><tbody>${H2.slice().reverse().slice(0, 8).map((h) => `<tr><td>${fmtY(h.d)}</td><td class="mono small">${esc(setsTxt(h.sets, hold))}</td><td class="num">${fw(Math.round(h.best * 10) / 10)}${h === rec ? ' ' + pill('good', 'Record') : ''}</td></tr>`).join('')}</tbody></table></div></details>` : '';
    return `<section class="ex ${allDone ? 'ex-done' : ''}">
      <div class="ex-h">
        <div><p class="ex-n">${esc(e.name)}</p><p class="muted small">${m.status ? `<span class="dot dot-${m.status}"></span> ` : ''}${esc(m.name)} · ${saved ? 'today' : 'target'} ${tgt}${saved ? ` · next time ${fw(e.target.load)} ${esc(u)}` : ''}</p></div>
        <div class="ex-r">${best ? `<span class="hstat sm"><span>${hold ? 'Longest' : 'e1RM'}</span><b class="num">${fmt(best)}</b></span>` : ''}${OS.Videos && !e.own ? OS.Videos.videoBtn(e.name) : ''}${xd && OS.exlib.checkable(xd) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${xd.id}">${icon('ar', 14)} Form check</button>` : xd && xd.motion ? `<button class="btn ghost sm" data-act="xd-motion" data-t="${xd.motion}">${icon('motion', 14)} Motion Lab</button>` : ''}</div>
      </div>
      ${lastLine}${fx ? formLine(e, xd, fx) : ''}
      <div class="sets" role="table" aria-label="${esc(e.name)} sets">
        <div class="set set-h" role="row"><span>Set</span><span>${hold ? 'Seconds' : esc(u)}</span><span>${hold ? 'Timer' : 'Reps'}</span><span>RPE</span><span></span></div>
        ${e.sets.map((x, i) => `<div class="set ${x.done ? 'on' : ''}" role="row"><span class="num tr-sn">${i + 1}${x.pr ? '<i class="tr-pr" title="Personal record">PR</i>' : ''}${x.form ? `<i class="tr-fs ${x.form.score >= 85 ? 'good' : x.form.score >= 70 ? 'warn' : 'bad'}" title="Camera form check: ${x.form.score}/100, ${x.form.clean} of ${x.form.reps} reps clean">${x.form.score}</i>` : ''}</span>
          <label class="sr" for="w-${ei}-${i}">${hold ? 'Seconds' : 'Load'} set ${i + 1}</label><input id="w-${ei}-${i}" type="number" step="${hold ? 1 : 0.5}" min="0" inputmode="decimal" value="${x.w}" data-change="set" data-e="${ei}" data-i="${i}" data-f="w">
          ${hold ? `<button class="btn ghost sm tr-holdb" data-act="tr-hold" data-e="${ei}" data-i="${i}" ${TM.hold ? 'disabled' : ''}>${icon('play', 13)} Hold</button>` : `<label class="sr" for="r-${ei}-${i}">Reps set ${i + 1}</label><input id="r-${ei}-${i}" type="number" min="0" inputmode="numeric" placeholder="${e.target.reps}" value="${x.r}" data-change="set" data-e="${ei}" data-i="${i}" data-f="r">`}
          <label class="sr" for="p-${ei}-${i}">RPE set ${i + 1}</label><input id="p-${ei}-${i}" type="number" step="0.5" min="5" max="10" placeholder="—" value="${x.rpe}" data-change="set" data-e="${ei}" data-i="${i}" data-f="rpe">
          <button class="check" data-act="set-done" data-e="${ei}" data-i="${i}" aria-pressed="${x.done}" aria-label="Complete set ${i + 1}">${icon('check', 14)}</button></div>`).join('')}
      </div>
      <div class="ex-f"><span class="tr-ex-acts"><button class="link small" data-act="set-add" data-e="${ei}">${icon('plus', 14)} Add set</button><button class="link small muted" data-act="tr-rmex" data-e="${ei}">Remove</button></span>${why}${nx ? `<span class="ai-note">${icon('coach', 14)} Next time: ${fw(nx.load)} ${esc(u)} (${dirTxt(nx)}). ${esc(nx.why[0].toUpperCase() + nx.why.slice(1))}.</span>` : ''}</div>
      ${hist}
    </section>`;
  }

  // the last camera form check for an exercise, with the drill for its most common fault
  function formLine(e, xd, f) {
    const X = OS.exlib, top = f.top && f.top !== 'tempo' && xd ? X.fixFor(xd, f.top) : null;
    return `<p class="tr-last muted">${icon('ar', 13)} Form check ${f.d === dayKey() ? 'today' : fmtY(f.d)}: <b class="num">${f.score}/100</b>, ${f.hold ? `${f.good} of ${f.sec} s in good form` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ` · most often ${esc(X.faultName(xd, f.top).toLowerCase())}` : ''}${top ? ` · drill: <button class="link small" data-act="xd-add" data-id="${top.id}">${esc(top.name)}</button>` : ''}</p>`;
  }
  function formCard(s) {
    const X = OS.exlib; if (!X) return '';
    const T = s.training, d = dayKey(), rows = Object.entries(T.form || {}).map(([n, L]) => ({ n, f: L && L[L.length - 1], xd: X.find(n) })).filter((r) => r.f && r.f.d && (new Date(d) - new Date(r.f.d)) / 864e5 <= 14).sort((a, b) => (b.f.at || '').localeCompare(a.f.at || ''));
    const body = rows.length
      ? `<ul class="tr-prs">${rows.slice(0, 6).map(({ n, f, xd }) => `<li><span><b>${esc(n)}</b><span class="muted small block">${f.d === d ? 'today' : fmtY(f.d)} · ${f.hold ? `${f.good} of ${f.sec} s good` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ' · ' + esc(X.faultName(xd, f.top).toLowerCase()) : ''}</span></span><span>${pill(f.score >= 85 ? 'good' : f.score >= 70 ? 'warn' : 'bad', f.score + '/100')}${xd && X.checkable(xd) ? ` <button class="btn ghost sm" data-act="fc-open" data-ex="${xd.id}">Check again</button>` : ''}</span></li>`).join('')}</ul>`
      : '<p class="muted small">Film a set with the camera form check and its score, tempo and faults show here. Frames stay on your device.</p>';
    return `<section class="card"><div class="card-h"><h2>${icon('ar', 16)} Form focus</h2><button class="btn ghost sm" data-act="fc-open" data-ex="${esc((T.session.exercises.map(xdOf).find((x) => x && X.checkable(x)) || {}).id || '')}">Form check</button></div>${body}
      <p class="fine">Scores are 2D camera coaching estimates. A form check under 70 keeps next session's weight the same.</p></section>`;
  }

  /* ── personal records: the best saved set per exercise, plus today's sets before they're saved ── */
  function prCard(s) {
    const T = s.training, ses = T.session, d = dayKey();
    const names = [...new Set([...Object.keys(T.hist || {}), ...ses.exercises.filter((e) => doneSets(e).length).map((e) => e.name)])];
    const rows = names.map((n) => {
      const e = ses.exercises.find((x) => x.name === n), rec = recordOf(T, n), hold = rec ? rec.unit === 's' : e && isHold(e);
      let best = rec ? rec.best : 0, date = rec ? rec.d : null, top = rec ? rec.sets.reduce((b, x) => ((hold ? x[0] : e1rm(x[0], x[1])) > (hold ? b[0] : e1rm(b[0], b[1])) ? x : b), rec.sets[0]) : null, unit = rec ? rec.unit : e ? e.target.unit : 'lb';
      if (e && !ses.saved) dn: { const x = doneSets(e).reduce((b, y) => (!b || setScore(e, y) > setScore(e, b) ? y : b), null); if (!x || setScore(e, x) <= best) break dn; best = setScore(e, x); date = d; top = [+x.w, +x.r]; }
      return best ? { n, best, date, top, unit, hold } : null;
    }).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
    const body = rows.length
      ? `<ul class="tr-prs">${rows.slice(0, 8).map((r) => `<li><span><b>${esc(r.n)}</b><span class="muted small block">${r.top ? (r.hold ? fw(r.top[0]) + ' s hold' : `${fw(r.top[0])} ${esc(r.unit)} × ${r.top[1]}`) : ''} · ${r.date === d ? 'today' : fmtY(r.date)}</span></span><span class="num">${r.hold ? fw(r.best) + ' s' : fw(Math.round(r.best)) + ' ' + esc(r.unit)}${r.date === d ? ' ' + pill('good', 'New') : ''}</span></li>`).join('')}</ul>${rows.length > 8 ? `<p class="muted small">And ${rows.length - 8} more.</p>` : ''}`
      : '<p class="muted small">Finish a session and your best set for each exercise shows here.</p>';
    return `<section class="card"><div class="card-h"><h2>Personal records</h2><span class="muted small">e1RM, or longest hold</span></div>${body}
      <p class="fine">e1RM is an estimate of the most you could lift once, from weight and reps (Epley). Don't test a true one-rep max without a spotter.</p></section>`;
  }

  /* ── add an exercise ── */
  function addCard(s) {
    const T = s.training, known = [...new Set([...Object.keys(T.hist || {}), ...Object.keys(MUSCLE_LOAD), ...(OS.exlib ? OS.exlib.LIB.map((x) => x.name) : [])])].sort();
    const ms = s.machines.filter((m) => m.status === 'online' || m.status === 'beta');
    return `<details class="card tr-add" ${T.session.exercises.length ? '' : 'open'}><summary class="card-h"><h2>${icon('plus', 16)} Add an exercise</h2><span class="muted small">To today's session</span></summary>
      <form class="tr-form" data-submit="tr-addex">
        <label class="tr-wide">Exercise<input name="name" list="tr-known" maxlength="60" required placeholder="e.g. Goblet squat" data-change="tr-name"></label>
        <datalist id="tr-known">${known.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
        <label>Sets<input name="sets" type="number" min="1" max="12" value="3" inputmode="numeric"></label>
        <label>Reps<input name="reps" type="number" min="1" max="100" value="10" inputmode="numeric"></label>
        <label>Load or seconds<input name="load" type="number" min="0" step="0.5" inputmode="decimal" placeholder="Last time's"></label>
        <label>Unit<select name="unit"><option value="lb">lb</option><option value="kg">kg</option><option value="s">seconds (a hold)</option></select></label>
        <label class="tr-wide">Equipment<select name="machine"><option value="free">Free weights or bodyweight</option>${ms.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label>
        <button class="btn" type="submit">${icon('plus', 14)} Add</button>
      </form>
      <p class="fine">Holds (planks, wall sits, dead hangs) use seconds: each set gets a timer that counts down and chimes. Pick a name from the list to fill in its usual sets and reps, or browse the <button class="link small" data-act="go" data-to="exercises">exercise directory</button>.</p></details>`;
  }

  /* ═══ TRAINING ════════════════════════════════════════════════════ */
  OS.register('training', {
    title: 'Training', icon: 'training',
    mount(root, s) {
      const off = OS.Anatomy ? OS.Anatomy.mountAll(root) : undefined;
      if (TM.rest || TM.hold || running(s.training.session)) loop();
      paint();
      return () => { if (typeof off === 'function') off(); };
    },
    render(s, sc) {
      const T = ensure(s), ses = T.session, pr = T.program;
      const all = ses.exercises.flatMap((e) => e.sets);
      const done = all.filter((x) => x.done);
      const vol = volOf(ses);
      const exRows = ses.exercises.length ? ses.exercises.map((e, ei) => exCard(s, e, ei)).join('')
        : `<section class="card"><h2>No exercises yet</h2><p class="small">Add your first exercise below, or pick a program in Athlete builder and Myo plans the session for you.</p></section>`;
      const log = T.log.slice(-15);
      const R = OS.procedure ? OS.procedure.recovery(s) : null;
      const opCard = R && R.phase === 'recovering' ? `<section class="card tr-op" role="note"><div class="card-h"><h2>${icon('alert', 16)} Hard training paused</h2><span class="muted small">Day ${R.daysSince || 0} of ${OS.procedure.RECOVER_DAYS}</span></div><p class="small">You are recovering from ${esc(R.name || 'your procedure')}. Follow the rehab your surgical team or physiotherapist sets. Myo keeps your weights where they are and won't step them up until you record that your team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'on the Surgery page')}.</p></section>` : '';
      const maxV = Math.max(...log.map((l) => l.volume), 1);
      const niceMax = Math.ceil(maxV / 2000) * 2000;
      const bars = log.map((l, i) => { const h = (l.volume / niceMax) * 120; return `<g><rect x="${40 + i * 22}" y="${140 - h}" width="14" height="${h}" rx="2" fill="var(--accent)" opacity="${i === log.length - 1 ? 1 : 0.55}"><title>${fmtDate(l.date)} · ${esc(l.name)} · ${fmt(l.volume)} lb${l.min ? ' · ' + l.min + ' min' : ''}</title></rect></g>`; }).join('');
      const ticks = [0, niceMax / 2, niceMax].map((v) => `<g><line x1="34" x2="${40 + log.length * 22}" y1="${140 - (v / niceMax) * 120}" y2="${140 - (v / niceMax) * 120}" stroke="var(--line)"/><text x="30" y="${144 - (v / niceMax) * 120}" text-anchor="end" class="axis">${fmt(v / 1000)}k</text></g>`).join('');
      return `${H().head(`${pr.name} · week ${pr.week} of ${pr.weeks}`, `Today: ${ses.name}`, `${done.length} of ${all.length} sets · ${fmt(vol)} lb volume${sc.readiness == null ? '' : ' · readiness ' + sc.readiness}`, `<div class="hstat"><span>Training score</span><b class="num">${OS.dash(sc.parts.training, 0)}</b></div>${OS.views.exercises ? `<button class="btn ghost" data-act="go" data-to="exercises">${icon('athlete', 16)} Exercises</button>` : ''}${ses.exercises.length ? `<button class="btn" data-act="session-finish">${icon('check', 16)} ${ses.saved === dayKey() ? 'Save again' : 'Finish session'}</button>` : ''}`)}
      <div class="tr-bar" id="tr-bar" data-sig="${esc(barSig(s))}" aria-label="Session clock and timers">${barHTML(s)}</div>
      ${opCard}
      <div class="grid g-2-1">
        <div class="stack">${exRows}${addCard(s)}</div>
        <div class="stack">
          ${OS.Videos ? OS.Videos.card() : ''}
          ${formCard(s)}
          ${prCard(s)}
          ${ses.exercises.length ? (() => { const ml = muscleLoad(ses); const lit = Object.fromEntries(Object.entries(ml).map(([k, v]) => [k, Math.max(v.done, v.plan * 0.3)])); const top = Object.entries(ml).sort((a, b) => b[1].plan - a[1].plan).slice(0, 5);
            return top.length ? `<section class="card holo musc-card"><div class="musc-body">${OS.Anatomy ? `<div class="a3d" data-a3d="compact" data-systems="skin,muscular" data-view="torso" data-hi="${top.filter(([, v]) => v.plan > 0).map(([k]) => k).join(',')}" aria-label="Muscles worked today, highlighted on a 3D body"></div>` : OS.anatomy.muscleMap(lit)}</div><div class="musc-side"><p class="eyebrow">Muscles worked today</p>
              <ul class="musc-list">${top.map(([k, v]) => `<li><span>${OS.anatomy.MUSCLE_NAMES[k]}</span><span class="musc-bar"><i style="width:${(v.plan * 100).toFixed(0)}%"></i><b style="width:${(v.done * 100).toFixed(0)}%"></b></span><em class="num">${Math.round(v.done / Math.max(0.01, v.plan) * 100)}%</em></li>`).join('')}</ul>
              <p class="holo-note">Highlighted in orange on the body: the muscles this session trains. Bars: bright is done, faint is planned.</p></div></section>` : ''; })() : ''}
          <section class="card">
            <div class="card-h"><h2>Block progress</h2><span class="num muted">${pr.week}/${pr.weeks}</span></div>
            <div class="weeks">${Array.from({ length: pr.weeks }, (_, i) => `<span class="${i < pr.week - 1 ? 'on' : i === pr.week - 1 ? 'cur' : ''}">${i + 1}</span>`).join('')}</div>
            <p class="muted small">${esc(pr.focus)}. Deload is planned for week ${pr.weeks - 2 > pr.week ? pr.weeks - 2 : pr.weeks}.</p>
          </section>
          ${log.length ? `<section class="card">
            <div class="card-h"><h2>Session volume</h2><span class="muted small">Last ${log.length} sessions, lb</span></div>
            <div class="chart-wrap"><svg viewBox="0 0 ${50 + log.length * 22} 150" class="chart" role="img" aria-label="Session volume bar chart">${ticks}${bars}</svg></div>
          </section>` : ''}
          <section class="card">
            <div class="card-h"><h2>Programs</h2></div>
            <ul class="programs">${T.programs.map((p) => `<li class="${p.name === pr.name ? 'cur' : ''}"><div><b>${esc(p.name)}</b><span class="muted small block">${esc(p.detail)}</span></div><span class="chip">${esc(p.tag)}</span></li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
    }
  });
  OS.change('set', (el) => {
    const { e, i, f } = el.dataset; const v = el.value === '' ? '' : parseFloat(el.value);
    OS.update((s) => { s.training.session.exercises[+e].sets[+i][f] = Number.isFinite(v) ? v : ''; }, { render: false });
  });
  // marks a set done; flags it as a personal record when it beats every saved session and today's other sets
  function markDone(T, ex, x) {
    const ses = T.session, d = dayKey();
    x.done = true; x.pr = false;
    if (!isHold(ex) && x.r === '') x.r = ex.target.reps;
    if (x.w === '') x.w = ex.target.load;
    if (!ses.startedAt) { ses.startedAt = Date.now(); ses.finishedAt = null; ses.date = d; }
    const rec = recordOf(T, ex.name, d), sc = setScore(ex, x);
    const other = Math.max(0, ...ex.sets.filter((y) => y !== x && y.done).map((y) => setScore(ex, y)));
    if (rec && sc > rec.best && sc > other) { x.pr = true; return { name: ex.name, now: sc, was: rec.best, hold: isHold(ex), unit: ex.target.unit }; }
    return null;
  }
  const more = (ses) => ses.exercises.some((e) => e.sets.some((y) => !y.done));
  const prToast = (p) => OS.toast(`New personal record, ${p.name}: ${p.hold ? fw(p.now) + ' s hold' : 'e1RM ' + fw(Math.round(p.now)) + ' ' + p.unit} (was ${p.hold ? fw(p.was) + ' s' : fw(Math.round(p.was))}).`);
  OS.act('set-done', (el) => {
    unlock();
    let p = null, rest = false;
    OS.update((s) => {
      const T = ensure(s), ex = T.session.exercises[+el.dataset.e], x = ex && ex.sets[+el.dataset.i]; if (!x) return;
      if (x.done) { x.done = false; x.pr = false; return; }
      p = markDone(T, ex, x); rest = more(T.session);
    });
    if (rest) startRest(OS.state.training.restSec); else if (p === null) paint();
    if (p) prToast(p);
  });
  OS.act('set-add', (el) => OS.update((s) => { const ex = s.training.session.exercises[+el.dataset.e]; const last = ex.sets[ex.sets.length - 1]; ex.sets.push({ w: last ? last.w : ex.target.load, r: '', rpe: '', done: false }); }));
  OS.act('session-finish', () => {
    const s = OS.state, ses = s.training.session;
    const vol = volOf(ses), sets = ses.exercises.reduce((a, e) => a + doneSets(e).length, 0);
    if (!sets) { OS.toast('Complete at least one set first.'); return; }
    const now = Date.now(), min = running(ses) || ses.finishedAt ? Math.max(1, Math.round(((ses.finishedAt || now) - ses.startedAt) / 60000)) : null;
    let prs = 0;
    OS.update((st) => {
      const T = ensure(st), S = T.session, d = dayKey(), again = S.saved === d;
      T.log = T.log.filter((l) => !(l.date === d && l.name === S.name));
      T.log.push({ date: d, name: S.name, volume: Math.round(vol), sets, ...(min ? { min } : {}) });
      S.exercises.forEach((e) => {
        const dn = doneSets(e); if (!dn.length) return;
        const H2 = T.hist[e.name] = (T.hist[e.name] || []).filter((h) => h.d !== d);
        const rec = recordOf(T, e.name), best = Math.max(...dn.map((x) => setScore(e, x)));
        if (rec && best > rec.best) prs++;
        H2.push({ d, unit: e.target.unit, sets: dn.map((x) => [+x.w || 0, +x.r || 0, +x.rpe || null]), best: Math.round(best * 10) / 10 });
        H2.sort((a, b) => a.d.localeCompare(b.d)); if (H2.length > 40) H2.splice(0, H2.length - 40);
        if (!again || e.target.prev == null) e.target.prev = e.target.load;
        const nx = nextLoad(e, dn, formToday(T, e.name, d));
        e.target.load = nx.load; e.target.why = nx.why ? `${nx.dir > 0 ? 'Up' : nx.dir < 0 ? 'Down' : 'Same weight'}: last time ${nx.why}` : '';
      });
      if (S.startedAt && !S.finishedAt) S.finishedAt = now;
      S.saved = d;
      st.protocolDone[d] = { ...(st.protocolDone[d] || {}), 'p-train': true };
    });
    TM.rest = null; TM.hold = null; paint();
    OS.toast(`Session saved: ${fmt(vol)} lb across ${sets} sets${min ? ` in ${min} min` : ''}${prs ? `, ${prs} new record${prs > 1 ? 's' : ''}` : ''}.`);
  });
  OS.act('tr-new', () => {
    TM.rest = null; TM.hold = null; TM.over = 0;
    OS.update((s) => { const S = s.training.session; S.date = dayKey(); S.startedAt = null; S.finishedAt = null; S.saved = null; S.exercises.forEach((e) => { delete e.target.prev; e.sets = Array.from({ length: e.target.sets }, () => ({ w: e.target.load, r: '', rpe: '', done: false })); }); });
    OS.toast('New session ready. Weights are set from last time.');
  });
  OS.act('tr-start', () => { unlock(); OS.update((s) => { const S = s.training.session; S.startedAt = Date.now(); S.finishedAt = null; S.date = dayKey(); }); loop(); });
  OS.act('tr-rest-set', (el) => { const v = +el.dataset.v; if (REST.includes(v)) OS.update((s) => { s.training.restSec = v; }, { render: false }); paint(); });
  OS.act('tr-rest-go', () => { unlock(); startRest(OS.state.training.restSec || 90); });
  OS.act('tr-rest-adj', (el) => { if (!TM.rest) return; const d = +el.dataset.d * 1000; TM.rest.end += d; TM.rest.total = Math.max(1, TM.rest.total + d / 1000); if (TM.rest.end <= Date.now()) TM.rest = null; paint(); });
  OS.act('tr-rest-skip', () => { TM.rest = null; TM.over = 0; paint(); });
  OS.act('tr-hold', (el) => {
    unlock();
    const ei = +el.dataset.e, i = +el.dataset.i, ex = OS.state.training.session.exercises[ei]; if (!ex || TM.hold) return;
    const sec = Math.max(1, Math.round(+ex.sets[i].w || +ex.target.load || 30)), now = Date.now();
    TM.rest = null; TM.hold = { e: ei, i, start: now, end: now + sec * 1000, total: sec, beep: 0 }; loop(); paint();
    OS.render();
  });
  // a hold ends at zero (full) or when the member stops it: the set records the seconds actually held
  function holdEnd(full) {
    const h = TM.hold; TM.hold = null; if (!h) return;
    const held = full ? h.total : Math.round((Date.now() - h.start) / 1000);
    if (full) { chime(); notify('Hold done.'); }
    if (held < 1) { OS.render(); return; }
    let p = null, rest = false;
    OS.update((s) => { const T = ensure(s), ex = T.session.exercises[h.e], x = ex && ex.sets[h.i]; if (!x) return; x.w = held; if (!T.session.startedAt) T.session.startedAt = h.start; p = markDone(T, ex, x); rest = more(T.session); });
    if (rest) startRest(OS.state.training.restSec);
    if (p) prToast(p);
  }
  OS.act('tr-hold-stop', () => holdEnd(false));
  OS.act('tr-addex', (f) => {
    const g = (n) => (f.elements[n] ? String(f.elements[n].value).trim() : '');
    const name = g('name').replace(/\s+/g, ' ').slice(0, 60); if (!name) { OS.toast('Name the exercise first.'); return; }
    const unit = ['lb', 'kg', 's'].includes(g('unit')) ? g('unit') : 'lb', T0 = ensure(OS.state);
    const sets = clamp(Math.round(+g('sets') || 3), 1, 12), reps = unit === 's' ? 1 : clamp(Math.round(+g('reps') || 10), 1, 100);
    const last = histOf(T0, name).slice(-1)[0];
    let load = g('load') === '' ? NaN : parseFloat(g('load'));
    if (!Number.isFinite(load) || load < 0) load = last ? Math.max(...last.sets.map((x) => +x[0] || 0)) : unit === 's' ? 30 : 0;
    const machine = OS.state.machines.some((m) => m.id === g('machine')) ? g('machine') : 'free';
    OS.update((s) => { const T = ensure(s), S = T.session; if (!S.exercises.length && /no session/i.test(S.name)) S.name = 'My session'; const xd = OS.exlib ? OS.exlib.find(name) : null; S.exercises.push({ id: uid(), name: xd ? xd.name : name, ...(xd ? { xd: xd.id } : { own: true }), machine: machine === 'free' && xd && xd.machine && s.machines.some((m) => m.id === xd.machine) ? xd.machine : machine, target: { sets, reps, load, unit }, sets: Array.from({ length: sets }, () => ({ w: load, r: '', rpe: '', done: false })) }); });
    OS.toast(`${name} added to today's session.`);
  });
  OS.act('tr-rmex', (el) => {
    const ses = OS.state.training.session, ex = ses.exercises[+el.dataset.e]; if (!ex) return;
    if (!window.confirm(`Remove ${ex.name} from this session? Its saved history and records stay.`)) return;
    if (TM.hold && TM.hold.e === +el.dataset.e) TM.hold = null;
    OS.update((s) => { s.training.session.exercises.splice(+el.dataset.e, 1); });
  });
  OS.change('tr-name', (el) => {
    const xd = OS.exlib && OS.exlib.find(el.value), f = el.form; if (!xd || !f) return;
    el.value = xd.name; f.elements.sets.value = xd.def[0]; f.elements.unit.value = xd.hold ? 's' : f.elements.unit.value === 's' ? 'lb' : f.elements.unit.value;
    if (!xd.hold) f.elements.reps.value = xd.def[1]; else f.elements.load.value = f.elements.load.value || xd.def[1];
  });
  // a set from the camera form check: fills the next set not done (adding the exercise if needed), keeps the form numbers
  function logSet(xd, vals, form, entry) {
    const out = { set: 0, pr: null };
    OS.update((s) => {
      const T = ensure(s), S = T.session;
      let ex = S.exercises.find((x) => x.xd === xd.id || (OS.exlib && OS.exlib.find(x.name) === xd));
      const unit = xd.hold ? 's' : entry.unit;
      if (!ex) { if (!S.exercises.length && /no session/i.test(S.name)) S.name = 'My session'; ex = { id: uid(), name: xd.name, xd: xd.id, machine: xd.machine && s.machines.some((m) => m.id === xd.machine) ? xd.machine : 'free', target: { sets: xd.def[0], reps: xd.hold ? 1 : xd.def[1], load: vals.w, unit }, sets: Array.from({ length: xd.def[0] }, () => ({ w: vals.w, r: '', rpe: '', done: false })) }; S.exercises.push(ex); }
      let w = +vals.w || 0;
      if (!isHold(ex) && ex.target.unit !== unit && w) w = ex.target.unit === 'kg' ? Math.round(w * 0.4536 * 2) / 2 : Math.round(w / 0.4536 * 2) / 2;
      let i = ex.sets.findIndex((y) => !y.done);
      if (i < 0) { ex.sets.push({ w, r: '', rpe: '', done: false }); i = ex.sets.length - 1; }
      const x = ex.sets[i]; x.w = w; if (!isHold(ex)) x.r = vals.r; if (form) x.form = form;
      out.pr = markDone(T, ex, x); out.set = i + 1;
      if (!form) return;   // a set counted by a motion sensor (js/liftcoach.js) has no camera form score
      T.form = T.form && typeof T.form === 'object' && !Array.isArray(T.form) ? T.form : {};
      T.form[ex.name] = (T.form[ex.name] || []).concat([entry]).slice(-30);
    }, { render: false });
    return out;
  }
  OS.trainLoad = () => muscleLoad(OS.state.training.session);
  OS.training = { ensure, histOf, recordOf, nextLoad, setScore, e1rm, logSet, formToday };


  /* ═══ MACHINES ════════════════════════════════════════════════════ */
  let selMachine = 'aps', pairing = null;
  OS.register('machines', {
    title: 'Machines', icon: 'machines',
    render(s) {
      const m = machineOf(s, selMachine);
      const counts = s.machines.reduce((a, x) => (a[x.status] = (a[x.status] || 0) + 1, a), {});
      return `${H().head('Equipment ecosystem', 'Machines', `${counts.online || 0} connected · ${counts.beta || 0} in beta · ${counts.planned || 0} planned`, `<button class="btn" data-act="pair">${icon('link', 16)} Pair a device</button>`)}
      ${pairing ? pairCard() : ''}
      <div class="fleet">${s.machines.map((x) => `<button class="mcard ${x.id === selMachine ? 'on' : ''}" data-act="msel" data-id="${x.id}">
          <span class="mcard-top"><span class="dot dot-${x.status}"></span><span class="small">${esc(OS.statusText(x.status))}</span></span>
          <b>${esc(x.name)}</b><span class="muted small">${esc(x.kind)}</span><span class="mono small">${esc(x.link)}</span></button>`).join('')}</div>
      <div class="grid g-2-1">
        <section class="card">
          <div class="card-h"><h2>${esc(m.name)} · live ${esc(m.metric.toLowerCase())}</h2>${m.status === 'planned' ? pill('warn', 'Planned') : `<span class="live"><i></i>Sample stream</span>`}</div>
          <div class="tele-wrap"><canvas id="tele" height="220" aria-label="Live telemetry chart for ${esc(m.name)}"></canvas></div>
          <div class="kv4" id="tele-kv"></div>
        </section>
        <section class="card">
          <div class="card-h"><h2>Device</h2></div>
          <dl class="dl">
            <dt>Model</dt><dd>${esc(m.kind)}</dd>
            <dt>Link</dt><dd class="mono">${esc(m.link)}</dd>
            <dt>Sensors</dt><dd>${esc(m.sensors)}</dd>
            <dt>Firmware</dt><dd class="mono">${esc(m.fw)}</dd>
            <dt>Telemetry topic</dt><dd class="mono small">mk/{facility}/${esc(m.id)}/telemetry</dd>
            <dt>Rep events</dt><dd class="mono small">mk/{facility}/${esc(m.id)}/rep</dd>
          </dl>
          ${m.id === 'arv' ? `<button class="btn ghost" data-act="go" data-to="ar">${icon('ar', 16)} Open AR-Vision</button>` : ''}
        </section>
      </div>
      <section class="card">
        <div class="card-h"><h2>Connection protocol</h2><span class="muted small">Shared electronics architecture across APS Machine and ISO Flow</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Layer</th><th>Standard</th><th>Carries</th></tr></thead><tbody>
          <tr><td>Phone ↔ machine</td><td class="mono">BLE 5.0 GATT · custom MK service</td><td>Rep events, load, ROM, session start/stop</td></tr>
          <tr><td>Third-party cardio</td><td class="mono">Bluetooth FTMS (0x1826)</td><td>Power, cadence, speed, distance</td></tr>
          <tr><td>Heart rate</td><td class="mono">BLE Heart Rate (0x180D)</td><td>HR straps and watches during sessions</td></tr>
          <tr><td>Machine ↔ cloud</td><td class="mono">MQTT over TLS 1.3 · HTTPS</td><td>Fleet telemetry, firmware OTA, maintenance</td></tr>
          <tr><td>App ↔ cloud</td><td class="mono">REST + event stream</td><td>Health graph sync, coach, facility analytics</td></tr>
        </tbody></table></div>
      </section>`;
    },
    mount(root, s) {
      const cv = root.querySelector('#tele'); if (!cv) return;
      const m = machineOf(s, selMachine), kv = root.querySelector('#tele-kv');
      const ctx = cv.getContext('2d');
      const css = getComputedStyle(document.documentElement);
      const col = (n) => css.getPropertyValue(n).trim() || '#00c8b4';
      const dpr = window.devicePixelRatio || 1;
      const size = () => { const w = cv.parentElement.clientWidth; cv.width = w * dpr; cv.height = 220 * dpr; cv.style.width = w + 'px'; cv.style.height = '220px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      size(); const ro = new ResizeObserver(size); ro.observe(cv.parentElement);
      const N = 240, A = [], B = []; let t = 0, reps = 0, peak = 0, lastPhase = 0, raf;
      const sample = () => {
        t += 1 / 30;
        if (m.status === 'planned' || m.status === 'idle') return [m.base * 0.02 * Math.random(), null];
        const cyc = (t % 3.2) / 3.2, phase = Math.sin(cyc * Math.PI * 2);
        if (lastPhase < 0 && phase >= 0) reps++; lastPhase = phase;
        const env = Math.max(0, Math.sin(cyc * Math.PI)) ** 1.4;
        const a = m.base * (0.15 + 0.85 * env) + (Math.random() - 0.5) * m.base * 0.04;
        const b = m.id === 'aps' ? a * (0.94 + 0.02 * Math.sin(t)) : null;
        return [a, b];
      };
      const draw = () => {
        const [a, b] = sample(); A.push(a); if (b != null) B.push(b); if (A.length > N) A.shift(); if (B.length > N) B.shift();
        peak = Math.max(peak * 0.999, a);
        const w = cv.clientWidth, h = 220, max = m.base * 1.15 || 1;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = col('--line'); ctx.lineWidth = 1; ctx.font = '10px "Space Mono", ui-monospace, monospace'; ctx.fillStyle = col('--muted');
        for (let i = 0; i <= 4; i++) { const y = 10 + (i * (h - 30)) / 4; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w, y); ctx.stroke(); ctx.fillText(fmt(max * (1 - i / 4), max < 5 ? 1 : 0), 2, y + 3); }
        const line = (arr, c, dash) => { ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = c; ctx.lineWidth = 2; arr.forEach((v, i) => { const x = 40 + (i * (w - 40)) / (N - 1), y = 10 + (1 - v / max) * (h - 30); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]); };
        line(A, col('--accent')); if (B.length) line(B, col('--accent-2'), [4, 3]);
        ctx.fillStyle = col('--muted'); ctx.fillText('last 8 s', w - 60, h - 6);
        if (kv && (raf % 6 === 0)) {
          const sym = B.length ? 100 - Math.abs(A[A.length - 1] - B[B.length - 1]) / Math.max(1, A[A.length - 1]) * 100 : null;
          kv.innerHTML = `<div><span>${esc(m.metric)}</span><b class="num">${fmt(a, max < 5 ? 2 : 0)} ${esc(m.unit)}</b></div><div><span>Peak</span><b class="num">${fmt(peak, max < 5 ? 2 : 0)}</b></div><div><span>Reps detected</span><b class="num">${reps}</b></div><div><span>${sym != null ? 'L/R symmetry' : 'Signal'}</span><b class="num">${sym != null ? fmt(sym, 1) + '%' : m.status === 'online' || m.status === 'beta' ? 'Good' : '—'}</b></div>`;
        }
        raf = requestAnimationFrame(draw);
      };
      for (let i = 0; i < N - 1; i++) { const [a, b] = sample(); A.push(a); if (b != null) B.push(b); peak = Math.max(peak, a); }
      reps = 0; raf = 0; draw();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    }
  });
  function pairCard() {
    if (pairing.step === 'scan') return `<section class="card pair"><div class="card-h"><h2>Scanning for Merakinetics devices…</h2><button class="icon-btn" data-act="pair-x" aria-label="Cancel">${icon('x', 16)}</button></div><div class="scanbar"><i></i></div><p class="muted small">Sample pairing flow. On the phone app this uses Bluetooth LE and asks for permission first.</p></section>`;
    return `<section class="card pair"><div class="card-h"><h2>Found ${pairing.found.length} devices</h2><button class="icon-btn" data-act="pair-x" aria-label="Close">${icon('x', 16)}</button></div>
      <ul class="found">${pairing.found.map((f, i) => `<li><div><b>${esc(f.name)}</b><span class="mono small block">${esc(f.serial)} · RSSI ${f.rssi} dBm</span></div><button class="btn sm" data-act="pair-add" data-i="${i}">Add</button></li>`).join('')}</ul></section>`;
  }
  OS.act('msel', (el) => { selMachine = el.dataset.id; OS.render(); });
  OS.act('pair', () => { pairing = { step: 'scan' }; OS.render(); setTimeout(() => { if (!pairing) return; pairing = { step: 'found', found: [{ name: 'APS Machine 2.0 #2', serial: 'MK-APS-0242', rssi: -58, base: 'aps' }, { name: 'ISO Flow #2', serial: 'MK-ISO-0117', rssi: -64, base: 'isoflow' }] }; if (OS.current === 'machines') OS.render(); }, 1800); });
  OS.act('pair-x', () => { pairing = null; OS.render(); });
  OS.act('pair-add', (el) => {
    const f = pairing.found.splice(+el.dataset.i, 1)[0];
    OS.update((s) => { const b = s.machines.find((m) => m.id === f.base); s.machines.splice(s.machines.indexOf(b) + 1, 0, { ...b, id: b.id + '-' + f.serial.slice(-4), name: f.name, status: 'online' }); s.machinesPaired = true; });
    if (!pairing.found.length) { pairing = null; OS.render(); }
    OS.toast(`${f.name} paired`);
  });

})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EXERCISE VIDEOS via the YMove Exercise API (https://ymove.app/exercise-api) ═══
   Training page: a "Video" button on every exercise and a searchable video library.
   Connection: the member's (or Merakinetics') own YMove key, kept in this browser only, or a proxy URL.
   YMove asks that production apps proxy the key server-side, so the proxy route is the one to ship.
   Video URLs are signed and expire after 48 h: they are fetched fresh on every open and never stored.
   Only exercise IDs (name → YMove id) and static thumbnails are cached. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const BASE = 'https://exercise-api.ymove.app/api/v2';
  const LS = 'myo-ymove';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
  const save = (o) => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch {} };
  const V = { cfg: load(), results: null, q: '', muscle: '', groups: null, busy: false, err: '', idMap: load().ids || {} };
  const connected = () => !!(V.cfg.key || V.cfg.proxy);

  async function api(path, params = {}) {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
    const root = V.cfg.proxy ? V.cfg.proxy.replace(/\/$/, '') : BASE;
    let r;
    try { r = await fetch(`${root}${path}${qs ? '?' + qs : ''}`, { headers: V.cfg.proxy ? {} : { 'X-API-Key': V.cfg.key } }); }
    catch (e) { throw new Error('Could not reach YMove from this viewer. If you are inside Claude, the page may block outside connections; the deployed app can reach it.'); }
    let body = null; try { body = await r.json(); } catch {}
    if (r.status === 401) throw new Error('YMove rejected the key. Check it in the connection settings.');
    if (r.status === 429) throw new Error(`YMove rate limit reached. Try again in ${Math.ceil(((body && body.retryAfterMs) || 30000) / 1000)} s.`);
    if (!r.ok) throw new Error((body && (body.error || body.message)) || `YMove error ${r.status}`);
    return body;
  }
  const list = (b) => (Array.isArray(b) ? b : (b && (b.data || b.exercises || b.items || b.results)) || []);
  // Strip Merakinetics machine names so "APS Shoulder Press" finds "Shoulder Press"
  const term = (name) => name.replace(/\b(APS|ISO Flow|MK-Pro|Merakinetics|Machine 2\.0)\b/gi, '').replace(/\s+/g, ' ').trim();

  /* ── player modal ─────────────────────────────────────────────────── */
  let modal = null;
  function close() { if (!modal) return; const v = modal.querySelector('video'); if (v) v.pause(); modal.remove(); modal = null; document.removeEventListener('keydown', onKey); }
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function shell(inner) {
    close();
    modal = document.createElement('div'); modal.className = 'yv-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-label', 'Exercise video');
    modal.innerHTML = `<div class="yv-box"><button class="icon-btn yv-x" aria-label="Close video">${icon('x', 18)}</button><div class="yv-in">${inner}</div></div>`;
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.yv-x')) close(); });
    document.body.appendChild(modal); document.addEventListener('keydown', onKey); modal.querySelector('.yv-x').focus();
  }
  function play(ex, label) {
    const vids = (ex.videos || []).filter((v) => v.videoUrl);
    const primary = vids.find((v) => v.isPrimary) || vids[0] || (ex.videoUrl ? { videoUrl: ex.videoUrl, thumbnailUrl: ex.thumbnailUrl } : null);
    const th = ex.thumbnails || {};
    shell(`<div class="yv-media">${primary ? `<video controls playsinline autoplay muted loop preload="metadata" poster="${esc(primary.thumbnailUrl || th.landscape || ex.thumbnailUrl || '')}" src="${esc(primary.videoUrl)}"></video>`
        : `<div class="yv-nov">${th.landscape || ex.thumbnailUrl ? `<img src="${esc(th.landscape || ex.thumbnailUrl)}" alt="">` : ''}<p>No video on your YMove plan for this exercise.</p></div>`}</div>
      ${vids.length > 1 ? `<div class="seg yv-angles">${vids.map((v, i) => `<button class="${v === primary ? 'on' : ''}" data-yv-src="${esc(v.videoUrl)}">${esc(v.tag || v.orientation || 'Angle ' + (i + 1))}</button>`).join('')}</div>` : ''}
      <div class="yv-meta"><div><p class="eyebrow">${esc(label ? `For: ${label}` : 'YMove exercise')}</p><h2>${esc(ex.title || 'Exercise')}</h2>
        <p class="muted small">${esc([ex.muscleGroup, ...(ex.secondaryMuscles || [])].filter(Boolean).join(' · '))}${ex.equipment ? ` · ${esc(ex.equipment)}` : ''}${ex.difficulty ? ` · ${esc(ex.difficulty)}` : ''}</p></div>
        ${(ex.instructions || []).length ? `<ol class="yv-steps">${ex.instructions.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : ex.description ? `<p>${esc(ex.description)}</p>` : ''}
        ${(ex.importantPoints || []).length ? `<ul class="ath-list">${ex.importantPoints.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <p class="fine">Video and instructions by YMove.</p></div>`);
    const vid = modal.querySelector('video');
    if (vid) vid.addEventListener('error', () => { const m = vid.closest('.yv-media'); m.innerHTML = `<div class="yv-nov"><p>The video could not play here. The link may have expired or this viewer blocks the stream.</p><a class="btn sm" href="${esc(primary.videoUrl)}" target="_blank" rel="noopener">Open video in a new tab</a></div>`; }, { once: true });
    modal.querySelectorAll('[data-yv-src]').forEach((b) => b.addEventListener('click', () => { const v = modal.querySelector('video'); if (v) { v.src = b.dataset.yvSrc; v.play().catch(() => {}); } modal.querySelectorAll('[data-yv-src]').forEach((x) => x.classList.toggle('on', x === b)); }));
  }
  function loading(label) { shell(`<div class="yv-media"><div class="yv-nov"><p>Finding a video for ${esc(label)}…</p></div></div>`); }
  function fail(msg) { shell(`<div class="yv-media"><div class="yv-nov"><p>${esc(msg)}</p></div></div>`); }

  async function openByName(name) {
    if (!connected()) { V.err = ''; OS.go('training'); setTimeout(() => { const k = document.getElementById('yv-key'); if (k) { k.scrollIntoView({ block: 'center' }); k.focus(); } }, 60); OS.toast('Connect YMove first to stream exercise videos.'); return; }
    loading(name);
    try {
      let id = V.idMap[name];
      if (!id) {
        const res = list(await api('/exercises', { search: term(name), hasVideo: true, pageSize: 5 }));
        if (!res.length) { fail(`YMove has no video match for "${term(name)}". Try the library search.`); return; }
        id = res[0].id; V.idMap[name] = id; V.cfg.ids = V.idMap; save(V.cfg);
      }
      const ex = await api(`/exercises/${encodeURIComponent(id)}`);
      play(ex && (ex.data || ex), name);
    } catch (e) { fail(e.message); }
  }

  /* ── Training page card ───────────────────────────────────────────── */
  function card() {
    if (!connected()) return `<section class="card yv-card"><div class="card-h"><h2>Exercise video library</h2><span class="chip">YMove</span></div>
      <p class="small">Stream a coaching video for every exercise: 2,000+ demos with steps, muscles and equipment from the YMove Exercise API.</p>
      <form class="bench yv-conn" data-submit="yv-connect">
        <label class="field" for="yv-key"><span>YMove API key <em>starts with ym_</em></span><input id="yv-key" name="key" type="password" autocomplete="off" spellcheck="false" placeholder="ym_…"></label>
        <label class="field" for="yv-proxy"><span>or proxy URL <em>Merakinetics backend</em></span><input id="yv-proxy" name="proxy" type="url" placeholder="https://api.merakinetics…/ymove"></label>
        <button class="btn sm">Connect</button></form>
      <p class="fine">Get a key (7-day trial) at <a href="https://ymove.app/exercise-api" target="_blank" rel="noopener">ymove.app/exercise-api</a>. A key stays in this browser only and is never synced. For the app you ship, put the key behind a proxy, as YMove requires; then only the proxy URL goes here.</p></section>`;
    const g = V.groups || [];
    const rows = (V.results || []).map((x) => { const t = (x.thumbnails && (x.thumbnails.square || x.thumbnails.default)) || x.thumbnailUrl; return `<button class="yv-item" data-act="yv-open" data-id="${esc(x.id)}" data-title="${esc(x.title || '')}">${t ? `<img src="${esc(t)}" alt="" loading="lazy">` : '<span class="yv-ph"></span>'}<span><b>${esc(x.title || '')}</b><em>${esc([x.muscleGroup, x.equipment].filter(Boolean).join(' · '))}</em></span>${x.hasVideo === false ? '' : `<i>${icon('play', 12)}</i>`}</button>`; }).join('');
    return `<section class="card yv-card"><div class="card-h"><h2>Exercise video library</h2><span class="chip">YMove · ${V.cfg.proxy ? 'proxy' : 'key on this device'}</span></div>
      <form class="yv-search" data-submit="yv-search"><input name="q" value="${esc(V.q)}" placeholder="Search exercises, e.g. Romanian deadlift" aria-label="Search exercise videos">
        <select name="muscle" aria-label="Muscle group"><option value="">All muscles</option>${g.map((m) => { const n = m.name || m.value || m.muscleGroup || m; return `<option ${n === V.muscle ? 'selected' : ''}>${esc(n)}</option>`; }).join('')}</select>
        <button class="btn sm" ${V.busy ? 'disabled' : ''}>${V.busy ? 'Searching…' : 'Search'}</button></form>
      ${V.err ? `<p class="small" style="color:var(--bad)">${esc(V.err)}</p>` : ''}
      ${V.results ? (rows ? `<div class="yv-list">${rows}</div>` : '<p class="muted small">No matches.</p>') : '<p class="muted small">Tap <b>Video</b> on any exercise in today\'s session, or search the library.</p>'}
      <div class="row yv-foot"><span class="fine">Videos stream fresh from YMove each time; links are never stored.</span><button class="link small" data-act="yv-disconnect">Disconnect</button></div></section>`;
  }
  const videoBtn = (name) => `<button class="btn ghost sm" data-act="yv-ex" data-name="${esc(name)}">${icon('play', 14)} Video</button>`;

  /* ── actions ─────────────────────────────────────────────────────── */
  async function groups() { try { const b = await api('/exercises/muscle-groups'); V.groups = list(b).length ? list(b) : Array.isArray(b && b.muscleGroups) ? b.muscleGroups : []; } catch { V.groups = []; } if (OS.current === 'training') OS.render(); }
  OS.act('yv-connect', async (f) => {
    const key = (f.key.value || '').trim(), proxy = (f.proxy.value || '').trim();
    if (!key && !proxy) { OS.toast('Paste a YMove key or a proxy URL.'); return; }
    if (proxy && !/^https:\/\//.test(proxy)) { OS.toast('The proxy URL must start with https://'); return; }
    V.cfg = { key: proxy ? '' : key, proxy, ids: {} }; V.idMap = {};
    try { await api('/exercises', { pageSize: 1 }); save(V.cfg); V.err = ''; OS.toast('YMove connected'); groups(); }
    catch (e) { V.cfg = {}; OS.toast(e.message); }
    OS.render();
  });
  OS.act('yv-disconnect', () => { V.cfg = {}; V.idMap = {}; V.results = null; V.groups = null; try { localStorage.removeItem(LS); } catch {} OS.render(); OS.toast('YMove disconnected; the key was removed from this browser.'); });
  OS.act('yv-search', async (f) => {
    V.q = f.q.value.trim().slice(0, 80); V.muscle = f.muscle.value; V.busy = true; V.err = ''; OS.render();
    try { V.results = list(await api('/exercises', { search: V.q, muscleGroup: V.muscle, pageSize: 24 })); }
    catch (e) { V.err = e.message; }
    V.busy = false; OS.render();
  });
  OS.act('yv-open', async (el) => { loading(el.dataset.title || 'this exercise'); try { const ex = await api(`/exercises/${encodeURIComponent(el.dataset.id)}`); play(ex && (ex.data || ex)); } catch (e) { fail(e.message); } });
  OS.act('yv-ex', (el) => openByName(el.dataset.name));
  if (connected()) groups();

  OS.Videos = { card, videoBtn, openByName, connected, term };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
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
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EXERCISE DIRECTORY: every exercise Myo knows, how to do it, and how the camera checks it ═══
   Each entry has the muscles it trains (for the 3D body on Training), its equipment, a default prescription, three
   coaching points, and the movement pattern the camera form check (AR-Vision) uses for it, with any limits that
   differ from the pattern's (a goblet squat may stay more upright than a back squat, a deadlift starts from the floor).
   A few movements are measured in Motion Lab instead (jumps, overhead and single-leg squats).
   Recommendations come from the member's own record: the drill for the fault their last form checks found most,
   the movement patterns they have not trained for two weeks, and their goals. They pause while recovering from surgery
   until the member records their surgical team's go-ahead. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, fmtDate } = OS;

  const CATS = [['squat', 'Squat and legs'], ['hinge', 'Hinge'], ['single', 'Lunge and single-leg'], ['push', 'Push'], ['shoulders', 'Shoulders'], ['pull', 'Pull'], ['arms', 'Arms'], ['glutes', 'Glutes'], ['core', 'Core'], ['power', 'Jumps and power'], ['mobility', 'Mobility']];
  const EQ = { barbell: 'Barbell', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell', cable: 'Cable', machine: 'Machine', band: 'Band', bodyweight: 'Bodyweight', bar: 'Pull-up bar', box: 'Box or bench' };

  // [id, name, category, equipment, muscles, [sets, reps or seconds], pattern or {motion}, cues, extras]
  const RAW = [
    // squat and legs
    ['back-squat', 'Back squat', 'squat', 'barbell', { quads: 1, glutes: 0.8, adductors: 0.6, back: 0.4, core: 0.4 }, [3, 5], 'squat', ['Brace the trunk before each rep, as if about to be pushed.', 'Sit down between the heels with the knees following the toes.', 'Drive up with the chest and hips rising together.']],
    ['front-squat', 'Front squat', 'squat', 'barbell', { quads: 1, glutes: 0.6, core: 0.7, upperback: 0.4 }, [3, 5], 'squat', ['Elbows high so the bar rests on the shoulders, not the hands.', 'Stay tall: the torso is more upright than in a back squat.', 'Knees travel forward over the toes.'], { x: { torso: 38 } }],
    ['goblet-squat', 'Goblet squat', 'squat', 'dumbbell', { quads: 1, glutes: 0.6, core: 0.5, adductors: 0.4 }, [3, 10], 'squat', ['Hold the weight against the chest with the elbows pointing down.', 'Let the elbows slide inside the knees at the bottom.', 'Keep the chest tall the whole way.'], { x: { torso: 42 } }],
    ['box-squat', 'Box squat', 'squat', 'box', { quads: 0.8, glutes: 0.9, hamstrings: 0.4, adductors: 0.4 }, [3, 6], 'squat', ['Sit back to touch the box with control, no plopping.', 'Pause briefly, stay braced.', 'Drive the chest and hips up together off the box.']],
    ['rack-squat', 'Rack Squat', 'squat', 'barbell', { quads: 1, adductors: 0.6, core: 0.5, calves: 0.3, glutes: 0.7 }, [3, 6], 'squat', ['Set the safeties just below your bottom position.', 'Brace, sit down between the heels, knees over the toes.', 'Stand all the way up and reset the breath each rep.'], { machine: 'rack', alias: ['squat'] }],
    ['band-squat', 'Banded squat', 'squat', 'band', { quads: 0.8, glutes: 0.9, adductors: 0.3 }, [2, 12], 'squat', ['Loop a mini band just above the knees.', 'Push the knees out against the band the whole rep.', 'Squat only as deep as the knees stay over the toes.']],
    ['bodyweight-squat', 'Bodyweight squat', 'squat', 'bodyweight', { quads: 0.8, glutes: 0.6, core: 0.3 }, [3, 15], 'squat', ['Feet shoulder-width, toes turned out a little.', 'Arms forward for balance as you sit down.', 'Heels stay on the floor.'], { alias: ['air squat'] }],
    ['wall-sit', 'Wall sit', 'squat', 'bodyweight', { quads: 1, glutes: 0.4 }, [3, 30], 'wallsit', ['Back flat on the wall, feet a stride away from it.', 'Slide down until the thighs are level with the floor.', 'Breathe steadily; stop if the knees hurt.'], { hold: true }],
    ['leg-press', 'Leg press', 'squat', 'machine', { quads: 1, glutes: 0.6, adductors: 0.4 }, [3, 10], null, ['Feet hip-width in the middle of the platform.', 'Lower until the knees are near 90° without the low back lifting off the pad.', 'Do not lock the knees hard at the top.']],
    ['calf-raise', 'Calf raise', 'squat', 'bodyweight', { calves: 1 }, [3, 15], null, ['Rise as high as you can onto the balls of the feet.', 'Pause one second at the top.', 'Lower slowly to a full stretch.']],
    ['overhead-squat', 'Overhead squat', 'squat', 'bodyweight', { quads: 0.8, delts: 0.5, core: 0.6, upperback: 0.4 }, [2, 5], { motion: 'ohs' }, ['Arms straight overhead, biceps by the ears.', 'Squat slowly, keeping the arms in line with the body.', 'Knees track over the toes.']],
    // hinge
    ['deadlift', 'Deadlift', 'hinge', 'barbell', { hamstrings: 0.9, glutes: 1, back: 0.8, upperback: 0.5, forearms: 0.5, quads: 0.4 }, [3, 5], 'hinge', ['Bar over the middle of the foot, shins touch the bar.', 'Push the floor away and keep the bar against the legs.', 'Stand tall at the top without leaning back.'], { x: { start: 'lo' } }],
    ['trap-bar-deadlift', 'Trap bar deadlift', 'hinge', 'barbell', { quads: 0.7, glutes: 0.9, hamstrings: 0.6, back: 0.6, forearms: 0.5 }, [3, 5], 'hinge', ['Stand in the centre of the bar, handles beside the ankles.', 'Chest up, hips a little lower than a straight-bar deadlift.', 'Drive through the whole foot to stand tall.'], { x: { start: 'lo', noPath: true } }],
    ['romanian-deadlift', 'Romanian deadlift', 'hinge', 'barbell', { hamstrings: 1, glutes: 0.8, back: 0.6, forearms: 0.4 }, [3, 8], 'hinge', ['Soft knees, then push the hips back.', 'Slide the bar down the thighs, back flat.', 'Stop when the hamstrings are stretched; squeeze the glutes to stand.'], { x: { kneeMin: 125 }, alias: ['rdl'] }],
    ['dumbbell-rdl', 'Dumbbell Romanian deadlift', 'hinge', 'dumbbell', { hamstrings: 1, glutes: 0.8, back: 0.5, forearms: 0.4 }, [3, 10], 'hinge', ['Dumbbells in front of the thighs.', 'Hips back, the weights stay close to the legs.', 'Back flat; lower until the hamstrings stretch.'], { x: { kneeMin: 125 } }],
    ['good-morning', 'Good morning', 'hinge', 'barbell', { hamstrings: 1, back: 0.8, glutes: 0.6 }, [3, 8], 'hinge', ['Bar on the upper back, soft knees.', 'Push the hips back until the torso is near level.', 'Light weight; the back stays flat throughout.'], { x: { kneeMin: 130, noPath: true } }],
    ['hinge-drill', 'Hip hinge drill (dowel)', 'hinge', 'bodyweight', { hamstrings: 0.6, glutes: 0.5, back: 0.3 }, [2, 10], 'hinge', ['Hold a broomstick on your back: it touches the head, upper back and tailbone.', 'Push the hips back without losing any of the three contacts.', 'Stand up by squeezing the glutes.'], { x: { kneeMin: 130, noPath: true }, alias: ['dowel hinge'] }],
    ['kettlebell-swing', 'Kettlebell swing', 'hinge', 'kettlebell', { glutes: 1, hamstrings: 0.8, back: 0.5, core: 0.5, forearms: 0.4 }, [3, 15], 'hinge', ['Hike the bell back between the legs, hips back.', 'Snap the hips forward; the arms just guide the bell.', 'Stand tall and brace at the top, chest height at most.'], { x: { tempo: false, noPath: true, kneeMin: 110 } }],
    ['single-leg-rdl', 'Single-leg Romanian deadlift', 'hinge', 'dumbbell', { hamstrings: 0.9, glutes: 0.9, core: 0.5 }, [3, 8], null, ['Hinge on one leg, the free leg reaching straight back.', 'Hips stay square to the floor.', 'Use a wall for balance at first.']],
    // lunge and single-leg
    ['split-squat', 'Split squat', 'single', 'bodyweight', { quads: 1, glutes: 0.7, adductors: 0.4 }, [3, 10], 'lunge', ['Long stance, both feet pointing forward.', 'Drop the back knee straight down.', 'Push through the front foot to rise.']],
    ['bulgarian-split-squat', 'Bulgarian split squat', 'single', 'dumbbell', { quads: 1, glutes: 0.8, adductors: 0.4 }, [3, 8], 'lunge', ['Back foot on a bench, front foot a long stride ahead.', 'Lower until the front thigh is near level.', 'A slight forward lean is fine.'], { x: { torso: 35 } }],
    ['reverse-lunge', 'Reverse lunge', 'single', 'dumbbell', { quads: 0.9, glutes: 0.8, adductors: 0.3 }, [3, 10], 'lunge', ['Step back into the lunge.', 'Both knees near 90° at the bottom.', 'Drive through the front heel to step back up.']],
    ['walking-lunge', 'Walking lunge', 'single', 'dumbbell', { quads: 0.9, glutes: 0.8, core: 0.3 }, [3, 12], 'lunge', ['Take long, controlled steps.', 'Back knee drops near the floor each step.', 'Walk across the camera view to check form.']],
    ['step-up', 'Step-up', 'single', 'box', { quads: 0.9, glutes: 0.8 }, [3, 10], null, ['Whole foot on a knee-height box.', 'Push through the top leg; do not spring off the floor leg.', 'Lower slowly.']],
    ['single-leg-squat', 'Single-leg squat', 'single', 'bodyweight', { quads: 0.9, glutes: 0.8, core: 0.4 }, [3, 5], { motion: 'sls' }, ['Squat on one leg to a box or about 60° of knee bend.', 'Knee stays over the middle of the foot.', 'Hips stay level.']],
    ['lateral-lunge', 'Lateral lunge', 'single', 'bodyweight', { adductors: 1, quads: 0.7, glutes: 0.6 }, [3, 8], null, ['Step wide to the side and sit into that hip.', 'Other leg stays straight, both feet flat.', 'Push back to the middle.']],
    // push
    ['push-up', 'Push-up', 'push', 'bodyweight', { chest: 1, triceps: 0.7, delts: 0.5, core: 0.5 }, [3, 12], 'pushup', ['Hands just wider than the shoulders.', 'Body in one straight line from head to heels.', 'Chest to a fist from the floor, then press to straight arms.'], { alias: ['press-up'] }],
    ['incline-push-up', 'Incline push-up', 'push', 'box', { chest: 0.9, triceps: 0.6, delts: 0.5, core: 0.4 }, [3, 12], 'pushup', ['Hands on a bench or counter.', 'Body straight from head to heels.', 'Lower the chest to the edge.']],
    ['knee-push-up', 'Knee push-up', 'push', 'bodyweight', { chest: 0.9, triceps: 0.6, delts: 0.4 }, [3, 12], 'pushup', ['Knees on the floor, body straight from knees to head.', 'Lower the chest between the hands.', 'Press to straight arms.'], { x: { knees: true } }],
    ['bench-press', 'Bench press', 'push', 'barbell', { chest: 1, triceps: 0.7, delts: 0.6 }, [3, 5], 'bench', ['Shoulder blades pinched, feet planted.', 'Lower the bar to the lower chest with forearms vertical.', 'Press up and slightly back toward the face.']],
    ['dumbbell-bench-press', 'Dumbbell bench press', 'push', 'dumbbell', { chest: 1, triceps: 0.6, delts: 0.6 }, [3, 10], 'bench', ['Wrists stacked over the elbows.', 'Lower until the dumbbells are beside the chest.', 'Press up together.']],
    ['incline-dumbbell-press', 'Incline Dumbbell Press', 'push', 'dumbbell', { chest: 1, delts: 0.6, triceps: 0.5 }, [4, 10], 'bench', ['Bench at 30 to 45 degrees.', 'Lower to the upper chest, elbows a little below the shoulders.', 'Press up without clanking the weights.'], { machine: 'hangers' }],
    ['dips', 'Dips', 'push', 'bodyweight', { chest: 0.8, triceps: 1, delts: 0.6 }, [3, 8], null, ['Shoulders down, away from the ears.', 'Lower until the upper arms are level with the floor.', 'Stop short if the front of the shoulder pinches.']],
    ['iso-flow-cable-fly', 'ISO Flow Cable Fly', 'push', 'cable', { chest: 0.9, delts: 0.3, biceps: 0.2 }, [3, 12], null, ['Slight bend in the elbows, fixed through the rep.', 'Hug a wide tree: the hands meet in front of the chest.', 'Open slowly to a stretch.'], { machine: 'isoflow' }],
    // shoulders
    ['aps-shoulder-press', 'APS Shoulder Press', 'shoulders', 'machine', { delts: 1, triceps: 0.7, chest: 0.3, core: 0.3 }, [4, 8], 'press', ['Set the seat so the handles start at chin height.', 'Shoulder blades down before you press.', 'Lock out both arms evenly.'], { machine: 'aps', alias: ['shoulder press', 'press'] }],
    ['dumbbell-shoulder-press', 'Dumbbell shoulder press', 'shoulders', 'dumbbell', { delts: 1, triceps: 0.6, core: 0.3 }, [3, 10], 'press', ['Dumbbells at shoulder height, palms forward.', 'Press straight up until the arms are straight.', 'Ribs down; no leaning back.']],
    ['overhead-press', 'Overhead press', 'shoulders', 'barbell', { delts: 1, triceps: 0.7, core: 0.5, upperback: 0.3 }, [3, 5], 'press', ['Bar on the front of the shoulders, grip just outside them.', 'Head back a little to let the bar pass, then through under it.', 'Squeeze glutes; finish with the bar over the mid-foot.'], { alias: ['military press', 'ohp'] }],
    ['lateral-raise', 'Lateral raise', 'shoulders', 'dumbbell', { delts: 1, upperback: 0.2 }, [3, 12], 'raise', ['Slight bend in the elbows.', 'Raise out to the side to shoulder height.', 'Lower slowly; no swinging.']],
    ['band-pull-apart', 'Band pull-apart', 'shoulders', 'band', { upperback: 1, rotator: 0.7, delts: 0.4 }, [3, 15], null, ['Arms straight in front at shoulder height.', 'Pull the band apart until it touches the chest.', 'Shoulders stay down.']],
    ['face-pull', 'Face pull', 'shoulders', 'cable', { upperback: 0.9, rotator: 0.9, delts: 0.6 }, [3, 15], null, ['Rope at face height.', 'Pull toward the forehead, hands finishing beside the ears.', 'Pause and squeeze the shoulder blades.']],
    // pull
    ['pull-up', 'Pull-up', 'pull', 'bar', { lats: 1, biceps: 0.6, upperback: 0.6, forearms: 0.5, core: 0.3 }, [3, 6], 'pull', ['Start from a full hang, palms away.', 'Pull the elbows down to the ribs.', 'Chin over the bar, then lower with control.'], { x: { kip: true } }],
    ['chin-up', 'Chin-up', 'pull', 'bar', { lats: 0.9, biceps: 0.9, upperback: 0.5, forearms: 0.5 }, [3, 6], 'pull', ['Palms facing you, shoulder-width.', 'Lead with the chest.', 'Chin over the bar, legs quiet.'], { x: { kip: true } }],
    ['assisted-pull-up', 'Assisted pull-up', 'pull', 'band', { lats: 0.9, biceps: 0.5, upperback: 0.5 }, [3, 8], 'pull', ['Loop a band over the bar under one knee or both feet.', 'Full hang to chin over the bar.', 'Use a lighter band as you get stronger.']],
    ['lat-pulldown', 'Lat pulldown', 'pull', 'cable', { lats: 1, biceps: 0.5, upperback: 0.5 }, [3, 10], 'pull', ['Thighs locked under the pad.', 'Pull the bar to the top of the chest, elbows down and back.', 'Let the arms straighten fully overhead.'], { x: { top: 'chest' } }],
    ['barbell-row', 'Barbell row', 'pull', 'barbell', { lats: 0.9, upperback: 1, back: 0.6, biceps: 0.5, forearms: 0.4 }, [3, 8], 'row', ['Hinge to about 45°, back flat.', 'Pull the bar to the lower ribs.', 'Lower under control; the torso stays still.'], { x: { torsoMin: 35 } }],
    ['dumbbell-row', 'One-arm dumbbell row', 'pull', 'dumbbell', { lats: 1, upperback: 0.8, biceps: 0.5 }, [3, 10], 'row', ['One hand and knee on a bench, back flat.', 'Pull the dumbbell toward the hip.', 'Full stretch at the bottom.'], { x: { swing: 10 } }],
    ['seated-cable-row', 'Seated cable row', 'pull', 'cable', { lats: 0.9, upperback: 1, biceps: 0.5 }, [3, 12], 'row', ['Sit tall, knees soft.', 'Pull the handle to the stomach, elbows close.', 'Reach forward slowly without rounding.'], { x: { swing: 15 } }],
    ['chest-supported-row', 'Chest-supported row', 'pull', 'dumbbell', { upperback: 1, lats: 0.8, biceps: 0.4 }, [3, 10], 'row', ['Chest on an incline bench.', 'Row the dumbbells up and back.', 'Squeeze the shoulder blades for a second.'], { x: { swing: 8 } }],
    ['inverted-row', 'Inverted row', 'pull', 'bodyweight', { upperback: 1, lats: 0.7, biceps: 0.5, core: 0.4 }, [3, 10], null, ['Hang under a bar or rings, body straight.', 'Pull the chest to the bar.', 'Lower to straight arms.']],
    // arms
    ['biceps-curl', 'Dumbbell biceps curl', 'arms', 'dumbbell', { biceps: 1, forearms: 0.5 }, [3, 12], 'curl', ['Elbows pinned to the sides.', 'Curl all the way up, palms up.', 'Lower slowly to straight arms.'], { alias: ['curl'] }],
    ['hammer-curl', 'Hammer curl', 'arms', 'dumbbell', { biceps: 0.8, forearms: 0.9 }, [3, 12], 'curl', ['Palms facing each other.', 'Elbows stay at the sides.', 'Full range, no swing.']],
    ['barbell-curl', 'Barbell curl', 'arms', 'barbell', { biceps: 1, forearms: 0.5 }, [3, 10], 'curl', ['Shoulder-width grip.', 'Stand still; only the forearms move.', 'Lower all the way.']],
    ['rope-triceps-extension', 'Rope Triceps Extension', 'arms', 'cable', { triceps: 1, forearms: 0.3 }, [3, 12], 'triceps', ['Elbows tucked at the sides.', 'Push the rope down and spread the ends at the bottom.', 'Let the forearms come up slowly.'], { machine: 'isoflow', alias: ['rope pushdown'] }],
    ['triceps-pushdown', 'Triceps pushdown', 'arms', 'cable', { triceps: 1 }, [3, 12], 'triceps', ['Upper arms still at the sides.', 'Straighten the arms fully.', 'Control the way up.']],
    ['overhead-triceps-extension', 'Overhead triceps extension', 'arms', 'dumbbell', { triceps: 1, core: 0.2 }, [3, 12], null, ['Hold one dumbbell overhead with both hands.', 'Lower it behind the head, elbows pointing up.', 'Straighten the arms fully.']],
    // glutes
    ['hip-thrust', 'Hip thrust', 'glutes', 'barbell', { glutes: 1, hamstrings: 0.5, quads: 0.3 }, [3, 10], 'bridge', ['Upper back on a bench, bar over the hips with a pad.', 'Drive the hips up until shoulders, hips and knees line up.', 'Shins vertical at the top; chin tucked.']],
    ['glute-bridge', 'Glute bridge', 'glutes', 'bodyweight', { glutes: 1, hamstrings: 0.5 }, [3, 15], 'bridge', ['Lie on your back, feet flat, knees bent.', 'Press through the heels to lift the hips.', 'Squeeze for a second at the top; ribs down.']],
    ['single-leg-glute-bridge', 'Single-leg glute bridge', 'glutes', 'bodyweight', { glutes: 1, hamstrings: 0.6, core: 0.3 }, [3, 10], 'bridge', ['One foot on the floor, the other knee pulled in.', 'Lift the hips level.', 'Both sides the same number of reps.']],
    // core
    ['plank', 'Plank', 'core', 'bodyweight', { core: 1, obliques: 0.5, delts: 0.3 }, [3, 30], 'plank', ['Elbows under the shoulders.', 'One straight line from head to heels.', 'Squeeze the glutes and breathe.'], { hold: true }],
    ['side-plank', 'Side plank', 'core', 'bodyweight', { obliques: 1, core: 0.6, glutes: 0.4 }, [3, 25], null, ['Elbow under the shoulder, feet stacked.', 'Lift the hips into a straight line.', 'Hold both sides.'], { hold: true }],
    ['dead-bug', 'Dead bug', 'core', 'bodyweight', { core: 1, obliques: 0.4 }, [3, 10], null, ['On your back, arms up, knees over hips.', 'Lower the opposite arm and leg slowly.', 'Low back stays pressed to the floor.']],
    ['pallof-press', 'Pallof press', 'core', 'cable', { obliques: 1, core: 0.8 }, [3, 10], null, ['Stand side-on to the cable, handle at the chest.', 'Press straight out and resist the twist.', 'Hold 2 seconds, then bring it back.']],
    ['iso-flow-rotational-press', 'ISO Flow Rotational Press', 'core', 'cable', { core: 1, obliques: 0.9, chest: 0.4, delts: 0.4 }, [3, 10], null, ['Stand side-on, feet wide.', 'Rotate through the hips and press the handle across.', 'Return slowly against the resistance.'], { machine: 'isoflow' }],
    ['hanging-knee-raise', 'Hanging knee raise', 'core', 'bar', { core: 1, forearms: 0.5 }, [3, 10], null, ['Hang still from the bar.', 'Curl the knees up toward the chest.', 'Lower without swinging.']],
    ['farmer-carry', 'Farmer carry', 'core', 'dumbbell', { forearms: 1, upperback: 0.6, core: 0.6 }, [3, 30], null, ['Heavy weight in each hand.', 'Walk tall with short, quick steps.', 'Shoulders down and back.'], { hold: true }],
    // jumps and power
    ['countermovement-jump', 'Countermovement jump', 'power', 'bodyweight', { quads: 0.8, glutes: 0.8, calves: 0.6 }, [3, 3], { motion: 'cmj' }, ['Dip quickly and jump straight up.', 'Swing the arms.', 'Land softly on the balls of the feet.'], { alias: ['vertical jump'] }],
    ['drop-jump', 'Drop jump', 'power', 'box', { calves: 0.9, quads: 0.7, glutes: 0.5 }, [3, 3], { motion: 'drop' }, ['Step off a low box, do not jump off it.', 'Touch down and rebound as fast as you can.', 'Land stiff and quiet.']],
    ['box-jump', 'Box jump', 'power', 'box', { quads: 0.8, glutes: 0.8, calves: 0.5 }, [3, 5], null, ['Jump up onto the box and land softly.', 'Stand up fully on top.', 'Step down; do not jump down.']],
    // mobility
    ['ankle-rock', 'Ankle rock', 'mobility', 'bodyweight', { calves: 0.6, tibialis: 0.5 }, [2, 10], null, ['Half-kneel, front foot flat.', 'Push the knee forward over the toes, heel down.', 'Hold a breath at the end, then back.']],
    ['hip-flexor-stretch', 'Hip flexor stretch', 'mobility', 'bodyweight', { core: 0.3, quads: 0.4 }, [2, 30], null, ['Half-kneel, squeeze the glute of the back leg.', 'Shift forward until the front of the hip stretches.', 'Keep the ribs down.'], { hold: true }],
    ['thoracic-rotation', 'Open book rotation', 'mobility', 'bodyweight', { upperback: 0.5, obliques: 0.4 }, [2, 8], null, ['Lie on your side, knees bent and stacked.', 'Open the top arm across to the other side.', 'Follow the hand with your eyes.']]
  ];
  // a fault on an exercise → the drill that fixes it, where it differs from the pattern's default
  const FIX = {
    'back-squat': { lean: 'goblet-squat', valgus: 'band-squat' }, 'front-squat': { lean: 'goblet-squat' }, 'goblet-squat': { depth: 'box-squat', lean: 'box-squat' }, 'rack-squat': { valgus: 'band-squat' },
    'deadlift': { lockout: 'hip-thrust', hipsfirst: 'trap-bar-deadlift' }, 'romanian-deadlift': { knees: 'hinge-drill' },
    'push-up': { depth: 'incline-push-up' }, 'incline-push-up': { depth: 'knee-push-up' },
    'pull-up': { top: 'assisted-pull-up' }, 'chin-up': { top: 'assisted-pull-up' }, 'lat-pulldown': { top: 'chest-supported-row' },
    'barbell-row': { swing: 'chest-supported-row' }, 'seated-cable-row': { swing: 'chest-supported-row' }
  };

  const LIB = RAW.map(([id, name, cat, eq, mus, def, pat, cues, ex = {}]) => ({ id, name, cat, eq, mus, def, pat: typeof pat === 'string' ? pat : null, motion: pat && pat.motion ? pat.motion : null, cues, hold: !!ex.hold, x: ex.x || {}, machine: ex.machine || null, alias: ex.alias || [], fix: FIX[id] || {} }));
  const BY = Object.fromEntries(LIB.map((e) => [e.id, e]));
  const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const BYNAME = {}; LIB.forEach((e) => { BYNAME[norm(e.name)] = e; e.alias.forEach((a) => { if (!BYNAME[norm(a)]) BYNAME[norm(a)] = e; }); });
  // an exercise from its id, its name or a common alias
  const find = (q) => (q ? BY[q] || BYNAME[norm(q)] || null : null);
  const checkable = (e) => !!(e && e.pat && OS.formRules && OS.formRules.PATTERNS[e.pat]);
  const patternOf = (e) => (checkable(e) ? OS.formRules.PATTERNS[e.pat] : null);
  // the drill for a fault: the exercise's own choice, else the pattern's
  function fixFor(e, fault) {
    if (!e) return null;
    const id = e.fix[fault] || (e.pat && OS.formRules ? (OS.formRules.describe(e.pat, fault) || {}).fix : null);
    return id && BY[id] && id !== e.id ? BY[id] : null;
  }
  const faultName = (e, id) => (e && e.pat && OS.formRules ? OS.formRules.describe(e.pat, id).name : id);
  const MUSC = (e) => Object.entries(e.mus).sort((a, b) => b[1] - a[1]).map(([k]) => (OS.anatomy && OS.anatomy.MUSCLE_NAMES[k]) || k);

  /* ── saved form checks: numbers only (reps, scores, tempo, faults), never images or keypoints ── */
  const formLog = (s) => (s.training && s.training.form && typeof s.training.form === 'object' ? s.training.form : {});
  const formOf = (s, name) => { const L = formLog(s)[name]; return L && L.length ? L[L.length - 1] : null; };
  const daysAgo = (d) => Math.round((new Date(dayKey() + 'T12:00:00') - new Date(d + 'T12:00:00')) / 864e5);

  /* ── recommendations from the member's record ── */
  function trainedRecently(s, days) {
    const T = s.training || {}, out = {};
    Object.entries(T.hist || {}).forEach(([n, H]) => { const e = find(n); if (!e || !H || !H.length) return; const last = H[H.length - 1].d; if (last && daysAgo(last) <= days) out[e.cat] = true; });
    (T.session && T.session.exercises || []).forEach((x) => { const e = find(x.name); if (e && x.sets.some((y) => y.done)) out[e.cat] = true; });
    return out;
  }
  function recommend(s) {
    const R = OS.procedure ? OS.procedure.recovery(s) : null;
    if (R && R.phase === 'recovering') return { paused: true, rec: R, list: [] };
    const cand = [], seen = new Set(), add = (e, kind, why) => { if (!e || seen.has(e.id)) return; seen.add(e.id); cand.push({ e, kind, why }); };
    // 1. form: the drill for the fault found most in the last 30 days
    const issues = [];
    Object.entries(formLog(s)).forEach(([n, L]) => {
      const e = find(n), recent = (L || []).filter((x) => x && x.d && daysAgo(x.d) <= 30); if (!e || !recent.length) return;
      const reps = recent.reduce((a, x) => a + (x.reps || 0), 0), cnt = {};
      recent.forEach((x) => Object.entries(x.faults || {}).forEach(([k, v]) => { if (k !== 'tempo') cnt[k] = (cnt[k] || 0) + v; }));
      Object.entries(cnt).forEach(([k, v]) => issues.push({ e, k, v, share: reps ? v / reps : 1, reps }));
    });
    issues.sort((a, b) => b.share - a.share || b.v - a.v).forEach((i) => { const d = fixFor(i.e, i.k); if (d && i.share >= 0.25) add(d, 'fix', `${faultName(i.e, i.k)} showed on ${i.reps ? `${i.v} of ${i.reps} reps` : `${i.v} s`} of your ${i.e.name.toLowerCase()} form checks this month.`); });
    // 2. balance: main movement patterns with nothing logged in 14 days
    const done = trainedRecently(s, 14), STAPLE = { squat: 'goblet-squat', hinge: 'romanian-deadlift', single: 'split-squat', push: 'push-up', pull: 'dumbbell-row', core: 'plank' };
    const any = Object.keys(done).length;
    if (any) Object.entries(STAPLE).forEach(([c, id]) => { if (!done[c]) add(BY[id], 'balance', `No ${CATS.find((x) => x[0] === c)[1].toLowerCase()} work logged in the last 14 days.`); });
    // 3. goals from Optimize
    const goals = (s.optimize && s.optimize.goals) || [];
    const G = { strength: ['back-squat', 'deadlift', 'bench-press', 'overhead-press', 'pull-up'], muscle: ['bulgarian-split-squat', 'incline-dumbbell-press', 'dumbbell-row', 'romanian-deadlift', 'lateral-raise'], fatloss: ['goblet-squat', 'kettlebell-swing', 'push-up', 'reverse-lunge'], longevity: ['trap-bar-deadlift', 'farmer-carry', 'split-squat', 'push-up'], endurance: ['walking-lunge', 'step-up', 'plank'], brain: ['split-squat', 'farmer-carry'], cardio: ['kettlebell-swing', 'walking-lunge'] };
    const GN = { strength: 'Get stronger', muscle: 'Build muscle', fatloss: 'Lose body fat', longevity: 'Healthspan and longevity', endurance: 'Build endurance', brain: 'Brain health', cardio: 'Heart and metabolic health' };
    goals.forEach((g) => (G[g] || []).slice(0, 3).forEach((id) => add(BY[id], 'goal', `For your goal: ${GN[g]}.`)));
    if (!cand.length && !any) ['goblet-squat', 'push-up', 'dumbbell-row', 'romanian-deadlift'].forEach((id) => add(BY[id], 'start', 'A good first set of movements, each with a camera form check.'));
    // up to two of each kind first, so one kind never crowds out the others, then fill to six
    const list = [], per = {};
    cand.forEach((c) => { if (list.length < 6 && (per[c.kind] = (per[c.kind] || 0) + 1) <= 2) list.push(c); });
    cand.forEach((c) => { if (list.length < 6 && !list.includes(c)) list.push(c); });
    return { paused: false, rec: R, list };
  }

  /* ── the page ── */
  const F = { cat: '', q: '', eq: '', check: false };
  const matches = (e) => (!F.cat || e.cat === F.cat) && (!F.eq || e.eq === F.eq) && (!F.check || checkable(e) || e.motion);
  const textOf = (e) => norm([e.name, ...e.alias, ...MUSC(e), EQ[e.eq], (CATS.find((c) => c[0] === e.cat) || [])[1]].join(' '));
  function badge(e) {
    const p = patternOf(e);
    if (p) return `<span class="xd-badge" title="${esc(p.tip)}">${icon('ar', 12)} Form check · ${esc(p.view.split(',')[0].toLowerCase())}</span>`;
    if (e.motion) return `<span class="xd-badge ml">${icon('motion', 12)} Motion Lab test</span>`;
    return '';
  }
  function card(s, e) {
    const f = formOf(s, e.name), u = e.hold ? 's' : 'reps';
    const fl = f ? `<p class="xd-form small">${icon('history', 12)} Last form check ${f.d === dayKey() ? 'today' : fmtDate(f.d)}: <b class="num">${f.score}/100</b> · ${f.hold ? `${f.good} of ${f.sec} s in good form` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ` · most often: ${esc(faultName(e, f.top).toLowerCase())}` : ''}</p>` : '';
    const acts = [`<button class="btn sm" data-act="xd-add" data-id="${e.id}">${icon('plus', 13)} Add to today</button>`,
      checkable(e) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${e.id}">${icon('ar', 13)} Form check</button>` : '',
      e.motion ? `<button class="btn ghost sm" data-act="xd-motion" data-t="${e.motion}">${icon('motion', 13)} Motion Lab</button>` : '',
      OS.Videos && OS.Videos.connected() ? OS.Videos.videoBtn(e.name) : ''].join('');
    return `<article class="xd-card" data-k="${esc(textOf(e))}">
      <div class="xd-h"><b>${esc(e.name)}</b><span class="chip">${esc(EQ[e.eq] || e.eq)}</span></div>
      <p class="muted small">${esc(MUSC(e).slice(0, 4).join(' · '))} · ${e.def[0]} × ${e.def[1]} ${u}</p>
      ${badge(e)}
      <ol class="xd-cues small">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
      ${fl}
      <div class="xd-acts">${acts}</div>
    </article>`;
  }
  function recCard(s) {
    const r = recommend(s);
    if (r.paused) return `<section class="card xd-rec"><div class="card-h"><h2>${icon('alert', 16)} Recommendations paused</h2></div><p class="small">You are recovering from ${esc(r.rec.name || "your procedure")}${r.rec.daysSince != null ? ` (day ${r.rec.daysSince})` : ''}. Myo won't suggest exercises until you record that your surgical team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : "in Procedure care")}. Follow the rehab plan your team gave you.</p></section>`;
    if (!r.list.length) return '';
    const K = { fix: ['warn', 'Form fix'], balance: ['muted', 'Balance'], goal: ['good', 'Goal'], start: ['muted', 'Start here'] };
    return `<section class="card xd-rec"><div class="card-h"><h2>${icon('target', 16)} Recommended for you</h2><span class="muted small">From your form checks, training log and goals</span></div>
      <ul class="xd-recs">${r.list.map(({ e, kind, why }) => `<li><div><span class="xd-rk">${pill(K[kind][0], K[kind][1])}</span> <b>${esc(e.name)}</b><span class="muted small block">${esc(why)}</span></div><span class="xd-acts"><button class="btn sm" data-act="xd-add" data-id="${e.id}">${icon('plus', 13)} Add</button>${checkable(e) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${e.id}">${icon('ar', 13)} Check</button>` : ''}</span></li>`).join('')}</ul>
      <p class="fine">Suggestions, not a prescription. Stop any exercise that causes pain and talk to a clinician.</p></section>`;
  }

  OS.register('exercises', {
    title: 'Exercise directory', icon: 'athlete',
    render(s) {
      const shown = LIB.filter(matches), nCheck = LIB.filter(checkable).length;
      const chips = [['', 'All'], ...CATS].map(([k, n]) => `<button class="chip-btn ${F.cat === k ? 'on' : ''}" data-act="xd-cat" data-v="${k}" aria-pressed="${F.cat === k}">${esc(n)}</button>`).join('');
      const groups = CATS.filter(([k]) => shown.some((e) => e.cat === k)).map(([k, n]) => `<section class="xd-group" data-cat="${k}"><h2 class="xd-gh">${esc(n)}</h2><div class="xd-grid">${shown.filter((e) => e.cat === k).map((e) => card(s, e)).join('')}</div></section>`).join('');
      return `${OS.ui.head('Training', 'Exercise directory', `${LIB.length} exercises · ${nCheck} with a camera form check · ${LIB.filter((e) => e.motion).length} measured in Motion Lab`, `<button class="btn ghost" data-act="go" data-to="training">${icon('training', 16)} Today's session</button><button class="btn" data-act="fc-open" data-ex="">${icon('ar', 16)} Form check</button>`)}
      ${recCard(s)}
      <div class="xd-bar">
        <label class="xd-search"><span class="sr">Search exercises</span>${icon('search', 14)}<input id="xd-q" type="search" placeholder="Search by name or muscle" value="${esc(F.q)}" autocomplete="off"></label>
        <label class="field-inline">Equipment <select data-change="xd-eq"><option value="">Any</option>${Object.entries(EQ).map(([k, n]) => `<option value="${k}" ${F.eq === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
        <label class="field-inline"><input type="checkbox" data-change="xd-check" ${F.check ? 'checked' : ''}> Camera or Motion Lab check</label>
      </div>
      <div class="faults xd-cats" role="group" aria-label="Category">${chips}</div>
      <p class="muted small" id="xd-none" hidden>No exercise matches. Try another word, or add your own on Training.</p>
      ${groups}
      <p class="fine">The camera form check runs on your device: video frames are never recorded or uploaded. When you save a set, Myo keeps only its numbers (reps, scores, tempo, faults) with your training log. Form checks are 2D coaching estimates, not a clinical assessment.</p>`;
    },
    mount(root) {
      const q = root.querySelector('#xd-q'); if (!q) return;
      const apply = () => {
        const t = norm(q.value); F.q = q.value; let any = false;
        root.querySelectorAll('.xd-group').forEach((g) => { let n = 0; g.querySelectorAll('.xd-card').forEach((c) => { const on = !t || t.split(' ').every((w) => c.dataset.k.includes(w)); c.hidden = !on; if (on) n++; }); g.hidden = !n; if (n) any = true; });
        const none = root.querySelector('#xd-none'); if (none) none.hidden = any;
      };
      q.addEventListener('input', apply); if (F.q) apply();
    }
  });
  OS.act('xd-cat', (el) => { F.cat = el.dataset.v || ''; OS.render(); });
  OS.change('xd-eq', (el) => { F.eq = el.value; OS.render(); });
  OS.change('xd-check', (el) => { F.check = el.checked; OS.render(); });
  OS.act('xd-motion', (el) => { if (OS.motion && OS.motion.setTest) OS.motion.setTest(el.dataset.t); OS.go('motion'); });
  // add an exercise from the directory to today's session, at last time's weight if there is one
  function addToSession(e) {
    const T = OS.training.ensure(OS.state), S = T.session;
    if (S.exercises.some((x) => find(x.name) === e)) { OS.toast(`${e.name} is already in today's session.`); return false; }
    const last = OS.training.histOf(T, e.name).slice(-1)[0], unit = e.hold ? 's' : last && last.unit && last.unit !== 's' ? last.unit : 'lb';
    const load = last ? Math.max(...last.sets.map((x) => +x[0] || 0)) : e.hold ? e.def[1] : 0;
    const machine = e.machine && OS.state.machines.some((m) => m.id === e.machine) ? e.machine : 'free';
    OS.update((s) => { const S2 = OS.training.ensure(s).session; if (!S2.exercises.length && /no session/i.test(S2.name)) S2.name = 'My session'; S2.exercises.push({ id: OS.uid(), name: e.name, xd: e.id, machine, target: { sets: e.def[0], reps: e.hold ? 1 : e.def[1], load, unit }, sets: Array.from({ length: e.def[0] }, () => ({ w: load, r: '', rpe: '', done: false })) }); }, { render: OS.current !== 'exercises' });
    OS.toast(`${e.name} added to today's session${load ? '' : '. Set the weight on Training'}.`);
    return true;
  }
  OS.act('xd-add', (el) => { const e = BY[el.dataset.id]; if (e) addToSession(e); });

  OS.exlib = { LIB, CATS, EQ, find, byId: (id) => BY[id] || null, checkable, patternOf, fixFor, faultName, formOf, recommend, addToSession, muscles: MUSC };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — AR-VISION: the camera form check for Training ═══
   Sources: live camera · uploaded video · reference demo rig.
   Pose: Google MoveNet SinglePose Lightning (17 COCO keypoints) on TensorFlow.js, model bundled in models/.
   Every source produces the same keypoint dict, so one rules engine (js/formrules.js) scores all of them. Pick any
   exercise from the directory that has a camera check; the page counts reps, times the lowering and lifting halves,
   checks every rep against the exercise's targets, shows every input it is using (source, keypoints in frame, camera
   view, load, targets), and saves the set to today's session. Frames are analysed on the device and never stored:
   a saved set keeps only its numbers (reps, scores, tempo, faults). */
(function () {
  'use strict';
  const { esc, clamp, lerp, pill, icon, dayKey } = OS;

  const PREF = 'myo-form';
  const prefs = (() => { try { return JSON.parse(localStorage.getItem(PREF) || '{}') || {}; } catch { return {}; } })();
  const savePrefs = () => { try { localStorage.setItem(PREF, JSON.stringify({ ex: AR.ex, ecc: AR.ecc, facing: AR.facing })); } catch { /* private mode */ } };
  const AR = OS.AR = { ex: prefs.ex || 'aps-shoulder-press', src: 'demo', faults: {}, ecc: [2, 3, 4].includes(prefs.ecc) ? prefs.ecc : 3, facing: prefs.facing === 'environment' ? 'environment' : 'user', paused: false, reps: 0, videoURL: null, videoName: '', load: '', unit: 'lb', target: '', presetFor: '' };
  const LEGACY = { press: 'aps-shoulder-press', squat: 'rack-squat' };
  const TFJS = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
  const MODEL_URL = 'models/movenet-lightning/model.json';
  const WEIGHTS_URL = 'models/movenet-lightning/weights.b64.txt';
  const NAMES = ['nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear', 'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_wrist', 'right_wrist', 'left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle'];
  const EDGES = [['left_shoulder', 'right_shoulder'], ['left_shoulder', 'left_elbow'], ['left_elbow', 'left_wrist'], ['right_shoulder', 'right_elbow'], ['right_elbow', 'right_wrist'], ['left_shoulder', 'left_hip'], ['right_shoulder', 'right_hip'], ['left_hip', 'right_hip'], ['left_hip', 'left_knee'], ['left_knee', 'left_ankle'], ['right_hip', 'right_knee'], ['right_knee', 'right_ankle']];
  const MIN_SCORE = 0.3;

  /* ── pose engine ─────────────────────────────────────────────────── */
  const Pose = {
    model: null, loading: null, backend: '', canvas: null, ctx: null, error: '',
    load(onStatus) {
      if (this.model) return Promise.resolve(this);
      if (this.loading) return this.loading;
      this.loading = (async () => {
        onStatus('Loading TensorFlow.js…');
        if (!window.tf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = TFJS; s.onload = res; s.onerror = () => rej(new Error("TensorFlow.js didn't load. Check your connection.")); document.head.appendChild(s); });
        const tf = window.tf;
        try { if (!(await tf.setBackend('webgl'))) throw 0; } catch { await tf.setBackend('cpu'); }
        await tf.ready(); this.backend = tf.getBackend();
        onStatus('Loading MoveNet pose model, 4.8 MB…');
        // weights ship as base64 text (artifact hosting serves text, not .bin), decoded and loaded from memory
        const [spec, b64] = await Promise.all([fetch(MODEL_URL).then((r) => { if (!r.ok) throw new Error('Pose model files are missing.'); return r.json(); }), fetch(WEIGHTS_URL).then((r) => { if (!r.ok) throw new Error('Pose model weights are missing.'); return r.text(); })]);
        const bin = atob(b64.trim()), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        this.model = await tf.loadGraphModel(tf.io.fromMemory({
          modelTopology: spec.modelTopology, format: spec.format, generatedBy: spec.generatedBy, convertedBy: spec.convertedBy, signature: spec.signature, userDefinedMetadata: spec.userDefinedMetadata,
          weightSpecs: spec.weightsManifest.flatMap((g) => g.weights), weightData: bytes.buffer
        }));
        const warm = this.model.execute(tf.zeros([1, 192, 192, 3], 'int32')); await warm.data(); warm.dispose();
        this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = 192;
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
        return this;
      })();
      this.loading.catch((e) => { this.error = (e && e.message) || 'The pose model failed to load.'; this.loading = null; });
      return this.loading;
    },
    // letterbox the frame into 192×192, run MoveNet, map keypoints back to source pixels
    async estimate(src, w, h) {
      const S = 192, k = Math.min(S / w, S / h), dw = w * k, dh = h * k, ox = (S - dw) / 2, oy = (S - dh) / 2;
      this.ctx.fillStyle = '#000'; this.ctx.fillRect(0, 0, S, S); this.ctx.drawImage(src, ox, oy, dw, dh);
      const tf = window.tf;
      const out = tf.tidy(() => this.model.execute(tf.browser.fromPixels(this.canvas).toInt().expandDims(0)));
      const d = await out.data(); out.dispose();
      const kp = {};
      for (let i = 0; i < 17; i++) kp[NAMES[i]] = { x: (d[i * 3 + 1] * S - ox) / k, y: (d[i * 3] * S - oy) / k, score: d[i * 3 + 2] };
      return kp;
    }
  };
  OS.Pose = Pose;

  const smoothKp = (prev, next, a = 0.55) => {
    if (!prev) return next; const o = {};
    for (const n of NAMES) { const p = prev[n], q = next[n]; o[n] = q.score < MIN_SCORE || !p || p.score < MIN_SCORE ? q : { x: lerp(p.x, q.x, a), y: lerp(p.y, q.y, a), score: q.score }; }
    return o;
  };

  /* ── the exercise being checked, and what Training says about it today ── */
  function exOf() {
    const X = OS.exlib; if (!X) return null;
    let e = X.byId(LEGACY[AR.ex] || AR.ex) || X.find(AR.ex);
    if (!e || !X.checkable(e)) e = X.byId('aps-shoulder-press');
    AR.ex = e.id;
    return e;
  }
  const sesEx = (s, e) => (s.training && s.training.session ? s.training.session.exercises.find((x) => x.xd === e.id || (OS.exlib.find(x.name) === e)) : null);
  // load, unit and target from today's session (the next set not done yet), else the directory's default
  function preset(s, e) {
    if (AR.presetFor === e.id) return;
    const x = sesEx(s, e), next = x && x.sets.find((y) => !y.done);
    AR.presetFor = e.id;
    if (x) { AR.unit = x.target.unit === 's' ? 's' : x.target.unit || 'lb'; AR.load = e.hold ? '' : String(next ? next.w : x.target.load); AR.target = String(e.hold ? (next ? next.w : x.target.load) || e.def[1] : x.target.reps); }
    else { AR.unit = e.hold ? 's' : AR.unit === 's' ? 'lb' : AR.unit; AR.load = ''; AR.target = String(e.def[1]); }
  }
  const tgtN = () => Math.max(0, Math.round(+AR.target || 0));
  const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
  const reps = (n) => `${n} rep${n === 1 ? '' : 's'}`;
  const fmt1 = (v) => (v == null || !Number.isFinite(+v) ? '–' : (+v).toFixed(1));

  /* ── view ────────────────────────────────────────────────────────── */
  OS.register('ar', {
    title: 'Form check', icon: 'ar',
    render(s) {
      const X = OS.exlib, e = exOf();
      if (!e) return `${OS.ui.head('Training', 'Form check', 'The exercise directory did not load. Reload the page.')}`;
      preset(s, e);
      const P = X.patternOf(e), live = AR.src !== 'demo', hold = !!P.hold, noTempo = e.x.tempo === false;
      const seg = (act, key, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button class="${AR[key] === v ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${AR[key] === v}">${l}</button>`).join('')}</div>`;
      const opts = X.CATS.map(([k, n]) => { const L = X.LIB.filter((x) => x.cat === k && X.checkable(x)); return L.length ? `<optgroup label="${esc(n)}">${L.map((x) => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
      const inSes = sesEx(s, e);
      return `${OS.ui.head('AR-Vision v2.4 · camera form check', 'Form check', `Rep-by-rep technique feedback for ${X.LIB.filter(X.checkable).length} exercises. MoveNet pose tracking runs on your device; nothing leaves it.`, `<button class="btn ghost" data-act="go" data-to="exercises">${icon('athlete', 16)} Exercise directory</button><button class="btn ghost" data-act="go" data-to="training">${icon('training', 16)} Today's session</button>`)}
      <div class="ar-ctl fc-ctl">
        ${seg('ar-src', 'src', [['camera', 'Live camera'], ['video', 'Your video'], ['demo', 'Reference demo']])}
        <label class="field-inline">Exercise <select id="fc-ex" data-change="fc-ex">${opts}</select></label>
        ${AR.src === 'video' ? `<label class="btn ghost sm file">${icon('upload', 14)} ${AR.videoURL ? 'Change video' : 'Choose video'}<input id="ar-file" type="file" accept="video/*" data-change="ar-file"></label>` : ''}
        ${AR.src === 'camera' ? `<button class="btn ghost sm" data-act="fc-flip">${icon('ar', 14)} ${AR.facing === 'user' ? 'Use back camera' : 'Use front camera'}</button>` : ''}
        <button class="btn ghost sm" data-act="ar-pause" id="ar-pause">${AR.paused ? icon('play', 14) + ' Resume' : icon('pause', 14) + ' Pause'}</button>
      </div>
      <div class="ar-ctl fc-ctl fc-set-in">
        ${hold ? '' : `<label class="field-inline">Load <input class="fc-num" type="number" min="0" step="0.5" inputmode="decimal" value="${esc(AR.load)}" placeholder="${e.eq === 'bodyweight' ? 'bodyweight' : '0'}" data-change="fc-load" aria-label="Load"></label>
        <label class="field-inline"><span class="sr">Unit</span><select data-change="fc-unit">${['lb', 'kg'].map((u) => `<option ${AR.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>`}
        <label class="field-inline">${hold ? 'Target hold' : 'Target reps'} <input class="fc-num" type="number" min="1" max="${hold ? 600 : 100}" inputmode="numeric" value="${esc(AR.target)}" data-change="fc-target" aria-label="${hold ? 'Target seconds' : 'Target reps'}">${hold ? ' s' : ''}</label>
        ${hold ? '' : `<label class="field-inline" for="ar-ecc">Lowering target <select id="ar-ecc" data-change="ar-ecc" ${noTempo ? 'disabled' : ''}>${[2, 3, 4].map((n) => `<option value="${n}" ${AR.ecc === n ? 'selected' : ''}>${n} s</option>`).join('')}</select></label>`}
        <span class="muted small">${inSes ? `${icon('check', 12)} In today's session` : 'Not in today\'s session yet: saving adds it.'}</span>
      </div>
      ${!live ? `<div class="faults"><span class="muted small">Show a fault</span>${P.demo.map(([id, n]) => `<button class="chip-btn ${AR.faults[id] ? 'on' : ''}" data-act="ar-fault" data-f="${id}" aria-pressed="${!!AR.faults[id]}">${esc(n)}</button>`).join('')}</div>` : ''}
      <div class="grid g-ar">
        <div class="stack">
          <section class="card flush ar-stage">
            <canvas id="arc" aria-label="Pose overlay for ${esc(e.name)}"></canvas>
            <div class="ar-badge"><span class="live" id="ar-status"><i></i>${live ? 'Starting…' : 'Reference demo'}</span></div>
            <div class="ar-msg" id="ar-msg" hidden></div>
            <p class="ar-tip small">${icon('ar', 13)} <b>${esc(P.view)}.</b> ${esc(P.tip)}</p>
          </section>
          <section class="card flush"><div class="card-h pad"><h2>This set</h2><span class="muted small" id="fc-sum-h">${hold ? 'Timed hold' : 'Every rep, scored'}</span></div>
            <div id="fc-set"></div>
            <div class="fc-save pad"><button class="btn" data-act="fc-save">${icon('check', 14)} Save set to session</button><button class="btn ghost" data-act="fc-clear">Clear set</button><span class="muted small" id="fc-save-note">${live ? `Saves to ${esc(e.name)} in today's session.` : 'The reference demo is for practice and isn\'t saved.'}</span></div>
          </section>
        </div>
        <div class="stack">
          <section class="card"><div class="kv4 ar-kv fc-kv" id="ar-kv"></div></section>
          <section class="card"><div class="card-h"><h2>Correction feed</h2><span class="muted small">newest first</span></div><ul class="cues" id="ar-cues"></ul></section>
          <section class="card flush"><div class="card-h pad"><h2>Joint angles</h2><span class="muted small">live</span></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Joint</th><th class="r">Now</th><th class="r">Target</th><th>Status</th></tr></thead><tbody id="ar-angles"></tbody></table></div></section>
          <section class="card flush"><div class="card-h pad"><h2>Tracked inputs</h2><span class="muted small">what the check is using</span></div><div class="tbl-wrap"><table class="tbl compact fc-inputs"><tbody id="fc-inputs"></tbody></table></div></section>
          <section class="card"><div class="card-h"><h2>What it checks</h2><span class="muted small">${esc(P.name)}</span></div>
            <ul class="fc-checks small">${P.checks.map((c) => `<li>${esc(c.name)}${(c.fix || e.fix[c.id]) && X.fixFor(e, c.id) ? `<span class="muted"> · drill: ${esc(X.fixFor(e, c.id).name)}</span>` : ''}</li>`).join('')}${!hold && !noTempo ? '<li>Lowering speed against your target</li>' : ''}</ul>
            <ol class="xd-cues small">${e.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol></section>
        </div>
      </div>
      <p class="fine">Pose model: Google MoveNet SinglePose Lightning, 17 body keypoints, running locally with TensorFlow.js. Video frames are analysed on your device and never recorded or uploaded; a saved set keeps only its numbers (reps, scores, tempo, faults) with your training log. ${live ? '' : 'The reference demo moves a stick figure through the same rules so you can see each fault get caught. '}Angles from one 2D camera are estimates: they change with camera angle and clothing. Form cues are coaching guidance, not a clinical assessment. Stop if anything hurts.</p>`;
    },
    mount(root) { return arMount(root); }
  });

  const rerender = () => { AR.paused = false; OS.render(); };
  OS.act('ar-src', (el) => { AR.src = el.dataset.v; rerender(); });
  OS.change('fc-ex', (el) => { AR.ex = el.value; AR.faults = {}; AR.presetFor = ''; savePrefs(); rerender(); });
  OS.act('ar-fault', (el) => { AR.faults[el.dataset.f] = !AR.faults[el.dataset.f]; el.classList.toggle('on'); el.setAttribute('aria-pressed', !!AR.faults[el.dataset.f]); });
  OS.change('ar-ecc', (el) => { AR.ecc = +el.value; savePrefs(); if (AR._paint) AR._paint(); });
  OS.change('fc-load', (el) => { AR.load = el.value; if (AR._paint) AR._paint(); });
  OS.change('fc-unit', (el) => { AR.unit = el.value === 'kg' ? 'kg' : 'lb'; if (AR._paint) AR._paint(); });
  OS.change('fc-target', (el) => { AR.target = el.value; if (AR._paint) AR._paint(); });
  OS.act('fc-flip', () => { AR.facing = AR.facing === 'user' ? 'environment' : 'user'; savePrefs(); rerender(); });
  OS.change('ar-file', (el) => {
    const f = el.files && el.files[0]; if (!f) return;
    if (AR.videoURL) URL.revokeObjectURL(AR.videoURL);
    AR.videoURL = URL.createObjectURL(f); AR.videoName = f.name; rerender();
  });
  OS.act('ar-pause', (el) => {
    const v = AR._video;
    if (v && v.ended) { if (AR._an) AR._an.reset(); if (AR._paint) AR._paint(true); v.currentTime = 0; AR.paused = false; v.play().catch(() => {}); }
    else { AR.paused = !AR.paused; if (v) { AR.paused ? v.pause() : v.play().catch(() => {}); } }
    el.innerHTML = AR.paused ? icon('play', 14) + ' Resume' : icon('pause', 14) + ' Pause';
  });
  // open the form check from anywhere (Training, the directory, rehab plans) with an exercise picked
  function openCheck(id) {
    const X = OS.exlib, e = id ? (X.byId(LEGACY[id] || id) || X.find(id)) : null;
    if (e && X.checkable(e)) { AR.ex = e.id; AR.presetFor = ''; AR.faults = {}; savePrefs(); }
    else if (e && e.motion) { if (OS.motion && OS.motion.setTest) OS.motion.setTest(e.motion); OS.go('motion'); return; }
    OS.go('ar');
  }
  OS.act('fc-open', (el) => openCheck(el.dataset.ex));
  OS.act('ar-open', (el) => openCheck(el.dataset.ex));
  OS.act('fc-clear', () => { if (AR._an) AR._an.reset(); if (AR._paint) AR._paint(true); });
  OS.act('fc-drill', (el) => { const e = OS.exlib.byId(el.dataset.id); if (e) OS.exlib.addToSession(e); });
  OS.act('fc-save', () => {
    const an = AR._an, e = exOf(); if (!an || !e) return;
    const sum = an.summary(true);
    if (!sum) { OS.toast(an.pattern.hold ? 'Hold the position for at least a second first.' : 'No reps counted yet.'); return; }
    if (AR.src === 'demo') { OS.toast('The reference demo is practice, so it isn\'t saved. Switch to Live camera or Your video to save your own set.'); return; }
    const hold = !!sum.hold, load = hold ? 0 : Math.max(0, +AR.load || 0), unit = hold ? 's' : AR.unit;
    const entry = { d: dayKey(), at: new Date().toISOString(), ex: e.id, src: AR.src, view: sum.view || '', reps: sum.reps, clean: sum.clean, score: sum.score, faults: sum.faults, top: sum.top, load, unit,
      ...(hold ? { sec: sum.sec, good: sum.good } : { ecc: sum.ecc, con: sum.con, pause: sum.pause, rom: sum.rom, slow: sum.slow }) };
    const r = OS.training.logSet(e, hold ? { w: sum.sec, r: 1 } : { w: load, r: sum.reps }, { score: sum.score, clean: sum.clean, reps: sum.reps, top: sum.top }, entry);
    an.reset(); if (AR._paint) AR._paint(true);
    OS.toast(`Saved to ${e.name}: set ${r.set}, ${hold ? `${sum.sec} s hold` : `${reps(sum.reps)}${load ? ` at ${load} ${unit}` : ''}`}, form ${sum.score}/100.`);
    if (r.pr) OS.toast(`New personal record, ${e.name}.`);
  });

  function arMount(root) {
    const cv = root.querySelector('#arc'); if (!cv) return;
    const ctx = cv.getContext('2d'), e = exOf(), X = OS.exlib, P = X.patternOf(e), hold = !!P.hold;
    const kvEl = root.querySelector('#ar-kv'), angEl = root.querySelector('#ar-angles'), cueEl = root.querySelector('#ar-cues'), inEl = root.querySelector('#fc-inputs'), setEl = root.querySelector('#fc-set');
    const statusEl = root.querySelector('#ar-status'), msgEl = root.querySelector('#ar-msg');
    const css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue(n).trim();
    const dpr = window.devicePixelRatio || 1, live = AR.src !== 'demo';
    let W = 600, H = 440, view = { k: 1, ox: 0, oy: 0 }, raf, alive = true, stream = null, video = null;
    let kp = null, lastRes = null, busy = false, errored = false, frames = 0, fpsT = performance.now(), fps = 0, scan = 0, lastT = performance.now(), seen = { n: 0, conf: 0 }, analysed = 0, ended = false;

    const cues = [];
    const addCue = (sev, text) => { if (cues[0] && cues[0].text === text && Date.now() - cues[0].at < 4000) return; cues.unshift({ sev, text, at: Date.now() }); cues.length = Math.min(cues.length, 8); renderCues(); };
    const renderCues = () => { cueEl.innerHTML = cues.map((c) => `<li class="cue cue-${c.sev}"><span class="cue-dot"></span><p>${esc(c.text)}</p><span class="muted small num">${Math.round((Date.now() - c.at) / 1000)}s</span></li>`).join('') || `<li class="muted small">${hold ? 'Cues appear once you are in position.' : live ? 'Cues appear after your first full rep.' : 'Watching the first rep…'}</li>`; };
    renderCues();
    const an = AR._an = OS.formRules.makeAnalyzer(e, { target: () => AR.ecc, onCue: addCue, onRep: () => renderSet() });
    const setStatus = (t, ok = true) => { statusEl.innerHTML = `<i></i>${esc(t)}`; statusEl.classList.toggle('off', !ok); };
    const setMsg = (t) => { msgEl.hidden = !t; msgEl.textContent = t || ''; };

    // ── this set: every rep with its score, tempo, range and faults, then the summary and the drill for the top fault ──
    function renderSet() {
      const sum = an.summary(), L = an.st.list, tg = tgtN();
      AR.reps = hold ? 0 : L.length;
      if (!sum) { setEl.innerHTML = `<p class="muted small pad">${hold ? `Get into position and hold${tg ? ` for ${tg} s` : ''}. Myo times the seconds in good form.` : `No reps yet. ${live ? 'Start your set' : 'The demo starts its set'}; each rep is scored when you return to the start position.`}</p>`; return; }
      const top = sum.top && sum.top !== 'tempo' ? X.fixFor(e, sum.top) : null;
      const cleanShare = hold ? sum.good / Math.max(1, sum.sec) : sum.clean / Math.max(1, sum.reps), verdict = sum.score >= 85 && cleanShare >= 0.5 ? ['good', 'Good form'] : sum.score >= 70 ? ['warn', 'Mostly good'] : ['bad', 'Needs work'];
      const sumLine = hold
        ? `<p class="fc-sum">${pill(verdict[0], verdict[1])} <b class="num">${sum.good} of ${sum.sec} s</b> in good form${tg ? ` · target ${tg} s${sum.sec >= tg ? ' reached' : ''}` : ''}${sum.top ? ` · most time lost to: ${esc(X.faultName(e, sum.top).toLowerCase())}` : ''}</p>`
        : `<p class="fc-sum">${pill(verdict[0], verdict[1])} Form <b class="num">${sum.score}/100</b> · <b class="num">${sum.clean} of ${sum.reps}</b> reps clean${tg ? ` · target ${tg}${sum.reps >= tg ? ' reached' : ''}` : ''} · lower <b class="num">${fmt1(sum.ecc)} s</b>, lift <b class="num">${fmt1(sum.con)} s</b>${sum.slow != null ? ` · rep speed loss <b class="num">${sum.slow}%</b>${sum.slow >= 30 ? ' (close to your limit)' : ''}` : ''}${sum.top ? ` · most often: ${esc(X.faultName(e, sum.top).toLowerCase())}` : ''}</p>`;
      const R = OS.procedure ? OS.procedure.recovery(OS.state) : null;
      const drill = top && R && R.phase === 'recovering' ? `<p class="small fc-drill">${icon('alert', 13)} You are recovering from ${esc(R.name)}, so Myo isn't suggesting drills. Follow the rehab plan your surgical team gave you.</p>` : top ? `<p class="small fc-drill">${icon('coach', 13)} Drill for ${esc(X.faultName(e, sum.top).toLowerCase())}: <b>${esc(top.name)}</b>. ${esc(top.cues[0])} <button class="link small" data-act="fc-drill" data-id="${top.id}">Add it to today</button></p>` : '';
      const table = hold ? '' : `<div class="tbl-wrap"><table class="tbl compact fc-reps"><thead><tr><th>Rep</th><th class="r">Score</th><th class="r">Lower</th><th class="r">Lift</th><th class="r">Range</th><th>Measured</th><th>Faults</th></tr></thead><tbody>${L.slice().reverse().map((r) => `<tr><td class="num">${r.n}</td><td class="r num">${pill(r.score >= 85 ? 'good' : r.score >= 70 ? 'warn' : 'bad', String(r.score))}</td><td class="r num">${fmt1(r.ecc)} s</td><td class="r num">${fmt1(r.con)} s</td><td class="r num">${r.rom}%</td><td class="small mono">${esc(r.key)}</td><td class="small">${r.faults.length ? r.faults.map((f) => esc(X.faultName(e, f))).join(', ') : '<span class="muted">none</span>'}</td></tr>`).join('')}</tbody></table></div>`;
      setEl.innerHTML = `<div class="pad">${sumLine}${drill}</div>${table}`;
    }

    // ── tracked inputs: everything the check is reading, live ──
    function renderInputs() {
      const sum = an.summary(), tg = tgtN();
      const rows = [
        ['Source', AR.src === 'demo' ? 'Reference demo (stick figure)' : AR.src === 'camera' ? `Live camera, ${AR.facing === 'user' ? 'front' : 'back'}` : `Video: ${esc(AR.videoName || 'none chosen')}`],
        ['Pose model', AR.src === 'demo' ? 'Not needed for the demo' : Pose.model ? `MoveNet Lightning · ${esc(Pose.backend.toUpperCase())} · ${fps} fps` : Pose.error ? esc(Pose.error) : 'Loading…'],
        ['Body points in frame', `${seen.n} of 17${seen.n ? ` · confidence ${Math.round(seen.conf * 100)}%` : ''}`],
        ['Camera view', lastRes && lastRes.ready ? `${lastRes.view === 'front' ? 'Facing the camera' : 'Side-on'}${lastRes.side ? `, ${lastRes.side} side nearest` : ''}` : lastRes && lastRes.msg ? esc(lastRes.msg) : '—'],
        ['Exercise', `${esc(e.name)} · ${esc(P.name.toLowerCase())} rules`],
        ...(hold ? [['Target', tg ? `${tg} s hold` : '—']] : [['Load', +AR.load ? `${esc(AR.load)} ${esc(AR.unit)}` : e.eq === 'bodyweight' ? 'Bodyweight' : 'Not set'], ['Target', tg ? reps(tg) : '—'], ['Lowering target', e.x.tempo === false ? 'Off for this exercise' : `${AR.ecc} s`]]),
        ['Frames analysed', `${analysed.toLocaleString()}`],
        ['Set so far', sum ? (hold ? `${sum.sec} s held, ${sum.good} s good` : `${reps(sum.reps)}, ${sum.clean} clean`) : 'Nothing yet']
      ];
      inEl.innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('');
    }

    function panels(res) {
      const sum = an.summary(), last = an.st.list[an.st.list.length - 1], tg = tgtN();
      if (hold) {
        const h = an.st.hold;
        kvEl.innerHTML = `<div><span>Held</span><b class="num">${Math.round(h.sec)} s${tg ? ` / ${tg}` : ''}</b></div><div><span>In good form</span><b class="num">${Math.round(h.good)} s</b></div><div><span>Status</span><b>${res && res.ready ? cap(res.phase) : 'Out of position'}</b></div><div><span>Form score</span><b class="num">${sum ? sum.score : '–'}</b></div>`;
      } else {
        kvEl.innerHTML = `<div><span>Reps</span><b class="num">${an.st.reps}${tg ? ` / ${tg}` : ''}</b></div><div><span>Phase</span><b>${res && res.ready ? cap(res.phase) : '—'}</b></div><div><span>Last rep lower / lift</span><b class="num">${last ? `${fmt1(last.ecc)} / ${fmt1(last.con)} s` : '–'}</b></div><div><span>Range now</span><b class="num">${res && res.ready ? res.rom.toFixed(0) : 0}%</b></div><div><span>Form score</span><b class="num">${sum ? sum.score : '–'}</b></div><div><span>Clean reps</span><b class="num">${sum ? `${sum.clean} of ${sum.reps}` : '–'}</b></div>`;
      }
      if (res && res.ready) angEl.innerHTML = res.rows.map(([n, v, tgx, st, u]) => `<tr><td>${esc(n)}</td><td class="r num">${(+v).toFixed(0)}${u || '°'}</td><td class="r num muted">${esc(tgx)}</td><td>${pill(st, st === 'good' ? 'OK' : st === 'warn' ? 'Watch' : 'Fix')}</td></tr>`).join('');
      renderInputs();
    }
    AR._paint = (setToo) => { panels(lastRes); if (setToo) renderSet(); };
    panels(null); renderSet();

    // canvas sizing: demo uses a fixed 600×440 stage; video/camera fit the source aspect
    const size = () => {
      const cw = cv.parentElement.clientWidth;
      let srcW = 600, srcH = 440;
      if (video && video.videoWidth) { srcW = video.videoWidth; srcH = video.videoHeight; }
      const ch = Math.min(cw * srcH / srcW, live ? 620 : cw * 440 / 600);
      cv.width = cw * dpr; cv.height = ch * dpr; cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      W = cw; H = ch;
      const k = Math.min(cw / srcW, ch / srcH); view = { k, ox: (cw - srcW * k) / 2, oy: (ch - srcH * k) / 2 };
    };
    size(); const ro = new ResizeObserver(size); ro.observe(cv.parentElement);

    // ── drawing ──
    const map = (p) => [view.ox + p.x * view.k, view.oy + p.y * view.k];
    function bg() {
      ctx.fillStyle = col('--stage'); ctx.fillRect(0, 0, W, H);
      if (live && video && video.readyState >= 2) { ctx.drawImage(video, view.ox, view.oy, video.videoWidth * view.k, video.videoHeight * view.k); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H); }
      else {
        ctx.strokeStyle = col('--stage-grid'); ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      }
      scan = (scan + 2.2) % H; const g = ctx.createLinearGradient(0, scan - 40, 0, scan); g.addColorStop(0, 'rgba(56,189,248,0)'); g.addColorStop(1, 'rgba(56,189,248,0.12)'); ctx.fillStyle = g; ctx.fillRect(0, scan - 40, W, 40);
      ctx.strokeStyle = col('--accent'); ctx.lineWidth = 2; const c = 18;
      [[8, 8, 1, 1], [W - 8, 8, -1, 1], [8, H - 8, 1, -1], [W - 8, H - 8, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * c); ctx.lineTo(x, y); ctx.lineTo(x + sx * c, y); ctx.stroke(); });
    }
    function skeleton(kpts, res) {
      const good = col('--accent'), bad = col('--bad'), hot = an.st.hot;
      const ok = (n) => kpts[n] && kpts[n].score >= MIN_SCORE;
      ctx.lineCap = 'round';
      EDGES.forEach(([a, b]) => { if (!ok(a) || !ok(b)) return; const p = map(kpts[a]), q = map(kpts[b]); ctx.strokeStyle = hot[a] || hot[b] ? bad : good; ctx.globalAlpha = Math.min(kpts[a].score, kpts[b].score) < 0.6 ? 0.45 : 1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); });
      ctx.globalAlpha = 1;
      if (ok('nose')) { const n = map(kpts.nose); ctx.strokeStyle = hot.nose ? bad : good; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n[0], n[1], live ? 12 : Math.max(10, 20 * view.k), 0, Math.PI * 2); ctx.stroke(); }
      NAMES.forEach((n) => { if (n.includes('eye') || n.includes('ear') || n === 'nose' || !ok(n)) return; const p = map(kpts[n]); ctx.fillStyle = col('--stage'); ctx.strokeStyle = hot[n] ? bad : good; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      if (res && res.ready) res.arcs.forEach(([a, b, c, deg]) => {
        if (!ok(a) || !ok(b) || !ok(c)) return;
        const A = map(kpts[a]), B = map(kpts[b]), C = map(kpts[c]), colr = hot[b] ? bad : good;
        const a1 = Math.atan2(A[1] - B[1], A[0] - B[0]), a2 = Math.atan2(C[1] - B[1], C[0] - B[0]);
        let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        ctx.strokeStyle = colr; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(B[0], B[1], 22, a1, a1 + d, d < 0); ctx.stroke();
        const mid = a1 + d / 2, tx = B[0] + Math.cos(mid) * 42, ty = B[1] + Math.sin(mid) * 42 + 4, label = (+deg).toFixed(0) + '°';
        ctx.font = '700 12px "Space Mono", ui-monospace, monospace'; ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width + 8; ctx.fillStyle = 'rgba(4,10,9,0.72)'; ctx.fillRect(tx - tw / 2, ty - 12, tw, 16);
        ctx.fillStyle = colr; ctx.fillText(label, tx, ty); ctx.textAlign = 'left';
      });
    }
    function hud(res) {
      ctx.fillStyle = col('--accent'); ctx.font = '11px "Space Mono", ui-monospace, monospace';
      ctx.fillText(`AR-VISION v2.4 · ${e.name.toUpperCase()} · ${(res && res.ready ? res.phase : '—').toUpperCase()}`, 18, 26);
      // the big counter: reps, or seconds held
      const big = hold ? `${Math.round(an.st.hold.sec)} s` : `${an.st.reps}${tgtN() ? '/' + tgtN() : ''}`;
      ctx.font = '700 28px "Space Mono", ui-monospace, monospace'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(4,10,9,0.55)'; const tw = ctx.measureText(big).width + 16; ctx.fillRect(W - tw - 14, H - 54, tw, 38);
      ctx.fillStyle = col('--accent'); ctx.fillText(big, W - 22, H - 25); ctx.textAlign = 'left';
      ctx.font = '10px "Space Mono", ui-monospace, monospace'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(hold ? 'HELD' : 'REPS', W - tw - 10, H - 60);
      if (live) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '11px "Space Mono", ui-monospace, monospace'; ctx.fillText(Pose.model ? `${Pose.backend.toUpperCase()} · ${fps} fps · ${seen.n}/17 points` : '', 18, H - 16); }
    }
    const count = (k) => { let n = 0, c = 0; NAMES.forEach((nm) => { if (k[nm] && k[nm].score >= MIN_SCORE) { n++; c += k[nm].score; } }); seen = { n, conf: n ? c / n : 0 }; };

    // ── live sources ──
    async function startLive() {
      video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); AR._video = video;
      if (AR.src === 'camera') {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setStatus('Camera unavailable', false); setMsg("This view can't use a camera. Choose Your video and upload a recording of your set instead."); return; }
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: AR.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
        catch (err) { setStatus('Camera blocked', false); setMsg(err && err.name === 'NotAllowedError' ? 'Camera access was blocked. Allow it in your browser, or choose Your video and upload a recording.' : "This view can't open a camera. Choose Your video and upload a recording of your set instead."); return; }
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream;
      } else {
        if (!AR.videoURL) { setStatus('No video yet', false); setMsg(`Choose a video of one set. ${P.tip}`); return; }
        video.src = AR.videoURL; video.loop = false;
        video.addEventListener('ended', () => { ended = true; AR.paused = true; setStatus('Video finished'); setMsg(''); const b = document.getElementById('ar-pause'); if (b) b.innerHTML = icon('play', 14) + ' Replay'; renderSet(); panels(lastRes); });
        video.addEventListener('play', () => { ended = false; });
      }
      await new Promise((res) => { if (video.readyState >= 1) res(); else video.onloadedmetadata = res; });
      size();
      try { await video.play(); } catch { setMsg('Press Resume to start the video.'); AR.paused = true; }
      setStatus('Loading pose model…');
      try { await Pose.load((t) => setStatus(t)); }
      catch { setStatus('Model failed', false); setMsg(Pose.error || 'The pose model failed to load.'); renderInputs(); return; }
      if (!alive) return;
      setStatus(`Tracking · ${AR.src === 'camera' ? 'live camera' : AR.videoName}`); setMsg('');
    }
    if (live) startLive();

    async function infer() {
      if (busy || !Pose.model || !video || video.readyState < 2 || video.paused || !video.videoWidth) return;
      busy = true;
      try {
        const raw = await Pose.estimate(video, video.videoWidth, video.videoHeight);
        if (!alive) return;
        kp = smoothKp(kp, raw); count(kp); analysed++;
        // a video is timed by its own clock, so a slow device still measures tempo correctly
        lastRes = an.step(kp, AR.src === 'video' ? video.currentTime * 1000 : performance.now());
        if (!lastRes.ready) setMsg(lastRes.msg); else if (!msgEl.hidden && msgEl.textContent !== '') setMsg('');
        frames++; const now = performance.now(); if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
        if (frames % 3 === 0) panels(lastRes);
        if (errored) { errored = false; setStatus(`Tracking · ${AR.src === 'camera' ? 'live camera' : AR.videoName}`); }
      } catch (err) { errored = true; console.warn('AR-Vision inference', err); setStatus('Tracking paused, retrying', false); }
      finally { busy = false; }
    }

    // ── demo clock: the rig runs on its own time so pausing freezes it ──
    let dt = 0, frame = 0;
    const loop = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(loop); frame++;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (live) {
        infer();
        bg(); if (kp) skeleton(kp, lastRes); hud(lastRes);
      } else {
        if (AR.paused) { lastT = now; return; }
        // a background tab pauses animation frames: cap each step so the demo slows down instead of skipping a rep
        dt += Math.min(100, now - lastT); lastT = now;
        const rig = OS.formRules.rig(e, dt, AR.faults, AR.ecc);
        view = { k: Math.min(W / 600, H / 440), ox: (W - 600 * Math.min(W / 600, H / 440)) / 2, oy: 0 };
        bg();
        ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.k, view.k); rig.scene(ctx, col); ctx.restore();
        count(rig.kp); analysed++;
        lastRes = an.step(rig.kp, dt);
        skeleton(rig.kp, lastRes); hud(lastRes);
        if (frame % 6 === 0) panels(lastRes);
      }
      if (frame % 60 === 0) { renderCues(); if (hold) renderSet(); }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); AR._paint = null;
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (video) { video.pause(); video.removeAttribute('src'); video.srcObject = null; }
      AR._video = null;
    };
  }
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — BODY SCAN: progress photos → pose → hologram / anatomy layers ═══
   Modes for the command-center stage:
     camera  · plain progress-photo view: take, upload, live camera, gallery
     holo    · the photo rebuilt as a blue hologram with x-ray skeleton and organs lit by biomarker status
     anatomy · realistic layers peeled over the photo: skin → muscle → organs → skeleton
   Photos stay on this device (IndexedDB). Only pose measurements go to Myo when the member asks. */
(function () {
  'use strict';
  const { esc, clamp, icon } = OS;
  const MIN = 0.3;
  const LS_KEY = 'mk-scan-ui';

  const Scan = OS.Scan = {
    mode: '3d', photos: [], cur: null, status: '', busy: false, ready: false, persistent: true,
    layers: { skin: true, muscle: true, organs: true, skeleton: false }, skin: 0.55,
    urls: {}, holo: {}, stream: null, ai: {}
  };
  try { const u = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); if (u.mode && u.v3d) Scan.mode = u.mode; if (u.layers) Object.assign(Scan.layers, u.layers); if (u.skin != null) Scan.skin = u.skin; } catch {}
  const saveUI = () => { try { localStorage.setItem(LS_KEY, JSON.stringify({ mode: Scan.mode, layers: Scan.layers, skin: Scan.skin, v3d: 1 })); } catch {} };

  /* ── on-device photo store ───────────────────────────────────────── */
  const DB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((res, rej) => {
        let r; try { r = indexedDB.open('mk-scan', 1); } catch (e) { return rej(e); }
        r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
        r.onsuccess = () => { this.db = r.result; res(this.db); };
        r.onerror = () => rej(r.error);
      });
    },
    async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('photos', mode), st = t.objectStore('photos'), out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); },
    all() { return this.tx('readonly', (st) => st.getAll()); },
    put(rec) { return this.tx('readwrite', (st) => st.put(rec)); },
    del(id) { return this.tx('readwrite', (st) => st.delete(id)); }
  };
  async function loadPhotos() {
    try { Scan.photos = ((await DB.all()) || []).sort((a, b) => a.date.localeCompare(b.date)); }
    catch { Scan.persistent = false; }
    Scan.cur = Scan.photos.length ? Scan.photos[Scan.photos.length - 1].id : null;
    Scan.ready = true;
    if (OS.current === 'today') OS.render();
  }
  const save = async (rec) => { if (!Scan.persistent) return; try { await DB.put(rec); } catch { Scan.persistent = false; } };
  const curPhoto = () => Scan.photos.find((p) => p.id === Scan.cur) || null;
  const urlOf = (p) => Scan.urls[p.id] || (Scan.urls[p.id] = URL.createObjectURL(p.blob));

  /* ── geometry helpers ────────────────────────────────────────────── */
  const V = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
  const len = (v) => Math.hypot(v.x, v.y);
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const ok = (p) => p && p.score >= MIN;
  const f1 = (n) => Math.round(n * 10) / 10;

  // body frame from keypoints (in whatever pixel space kp is given)
  function frame(kp) {
    const ls = kp.left_shoulder, rs = kp.right_shoulder, lh = kp.left_hip, rh = kp.right_hip;
    if (![ls, rs, lh, rh].every(ok)) return null;
    const S = mid(ls, rs), H = mid(lh, rh), d0 = V(S, H), T = len(d0);
    if (T < 10) return null;
    const sw = len(V(rs, ls)), front = sw >= T * 0.45;
    const d = { x: d0.x / T, y: d0.y / T };
    // p points toward the subject's left; for side views fall back to the perpendicular
    let p = sw > 1 ? { x: (ls.x - rs.x) / sw, y: (ls.y - rs.y) / sw } : { x: -d.y, y: d.x };
    const W = front ? sw : T * 0.62;
    const ears = [kp.left_ear, kp.right_ear].filter(ok), eyes = [kp.left_eye, kp.right_eye].filter(ok);
    let hc, hr;
    if (ears.length === 2) { hc = mid(ears[0], ears[1]); hr = Math.max(len(V(ears[0], ears[1])) * 0.62, W * 0.24); }
    else if (ok(kp.nose)) { hc = { x: kp.nose.x, y: kp.nose.y - T * 0.06 }; hr = Math.max(eyes.length === 2 ? len(V(eyes[0], eyes[1])) * 1.35 : 0, W * 0.26, T * 0.2); if (ears.length === 1) hc = mid(hc, ears[0]); }
    else { hc = { x: S.x - d.x * T * 0.42, y: S.y - d.y * T * 0.42 }; hr = T * 0.2; }
    return { S, H, T, sw, W, d, p, front, hc, hr, top: hc.y - hr * 1.25 };
  }
  // SVG matrix mapping torso unit space (x ∈ [-1,1] across, y ∈ [0,1] shoulders→hips)
  const torsoM = (F) => `matrix(${F.p.x * F.W / 2} ${F.p.y * F.W / 2} ${F.d.x * F.T} ${F.d.y * F.T} ${F.S.x} ${F.S.y})`;
  // matrix mapping segment unit space (x across scaled by width, y 0→1 from a to b)
  function segM(a, b, w) { const v = V(a, b), L = len(v) || 1, ux = v.x / L, uy = v.y / L; return `matrix(${-uy * w} ${ux * w} ${v.x} ${v.y} ${a.x} ${a.y})`; }

  /* ── posture + proportion metrics ────────────────────────────────── */
  function metrics(kp) {
    const F = frame(kp);
    if (!F) return { view: 'none', items: [] };
    const items = [];
    const deg = (a, b) => Math.atan2(b.y - a.y, Math.abs(a.x - b.x)) * 180 / Math.PI;
    if (F.front) {
      const st = deg(kp.left_shoulder, kp.right_shoulder); // + = left shoulder higher
      items.push({ k: 'shoulders', label: 'Shoulder level', value: Math.abs(f1(st)), unit: '°', status: Math.abs(st) < 2 ? 'good' : Math.abs(st) < 4 ? 'warn' : 'bad', note: Math.abs(st) < 1 ? 'Level' : `${st > 0 ? 'Left' : 'Right'} side higher` });
      const ht = deg(kp.left_hip, kp.right_hip);
      items.push({ k: 'hips', label: 'Hip level', value: Math.abs(f1(ht)), unit: '°', status: Math.abs(ht) < 2 ? 'good' : Math.abs(ht) < 4 ? 'warn' : 'bad', note: Math.abs(ht) < 1 ? 'Level' : `${ht > 0 ? 'Left' : 'Right'} hip higher` });
      if (ok(kp.nose)) {
        const sh = ((kp.nose.x - F.H.x) * Math.sign(kp.left_shoulder.x - kp.right_shoulder.x)) / F.sw * 100;
        items.push({ k: 'shift', label: 'Head over hips', value: Math.abs(Math.round(sh)), unit: '%', status: Math.abs(sh) < 6 ? 'good' : Math.abs(sh) < 12 ? 'warn' : 'bad', note: Math.abs(sh) < 3 ? 'Centred' : `Shifted to your ${sh > 0 ? 'left' : 'right'}` });
      }
      const hw = len(V(kp.right_hip, kp.left_hip));
      if (hw > 1) items.push({ k: 'taper', label: 'Shoulder : hip', value: f1(F.sw / hw), unit: '×', status: 'info', note: 'V-taper ratio, tracked across photos' });
      if ([kp.left_knee, kp.right_knee, kp.left_ankle, kp.right_ankle].every(ok)) {
        const r = len(V(kp.right_knee, kp.left_knee)) / Math.max(1, len(V(kp.right_ankle, kp.left_ankle)));
        items.push({ k: 'knees', label: 'Knee track', value: f1(r), unit: '×', status: r > 0.85 ? 'good' : r > 0.7 ? 'warn' : 'bad', note: r > 0.85 ? 'Knees over ankles' : 'Knees drifting inward' });
      }
    } else {
      const side = (kp.left_ear?.score || 0) + (kp.left_shoulder.score) > (kp.right_ear?.score || 0) + kp.right_shoulder.score ? 'left' : 'right';
      const ear = kp[side + '_ear'], sh = kp[side + '_shoulder'];
      if (ok(ear) && ok(kp.nose)) {
        const dir = Math.sign(kp.nose.x - ear.x) || 1, fh = ((ear.x - sh.x) * dir) / F.T * 100;
        items.push({ k: 'fhead', label: 'Head forward', value: Math.max(0, Math.round(fh)), unit: '%', status: fh < 8 ? 'good' : fh < 15 ? 'warn' : 'bad', note: fh < 8 ? 'Ear stacked over shoulder' : 'Ear ahead of shoulder' });
      }
    }
    return { view: F.front ? 'front' : 'side', items };
  }

  /* ── anatomy geometry (shared by hologram + realistic layers) ────── */
  const LUNG_R = 'M-0.1 0.03 C-0.34 0 -0.74 0.1 -0.76 0.44 C-0.76 0.52 -0.52 0.54 -0.3 0.48 C-0.12 0.43 -0.1 0.22 -0.1 0.03 Z';
  const LUNG_L = 'M0.1 0.03 C0.34 0 0.74 0.1 0.76 0.44 C0.76 0.52 0.56 0.54 0.4 0.5 C0.3 0.47 0.3 0.4 0.22 0.38 C0.14 0.34 0.1 0.2 0.1 0.03 Z';
  const HEART = 'M0.02 0.22 C0.2 0.16 0.36 0.28 0.3 0.42 C0.24 0.52 0.1 0.52 0.04 0.46 C-0.06 0.38 -0.08 0.27 0.02 0.22 Z';
  const LIVER = 'M-0.74 0.46 C-0.42 0.4 0.04 0.42 0.16 0.48 C0.06 0.58 -0.4 0.67 -0.68 0.63 C-0.78 0.57 -0.78 0.5 -0.74 0.46 Z';
  const STOMACH = 'M0.16 0.47 C0.44 0.41 0.64 0.5 0.55 0.63 C0.46 0.74 0.2 0.72 0.1 0.65 C0.2 0.61 0.33 0.61 0.31 0.55 C0.29 0.51 0.2 0.51 0.16 0.47 Z';
  const COLON = 'M-0.46 0.98 L-0.5 0.72 C-0.48 0.66 0.48 0.66 0.5 0.72 L0.47 0.96 C0.4 1.02 0.14 0.98 0.06 1.04';
  const SMALL = (() => { let d = 'M-0.3 0.74', dir = 1; for (let i = 0; i < 5; i++) { const y = 0.74 + i * 0.05; d += ` C${0.4 * dir} ${y - 0.03} ${0.4 * dir} ${y + 0.03} ${0.3 * dir} ${y + 0.025}`; dir = -dir; d += ` L${0.3 * dir} ${y + 0.025}`; } return d; })();
  const PANCREAS = 'M-0.02 0.62 C0.14 0.58 0.36 0.6 0.44 0.6 C0.36 0.66 0.12 0.67 -0.02 0.66 Z';
  const KIDNEYS = '<ellipse cx="-0.36" cy="0.72" rx="0.1" ry="0.07"/><ellipse cx="0.36" cy="0.72" rx="0.1" ry="0.07"/>';
  const THYROID = '<ellipse cx="-0.06" cy="-0.1" rx="0.06" ry="0.035"/><ellipse cx="0.06" cy="-0.1" rx="0.06" ry="0.035"/>';
  const RIBS = Array.from({ length: 7 }, (_, i) => { const y = 0.06 + i * 0.075, w = 0.7 - Math.abs(i - 2.5) * 0.05; return `<path d="M-0.04 ${y} C${-w * 0.7} ${y - 0.05} ${-w} ${y + 0.02} ${-w + 0.06} ${y + 0.1}"/><path d="M0.04 ${y} C${w * 0.7} ${y - 0.05} ${w} ${y + 0.02} ${w - 0.06} ${y + 0.1}"/>`; }).join('');
  const PELVIS = 'M-0.62 0.86 C-0.7 0.98 -0.5 1.1 -0.2 1.12 L0.2 1.12 C0.5 1.1 0.7 0.98 0.62 0.86 C0.4 0.94 -0.4 0.94 -0.62 0.86 Z';
  const SPINDLE = 'M0 0 C0.55 0.16 0.55 0.84 0 1 C-0.55 0.84 -0.55 0.16 0 0 Z';
  // organ → biomarker system, label, unit-space anchor
  const ORGANS = [
    { k: 'brain', label: 'Brain', sys: 'Hormonal', head: true },
    { k: 'thyroid', label: 'Thyroid', sys: 'Thyroid', at: [0, -0.1] },
    { k: 'lungs', label: 'Lungs', sys: 'Blood', at: [-0.45, 0.25] },
    { k: 'heart', label: 'Heart', sys: 'Cardiometabolic', at: [0.16, 0.36] },
    { k: 'liver', label: 'Liver & kidneys', sys: 'Liver & kidney', at: [-0.4, 0.54] },
    { k: 'stomach', label: 'Gut', sys: 'Nutrients', at: [0.38, 0.58] },
    { k: 'pancreas', label: 'Pancreas', sys: 'Metabolic', at: [0.2, 0.63] },
    { k: 'pelvis', label: 'Hormonal', sys: 'Hormonal', at: [0, 1.02], hide: true }
  ];
  const toPx = (F, u, v) => ({ x: F.S.x + F.p.x * F.W / 2 * u + F.d.x * F.T * v, y: F.S.y + F.p.y * F.W / 2 * u + F.d.y * F.T * v });

  function limbs(kp, F) {
    const segs = [
      ['left_shoulder', 'left_elbow', 0.3, 'biceps'], ['left_elbow', 'left_wrist', 0.24, 'forearm'], ['right_shoulder', 'right_elbow', 0.3, 'biceps'], ['right_elbow', 'right_wrist', 0.24, 'forearm'],
      ['left_hip', 'left_knee', 0.42, 'quad'], ['left_knee', 'left_ankle', 0.3, 'calf'], ['right_hip', 'right_knee', 0.42, 'quad'], ['right_knee', 'right_ankle', 0.3, 'calf']
    ];
    return segs.filter(([a, b]) => ok(kp[a]) && ok(kp[b])).map(([a, b, w, m]) => ({ a: kp[a], b: kp[b], w: w * F.W, m }));
  }

  /* ── hologram: photo → luminance + edges → blue ramp, masked by a pose silhouette ── */
  function crop(p) {
    const kp = p.kp, pts = kp ? Object.values(kp).filter(ok) : [];
    const F = kp && frame(kp);
    if (!F || pts.length < 6) return { x: 0, y: 0, w: p.w, h: p.h };
    const ys = pts.map((q) => q.y), xs = pts.map((q) => q.x);
    let top = Math.min(F.top, ...ys) - F.T * 0.35, bot = Math.max(...ys) + F.T * 0.28;
    top = Math.max(0, top); bot = Math.min(p.h, bot);
    const h = bot - top, cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    let w = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.6, h * 0.66);
    w = Math.min(w, p.w);
    const x = clamp(cx - w / 2, 0, p.w - w);
    return { x, y: top, w, h };
  }
  const RAMP = [[0, [2, 8, 30]], [0.3, [10, 40, 140]], [0.55, [31, 91, 255]], [0.78, [96, 200, 255]], [1, [236, 248, 255]]];
  function ramp(v) { for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) { const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i], t = (v - a) / (b - a); return ca.map((c, j) => c + (cb[j] - c) * t); } return RAMP[RAMP.length - 1][1]; }
  function silhouette(ctx, kp, F, scale) {
    ctx.fillStyle = ctx.strokeStyle = '#fff'; ctx.lineCap = ctx.lineJoin = 'round';
    const W = F.W;
    limbs(kp, F).forEach(({ a, b, w }) => { ctx.lineWidth = w * 1.05; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    ['left', 'right'].forEach((s) => { const an = kp[s + '_ankle'], kn = kp[s + '_knee']; if (ok(an) && ok(kn)) { const v = V(kn, an), L = len(v); ctx.lineWidth = W * 0.22; ctx.beginPath(); ctx.moveTo(an.x, an.y); ctx.lineTo(an.x + v.x / L * W * 0.2, an.y + v.y / L * W * 0.2); ctx.stroke(); } });
    ['left', 'right'].forEach((s) => { const w = kp[s + '_wrist'], e = kp[s + '_elbow']; if (ok(w) && ok(e)) { const v = V(e, w), L = len(v); ctx.lineWidth = W * 0.2; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + v.x / L * W * 0.25, w.y + v.y / L * W * 0.25); ctx.stroke(); } });
    const c = (u, v) => toPx(F, u, v);
    const poly = [c(-1.05, 0.02), c(1.05, 0.02), c(0.95, 0.5), c(0.85, 1.08), c(-0.85, 1.08), c(-0.95, 0.5)];
    ctx.lineWidth = W * 0.18; ctx.beginPath(); poly.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = W * 0.32; ctx.beginPath(); ctx.moveTo(F.S.x, F.S.y); ctx.lineTo(F.hc.x, F.hc.y); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(F.hc.x, F.hc.y - F.hr * 0.1, F.hr * 0.95, F.hr * 1.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  function renderHolo(p, img) {
    const C = p.crop, Hpx = 900, sc = Hpx / C.h, Wpx = Math.round(C.w * sc);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const src = mk(Wpx, Hpx), sx = src.getContext('2d', { willReadFrequently: true });
    sx.drawImage(img, C.x, C.y, C.w, C.h, 0, 0, Wpx, Hpx);
    const id = sx.getImageData(0, 0, Wpx, Hpx), d = id.data, N = Wpx * Hpx;
    // mask
    const mc = mk(Wpx, Hpx), mx = mc.getContext('2d', { willReadFrequently: true });
    const kpc = p.kpc, F = kpc && frame(kpc);
    if (F) { mx.filter = `blur(${Math.max(4, F.W * 0.07)}px)`; silhouette(mx, kpc, F); mx.filter = 'none'; }
    else { const g = mx.createRadialGradient(Wpx / 2, Hpx / 2, Hpx * 0.1, Wpx / 2, Hpx / 2, Hpx * 0.55); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); mx.fillStyle = g; mx.fillRect(0, 0, Wpx, Hpx); }
    const md = mx.getImageData(0, 0, Wpx, Hpx).data;
    // luminance + robust contrast inside the mask
    const L = new Float32Array(N), hist = new Uint32Array(256); let cnt = 0;
    for (let i = 0; i < N; i++) { const l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11); L[i] = l / 255; if (md[i * 4 + 3] > 128) { hist[l | 0]++; cnt++; } }
    let lo = 0, hi = 255, acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc < cnt * 0.02) lo = i; if (acc < cnt * 0.98) hi = i; }
    lo /= 255; hi = Math.max(lo + 0.1, hi / 255);
    const out = sx.createImageData(Wpx, Hpx), o = out.data;
    for (let y = 0; y < Hpx; y++) for (let x = 0; x < Wpx; x++) {
      const i = y * Wpx + x, m = md[i * 4 + 3] / 255;
      const l = clamp((L[i] - lo) / (hi - lo), 0, 1);
      let e = 0;
      if (x > 0 && y > 0 && x < Wpx - 1 && y < Hpx - 1) {
        const a = L[i - Wpx - 1], b = L[i - Wpx], c = L[i - Wpx + 1], dd = L[i - 1], f = L[i + 1], g = L[i + Wpx - 1], h = L[i + Wpx], k = L[i + Wpx + 1];
        const gx = -a - 2 * dd - g + c + 2 * f + k, gy = -a - 2 * b - c + g + 2 * h + k; e = clamp(Math.hypot(gx, gy) * 2.4, 0, 1);
      }
      let v = clamp((0.22 + 0.5 * l) + e * 0.75, 0, 1);
      v = v * m + v * 0.1 * (1 - m);
      const [r, gg, bb] = ramp(v);
      o[i * 4] = r; o[i * 4 + 1] = gg; o[i * 4 + 2] = bb; o[i * 4 + 3] = 255 * clamp(0.03 + m * (0.9 + e * 0.3), 0, 1);
    }
    const res = mk(Wpx, Hpx), rx = res.getContext('2d');
    sx.putImageData(out, 0, 0);
    rx.drawImage(src, 0, 0);
    // wireframe mesh clipped to the body
    const mesh = mk(Wpx, Hpx), mm = mesh.getContext('2d');
    mm.strokeStyle = 'rgba(150, 215, 255, .26)'; mm.lineWidth = 1;
    for (let x = 0; x < Wpx; x += 12) { mm.beginPath(); mm.moveTo(x + .5, 0); mm.lineTo(x + .5, Hpx); mm.stroke(); }
    for (let y = 0; y < Hpx; y += 12) { mm.beginPath(); mm.moveTo(0, y + .5); mm.lineTo(Wpx, y + .5); mm.stroke(); }
    mm.globalCompositeOperation = 'destination-in'; mm.drawImage(mc, 0, 0);
    rx.globalCompositeOperation = 'lighter'; rx.drawImage(mesh, 0, 0);
    // bloom
    rx.globalAlpha = 0.45; rx.filter = 'blur(10px)'; rx.drawImage(src, 0, 0); rx.filter = 'none'; rx.globalAlpha = 1;
    rx.globalCompositeOperation = 'source-over';
    // scanlines + a couple of glitch slices
    rx.globalCompositeOperation = 'source-atop'; rx.fillStyle = 'rgba(0, 6, 24, .22)'; for (let y = 0; y < Hpx; y += 4) rx.fillRect(0, y, Wpx, 1); rx.globalCompositeOperation = 'source-over';
    let seed = [...p.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 3; i++) { const y = Math.floor(Hpx * (0.15 + rnd() * 0.7)), h = 3 + Math.floor(rnd() * 8), dx = Math.round((rnd() - 0.5) * 18); const sl = rx.getImageData(0, y, Wpx, h); rx.putImageData(sl, dx, y); }
    return res;
  }

  /* ── overlay SVG (hologram + anatomy) in crop pixel space ────────── */
  function statusOf(systems, sys) { const s = systems.find((x) => x.sy === sys); return s ? s : { status: 'good', score: 100 }; }
  function overlay(p, systems, style) {
    const kp = p.kpc, F = kp && frame(kp), W = p.cw, H = 900;
    if (!F) return `<svg class="scan-ov" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>`;
    const TM = torsoM(F), L = style === 'anatomy' ? Scan.layers : { muscle: false, organs: true, skeleton: true };
    const nss = 'vector-effect="non-scaling-stroke"';
    const st = (o) => statusOf(systems, o.sys);
    const organ = (k, path, extra = '') => { const o = ORGANS.find((x) => x.k === k), s = st(o); return `<g class="og og-${k} st-${s.status}" data-act="go-sys" data-sys="${esc(o.sys)}" ${extra}>${path}<title>${esc(o.label)} · ${esc(o.sys)} ${Math.round(s.score)}</title></g>`; };
    let g = '';
    // muscle (anatomy only)
    if (L.muscle) {
      const pecs = `<path d="M-0.04 0.06 C-0.4 0.02 -0.86 0.06 -0.92 0.16 C-0.86 0.34 -0.4 0.42 -0.06 0.34 Z"/><path d="M0.04 0.06 C0.4 0.02 0.86 0.06 0.92 0.16 C0.86 0.34 0.4 0.42 0.06 0.34 Z"/>`;
      const abs = Array.from({ length: 4 }, (_, r) => [-1, 1].map((sx) => `<rect x="${sx < 0 ? -0.27 : 0.03}" y="${0.42 + r * 0.13}" width="0.24" height="0.115" rx="0.05"/>`).join('')).join('');
      const obl = `<path d="M-0.34 0.4 C-0.7 0.44 -0.86 0.7 -0.8 0.96 L-0.32 0.96 Z"/><path d="M0.34 0.4 C0.7 0.44 0.86 0.7 0.8 0.96 L0.32 0.96 Z"/>`;
      const traps = `<path d="M-0.18 -0.22 C-0.5 -0.06 -0.9 -0.02 -1 0.06 L1 0.06 C0.9 -0.02 0.5 -0.06 0.18 -0.22 Z"/>`;
      const delts = ['left', 'right'].map((s) => { const sh = kp[s + '_shoulder'], el = kp[s + '_elbow']; if (!ok(sh) || !ok(el)) return ''; const v = V(sh, el), a = { x: sh.x - v.x * 0.12, y: sh.y - v.y * 0.12 }, b = { x: sh.x + v.x * 0.42, y: sh.y + v.y * 0.42 }; return `<path transform="${segM(a, b, F.W * 0.42)}" d="${SPINDLE}"/>`; }).join('');
      const bellies = limbs(kp, F).map(({ a, b, w, m }) => { const t0 = m === 'calf' ? 0.04 : m === 'forearm' ? 0.02 : 0.1, t1 = m === 'calf' ? 0.7 : m === 'forearm' ? 0.85 : 0.92; const A = { x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 }, B = { x: a.x + (b.x - a.x) * t1, y: a.y + (b.y - a.y) * t1 }; return `<path transform="${segM(A, B, w * 1.02)}" d="${SPINDLE}"/>`; }).join('');
      g += `<g class="ly-muscle"><g transform="${TM}">${traps}${obl}${pecs}${abs}</g>${delts}${bellies}</g>`;
    }
    if (L.skeleton) {
      const bones = limbs(kp, F).map(({ a, b }) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('');
      const joints = Object.entries(kp).filter(([n, q]) => ok(q) && !/eye|ear|nose/.test(n)).map(([, q]) => `<circle cx="${q.x}" cy="${q.y}" r="${F.W * 0.035}"/>`).join('');
      g += `<g class="ly-bone"><g transform="${TM}"><g ${nss}>${RIBS}<path d="M0 -0.3 L0 0.92" class="spine"/><path d="M-0.9 0.02 L0.9 0.02"/><path d="${PELVIS}"/></g></g>${bones}${joints}
        <ellipse cx="${F.hc.x}" cy="${F.hc.y - F.hr * 0.12}" rx="${F.hr * 0.72}" ry="${F.hr * 0.9}"/></g>`;
    }
    if (L.organs) {
      const br = ORGANS[0], bs = st(br);
      g += `<g class="ly-organ"><g transform="${TM}">
        ${organ('lungs', `<path d="${LUNG_R}" ${nss}/><path d="${LUNG_L}" ${nss}/>`)}
        ${organ('liver', `<path d="${LIVER}" ${nss}/>${KIDNEYS.replace(/\/>/g, ` ${nss}/>`)}`)}
        ${organ('stomach', `<path d="M0.02 -0.3 C0.04 0.1 0.12 0.3 0.2 0.48" class="eso" fill="none" ${nss}/><path d="${STOMACH}" ${nss}/><path d="${COLON}" class="colon" fill="none" ${nss}/><path d="${SMALL}" class="small" fill="none" ${nss}/>`)}
        ${organ('pancreas', `<path d="${PANCREAS}" ${nss}/>`)}
        ${organ('heart', `<path d="${HEART}" ${nss}/>`)}
        ${organ('thyroid', THYROID.replace(/\/>/g, ` ${nss}/>`))}
        </g>
        <g class="og og-brain st-${bs.status}" data-act="go-sys" data-sys="${esc(br.sys)}"><path d="M${F.hc.x - F.hr * 0.6} ${F.hc.y - F.hr * 0.1} C${F.hc.x - F.hr * 0.7} ${F.hc.y - F.hr * 1.05} ${F.hc.x + F.hr * 0.7} ${F.hc.y - F.hr * 1.05} ${F.hc.x + F.hr * 0.6} ${F.hc.y - F.hr * 0.1} C${F.hc.x + F.hr * 0.3} ${F.hc.y + F.hr * 0.05} ${F.hc.x - F.hr * 0.3} ${F.hc.y + F.hr * 0.05} ${F.hc.x - F.hr * 0.6} ${F.hc.y - F.hr * 0.1} Z"/><title>Brain · Hormonal axis ${Math.round(bs.score)}</title></g></g>`;
    }
    // callouts: organs (holo) or layer names (anatomy)
    let labels = '';
    if (L.organs) {
      const fs = Math.max(16, W * 0.03), items = ORGANS.filter((o) => !o.hide).map((o) => { const a = o.head ? { x: F.hc.x, y: F.hc.y - F.hr * 0.5 } : toPx(F, o.at[0], o.at[1]), s = st(o); return { o, a, s }; });
      const left = [], right = []; items.forEach((it) => (it.a.x < F.S.x ? left : right).push(it));
      [[left, -1], [right, 1]].forEach(([arr, side]) => {
        arr.sort((a, b) => a.a.y - b.a.y); let lastY = -1e9;
        arr.forEach((it) => {
          const y = Math.max(it.a.y, lastY + fs * 2.4); lastY = y;
          const x = side < 0 ? fs * 0.6 : W - fs * 0.6, anchor = side < 0 ? 'start' : 'end';
          const ex = side < 0 ? Math.min(it.a.x - fs, x + fs * 7.6) : Math.max(it.a.x + fs, x - fs * 7.6);
          labels += `<g class="cl st-${it.s.status}" data-act="go-sys" data-sys="${esc(it.o.sys)}">
            <path d="M${it.a.x} ${it.a.y} L${ex} ${y} L${x + (side < 0 ? fs * 7 : -fs * 7)} ${y}" fill="none"/><circle cx="${it.a.x}" cy="${it.a.y}" r="${fs * 0.22}"/>
            <text x="${x}" y="${y - fs * 0.35}" text-anchor="${anchor}" font-size="${fs}">${esc(it.o.label)}</text>
            <text class="cl-sub" x="${x}" y="${y + fs * 0.95}" text-anchor="${anchor}" font-size="${fs * 0.78}">${esc(it.o.sys)} · ${Math.round(it.s.score)}</text></g>`;
        });
      });
    }
    const halo = style === 'holo' ? `<g class="halo"><ellipse cx="${F.hc.x}" cy="${Math.max(F.W * 0.2, F.top - F.hr * 0.6)}" rx="${F.W * 0.95}" ry="${F.W * 0.16}"/></g>` : '';
    return `<svg class="scan-ov ov-${style}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${style === 'holo' ? 'Hologram' : 'Anatomy layers'} of your progress photo"><defs><linearGradient id="mk-mus" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6e1c18"/><stop offset=".42" stop-color="#c9584c"/><stop offset=".58" stop-color="#b84a40"/><stop offset="1" stop-color="#6e1c18"/></linearGradient><radialGradient id="mk-org" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>${halo}${g}${labels}</svg>`;
  }

  /* ── stage center per mode ───────────────────────────────────────── */
  function modeSeg() {
    const b = (m, label) => `<button data-act="scan-mode" data-mode="${m}" aria-pressed="${Scan.mode === m}">${label}</button>`;
    return `<div class="cc-modes" role="group" aria-label="Command center view">${b('3d', '3D body')}${b('camera', `${icon('upload', 13)} Camera`)}${b('holo', 'Photo hologram')}${b('anatomy', 'Photo layers')}</div>`;
  }
  const fileBtns = (cls = 'cam-btn') => `<label class="${cls}">${icon('upload', 14)} Take photo<input type="file" accept="image/*" capture="user" data-change="scan-file"></label>
    <label class="${cls} ghost">Upload<input type="file" accept="image/*" data-change="scan-file"></label>`;

  function center(s, sc, systems, figure) {
    const p = curPhoto();
    if (Scan.mode === '3d') return '<div class="a3d" data-a3d="compact" data-systems="skin,cardiovascular" aria-label="3D body"></div>';
    if (Scan.mode === 'camera') return cameraView(p);
    if (!p) return `${figure}<div class="scan-cta">${Scan.mode === 'anatomy' ? 'Add a progress photo to peel back your own anatomy layers.' : 'Add a progress photo to see your own hologram.'}<div class="scan-cta-b">${fileBtns('gc-add')}</div></div>`;
    if (!p.kp) return `<div class="scan-wrap"><img class="scan-img" src="${urlOf(p)}" alt="Progress photo"><div class="scan-busy">${esc(Scan.status || 'Scanning pose…')}</div></div>`;
    const style = Scan.mode;
    return `<div class="scan-wrap sw-${style}" style="--ar:${p.cw} / 900">
      ${style === 'holo' ? `<canvas class="scan-holo" width="${p.cw}" height="900" data-photo="${esc(p.id)}"></canvas>`
        : `<div class="scan-base" style="background-image:url('${urlOf(p)}');background-size:${(p.w / p.crop.w * 100).toFixed(2)}% auto;background-position:${(p.crop.x / Math.max(1, p.w - p.crop.w) * 100).toFixed(2)}% ${(p.crop.y / Math.max(1, p.h - p.crop.h) * 100).toFixed(2)}%;opacity:${Scan.layers.skin ? Scan.skin : 0.12}"></div>`}
      ${overlay(p, systems, style)}
      ${style === 'holo' ? '<div class="cc-scan" aria-hidden="true"></div>' : ''}
      </div>
      ${style === 'anatomy' ? layerBar() : ''}`;
  }
  function layerBar() {
    const c = (k, label) => `<button class="lyr ly-${k}" data-act="scan-layer" data-layer="${k}" aria-pressed="${!!Scan.layers[k]}">${label}</button>`;
    return `<div class="layer-bar">${c('skin', 'Skin')}${c('muscle', 'Muscle')}${c('organs', 'Organs')}${c('skeleton', 'Skeleton')}
      <label class="lyr-range">Peel <input type="range" min="0" max="100" value="${Math.round((1 - Scan.skin) * 100)}" data-change="scan-peel" aria-label="Peel skin layer"></label></div>`;
  }
  function cameraView(p) {
    const live = !!Scan.stream;
    const strip = Scan.photos.slice().reverse().map((q) => `<button class="thumb ${q.id === Scan.cur ? 'on' : ''}" data-act="scan-pick" data-id="${esc(q.id)}" aria-label="Photo from ${esc(new Date(q.date).toLocaleDateString())}"><img src="${urlOf(q)}" alt=""><span>${esc(new Date(q.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</span></button>`).join('');
    const body = live ? `<video class="cam-video" autoplay playsinline muted></video><div class="cam-guide" aria-hidden="true"></div>`
      : p ? `<img class="cam-photo" src="${urlOf(p)}" alt="Progress photo from ${esc(new Date(p.date).toLocaleDateString())}"><span class="cam-date num">${esc(new Date(p.date).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }))}</span>`
      : `<div class="cam-empty"><div class="cam-guide" aria-hidden="true"></div><p><b>Progress photo</b>Stand 2–3 m back, full body in frame, facing the camera in fitted clothes and even light. Same spot, same time of day each week.</p></div>`;
    return `<div class="cam">
      <div class="cam-view">${body}</div>
      <div class="cam-bar">
        ${live ? `<button class="cam-btn" data-act="scan-snap">Capture</button><button class="cam-btn ghost" data-act="scan-live">Stop camera</button>`
          : `${fileBtns()}<button class="cam-btn ghost" data-act="scan-live">Live camera</button>${p ? `<button class="cam-btn ghost danger" data-act="scan-del" data-id="${esc(p.id)}">Delete</button>` : ''}`}
      </div>
      ${Scan.status ? `<p class="cam-status">${esc(Scan.status)}</p>` : ''}
      ${strip ? `<div class="cam-strip">${strip}</div>` : ''}
      <p class="cam-note">${Scan.persistent ? 'Photos stay on this device.' : "This browser won't keep photos, so they last until you close the page."} Only pose measurements, never the photo, go to Myo when you ask for an insight.</p>
    </div>`;
  }

  /* ── insight card under the stage ────────────────────────────────── */
  function insight(s, sc, systems) {
    const p = curPhoto();
    if (!p || !p.kp) return '';
    const m = p.metrics || { items: [] };
    const first = Scan.photos.find((q) => q.metrics && q.metrics.view === 'front' && q.id !== p.id && q.date < p.date);
    const tp = m.items.find((x) => x.k === 'taper'), tp0 = first && first.metrics.items.find((x) => x.k === 'taper');
    const days = first ? Math.round((new Date(p.date) - new Date(first.date)) / 864e5) : 0;
    const chips = m.items.map((x) => `<div class="mt st-${x.status}"><span>${esc(x.label)}</span><b class="num">${x.value}${esc(x.unit)}</b><em>${esc(x.note)}</em></div>`).join('');
    const organs = ORGANS.filter((o) => !o.hide).map((o) => { const st = statusOf(systems, o.sys); return `<button class="org-chip st-${st.status}" data-act="go-sys" data-sys="${esc(o.sys)}"><i></i>${esc(o.label)}<b class="num">${Math.round(st.score)}</b></button>`; }).join('');
    const ai = Scan.ai[p.id] || p.ai;
    return `<section class="card scan-insight">
      <div class="card-h"><h2>Body scan insight</h2><span class="muted small">${esc(new Date(p.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }))} · ${m.view === 'front' ? 'front view' : m.view === 'side' ? 'side view' : 'pose not found'}</span></div>
      ${chips ? `<div class="mt-row">${chips}${tp && tp0 ? `<div class="mt st-info"><span>Since ${esc(new Date(first.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</span><b class="num">${tp.value - tp0.value >= 0 ? '+' : ''}${f1(tp.value - tp0.value)}×</b><em>V-taper over ${days} days</em></div>` : ''}</div>`
        : `<p class="muted">${m.view === 'none' ? 'The scan could not find your shoulders and hips. Retake the photo with your whole body in frame.' : 'Side view found. Take a front-on photo for symmetry and proportion checks.'}</p>`}
      <div class="org-row">${organs}</div>
      <div class="scan-ai">${ai ? `<p>${esc(ai).replace(/\n\n/g, '</p><p>')}</p>` : `<p class="muted">${esc(offlineInsight(s, sc, systems, p))}</p>`}
        <button class="btn" data-act="scan-ai" ${Scan.busy ? 'disabled' : ''}>${icon('coach', 15)} ${Scan.busy ? 'Myo is reading your scan…' : ai ? 'Ask Myo again' : 'Ask Myo for a scan insight'}</button></div>
      <p class="fine">Posture and proportion come from 17 points found on your photo. Organ colours reflect your blood work.</p>
    </section>`;
  }
  function offlineInsight(s, sc, systems, p) {
    const m = p.metrics || { items: [] }, off = m.items.filter((x) => x.status === 'warn' || x.status === 'bad');
    const worst = systems.filter((x) => x.status !== 'good').sort((a, b) => a.score - b.score)[0];
    const parts = [];
    parts.push(off.length ? `${off.map((x) => `${x.label.toLowerCase()} (${x.note.toLowerCase()})`).join(' and ')} stood out in this photo.` : 'Posture looks balanced in this photo.');
    if (off.some((x) => x.k === 'shoulders')) parts.push('Matches the shoulder elevation AR-Vision flagged on the press, so keep the band external rotations before pressing.');
    if (worst) parts.push(`On the inside, ${worst.sy.toLowerCase()} is your weakest system at ${Math.round(worst.score)}.`);
    parts.push('Retake from the same spot weekly to track change.');
    return parts.join(' ');
  }

  /* ── pipeline: file → downscaled JPEG → pose → metrics ───────────── */
  const loadImg = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("That file couldn't be opened as an image.")); i.src = url; });
  async function addPhoto(blobIn) {
    if (Scan.busy) return;
    Scan.busy = true; Scan.status = 'Preparing photo…'; OS.render();
    try {
      const u = URL.createObjectURL(blobIn), img = await loadImg(u);
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(u);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
      const rec = { id: 'ph' + Date.now().toString(36), date: new Date().toISOString(), w, h, blob, kp: null };
      Scan.photos.push(rec); Scan.cur = rec.id; OS.render();
      await analyse(rec, c);
      await save(rec);
      Scan.status = '';
      OS.toast(rec.metrics.view === 'none' ? 'Photo saved. No full body found for the scan.' : 'Scan ready');
    } catch (e) { Scan.status = (e && e.message) || 'Scan failed.'; }
    Scan.busy = false; OS.render();
  }
  async function analyse(rec, canvas) {
    Scan.status = 'Loading pose model…'; OS.render();
    await OS.Pose.load((t) => { Scan.status = t; const el = document.querySelector('.scan-busy, .cam-status'); if (el) el.textContent = t; });
    Scan.status = 'Scanning pose…';
    rec.kp = await OS.Pose.estimate(canvas, rec.w, rec.h);
    derive(rec);
  }
  function derive(rec) {
    rec.metrics = metrics(rec.kp);
    rec.crop = crop(rec);
    const s = 900 / rec.crop.h; rec.cw = Math.round(rec.crop.w * s);
    rec.kpc = {}; Object.entries(rec.kp).forEach(([n, q]) => { rec.kpc[n] = { x: (q.x - rec.crop.x) * s, y: (q.y - rec.crop.y) * s, score: q.score }; });
  }

  /* ── actions ─────────────────────────────────────────────────────── */
  OS.act('scan-mode', (el) => { Scan.mode = el.dataset.mode; if (Scan.mode !== 'camera') stopLive(); saveUI(); OS.render(); });
  OS.act('scan-layer', (el) => { const k = el.dataset.layer; Scan.layers[k] = !Scan.layers[k]; saveUI(); OS.render(); });
  OS.change('scan-peel', (el) => { Scan.skin = 1 - el.value / 100; saveUI(); const b = document.querySelector('.scan-base'); if (b) b.style.opacity = Scan.layers.skin ? Scan.skin : 0.12; });
  OS.change('scan-file', (el) => { const f = el.files && el.files[0]; el.value = ''; if (f) { stopLive(); addPhoto(f); } });
  OS.act('scan-pick', (el) => { Scan.cur = el.dataset.id; OS.render(); });
  OS.act('scan-del', async (el) => {
    const id = el.dataset.id, p = Scan.photos.find((q) => q.id === id); if (!p) return;
    if (!confirm('Delete this progress photo from this device? This cannot be undone.')) return;
    Scan.photos = Scan.photos.filter((q) => q.id !== id); if (Scan.urls[id]) URL.revokeObjectURL(Scan.urls[id]); delete Scan.urls[id]; delete Scan.holo[id];
    try { await DB.del(id); } catch {}
    Scan.cur = Scan.photos.length ? Scan.photos[Scan.photos.length - 1].id : null; OS.render();
  });
  function stopLive() { if (Scan.stream) { Scan.stream.getTracks().forEach((t) => t.stop()); Scan.stream = null; } }
  OS.act('scan-live', async () => {
    if (Scan.stream) { stopLive(); OS.render(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { Scan.status = "This view can't use a camera. Use Take photo or Upload instead."; OS.render(); return; }
    try { Scan.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }); Scan.status = ''; }
    catch (e) { Scan.status = e && e.name === 'NotAllowedError' ? 'Camera access was blocked. Allow it in your browser, or use Take photo or Upload.' : "This view can't open a camera. Use Take photo or Upload instead."; }
    OS.render();
  });
  OS.act('scan-snap', async () => {
    const v = document.querySelector('.cam-video'); if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)); stopLive(); addPhoto(blob);
  });
  OS.act('scan-ai', async () => {
    const p = curPhoto(); if (!p || Scan.busy) return;
    const s = OS.state, sc = OS.scores(s), systems = OS.ui.systemsOf(s, sc);
    const sample = OS.caps && OS.caps.sample;
    if (!sample) { Scan.ai[p.id] = offlineInsight(s, sc, systems, p) + ((window.MYO_CONFIG || {}).myoAi === 'off' ? '\n\nAnswered on this device by Myo\'s built-in coach.' : '\n\nOffline coach. Open Myo in Claude for the full read.'); OS.render(); return; }
    Scan.busy = true; OS.render();
    const first = Scan.photos.find((q) => q.metrics && q.id !== p.id && q.date < p.date);
    const data = {
      photo_date: p.date.slice(0, 10), view: p.metrics.view, posture: p.metrics.items.map(({ label, value, unit, note, status }) => ({ label, value: value + unit, note, status })),
      earlier_photo: first ? { date: first.date.slice(0, 10), posture: first.metrics.items.map(({ label, value, unit }) => ({ label, value: value + unit })) } : null,
      systems: systems.map((x) => ({ system: x.sy, score: Math.round(x.score), status: x.status })),
      readiness: sc.readiness, goal: s.profile.goal, ar_vision_note: 'Left shoulder elevation flagged on the APS shoulder press last session.'
    };
    const prompt = `You are Myo, the AI inside the Myo app (built on Myokinetics OS). A member took a progress photo; on-device pose estimation produced the measurements below (you do not see the photo). Write a short body-scan insight in 3 short paragraphs, plain text, no headings or lists: 1) what the posture and proportion numbers say, including change versus the earlier photo if given; 2) how that connects to their biomarker systems and training (be careful: organ status comes from blood labs, not imaging); 3) the two most useful actions this week. Under 140 words. Speak as their performance physiologist: confident, specific, aimed at peak. Optimise; do not diagnose disease.\n\nDATA:\n${JSON.stringify(data)}`;
    try { const r = await sample(prompt, { cache: false, modelTier: 'quick' }); p.ai = Scan.ai[p.id] = (r.text || '').trim(); save(p); }
    catch (e) { Scan.ai[p.id] = offlineInsight(s, sc, systems, p) + (e && e.code === 'not_granted' ? '\n\nAI access was declined, so this is the offline read.' : '\n\nMyo is unavailable right now, so this is the offline read.'); }
    Scan.busy = false; OS.render();
  });
  OS.on('route', (name) => { if (name !== 'today') stopLive(); });

  /* ── mount: paint hologram canvas, attach live stream ────────────── */
  function mount(root) {
    const cv = root.querySelector('canvas.scan-holo');
    if (cv) {
      const p = Scan.photos.find((q) => q.id === cv.dataset.photo);
      const paint = (src) => cv.getContext('2d').drawImage(src, 0, 0);
      if (Scan.holo[p.id]) paint(Scan.holo[p.id]);
      else loadImg(urlOf(p)).then((img) => { const k = img.naturalWidth / p.w; const pp = Object.assign({}, p, { crop: { x: p.crop.x * k, y: p.crop.y * k, w: p.crop.w * k, h: p.crop.h * k } }); Scan.holo[p.id] = renderHolo(pp, img); if (cv.isConnected) paint(Scan.holo[p.id]); }).catch(() => {});
    }
    const v = root.querySelector('.cam-video'); if (v && Scan.stream) v.srcObject = Scan.stream;
  }

  OS.Scan = Object.assign(Scan, { modeSeg, center, insight, mount });
  if (window.indexedDB) loadPhotos(); else { Scan.persistent = false; Scan.ready = true; }
  // re-derive crop / metrics if a stored record predates a geometry change
  Scan._derive = derive;
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — ATHLETE BUILDER: turn a member into any athlete type ═══
   Inputs: genetic profile (11 performance SNPs, parsed on-device from a 23andMe / AncestryDNA raw file),
   biomarkers, wearables, training loads, body-scan proportions, Lumen-style breath readings.
   Output: fit per archetype, capacity gaps, a 12-week phased protocol, fuel, stack, recovery, benchmarks,
   and a full plan written by Myo. */
(function () {
  'use strict';
  const { esc, clamp, icon, pill, dayKey, addDays, targets, markerEval, fmt } = OS;

  /* ── qualities + archetypes ──────────────────────────────────────── */
  const Q = [['strength', 'Strength'], ['power', 'Power'], ['hypertrophy', 'Muscle'], ['aerobic', 'Aerobic'], ['anaerobic', 'Anaerobic'], ['mobility', 'Mobility'], ['relative', 'Strength : weight']];
  const ARCH = {
    crossfit: {
      name: 'CrossFitter', tag: 'Mixed-modal work capacity', glyph: 'CF',
      demand: { strength: .8, power: .85, hypertrophy: .5, aerobic: .8, anaerobic: 1, mobility: .75, relative: .85 },
      bf: '10–14%', protein: 2.0, carbs: 5, perWeek: 5,
      phases: [['Base capacity', 'Aerobic base, gymnastics volume, squat and press strength'], ['Strength + skill', 'Heavy barbell, muscle-ups, handstand work, threshold intervals'], ['Intensity', 'Benchmark WODs, competition simulations, peak and taper']],
      week: [['Mon', 'Strength: back squat 5×5 + gymnastics EMOM 12'], ['Tue', 'Engine: 5×4 min row/bike at threshold'], ['Wed', 'APS Shoulder Press 4×6 (AR-Vision) + short metcon'], ['Thu', 'Recovery: zone 2 40 min + mobility'], ['Fri', 'Olympic lifting + couplet metcon (Fran-style)'], ['Sat', 'Long chipper 25–35 min, mixed modal'], ['Sun', 'Rest']],
      stack: ['Creatine monohydrate 5 g daily', 'Beta-alanine 3.2 g daily, split doses', 'Electrolytes 500–1,000 mg sodium in training'],
      bench: [['fran', 'Fran', 'min:sec'], ['row2k', '2k row', 'min:sec'], ['bsq', 'Back squat 1RM', 'lb'], ['pullups', 'Max strict pull-ups', 'reps']]
    },
    runner: {
      name: 'Runner', tag: 'Aerobic engine, economy, durability', glyph: 'RN',
      demand: { strength: .45, power: .4, hypertrophy: .15, aerobic: 1, anaerobic: .6, mobility: .5, relative: .75 },
      bf: '8–12%', protein: 1.7, carbs: 7, perWeek: 6,
      phases: [['Aerobic base', '80% easy volume, strides, strength twice a week'], ['Threshold', 'Tempo and cruise intervals, hill repeats, long run growth'], ['Race-specific', 'VO₂max intervals, race-pace work, 10-day taper']],
      week: [['Mon', 'Easy 45 min + strides'], ['Tue', 'Threshold: 4×8 min at LT pace'], ['Wed', 'Easy 40 min + ISO Flow single-leg strength'], ['Thu', 'VO₂max: 6×3 min hard, 2 min jog'], ['Fri', 'Rest or 30 min easy'], ['Sat', 'Long run 90–120 min, last 20 at marathon pace'], ['Sun', 'Easy 40 min + mobility']],
      stack: ['Dietary nitrate 6–8 mmol (beetroot) 2–3 h before key sessions', 'Electrolytes with long runs', 'Iron only if ferritin drops below 50'],
      bench: [['5k', '5k', 'min:sec'], ['10k', '10k', 'min:sec'], ['lt', 'Threshold pace', 'min/km'], ['vo2', 'VO₂max estimate', 'ml/kg/min']]
    },
    bodybuilder: {
      name: 'Bodybuilder', tag: 'Muscle, symmetry, conditioning', glyph: 'BB',
      demand: { strength: .6, power: .3, hypertrophy: 1, aerobic: .35, anaerobic: .4, mobility: .4, relative: .3 },
      bf: 'Off-season 10–13%, stage 5–7%', protein: 2.2, carbs: 4.5, perWeek: 5,
      phases: [['Accumulation', '12–20 hard sets per muscle a week, RIR 2–3, lagging parts first'], ['Intensification', 'Lengthened partials, drop sets, RIR 0–1, deload week 8'], ['Peak / mini-cut', '0.5–0.75% bodyweight loss a week, keep volume, posing practice']],
      week: [['Mon', 'Push: APS Shoulder Press + incline press + ISO Flow fly'], ['Tue', 'Pull: rows, pulldowns, rear delts'], ['Wed', 'Legs: squat pattern, hinge, calves'], ['Thu', 'Zone 2 30 min + posing'], ['Fri', 'Upper: lagging parts priority'], ['Sat', 'Lower: hamstrings and glutes priority'], ['Sun', 'Rest']],
      stack: ['Creatine monohydrate 5 g daily', 'Whey or EAA 30–40 g around training', 'Caffeine pre-training as tolerated'],
      bench: [['weight', 'Bodyweight', 'kg'], ['waist', 'Waist', 'cm'], ['arm', 'Arm (flexed)', 'cm'], ['taper', 'Shoulder : hip (body scan)', '×']]
    },
    powerlifter: {
      name: 'Powerlifter', tag: 'Max squat, bench, deadlift', glyph: 'PL',
      demand: { strength: 1, power: .7, hypertrophy: .6, aerobic: .25, anaerobic: .4, mobility: .5, relative: .5 },
      bf: 'Weight-class driven, 12–18%', protein: 2.0, carbs: 4, perWeek: 4,
      phases: [['Hypertrophy base', 'Competition lifts at 65–75%, back-off volume, weak-point accessories'], ['Strength', '80–90% triples and doubles, paused variations'], ['Peak', 'Singles at 90–97%, openers, 7–10 day taper']],
      week: [['Mon', 'Squat 5×3 @ 80% (AR-Vision depth check) + accessories'], ['Tue', 'Bench 5×4 + APS Shoulder Press 3×8'], ['Wed', 'Rest or zone 2 25 min'], ['Thu', 'Deadlift 4×3 + ISO Flow posterior chain'], ['Fri', 'Bench variation + upper back'], ['Sat', 'Squat variation + conditioning 10 min'], ['Sun', 'Rest']],
      stack: ['Creatine monohydrate 5 g daily', 'Caffeine 3 mg/kg before top sets', 'Sodium and fluids up on heavy days'],
      bench: [['sq', 'Squat 1RM', 'lb'], ['bp', 'Bench 1RM', 'lb'], ['dl', 'Deadlift 1RM', 'lb'], ['bw', 'Bodyweight', 'kg']]
    },
    climber: {
      name: 'Climber', tag: 'Finger strength, pulling, strength-to-weight', glyph: 'CL',
      demand: { strength: .6, power: .7, hypertrophy: .15, aerobic: .55, anaerobic: .65, mobility: .85, relative: 1 },
      bf: '7–12%', protein: 1.8, carbs: 4.5, perWeek: 5,
      phases: [['Tendon + base', 'Hangboard repeaters at low load, volume climbing, antagonist work'], ['Max strength', 'Max hangs 20 mm, weighted pull-ups, limit bouldering'], ['Power endurance', '4×4s, linked circuits, projecting and redpoint']],
      week: [['Mon', 'Limit bouldering 90 min + max hangs'], ['Tue', 'ISO Flow antagonist push + shoulder health'], ['Wed', 'Aerobic capacity: ARC 3×20 min'], ['Thu', 'Rest + mobility (hips, shoulders)'], ['Fri', 'Weighted pull-ups + campus or power'], ['Sat', 'Project day outdoors or route volume'], ['Sun', 'Rest']],
      stack: ['Collagen 15 g + vitamin C 50 mg, 45 min before finger loading', 'Creatine monohydrate 3–5 g daily', 'Omega-3 2 g EPA + DHA'],
      bench: [['grade', 'Max boulder grade', 'V'], ['hang', 'Max hang 20 mm, 10 s', '% bodyweight'], ['wpu', 'Weighted pull-up 1RM', '% bodyweight'], ['route', 'Max route grade', 'YDS']]
    }
  };

  /* ── genetics: performance-associated SNPs, parsed locally ───────── */
  const GENES = [
    { id: 'actn3', gene: 'ACTN3', rs: 'rs1815739', eff: ['T'], gt: ['RR', 'RX', 'XX'], what: 'Fast-twitch fibre protein',
      say: ['Both copies of fast-twitch α-actinin-3: a power and sprint lean', 'Mixed: power and endurance both trainable', 'No α-actinin-3: endurance lean, more eccentric soreness'],
      fx: [{ power: .08, strength: .04 }, {}, { aerobic: .05, power: -.06 }], tw: [null, null, 'Extra 24 h after heavy eccentric or plyometric days; progress jumps slowly'] },
    { id: 'ace', gene: 'ACE', rs: 'rs4341', eff: ['C'], gt: ['D/D', 'I/D', 'I/I'], what: 'Blood-pressure enzyme (I/D proxy)',
      say: ['D/D: strength and power responders', 'I/D: balanced', 'I/I: endurance responders'], fx: [{ strength: .05, power: .03 }, {}, { aerobic: .06 }], tw: [null, null, null] },
    { id: 'ppargc1a', gene: 'PPARGC1A', rs: 'rs8192678', eff: ['T'], gt: ['Gly/Gly', 'Gly/Ser', 'Ser/Ser'], what: 'Mitochondria builder (PGC-1α)',
      say: ['Strong aerobic trainability', 'Typical aerobic response', 'Smaller aerobic response per session'], fx: [{ aerobic: .05 }, {}, { aerobic: -.04 }], tw: [null, null, 'Add 60–90 min zone 2 a week to get the same aerobic gain'] },
    { id: 'col5a1', gene: 'COL5A1', rs: 'rs12722', eff: ['T'], gt: ['CC', 'CT', 'TT'], what: 'Tendon and ligament collagen',
      say: ['Lower soft-tissue injury association', 'Typical', 'Stiffer tendons, higher soft-tissue injury association'], fx: [{ mobility: .03 }, {}, { mobility: -.04 }], tw: [null, null, 'Collagen 15 g + vitamin C before tendon loading; slower load progressions'] },
    { id: 'mct1', gene: 'SLC16A1 (MCT1)', rs: 'rs1049434', eff: ['T'], gt: ['AA', 'AT', 'TT'], what: 'Lactate transporter',
      say: ['Faster lactate clearance association', 'Typical', 'Slower lactate clearance association'], fx: [{ anaerobic: .05 }, {}, { anaerobic: -.04 }], tw: [null, null, 'Longer rest between glycolytic intervals (1:3 work:rest to start)'] },
    { id: 'ampd1', gene: 'AMPD1', rs: 'rs17602729', eff: ['A'], gt: ['GG', 'GA', 'AA'], what: 'Muscle energy recycling',
      say: ['Typical', 'One reduced-function copy: slower recovery from repeated sprints', 'Reduced function: slower high-intensity recovery'], fx: [{}, { anaerobic: -.02 }, { anaerobic: -.05 }], tw: [null, 'Keep 48 h between high-intensity days', 'Keep 48–72 h between high-intensity days'] },
    { id: 'cyp1a2', gene: 'CYP1A2', rs: 'rs762551', eff: ['C'], gt: ['AA', 'AC', 'CC'], what: 'Caffeine metabolism',
      say: ['Fast caffeine metaboliser: caffeine boosts performance', 'Slow metaboliser', 'Slow metaboliser'], fx: [{}, {}, {}], tw: ['Caffeine 3 mg/kg 45 min before key sessions', 'Caffeine 1–2 mg/kg, before noon only', 'Caffeine 1 mg/kg at most, or skip; before noon only'] },
    { id: 'comt', gene: 'COMT', rs: 'rs4680', eff: ['A'], gt: ['Val/Val', 'Val/Met', 'Met/Met'], what: 'Dopamine clearance',
      say: ['Thrives under pressure; may need more arousal to peak', 'Balanced', 'Stress- and stimulant-sensitive; sharp focus when calm'], fx: [{}, {}, {}], tw: ['Loud, high-arousal warm-ups before maximal efforts', null, 'Box breathing before competition; cap stimulants'] },
    { id: 'mthfr', gene: 'MTHFR', rs: 'rs1801133', eff: ['T', 'A'], gt: ['CC', 'CT', 'TT'], what: 'Folate metabolism (C677T)',
      say: ['Typical folate metabolism', 'Mildly reduced enzyme activity', 'Reduced enzyme activity; homocysteine tends to run high'], fx: [{}, {}, {}], tw: [null, 'Methylfolate 400 mcg if homocysteine is above 8', 'Methylfolate 800 mcg + methyl-B12 1,000 mcg; retest homocysteine'] },
    { id: 'gc', gene: 'GC', rs: 'rs2282679', eff: ['G'], gt: ['TT', 'TG', 'GG'], what: 'Vitamin D binding protein',
      say: ['Typical vitamin D levels', 'Tends to run lower vitamin D', 'Tends to run low vitamin D'], fx: [{}, {}, {}], tw: [null, 'Vitamin D3 5,000 IU, target 50–60 ng/mL', 'Vitamin D3 5,000–7,000 IU, target 50–60 ng/mL, retest at 8 weeks'] },
    { id: 'fto', gene: 'FTO', rs: 'rs9939609', eff: ['A'], gt: ['TT', 'TA', 'AA'], what: 'Appetite and fat mass',
      say: ['Typical appetite regulation', 'Slightly higher appetite tendency', 'Higher appetite and fat-mass tendency'], fx: [{}, {}, {}], tw: [null, 'Protein at the top of your range; high-volume meals', 'Protein 2.2 g/kg, high-volume meals, 10k+ steps daily'] }
  ];
  const SAMPLE_DNA = { actn3: 0, ace: 1, ppargc1a: 1, col5a1: 2, mct1: 1, ampd1: 0, cyp1a2: 1, comt: 1, mthfr: 1, gc: 1, fto: 1 };

  function ensure(s) {
    if (!s.athlete) {
      const t = new Date(), br = [3, 2, 3, 2, 2, 3, 2].map((v, i) => ({ d: dayKey(addDays(t, i - 6)), v }));
      s.athlete = { target: 'crossfit', dna: s.sample ? { ...SAMPLE_DNA } : {}, dnaSource: s.sample ? 'Sample genotype' : '', breath: s.sample ? br : [], bench: {}, plans: {} };
    }
    return s.athlete;
  }

  /* ── capacity model from every input ─────────────────────────────── */
  const e1rm = (w, r) => (r > 0 ? w * (1 + r / 30) : 0);
  const mScore = (s, id) => { const m = s.markers.find((x) => x.id === id), sc = m ? markerEval(m).score : null; return sc == null ? 0.75 : sc / 100; };
  function capacities(s, sc) {
    const A = ensure(s), p = s.profile, vt = s.vitals, bwLb = p.weightKg * 2.2046, bmi = p.weightKg / Math.pow(p.heightCm / 100, 2);
    const ex = s.training.session.exercises;
    const best = Math.max(0, ...ex.map((e) => Math.max(e1rm(+e.target.load, +e.target.reps), ...e.sets.filter((x) => x.done).map((x) => e1rm(+x.w, +x.r)))));
    const press = ex.find((e) => /press/i.test(e.name));
    const pressE = press ? Math.max(e1rm(+press.target.load, +press.target.reps), ...press.sets.filter((x) => x.done).map((x) => e1rm(+x.w, +x.r))) : best;
    const scan = OS.Scan && OS.Scan.photos && [...OS.Scan.photos].reverse().find((x) => x.metrics && x.metrics.view === 'front');
    const taper = scan ? (scan.metrics.items.find((x) => x.k === 'taper') || {}).value : null;
    const postureGood = scan ? scan.metrics.items.filter((x) => x.status === 'good').length / Math.max(1, scan.metrics.items.filter((x) => x.status !== 'info').length) : null;
    const br = A.breath.slice(-7), amAvg = br.length ? br.reduce((a, b) => a + b.v, 0) / br.length : null;
    const c = {
      strength: clamp((pressE / bwLb) / 0.9, 0, 1) * 0.75 + mScore(s, 'tt') * 0.25,
      aerobic: clamp((72 - vt.rhr) / 30, 0, 1) * 0.45 + clamp((vt.hrv - 25) / 75, 0, 1) * 0.35 + (amAvg != null ? clamp((5 - amAvg) / 4, 0, 1) : 0.5) * 0.2,
      anaerobic: clamp((sc.readiness ?? 70) / 100, 0, 1) * 0.5 + mScore(s, 'hgb') * 0.25 + mScore(s, 'mg') * 0.25,
      hypertrophy: (taper ? clamp((taper - 1.15) / 0.65, 0, 1) : 0.55) * 0.6 + clamp(sc.parts.training / 100, 0, 1) * 0.4,
      mobility: (postureGood != null ? postureGood : 0.62) * 0.7 + clamp(sc.parts.life / 100, 0, 1) * 0.3,
      relative: 0
    };
    c.power = c.strength * 0.55 + clamp((sc.readiness ?? 70) / 100, 0, 1) * 0.25 + mScore(s, 'ck') * 0.2;
    c.relative = c.strength * 0.55 + clamp(1 - (bmi - 20) / 12, 0, 1) * 0.45;
    // genetics shift the estimate a little; measured data dominates
    GENES.forEach((g) => { const n = A.dna[g.id]; if (n == null) return; Object.entries(g.fx[n] || {}).forEach(([k, v]) => { c[k] = (c[k] || 0) + v; }); });
    Object.keys(c).forEach((k) => { c[k] = clamp(c[k], 0.05, 1); });
    const src = { pressE: Math.round(pressE), bwLb: Math.round(bwLb), bmi: bmi.toFixed(1), taper, postureGood, amAvg };
    return { c, src };
  }
  function fitOf(arch, c) {
    const d = ARCH[arch].demand; let num = 0, den = 0;
    Object.entries(d).forEach(([k, w]) => { num += w * Math.pow(Math.min(1, c[k] / w), 2.2); den += w; });
    return Math.round((num / den) * 100);
  }

  /* ── charts ──────────────────────────────────────────────────────── */
  function radar(c, demand) {
    const N = Q.length, R = 110, cx = 150, cy = 140;
    const pt = (i, v) => { const a = -Math.PI / 2 + (i / N) * Math.PI * 2; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
    const poly = (vals) => vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
    const rings = [0.25, 0.5, 0.75, 1].map((r) => `<polygon points="${poly(Q.map(() => r))}" class="rd-ring"/>`).join('');
    const spokes = Q.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="rd-ring"/>`; }).join('');
    const labels = Q.map(([, l], i) => { const [x, y] = pt(i, 1.2); return `<text x="${x}" y="${y}" text-anchor="${x < cx - 5 ? 'end' : x > cx + 5 ? 'start' : 'middle'}" dominant-baseline="middle">${esc(l)}</text>`; }).join('');
    return `<svg class="radar" viewBox="-50 0 400 280" role="img" aria-label="Your capacities against the target athlete profile">${rings}${spokes}
      <polygon points="${poly(Q.map(([k]) => demand[k]))}" class="rd-target"/><polygon points="${poly(Q.map(([k]) => c[k]))}" class="rd-you"/>
      ${Q.map(([k], i) => { const [x, y] = pt(i, c[k]); return `<circle cx="${x}" cy="${y}" r="3" class="rd-dot"/>`; }).join('')}${labels}</svg>`;
  }

  /* ── protocol builder ────────────────────────────────────────────── */
  function build(s, sc, arch) {
    const A = ensure(s), a = ARCH[arch], { c, src } = capacities(s, sc);
    const gaps = Q.map(([k, l]) => ({ k, l, gap: a.demand[k] - c[k], cur: c[k], need: a.demand[k] })).filter((g) => g.gap > 0.03).sort((x, y) => y.gap - x.gap);
    const tg = targets(s.profile), kg = s.profile.weightKg;
    const br = A.breath.slice(-7), am = br.length ? br.reduce((x, y) => x + y.v, 0) / br.length : null;
    let carbs = a.carbs, fuelNote = 'No breath readings yet; carbs follow training load.';
    if (am != null) {
      if (am >= 3.8) { carbs = Math.max(3, a.carbs - 1); fuelNote = `Morning breath average ${am.toFixed(1)}: you wake up burning mostly carbs. Carbs come down to ${carbs} g/kg, moved around training; zone 2 fasted twice a week to build fat oxidation.`; }
      else if (am <= 2.2) { carbs = a.carbs + 0.5; fuelNote = `Morning breath average ${am.toFixed(1)}: strong fat burning overnight. Carbs up to ${carbs} g/kg, loaded before and after the hardest sessions.`; }
      else fuelNote = `Morning breath average ${am.toFixed(1)}: metabolically flexible. Carbs ${carbs} g/kg, periodised: high on hard days, low on rest days.`;
    }
    const protein = Math.round(a.protein * kg + (A.dna.fto === 2 ? 0.2 * kg : 0));
    const carbG = Math.round(carbs * kg), fatG = Math.round(kg * 0.9);
    const kcal = protein * 4 + carbG * 4 + fatG * 9;
    const gene = GENES.map((g) => ({ g, n: A.dna[g.id] })).filter((x) => x.n != null && x.g.tw[x.n]).map((x) => ({ gene: x.g.gene, gt: x.g.gt[x.n], tip: x.g.tw[x.n] }));
    const stack = [...a.stack];
    const caf = gene.find((x) => x.gene === 'CYP1A2'); if (caf) stack.push(caf.tip);
    ['COL5A1', 'MTHFR', 'GC'].forEach((n) => { const x = gene.find((y) => y.gene === n); if (x && !stack.some((t) => t.startsWith(x.tip.slice(0, 12)))) stack.push(x.tip); });
    const sc2 = sc.markers.filter((x) => x.e.status !== 'good' && ['ferr', 'vitd', 'o3', 'mg', 'tt', 'hgb'].includes(x.m.id)).map((x) => x.m.name);
    const rec = [`Sleep ${s.vitals.sleepH == null ? '8+ h a night (connect a ring or strap to track it)' : s.vitals.sleepH < 8 ? '8+ h; you average ' + s.vitals.sleepH + ' h' : '8 h, holding'}`, `Train hard only when HRV is within 7% of your ${s.vitals.hrvBase == null ? 'own' : s.vitals.hrvBase + ' ms'} baseline; otherwise swap to zone 2`];
    gene.filter((x) => ['ACTN3', 'AMPD1', 'COMT', 'PPARGC1A', 'SLC16A1 (MCT1)'].includes(x.gene)).forEach((x) => rec.push(x.tip));
    return { a, arch, c, src, gaps, fit: fitOf(arch, c), nutrition: { kcal, protein, carbs: carbG, fat: fatG, note: fuelNote, maint: tg.kcal }, stack, rec, gene, labs: sc2 };
  }

  /* ── view ────────────────────────────────────────────────────────── */
  OS.register('athlete', {
    title: 'Athlete', icon: 'athlete',
    render(s, sc) {
      const A = ensure(s), arch = A.target, P = build(s, sc, arch), a = P.a;
      const fits = Object.keys(ARCH).map((k) => ({ k, f: fitOf(k, P.c) })).sort((x, y) => y.f - x.f);
      const top = fits[0].k, genesN = Object.keys(A.dna).length;
      const cards = Object.entries(ARCH).map(([k, x]) => { const f = fits.find((y) => y.k === k).f; return `<button class="arch ${k === arch ? 'on' : ''}" data-act="ath-target" data-arch="${k}" aria-pressed="${k === arch}">
        <span class="arch-g">${x.glyph}</span><span class="arch-n">${esc(x.name)}</span><span class="arch-t">${esc(x.tag)}</span>
        <span class="arch-f"><b class="num">${f}%</b> fit${k === top ? ' · <em>best natural fit</em>' : ''}</span></button>`; }).join('');
      const gapRows = Q.map(([k, l]) => `<div class="gap-r"><span>${esc(l)}</span><span class="gap-t"><span class="gap-need" style="left:${(a.demand[k] * 100).toFixed(0)}%"></span><span class="gap-you" style="width:${(P.c[k] * 100).toFixed(0)}%"></span></span><b class="num">${Math.round(P.c[k] * 100)}<small>/${Math.round(a.demand[k] * 100)}</small></b></div>`).join('');
      const plan = A.plans[arch];
      const dnaRows = GENES.map((g) => { const n = A.dna[g.id]; return `<tr><td><b>${esc(g.gene)}</b><span class="muted small block">${esc(g.what)} · ${g.rs}</span></td>
        <td><select data-change="ath-dna" data-gene="${g.id}" aria-label="${esc(g.gene)} genotype"><option value="">Unknown</option>${g.gt.map((t, i) => `<option value="${i}" ${n === i ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></td>
        <td class="small">${n == null ? '<span class="muted">Not loaded</span>' : esc(g.say[n])}</td></tr>`; }).join('');
      const br = A.breath.slice(-7);
      const brDots = br.map((b) => `<div class="br-d"><span class="br-bar lv-${b.v}" style="height:${b.v * 20}%"></span><em>${esc(new Date(b.d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' }))}</em></div>`).join('');
      const today = dayKey(), todayBr = A.breath.find((b) => b.d === today);
      return `${OS.ui.head('Athlete development · DNA + biomarkers + training + metabolism', 'Athlete builder', 'Pick the athlete you want to become. Myo builds the path from your genetics, labs, wearables, machine data and body scans.',
        `<div class="hstat"><span>Target</span><b>${esc(a.name)}</b></div><div class="hstat"><span>Fit today</span><b class="num">${P.fit}%</b></div><div class="hstat"><span>Genes</span><b class="num">${genesN}/${GENES.length}</b></div>`)}
      <div class="arch-row">${cards}</div>

      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>You vs. ${esc(a.name)}</h2><span class="legend"><i class="lg-you"></i>You <i class="lg-target"></i>Target</span></div>
          <div class="ath-split">${radar(P.c, a.demand)}<div class="gaps">${gapRows}</div></div>
          <p class="fine">Built from: press e1RM ${P.src.pressE} lb at ${P.src.bwLb} lb bodyweight · RHR ${OS.dash(s.vitals.rhr)} · HRV ${OS.dash(s.vitals.hrv)} ms · BMI ${P.src.bmi}${P.src.taper ? ` · body-scan V-taper ${P.src.taper}×` : ' · no body scan yet'}${P.src.amAvg != null ? ` · breath ${P.src.amAvg.toFixed(1)}` : ''} · ${genesN} genes. Measured data outweighs DNA.</p>
        </section>
        <section class="card">
          <div class="card-h"><h2>12-week path</h2>${pill('peak', `${a.perWeek} sessions / week`)}</div>
          <p class="ath-gaps">${P.gaps.length ? `Biggest gaps: ${P.gaps.slice(0, 3).map((g) => `<b>${esc(g.l.toLowerCase())}</b> (${Math.round(g.cur * 100)} → ${Math.round(g.need * 100)})`).join(', ')}. Every block leads with them.` : 'You already meet the profile. This path is about peaking.'}</p>
          <ol class="phases">${a.phases.map(([n, d], i) => `<li><span class="ph-w num">Wk ${i * 4 + 1}–${i * 4 + 4}</span><b>${esc(n)}</b><span>${esc(d)}${i === 0 && P.gaps[0] ? `; extra ${esc(P.gaps[0].l.toLowerCase())} work` : ''}</span></li>`).join('')}</ol>
          <div class="week">${a.week.map(([d, t]) => `<div><span>${d}</span><p>${esc(t)}</p></div>`).join('')}</div>
          <div class="row"><button class="btn" data-act="ath-adopt">${A.active === arch ? 'Re-apply to my plan' : 'Make this my program'}</button>${A.active === arch ? '<span class="muted small">Active program</span>' : ''}</div>
        </section>
      </div>

      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>Fuel</h2><span class="muted small">Daily target · maintenance ${fmt(P.nutrition.maint)} kcal</span></div>
          <div class="kv4"><div><span>Energy</span><b class="num">${fmt(P.nutrition.kcal)}</b></div><div><span>Protein</span><b class="num">${P.nutrition.protein} g</b></div><div><span>Carbs</span><b class="num">${P.nutrition.carbs} g</b></div><div><span>Fat</span><b class="num">${P.nutrition.fat} g</b></div></div>
          <div class="mbreath">
            <div class="br-h"><b>Metabolism · breath readings</b><span class="muted small">1 = burning fat · 5 = burning carbs</span></div>
            <div class="br-chart">${brDots || '<p class="muted small">No readings yet.</p>'}</div>
            <div class="br-log"><span class="small">${todayBr ? `Today's morning reading: <b>${todayBr.v}</b>. Change it:` : 'Log this morning\'s reading from your Lumen or any breath CO₂ device:'}</span><div class="seg">${[1, 2, 3, 4, 5].map((v) => `<button data-act="ath-breath" data-v="${v}" class="${todayBr && todayBr.v === v ? 'on' : ''}" aria-pressed="${!!(todayBr && todayBr.v === v)}">${v}</button>`).join('')}</div></div>
            <p class="small">${esc(P.nutrition.note)}</p>
          </div>
          <p class="fine">Body-fat target for ${esc(a.name.toLowerCase())}s: ${esc(a.bf)}. Lumen has no public data feed, so readings are entered by hand for now.</p>
        </section>
        <section class="card">
          <div class="card-h"><h2>Stack and recovery</h2><span class="chip chip-supplement">Adjusted to your DNA</span></div>
          <ul class="ath-list">${P.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          ${P.labs.length ? `<p class="small muted">Lab levers that cap this athlete type: ${esc(P.labs.join(', '))}. Your daily protocol already targets them.</p>` : ''}
          <h3 class="ath-h3">Recovery rules</h3>
          <ul class="ath-list">${P.rec.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </section>
      </div>

      <div class="grid g-2">
        <section class="card">
          <div class="card-h"><h2>Genetic profile</h2><span class="muted small">${esc(A.dnaSource || 'Not loaded')}</span></div>
          <div class="row"><label class="btn ghost sm file">${icon('upload', 14)} Import 23andMe / AncestryDNA raw file<input type="file" accept=".txt,.csv,.tsv,text/plain" data-change="ath-dna-file"></label>${genesN ? '<button class="btn ghost sm" data-act="ath-dna-clear">Clear genotypes</button>' : ''}</div>
          <div class="tbl-wrap"><table class="tbl dna"><thead><tr><th>Gene</th><th>Genotype</th><th>What it means for training</th></tr></thead><tbody>${dnaRows}</tbody></table></div>
          <p class="fine">Your raw file is read on this device. Only these ${GENES.length} genotypes are kept; the rest of the file is discarded. Each gene shifts the plan a little, because single genes explain a small share of performance.</p>
        </section>
        <section class="card">
          <div class="card-h"><h2>Benchmarks</h2><span class="muted small">Retest every 4 weeks</span></div>
          <form class="bench" data-submit="ath-bench">${a.bench.map(([k, l, u]) => `<label class="field" for="bn-${k}"><span>${esc(l)} <em>${esc(u)}</em></span><input id="bn-${k}" name="${k}" value="${esc((A.bench[arch] || {})[k] || '')}" placeholder="${esc(u)}"></label>`).join('')}<div class="form-end"><button class="btn ghost sm">Save benchmarks</button></div></form>
          <div class="myo-plan">
            <div class="card-h"><h2>Myo's full plan</h2><span class="chip chip-ai">AI coach</span></div>
            ${plan ? `<div class="md">${mdl(plan.text)}</div><p class="fine">Written ${esc(new Date(plan.at).toLocaleDateString())}.</p>` : `<p class="muted small">Myo writes your full 12-week ${esc(a.name.toLowerCase())} program: exact sessions, loads from your machine data, fuel by day, stack, deloads and test days, all from your DNA, labs, wearables and scans.</p>`}
            <button class="btn" data-act="ath-myo" ${busy ? 'disabled' : ''}>${icon('coach', 15)} ${busy ? 'Myo is building your plan…' : plan ? 'Rebuild with Myo' : 'Build my plan with Myo'}</button>
          </div>
        </section>
      </div>`;
    }
  });

  function mdl(t) {
    const L = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n'); let o = '', ul = false;
    L.forEach((l) => {
      const h = l.match(/^#{1,4}\s+(.*)/), li = l.match(/^\s*[-•*]\s+(.*)/);
      if (li) { if (!ul) { o += '<ul>'; ul = true; } o += `<li>${li[1]}</li>`; return; }
      if (ul) { o += '</ul>'; ul = false; }
      if (h) o += `<h3>${h[1]}</h3>`; else if (l.trim()) o += `<p>${l}</p>`;
    });
    return o + (ul ? '</ul>' : '');
  }

  /* ── actions ─────────────────────────────────────────────────────── */
  let busy = false;
  OS.act('ath-target', (el) => OS.update((s) => { ensure(s).target = el.dataset.arch; }, { keepSample: true }));
  OS.change('ath-dna', (el) => OS.update((s) => { const A = ensure(s); if (el.value === '') delete A.dna[el.dataset.gene]; else A.dna[el.dataset.gene] = +el.value; A.dnaSource = 'Entered by hand'; }));
  OS.act('ath-dna-clear', () => OS.update((s) => { const A = ensure(s); A.dna = {}; A.dnaSource = ''; }));
  OS.act('ath-breath', (el) => OS.update((s) => { const A = ensure(s), d = dayKey(); A.breath = A.breath.filter((b) => b.d !== d).concat({ d, v: +el.dataset.v }).sort((x, y) => x.d.localeCompare(y.d)).slice(-60); }));
  OS.act('ath-bench', (f) => { const vals = {}; [...f.elements].forEach((e) => { if (e.name) vals[e.name] = e.value.trim().slice(0, 20); }); OS.update((s) => { const A = ensure(s); A.bench[A.target] = vals; }); OS.toast('Benchmarks saved'); });
  OS.change('ath-dna-file', (el) => {
    const f = el.files && el.files[0]; el.value = ''; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const want = Object.fromEntries(GENES.map((g) => [g.rs, g])), found = {};
      String(rd.result).split(/\r?\n/).forEach((line) => {
        if (!line || line[0] === '#') return;
        const c = line.split(/[\t,]+/).map((x) => x.replace(/"/g, '').trim()), g = want[c[0]];
        if (!g) return;
        const call = (c.length >= 5 ? c[3] + c[4] : c[3] || '').toUpperCase();
        if (!/^[ACGT]{2}$/.test(call)) return;
        found[g.id] = [...call].filter((a) => g.eff.includes(a)).length;
      });
      const n = Object.keys(found).length;
      if (!n) { OS.toast('No matching genotypes found. Use the raw data .txt from 23andMe or AncestryDNA.'); return; }
      OS.update((s) => { const A = ensure(s); A.dna = found; A.dnaSource = `${f.name.slice(0, 40)} · ${n} of ${GENES.length} found`; });
      OS.toast(`Loaded ${n} of ${GENES.length} genotypes. The rest of the file was discarded.`);
    };
    rd.readAsText(f);
  });
  OS.act('ath-adopt', () => {
    const s = OS.state, sc = OS.scores(s), A = ensure(s), P = build(s, sc, A.target), a = P.a;
    OS.update((st) => {
      const AA = ensure(st); AA.active = A.target;
      st.training.program = { name: `${a.name} · ${a.phases[0][0]}`, week: 1, weeks: 12, perWeek: a.perWeek, focus: a.phases[0][1] };
      st.customProtocol = (st.customProtocol || []).filter((i) => !String(i.id).startsWith('ath-'));
      P.stack.slice(0, 5).forEach((t, i) => st.customProtocol.push({ id: 'ath-' + i, cat: 'supplement', title: t.length > 70 ? t.slice(0, 68) + '…' : t, detail: `${a.name} program`, time: 'Daily', marker: null, custom: true }));
      st.customProtocol.push({ id: 'ath-fuel', cat: 'nutrition', title: `Fuel: ${fmt(P.nutrition.kcal)} kcal · ${P.nutrition.protein} g protein · ${P.nutrition.carbs} g carbs`, detail: P.nutrition.note, time: 'Daily', marker: null, custom: true });
    });
    OS.toast(`${a.name} program is live: training, fuel and stack added to Today.`);
  });
  OS.act('ath-myo', async () => {
    if (busy) return;
    const s = OS.state, sc = OS.scores(s), A = ensure(s), P = build(s, sc, A.target), a = P.a;
    const sample = OS.caps && OS.caps.sample;
    const fallback = () => [`## ${a.name} · 12 weeks`, ...a.phases.map(([n, d], i) => `### Weeks ${i * 4 + 1}–${i * 4 + 4}: ${n}\n- ${d}\n- Lead with ${P.gaps[0] ? P.gaps[0].l.toLowerCase() : 'your weakest quality'}`), '### Every week', ...a.week.map(([d, t]) => `- **${d}** ${t}`), '### Fuel', `- ${P.nutrition.kcal} kcal · ${P.nutrition.protein} g protein · ${P.nutrition.carbs} g carbs · ${P.nutrition.fat} g fat`, '### Stack', ...P.stack.map((t) => `- ${t}`), '', '*Offline plan. Open Myo in Claude for the full AI-written program.*'].join('\n');
    if (!sample) { OS.update((st) => { ensure(st).plans[A.target] = { text: fallback(), at: new Date().toISOString() }; }); return; }
    busy = true; OS.render();
    const data = {
      target: a.name, fit: P.fit, capacities: Object.fromEntries(Q.map(([k]) => [k, Math.round(P.c[k] * 100)])), demand: Object.fromEntries(Q.map(([k]) => [k, Math.round(a.demand[k] * 100)])),
      gaps: P.gaps.map((g) => g.l), genetics: GENES.filter((g) => A.dna[g.id] != null).map((g) => `${g.gene} ${g.gt[A.dna[g.id]]}: ${g.say[A.dna[g.id]]}`),
      profile: s.profile, vitals: s.vitals, readiness: sc.readiness, biomarkers: sc.markers.map(({ m, e }) => `${m.name} ${m.value} ${m.unit} (${e.label}, peak ${OS.ui.fmtR(OS.peakOf(m))})`), redFlags: sc.redFlags,
      machines: s.machines.map((m) => `${m.name}: ${m.kind}`), currentLoads: s.training.session.exercises.map((e) => `${e.name} ${e.target.sets}×${e.target.reps} @ ${e.target.load} ${e.target.unit}`),
      breathAvg: P.src.amAvg, benchmarks: A.bench[A.target] || {}, baseTemplate: { phases: a.phases, week: a.week, fuel: P.nutrition, stack: P.stack, recovery: P.rec }
    };
    const prompt = `You are Myo, the autonomous performance physiologist inside the Myo app (built on Myokinetics OS). Build this member's 12-week program to become a ${a.name}. Use every input: genetics, biomarkers (aim for peak ranges), wearables, current machine loads, breath-based metabolism and benchmarks. Use the base template, then personalise it: exact sessions per week with sets, reps, loads or paces derived from current loads, progression rules, deloads, test days, fuel by training day versus rest day, supplement timing and recovery rules. Use Merakinetics machines where they fit (APS Machine, ISO Flow, Dumbbell Hangers, MK-Pro Rack, AR-Vision for form). Format: "### " headings per block and "- " bullets, under 450 words, decisive, no hedging. Boundaries: no prescription drugs, hormones or PEDs. If redFlags is not empty, open with it and tell them to get in-person care today.\n\nDATA:\n${JSON.stringify(data)}`;
    let text;
    try { const r = await sample(prompt, { cache: false, modelTier: 'complex' }); text = (r.text || '').trim(); }
    catch (e) { text = fallback() + (e && e.code === 'not_granted' ? '\n\nAI access was declined, so this is the offline plan.' : ''); }
    busy = false;
    OS.update((st) => { ensure(st).plans[A.target] = { text, at: new Date().toISOString() }; });
  });

  OS.athlete = { ARCH, GENES, capacities, fitOf, build, mdl };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — STACK: evidence-graded supplements + PED reference and harm-reduction monitoring ═══
   Supplements: doses, timing, evidence grade, WADA status, matched to athlete type, labs and DNA.
   PEDs: what each class is, legal and WADA status, risks and what to monitor. No cycles or doses:
   the OS does not start, stop or dose prescription drugs or hormones. */
(function () {
  'use strict';
  const { esc, pill, icon } = OS;

  // [id, name, grade, does, dose, timing, archetypes, wada, labGate?, gene?]
  const SUPPS = [
    { id: 'creatine', name: 'Creatine monohydrate', grade: 'A', does: 'More phosphocreatine: strength, power, repeated sprints, lean mass.', dose: '3–5 g daily (optional 20 g/day split for 5–7 days to load)', when: 'Any time, daily', for: ['crossfit', 'bodybuilder', 'powerlifter', 'climber', 'runner'], wada: 'Permitted' },
    { id: 'caffeine', name: 'Caffeine', grade: 'A', does: 'Lower perceived effort; more endurance, power and focus.', dose: '3–6 mg/kg (2–3 mg/kg also works)', when: '30–60 min before', for: ['crossfit', 'runner', 'powerlifter', 'climber', 'bodybuilder'], wada: 'Permitted (monitored)', gene: 'cyp1a2' },
    { id: 'protein', name: 'Protein (whey, casein, plant blends)', grade: 'A', does: 'Hits daily protein for muscle repair and growth.', dose: '1.6–2.2 g/kg a day; 0.3–0.4 g/kg per meal', when: 'Spread over 4–5 meals', for: ['crossfit', 'bodybuilder', 'powerlifter', 'climber', 'runner'], wada: 'Choose third-party tested' },
    { id: 'carbs', name: 'Carbohydrate in training', grade: 'A', does: 'Keeps blood glucose and output up in long sessions.', dose: '30–60 g/h (up to 90 g/h with glucose + fructose)', when: 'Sessions over 60–90 min', for: ['runner', 'crossfit'], wada: 'Permitted' },
    { id: 'sodium', name: 'Sodium / electrolytes', grade: 'A', does: 'Replaces sweat losses; protects output in heat and long efforts.', dose: '300–600 mg sodium per hour', when: 'Sessions over 2 h or in heat', for: ['runner', 'crossfit'], wada: 'Permitted' },
    { id: 'betaala', name: 'Beta-alanine', grade: 'A', does: 'Raises muscle carnosine; buffers acid in 30 s–10 min efforts.', dose: '3.2–6.4 g daily in 0.8–1.6 g doses, for 4+ weeks', when: 'With meals (reduces tingling)', for: ['crossfit', 'climber', 'bodybuilder'], wada: 'Permitted' },
    { id: 'bicarb', name: 'Sodium bicarbonate', grade: 'A', does: 'Blood buffer for 1–7 min maximal efforts.', dose: '0.2–0.3 g/kg', when: '60–180 min before, with a carb meal', for: ['crossfit'], wada: 'Permitted' },
    { id: 'nitrate', name: 'Dietary nitrate (beetroot)', grade: 'B', does: 'Better oxygen cost and muscle efficiency; smaller effect in elite endurance athletes.', dose: '6–8 mmol (about 400–500 mg nitrate)', when: '2–3 h before', for: ['runner', 'crossfit'], wada: 'Permitted' },
    { id: 'omega3', name: 'Omega-3 (EPA + DHA)', grade: 'B', does: 'Raises omega-3 index; supports recovery, heart and joint health.', dose: '2 g EPA + DHA daily', when: 'With a meal that has fat', for: ['runner', 'crossfit', 'bodybuilder', 'powerlifter', 'climber'], wada: 'Permitted', lab: ['o3', 'lt', 8] },
    { id: 'vitd', name: 'Vitamin D3 (+ K2)', grade: 'B', does: 'Corrects low vitamin D, which limits strength, immunity and bone.', dose: '1,000–5,000 IU daily, set by your level', when: 'Breakfast, with fat', for: ['runner', 'crossfit', 'bodybuilder', 'powerlifter', 'climber'], wada: 'Permitted', lab: ['vitd', 'lt', 40], gene: 'gc' },
    { id: 'collagen', name: 'Collagen + vitamin C', grade: 'B', does: 'Supports tendon and ligament collagen synthesis.', dose: '15 g collagen + 50 mg vitamin C', when: '30–60 min before tendon loading', for: ['climber', 'runner', 'crossfit'], wada: 'Permitted', gene: 'col5a1' },
    { id: 'iron', name: 'Iron', grade: 'B', does: 'Restores oxygen-carrying capacity, but only when stores are low.', dose: 'Set by ferritin; test first', when: 'Morning, away from coffee and calcium', for: ['runner'], wada: 'Permitted (no IV over 100 mL)', lab: ['ferr', 'lt', 50] },
    { id: 'mg', name: 'Magnesium glycinate', grade: 'C', does: 'Corrects low magnesium; may help sleep quality.', dose: '200–400 mg', when: 'Bedtime', for: ['runner', 'crossfit', 'bodybuilder', 'powerlifter', 'climber'], wada: 'Permitted', lab: ['mg', 'lt', 5.2] },
    { id: 'cherry', name: 'Tart cherry', grade: 'C', does: 'May reduce soreness between hard sessions or race days.', dose: '30 mL concentrate twice daily', when: 'Around heavy blocks or competitions', for: ['runner', 'crossfit'], wada: 'Permitted' },
    { id: 'citrulline', name: 'Citrulline malate', grade: 'C', does: 'Small, inconsistent gains in reps to failure.', dose: '6–8 g', when: '60 min before', for: ['bodybuilder'], wada: 'Permitted' },
    { id: 'ashwa', name: 'Ashwagandha', grade: 'C', does: 'Some data for strength, recovery and stress; product quality varies.', dose: '300–600 mg root extract', when: 'Evening', for: ['bodybuilder', 'powerlifter'], wada: 'Permitted' },
    { id: 'bcaa', name: 'BCAAs', grade: 'D', does: 'Redundant when daily protein is met. Spend the money on food.', dose: 'Not recommended', when: '—', for: [], wada: 'Permitted' }
  ];
  const GRADE = { A: ['peak', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Mixed evidence'], D: ['bad', 'Not worth it'] };

  // PED classes: reference only. risk: high | extreme
  const PEDS = [
    { id: 'aas', name: 'Testosterone and anabolic steroids', risk: 'high', what: 'Testosterone and synthetic derivatives that drive muscle protein synthesis.',
      legal: 'US Schedule III. Legal only with a prescription, such as TRT for diagnosed low testosterone.', wada: 'Prohibited at all times (S1)',
      risks: ['Shuts down natural testosterone; infertility', 'Thick blood (high hematocrit): clot and stroke risk', 'HDL falls, LDL and ApoB rise; high blood pressure', 'Heart muscle thickening with long-term use', 'Liver injury with oral forms; acne, gynecomastia, mood swings, dependence'],
      monitor: ['hct', 'sbp', 'dbp', 'hdl', 'apob', 'alt', 'e2', 'lh', 'psa'] },
    { id: 'sarms', name: 'SARMs', risk: 'high', what: 'Selective androgen receptor modulators sold as "research chemicals".',
      legal: 'Not approved for any human use in the US. FDA warns of liver injury and heart attack and stroke risk. Often mislabelled or contaminated.', wada: 'Prohibited at all times (S1)',
      risks: ['Testosterone suppression', 'Large HDL drops', 'Drug-induced liver injury reports', 'Unknown dose and contents in most products'],
      monitor: ['hdl', 'alt', 'lh', 'tt'] },
    { id: 'gh', name: 'Growth hormone and peptides', risk: 'high', what: 'GH, GH secretagogues, IGF-1 and research peptides such as BPC-157.',
      legal: 'GH is prescription-only and illegal to distribute for unapproved uses. Most peptides are unapproved, with unknown purity.', wada: 'Prohibited at all times (S2; unapproved substances S0)',
      risks: ['Insulin resistance and raised blood sugar', 'Fluid retention, carpal tunnel, joint pain', 'Contamination and injection infections with grey-market products'],
      monitor: ['glu', 'ins', 'a1c', 'igf1'] },
    { id: 'epo', name: 'EPO and blood doping', risk: 'extreme', what: 'Raises red blood cell mass to carry more oxygen.',
      legal: 'Prescription only (anaemia from kidney disease or chemotherapy).', wada: 'Prohibited at all times (S2, M1)',
      risks: ['Very thick blood: clots, stroke, heart attack', 'Sudden deaths in endurance athletes'],
      monitor: ['hct', 'hgb'] },
    { id: 'insulin', name: 'Insulin (non-diabetic use)', risk: 'extreme', what: 'Used to push nutrients into muscle.',
      legal: 'Prescription medicine for diabetes.', wada: 'Prohibited at all times (S4)',
      risks: ['Severe low blood sugar: seizures, coma, death, sometimes within an hour'], monitor: ['glu'] },
    { id: 'clen', name: 'Clenbuterol and beta-2 agonists', risk: 'high', what: 'Stimulant bronchodilators used for fat loss.',
      legal: 'Clenbuterol is not approved for human use in the US.', wada: 'Prohibited at all times (S1)',
      risks: ['Fast heart rate and arrhythmia', 'Heart muscle injury', 'Tremor, low potassium, insomnia'], monitor: ['rhr', 'sbp', 'dbp'] },
    { id: 'dnp', name: 'DNP (2,4-dinitrophenol)', risk: 'extreme', what: 'Industrial chemical sold for fat loss.',
      legal: 'Banned for human consumption.', wada: 'Prohibited',
      risks: ['Uncontrollable overheating; many deaths, including at small overdoses', 'No safe dose exists. Myo will never include it.'], monitor: [] },
    { id: 'diuretic', name: 'Diuretics', risk: 'high', what: 'Drugs that pull water; used to make weight or mask other drugs.',
      legal: 'Prescription only.', wada: 'Prohibited at all times as masking agents (S5)',
      risks: ['Dehydration, cramps, low potassium and sodium', 'Arrhythmia and kidney injury'], monitor: ['egfr', 'sbp'] },
    { id: 'thyroid', name: 'Thyroid hormone (T3/T4) for fat loss', risk: 'high', what: 'Speeds metabolism; used off-label to cut.',
      legal: 'Prescription only.', wada: 'Not on the WADA list',
      risks: ['Arrhythmia, bone loss, muscle loss', 'Suppresses your own thyroid'], monitor: ['tsh', 'ft3', 'rhr'] },
    { id: 'stims', name: 'Strong stimulants', risk: 'high', what: 'Amphetamines, ephedrine, DMAA and similar.',
      legal: 'Amphetamines are Schedule II; DMAA is illegal in supplements; ephedrine is restricted.', wada: 'Prohibited in competition (S6)',
      risks: ['High blood pressure, arrhythmia', 'Heatstroke in training', 'Dependence'], monitor: ['sbp', 'rhr'] }
  ];
  // monitoring labs not in the core biomarker panel; core ones are read from s.markers
  const MON = {
    hct: { name: 'Hematocrit', unit: '%', warn: [null, 52], act: [null, 54], urgent: 60 },
    sbp: { name: 'Blood pressure, systolic', unit: 'mmHg', warn: [null, 130], act: [null, 140], urgent: 180 },
    dbp: { name: 'Blood pressure, diastolic', unit: 'mmHg', warn: [null, 85], act: [null, 90], urgent: 120 },
    e2: { name: 'Estradiol', unit: 'pg/mL', warn: [10, 40], act: [5, 60] },
    lh: { name: 'LH', unit: 'IU/L', warn: [1.5, null], act: [0.5, null] },
    psa: { name: 'PSA', unit: 'ng/mL', warn: [null, 2.5], act: [null, 4] },
    igf1: { name: 'IGF-1', unit: 'ng/mL', warn: [null, 300], act: [null, 400] }
  };
  const CORE = { hdl: 'hdl', apob: 'apob', alt: 'alt', tt: 'tt', glu: 'glu', ins: 'ins', a1c: 'a1c', hgb: 'hgb', egfr: 'egfr', tsh: 'tsh', ft3: 'ft3' };

  function ensure(s) { if (!s.enhance) s.enhance = { using: {}, tested: false, labs: {} }; return s.enhance; }
  const inR = (v, r) => (r[0] == null || v >= r[0]) && (r[1] == null || v <= r[1]);
  function monStatus(k, v) {
    const m = MON[k]; if (v == null || v === '' || isNaN(v)) return null;
    if (m.urgent != null && v >= m.urgent) return ['bad', 'Urgent'];
    if (!inR(v, m.act)) return ['bad', 'Act this week'];
    if (!inR(v, m.warn)) return ['warn', 'Watch'];
    return ['good', 'In range'];
  }

  OS.register('enhance', {
    title: 'Stack', icon: 'stack',
    render(s, sc) {
      const E = ensure(s), A = s.athlete || {}, target = A.target, dna = A.dna || {};
      const tab = view;
      const mk = (id) => s.markers.find((m) => m.id === id);
      const inProto = new Set((s.customProtocol || []).map((i) => i.id));
      const suppRows = SUPPS.map((x) => {
        const g = GRADE[x.grade], fits = target && x.for.includes(target);
        let lab = '';
        if (x.lab) { const m = mk(x.lab[0]); if (m && OS.hasValue(m)) { const low = Number(m.value) < x.lab[2]; lab = low ? `<span class="tag tag-go">Your labs: yes · ${esc(m.name)} ${m.value}</span>` : `<span class="tag">Labs fine · ${esc(m.name)} ${m.value}</span>`; } }
        let gene = '';
        if (x.gene === 'cyp1a2' && dna.cyp1a2 != null) gene = `<span class="tag">${dna.cyp1a2 === 0 ? 'Fast caffeine metaboliser: full dose' : 'Slow metaboliser: 1–2 mg/kg, before noon'}</span>`;
        if (x.gene === 'gc' && dna.gc) gene = '<span class="tag">GC variant: aim for the top of the range</span>';
        if (x.gene === 'col5a1' && dna.col5a1 === 2) gene = '<span class="tag tag-go">COL5A1 TT: recommended for you</span>';
        const added = inProto.has('stk-' + x.id);
        return `<article class="supp ${fits ? 'fit' : ''}">
          <div class="supp-h"><b>${esc(x.name)}</b>${pill(g[0], `${x.grade} · ${g[1]}`)}</div>
          <p>${esc(x.does)}</p>
          <dl><div><dt>Dose</dt><dd>${esc(x.dose)}</dd></div><div><dt>When</dt><dd>${esc(x.when)}</dd></div><div><dt>WADA</dt><dd>${esc(x.wada)}</dd></div></dl>
          <div class="supp-tags">${fits ? `<span class="tag tag-go">Fits your ${esc(OS.athlete ? OS.athlete.ARCH[target].name : target)} plan</span>` : ''}${lab}${gene}</div>
          ${x.grade !== 'D' ? `<button class="btn ${added ? 'ghost' : ''} sm" data-act="stk-add" data-id="${x.id}">${added ? 'In protocol · remove' : 'Add to protocol'}</button>` : ''}
        </article>`;
      }).join('');
      const pedCards = PEDS.map((p) => `<article class="ped ped-${p.risk}">
          <div class="supp-h"><b>${esc(p.name)}</b>${pill(p.risk === 'extreme' ? 'bad' : 'warn', p.risk === 'extreme' ? 'Extreme risk' : 'High risk')}</div>
          <p>${esc(p.what)}</p>
          <dl><div><dt>Legal (US)</dt><dd>${esc(p.legal)}</dd></div><div><dt>WADA</dt><dd>${esc(p.wada)}</dd></div></dl>
          <ul class="ped-risks">${p.risks.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          ${p.id === 'dnp' ? '' : `<label class="ped-use"><input type="checkbox" data-change="stk-use" data-id="${p.id}" ${E.using[p.id] ? 'checked' : ''}> I use this or am on it by prescription. Turn on monitoring.</label>`}
        </article>`).join('');
      const usingIds = Object.keys(E.using).filter((k) => E.using[k]);
      const need = [...new Set(PEDS.filter((p) => E.using[p.id]).flatMap((p) => p.monitor))];
      const monRows = need.map((k) => {
        if (MON[k]) { const v = E.labs[k], st = monStatus(k, Number(v)); return `<tr><td><b>${esc(MON[k].name)}</b><span class="muted small block">${esc(MON[k].unit)}</span></td><td><input class="mon-in" type="number" step="any" value="${v ?? ''}" data-change="stk-lab" data-k="${k}" aria-label="${esc(MON[k].name)}"></td><td>${st ? pill(st[0], st[1]) : '<span class="muted small">Enter latest</span>'}</td></tr>`; }
        if (k === 'rhr') return `<tr><td><b>Resting heart rate</b><span class="muted small block">from your wearable</span></td><td class="num">${s.vitals.rhr} bpm</td><td>${pill(s.vitals.rhr > 100 ? 'bad' : s.vitals.rhr > 80 ? 'warn' : 'good', s.vitals.rhr > 100 ? 'Act this week' : s.vitals.rhr > 80 ? 'Watch' : 'In range')}</td></tr>`;
        const m = mk(CORE[k]); if (!m) return '';
        const e = OS.markerEval(m);
        return `<tr><td><b>${esc(m.name)}</b><span class="muted small block">Biology panel</span></td><td class="num">${OS.dash(m.value)} ${esc(m.unit)}</td><td>${pill(e.status, e.label)}</td></tr>`;
      }).join('');
      const nS = SUPPS.filter((x) => inProto.has('stk-' + x.id)).length;
      return `${OS.ui.head('Supplements · ergogenic aids · PED safety', 'Stack', 'Evidence-graded supplements matched to your athlete type, labs and DNA, plus a straight reference on performance-enhancing drugs.',
        `<div class="hstat"><span>In protocol</span><b class="num">${nS}</b></div><div class="hstat"><span>Monitoring</span><b class="num">${usingIds.length ? need.length + ' labs' : 'Off'}</b></div>`)}
      ${OS.proof ? '<p class="small pf-link"><button class="link" data-act="pf-open" data-k="supp">Is a supplement working for you? Check it in Insights</button></p>' : ''}
      <div class="stk-bar"><div class="seg">${[['supps', 'Supplements'], ['peds', 'Performance-enhancing drugs'], ['monitor', 'Monitoring']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="stk-tab" data-tab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
        <label class="ped-use tested"><input type="checkbox" data-change="stk-tested" ${E.tested ? 'checked' : ''}> I compete in drug-tested sport</label></div>
      ${E.tested ? '<div class="banner" role="note"><strong>Tested athlete.</strong> Supplements can be contaminated with banned substances, and you are responsible for anything in your sample. Buy only batch-tested products (Informed Sport, NSF Certified for Sport) and check every medicine on Global DRO before you take it.</div>' : ''}
      ${tab === 'supps' ? `<p class="muted small">Grades follow the sports-nutrition consensus (IOC 2018, ISSN position stands). A = strong evidence for performance, D = not worth buying.${target ? ` Highlighted for your ${esc(OS.athlete ? OS.athlete.ARCH[target].name : target)} target.` : ''}</p><div class="supp-grid">${suppRows}</div>` : ''}
      ${tab === 'peds' ? `<div class="banner" role="note"><strong>Reference, not a prescription.</strong> Myo doesn't give cycles, doses or sourcing for drugs or hormones. If you use one, prescribed or not, turn on monitoring so Myo watches the bloodwork that catches harm early.</div><div class="supp-grid">${pedCards}</div>` : ''}
      ${tab === 'monitor' ? (usingIds.length ? `<div class="grid g-2-1"><section class="card"><div class="card-h"><h2>Your monitoring panel</h2><span class="muted small">${usingIds.map((k) => esc(PEDS.find((p) => p.id === k).name)).join(' · ')}</span></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marker</th><th>Latest</th><th>Status</th></tr></thead><tbody>${monRows}</tbody></table></div>
          <p class="fine">Hematocrit at 54% or more and blood pressure at 140/90 or more need action within days. Hematocrit at 60%+ or blood pressure at 180/120+ is an emergency and shows as a red flag across the app.</p></section>
        <section class="card"><div class="card-h"><h2>Harm reduction</h2></div><ul class="ath-list">
          <li>Get baseline bloodwork before starting, again at 6–8 weeks, then every 3 months.</li>
          <li>A prescriber (TRT or sports-medicine clinic) can monitor you and adjust safely. Prescribed medicine is far safer than underground products, which are often under- or over-dosed and contaminated.</li>
          <li>Never share needles or vials. Use sterile, single-use equipment.</li>
          <li>Donate blood or see your prescriber if hematocrit climbs; don't wait for symptoms.</li>
          <li>Chest pain, sudden shortness of breath, one-sided weakness, severe headache or a hot, swollen calf: emergency care now.</li>
          <li>Myo sees this panel and will flag trends, but won't change drug doses.</li></ul></section></div>`
        : `<section class="card"><p>Monitoring is off. On the Performance-enhancing drugs tab, tick any drug you use or are prescribed, such as TRT. Myo then adds hematocrit, blood pressure, lipids, liver and hormone checks here and flags dangerous values across the app.</p><button class="btn ghost" data-act="stk-tab" data-tab="peds">Open the drug reference</button></section>`) : ''}`;
    }
  });

  let view = 'supps';
  OS.act('stk-tab', (el) => { view = el.dataset.tab; OS.render(); });
  OS.act('stk-add', (el) => {
    const x = SUPPS.find((y) => y.id === el.dataset.id), id = 'stk-' + x.id;
    OS.update((s) => {
      const has = (s.customProtocol || []).some((i) => i.id === id);
      s.customProtocol = (s.customProtocol || []).filter((i) => i.id !== id);
      if (!has) s.customProtocol.push({ id, cat: 'supplement', title: `${x.name}: ${x.dose}`.slice(0, 90), detail: x.does, time: x.when.slice(0, 20), marker: null, custom: true });
    });
  });
  OS.change('stk-use', (el) => OS.update((s) => { ensure(s).using[el.dataset.id] = el.checked; }));
  OS.change('stk-tested', (el) => OS.update((s) => { ensure(s).tested = el.checked; }));
  OS.change('stk-lab', (el) => OS.update((s) => { const L = ensure(s).labs; if (el.value === '') delete L[el.dataset.k]; else L[el.dataset.k] = Number(el.value); }));

  OS.stack = { SUPPS, PEDS, MON, monStatus };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LONGEVITY: biological age, healthspan pillars and an evidence-graded longevity protocol ═══
   Biological age: Levine PhenoAge (2018) from 9 routine labs + age. Fitness age: VO2max against
   age norms (FRIEND registry medians). Pillars score the levers with the strongest mortality data.
   Prescription geroprotectors are reference only: no doses (same boundary as Stack). */
(function () {
  'use strict';
  const { esc, pill, icon, clamp } = OS;

  // PhenoAge inputs not in the core panel. Glucose and hs-CRP come from Biology.
  const PH = [
    ['alb', 'Albumin', 'g/dL', 3.5, 5.5], ['cr', 'Creatinine', 'mg/dL', 0.5, 1.4], ['lym', 'Lymphocytes', '%', 15, 50],
    ['mcv', 'MCV', 'fL', 75, 105], ['rdw', 'RDW', '%', 10, 17], ['alp', 'Alkaline phosphatase', 'U/L', 25, 150], ['wbc', 'White blood cells', '×10³/µL', 2, 15]
  ];
  const SAMPLE_PH = { alb: 4.7, cr: 1.0, lym: 33, mcv: 89, rdw: 13.2, alp: 64, wbc: 5.6 };
  // FRIEND treadmill VO2max medians by decade (ml/kg/min)
  const VO2_MED = { M: [[20, 48], [30, 43], [40, 38.5], [50, 34], [60, 30], [70, 26], [80, 22]], F: [[20, 38], [30, 34], [40, 30.5], [50, 27], [60, 24], [70, 21], [80, 18]] };

  // Protocol: [id, pillar, grade, title, detail, cat, time]
  const PROTO = [
    ['z2', 'cardio', 'A', 'Zone 2 cardio, 150–240 min a week', 'Conversational pace (60–70% HRmax), 3–4 sessions. Builds mitochondria and insulin sensitivity.', 'training', 'Daily'],
    ['vo2', 'cardio', 'A', 'VO₂max intervals once a week', '4 × 4 min at 90–95% HRmax, 3 min easy between. VO₂max is the strongest single predictor of all-cause mortality.', 'training', 'Weekly'],
    ['str', 'muscle', 'A', 'Strength train 2–3× a week, every major pattern', 'Squat, hinge, push, pull, carry. Keep 2 reps in reserve. Muscle and grip strength protect against falls, frailty and metabolic disease.', 'training', 'Weekly'],
    ['pwr', 'muscle', 'B', 'Power and balance work, 10 min', 'Jumps, fast step-ups, single-leg balance. Power declines fastest with age and predicts falls.', 'training', 'Twice weekly'],
    ['prot', 'metabolic', 'A', 'Protein 1.6 g/kg a day, fibre 30 g+', 'Spread protein over 3–4 meals. Mostly whole foods; plants, fish, olive oil.', 'nutrition', 'All day'],
    ['alc', 'metabolic', 'A', 'Alcohol: as little as possible', 'Under 3 drinks a week, none within 3 h of bed. Alcohol raises cancer risk and wrecks sleep quality.', 'nutrition', 'All day'],
    ['sleep', 'sleep', 'A', '7–9 h sleep, same times every day', 'Sleep regularity predicts mortality as well as duration does. Keep wake time within 30 min, weekends too.', 'sleep', '22:30'],
    ['sauna', 'cardio', 'B', 'Sauna 4–7× a week, 20 min at 80 °C', 'Linked with lower cardiovascular and all-cause mortality in Finnish cohorts. Hydrate; skip after alcohol.', 'mind', 'Evening'],
    ['social', 'mind', 'B', 'Daily social contact and a sense of purpose', 'Loneliness carries a mortality risk similar to smoking. Schedule it like training.', 'mind', 'Daily'],
    ['nonic', 'cardio', 'A', 'No smoking or vaping; daily sunscreen', 'Nicotine raises blood pressure and arterial stiffness. UV drives most skin ageing and skin cancer.', 'mind', 'Morning'],
    ['crea', 'muscle', 'B', 'Creatine 3–5 g daily', 'Helps keep muscle and strength with age; early data for cognition.', 'supplement', 'Daily'],
    ['o3', 'cardio', 'B', 'Omega-3, 2 g EPA + DHA', 'Aim for an omega-3 index of 8% or higher.', 'supplement', 'Dinner'],
    ['tre', 'metabolic', 'C', 'Eating window of 10–12 h', 'Mixed evidence beyond its effect on total calories. Stop eating 3 h before bed.', 'nutrition', 'All day']
  ];
  const PROTO_GRADE = { A: ['peak', 'A · strong'], B: ['good', 'B · good'], C: ['warn', 'C · mixed'] };
  const PILLARS = [
    ['cardio', 'Cardiorespiratory fitness'], ['muscle', 'Muscle and strength'], ['metabolic', 'Metabolic health'],
    ['heart', 'Heart and arteries'], ['inflam', 'Inflammation'], ['sleep', 'Sleep and recovery'], ['mind', 'Mind and connection']
  ];

  // Geroprotectors: reference only, no doses for prescription drugs
  const GERO = [
    { name: 'Rapamycin (sirolimus)', kind: 'Prescription', ev: 'Extends lifespan in mice across labs. Human ageing trials are small; it suppresses immunity at transplant doses.', st: 'Off-label for ageing; needs a prescriber.' },
    { name: 'Metformin', kind: 'Prescription', ev: 'Diabetes drug. The TAME trial on ageing is still pending. It can blunt fitness gains from training.', st: 'Off-label for ageing; needs a prescriber.' },
    { name: 'GLP-1 agonists (semaglutide, tirzepatide)', kind: 'Prescription', ev: 'Lower cardiovascular events in people with obesity. Muscle loss is a risk without strength training and protein.', st: 'Prescription for obesity or diabetes.' },
    { name: 'SGLT2 inhibitors', kind: 'Prescription', ev: 'Protect heart and kidneys in people with diabetes, heart failure or kidney disease.', st: 'Prescription only.' },
    { name: 'NAD⁺ precursors (NR, NMN)', kind: 'Supplement', ev: 'Raise blood NAD⁺ levels. No proven effect on human ageing outcomes yet.', st: 'Sold as supplements; quality varies. Grade C.' },
    { name: 'Senolytics (fisetin, dasatinib + quercetin)', kind: 'Mixed', ev: 'Clear senescent cells in animals. Human evidence is early and small.', st: 'Dasatinib is a prescription cancer drug. Fisetin is a supplement. Grade D.' }
  ];
  // Screenings: [title, from age, sex|null, how often]
  const SCREEN = [
    ['Blood pressure check', 18, null, 'Every year'], ['Lipids + ApoB, and Lp(a) once in your life', 18, null, 'Every 1–3 years'], ['Skin check', 18, null, 'Every year'],
    ['Dental cleaning', 18, null, 'Every 6 months'], ['Eye exam', 18, null, 'Every 2 years'], ['Cervical screening', 21, 'F', 'Every 3–5 years to 65'],
    ['DEXA scan: body composition and bone baseline', 30, null, 'Baseline, then every 2–3 years'], ['Coronary calcium (CAC) scan', 40, null, 'Once from 40, if risk factors'],
    ['Mammogram', 40, 'F', 'Every 2 years'], ['Colorectal cancer screening', 45, null, 'Colonoscopy every 10 years, or stool test yearly'],
    ['Prostate (PSA) discussion', 50, 'M', 'Every 2 years from 55–69'], ['Low-dose lung CT', 50, null, 'Yearly, only with a heavy smoking history'], ['Bone density', 65, 'F', 'From 65']
  ];

  function ensure(s) {
    if (!s.longevity) s.longevity = { ph: s.sample ? { ...SAMPLE_PH } : {}, phSrc: s.sample ? 'Sample panel' : '', vo2: null, grip: null, waist: s.sample ? 84 : null, plan: null };
    return s.longevity;
  }
  const mk = (s, id) => s.markers.find((m) => m.id === id);

  // PhenoAge lab → Health record id. Lymphocyte % can also come from absolute lymphocytes ÷ white cells on the same day.
  const REC = { alb: 'alb', cr: 'creat', lym: 'lymp', mcv: 'mcv', rdw: 'rdw', alp: 'alp', wbc: 'wbc' };
  // the newest value of each PhenoAge lab: the form below (dated by its draw date) or the Health record, whichever is
  // newer. An undated older entry in the form keeps its values; the record only fills its gaps.
  function phNow(s) {
    const G = ensure(s), out = { ...G.ph }, labs = (s.record && s.record.labs) || {}, base = G.phDate || null;
    Object.entries(REC).forEach(([k, id]) => {
      const h = labs[id] || [], L = h[h.length - 1];
      if (L && Number.isFinite(+L[1]) && (out[k] == null || (base && L[0] > base))) out[k] = +L[1];
    });
    if (out.lym == null && labs.lymph && labs.wbc) {
      const L = labs.lymph[labs.lymph.length - 1], W = L && labs.wbc.find((x) => x[0] === L[0]);
      if (W && +W[1] > 0) out.lym = Math.round((1000 * L[1]) / W[1]) / 10;
    }
    return out;
  }
  // Levine 2018 PhenoAge. Inputs in US units, converted to the model's units.
  const phenoReady = (s) => { const P = phNow(s); return !PH.some(([k]) => P[k] == null || isNaN(P[k])); };
  // the model itself, for any day: glucose mg/dL, hs-CRP mg/L and age at that day (the year-to-date chart rebuilds past points)
  function phenoCalc(L, gluMg, crpMgL, age) {
    if (PH.some(([k]) => L[k] == null || isNaN(L[k])) || !Number.isFinite(Number(gluMg)) || !Number.isFinite(Number(crpMgL)) || age == null) return null;
    const xb = -19.907 - 0.0336 * (L.alb * 10) + 0.0095 * (L.cr * 88.4) + 0.1953 * (gluMg / 18.016) + 0.0954 * Math.log(Math.max(0.01, crpMgL) / 10)
      - 0.0120 * L.lym + 0.0268 * L.mcv + 0.3306 * L.rdw + 0.00188 * L.alp + 0.0554 * L.wbc + 0.0804 * age;
    const M = 1 - Math.exp(-Math.exp(xb) * (Math.exp(120 * 0.0076927) - 1) / 0.0076927);
    const v = 141.50225 + Math.log(-0.00553 * Math.log(1 - M)) / 0.090165;
    return Number.isFinite(v) ? v : null;
  }
  function phenoAge(s) {
    const glu = mk(s, 'glu'), crp = mk(s, 'crp');
    if (!glu || !crp || !OS.hasValue(glu) || !OS.hasValue(crp) || !OS.plausible('glu', glu.value) || !OS.plausible('crp', crp.value)) return null;
    return phenoCalc(phNow(s), Number(glu.value), Number(crp.value), s.profile.age);
  }
  // VO2max: measured > athlete benchmark > Uth estimate from resting HR
  function vo2Of(s) {
    const G = ensure(s), b = s.athlete && s.athlete.bench && s.athlete.bench.runner && parseFloat(s.athlete.bench.runner.vo2);
    if (G.vo2) return { v: +G.vo2, src: 'Measured' };
    if (b) return { v: b, src: 'Runner benchmark' };
    // a phone step test (Full body check) from the last year is closer than an estimate from resting heart rate
    const st = OS.bodycheck && OS.bodycheck.latest ? OS.bodycheck.latest(s).step : null;
    if (st && st.v > 0 && st.d >= OS.dayKey(OS.addDays(new Date(), -365))) return { v: st.v, src: 'Phone step test (estimate)', d: st.d };
    if (!s.vitals.rhr) return { v: null, src: 'Needs a resting heart rate or a VO2max test' };
    return { v: 15.3 * (208 - 0.7 * s.profile.age) / s.vitals.rhr, src: 'Estimated from resting HR' };
  }
  function fitnessAge(sex, v) {
    if (v == null || !Number.isFinite(v)) return null;
    const t = VO2_MED[sex === 'F' ? 'F' : 'M'];
    if (v >= t[0][1]) return 25 - (v - t[0][1]) * 0.8;
    for (let i = 0; i < t.length - 1; i++) {
      const [a1, v1] = t[i], [a2, v2] = t[i + 1];
      if (v <= v1 && v >= v2) return a1 + 5 + ((v1 - v) / (v1 - v2)) * (a2 - a1);
    }
    return 85 + (t[t.length - 1][1] - v) * 1.5;
  }
  // Elite = top 2.5% for age, about 1.5× the median
  const vo2Target = (sex, age) => { const t = VO2_MED[sex === 'F' ? 'F' : 'M'], row = t.find((r, i) => age < (t[i + 1] || [999])[0]) || t[t.length - 1]; return Math.round(row[1] * 1.45); };

  function pillars(s, sc) {
    const e = (id) => { const m = mk(s, id); return m ? OS.markerEval(m).score : null; };
    const avg = (xs) => { const v = xs.filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const v = vo2Of(s), tgt = vo2Target(s.profile.sex, s.profile.age), labs = (s.enhance && s.enhance.labs) || {};
    const cap = OS.athlete ? OS.athlete.capacities(s, sc).c : null;
    const G = ensure(s), wht = G.waist ? G.waist / s.profile.heightCm : null;
    const bp = labs.sbp ? clamp(100 - Math.max(0, labs.sbp - 115) * 2.2 - Math.max(0, (labs.dbp || 75) - 75) * 2, 20, 100) : null;
    return {
      cardio: v.v == null ? null : Math.round(clamp(v.v / tgt, 0, 1) * 100),
      muscle: cap ? Math.round((cap.strength * 0.6 + cap.power * 0.4) * 100) : null,
      metabolic: avg([e('a1c'), e('ins'), e('glu'), e('tg'), wht ? Math.round(clamp(100 - (wht - 0.45) * 400, 20, 100)) : null]),
      heart: avg([e('apob'), e('lpa'), e('hdl'), bp]),
      inflam: avg([e('crp'), e('hcy')]),
      sleep: s.vitals.sleepH == null ? null : Math.round(clamp(((s.vitals.sleepScore ?? 75) + clamp(100 - Math.abs(s.vitals.sleepH - 8) * 25, 0, 100)) / 2, 0, 100)),
      mind: sc.parts.life == null ? null : Math.round(sc.parts.life)
    };
  }

  function summary(s, sc) {
    const pa = phenoAge(s), v = vo2Of(s), fa = fitnessAge(s.profile.sex, v.v);
    const parts = [pa, fa].filter((x) => x != null), myo = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
    return { age: s.profile.age, phenoAge: pa, vo2: v, fitnessAge: fa, myoAge: myo, pillars: pillars(s, sc || OS.scores(s)) };
  }

  const tone = (n) => (n == null ? 'muted' : n >= 85 ? 'peak' : n >= 70 ? 'good' : n >= 55 ? 'warn' : 'bad');
  const d1 = (x) => (x == null ? '—' : x.toFixed(1));
  const delta = (bio, age) => { if (bio == null || age == null) return '—'; const d = bio - age; return `${d <= 0 ? '−' : '+'}${Math.abs(d).toFixed(1)} y`; };

  function ageLine(age, pts) {
    const lo = Math.min(age, ...pts.map((p) => p[1])) - 6, hi = Math.max(age, ...pts.map((p) => p[1])) + 6, X = (a) => 20 + ((a - lo) / (hi - lo)) * 560;
    return `<svg class="lg-line" viewBox="0 0 600 70" role="img" aria-label="Biological ages against your age of ${age}">
      <defs><linearGradient id="lgg" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#3b82f6"/><stop offset="1" stop-color="#f43f5e"/></linearGradient></defs>
      <text x="20" y="66" class="lg-t">Younger</text><text x="580" y="66" text-anchor="end" class="lg-t">Older</text>
      <rect x="20" y="22" width="560" height="8" rx="4" fill="url(#lgg)" opacity=".55"/>
      <line x1="${X(age)}" x2="${X(age)}" y1="6" y2="46" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>
      <text x="${X(age)}" y="66" text-anchor="middle" class="lg-t b">You ${age}</text>
      ${pts.map(([l, a], i) => `<circle cx="${X(a)}" cy="26" r="11" class="lg-dot lg-d${i}"><title>${esc(l)} ${d1(a)}</title></circle>`).join('')}
    </svg>`;
  }

  OS.register('longevity', {
    title: 'Longevity', icon: 'longevity',
    mount(root, s, sc) { return OS.lifespan ? OS.lifespan.mount(root, s, sc) : undefined; },
    render(s, sc) {
      const G = ensure(s), S = summary(s, sc), age = s.profile.age, P = S.pillars;
      const inProto = new Set((s.customProtocol || []).map((i) => i.id));
      const pts = [S.phenoAge != null ? ['PhenoAge', S.phenoAge] : null, ['Fitness age', S.fitnessAge]].filter(Boolean);
      const labs = (s.enhance && s.enhance.labs) || {}, tgt = vo2Target(s.profile.sex, age);
      const weakest = PILLARS.filter(([k]) => P[k] != null).sort((a, b) => P[a[0]] - P[b[0]]).slice(0, 2).map(([k]) => k);
      const pillarRows = PILLARS.map(([k, l]) => `<div class="lg-pil ${weakest.includes(k) ? 'focus' : ''}"><div class="lg-pil-h"><span>${esc(l)}</span><b class="num">${P[k] ?? '—'}</b></div>
          <div class="lg-bar"><i class="t-${tone(P[k])}" style="width:${P[k] ?? 0}%"></i></div>${weakest.includes(k) ? '<span class="tag tag-go">Biggest lever now</span>' : ''}</div>`).join('');
      const targets = [['apob', '< 60 mg/dL'], ['lpa', '< 30 nmol/L, test once'], ['a1c', '4.6–5.1%'], ['ins', '2–5 µIU/mL'], ['crp', '< 0.5 mg/L'], ['hcy', '< 7 µmol/L'], ['o3', '8–12%'], ['vitd', '50–60 ng/mL']]
        .map(([id, t]) => { const m = mk(s, id); if (!m) return ''; const e = OS.markerEval(m); return `<tr><td><b>${esc(m.name)}</b></td><td class="num">${OS.dash(m.value)} ${esc(m.unit)}</td><td class="num">${esc(t)}</td><td>${pill(e.status, e.label)}</td></tr>`; }).join('')
        + `<tr><td><b>VO₂max</b><span class="muted small block">${esc(S.vo2.src)}</span></td><td class="num">${S.vo2.v == null ? '—' : d1(S.vo2.v) + ' ml/kg/min'}</td><td class="num">≥ ${tgt} (elite for age)</td><td>${S.vo2.v == null ? pill('muted', 'No data yet') : pill(S.vo2.v >= tgt ? 'good' : S.vo2.v >= tgt * 0.8 ? 'warn' : 'bad', S.vo2.v >= tgt ? 'Elite' : S.vo2.v >= tgt * 0.8 ? 'Above average' : 'Build it')}</td></tr>`
        + `<tr><td><b>Blood pressure</b></td><td class="num">${labs.sbp ? `${labs.sbp}/${labs.dbp || '?'}` : '—'} mmHg</td><td class="num">< 120/80</td><td>${labs.sbp ? pill(labs.sbp < 120 && (labs.dbp || 0) < 80 ? 'good' : labs.sbp < 140 ? 'warn' : 'bad', labs.sbp < 120 && (labs.dbp || 0) < 80 ? 'Peak' : labs.sbp < 140 ? 'Raised' : 'High') : '<span class="muted small">Enter below</span>'}</td></tr>`
        + `<tr><td><b>Waist-to-height</b></td><td class="num">${G.waist ? (G.waist / s.profile.heightCm).toFixed(2) : '—'}</td><td class="num">< 0.50</td><td>${G.waist ? pill(G.waist / s.profile.heightCm < 0.5 ? 'good' : 'warn', G.waist / s.profile.heightCm < 0.5 ? 'Peak' : 'Above target') : '<span class="muted small">Enter below</span>'}</td></tr>`;
      const protoCards = PROTO.map(([id, pil, gr, t, d]) => {
        const g = PROTO_GRADE[gr], on = inProto.has('lng-' + id), lead = weakest.includes(pil);
        return `<article class="supp ${lead ? 'fit' : ''}"><div class="supp-h"><b>${esc(t)}</b>${pill(g[0], g[1])}</div><p>${esc(d)}</p>
          <div class="supp-tags"><span class="tag">${esc((PILLARS.find((p) => p[0] === pil) || [, pil])[1])}</span>${lead ? '<span class="tag tag-go">Targets your weakest pillar</span>' : ''}</div>
          <button class="btn ${on ? 'ghost' : ''} sm" data-act="lng-add" data-id="${id}">${on ? 'In protocol · remove' : 'Add to protocol'}</button></article>`;
      }).join('');
      const scr = SCREEN.filter(([, from, sex]) => !sex || sex === s.profile.sex).map(([t, from, , how]) => `<li class="${age >= from ? 'due' : ''}"><b>${esc(t)}</b><span>${age >= from ? 'Due now · ' : `From ${from} · `}${esc(how)}</span></li>`).join('');
      const plan = G.plan;
      return `${OS.ui.head('Healthspan · biological age · longevity protocol', 'Longevity', 'Add healthy years, not just years. Myo measures how fast you are ageing and aims every lever at slowing it.',
        `<div class="hstat"><span>Myo age</span><b class="num">${d1(S.myoAge)}</b></div><div class="hstat"><span>vs your age</span><b class="num">${delta(S.myoAge, age)}</b></div>`)}
      <section class="lg-hero">
        <div class="lg-hero-l">
          <span class="lg-k">Biological age</span>
          <div class="lg-big"><b class="num">${d1(S.myoAge)}</b><span>years<br>you are ${age}</span></div>
          <p>${S.myoAge == null ? 'Add a resting heart rate (connect a ring or strap) or a VO₂max test, plus the PhenoAge blood markers, and Myo estimates how fast your body is ageing.' : S.myoAge < age ? `Your body is ageing like someone ${Math.abs(S.myoAge - age).toFixed(1)} years younger. Keep pushing the two weakest pillars.` : `Your body is ageing like someone ${Math.abs(S.myoAge - age).toFixed(1)} years older. The protocol below targets the fastest wins.`}</p>
        </div>
        <div class="lg-hero-r">
          ${ageLine(age, pts)}
          <div class="lg-mini"><div><span><i class="lg-key lg-d0"></i>PhenoAge</span><b class="num">${d1(S.phenoAge)}</b><em>${S.phenoAge != null ? delta(S.phenoAge, age) : 'Add 7 labs below'}</em></div>
            <div><span><i class="lg-key lg-d1"></i>Fitness age</span><b class="num">${d1(S.fitnessAge)}</b><em>VO₂max ${d1(S.vo2.v)}</em></div>
            <div><span>Peak markers</span><b class="num">${sc.peak}</b><em>of ${sc.markers.length}</em></div></div>
        </div>
      </section>
      ${OS.pace ? OS.pace.card(s) : ''}
      ${OS.lifespan ? OS.lifespan.card(s, sc) : ''}
      <div class="grid g-2-1">
        <section class="card"><div class="card-h"><h2>Healthspan pillars</h2><span class="muted small">0–100 · aim for 85+</span></div><div class="lg-pils">${pillarRows}</div></section>
        <section class="card"><div class="card-h"><h2>Your numbers</h2></div>
          <form class="bench" data-submit="lng-in">
            <label class="field" for="lg-vo2"><span>VO₂max <em>ml/kg/min, from a lab test or watch</em>${OS.views.metab ? ' <a class="small" href="#metab">Have a test report?</a>' : ''}</span><input id="lg-vo2" name="vo2" type="number" step="0.1" value="${G.vo2 ?? ''}" placeholder="${S.vo2.v == null ? 'e.g. 45' : d1(S.vo2.v) + ' est.'}"></label>
            <label class="field" for="lg-grip"><span>Grip strength <em>kg, best hand</em></span><input id="lg-grip" name="grip" type="number" step="0.5" value="${G.grip ?? ''}"></label>
            <label class="field" for="lg-waist"><span>Waist <em>cm, at the navel</em></span><input id="lg-waist" name="waist" type="number" step="0.5" value="${G.waist ?? ''}"></label>
            <label class="field" for="lg-sbp"><span>Blood pressure <em>systolic / diastolic</em></span><span class="row"><input id="lg-sbp" name="sbp" type="number" value="${labs.sbp ?? ''}" placeholder="120" aria-label="Systolic"><input name="dbp" type="number" value="${labs.dbp ?? ''}" placeholder="80" aria-label="Diastolic"></span></label>
            <button class="btn sm">Save</button></form></section>
      </div>
      <section class="card"><div class="card-h"><h2>Longevity protocol</h2><span class="muted small">A = strong evidence · highlighted cards target your weakest pillars</span></div><div class="supp-grid">${protoCards}</div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Longevity targets</h2><span class="muted small">Peak, not just normal</span></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marker</th><th>You</th><th>Target</th><th>Status</th></tr></thead><tbody>${targets}</tbody></table></div>
          <p class="fine">Every marker Myo tracks, with retest dates: <a href="#scorecard">Biomarker scorecard</a>.</p></section>
        <section class="card"><div class="card-h"><h2>PhenoAge labs</h2><span class="muted small">${esc(G.phDate ? `Drawn ${OS.fmtDate(G.phDate)}` : G.phSrc || 'Not entered')}</span></div>
          <form class="bench lg-ph" data-submit="lng-ph">${(() => { const P = phNow(s); return PH.map(([k, l, u]) => `<label class="field" for="ph-${k}"><span>${esc(l)} <em>${esc(u)}</em></span><input id="ph-${k}" name="${k}" type="number" step="any" value="${P[k] ?? ''}"></label>`).join(''); })()}
            <label class="field" for="ph-d"><span>Date of the blood draw</span><input id="ph-d" name="d" type="date" max="${OS.dayKey()}" value="${esc(G.phDate || OS.dayKey())}"></label>
            <button class="btn sm">Save labs</button></form>
          <p class="fine">PhenoAge (Levine et al., 2018) combines these 7 standard blood-panel values with fasting glucose and hs-CRP from Biology. A gap of more than a few years from your age is meaningful. Enter each new draw with its date: every complete draw adds a point to your pace of aging.</p></section>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Screening timeline</h2><span class="muted small">Book these with a clinician · Myo tracks them</span></div><ul class="lg-scr">${scr}</ul></section>
        <section class="card"><div class="card-h"><h2>Geroprotectors</h2><span class="muted small">Reference · no doses</span></div>
          <div class="lg-gero">${GERO.map((g) => `<div><div class="supp-h"><b>${esc(g.name)}</b><span class="tag">${esc(g.kind)}</span></div><p>${esc(g.ev)}</p><p class="muted small">${esc(g.st)}</p></div>`).join('')}</div>
          <p class="fine">Myo doesn't dose prescription drugs. Exercise, sleep, protein and blood-pressure and ApoB control beat every pill on this list for proven years gained.</p></section>
      </div>
      <section class="card myo-plan"><div class="card-h"><h2>Myo's longevity plan</h2><span class="chip chip-ai">AI coach</span></div>
        ${plan ? `<div class="md">${OS.athlete ? OS.athlete.mdl(plan.text) : esc(plan.text)}</div><p class="fine">Written ${esc(new Date(plan.at).toLocaleDateString())}.</p>` : '<p class="muted small">Myo reads your biological age, pillars, labs, wearables and training, then writes a 12-month plan to lower your biological age: priorities by quarter, weekly training split, nutrition, sleep, retest dates and the targets to hit.</p>'}
        <button class="btn" data-act="lng-myo" ${busy ? 'disabled' : ''}>${icon('coach', 15)} ${busy ? 'Myo is writing your plan…' : plan ? 'Rewrite with Myo' : 'Build my longevity plan'}</button></section>`;
    }
  });

  /* ── actions ─────────────────────────────────────────────────────── */
  let busy = false;
  const num = (v) => (v === '' || v == null || isNaN(+v) ? null : +v);
  OS.act('lng-in', (f) => {
    const v = Object.fromEntries([...f.elements].filter((e) => e.name).map((e) => [e.name, num(e.value)]));
    OS.update((s) => {
      const G = ensure(s); G.vo2 = v.vo2; G.grip = v.grip; G.waist = v.waist;
      s.enhance = s.enhance || { using: {}, tested: false, labs: {} };
      ['sbp', 'dbp'].forEach((k) => { if (v[k] == null) delete s.enhance.labs[k]; else s.enhance.labs[k] = v[k]; });
    });
    OS.toast('Saved. Biological age and pillars updated.');
  });
  OS.act('lng-ph', (f) => {
    const d = (f.elements.d && /^\d{4}-\d{2}-\d{2}$/.test(f.elements.d.value) && f.elements.d.value <= OS.dayKey()) ? f.elements.d.value : OS.dayKey();
    // the widest values a real result can take (the Health record's limits): anything outside is a typo or a wrong unit
    const lim = (k) => (OS.record && OS.record.X[REC[k]] && OS.record.X[REC[k]][4]) || [0, Infinity];
    const vals = PH.map(([k]) => [k, num(f.elements[k] && f.elements[k].value), ...lim(k)]);
    const odd = vals.filter(([, v, lo, hi]) => v != null && (v < lo || v > hi));
    if (odd.length) { OS.toast(`Check ${odd.map(([k]) => PH.find((p) => p[0] === k)[1]).join(', ')}: that value looks wrong for its unit.`); return; }
    OS.update((s) => {
      const G = ensure(s);
      vals.forEach(([k, v]) => { if (v == null) delete G.ph[k]; else G.ph[k] = v; });
      G.phDate = d; G.phSrc = 'Entered ' + new Date().toLocaleDateString();
      // the same draw lands in the Health record, dated, so every complete draw becomes a point for pace of aging
      if (OS.record && OS.record.put) vals.forEach(([k, v]) => { if (v != null) OS.record.put(s, REC[k], v, d); });
    });
    OS.toast('PhenoAge labs saved');
  });
  OS.act('lng-add', (el) => {
    const p = PROTO.find((x) => x[0] === el.dataset.id), id = 'lng-' + p[0];
    OS.update((s) => {
      const has = (s.customProtocol || []).some((i) => i.id === id);
      s.customProtocol = (s.customProtocol || []).filter((i) => i.id !== id);
      if (!has) s.customProtocol.push({ id, cat: p[5], title: p[3], detail: p[4], time: p[6], marker: null, custom: true });
    });
  });
  OS.act('lng-myo', async () => {
    if (busy) return;
    const s = OS.state, sc = OS.scores(s), S = summary(s, sc), G = ensure(s);
    const weak = PILLARS.filter(([k]) => S.pillars[k] != null).sort((a, b) => S.pillars[a[0]] - S.pillars[b[0]]);
    const fallback = () => [`## Lower your biological age: 12 months`, `You are ${s.profile.age}; Myo age ${d1(S.myoAge)} (PhenoAge ${d1(S.phenoAge)}, fitness age ${d1(S.fitnessAge)}).`,
      `### Months 1–3: ${weak[0][1]}`, ...PROTO.filter((p) => p[1] === weak[0][0]).map((p) => `- ${p[3]}`),
      `### Months 4–6: ${weak[1][1]}`, ...PROTO.filter((p) => p[1] === weak[1][0]).map((p) => `- ${p[3]}`),
      '### Months 7–12: consolidate', '- Zone 2 150+ min and one VO₂max session every week', '- Strength 3× a week; retest grip and 5RM each quarter',
      '### Retest', '- Full labs and PhenoAge every 90 days', `- VO₂max test at month 6; target ${vo2Target(s.profile.sex, s.profile.age)} ml/kg/min`].join('\n');
    const sample = OS.caps && OS.caps.sample;
    if (!sample) { OS.update((st) => { ensure(st).plan = { text: fallback(), at: new Date().toISOString() }; }); return; }
    busy = true; OS.render();
    const data = {
      profile: s.profile, chronologicalAge: s.profile.age, myoAge: +d1(S.myoAge), phenoAge: S.phenoAge && +d1(S.phenoAge), fitnessAge: +d1(S.fitnessAge), vo2max: { value: S.vo2.v == null ? null : +S.vo2.v.toFixed(1), source: S.vo2.src, eliteTarget: vo2Target(s.profile.sex, s.profile.age) },
      pillars: S.pillars, weakestPillars: weak.slice(0, 2).map((w) => w[1]), gripKg: G.grip, waistCm: G.waist, bloodPressure: s.enhance && s.enhance.labs ? { sbp: s.enhance.labs.sbp, dbp: s.enhance.labs.dbp } : null,
      biomarkers: sc.markers.map(({ m, e }) => `${m.name} ${m.value} ${m.unit} (${e.label}, peak ${OS.ui.fmtR(OS.peakOf(m))})`), phenoLabs: G.ph, vitals: s.vitals, redFlags: sc.redFlags,
      training: s.training.program, protocolLibrary: PROTO.map((p) => `${p[3]} [${p[2]}]`)
    };
    const prompt = `You are Myo, the autonomous performance physiologist inside the Myo app (built on Myokinetics OS). Write this member's 12-month longevity plan to lower their biological age and extend healthspan. Prioritise the two weakest pillars first, use their real numbers, and aim biomarkers at peak ranges.
Structure in markdown: a 2-line summary with their Myo age vs real age; then Quarter 1–4 headings, each with training (weekly split with zone 2 minutes, VO2max intervals, strength days), nutrition, sleep and recovery, and the measurable targets for that quarter; then a Retest schedule.
Rules: evidence-based only, and say the evidence grade for anything below strong. Never give doses, cycles or sourcing for prescription drugs or hormones (rapamycin, metformin, GLP-1s, testosterone); you may say "discuss with a prescriber". Supplements with doses are fine. If redFlags is not empty, open with it and tell them to get in-person care first. Under 450 words.
Member data (JSON): ${JSON.stringify(data)}`;
    let text;
    try { const r = await sample(prompt, { cache: false, modelTier: 'complex' }); text = (r.text || '').trim() || fallback(); }
    catch (e) { text = fallback() + (e && e.code === 'not_granted' ? '\n\nAI access was declined, so this is the offline plan.' : ''); }
    busy = false;
    OS.update((st) => { ensure(st).plan = { text, at: new Date().toISOString() }; });
  });

  OS.longevity = { summary, phenoAge, phenoCalc, phenoReady, phNow, vo2Of, fitnessAge, vo2Target, ensure, SCREEN, PH, REC, SAMPLE_PH };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — WEARABLES: Oura Ring + WHOOP + the phone's own health store ═══
   In the iPhone/Android app a third source, "health", reads Apple Health or Health Connect (js/native.js); on the web
   it shows only when an account already holds those days.
   Three ways in, all normalised to one daily record per source:
   1. File import (works everywhere, no keys): the member's own Oura or WHOOP export (CSV or JSON), or saved API JSON.
   2. API via the Merakinetics proxy (production): OAuth tokens live server-side; the page calls
      {proxy}/oura/v2/usercollection/* and {proxy}/whoop/v2/*. Oura's API refuses browser calls (no CORS),
      and WHOOP requires the client secret server-side, so production must use the proxy.
   3. WHOOP access token (developer testing): WHOOP's API accepts browser calls with a Bearer token.
   Verified against Oura API v2 (OpenAPI 1.43) and WHOOP API v2 docs, 2026-11.
   The chosen source drives vitals → readiness → Myo Score, protocol gating, Coach, Longevity and Function. */
(function () {
  'use strict';
  const { esc, pill, icon, clamp, dayKey, addDays } = OS;
  const LS = 'myo-wear';
  const cfg = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } })();
  // a hosted build can set the proxy once in js/config.js (MYO_CONFIG.wearablesProxy); a value saved on this device wins
  if (!cfg.proxy && window.MYO_CONFIG && window.MYO_CONFIG.wearablesProxy) cfg.proxy = window.MYO_CONFIG.wearablesProxy;
  const saveCfg = () => { try { localStorage.setItem(LS, JSON.stringify(cfg)); } catch {} };
  const SRC = {
    oura: { n: 'Oura Ring', score: 'Readiness', sleep: 'Sleep score', give: ['Readiness and sleep scores', 'Average nightly HRV', 'Lowest resting HR', 'Sleep stages and duration', 'Temperature deviation', 'SpO₂ and breathing rate', 'Steps and calories'] },
    whoop: { n: 'WHOOP', score: 'Recovery', sleep: 'Sleep performance', give: ['Recovery score', 'HRV (RMSSD) and resting HR', 'Day strain and energy', 'Sleep performance and stages', 'Skin temperature', 'SpO₂ and respiratory rate'] },
    health: { get n() { return OS.native ? OS.native.healthName : 'Phone health'; }, score: 'Readiness', sleep: 'Sleep', give: ['Steps and active energy', 'Sleep with deep and REM, from any watch, ring or app that writes it', 'Resting HR and HRV', 'SpO₂ and breathing rate', 'Weight and body fat from a smart scale'] }
  };
  const KEYS = ['oura', 'whoop', 'health'];
  // the phone source appears in the app, or on the web once an account already holds its days
  const shown = (W) => KEYS.filter((k) => k !== 'health' || (OS.native && OS.native.on) || (W.health && W.health.days.length));
  const KEEP_DAYS = 180;

  function ensure(s) {
    if (!s.wear) s.wear = { oura: { via: null, at: null, days: [] }, whoop: { via: null, at: null, days: [] }, primary: 'auto', insight: null };
    if (!s.wear.health) s.wear.health = { via: null, at: null, days: [] };
    return s.wear;
  }

  /* ── parsing: CSV / JSON / API-shaped records → daily rows ───────── */
  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.filter((r) => r.some((x) => x.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  }
  const nk = (k) => String(k).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  function flat(o, pre = '', out = {}) {
    for (const [k, v] of Object.entries(o || {})) {
      const key = pre ? pre + '_' + nk(k) : nk(k);
      if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, key, out); else if (!Array.isArray(v)) out[key] = v;
    }
    return out;
  }
  // collect record-like objects from any JSON shape (API pages, export bundles, arrays)
  function records(json) {
    const out = [];
    const walk = (x, depth) => {
      if (depth > 4 || !x) return;
      if (Array.isArray(x)) { if (x.length && typeof x[0] === 'object' && !Array.isArray(x[0])) x.forEach((r) => out.push(r)); else x.forEach((y) => walk(y, depth + 1)); return; }
      if (typeof x === 'object') for (const v of Object.values(x)) walk(v, depth + 1);
    };
    walk(json, 0); return out;
  }
  const num = (v) => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : null; };
  const hours = (v, key) => { const x = num(v); if (x == null) return null; if (/milli/.test(key)) return x / 3.6e6; if (/(^|_)min(utes)?(_|$)/.test(key)) return x / 60; if (/(^|_)sec(onds)?(_|$)/.test(key) || x > 1000) return x / 3600; if (x > 24) return x / 60; return x; };
  function dateOf(f) {
    const order = ['day', 'summary_date', 'date', 'calendar_date', 'wake_onset', 'cycle_start_time', 'sleep_onset', 'bedtime_end', 'end', 'created_at', 'start', 'timestamp'];
    for (const k of order) {
      const v = f[k]; if (!v) continue;
      const m = String(v).match(/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}))?/); if (!m) continue;
      let d = `${m[1]}-${m[2]}-${m[3]}`;
      if (['cycle_start_time', 'sleep_onset', 'start'].includes(k) && m[4] != null && +m[4] >= 12) d = dayKey(addDays(new Date(d + 'T12:00:00'), 1));
      return d;
    }
    return null;
  }
  function mapRecord(raw) {
    const f = flat(raw), keys = Object.keys(f).filter((k) => !/contributors|delta|trend|balance|_items|target|goal/.test(k)), has = (k) => k in f;
    const d = dateOf(f); if (!d) return null;
    if (f.nap === true || f.nap === 'true' || f.type === 'deleted' || f.type === 'rest' || f.type === 'late_nap') return null;
    const r = { d };
    const isReady = has('temperature_deviation'), isDailySleep = has('score') && Object.keys(f).some((k) => /^contributors_(deep_sleep|rem_sleep|total_sleep)/.test(k));
    for (const k of keys) {
      const v = f[k];
      if (/(^|_)(recovery_score|readiness_score)$/.test(k) || (isReady && k === 'score') || k === 'readiness_score') r.score = num(v);
      else if ((/sleep_score$|sleep_performance/.test(k)) || (isDailySleep && k === 'score')) r.sleepScore = num(v);
      else if (/heart_rate_variability|average_hrv|hrv_rmssd|^hrv$|^rmssd$|^average_hrv_ms$/.test(k)) r.hrv = num(v);
      else if (/resting_heart_rate|lowest_heart_rate|hr_lowest|lowest_resting/.test(k)) r.rhr = num(v);
      else if (/asleep_duration|total_sleep_duration|^total_sleep$|^sleep_duration/.test(k)) r.sleepH = hours(v, k);
      else if (/(deep|slow_wave).*(duration|time)/.test(k)) r.deepH = hours(v, k);
      else if (/rem.*(duration|time)/.test(k) && !/remaining/.test(k)) r.remH = hours(v, k);
      else if (/day_strain|score_strain|^strain$/.test(k)) r.strain = num(v);
      else if (/total_calories|energy_burned/.test(k)) r.kcal = num(v);
      else if (/kilojoule/.test(k)) { const x = num(v); r.kcal = x != null ? x / 4.184 : null; }
      else if (/active_calories/.test(k) && r.kcal == null) r.kcal = num(v);
      else if (/(^|_)steps$|step_count/.test(k)) r.steps = num(v);
      else if (/^temperature_deviation$|temperature_deviation_c/.test(k)) r.tempDev = num(v);
      else if (/skin_temp/.test(k)) r.skinTemp = num(v);
      else if (/spo2_percentage(_average)?$|blood_oxygen|^spo2$/.test(k)) r.spo2 = num(v);
      else if (/respiratory_rate|average_breath|breath_average/.test(k)) r.resp = num(v);
    }
    // WHOOP API sleep: asleep = in bed − awake − no data
    if (r.sleepH == null && has('score_stage_summary_total_in_bed_time_milli')) r.sleepH = (num(f.score_stage_summary_total_in_bed_time_milli) - (num(f.score_stage_summary_total_awake_time_milli) || 0) - (num(f.score_stage_summary_total_no_data_time_milli) || 0)) / 3.6e6;
    return Object.keys(r).length > 1 ? r : null;
  }
  function mergeDays(existing, recs) {
    const by = new Map(existing.map((x) => [x.d, { ...x }]));
    let n = 0;
    for (const r of recs) {
      const cur = by.get(r.d) || { d: r.d };
      const sleepy = ['sleepH', 'hrv', 'rhr', 'deepH', 'remH', 'resp'];
      const longer = r.sleepH == null || cur.sleepH == null || r.sleepH >= cur.sleepH;   // keep the main sleep, not naps
      for (const [k, v] of Object.entries(r)) { if (k === 'd' || v == null || !isFinite(v)) continue; if (sleepy.includes(k) && !longer && cur[k] != null) continue; cur[k] = Math.round(v * 100) / 100; }
      by.set(r.d, cur); n++;
    }
    const days = [...by.values()].sort((a, b) => a.d.localeCompare(b.d)).slice(-KEEP_DAYS);
    return { days, n };
  }
  async function readFiles(files) {
    const recs = []; let skipped = 0, zip = false;
    for (const f of files) {
      if (/\.zip$/i.test(f.name)) { zip = true; continue; }
      const text = await f.text();
      try {
        const t = text.trim();
        const raw = t.startsWith('{') || t.startsWith('[') ? records(JSON.parse(t)) : parseCSV(text);
        raw.forEach((x) => { const r = mapRecord(x); if (r) recs.push(r); else skipped++; });
      } catch (e) { skipped++; }
    }
    return { recs, skipped, zip };
  }

  /* ── vitals: the chosen source drives readiness across the OS ────── */
  const mean = (xs) => { const v = xs.filter((x) => x != null && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  function primaryOf(W) {
    if (KEYS.includes(W.primary) && W[W.primary] && W[W.primary].days.length) return W.primary;
    // most recent day wins; on a tie a ring or strap beats the phone (it measures the night directly)
    let best = null, bd = '';
    for (const k of KEYS) { const L = W[k] && W[k].days.slice(-1)[0]; if (L && L.d > bd) { best = k; bd = L.d; } }
    return best;
  }
  function applyVitals(s) {
    const W = ensure(s), p = primaryOf(W); if (!p) return;
    if (!W.backup) W.backup = { v: JSON.parse(JSON.stringify(s.vitals)), w: { ...s.wearables } };   // restored if every source is removed
    const days = W[p].days, L = [...days].reverse().find((x) => x.hrv != null || x.sleepH != null); if (!L) return;
    const prior = days.filter((x) => x.d < L.d).slice(-30), v = s.vitals, r1 = (x) => Math.round(x * 10) / 10;
    if (L.hrv != null) { v.hrv = Math.round(L.hrv); v.hrvBase = Math.round(mean(prior.map((x) => x.hrv)) || L.hrv); v.hrvTrend = days.filter((x) => x.hrv != null).slice(-7).map((x) => Math.round(x.hrv)); }
    if (L.rhr != null) { v.rhr = Math.round(L.rhr); v.rhrBase = Math.round(mean(prior.map((x) => x.rhr)) || L.rhr); }
    if (L.sleepH != null) v.sleepH = r1(L.sleepH);
    if (L.sleepScore != null) v.sleepScore = Math.round(L.sleepScore);
    if (L.steps != null) v.steps = Math.round(L.steps);
    v.src = `${SRC[p].n} · ${W[p].via === 'sample' ? 'sample data' : W[p].via === 'file' ? 'imported file' : W[p].via === 'phone' ? 'this phone' : 'API'} · ${L.d}`;
    s.wearables[p] = true;
  }

  /* ── sample data (clearly labelled) ──────────────────────────────── */
  function sampleDays(src) {
    let seed = src === 'oura' ? 5 : 9; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
    return [...Array(45)].map((_, i) => {
      const d = dayKey(addDays(new Date(), i - 44)), wk = Math.sin(i / 3.2), hrv = 64 + wk * 6 + r() * 8 + i * 0.08;
      const base = { d, hrv: hrv * (src === 'whoop' ? 1.08 : 1), rhr: 55 - wk * 2 + r() * 2, sleepH: 7.3 + r() * 1.1 + wk * 0.2, deepH: 1.3 + r() * 0.3, remH: 1.7 + r() * 0.4, resp: 14.6 + r() * 0.6, spo2: 96.5 + r() };
      return src === 'oura' ? { ...base, score: clamp(78 + wk * 8 + r() * 10, 40, 99), sleepScore: clamp(80 + r() * 14, 50, 99), tempDev: r() * 0.4, steps: 8200 + r() * 4000, kcal: 2500 + r() * 400 }
        : { ...base, score: clamp(66 + wk * 18 + r() * 16, 15, 99), sleepScore: clamp(84 + r() * 18, 50, 100), strain: clamp(11 + r() * 8, 2, 20), kcal: 2600 + r() * 600, skinTemp: 33.6 + r() * 0.5 };
    }).map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v])));
  }

  /* ── charts: one axis each, two series max, hover crosshair ──────── */
  const CH = {};
  function lineChart(id, title, unit, keyF, W, n = 30, cap = Infinity) {
    const end = dayKey(), dates = [...Array(n)].map((_, i) => dayKey(addDays(new Date(), i - n + 1)));
    const series = KEYS.filter((k) => W[k] && W[k].days.length).map((k) => { const by = new Map(W[k].days.map((x) => [x.d, x])); return { k, name: SRC[k].n, pts: dates.map((d) => { const x = by.get(d); const v = x ? keyF(x) : null; return v == null || !isFinite(v) ? null : v; }) }; }).filter((sr) => sr.pts.some((v) => v != null));
    if (!series.length) return `<figure class="wv-chart"><figcaption>${esc(title)}</figcaption><p class="muted small">No ${esc(title.toLowerCase())} data in the last ${n} days.</p></figure>`;
    const vals = series.flatMap((sr) => sr.pts.filter((v) => v != null)); let lo = Math.min(...vals), hi = Math.max(...vals); const pad = (hi - lo) * 0.15 || 2; lo = Math.max(0, lo - pad); hi = Math.min(cap, hi + pad);
    const w = 320, h = 150, l = 34, r = 12, t = 10, b = 22, X = (i) => l + (i / (n - 1)) * (w - l - r), Y = (v) => t + (1 - (v - lo) / (hi - lo)) * (h - t - b);
    const ticks = [lo, (lo + hi) / 2, hi].map((v) => `<line x1="${l}" x2="${w - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="wv-grid"/><text x="${l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" class="wv-ax">${Math.round(v)}</text>`).join('');
    const paths = series.map((sr) => { let dStr = '', pen = false; sr.pts.forEach((v, i) => { if (v == null) { pen = false; return; } dStr += `${pen ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`; pen = true; }); const li = sr.pts.map((v, i) => (v == null ? -1 : i)).filter((i) => i >= 0).pop(); return `<path d="${dStr}" class="wv-line wv-${sr.k}"/><circle cx="${X(li).toFixed(1)}" cy="${Y(sr.pts[li]).toFixed(1)}" r="3.5" class="wv-end wv-${sr.k}"/>`; }).join('');
    CH[id] = { dates, series, X, Y, w, h, t, b, l, r, unit, n };
    return `<figure class="wv-chart"><figcaption><span>${esc(title)}</span><span class="wv-legend">${series.map((sr) => `<i class="wv-key wv-${sr.k}"></i>${esc(sr.name)}`).join('')}</span></figcaption>
      <div class="wv-plot" data-chart="${id}"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}, last ${n} days, ${series.map((sr) => sr.name).join(' and ')}">${ticks}<text x="${l}" y="${h - 6}" class="wv-ax">${esc(dates[0].slice(5))}</text><text x="${w - r}" y="${h - 6}" text-anchor="end" class="wv-ax">${esc(end.slice(5))}</text>${paths}<line class="wv-cross" x1="0" x2="0" y1="${t}" y2="${h - b}" visibility="hidden"/></svg><div class="wv-tip" hidden></div></div></figure>`;
  }

  /* ── API sync ────────────────────────────────────────────────────── */
  async function apiGet(url, headers) {
    let r; try { r = await fetch(url, { headers }); } catch { throw new Error("Couldn't reach the API from this page. Oura needs the Merakinetics proxy, and the Claude viewer may block outside connections."); }
    if (r.status === 401 || r.status === 403) throw new Error(cfg.proxy ? 'Your Myo session has expired. Sign in again on the Profile page.' : 'The service rejected the token. It may have expired (WHOOP tokens last about an hour).');
    if (r.status === 409) { const j = await r.json().catch(() => ({})); throw new Error(j.error === 'reconnect_required' ? 'This wearable needs reconnecting. Use Reconnect below.' : 'Connect this wearable first with the Connect button.'); }
    if (r.status === 429) { const ra = r.headers.get('Retry-After'); throw new Error(`Rate limit reached. Try again in ${ra ? ra + ' seconds' : 'a minute'}.`); }
    if (!r.ok) throw new Error(`API error ${r.status}`);
    return r.json();
  }
  async function proxyHeaders() {
    const t = OS.auth && await OS.auth.token();
    if (!t) throw new Error('Sign in to your Myo account first (Profile page). The proxy uses your sign-in to find your connected wearables.');
    return { Authorization: 'Bearer ' + t };
  }
  async function syncOura() {
    if (!cfg.proxy) throw new Error('Oura connects through the Merakinetics proxy. Add the proxy URL first.');
    const ph = await proxyHeaders(), start = dayKey(addDays(new Date(), -30)), end = dayKey(addDays(new Date(), 1)), out = [];
    for (const type of ['daily_readiness', 'daily_sleep', 'sleep', 'daily_activity', 'daily_spo2']) {
      let next = null, guard = 0;
      do { const q = new URLSearchParams({ start_date: start, end_date: end }); if (next) q.set('next_token', next); const j = await apiGet(`${cfg.proxy.replace(/\/$/, '')}/oura/v2/usercollection/${type}?${q}`, ph); (j.data || []).forEach((x) => out.push(x)); next = j.next_token; } while (next && ++guard < 6);
    }
    return out;
  }
  async function syncWhoop() {
    const base = cfg.proxy ? cfg.proxy.replace(/\/$/, '') + '/whoop/v2' : 'https://api.prod.whoop.com/developer/v2';
    if (!cfg.proxy && !cfg.whoopToken) throw new Error('Add the Merakinetics proxy URL or a WHOOP access token.');
    const headers = cfg.proxy ? await proxyHeaders() : { Authorization: 'Bearer ' + cfg.whoopToken }, start = addDays(new Date(), -30).toISOString(), out = [];
    for (const path of ['recovery', 'activity/sleep', 'cycle']) {
      let next = null, guard = 0;
      do { const q = new URLSearchParams({ limit: 25, start }); if (next) q.set('nextToken', next); const j = await apiGet(`${base}/${path}?${q}`, headers); (j.records || []).forEach((x) => out.push(x)); next = j.next_token; } while (next && ++guard < 4);
    }
    return out;
  }

  /* ── view ────────────────────────────────────────────────────────── */
  let busy = '', msg = '', tab = 'trends';
  const fmt1 = (v, d = 0) => (v == null ? '—' : (+v).toFixed(d));
  /* ── live connections through the Merakinetics proxy (spec section 10) ── */
  const DEBUG = (() => { try { return localStorage.getItem('myo-debug') === '1'; } catch { return false; } })();
  const proxyBase = () => (cfg.proxy || '').replace(/\/$/, '');
  let conn = null, connAt = 0, connBusy = false, connLink = null;
  async function proxyJSON(method, path, body) {
    const h = await proxyHeaders();
    let r; try { r = await fetch(proxyBase() + path, { method, headers: { ...h, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); } catch { throw new Error("Couldn't reach the Merakinetics proxy. Check the proxy URL and your connection."); }
    if (r.status === 401) throw new Error('Your Myo session has expired. Sign in again on the Profile page.');
    if (r.status === 429) { const ra = r.headers.get('Retry-After'); throw new Error(`Too many requests. Try again in ${ra ? ra + ' seconds' : 'a minute'}.`); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.detail || (j.error === 'reconnect_required' ? 'This wearable needs reconnecting.' : j.error === 'not_connected' ? 'Connect this wearable first.' : `Proxy error ${r.status}.`));
    return r.status === 204 ? {} : j;
  }
  async function loadConn(force) {
    if (!cfg.proxy || !(OS.auth && OS.auth.user) || connBusy || (!force && Date.now() - connAt < 30000)) return;
    connBusy = true; connAt = Date.now();
    try { const j = await proxyJSON('GET', '/v1/connections'); conn = {}; (Array.isArray(j) ? j : j.connections || []).forEach((c) => { conn[c.provider] = c; }); }
    catch (e) { conn = null; msg = e.message; }
    connBusy = false; if (OS.current === 'wearables') OS.render();
    if (conn) quietRefresh();
  }
  // phase 2: the proxy's daily cache (filled by syncs and WHOOP webhooks), already in Myo's record shape
  const dailyRange = () => [dayKey(addDays(new Date(), -30)), dayKey(new Date())];
  async function cachedDays(k) {
    const [from, to] = dailyRange();
    const rows = await proxyJSON('GET', `/v1/daily?from=${from}&to=${to}&provider=${k}`);
    return (Array.isArray(rows) ? rows : []).map(({ provider, ...r }) => r).filter((r) => r.d && Object.keys(r).length > 1);
  }
  // once per visit: bring in days that webhooks delivered since the last sync, without spending vendor calls
  const quietDone = {};
  async function quietRefresh() {
    for (const k of ['oura', 'whoop']) {
      if (quietDone[k] || !(conn && conn[k] && conn[k].status === 'active')) continue;
      quietDone[k] = true;
      try { const recs = await cachedDays(k); if (recs.length) commit(k, 'api', recs, `Updated ${SRC[k].n} from Myo's cloud: ${recs.length} days.`); } catch { /* the Sync button still works */ }
    }
  }
  const liveRow = (k) => {
    if (!cfg.proxy) return '';
    if (!(OS.auth && OS.auth.user)) return `<p class="wv-live small"><span>Live sync</span> <a class="link small" href="#profile">Sign in to connect ${SRC[k].n}</a></p>`;
    const c = conn && conn[k], st = c ? c.status : 'none';
    const p = st === 'active' ? pill('good', 'Live sync on') : st === 'reconnect_required' ? pill('warn', 'Reconnect needed') : pill('muted', conn ? 'Not connected' : 'Checking…');
    const btn = st === 'active' ? `<button class="link small" data-act="wv-disconnect" data-src="${k}">Disconnect</button>` : `<button class="btn sm" data-act="wv-connect" data-src="${k}">${st === 'reconnect_required' ? 'Reconnect' : 'Connect'} ${SRC[k].n}</button>`;
    return `<div class="wv-live"><span class="small">Live sync</span>${p}${btn}${c && c.last_sync_at ? `<span class="fine">Last sync ${esc(new Date(c.last_sync_at).toLocaleString())}</span>` : ''}</div>`;
  };
  OS.act('wv-connect', async (el) => {
    const k = el.dataset.src; connLink = null;
    try {
      // the proxy sends the member back to oauth-done.html on this site, which tells this tab and closes
      const j = await proxyJSON('POST', '/v1/connect/' + k, { return_to: new URL('oauth-done.html', location.href).href });
      const w = j.authorize_url ? window.open(j.authorize_url, '_blank') : null;
      msg = w ? `Finish connecting ${SRC[k].n} in the new tab. This page updates when you are done.` : `Open the ${SRC[k].n} sign-in page to connect.`;
      if (!w && j.authorize_url) connLink = { k, url: j.authorize_url };
    } catch (e) { msg = e.message; }
    OS.render();
  });
  OS.act('wv-disconnect', async (el) => {
    const k = el.dataset.src;
    try { await proxyJSON('DELETE', '/v1/connections/' + k); msg = `${SRC[k].n} disconnected. Its tokens and cached data were deleted on the server.`; }
    catch (e) { msg = e.message; }
    loadConn(true); OS.render();
  });
  // the proxy's OAuth callback page posts this message back to Myo when a connection completes
  window.addEventListener('message', (e) => {
    if (!cfg.proxy || !e.data || !/^wearable-(connected|failed)$/.test(e.data.type)) return;
    let proxyOrigin = ''; try { proxyOrigin = new URL(cfg.proxy).origin; } catch { return; }
    if (e.origin !== location.origin && e.origin !== proxyOrigin) return;
    const name = (SRC[e.data.provider] || {}).n || 'Wearable';
    connLink = null;
    if (e.data.type === 'wearable-failed') { msg = `${name} was not connected. ${e.data.detail || ''}`.trim(); if (OS.current === 'wearables') OS.render(); return; }
    msg = `${name} connected. Syncing now…`; loadConn(true); setTimeout(() => liveTick(true), 2500);
    if (SRC[e.data.provider] && OS.acts['wv-sync']) setTimeout(() => OS.acts['wv-sync']({ dataset: { src: e.data.provider } }), 400);
  });


  /* ── live sync: new nights arrive by themselves while Myo is open (build 35) ──
     The proxy keeps each member's daily cache current from Oura and WHOOP webhooks plus a 15-minute catch-up job.
     Here: on start, on returning to the tab, every 3 minutes while visible and right after a connection, ask the
     proxy for days changed since the last check (/v1/daily?since=) and fold them into readiness and the scores. */
  const LIVE_EVERY = 3 * 60_000;
  const LIVE = { at: 0, busy: false, err: '', since: {}, started: false, last: null };
  const liveReady = () => !!(cfg.proxy && OS.auth && OS.auth.user);
  function liveText() {
    if (!cfg.proxy) return '';
    if (!(OS.auth && OS.auth.user)) return 'Live sync starts when you sign in on Profile.';
    const act = ['oura', 'whoop'].filter((k) => conn && conn[k] && conn[k].status === 'active');
    if (!act.length) return conn ? 'Live sync: connect Oura or WHOOP below to start.' : 'Live sync: checking your connections…';
    const ago = LIVE.at ? Math.max(0, Math.round((Date.now() - LIVE.at) / 60000)) : null;
    const push = act.filter((k) => conn[k].push).map((k) => SRC[k].n);
    return `Live sync on for ${act.map((k) => SRC[k].n).join(' and ')}${ago == null ? '' : ` · checked ${ago ? `${ago} min ago` : 'just now'}`}${LIVE.busy ? ' · checking…' : ''}. ${push.length ? `${push.join(' and ')} ${push.length > 1 ? 'send' : 'sends'} new data the moment your device syncs.` : 'New data is picked up every 15 minutes.'}${LIVE.err ? ` Last check failed: ${LIVE.err}` : ''}`;
  }
  const paintLive = () => { const el = document.getElementById('wv-livestat'); if (el) el.textContent = liveText(); };
  async function liveTick(force) {
    if (LIVE.busy || !liveReady() || (typeof document !== 'undefined' && document.hidden && !force)) return;
    if (!force && Date.now() - LIVE.at < 50_000) return;
    LIVE.busy = true; paintLive();
    try {
      const j = await proxyJSON('GET', '/v1/connections'); conn = {}; (Array.isArray(j) ? j : j.connections || []).forEach((c) => { conn[c.provider] = c; }); connAt = Date.now();
      for (const k of ['oura', 'whoop']) {
        if (!(conn[k] && conn[k].status === 'active')) continue;
        const asked = new Date(Date.now() - 5000).toISOString(), first = !LIVE.since[k];
        const q = new URLSearchParams({ from: dayKey(addDays(new Date(), first ? -30 : -7)), to: dayKey(new Date()), provider: k });
        if (!first) q.set('since', LIVE.since[k]);
        const rows = await proxyJSON('GET', `/v1/daily?${q}`);
        LIVE.since[k] = asked;
        const recs = (Array.isArray(rows) ? rows : []).map(({ provider, ...r }) => r).filter((r) => r.d && Object.keys(r).length > 1);
        if (recs.length) liveCommit(k, recs);
      }
      LIVE.at = Date.now(); LIVE.err = '';
    } catch (e) { LIVE.err = e.message; LIVE.at = Date.now(); }
    LIVE.busy = false; paintLive();
  }
  // fold changed days in without losing imported history; sample data is replaced; a new night gets one toast
  function liveCommit(k, recs) {
    const s = OS.state; if (!s) return;
    const W = ensure(s), before = W[k].days.slice(-1)[0] || null;
    const base = W[k].via === 'sample' ? [] : W[k].days, m = mergeDays(base, recs);
    const after = m.days.slice(-1)[0] || null;
    if (JSON.stringify(m.days.slice(-8)) === JSON.stringify(W[k].days.slice(-8)) && W[k].via === 'api') return;
    OS.update((st) => { const X = ensure(st); X[k] = { via: 'api', at: new Date().toISOString(), days: m.days }; X.insight = null; applyVitals(st); }, { render: OS.current === 'wearables' && !busy });
    const fresh = after && (!before || after.d > before.d || (after.score != null && before.score == null && after.d === before.d));
    if (fresh) { LIVE.last = { k, d: after.d, at: Date.now() }; OS.toast(`${SRC[k].n}: ${after.score != null ? `${SRC[k].score.toLowerCase()} ${Math.round(after.score)}` : 'new sleep'} for ${after.d.slice(5)}`); }
  }
  function liveStart() {
    if (LIVE.started) return; LIVE.started = true;
    setTimeout(() => liveTick(true), 4000);
    setInterval(() => liveTick(false), LIVE_EVERY);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) liveTick(false); });
    setInterval(paintLive, 30_000);
  }
  OS.act('wv-live-now', () => liveTick(true));

  OS.register('wearables', {
    title: 'Wearables', icon: 'wearable',
    render(s, sc) {
      const W = ensure(s), p = primaryOf(W), keys = shown(W), total = KEYS.reduce((a, k) => a + W[k].days.length, 0);
      const latest = (k) => W[k].days.slice(-1)[0];
      const viaPill = (k) => W[k].via ? pill(W[k].via === 'sample' ? 'warn' : 'good', W[k].via === 'sample' ? 'Sample data' : W[k].via === 'file' ? `Imported · ${W[k].days.length} days` : `API · ${W[k].days.length} days`) : pill('muted', 'Not connected');
      const tiles = (k) => { const L = latest(k); if (!L) return ''; const items = [k === 'health' ? ['Steps', L.steps, '', 0] : [SRC[k].score, L.score, '', 0], ['HRV', L.hrv, 'ms', 0], ['Resting HR', L.rhr, 'bpm', 0], ['Sleep', L.sleepH, 'h', 1], k === 'whoop' ? ['Strain', L.strain, '', 1] : k === 'health' ? ['Weight', L.weightKg, 'kg', 1] : ['Temp dev.', L.tempDev, '°C', 2], ['SpO₂', L.spo2, '%', 1]];
        return `<div class="wv-tiles">${items.map(([n, v, u, d]) => `<div><span>${n}</span><b class="num">${fmt1(v, d)}</b><em>${v == null ? '' : u}</em></div>`).join('')}</div><p class="fine">Latest: ${esc(L.d)}</p>`; };
      // the phone's health store: one tap to allow, then Sync reads the last 30 days (nothing is written back)
      const phoneCard = () => { const k = 'health', app = !!(OS.native && OS.native.on);
        return `<section class="card wv-src"><div class="card-h"><h2>${esc(SRC[k].n)}</h2>${W[k].via ? pill('good', `On this phone · ${W[k].days.length} days`) : pill('muted', 'Not connected')}</div>
          ${W[k].days.length ? tiles(k) : `<ul class="ath-list">${SRC[k].give.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}
          ${app ? `<div class="row wv-btns"><button class="btn sm" data-act="wv-sync" data-src="health" ${busy ? 'disabled' : ''}>${icon('rotate', 14)} ${busy === k ? 'Reading…' : W[k].via ? 'Sync now' : `Connect ${esc(SRC[k].n)}`}</button>
            ${W[k].via ? `<button class="link small" data-act="wv-clear" data-src="health">Remove data</button>` : ''}</div>
          <p class="fine">Read-only. Myo reads steps, sleep, heart rate, HRV, SpO₂, breathing rate, weight and body fat, and never writes to ${esc(SRC[k].n)}. Change access any time in ${OS.native.platform === 'android' ? 'Health Connect settings' : 'Settings → Health → Data Access & Devices → Myo'}.</p>`
          : '<p class="fine">Synced from the Myo app on your phone.</p>'}</section>`; };
      const srcCard = (k) => k === 'health' ? phoneCard() : `<section class="card wv-src"><div class="card-h"><h2>${SRC[k].n}</h2>${viaPill(k)}</div>
          ${W[k].days.length ? tiles(k) : `<ul class="ath-list">${SRC[k].give.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}
          <div class="row wv-btns"><label class="btn sm file">${icon('upload', 14)} Import ${k === 'oura' ? 'Oura' : 'WHOOP'} export<input type="file" multiple accept=".csv,.json,.txt,.zip,text/csv,application/json" data-change="wv-file" data-src="${k}"></label>
            <button class="btn ghost sm" data-act="wv-sync" data-src="${k}" ${busy ? 'disabled' : ''}>${icon('rotate', 14)} ${busy === k ? 'Syncing…' : 'Sync via API'}</button>
            ${W[k].via ? `<button class="link small" data-act="wv-clear" data-src="${k}">Remove data</button>` : `<button class="link small" data-act="wv-sample" data-src="${k}">Load sample data</button>`}</div>
          ${liveRow(k)}
          <details class="wv-how"><summary>How to get your ${k === 'oura' ? 'Oura' : 'WHOOP'} data in</summary>${k === 'oura'
            ? '<p class="small">Export your data from Oura on the Web (cloud.ouraring.com) or the Oura app, then choose the CSV or JSON files here. Saved Oura API v2 responses (daily_readiness, daily_sleep, sleep, daily_activity, daily_spo2) also work. Live sync runs through the Merakinetics proxy because Oura\'s API does not accept calls from a browser.</p>'
            : '<p class="small">Request a data export in the WHOOP app (Data Export in settings). WHOOP emails a ZIP of CSV files: unzip it and choose the CSVs here. Saved WHOOP API v2 responses (recovery, activity/sleep, cycle) also work. Live sync runs through the Merakinetics proxy, or a developer access token for testing.</p>'}</details></section>`;
      const rows = (() => { const k = p; if (!k) return ''; return [...W[k].days].slice(-14).reverse().map((x) => `<tr><td>${esc(x.d)}</td><td class="num">${fmt1(x.score)}</td><td class="num">${fmt1(x.hrv)}</td><td class="num">${fmt1(x.rhr)}</td><td class="num">${fmt1(x.sleepH, 1)}</td><td class="num">${fmt1(k === 'whoop' ? x.strain : x.steps, k === 'whoop' ? 1 : 0)}</td></tr>`).join(''); })();
      const both = W.oura.days.length && W.whoop.days.length, lo = latest('oura'), lw = latest('whoop');
      const agree = both && lo.hrv != null && lw.hrv != null ? Math.round(Math.abs(lo.hrv - lw.hrv) / ((lo.hrv + lw.hrv) / 2) * 100) : null;
      const plan = W.insight;
      return `${OS.ui.head(keys.includes('health') ? `Oura · WHOOP · ${SRC.health.n}` : 'Oura · WHOOP · sleep, recovery, strain', 'Wearables', 'Connect your ring or strap. Sleep, HRV and recovery flow into readiness, your protocol, Myo and every score in the app.',
        `<div class="hstat"><span>Sources</span><b class="num">${keys.filter((k) => W[k].days.length).length}/${keys.length}</b></div><div class="hstat"><span>Days of data</span><b class="num">${total}</b></div><div class="hstat"><span>Myo readiness</span><b class="num">${OS.dash(sc.readiness)}</b></div>`)}
      ${msg ? `<div class="banner ${/n't|rejected|error|limit|needs|Add the|expired|Too many/i.test(msg) ? 'warn' : ''}" role="status">${esc(msg)}${connLink ? ` <a class="link small" href="${esc(connLink.url)}" target="_blank" rel="noopener">Open ${esc(SRC[connLink.k].n)} sign-in</a>` : ''}</div>` : ''}
      ${cfg.proxy ? `<div class="wv-livebar"><span class="wv-dot ${liveReady() && conn && ['oura', 'whoop'].some((k) => conn[k] && conn[k].status === 'active') ? 'on' : ''}" aria-hidden="true"></span><p class="small" id="wv-livestat" role="status">${esc(liveText())}</p>${liveReady() ? `<button class="btn ghost sm" data-act="wv-live-now" ${LIVE.busy ? 'disabled' : ''}>${icon('rotate', 14)} Check now</button>` : ''}</div>` : ''}
      <div class="grid ${keys.length > 2 ? 'g-3' : 'g-2'}">${keys.map(srcCard).join('')}</div>
      <section class="card"><div class="card-h"><h2>What drives readiness</h2><span class="muted small">${esc(s.vitals.src || 'Sample vitals (no wearable connected)')}</span></div>
        <div class="row wv-pri"><div class="seg">${[['auto', 'Most recent'], ['oura', 'Oura'], ['whoop', 'WHOOP'], ...(keys.includes('health') ? [['health', SRC.health.n]] : [])].map(([k, l]) => `<button class="${W.primary === k ? 'on' : ''}" data-act="wv-primary" data-v="${k}" aria-pressed="${W.primary === k}" ${k !== 'auto' && !W[k].days.length ? 'disabled' : ''}>${l}</button>`).join('')}</div>
          <p class="small">Feeds HRV, resting HR, sleep and steps into Myo readiness (${sc.readiness == null ? 'none yet' : sc.readiness + ' today'}), which gates heavy training, the Myo Score, the Coach, Longevity's sleep pillar and Function's behaviour score.</p></div>
        ${agree != null ? `<p class="small">Both devices last night: HRV ${Math.round(lo.hrv)} ms (Oura) vs ${Math.round(lw.hrv)} ms (WHOOP), ${agree}% apart. They measure differently (Oura averages the whole night; WHOOP weights deep sleep), so compare each device with its own baseline, not with the other.</p>` : ''}</section>
      ${total ? `<section class="card"><div class="card-h"><h2>Last 30 days</h2><div class="seg">${[['trends', 'Charts'], ['table', 'Table']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="wear-view" data-v="${k}">${l}</button>`).join('')}</div></div>
        ${tab === 'trends' ? `<div class="wv-charts">${lineChart('score', 'Readiness / recovery', '', (x) => x.score, W, 30, 100)}${lineChart('hrv', 'HRV', 'ms', (x) => x.hrv, W)}${lineChart('rhr', 'Resting heart rate', 'bpm', (x) => x.rhr, W)}${lineChart('sleep', 'Sleep', 'h', (x) => x.sleepH, W)}</div>`
          : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Day</th><th>${p === 'whoop' ? 'Recovery' : 'Readiness'}</th><th>HRV ms</th><th>RHR</th><th>Sleep h</th><th>${p === 'whoop' ? 'Strain' : 'Steps'}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="fine">${esc(SRC[p].n)}, last 14 days.</p>`}</section>` : ''}
      <section class="card myo-plan"><div class="card-h"><h2>Myo's read on your wearables</h2><span class="chip chip-ai">AI coach</span></div>
        ${plan ? `<div class="md">${OS.athlete ? OS.athlete.mdl(plan.text) : esc(plan.text)}</div><p class="fine">Written ${esc(new Date(plan.at).toLocaleString())}.</p>` : '<p class="muted small">Myo reads 30 days of sleep, HRV, resting HR, recovery and strain against your baselines: what is trending, what caused your best and worst days, and how to set training this week.</p>'}
        <button class="btn" data-act="wv-myo" ${total ? '' : 'disabled'}>${icon('coach', 15)} ${busy === 'myo' ? 'Myo is reading…' : plan ? 'Re-read' : 'Analyse my wearables'}</button></section>
      <details class="card wv-dev"><summary><b>API connection</b> <span class="muted small">for the Merakinetics backend and developers</span></summary>
        <form class="bench" data-submit="wv-cfg">
          <label class="field" for="wv-proxy"><span>Merakinetics proxy URL <em>production: holds OAuth tokens server-side</em></span><input id="wv-proxy" name="proxy" type="url" value="${esc(cfg.proxy || '')}" placeholder="https://your-project.supabase.co/functions/v1/wearables"></label>
          ${DEBUG ? `<label class="field" for="wv-wt"><span>WHOOP access token <em>developer testing only, kept in this browser</em></span><input id="wv-wt" name="wt" type="password" autocomplete="off" value="${cfg.whoopToken ? '••••••••' : ''}" placeholder="Bearer token from your WHOOP developer app"></label>` : '<input type="hidden" name="wt" value="">'}
          <button class="btn sm">Save connection</button></form>
        <div class="grid g-2 wv-specs">
          <div><h3>Oura API v2</h3><ul class="ath-list"><li>OAuth2: cloud.ouraring.com/oauth/authorize → api.ouraring.com/oauth/token (server flow with PKCE)</li><li>Scopes: daily, heartrate, personal, spo2, workout, session</li><li>Reads: /v2/usercollection/daily_readiness, daily_sleep, sleep, daily_activity, daily_spo2 (start_date, end_date, next_token)</li><li>5,000 requests per 5 minutes; browser calls are refused, so proxy only; send a User-Agent</li></ul></div>
          <div><h3>WHOOP API v2</h3><ul class="ath-list"><li>OAuth2: api.prod.whoop.com/oauth/oauth2/auth → /oauth/oauth2/token; client secret stays server-side</li><li>Scopes: read:recovery, read:cycles, read:sleep, read:workout, read:profile, read:body_measurement, offline</li><li>Reads: /developer/v2/recovery, /activity/sleep, /cycle (limit ≤25, start, end, nextToken)</li><li>100/min, 10,000/day; webhooks for recovery, sleep, workout (HMAC-SHA256 signed)</li></ul></div>
        </div>
        <p class="fine">Proxy contract: GET {proxy}/oura/v2/usercollection/{type} and {proxy}/whoop/v2/{recovery|activity/sleep|cycle} pass through to each API with the member's stored token. Myo sends the member's Supabase session as a Bearer token so the proxy knows whose connections to use. Vendor tokens are never stored in Myo's synced data.</p></details>`;
    },
    mount(root) {
      loadConn(false);
      const plots = root.querySelectorAll('.wv-plot');
      const on = (e) => {
        const box = e.currentTarget, C = CH[box.dataset.chart]; if (!C) return;
        const svg = box.querySelector('svg'), rc = svg.getBoundingClientRect(), x = (e.clientX - rc.left) / rc.width * C.w;
        const i = clamp(Math.round((x - C.l) / (C.w - C.l - C.r) * (C.n - 1)), 0, C.n - 1), cx = C.X(i);
        const cross = svg.querySelector('.wv-cross'); cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        const tip = box.querySelector('.wv-tip'), vals = C.series.map((sr) => `<span><i class="wv-key wv-${sr.k}"></i>${esc(sr.name)} <b class="num">${sr.pts[i] == null ? '—' : Math.round(sr.pts[i] * 10) / 10}</b>${sr.pts[i] == null ? '' : ' ' + esc(C.unit)}</span>`).join('');
        tip.innerHTML = `<b>${esc(C.dates[i])}</b>${vals}`; tip.hidden = false;
        const left = (cx / C.w) * rc.width; tip.style.left = Math.min(Math.max(0, left - tip.offsetWidth / 2), rc.width - tip.offsetWidth) + 'px';
      };
      const off = (e) => { const box = e.currentTarget; box.querySelector('.wv-tip').hidden = true; const c = box.querySelector('.wv-cross'); if (c) c.setAttribute('visibility', 'hidden'); };
      plots.forEach((pl) => { pl.addEventListener('pointermove', on); pl.addEventListener('pointerleave', off); });
      return () => plots.forEach((pl) => { pl.removeEventListener('pointermove', on); pl.removeEventListener('pointerleave', off); });
    }
  });

  /* ── actions ─────────────────────────────────────────────────────── */
  const commit = (src, via, recs, note) => {
    msg = note;
    OS.update((s) => { const W = ensure(s), m = mergeDays(via === W[src].via ? W[src].days : [], recs); W[src] = { via, at: new Date().toISOString(), days: m.days }; W.insight = null; applyVitals(s); });
  };
  OS.change('wv-file', async (el) => {
    const src = el.dataset.src, files = [...(el.files || [])]; el.value = ''; if (!files.length) return;
    const { recs, skipped, zip } = await readFiles(files);
    if (!recs.length) { msg = zip ? 'That is a ZIP file. Unzip it first, then choose the CSV files inside.' : `No ${SRC[src].n} daily data found in ${files.length > 1 ? 'those files' : 'that file'}. Choose the CSV or JSON export.`; OS.render(); return; }
    const days = new Set(recs.map((r) => r.d)).size;
    commit(src, 'file', recs, `Imported ${days} days of ${SRC[src].n} data from ${files.length} file${files.length > 1 ? 's' : ''}${skipped ? ` (${skipped} row${skipped > 1 ? 's' : ''} without daily data skipped)` : ''}. Readiness now runs on it.`);
  });
  OS.act('wv-sample', (el) => { const src = el.dataset.src; commit(src, 'sample', sampleDays(src), `Loaded 45 days of sample ${SRC[src].n} data. It is labelled as sample everywhere; import your own export to replace it.`); });
  OS.act('wv-clear', (el) => {
    const src = el.dataset.src; if (!confirm(`Remove all ${SRC[src].n} data from Myo? Your device and its app are not affected.`)) return;
    msg = `${SRC[src].n} data removed.`;
    OS.update((s) => { const W = ensure(s); W[src] = { via: null, at: null, days: [] }; W.insight = null; s.wearables[src] = false; if (primaryOf(W)) applyVitals(s); else { if (W.backup) { s.vitals = W.backup.v; s.wearables = W.backup.w; } delete W.backup; delete s.vitals.src; } });
  });
  OS.act('wv-primary', (el) => OS.update((s) => { ensure(s).primary = el.dataset.v; applyVitals(s); }));
  OS.act('wear-view', (el) => { tab = el.dataset.v; OS.render(); });
  OS.act('wv-cfg', (f) => {
    const proxy = f.proxy.value.trim(), wt = f.wt.value.trim();
    if (proxy && !/^https:\/\//.test(proxy)) { OS.toast('The proxy URL must start with https://'); return; }
    cfg.proxy = proxy || ''; if (wt && !/^•+$/.test(wt)) cfg.whoopToken = wt; if (!wt) delete cfg.whoopToken; saveCfg();
    OS.toast('Connection saved in this browser');
  });
  OS.act('wv-sync', async (el) => {
    const src = el.dataset.src; if (busy) return; busy = src; msg = ''; OS.render();
    if (src === 'health') {
      try {
        const H = OS.native && OS.native.health; if (!H) throw new Error('Open Myo on your phone to read Apple Health or Health Connect.');
        await H.connect();
        const recs = await H.readDays(30);
        if (!recs.length) throw new Error(`${SRC.health.n} shared no data for the last 30 days. If you turned some types off, allow them for Myo in ${OS.native.platform === 'android' ? 'Health Connect settings' : 'Settings → Health → Data Access & Devices'}.`);
        busy = ''; commit('health', 'phone', recs, `Read ${recs.length} days from ${SRC.health.n}.`);
      } catch (e) { busy = ''; msg = (e && e.message) || `Couldn't read ${SRC.health.n}.`; OS.render(); }
      return;
    }
    try {
      // through the proxy: a warm daily cache answers at once; otherwise read the vendor (which also warms the cache)
      let recs = [];
      if (cfg.proxy && OS.auth && OS.auth.user) { try { recs = await cachedDays(src); } catch { recs = []; } }
      if (recs.length < 7) { const raw = src === 'oura' ? await syncOura() : await syncWhoop(); recs = raw.map(mapRecord).filter(Boolean); }
      if (!recs.length) throw new Error(`${SRC[src].n} returned no daily data for the last 30 days.`);
      busy = ''; commit(src, 'api', recs, `Synced ${new Set(recs.map((r) => r.d)).size} days from ${SRC[src].n}.`);
    } catch (e) { busy = ''; msg = e.message; OS.render(); }
  });
  OS.act('wv-myo', async () => {
    if (busy) return;
    const s = OS.state, sc = OS.scores(s), W = ensure(s), p = primaryOf(W); if (!p) return;
    const sum = (k) => { const d = W[k].days.slice(-30); if (!d.length) return null; const last7 = d.slice(-7), prev = d.slice(0, -7); const avg = (arr, f) => { const m = mean(arr.map((x) => x[f])); return m == null ? null : Math.round(m * 10) / 10; };
      return { device: SRC[k].n, days: d.length, last7: { score: avg(last7, 'score'), hrv: avg(last7, 'hrv'), rhr: avg(last7, 'rhr'), sleepH: avg(last7, 'sleepH'), strain: avg(last7, 'strain') }, baseline: { score: avg(prev, 'score'), hrv: avg(prev, 'hrv'), rhr: avg(prev, 'rhr'), sleepH: avg(prev, 'sleepH'), strain: avg(prev, 'strain') }, best: [...d].sort((a, b) => (b.score || 0) - (a.score || 0))[0], worst: [...d].sort((a, b) => (a.score || 999) - (b.score || 999))[0], sample: W[k].via === 'sample' }; };
    const data = { oura: sum('oura'), whoop: sum('whoop'), phoneHealth: sum('health'), primary: SRC[p].n, myoReadiness: sc.readiness, trainingThisWeek: s.training.log.slice(-7), program: s.training.program, redFlags: sc.redFlags };
    const S = data[p === 'health' ? 'phoneHealth' : p], d7 = S.last7, b = S.baseline;
    const fallback = () => [`## ${SRC[p].n}: last 7 days vs your baseline`, `- HRV **${d7.hrv ?? '—'} ms** vs ${b.hrv ?? '—'} ms baseline${d7.hrv != null && b.hrv != null ? (d7.hrv >= b.hrv ? ' (up: recovering well)' : ' (down: ease intensity)') : ''}`,
      `- Resting HR **${d7.rhr ?? '—'}** vs ${b.rhr ?? '—'} bpm${d7.rhr != null && b.rhr != null && d7.rhr > b.rhr + 2 ? ' (raised: check sleep, alcohol, illness)' : ''}`, `- Sleep **${d7.sleepH ?? '—'} h** a night${d7.sleepH != null && d7.sleepH < 7.5 ? `; about ${Math.round((8 - d7.sleepH) * 7 * 10) / 10} h short of 8 h this week` : ''}`,
      '### This week', `- Train heavy only on days ${p === 'whoop' ? 'recovery' : 'readiness'} is 67+ and HRV is within 7% of baseline`, '- Keep the sleep window fixed within 30 minutes, weekends too', d7.strain != null ? `- Keep day strain near ${Math.round(d7.strain)} until recovery trends up` : '- Add a Zone 2 day after any score under 60'].join('\n');
    const sample = OS.caps && OS.caps.sample;
    if (!sample) { OS.update((st) => { ensure(st).insight = { text: fallback(), at: new Date().toISOString() }; }); return; }
    busy = 'myo'; OS.render();
    const prompt = `You are Myo, the performance physiologist inside the Myo app (built on Myokinetics OS). Read this member's Oura, WHOOP and/or phone health (Apple Health or Health Connect) data: the last 7 days against their own 30-day baseline, best and worst days, and how it fits their training. Say what is trending, the likely causes, and exactly how to set training intensity and sleep this week with measurable targets. If both devices are present, compare each to its own baseline and note they measure HRV differently. If data is flagged sample, say so in one line. Markdown, "##"/"###" headings, "-" bullets, under 300 words. No diagnosis; if redFlags is not empty, open with it.
Data (JSON): ${JSON.stringify(data)}`;
    let text;
    try { const r = await sample(prompt, { cache: false, modelTier: 'complex' }); text = (r.text || '').trim() || fallback(); }
    catch (e) { text = fallback() + (e && e.code === 'not_granted' ? '\n\nAI access was declined, so this is the offline read.' : ''); }
    busy = ''; OS.update((st) => { ensure(st).insight = { text, at: new Date().toISOString() }; });
  });

  OS.wear = { KEYS, parseCSV, mapRecord, mergeDays, readFiles, applyVitals, primaryOf, live: { tick: liveTick, state: LIVE, commit: liveCommit, text: liveText } };
  // live sync runs app-wide, not only on this page
  liveStart();
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — IMAGING: on-device DICOM viewer with a holographic 3D view ═══
   Opens CT / MRI / DEXA DICOM series (uncompressed transfer syntaxes) and plain images, entirely in the
   browser. Patient-identifying tags are never read. Volumes are kept in IndexedDB on this device only.
   Views: axial / coronal / sagittal planes with crosshairs, plus a ray-marched 3D hologram (MIP or
   structures). CT adds per-slice tissue areas (fat, muscle, bone) and a skeletal muscle index.
   Medivis (FDA-cleared surgical AR) is shown as a partner integration, pending partnership. */
(function () {
  'use strict';
  const { esc, pill, icon, clamp } = OS;

  /* ── DICOM parser (little-endian implicit/explicit VR) ───────────── */
  const TS_OK = { '1.2.840.10008.1.2': false, '1.2.840.10008.1.2.1': true, '1.2.840.10008.1.2.1.99': true };
  const TS_NAME = { '1.2.840.10008.1.2.4.50': 'JPEG baseline', '1.2.840.10008.1.2.4.51': 'JPEG extended', '1.2.840.10008.1.2.4.57': 'JPEG lossless', '1.2.840.10008.1.2.4.70': 'JPEG lossless', '1.2.840.10008.1.2.5': 'RLE lossless',
    '1.2.840.10008.1.2.4.80': 'JPEG-LS', '1.2.840.10008.1.2.4.81': 'JPEG-LS', '1.2.840.10008.1.2.4.90': 'JPEG 2000', '1.2.840.10008.1.2.4.91': 'JPEG 2000', '1.2.840.10008.1.2.4.201': 'HTJ2K', '1.2.840.10008.1.2.4.202': 'HTJ2K', '1.2.840.10008.1.2.4.203': 'HTJ2K', '1.2.840.10008.1.2.2': 'Big-endian DICOM' };
  const TS_DEC = new Set(['1.2.840.10008.1.2.4.50', '1.2.840.10008.1.2.4.51', '1.2.840.10008.1.2.4.57', '1.2.840.10008.1.2.4.70', '1.2.840.10008.1.2.5']);
  const LONG_VR = new Set(['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'UC', 'UR', 'OD', 'OL', 'OV', 'SV', 'UV']);
  const T = (g, e) => g * 65536 + e;
  const TAG = {
    ts: T(0x0002, 0x0010), modality: T(0x0008, 0x0060), date: T(0x0008, 0x0020), desc: T(0x0008, 0x103E), part: T(0x0018, 0x0015),
    thick: T(0x0018, 0x0050), between: T(0x0018, 0x0088), series: T(0x0020, 0x000E), inst: T(0x0020, 0x0013), pos: T(0x0020, 0x0032), ori: T(0x0020, 0x0037),
    spp: T(0x0028, 0x0002), photo: T(0x0028, 0x0004), planar: T(0x0028, 0x0006), frames: T(0x0028, 0x0008), rows: T(0x0028, 0x0010), cols: T(0x0028, 0x0011),
    spacing: T(0x0028, 0x0030), bits: T(0x0028, 0x0100), signed: T(0x0028, 0x0103), wc: T(0x0028, 0x1050), ww: T(0x0028, 0x1051),
    icpt: T(0x0028, 0x1052), slope: T(0x0028, 0x1053), pixels: T(0x7FE0, 0x0010), cineRate: T(0x0018, 0x0040), frameTime: T(0x0018, 0x1063), fps: T(0x0008, 0x2144)
  };
  const KEEP = new Set(Object.values(TAG));

  function parseDicom(buf) {
    const dv = new DataView(buf), n = buf.byteLength, u8 = new Uint8Array(buf);
    const str = (o, l) => { let s = ''; for (let i = 0; i < l && o + i < n; i++) { const c = u8[o + i]; if (c) s += String.fromCharCode(c); } return s.trim(); };
    let off = 0;
    if (n > 132 && str(128, 4) === 'DICM') off = 132;
    else if (!(n > 8 && (dv.getUint16(0, true) === 0x0008 || dv.getUint16(0, true) === 0x0002))) return null;
    const el = {}; let explicit = true, encapsulated = false, ts = null, enc = null;
    // encapsulated pixel data: a basic offset table item, then fragment items, then a sequence delimiter
    function frags(q, end) {
      const F = [], bot = []; let first = true, base = 0;
      while (q + 8 <= end) {
        const g = dv.getUint16(q, true), e = dv.getUint16(q + 2, true), l = dv.getUint32(q + 4, true); q += 8;
        if (g !== 0xFFFE || e === 0xE0DD) break;
        if (e !== 0xE000) continue;
        if (first) { for (let i = 0; i + 4 <= l; i += 4) bot.push(dv.getUint32(q + i, true)); first = false; }
        else { if (!F.length) base = q - 8; F.push({ o: q, len: Math.min(l, end - q), rel: q - 8 - base }); }
        q += l;
      }
      return { frags: F, bot, next: q };
    }
    const isVR = (o) => u8[o] >= 65 && u8[o] <= 90 && u8[o + 1] >= 65 && u8[o + 1] <= 90;
    function parse(o, end, depth) {
      while (o + 8 <= end) {
        const g = dv.getUint16(o, true), e = dv.getUint16(o + 2, true); o += 4;
        if (g === 0xFFFE) {
          const len = dv.getUint32(o, true); o += 4;
          if (e === 0xE00D || e === 0xE0DD) return o;
          if (e === 0xE000) { o = len === 0xFFFFFFFF ? parse(o, end, depth + 1) : o + len; }
          continue;
        }
        if (g !== 0x0002 && ts === null) ts = '1.2.840.10008.1.2.1';
        const exp = g === 0x0002 || (explicit && isVR(o));
        let vr = '', len;
        if (exp) { vr = String.fromCharCode(u8[o], u8[o + 1]); o += 2; if (LONG_VR.has(vr)) { o += 2; len = dv.getUint32(o, true); o += 4; } else { len = dv.getUint16(o, true); o += 2; } }
        else { len = dv.getUint32(o, true); o += 4; }
        const key = T(g, e);
        if (len === 0xFFFFFFFF) {
          if (key === TAG.pixels) { const fr = frags(o, end); if (depth === 0) { encapsulated = true; enc = fr; return end; } o = fr.next; continue; }
          o = parseSeq(o, end, depth); continue;
        }
        if (depth === 0 && KEEP.has(key)) el[key] = { o, len, vr };
        if (key === TAG.ts) { ts = str(o, len); explicit = ts !== '1.2.840.10008.1.2'; }
        o += len;
      }
      return o;
    }
    function parseSeq(o, end, depth) {
      while (o + 8 <= end) {
        const g = dv.getUint16(o, true), e = dv.getUint16(o + 2, true), len = dv.getUint32(o + 4, true); o += 8;
        if (g === 0xFFFE && e === 0xE0DD) return o;
        if (g === 0xFFFE && e === 0xE000) o = len === 0xFFFFFFFF ? parse(o, end, depth + 1) : o + len;
        else return o;
      }
      return o;
    }
    parse(off, n, 0);
    const S = (k) => (el[k] ? str(el[k].o, el[k].len) : '');
    const U = (k) => (el[k] ? dv.getUint16(el[k].o, true) : null);
    const D = (k) => S(k).split('\\').map(parseFloat).filter((x) => !isNaN(x));
    const px = el[TAG.pixels];
    const info = {
      ts: ts || '1.2.840.10008.1.2.1', modality: S(TAG.modality) || 'OT', date: S(TAG.date), desc: S(TAG.desc), part: S(TAG.part), series: S(TAG.series) || 'single',
      inst: parseInt(S(TAG.inst)) || 0, pos: D(TAG.pos), ori: D(TAG.ori), spacing: D(TAG.spacing), thick: D(TAG.thick)[0], between: D(TAG.between)[0],
      rows: U(TAG.rows), cols: U(TAG.cols), bits: U(TAG.bits) || 16, signed: U(TAG.signed) === 1, spp: U(TAG.spp) || 1, photo: S(TAG.photo) || 'MONOCHROME2', planar: U(TAG.planar) || 0,
      frames: parseInt(S(TAG.frames)) || 1, wc: D(TAG.wc)[0], ww: D(TAG.ww)[0], icpt: D(TAG.icpt)[0] || 0, slope: D(TAG.slope)[0] || 1
    };
    info.cine = parseFloat(S(TAG.cineRate)) || parseFloat(S(TAG.fps)) || (parseFloat(S(TAG.frameTime)) ? 1000 / parseFloat(S(TAG.frameTime)) : 0);
    if (!info.rows || !info.cols || (!px && !encapsulated)) return { info, pixels: null, why: 'No image in this file' };
    if (encapsulated) return TS_DEC.has(info.ts) && enc && enc.frags.length ? { info, pixels: null, enc, u8 } : { info, pixels: null, why: `${TS_NAME[info.ts] || 'This compression'} is not supported yet. Export uncompressed, JPEG or RLE DICOM from the scanner portal.` };
    if (!(info.ts in TS_OK)) return { info, pixels: null, why: `${TS_NAME[info.ts] || 'This transfer syntax'} is not supported yet. Export uncompressed DICOM from the scanner portal.` };
    const fsz = info.rows * info.cols * info.spp, bytes = info.bits / 8, frames = [];
    for (let f = 0; f < info.frames; f++) {
      const start = px.o + f * fsz * bytes; if (start + fsz * bytes > n) break;
      const raw = buf.slice(start, start + fsz * bytes);
      frames.push(info.bits === 16 ? (info.signed ? new Int16Array(raw) : new Uint16Array(raw)) : info.bits === 32 ? (info.signed ? new Int32Array(raw) : new Uint32Array(raw)) : new Uint8Array(raw));
    }
    return { info, pixels: frames };
  }

  /* ── compressed pixel data: JPEG lossless (process 14), RLE lossless, JPEG baseline via the browser's decoder ── */
  function groupFrames(enc, n, u8, ts) {
    const F = enc.frags; if (!F.length) return [];
    const cat = (list) => { if (list.length === 1) return u8.subarray(list[0].o, list[0].o + list[0].len); const o = new Uint8Array(list.reduce((a, f) => a + f.len, 0)); let q = 0; list.forEach((f) => { o.set(u8.subarray(f.o, f.o + f.len), q); q += f.len; }); return o; };
    if (n <= 1) return [cat(F)];
    if (enc.bot.length === n) { const G = enc.bot.map((off, i) => F.filter((f) => f.rel >= off && (i === n - 1 || f.rel < enc.bot[i + 1]))); if (G.every((g) => g.length)) return G.map(cat); }
    if (F.length === n) return F.map((f) => cat([f]));
    if (ts !== '1.2.840.10008.1.2.5') { const G = []; F.forEach((f) => { if (!G.length || (u8[f.o] === 0xFF && u8[f.o + 1] === 0xD8)) G.push([f]); else G[G.length - 1].push(f); }); return G.map(cat); }
    return F.slice(0, n).map((f) => cat([f]));
  }
  function rleDecode(b, info) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), ns = dv.getUint32(0, true), offs = [];
    for (let i = 0; i < ns; i++) offs.push(dv.getUint32(4 + 4 * i, true));
    const npx = info.rows * info.cols, bps = Math.max(1, info.bits / 8), spp = info.spp;
    const segs = offs.map((o, i) => {
      const end = i + 1 < ns ? offs[i + 1] : b.length, out = new Uint8Array(npx); let p = 0, q = o;
      while (p < npx && q < end) { const n = (b[q] << 24) >> 24; q++; if (n >= 0) { const c = Math.min(n + 1, npx - p); out.set(b.subarray(q, q + c), p); p += c; q += n + 1; } else if (n !== -128) { const c = Math.min(1 - n, npx - p); out.fill(b[q], p, p + c); p += c; q++; } }
      return out;
    });
    if (segs.length < bps * spp) throw new Error('RLE segments missing');
    const out = bps === 1 ? new Uint8Array(npx * spp) : bps === 2 ? (info.signed ? new Int16Array(npx * spp) : new Uint16Array(npx * spp)) : (info.signed ? new Int32Array(npx * spp) : new Uint32Array(npx * spp));
    for (let c = 0; c < spp; c++) for (let i = 0; i < npx; i++) { let v = 0; for (let k = 0; k < bps; k++) v = v * 256 + segs[c * bps + k][i]; out[i * spp + c] = v; }
    if (spp === 3) info.planar = 0;
    return out;
  }
  async function jpegNative(b, info) {
    const bmp = await createImageBitmap(new Blob([b], { type: 'image/jpeg' }));
    const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0); if (bmp.close) bmp.close();
    const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height;
    info.bits = 8; info.signed = false;
    if (info.spp === 1) { const o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = d[i * 4]; return o; }
    const o = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { o[i * 3] = d[i * 4]; o[i * 3 + 1] = d[i * 4 + 1]; o[i * 3 + 2] = d[i * 4 + 2]; }
    info.photo = 'RGB'; info.planar = 0; return o;
  }
  function huffTable(counts, syms) {
    const maxcode = new Int32Array(18).fill(-1), valptr = new Int32Array(17), mincode = new Int32Array(17), look = new Int16Array(256).fill(-1), lookLen = new Uint8Array(256);
    let code = 0, k = 0;
    for (let l = 1; l <= 16; l++) {
      const c = counts[l - 1]; valptr[l] = k; mincode[l] = code;
      for (let i = 0; i < c; i++) { if (l <= 8) { const base = code << (8 - l); for (let j = 0; j < 1 << (8 - l); j++) { look[base + j] = syms[k]; lookLen[base + j] = l; } } code++; k++; }
      maxcode[l] = c ? code - 1 : -1; code <<= 1;
    }
    return { maxcode, valptr, mincode, syms, look, lookLen };
  }
  function ljpegDecode(b, info) {
    const n = b.length, u16 = (i) => (b[i] << 8) | b[i + 1], H = {};
    let p = 0, P = 16, Y = 0, X = 0, comps = [], sc = [], Ss = 1, Pt = 0, ri = 0;
    for (;;) {
      while (p < n && b[p] !== 0xFF) p++;
      while (p < n && b[p] === 0xFF) p++;
      if (p >= n) throw new Error('no image data');
      const m = b[p++];
      if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) continue;
      if (m === 0xD9) throw new Error('no scan');
      const len = u16(p), seg = p + 2, next = p + len;
      if (m === 0xC4) { let q = seg; while (q < next) { const id = b[q++], counts = b.subarray(q, q + 16); q += 16; let tot = 0; for (let i = 0; i < 16; i++) tot += counts[i]; H[id] = huffTable(counts, b.subarray(q, q + tot)); q += tot; } }
      else if (m === 0xC3 || m === 0xC7) { P = b[seg]; Y = u16(seg + 1); X = u16(seg + 3); const nf = b[seg + 5]; comps = []; for (let i = 0; i < nf; i++) comps.push(b[seg + 6 + i * 3]); }
      else if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) throw new Error('not a lossless JPEG');
      else if (m === 0xDD) ri = u16(seg);
      else if (m === 0xDA) { const ns = b[seg]; sc = []; for (let i = 0; i < ns; i++) sc.push(H[b[seg + 2 + i * 2] >> 4]); Ss = b[seg + 1 + ns * 2]; Pt = b[seg + 3 + ns * 2] & 15; p = next; break; }
      p = next;
    }
    if (!Y) Y = info.rows; if (!X) X = info.cols;
    if (sc.some((t) => !t)) throw new Error('missing Huffman table');
    const ns = sc.length, N = X * Y, planes = sc.map(() => new Uint16Array(N)), def = 1 << (P - Pt - 1);
    let pos = p, buf = 0, cnt = 0;
    const fill = () => { while (cnt <= 24) { let by = 0; if (pos < n) { if (b[pos] === 0xFF) { if (b[pos + 1] === 0) { by = 0xFF; pos += 2; } } else by = b[pos++]; } buf = (buf | (by << (24 - cnt))) >>> 0; cnt += 8; } };
    const dec = (T) => { fill(); const t8 = buf >>> 24, s = T.look[t8]; if (s >= 0) { const l = T.lookLen[t8]; buf = (buf << l) >>> 0; cnt -= l; return s; } let code = 0; for (let l = 1; l <= 16; l++) { code = (code << 1) | (buf >>> 31); buf = (buf << 1) >>> 0; cnt--; if (T.maxcode[l] >= 0 && code <= T.maxcode[l]) return T.syms[T.valptr[l] + code - T.mincode[l]]; } throw new Error('bad Huffman code'); };
    const get = (s) => { fill(); const v = buf >>> (32 - s); buf = (buf << s) >>> 0; cnt -= s; return v; };
    const restart = () => { buf = 0; cnt = 0; while (pos < n - 1 && !(b[pos] === 0xFF && b[pos + 1] >= 0xD0 && b[pos + 1] <= 0xD7)) pos++; pos += 2; };
    let mcu = 0, sy = 0, sx = 0;
    for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
      if (ri && mcu && mcu % ri === 0) { restart(); sy = y; sx = x; }
      const i = y * X + x;
      for (let c = 0; c < ns; c++) {
        const pl = planes[c], s = dec(sc[c]);
        let d = 0; if (s === 16) d = 32768; else if (s) { const v = get(s); d = v < 1 << (s - 1) ? v - (1 << s) + 1 : v; }
        let pr;
        if (y === sy && x === sx) pr = def;
        else if (y === sy) pr = pl[i - 1];
        else if (x === 0) pr = pl[i - X];
        else { const a = pl[i - 1], bb = pl[i - X], cc = pl[i - X - 1]; pr = Ss === 1 ? a : Ss === 2 ? bb : Ss === 3 ? cc : Ss === 4 ? a + bb - cc : Ss === 5 ? a + ((bb - cc) >> 1) : Ss === 6 ? bb + ((a - cc) >> 1) : (a + bb) >> 1; }
        pl[i] = (pr + d) & 0xFFFF;
      }
      mcu++;
    }
    const sh = (v) => (Pt ? (v << Pt) & 0xFFFF : v);
    if (ns === 1) {
      const pl = planes[0];
      if (P <= 8 && !Pt) return Uint8Array.from(pl);
      if (info.signed) { const o = new Int16Array(N), lim = 1 << (P - 1), full = 1 << P; for (let k = 0; k < N; k++) { const v = sh(pl[k]); o[k] = P >= 16 ? (v << 16) >> 16 : v >= lim ? v - full : v; } return o; }
      if (Pt) for (let k = 0; k < N; k++) pl[k] = sh(pl[k]);
      return pl;
    }
    const o = new Uint8Array(N * 3); for (let k = 0; k < N; k++) for (let c = 0; c < 3; c++) o[k * 3 + c] = sh(planes[c][k]);
    info.planar = 0; return o;
  }
  async function decodeFrames(r) {
    const { info, enc, u8 } = r, fr = groupFrames(enc, info.frames, u8, info.ts), out = [];
    for (let k = 0; k < Math.min(fr.length, 600); k++) {
      const b = fr[k];
      if (info.ts === '1.2.840.10008.1.2.5') out.push(rleDecode(b, info));
      else if (info.ts === '1.2.840.10008.1.2.4.50' || info.ts === '1.2.840.10008.1.2.4.51') out.push(await jpegNative(b, info));
      else out.push(ljpegDecode(b, info));
    }
    return out;
  }
  // deflated explicit little endian: everything after the file meta group is raw-deflate compressed
  async function prep(buf) {
    const u8 = new Uint8Array(buf);
    if (!(u8.length > 144 && u8[128] === 0x44 && u8[129] === 0x49 && u8[130] === 0x43 && u8[131] === 0x4D)) return buf;
    const dv = new DataView(buf); if (dv.getUint16(132, true) !== 2 || dv.getUint16(134, true) !== 0) return buf;
    const metaEnd = 144 + dv.getUint32(140, true);
    if (!new TextDecoder().decode(u8.subarray(132, metaEnd)).includes('1.2.840.10008.1.2.1.99')) return buf;
    if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot read deflated DICOM');
    const inf = await new Response(new Blob([u8.subarray(metaEnd)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    const out = new Uint8Array(metaEnd + inf.byteLength); out.set(u8.subarray(0, metaEnd)); out.set(new Uint8Array(inf), metaEnd); return out.buffer;
  }
  /* ── NIfTI-1 (.nii, .nii.gz): research volumes, reoriented so axial shows anterior up and the patient's right on the left ── */
  async function niftiVolume(file) {
    let buf = await file.arrayBuffer(); const head = new Uint8Array(buf, 0, 2);
    if (head[0] === 0x1f && head[1] === 0x8b) { if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unzip NIfTI'); buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
    const dv = new DataView(buf); let le = true;
    if (dv.getInt32(0, true) !== 348) { if (dv.getInt32(0, false) === 348) le = false; else throw new Error('Not a NIfTI-1 file'); }
    const i16 = (o) => dv.getInt16(o, le), f32 = (o) => dv.getFloat32(o, le);
    if (String.fromCharCode(dv.getUint8(344), dv.getUint8(345), dv.getUint8(346)) !== 'n+1') throw new Error('Only single-file NIfTI (.nii) is supported');
    const nx = i16(42), ny = i16(44), nz = Math.max(1, i16(46)), dt = i16(70), off = Math.max(348, Math.round(f32(108))), slope = f32(112) || 1, inter = f32(116) || 0;
    const px = [Math.abs(f32(80)) || 1, Math.abs(f32(84)) || 1, Math.abs(f32(88)) || 1];
    let fx = false, fy = true, fz = false;
    if (i16(254) > 0) { fx = f32(280) > 0; fy = f32(300) > 0; fz = f32(320) < 0; }
    else if (i16(252) > 0) { const b = f32(256), c = f32(260), d = f32(264), a = Math.sqrt(Math.max(0, 1 - b * b - c * c - d * d)), qf = f32(76) < 0 ? -1 : 1; fx = a * a + b * b - c * c - d * d > 0; fy = a * a + c * c - b * b - d * d > 0; fz = (a * a + d * d - b * b - c * c) * qf < 0; }
    const RD = { 2: [1, (o) => dv.getUint8(o)], 4: [2, (o) => dv.getInt16(o, le)], 8: [4, (o) => dv.getInt32(o, le)], 16: [4, (o) => dv.getFloat32(o, le)], 64: [8, (o) => dv.getFloat64(o, le)], 256: [1, (o) => dv.getInt8(o)], 512: [2, (o) => dv.getUint16(o, le)], 768: [4, (o) => dv.getUint32(o, le)] }[dt];
    if (!RD) throw new Error('Unsupported NIfTI data type ' + dt);
    if (off + nx * ny * nz * RD[0] > buf.byteLength) throw new Error('NIfTI file is truncated');
    const f = Math.max(1, Math.ceil(Math.max(nx, ny) / MAX_XY)), zs = Math.max(1, Math.ceil(nz / MAX_Z)), ox = Math.floor(nx / f), oy = Math.floor(ny / f), oz = Math.ceil(nz / zs);
    const tmp = new Float32Array(ox * oy * oz); let lo = Infinity, hi = -Infinity;
    for (let z = 0; z < oz; z++) {
      const k = fz ? nz - 1 - z * zs : z * zs;
      for (let y = 0; y < oy; y++) for (let x = 0; x < ox; x++) {
        let acc = 0;
        for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) { const c = x * f + dx, r = y * f + dy, i = fx ? nx - 1 - c : c, j = fy ? ny - 1 - r : r; acc += RD[1](off + ((k * ny + j) * nx + i) * RD[0]); }
        const v = (acc / (f * f)) * slope + inter; tmp[(z * oy + y) * ox + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
      }
    }
    const vs = Math.max(1e-6, Math.max(Math.abs(lo), Math.abs(hi)) / 32000), data = new Int16Array(tmp.length);
    for (let i = 0; i < tmp.length; i++) data[i] = Math.round(tmp[i] / vs);
    let desc = ''; for (let i = 148; i < 228; i++) { const ch = dv.getUint8(i); if (!ch) break; desc += String.fromCharCode(ch); }
    const V = { id: 'img-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind: 'volume', modality: lo <= -900 ? 'CT' : 'MR', part: '', desc: desc.trim() || file.name.replace(/\.nii(\.gz)?$/i, '').slice(0, 40), date: '', nx: ox, ny: oy, nz: oz, sx: px[0] * f, sy: px[1] * f, sz: px[2] * zs, vs, data, wc: null, ww: null };
    const [a, b] = pct(V, 0.01, 0.995); V.wc = (a + b) / 2; V.ww = Math.max(1e-6, b - a);
    return V;
  }
  /* ── single images and cine loops ── */
  const nid = () => 'img-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function autoWin(p, n, sl, ic) { const s = [], st = Math.max(1, Math.floor(n / 100000)); for (let k = 0; k < n; k += st) s.push(p[k] * sl + ic); s.sort((a, b) => a - b); const a = s[Math.floor(s.length * 0.01)], b = s[Math.floor(s.length * 0.995)]; return [(a + b) / 2, Math.max(1, b - a)]; }
  function grayFrame(p, i, w, h, wc, ww, id) {
    const n = w * h, d = id.data, lo = wc - ww / 2, sl = i.slope || 1, ic = i.icpt || 0, inv = i.photo === 'MONOCHROME1';
    for (let q = 0; q < n; q++) { let v = ((p[q] * sl + ic - lo) / ww) * 255; v = v < 0 ? 0 : v > 255 ? 255 : v; if (inv) v = 255 - v; d[q * 4] = d[q * 4 + 1] = d[q * 4 + 2] = v; d[q * 4 + 3] = 255; }
  }
  function grayImage(r) {
    const i = r.info, p = r.pixels[0], w = i.cols, h = i.rows;
    const [wc, ww] = i.wc != null && i.ww ? [i.wc, i.ww] : autoWin(p, w * h, i.slope || 1, i.icpt || 0);
    const src = document.createElement('canvas'); src.width = w; src.height = h; const id = new ImageData(w, h); grayFrame(p, i, w, h, wc, ww, id); src.getContext('2d').putImageData(id, 0, 0);
    const k = Math.min(1, 1600 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return { id: nid(), kind: 'image', modality: i.modality, part: i.part, desc: i.desc || 'Image', date: i.date, url: c.toDataURL('image/jpeg', 0.9), w: c.width, h: c.height };
  }
  function cineOf(r) {
    const i = r.info, w = i.cols, h = i.rows, n = w * h, k = Math.min(1, 640 / Math.max(w, h)), cw = Math.round(w * k), ch = Math.round(h * k);
    const src = document.createElement('canvas'); src.width = w; src.height = h; const sg = src.getContext('2d'), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
    const [wc, ww] = i.spp === 3 ? [0, 0] : i.wc != null && i.ww ? [i.wc, i.ww] : autoWin(r.pixels[0], n, i.slope || 1, i.icpt || 0);
    const step = Math.max(1, Math.ceil(r.pixels.length / 200)), frames = [];
    for (let f = 0; f < r.pixels.length; f += step) {
      const p = r.pixels[f], id = new ImageData(w, h), d = id.data;
      if (i.spp === 3) for (let q = 0; q < n; q++) { d[q * 4] = i.planar ? p[q] : p[q * 3]; d[q * 4 + 1] = i.planar ? p[q + n] : p[q * 3 + 1]; d[q * 4 + 2] = i.planar ? p[q + 2 * n] : p[q * 3 + 2]; d[q * 4 + 3] = 255; }
      else grayFrame(p, i, w, h, wc, ww, id);
      sg.putImageData(id, 0, 0); g.drawImage(src, 0, 0, cw, ch); frames.push(c.toDataURL('image/jpeg', 0.82));
    }
    return { id: nid(), kind: 'cine', modality: i.modality, part: i.part, desc: i.desc || `${i.modality} loop`, date: i.date, url: frames[0], frames, fps: Math.round(clamp((i.cine || 15) / step, 1, 60)), w: cw, h: ch };
  }

  /* ── volume assembly ─────────────────────────────────────────────── */
  const MAX_XY = 256, MAX_Z = 320;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function buildVolume(slices) {
    const i0 = slices[0].info;
    let order = slices.flatMap((s) => s.pixels.map((p, f) => ({ s, p, f })));
    let sz = i0.between || i0.thick || 1;
    if (i0.ori.length === 6 && slices.every((s) => s.info.pos.length === 3) && slices.length > 1) {
      const nrm = cross(i0.ori.slice(0, 3), i0.ori.slice(3));
      order.forEach((o) => { o.k = dot(o.s.info.pos, nrm); });
      order.sort((a, b) => a.k - b.k);
      const d = order.slice(1).map((o, i) => o.k - order[i].k).filter((x) => x > 0.01).sort((a, b) => a - b);
      if (d.length) sz = d[Math.floor(d.length / 2)];
    } else order.sort((a, b) => a.s.info.inst - b.s.info.inst || a.f - b.f);
    const R = i0.rows, C = i0.cols, f = Math.max(1, Math.ceil(Math.max(R, C) / MAX_XY)), zs = Math.max(1, Math.ceil(order.length / MAX_Z));
    const nx = Math.floor(C / f), ny = Math.floor(R / f), nz = Math.ceil(order.length / zs);
    const sp = i0.spacing.length === 2 ? i0.spacing : [1, 1];
    const tmp = new Float32Array(nx * ny * nz); let lo = Infinity, hi = -Infinity;
    for (let z = 0; z < nz; z++) {
      const o = order[z * zs], p = o.p, sl = o.s.info.slope, ic = o.s.info.icpt, inv = o.s.info.photo === 'MONOCHROME1';
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        let acc = 0;
        for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) acc += p[(y * f + dy) * C + x * f + dx];
        let v = (acc / (f * f)) * sl + ic; if (inv) v = -v;
        tmp[(z * ny + y) * nx + x] = v; if (v < lo) lo = v; if (v > hi) hi = v;
      }
    }
    const vs = Math.max(1, Math.max(Math.abs(lo), Math.abs(hi)) / 32000), data = new Int16Array(tmp.length);
    for (let i = 0; i < tmp.length; i++) data[i] = Math.round(tmp[i] / vs);
    const V = {
      id: 'img-' + Date.now().toString(36), kind: 'volume', modality: i0.modality, part: i0.part, desc: i0.desc, date: i0.date,
      nx, ny, nz, sx: sp[1] * f, sy: sp[0] * f, sz: sz * zs, vs, data, wc: i0.wc, ww: i0.ww
    };
    if (V.wc == null || !V.ww) { const [a, b] = pct(V, 0.01, 0.995); V.wc = (a + b) / 2; V.ww = Math.max(1, b - a); }
    return V;
  }
  function pct(V, a, b) {
    const N = V.data.length, step = Math.max(1, Math.floor(N / 200000)), s = [];
    for (let i = 0; i < N; i += step) s.push(V.data[i] * V.vs);
    s.sort((x, y) => x - y); return [s[Math.floor(s.length * a)], s[Math.floor(s.length * b)]];
  }
  function rgbImage(sl) {
    const i = sl.info, p = sl.pixels[0], w = i.cols, h = i.rows, out = new Uint8ClampedArray(w * h * 4);
    for (let k = 0; k < w * h; k++) {
      const r = i.planar ? p[k] : p[k * 3], g = i.planar ? p[k + w * h] : p[k * 3 + 1], b = i.planar ? p[k + 2 * w * h] : p[k * 3 + 2];
      out[k * 4] = r; out[k * 4 + 1] = g; out[k * 4 + 2] = b; out[k * 4 + 3] = 255;
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0);
    return { id: 'img-' + Date.now().toString(36), kind: 'image', modality: i.modality, part: i.part, desc: i.desc || 'Image', date: i.date, url: c.toDataURL('image/jpeg', 0.9), w, h };
  }

  /* ── demo phantom: procedural CT torso (not a real scan) ─────────── */
  function phantom() {
    const nx = 128, ny = 96, nz = 84, sx = 3, sy = 3, sz = 5, data = new Int16Array(nx * ny * nz);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
    for (let z = 0; z < nz; z++) {
      const Z = z * sz;
      const a = 165 - Math.max(0, Z - 340) * 0.9 + (Z < 90 ? (90 - Z) * 0.15 : 0), b = 108 - Math.max(0, Z - 340) * 0.5;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const X = (x - nx / 2 + 0.5) * sx, Y = (y - ny / 2 + 0.5) * sy;
        const r = (X / a) ** 2 + (Y / b) ** 2; let v = -1000;
        if (r <= 1) {
          const depth = (1 - Math.sqrt(r)) * Math.min(a, b);
          v = depth < 16 ? -100 : depth < 30 ? 52 : 38 + (rnd() > 0.38 ? 0 : -130);
          const lungZ = Z > 225 && Z < 395;
          if (lungZ) for (const s of [-1, 1]) { const lx = (X - s * 68) / 58, ly = (Y + 8) / 72; if (lx * lx + ly * ly < 1) v = -830 + (rnd() > 0.47 ? 700 : 0) * (lx * lx + ly * ly < 0.12 ? 1 : 0.05); }
          if (Z > 250 && Z < 330 && ((X - 18) / 52) ** 2 + ((Y + 22) / 46) ** 2 < 1) v = 45;
          if (Z > 170 && Z < 262 && ((X + 62) / 78) ** 2 + ((Y + 2) / 62) ** 2 < 1 && !(lungZ && v < -500)) v = 62;
          if (Z > 140 && Z < 205) for (const s of [-1, 1]) if (((X - s * 58) / 22) ** 2 + ((Y - 42) / 30) ** 2 < 1) v = 32;
          if (Z > 60 && Z < 190) for (const s of [-1, 1]) if (((X - s * 34) / 17) ** 2 + ((Y - 52) / 17) ** 2 < 1) v = 50;
          for (const s of [-1, 1]) if (((X - s * 30) / 24) ** 2 + ((Y - 86) / 15) ** 2 < 1) v = 52;
          const vb = Math.hypot(X, Y - 55), disc = (Z % 32) < 7;
          if (vb < 19) v = disc ? 85 : vb > 15 ? 900 : 320;
          if (Math.abs(X) < 5 && Y > 72 && Y < 98 && !disc) v = 750;
          if (Z > 205 && Z < 395 && (Z % 26) < 9) { const ri = Math.sqrt(r); if (ri > 0.8 && ri < 0.88 && Y < 70) v = 820; }
          if (Z > 250 && Z < 360 && Math.abs(X) < 14 && Y > -100 && Y < -88) v = 650;
          if (Z > 40 && Z < 118) { const wx = 48 + (Z - 40) * 0.75; if (Math.abs(Math.abs(X) - wx) < 5 + (118 - Z) * 0.04 && Y > -20 + (118 - Z) * 0.3 && Y < 62) v = 780; }
          if (Z > 38 && Z < 105 && Math.abs(X) < 34 - (105 - Z) * 0.25 && Y > 52 && Y < 78) v = Y > 72 || Y < 57 ? 820 : 360;
          if (Z > 10 && Z < 60) for (const s of [-1, 1]) { const fh = Math.hypot(X - s * 62, Y + 2, (Z - 42) * 1.1); if (fh < 21) v = fh > 17 ? 880 : 320; }
          if (Z < 40) for (const s of [-1, 1]) { const fx = X - s * (62 + (40 - Z) * 0.35), fs = Math.hypot(fx, Y + 2); if (fs < 13) v = fs > 9 ? 900 : 300; }
          if (Z > 28 && Z < 46 && Math.abs(X) < 24 && Y > -70 && Y < -54) v = 760;
          v += rnd() * 18;
        }
        data[(z * ny + y) * nx + x] = Math.round(v);
      }
    }
    return { id: 'demo-phantom', kind: 'volume', demo: true, modality: 'CT', part: 'CHEST/ABDOMEN', desc: 'Demo phantom (synthetic)', date: '', nx, ny, nz, sx, sy, sz, vs: 1, data, wc: 40, ww: 400 };
  }

  /* ── on-device store ─────────────────────────────────────────────── */
  const DB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((res, rej) => { let r; try { r = indexedDB.open('mk-imaging', 1); } catch (e) { return rej(e); } r.onupgradeneeded = () => r.result.createObjectStore('studies', { keyPath: 'id' }); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); });
    },
    async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('studies', mode), out = fn(t.objectStore('studies')); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); },
    all() { return this.tx('readonly', (st) => st.getAll()); }, put(r) { return this.tx('readwrite', (st) => st.put(r)); }, del(id) { return this.tx('readwrite', (st) => st.delete(id)); }
  };

  /* ── viewer state (module-level, survives re-render) ─────────────── */
  const I = { studies: [], cur: null, ix: 0, iy: 0, iz: 0, wc: 40, ww: 400, preset: 'soft', cmap: 'holo', mode3: 'mip', yaw: 0.6, spin: true, tissue: false, busy: '', readout: '', proxy: null, proxyKey: '', persistent: true };
  const PRESETS = { soft: ['Soft tissue', 40, 400], lung: ['Lung', -600, 1500], bone: ['Bone', 400, 1800], muscle: ['Muscle', 50, 250] };
  const vol = () => I.studies.find((x) => x.id === I.cur) || null;
  function select(id) {
    I.cur = id; const V = vol(); if (!V || V.kind !== 'volume') return;
    I.ix = V.nx >> 1; I.iy = V.ny >> 1; I.iz = Math.round(V.nz * 0.45);
    if (V.modality === 'CT') { I.preset = 'soft'; I.wc = 40; I.ww = 400; } else { I.preset = 'auto'; I.wc = V.wc; I.ww = V.ww; }
    I.proxy = null; I.tissue = false;
  }
  async function loadAll() {
    try { const rows = (await DB.all()) || []; rows.forEach((r) => { if (r.data && !(r.data instanceof Int16Array)) r.data = new Int16Array(r.data); }); I.studies = rows; }
    catch { I.persistent = false; }
    if (!I.studies.length) I.studies.push(phantom());
    select(I.studies[I.studies.length - 1].id);
    if (OS.current === 'imaging') OS.render();
  }

  /* ── colour LUTs ─────────────────────────────────────────────────── */
  const LUT = { gray: new Uint8ClampedArray(256 * 3), holo: new Uint8ClampedArray(256 * 3) };
  for (let i = 0; i < 256; i++) {
    const t = i / 255; LUT.gray.set([i, i, i], i * 3);
    const r = t < 0.6 ? 10 + t * 60 : 46 + (t - 0.6) * 520, g = t < 0.35 ? 20 + t * 300 : 125 + (t - 0.35) * 200, b = 40 + Math.min(1, t * 1.6) * 215;
    LUT.holo.set([r, g, b], i * 3);
  }
  const win = (v) => { const lo = I.wc - I.ww / 2; return clamp(((v - lo) / I.ww) * 255, 0, 255) | 0; };

  /* ── 2D planes ───────────────────────────────────────────────────── */
  function drawPlane(cv, plane) {
    const V = vol(); if (!V || !cv) return;
    const { nx, ny, nz, data, vs } = V, L = LUT[I.cmap];
    const [w, h] = plane === 'ax' ? [nx, ny] : plane === 'co' ? [nx, nz] : [ny, nz];
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(w, h), d = img.data, tis = I.tissue && V.modality === 'CT' && plane === 'ax';
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const idx = plane === 'ax' ? (I.iz * ny + r) * nx + c : plane === 'co' ? ((nz - 1 - r) * ny + I.iy) * nx + c : ((nz - 1 - r) * ny + c) * nx + I.ix;
      const hv = data[idx] * vs, k = win(hv), o = (r * w + c) * 4;
      if (tis && hv > -191) {
        if (hv <= -30) { d[o] = 250; d[o + 1] = 196; d[o + 2] = 60; }
        else if (hv <= 150) { d[o] = 232; d[o + 1] = 70; d[o + 2] = 92; }
        else if (hv >= 200) { d[o] = 240; d[o + 1] = 246; d[o + 2] = 255; }
        else { d[o] = L[k * 3]; d[o + 1] = L[k * 3 + 1]; d[o + 2] = L[k * 3 + 2]; }
      } else { d[o] = L[k * 3]; d[o + 1] = L[k * 3 + 1]; d[o + 2] = L[k * 3 + 2]; }
      d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = 'rgba(34,211,238,.75)'; ctx.lineWidth = Math.max(1, w / 260); ctx.setLineDash([3, 3]); ctx.beginPath();
    const vx = plane === 'ax' ? I.ix : plane === 'co' ? I.ix : I.iy, hy = plane === 'ax' ? I.iy : nz - 1 - I.iz;
    ctx.moveTo(vx + 0.5, 0); ctx.lineTo(vx + 0.5, h); ctx.moveTo(0, hy + 0.5); ctx.lineTo(w, hy + 0.5); ctx.stroke();
  }

  /* ── 3D hologram: orthographic ray-march on a ≤112³ proxy ────────── */
  function buildProxy(V) {
    const ct = V.modality === 'CT', key = `${V.id}|${ct ? 'ct' : I.wc + '|' + I.ww}`;
    const w3 = ct ? (v) => clamp(((v + 300) / 1600) * 255, 0, 255) | 0 : win; if (I.proxy && I.proxyKey === key) return I.proxy;
    const ext = [V.nx * V.sx, V.ny * V.sy, V.nz * V.sz], vox = Math.max(...ext) / 112;
    const px = Math.max(2, Math.round(ext[0] / vox)), py = Math.max(2, Math.round(ext[1] / vox)), pz = Math.max(2, Math.round(ext[2] / vox));
    const P = new Uint8Array(px * py * pz);
    for (let z = 0; z < pz; z++) { const sz = Math.min(V.nz - 1, Math.floor((z / pz) * V.nz)); for (let y = 0; y < py; y++) { const sy = Math.min(V.ny - 1, Math.floor((y / py) * V.ny)); for (let x = 0; x < px; x++) { const sx = Math.min(V.nx - 1, Math.floor((x / px) * V.nx)); P[(z * py + y) * px + x] = w3(V.data[(sz * V.ny + sy) * V.nx + sx] * V.vs); } } }
    I.proxy = { P, px, py, pz }; I.proxyKey = key; return I.proxy;
  }
  function draw3D(cv) {
    const V = vol(); if (!V || !cv || V.kind !== 'volume') return;
    const { P, px, py, pz } = buildProxy(V), R = 224, ctx = cv.getContext('2d');
    if (cv.width !== R) { cv.width = R; cv.height = R; }
    const img = ctx.createImageData(R, R), d = img.data, L = LUT.holo;
    const diag = Math.hypot(px, py, pz), scale = diag / R, cx = px / 2, cy = py / 2, cz = pz / 2;
    const cs = Math.cos(I.yaw), sn = Math.sin(I.yaw), dx = sn, dy = cs, rx = cs, ry = -sn, steps = Math.ceil(diag), thr = V.modality === 'CT' ? 76 : 150;
    for (let v = 0; v < R; v++) {
      const z = cz + (R / 2 - v) * scale;
      if (z < 0 || z >= pz) continue;
      const zo = (z | 0) * py * px;
      for (let u = 0; u < R; u++) {
        const s = (u - R / 2) * scale;
        let x = cx + s * rx - dx * diag / 2, y = cy + s * ry - dy * diag / 2, best = 0, hit = -1;
        for (let k = 0; k < steps; k++, x += dx, y += dy) {
          if (x < 0 || y < 0 || x >= px || y >= py) continue;
          const val = P[zo + (y | 0) * px + (x | 0)];
          if (I.mode3 === 'mip') { if (val > best) best = val; }
          else if (val > thr) { hit = k; best = val; break; }
        }
        let t = I.mode3 === 'mip' ? best : hit < 0 ? 0 : clamp(255 - (hit / steps) * 260, 40, 255);
        if (t < 6) continue;
        const o = (v * R + u) * 4; d[o] = L[t * 3]; d[o + 1] = L[t * 3 + 1]; d[o + 2] = L[t * 3 + 2]; d[o + 3] = clamp(t * 1.6, 0, 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    const zl = R / 2 - ((I.iz / V.nz) * pz - cz) / scale;
    ctx.fillStyle = 'rgba(34,211,238,.18)'; ctx.fillRect(0, zl - 1, R, 2);
  }

  /* ── CT tissue areas on the current axial slice ──────────────────── */
  function tissue(V, z) {
    if (!V || V.kind !== 'volume' || V.modality !== 'CT') return null;
    let fat = 0, mus = 0, bone = 0; const o = z * V.ny * V.nx, px = V.sx * V.sy / 100;
    for (let i = 0; i < V.nx * V.ny; i++) { const h = V.data[o + i] * V.vs; if (h >= -190 && h <= -30) fat++; else if (h >= -29 && h <= 150) mus++; else if (h >= 200) bone++; }
    return { fat: fat * px, muscle: mus * px, bone: bone * px };
  }

  function photoView(V) {
    if (I.bri == null) { I.bri = 100; I.con = 100; I.inv = false; I.fr = 0; I.cplay = true; }
    const fr = V.kind === 'cine' ? Math.min(I.fr || 0, V.frames.length - 1) : 0;
    return `<section class="card img-photo"><img id="img-ph" src="${V.kind === 'cine' ? V.frames[fr] : V.url}" alt="${esc(V.desc || 'Scan image')}" style="filter:brightness(${I.bri}%) contrast(${I.con}%)${I.inv ? ' invert(1)' : ''}">
      <div class="img-ph-ctl">
        <label>Brightness<input type="range" min="40" max="200" value="${I.bri}" data-ph="bri"></label><label>Contrast<input type="range" min="40" max="300" value="${I.con}" data-ph="con"></label>
        <label class="ped-use tested"><input type="checkbox" data-change="img-inv" ${I.inv ? 'checked' : ''}> Invert</label>
        ${V.kind === 'cine' ? `<button class="btn ghost sm" data-act="img-cine">${I.cplay ? icon('pause', 14) + ' Pause' : icon('play', 14) + ' Play'}</button><label>Frame <span class="num" id="img-fr-n">${fr + 1}/${V.frames.length}</span><input type="range" min="0" max="${V.frames.length - 1}" value="${fr}" data-ph="fr"></label><span class="muted small">${V.fps} fps</span>` : ''}
        <button class="btn ghost sm" data-act="img-ph-reset">Reset</button></div></section>`;
  }
  function mountPhoto(root, V) {
    const img = root.querySelector('#img-ph'); if (!img) return;
    const apply = () => { img.style.filter = `brightness(${I.bri}%) contrast(${I.con}%)${I.inv ? ' invert(1)' : ''}`; };
    const pre = V.kind === 'cine' ? V.frames.map((u) => { const im = new Image(); im.src = u; return im; }) : [];
    const show = () => { if (V.kind !== 'cine') return; img.src = V.frames[I.fr]; const n = root.querySelector('#img-fr-n'); if (n) n.textContent = `${I.fr + 1}/${V.frames.length}`; const sl = root.querySelector('[data-ph="fr"]'); if (sl) sl.value = I.fr; };
    const onIn = (e) => { const k = e.target.dataset && e.target.dataset.ph; if (!k) return; if (k === 'fr') { I.fr = +e.target.value; I.cplay = false; show(); } else { I[k] = +e.target.value; apply(); } };
    let raf = 0, last = 0;
    const loop = (t) => { raf = requestAnimationFrame(loop); if (V.kind !== 'cine' || !I.cplay || t - last < 1000 / (V.fps || 15)) return; last = t; I.fr = (I.fr + 1) % V.frames.length; show(); };
    root.addEventListener('input', onIn); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); root.removeEventListener('input', onIn); pre.length = 0; };
  }

  /* ── render ──────────────────────────────────────────────────────── */
  const MRI_NAMES = { nfc: 'NFC/RFID chip', magnet: 'magnet implant', pacemaker: 'pacemaker or ICD', joint: 'joint replacement or metal hardware', cochlear: 'cochlear implant', cgm: 'implanted glucose sensor', osseo: 'osseointegrated implant', neural: 'neural implant' };
  OS.register('imaging', {
    title: 'Imaging', icon: 'imaging',
    render(s) {
      const V = vol(), isVol = V && V.kind === 'volume', ct = isVol && V.modality === 'CT', tz = isVol ? tissue(V, I.iz) : null, hM = s.profile.heightCm / 100;
      const studies = I.studies.map((x) => `<button class="img-study ${x.id === I.cur ? 'on' : ''}" data-act="img-pick" data-id="${x.id}"><b>${esc(x.modality)}</b><span>${esc((x.desc || x.part || 'Study').slice(0, 38))}</span><em>${x.kind === 'volume' ? `${x.nx}×${x.ny}×${x.nz}` : x.kind === 'cine' ? `${x.frames.length} frames` : `${x.w}×${x.h}`}${x.demo ? ' · demo' : ''}</em></button>`).join('');
      const seg = (act, cur, opts) => `<div class="seg">${opts.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
      const smi = tz ? tz.muscle / (hM * hM) : null, lowRef = s.profile.sex === 'F' ? 38.5 : 52.4;
      return `${OS.ui.head('Medical imaging · on-device · Medivis-ready', 'Imaging', 'Open your own CT, MRI, PET, X-ray, mammography, ultrasound, angiogram or DEXA scans: volumes as planes and a 3D hologram, X-rays as images, ultrasound and angiograms as moving loops. Files are read on this device and never uploaded.',
        `<div class="hstat"><span>Studies</span><b class="num">${I.studies.filter((x) => !x.demo).length}</b></div><div class="hstat"><span>Viewing</span><b class="num">${V ? esc(V.modality) : '—'}</b></div>`)}
      <div class="img-bar">
        <label class="btn sm file">${icon('upload', 14)} Open scan folder<input type="file" webkitdirectory multiple data-change="img-files"></label>
        <label class="btn ghost sm file">${icon('upload', 14)} Open files<input type="file" multiple accept=".dcm,.nii,.gz,application/dicom,image/*,*/*" data-change="img-files"></label>
        ${I.studies.some((x) => x.demo) ? '' : '<button class="btn ghost sm" data-act="img-demo">Load demo phantom</button>'}
        ${V && !V.demo ? '<button class="btn ghost sm" data-act="img-del">Remove this study</button>' : ''}
        <span class="muted small">${esc(I.busy)}</span>
      </div>
      <div class="img-studies">${studies}</div>
      ${(() => { const a = s.augment && s.augment.implants, list = a ? Object.keys(a).filter((k) => a[k] && MRI_NAMES[k]) : []; return list.length ? `<div class="banner warn" role="note"><strong>MRI safety.</strong> You listed: ${list.map((k) => esc(MRI_NAMES[k])).join(', ')} (on the Augment page). Tell the imaging team before any MRI and bring the device card.${a.magnet ? ' Magnet implants are generally MRI-unsafe.' : ''}${a.pacemaker ? ' Cardiac devices need cardiology clearance first.' : ''}</div>` : ''; })()}
      ${V && V.demo ? '<div class="banner" role="note"><strong>Demo phantom.</strong> A synthetic CT torso generated in the app, so you can try the viewer. Open your own scan folder to replace it.</div>' : ''}
      ${!V ? '<section class="card"><p>No study open.</p></section>' : V.kind === 'image' || V.kind === 'cine' ? photoView(V) : `
      <div class="img-grid">
        <section class="img-holo"><div class="img-hud"><span>${esc(V.modality)} · ${esc(V.part || 'Volume')}</span><span>${(V.nx * V.sx / 10).toFixed(0)}×${(V.ny * V.sy / 10).toFixed(0)}×${(V.nz * V.sz / 10).toFixed(0)} cm</span></div>
          <canvas id="img-3d" aria-label="3D hologram of the scan"></canvas>
          <div class="img-3d-ctl">${seg('img-m3', I.mode3, [['mip', 'Hologram (MIP)'], ['surf', 'Structures']])}
            <button class="btn ghost sm" data-act="img-spin">${I.spin ? icon('pause', 14) + ' Pause' : icon('play', 14) + ' Rotate'}</button>
            <input type="range" id="img-yaw" min="0" max="628" value="${Math.round(((I.yaw % 6.283) + 6.283) % 6.283 * 100)}" aria-label="Rotate 3D view"></div></section>
        ${[['ax', 'Axial', I.iz, V.nz, V.nx * V.sx, V.ny * V.sy], ['co', 'Coronal', I.iy, V.ny, V.nx * V.sx, V.nz * V.sz], ['sa', 'Sagittal', I.ix, V.nx, V.ny * V.sy, V.nz * V.sz]].map(([p, l, i, n, w, h]) => `
        <section class="img-pl img-${p}"><div class="img-pl-h"><b>${l}</b><span class="num">${i + 1}/${n}</span></div>
          <canvas id="img-${p}" style="aspect-ratio:${w.toFixed(1)} / ${h.toFixed(1)}" data-plane="${p}" aria-label="${l} plane"></canvas>
          <input type="range" min="0" max="${n - 1}" value="${i}" data-slice="${p}" aria-label="${l} slice"></section>`).join('')}
      </div>
      <div class="img-ctl">
        <div><span class="lbl">Window</span>${ct ? seg('img-preset', I.preset, Object.entries(PRESETS).map(([k, v]) => [k, v[0]])) : seg('img-preset', I.preset, [['auto', 'Auto']])}</div>
        <div><span class="lbl">Colour</span>${seg('img-cmap', I.cmap, [['holo', 'Holo'], ['gray', 'Grey']])}</div>
        ${ct ? `<label class="ped-use"><input type="checkbox" data-change="img-tissue" ${I.tissue ? 'checked' : ''}> Colour tissue on axial (fat · muscle · bone)</label>` : ''}
        <span class="muted small" id="img-read">${esc(I.readout || 'Click a plane to move the crosshair and read the value.')}</span>
      </div>`}
      <div class="grid g-2">
        ${ct ? `<section class="card"><div class="card-h"><h2>Body composition on this slice</h2><span class="muted small">Axial ${I.iz + 1} · CT tissue thresholds</span></div>
          <div class="img-tz"><div><span><i class="lg-key" style="background:#fac43c"></i>Fat</span><b class="num">${tz.fat.toFixed(0)}</b><em>cm²</em></div><div><span><i class="lg-key" style="background:#e8465c"></i>Muscle + organs</span><b class="num">${tz.muscle.toFixed(0)}</b><em>cm²</em></div><div><span><i class="lg-key" style="background:#f0f6ff"></i>Bone</span><b class="num">${tz.bone.toFixed(0)}</b><em>cm²</em></div></div>
          <p class="small">Muscle index at this level: <b class="num">${smi.toFixed(1)} cm²/m²</b>. ${smi < lowRef ? `Below the ${lowRef} reference used for low muscle at L3, so building muscle is a top priority.` : `Above the ${lowRef} low-muscle reference used at L3.`}</p>
          <p class="fine">Move the axial slice to the third lumbar vertebra (L3) for the standard measure. Areas use −190 to −30 HU for fat, −29 to 150 HU for muscle and 200+ HU for bone; organs share the muscle range, so this reads high above and below L3.</p>
          <button class="btn ghost sm" data-act="img-save">Save to my record</button></section>` : ''}
        <section class="card"><div class="card-h"><h2>What opens here</h2></div>
          <ul class="ath-list small"><li><b>DICOM:</b> uncompressed, JPEG baseline, JPEG lossless, RLE and deflated files from CT, MRI, PET and nuclear medicine, X-ray (CR, DX), mammography, ultrasound, angiography (XA), DEXA, dental and endoscopy.</li><li><b>Loops:</b> multi-frame ultrasound and angiograms play as cine.</li><li><b>NIfTI:</b> .nii and .nii.gz research volumes.</li><li><b>Photos:</b> JPG and PNG of films or reports.</li><li><b>Not yet:</b> JPEG 2000, JPEG-LS and HTJ2K compressed DICOM. Ask the imaging centre for an uncompressed or JPEG export.</li></ul></section>
        <section class="card medivis"><div class="card-h"><h2>Medivis</h2>${pill('muted', 'Partnership pending')}</div>
          <p>Medivis makes FDA-cleared surgical AR and 3D imaging for clinicians: Studio for 3D planning from CT and MRI, AR navigation in the operating room, and a Vision Pro viewer.</p>
          <ul class="ath-list"><li><b>Planned:</b> share a study held in Myo with your care team's Medivis Studio.</li><li><b>Planned:</b> view 3D reconstructions your surgeon shares from Medivis here in Myo.</li><li><b>Today:</b> Myo's own viewer handles your scans on-device. Medivis has no public API, so this card goes live once a partnership is in place.</li></ul>
          <a class="btn ghost sm" href="https://www.medivis.com/contact" target="_blank" rel="noopener">About Medivis</a></section>
      </div>
      <p class="fine">Myo's imaging viewer is for exploring and tracking your own scans. It is not a diagnostic device; a radiologist's report is the reading of record. Names and other patient identifiers in DICOM files are never read or stored.</p>`;
    },
    mount(root) {
      const V = vol();
      if (V && (V.kind === 'image' || V.kind === 'cine')) return mountPhoto(root, V);
      if (!V || V.kind !== 'volume') return;
      const cvs = { ax: root.querySelector('#img-ax'), co: root.querySelector('#img-co'), sa: root.querySelector('#img-sa') }, c3 = root.querySelector('#img-3d');
      const redraw2 = () => { Object.entries(cvs).forEach(([p, c]) => drawPlane(c, p)); };
      redraw2(); draw3D(c3);
      const syncLabels = () => {
        [['ax', I.iz, V.nz], ['co', I.iy, V.ny], ['sa', I.ix, V.nx]].forEach(([p, i, n]) => { const sec = root.querySelector('.img-' + p); if (!sec) return; sec.querySelector('.num').textContent = `${i + 1}/${n}`; sec.querySelector('input').value = i; });
      };
      const onInput = (e) => {
        const t = e.target;
        if (t.dataset.slice) { const v = +t.value; if (t.dataset.slice === 'ax') I.iz = v; else if (t.dataset.slice === 'co') I.iy = v; else I.ix = v; redraw2(); syncLabels(); if (!I.spin) draw3D(c3); }
        else if (t.id === 'img-yaw') { I.yaw = +t.value / 100; I.spin = false; draw3D(c3); }
      };
      const onChangeSlice = (e) => { if (e.target.dataset.slice === 'ax' && V.modality === 'CT') OS.render(); };
      const onClick = (e) => {
        const c = e.target.closest('canvas[data-plane]'); if (!c) return;
        const r = c.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, p = c.dataset.plane;
        if (p === 'ax') { I.ix = clamp(Math.floor(fx * V.nx), 0, V.nx - 1); I.iy = clamp(Math.floor(fy * V.ny), 0, V.ny - 1); }
        else if (p === 'co') { I.ix = clamp(Math.floor(fx * V.nx), 0, V.nx - 1); I.iz = clamp(V.nz - 1 - Math.floor(fy * V.nz), 0, V.nz - 1); }
        else { I.iy = clamp(Math.floor(fx * V.ny), 0, V.ny - 1); I.iz = clamp(V.nz - 1 - Math.floor(fy * V.nz), 0, V.nz - 1); }
        const hv = V.data[(I.iz * V.ny + I.iy) * V.nx + I.ix] * V.vs;
        I.readout = `${V.modality === 'CT' ? Math.round(hv) + ' HU' : 'Signal ' + Math.round(hv)} at x ${(I.ix * V.sx).toFixed(0)} · y ${(I.iy * V.sy).toFixed(0)} · z ${(I.iz * V.sz).toFixed(0)} mm`;
        if (p !== 'ax' && V.modality === 'CT') { OS.render(); return; }
        const rd = root.querySelector('#img-read'); if (rd) rd.textContent = I.readout;
        redraw2(); syncLabels(); if (!I.spin) draw3D(c3);
      };
      const onWheel = (e) => {
        const c = e.target.closest('canvas[data-plane]'); if (!c) return; e.preventDefault();
        const d = e.deltaY > 0 ? 1 : -1, p = c.dataset.plane;
        if (p === 'ax') I.iz = clamp(I.iz + d, 0, V.nz - 1); else if (p === 'co') I.iy = clamp(I.iy + d, 0, V.ny - 1); else I.ix = clamp(I.ix + d, 0, V.nx - 1);
        redraw2(); syncLabels();
        if (p === 'ax' && V.modality === 'CT') { clearTimeout(wheelT); wheelT = setTimeout(() => OS.render(), 350); }
      };
      let wheelT = 0;
      root.addEventListener('input', onInput); root.addEventListener('change', onChangeSlice); root.addEventListener('click', onClick); root.addEventListener('wheel', onWheel, { passive: false });
      let raf = 0, last = 0;
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const loop = (t) => { raf = requestAnimationFrame(loop); if (!I.spin || reduce || t - last < 66) return; last = t; I.yaw = (I.yaw + 0.045) % (Math.PI * 2); draw3D(c3); const y = root.querySelector('#img-yaw'); if (y) y.value = Math.round(I.yaw * 100); };
      raf = requestAnimationFrame(loop);
      return () => { cancelAnimationFrame(raf); root.removeEventListener('input', onInput); root.removeEventListener('change', onChangeSlice); root.removeEventListener('click', onClick); root.removeEventListener('wheel', onWheel); };
    }
  });

  /* ── actions ─────────────────────────────────────────────────────── */
  OS.act('img-pick', (el) => { select(el.dataset.id); I.fr = 0; OS.render(); });
  OS.act('img-cine', () => { I.cplay = !I.cplay; OS.render(); });
  OS.act('img-ph-reset', () => { I.bri = 100; I.con = 100; I.inv = false; OS.render(); });
  OS.change('img-inv', (el) => { I.inv = el.checked; const im = document.getElementById('img-ph'); if (im) im.style.filter = `brightness(${I.bri}%) contrast(${I.con}%)${I.inv ? ' invert(1)' : ''}`; });
  OS.act('img-preset', (el) => { const k = el.dataset.v, V = vol(); I.preset = k; if (PRESETS[k]) { I.wc = PRESETS[k][1]; I.ww = PRESETS[k][2]; } else if (V) { I.wc = V.wc; I.ww = V.ww; } OS.render(); });
  OS.act('img-cmap', (el) => { I.cmap = el.dataset.v; OS.render(); });
  OS.act('img-m3', (el) => { I.mode3 = el.dataset.v; OS.render(); });
  OS.act('img-spin', () => { I.spin = !I.spin; OS.render(); });
  OS.change('img-tissue', (el) => { I.tissue = el.checked; OS.render(); });
  OS.act('img-demo', () => { const P = phantom(); I.studies.unshift(P); select(P.id); OS.render(); });
  OS.act('img-del', async () => {
    const V = vol(); if (!V || V.demo) return;
    if (!confirm('Remove this study from this device? This cannot be undone.')) return;
    try { await DB.del(V.id); } catch {}
    I.studies = I.studies.filter((x) => x.id !== V.id); if (!I.studies.length) I.studies.push(phantom());
    select(I.studies[I.studies.length - 1].id); OS.render(); OS.toast('Study removed from this device');
  });
  OS.act('img-save', () => {
    const V = vol(), tz = tissue(V, I.iz); if (!tz) return;
    OS.update((s) => { s.imaging = { modality: V.modality, part: V.part, date: V.date || null, slice: I.iz + 1, fatCm2: Math.round(tz.fat), muscleCm2: Math.round(tz.muscle), boneCm2: Math.round(tz.bone), muscleIndex: +(tz.muscle / Math.pow(s.profile.heightCm / 100, 2)).toFixed(1), demo: !!V.demo, savedAt: new Date().toISOString() }; });
    OS.toast('Saved. Myo now sees these body-composition numbers.');
  });
  async function importFiles(files) {
    I.busy = `Reading ${files.length} file${files.length > 1 ? 's' : ''}…`; OS.render();
    const series = {}, images = [], vols = []; let skipped = 0, why = '';
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        if (/^image\//.test(f.type) && !/dicom/i.test(f.type)) {
          const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
          const im = await new Promise((r) => { const x = new Image(); x.onload = () => r(x); x.onerror = () => r(null); x.src = url; });
          if (im) { const c = document.createElement('canvas'), k = Math.min(1, 1600 / Math.max(im.width, im.height)); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); images.push({ id: nid(), kind: 'image', modality: 'IMG', desc: f.name.replace(/\.[^.]+$/, '').slice(0, 40), date: '', url: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height }); }
          continue;
        }
        if (/\.nii(\.gz)?$/i.test(f.name || '')) { vols.push(await niftiVolume(f)); continue; }
        if (f.size < 256 || f.size > 600e6) { skipped++; continue; }
        const r = parseDicom(await prep(await f.arrayBuffer()));
        if (r && r.enc) { try { r.pixels = await decodeFrames(r); } catch (e) { r.pixels = null; r.why = `Could not decode this ${TS_NAME[r.info.ts] || 'compressed'} image${e && e.message ? ` (${e.message})` : ''}.`; } }
        if (!r || !r.pixels || !r.pixels.length) { skipped++; if (r && r.why) why = r.why; continue; }
        const multi = r.pixels.length > 1;
        if (multi && (r.info.spp === 3 || /^(US|XA|RF|ES|IVUS|OCT)$/.test(r.info.modality))) { images.push(cineOf(r)); continue; }
        if (r.info.spp === 3) { images.push(rgbImage(r)); continue; }
        const key = `${r.info.series}|${r.info.rows}x${r.info.cols}`; (series[key] = series[key] || []).push(r);
      } catch (e) { skipped++; if (e && e.message) why = e.message; }
      if (i % 40 === 0) { I.busy = `Reading ${i + 1} of ${files.length}…`; const sp = document.querySelector('.img-bar .muted'); if (sp) sp.textContent = I.busy; await new Promise((r) => setTimeout(r, 0)); }
    }
    Object.values(series).forEach((list) => { const nfr = list.reduce((a, r) => a + r.pixels.length, 0); if (nfr === 1) images.push(grayImage(list[0])); else vols.push(buildVolume(list)); });
    const added = [...vols, ...images];
    for (const v of added) { try { await DB.put(v); } catch { I.persistent = false; } }
    if (added.length) { I.studies = I.studies.filter((x) => !x.demo).concat(added); select((vols.slice().sort((a, b) => b.nz - a.nz)[0] || added[0]).id); I.fr = 0; }
    I.busy = '';
    OS.render();
    const cines = images.filter((x) => x.kind === 'cine').length, stills = images.length - cines;
    const msg = added.length ? `Opened ${[vols.length ? `${vols.length} volume${vols.length > 1 ? 's' : ''}` : '', stills ? `${stills} image${stills > 1 ? 's' : ''}` : '', cines ? `${cines} loop${cines > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ')}${skipped ? `. Skipped ${skipped} file${skipped > 1 ? 's' : ''}` : ''}${skipped && why ? `: ${why.replace(/\.$/, '')}` : ''}.` : (why || 'No readable images found in those files.');
    OS.toast(msg);
    if (added.length && OS.logEvent) OS.logEvent('scan', `Scans opened: ${added.map((x) => x.modality).filter((m, k, a) => a.indexOf(m) === k).join(', ')}`, msg, { src: 'file', go: 'imaging' });
    return added;
  }
  OS.change('img-files', async (el) => { const files = [...(el.files || [])]; el.value = ''; if (files.length) await importFiles(files); });

  if (window.indexedDB) loadAll(); else { I.persistent = false; I.studies.push(phantom()); select('demo-phantom'); }
  OS.imaging = { parseDicom, buildVolume, phantom, tissue, state: I, importFiles, decodeFrames, ljpegDecode, rleDecode, niftiVolume, prep };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HUMAN FUNCTION: movement · mind · behaviour, measured and analysed ═══
   Real measurements: in-browser tests (reaction time, finger tapping, digit span, single-leg balance),
   daily check-ins (mood, energy, stress, focus, optional note), plus data already in the OS: posture from
   scans, training consistency, steps, sleep, habit and protocol adherence. Myo analyses the patterns.
   Safety: very low mood or crisis language shows the 988 Suicide & Crisis Lifeline. */
(function () {
  'use strict';
  const { esc, pill, icon, clamp, dayKey, addDays } = OS;
  const CRISIS = /suicid|kill myself|end (it|my life)|self[- ]?harm|hurt myself|don'?t want to (live|be here)/i;

  function ensure(s) {
    if (!s.fn) {
      s.fn = { checkins: [], tests: [], analysis: null, shareNotes: false };
      if (s.sample) {
        const k = (d) => dayKey(addDays(new Date(), d));
        [[4, 4, 2, 4], [3, 3, 3, 3], [4, 4, 2, 4], [5, 4, 2, 5], [3, 3, 4, 3], [4, 4, 3, 4]].forEach(([m, e, st, f], i) => s.fn.checkins.push({ d: k(i - 6), mood: m, energy: e, stress: st, focus: f, note: '' }));
        s.fn.tests.push({ t: 'rt', v: 274, d: k(-3) }, { t: 'tap', v: 58, d: k(-3) }, { t: 'span', v: 7, d: k(-2) }, { t: 'bal', v: 31, d: k(-2) });
        s.fn.sampleSeed = true;
      }
    }
    return s.fn;
  }
  const latest = (F, t) => [...F.tests].reverse().find((x) => x.t === t);
  const TESTS = {
    rt: { n: 'Reaction time', u: 'ms', score: (v) => clamp(100 - (v - 220) / 3.2, 10, 100), how: 'Tap the panel the instant it turns cyan. Five trials; Myo keeps the median.' },
    tap: { n: 'Finger tapping', u: 'taps / 10 s', score: (v) => clamp((v / 65) * 100, 10, 100), how: 'Tap the pad as fast as you can with one finger for 10 seconds.' },
    span: { n: 'Digit span', u: 'digits', score: (v) => clamp(((v - 3) / 6) * 100, 10, 100), how: 'Watch the digits, then type them back. Each round adds one.' },
    bal: { n: 'Single-leg balance', u: 's, eyes open', score: (v) => clamp((v / 45) * 100, 10, 100), how: 'Stand on one leg, hands on hips. Start the timer, stop it when your foot touches down. Stop at 60 s.' }
  };

  function summary(s, sc) {
    sc = sc || OS.scores(s); const F = ensure(s), k7 = [...Array(7)].map((_, i) => dayKey(addDays(new Date(), -i)));
    const ts = (t) => { const x = latest(F, t); return x ? TESTS[t].score(x.v) : null; };
    const avg = (xs) => { const v = xs.filter((x) => x != null && !isNaN(x)); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const scan = OS.Scan && OS.Scan.photos && [...OS.Scan.photos].reverse().find((x) => x.metrics);
    const posture = scan ? Math.round(scan.metrics.items.filter((x) => x.status === 'good').length / Math.max(1, scan.metrics.items.filter((x) => x.status !== 'info').length) * 100) : null;
    const trainDays = new Set(s.training.log.filter((l) => l.date >= dayKey(addDays(new Date(), -14))).map((l) => l.date)).size;
    const ci = F.checkins.slice(-7);
    const mind = ci.length ? Math.round(ci.reduce((a, c) => a + ((c.mood + c.energy + c.focus + (6 - c.stress)) / 4 - 1) / 4 * 100, 0) / ci.length) : null;
    const habitPct = s.life.habits.length ? Math.round(s.life.habits.reduce((a, h) => a + k7.filter((d) => h.log[d]).length, 0) / (s.life.habits.length * 7) * 100) : null;
    const protoDays = k7.filter((d) => Object.values(s.protocolDone[d] || {}).filter(Boolean).length >= 2).length;
    const sleepReg = s.vitals.sleepH == null ? null : clamp(100 - Math.abs(s.vitals.sleepH - 8) * 25, 0, 100);
    const dims = {
      movement: avg([posture, ts('bal'), ts('tap'), clamp(s.vitals.steps / 100, 0, 100), clamp(trainDays / 8 * 100, 0, 100)]),
      cognition: avg([ts('rt'), ts('span')]),
      mind, behaviour: avg([habitPct, Math.round(protoDays / 7 * 100), sleepReg]), recovery: sc.readiness
    };
    const overall = avg(Object.values(dims));
    return { overall, dims, posture, trainDays, habitPct, protoDays, steps: s.vitals.steps, tests: F.tests.length, latest: Object.fromEntries(Object.keys(TESTS).map((t) => [t, latest(F, t) ? latest(F, t).v : null])), checkins: ci.map((c) => ({ d: c.d, mood: c.mood, energy: c.energy, stress: c.stress, focus: c.focus })) };
  }
  const tone = (n) => (n == null ? 'muted' : n >= 85 ? 'peak' : n >= 70 ? 'good' : n >= 55 ? 'warn' : 'bad');

  /* ── test runners (module state survives re-render) ──────────────── */
  const R = { test: null, phase: 'idle', trials: [], t0: 0, timer: 0, taps: 0, seq: '', span: 4, miss: 0, best: 0, show: '' };
  const stopTimers = () => { clearTimeout(R.timer); clearInterval(R.iv); };
  function save(t, v) { OS.update((s) => { const F = ensure(s); F.tests.push({ t, v: Math.round(v), d: dayKey() }); F.tests = F.tests.slice(-120); }); OS.toast(`${TESTS[t].n}: ${Math.round(v)} ${TESTS[t].u}. Saved.`); }
  function panel() {
    if (!R.test) return `<div class="fn-pad idle"><p>Pick a test above.</p></div>`;
    const T = TESTS[R.test];
    if (R.test === 'rt') return `<button class="fn-pad ${R.phase}" data-act="fn-rt-hit" aria-live="polite">${R.phase === 'idle' ? `<b>Start</b><span>${esc(T.how)}</span>` : R.phase === 'wait' ? '<b>Wait for cyan…</b>' : R.phase === 'go' ? '<b>TAP!</b>' : R.phase === 'early' ? '<b>Too soon</b><span>Tap to try again</span>' : `<b>${R.trials[R.trials.length - 1]} ms</b><span>Trial ${R.trials.length} of 5 · tap for next</span>`}</button>`;
    if (R.test === 'tap') return `<button class="fn-pad ${R.phase}" data-act="fn-tap-hit">${R.phase === 'idle' ? `<b>Start</b><span>${esc(T.how)}</span>` : R.phase === 'run' ? `<b class="num">${R.taps}</b><span id="fn-tap-left">10.0 s</span>` : `<b class="num">${R.taps}</b><span>taps in 10 s · tap to retry</span>`}</button>`;
    if (R.test === 'span') return `<div class="fn-pad ${R.phase}">${R.phase === 'idle' ? `<b>Ready?</b><span>${esc(T.how)}</span><button class="btn sm" data-act="fn-span-go">Start</button>` : R.phase === 'show' ? `<b class="fn-digit num">${esc(R.show)}</b><span>${R.span} digits</span>` : R.phase === 'input' ? `<form data-submit="fn-span-ans" class="row"><input name="a" inputmode="numeric" autocomplete="off" aria-label="Type the digits" class="fn-in"><button class="btn sm">Check</button></form><span>Type the ${R.span} digits</span>` : `<b class="num">${R.best}</b><span>longest span · </span><button class="btn ghost sm" data-act="fn-span-go">Again</button>`}</div>`;
    if (R.test === 'bal') return `<button class="fn-pad ${R.phase}" data-act="fn-bal-hit">${R.phase === 'idle' ? `<b>Start timer</b><span>${esc(T.how)}</span>` : R.phase === 'run' ? '<b id="fn-bal-t" class="num">0.0 s</b><span>Tap when your foot touches down</span>' : `<b class="num">${R.last} s</b><span>tap to retry</span>`}</button>`;
    return '';
  }
  const repaint = () => { const el = document.getElementById('fn-panel'); if (el) el.innerHTML = panel(); };

  OS.register('function', {
    title: 'Function', icon: 'function',
    render(s, sc) {
      const F = ensure(s), S = summary(s, sc), last = F.checkins[F.checkins.length - 1];
      const crisis = last && (last.mood <= 1 || CRISIS.test(last.note || ''));
      const D = [['movement', 'Movement'], ['cognition', 'Cognition'], ['mind', 'Mood & mind'], ['behaviour', 'Behaviour'], ['recovery', 'Recovery']];
      const k14 = [...Array(14)].map((_, i) => dayKey(addDays(new Date(), i - 13)));
      const today = F.checkins.find((c) => c.d === dayKey()) || { mood: 3, energy: 3, stress: 3, focus: 3, note: '' };
      const sl = (k, l, lo, hi) => `<label class="field fn-sl"><span>${l} <em>${lo} → ${hi}</em></span><input type="range" min="1" max="5" step="1" name="${k}" value="${today[k]}" aria-label="${l}"></label>`;
      const spark = (vals) => { if (vals.length < 2) return ''; const w = 160, h = 34, mx = Math.max(...vals), mn = Math.min(...vals), r = mx - mn || 1; return `<svg viewBox="0 0 ${w} ${h}" class="fn-spark" aria-hidden="true"><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${vals.map((v, i) => `${(i / (vals.length - 1)) * w},${h - 4 - ((v - mn) / r) * (h - 8)}`).join(' ')}"/></svg>`; };
      const plan = F.analysis;
      return `${OS.ui.head('Movement · thoughts · behaviour', 'Human Function', 'How you move, think, feel and act, measured with real tests and your own data, then read by Myo.',
        `<div class="hstat"><span>Function score</span><b class="num">${S.overall ?? '—'}</b></div><div class="hstat"><span>Tests logged</span><b class="num">${S.tests}</b></div>`)}
      ${crisis ? `<div class="banner bad" role="alert"><strong>You don't have to carry this alone.</strong> If you're thinking about suicide or self-harm, call or text <b>988</b> (Suicide & Crisis Lifeline, US) now, or your local emergency number. Optimisation can wait.</div>` : ''}
      ${F.sampleSeed && s.sample ? '<div class="banner" role="note"><strong>Sample history.</strong> The sample member has a week of check-ins and tests so you can see the analysis. Take a test or check in to add your own.</div>' : ''}
      <div class="grid g-2-1">
        <section class="card"><div class="card-h"><h2>Function profile</h2><span class="muted small">0–100</span></div>
          <div class="lg-pils">${D.map(([k, l]) => `<div class="lg-pil"><div class="lg-pil-h"><span>${l}</span><b class="num">${S.dims[k] ?? '—'}</b></div><div class="lg-bar"><i class="t-${tone(S.dims[k])}" style="width:${S.dims[k] ?? 0}%"></i></div></div>`).join('')}</div></section>
        <section class="card"><div class="card-h"><h2>Today's check-in</h2><span class="muted small">${F.checkins.some((c) => c.d === dayKey()) ? 'Saved' : 'Not yet'}</span></div>
          <form data-submit="fn-checkin" class="fn-ci">${sl('mood', 'Mood', 'low', 'great')}${sl('energy', 'Energy', 'drained', 'charged')}${sl('stress', 'Stress', 'calm', 'overloaded')}${sl('focus', 'Focus', 'scattered', 'locked in')}
            <label class="field"><span>What's on your mind <em>optional, stays private</em></span><textarea name="note" rows="2" maxlength="500">${esc(today.note || '')}</textarea></label>
            <label class="ped-use"><input type="checkbox" name="share" ${F.shareNotes ? 'checked' : ''}> Let Myo read my notes when analysing</label>
            <button class="btn sm">Save check-in</button></form></section>
      </div>
      <section class="card"><div class="card-h"><h2>Function tests</h2><span class="muted small">Real measurements, about a minute each</span></div>
        <div class="fn-tests">${Object.entries(TESTS).map(([k, T]) => { const x = latest(F, k), hist = F.tests.filter((y) => y.t === k).slice(-8).map((y) => y.v); return `<button class="fn-t ${R.test === k ? 'on' : ''}" data-act="fn-pick" data-t="${k}"><b>${T.n}</b><span class="num">${x ? `${x.v} ${T.u}` : 'Not taken'}</span>${spark(hist)}</button>`; }).join('')}</div>
        <div id="fn-panel">${panel()}</div></section>
      <div class="grid g-3">
        <section class="card"><div class="card-h"><h2>Movement</h2></div><ul class="sees">
          <li><span>Posture (latest scan)</span><b class="num">${S.posture != null ? S.posture + '%' : '—'}</b></li><li><span>Steps today</span><b class="num">${OS.fmt(S.steps)}</b></li>
          <li><span>Training days, 14 d</span><b class="num">${S.trainDays}</b></li><li><span>Balance</span><b class="num">${S.latest.bal ?? '—'} s</b></li></ul>
          <a class="link small" href="#ar">Check live form in AR-Vision →</a></section>
        <section class="card"><div class="card-h"><h2>Thoughts and mind</h2></div><ul class="sees">
          <li><span>Reaction time</span><b class="num">${S.latest.rt ?? '—'} ms</b></li><li><span>Digit span</span><b class="num">${S.latest.span ?? '—'}</b></li>
          <li><span>Mood, 7 d avg</span><b class="num">${S.checkins.length ? (S.checkins.reduce((a, c) => a + c.mood, 0) / S.checkins.length).toFixed(1) : '—'}/5</b></li><li><span>Stress, 7 d avg</span><b class="num">${S.checkins.length ? (S.checkins.reduce((a, c) => a + c.stress, 0) / S.checkins.length).toFixed(1) : '—'}/5</b></li></ul>
          <div class="fn-heat">${k14.map((d) => { const c = F.checkins.find((x) => x.d === d); return `<i title="${d}${c ? ` · mood ${c.mood}/5` : ''}" class="${c ? 'm' + c.mood : ''}"></i>`; }).join('')}</div><p class="fine">Mood, last 14 days.</p></section>
        <section class="card"><div class="card-h"><h2>Behaviour</h2></div><ul class="sees">
          <li><span>Habits kept, 7 d</span><b class="num">${S.habitPct ?? '—'}%</b></li><li><span>Protocol days, 7 d</span><b class="num">${S.protoDays}/7</b></li>
          <li><span>Sleep</span><b class="num">${OS.dash(s.vitals.sleepH)} h</b></li><li><span>Readiness</span><b class="num">${OS.dash(sc.readiness)}</b></li></ul>
          <a class="link small" href="#life">Habits and schedule in Life →</a></section>
      </div>
      <section class="card myo-plan"><div class="card-h"><h2>Myo's function analysis</h2><span class="chip chip-ai">AI coach</span></div>
        ${plan ? `<div class="md">${OS.athlete ? OS.athlete.mdl(plan.text) : esc(plan.text)}</div><p class="fine">Written ${esc(new Date(plan.at).toLocaleString())}.</p>` : '<p class="muted small">Myo links how you move, think, feel and behave: which habits lift your mood, how sleep shifts reaction time, where movement quality drops, and the three changes that matter most this week.</p>'}
        <button class="btn" data-act="fn-myo" ${busy ? 'disabled' : ''}>${icon('coach', 15)} ${busy ? 'Myo is analysing…' : plan ? 'Re-analyse' : 'Analyse my function'}</button></section>
      <p class="fine">These are wellness measures, not diagnoses of neurological or mental-health conditions. Big unexplained changes in memory, coordination or mood belong with a clinician.</p>`;
    },
    mount() { return () => { stopTimers(); if (R.phase === 'wait' || R.phase === 'go' || R.phase === 'run' || R.phase === 'show') { R.phase = 'idle'; } }; }
  });

  /* ── actions ─────────────────────────────────────────────────────── */
  let busy = false;
  OS.act('fn-pick', (el) => { stopTimers(); R.test = el.dataset.t; R.phase = 'idle'; R.trials = []; R.taps = 0; document.querySelectorAll('.fn-t').forEach((b) => b.classList.toggle('on', b === el)); repaint(); });
  // reaction time
  OS.act('fn-rt-hit', () => {
    if (R.phase === 'wait') { stopTimers(); R.phase = 'early'; return repaint(); }
    if (R.phase === 'go') { R.trials.push(Math.round(performance.now() - R.t0)); if (R.trials.length >= 5) { const m = [...R.trials].sort((a, b) => a - b)[2]; save('rt', m); R.phase = 'idle'; R.trials = []; return; } R.phase = 'result'; return repaint(); }
    R.phase = 'wait'; repaint(); R.timer = setTimeout(() => { R.phase = 'go'; R.t0 = performance.now(); repaint(); }, 1200 + Math.random() * 2600);
  });
  // tapping
  OS.act('fn-tap-hit', () => {
    if (R.phase === 'run') { R.taps++; const b = document.querySelector('.fn-pad b'); if (b) b.textContent = R.taps; return; }
    R.phase = 'run'; R.taps = 0; R.t0 = performance.now(); repaint();
    R.iv = setInterval(() => { const left = 10 - (performance.now() - R.t0) / 1000, el = document.getElementById('fn-tap-left'); if (el) el.textContent = Math.max(0, left).toFixed(1) + ' s'; if (left <= 0) { stopTimers(); R.phase = 'done'; save('tap', R.taps); } }, 100);
  });
  // digit span
  function spanRound() {
    R.seq = [...Array(R.span)].map(() => (Math.random() * 10) | 0).join(''); R.phase = 'show'; let i = 0;
    const next = () => { if (i >= R.seq.length) { R.phase = 'input'; repaint(); const inp = document.querySelector('.fn-in'); if (inp) inp.focus(); return; } R.show = R.seq[i++]; repaint(); R.timer = setTimeout(() => { R.show = ''; repaint(); R.timer = setTimeout(next, 220); }, 800); };
    next();
  }
  OS.act('fn-span-go', () => { stopTimers(); R.span = 4; R.miss = 0; R.best = 0; spanRound(); });
  OS.act('fn-span-ans', (f) => {
    const a = (f.elements.a.value || '').replace(/\D/g, '');
    if (a === R.seq) { R.best = R.span; R.span++; R.miss = 0; spanRound(); }
    else if (++R.miss >= 2) { R.phase = 'done'; if (R.best) save('span', R.best); else repaint(); }
    else spanRound();
  });
  // balance
  OS.act('fn-bal-hit', () => {
    if (R.phase === 'run') { stopTimers(); R.last = Math.min(60, ((performance.now() - R.t0) / 1000)).toFixed(1); R.phase = 'done'; save('bal', +R.last); return; }
    R.phase = 'run'; R.t0 = performance.now(); repaint();
    R.iv = setInterval(() => { const s = (performance.now() - R.t0) / 1000, el = document.getElementById('fn-bal-t'); if (el) el.textContent = s.toFixed(1) + ' s'; if (s >= 60) { stopTimers(); R.last = '60.0'; R.phase = 'done'; save('bal', 60); } }, 100);
  });
  OS.act('fn-checkin', (f) => {
    const v = (n) => clamp(+f.elements[n].value || 3, 1, 5), note = (f.elements.note.value || '').trim().slice(0, 500);
    OS.update((s) => { const F = ensure(s); F.checkins = F.checkins.filter((c) => c.d !== dayKey()); F.checkins.push({ d: dayKey(), mood: v('mood'), energy: v('energy'), stress: v('stress'), focus: v('focus'), note }); F.checkins = F.checkins.slice(-120); F.shareNotes = f.elements.share.checked; });
    OS.toast(CRISIS.test(note) ? 'Saved. Please see the support line at the top of the page.' : 'Check-in saved');
  });
  OS.act('fn-myo', async () => {
    if (busy) return;
    const s = OS.state, sc = OS.scores(s), S = summary(s, sc), F = ensure(s);
    const weak = Object.entries(S.dims).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]);
    const fallback = () => [`## Function score ${S.overall}`, `Lowest: **${weak[0][0]} ${weak[0][1]}**, then ${weak[1][0]} ${weak[1][1]}.`, '### This week',
      ...(weak.slice(0, 2).map(([k]) => ({ movement: '- Movement: 10 min mobility daily and a balance test every 3 days', cognition: '- Cognition: protect 7.5 h sleep; retest reaction time after a rest day', mind: '- Mind: 10 min breathwork at 21:45 and a daily check-in', behaviour: '- Behaviour: stack one habit onto your morning light walk', recovery: '- Recovery: swap one hard session for Zone 2 until readiness is back over 70' }[k]))),
      '- Retest all four function tests next week to see the trend'].join('\n');
    const sample = OS.caps && OS.caps.sample;
    if (!sample) { OS.update((st) => { ensure(st).analysis = { text: fallback(), at: new Date().toISOString() }; }); return; }
    busy = true; OS.render();
    const data = { functionSummary: S, notes: F.shareNotes ? F.checkins.slice(-7).filter((c) => c.note).map((c) => ({ d: c.d, note: c.note })) : 'not shared', vitals: s.vitals, readiness: sc.readiness, habits: s.life.habits.map((h) => h.name), training: s.training.program, redFlags: sc.redFlags };
    const prompt = `You are Myo, the AI brain of the Myo app (built on Myokinetics OS). Analyse this member's human function: movement, cognition, mood and mind, behaviour and recovery. Find links between them in the data (e.g. sleep vs reaction time, habits vs mood, training days vs stress), name the weakest area, and give the three highest-impact changes for this week with measurable targets and a retest plan.
Rules: these are wellness measures; do not diagnose neurological or mental-health conditions. If any note or very low mood suggests crisis or self-harm, open with care and the 988 Suicide & Crisis Lifeline (US) or local emergency services. Markdown with "##"/"###" headings and "-" bullets, under 350 words.
Data (JSON): ${JSON.stringify(data)}`;
    let text;
    try { const r = await sample(prompt, { cache: false, modelTier: 'complex' }); text = (r.text || '').trim() || fallback(); }
    catch (e) { text = fallback() + (e && e.code === 'not_granted' ? '\n\nAI access was declined, so this is the offline analysis.' : ''); }
    busy = false;
    OS.update((st) => { ensure(st).analysis = { text, at: new Date().toISOString() }; });
  });

  OS.fn = { summary, TESTS };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — AUGMENT: the Ascend path from baseline human to augmented human ═══
   Tiers: Baseline → Peak Human (biology + training) → Exo-Augmented (wearables + Merakinetics machines)
   → Neural-Linked (non-invasive EEG today; implants only via trials) → Integrated (devices fitted by clinical teams).
   Reference cards for exoskeletons, brain-computer interfaces, brain-to-brain research, prosthetics and implants,
   each with its real-world stage and how Myo integrates it. Integration protocols say who owns each step.
   Boundaries: no surgical or implant-insertion steps, no DIY body modification, no elective amputation. */
(function () {
  'use strict';
  const { esc, pill, icon, clamp } = OS;

  const STAGE = { available: ['good', 'Available now'], cleared: ['good', 'FDA-cleared'], approved: ['good', 'FDA-approved'], trial: ['warn', 'Clinical trial'], research: ['muted', 'Research'], concept: ['muted', 'Concept'], no: ['bad', 'Not supported'] };
  const INTEG = { live: ['peak', 'In Myo'], sample: ['warn', 'Sample feed'], planned: ['muted', 'Planned'], partner: ['muted', 'Needs partner'], trialonly: ['muted', 'Trial access only'], no: ['bad', 'Never'] };
  const TECH = {
    exo: [
      { n: 'Merakinetics Exo-Sync', m: 'Merakinetics R&D', st: 'concept', ig: 'sample', w: 'Pairs a wearable exoskeleton with APS Machine and ISO Flow so assist or resistance follows your readiness and program. The simulator below runs on sample telemetry.' },
      { n: 'Consumer hip and knee exos', m: 'e.g. Hypershell, Dnsys', st: 'available', ig: 'planned', w: 'Battery hip or knee assist for hiking, walking and stairs. Myo would log assist level as training load.' },
      { n: 'ReWalk Personal', m: 'Lifeward', st: 'cleared', ig: 'partner', w: 'Powered lower-limb exoskeleton that lets some people with spinal cord injury stand and walk. FDA-cleared for personal use since 2014.' },
      { n: 'EksoNR', m: 'Ekso Bionics', st: 'cleared', ig: 'partner', w: 'Rehab exoskeleton used in clinics after stroke, spinal cord injury and brain injury.' },
      { n: 'ReStore soft exosuit', m: 'Lifeward (from Harvard Wyss research)', st: 'cleared', ig: 'partner', w: 'Soft ankle exosuit for stroke gait rehab, FDA-cleared in 2019.' },
      { n: 'Industrial lift-assist exos', m: 'e.g. German Bionic', st: 'available', ig: 'planned', w: 'Back and hip assist for lifting at work; cuts spinal load during repeated lifts.' },
      { n: 'Full-body powered exoskeletons', m: 'Military and industrial programs', st: 'research', ig: 'no', w: 'Strength-amplifying suits remain prototypes limited by power, weight and safety.' }
    ],
    bci: [
      { n: 'Consumer EEG headbands', m: 'e.g. Muse, Emotiv, OpenBCI, Neurable', st: 'available', ig: 'sample', w: 'Read brainwave bands from the scalp: focus, calm, meditation depth, sleep stages. No surgery. This is the BCI Myo can use today; the panel below is a sample feed.' },
      { n: 'Neuralink N1 (Telepathy)', m: 'Neuralink', st: 'trial', ig: 'trialonly', w: 'Implanted chip with thin electrode threads placed by a surgical robot. In the PRIME study since 2024, people with paralysis control computers by thought. Investigational; not available to healthy people.' },
      { n: 'Stentrode', m: 'Synchron', st: 'trial', ig: 'trialonly', w: 'Electrode array delivered through a blood vessel, no open brain surgery. Investigational, in early feasibility studies for paralysis.' },
      { n: 'Layer 7 cortical interface', m: 'Precision Neuroscience', st: 'cleared', ig: 'trialonly', w: 'Thin-film electrode array on the brain surface. FDA 510(k)-cleared in 2025 for temporary use of up to 30 days, mainly during neurosurgery.' },
      { n: 'Utah array (BrainGate research)', m: 'Blackrock Neurotech', st: 'research', ig: 'trialonly', w: 'Implanted research arrays used since 2004 to decode movement and speech in people with paralysis.' },
      { n: 'Non-invasive language decoding', m: 'University research (fMRI)', st: 'research', ig: 'no', w: 'fMRI decoders have reconstructed the gist of words a cooperating person hears or imagines. It needs an MRI scanner and hours of training per person.' }
    ],
    link: [
      { n: 'BrainNet', m: 'University of Washington, 2019', st: 'research', ig: 'no', w: 'Three people played a Tetris-like game sharing yes/no decisions brain-to-brain (EEG to magnetic stimulation), about 81% accurate.' },
      { n: 'Internet brain-to-brain words', m: 'Grau et al., 2014', st: 'research', ig: 'no', w: 'Simple words were coded as binary and sent between India and France via EEG and magnetic stimulation. Slow, a few bits per minute.' },
      { n: 'Brain-triggered movement', m: 'University of Washington, 2013', st: 'research', ig: 'no', w: "One person's EEG triggered another person's finger movement through magnetic stimulation." },
      { n: 'Myo Mind-Link', m: 'Merakinetics concept', st: 'concept', ig: 'planned', w: 'Consent-based sharing of EEG-derived states (focus, calm, fatigue) between training partners and a coach, never raw thoughts. Uses consumer EEG headbands.' },
      { n: 'Thought-to-thought telepathy', m: '—', st: 'research', ig: 'no', w: 'Nothing today transmits thoughts between people. Myo will not claim it until it exists and is proven safe.' }
    ],
    body: [
      { n: 'Myoelectric hands and arms', m: 'e.g. Psyonic Ability Hand, Open Bionics Hero Arm, Ottobock bebionic', st: 'available', ig: 'planned', w: 'Muscle signals in the residual limb drive the hand. Fitted by a prosthetist. Myo would run grip and EMG training on ISO Flow.' },
      { n: 'Microprocessor and powered legs', m: 'e.g. Össur Power Knee, Ottobock Genium', st: 'available', ig: 'planned', w: 'Knees and ankles that adapt to speed, stairs and slopes. Myo would track gait symmetry with AR-Vision.' },
      { n: 'Osseointegration (OPRA)', m: 'Integrum', st: 'approved', ig: 'partner', w: 'Titanium implant anchored in the femur so a prosthesis attaches directly to bone, no socket. FDA-approved in 2020 for above-knee amputation.' },
      { n: 'Targeted muscle reinnervation', m: 'Surgical technique', st: 'available', ig: 'partner', w: 'Nerves rerouted into spare muscles give a prosthesis more control signals and can reduce nerve pain.' },
      { n: 'Agonist–antagonist myoneural interface', m: 'MIT research', st: 'research', ig: 'no', w: 'Surgery that keeps muscle pairs working together; a 2024 study showed more natural walking with a bionic leg.' },
      { n: 'Cochlear implants', m: 'Several makers', st: 'approved', ig: 'no', w: 'Restore hearing by stimulating the auditory nerve. FDA-approved since the 1980s.' },
      { n: 'Implantable glucose sensor (Eversense 365)', m: 'Senseonics', st: 'cleared', ig: 'planned', w: 'One-year sensor under the skin of the upper arm, FDA-cleared in 2024. Myo would stream glucose into Biology.' },
      { n: 'NFC/RFID chip implants', m: 'Consumer biohacking', st: 'available', ig: 'planned', w: 'Glass or flex chips in the hand for door access and contact sharing. Not FDA-regulated; placed by body-modification professionals. Risks: infection, migration, MRI issues.' },
      { n: 'Magnet implants', m: 'Consumer biohacking', st: 'available', ig: 'no', w: 'Small fingertip magnets that let you sense magnetic fields. Coating failures and MRI incompatibility are real risks.' },
      { n: 'Elective amputation or limb replacement', m: '—', st: 'no', ig: 'no', w: "Replacing healthy limbs or organs with machines is not supported, and no clinical team offers it. Today's prosthetics do not outperform a healthy limb." }
    ]
  };
  const TABS = [['ascend', 'Ascend'], ['exo', 'Exoskeleton'], ['bci', 'Brain–computer interface'], ['link', 'Neuro-link'], ['body', 'Prosthetics & implants'], ['proto', 'Integration protocols']];
  const DEVICES = [['exo', 'Wearable exoskeleton'], ['eeg', 'EEG headband'], ['prosthesis_upper', 'Upper-limb prosthesis'], ['prosthesis_lower', 'Lower-limb prosthesis'], ['osseo', 'Osseointegrated implant'], ['cochlear', 'Cochlear implant'], ['pacemaker', 'Pacemaker or ICD'], ['cgm', 'Implanted glucose sensor'], ['nfc', 'NFC/RFID chip'], ['magnet', 'Magnet implant'], ['joint', 'Joint replacement or metal hardware'], ['neural', 'Neural implant (trial)']];
  const PATHS = {
    exo: { n: 'Wearable exoskeleton', data: ['Assist / resist level', 'Joint torque and angle', 'Steps, cadence, distance', 'Battery and fault codes'], steps: [
      ['Assess', 'Myo', 'Baseline strength, joint range, gait and readiness from Training, AR-Vision and wearables.'], ['Qualify', 'Maker / clinician', 'Fit and weight limits from the maker; medical exos need a clinical prescription.'],
      ['Fit', 'Maker / clinician', 'Sizing and strap fit by the provider. Myo is not involved.'], ['Pair', 'You + Myo', 'Consent, then pair over Bluetooth; the exo joins the device registry beside APS Machine and ISO Flow.'],
      ['Calibrate', 'Myo', 'Record unassisted baseline walks and lifts; set assist curves from them.'], ['Train', 'Myo', 'Assist for volume and recovery days, resist for strength days; taper assist so your own capacity keeps rising.'],
      ['Monitor', 'Myo + you', 'Skin pressure points, joint pain, fall events and device faults pause the program and alert you.']] },
    eeg: { n: 'Non-invasive EEG', data: ['Band power: delta, theta, alpha, beta, gamma', 'Focus and calm indices', 'Sleep staging', 'Signal quality'], steps: [
      ['Assess', 'Myo', 'Baseline focus, mood and reaction time on the Function page.'], ['Qualify', 'You', 'Consumer devices need no prescription. Avoid if you have a seizure disorder and flashing-light neurofeedback.'],
      ['Fit', 'You', 'Headband on clean, dry skin; check contact quality.'], ['Pair', 'You + Myo', 'Consent per data type; raw EEG stays on the device by default.'],
      ['Calibrate', 'Myo', 'Two minutes eyes-closed and eyes-open to set your personal bands.'], ['Train', 'Myo', 'Neurofeedback breathwork, pre-lift focus primers, sleep wind-down.'],
      ['Monitor', 'Myo', 'Trends feed readiness; Myo never infers diagnoses from EEG.']] },
    prosthesis: { n: 'Prosthesis', data: ['Grip and gait events', 'EMG signal strength', 'Socket or implant load', 'Daily wear time'], steps: [
      ['Assess', 'Myo', 'Residual-limb strength, hip and core capacity, balance and cardio baseline.'], ['Qualify', 'Clinical team', 'Surgeon, physiatrist and prosthetist decide device and surgery. Myo does not.'],
      ['Fit', 'Clinical team', 'Socket fitting, osseointegration surgery or TMR are clinical procedures with their own rehab rules.'], ['Pair', 'You + Myo', 'Connect the device app or sensor feed with consent.'],
      ['Calibrate', 'Prosthetist + Myo', 'EMG thresholds and gait parameters set by the prosthetist; Myo records them.'], ['Train', 'Myo', 'Progressive loading on Merakinetics machines inside the limits your clinical team sets.'],
      ['Monitor', 'Myo + clinical team', 'Skin breakdown, redness, drainage, fever or new pain stop training and go to your team the same day.']] },
    implant: { n: 'Implanted sensor or chip', data: ['Sensor readings (e.g. glucose)', 'Implant site checks', 'MRI safety status'], steps: [
      ['Assess', 'Myo', 'Why you want it, what data it adds, and MRI or sport conflicts.'], ['Qualify', 'Clinician', 'Medical implants (CGM, cochlear, cardiac) are prescribed. Consumer chips are your decision; choose a licensed professional.'],
      ['Place', 'Clinician / professional', 'Insertion is never done by Myo or by yourself.'], ['Pair', 'You + Myo', 'Connect the sensor app; list the implant here so Imaging flags MRI safety.'],
      ['Calibrate', 'Device', 'Follow the maker’s warm-up and calibration.'], ['Train', 'Myo', 'Use the data, e.g. glucose-guided fuelling around training.'],
      ['Monitor', 'Myo + you', 'Swelling, heat, discharge or fever at the site means care today.']] }
  };

  function ensure(s) { if (!s.augment) s.augment = { implants: {}, assist: 20, mode: 'assist', path: 'exo' }; return s.augment; }
  // Ascend tiers from real member data
  function tiers(s) {
    const sc = OS.scores(s), G = ensure(s), on = (k) => !!G.implants[k], n = sc.markers.length || 1;
    const L = OS.longevity ? OS.longevity.summary(s, sc) : null, F = OS.fn ? OS.fn.summary(s, sc) : null;
    const peak = (clamp(sc.mk / 90, 0, 1) + clamp(sc.peak / (n * 0.5), 0, 1) + (L ? clamp(L.pillars.cardio / 85, 0, 1) + clamp((L.pillars.muscle || 60) / 85, 0, 1) : 1.2)) / 4;
    const online = s.machines.filter((m) => m.status === 'online').length;
    const exo = clamp((on('exo') ? 0.5 : 0) + Math.min(3, online) / 3 * 0.3 + (OS.AR && OS.AR.reps ? 0.2 : 0.1), 0, 1);
    const neural = clamp((on('eeg') ? 0.6 : 0) + (F ? clamp(F.tests / 3, 0, 1) * 0.4 : 0), 0, 1);
    const integ = clamp(['prosthesis_upper', 'prosthesis_lower', 'osseo', 'cochlear', 'cgm', 'neural', 'nfc'].filter(on).length ? 1 : 0, 0, 1);
    const list = [
      { id: 0, name: 'Baseline', p: 1, d: 'Every member starts here: measured, scored, protocol running.' },
      { id: 1, name: 'Peak Human', p: peak, d: 'Biology and training at the top of human range: Myo Score 90, half your markers at peak, elite fitness for age, strong muscle.' },
      { id: 2, name: 'Exo-Augmented', p: exo, d: 'Machines in the loop: wearable exo plus Merakinetics machines and AR-Vision coaching your every rep.' },
      { id: 3, name: 'Neural-Linked', p: neural, d: 'Your brain state in the loop: EEG headband plus cognition tests. Implanted BCIs only through clinical trials.' },
      { id: 4, name: 'Integrated', p: integ, d: 'Devices inside the body, fitted by clinical teams or licensed professionals and paired with Myo. Never a goal for its own sake.' }
    ];
    let cur = list[0]; for (let i = 1; i < list.length; i++) { if (list[i].p >= 0.999 && cur.id === i - 1) cur = list[i]; }
    return { list, cur };
  }

  let tab = 'ascend';
  // integration preview: the real body, muscles, skeleton and nerves, the systems each tier works on
  const stage = () => (OS.Anatomy ? '<section class="a3d au-a3d" data-a3d="compact" data-systems="skin,muscular,skeletal,nervous" aria-label="Muscles, skeleton and nerves"></section>' : '');

  OS.register('augment', {
    title: 'Augment', icon: 'augment',
    render(s, sc) {
      const G = ensure(s), T = tiers(s), nDev = Object.values(G.implants).filter(Boolean).length;
      const card = (x) => `<article class="supp au-card"><div class="supp-h"><b>${esc(x.n)}</b>${pill(...STAGE[x.st])}</div><p class="muted small">${esc(x.m)}</p><p>${esc(x.w)}</p><div class="supp-tags"><span class="tag">Myo: ${INTEG[x.ig][1]}</span></div></article>`;
      const lowR = sc.readiness < 60;
      let body = '';
      if (tab === 'ascend') {
        body = `${stage(T)}<section class="au-ascend">${T.list.map((t) => `<div class="au-tier ${t.id <= T.cur.id ? 'done' : ''} ${t.id === T.cur.id + 1 ? 'next' : ''}"><div class="au-tn"><span>Tier ${t.id}</span><b>${esc(t.name)}</b></div><div class="lg-bar"><i class="t-${t.p >= 1 ? 'peak' : t.p > 0.6 ? 'good' : 'warn'}" style="width:${Math.round(t.p * 100)}%"></i></div><p class="small">${esc(t.d)}</p><span class="num au-pct">${Math.round(t.p * 100)}%</span></div>`).join('')}</section>
        <div class="grid g-2">
          <section class="card"><div class="card-h"><h2>My devices and implants</h2><span class="muted small">${nDev} listed</span></div>
            <div class="au-dev">${DEVICES.map(([k, l]) => `<label class="ped-use"><input type="checkbox" data-change="au-dev" data-k="${k}" ${G.implants[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div>
            <p class="fine">Imaging shows MRI safety warnings from this list; Myo reads it for training limits. Ticking a box connects nothing yet; device pairing arrives per the protocols tab.</p></section>
          <section class="card"><div class="card-h"><h2>Boundaries</h2></div><ul class="ath-list">
            <li>Myo integrates devices; it never gives surgical, implant-insertion or DIY body-modification steps.</li>
            <li>Implanted brain-computer interfaces (Neuralink, Synchron and others) are reached only through clinical trials, today for people with paralysis.</li>
            <li>Replacing healthy limbs or organs with machines is not supported.</li>
            <li>The fastest real upgrade is Tier 1: peak biology and training, which Myo runs every day.</li></ul>
            <button class="btn ghost sm" data-act="au-tab" data-t="proto">See integration protocols</button></section>
        </div>`;
      }
      if (tab === 'exo') body = `<section class="card"><div class="card-h"><h2>Exo-Sync simulator</h2><span class="chip">Sample telemetry</span></div>
          <div class="au-exo"><canvas id="au-exo-cv" aria-label="Hip torque: you and the exoskeleton"></canvas>
          <div class="au-exo-ctl"><div class="seg">${[['assist', 'Assist'], ['transparent', 'Transparent'], ['resist', 'Resist']].map(([k, l]) => `<button class="${G.mode === k ? 'on' : ''}" data-act="au-mode" data-v="${k}" ${k === 'resist' && lowR ? 'disabled title="Readiness below 60"' : ''}>${l}</button>`).join('')}</div>
            <label class="field"><span>Level <em id="au-lvl">${G.assist}%</em></span><input type="range" min="0" max="40" value="${G.assist}" id="au-assist" aria-label="Assist or resist level"></label>
            <ul class="sees" id="au-exo-kv"></ul>
            ${lowR ? `<p class="small" style="color:var(--warn)">Readiness is ${sc.readiness}: resist mode is locked today, assist only.</p>` : `<p class="fine">Readiness ${sc.readiness}: all modes open.</p>`}</div></div></section>
        <div class="supp-grid">${TECH.exo.map(card).join('')}</div>`;
      if (tab === 'bci') body = `<section class="card"><div class="card-h"><h2>Neural feed</h2><span class="chip">Sample feed · EEG headband</span></div>
          <div class="au-eeg"><canvas id="au-eeg-cv" aria-label="EEG band power, sample feed"></canvas><ul class="sees" id="au-eeg-kv"></ul></div>
          <p class="fine">This panel is simulated. To connect a real headset, decode simple intents and size future implants, open the <a href="#bci">BCI lab</a>.</p></section>
        <div class="supp-grid">${TECH.bci.map(card).join('')}</div>`;
      if (tab === 'link') body = `<div class="banner" role="note"><strong>Where "neuro-telepathy" really stands.</strong> Labs have sent yes/no signals between brains at a few bits per minute. No technology transmits thoughts. Myo Mind-Link would share consented brain <em>states</em> from headbands, not thoughts.</div><div class="supp-grid">${TECH.link.map(card).join('')}</div>`;
      if (tab === 'body') body = `<div class="supp-grid">${TECH.body.map(card).join('')}</div>`;
      if (tab === 'proto') {
        const P = PATHS[G.path];
        body = `<div class="seg au-paths">${Object.entries(PATHS).map(([k, v]) => `<button class="${G.path === k ? 'on' : ''}" data-act="au-path" data-v="${k}">${esc(v.n)}</button>`).join('')}</div>
        <div class="grid g-2-1"><section class="card"><div class="card-h"><h2>${esc(P.n)}: integration protocol</h2></div>
          <ol class="au-steps">${P.steps.map(([n, who, d], i) => `<li><span class="au-sn num">${i + 1}</span><div><b>${esc(n)}</b> <span class="tag ${/Myo/.test(who) ? 'tag-go' : ''}">${esc(who)}</span><p class="small">${esc(d)}</p></div></li>`).join('')}</ol></section>
          <section class="card"><div class="card-h"><h2>Data Myo ingests</h2></div><ul class="ath-list">${P.data.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
            <p class="fine">Every feed is opt-in per data type and can be revoked. Device data joins the same health graph as labs, wearables and machines.</p></section></div>`;
      }
      return `${OS.ui.head('Human augmentation · integration protocols', 'Ascend', 'The human operating system: from baseline to peak human, then machines, neural links and integrated devices, each step real, measured and safe.',
        `<div class="hstat"><span>Your tier</span><b>${T.cur.id} · ${esc(T.cur.name)}</b></div>`)}
      <div class="seg au-tabs">${TABS.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="au-tab" data-t="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
      ${body}`;
    },
    mount(root, s, sc) {
      const a3d = OS.Anatomy ? OS.Anatomy.mountAll(root) : null;
      const stopBody = () => { if (a3d) a3d(); };
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const exoCv = root.querySelector('#au-exo-cv'), eegCv = root.querySelector('#au-eeg-cv');
      if (!exoCv && !eegCv) return stopBody;
      const G = ensure(OS.state), dpr = Math.min(2, window.devicePixelRatio || 1);
      const rng = root.querySelector('#au-assist'), lvl = root.querySelector('#au-lvl');
      const onIn = () => { G.assist = +rng.value; lvl.textContent = G.assist + '%'; };
      if (rng) rng.addEventListener('input', onIn);
      const onCh = () => OS.update((st) => { ensure(st).assist = +rng.value; }, { render: false });
      if (rng) rng.addEventListener('change', onCh);
      let raf = 0, alive = true, last = 0, bands = [0.3, 0.35, 0.5, 0.4, 0.15];
      const css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue(n).trim();
      function fit(cv) { const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, w, h]; }
      function exo(t) {
        const [c, w, h] = fit(exoCv); c.clearRect(0, 0, w, h);
        const k = G.mode === 'transparent' ? 0 : (G.mode === 'resist' ? -1 : 1) * G.assist / 100;
        c.strokeStyle = col('--line'); c.lineWidth = 1; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
        const wave = (amp, color, lw) => { c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= w; x += 3) { const ph = (x / w) * Math.PI * 4 + t * 2.2, y = h / 2 - Math.sin(ph) * amp * (h * 0.38) * (0.9 + 0.1 * Math.sin(ph * 3)); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
        wave(1 - k * 0.8, col('--accent'), 2.5); wave(k, '#22d3ee', 2);
        c.fillStyle = col('--muted'); c.font = '11px ui-monospace, monospace'; c.fillText('YOUR HIP TORQUE', 8, 14); c.fillStyle = '#22d3ee'; c.fillText(G.mode === 'resist' ? 'EXO RESISTANCE' : 'EXO ASSIST', 8, 28);
        if (tick % 4 === 0) {
          const kv = root.querySelector('#au-exo-kv'); if (kv) kv.innerHTML = `<li><span>Mode</span><b>${G.mode}</b></li><li><span>Your share of the work</span><b class="num">${Math.round((1 - k * 0.8) * 100)}%</b></li><li><span>Est. metabolic cost</span><b class="num">${k > 0 ? '−' + Math.min(20, Math.round(k * 40)) : k < 0 ? '+' + Math.round(-k * 60) : '±0'}%</b></li>`;
        }
      }
      function eeg(t) {
        const [c, w, h] = fit(eegCv); c.clearRect(0, 0, w, h);
        const N = ['Delta', 'Theta', 'Alpha', 'Beta', 'Gamma'], base = [0.3, 0.35, 0.55 + Math.sin(t * 0.3) * 0.15, 0.42 + Math.sin(t * 0.21 + 1) * 0.15, 0.15];
        bands = bands.map((b, i) => b + (base[i] + (Math.random() - 0.5) * 0.12 - b) * 0.15);
        const bw = w / 5;
        bands.forEach((b, i) => { const bh = clamp(b, 0.02, 1) * (h - 26); const g = c.createLinearGradient(0, h - 20 - bh, 0, h - 20); g.addColorStop(0, '#67e8f9'); g.addColorStop(1, '#1d4ed8'); c.fillStyle = g; c.fillRect(i * bw + bw * 0.2, h - 20 - bh, bw * 0.6, bh); c.fillStyle = col('--muted'); c.font = '11px ui-monospace, monospace'; c.textAlign = 'center'; c.fillText(N[i], i * bw + bw / 2, h - 5); });
        c.textAlign = 'left';
        if (tick % 4 === 0) {
          const focus = Math.round(clamp(bands[3] / (bands[2] + bands[1]) * 100, 0, 100)), calm = Math.round(clamp(bands[2] / (bands[3] + bands[4] + 0.2) * 70, 0, 100));
          const kv = root.querySelector('#au-eeg-kv'); if (kv) kv.innerHTML = `<li><span>Focus</span><b class="num">${focus}</b></li><li><span>Calm</span><b class="num">${calm}</b></li><li><span>Signal</span><b>Sample</b></li>`;
        }
      }
      let tick = -1;
      const loop = (now) => { if (!alive) return; raf = requestAnimationFrame(loop); if (now - last < 50) return; last = now; tick++; const t = now / 1000; if (exoCv) exo(t); if (eegCv) eeg(t); if (reduce) { cancelAnimationFrame(raf); } };
      raf = requestAnimationFrame(loop);
      return () => { stopBody(); alive = false; cancelAnimationFrame(raf); if (rng) { rng.removeEventListener('input', onIn); rng.removeEventListener('change', onCh); } };
    }
  });

  OS.act('au-tab', (el) => { tab = el.dataset.t; OS.render(); });
  OS.act('au-path', (el) => OS.update((s) => { ensure(s).path = el.dataset.v; }, { keepSample: true }));
  OS.act('au-mode', (el) => OS.update((s) => { ensure(s).mode = el.dataset.v; }, { keepSample: true }));
  OS.change('au-dev', (el) => OS.update((s) => { ensure(s).implants[el.dataset.k] = el.checked; }));
  OS.augment = { tier: (s) => tiers(s).cur, tiers, PATHS };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — ANATOMY 3D: real human anatomy as an interactive hologram ═══
   Meshes: BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Japan (models/anatomy, built by
   tools/build.js): skin, skeleton, muscles, heart and vessels, brain and nerves, airways, digestive organs,
   kidneys and glands, about 520k triangles, loaded per system on demand.
   Two looks: Hologram (fresnel edges, additive light, scan band) and Clinical (medical-illustration colours, studio light).
   Drag to rotate, wheel or pinch to zoom, tap a structure to pop it out with the member's biomarkers for that organ.
   Any rendered element with data-a3d="full|compact" gets a viewer: OS.Anatomy.mountAll(root) → cleanup.
   Body page (route "body"): the full explorer with systems, organ list and the pop-out card.
   Find: every named structure in models/anatomy/meta.json (1,594 across the nine systems) is searchable by name;
   picking one loads its system, selects it and frames the camera on it. Isolate hides every other system so the
   structure stands alone, and the angle buttons swing the camera to front, back, left or right. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  const BASE = 'models/anatomy/';

  const SYS = [
    { id: 'skin', name: 'Skin', holo: '#5fb4ff', real: '#caa18c', a: 0.16 },
    { id: 'skeletal', name: 'Skeleton', holo: '#d9ecff', real: '#e8dcc5', a: 0.55 },
    { id: 'muscular', name: 'Muscles', holo: '#ff6b7a', real: '#a93f37', a: 0.42 },
    { id: 'cardiovascular', name: 'Heart and vessels', holo: '#ff4d5e', real: '#bf2f2f', a: 0.9 },
    { id: 'nervous', name: 'Brain and nerves', holo: '#ffd36b', real: '#eec45a', a: 0.7 },
    { id: 'respiratory', name: 'Airways', holo: '#6fd3ff', real: '#e7c9bd', a: 0.6 },
    { id: 'digestive', name: 'Digestive organs', holo: '#ffad66', real: '#c77b69', a: 0.55 },
    { id: 'urinary', name: 'Kidneys and bladder', holo: '#ffe08a', real: '#93352b', a: 0.7 },
    { id: 'endocrine', name: 'Glands', holo: '#c58bff', real: '#d9a24f', a: 0.85 }
  ];
  const SYS_BY = Object.fromEntries(SYS.map((x) => [x.id, x]));
  const PRESETS = {
    all: ['skin', 'skeletal', 'cardiovascular', 'nervous', 'respiratory', 'digestive', 'urinary', 'endocrine', 'muscular'],
    circulation: ['skin', 'cardiovascular'],
    skeleton: ['skin', 'skeletal'],
    organs: ['skin', 'respiratory', 'digestive', 'urinary', 'endocrine', 'cardiovascular'],
    nerves: ['skin', 'nervous'],
    muscles: ['skin', 'muscular', 'skeletal']
  };
  const PRESET_NAMES = [['all', 'All systems'], ['circulation', 'Circulation'], ['skeleton', 'Skeleton'], ['organs', 'Organs'], ['nerves', 'Nervous'], ['muscles', 'Muscles']];

  // organs that carry the member's data (markers are ids from the health record)
  const ORG = [
    { k: 'brain', sys: 'nervous', re: /brain|cerebr|cerebell|pons|medulla|midbrain|thalam|hippocamp|corpus callosum|gyrus|caudate nucleus|putamen|amygdala|insula|lobe|ventricle|aqueduct|colliculus|habenula|capsule|tuber/i, name: 'Brain', markers: ['b12', 'o3'], about: 'Focus, mood and sleep quality start here. Myo follows it through B12, omega-3 and your Function tests.' },
    { k: 'eyes', sys: 'nervous', re: /iris|sclera|choroid|vitreous|cornea|lens|chamber|rectus|oblique|palpebrae/i, name: 'Eyes', markers: [], about: 'Eyes and the six muscles that aim each one.' },
    { k: 'nerves', sys: 'nervous', re: /./, name: 'Nerves and spinal cord', markers: ['b12'], about: 'The wiring between brain and body. B12 keeps nerve insulation healthy.' },
    { k: 'heart', sys: 'cardiovascular', re: /heart|atrium|atrial|ventricle|ventricular|papillary|valve|cusp|myocard|chordae|trabecul|septum/i, name: 'Heart', markers: ['apob', 'ldl', 'hdl', 'tg', 'lpa'], vitals: true, about: 'Your engine. Lipids show what is building up in the arteries; resting heart rate and HRV show how well it recovers.' },
    { k: 'vessels', sys: 'cardiovascular', re: /./, name: 'Blood vessels', markers: ['crp', 'hcy', 'hgb', 'ferr', 'o3'], about: 'About 100,000 km of arteries and veins. Inflammation and homocysteine show how the lining is doing.' },
    { k: 'lungs', sys: 'respiratory', re: /./, name: 'Lungs and airways', markers: [], lungs: true, about: 'The bronchial tree that carries air to 480 million alveoli. VO2max is the best measure of what it delivers.' },
    { k: 'liver', sys: 'digestive', re: /liver|hepat|biliary|bile|cystic|gallbladder/i, name: 'Liver', markers: ['alt'], about: 'Detox, fat and sugar processing. ALT is the first sign of strain.' },
    { k: 'pancreas', sys: 'digestive', re: /pancrea/i, name: 'Pancreas', markers: ['a1c', 'glu', 'ins'], about: 'Makes insulin. HbA1c, fasting glucose and insulin show how well it keeps blood sugar steady.' },
    { k: 'gut', sys: 'digestive', re: /./, name: 'Gut', markers: ['ferr', 'b12', 'mg'], about: 'Where nutrients get in. Ferritin, B12 and magnesium show what is being absorbed.' },
    { k: 'kidneys', sys: 'urinary', re: /kidney|renal|ureter/i, name: 'Kidneys', markers: ['egfr'], about: 'Filter about 180 litres of blood a day. eGFR is their filtration rate.' },
    { k: 'bladder', sys: 'urinary', re: /./, name: 'Bladder', markers: [], about: 'Stores urine. Hydration habits show up here first.' },
    { k: 'adrenals', sys: 'endocrine', re: /adrenal|suprarenal/i, name: 'Adrenal glands', markers: ['cort'], about: 'Stress hormones. Morning cortisol shows how your stress system is set.' },
    { k: 'pituitary', sys: 'endocrine', re: /pituitary|hypophysis/i, name: 'Pituitary', markers: ['tsh', 'ft3', 'tt', 'ft'], about: 'The master gland that sets thyroid and sex-hormone output.' },
    { k: 'glands', sys: 'endocrine', re: /./, name: 'Glands', markers: [], about: 'Pineal and thymus: sleep timing and immune training.' },
    { k: 'bones', sys: 'skeletal', re: /./, name: 'Skeleton', markers: ['vitd'], about: '206 bones. Vitamin D and loaded training keep them dense; a DEXA scan in Imaging measures it.' },
    { k: 'muscles', sys: 'muscular', re: /./, name: 'Muscles', markers: ['ck', 'mg'], about: 'Creatine kinase shows muscle damage from training; magnesium supports contraction and recovery.' },
    { k: 'skin', sys: 'skin', re: /./, name: 'Skin', markers: ['vitd'], about: 'Your largest organ and where vitamin D is made in sunlight.' }
  ];
  const organOf = (sys, name) => ORG.find((o) => o.sys === sys && o.re.test(name));
  const ORG_BY = Object.fromEntries(ORG.map((o) => [o.k, o]));
  // training muscle groups → BodyParts3D muscle names (for the "muscles worked" glow)
  const MUSCLE_RE = { delts: /deltoid/i, chest: /pectoralis major/i, biceps: /biceps brachii|brachialis$/i, triceps: /triceps/i,
    forearms: /brachioradialis|pronator|supinator|palmaris|(flexor|extensor) (carpi|digitorum superficialis|digitorum profundus|pollicis|indicis)|extensor digitorum$|digiti minimi of (left|right) hand/i,
    core: /rectus abdominis|transversus abdominis|linea alba|psoas/i, obliques: /external oblique|internal oblique/i, quads: /rectus femoris|vastus/i,
    adductors: /adductor (brevis|longus|magnus|minimus)|gracilis|pectineus/i, calves: /gastrocnemius|soleus/i,
    rotator: /supraspinatus|infraspinatus|teres minor|subscapularis/i, glutes: /gluteus|tensor fasciae latae|piriformis/i,
    hamstrings: /biceps femoris|semitendinosus|semimembranosus/i, back: /psoas|iliacus|quadratus lumborum|levatores costarum|erector|multifidus/i,
    neck: /sternocleidomastoid|scalen|splenius|levator scapulae/i, tibialis: /tibialis|fibularis|extensor digitorum longus|extensor hallucis longus/i,
    upperback: /rhomboid|trapezius|teres major/i, lats: /latissimus/i };
  const HOTSPOTS = ['brain', 'heart', 'lungs', 'liver', 'pancreas', 'kidneys', 'adrenals', 'pituitary'];

  // colours per structure (clinical look and hologram look)
  function partColor(sys, n, look) {
    const H = look === 'holo';
    if (sys === 'cardiovascular') { if (/vein|vena|venous|sinus/i.test(n)) return H ? '#6f8dff' : '#3a5cae'; if (/heart|atri|ventric|valve|papillary|myocard|cusp|chordae|septum/i.test(n)) return H ? '#ff5a6e' : '#a62a28'; return H ? '#ff4d5e' : '#c4302e'; }
    if (sys === 'nervous') { if (/iris/i.test(n)) return H ? '#9fd4ff' : '#4d6f8f'; if (/sclera|cornea|lens|vitreous|chamber|choroid/i.test(n)) return H ? '#cfeaff' : '#efefef'; if (/rectus|oblique|palpebrae/i.test(n)) return H ? '#ff8a96' : '#a8473f'; if (ORG_BY.brain.re.test(n)) return H ? '#ffd9a6' : '#e3b7aa'; return H ? '#ffd36b' : '#efc65a'; }
    if (sys === 'digestive') { if (/liver|hepat/i.test(n)) return H ? '#ff9a5a' : '#86321f'; if (/biliary|bile|cystic|gall/i.test(n)) return H ? '#9bffb0' : '#4f7d3a'; if (/pancrea/i.test(n)) return H ? '#ffd08a' : '#e1ae78'; if (/tooth|teeth/i.test(n)) return H ? '#f2f7ff' : '#f2ede0'; if (/tongue/i.test(n)) return H ? '#ff8a8a' : '#c26a6a'; return H ? '#ffad66' : '#cf8f80'; }
    if (sys === 'urinary') { if (/kidney|renal/i.test(n)) return H ? '#ffcf6a' : '#8f342a'; return H ? '#ffe08a' : '#d6a48f'; }
    if (sys === 'respiratory') { if (/diaphragm/i.test(n)) return H ? '#ff8a96' : '#ad4a40'; return H ? '#6fd3ff' : '#e7c9bd'; }
    return H ? SYS_BY[sys].holo : SYS_BY[sys].real;
  }
  const rgb = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const lin = (c) => c.map((x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); // lit materials expect linear colour
  const title = (n) => n.charAt(0).toUpperCase() + n.slice(1);

  /* ── data: three.js, meta and system packs, cached across views ── */
  const C = { T: null, meta: null, geo: {}, loading: {} };

  /* Non-binary body: BodyParts3D comes from one male donor. Every hologram in Myo is built gender-neutral, so
     sex-specific structures are left out (testicular vessels), the urethra is cut back to a short stub at the
     bladder, and the skin's groin is reshaped into a smooth neutral form at load time. Units are metres,
     y up (feet about -0.08, crown 1.64), +z to the front. */
  const SEX_SPECIFIC = /testicular|spermatic|penis|penile|scrot|prostat|seminal|epididym|ovar|uter|vagin|mammary/i;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function neutralSkin(pos, a, n) {
    const YC = 0.70, YP = 0.80, XW = 0.055, XI = 0.035;
    for (let i = a; i < a + n; i++) {
      const o = i * 3, x = pos[o], ax = Math.abs(x); let y = pos[o + 1], z = pos[o + 2];
      // front of the groin: anything in front of a smooth mound (pubis down to the crotch) goes back onto it
      if (y > YC - 0.03 && y < YP + 0.01 && ax < XW + 0.02 && z > 0.10) {
        const t = Math.min(1, Math.max(0, (y - (YC - 0.03)) / (YP - (YC - 0.03))));
        const zf = 0.105 + 0.069 * Math.sin(t * Math.PI / 2) - 0.25 * ax * ax;
        if (z > zf) z -= ss(XW + 0.02, XW - 0.01, ax) * (z - zf) * 0.96;
      }
      // between the thighs: tissue hanging below the crotch is lifted up to the crotch arch
      if (y < YC && y > 0.45 && ax < XI + 0.015 && z > 0.02 && z < 0.13) {
        const w = ss(XI + 0.015, XI - 0.01, ax) * ss(0.45, 0.52, y), ya = YC - 0.01 - 12 * ax * ax;
        y += w * (Math.max(y, ya) - y);
      }
      pos[o + 1] = y; pos[o + 2] = z;
    }
  }
  function neutralUrethra(pos, a, n) { for (let i = a; i < a + n; i++) { const o = i * 3; pos[o + 1] = Math.max(pos[o + 1], 0.772); pos[o + 2] = Math.min(pos[o + 2], 0.118); } }
  async function three() { if (!C.T) C.T = await import(THREE_URL); return C.T; }
  // can this browser draw 3D at all? Checked before three.js is downloaded; the probe context is released at once
  function webglOK() {
    try { const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'); if (!gl) return false; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch { return false; }
  }
  const glError = (e) => !e || e.code === 'no-webgl' || /webgl/i.test(e.message || '');
  // what to tell the member when a 3D view can't start (shared with the Digital twin): [headline, what to do]
  function failText(e, compact) {
    if (glError(e)) return compact
      ? ["3D is off in this browser.", "Reload the page, or turn on hardware acceleration in your browser's settings."]
      : ["3D isn't available in this browser right now.", "Reload the page. If the body still doesn't appear, turn on hardware acceleration (sometimes called graphics acceleration) in your browser's settings, or open Myo in another browser. Everything else in Myo works without 3D."];
    return ["The 3D body couldn't load.", 'Check your connection and try again.'];
  }
  // what to search in Find: the organs by their everyday names, plus every named structure in meta.json.
  // Everyday words people actually type ("heart", "gut") are organs here, not part names, so they come first.
  const ORG_WORDS = { brain: 'brain mind', eyes: 'eye eyes sight vision', nerves: 'nerve nerves spinal cord', heart: 'heart cardiac', vessels: 'blood vessels arteries veins circulation',
    lungs: 'lungs airways breathing respiratory', liver: 'liver hepatic', pancreas: 'pancreas insulin', gut: 'gut bowel intestine stomach digestion', kidneys: 'kidneys renal',
    bladder: 'bladder urine', adrenals: 'adrenal glands stress', pituitary: 'pituitary master gland', glands: 'glands pineal thymus', bones: 'bones skeleton', muscles: 'muscles muscle', skin: 'skin' };
  let INDEX = null;
  async function index() {
    if (INDEX) return INDEX;
    const M = await meta(), out = [];
    ORG.forEach((o) => { if (M.systems[o.sys]) out.push({ q: (o.name + ' ' + (ORG_WORDS[o.k] || '')).toLowerCase(), n: o.name, sys: o.sys, organ: o.k }); });
    Object.entries(M.systems).forEach(([sys, sm]) => (sm.parts || []).forEach((p) => {
      if (SEX_SPECIFIC.test(p.n) || p.n === 'Skin') return;
      out.push({ q: p.n.toLowerCase(), n: p.n, sys, id: p.id });
    }));
    return (INDEX = out);
  }
  // matches: whole-word starts first, then anything containing the words
  function search(list, term) {
    const q = term.trim().toLowerCase(); if (q.length < 2) return [];
    const words = q.split(/\s+/), hit = list.filter((x) => words.every((w) => x.q.includes(w)));
    const score = (x) => (x.organ ? 0 : x.q.startsWith(q) ? 1 : new RegExp('\\b' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(x.q) ? 2 : 3);
    return hit.sort((a, b) => score(a) - score(b) || a.n.length - b.n.length || a.n.localeCompare(b.n)).slice(0, 12);
  }

  async function meta() { if (!C.meta) { const r = await fetch(BASE + 'meta.json'); if (!r.ok) throw new Error('Anatomy data is missing (' + r.status + ').'); C.meta = await r.json(); } return C.meta; }
  function loadSystem(id) {
    if (C.geo[id]) return Promise.resolve(C.geo[id]);
    if (!C.loading[id]) C.loading[id] = (async () => {
      const T = await three(), M = await meta(), sm = M.systems[id];
      if (!sm) throw new Error('No ' + id + ' pack');
      const r = await fetch(BASE + id + '.b64.txt'); if (!r.ok) throw new Error('Could not load ' + id + ' (' + r.status + ').');
      const raw = atob((await r.text()).trim()), u8 = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
      const buf = u8.buffer, lo = M.box.lo, sp = M.box.span;
      const parts = sm.parts.filter((p) => !SEX_SPECIFIC.test(p.n));
      let nv = 0, ni = 0; parts.forEach((p) => { nv += p.v[1]; ni += p.i[1]; });
      const pos = new Float32Array(nv * 3), cr = new Float32Array(nv * 3), ch = new Float32Array(nv * 3), idx = new Uint32Array(ni), ranges = [];
      let vb = 0, ib = 0;
      parts.forEach((p) => {
        const q = new Uint16Array(buf, p.v[0], p.v[1] * 3), ix = new Uint16Array(buf, p.i[0], p.i[1]);
        const a = lin(rgb(partColor(id, p.n, 'real'))), b = rgb(partColor(id, p.n, 'holo'));
        for (let i = 0; i < p.v[1]; i++) for (let k = 0; k < 3; k++) { const o = (vb + i) * 3 + k; pos[o] = lo[k] + (q[i * 3 + k] / 65535) * sp[k]; cr[o] = a[k]; ch[o] = b[k]; }
        if (p.n === 'Skin') neutralSkin(pos, vb, p.v[1]);
        else if (p.n === 'Urethra') neutralUrethra(pos, vb, p.v[1]);
        for (let i = 0; i < p.i[1]; i++) idx[ib + i] = ix[i] + vb;
        const org = organOf(id, p.n);
        ranges.push({ t0: ib / 3, tn: p.i[1] / 3, name: p.n, id: p.id, org: org ? org.k : null });
        vb += p.v[1]; ib += p.i[1];
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('color', new T.BufferAttribute(cr, 3));
      g.setAttribute('cHolo', new T.BufferAttribute(ch, 3));
      g.setIndex(new T.BufferAttribute(idx, 1));
      g.computeVertexNormals(); g.computeBoundingSphere();
      // organ centroids for hotspots
      const cent = {};
      ranges.forEach((rg) => { if (!rg.org) return; const c = cent[rg.org] || (cent[rg.org] = [0, 0, 0, 0]); for (let t = rg.t0; t < rg.t0 + rg.tn; t += 3) { const v = idx[t * 3] * 3; c[0] += pos[v]; c[1] += pos[v + 1]; c[2] += pos[v + 2]; c[3]++; } });
      Object.values(cent).forEach((c) => { c[0] /= c[3]; c[1] /= c[3]; c[2] /= c[3]; });
      return (C.geo[id] = { g, ranges, idx, pos, cent });
    })();
    return C.loading[id];
  }

  /* ── shaders ── */
  const HOLO_V = `attribute vec3 cHolo; varying vec3 vN, vV, vC, vW;
    void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(normalMatrix*normal); vec4 mv=viewMatrix*w; vV=normalize(-mv.xyz); vC=cHolo; gl_Position=projectionMatrix*mv; }`;
  const HOLO_F = `uniform float uA, uTime, uDim, uHi; uniform vec3 uTint; varying vec3 vN, vV, vC, vW;
    void main(){ float f=1.-abs(dot(normalize(vN),normalize(vV))); float fr=pow(f,2.);
      float band=exp(-pow((vW.y-(fract(uTime*.07)*1.9-.12))*16.,2.));
      float lines=.88+.12*sin(vW.y*900.);
      vec3 c=mix(vC,uTint,uHi)*(.3+1.3*fr)*lines+vC*band*.55;
      float a=uA*uDim*(.16+.84*fr)+band*.08*uA*uDim;
      gl_FragColor=vec4(c,a); }`;

  /* ── viewer ── */
  function viewer(box, opts = {}) {
    const full = opts.mode === 'full';
    const st = { look: opts.look || 'holo', systems: (opts.systems || PRESETS.circulation).slice(), sel: null, alive: true, yaw: 0.35, pitch: 0.06, dist: 3.9, tgt: [0, 0.82, 0], goal: null, raf: 0, auto: true, last: 0 };
    const START = { torso: { yaw: 0.2, pitch: 0.05, dist: 2.1, tgt: [0, 1.08, 0] }, legs: { yaw: 0.35, pitch: 0.02, dist: 2.3, tgt: [0, 0.48, 0] }, head: { yaw: 0.35, pitch: 0.04, dist: 1.1, tgt: [0, 1.45, 0] }, life: { yaw: 0.35, pitch: 0.14, dist: 5.4, tgt: [0, 0.92, 0] } };
    // the life view is wider than the body: on narrow screens start far enough out to see the whole log ring
    if (opts.view === 'life' && box.clientWidth && box.clientHeight) START.life.dist = Math.max(5.4, Math.min(8, 0.95 / (Math.tan(14 * Math.PI / 180) * (box.clientWidth / box.clientHeight))));
    if (START[opts.view]) Object.assign(st, JSON.parse(JSON.stringify(START[opts.view])));
    let T, renderer, scene, cam, group, meshes = {}, ring, hi = null, glow = null, clock0 = performance.now(), ro = null;
    const findId = 'a3d-find-' + Math.random().toString(36).slice(2, 8);
    const ANGLES = [['front', 'Front'], ['left', 'Left'], ['right', 'Right'], ['back', 'Back']];
    let isolate = false;
    box.innerHTML = `<canvas class="a3d-cv" aria-label="3D model of the human body. Drag to rotate, scroll to zoom, tap a structure to inspect it."></canvas>
      <svg class="a3d-lines" aria-hidden="true"></svg><div class="a3d-spots"></div>
      <div class="a3d-load" role="status"><span class="a3d-spin"></span><span class="a3d-load-t">Loading anatomy</span></div>
      <div class="a3d-card" hidden></div>
      ${full ? `<div class="a3d-find"><label class="sr" for="${findId}">Find a structure</label>
        <input id="${findId}" class="a3d-find-in" type="search" autocomplete="off" spellcheck="false" placeholder="Find a structure, e.g. heart, aorta, femur">
        <ul class="a3d-find-list" role="listbox" hidden></ul></div>` : ''}
      <div class="a3d-bar">
        <div class="a3d-presets" role="group" aria-label="Body systems">${PRESET_NAMES.slice(0, full ? 6 : 5).map(([k, l]) => `<button type="button" data-p="${k}">${l}</button>`).join('')}</div>
        <div class="a3d-tools">${full ? `<div class="a3d-angles" role="group" aria-label="Camera angle">${ANGLES.map(([k, l]) => `<button type="button" data-ang="${k}" title="${l} view">${l}</button>`).join('')}</div>` : ''}
          <div class="a3d-look" role="group" aria-label="Look"><button type="button" data-look="holo">Hologram</button><button type="button" data-look="real">Clinical</button></div>
          <button type="button" class="a3d-ic" data-view="reset" title="Reset view" aria-label="Reset view"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button></div>
      </div>
      <p class="a3d-credit">Anatomy: BodyParts3D, © DBCLS, CC BY-SA 2.1 JP</p>`;
    let cv = box.querySelector('.a3d-cv'), loadT = box.querySelector('.a3d-load-t');
    const lines = box.querySelector('.a3d-lines'), spots = box.querySelector('.a3d-spots'), card = box.querySelector('.a3d-card'), load = box.querySelector('.a3d-load');
    const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const calm = () => document.documentElement.getAttribute('data-fx') === 'calm' || reduce;
    const syncBar = () => {
      box.querySelectorAll('[data-look]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === st.look)));
      const cur = Object.keys(PRESETS).find((k) => PRESETS[k].length === st.systems.length && PRESETS[k].every((x) => st.systems.includes(x)));
      box.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === cur)));
      box.dataset.look = st.look;
      if (opts.onSystems) opts.onSystems(st.systems.slice());
    };
    syncBar();

    function holoMat(sys) {
      return new T.ShaderMaterial({ vertexShader: HOLO_V, fragmentShader: HOLO_F, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
        uniforms: { uA: { value: SYS_BY[sys].a }, uTime: { value: 0 }, uDim: { value: 1 }, uHi: { value: 0 }, uTint: { value: new T.Color('#ffffff') } } });
    }
    function realMat(sys) {
      const skin = sys === 'skin';
      return new T.MeshStandardMaterial({ vertexColors: true, roughness: sys === 'skeletal' ? 0.75 : 0.5, metalness: 0.02, transparent: true, opacity: skin ? 0.2 : 1, depthWrite: !skin, side: skin ? T.FrontSide : T.DoubleSide });
    }
    function applyLook() {
      Object.entries(meshes).forEach(([sys, m]) => { if (m.material) m.material.dispose(); m.material = st.look === 'holo' ? holoMat(sys) : realMat(sys); m.renderOrder = sys === 'skin' ? 10 : 0; });
      if (ring) ring.visible = st.look === 'holo';
      if (hi) makeHighlight(hi.org, hi.ids);
      makeGlow();
      dim();
    }
    // light up the muscle groups a session works (opts.hi: training group keys)
    function makeGlow() {
      if (glow) { group.remove(glow); glow.geometry.dispose(); glow.material.dispose(); glow = null; }
      if (!opts.hi || !C.geo.muscular || !meshes.muscular) return;
      const res = opts.hi.map((k) => MUSCLE_RE[k]).filter(Boolean), G = C.geo.muscular;
      const list = G.ranges.filter((r) => res.some((re) => re.test(r.name)));
      if (!list.length) return;
      let n = 0; list.forEach((x) => { n += x.tn; });
      const ix = new Uint32Array(n * 3); let o = 0;
      list.forEach((x) => { ix.set(G.idx.subarray(x.t0 * 3, (x.t0 + x.tn) * 3), o); o += x.tn * 3; });
      const g = new T.BufferGeometry();
      ['position', 'normal', 'color', 'cHolo'].forEach((a) => g.setAttribute(a, G.g.getAttribute(a)));
      g.setIndex(new T.BufferAttribute(ix, 1));
      let mat;
      if (st.look === 'holo') { mat = holoMat('muscular'); mat.uniforms.uA.value = 1; mat.uniforms.uHi.value = 0.85; mat.uniforms.uTint.value = new T.Color('#ff9a3d'); }
      else mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, emissive: new T.Color('#ff6a1a'), emissiveIntensity: 0.5, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      glow = new T.Mesh(g, mat); glow.renderOrder = 15; glow.visible = st.systems.includes('muscular'); group.add(glow);
    }
    function dim() {
      const d = st.sel ? (isolate ? 0 : 0.28) : 1;
      Object.values(meshes).forEach((m) => { if (st.look === 'holo') m.material.uniforms.uDim.value = d; else { const skin = m.userData.sys === 'skin'; m.material.opacity = skin ? 0.2 * d : d < 1 ? 0.3 : 1; m.material.depthWrite = !skin && d === 1; } });
    }
    async function ensure(sys) {
      if (meshes[sys]) { meshes[sys].visible = st.systems.includes(sys); return; }
      const G = await loadSystem(sys); if (!st.alive) return;
      const m = new T.Mesh(G.g, st.look === 'holo' ? holoMat(sys) : realMat(sys));
      m.userData.sys = sys; m.renderOrder = sys === 'skin' ? 10 : 0; m.visible = st.systems.includes(sys);
      meshes[sys] = m; group.add(m); dim();
    }
    async function setSystems(list) {
      st.systems = list.slice(); syncBar();
      Object.entries(meshes).forEach(([k, m]) => { m.visible = st.systems.includes(k); });
      if (st.sel && !st.systems.includes(st.sel.sys)) clear();
      const need = st.systems.filter((k) => !meshes[k]);
      if (need.length) { load.hidden = false; for (const k of need) { loadT.textContent = 'Loading ' + SYS_BY[k].name.toLowerCase(); try { await ensure(k); } catch (e) { loadT.textContent = e.message; return; } } load.hidden = true; }
      if (opts.hi && T && (!glow || need.includes('muscular'))) makeGlow();
      if (glow) glow.visible = st.systems.includes('muscular');
      placeSpots();
    }

    /* camera: custom orbit (yaw, pitch, distance) around a target, damped */
    const ANG_YAW = { front: 0, right: Math.PI / 2, back: Math.PI, left: -Math.PI / 2, three: 0.35 };
    const VIEWS = { reset: { yaw: 0.35, pitch: 0.06, dist: 3.9, tgt: [0, 0.82, 0] }, head: { yaw: 0.25, pitch: 0.05, dist: 1.05, tgt: [0, 1.5, 0] }, torso: { yaw: 0.3, pitch: 0.04, dist: 1.9, tgt: [0, 1.12, 0] } };
    if (opts.view === 'life') VIEWS.reset = START.life;
    function goView(v) { st.goal = JSON.parse(JSON.stringify(v)); }
    function placeCam() {
      const cy = Math.cos(st.pitch), x = Math.sin(st.yaw) * cy * st.dist, z = Math.cos(st.yaw) * cy * st.dist, y = Math.sin(st.pitch) * st.dist;
      cam.position.set(st.tgt[0] + x, st.tgt[1] + y, st.tgt[2] + z); cam.lookAt(st.tgt[0], st.tgt[1], st.tgt[2]);
    }
    // pointer: drag rotates, wheel/pinch zooms, a tap picks
    const ptr = new Map(); let down = null, pinch0 = 0;
    const onDown = (e) => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; st.auto = false; st.goal = null; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    const onMove = (e) => {
      if (!ptr.has(e.pointerId)) return;
      const p = ptr.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) st.dist = Math.min(8, Math.max(0.45, st.dist * (pinch0 / d))); pinch0 = d; return; }
      st.yaw -= dx * 0.008; st.pitch = Math.max(-0.9, Math.min(0.9, st.pitch + dy * 0.006));
    };
    const onUp = (e) => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch0 = 0; if (down && down.moved < 6 && performance.now() - down.t < 500) pick(e); down = null; };
    const onWheel = (e) => { e.preventDefault(); st.goal = null; st.auto = false; st.dist = Math.min(8, Math.max(0.45, st.dist * (1 + Math.sign(e.deltaY) * 0.1))); };
    const onDbl = () => goView(VIEWS.reset);
    const wire = () => {
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
      cv.addEventListener('wheel', onWheel, { passive: false }); cv.addEventListener('dblclick', onDbl);
    };
    wire();

    /* picking and the pop-out */
    function pick(e) {
      if (!T || !cam || !group) return;
      const r = cv.getBoundingClientRect(), ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam);
      if (opts.onPick && opts.onPick(ray)) return; // a layer added by another page (the life dashboard) gets the tap first
      const targets = Object.values(meshes).filter((m) => m.visible && m.userData.sys !== 'skin');
      const hits = ray.intersectObjects(targets, false);
      const pool = hits.length ? hits : ray.intersectObjects(Object.values(meshes).filter((m) => m.visible), false);
      if (!pool.length) { clear(); return; }
      const h = pool[0], sys = h.object.userData.sys, G = C.geo[sys];
      let lo = 0, hiI = G.ranges.length - 1; while (lo < hiI) { const mid = (lo + hiI + 1) >> 1; if (G.ranges[mid].t0 <= h.faceIndex) lo = mid; else hiI = mid - 1; }
      const rg = G.ranges[lo];
      selectPart(sys, rg);
    }
    function selectPart(sys, rg) {
      const G = C.geo[sys], org = rg.org && ORG_BY[rg.org];
      // organs with health data pop out whole; anything else pops out on its own
      const whole = org && (org.markers.length || org.vitals || org.lungs) && !['vessels', 'bones', 'muscles', 'skin', 'nerves', 'gut'].includes(org.k);
      const list = whole ? G.ranges.filter((x) => x.org === rg.org) : G.ranges.filter((x) => x.id === rg.id);
      st.sel = { sys, org: rg.org, part: rg.name, ids: list, whole: !!whole };
      makeHighlight(rg.org, list); dim(); showCard();
      // fly in: frame the selection, keep the current angle
      st.auto = false; const c = hi.c, gp = group.position;
      st.goal = { yaw: st.yaw, pitch: Math.max(-0.2, Math.min(0.3, st.pitch)), dist: Math.max(0.55, Math.min(1.9, hi.size * 4.2 + 0.35)), tgt: [c[0] + gp.x, c[1], c[2] + gp.z] };
    }
    function selectOrgan(k) {
      const o = ORG_BY[k]; if (!o) return;
      const go = () => { const G = C.geo[o.sys]; const rg = G && G.ranges.find((x) => x.org === k); if (rg) selectPart(o.sys, rg); };
      if (!st.systems.includes(o.sys)) setSystems(st.systems.concat(o.sys)).then(go); else if (!C.geo[o.sys]) ensure(o.sys).then(go); else go();
    }
    function makeHighlight(orgK, list) {
      if (hi && hi.pivot) { group.remove(hi.pivot); hi.mesh.geometry.dispose(); hi.mesh.material.dispose(); }
      const sys = st.sel.sys, G = C.geo[sys];
      let n = 0; list.forEach((x) => { n += x.tn; });
      const ix = new Uint32Array(n * 3); let o = 0, cx = 0, cy = 0, cz = 0, cnt = 0, mn = [9, 9, 9], mx = [-9, -9, -9];
      list.forEach((x) => { ix.set(G.idx.subarray(x.t0 * 3, (x.t0 + x.tn) * 3), o); o += x.tn * 3; });
      for (let i = 0; i < ix.length; i += 3) { const v = ix[i] * 3; cx += G.pos[v]; cy += G.pos[v + 1]; cz += G.pos[v + 2]; cnt++; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], G.pos[v + k]); mx[k] = Math.max(mx[k], G.pos[v + k]); } }
      const c = [cx / cnt, cy / cnt, cz / cnt], size = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
      const g = new T.BufferGeometry();
      ['position', 'normal', 'color', 'cHolo'].forEach((a) => g.setAttribute(a, G.g.getAttribute(a)));
      g.setIndex(new T.BufferAttribute(ix, 1));
      const mat = st.look === 'holo' ? holoMat(sys) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.05, emissive: new T.Color('#1d64f0'), emissiveIntensity: 0.18, side: T.DoubleSide });
      if (st.look === 'holo') { mat.uniforms.uA.value = 1; mat.uniforms.uHi.value = 0.35; mat.uniforms.uTint.value = new T.Color('#eaf6ff'); }
      const mesh = new T.Mesh(g, mat); mesh.position.set(-c[0], -c[1], -c[2]); mesh.renderOrder = 20;
      const pivot = new T.Group(); pivot.position.set(c[0], c[1], c[2]); pivot.add(mesh); group.add(pivot);
      const scale = size < 0.06 ? 1.9 : size < 0.15 ? 1.35 : 1.1;
      hi = { pivot, mesh, org: orgK, ids: list, c, size, scale, t: 0 };
    }
    function clear() {
      if (hi && hi.pivot) { group.remove(hi.pivot); hi.mesh.geometry.dispose(); hi.mesh.material.dispose(); }
      hi = null; st.sel = null; card.hidden = true; lines.innerHTML = ''; isolate = false; dim();
      if (opts.onSelect) opts.onSelect(null);
    }
    function showCard() {
      const s = OS.state, sel = st.sel, o = sel.org && ORG_BY[sel.org], sysName = SYS_BY[sel.sys].name;
      const ms = o ? o.markers.map((id) => s.markers.find((m) => m.id === id)).filter(Boolean) : [];
      const rows = ms.map((m) => { const e = OS.markerEval(m); return `<li><span>${esc(m.name)}</span><b class="num">${esc(String(m.value))}<small> ${esc(m.unit)}</small></b>${pill(e.status, e.label)}</li>`; }).join('');
      const vt = s.vitals || {};
      const vit = o && o.vitals ? `<li><span>Resting heart rate</span><b class="num">${vt.rhr}<small> bpm</small></b>${pill(vt.rhr <= vt.rhrBase ? 'good' : 'warn', vt.rhr <= vt.rhrBase ? 'At or below base' : 'Above base')}</li><li><span>HRV</span><b class="num">${vt.hrv}<small> ms</small></b>${pill(vt.hrv >= vt.hrvBase ? 'good' : 'warn', vt.hrv >= vt.hrvBase ? 'Above base' : 'Below base')}</li>` : '';
      const L = o && o.lungs && OS.longevity ? OS.longevity.summary(s, OS.scores(s)) : null;
      const lung = L && L.vo2 ? `<li><span>VO2max</span><b class="num">${Math.round(L.vo2)}<small> ml/kg/min</small></b>${pill('muted', 'Fitness age ' + Math.round(L.fitnessAge || 0))}</li>` : '';
      const head = o && (ms.length || o.vitals || o.lungs) ? esc(o.name) : esc(title(sel.part));
      card.innerHTML = `<div class="a3d-card-h"><div><span class="a3d-eyebrow">${esc(sysName)}</span><h3>${head}</h3>${!sel.whole && head !== esc(title(sel.part)) ? `<p class="a3d-part">Selected: ${esc(title(sel.part))}</p>` : ''}</div><button type="button" class="a3d-x" data-a3d-close aria-label="Close">×</button></div>
        ${o ? `<p class="a3d-about">${esc(o.about)}</p>` : ''}
        ${rows || vit || lung ? `<ul class="a3d-rows">${vit}${lung}${rows}</ul>` : '<p class="a3d-about">No lab markers are linked to this structure yet.</p>'}
        <div class="a3d-acts">${ms.length ? '<button type="button" class="btn sm" data-a3d-go="biology">Open in Biology</button>' : ''}<button type="button" class="btn ghost sm" data-a3d-ask>Ask Myo about it</button>${full ? `<button type="button" class="btn ghost sm" data-a3d-iso aria-pressed="${isolate}">${isolate ? 'Show the rest' : 'Isolate'}</button>` : ''}</div>`;
      card.hidden = false;
      if (opts.onSelect) opts.onSelect(sel);
    }
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-a3d-iso]')) { isolate = !isolate; dim(); showCard(); return; }
      if (e.target.closest('[data-a3d-close]')) clear();
      const go = e.target.closest('[data-a3d-go]'); if (go) OS.go(go.dataset.a3dGo);
      if (e.target.closest('[data-a3d-ask]') && st.sel) { const o = st.sel.org && ORG_BY[st.sel.org], what = o ? o.name.toLowerCase() : st.sel.part; OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(`What do my results say about my ${what}, and what should I do this week?`); }, 80); }
    });
    box.querySelector('.a3d-bar').addEventListener('click', (e) => {
      if (!group) return;
      const p = e.target.closest('[data-p]'); if (p) { setSystems(PRESETS[p.dataset.p]); return; }
      const l = e.target.closest('[data-look]'); if (l && l.dataset.look !== st.look) { st.look = l.dataset.look; try { localStorage.setItem('myo-a3d-look', st.look); } catch {} syncBar(); if (T) applyLook(); return; }
      const a = e.target.closest('[data-ang]');
      if (a) { const y = ANG_YAW[a.dataset.ang]; st.auto = false; st.goal = { yaw: y, pitch: 0.04, dist: st.dist, tgt: st.tgt.slice() }; box.querySelectorAll('[data-ang]').forEach((b) => b.setAttribute('aria-pressed', String(b === a))); return; }
      const v = e.target.closest('[data-view]'); if (v) { clear(); goView(VIEWS.reset); st.auto = !calm(); box.querySelectorAll('[data-ang]').forEach((b) => b.setAttribute('aria-pressed', 'false')); }
    });

    /* Find a structure: search every name in meta.json, then load its system, select it and frame it */
    const findBox = box.querySelector('.a3d-find');
    if (findBox) {
      const input = findBox.querySelector('.a3d-find-in'), list = findBox.querySelector('.a3d-find-list');
      let rows = [], cur = -1, idx = null;
      const close = () => { list.hidden = true; list.innerHTML = ''; rows = []; cur = -1; };
      const paint = () => {
        list.innerHTML = rows.map((x, i) => `<li role="option" aria-selected="${i === cur}" class="${i === cur ? 'on' : ''}" data-i="${i}"><b>${esc(x.n)}</b><span>${x.organ ? 'Organ' : esc(SYS_BY[x.sys] ? SYS_BY[x.sys].name : x.sys)}</span></li>`).join('')
          || '<li class="a3d-find-none">Nothing with that name</li>';
        list.hidden = false;
      };
      const jump = async (x) => {
        close(); input.value = x.n; input.blur();
        if (!st.systems.includes(x.sys)) { await setSystems(st.systems.concat(x.sys)); } else if (!C.geo[x.sys]) { await ensure(x.sys); }
        if (!st.alive) return;
        if (x.organ) { selectOrgan(x.organ); return; }
        const G = C.geo[x.sys], rg = G && G.ranges.find((r) => r.id === x.id);
        if (rg) selectPart(x.sys, rg); else loadT.textContent = 'That structure is not in this model';
      };
      const run = async () => {
        const q = input.value;
        if (q.trim().length < 2) return close();
        if (!idx) { try { idx = await index(); } catch { return close(); } }
        rows = search(idx, q); cur = rows.length ? 0 : -1; paint();
      };
      let t0 = 0;
      input.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(run, 120); });
      input.addEventListener('focus', () => { if (input.value.trim().length >= 2) run(); });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { close(); return; }
        if (!rows.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length; paint(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (rows[cur]) jump(rows[cur]); }
      });
      list.addEventListener('mousedown', (e) => { const li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); jump(rows[+li.dataset.i]); } });
      input.addEventListener('blur', () => setTimeout(close, 150));
    }

    /* hotspots: organs that carry data, coloured by their worst marker */
    function spotStatus(k) {
      const o = ORG_BY[k], s = OS.state;
      const es = o.markers.map((id) => s.markers.find((m) => m.id === id)).filter(Boolean).map((m) => OS.markerEval(m).status);
      return es.includes('bad') ? 'bad' : es.includes('warn') ? 'warn' : es.length ? 'good' : 'muted';
    }
    function placeSpots() {
      spots.innerHTML = HOTSPOTS.filter((k) => st.systems.includes(ORG_BY[k].sys) && C.geo[ORG_BY[k].sys] && C.geo[ORG_BY[k].sys].cent[k])
        .map((k) => `<button type="button" class="a3d-spot st-${spotStatus(k)}" data-spot="${k}" aria-label="${esc(ORG_BY[k].name)}"><i></i><span>${esc(ORG_BY[k].name)}</span></button>`).join('');
    }
    spots.addEventListener('click', (e) => { const b = e.target.closest('[data-spot]'); if (b) selectOrgan(b.dataset.spot); });

    function frame(now) {
      if (!st.alive) return;
      st.raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      if (!full && now - st.last < 33) return;
      const dt = Math.min(0.05, (now - st.last) / 1000 || 0.016); st.last = now;
      const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      const dpr = Math.min(1.75, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      if (st.auto && !calm() && !st.sel) st.yaw += dt * 0.18;
      if (st.goal) { const g = st.goal, k = 1 - Math.pow(0.002, dt); st.yaw += (g.yaw - st.yaw) * k; st.pitch += (g.pitch - st.pitch) * k; st.dist += (g.dist - st.dist) * k; for (let i = 0; i < 3; i++) st.tgt[i] += (g.tgt[i] - st.tgt[i]) * k; if (Math.abs(g.dist - st.dist) < 0.002 && Math.abs(g.yaw - st.yaw) < 0.002) st.goal = null; }
      placeCam();
      const t = (now - clock0) / 1000;
      if (opts.onFrame) opts.onFrame(t, dt, cam, w, h, calm());
      Object.values(meshes).forEach((m) => { if (m.material.uniforms) m.material.uniforms.uTime.value = calm() ? 0 : t; });
      if (glow && glow.material.uniforms) { glow.material.uniforms.uTime.value = calm() ? 0 : t; glow.material.uniforms.uHi.value = calm() ? 0.85 : 0.7 + 0.2 * Math.sin(t * 2.4); }
      // pop-out: lift the selection out of the body toward the viewer, then hold it there
      if (hi) {
        hi.t = Math.min(1, hi.t + dt * 2.2); const e = 1 - Math.pow(1 - hi.t, 3);
        const toCam = new T.Vector3().subVectors(cam.position, new T.Vector3(hi.c[0] + group.position.x, hi.c[1], hi.c[2] + group.position.z)).normalize();
        const out = 0.06 + Math.min(0.22, hi.size * 0.6);
        hi.pivot.position.set(hi.c[0] + toCam.x * out * e, hi.c[1] + toCam.y * out * e, hi.c[2] + toCam.z * out * e);
        const sc = 1 + (hi.scale - 1) * e; hi.pivot.scale.setScalar(sc);
        if (!calm()) hi.pivot.rotation.y = Math.sin(t * 0.8) * 0.12 * e;
        if (hi.mesh.material.uniforms) hi.mesh.material.uniforms.uTime.value = calm() ? 0 : t;
      }
      renderer.render(scene, cam);
      // project hotspots and the leader line
      const proj = (x, y, z) => { const v = new T.Vector3(x + group.position.x, y + group.position.y, z + group.position.z).project(cam); return [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h, v.z]; };
      spots.querySelectorAll('[data-spot]').forEach((b) => { const k = b.dataset.spot, c = C.geo[ORG_BY[k].sys].cent[k]; const [x, y, z] = proj(c[0], c[1], c[2]); b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; b.hidden = z > 1 || !!st.sel; });
      if (hi && !card.hidden) {
        const p = hi.pivot.position, [x, y] = proj(p.x, p.y, p.z), cr = card.getBoundingClientRect(), br = box.getBoundingClientRect();
        const ax = cr.left - br.left, ay = cr.top - br.top + 28;
        lines.setAttribute('viewBox', `0 0 ${w} ${h}`);
        lines.innerHTML = cr.width && window.innerWidth > 640 ? `<polyline points="${x.toFixed(1)},${y.toFixed(1)} ${(ax - 24).toFixed(1)},${ay.toFixed(1)} ${ax.toFixed(1)},${ay.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>` : '';
      }
    }

    // when the 3D can't start: say why and how to fix it, and offer to try again
    let sceneUp = false, lostT = 0;
    function failed(e) {
      const [h, p] = failText(e, !full);
      box.classList.add('a3d-fail'); load.hidden = false; load.title = e && e.message ? e.message : '';
      load.innerHTML = `<span class="a3d-fail-t"><b>${esc(h)}</b> ${esc(p)}</span>${sceneUp ? '' : '<button type="button" class="btn sm" data-a3d-retry>Try again</button>'}`;
    }
    function retry() {
      if (!st.alive) return;
      try { if (renderer) { renderer.dispose(); renderer.forceContextLoss(); } } catch {}
      renderer = null;
      const n = cv.cloneNode(false); cv.replaceWith(n); cv = n; wire();
      box.classList.remove('a3d-fail'); load.title = '';
      load.innerHTML = '<span class="a3d-spin"></span><span class="a3d-load-t">Loading anatomy</span>'; loadT = load.querySelector('.a3d-load-t');
      start();
    }
    load.addEventListener('click', (e) => { if (e.target.closest('[data-a3d-retry]')) retry(); });
    // the graphics driver can reset mid-session; three.js rebuilds the scene when the browser hands the context back
    function onLost(e) {
      if (!st.alive || e.target !== cv) return;
      load.hidden = false; loadT.textContent = 'Graphics reset, restoring the 3D body…';
      clearTimeout(lostT); lostT = setTimeout(() => { if (st.alive && renderer && renderer.getContext().isContextLost()) failed({ code: 'no-webgl' }); }, 6000);
    }
    function onRestored(e) { if (!st.alive || e.target !== cv) return; clearTimeout(lostT); load.hidden = true; }

    async function start() {
      try {
        if (!webglOK()) { const er = new Error('WebGL is unavailable'); er.code = 'no-webgl'; throw er; }
        T = await three(); if (!st.alive) return;
        try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
        catch (e) { if (!/selected attributes/i.test(e.message || '')) throw e; renderer = new T.WebGLRenderer({ canvas: cv, alpha: true }); }
        cv.addEventListener('webglcontextlost', onLost); cv.addEventListener('webglcontextrestored', onRestored);
        renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = T.SRGBColorSpace;
        scene = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, 0.05, 30);
        scene.add(new T.HemisphereLight(0xdfe8ff, 0x1a2030, 1.1));
        const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(-1.5, 2.5, 3); scene.add(key);
        const rim = new T.DirectionalLight(0x6aa8ff, 1.6); rim.position.set(2, 1.5, -3); scene.add(rim);
        const fill = new T.DirectionalLight(0xffe6d6, 0.5); fill.position.set(2, 0.5, 2); scene.add(fill);
        const M = await meta(); if (!st.alive) return;
        group = new T.Group(); group.position.set(-(M.box.lo[0] + M.box.span[0] / 2), 0, -(M.box.lo[2] + M.box.span[2] / 2)); scene.add(group);
        // holographic platform under the feet
        ring = new T.Group();
        [0.32, 0.42, 0.5].forEach((r, i) => { const g = new T.RingGeometry(r, r + (i === 1 ? 0.004 : 0.002), 96); const m = new T.MeshBasicMaterial({ color: 0x5fb4ff, transparent: true, opacity: i === 1 ? 0.55 : 0.3, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }); const me = new T.Mesh(g, m); me.rotation.x = -Math.PI / 2; ring.add(me); });
        ring.position.set(0, -0.085, 0); scene.add(ring); ring.visible = st.look === 'holo';
        if (opts.onScene) opts.onScene(T, scene);
        sceneUp = true;
        try { const L = localStorage.getItem('myo-a3d-look'); if (L && !opts.look) { st.look = L; syncBar(); } } catch {}
        st.raf = requestAnimationFrame(frame);
        await setSystems(st.systems);
        applyLook();
        if (opts.focus) selectOrgan(opts.focus);
      } catch (e) { if (st.alive) failed(e); }
    }
    start();
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { st.last = 0; }); ro.observe(box); }
    return {
      select: (k) => { if (group) selectOrgan(k); }, setSystems: (l) => (group ? setSystems(l) : Promise.resolve()), clear: () => { if (group) clear(); },
      destroy() { st.alive = false; cancelAnimationFrame(st.raf); clearTimeout(lostT); if (opts.onDestroy) opts.onDestroy(); if (ro) ro.disconnect(); try { if (renderer) { renderer.dispose(); renderer.forceContextLoss(); } } catch {} Object.values(meshes).forEach((m) => m.material && m.material.dispose()); }
    };
  }

  const live = new Set();
  function mountAll(root, extra = {}) {
    const vs = [...root.querySelectorAll('[data-a3d]')].map((el) => { const v = viewer(el, { mode: el.dataset.a3d, systems: el.dataset.systems ? el.dataset.systems.split(',') : undefined, hi: el.dataset.hi ? el.dataset.hi.split(',') : null, view: el.dataset.view, ...extra }); live.add(v); return v; });
    return () => vs.forEach((v) => { v.destroy(); live.delete(v); });
  }

  /* ═══ BODY: the full explorer ═══ */
  let bodyV = null;
  function systemRows(s, sc) {
    const byOrg = ORG.filter((o) => o.markers.length || o.vitals || o.lungs).map((o) => {
      const ms = o.markers.map((id) => s.markers.find((m) => m.id === id)).filter(Boolean).map((m) => ({ m, e: OS.markerEval(m) }));
      const st = ms.some((x) => x.e.status === 'bad') ? 'bad' : ms.some((x) => x.e.status === 'warn') ? 'warn' : ms.length ? 'good' : 'muted';
      const sum = ms.length ? `${ms.filter((x) => x.e.status === 'good').length} of ${ms.length} optimal` : o.vitals ? 'Heart rate and HRV' : 'VO2max';
      return `<li><button type="button" class="org-row" data-act="a3d-organ" data-k="${o.k}"><span class="org-dot st-${st}"></span><span class="org-n"><b>${esc(o.name)}</b><small>${esc(SYS_BY[o.sys].name)}</small></span><span class="org-s">${esc(sum)}</span></button></li>`;
    });
    return byOrg.join('');
  }
  OS.act('a3d-organ', (el) => { if (bodyV) bodyV.select(el.dataset.k); });
  // two views of the body page: the anatomy explorer, and the life dashboard (js/lifedash.js) wrapped around the same model
  const BV = { view: 'anatomy' };
  const bodyTabs = () => OS.lifedash ? `<div class="seg kt-tabs body-tabs" role="tablist" aria-label="Body view">${[['anatomy', 'Anatomy'], ['life', 'Life dashboard']].map(([k, l]) => `<button role="tab" aria-selected="${BV.view === k}" data-act="body-view" data-v="${k}">${l}</button>`).join('')}</div>` : '';
  OS.act('body-view', (el) => { BV.view = el.dataset.v === 'life' ? 'life' : 'anatomy'; OS.render(); });
  OS.bodyView = (v) => { BV.view = v === 'life' ? 'life' : 'anatomy'; OS.go('body'); };
  OS.register('body', {
    title: 'Body', icon: 'body',
    render(s, sc) {
      if (BV.view === 'life' && OS.lifedash) return `${OS.ui.head('Human body · 3D · your whole life', 'Your life dashboard', 'Every stage from embryo to end of life spirals around your body. Your log book circles it at the stage you pick, so you can see what you have recorded and what comes next.')}${bodyTabs()}${OS.lifedash.render(s)}`;
      return `${OS.ui.head('Human body · 3D', 'Your body, system by system', 'Real anatomy from BodyParts3D. Rotate it, switch systems, and tap any organ to pull it out with your results.')}${bodyTabs()}
      <div class="body-grid">
        <section class="a3d-stage a3d-full" data-a3d="full" data-systems="${PRESETS.organs.join(',')}" aria-label="3D body explorer"></section>
        <aside class="body-side">
          <section class="card"><div class="card-h"><h2>Organs with your data</h2><span class="muted small">${s.markers.length} biomarkers</span></div>
            <ul class="org-list">${systemRows(s, sc)}</ul></section>
          <section class="card"><div class="card-h"><h2>How to use it</h2></div>
            <ul class="body-how"><li><b>Rotate</b> by dragging; <b>zoom</b> with the wheel or a pinch.</li><li><b>Tap</b> a structure, or an organ on the left, to pop it out with your markers.</li><li><b>Hologram</b> shows depth through every layer; <b>Clinical</b> shows true colours.</li></ul>
            <p class="fine">Anatomy: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP. Shapes are a reference body, not a scan of you; your own scans live in Imaging.</p></section>
        </aside>
      </div>`;
    },
    mount(root) {
      if (BV.view === 'life' && OS.lifedash) return OS.lifedash.mount(root);
      const el = root.querySelector('[data-a3d]');
      bodyV = viewer(el, { mode: 'full', systems: PRESETS.organs });
      return () => { if (bodyV) bodyV.destroy(); bodyV = null; };
    }
  });

  // load and three are shared with the Digital twin (js/twin.js), which reshapes the skin to the member
  OS.Anatomy = { mountAll, viewer, PRESETS, SYSTEMS: SYS, ORGANS: ORG, load: loadSystem, three, webglOK, failText, index, search };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — ONBOARD: the first-week plan engine, shared by start.html (the public start page) and the app ═══
   A visitor picks up to three goals, the time they have most days and what they already own; build() turns that
   into a seven-day plan of small steps, each linked to the Myo page that runs it. No OS dependency, so the start
   page can load it alone. The pick is saved in this browser only (localStorage myo-start) when the visitor taps
   "Start Myo with this plan"; the app then shows the plan on Welcome and the day's steps on Today.
   Nothing here leaves the device. The one exception is the opt-in usage analytics (js/analytics.js): if the member
   allowed analytics, the app sends the channel they came from (a name from SOURCES, never the goals) once.
   Wording rules: small, safe steps; no diagnosis, no medicines, no promises of results. */
(function () {
  'use strict';
  const KEY = 'myo-start';
  const TIMES = [[5, '5 min'], [15, '15 min'], [30, '30 min +']];
  const KIT = [
    ['wear', 'A wearable or phone health app', 'Oura, WHOOP, Apple Health or Health Connect'],
    ['labs', 'Recent lab results', 'A blood test from the last year'],
    ['gym', 'Weights or a gym', 'At home or at a gym'],
    ['aps', 'Merakinetics equipment', 'APS Machine, ISO Flow or Dumbbell Hangers']
  ];
  // channels a start-page link can carry (?src= or ?utm_source=); anything else is saved as "other"
  const SOURCES = ['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'website', 'wefunder', 'email', 'flyer', 'qr',
    'hangers', 'aps', 'event', 'clinic', 'gym', 'coach', 'ambassador', 'friend', 'press'];
  const BODY = [['nervous', 'Nervous'], ['endocrine', 'Endocrine'], ['cardio', 'Heart and blood vessels'], ['resp', 'Respiratory'],
    ['immune', 'Immune and lymphatic'], ['digestive', 'Digestive'], ['urinary', 'Kidneys and urinary'], ['muscle', 'Muscular'],
    ['skeletal', 'Skeletal'], ['skin', 'Skin'], ['repro', 'Reproductive'], ['senses', 'Senses']];
  const LIFE = [['sleep', 'Sleep'], ['move', 'Movement and fitness'], ['food', 'Food and drink'], ['mind', 'Mind and emotions'],
    ['people', 'Relationships'], ['purpose', 'Purpose'], ['work', 'Work and learning'], ['money', 'Money'], ['home', 'Home and environment'],
    ['subst', 'Alcohol and nicotine'], ['sex', 'Sexual health'], ['family', 'Family and caregiving'], ['play', 'Play, rest and nature'],
    ['safety', 'Safety'], ['prevent', 'Check-ups and screening'], ['ahead', 'Ageing and planning ahead']];

  // v(a, b, c): the text for 5, 15 or 30+ minutes a day
  const v = (a, b, c) => (t) => [a, b, c][t];
  const GOALS = [
    { id: 'strength', label: 'Get stronger', sub: 'Build strength and muscle safely', body: ['muscle', 'skeletal'], life: ['move'],
      watch: ['Sessions and training volume', 'Readiness', 'Your main lifts'],
      steps: [
        ['First strength session', (t, k) => (k.gym || k.aps
          ? v('One easy set each of a squat, a push and a pull', 'Three moves, 2 to 3 sets, stopping 2 to 3 reps before failure', 'A full-body session from Training, stopping 2 reps before failure')(t)
          : v('One easy round of squats, wall push-ups and a plank', 'Two rounds of squats, push-ups and backpack rows', 'A full bodyweight session from Training')(t)), 'training'],
        ['Check your form', 'Film one set with the AR form check and fix the one thing it flags', 'ar'],
        ['Second session, one small step up', 'Repeat your first session with one more rep or a little more load', 'training']] },
    { id: 'fat', label: 'Lose fat', sub: 'Steadily, without crash diets', body: ['digestive', 'endocrine'], life: ['food', 'move'],
      watch: ['7-day average weight', 'Protein', 'Steps'],
      steps: [
        ['Log a normal day', 'Log or photograph what you eat without changing anything, so Myo learns your starting point', 'food'],
        ['Protein at every meal', 'Myo sets a protein target from your weight and goal', 'fuel'],
        ['Walk after your biggest meal', v('A 5-minute walk', 'A 10 to 15-minute walk', 'A 20 to 30-minute walk'), 'today']] },
    { id: 'sleep', label: 'Sleep better', sub: 'Fall asleep easier, wake up rested', body: ['nervous'], life: ['sleep'],
      watch: ['Hours slept', 'Bedtime consistency', 'Overnight HRV, with a wearable'],
      steps: [
        ['Pick a fixed wake time', 'The same wake time every day this week, weekends too, with a wind-down reminder', 'sleep'],
        ['Morning light', v('5 minutes outside within an hour of waking', '10 minutes outside soon after waking', 'A 20 to 30-minute morning walk outside'), 'sleep'],
        ['Earlier caffeine cut-off', 'No caffeine after early afternoon, then see what changes in your sleep', 'sleep']] },
    { id: 'energy', label: 'More energy', sub: 'Fewer afternoon slumps', body: ['endocrine', 'cardio'], life: ['sleep', 'food'],
      watch: ['Energy ratings', 'Sleep', 'Water'],
      steps: [
        ['Rate your energy three times', 'Morning, afternoon and evening, 1 to 10, in your Journal', 'journal'],
        ['Water and a protein breakfast', 'Myo sets your water target; start the day with some protein', 'fuel'],
        ['Movement breaks', v('Two 2-minute movement breaks', 'Three 5-minute breaks from long sitting', 'A 10-minute break every couple of hours'), 'today']] },
    { id: 'stress', label: 'Stress less', sub: 'Calmer days, better recovery', body: ['nervous', 'endocrine'], life: ['mind', 'play'],
      watch: ['Stress check-ins', 'Resting heart rate and HRV', 'Sleep'],
      note: 'If you feel unable to cope or think about harming yourself, call or text 988 in the US, or call your local emergency number.',
      steps: [
        ['Two-minute check-in', 'A quick mood and stress check in Mind', 'mind'],
        ['Slow breathing', v('2 minutes of slow breathing', '5 minutes of slow breathing, about six breaths a minute', '10 minutes of slow breathing or a guided session'), 'mind'],
        ['One thing that helped', 'One line in your Journal about what eased the day', 'journal']] },
    { id: 'recover', label: 'Recover from an injury', sub: 'Move again, with a plan', body: ['muscle', 'skeletal'], life: ['move', 'prevent'],
      watch: ['Pain, 0 to 10', 'Range of motion', 'Sessions done'],
      note: 'If a clinician is treating you, follow their plan first. Myo doesn’t diagnose injuries and tells you when to get one checked.',
      steps: [
        ['Map where it hurts', 'Mark the spot and rate it; Myo flags signs that need a clinician', 'pt'],
        ['Gentle range of motion', 'The first stage of your physical therapy plan, in the pain-free range only', 'pt'],
        ['Recovery session', v('5 minutes of heat or a short sound bath', 'A 15-minute recovery session', 'A full session of heat, cold or a sound bath'), 'recovery']] },
    { id: 'heart', label: 'Heart and fitness', sub: 'More stamina, a stronger heart', body: ['cardio', 'resp'], life: ['move'],
      watch: ['Resting heart rate', 'Zone 2 minutes', 'Estimated VO2 max'],
      note: 'If you have chest pain, fainting or a known heart condition, check with a clinician before harder exercise.',
      steps: [
        ['Find your zones', 'Myo works out your heart-rate zones from your age and resting heart rate', 'heart'],
        ['Easy cardio', v('A brisk 5-minute walk', 'A brisk 15-minute walk or ride, easy enough to talk', '30 to 40 minutes of easy cardio, easy enough to talk'), 'training'],
        ['Morning resting heart rate', 'Take it on waking, or let your wearable do it', 'heart']] },
    { id: 'longevity', label: 'Age well', sub: 'Stay strong, sharp and independent', body: ['cardio', 'muscle', 'nervous'], life: ['ahead', 'prevent'],
      watch: ['Pace of aging, with labs', 'Biomarker scorecard', 'Strength and VO2 max'],
      steps: [
        ['See where you stand', 'Your pace of aging and biomarker scorecard from what you have', 'longevity'],
        ['Check your screenings', 'Care and calendar lists the check-ups and screenings for your age', 'care'],
        ['Strength and cardio, both', v('A 5-minute strength round and a brisk walk', 'One short strength session and one brisk walk', 'One strength session and one 30-minute cardio session'), 'training']] },
    { id: 'food', label: 'Eat better', sub: 'Simple meals you actually like', body: ['digestive'], life: ['food'],
      watch: ['Protein', 'Fibre', 'Water'],
      steps: [
        ['Plan three dinners', 'Kitchen builds meals around foods you already like', 'kitchen'],
        ['A plant at two meals', 'A vegetable, fruit, beans or a whole grain; Myo counts your fibre', 'food'],
        ['Gut check', 'A short gut log: comfort, bloating and regularity', 'gut']] },
    { id: 'people', label: 'Feel more connected', sub: 'More time with people who matter', body: ['nervous'], life: ['people', 'purpose', 'play'],
      watch: ['Contact with people you care about', 'Loneliness check', 'Time outdoors and at play'],
      steps: [
        ['Loneliness check', 'Three short questions you can repeat each month', 'social'],
        ['Reach out to one person', 'A message or call to someone you haven’t spoken to in a while', 'social'],
        ['Plan one thing together', 'A walk, a class or a meal with someone this week', 'social']] },
    { id: 'drink', label: 'Drink or smoke less', sub: 'Cut down or quit, at your pace', body: ['digestive', 'resp'], life: ['subst'],
      watch: ['Drinks or cigarettes a week', 'Days without', 'Sleep on those nights'],
      note: 'If you drink heavily every day, don’t stop suddenly: talk to a clinician first, because alcohol withdrawal can be dangerous.',
      steps: [
        ['Count a normal week', 'Log drinks or cigarettes without changing anything yet', 'substances'],
        ['Where do you stand?', 'The three-question AUDIT-C, or the nicotine check', 'substances'],
        ['Two days without', 'Pick two days off and let Myo compare your sleep on those nights', 'substances']] },
    { id: 'event', label: 'Train for an event', sub: 'A race, a game or a big hike', body: ['muscle', 'cardio', 'resp'], life: ['move', 'purpose'],
      watch: ['Readiness', 'Training load', 'Sleep'],
      steps: [
        ['Set the date', 'Add your event and Myo counts the weeks back from it', 'athlete'],
        ['Baseline test', 'A timed effort, or the test your sport uses', 'athlete'],
        ['First planned week', 'Myo spreads hard and easy days around your readiness', 'training']] }
  ];
  const byId = (id) => GOALS.find((g) => g.id === id);
  // "Sleep better, get stronger and drink or smoke less"
  function sentence(ids) {
    const L = ids.map(byId).filter(Boolean).map((g, i) => (i ? g.label.charAt(0).toLowerCase() + g.label.slice(1) : g.label));
    return L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}` : L[0] || '';
  }
  const txt = (x, t, k) => (typeof x === 'function' ? x(t, k) : x);

  // clean a pick from any source (URL, storage, form): at most three known goals, a time tier and known kit
  function clean(p) {
    p = p || {};
    const goals = [...new Set((Array.isArray(p.goals) ? p.goals : String(p.goals || '').split(',')).map((x) => String(x).trim()))].filter(byId).slice(0, 3);
    const n = parseInt(p.t, 10), t = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 1;
    const kit = [...new Set((Array.isArray(p.kit) ? p.kit : String(p.kit || '').split(',')).map((x) => String(x).trim()))].filter((k) => KIT.some((x) => x[0] === k));
    return { goals, t, kit };
  }

  function build(pick) {
    const P = clean(pick), t = P.t, k = {}; P.kit.forEach((x) => { k[x] = true; });
    const G = P.goals.map(byId);
    const days = [];
    const d1 = [{ t: 'Tell Myo about you', d: 'Age, body size and goal set your targets. Then look at your Whole you map.', r: 'welcome' }];
    if (k.wear) d1.push({ t: 'Connect your wearable or phone health', d: 'Sleep, HRV and steps flow in, so Myo can read your recovery.', r: 'wearables' });
    if (k.aps) d1.push({ t: 'See your Merakinetics equipment in Myo', d: 'Machines shows what each unit will track. Live connection to your equipment is on the way.', r: 'machines' });
    days.push({ n: 1, title: 'Start', items: d1 });
    // goal steps, round-robin so each goal gets its first step early
    const queue = k.labs ? [{ t: 'Add your lab results', d: 'Upload a PDF or type in the numbers. Myo scores every marker.', r: 'biology' }] : [];
    for (let i = 0; i < 3; i++) G.forEach((g) => { const s = g.steps[i]; queue.push({ t: s[0], d: txt(s[1], t, k), r: s[2], g: g.label }); });
    // spread evenly over days 2 to 6: at most two steps a day
    const mid = [[], [], [], [], []];
    queue.forEach((q, i) => { mid[Math.floor((i * 5) / queue.length)].push(q); });
    const FILL = [
      { t: 'Ask Myo one question', d: 'For example: what should I focus on this week? Myo answers from your own data.', r: 'coach' },
      { t: 'Rest and recover', d: v('Five easy minutes of stretching', 'A 15-minute walk or easy stretch', 'An easy walk, a stretch or a recovery session')(t), r: 'recovery' },
      { t: 'Look at your Whole you map', d: 'See which parts of your body and life Myo already has data for.', r: 'whole' }
    ];
    let f = 0;
    mid.forEach((items, i) => {
      if (!items.length) items.push(FILL[f++ % FILL.length]);
      days.push({ n: i + 2, title: items[0].g || items[0].t, items });
    });
    days.push({ n: 7, title: 'Look back', items: [{ t: 'See what changed', d: 'Insights compares your week with where you started, and shows whether it’s working for you.', r: 'insights' }] });
    const body = [...new Set(G.flatMap((g) => g.body))], life = [...new Set(G.flatMap((g) => g.life))];
    // what Myo watches: each goal's measures in turn, so every goal is represented
    const watch = [];
    for (let i = 0; i < 3; i++) G.forEach((g) => { const w = g.watch[i]; if (w && !watch.includes(w) && watch.length < 6) watch.push(w); });
    const notes = G.map((g) => g.note).filter(Boolean);
    return { pick: P, days, body, life, watch, notes, minutes: TIMES[t][0] };
  }

  const dayKey = (d) => { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function source(v) { v = String(v || '').toLowerCase().trim(); return !v ? null : SOURCES.includes(v) ? v : 'other'; }
  function ref(v) { v = String(v || '').trim(); return /^[a-z0-9][a-z0-9-]{2,23}$/i.test(v) ? v.toLowerCase() : null; }
  function read() { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!s || !s.goals) return null; const c = clean(s); return c.goals.length ? Object.assign({}, s, c) : null; } catch { return null; } }
  function write(p) { try { p == null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } }
  function save(pick, extra) {
    const c = clean(pick);
    if (!c.goals.length) return null;
    const p = Object.assign({ v: 1 }, c, { at: new Date().toISOString(), start: dayKey(), src: (extra && extra.src) || null, ref: (extra && extra.ref) || null });
    write(p);
    return p;
  }
  // which day of the first week today is (1 to 7), or 0 outside it
  function dayNo(p) {
    if (!p || !p.start) return 0;
    const a = p.start.split('-').map(Number), s = new Date(a[0], a[1] - 1, a[2]), n = new Date(); n.setHours(0, 0, 0, 0);
    const d = Math.round((n - s) / 864e5) + 1;
    return d >= 1 && d <= 7 ? d : 0;
  }
  // a start-page link that reopens this pick (for sharing with a friend)
  function link(pick, base, src) {
    const c = clean(pick), q = new URLSearchParams();
    if (c.goals.length) q.set('g', c.goals.join(','));
    q.set('t', String(c.t));
    if (src) q.set('src', src);
    return `${base}?${q.toString()}`;
  }

  window.MyoOnboard = { KEY, TIMES, KIT, GOALS, BODY, LIFE, SOURCES, clean, build, sentence, read, write, save, dayNo, dayKey, source, ref, link };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — WELCOME: introduction to the platform and first-run setup ═══
   Shown on first open (no route yet and setup not finished), and from More › Welcome at any time.
   Hero with the live 3D body, the introduction video, the core loop, everything Myo runs, and a pointer to
   Get started (js/setup.js), where the member chooses how to use Myo and adds their details step by step. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const LOOP = [['Measure', 'Labs, wearables, scans, machine telemetry and AR form data', 'biology'], ['Score', 'Myo Score and a score for every body system', 'today'], ['Prescribe', 'A daily protocol and adaptive training', 'today'], ['Execute', 'Train on connected machines with AR correction', 'training'], ['Retest', 'New labs every 90 days; the plan updates itself', 'biology']];
  const RUNS = [
    ['body', 'Body', 'See every system in 3D and pull out any organ with your results.', ['body', 'biology', 'imaging', 'longevity', 'function']],
    ['recovery', 'Recovery and rehab', 'Sonosphere sound baths, heat, cold and red light, and physical therapy plans.', ['recovery', 'pt']],
    ['training', 'Training', 'Programs that adapt to readiness, with AR form coaching.', ['training', 'ar', 'athlete', 'machines']],
    ['coach', 'Myo coach', 'An AI performance physiologist that reads all of it.', ['coach']],
    ['fuel', 'Life', 'Food, water, habits, schedule and supplements.', ['fuel', 'life', 'enhance']],
    ['wearable', 'Wearables', 'Oura and WHOOP sleep, HRV and recovery.', ['wearables']],
    ['augment', 'Ascend', 'From peak human to exoskeletons and neural links.', ['augment', 'mirror']],
    ['learn', 'Education', 'Learn how your body works, from a single cell to every system, with quizzes, 3D tissue and the science behind Myo.', ['education', 'learn', 'atlas', 'explorer', 'doctor']],
    ['shield', 'Governance', 'Where your data lives, who can see it, the safety rules every page follows and how Myo checks itself.', ['governance', 'profile', 'evidence', 'system']]
  ];
  const WEEK = [['Set up and baseline', 'Profile, sign-in and a look at your 3D body', 'welcome'], ['Labs', 'Upload a recent panel and get your Myo Score', 'biology'], ['Train', 'First adaptive session with AR form checks', 'training'], ['Recover', 'A Sonosphere session and your heat and cold plan', 'recovery'], ['Fuel', 'Hit your protein and water targets', 'fuel'], ['Function', 'Reaction, memory and balance tests', 'function'], ['Review with Myo', 'Ask Myo what moved and what to change', 'coach']];
  const ASK = ['What should I focus on this week?', 'Why is my readiness lower today?', 'Plan my recovery after a heavy leg day'];

  // ── the personal first week from the start page (start.html → localStorage myo-start, see js/onboard.js) ──
  const MO = window.MyoOnboard || null;
  const store = () => document.documentElement.getAttribute('data-build') === 'store';
  const plan = () => (MO ? MO.read() : null);
  const goalNames = (p) => p.goals.map((id) => (MO.GOALS.find((g) => g.id === id) || {}).label).filter(Boolean);
  const startLink = (p, src) => (MO ? MO.link(p, new URL('start.html', location.href).href.split('?')[0], src) : 'start.html');
  function weekSection(pl) {
    const P = MO.build(pl), n = MO.dayNo(pl), mins = P.minutes === 30 ? '30 minutes or more' : `${P.minutes} minutes`;
    const started = pl.start ? OS.fmtDate(pl.start) : '';
    return `<section class="wl-sec" aria-labelledby="wl-week"><div class="wl-sec-h ob-head"><div><p class="eyebrow">Your first week</p><h2 id="wl-week">${esc(MO.sentence(pl.goals))}</h2>
        <p class="small muted">About ${mins} a day${started ? ` · started ${esc(started)}` : ''}${n ? ` · today is day ${n}` : ''}</p></div>
        <div class="ob-acts">${store() ? '' : `<a class="btn ghost sm" href="${esc(startLink(pl))}">Change goals</a><button class="btn ghost sm" data-act="ob-share">Share this plan</button>`}<button class="link small" data-act="ob-clear">Remove plan</button></div></div>
      <ol class="ob-week">${P.days.map((d) => `<li class="${d.n === n ? 'is-today' : ''}"><span class="wl-day">Day ${d.n}${d.n === n ? ' · today' : ''}</span>${d.items.map((it) => `<a href="#${esc(it.r)}"><b>${esc(it.t)}</b><span>${esc(it.d)}</span></a>`).join('')}</li>`).join('')}</ol>
      ${P.notes.map((x) => `<p class="ob-note small">${esc(x)}</p>`).join('')}
      <p class="small muted ob-status" role="status" data-ob-status></p></section>`;
  }
  // Today: the day's steps while the first week runs
  function todayCard() {
    const pl = plan(), n = MO && MO.dayNo(pl);
    if (!pl || !n || pl.hideToday) return '';
    const d = MO.build(pl).days[n - 1];
    return `<section class="card nx ob-card" aria-label="Your first week"><div class="card-h"><h2>Day ${n} of your first week</h2><a class="link small" href="#welcome">See the week</a></div>
      <p class="small muted">${esc(goalNames(pl).join(' · '))}</p>
      <ol class="nx-list">${d.items.map((it, i) => `<li><a href="#${esc(it.r)}"><span class="nx-n num">${i + 1}</span><span><b>${esc(it.t)}</b><span class="small muted block">${esc(it.d)}</span></span></a></li>`).join('')}</ol></section>`;
  }
  OS.onboard = { plan, todayCard };
  const SITE = 'https://merakinetics-inc.github.io/Myokinetics-OS-/';
  // the introduction video: full HD (media/myo-demo.mp4) or the lighter 720p copy (media/myo-demo-720.mp4) for phones,
  // data saver and slow connections; subtitles name each speaker (media/myo-demo.vtt)
  const VID = { min: '16', ver: '2.3' };
  const SRC = { hd: 'media/myo-demo.mp4', sd: 'media/myo-demo-720.mp4' };
  const lowData = () => { try { const c = navigator.connection; return !!(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''))) || innerWidth < 700; } catch { return false; } };
  let vq = null;
  const vqLine = (q) => `${q === 'hd' ? 'Playing in full HD (1080p).' : 'Playing the lighter 720p copy.'} <button class="link small" data-act="wl-vq">${q === 'hd' ? 'Switch to 720p' : 'Switch to full HD'}</button>`;
  function introVideo() {
    const head = `<div class="wl-sec-h"><p class="eyebrow">Introduction</p><h2 id="wl-vid">Watch the ${VID.min}-minute introduction</h2></div>`;
    const about = `Myo ${VID.ver}, told in five voices: two hosts, Myo itself, a member who just started, and a club manager. Every public page with a sample member: getting started, Today, your twin secretary, your labs and DNA, the 3D body and every body system, training, recovery and mind, food and life, sensors, insights and AI, care, Facility OS, and how Myo keeps your data yours.`;
    if (store()) return `<section class="wl-sec wl-vid" id="wl-video" aria-labelledby="wl-vid">${head}<p class="wl-p">${about}</p><p><a class="btn ghost sm" href="${SITE}#welcome" target="_blank" rel="noopener">Watch it on the Myo website</a></p></section>`;
    if (!vq) vq = lowData() ? 'sd' : 'hd';
    return `<section class="wl-sec wl-vid" id="wl-video" aria-labelledby="wl-vid">${head}
        <figure class="wl-video"><video id="wl-player" controls preload="none" playsinline poster="media/myo-demo-poster.jpg" width="1920" height="1080" src="${SRC[vq]}" aria-describedby="wl-vid-note">
          <track kind="subtitles" src="media/myo-demo.vtt" srclang="en" label="English, with speakers">
          <p>Your browser can’t play this video. <a href="${SRC.hd}">Download it</a> or <a href="media/myo-demo-transcript.txt">read the transcript</a>.</p></video>
          <figcaption id="wl-vid-note" class="small muted">${about} Captions with the speaker’s name are built into the picture. <span id="wl-vq-line">${vqLine(vq)}</span> <a href="media/myo-demo-transcript.txt">Read the transcript</a>.</figcaption></figure></section>`;
  }
  // switch quality and carry on from the same moment
  OS.act('wl-vq', () => {
    const v = document.getElementById('wl-player'); if (!v) return;
    vq = vq === 'hd' ? 'sd' : 'hd';
    const t = v.currentTime, playing = !v.paused;
    v.src = SRC[vq];
    if (t > 0) v.addEventListener('loadedmetadata', () => { v.currentTime = t; if (playing) v.play().catch(() => {}); }, { once: true });
    const l = document.getElementById('wl-vq-line'); if (l) l.innerHTML = vqLine(vq);
  });
  OS.register('welcome', {
    title: 'Intro', icon: 'home', hidden: true,
    render(s, sc) {
      const pl = plan();
      return `<section class="wl-hero" aria-label="Welcome to Myo">
        <div class="wl-copy">
          <p class="wl-eyebrow">Myo · built on Myokinetics OS</p>
          <h1>Welcome to the master operating system for your body.</h1>
          <p class="wl-lead">Myo reads your labs, wearables, scans, training and daily life, scores every system of your body, and runs a plan each day that moves you toward peak range. Physician-optional, measured and safe.</p>
          <div class="wl-cta"><a class="btn wl-btn" href="#setup">${s.access && s.access.done ? 'Review Get started' : 'Get started'}</a><a class="btn ghost wl-btn-ghost" href="#wl-video" data-act="wl-video">Watch the introduction</a><a class="btn ghost wl-btn-ghost" href="#body">Explore your body in 3D</a></div>
          <dl class="wl-stats"><div><dt>Myo Score</dt><dd class="num">${OS.dash(sc.mk)}</dd></div><div><dt>Readiness</dt><dd class="num">${OS.dash(sc.readiness)}</dd></div><div><dt>Biomarkers</dt><dd class="num">${s.markers.length}</dd></div><div><dt>Body systems</dt><dd class="num">9</dd></div></dl>
        </div>
        <div class="wl-figure"><div class="a3d" data-a3d="compact" data-systems="skin,cardiovascular,nervous" aria-label="3D body"></div></div>
      </section>

      ${introVideo()}

      <section class="wl-sec wl-myo" aria-labelledby="wl-meet"><div class="wl-myo-grid">
          <div class="wl-myo-av">${OS.Avatar ? '<canvas id="wl-av" aria-label="Myo, drawn as a living cell"></canvas>' : ''}</div>
          <div class="wl-myo-copy"><p class="eyebrow">Meet Myo</p><h2 id="wl-meet">Your AI performance physiologist</h2>
            <p class="wl-p">Myo is the intelligence inside the app, drawn as a living cell: its nucleus is a neural network. It reads every number here (labs, sleep, training, recovery, scans) and tells you what to do next, in plain language.</p>
            <ul class="wl-can"><li>Adjusts today's training to your readiness</li><li>Explains each biomarker against optimal and peak ranges</li><li>Builds your recovery and rehab plans</li><li>Listens and talks where your browser allows voice</li></ul>
            <div class="wl-ask">${ASK.map((q) => `<button class="chip-btn" data-act="wl-ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
            <p class="fine">Myo does not diagnose or prescribe medicines. When a result sits outside the range Myo plans around, it pauses the plan for that marker and says so in neutral words.</p></div></div></section>

      <section class="wl-sec" aria-labelledby="wl-how"><div class="wl-sec-h"><p class="eyebrow">How it works</p><h2 id="wl-how">One loop, run every day</h2></div>
        <ol class="wl-loop">${LOOP.map(([t, d, r], i) => `<li><a href="#${r}"><span class="wl-n num">${i + 1}</span><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>
      </section>

      <section class="wl-sec" aria-labelledby="wl-runs"><div class="wl-sec-h"><p class="eyebrow">Everything in one OS</p><h2 id="wl-runs">What Myo runs for you</h2></div>
        <div class="wl-runs">${RUNS.map(([ic, t, d, items]) => `<article class="wl-run"><span class="wl-ic">${icon(ic, 20)}</span><h3>${t}</h3><p>${d}</p><div class="wl-links">${items.filter((n) => OS.views[n]).map((n) => `<a href="#${n}">${esc(OS.views[n].title)} →</a>`).join('')}</div></article>`).join('')}</div>
      </section>

      ${pl ? weekSection(pl) : `<section class="wl-sec" aria-labelledby="wl-week"><div class="wl-sec-h"><p class="eyebrow">Your first week</p><h2 id="wl-week">Seven days to know your body</h2>${MO && !store() ? '<p class="small muted">Want a week built around your own goals? <a href="start.html#start">Pick up to three</a> and Myo plans it.</p>' : ''}</div>
        <ol class="wl-week">${WEEK.map(([t, d, r], i) => `<li><a href="#${r}"><span class="wl-day">Day ${i + 1}</span><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>
      </section>`}

      ${OS.setup ? `<section class="wl-sec" id="wl-setup" aria-labelledby="wl-set"><div class="wl-sec-h"><p class="eyebrow">Get started</p><h2 id="wl-set">Start simple. Add more only when you need it.</h2>
          <p class="small muted">About you, then labs, then medical records, then anything else. Every step is optional, and you choose where each part is kept.</p></div>
        <ol class="wl-steps">${OS.setup.levels.map((L) => `<li class="${(s.access && s.access.level) === L.k ? 'is-done' : ''}"><span class="wl-check" aria-hidden="true"><span class="num">${L.n}</span></span>
            <div class="wl-step"><b>${esc(L.t)}</b><p>${esc(L.d)}</p></div><div class="wl-act">${(s.access && s.access.level) === L.k ? pill('good', 'Your choice') : ''}</div></li>`).join('')}</ol>
        <div class="wl-finish"><p class="fine">${esc(OS.TERMS)}</p><a class="btn" href="#setup">${s.access && s.access.done ? 'Review Get started' : 'Get started'}</a></div>
      </section>` : ''}`;
    },
    mount(root) {
      const a = OS.Anatomy ? OS.Anatomy.mountAll(root) : null;
      const av = OS.Avatar ? OS.Avatar.mount(root.querySelector('#wl-av')) : null;
      return () => { if (a) a(); if (av) av(); };
    }
  });
  OS.act('wl-ask', (el) => { const q = el.dataset.q; OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q); }, 80); });
  OS.act('wl-done', () => { OS.update((s) => { s.welcomed = new Date().toISOString(); }, { keepSample: true, render: false }); OS.go('today'); });
  OS.act('ob-clear', () => { if (MO) MO.write(null); OS.render(); });
  OS.act('ob-share', async () => {
    const pl = plan(), st = document.querySelector('[data-ob-status]');
    if (!pl) return;
    const url = startLink(pl, 'friend'), data = { title: 'My first week with Myo', text: `I'm doing a week with Myo (${goalNames(pl).join(', ').toLowerCase()}). Want to do it with me?`, url };
    if (navigator.share) { try { await navigator.share(data); if (st) st.textContent = 'Shared.'; return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); if (st) st.textContent = 'Link copied. Send it to a friend.'; } catch { if (st) st.textContent = url; }
  });
  OS.act('wl-video', (el, e) => { if (e) e.preventDefault(); const v = document.getElementById('wl-video'); if (v) v.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  OS.act('wl-scroll', () => { const el = document.getElementById('wl-setup'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — GET STARTED: the introduction, how you sign in, and setup, from simple to complex ═══
   First open lands here (js/boot.js). One step at a time, in this order:
     0 Welcome    what Myo is, how it works, and a ladder of ways to use it, simplest first:
                    look   explore the sample member; nothing about you, no sign-in
                    device just me, on this device; no account, no email
                    account me, on all my devices; a one-time code by email (js/auth.js)
                    org    with my club, clinic or hospital, as a member or as staff
     1 Account    (account and org) sign in with an email code
     2 Organization (org) who you are there, what kind of place it is, and the tools for it
     3 About you  basic details, every one optional, each saying why Myo asks
     4 Labs       skip · type a few · upload a report · connect a health record
     5 Medical records  nothing to add · a quick list · the full history · import from a health record
     6 More       wearables, how you live, goals, care team, analytics: when you need them
     7 Done       what Myo has, where each part is kept, and the next rung up
   Choice and control: on account rungs, basic details, lab results and medical history each stay on this
   device or sync to the member's private account (OS.privacy in js/record.js strips device-only parts from
   every copy that leaves the device). Setup progress is kept in this browser (localStorage myo-setup); the
   rung chosen is mirrored into the member's state as s.access. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-setup';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; } };
  const S = Object.assign({ step: 'intro', level: '', labMode: '', recMode: '', units: 'metric', draft: null }, load());
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ step: S.step, level: S.level, labMode: S.labMode, recMode: S.recMode, units: S.units })); } catch { /* memory only */ } };

  /* ── the ladder: simplest first ── */
  const LEVELS = [
    { k: 'look', n: 1, t: 'Look around first', sub: 'No details, no sign-in', d: 'Explore Myo with a sample member. Nothing about you is asked or saved.', gets: ['Every page, with example data', 'Start with your own data whenever you like'] },
    { k: 'device', n: 2, t: 'Just me, on this device', sub: 'No account, no email', d: 'Myo keeps what you enter in this browser only. Nobody else can see it, including us.', gets: ['Your own scores and daily plan', 'Labs and medical history read on this device', 'Add an account later without losing anything'], rec: true },
    { k: 'account', n: 3, t: 'Me, on all my devices', sub: 'An email code, no password', d: 'Sign in with a one-time code so Myo follows you to your phone and computer. You choose what syncs.', gets: ['Everything on rung 2', 'Sync to a private account only you can read', 'Oura and WHOOP sync'] },
    { k: 'org', n: 4, t: 'With my club, clinic or hospital', sub: 'For members and staff', d: 'For wellness clubs, gyms, clinics, hospitals and longevity programs: bring records in, share with your team, or run Myo for your members.', gets: ['Everything on rung 3', 'Connect a hospital record, share with your coach or clinician', 'Staff tools for organizations'] }
  ];
  const lvl = (k) => LEVELS.find((l) => l.k === k) || null;
  const STEP_T = { intro: 'Welcome', account: 'Sign in', org: 'Organization', basics: 'About you', labs: 'Labs', records: 'Medical records', more: 'Add more', done: 'Done' };
  const flow = (level) => level === 'look' ? ['intro'] : level === 'device' ? ['intro', 'basics', 'labs', 'records', 'more', 'done']
    : level === 'org' ? ['intro', 'account', 'org', 'basics', 'labs', 'records', 'more', 'done'] : ['intro', 'account', 'basics', 'labs', 'records', 'more', 'done'];
  const synced = () => S.level === 'account' || S.level === 'org';
  const signedIn = () => !!(OS.auth && OS.auth.user) || OS.Persist.mode === 'account' || OS.Persist.mode === 'cloud';
  const IN_CLAUDE = !!(window.claude && window.claude.use);

  /* ── what the member has so far ── */
  const rec = (s) => (OS.record ? OS.record.R(s) : { labs: {}, hist: { conditions: [], meds: [], allergies: [], procedures: [], family: [], vaccines: [] }, localOnly: false });
  function have(s) {
    const p = s.profile || {}, R = rec(s), h = R.hist;
    const labs = (s.markers || []).filter((m) => OS.hasValue(m)).length + Object.keys(R.labs || {}).filter((k) => (R.labs[k] || []).length).length;
    const items = ['conditions', 'meds', 'allergies', 'procedures', 'family', 'vaccines'].reduce((a, k) => a + ((h[k] || []).length), 0);
    const W = s.wear || {}, wear = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).some((k) => W[k] && W[k].days && W[k].days.length);
    return { basics: !p.unset || !!p.name, labs, items, reviewed: !!h.reviewed, wear };
  }
  const consent = (s) => s.consent || {};
  const where = (s, k) => (k === 'records' ? (rec(s).localOnly ? 'device' : 'sync') : consent(s)[k] === 'device' ? 'device' : 'sync');

  /* ── pieces ── */
  const f = (id, label, input, why = '') => `<label class="field" for="${id}"><span>${label}</span>${input}${why ? `<small class="su-why">${esc(why)}</small>` : ''}</label>`;
  function stepper(st) {
    const L = flow(S.level), i = L.indexOf(st);
    if (!S.level || L.length < 2) return '';
    return `<ol class="su-steps" aria-label="Setup steps">${L.map((k, n) => `<li class="${n < i ? 'is-done' : n === i ? 'is-on' : ''}" ${n === i ? 'aria-current="step"' : ''}>${n < i ? `<button class="link" data-act="su-go" data-to="${k}">${esc(STEP_T[k])}</button>` : `<span>${esc(STEP_T[k])}</span>`}</li>`).join('')}</ol>`;
  }
  function nav(st, opts = {}) {
    const L = flow(S.level), i = L.indexOf(st), prev = L[i - 1], next = L[i + 1];
    return `<div class="su-nav">${prev ? `<button class="btn ghost" data-act="su-go" data-to="${prev}">Back</button>` : '<span></span>'}
      <span class="row">${opts.skip && next ? `<button class="link small" data-act="su-go" data-to="${next}">Skip for now</button>` : ''}${next ? `<button class="btn" data-act="su-go" data-to="${next}">${esc(opts.nextLabel || 'Continue')}</button>` : ''}</span></div>`;
  }
  const storeToggle = (s, k, what) => synced() ? `<label class="rc-switch su-store" for="su-store-${k}"><input id="su-store-${k}" type="checkbox" ${k === 'records' ? 'data-change="rc-local"' : `data-change="su-store" data-k="${k}"`} ${where(s, k) === 'device' ? 'checked' : ''}><span><b>Keep my ${what} on this device only</b><span class="small muted block">${where(s, k) === 'device' ? `On: your ${what} never leave this device, even when you're signed in. They won't appear on your other devices.` : `Off: your ${what} sync to your private account, which only you can read.`}</span></span></label>` : '';
  const card = (inner, cls = '') => `<section class="card su-card ${cls}">${inner}</section>`;

  /* ── 0 Welcome: what Myo is, and the ladder ── */
  function intro(s) {
    const pl = OS.onboard && OS.onboard.plan ? OS.onboard.plan() : null;
    return `<section class="su-hero"><p class="eyebrow">Welcome to Myo</p><h1>Your body's operating system, on your terms</h1>
        <p class="su-lead">Myo reads what you choose to give it (basic details, lab results, medical records, wearables) and turns it into scores and a daily plan. Start as simply as you like and add more only when you need it.</p>
        <ul class="su-promise"><li>${icon('lock', 16)}<span>Every detail is optional, and you choose where each part is kept.</span></li><li>${icon('check', 16)}<span>Start without an account. Add one later and keep everything.</span></li><li>${icon('shield', 16)}<span>For wellness, not diagnosis. Myo never starts, stops or doses medicines.</span></li></ul>
        ${pl ? `<p class="small">Your first week from the start page is ready. <a href="#welcome">See your week</a></p>` : ''}</section>
      <section aria-labelledby="su-how"><h2 id="su-how" class="su-h2">How would you like to use Myo?</h2><p class="small muted">From simplest to most connected. You can move up or down any time from Profile.</p>
        <ol class="su-ladder">${LEVELS.map((L) => `<li class="su-rung ${S.level === L.k ? 'is-on' : ''} ${L.rec ? 'is-rec' : ''}"><button class="su-rung-b" data-act="su-level" data-l="${L.k}" aria-pressed="${S.level === L.k}">
          <span class="su-rung-n num" aria-hidden="true">${L.n}</span><span class="su-rung-t"><b>${esc(L.t)}</b><span class="small muted">${esc(L.sub)}${L.rec ? ' · good place to start' : ''}</span></span>
          <span class="su-rung-d small">${esc(L.d)}</span><ul class="su-gets">${L.gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></button></li>`).join('')}</ol>
        <p class="fine">${esc(OS.TERMS)} Choosing a way to use Myo means you agree to this and to the <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.</p>
        ${s.sample ? '<p class="fine">Rungs 2 to 4 start an empty Myo with your own data; the sample member is cleared from this device. You can bring it back from Profile.</p>' : ''}</section>`;
  }

  /* ── 1 Sign in ── */
  function account(s) {
    const u = OS.auth && OS.auth.user;
    const head = `<div class="card-h"><h2>${u || OS.Persist.mode === 'account' ? 'You’re signed in' : 'Sign in with an email code'}</h2>${pill(signedIn() ? 'good' : 'muted', signedIn() ? 'Signed in' : 'Not yet')}</div>`;
    const body = IN_CLAUDE ? `<p class="small">Inside Claude, Myo already saves to your Claude account, privately. Continue to set up.</p>`
      : `<p class="small">No password: Myo emails you a code, and the same code creates your account the first time. Already have an account? Sign in the same way and your data comes back.</p>${OS.auth ? OS.auth.card({ compact: true }) : '<p class="small muted">Sign-in isn’t available in this version of Myo.</p>'}`;
    return card(head + body) + `<p class="fine">Prefer not to sign in? <button class="link small" data-act="su-level" data-l="device">Use Myo on this device only</button> instead. You can add an account later.</p>` + nav('account', { nextLabel: signedIn() ? 'Continue' : 'Continue without signing in' });
  }

  /* ── 2 Organization ── */
  const ORG_TYPES = [['club', 'Wellness club or gym'], ['clinic', 'Clinic or practice'], ['hospital', 'Hospital or health system'], ['program', 'Longevity or performance program'], ['employer', 'Employer or insurer'], ['other', 'Something else']];
  function org(s) {
    const O = s.org || {}, staff = O.rel === 'staff', role = OS.roles && OS.roles.role ? OS.roles.role : 'member';
    const form = `<form data-submit="su-org" class="stack-sm"><fieldset class="su-choice"><legend>You are</legend>
        <label><input type="radio" name="rel" value="member" ${O.rel !== 'staff' ? 'checked' : ''}> A member, client or patient</label>
        <label><input type="radio" name="rel" value="staff" ${staff ? 'checked' : ''}> Staff: a coach, clinician or manager</label></fieldset>
      <div class="form-grid">${f('su-org-type', 'What kind of place is it?', `<select id="su-org-type" name="type"><option value="">Choose…</option>${ORG_TYPES.map(([v, l]) => `<option value="${v}" ${O.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('su-org-name', 'Its name (optional)', `<input id="su-org-name" name="name" maxlength="80" value="${esc(O.name || '')}" autocomplete="organization">`, 'Kept with your Myo so you remember where it came from. Myo doesn’t contact them.')}</div>
      <button class="btn sm">Save</button></form>`;
    const memberTools = [['adopt', 'Bring in your hospital or clinic record', 'Connect a health record that uses SMART on FHIR, or import a FHIR file.', 'link'], ['report', 'Share a summary with your coach or clinician', 'A printable summary you choose to hand over.', 'report'], ['care', 'Care team and visits', 'Your team, appointments and visit prep in one calendar.', 'calendar'], ['wearables', 'Your club’s devices and your wearables', 'Oura, WHOOP and phone health feed your daily readiness.', 'wearable'], ['connect', 'Let them log sessions into your Myo', 'Integrations › API: create a key that can only add sessions, give it to them, revoke it any time.', 'link']];
    const staffTools = [['facility', 'Facility OS', 'Your recovery suite, member safety screens, sessions sent to members’ own Myo, and every integration for your kind of facility.', 'work'], ['adopt', 'Myo for organizations', 'Markets, the data standards each one asks for, record connect and export, and the pilot kit.', 'work'], ['consult', 'Longevity consulting', 'Grade your program’s tests, run the member journey, check outcomes and claims.', 'consult'], ['cases', 'Case assessment', 'Assess a member step by step, with sources. Coach role or higher.', 'cases'], ['academy', 'Myo Academy', 'Staff training and a certificate. Coach role or higher.', 'academy']];
    const tools = (L) => `<ul class="su-tools">${L.map(([r, t, d, ic]) => `<li><a href="#${r}"${r === 'connect' ? ' data-act="su-api"' : ''}><span class="su-ic">${icon(ic, 18)}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span></a></li>`).join('')}</ul>`;
    const roleNote = staff ? `<div class="banner" role="note"><strong>Your Myo role: ${esc((OS.roles && OS.roles.LABEL && OS.roles.LABEL[role]) || 'Member')}.</strong> ${role === 'member' ? `Coach and clinician tools open once a Myo admin gives your account a staff role. Send them the email you signed in with${OS.auth && OS.auth.user && OS.auth.user.email ? ` (${esc(OS.auth.user.email)})` : ''}; they set it on Profile under Staff roles.` : 'Your staff tools are open.'}</div>` : '';
    return card(`<div class="card-h"><h2>Your club, clinic or hospital</h2></div>${form}`)
      + (O.rel ? card(`<div class="card-h"><h2>${staff ? 'Tools for running Myo with your members' : 'What you can do with them'}</h2></div>${roleNote}${tools(staff ? staffTools : memberTools)}
        <p class="fine">${staff ? 'One organization account that holds all your members isn’t in Myo yet. Today each member keeps their own Myo and chooses what to share with you. Ask about a pilot from the Pilot kit.' : 'Myo doesn’t link your account to an organization automatically. You choose what to share, each time.'}</p>`) : '')
      + nav('org', { skip: true });
  }

  /* ── 3 About you ── */
  const GOALS = [['cut', 'Lose fat'], ['recomp', 'Get fitter and healthier'], ['gain', 'Build muscle']];
  const ACT = [[1.375, 'Light: mostly sitting'], [1.55, 'Moderate: on my feet or training 3 days a week'], [1.725, 'High: training most days'], [1.9, 'Athlete']];
  function basics(s) {
    const p = s.profile, D = S.draft || {}, set = !p.unset, us = S.units === 'us', F = p.filled || {};
    const v = (k, cur) => (D[k] != null ? D[k] : (set || F[k]) && cur != null ? cur : '');
    const cm = v('h', p.heightCm), kg = v('w', p.weightKg);
    const ftIn = cm !== '' ? [Math.floor(cm / 30.48), Math.round((cm / 2.54) % 12)] : ['', ''];
    const tg = !p.unset ? OS.targets(p) : null;
    const sexV = D.sex != null ? D.sex : p.sexUnset || p.unset ? '' : p.sex;
    return card(`<div class="card-h"><h2>About you</h2><span class="muted small">Every field is optional</span></div>
      <p class="small">Fill in only what you’re happy to share. Each answer says what Myo uses it for. Leave any blank and Myo uses a neutral adult default until you add it.</p>
      <div class="seg sm su-units" role="group" aria-label="Units"><button class="${us ? '' : 'on'}" data-act="su-units" data-u="metric" aria-pressed="${!us}">cm and kg</button><button class="${us ? 'on' : ''}" data-act="su-units" data-u="us" aria-pressed="${us}">feet and pounds</button></div>
      <form data-submit="su-basics" class="form-grid su-basics" id="su-basics">
        ${f('su-name', 'What should Myo call you?', `<input id="su-name" name="name" autocomplete="nickname" maxlength="40" placeholder="A first name or nickname" value="${esc(D.name != null ? D.name : p.name || '')}">`, 'Only used to greet you. A nickname is fine.')}
        ${f('su-age', 'Age', `<input id="su-age" name="age" type="number" inputmode="numeric" min="18" max="110" value="${esc(v('age', p.age))}">`, 'Sets reference ranges and your biological-age comparisons.')}
        <fieldset class="su-choice su-sex"><legend>Sex, for reference ranges</legend>
          ${[['F', 'Female'], ['M', 'Male'], ['', 'Not now']].map(([k, l]) => `<label><input type="radio" name="sex" value="${k}" ${sexV === k ? 'checked' : ''}> ${l}</label>`).join('')}
          <small class="su-why">Some lab ranges and calorie targets differ by sex. Until you choose, Myo uses the male ranges; change it any time.</small></fieldset>
        ${us ? `<div class="su-pair">${f('su-ft', 'Height, feet', `<input id="su-ft" name="ft" type="number" inputmode="numeric" min="3" max="8" value="${esc(D.ft != null ? D.ft : ftIn[0])}">`)}${f('su-in', 'inches', `<input id="su-in" name="in" type="number" inputmode="numeric" min="0" max="11" value="${esc(D.in != null ? D.in : ftIn[1])}">`)}</div>
          ${f('su-lb', 'Weight (lb)', `<input id="su-lb" name="lb" type="number" inputmode="decimal" step="0.5" min="60" max="770" value="${esc(D.lb != null ? D.lb : kg !== '' ? Math.round(kg * 2.20462) : '')}">`, 'Height and weight set your calorie and protein targets.')}`
          : `${f('su-h', 'Height (cm)', `<input id="su-h" name="h" type="number" inputmode="numeric" min="90" max="250" value="${esc(cm)}">`)}${f('su-w', 'Weight (kg)', `<input id="su-w" name="w" type="number" inputmode="decimal" step="0.1" min="25" max="350" value="${esc(kg)}">`, 'Height and weight set your calorie and protein targets.')}`}
        ${f('su-goal', 'Main goal', `<select id="su-goal" name="goal">${GOALS.map(([k, l]) => `<option value="${k}" ${(D.goal || p.goal) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('su-act', 'How active you are', `<select id="su-act" name="act">${ACT.map(([k, l]) => `<option value="${k}" ${Number(D.act || p.activity) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        <div class="form-end"><button class="btn">Save</button></div></form>
      ${tg ? `<p class="su-result" role="status">${icon('check', 16)} Your daily targets: <b class="num">${OS.fmt(tg.kcal)} kcal</b> and <b class="num">${tg.p} g protein</b>.</p>` : ''}
      ${storeToggle(s, 'basics', 'basic details')}`) + nav('basics', { skip: true });
  }

  /* ── 4 Labs ── */
  const QUICK = ['ldl', 'hdl', 'tg', 'apob', 'a1c', 'glu', 'crp', 'vitd', 'ferr', 'tsh'];
  function labs(s) {
    const H = have(s), m = S.labMode;
    const opts = [['none', 'I don’t have any yet', 'Skip for now. Any recent blood test works later, even an old one.'], ['type', 'Type a few numbers', 'The ten results that move your scores most.'], ['upload', 'Upload a report', 'A PDF, CSV or pasted text, read on this device.'], ['connect', 'Connect a health record', 'From a hospital or clinic portal that uses SMART on FHIR.']];
    let body = '';
    if (m === 'none') body = `<p class="small">That’s fine. Myo works without labs: readiness, training, food and life still score. When you have a blood test, come back here or open the <a href="#record">Health record</a>.</p>`;
    if (m === 'type') {
      const rows = QUICK.map((id) => (s.markers || []).find((x) => x.id === id)).filter(Boolean);
      body = `<form data-submit="rc-save" class="rc-form"><ul class="rc-list su-quick">${rows.map((x) => `<li class="rc-row"><div class="rc-name"><b>${esc(x.name)}</b><span class="muted small">${esc(x.unit)}${OS.hasValue(x) ? ` · now ${esc(x.value)}` : ''}</span></div><label class="sr" for="rc-in-${x.id}">${esc(x.name)}</label><input id="rc-in-${x.id}" class="rc-in" name="${x.id}" type="number" step="any" inputmode="decimal" placeholder="value"></li>`).join('')}</ul>
        <div class="row rc-foot">${f('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Save results</button></div></form>
        <p class="fine">Type only the ones you have. More panels (hormones, thyroid, kidney, blood count) are in the <a href="#record">Health record</a>.</p>`;
    }
    if (m === 'upload') body = `<form data-submit="labs-import" class="stack-sm"><label class="field" for="rc-lab-file"><span>Lab report (PDF, CSV or text)</span><input id="rc-lab-file" type="file" accept=".pdf,.csv,.txt,text/plain,application/pdf" data-change="labs-file"></label>
        <label class="field" for="labs-text"><span>Or paste rows, one per line: name, value</span><textarea id="labs-text" rows="5" placeholder="LDL cholesterol, 118&#10;HbA1c, 5.4&#10;Vitamin D, 32"></textarea></label>
        ${f('rc-lab-d', 'Date of the blood draw', `<input id="rc-lab-d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Import</button></form>
        <p class="fine">The file is read in this browser; it isn’t uploaded anywhere. Check the rows Myo found before you import.</p>`;
    if (m === 'connect') body = `<p class="small">Many hospital and clinic portals let you share your record with an app through SMART on FHIR. Myo asks the portal for read-only access to your results and history; you sign in on the portal’s own page, and can revoke access there.</p>
        <a class="btn ghost sm" href="#adopt" data-act="su-adopt">Connect a health record</a>`;
    return card(`<div class="card-h"><h2>Lab results</h2>${H.labs ? pill('good', `${H.labs} result${H.labs === 1 ? '' : 's'}`) : pill('muted', 'None yet')}</div>
      <p class="small">Labs give Myo your biology score and the plan built from it. Pick the simplest way that works for you.</p>
      <div class="su-opts" role="group" aria-label="How to add labs">${opts.map(([k, t, d]) => `<button class="su-opt ${m === k ? 'is-on' : ''}" data-act="su-labmode" data-m="${k}" aria-pressed="${m === k}"><b>${esc(t)}</b><span class="small muted">${esc(d)}</span></button>`).join('')}</div>
      ${body ? `<div class="su-body">${body}</div>` : ''}
      ${storeToggle(s, 'labs', 'lab results')}
      <p class="fine">A result outside a range is a reason to talk to a clinician, not a diagnosis. Myo pauses plans for any result outside the range it plans around.</p>`) + nav('labs', { skip: true });
  }

  /* ── 5 Medical records ── */
  const QUICK_COND = ['High blood pressure', 'High cholesterol', 'Prediabetes', 'Type 2 diabetes', 'Asthma', 'Underactive thyroid', 'Sleep apnea', 'Depression', 'Anxiety', 'Migraine', 'IBS', 'Osteoarthritis'];
  function records(s) {
    const H = have(s), R = rec(s), h = R.hist, m = S.recMode;
    const opts = [['none', 'Nothing to add', 'No conditions, medicines or allergies to note.'], ['quick', 'A quick list', 'Conditions, medicines and allergies in a minute.'], ['full', 'My full history', 'Add surgery, family history and vaccines too.'], ['import', 'Import from a health record', 'From a hospital or clinic portal, or a FHIR file.']];
    const list = (k, show) => (h[k] || []).length ? `<ul class="rc-items">${h[k].map((x) => `<li><span>${esc(show(x))}</span><button class="lb-del" data-act="rc-del" data-k="${k}" data-id="${esc(x.id)}" aria-label="Remove">${icon('x', 12)}</button></li>`).join('')}</ul>` : '';
    let body = '';
    if (m === 'none') body = `<p class="small">Noted. Mark it reviewed so Myo knows the list is empty on purpose, not missing.</p><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed' : 'Mark as reviewed'}</button>`;
    if (m === 'quick') body = `<div class="su-rec"><h3>Conditions</h3>${list('conditions', (x) => x.name + (x.status === 'resolved' ? ' · resolved' : ''))}
        <div class="chips rc-chips">${QUICK_COND.filter((c) => !h.conditions.some((x) => x.name === c)).map((c) => `<button class="chip-btn" data-act="rc-quick" data-v="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>
        <form data-submit="rc-add" data-k="conditions" class="rc-add">${f('su-c-name', 'Another condition', '<input id="su-c-name" name="name" maxlength="80" required>')}<input type="hidden" name="since" value=""><input type="hidden" name="status" value="active"><button class="btn ghost sm">Add</button></form></div>
      <div class="su-rec"><h3>Medicines you take</h3>${list('meds', (x) => x.name + (x.dose ? ` · ${x.dose}` : ''))}
        <form data-submit="rc-add" data-k="meds" class="rc-add">${f('su-m-name', 'Medicine', '<input id="su-m-name" name="name" maxlength="80" required>')}${f('su-m-dose', 'As on the label', '<input id="su-m-dose" name="dose" maxlength="80">')}<input type="hidden" name="why" value=""><button class="btn ghost sm">Add</button></form></div>
      <div class="su-rec"><h3>Allergies</h3>${list('allergies', (x) => x.what + (x.reaction ? ` · ${x.reaction}` : ''))}
        <form data-submit="rc-add" data-k="allergies" class="rc-add">${f('su-a-what', 'Allergic to', '<input id="su-a-what" name="what" maxlength="80" required>')}${f('su-a-re', 'Reaction', '<input id="su-a-re" name="reaction" maxlength="80">')}<button class="btn ghost sm">Add</button></form></div>
      <div class="row"><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed again today' : 'That’s everything: mark reviewed'}</button></div>
      <p class="fine">Myo keeps medicines for your medical ID and visit sheet. It never suggests starting, stopping or changing one.</p>`;
    if (m === 'full') body = `<p class="small">The Health record has every list: conditions, surgery and procedures, medicines, allergies, family history and vaccines, plus how you live and what you were born with.</p><button class="btn ghost sm" data-act="su-record" data-t="hist">Open my full medical history</button>`;
    if (m === 'import') body = `<p class="small">Connect a portal that uses SMART on FHIR, or import a FHIR file you downloaded from it. You see what Myo found before anything is saved.</p><a class="btn ghost sm" href="#adopt" data-act="su-adopt">Import from a health record</a>`;
    return card(`<div class="card-h"><h2>Medical records</h2>${H.items ? pill('good', `${H.items} item${H.items === 1 ? '' : 's'}`) : H.reviewed ? pill('good', 'Reviewed') : pill('muted', 'Not yet')}</div>
      <p class="small">Conditions, medicines and allergies keep your medical ID current and keep Myo’s plans safe for you. Share as much or as little as you like.</p>
      <div class="su-opts" role="group" aria-label="How to add medical records">${opts.map(([k, t, d]) => `<button class="su-opt ${m === k ? 'is-on' : ''}" data-act="su-recmode" data-m="${k}" aria-pressed="${m === k}"><b>${esc(t)}</b><span class="small muted">${esc(d)}</span></button>`).join('')}</div>
      ${body ? `<div class="su-body">${body}</div>` : ''}
      ${synced() ? storeToggle(s, 'records', 'medical history') : '<p class="fine">On this device only: your medical history never leaves this browser.</p>'}`) + nav('records', { skip: true });
  }

  /* ── 6 More, when you need it ── */
  function more(s) {
    const H = have(s), E = rec(s).extr || {}, extrN = Object.keys(E).filter((k) => E[k] != null && E[k] !== '').length;
    const items = [
      ['wearables', 'wearable', 'A wearable or your phone’s health app', 'Sleep, HRV and resting heart rate set your daily readiness.', H.wear ? 'Connected' : ''],
      ['su-extr', 'env', 'How you live', 'Work, sleep timing, food, alcohol, stress and your surroundings: the biggest levers you control.', extrN ? `${extrN} answered` : ''],
      ['compass', 'compass', 'Goals', 'Turn what you want into a weekly plan.', ''],
      ['care', 'calendar', 'Care team and appointments', 'Who looks after you, and visit prep.', ''],
      ['bodycheck', 'scale', 'A full body check', 'BMI, body fat, vitals and simple fitness tests at home.', '']
    ];
    return card(`<div class="card-h"><h2>Add more when you need it</h2><span class="muted small">All optional</span></div>
      <p class="small">Nothing here is needed to start. Each one makes Myo more personal; come back any time.</p>
      <ul class="su-tools">${items.map(([r, ic, t, d, st]) => `<li><a href="${r === 'su-extr' ? '#record' : '#' + r}" ${r === 'su-extr' ? 'data-act="su-record" data-t="extr"' : ''}><span class="su-ic">${icon(ic, 18)}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span>${st ? pill('good', st) : ''}</a></li>`).join('')}</ul>
      ${OS.analytics && OS.analytics.row ? `<div class="su-an">${OS.analytics.row()}</div>` : ''}`) + nav('more', { nextLabel: 'Finish' });
  }

  /* ── 7 Done ── */
  function done(s, sc) {
    const H = have(s), L = lvl(S.level) || LEVELS[1], up = LEVELS[L.n] || null;
    const place = (k) => (!synced() ? 'This device' : where(s, k) === 'device' ? 'This device only' : signedIn() ? 'Synced to your account' : 'This device until you sign in');
    const row = (t, ok, detail, k) => `<li><span class="su-ok ${ok ? 'on' : ''}" aria-hidden="true">${ok ? icon('check', 14) : ''}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(detail)}</span></span>${k ? `<span class="small muted su-place">${esc(place(k))}</span>` : ''}</li>`;
    return card(`<div class="card-h"><h2>You’re set up</h2>${pill('good', `Rung ${L.n}: ${L.t}`)}</div>
      <dl class="su-score"><div><dt>Myo Score</dt><dd class="num">${OS.dash(sc.mk)}</dd></div><div><dt>Readiness</dt><dd class="num">${OS.dash(sc.readiness)}</dd></div></dl>
      <ul class="su-sum">${row('About you', H.basics, H.basics ? 'Targets and reference ranges are yours' : 'Neutral defaults until you add them', 'basics')}
        ${row('Lab results', H.labs > 0, H.labs ? `${H.labs} result${H.labs === 1 ? '' : 's'}` : 'None yet', 'labs')}
        ${row('Medical records', H.items > 0 || H.reviewed, H.items ? `${H.items} item${H.items === 1 ? '' : 's'}` : H.reviewed ? 'Reviewed: nothing to note' : 'Not yet', 'records')}
        ${row('Wearable', H.wear, H.wear ? 'Connected' : 'Not connected', '')}</ul>
      ${up ? `<div class="su-up"><div><b>Next rung up: ${esc(up.t)}</b><span class="small muted block">${esc(up.d)}</span></div><button class="btn ghost sm" data-act="su-level" data-l="${up.k}">Move up</button></div>` : ''}
      <div class="row su-end"><button class="btn" data-act="su-finish">Go to Today</button><button class="link small" data-act="su-go" data-to="intro">Change how I use Myo</button></div>`);
  }

  OS.register('setup', {
    title: 'Get started', icon: 'home', hidden: true,
    render(s, sc) {
      const L = flow(S.level);
      if (!L.includes(S.step)) S.step = 'intro';
      const st = S.step, sample = s.sample && st !== 'intro';
      const body = { intro, account, org, basics, labs, records, more, done }[st](s, sc);
      return `<div class="su">${st === 'intro' ? '' : `<header class="su-head"><p class="eyebrow">Get started · ${esc((lvl(S.level) || {}).t || '')}</p><h1>${esc(STEP_T[st])}</h1></header>`}
        ${stepper(st)}${sample ? (OS.sampleBanner ? OS.sampleBanner(s) : '') : ''}${body}</div>`;
    }
  });

  /* ── actions ── */
  const go = (to) => { S.step = to; S.draft = null; keep(); OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; const h = document.querySelector('#view h1, #view h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch { /* old browsers */ } } };
  // the member's own empty Myo replaces the sample, keeping what they've agreed to and chosen
  function ownData() {
    const old = OS.state;
    if (!old.sample) return;
    OS.state = Object.assign(OS.blank(), { termsAccepted: old.termsAccepted, welcomed: old.welcomed, access: old.access, consent: old.consent });
    if (OS.record) OS.record.R(OS.state).localOnly = true;   // medical history starts on this device only; the member can change it
    OS.Persist.save(OS.state);
  }
  OS.act('su-level', (el) => {
    const k = el.dataset.l; if (!lvl(k)) return;
    const now = new Date().toISOString();
    S.level = k;
    OS.update((s) => { if (!s.termsAccepted) s.termsAccepted = now; s.access = { level: k, at: now }; if (k === 'look') s.welcomed = now; }, { keepSample: true, render: false });
    if (k === 'look') { keep(); OS.go('today'); OS.toast('You’re exploring the sample member. Start with your own data any time from Get started.'); return; }
    if (k === 'device') { ownData(); if (OS.auth && OS.auth.user) OS.toast('You’re still signed in, so Myo keeps syncing. Sign out on Profile to keep everything on this device.'); }
    // account rungs keep the sample until sign-in finishes, so a returning member's own data can come back first
    const L = flow(k), at = L.indexOf(S.step);
    go(S.step === 'done' || at < 1 ? L[1] : S.step);
  });
  OS.act('su-go', (el) => { const to = el.dataset.to; if (flow(S.level).includes(to)) { if (synced() && OS.state.sample && to !== 'intro' && to !== 'account') ownData(); go(to); } });
  OS.act('su-units', (el) => { const fm = document.getElementById('su-basics'); if (fm) { const D = {}; ['name', 'age', 'h', 'w', 'ft', 'in', 'lb', 'goal', 'act'].forEach((n) => { if (fm.elements[n]) D[n] = fm.elements[n].value; }); const sx = fm.querySelector('input[name=sex]:checked'); if (sx) D.sex = sx.value; if (D.ft !== undefined || D.lb !== undefined) { if (D.ft !== '') D.h = String(Math.round((+D.ft * 12 + (+D.in || 0)) * 2.54)); if (D.lb !== '') D.w = String(Math.round((+D.lb / 2.20462) * 10) / 10); } else { if (D.h !== '') { D.ft = String(Math.floor(+D.h / 30.48)); D.in = String(Math.round((+D.h / 2.54) % 12)); } if (D.w !== '') D.lb = String(Math.round(+D.w * 2.20462)); } S.draft = D; } S.units = el.dataset.u === 'us' ? 'us' : 'metric'; keep(); OS.render(); });
  OS.act('su-basics', (fm) => {
    const E = fm.elements, n = (k) => (E[k] && E[k].value !== '' && Number.isFinite(+E[k].value) ? +E[k].value : null);
    let h = n('h'), w = n('w');
    if (S.units === 'us') { const ft = n('ft'), inch = n('in'), lb = n('lb'); h = ft != null ? Math.round((ft * 12 + (inch || 0)) * 2.54) : null; w = lb != null ? Math.round((lb / 2.20462) * 10) / 10 : null; }
    const age = n('age'), sx = fm.querySelector('input[name=sex]:checked'), sex = sx ? sx.value : '';
    if (age != null && (age < 18 || age > 110)) { OS.toast('Myo is for adults: enter an age from 18 to 110, or leave it blank.'); return; }
    if (h != null && (h < 90 || h > 250)) { OS.toast('Check your height: that isn’t possible.'); return; }
    if (w != null && (w < 25 || w > 350)) { OS.toast('Check your weight: that isn’t possible.'); return; }
    ownData();
    OS.update((s) => {
      const p = s.profile, name = E.name.value.trim().slice(0, 40);
      p.name = name; p.initials = name ? name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase() : '';
      if (age != null) p.age = Math.round(age);
      if (h != null) p.heightCm = h;
      if (w != null) p.weightKg = w;
      if (sex === 'F' || sex === 'M') { p.sex = sex; delete p.sexUnset; } else p.sexUnset = true;
      p.goal = E.goal.value; p.activity = +E.act.value || 1.55; p.units = S.units;
      p.filled = Object.assign({}, p.filled, age != null ? { age: true } : {}, h != null ? { h: true } : {}, w != null ? { w: true } : {});
      if (p.filled.age && p.filled.h && p.filled.w) delete p.unset; else p.unset = true;
      s.sample = false;
    });
    S.draft = null;
    const p = OS.state.profile;
    OS.toast(p.unset ? 'Saved. Add age, height and weight when you’re ready for your own targets.' : `Saved. Your targets: ${OS.fmt(OS.targets(p).kcal)} kcal and ${OS.targets(p).p} g protein a day.`);
  });
  OS.change('su-store', (el) => {
    const k = el.dataset.k; if (!['basics', 'labs'].includes(k)) return;
    OS.update((s) => { s.consent = Object.assign({}, s.consent, { [k]: el.checked ? 'device' : 'sync' }); }, { keepSample: true });
    OS.toast(el.checked ? `Your ${k === 'basics' ? 'basic details stay' : 'lab results stay'} on this device only` : `Your ${k === 'basics' ? 'basic details' : 'lab results'} will sync to your account when you’re signed in`);
  });
  OS.act('su-labmode', (el) => { S.labMode = el.dataset.m; keep(); OS.render(); });
  OS.act('su-recmode', (el) => { S.recMode = el.dataset.m; keep(); OS.render(); });
  OS.act('su-record', (el) => { if (OS.record && OS.record.openTab) OS.record.openTab(el.dataset.t); OS.go('record'); });
  OS.act('su-api', (el, e) => { if (e) e.preventDefault(); if (OS.connect && OS.connect.open) OS.connect.open('api'); else OS.go('connect'); });
  OS.act('su-adopt', () => { if (OS.adopt && OS.adopt.state) OS.adopt.state.tab = 'connect'; OS.go('adopt'); });
  OS.act('su-org', (fm) => {
    const E = fm.elements, rel = (fm.querySelector('input[name=rel]:checked') || {}).value === 'staff' ? 'staff' : 'member';
    const type = ORG_TYPES.some(([v]) => v === E.type.value) ? E.type.value : '';
    OS.update((s) => { s.org = { rel, type, name: E.name.value.trim().slice(0, 80), at: dayKey() }; }, { keepSample: true });
    OS.toast(rel === 'staff' ? 'Saved. Your staff tools are below.' : 'Saved. Here’s what you can do with them.');
  });
  OS.act('su-finish', () => { OS.update((s) => { s.welcomed = s.welcomed || new Date().toISOString(); s.access = Object.assign({}, s.access, { level: S.level || 'device', done: dayKey() }); }, { keepSample: true, render: false }); OS.go('today'); });

  // signing in on the Sign in step: a returning member's data comes back; a new account starts with the member's own empty Myo
  OS.on('auth', () => {
    if (OS.current !== 'setup' || S.step !== 'account' || !(OS.auth && OS.auth.user)) return;
    setTimeout(() => {
      if (OS.state.sample) ownData();
      const back = OS.state.access && OS.state.access.done;
      const L = flow(S.level);
      S.step = back ? 'done' : L[L.indexOf('account') + 1];
      keep(); OS.render();
      if (back) OS.toast('Welcome back. Your Myo is here.');
    }, 0);
  });

  // Profile: how you use Myo and where each part is kept
  function profileCard(s) {
    const L = lvl((s.access && s.access.level) || S.level), syn = L && (L.k === 'account' || L.k === 'org');
    const pl = (k) => (!syn ? 'This device' : where(s, k) === 'device' ? 'This device only' : 'Your account');
    return `<section class="card su-pcard"><div class="card-h"><h2>How you use Myo</h2>${L ? pill('muted', `Rung ${L.n} of 4`) : pill('muted', 'Not chosen')}</div>
      <p class="small">${L ? `<b>${esc(L.t)}.</b> ${esc(L.d)}` : 'You haven’t chosen how to use Myo yet.'}</p>
      ${L && L.k !== 'look' ? `<dl class="dl"><dt>Basic details</dt><dd>${pl('basics')}</dd><dt>Lab results</dt><dd>${pl('labs')}</dd><dt>Medical history</dt><dd>${pl('records')}</dd></dl>` : ''}
      <div class="row"><a class="btn ghost sm" href="#setup" data-act="su-restart">Change how I use Myo</a></div></section>`;
  }
  OS.act('su-restart', (el, e) => { if (e) e.preventDefault(); S.step = 'intro'; keep(); OS.go('setup'); });
  // a remote copy that arrives (another device) carries the rung; mirror it here so the steps match
  OS.on('route', (name) => { if (name === 'setup' && !S.level && OS.state && OS.state.access && lvl(OS.state.access.level)) { S.level = OS.state.access.level; keep(); } });

  OS.setup = { profileCard, levels: LEVELS, level: () => S.level, start(step) { S.step = step || 'intro'; keep(); OS.go('setup'); } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — RECOVERY: Sonosphere sound, heat, cold, light ═══
   Today's recovery prescription from readiness, HRV and today's training; the Sonosphere sound studio
   (Web Audio: layered tones, singing bowls, pink noise, optional binaural beat, breath pacer); evidence-graded
   protocols for sauna, hot bath, cold plunge, cryochamber, contrast, red light, compression, percussion, float,
   PEMF and hyperbaric oxygen; a safety screen; and weekly dose tracking against research targets.
   Claims are kept to what the evidence supports: frequencies are used for comfort, not as treatment. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;

  /* ── data ── */
  const GRADE = { A: ['good', 'Strong evidence'], B: ['good', 'Good evidence'], C: ['warn', 'Limited evidence'], D: ['muted', 'Not supported for wellness'] };
  const MODS = [
    { k: 'sauna', name: 'Finnish sauna', kind: 'heat', dose: '80–100 °C · 15–20 min · 2–4 times a week', how: 'Sit upper bench, leave if dizzy, cool down gradually, drink 500 ml water after.', why: 'Regular sauna use is linked with lower cardiovascular and all-cause mortality in long Finnish cohorts, and builds heat tolerance.', grade: 'B', safety: 'No alcohol. Avoid with unstable heart disease, low blood pressure or pregnancy unless your doctor agrees.' },
    { k: 'infrared', name: 'Infrared sauna', kind: 'heat', dose: '45–60 °C · 20–30 min', how: 'Lower air temperature, longer sessions; same hydration rules.', why: 'Gentler heat; far less research than traditional sauna.', grade: 'C', safety: 'Same cautions as sauna.' },
    { k: 'bath', name: 'Hot bath before bed', kind: 'heat', dose: '40–42 °C · 10–20 min · 1–2 h before bed', how: 'Warm water raises skin temperature, then core temperature drops as you cool, which helps sleep onset.', why: 'A meta-analysis found warm bathing 1–2 hours before bed shortens time to fall asleep.', grade: 'B', safety: 'Get out slowly; skip after alcohol.' },
    { k: 'plunge', name: 'Cold plunge', kind: 'cold', dose: '10–15 °C · 1–5 min · about 11 min a week in total', how: 'Enter slowly, breathe out long, keep hands calm. Rewarm naturally with movement.', why: 'Raises alertness and noradrenaline and eases soreness. Within 4–6 h after strength training it can blunt muscle and strength gains.', grade: 'C', safety: 'Never alone. Avoid with heart disease, Raynaud\'s or cold urticaria. Cold shock can cause gasping: no head dunking.' },
    { k: 'shower', name: 'Cold shower finish', kind: 'cold', dose: '30–90 s at the end of a shower', how: 'Easiest daily cold exposure; build up over a week.', why: 'Small studies show better mood and alertness; little effect on recovery.', grade: 'C', safety: 'Same heart cautions as the plunge.' },
    { k: 'cryo', name: 'Cryochamber (whole-body cryotherapy)', kind: 'cold', dose: '−110 to −140 °C · 2–3 min · supervised', how: 'Dry skin, gloves, socks, ear and nose cover; never with wet skin or clothing.', why: 'Modest short-term relief of muscle soreness; no clear performance benefit. The FDA has not cleared it as a medical treatment.', grade: 'C', safety: 'Frostbite risk. Not with uncontrolled blood pressure, heart disease, pregnancy or cold allergy. Staff must supervise.' },
    { k: 'contrast', name: 'Contrast therapy', kind: 'cold', dose: '3–4 rounds: 3 min hot, 1 min cold', how: 'Finish cold for alertness, warm for sleep.', why: 'Can reduce soreness after hard sessions; mechanism mostly circulation and perception.', grade: 'C', safety: 'Heart cautions for both heat and cold.' },
    { k: 'redlight', name: 'Red and near-infrared light', kind: 'light', dose: '630–670 nm + 810–850 nm · 10–20 cm away · 5–20 min', how: 'Bare skin over the target muscles; 3–5 sessions a week.', why: 'Photobiomodulation shows mixed but promising results for muscle recovery and soreness; quality varies by device and dose.', grade: 'C', safety: 'Protect your eyes. Check medicines that make skin sensitive to light.' },
    { k: 'compression', name: 'Pneumatic compression boots', kind: 'tool', dose: '20–30 min after hard sessions', how: 'Moderate pressure; legs slightly raised.', why: 'Mainly lowers perceived soreness and fatigue.', grade: 'C', safety: 'Not with blood clots, open wounds or poor circulation.' },
    { k: 'percussion', name: 'Percussive massage', kind: 'tool', dose: '1–2 min per muscle group', how: 'Move slowly along the muscle; avoid bone and the front of the neck.', why: 'Short-term gains in range of motion and less soreness.', grade: 'C', safety: 'Not over bruises, clots or recent injuries.' },
    { k: 'float', name: 'Float tank', kind: 'tool', dose: '60 min', how: 'Body-temperature salt water, no light or sound.', why: 'Small studies show lower stress and anxiety for a few days.', grade: 'C', safety: 'Not with open cuts, epilepsy or uncontrolled ear problems.' },
    { k: 'pemf', name: 'PEMF mats', kind: 'tool', dose: 'Per device', how: 'Pulsed electromagnetic fields.', why: 'Some medical uses exist (bone healing); wellness recovery claims are not well supported.', grade: 'D', safety: 'Not with pacemakers or implanted electronics.' },
    { k: 'hbot', name: 'Hyperbaric oxygen', kind: 'tool', dose: 'Medical use only', how: 'Treats decompression sickness, carbon monoxide poisoning and some hard-to-heal wounds under medical care.', why: 'Wellness and recovery use is not supported and carries risks (ear and lung barotrauma, oxygen toxicity).', grade: 'D', safety: 'Only in a clinical hyperbaric centre with a medical referral.' }
  ];
  const MOD_BY = Object.fromEntries(MODS.map((m) => [m.k, m]));
  const TARGET = { heat: 57, cold: 11, sound: 60, light: 3 }; // min/week (light = sessions/week)
  const SCREEN = [['heart', 'Heart disease, a heart rhythm problem or a pacemaker'], ['bp', 'High or low blood pressure that isn\'t controlled'], ['preg', 'Pregnancy'], ['raynaud', 'Raynaud\'s, cold urticaria or poor circulation'], ['seizure', 'Seizures or epilepsy'], ['photo', 'Medicines that make skin sensitive to light']];

  // Sonosphere programs: tone layers (Hz), slow swell rate (Hz), pink noise level, singing bowls, binaural offset
  const SONO = [
    { k: 'downshift', name: 'Downshift', min: 10, breath: [4, 6], layers: [110, 165, 220], drift: 0.08, noise: 0.05, bowls: null, beat: 0, use: 'After training or a stressful day: slow breathing at 6 a minute over warm low tones.' },
    { k: 'sleep', name: 'Deep sleep', min: 20, breath: [4, 7], layers: [55, 82.5, 110], drift: 0.05, noise: 0.12, bowls: null, beat: 0, use: 'In bed with lights out. Breathing slows to about 5 a minute; sound fades over the last minute.' },
    { k: 'bowls', name: 'Singing bowls', min: 12, breath: [5, 5], layers: [130.8], drift: 0.06, noise: 0.03, bowls: [261.6, 329.6, 392, 523.3], beat: 0, use: 'Bowl strikes every 10–14 seconds over a soft drone. A classic sound bath.' },
    { k: 'focus', name: 'Focus', min: 15, breath: null, layers: [200], drift: 0.04, noise: 0.05, bowls: null, beat: 10, use: 'Headphones: a 10 Hz difference between ears over pink noise. Evidence for binaural beats is weak; treat it as a calm background.' },
    { k: 'noise', name: 'Pink noise', min: 30, breath: null, layers: [], drift: 0, noise: 0.28, bowls: null, beat: 0, use: 'Masks background sound for sleep or deep work.' }
  ];

  function ensure(s) {
    if (!s.recovery) s.recovery = { logs: [], screen: {} };
    if (!s.recovery.logs) s.recovery.logs = [];
    if (!s.recovery.screen) s.recovery.screen = {};
    return s.recovery;
  }
  const flagged = (R) => Object.values(R.screen).some(Boolean);
  const kindOf = (k) => (k === 'sound' ? 'sound' : MOD_BY[k] ? MOD_BY[k].kind : 'tool');
  function week(R) {
    const from = dayKey(addDays(new Date(), -6)), t = { heat: 0, cold: 0, sound: 0, light: 0 };
    R.logs.filter((l) => l.d >= from).forEach((l) => { const k = kindOf(l.k); if (k === 'light') t.light += 1; else if (t[k] != null) t[k] += +l.min || 0; });
    return t;
  }

  /* ── today's prescription ── */
  function prescription(s, sc, R) {
    const vt = s.vitals || {}, rd = sc.readiness, hrvLow = vt.hrv && vt.hrvBase && vt.hrv < vt.hrvBase * 0.9;
    const load = OS.trainLoad ? OS.trainLoad() : {}, lifted = Object.values(load).some((v) => v.done > 0.3);
    const safe = !flagged(R), items = [];
    let mode, why;
    if ((rd != null && rd < 60) || hrvLow) {
      mode = 'Downshift day'; why = `${rd == null ? 'HRV' : 'Readiness ' + rd}${hrvLow ? ` and HRV ${vt.hrv} ms below your ${vt.hrvBase} ms base` : ''}: calm the nervous system, skip cold stress.`;
      items.push(['sound', 'Sonosphere · Downshift', '10 min, early evening', 'downshift']);
      if (safe) items.push(['bath', 'Warm bath', '15 min at 40 °C, 90 min before bed']);
      items.push(['redlight', 'Red light', '10 min on tight areas']);
    } else if (lifted) {
      mode = 'Strength day'; why = 'You trained today. Skip cold immersion for 4–6 hours so it doesn\'t blunt the strength signal; use heat and light.';
      if (safe) items.push(['sauna', 'Sauna', '15–20 min at 80–90 °C after training']);
      items.push(['redlight', 'Red light', '10–15 min on the muscles you trained']);
      items.push(['sound', 'Sonosphere · Deep sleep', '20 min in bed', 'sleep']);
    } else {
      mode = 'Balanced day'; why = `${rd == null ? 'No readiness data yet' : 'Readiness ' + rd}: a cold start for alertness, heat later for sleep.`;
      if (safe) items.push(['plunge', 'Cold plunge', '2–3 min at 10–15 °C, morning']);
      if (safe) items.push(['sauna', 'Sauna', '15 min in the evening']);
      items.push(['sound', 'Sonosphere · Singing bowls', '12 min', 'bowls']);
    }
    return { mode, why, items };
  }

  /* ── Sonosphere audio engine (Web Audio; starts only from a tap) ── */
  const SO = { ctx: null, master: null, nodes: [], timers: [], preset: null, t0: 0, vol: 0.6, binaural: false, breath: null, tick: 0 };
  function pinkBuffer(ctx) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926; }
    }
    return buf;
  }
  function strike(ctx, out, f) {
    const t = ctx.currentTime;
    [[1, 0.28], [2.76, 0.1], [5.4, 0.04], [8.93, 0.015]].forEach(([m, a]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 8;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 9 / Math.sqrt(m));
      o.connect(g).connect(out); o.start(t); o.stop(t + 10);
    });
  }
  // stop the session; log it when it ran a minute or more. From a page cleanup (unmounting) never re-render.
  function soStop(logIt, unmounting) {
    SO.timers.forEach((x) => clearTimeout(x)); SO.timers = [];
    if (SO.breath) { clearInterval(SO.breath); SO.breath = null; }
    const p = SO.preset, mins = SO.t0 ? Math.round((Date.now() - SO.t0) / 60000) : 0, ctx = SO.ctx, m = SO.master;
    SO.ctx = null; SO.master = null; SO.nodes = []; SO.preset = null; SO.t0 = 0;
    if (ctx) {
      try { m.gain.cancelScheduledValues(ctx.currentTime); m.gain.setTargetAtTime(0, ctx.currentTime, 0.4); } catch {}
      setTimeout(() => { try { ctx.close(); } catch {} }, 1500);
    }
    if (logIt && p && mins >= 1) OS.update((s) => { ensure(s).logs.push({ d: dayKey(), k: 'sound', min: mins, note: p.name }); }, { keepSample: true, render: !unmounting && OS.current === 'recovery' });
    if (!unmounting) paintPlayer();
  }
  function soStart(k) {
    soStop(true);
    const p = SONO.find((x) => x.k === k); if (!p) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { OS.toast('Sound needs a browser with Web Audio.'); return; }
    const ctx = new AC(), master = ctx.createGain();
    master.gain.value = 0; master.connect(ctx.destination);
    master.gain.linearRampToValueAtTime(SO.vol, ctx.currentTime + 5);
    p.layers.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = i === 0 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = i * 3;
      g.gain.value = 0.16 / (i + 1);
      lfo.frequency.value = (p.drift || 0.05) * (1 + i * 0.37); lg.gain.value = 0.07 / (i + 1);
      lfo.connect(lg).connect(g.gain); o.connect(g).connect(master); o.start(); lfo.start(); SO.nodes.push(o, lfo);
    });
    if (p.noise) {
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = pinkBuffer(ctx); src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.value = p.noise;
      src.connect(lp).connect(g).connect(master); src.start(); SO.nodes.push(src);
    }
    if (p.beat && SO.binaural && ctx.createStereoPanner) {
      [[p.layers[0] || 200, -1], [(p.layers[0] || 200) + p.beat, 1]].forEach(([f, pan]) => { const o = ctx.createOscillator(), g = ctx.createGain(), sp = ctx.createStereoPanner(); o.frequency.value = f; g.gain.value = 0.07; sp.pan.value = pan; o.connect(g).connect(sp).connect(master); o.start(); SO.nodes.push(o); });
    }
    if (p.bowls) {
      const ring = () => { if (!SO.ctx) return; strike(ctx, master, p.bowls[Math.floor(Math.random() * p.bowls.length)]); SO.timers.push(setTimeout(ring, 10000 + Math.random() * 4000)); };
      SO.timers.push(setTimeout(ring, 1500));
    }
    const ms = p.min * 60000;
    SO.timers.push(setTimeout(() => { try { master.gain.setTargetAtTime(0, ctx.currentTime, 8); } catch {} }, Math.max(0, ms - 45000)));
    SO.timers.push(setTimeout(() => { soStop(true); OS.toast(`${p.name} finished · logged ${p.min} min`); }, ms));
    SO.ctx = ctx; SO.master = master; SO.preset = p; SO.t0 = Date.now();
    // breath pacer
    if (p.breath) {
      let phase = 0, left = p.breath[0];
      const beat = () => {
        const orb = document.getElementById('so-orb'), lab = document.getElementById('so-cue');
        left -= 1;
        if (left <= 0) { phase = 1 - phase; left = p.breath[phase]; }
        if (orb) { orb.style.transitionDuration = (phase === 0 ? p.breath[0] : p.breath[1]) + 's'; orb.dataset.phase = phase === 0 ? 'in' : 'out'; }
        if (lab) lab.textContent = phase === 0 ? 'Breathe in' : 'Breathe out';
        paintClock();
      };
      SO.breath = setInterval(beat, 1000);
      const orb = document.getElementById('so-orb'); if (orb) { orb.style.transitionDuration = p.breath[0] + 's'; orb.dataset.phase = 'in'; }
    } else SO.breath = setInterval(paintClock, 1000);
    paintPlayer();
  }
  function paintClock() {
    const el = document.getElementById('so-clock'); if (!el || !SO.preset) return;
    const left = Math.max(0, SO.preset.min * 60 - Math.round((Date.now() - SO.t0) / 1000));
    el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  }
  function paintPlayer() {
    const box = document.getElementById('so-player'); if (!box) return;
    box.innerHTML = playerHTML();
  }
  function playerHTML() {
    const p = SO.preset;
    return `<div class="so-stage ${p ? 'on' : ''}">
        <div class="so-orb-wrap"><div class="so-orb" id="so-orb" data-phase="${p && p.breath ? 'in' : 'idle'}"></div><div class="so-ring"></div><div class="so-ring r2"></div></div>
        <div class="so-now">${p ? `<span class="so-name">${esc(p.name)}</span><b class="num" id="so-clock">${p.min}:00</b><span id="so-cue">${p.breath ? 'Breathe in' : 'Listening'}</span>` : '<span class="so-name">Sonosphere</span><b>Choose a program</b><span>Starts quietly and fades in over 5 seconds</span>'}</div>
      </div>
      <div class="so-ctl">${p ? '<button class="btn" data-act="so-stop">Stop and log</button>' : ''}
        <label class="so-vol" for="so-vol">Volume <input id="so-vol" type="range" min="0" max="1" step="0.05" value="${SO.vol}"></label>
        <label class="ped-use"><input type="checkbox" id="so-bin" ${SO.binaural ? 'checked' : ''}> Headphones (binaural)</label></div>`;
  }

  /* ── view ── */
  OS.register('recovery', {
    title: 'Recovery', icon: 'recovery',
    render(s, sc) {
      const R = ensure(s), rx = prescription(s, sc, R), wk = week(R), flag = flagged(R);
      const bar = (v, t) => `<span class="rc-bar"><i style="width:${Math.min(100, Math.round((v / t) * 100))}%"></i></span>`;
      const logs = R.logs.slice(-8).reverse();
      const mod = (m) => `<article class="rc-mod k-${m.kind}"><div class="rc-mod-h"><b>${esc(m.name)}</b>${pill(...GRADE[m.grade])}</div>
          <p class="rc-dose num">${esc(m.dose)}</p><p class="small">${esc(m.why)}</p>
          <details><summary>How and safety</summary><p class="small">${esc(m.how)}</p><p class="small rc-safe">${icon('biology', 13)} ${esc(m.safety)}</p></details>
          ${m.grade !== 'D' ? `<div class="row"><button class="btn ghost sm" data-act="rc-log" data-k="${m.k}">Log session</button><button class="link small" data-act="rcv-add" data-k="${m.k}">Add to today</button></div>` : '<p class="fine">Myo does not schedule this. Ask a clinician if you have a medical reason.</p>'}</article>`;
      return `${OS.ui.head('Body · recovery protocols', 'Recovery', 'Sound, heat, cold and light, dosed to your readiness and today\'s training.',
        `<div class="hstat"><span>Readiness</span><b class="num">${OS.dash(sc.readiness)}</b></div><div class="hstat"><span>Heat this week</span><b class="num">${wk.heat} min</b></div><div class="hstat"><span>Cold this week</span><b class="num">${wk.cold} min</b></div>`)}
      ${OS.proof ? '<p class="small pf-link"><button class="link" data-act="pf-open" data-k="recovery">Is a recovery protocol working for you? Check it in Insights</button></p>' : ''}
      ${OS.views.techlab ? '<p class="small pf-link"><a href="#techlab">Choosing between recovery and performance technologies, or a center? Performance tech ranks them for you</a></p>' : ''}
      ${flag ? '<div class="banner warn" role="note"><strong>Heat and cold are off your plan.</strong> You ticked a health condition below. Talk to your doctor before sauna, cold plunges or cryotherapy; sound, breathing and light remain.</div>' : ''}
      <div class="grid g-2-1">
        <section class="card rc-rx"><div class="card-h"><h2>Today: ${esc(rx.mode)}</h2><span class="muted small">From readiness, HRV and today's training</span></div>
          <p class="small">${esc(rx.why)}</p>
          <ol class="rc-steps">${rx.items.map(([k, t, d, preset], i) => `<li><span class="rc-n num">${i + 1}</span><div><b>${esc(t)}</b><span class="muted small block">${esc(d)}</span></div>${preset ? `<button class="btn sm" data-act="so-start" data-k="${preset}">${icon('speaker', 14)} Start</button>` : `<button class="btn ghost sm" data-act="rc-log" data-k="${k}">Log</button>`}</li>`).join('')}</ol>
          <button class="link small" data-act="rc-add-all">Add all to today's protocol</button></section>
        <section class="card"><div class="card-h"><h2>This week</h2><span class="muted small">Last 7 days vs research targets</span></div>
          <ul class="rc-week">
            <li><span>Heat</span>${bar(wk.heat, TARGET.heat)}<b class="num">${wk.heat}/${TARGET.heat} min</b></li>
            <li><span>Cold</span>${bar(wk.cold, TARGET.cold)}<b class="num">${wk.cold}/${TARGET.cold} min</b></li>
            <li><span>Sound and breath</span>${bar(wk.sound, TARGET.sound)}<b class="num">${wk.sound}/${TARGET.sound} min</b></li>
            <li><span>Red light</span>${bar(wk.light, TARGET.light)}<b class="num">${wk.light}/${TARGET.light}</b></li></ul>
          <p class="fine">Heat and cold targets follow a study of winter swimmers (about 57 min of sauna and 11 min of cold a week). They are a starting point, not a rule.</p></section>
      </div>

      <section class="card so-card" aria-labelledby="so-h"><div class="card-h"><h2 id="so-h">Sonosphere</h2><span class="muted small">Sound bath and breathing studio · Merakinetics chamber pairing planned</span></div>
        <div class="so-grid">
          <div id="so-player" class="so-player">${playerHTML()}</div>
          <div class="so-progs">${SONO.map((p) => `<button class="so-prog ${SO.preset && SO.preset.k === p.k ? 'on' : ''}" data-act="so-start" data-k="${p.k}"><span class="so-prog-h"><b>${esc(p.name)}</b><span class="num muted small">${p.min} min</span></span><span class="small muted">${esc(p.use)}</span></button>`).join('')}</div>
        </div>
        <details class="so-table"><summary>Frequency programs (for the Sonosphere chamber)</summary>
          <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Program</th><th>Tone layers</th><th>Swell</th><th>Noise</th><th>Bowls</th><th>Breath</th><th>Length</th></tr></thead><tbody>
          ${SONO.map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${p.layers.length ? p.layers.join(' · ') + ' Hz' : '—'}${p.beat ? ` · binaural ${p.beat} Hz` : ''}</td><td class="num">${p.drift ? p.drift + ' Hz' : '—'}</td><td class="num">${p.noise ? Math.round(p.noise * 100) + '%' : '—'}</td><td class="num">${p.bowls ? p.bowls.map(Math.round).join(' · ') + ' Hz' : '—'}</td><td class="num">${p.breath ? `${p.breath[0]} s in · ${p.breath[1]} s out` : '—'}</td><td class="num">${p.min} min</td></tr>`).join('')}
          </tbody></table></div></details>
        <p class="fine">Slow breathing at about 6 a minute and calm sound lower heart rate and stress for many people. Claims that particular frequencies (for example 528 Hz) repair DNA or "harmonise" organs are not supported by evidence; Myo picks frequencies for comfort.</p>
      </section>

      <section class="card"><div class="card-h"><h2>Heat, cold, light and tools</h2><span class="muted small">Protocols graded by the evidence behind them</span></div>
        <div class="rc-mods">${MODS.map(mod).join('')}</div></section>

      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Safety check</h2><span class="muted small">Tick anything that applies</span></div>
          <ul class="rc-screen">${SCREEN.map(([k, l]) => `<li><label class="ped-use"><input type="checkbox" data-change="rc-screen" data-k="${k}" ${R.screen[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <p class="fine">Any tick removes heat and cold from Myo's plan until you clear it. Seek urgent care for chest pain, fainting or confusion during heat or cold.</p></section>
        <section class="card"><div class="card-h"><h2>Recent sessions</h2><span class="muted small">${R.logs.length} logged</span></div>
          ${logs.length ? `<ul class="rc-log">${logs.map((l) => `<li><span class="num muted small">${esc(l.d)}</span><b>${esc(l.k === 'sound' ? 'Sonosphere' : (MOD_BY[l.k] || {}).name || l.k)}</b><span class="small">${l.min ? l.min + ' min' : ''}${l.temp ? ' · ' + esc(String(l.temp)) + ' °C' : ''}${l.note ? ' · ' + esc(l.note) : ''}</span></li>`).join('')}</ul>` : '<p class="muted small">No sessions yet. Log one from a protocol card, or finish a Sonosphere program.</p>'}
          <form class="rc-form" data-submit="rc-log-save" hidden id="rc-form"><input type="hidden" name="k">
            <label class="field" for="rc-min"><span>Minutes</span><input id="rc-min" name="min" type="number" min="1" max="180" value="15"></label>
            <label class="field" for="rc-temp"><span>Temperature °C (optional)</span><input id="rc-temp" name="temp" type="number" step="0.5"></label>
            <div class="row"><button class="btn sm">Save session</button><button type="button" class="btn ghost sm" data-act="rc-log-cancel">Cancel</button></div></form>
        </section>
      </div>`;
    },
    mount(root) {
      const vol = root.querySelector('#so-player');
      const onIn = (e) => {
        if (e.target.id === 'so-vol') { SO.vol = +e.target.value; if (SO.master && SO.ctx) SO.master.gain.setTargetAtTime(SO.vol, SO.ctx.currentTime, 0.2); }
        if (e.target.id === 'so-bin') { SO.binaural = e.target.checked; if (SO.preset && SO.preset.beat) soStart(SO.preset.k); }
      };
      if (vol) { vol.addEventListener('input', onIn); vol.addEventListener('change', onIn); }
      return () => { if (vol) { vol.removeEventListener('input', onIn); vol.removeEventListener('change', onIn); } if (location.hash.slice(1) !== 'recovery') soStop(true, true); }; // a re-render of this page keeps the session playing
    }
  });

  OS.act('so-start', (el) => soStart(el.dataset.k));
  OS.act('so-stop', () => soStop(true));
  OS.act('rc-log', (el) => {
    const f = document.getElementById('rc-form'); if (!f) return;
    f.hidden = false; f.elements.k.value = el.dataset.k;
    const m = MOD_BY[el.dataset.k]; f.querySelector('#rc-min').value = m && m.kind === 'cold' ? 3 : 15;
    f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.querySelector('#rc-min').focus();
  });
  OS.act('rc-log-cancel', () => { const f = document.getElementById('rc-form'); if (f) f.hidden = true; });
  OS.act('rc-log-save', (f) => {
    const k = f.elements.k.value, min = Math.max(0, Math.min(180, +f.elements.min.value || 0)), temp = f.elements.temp.value;
    if (!min) { OS.toast('Enter the minutes.'); return; }
    OS.update((s) => { ensure(s).logs.push({ d: dayKey(), k, min, temp: temp === '' ? null : +temp }); }, { keepSample: true });
    OS.toast(`Logged ${min} min of ${(MOD_BY[k] || {}).name || k}`);
  });
  const addItem = (s, k, title, detail) => {
    s.customProtocol = s.customProtocol || [];
    const id = 'rc-' + k;
    if (!s.customProtocol.some((x) => x.id === id)) s.customProtocol.push({ id, cat: 'recovery', time: (MOD_BY[k] && MOD_BY[k].kind === 'cold') ? 'Morning' : 'Evening', title, detail, marker: null, route: 'recovery' });
  };
  OS.act('rcv-add', (el) => { const m = MOD_BY[el.dataset.k]; OS.update((s) => addItem(s, m.k, m.name, m.dose), { keepSample: true }); OS.toast(`${m.name} added to today's protocol`); });
  OS.act('rc-add-all', () => {
    const s0 = OS.state, rx = prescription(s0, OS.scores(s0), ensure(s0));
    OS.update((s) => rx.items.forEach(([k, t, d]) => addItem(s, k, t, d)), { keepSample: true });
    OS.toast(`Added ${rx.items.length} recovery items to today`);
  });
  OS.change('rc-screen', (el) => OS.update((s) => { ensure(s).screen[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.recovery = { prescription: (s) => prescription(s, OS.scores(s), ensure(s)), MODS, SONO };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PHYSICAL THERAPY: exercise-based rehab with pain monitoring ═══
   Red-flag screen first (sends you to care), then seven regions with a common condition each and a
   four-phase plan (calm, restore, strengthen, return) with criteria to move on. Daily pain and function log
   with the traffic-light pain rule; the region's muscles highlighted on the 3D body; AR-Vision for range and
   form, ISO Flow for left-right strength symmetry. General exercise guidance, not a diagnosis. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, spark } = OS;

  const FLAGS = [
    ['trauma', 'Pain started after a fall, crash or big impact', 'urgent'],
    ['neuro', 'New numbness, weakness, or trouble controlling bladder or bowel', 'emergency'],
    ['systemic', 'Fever, unexplained weight loss, or a history of cancer', 'urgent'],
    ['night', 'Constant pain at night that rest and position don\'t change', 'soon'],
    ['joint', 'A hot, red, swollen joint', 'urgent'],
    ['vascular', 'Chest pain, or a swollen, tender calf', 'emergency']
  ];
  const PHASES = ['Calm', 'Restore', 'Strengthen', 'Return'];
  // region → condition, 3D muscle groups and view, and four phases of [exercise, dose, cue]
  const R = {
    shoulder: { name: 'Shoulder', cond: 'Rotator cuff related shoulder pain', hi: ['delts', 'rotator'], view: 'torso', ar: 'lateral-raise',
      phases: [
        [['Pendulum swings', '2 × 30 s', 'Let the arm hang and draw small circles with your body, not your arm'], ['Isometric external rotation', '5 × 30 s hold', 'Elbow at your side, press the back of the hand into a wall at about 30% effort'], ['Scapular setting', '3 × 10', 'Draw the shoulder blades gently back and down']],
        [['Wall slides', '3 × 10', 'Forearms on the wall, slide up only as far as stays comfortable'], ['Side-lying external rotation', '3 × 12, light', 'Towel under the elbow, rotate up slowly'], ['Cross-body stretch', '3 × 30 s', 'Stop before pinching at the front']],
        [['External rotation on ISO Flow or a band', '3 × 12–15', 'Slow and even; ISO Flow keeps the speed constant'], ['Prone Y-T-W raises', '3 × 10 each', 'Thumbs up, squeeze the shoulder blades'], ['APS press in a pain-free range', '3 × 8, light', 'Stop short of the painful arc']],
        [['Overhead carry', '3 × 30 m', 'Arm locked out, ribs down'], ['Wall ball throws', '3 × 15', 'Fast but controlled'], ['Full pressing and pulling', 'Back to programme', 'Add 10% load a week if pain stays ≤ 3/10']]],
      gates: ['Pain at rest 2/10 or less', 'Full pain-free arm raise', 'External rotation strength at least 90% of the other side on ISO Flow'] },
    knee: { name: 'Knee', cond: 'Front-of-knee pain (patellofemoral)', hi: ['quads', 'hamstrings'], view: 'legs', ar: 'bodyweight-squat',
      phases: [
        [['Quad sets', '3 × 10, 5 s hold', 'Push the back of the knee into the floor'], ['Straight-leg raise', '3 × 12', 'Lock the knee first, lift to the other knee\'s height'], ['Side-lying hip abduction', '3 × 15', 'Toes forward, lead with the heel']],
        [['Wall sit, 0–45°', '5 × 30 s', 'Shallow enough to stay at pain 3/10 or less'], ['Low step-ups', '3 × 10 each', 'Knee tracks over the second toe'], ['Banded clamshells', '3 × 15', 'Don\'t roll the hips back']],
        [['Split squat', '3 × 8 each', 'Upright trunk, slow down'], ['Leg extension on ISO Flow', '3 × 10', 'Start in a 90–45° range, widen as pain allows'], ['Single-leg Romanian deadlift', '3 × 8 each', 'Hinge at the hip, soft knee']],
        [['Lateral hops', '3 × 10', 'Land quietly, knee over toes'], ['Jump-landing drills', '3 × 5', 'Stick each landing for 2 s'], ['Walk-run programme', '3 × a week', 'Add 10% a week if pain settles within 24 h']]],
      gates: ['Pain on stairs 2/10 or less', 'Single-leg squat to a box without the knee caving in', 'Quad strength and hop tests at least 90% of the other side'] },
    back: { name: 'Low back', cond: 'Non-specific low back pain', hi: ['back', 'glutes', 'core'], view: 'torso', ar: 'hinge-drill',
      phases: [
        [['Walking', '10–20 min a day', 'Most low back pain settles faster when you keep moving'], ['Cat-camel', '2 × 10', 'Move slowly through a comfortable range'], ['Child\'s pose or knee hugs', '3 × 30 s', 'Breathe out into the stretch']],
        [['Bird-dog', '3 × 8 each side', 'Keep the hips level'], ['Dead bug', '3 × 8 each side', 'Low back stays heavy on the floor'], ['Glute bridge', '3 × 12', 'Squeeze the glutes, not the back']],
        [['Romanian deadlift, light', '3 × 8', 'Hinge at the hips, neutral spine'], ['Side plank', '3 × 20–30 s each', 'Straight line from head to heels'], ['Suitcase carry', '3 × 30 m each', 'Stand tall, don\'t lean']],
        [['Deadlift progression', 'Back to programme', 'Add load slowly; pain should settle by the next morning'], ['Loaded carries', '3 × 40 m', 'Mix sides and grips'], ['Sport and lifting', 'Full return', 'Keep two core sessions a week']]],
      gates: ['Walking 30 min with pain 3/10 or less', 'Bird-dog and dead bug without pain', 'Hinging with load without pain the next day'] },
    hip: { name: 'Hip', cond: 'Outer hip (gluteal tendon) pain', hi: ['glutes'], view: 'legs', ar: 'glute-bridge',
      phases: [
        [['Standing isometric abduction', '5 × 30 s', 'Push the outside of the knee into a wall'], ['Glute bridge', '3 × 10', 'Feet hip width'], ['Avoid crossing legs and sleeping on that side', 'All day', 'Pillow between the knees at night']],
        [['Side-lying abduction (hip straight)', '3 × 12', 'Don\'t let the hip bend forward'], ['Banded side walks', '3 × 10 m', 'Small steps, steady tension']],
        [['Step-ups', '3 × 10 each', 'Drive through the heel'], ['Single-leg squat to a box', '3 × 8 each', 'Pelvis stays level'], ['Hip thrust', '3 × 10', 'Pause at the top']],
        [['Hopping drills', '3 × 10', 'Quiet landings'], ['Return to running', 'Walk-run plan', 'Avoid steep cambers early on']]],
      gates: ['Lying on that side is comfortable', 'Single-leg stance 30 s without pain', 'Hop 10 times without pain'] },
    ankle: { name: 'Ankle', cond: 'Lateral ankle sprain', hi: ['calves', 'tibialis'], view: 'legs', ar: 'bodyweight-squat',
      phases: [
        [['Protect and elevate', 'First 2–3 days', 'Avoid what hurts; raise the ankle above the heart'], ['Ankle alphabet', '2 × each letter', 'Move only at the ankle'], ['Towel scrunches', '3 × 20', 'Grip with the toes']],
        [['Double-leg calf raises', '3 × 15', 'Slow up, slower down'], ['Single-leg balance', '3 × 30 s', 'Eyes open, then closed'], ['Banded eversion', '3 × 15', 'Turn the foot out against the band']],
        [['Single-leg calf raises', '3 × 12', 'Full height each rep'], ['Balance on a cushion', '3 × 30 s', 'Add catches as it gets easy'], ['Hops in place', '3 × 10', 'Soft and quiet']],
        [['Figure-of-eight runs', '4 × 30 s', 'Tighten the loops each round'], ['Cutting drills', '3 × 6 each side', 'Brace or tape for the first weeks back']]],
      gates: ['Walking without a limp', 'Single-leg balance 30 s', '20 single-leg calf raises, equal to the other side'] },
    neck: { name: 'Neck', cond: 'Desk-related neck pain and stiffness', hi: ['neck'], view: 'head', ar: 'lateral-raise',
      phases: [
        [['Chin tucks', '3 × 10', 'Glide the head back, not down'], ['Gentle rotation', '2 × 10 each way', 'Within comfort'], ['Upper trapezius stretch', '3 × 30 s', 'Ear toward shoulder, shoulder down']],
        [['Deep neck flexor holds', '5 × 10 s', 'Lying down, nod slightly and lift the head 1 cm'], ['Banded rows', '3 × 15', 'Shoulders down and back']],
        [['Prone Y and T raises', '3 × 10', 'Lead with the shoulder blades'], ['Face pulls', '3 × 15', 'Pull to the forehead, elbows high'], ['Shrugs', '3 × 12', 'Pause at the top']],
        [['Desk routine', 'Every 45 min', 'Stand, roll the shoulders, three chin tucks'], ['Screen at eye height', 'Daily', 'Arm\'s length away']]],
      gates: ['Full head turn both ways', 'Pain 2/10 or less after a work day', '30 s deep neck flexor hold'] },
    elbow: { name: 'Elbow and wrist', cond: 'Outer elbow pain (tennis elbow)', hi: ['forearms'], view: 'torso', ar: 'biceps-curl',
      phases: [
        [['Isometric wrist extension', '5 × 45 s', 'Pain 3/10 or less; this often eases pain'], ['Grip breaks', 'Through the day', 'Loosen the grip on mouse, phone and bags']],
        [['Slow wrist extension with a light dumbbell', '3 × 15', '3 s down, use the other hand to lift'], ['Forearm rotation', '3 × 15', 'Hold a hammer near the head']],
        [['Grip strengthening', '3 × 10 s holds', 'Ball or gripper'], ['Rubber bar twist (Tyler twist)', '3 × 15', 'Slow return'], ['Rows and curls, light', '3 × 12', 'Neutral wrist']],
        [['Back to racket or lifting', 'Gradual', 'Add 10% a week; watch next-morning pain']]],
      gates: ['Gripping a cup without pain', 'Pain 3/10 or less during loaded wrist work', 'Grip strength at least 90% of the other side'] }
  };
  const REG_KEYS = Object.keys(R);

  function ensure(s) { if (!s.pt) s.pt = { region: 'knee', phase: 0, logs: [], flags: {} }; if (!s.pt.logs) s.pt.logs = []; if (!s.pt.flags) s.pt.flags = {}; return s.pt; }
  const light = (p) => (p <= 2 ? ['good', 'Green: keep going'] : p <= 5 ? ['warn', 'Amber: hold the load'] : ['bad', 'Red: reduce the load']);

  OS.register('pt', {
    title: 'Physical therapy', icon: 'pt',
    render(s) {
      const P = ensure(s), reg = R[P.region] || R.knee, ph = Math.max(0, Math.min(3, P.phase || 0));
      const flagged = FLAGS.filter(([k]) => P.flags[k]), worst = flagged.some((f) => f[2] === 'emergency') ? 'emergency' : flagged.length ? 'urgent' : null;
      const logs = P.logs.filter((l) => l.region === P.region).slice(-14), last = logs[logs.length - 1];
      const trend = logs.length > 1 ? spark(logs.map((l) => l.pain), 160, 36, { min: 0, max: 10 }) : '';
      return `${OS.ui.head('Body · rehab', 'Physical therapy', 'Exercise-based rehab with pain monitoring. Myo guides recovery exercise; it does not diagnose. If pain is severe or getting worse, see a physiotherapist or doctor.',
        `<div class="hstat"><span>Region</span><b>${esc(reg.name)}</b></div><div class="hstat"><span>Phase</span><b class="num">${ph + 1} · ${PHASES[ph]}</b></div>${last ? `<div class="hstat"><span>Pain today</span><b class="num">${last.pain}/10</b></div>` : ''}`)}
      ${worst ? `<div class="redflag" role="alert"><div class="rf-h">${icon('biology', 18)}<b>${worst === 'emergency' ? 'Call your local emergency number or go to an emergency department now' : 'Get assessed by a doctor or physiotherapist before exercising this'}</b></div><ul>${flagged.map(([, l]) => `<li>${esc(l)}</li>`).join('')}</ul><p>Myo has paused the exercise plan for this region until a clinician has checked you.</p></div>` : ''}
      <div class="pt-regions" role="group" aria-label="Body region">${REG_KEYS.map((k) => `<button class="chip-btn ${k === P.region ? 'on' : ''}" data-act="pt-region" data-k="${k}" aria-pressed="${k === P.region}">${esc(R[k].name)}</button>`).join('')}</div>
      <div class="grid g-2-1">
        <div class="stack">
          <section class="card"><div class="card-h"><div><p class="eyebrow">${esc(reg.name)}</p><h2>${esc(reg.cond)}</h2></div><button class="btn sm" data-act="pt-add" ${worst ? 'disabled' : ''}>Add today's exercises to my protocol</button></div>
            <div class="seg pt-phases" role="group" aria-label="Phase">${PHASES.map((n, i) => `<button class="${i === ph ? 'on' : ''}" data-act="pt-phase" data-i="${i}" aria-pressed="${i === ph}">${i + 1} · ${n}</button>`).join('')}</div>
            ${worst ? '<p class="muted">The plan is hidden while a red flag is ticked.</p>' : `<ol class="pt-ex">${reg.phases[ph].map(([n, d, c]) => `<li><div><b>${esc(n)}</b><span class="muted small block">${esc(c)}</span></div><span class="num pt-dose">${esc(d)}</span></li>`).join('')}</ol>
            <div class="pt-gate">${icon('check', 15)}<div><b>${ph < 3 ? `Move to phase ${ph + 2} when` : 'Back to full training when'}</b><span class="small">${esc(reg.gates[Math.min(ph, 2)])}, and pain settles within 24 hours.</span></div></div>`}
            <div class="row"><a class="btn ghost sm" href="#ar" data-act="ar-open" data-ex="${reg.ar}">${icon('ar', 14)} Check form and range with the camera</a><a class="btn ghost sm" href="#machines">${icon('machines', 14)} Test strength symmetry on ISO Flow</a></div></section>
          <section class="card"><div class="card-h"><h2>How much pain is OK</h2><span class="muted small">The traffic-light rule</span></div>
            <ul class="pt-lights"><li><span class="pill pill-good">0–2</span> Safe. Progress as planned.</li><li><span class="pill pill-warn">3–5</span> Acceptable if it settles by the next morning. Keep the load the same.</li><li><span class="pill pill-bad">6+</span> Too much. Drop the load or range, and tell Myo.</li></ul></section>
        </div>
        <div class="stack">
          <section class="card holo pt-body" aria-label="Muscles involved">${OS.Anatomy ? `<div class="a3d" data-a3d="compact" data-systems="skin,muscular,skeletal" data-view="${reg.view}" data-hi="${reg.hi.join(',')}"></div>` : ''}<p class="holo-note">Highlighted: the muscles this plan works.</p></section>
          <section class="card"><div class="card-h"><h2>Today's check-in</h2>${last ? pill(...light(last.pain)) : ''}</div>
            <form data-submit="pt-log" class="stack-sm">
              <label class="field" for="pt-pain"><span>Pain now (0 none · 10 worst)</span><input id="pt-pain" name="pain" type="range" min="0" max="10" value="${last ? last.pain : 3}"></label>
              <label class="field" for="pt-func"><span>What you can do today (0 nothing · 10 everything)</span><input id="pt-func" name="func" type="range" min="0" max="10" value="${last ? last.func : 6}"></label>
              <label class="ped-use"><input type="checkbox" name="done" ${last && last.d === dayKey() && last.done ? 'checked' : ''}> I did today's exercises</label>
              <button class="btn sm">Save check-in</button></form>
            ${trend ? `<div class="pt-trend"><span class="small muted">Pain, last ${logs.length} check-ins</span>${trend}</div>` : '<p class="fine">Check in daily: Myo moves you to the next phase only when pain stays green.</p>'}</section>
          <section class="card"><div class="card-h"><h2>Red-flag check</h2></div>
            <ul class="pt-flags">${FLAGS.map(([k, l]) => `<li><label class="ped-use"><input type="checkbox" data-change="pt-flag" data-k="${k}" ${P.flags[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
            <p class="fine">Any tick pauses the plan and tells you where to get help.</p></section>
        </div>
      </div>
      <p class="fine">Plans follow common physiotherapy practice for these conditions. Rehab after surgery or a fracture should follow your surgeon's and physiotherapist's plan; Myo can track it. Telehealth physiotherapy partners are planned.</p>`;
    },
    mount(root) { return OS.Anatomy ? OS.Anatomy.mountAll(root) : undefined; }
  });

  OS.act('pt-region', (el) => OS.update((s) => { const P = ensure(s); if (P.region !== el.dataset.k) { P.region = el.dataset.k; P.phase = 0; } }, { keepSample: true }));
  OS.act('pt-phase', (el) => OS.update((s) => { ensure(s).phase = +el.dataset.i; }, { keepSample: true }));
  OS.change('pt-flag', (el) => OS.update((s) => { ensure(s).flags[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.act('pt-log', (f) => {
    const pain = +f.elements.pain.value, func = +f.elements.func.value, done = f.elements.done.checked;
    OS.update((s) => { const P = ensure(s); P.logs = P.logs.filter((l) => !(l.d === dayKey() && l.region === P.region)); P.logs.push({ d: dayKey(), region: P.region, pain, func, done }); }, { keepSample: true });
    OS.toast(pain >= 6 ? 'Saved. Pain is high: drop the load or range, and see a clinician if it keeps rising.' : `Saved. ${light(pain)[1]}.`);
  });
  OS.act('pt-add', () => {
    const P = ensure(OS.state), reg = R[P.region], ph = P.phase || 0;
    OS.update((s) => {
      s.customProtocol = s.customProtocol || [];
      const id = 'pt-' + P.region;
      s.customProtocol = s.customProtocol.filter((x) => x.id !== id);
      s.customProtocol.push({ id, cat: 'training', time: 'Evening', title: `Rehab · ${reg.name}, phase ${ph + 1}`, detail: reg.phases[ph].map((x) => `${x[0]} ${x[1]}`).join(' · '), marker: null, route: 'pt' });
    }, { keepSample: true });
    OS.toast(`${reg.name} rehab added to today's protocol`);
  });
  OS.pt = { REGIONS: R };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — SLEEP: 14-night sleep study, diary, and sleep data uploads ═══
   Protocol: 7 baseline nights, then 7 nights with chosen changes, compared on diary and wearable measures.
   Diary: time in bed, sleep latency, wake after sleep onset, total sleep, efficiency, quality.
   Uploads (read on this device, never sent anywhere; only summary numbers are kept):
     · sleep study / home sleep apnea test reports (PDF): AHI, RDI, ODI, SpO₂ nadir, T90, efficiency, stages
     · EDF / EDF+ recordings (polysomnography, home tests, Sleep-EDF hypnograms): SpO₂ trace and statistics,
       sleep-stage annotations → hypnogram, total sleep, efficiency, WASO, REM latency, stage percentages
     · CSV exports from sleep apps or diaries
   Plus wearable nights (Oura, WHOOP) and the signs that should send someone to a sleep clinician. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;

  const IVS = [
    ['wake', 'Same wake time every day (within 30 min), weekends too'], ['light', '10 min of outdoor light within an hour of waking'],
    ['caffeine', 'No caffeine within 8 hours of bed'], ['alcohol', 'No alcohol within 3 hours of bed'],
    ['cool', 'Bedroom 18–19 °C, dark and quiet'], ['bath', 'Warm bath 1–2 hours before bed'],
    ['screens', 'Screens off 30 min before bed'], ['sono', 'Sonosphere Deep sleep program in bed'],
    ['stimulus', 'Bed only when sleepy; get up if awake more than 20 min']
  ];
  const SIGNS = [
    ['snore', 'Loud snoring most nights'], ['pauses', 'Someone has seen you stop breathing, choke or gasp in your sleep'],
    ['sleepy', 'Very sleepy in the day, or nodding off while reading, watching TV or driving'], ['bp', 'High blood pressure'],
    ['headache', 'Morning headaches or a dry mouth on waking'], ['size', 'BMI over 35, or a large neck (shirt collar over 43 cm / 17 in)']
  ];
  const OTHER = ['Trouble falling or staying asleep at least 3 nights a week for 3 months: CBT for insomnia is the first-line treatment.', 'An urge to move the legs in the evening that eases with movement (restless legs).', 'Acting out dreams, sudden sleep attacks, or going weak with laughter or surprise.'];

  function ensure(s) {
    if (!s.sleep) s.sleep = { study: null, diary: [], reports: [], recs: [], signs: {} };
    ['diary', 'reports', 'recs'].forEach((k) => { if (!s.sleep[k]) s.sleep[k] = []; });
    if (!s.sleep.signs) s.sleep.signs = {};
    return s.sleep;
  }

  /* ── diary maths: times are minutes after the previous noon so midnight never breaks them ── */
  const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || ''); if (!m) return null; const t = +m[1] * 60 + +m[2]; return t < 720 ? t + 1440 : t; };
  function nightStats(n) {
    const bed = toMin(n.bed), wake = toMin(n.wake), out = toMin(n.out || n.wake);
    if (bed == null || wake == null || out == null || out <= bed) return n.tst != null ? { tib: n.tib, tst: n.tst, se: n.se, sol: n.sol, waso: n.waso } : null;
    const tib = out - bed, tst = Math.max(0, wake - bed - (+n.sol || 0) - (+n.waso || 0));
    return { tib, tst, se: Math.round((tst / tib) * 100), sol: +n.sol || 0, waso: +n.waso || 0 };
  }
  const hm = (min) => (min == null ? '—' : `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}`);
  const avg = (xs) => { const v = xs.filter((x) => x != null && Number.isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  function wearNights(s) {
    const W = s.wear || {}, o = (W.oura && W.oura.days) || [], w = (W.whoop && W.whoop.days) || [], ph = (W.health && W.health.days) || [];
    // phone health first, so a ring or strap (which measures the night directly) wins the same night
    const by = new Map(); ph.forEach((x) => by.set(x.d, { ...x, via: OS.native ? OS.native.healthName : 'Phone' })); w.forEach((x) => by.set(x.d, { ...(by.get(x.d) || {}), ...x, via: 'WHOOP' })); o.forEach((x) => by.set(x.d, { ...(by.get(x.d) || {}), ...x, via: 'Oura' }));
    return [...by.values()].filter((x) => x.sleepH != null).sort((a, b) => a.d.localeCompare(b.d));
  }

  /* ── PDF sleep study reports ── */
  const NUM = '(\\d{1,4}(?:[.,]\\d{1,2})?)';
  // the gap between a label and its number may hold a scoring rule in brackets, e.g. "AHI (3%): 17.4"
  const G = '(?:\\([^)\\n]{0,24}\\)|[^\\d\\n%(]){0,30}';
  // an index (events per hour) is never followed by %, which skips scoring rules such as "AHI, 4% rule"
  const GI = '(?:\\([^)\\n]{0,24}\\)|\\b[34]\\s*%(?:\\s*rule)?|[^\\d\\n%(]){0,30}';
  const IDX = NUM + '(?![\\d.,]*\\s*%)';
  const PDF_RULES = [
    ['ahi', 'AHI', [new RegExp('\\bAHI\\b' + GI + IDX, 'i'), new RegExp('apn(?:o)?ea[- ]hypopn(?:o)?ea index' + GI + IDX, 'i')], '/h'],
    ['rdi', 'RDI', [new RegExp('\\bRDI\\b' + GI + IDX, 'i'), new RegExp('respiratory disturbance index' + GI + IDX, 'i')], '/h'],
    ['odi', 'ODI', [new RegExp('\\bODI\\b' + GI + IDX, 'i'), new RegExp('(?:oxygen )?desaturation index' + GI + IDX, 'i')], '/h'],
    ['nadir', 'Lowest SpO₂', [new RegExp('(?:nadir|lowest|minimum|min\\.?)\\s*(?:SpO2|SaO2|O2 sat\\w*|saturation|oxygen)' + G + NUM, 'i'), new RegExp('(?:SpO2|SaO2|saturation)\\s*(?:nadir|lowest|minimum|min\\.?)' + G + NUM, 'i')], '%'],
    ['t90', 'Time below 90%', [new RegExp('(?:\\bT90\\b|time\\s*(?:spent\\s*)?(?:below|under|<)\\s*90\\s*%?)' + G + NUM, 'i')], '%'],
    ['se', 'Sleep efficiency', [new RegExp('sleep efficiency' + G + NUM, 'i')], '%'],
    ['tst', 'Total sleep time', [new RegExp('total sleep time' + G + NUM + '\\s*(min|minutes|h|hrs|hours)?', 'i')], 'min'],
    ['sol', 'Sleep latency', [new RegExp('sleep (?:onset )?latency' + G + NUM, 'i')], 'min'],
    ['rem', 'REM', [new RegExp('\\b(?:REM|stage R)\\b' + G + NUM + '\\s*%', 'i')], '% of sleep'],
    ['n3', 'Deep sleep (N3)', [new RegExp('(?:\\bN3\\b|stage 3|slow[- ]wave)' + G + NUM + '\\s*%', 'i')], '% of sleep'],
    ['arousal', 'Arousal index', [new RegExp('arousal index' + GI + IDX, 'i')], '/h'],
    ['plm', 'Leg movement index', [new RegExp('PLMS?\\s*index' + GI + IDX, 'i')], '/h']
  ];
  function parseReport(text) {
    const out = {};
    PDF_RULES.forEach(([k, , res]) => {
      for (const re of res) {
        const m = re.exec(text); if (!m) continue;
        let v = parseFloat(String(m[1]).replace(',', '.'));
        if (k === 'tst' && m[2] && /^h/i.test(m[2])) v = Math.round(v * 60);
        if (k === 'tst' && !m[2] && v < 24) v = Math.round(v * 60);
        if (Number.isFinite(v)) { out[k] = v; break; }
      }
    });
    return out;
  }
  // standard adult categories, as education; the sleep physician's report decides
  const band = (k, v) => {
    if (k === 'ahi' || k === 'rdi' || k === 'odi') return v < 5 ? ['good', 'Under 5: normal range'] : v < 15 ? ['warn', '5–15: mild'] : v < 30 ? ['bad', '15–30: moderate'] : ['bad', '30+: severe'];
    if (k === 'nadir') return v >= 90 ? ['good', '90% or above'] : v >= 85 ? ['warn', '85–89%'] : ['bad', 'Below 85%'];
    if (k === 't90') return v < 1 ? ['good', 'Under 1%'] : v < 10 ? ['warn', '1–10%'] : ['bad', 'Over 10%'];
    if (k === 'se') return v >= 85 ? ['good', '85% or above'] : ['warn', 'Below 85%'];
    return null;
  };

  /* ── EDF / EDF+ recordings ── */
  async function parseEdf(file) {
    const head = new Uint8Array(await file.slice(0, 256).arrayBuffer());
    const txt = (u, a, b) => { let s = ''; for (let i = a; i < b; i++) s += String.fromCharCode(u[i]); return s.trim(); };
    if (txt(head, 0, 8) !== '0') throw new Error(`${file.name} is not an EDF file.`);
    const hdrBytes = +txt(head, 184, 192), nRec = +txt(head, 236, 244), recDur = +txt(head, 244, 252), ns = +txt(head, 252, 256);
    if (!(ns > 0) || !(hdrBytes > 256) || !(recDur >= 0)) throw new Error(`${file.name}: unreadable EDF header.`);
    const dm = /^(\d{2})\.(\d{2})\.(\d{2})$/.exec(txt(head, 168, 176)), tm = /^(\d{2})\.(\d{2})\.(\d{2})$/.exec(txt(head, 176, 184));
    const start = dm && tm ? new Date(Date.UTC((+dm[3] >= 85 ? 1900 : 2000) + +dm[3], +dm[2] - 1, +dm[1], +tm[1], +tm[2], +tm[3])) : null;
    // the patient-identification field (bytes 8–88) is never read
    const h = new Uint8Array(await file.slice(256, hdrBytes).arrayBuffer());
    let o = 0;
    const field = (w) => { const out = []; for (let i = 0; i < ns; i++) out.push(txt(h, o + i * w, o + (i + 1) * w)); o += w * ns; return out; };
    const labels = field(16); field(80); const dims = field(8);
    const pmin = field(8).map(Number), pmax = field(8).map(Number), dmin = field(8).map(Number), dmax = field(8).map(Number);
    field(80); const spr = field(8).map(Number);
    const offs = []; let acc = 0; spr.forEach((n) => { offs.push(acc); acc += n * 2; });
    const recBytes = acc, total = nRec > 0 ? nRec : Math.floor((file.size - hdrBytes) / recBytes);
    const iSpo2 = labels.findIndex((l) => /spo2|sao2|oxygen sat|o2 ?sat|\bsat\b|saturation/i.test(l));
    const iAnn = labels.findIndex((l) => /^EDF Annotations$/i.test(l));
    const spo2 = [], ann = [];
    const CH = 256;
    for (let r0 = 0; r0 < total && (iSpo2 >= 0 || iAnn >= 0); r0 += CH) {
      const n = Math.min(CH, total - r0), buf = await file.slice(hdrBytes + r0 * recBytes, hdrBytes + (r0 + n) * recBytes).arrayBuffer(), dv = new DataView(buf);
      for (let r = 0; r < n; r++) {
        const base = r * recBytes;
        if (iSpo2 >= 0) { const g = (pmax[iSpo2] - pmin[iSpo2]) / ((dmax[iSpo2] - dmin[iSpo2]) || 1); for (let k = 0; k < spr[iSpo2]; k++) { const at = base + offs[iSpo2] + k * 2; if (at + 2 > buf.byteLength) break; spo2.push(pmin[iSpo2] + (dv.getInt16(at, true) - dmin[iSpo2]) * g); } }
        if (iAnn >= 0) { let s = ''; for (let k = 0; k < spr[iAnn] * 2; k++) { const at = base + offs[iAnn] + k; if (at >= buf.byteLength) break; s += String.fromCharCode(dv.getUint8(at)); } ann.push(s); }
      }
    }
    const res = { name: file.name, start: start ? start.toISOString() : null, hours: Math.round((total * recDur) / 360) / 10, signals: labels.map((l, i) => (i === iAnn ? null : `${l}${dims[i] ? ' (' + dims[i] + ')' : ''}`)).filter(Boolean).slice(0, 24) };
    if (iSpo2 >= 0 && spo2.length) {
      const hz = spr[iSpo2] / (recDur || 1), valid = spo2.filter((v) => v >= 50 && v <= 100);
      if (valid.length) {
        const below = valid.filter((v) => v < 90).length, step = Math.max(1, Math.floor(spo2.length / 600)), trace = [];
        for (let i = 0; i < spo2.length; i += step) { const seg = spo2.slice(i, i + step).filter((v) => v >= 50 && v <= 100); trace.push(seg.length ? Math.round(Math.min(...seg) * 10) / 10 : null); }
        res.spo2 = { mean: Math.round(avg(valid) * 10) / 10, nadir: Math.round(Math.min(...valid) * 10) / 10, t90: Math.round((below / valid.length) * 1000) / 10, hz, trace, minutes: Math.round(valid.length / hz / 60) };
      }
    }
    if (ann.length) {
      const ev = [], re = /([+-]\d+(?:\.\d+)?)(?:\x15(\d+(?:\.\d+)?))?\x14([^\x00]*)/g;
      ann.join('').split('\x00').forEach((tal) => { re.lastIndex = 0; const m = re.exec(tal); if (!m) return; m[3].split('\x14').filter(Boolean).forEach((a) => ev.push({ t: +m[1], dur: +(m[2] || 0), a })); });
      const stages = hypno(ev);
      if (stages) res.stages = stages;
    }
    return res;
  }
  // "Sleep stage W/1/2/3/4/R" or AASM "N1/N2/N3" annotations → 30-s epochs and the standard summary
  function hypno(ev) {
    const code = (a) => { const m = /sleep stage\s*(w|wake|r|rem|n?1|n?2|n?3|4|\?)/i.exec(a) || /^\s*(w|wake|r|rem|n1|n2|n3)\s*$/i.exec(a); if (!m) return null; const x = m[1].toLowerCase(); return x.startsWith('w') ? 'W' : x.startsWith('r') ? 'R' : x.includes('1') ? 'N1' : x.includes('2') ? 'N2' : x.includes('3') || x === '4' ? 'N3' : null; };
    const st = ev.map((e) => ({ ...e, s: code(e.a) })).filter((e) => e.s && e.dur > 0).sort((a, b) => a.t - b.t);
    if (!st.length) return null;
    const t0 = st[0].t, epochs = [];
    st.forEach((e) => { for (let k = 0; k < Math.round(e.dur / 30); k++) epochs[Math.round((e.t - t0) / 30) + k] = e.s; });
    const sleepIdx = epochs.map((s, i) => (s && s !== 'W' ? i : -1)).filter((i) => i >= 0);
    if (!sleepIdx.length) return null;
    const a = sleepIdx[0], b = sleepIdx[sleepIdx.length - 1], win = epochs.slice(a, b + 1);
    const cnt = { W: 0, N1: 0, N2: 0, N3: 0, R: 0 }; win.forEach((s) => { if (s) cnt[s]++; });
    const tst = (cnt.N1 + cnt.N2 + cnt.N3 + cnt.R) / 2, spt = win.length / 2, firstR = win.indexOf('R');
    const pad = Math.min(a, 60), plot = epochs.slice(a - pad, Math.min(epochs.length, b + 61));
    return { tst: Math.round(tst), spt: Math.round(spt), se: Math.round((tst / spt) * 100), waso: Math.round(cnt.W / 2), remLat: firstR >= 0 ? Math.round(firstR / 2) : null,
      pct: { N1: Math.round((cnt.N1 / 2 / tst) * 100), N2: Math.round((cnt.N2 / 2 / tst) * 100), N3: Math.round((cnt.N3 / 2 / tst) * 100), R: Math.round((cnt.R / 2 / tst) * 100) }, epochs: plot.map((s) => s || '') };
  }

  /* ── CSV from sleep apps or diaries ── */
  function parseCsv(text) {
    const rows = text.split(/\r?\n/).filter((l) => l.trim()), sep = rows[0] && rows[0].includes(';') ? ';' : ',';
    const head = (rows.shift() || '').split(sep).map((h) => h.trim().toLowerCase().replace(/["']/g, ''));
    const col = (re) => head.findIndex((h) => re.test(h));
    const cD = col(/^(date|night|day)$|date/), cBed = col(/bed ?time|start|went to bed|in bed/), cWake = col(/wake|end|got up|woke/), cTst = col(/total sleep|asleep|time asleep|sleep duration|duration/), cSe = col(/efficiency/), cSol = col(/latency|to fall asleep/), cQ = col(/quality/);
    const out = [];
    rows.forEach((r) => {
      const v = r.split(sep).map((x) => x.trim().replace(/^"|"$/g, ''));
      const date = cD >= 0 ? (v[cD].match(/\d{4}-\d{2}-\d{2}/) || [])[0] : null;
      const tm = (x) => { const m = /(\d{1,2}):(\d{2})/.exec(x || ''); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : null; };
      let tst = cTst >= 0 ? parseFloat(v[cTst]) : null;
      if (cTst >= 0 && /:/.test(v[cTst] || '')) { const m = /(\d+):(\d{2})/.exec(v[cTst]); tst = m ? +m[1] * 60 + +m[2] : null; }
      else if (tst != null && tst < 24) tst = Math.round(tst * 60);
      const n = { d: date, bed: cBed >= 0 ? tm(v[cBed]) : null, wake: cWake >= 0 ? tm(v[cWake]) : null, sol: cSol >= 0 ? parseFloat(v[cSol]) || 0 : 0, waso: 0, q: cQ >= 0 ? Math.max(1, Math.min(5, Math.round(parseFloat(v[cQ]) || 3))) : null, src: 'import' };
      if (!n.d) return;
      // with bed and wake times plus a stated sleep total, the gap becomes time awake so efficiency stays honest
      if (tst != null && n.bed && n.wake) { const t0 = nightStats(n); if (t0) n.waso = Math.max(0, t0.tib - n.sol - tst); }
      const st = nightStats(n);
      if (st) Object.assign(n, st); else if (tst != null) Object.assign(n, { tst, se: cSe >= 0 ? parseFloat(v[cSe]) || null : null });
      if (n.tst != null) out.push(n);
    });
    return out;
  }

  /* ── charts ── */
  function hypnoSvg(st) {
    const Y = { W: 0, R: 1, N1: 2, N2: 3, N3: 4 }, e = st.epochs, w = 640, h = 150, l = 36, r = 8, t = 10, b = 22, X = (i) => l + (i / Math.max(1, e.length)) * (w - l - r), Yv = (s) => t + (Y[s] / 4) * (h - t - b);
    let d = '', rem = '';
    e.forEach((s, i) => { if (!s) return; d += `${d ? 'L' : 'M'}${X(i).toFixed(1)},${Yv(s).toFixed(1)}L${X(i + 1).toFixed(1)},${Yv(s).toFixed(1)}`; if (s === 'R') rem += `<rect x="${X(i).toFixed(1)}" y="${(Yv('R') - 4).toFixed(1)}" width="${Math.max(1, X(i + 1) - X(i)).toFixed(1)}" height="8" class="sl-rem"/>`; });
    const hours = Math.floor(e.length / 120), ticks = Array.from({ length: hours + 1 }, (_, k) => `<text x="${X(k * 120).toFixed(1)}" y="${h - 6}" class="sl-ax" text-anchor="middle">${k} h</text>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="sl-chart" role="img" aria-label="Hypnogram: sleep stages across the night">${Object.entries(Y).map(([k, v]) => `<text x="4" y="${(t + (v / 4) * (h - t - b) + 4).toFixed(1)}" class="sl-ax">${k}</text><line x1="${l}" x2="${w - r}" y1="${(t + (v / 4) * (h - t - b)).toFixed(1)}" y2="${(t + (v / 4) * (h - t - b)).toFixed(1)}" class="sl-grid"/>`).join('')}${rem}<path d="${d}" class="sl-line"/>${ticks}</svg>`;
  }
  function spo2Svg(sp) {
    const v = sp.trace, w = 640, h = 140, l = 36, r = 8, t = 8, b = 20, lo = Math.min(84, Math.floor(sp.nadir) - 1), X = (i) => l + (i / Math.max(1, v.length - 1)) * (w - l - r), Y = (x) => t + ((100 - x) / (100 - lo)) * (h - t - b);
    let d = '', pen = false; v.forEach((x, i) => { if (x == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x).toFixed(1)}`; pen = true; });
    return `<svg viewBox="0 0 ${w} ${h}" class="sl-chart" role="img" aria-label="Blood oxygen across the recording, mean ${sp.mean}%, lowest ${sp.nadir}%">${[100, 95, 90, lo].map((y) => `<text x="4" y="${(Y(y) + 4).toFixed(1)}" class="sl-ax">${y}%</text><line x1="${l}" x2="${w - r}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}" class="${y === 90 ? 'sl-ref' : 'sl-grid'}"/>`).join('')}<path d="${d}" class="sl-line sl-o2"/></svg>`;
  }

  /* ── view ── */
  let busy = '';
  OS.register('sleep', {
    title: 'Sleep', icon: 'sleep',
    render(s) {
      const S = ensure(s), wn = wearNights(s).slice(-14), diary = [...S.diary].sort((a, b) => a.d.localeCompare(b.d));
      const last7 = diary.slice(-7).map((n) => nightStats(n)).filter(Boolean);
      const avgTst = avg(last7.map((x) => x.tst)) ?? (wn.length ? avg(wn.slice(-7).map((x) => x.sleepH * 60)) : null), avgSe = avg(last7.map((x) => x.se));
      const st = S.study, night = st ? Math.floor((Date.parse(dayKey()) - Date.parse(st.start)) / 864e5) + 1 : 0;
      const studyNights = st ? diary.filter((n) => n.d >= st.start && n.d <= dayKey(addDays(new Date(st.start + 'T12:00:00'), 13))) : [];
      const phase = (n) => (Date.parse(n.d) - Date.parse(st.start)) / 864e5 < 7 ? 0 : 1;
      const wBy = new Map(wearNights(s).map((x) => [x.d, x]));
      const cmp = st ? [0, 1].map((p) => { const ns = studyNights.filter((n) => phase(n) === p), ss = ns.map(nightStats).filter(Boolean), ws = ns.map((n) => wBy.get(n.d)).filter(Boolean);
        return { n: ns.length, tst: avg(ss.map((x) => x.tst)), sol: avg(ss.map((x) => x.sol)), waso: avg(ss.map((x) => x.waso)), se: avg(ss.map((x) => x.se)), q: avg(ns.map((x) => +x.q || null)), hrv: avg(ws.map((x) => x.hrv)), score: avg(ws.map((x) => x.sleepScore)) }; }) : null;
      const signs = SIGNS.filter(([k]) => S.signs[k]).length;
      const row = (label, k, unit, better, fmt) => { const a = cmp[0][k], b = cmp[1][k]; if (a == null && b == null) return ''; const d = a != null && b != null ? b - a : null, good = d == null ? null : better === 'up' ? d > 0 : d < 0;
        return `<tr><td>${label}</td><td class="num">${fmt(a)}</td><td class="num">${fmt(b)}</td><td>${d == null || Math.abs(d) < 0.5 ? '<span class="muted small">—</span>' : pill(good ? 'good' : 'warn', `${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}${unit}`)}</td></tr>`; };
      const f0 = (x) => (x == null ? '—' : String(Math.round(x))), fh = (x) => (x == null ? '—' : hm(x));
      return `${OS.ui.head('Body · sleep', 'Sleep', 'Run a 14-night sleep study, upload sleep reports and recordings, and find what actually changes your sleep.',
        `<div class="hstat"><span>Sleep, 7-night avg</span><b class="num">${avgTst != null ? hm(avgTst) : '—'}</b></div><div class="hstat"><span>Efficiency</span><b class="num">${avgSe != null ? Math.round(avgSe) + '%' : '—'}</b></div><div class="hstat"><span>Study</span><b class="num">${st ? (night > 14 ? 'Done' : `Night ${Math.max(1, night)}/14`) : 'Not started'}</b></div>`)}
      ${signs >= 3 ? `<div class="banner warn" role="note"><strong>Ask your doctor about a sleep study.</strong> You ticked ${signs} signs of sleep apnea. A home sleep test or an overnight study can check; apnea is common and treatable. Don't drive when you feel sleepy.</div>` : ''}
      <div class="grid g-2-1">
        <section class="card sl-study"><div class="card-h"><h2>14-night sleep study</h2>${st ? pill(night > 14 ? 'good' : 'warn', night > 14 ? 'Complete' : night <= 7 ? 'Phase 1 · baseline' : 'Phase 2 · changes') : pill('muted', 'Not started')}</div>
          ${!st ? `<p class="small">Seven baseline nights as you normally sleep, then seven nights with the changes you pick. Fill in the diary each morning; a ring or strap adds HRV and sleep scores. Myo then compares the two weeks.</p>
            <form data-submit="sl-start" class="stack-sm"><fieldset class="sl-ivs"><legend class="small muted">Changes for nights 8–14 (pick 2 or 3)</legend>${IVS.map(([k, l]) => `<label class="ped-use"><input type="checkbox" name="iv" value="${k}" ${['wake', 'light', 'caffeine'].includes(k) ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</fieldset>
            <button class="btn">Start tonight</button></form>`
            : `<div class="sl-track">${Array.from({ length: 14 }, (_, i) => { const d = dayKey(addDays(new Date(st.start + 'T12:00:00'), i)), has = diary.some((n) => n.d === d); return `<span class="${i < 7 ? 'p1' : 'p2'} ${has ? 'has' : ''} ${i + 1 === night ? 'cur' : ''}" title="Night ${i + 1} · ${d}">${i + 1}</span>`; }).join('')}</div>
            ${night >= 8 && night <= 14 ? `<div class="sl-today"><b>Tonight's changes</b><ul>${st.ivs.map((k) => `<li>${esc((IVS.find((x) => x[0] === k) || [k, k])[1])}</li>`).join('')}</ul></div>` : night <= 7 ? '<p class="small">Baseline week: sleep as you normally do and fill in the diary each morning.</p>' : ''}
            ${cmp && (cmp[0].n || cmp[1].n) ? `<div class="tbl-wrap"><table class="tbl compact sl-cmp"><thead><tr><th></th><th>Baseline (${cmp[0].n})</th><th>Changes (${cmp[1].n})</th><th>Change</th></tr></thead><tbody>
              ${row('Total sleep', 'tst', '', 'up', fh)}${row('Time to fall asleep', 'sol', ' min', 'down', f0)}${row('Awake after falling asleep', 'waso', ' min', 'down', f0)}${row('Efficiency', 'se', '%', 'up', f0)}${row('Quality (1–5)', 'q', '', 'up', (x) => (x == null ? '—' : x.toFixed(1)))}${row('HRV', 'hrv', ' ms', 'up', f0)}${row('Sleep score', 'score', '', 'up', f0)}
            </tbody></table></div><p class="fine">Small studies on yourself are noisy: treat a change as real when it holds for both weeks' worth of nights.</p>` : ''}
            <div class="row"><button class="btn ghost sm" data-act="sl-end">${night > 14 ? 'Start a new study' : 'Stop the study'}</button></div>`}
        </section>
        <section class="card"><div class="card-h"><h2>Last night</h2><span class="muted small">Sleep diary</span></div>
          <form data-submit="sl-diary" class="form-grid sl-form">
            <label class="field" for="sl-d"><span>Morning of</span><input id="sl-d" name="d" type="date" value="${dayKey()}"></label>
            <label class="field" for="sl-q"><span>Quality (1–5)</span><input id="sl-q" name="q" type="number" min="1" max="5" value="3"></label>
            <label class="field" for="sl-bed"><span>Went to bed</span><input id="sl-bed" name="bed" type="time" value="23:00"></label>
            <label class="field" for="sl-sol"><span>Minutes to fall asleep</span><input id="sl-sol" name="sol" type="number" min="0" max="300" value="15"></label>
            <label class="field" for="sl-waso"><span>Minutes awake in the night</span><input id="sl-waso" name="waso" type="number" min="0" max="600" value="10"></label>
            <label class="field" for="sl-wake"><span>Woke up for the day</span><input id="sl-wake" name="wake" type="time" value="06:45"></label>
            <label class="field" for="sl-out"><span>Got out of bed</span><input id="sl-out" name="out" type="time" value="07:00"></label>
            <label class="field" for="sl-nap"><span>Naps yesterday (min)</span><input id="sl-nap" name="nap" type="number" min="0" max="300" value="0"></label>
            <label class="ped-use"><input type="checkbox" name="caf"> Caffeine after 2 pm</label><label class="ped-use"><input type="checkbox" name="alc"> Alcohol in the evening</label>
            <div class="form-end"><button class="btn sm">Save night</button></div></form></section>
      </div>

      <section class="card"><div class="card-h"><h2>Your nights</h2><span class="muted small">${diary.length} diary nights${wn.length ? ` · ${wn.length} wearable nights` : ''}</span></div>
        ${diary.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Night</th><th>In bed</th><th>Asleep</th><th>Efficiency</th><th>To fall asleep</th><th>Awake</th><th>Quality</th><th>Wearable</th><th></th></tr></thead><tbody>
          ${diary.slice(-14).reverse().map((n) => { const x = nightStats(n) || {}, wv = wBy.get(n.d); return `<tr><td class="num">${esc(n.d)}${n.sample ? ' <span class="chip">Example</span>' : n.src === 'import' ? ' <span class="chip">Imported</span>' : ''}</td><td class="num">${n.bed ? esc(n.bed) + '–' + esc(n.out || n.wake || '') : '—'}</td><td class="num">${hm(x.tst)}</td><td class="num">${x.se != null ? x.se + '%' : '—'}</td><td class="num">${x.sol != null ? x.sol + ' min' : '—'}</td><td class="num">${x.waso != null ? x.waso + ' min' : '—'}</td><td class="num">${n.q || '—'}</td><td class="num">${wv ? `${wv.sleepH.toFixed(1)} h · ${esc(wv.via)}` : '—'}</td><td><button class="icon-btn" data-act="sl-del" data-d="${esc(n.d)}" aria-label="Delete ${esc(n.d)}">×</button></td></tr>`; }).join('')}
        </tbody></table></div>` : `<p class="muted small">No diary nights yet. Fill in last night above, import a CSV below${wn.length ? '' : ', or connect a ring or strap on the Wearables page'}.</p><button class="btn ghost sm" data-act="sl-sample">Load an example week</button>`}
        ${wn.length && !diary.length ? `<p class="small">Wearable: ${wn.length} nights, average ${hm(avg(wn.map((x) => x.sleepH * 60)))} asleep${avg(wn.map((x) => x.hrv)) ? `, HRV ${Math.round(avg(wn.map((x) => x.hrv)))} ms` : ''}.</p>` : ''}
      </section>

      <section class="card sl-up"><div class="card-h"><h2>Upload sleep data</h2><span class="muted small">Read on this device; only summary numbers are kept</span></div>
        <div class="sl-drop"><div><b>Sleep study report (PDF)</b><span class="small muted">Overnight polysomnography or a home sleep apnea test: AHI, oxygen, stages, efficiency.</span></div>
          <div><b>Recording (EDF or EDF+)</b><span class="small muted">Signals from a sleep lab or home device. Myo reads blood oxygen and sleep-stage annotations; add the hypnogram file too if it is separate.</span></div>
          <div><b>Sleep app or diary (CSV)</b><span class="small muted">Columns like date, bedtime, wake time, total sleep, efficiency.</span></div></div>
        <div class="row"><label class="btn file">${icon('upload', 16)} ${busy ? esc(busy) : 'Choose files'}<input type="file" multiple accept=".pdf,.edf,.bdf,.csv,.txt,application/pdf,text/csv" data-change="sl-files"></label><span class="fine">Patient names and IDs in files are never read or stored.</span></div>
        ${S.recs.length ? S.recs.slice().reverse().map((r, i) => recCard(r, S.recs.length - 1 - i)).join('') : ''}
        ${S.reports.length ? S.reports.slice().reverse().map((r, i) => reportCard(r, S.reports.length - 1 - i)).join('') : ''}
      </section>

      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Signs of sleep apnea</h2><span class="muted small">Not a diagnosis</span></div>
          <ul class="rc-screen">${SIGNS.map(([k, l]) => `<li><label class="ped-use"><input type="checkbox" data-change="sl-sign" data-k="${k}" ${S.signs[k] ? 'checked' : ''}> ${esc(l)}</label></li>`).join('')}</ul>
          <p class="fine">Three or more signs: ask your doctor about a sleep study. Validated questionnaires (such as STOP-Bang or the Epworth scale) can be added under licence.</p></section>
        <section class="card"><div class="card-h"><h2>Also see a sleep clinician for</h2></div>
          <ul class="ath-list">${OTHER.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="fine">Myo helps you run and read your own sleep experiments. It does not diagnose sleep disorders; a sleep physician interprets formal studies.</p></section>
      </div>`;
    }
  });
  function recCard(r, i) {
    const st = r.stages, sp = r.spo2;
    return `<article class="sl-rec"><div class="card-h"><div><b>${esc(r.name)}</b><span class="muted small block">${r.start ? esc(new Date(r.start).toISOString().slice(0, 16).replace('T', ' ')) + ' · ' : ''}${r.hours} h recorded · ${r.signals.length} signals</span></div><button class="icon-btn" data-act="sl-rm" data-t="recs" data-i="${i}" aria-label="Remove">×</button></div>
      ${st ? `<dl class="sl-kv"><div><dt>Asleep</dt><dd class="num">${hm(st.tst)}</dd></div><div><dt>Efficiency*</dt><dd class="num">${st.se}%</dd></div><div><dt>Awake after sleep onset</dt><dd class="num">${st.waso} min</dd></div><div><dt>REM latency</dt><dd class="num">${st.remLat != null ? st.remLat + ' min' : '—'}</dd></div><div><dt>N1 · N2 · N3 · REM</dt><dd class="num">${st.pct.N1} · ${st.pct.N2} · ${st.pct.N3} · ${st.pct.R}%</dd></div></dl>
        <div class="sl-plot">${hypnoSvg(st)}</div><p class="fine">*Measured across the sleep period (first to last sleep), because lights-off time isn't in the file.</p>` : ''}
      ${sp ? `<dl class="sl-kv"><div><dt>Average SpO₂</dt><dd class="num">${sp.mean}%</dd></div><div><dt>Lowest</dt><dd class="num">${sp.nadir}% ${pill(...band('nadir', sp.nadir))}</dd></div><div><dt>Time below 90%</dt><dd class="num">${sp.t90}% ${pill(...band('t90', sp.t90))}</dd></div></dl><div class="sl-plot">${spo2Svg(sp)}</div>` : ''}
      ${!st && !sp ? `<p class="small muted">No blood-oxygen channel or sleep-stage annotations found. Signals: ${esc(r.signals.slice(0, 10).join(', '))}${r.signals.length > 10 ? '…' : ''}</p>` : ''}</article>`;
  }
  function reportCard(r, i) {
    const keys = PDF_RULES.filter(([k]) => r.m[k] != null);
    return `<article class="sl-rec"><div class="card-h"><div><b>${esc(r.name)}</b><span class="muted small block">Sleep study report · added ${esc(r.at)}</span></div><button class="icon-btn" data-act="sl-rm" data-t="reports" data-i="${i}" aria-label="Remove">×</button></div>
      ${keys.length ? `<dl class="sl-kv">${keys.map(([k, n, , u]) => { const b = band(k, r.m[k]); return `<div><dt>${esc(n)}</dt><dd class="num">${k === 'tst' ? hm(r.m[k]) : r.m[k] + (u.startsWith('%') ? '%' : ' ' + u)}${b ? ' ' + pill(...b) : ''}</dd></div>`; }).join('')}</dl>
        <p class="fine">Bands are the standard adult categories, shown for context. Your sleep physician's interpretation is what counts, especially for treatment.</p>` : '<p class="small muted">No sleep study numbers were found in this PDF. Scanned (image) reports need typing in by hand.</p>'}</article>`;
  }

  /* ── actions ── */
  // last night from the diary or an imported file moves today's readiness, unless a ring or strap measured it (core.js typedVital)
  function toVitals(s, n) { const st = nightStats(n); if (st && st.tst != null) OS.typedVital(s, 'sleepH', Math.round((st.tst / 60) * 10) / 10, n.d); }
  OS.act('sl-start', (f) => {
    const ivs = [...f.querySelectorAll('input[name=iv]:checked')].map((x) => x.value);
    if (!ivs.length) { OS.toast('Pick at least one change for the second week.'); return; }
    OS.update((s) => { ensure(s).study = { start: dayKey(), ivs }; }, { keepSample: true });
    OS.toast('Study started. Fill in the diary each morning.');
  });
  OS.act('sl-end', () => OS.update((s) => { ensure(s).study = null; }, { keepSample: true }));
  OS.act('sl-diary', (f) => {
    const e = f.elements, n = { d: e.d.value || dayKey(), bed: e.bed.value, sol: +e.sol.value || 0, waso: +e.waso.value || 0, wake: e.wake.value, out: e.out.value, q: Math.max(1, Math.min(5, +e.q.value || 3)), nap: +e.nap.value || 0, caf: e.caf.checked, alc: e.alc.checked, src: 'diary' };
    const st = nightStats(n);
    if (!st) { OS.toast('Check the times: getting up must come after going to bed.'); return; }
    OS.update((s) => { const S = ensure(s); S.diary = S.diary.filter((x) => x.d !== n.d); S.diary.push({ ...n, ...st }); toVitals(s, { ...n, ...st }); }, { keepSample: true });
    OS.toast(`Saved: ${hm(st.tst)} asleep, ${st.se}% efficiency.`);
  });
  OS.act('sl-del', (el) => OS.update((s) => { const S = ensure(s); S.diary = S.diary.filter((x) => x.d !== el.dataset.d); }, { keepSample: true }));
  OS.act('sl-rm', (el) => OS.update((s) => { ensure(s)[el.dataset.t].splice(+el.dataset.i, 1); }, { keepSample: true }));
  OS.change('sl-sign', (el) => OS.update((s) => { ensure(s).signs[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.act('sl-sample', () => {
    const ex = [['23:10', 25, 20, '06:40', '06:55', 3], ['23:40', 35, 30, '06:45', '07:10', 2], ['22:55', 15, 10, '06:35', '06:50', 4], ['00:20', 40, 25, '07:30', '08:00', 2], ['23:05', 20, 15, '06:40', '06:50', 3], ['23:30', 15, 35, '06:45', '07:00', 3], ['22:50', 10, 10, '06:30', '06:40', 4]];
    OS.update((s) => { const S = ensure(s); ex.forEach(([bed, sol, waso, wake, out, q], i) => { const n = { d: dayKey(addDays(new Date(), -(7 - i))), bed, sol, waso, wake, out, q, src: 'diary', sample: true }; S.diary = S.diary.filter((x) => x.d !== n.d); S.diary.push({ ...n, ...nightStats(n) }); }); }, { keepSample: true });
    OS.toast('Loaded 7 example nights, marked as examples. Delete them when you add your own.');
  });
  OS.change('sl-files', async (el) => {
    const files = [...(el.files || [])]; if (!files.length) return;
    const recs = [], reports = [], nights = [], problems = [];
    for (const f of files) {
      busy = `Reading ${f.name}…`; if (OS.current === 'sleep') OS.render();
      try {
        if (/\.(edf|bdf)$/i.test(f.name)) recs.push(await parseEdf(f));
        else if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') { if (!OS.pdfToLines) throw new Error('The PDF reader is not available.'); reports.push({ name: f.name, at: dayKey(), m: parseReport((await OS.pdfToLines(f)).join('\n')) }); }
        else { const n = parseCsv(await f.text()); if (!n.length) throw new Error(`${f.name}: no nights found (need a date and sleep times or total sleep).`); nights.push(...n); }
      } catch (e) { problems.push(e.message || String(e)); }
    }
    busy = '';
    // a signals file and a separate hypnogram file from the same night become one recording
    const merged = [];
    recs.forEach((r) => { const mate = merged.find((m) => (m.stages && !m.spo2 && r.spo2 && !r.stages) || (m.spo2 && !m.stages && r.stages && !r.spo2)); if (mate) { Object.assign(mate, { stages: mate.stages || r.stages, spo2: mate.spo2 || r.spo2, name: mate.name + ' + ' + r.name, signals: [...mate.signals, ...r.signals] }); } else merged.push(r); });
    OS.update((s) => { const S = ensure(s); S.recs.push(...merged.map((r) => ({ ...r, at: dayKey() }))); S.reports.push(...reports); nights.forEach((n) => { S.diary = S.diary.filter((x) => x.d !== n.d); S.diary.push(n); }); if (nights.length) toVitals(s, nights.reduce((a, n) => (n.d > a.d ? n : a))); }, { keepSample: true });
    OS.toast(problems.length ? problems[0] : `Added ${merged.length + reports.length} file${merged.length + reports.length === 1 ? '' : 's'}${nights.length ? ` and ${nights.length} nights` : ''}.`);
  });

  OS.sleep = { parseEdf, parseReport, parseCsv, hypno, nightStats };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LOOKS: a visual engineering build process for physique, skin, face and procedures ═══
   Pipeline: Baseline → Target → Blueprint → Skin → Face & grooming → Procedures → Progress.
   · Baseline: tape measurements → body-fat estimate (US Navy or RFM), lean mass, FFMI, proportion ratios
   · Target: six physique builds with sex-specific body-fat and shoulder:waist ranges
   · Blueprint: now-vs-target engineering drawing (widths to scale), 12-month projection from typical rates,
     phase timeline (cut / build / refine) with calories, protein and per-muscle weekly sets, 3D muscle emphasis
   · Skin: Fitzpatrick type, skin type and concerns → evidence-graded AM/PM routine; even tone, never lightening
   · Face & grooming: non-surgical levers, plus myths and harmful trends called out
   · Procedures: injectables, lasers, implants and surgery with downtime, longevity, cost tier and risks;
     dangerous practices; a consult checklist; a self-check for appearance distress before booking anything
   · Progress: on-device photos (shared with Body Scan) in a before/after slider, measurement trends
   Myo never rates faces or bodies, never doses prescription drugs or hormones, and keeps photos on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp } = OS;

  const MUS = { delts: 'Shoulders', back: 'Back and lats', chest: 'Chest', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', core: 'Abs', obliques: 'Obliques', quads: 'Quads', adductors: 'Inner thighs', calves: 'Calves', rotator: 'Rotator cuff', glutes: 'Glutes', hamstrings: 'Hamstrings', neck: 'Neck and traps', tibialis: 'Shins' };
  const ALL_MUS = ['delts', 'back', 'chest', 'biceps', 'triceps', 'core', 'quads', 'glutes', 'hamstrings', 'calves', 'neck'];
  // t: shape template relative to waist = 1 (chest, hips, thigh, calf, neck) for the mini drawings
  const ARCH = [
    { k: 'vtaper', name: 'V-taper', line: 'Wide shoulders and back over a narrow waist.', hi: ['delts', 'back', 'chest'], hi2: ['rotator', 'biceps', 'triceps', 'core'], bf: { M: [10, 13], F: [18, 22] }, swr: { M: [1.55, 1.65], F: [1.4, 1.5] }, view: 'torso', t: [1.25, 1.08, 0.66, 0.44, 0.48] },
    { k: 'athletic', name: 'Athletic all-rounder', line: 'Balanced muscle head to toe, ready for any sport.', hi: ['delts', 'back', 'quads', 'glutes'], hi2: ['chest', 'hamstrings', 'core', 'calves'], bf: { M: [12, 15], F: [20, 24] }, swr: { M: [1.45, 1.55], F: [1.35, 1.45] }, view: 'torso', t: [1.2, 1.12, 0.72, 0.46, 0.48] },
    { k: 'lean', name: 'Lean line', line: 'Long, light and defined, like a swimmer or dancer.', hi: ['back', 'delts', 'core'], hi2: ['obliques', 'calves', 'glutes'], bf: { M: [9, 12], F: [17, 21] }, swr: { M: [1.45, 1.55], F: [1.35, 1.45] }, view: 'torso', t: [1.15, 1.06, 0.62, 0.42, 0.45] },
    { k: 'power', name: 'Power build', line: 'Dense and strong: thick back, legs and traps.', hi: ['back', 'quads', 'glutes', 'hamstrings'], hi2: ['chest', 'neck', 'forearms', 'delts'], bf: { M: [15, 20], F: [22, 28] }, swr: { M: [1.4, 1.5], F: [1.3, 1.4] }, view: 'legs', t: [1.22, 1.16, 0.8, 0.5, 0.54] },
    { k: 'xframe', name: 'X-frame', line: 'Shoulders and hips wide, waist narrow: an hourglass build.', hi: ['glutes', 'delts', 'back', 'hamstrings'], hi2: ['quads', 'adductors', 'core'], bf: { M: [11, 14], F: [20, 25] }, swr: { M: [1.5, 1.6], F: [1.4, 1.5] }, view: 'legs', t: [1.18, 1.25, 0.78, 0.47, 0.46] },
    { k: 'classic', name: 'Classic proportion', line: 'Old-school symmetry: arms, calves and neck in proportion.', hi: ['delts', 'chest', 'biceps', 'triceps', 'calves'], hi2: ['back', 'neck', 'quads'], bf: { M: [10, 12], F: [18, 21] }, swr: { M: [1.55, 1.62], F: [1.4, 1.48] }, view: 'torso', t: [1.28, 1.1, 0.7, 0.5, 0.5] }
  ];
  const TAGE = ['Under 1 year', '1–3 years', '3+ years'];
  const GAIN = { M: [5, 2.5, 1], F: [2.5, 1.25, 0.5] }; // typical lean kg per year by training age

  const FITZ = [['I', 'Always burns, never tans', '#f3d9c6'], ['II', 'Usually burns, tans a little', '#e6bd9c'], ['III', 'Sometimes burns, tans gradually', '#cf9c74'], ['IV', 'Rarely burns, tans easily', '#a9744b'], ['V', 'Very rarely burns', '#7a4e2e'], ['VI', 'Never burns, deeply pigmented', '#47291a']];
  const STYPE = [['oily', 'Oily'], ['combo', 'Combination'], ['normal', 'Normal'], ['dry', 'Dry'], ['sensitive', 'Sensitive']];
  const CONC = [['acne', 'Breakouts'], ['marks', 'Dark marks after spots, uneven tone'], ['melasma', 'Melasma (patchy brown areas)'], ['aging', 'Fine lines and sun damage'], ['texture', 'Texture, pores, acne scars'], ['redness', 'Redness or flushing'], ['dry', 'Dry, tight or irritated'], ['bumps', 'Razor bumps, ingrown hairs'], ['kp', 'Rough bumps on arms (KP)'], ['circles', 'Dark circles'], ['hair', 'Thinning scalp hair']];
  const ACT = {
    spf: ['Broad-spectrum sunscreen SPF 30+', 'A', 'Prevents burning, dark marks, melasma flares and photoaging. The base of every routine.', 'Every morning, two finger-lengths for face and neck; reapply every 2 hours outdoors.'],
    tint: ['Tinted mineral sunscreen with iron oxides', 'B', 'Also blocks visible light, which drives melasma and dark marks, especially in deeper skin tones.', 'Every morning in place of plain sunscreen.'],
    clean: ['Gentle, non-foaming cleanser', 'B', 'Cleans without stripping the skin barrier.', 'Evening always; morning a rinse is enough for dry skin.'],
    moist: ['Moisturiser with ceramides', 'B', 'Repairs the barrier and cuts irritation from active ingredients.', 'Morning and evening.'],
    adap: ['Adapalene 0.1% gel (over-the-counter retinoid)', 'A', 'Clears and prevents breakouts, smooths texture, fades marks and treats sun damage.', 'Evening, a pea-sized amount for the whole face; start 2–3 nights a week and build up. Not during pregnancy.'],
    bpo: ['Benzoyl peroxide 2.5–5% wash', 'A', 'Kills acne bacteria with no resistance; works on face, chest and back.', 'Leave on 1–2 minutes, then rinse. It bleaches towels.'],
    aza: ['Azelaic acid 10–20%', 'A', 'Treats breakouts, redness and dark marks; gentle on sensitive skin and deeper skin tones, and pregnancy-safe.', 'Once or twice a day.'],
    nia: ['Niacinamide 4–5%', 'B', 'Evens tone, calms redness, reduces oil and supports the barrier.', 'Morning or evening.'],
    vitc: ['Vitamin C serum', 'B', 'Antioxidant under sunscreen; brightens and evens tone.', 'Morning, before sunscreen.'],
    txa: ['Tranexamic acid serum', 'B', 'Fades melasma and stubborn dark marks.', 'Once or twice a day.'],
    sal: ['Salicylic acid 0.5–2%', 'B', 'Unclogs pores; helps blackheads and razor bumps.', 'Evening, a few times a week; not on retinoid nights at first.'],
    urea: ['Urea 10% or lactic acid body lotion', 'B', 'Smooths rough bumps (KP) and dry body skin.', 'Daily after showering.'],
    minox: ['Minoxidil 5% foam (over the counter)', 'A', 'Slows pattern hair loss and regrows some hair.', 'As labelled. Takes 4–6 months, works only while used, and early shedding is normal.'],
    shave: ['Shave or trim technique', 'B', 'Cuts razor bumps, which are most common with curly or coily hair.', 'Single blade, with the grain, no skin stretching; or trim to 1 mm. Laser hair removal is the long-term fix.'],
    eyes: ['Sleep, cold compress and allergy control', 'C', 'Reduce puffiness and some dark circles; pigment-type circles also respond to sunscreen and azelaic acid.', 'Daily.']
  };
  const DERM_RX = ['Prescription retinoids (tretinoin, tazarotene)', 'Antibiotics or isotretinoin for severe or scarring acne', 'Spironolactone for hormonal acne in women', 'Hydroquinone or triple-combination cream for melasma', 'Ivermectin or metronidazole cream for rosacea', 'Finasteride or oral minoxidil for hair loss'];

  const FACE = [
    ['leaner', 'Lower body fat', 'B', 'Jawline and cheekbones show more as body fat falls; the face follows the body.', 'Run the blueprint cut.'],
    ['sleep', 'Sleep 7–9 hours, little alcohol', 'B', 'Short sleep shows as puffiness, dull skin and darker under-eyes; people rate sleep-deprived faces as more tired.', 'See the Sleep page.'],
    ['posture', 'Head and shoulder posture', 'B', 'A forward head shortens the neck line and softens the jaw in profile.', 'A side progress photo measures "Head forward". Chin tucks and upper-back work.'],
    ['skin', 'A real skin routine', 'A', 'Daily sunscreen and a retinoid are the best-evidenced anti-aging steps there are.', 'Skin step.'],
    ['hairloss', 'Treat hair loss early', 'A', 'Treatment keeps more hair than it regrows, so starting early matters.', 'Minoxidil in the Skin step; a dermatologist for prescription options.'],
    ['hair', 'Haircut and hairline', 'C', 'A cut suited to face shape and hair type reframes the whole face.', 'Ask for a cut for your face shape; keep it up every 3–5 weeks.'],
    ['brows', 'Brows and facial hair', 'C', 'Tidy brows and a beard shaped to the jaw sharpen the face.', 'Set the beard neckline about two fingers above the Adam\'s apple.'],
    ['teeth', 'Teeth', 'B', 'Whiter, straighter teeth change a smile more than most procedures.', 'Dentist check, whitening, aligners if needed.'],
    ['fit', 'Clothes that fit', 'C', 'Tailoring at the shoulders and waist shows a V-taper or hourglass before the body gets there.', 'Shoulder seams on the shoulder bone; shirts tapered at the waist.'],
    ['eyes', 'Frames and eyes', 'C', 'Frames sized to the face; treating allergies and dry eyes makes eyes look clearer.', 'Optician fitting.']
  ];
  const MYTHS = [
    ['Mewing (tongue posture to reshape the jaw)', 'N', 'No evidence it changes adult bone. Good tongue and head posture can tidy the profile a little; it won\'t move the jaw.'],
    ['Bone smashing', 'X', 'Hitting the face to "remodel" bone causes fractures, nerve damage and asymmetry.'],
    ['Hard gum or jaw trainers for hours', 'N', 'Jaw-muscle growth is modest and can widen the lower face; long sessions can strain the jaw joint.'],
    ['Face yoga and facial exercises', 'N', 'One small study found slightly fuller cheeks; the evidence is weak.'],
    ['DIY palate expanders or "thumb pulling"', 'X', 'Can damage teeth and gums. Adult jaw width needs an orthodontist.'],
    ['Dehydrating or diuretics for definition', 'X', 'Dangerous for heart rhythm and kidneys, and the effect lasts hours.']
  ];
  // [k, category, name, what it does, who does it, downtime, how long it lasts, cost tier, risks]
  const PROCS = [
    ['tox', 'face', 'Neuromodulator injections (botulinum toxin)', 'Softens forehead, frown and crow\'s-feet lines; can slim a large jaw muscle.', 'Physician, or a nurse under one', '0–1 day', '3–4 months', '$', 'Bruising, headache, brief eyelid or brow droop, uneven result.'],
    ['filler', 'face', 'Hyaluronic-acid fillers', 'Shape or volume for lips, cheeks, chin, jawline or under-eyes. Can be dissolved.', 'Physician or trained nurse injector', '1–3 days of swelling', '6–18 months', '$$', 'Lumps and swelling; rarely a blocked blood vessel that can scar skin or affect sight. Choose an injector who keeps the dissolving enzyme (hyaluronidase) on hand.'],
    ['deoxy', 'face', 'Fat-dissolving injection under the chin', 'Shrinks a small double chin over 2–4 sessions.', 'Dermatologist or plastic surgeon', '1–2 weeks of swelling', 'Permanent for treated fat', '$$', 'Swelling and numbness; rarely a nerve injury that changes the smile for weeks.'],
    ['chin', 'face', 'Chin implant or sliding genioplasty', 'More chin projection and a stronger profile; genioplasty moves your own bone.', 'Plastic, facial plastic or maxillofacial surgeon', '1–2 weeks', 'Permanent', '$$$', 'Infection, implant shift, lip or chin numbness, asymmetry.'],
    ['jaw', 'face', 'Jaw angle implants', 'A wider, squarer jawline.', 'Facial plastic or maxillofacial surgeon', '2–3 weeks', 'Permanent', '$$$$', 'Infection, asymmetry, nerve injury, visible implant edges.'],
    ['ortho', 'face', 'Jaw surgery (orthognathic)', 'Moves the jaws to fix the bite, which also changes the profile. Done with braces; often insured when the bite needs it.', 'Maxillofacial surgeon with an orthodontist', '6–12 weeks', 'Permanent', '$$$$', 'Numbness, relapse, the risks of major surgery.'],
    ['rhino', 'face', 'Rhinoplasty', 'Reshapes the nose and can improve breathing.', 'Plastic or facial plastic surgeon', '1–2 weeks visible; swelling settles over a year', 'Permanent', '$$$$', 'Breathing changes, asymmetry; about 1 in 10 have a revision.'],
    ['bleph', 'face', 'Eyelid surgery', 'Removes heavy upper-lid skin or lower-lid bags.', 'Plastic, facial plastic or oculoplastic surgeon', '1–2 weeks', 'Many years', '$$$', 'Dry eyes, trouble closing the eyes, asymmetry.'],
    ['peel', 'skin', 'Chemical peels', 'Light peels brighten and even tone; deeper peels treat lines and scars.', 'Dermatologist; light peels by a trained aesthetician', '0–10 days by depth', 'Weeks to years', '$–$$', 'Dark or light patches, especially in deeper skin tones: stick to light peels with an experienced provider.'],
    ['needle', 'skin', 'Microneedling (with or without radiofrequency)', 'Improves acne scars, texture and pores, and is safe across skin tones.', 'Dermatologist or medical clinic', '1–3 days of redness', 'Lasting, after 3–6 sessions', '$–$$', 'Redness; infection if not sterile. Home rollers deeper than 0.5 mm are a bad idea.'],
    ['laser', 'skin', 'Fractional laser resurfacing', 'Lines, sun damage, scars and texture.', 'Dermatologist or plastic surgeon', '3–10 days', 'Years', '$$–$$$', 'Dark marks or lightening in deeper skin tones (non-ablative settings are safer), infection, scarring.'],
    ['ipl', 'skin', 'IPL and vascular lasers', 'Redness, broken veins and sun spots.', 'Dermatologist', '1–3 days', 'Months to years', '$$', 'Burns and pigment changes. IPL is not for deeper skin tones.'],
    ['lhr', 'skin', 'Laser hair removal', 'Long-term hair reduction; ends razor bumps. Nd:YAG 1064 nm lasers are the safer choice for deeper skin tones.', 'Dermatologist or supervised laser clinic', 'None', 'Long-term after 6–8 sessions', '$$', 'Burns or pigment changes with the wrong laser for your skin type.'],
    ['cryo', 'body', 'Fat freezing (cryolipolysis)', 'Trims a small pinchable bulge by around a fifth. Not weight loss.', 'Medical aesthetic clinic', 'None to a few days', 'Permanent for removed cells', '$$', 'Numbness; rarely the treated fat grows instead (paradoxical adipose hyperplasia) and needs surgery.'],
    ['lipo', 'body', 'Liposuction', 'Removes stubborn fat to refine contour. Not a weight-loss tool.', 'Plastic surgeon', '1–2 weeks; compression for 4–6', 'Permanent if weight stays stable', '$$$', 'Uneven contour, fluid collections, blood clots, rarely fat embolism.'],
    ['pec', 'body', 'Pectoral implants', 'A fuller upper chest when training has plateaued.', 'Plastic surgeon', '2 weeks off work; no chest training for about 6', 'Long-term', '$$$$', 'Fluid collection, implant shift, scar-capsule tightening, infection.'],
    ['calf', 'body', 'Calf implants', 'Bigger or more even calves. Calf size is strongly genetic.', 'Plastic surgeon', '2–4 weeks', 'Long-term', '$$$', 'Asymmetry, implant shift; rarely nerve or pressure problems in the calf.'],
    ['glute', 'body', 'Gluteal implants', 'Glute projection with a silicone implant.', 'Plastic surgeon', '3–6 weeks of limited sitting', 'Long-term', '$$$$', 'Infection, wound breakdown, implant shift.'],
    ['bbl', 'body', 'Gluteal fat grafting ("BBL")', 'Moves your own fat to the hips and glutes.', 'Plastic surgeon only', '2–3 weeks of limited sitting', 'Permanent for fat that survives', '$$$$', 'Has had one of the highest death rates in aesthetic surgery, from fat entering large veins. Safety guidance: fat only above the muscle, ideally under ultrasound. Ask how they make sure of that.'],
    ['breast', 'body', 'Breast augmentation', 'Size and shape with implants or fat grafting.', 'Plastic surgeon', '1–2 weeks; 6 before heavy upper-body training', 'Implants are not lifetime devices', '$$$$', 'Capsule tightening, rupture, revision surgery; a rare lymphoma (BIA-ALCL) linked mostly to textured implants; some report whole-body symptoms.'],
    ['gyno', 'body', 'Male chest reduction (gynecomastia)', 'Removes gland tissue and fat. See a doctor first: medicines, hormones or supplements can be the cause.', 'Plastic surgeon', '1–2 weeks', 'Permanent once the cause is gone', '$$$', 'Uneven contour, nipple numbness, regrowth if the cause continues.'],
    ['tummy', 'body', 'Tummy tuck', 'Removes loose skin and tightens the abdominal wall after big weight loss or pregnancy.', 'Plastic surgeon', '2–4 weeks', 'Permanent if weight is stable', '$$$$', 'Fluid collection, wound problems, blood clots, a long scar.'],
    ['fue', 'hair', 'Hair transplant (FUE or FUT)', 'Moves follicles from the back of the head to thinning areas. Most people keep medical treatment going to protect the rest.', 'Hair restoration surgeon', '7–10 days', 'Permanent for moved follicles', '$$$–$$$$', 'Poor growth, scarring, an unnatural hairline from low-quality clinics.'],
    ['teeth', 'hair', 'Whitening, aligners and veneers', 'Whitening brightens, aligners straighten, veneers reshape. Veneers remove enamel and need replacing every 10–15 years.', 'Dentist or orthodontist', 'None', 'Varies', '$–$$$$', 'Sensitivity, relapse without retainers, permanent enamel loss with veneers.']
  ];
  const PCAT = [['all', 'All'], ['face', 'Face'], ['skin', 'Skin'], ['body', 'Body'], ['hair', 'Hair and teeth']];
  const DANGER = [
    ['Injected oils ("synthol", site-enhancement oil)', 'Abscesses, nerve damage and permanent deformity; removal can need surgery.'],
    ['Silicone or "pumping" injections by non-medical people', 'Deaths, migrating lumps and lifelong inflammation.'],
    ['Melanotan tanning injections or nasal sprays', 'Not approved anywhere; new and changing moles, nausea, raised blood pressure.'],
    ['Skin-lightening creams bought online', 'Can contain mercury or strong steroids: kidney damage, thin skin, stretch marks.'],
    ['Needle-free "hyaluron pens" and self-injected filler', 'Regulators warn of blocked vessels, scarring and blindness.'],
    ['Tanning beds', 'A proven cause of melanoma. Sunless tanner gives colour safely.'],
    ['Performance drugs for looks', 'Steroids, SARMs and similar carry heart, liver, fertility and mood risks. Myo does not plan them; the Stack page covers risks and monitoring.']
  ];
  const CONSULT = ['Board-certified in the specialty for this procedure', 'Operates in an accredited facility with a certified anaesthesia provider', 'Does this often, and shows results on people with your skin tone and build', 'Explains the risks, and who handles a complication and how', 'Gives one total price: surgeon, anaesthesia, facility, garments, revisions', 'Has a recovery plan, including time off training and work', 'Knows every medicine, supplement and performance drug you take', 'You stopped nicotine for as long as they ask (it slows healing)', 'At least 2 weeks between the consult and booking', 'If abroad: a follow-up and complication plan for when you are home'];
  const SELF = [['time', 'I think about a part of my appearance for more than an hour a day'], ['check', 'I check mirrors, compare myself, or hide the area many times a day'], ['life', 'Worry about my looks gets in the way of work, school, dating or going out'], ['seen', 'People say the flaw is barely visible, but it feels obvious to me'], ['after', 'After past changes or procedures I feel just as bad, or move on to a new area']];
  const STEPS = [['base', 'Baseline', 'Measure'], ['target', 'Target', 'Pick the build'], ['blue', 'Blueprint', 'Gap and plan'], ['skin', 'Skin', 'Routine'], ['face', 'Face', 'Grooming levers'], ['proc', 'Procedures', 'Options, safely'], ['prog', 'Progress', 'Photos and trends']];
  const FIELDS = [['weight', 'Weight', 'kg', 1], ['waist', 'Waist at the navel', 'cm', 1], ['shoulders', 'Shoulders, around the widest point', 'cm', 1], ['hips', 'Hips, around the widest point', 'cm', 1], ['chest', 'Chest, under the armpits', 'cm'], ['neck', 'Neck, below the Adam\'s apple', 'cm'], ['arm', 'Upper arm, flexed', 'cm'], ['thigh', 'Thigh, widest', 'cm'], ['calf', 'Calf, widest', 'cm'], ['bf', 'Body fat from a scan (optional)', '%']];

  let tab = 'base', pcat = 'all', pa = null, pb = null;
  try { tab = localStorage.getItem('myo-looks-tab') || 'base'; } catch {}
  const urls = {};

  function ensure(s) {
    if (!s.looks) s.looks = { arch: null, sex: null, tage: 1, hCm: null, meas: [], skin: { fitz: null, type: null, concerns: [] }, face: {}, short: [], self: {} };
    const L = s.looks;
    if (!Array.isArray(L.meas)) L.meas = []; if (!Array.isArray(L.short)) L.short = [];
    if (!L.skin) L.skin = { fitz: null, type: null, concerns: [] }; if (!L.skin.concerns) L.skin.concerns = [];
    if (!L.face) L.face = {}; if (!L.self) L.self = {};
    return L;
  }
  const sexOf = (s, L) => L.sex || (s.profile && s.profile.sex === 'F' ? 'F' : 'M');
  const hOf = (s, L) => +L.hCm || (s.profile && +s.profile.heightCm) || 175;
  const archOf = (L) => ARCH.find((a) => a.k === L.arch) || null;
  const latest = (L) => [...L.meas].sort((a, b) => a.d.localeCompare(b.d)).pop() || null;
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
  const mid = (r) => (r[0] + r[1]) / 2;

  /* ── body maths ── */
  function bodyFat(m, sex, h) {
    if (m.bf) return { v: +m.bf, how: 'from your scan' };
    const lg = Math.log10, i = (x) => x / 2.54;
    if (m.waist && m.neck && (sex === 'M' || m.hips) && m.waist > m.neck) {
      const v = sex === 'M' ? 86.01 * lg(i(m.waist - m.neck)) - 70.041 * lg(i(h)) + 36.76 : 163.205 * lg(i(m.waist + m.hips - m.neck)) - 97.684 * lg(i(h)) - 78.387;
      if (Number.isFinite(v) && v > 3 && v < 60) return { v: r1(v), how: 'tape estimate (US Navy)' };
    }
    if (m.waist) { const v = (sex === 'M' ? 64 : 76) - 20 * (h / m.waist); if (v > 3 && v < 60) return { v: r1(v), how: 'waist estimate (RFM)' }; }
    return null;
  }
  function stats(m, sex, h) {
    if (!m) return null;
    const bf = bodyFat(m, sex, h), lean = bf ? m.weight * (1 - bf.v / 100) : null, hm = h / 100;
    const ffmi = lean ? lean / (hm * hm) : null;
    return { bf, lean, ffmi, nffmi: ffmi ? ffmi + 6.1 * (1.8 - hm) : null, swr: m.shoulders && m.waist ? m.shoulders / m.waist : null, whr: m.waist && m.hips ? m.waist / m.hips : null, whtr: m.waist / h };
  }
  const fill = (m) => { const w = m.waist; return { neck: m.neck || w * 0.46, shoulders: m.shoulders || w * 1.38, chest: m.chest || w * 1.17, waist: w, hips: m.hips || w * 1.12, thigh: m.thigh || (m.hips || w * 1.12) * 0.58, calf: m.calf || (m.hips || w * 1.12) * 0.38, arm: m.arm || w * 0.42 }; };
  function tdee(s, L, weight) {
    const p = s.profile || {}, h = hOf(s, L), age = +p.age || 30, sex = sexOf(s, L);
    return (10 * weight + 6.25 * h - 5 * age + (sex === 'M' ? 5 : -161)) * (+p.activity || 1.5);
  }
  // 12-month projection from typical rates (rough by design; bodies vary)
  function project(s, L) {
    const m = latest(L), A = archOf(L); if (!m || !A) return null;
    const sex = sexOf(s, L), h = hOf(s, L), st = stats(m, sex, h); if (!st || !st.bf) return null;
    const bfT = mid(A.bf[sex]), fatNow = m.weight * st.bf.v / 100, leanNow = m.weight - fatNow;
    const cutFat = fatNow - (leanNow * bfT) / (100 - bfT);
    const cut = cutFat > 1.5 ? Math.ceil(cutFat / (m.weight * 0.0075)) : 0, refine = 6, build = Math.max(12, 52 - cut - refine);
    const gain = GAIN[sex][L.tage ?? 1] * Math.min(1, (build + cut * 0.3) / 46);
    const leanT = leanNow + gain, fatT = (leanT * bfT) / (100 - bfT), dF = fatT - fatNow;
    const pri = (g) => (A.hi.includes(g) ? 1 : A.hi2.includes(g) ? 0.5 : 0.2), cur = fill(m);
    const tgt = {
      neck: cur.neck + dF * 0.1 + gain * 0.3 * pri('neck'), shoulders: cur.shoulders + dF * 0.35 + gain * 1.6 * (pri('delts') + pri('back')) / 2,
      chest: cur.chest + dF * 0.45 + gain * 1.2 * (pri('chest') + pri('back')) / 2, waist: cur.waist + dF * 0.9,
      hips: cur.hips + dF * 0.6 + gain * 1.2 * pri('glutes'), thigh: cur.thigh + dF * 0.3 + gain * 0.8 * (pri('quads') + pri('hamstrings')) / 2,
      calf: cur.calf + dF * 0.08 + gain * 0.35 * pri('calves'), arm: cur.arm + dF * 0.15 + gain * 0.5 * (pri('biceps') + pri('triceps')) / 2
    };
    const T = tdee(s, L, m.weight), kc = (x) => Math.round(x / 50) * 50;
    const phases = [];
    if (cut) phases.push({ k: 'cut', name: 'Cut', weeks: cut, kcal: kc(T - 450), protein: Math.round(m.weight * 2.2), body: `Lose about ${r1(cutFat)} kg of fat at 0.5–1% of body weight a week. Keep lifting heavy so muscle stays.`, cardio: '8–10k steps a day; 2 easy cardio sessions' });
    phases.push({ k: 'build', name: cut ? 'Lean build' : 'Build', weeks: build, kcal: kc(T + (st.bf.v > A.bf[sex][1] ? 0 : 250)), protein: Math.round(m.weight * 1.8), body: `Add about ${r1(gain)} kg of lean mass. Gain no more than ${L.tage ? '0.25–0.5' : '0.5–1'}% of body weight a month; if the waist grows faster than the shoulders, cut calories by 150.`, cardio: '7–9k steps a day; 1–2 conditioning sessions' });
    phases.push({ k: 'refine', name: 'Refine', weeks: refine, kcal: kc(T - 250), protein: Math.round(m.weight * 2), body: 'A short, gentle cut to sharpen definition; skin, grooming and posture finish. Retake photos and measure.', cardio: 'Steps as in the cut' });
    return { A, sex, h, m, st, cur, tgt, bfT, gain, weightT: leanT + fatT, phases, swrT: tgt.shoulders / tgt.waist, ffmiT: (leanT / ((h / 100) ** 2)) + 6.1 * (1.8 - h / 100) };
  }

  /* ── drawings ── */
  const wid = (c, r) => (2 * c) / (Math.PI * (1 + r)); // front width from a circumference, elliptical section
  const f1 = (x) => x.toFixed(1);
  function halfW(c, k) { return { n: wid(c.neck, 0.9) * k / 2, s: wid(c.shoulders, 0.55) * k / 2, c: wid(c.chest, 0.7) * k / 2, w: wid(c.waist, 0.75) * k / 2, h: wid(c.hips, 0.65) * k / 2, t: wid(c.thigh, 0.9) * k / 2, ca: wid(c.calf, 0.9) * k / 2 }; }
  function outline(d, cx) {
    const tw = d.t, legC = Math.max(tw + 1.5, d.h - tw * 0.95);
    const R = [[d.n, 50], [d.n * 1.1, 62], [d.n + (d.s - d.n) * 0.6, 72], [d.s, 94], [d.c, 130], [(d.c + d.w) / 2, 163], [d.w, 196], [d.h, 234], [legC + tw, 270], [legC + tw * 0.6, 334], [legC + d.ca, 364], [legC + d.ca * 0.42, 404], [legC - d.ca * 0.42, 404], [legC - d.ca * 0.85, 366], [legC - tw * 0.55, 334], [Math.max(1.5, legC - tw), 276]];
    const pts = [...R, [0, 264], ...R.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [cx + x, y]);
    const n = pts.length; let p = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], e = pts[(i + 2) % n];
      p += `C${f1(b[0] + (c[0] - a[0]) / 6)},${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)},${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])},${f1(c[1])}`;
    }
    return p + 'Z';
  }
  const DIMS = [['S', 'shoulders', 'Shoulders', 94], ['C', 'chest', 'Chest', 130], ['W', 'waist', 'Waist', 196], ['H', 'hips', 'Hips', 234], ['T', 'thigh', 'Thigh', 270], ['K', 'calf', 'Calf', 364]];
  function blueprint(P) {
    const k = 190 / Math.max(wid(P.cur.shoulders, 0.55), wid(P.tgt.shoulders, 0.55)), cx = 140;
    const a = halfW(P.cur, k), b = halfW(P.tgt, k), key = { shoulders: 's', chest: 'c', waist: 'w', hips: 'h', thigh: 't', calf: 'ca' };
    const dims = DIMS.map(([tag, f, , y]) => {
      const hw = Math.max(a[key[f]], b[key[f]]), legC = Math.max(b.t + 1.5, b.h - b.t * 0.95);
      const x0 = f === 'thigh' || f === 'calf' ? cx + legC - b[key[f]] : cx - hw, x1 = f === 'thigh' || f === 'calf' ? cx + legC + b[key[f]] : cx + hw;
      return `<g class="lk-dim"><line x1="${f1(x0)}" x2="${f1(x1)}" y1="${y}" y2="${y}" marker-start="url(#lk-ar)" marker-end="url(#lk-ar)"/><line x1="${f1(x1 + 3)}" x2="262" y1="${y}" y2="${y}" class="lk-lead"/><circle cx="272" cy="${y}" r="9"/><text x="272" y="${y + 3.5}" text-anchor="middle">${tag}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 290 420" class="lk-bp" role="img" aria-label="Blueprint: your outline now (dashed) and the projected target outline (solid). Widths to scale, heights schematic.">
      <defs><pattern id="lk-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="lk-gl"/></pattern><pattern id="lk-grid5" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" class="lk-gl2"/></pattern>
      <marker id="lk-ar" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L8 4L0 7z" class="lk-arh"/></marker></defs>
      <rect width="290" height="420" fill="url(#lk-grid)"/><rect width="290" height="420" fill="url(#lk-grid5)"/>
      <line x1="${cx}" x2="${cx}" y1="4" y2="414" class="lk-axis"/>
      <ellipse cx="${cx}" cy="27" rx="15" ry="19" class="lk-tgt"/>
      <path d="${outline(b, cx)}" class="lk-tgt"/><path d="${outline(a, cx)}" class="lk-now"/>${dims}</svg>`;
  }
  function mini(A, sex) {
    const t = A.t, w = 80, f = sex === 'F' ? [1.12, 1.08] : [1, 1], c = { waist: w, shoulders: w * mid(A.swr[sex]), chest: w * t[0], hips: w * t[1] * f[0], thigh: w * t[2] * f[1], calf: w * t[3], neck: w * t[4] };
    const d = halfW(c, 150 / wid(c.shoulders, 0.55)), hi = A.hi.length;
    return `<svg viewBox="0 0 200 420" class="lk-mini" aria-hidden="true"><ellipse cx="100" cy="27" rx="14" ry="18"/><path d="${outline(d, 100)}"/><text x="100" y="416" text-anchor="middle">${hi} priorities</text></svg>`;
  }

  /* ── skin routine ── */
  function routine(sk) {
    const c = new Set(sk.concerns), deep = ['IV', 'V', 'VI'].includes(sk.fitz), am = ['clean'], pm = ['clean'], extra = [];
    const amT = [], pmT = [];
    if (c.has('acne') || c.has('texture') || c.has('aging')) pmT.push('adap');
    if (c.has('acne')) amT.push('bpo');
    if (c.has('marks') || c.has('melasma') || c.has('redness')) (pmT.length ? amT : pmT).push('aza');
    if (c.has('melasma')) pmT.push('txa');
    if (c.has('aging') || (c.has('marks') && !c.has('melasma'))) amT.push('vitc');
    if (sk.type === 'oily' || c.has('redness')) amT.push('nia');
    if (c.has('bumps')) { pmT.push('sal'); extra.push('shave'); }
    if (c.has('kp')) extra.push('urea');
    if (c.has('hair')) extra.push('minox');
    if (c.has('circles')) extra.push('eyes');
    const uniq = (xs) => [...new Set(xs)];
    const pmSel = uniq(pmT).slice(0, 2), amSel = uniq(amT).filter((x) => !pmSel.includes(x)).slice(0, 2); // at most two actives each
    am.push(...amSel, 'moist', c.has('melasma') || (deep && c.has('marks')) ? 'tint' : 'spf');
    pm.push(...pmSel, 'moist');
    return { am: uniq(am), pm: uniq(pm), extra: uniq(extra) };
  }

  /* ── view ── */
  const gp = (g) => pill(g === 'A' ? 'good' : g === 'X' ? 'bad' : g === 'N' ? 'warn' : 'muted', g === 'X' ? 'Harmful' : g === 'N' ? 'Not supported' : `Evidence ${g}`);
  const n1 = (x, d = 1) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(d));
  function stepState(s, L) {
    const P = project(s, L);
    return { base: L.meas.length > 0, target: !!L.arch, blue: !!P, skin: !!(L.skin.fitz && L.skin.type), face: Object.values(L.face).some(Boolean), proc: L.short.length > 0 || Object.keys(L.self).length > 0, prog: L.meas.length > 1 || ((OS.Scan && OS.Scan.photos) || []).length > 1 };
  }

  OS.register('looks', {
    title: 'Looks', icon: 'looks',
    render(s) {
      const L = ensure(s), sex = sexOf(s, L), h = hOf(s, L), m = latest(L), st = stats(m, sex, h), A = archOf(L), done = stepState(s, L);
      const body = { base: tBase, target: tTarget, blue: tBlue, skin: tSkin, face: tFace, proc: tProc, prog: tProg }[tab] || tBase;
      return `${OS.ui.head('Body · looks', 'Looks', 'Engineer your look in stages: physique, skin, face and grooming, with honest evidence for every option, procedures included.',
        `<div class="hstat"><span>Body fat</span><b class="num">${st && st.bf ? st.bf.v + '%' : '—'}</b></div><div class="hstat"><span>Shoulder : waist</span><b class="num">${st && st.swr ? n1(st.swr, 2) : '—'}</b></div><div class="hstat"><span>Build</span><b>${A ? esc(A.name) : 'Not set'}</b></div>`)}
      <nav class="lk-steps" aria-label="Build stages">${STEPS.map(([k, n, sub], i) => `<button type="button" class="lk-step ${tab === k ? 'on' : ''} ${done[k] ? 'done' : ''}" data-act="lk-tab" data-t="${k}" ${tab === k ? 'aria-current="step"' : ''}><span class="lk-sn">${done[k] ? icon('check', 13) : i + 1}</span><span><b>${n}</b><small>${sub}</small></span></button>`).join('')}</nav>
      ${body(s, L, sex, h, m, st, A)}
      <p class="fine lk-foot">Looks are personal. Myo shows evidence, trade-offs and timelines; it never scores faces or bodies. Photos stay on this device.</p>`;
    },
    mount(root) {
      const cl = tab === 'blue' && OS.Anatomy ? OS.Anatomy.mountAll(root) : null;
      const onIn = (e) => { if (e.target.matches('.lk-cmp-range')) e.target.closest('.lk-cmp').style.setProperty('--cut', e.target.value + '%'); };
      root.addEventListener('input', onIn);
      return () => { if (cl) cl(); root.removeEventListener('input', onIn); if (OS.current !== 'looks') Object.keys(urls).forEach((k) => { URL.revokeObjectURL(urls[k]); delete urls[k]; }); };
    }
  });

  function tBase(s, L, sex, h, m, st) {
    const v = (k) => (m && m[k] != null ? m[k] : '');
    const scan = OS.Scan && OS.Scan.photos ? [...OS.Scan.photos].reverse().find((p) => p.metrics && p.metrics.items && p.metrics.items.some((i) => i.k === 'taper')) : null;
    const taper = scan && scan.metrics.items.find((i) => i.k === 'taper');
    return `<div class="grid g-2-1">
      <section class="card"><div class="card-h"><h2>Measurements</h2><span class="muted small">Same time of day, after waking</span></div>
        <form data-submit="lk-meas" class="form-grid lk-form">
          <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}"></label>
          <label class="field"><span>Height (cm)</span><input name="hCm" type="number" min="120" max="230" step="0.5" value="${h}"></label>
          ${FIELDS.map(([k, n, u, req]) => `<label class="field"><span>${esc(n)} (${u})${req ? '' : ' <i class="muted">optional</i>'}</span><input name="${k}" type="number" step="0.1" min="0" ${req ? 'required' : ''} value="${esc(v(k))}"></label>`).join('')}
          <label class="field"><span>Ranges for</span><select name="sex"><option value="M" ${sex === 'M' ? 'selected' : ''}>Male physiology</option><option value="F" ${sex === 'F' ? 'selected' : ''}>Female physiology</option></select></label>
          <label class="field"><span>Lifting experience</span><select name="tage">${TAGE.map((t, i) => `<option value="${i}" ${(L.tage ?? 1) === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <div class="form-end"><button class="btn sm">Save measurements</button></div></form>
        <p class="fine">Tape snug on the skin, not pressing in. Shoulders: arms relaxed, tape over the widest part of the deltoids.</p></section>
      <section class="card"><div class="card-h"><h2>Where you are now</h2>${m ? `<span class="muted small">${esc(m.d)}${m.sample ? ' · example' : ''}</span>` : ''}</div>
        ${st ? `<dl class="lk-kv">
          <div><dt>Body fat</dt><dd class="num">${st.bf ? st.bf.v + '%' : '—'}</dd><small>${st.bf ? esc(st.bf.how) : 'Add neck or a scan value'}</small></div>
          <div><dt>Lean mass</dt><dd class="num">${n1(st.lean)} kg</dd></div>
          <div><dt>FFMI (height-adjusted)</dt><dd class="num">${n1(st.nffmi)}</dd><small>Lean mass for your height</small></div>
          <div><dt>Shoulder : waist</dt><dd class="num">${n1(st.swr, 2)}</dd></div>
          <div><dt>Waist : height</dt><dd class="num">${n1(st.whtr, 2)} ${pill(st.whtr < 0.5 ? 'good' : st.whtr < 0.6 ? 'warn' : 'bad', st.whtr < 0.5 ? 'Healthy' : st.whtr < 0.6 ? 'Raised' : 'High')}</dd><small>Health marker: under 0.5</small></div>
          <div><dt>Waist : hip</dt><dd class="num">${n1(st.whr, 2)}</dd></div>
          ${m.arm || m.calf ? `<div><dt>Arm · calf · neck</dt><dd class="num">${n1(m.arm, 0)} · ${n1(m.calf, 0)} · ${n1(m.neck, 0)}</dd><small>Classic ideal: about equal</small></div>` : ''}
          ${taper ? `<div><dt>Photo scan</dt><dd class="num">${taper.value}×</dd><small>Shoulder : hip from your last front photo</small></div>` : ''}
        </dl>` : `<p class="muted small">Save your first measurements to see body fat, lean mass and proportions.</p><button class="btn ghost sm" data-act="lk-sample">Load example measurements</button>`}
        <div class="row"><button class="btn sm" data-act="lk-tab" data-t="target">Next: pick a build</button></div></section></div>`;
  }

  function tTarget(s, L, sex) {
    return `<section class="card"><div class="card-h"><h2>Pick the build</h2><span class="muted small">Ranges shown for ${sex === 'M' ? 'male' : 'female'} physiology</span></div>
      <div class="lk-arch">${ARCH.map((A) => `<button type="button" class="lk-ac ${L.arch === A.k ? 'on' : ''}" data-act="lk-arch" data-k="${A.k}" aria-pressed="${L.arch === A.k}">
        ${mini(A, sex)}<div><b>${esc(A.name)}</b><span class="small muted">${esc(A.line)}</span>
        <dl><div><dt>Body fat</dt><dd>${A.bf[sex][0]}–${A.bf[sex][1]}%</dd></div><div><dt>Shoulder : waist</dt><dd>${A.swr[sex][0].toFixed(2)}–${A.swr[sex][1].toFixed(2)}</dd></div></dl>
        <span class="lk-chips">${A.hi.map((g) => `<i>${esc(MUS[g])}</i>`).join('')}</span></div></button>`).join('')}</div>
      <p class="fine">Frame size, muscle insertions and where you store fat are partly genetic, so the same build looks different on everyone. Targets set a direction, not a verdict.</p>
      ${L.arch ? '<div class="row"><button class="btn sm" data-act="lk-tab" data-t="blue">Next: see the blueprint</button></div>' : ''}</section>`;
  }

  function tBlue(s, L) {
    const P = project(s, L);
    if (!P) return `<section class="card"><h2>Blueprint</h2><p class="muted">The blueprint needs ${!L.meas.length ? 'measurements' : !L.arch ? 'a target build' : 'a body-fat value (add your neck measurement or a scan result)'} first.</p><div class="row"><button class="btn sm" data-act="lk-tab" data-t="${!L.meas.length ? 'base' : 'target'}">Go there</button><button class="btn ghost sm" data-act="lk-sample">Load an example</button></div></section>`;
    const { A, sex, cur, tgt, phases } = P, tot = phases.reduce((a, p) => a + p.weeks, 0), swrOk = P.swrT >= A.swr[sex][0];
    const pri = A.hi, sec = A.hi2, rest = ALL_MUS.filter((g) => !pri.includes(g) && !sec.includes(g));
    return `<div class="grid g-2">
      <section class="card lk-bpc"><div class="card-h"><h2>Build blueprint</h2><span class="lk-leg"><i class="now"></i>Now <i class="tgt"></i>12 months</span></div>
        <div class="lk-bpw">${blueprint(P)}
          <div><div class="tbl-wrap"><table class="tbl compact lk-dims"><thead><tr><th></th><th>cm</th><th>Now</th><th>Target</th><th></th></tr></thead><tbody>
            ${DIMS.map(([tag, f, n]) => { const d = tgt[f] - cur[f]; return `<tr><td><span class="lk-tag">${tag}</span></td><td>${n}${L.meas.length && latest(L)[f] ? '' : ' <i class="muted">est.</i>'}</td><td class="num">${n1(cur[f])}</td><td class="num">${n1(tgt[f])}</td><td class="num ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : '−'}${n1(Math.abs(d))}</td></tr>`; }).join('')}
            <tr><td></td><td>Weight (kg)</td><td class="num">${n1(P.m.weight)}</td><td class="num">${n1(P.weightT)}</td><td class="num">${P.weightT >= P.m.weight ? '+' : '−'}${n1(Math.abs(P.weightT - P.m.weight))}</td></tr>
            <tr><td></td><td>Body fat (%)</td><td class="num">${P.st.bf.v}</td><td class="num">${n1(P.bfT)}</td><td></td></tr>
            <tr><td></td><td>Shoulder : waist</td><td class="num">${n1(P.st.swr, 2)}</td><td class="num">${n1(P.swrT, 2)}</td><td>${pill(swrOk ? 'good' : 'warn', swrOk ? 'In range' : 'Short')}</td></tr>
          </tbody></table></div>
          <div class="lk-tb"><b>MYO BUILD BLUEPRINT</b><span>Build: ${esc(A.name)}</span><span>Rev ${L.meas.length} · ${esc(P.m.d)}</span><span>Widths to scale · heights schematic</span></div></div></div>
        <p class="fine">A rough projection from typical rates for your experience (about ${n1(P.gain)} kg of lean mass in the year). Real results vary a lot. ${swrOk ? '' : 'The shoulder : waist target needs more than a year, or more waist reduction, for most people.'}</p></section>
      <section class="card holo lk-emph"><div class="card-h"><h2>Build emphasis</h2><span class="muted small">Hard sets per week</span></div>
        ${OS.Anatomy ? `<div class="a3d" data-a3d="compact" data-systems="skin,muscular" data-view="${A.view}" data-hi="${pri.join(',')}" aria-label="Priority muscles for the ${esc(A.name)} build, highlighted"></div>` : ''}
        <ul class="lk-sets"><li><b>Priority</b><span>${pri.map((g) => esc(MUS[g])).join(', ')}</span><em>14–20 sets</em></li><li><b>Secondary</b><span>${sec.map((g) => esc(MUS[g])).join(', ')}</span><em>10–14 sets</em></li><li><b>Maintain</b><span>${rest.map((g) => esc(MUS[g])).join(', ') || '—'}</span><em>6–8 sets</em></li></ul>
        <p class="fine">Train each muscle twice a week, most sets 1–3 reps short of failure, and add weight or reps week to week.</p>
        <div class="row"><button class="btn sm" data-act="lk-coach">Ask Myo to write the program</button><button class="btn ghost sm" data-go="training" data-act="lk-go">Open Training</button></div></section></div>
      <section class="card"><div class="card-h"><h2>Timeline</h2><span class="muted small">${tot} weeks · check in every 4</span></div>
        <div class="lk-tl" role="img" aria-label="${phases.map((p) => `${p.name} ${p.weeks} weeks`).join(', ')}">${phases.map((p) => `<span class="lk-ph ${p.k}" style="flex:${p.weeks}"><b>${p.name}</b><small>${p.weeks} wk</small></span>`).join('')}</div>
        <div class="lk-phs">${phases.map((p) => `<article class="lk-pc ${p.k}"><h3>${p.name} <span class="muted small">${p.weeks} weeks</span></h3><dl><div><dt>Calories</dt><dd class="num">${p.kcal} kcal</dd></div><div><dt>Protein</dt><dd class="num">${p.protein} g</dd></div></dl><p class="small">${esc(p.body)}</p><p class="small muted">${esc(p.cardio)}</p></article>`).join('')}</div>
        <p class="fine">Calories from your profile's age and activity (Mifflin-St Jeor); adjust by the scale and the tape after 2–3 weeks. ${P.ffmiT > 25 ? '<b>Your target is past an FFMI of 25, about the top of what people reach without drugs. Myo plans natural builds only.</b>' : ''} Calves, chin and jaw shape are largely genetic; the Procedures step covers implants for people who want them.</p></section>`;
  }

  function tSkin(s, L) {
    const sk = L.skin, R = sk.fitz && sk.type ? routine(sk) : null, deep = ['IV', 'V', 'VI'].includes(sk.fitz);
    const item = (k) => { const [n, g, why, how] = ACT[k]; return `<li><div class="lk-ri"><b>${esc(n)}</b>${gp(g)}</div><span class="small">${esc(why)}</span><span class="small muted">${esc(how)}</span></li>`; };
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>Skin profile</h2><span class="muted small">Fitzpatrick skin type</span></div>
        <div class="lk-fitz" role="radiogroup" aria-label="Fitzpatrick skin type">${FITZ.map(([k, n, c]) => `<button type="button" role="radio" aria-checked="${sk.fitz === k}" class="${sk.fitz === k ? 'on' : ''}" data-act="lk-fitz" data-k="${k}"><i style="background:${c}"></i><b>${k}</b><small>${esc(n)}</small></button>`).join('')}</div>
        <div class="seg lk-stype" role="group" aria-label="Skin type">${STYPE.map(([k, n]) => `<button type="button" class="${sk.type === k ? 'on' : ''}" data-act="lk-stype" data-k="${k}">${n}</button>`).join('')}</div>
        <fieldset class="lk-conc"><legend class="small muted">What you want to work on</legend>${CONC.map(([k, n]) => `<label class="ped-use"><input type="checkbox" data-change="lk-conc" data-k="${k}" ${sk.concerns.includes(k) ? 'checked' : ''}> ${esc(n)}</label>`).join('')}</fieldset></section>
      <section class="card"><div class="card-h"><h2>Your routine</h2>${R ? pill('good', 'Built') : pill('muted', 'Pick type and skin type')}</div>
        ${R ? `<h3 class="lk-rh">Morning</h3><ol class="lk-rt">${R.am.map(item).join('')}</ol><h3 class="lk-rh">Evening</h3><ol class="lk-rt">${R.pm.map(item).join('')}</ol>${R.extra.length ? `<h3 class="lk-rh">Body, scalp and extras</h3><ul class="lk-rt">${R.extra.map(item).join('')}</ul>` : ''}
          <p class="fine">Add one new product every 2 weeks and patch-test it behind the ear first. Stinging that lasts or a rash means stop.</p>` : '<p class="muted small">Pick your Fitzpatrick type and skin type to build a routine.</p>'}</section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Tone and colour</h2></div><ul class="ath-list">
          <li><b>Myo works on even tone and glow, never lightening.</b> Lightening creams sold online can contain mercury or strong steroids.</li>
          ${deep ? '<li>Deeper skin tones mark easily after spots, peels and lasers (post-inflammatory hyperpigmentation). Treat breakouts early, keep routines gentle, and choose providers experienced with your skin type.</li><li>For hair removal, Nd:YAG lasers are the safer choice; IPL is not.</li>' : sk.fitz ? '<li>Lighter skin types burn faster and carry more skin-cancer risk: daily sunscreen, and a yearly skin check if you have many moles or family history.</li>' : ''}
          <li>For a tan, sunless tanner (DHA) is safe. Tanning beds cause melanoma, and tanning injections are unapproved.</li></ul></section>
        <section class="card"><div class="card-h"><h2>See a dermatologist</h2></div><ul class="ath-list">
          <li class="lk-red">A mole that changes in size, shape or colour, bleeds, or looks unlike your others; a sore that won't heal.</li>
          <li class="lk-red">Painful deep acne or any scarring: prescription treatment early prevents permanent marks.</li>
          <li class="lk-red">Sudden patchy hair loss, or a spreading rash with fever or blisters (urgent).</li></ul>
          <p class="small">Options a dermatologist may discuss: ${DERM_RX.map(esc).join('; ')}. They decide if and how; Myo doesn't dose them.</p></section></div>`;
  }

  function tFace(s, L) {
    return `<section class="card"><div class="card-h"><h2>Face and grooming levers</h2><span class="muted small">Tick the ones in your plan</span></div>
      <div class="lk-levers">${FACE.map(([k, n, g, what, how]) => `<label class="lk-lv ${L.face[k] ? 'on' : ''}"><input type="checkbox" data-change="lk-face" data-k="${k}" ${L.face[k] ? 'checked' : ''}><span><span class="lk-ri"><b>${esc(n)}</b>${gp(g)}</span><span class="small">${esc(what)}</span><span class="small muted">${esc(how)}</span></span></label>`).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>Trends to skip</h2><span class="muted small">Popular online, not backed or harmful</span></div>
        <ul class="lk-myth">${MYTHS.map(([n, g, t]) => `<li><div class="lk-ri"><b>${esc(n)}</b>${gp(g)}</div><span class="small">${esc(t)}</span></li>`).join('')}</ul></section>`;
  }

  function tProc(s, L) {
    const age = s.profile && +s.profile.age, minor = age && age < 18, flags = SELF.filter(([k]) => L.self[k]).length;
    const list = PROCS.filter((p) => pcat === 'all' || p[1] === pcat), short = PROCS.filter((p) => L.short.includes(p[0]));
    return `${minor ? '<div class="banner warn" role="note"><strong>Cosmetic procedures aren\'t covered for under-18s.</strong> The information below is for learning only; bodies and faces are still changing.</div>' : ''}
      ${flags >= 3 || (L.self.life && flags >= 2) ? `<div class="banner warn" role="note"><strong>Pause before booking anything.</strong> What you ticked can be signs of body dysmorphic disorder, which is common and treatable, usually with CBT. Procedures rarely ease it. A doctor or therapist is a good first step. If you have thoughts of harming yourself, call your local emergency number or a crisis line (988 in the US).</div>` : ''}
      <section class="card"><div class="card-h"><h2>Before you book: a self-check</h2><span class="muted small">Private, stays on this device</span></div>
        <ul class="rc-screen">${SELF.map(([k, n]) => `<li><label class="ped-use"><input type="checkbox" data-change="lk-self" data-k="${k}" ${L.self[k] ? 'checked' : ''}> ${esc(n)}</label></li>`).join('')}</ul></section>
      <section class="card"><div class="card-h"><h2>Procedures and implants</h2><div class="seg" role="group" aria-label="Filter">${PCAT.map(([k, n]) => `<button type="button" class="${pcat === k ? 'on' : ''}" data-act="lk-pcat" data-k="${k}">${n}</button>`).join('')}</div></div>
        <div class="lk-procs">${list.map(([k, , n, does, who, down, lasts, cost, risks]) => `<article class="lk-pr ${L.short.includes(k) ? 'on' : ''}"><div class="lk-ri"><b>${esc(n)}</b><span class="lk-cost" title="Cost tier">${esc(cost)}</span></div>
          <p class="small">${esc(does)}</p><dl><div><dt>Who</dt><dd>${esc(who)}</dd></div><div><dt>Downtime</dt><dd>${esc(down)}</dd></div><div><dt>Lasts</dt><dd>${esc(lasts)}</dd></div></dl>
          <p class="small lk-risk">${icon('alert', 13)} ${esc(risks)}</p>${minor ? '' : `<button type="button" class="btn ${L.short.includes(k) ? '' : 'ghost'} sm" data-act="lk-short" data-k="${k}" aria-pressed="${L.short.includes(k)}">${L.short.includes(k) ? 'On consult list' : 'Add to consult list'}</button>`}</article>`).join('')}</div>
        <p class="fine">Cost tiers (US, very approximate): $ under $500 · $$ $500–2,500 · $$$ $2,500–8,000 · $$$$ over $8,000. Myo gives no medical advice on whether a procedure suits you; a board-certified specialist does.</p></section>
      ${short.length ? `<section class="card"><div class="card-h"><h2>Consult checklist</h2><span class="muted small">${short.map((p) => esc(p[2])).join(' · ')}</span></div>
        <ul class="rc-screen">${CONSULT.map((c, i) => `<li><label class="ped-use"><input type="checkbox" data-change="lk-cons" data-i="${i}" ${(L.consult || {})[i] ? 'checked' : ''}> ${esc(c)}</label></li>`).join('')}</ul><p class="fine">Bring this list and your photos to the consult. Questions to ask: what result is realistic for me, what if I don't like it, and how many of these did you do last year?</p></section>` : ''}
      <section class="card"><div class="card-h"><h2>Never do these</h2></div><ul class="lk-myth">${DANGER.map(([n, t]) => `<li><div class="lk-ri"><b>${esc(n)}</b>${gp('X')}</div><span class="small">${esc(t)}</span></li>`).join('')}</ul></section>`;
  }

  function tProg(s, L) {
    const ph = ((OS.Scan && OS.Scan.photos) || []).filter((p) => p.blob), url = (p) => urls[p.id] || (urls[p.id] = URL.createObjectURL(p.blob));
    if (ph.length && (!pa || !ph.some((p) => p.id === pa))) pa = ph[0].id;
    if (ph.length && (!pb || !ph.some((p) => p.id === pb))) pb = ph[ph.length - 1].id;
    const A = ph.find((p) => p.id === pa), B = ph.find((p) => p.id === pb), opt = (sel) => ph.map((p) => `<option value="${esc(p.id)}" ${p.id === sel ? 'selected' : ''}>${esc(p.date.slice(0, 10))}${p.metrics && p.metrics.view && p.metrics.view !== 'none' ? ' · ' + esc(p.metrics.view) : ''}</option>`).join('');
    const ms = [...L.meas].sort((a, b) => a.d.localeCompare(b.d)), sex = sexOf(s, L), h = hOf(s, L);
    const ser = (f) => ms.map((m) => f(m)).filter((x) => x != null && Number.isFinite(x));
    const trend = [['Weight', (m) => m.weight, 'kg'], ['Waist', (m) => m.waist, 'cm'], ['Shoulders', (m) => m.shoulders, 'cm'], ['Body fat', (m) => (bodyFat(m, sex, h) || {}).v, '%'], ['Shoulder : waist', (m) => (m.shoulders && m.waist ? r2(m.shoulders / m.waist) : null), '']];
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>Before and after</h2><label class="btn sm file">${icon('upload', 14)} Add photo<input type="file" accept="image/*" data-change="scan-file"></label></div>
        ${A && B ? `<div class="row lk-pick"><label class="field-inline small">Before <select data-change="lk-pa">${opt(pa)}</select></label><label class="field-inline small">After <select data-change="lk-pb">${opt(pb)}</select></label></div>
          <div class="lk-cmp" style="--cut:50%"><img src="${url(A)}" alt="Before, ${esc(A.date.slice(0, 10))}"><img src="${url(B)}" class="b" alt="After, ${esc(B.date.slice(0, 10))}"><span class="lk-cut" aria-hidden="true"></span><input type="range" class="lk-cmp-range" min="0" max="100" value="50" aria-label="Slide between before and after"></div>`
          : '<p class="muted small">Add front, side and back photos every 4 weeks. They are shared with Body Scan, which measures shoulder : hip and posture from them.</p>'}
        <p class="fine">Same spot, light, distance and time of day; relaxed, then flexed. Photos never leave this device.</p></section>
      <section class="card"><div class="card-h"><h2>Trends</h2><span class="muted small">${ms.length} check-ins</span></div>
        ${ms.length ? `<ul class="lk-trend">${trend.map(([n, f, u]) => { const v = ser(f); if (!v.length) return ''; const d = v[v.length - 1] - v[0]; return `<li><span>${n}</span>${v.length > 1 ? OS.spark(v, 110, 28) : '<span></span>'}<b class="num">${v[v.length - 1]}${u ? ' ' + u : ''}</b><small class="num">${v.length > 1 ? (d >= 0 ? '+' : '−') + n1(Math.abs(d), u ? 1 : 2) : ''}</small></li>`; }).join('')}</ul>
          <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Weight</th><th>Waist</th><th>Shoulders</th><th>Hips</th><th></th></tr></thead><tbody>${ms.slice().reverse().map((m) => `<tr><td class="num">${esc(m.d)}${m.sample ? ' <span class="chip">Example</span>' : ''}</td><td class="num">${n1(m.weight)}</td><td class="num">${n1(m.waist)}</td><td class="num">${n1(m.shoulders)}</td><td class="num">${n1(m.hips)}</td><td><button class="icon-btn" data-act="lk-mdel" data-d="${esc(m.d)}" aria-label="Delete ${esc(m.d)}">×</button></td></tr>`).join('')}</tbody></table></div>`
          : '<p class="muted small">No measurements yet.</p><button class="btn ghost sm" data-act="lk-sample">Load example measurements</button>'}</section></div>`;
  }

  /* ── actions ── */
  OS.act('lk-tab', (el) => { tab = el.dataset.t; try { localStorage.setItem('myo-looks-tab', tab); } catch {} OS.render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  OS.act('lk-go', (el) => OS.go(el.dataset.go));
  OS.act('lk-meas', (f) => {
    const e = f.elements, m = { d: e.d.value || dayKey() };
    FIELDS.forEach(([k]) => { const v = parseFloat(e[k].value); if (Number.isFinite(v) && v > 0) m[k] = v; });
    if (!m.weight || !m.waist || !m.shoulders || !m.hips) { OS.toast('Weight, waist, shoulders and hips are needed.'); return; }
    if (m.bf && (m.bf < 3 || m.bf > 60)) { OS.toast('Body fat should be between 3 and 60%.'); return; }
    OS.update((s) => { const L = ensure(s); L.meas = L.meas.filter((x) => x.d !== m.d); L.meas.push(m); L.sex = e.sex.value; L.tage = +e.tage.value; const hv = parseFloat(e.hCm.value); if (hv >= 120 && hv <= 230) L.hCm = hv; }, { keepSample: true });
    OS.toast('Measurements saved.');
  });
  OS.act('lk-mdel', (el) => OS.update((s) => { const L = ensure(s); L.meas = L.meas.filter((x) => x.d !== el.dataset.d); }, { keepSample: true }));
  OS.act('lk-arch', (el) => OS.update((s) => { ensure(s).arch = el.dataset.k; }, { keepSample: true }));
  OS.act('lk-fitz', (el) => OS.update((s) => { ensure(s).skin.fitz = el.dataset.k; }, { keepSample: true }));
  OS.act('lk-stype', (el) => OS.update((s) => { ensure(s).skin.type = el.dataset.k; }, { keepSample: true }));
  OS.change('lk-conc', (el) => OS.update((s) => { const sk = ensure(s).skin, k = el.dataset.k; sk.concerns = sk.concerns.filter((x) => x !== k); if (el.checked) sk.concerns.push(k); }, { keepSample: true }));
  OS.change('lk-face', (el) => OS.update((s) => { ensure(s).face[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.change('lk-cons', (el) => OS.update((s) => { const L = ensure(s); L.consult = { ...(L.consult || {}), [el.dataset.i]: el.checked }; }, { keepSample: true }));
  OS.change('lk-self', (el) => OS.update((s) => { ensure(s).self[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.act('lk-short', (el) => OS.update((s) => { const L = ensure(s), k = el.dataset.k; L.short = L.short.includes(k) ? L.short.filter((x) => x !== k) : [...L.short, k]; }, { keepSample: true }));
  OS.act('lk-pcat', (el) => { pcat = el.dataset.k; OS.render(); });
  OS.change('lk-pa', (el) => { pa = el.value; OS.render(); });
  OS.change('lk-pb', (el) => { pb = el.value; OS.render(); });
  OS.act('lk-sample', () => {
    OS.update((s) => {
      const L = ensure(s), sex = sexOf(s, L), d = (n) => dayKey(new Date(Date.now() - n * 864e5));
      const ex = sex === 'M'
        ? [[56, 84, 92, 116, 100, 101, 38.5, 36, 58, 37.5], [28, 82.6, 89.5, 117, 100.5, 99.5, 38.5, 36.3, 57.5, 37.5], [0, 81.4, 87.2, 118, 101, 98.5, 38.6, 36.7, 57.5, 37.8]]
        : [[56, 66, 78, 100, 88, 102, 32.5, 29, 58, 36], [28, 65.2, 76.5, 100.5, 88.5, 101.5, 32.4, 29.2, 57.8, 36], [0, 64.5, 75, 101, 89, 101.5, 32.3, 29.5, 57.8, 36.2]];
      ex.forEach(([ago, weight, waist, shoulders, chest, hips, neck, arm, thigh, calf]) => { const m = { d: d(ago), weight, waist, shoulders, chest, hips, neck, arm, thigh, calf, sample: true }; L.meas = L.meas.filter((x) => x.d !== m.d); L.meas.push(m); });
      if (!L.arch) L.arch = sex === 'M' ? 'vtaper' : 'xframe';
    }, { keepSample: true });
    OS.toast('Loaded 3 example check-ins, marked as examples.');
  });
  OS.act('lk-coach', () => {
    const s = OS.state, L = ensure(s), P = project(s, L); if (!P) return;
    const ph = P.phases[0];
    const msg = `Write me a 4-week training block for a ${P.A.name} build. Priority muscles: ${P.A.hi.map((g) => MUS[g]).join(', ')} (14–20 hard sets a week); secondary: ${P.A.hi2.map((g) => MUS[g]).join(', ')} (10–14). Lifting experience: ${TAGE[L.tage ?? 1]}. I'm in the ${ph.name.toLowerCase()} phase at about ${ph.kcal} kcal and ${ph.protein} g protein. Current shoulder : waist ${n1(P.st.swr, 2)}, body fat about ${P.st.bf.v}%.`;
    OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(msg); }, 150);
  });

  OS.looks = { bodyFat, stats, project, routine };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — INTEGRATIONS: MedTech devices and the Myo Ingest API ═══
   Catalogue  · every device, wearable, lab, imaging and records source, how it connects and where its data lands
   Vielight   · Neuro Pro 2 / Gamma 4 / Alpha 4 / Duo 4, Vagus, X-Plus, MIP: session log with before/after ratings and an
                outcome comparison against sleep, HRV and readiness (Vielight has no public API, so sessions are logged)
   Bluetooth  · live Web Bluetooth for the standard GATT health profiles: heart rate (with RR → RMSSD), blood pressure,
                weight scale, pulse oximeter, thermometer; IEEE-11073 SFLOAT/FLOAT decoding
   API        · Myo Ingest API v1: endpoints, auth, scopes, idempotency, webhooks, code samples in curl / JS / Python
   Console    · the same inputs, validated and applied on this device today: Myo JSON, FHIR R4, HL7 v2 ORU, CSV,
                LibreView CSV. LOINC codes and unit conversions map results onto Biology markers and vitals.
   Readings are for wellness tracking, not diagnosis; very high blood pressure and low oxygen show what to do. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;

  /* ── catalogue ── */
  const ST = { live: ['good', 'Live'], ble: ['good', 'Bluetooth'], log: ['muted', 'Session log'], file: ['muted', 'File import'], partner: ['warn', 'Needs partner keys'], planned: ['muted', 'Planned'] };
  const CAT = [['all', 'All'], ['neuro', 'Neuro and light'], ['cardio', 'Heart and vitals'], ['metabolic', 'Metabolic'], ['sleep', 'Sleep'], ['body', 'Body and imaging'], ['recovery', 'Recovery'], ['clinical', 'Clinical records']];
  // [key, category, name, examples, how it connects, where data lands, status, action]
  const INTEG = [
    ['vielight', 'neuro', 'Vielight Neuro', 'Neuro Pro 2, Gamma 4, Alpha 4, Duo 4', 'Session log with ratings (no public API yet)', 'Integrations › Vielight; module positions in X-ray Mirror', 'log', 'tab:vielight'],
    ['vielight2', 'neuro', 'Vielight Vagus, X-Plus and MIP', 'Vagus, X-Plus 4, MIP intranasal', 'Session log', 'Integrations › Vielight', 'log', 'tab:vielight'],
    ['eeg', 'neuro', 'EEG headbands and lab EEG', 'OpenBCI Cyton, Muse, clinical EEG', 'Web Serial (OpenBCI), Bluetooth (Muse, beta), EDF/EDF+/BDF upload', 'BCI lab; Sleep (hypnogram); 10–20 electrode map in X-ray Mirror', 'live', 'go:bci'],
    ['redlight', 'neuro', 'Red-light panels and beds', 'Any brand', 'Session log, or the Ingest API', 'Recovery', 'log', 'go:recovery'],
    ['hrstrap', 'cardio', 'Heart-rate straps', 'Polar H10, Garmin HRM, Wahoo TICKR', 'Bluetooth Heart Rate profile', 'Heart rate and HRV (RMSSD)', 'ble', 'tab:ble'],
    ['bp', 'cardio', 'Blood-pressure cuffs', 'Omron, Withings BPM, A&D', 'Bluetooth Blood Pressure profile', 'Blood pressure and pulse', 'ble', 'tab:ble'],
    ['oxi', 'cardio', 'Pulse oximeters', 'Bluetooth PLX oximeters', 'Bluetooth Pulse Oximeter profile', 'SpO₂ and pulse', 'ble', 'tab:ble'],
    ['thermo', 'cardio', 'Thermometers', 'Bluetooth thermometers', 'Bluetooth Health Thermometer profile', 'Temperature', 'ble', 'tab:ble'],
    ['garmin', 'cardio', 'Garmin', 'Watches and HRM straps', 'Garmin Health API (business approval)', 'Sleep, HRV, training load', 'partner', 'tab:api'],
    ['polar', 'cardio', 'Polar', 'Watches and H10', 'Polar AccessLink API (OAuth)', 'Training, heart rate, sleep', 'partner', 'tab:api'],
    ['apple', 'cardio', 'Apple Health', 'iPhone, Apple Watch', 'Needs the native iOS app (HealthKit)', 'All vitals', 'planned', null],
    ['hc', 'cardio', 'Health Connect', 'Android phones and watches', 'Needs the native Android app', 'All vitals', 'planned', null],
    ['oura', 'sleep', 'Oura Ring', 'Gen 3, Ring 4', 'File export today; live sync through the Myo proxy after the Oura developer agreement', 'Wearables, Sleep, readiness', 'file', 'go:wearables'],
    ['whoop', 'sleep', 'WHOOP', '4.0, 5.0, MG', 'File export today; live sync with webhooks after the WHOOP developer agreement', 'Wearables, Sleep, readiness', 'file', 'go:wearables'],
    ['sleeplab', 'sleep', 'Sleep studies', 'Polysomnography, home sleep apnea tests', 'PDF report and EDF upload', 'Sleep', 'file', 'go:sleep'],
    ['dexcom', 'metabolic', 'Dexcom CGM', 'G7, Stelo', 'Dexcom API (OAuth, partner approval)', 'Glucose readings (Console meanwhile)', 'partner', 'tab:api'],
    ['libre', 'metabolic', 'FreeStyle Libre', 'Libre 2, Libre 3', 'LibreView CSV export', 'Glucose readings through the Console', 'file', 'tab:console'],
    ['scale', 'body', 'Smart scales', 'Any Bluetooth Weight Scale or Body Composition device', 'Bluetooth Weight Scale and Body Composition profiles', 'Body composition, profile weight', 'ble', 'go:bodycomp'],
    ['hume', 'body', 'Hume Pod', 'Pod, Pod 2.0', "Through the Hume app's Apple Health sync (export.zip), CSV or quick entry", 'Body composition', 'file', 'go:bodycomp'],
    ['dexa', 'body', 'DEXA body-composition reports', 'Hospital and clinic DXA, body-composition studios', 'PDF report read on this device, pasted text, or by hand', 'Body composition', 'file', 'go:bodycomp'],
    ['withings', 'body', 'Withings', 'Body scales, BPM, Sleep Analyzer', 'Withings API (OAuth app keys)', 'Weight, blood pressure, sleep', 'partner', 'tab:api'],
    ['facecam', 'cardio', 'Front camera and microphone', 'Any phone, tablet or laptop', 'On-device face tracking and audio, nothing uploaded', 'Face and voice: silent commands, face scan, voice in noise', 'live', 'go:face'],
    ['openfda', 'clinical', 'FDA medicine data', 'openFDA drug labels and FAERS adverse-event reports', 'Live, by medicine name only; dosing sections never shown', 'Case assessment', 'live', 'go:cases'],
    ['sapient', 'clinical', 'Sapient neural response prediction (not affiliated)', 'Attention, memory and effort predicted per second from a model trained on fMRI', 'content-scan server function with your Sapient key; admins only, Myo lesson videos only; purchase-intent fields dropped', 'Learn biology: lesson attention test', 'partner', 'go:learn'],
    ['calendar', 'clinical', 'Calendars', 'Apple, Google, Outlook and any .ics calendar', 'Calendar file (.ics) of appointments, routines and Myo dates', 'Care and calendar', 'file', 'go:care'],
    ['openmeteo', 'recovery', 'Weather and air quality', 'Open-Meteo: national weather services and the CAMS air-quality model', 'Live, by place name or rounded location', 'Environment', 'live', 'go:env'],
    ['liftcsv', 'body', 'Lifting wearables and workout apps', 'Any that exports sets as a CSV file', 'CSV import, read on this device', 'Lift coach, Training records', 'file', 'go:liftcoach'],
    ['cronus', 'body', 'Calibrex Cronus', 'Clip-on strength sensor; on pre-order, shipping announced for January 2027', 'No public connection found as of 22 December 2026; not affiliated', 'Lift coach', 'planned', 'go:liftcoach'],
    ['myochip', 'body', 'Myo chip (concept)', 'Needle-free Myo sensor worn on the skin: ECG, ear EEG, EMG, gut sounds, temperature, motion, bio-impedance', 'Bluetooth LE with NFC pairing; design and protocol simulator only', 'Live sensors, Digital twin', 'planned', 'go:chip'],
    ['ultrasound', 'body', 'Ultrasound scanners', 'Cart and portable scanners with HDMI, VGA or S-video out; handheld probe apps', 'USB video capture, screen share, or an exported clip or image, on this device', 'Live ultrasound, Pregnancy, Blood flow', 'live', 'go:ultrasound'],
    ['doppler', 'cardio', 'Pocket vascular Dopplers', 'Any pocket Doppler with a headphone output or speaker', 'Line-in or microphone audio, or a recording', 'Blood flow: velocity, RI, PI, artery or vein pattern', 'live', 'go:flow'],
    ['dicom', 'body', 'Imaging (CT, MRI, DEXA)', 'Any DICOM export', 'DICOM folder import on this device', 'Imaging', 'live', 'go:imaging'],
    ['xray', 'body', 'X-ray Mirror overlays', 'Camera, video or demo', 'Live face and hand tracking', 'Vielight module and EEG electrode positions on your head', 'live', 'go:mirror'],
    ['machines', 'body', 'Merakinetics machines', 'APS Machine 2.0, ISO Flow, AR-Vision', 'BLE and MQTT (sample feed until hardware ships)', 'Machines, Training', 'live', 'go:machines'],
    ['ftms', 'body', 'Cardio machines', 'Bluetooth FTMS bikes, rowers, treadmills', 'Bluetooth FTMS profile', 'Machines', 'planned', 'go:machines'],
    ['stemwave', 'recovery', 'StemWave and shockwave sessions', 'StemWave, radial and focused shockwave at a provider (not affiliated)', 'Session log: area, pulses, setting, pain and function', 'Wave therapy', 'log', 'go:wave'],
    ['sauna', 'recovery', 'Saunas, plunges, cryochambers, HBOT', 'Any brand', 'Session log, or the Ingest API', 'Recovery', 'log', 'go:recovery'],
    ['labs', 'clinical', 'Lab results', 'Quest, Labcorp, any lab PDF', 'PDF or CSV on Biology; FHIR, HL7 or CSV in the Console', 'Biology markers', 'live', 'tab:console'],
    ['ehr', 'clinical', 'Health records (SMART on FHIR)', 'Epic, Oracle Health, athenahealth', 'SMART on FHIR patient sign-in (works with the public test server; each health system registers Myo first)', 'Health record, Biology', 'partner', 'go:adopt']
  ].filter((x) => !((x[0] === 'doppler' && (OS.OMITTED || []).includes('flow-doppler')) || (x[0] === 'ultrasound' && (OS.OMITTED || []).includes('ultrasound'))));

  /* ── Vielight ── */
  const VL = [
    ['pro2', 'Neuro Pro 2', 'Transcranial modules plus intranasal; every module adjustable in the Vielight app, 9 ready protocols.', 'custom'],
    ['gamma4', 'Neuro Gamma 4', '810 nm near-infrared pulsed at 40 Hz; aimed at focus and memory.', 'gamma'],
    ['alpha4', 'Neuro Alpha 4', '810 nm near-infrared pulsed at 10 Hz; aimed at calm and sleep.', 'alpha'],
    ['duo4', 'Neuro Duo 4', 'Switches between Gamma (40 Hz) and Alpha (10 Hz).', 'choose'],
    ['vagus', 'Vagus', 'Light aimed at the vagus nerve; marketed for calm.', 'none'],
    ['xplus', 'X-Plus 4', 'Light over the thymus area; marketed for immune support.', 'none'],
    ['mip', 'MIP intranasal', 'Intranasal LED or laser pairs (633, 655 or 470 nm with 810 nm).', 'none']
  ];
  const VL_BY = Object.fromEntries(VL.map((v) => [v[0], v]));
  const MODE = { gamma: 'Gamma · 40 Hz', alpha: 'Alpha · 10 Hz', custom: 'Custom (Pro 2)' };

  /* ── codes: LOINC and Myo codes → markers and vitals ── */
  const LOINC = { '1884-6': 'apob', '13457-7': 'ldl', '18262-6': 'ldl', '2089-1': 'ldl', '2085-9': 'hdl', '2571-8': 'tg', '43583-4': 'lpa', '4548-4': 'a1c', '1558-6': 'glu', '2345-7': 'glu', '20448-7': 'ins', '30522-7': 'crp', '13965-9': 'hcy', '2986-8': 'tt', '2991-8': 'ft', '2143-6': 'cort', '3016-3': 'tsh', '3051-0': 'ft3', '62292-8': 'vitd', '1989-3': 'vitd', '2276-4': 'ferr', '2132-9': 'b12', '1742-6': 'alt', '33914-3': 'egfr', '62238-1': 'egfr', '98979-8': 'egfr', '718-7': 'hgb', '2157-6': 'ck' };
  const VITAL_LOINC = { '8867-4': 'hr', '40443-4': 'rhr', '80404-7': 'hrv', '8480-6': 'sys', '8462-4': 'dia', '29463-7': 'weight', '41982-0': 'bodyfat', '59408-5': 'spo2', '2708-6': 'spo2', '8310-5': 'temp', '9279-1': 'resp', '55423-8': 'steps', '93832-4': 'sleep_min', '2339-0': 'glucose', '15074-8': 'glucose' };
  const VITALS = { hr: ['Heart rate', 'bpm'], rhr: ['Resting heart rate', 'bpm'], hrv: ['HRV', 'ms'], sys: ['Systolic pressure', 'mmHg'], dia: ['Diastolic pressure', 'mmHg'], weight: ['Weight', 'kg'], bodyfat: ['Body fat', '%'], spo2: ['SpO₂', '%'], temp: ['Temperature', '°C'], resp: ['Respiratory rate', '/min'], steps: ['Steps', 'steps'], sleep_min: ['Sleep', 'min'], glucose: ['Glucose', 'mg/dL'] };
  // unit conversions into each marker's unit
  // same table as the server (supabase/functions/ingest/normalize.ts); supabase/tests/ingest.test.ts checks they agree
  const nu = (u) => String(u || '').toLowerCase().replace(/\s|\[|\]/g, '').replace(/µ|μ/g, 'u').replace('/1.73m2', '').replace('mm[hg]', 'mmhg').replace('mm(hg)', 'mmhg');
  const F = (x) => (x - 32) / 1.8;
  const CONV = {
    glu: { 'mmol/l': 18.016 }, glucose: { 'mmol/l': 18.016 }, ldl: { 'mmol/l': 38.67 }, hdl: { 'mmol/l': 38.67 }, tg: { 'mmol/l': 88.57 }, apob: { 'g/l': 100 },
    vitd: { 'nmol/l': 1 / 2.496 }, tt: { 'nmol/l': 28.85 }, ft: { 'pmol/l': 0.02885, 'pg/ml': 0.1 }, ft3: { 'pmol/l': 0.651 }, ins: { 'pmol/l': 1 / 6, 'mu/l': 1, 'miu/l': 1 },
    cort: { 'nmol/l': 0.03625 }, b12: { 'pmol/l': 1.355 }, ferr: { 'ug/l': 1 }, crp: { 'mg/dl': 10 }, hcy: { 'umol/l': 1 }, hgb: { 'g/l': 0.1 }, tsh: { 'uiu/ml': 1, 'mu/l': 1 },
    a1c: { 'mmol/mol': (x) => x / 10.929 + 2.15 }, weight: { lb: 0.45359237, lbs: 0.45359237, 'lb_av': 0.45359237, g: 0.001 },
    temp: { degf: F, '°f': F, f: F, cel: 1, degc: 1, c: 1 }, hr: { '/min': 1, 'beats/min': 1 }, rhr: { '/min': 1, 'beats/min': 1 }, spo2: { '%o2': 1 }, sys: { mmhg: 1 }, dia: { mmhg: 1 }
  };
  function convert(target, unit, want, v) {
    if (!unit || !want || nu(unit) === nu(want)) return { v };
    const c = (CONV[target] || {})[nu(unit)];
    if (c == null) return { v: null, err: `unit ${unit} can't be converted to ${want}` };
    return { v: Math.round((typeof c === 'function' ? c(v) : v * c) * 100) / 100, note: c === 1 ? undefined : `${unit} → ${want}` };
  }

  /* ── state ── */
  function ensure(s) {
    if (!s.medtech) s.medtech = { sessions: [], readings: [], audit: [], plan: 3 };
    const M = s.medtech; ['sessions', 'readings', 'audit'].forEach((k) => { if (!Array.isArray(M[k])) M[k] = []; });
    return M;
  }
  const cfg = () => window.MYO_CONFIG || {};
  const projectUrl = () => (cfg().supabaseUrl || (OS.auth && OS.auth.url) || '').replace(/\/$/, '');
  const apiBase = () => (cfg().ingestApi || (projectUrl() ? projectUrl() + '/functions/v1/ingest' : '')).replace(/\/$/, '');
  const base = () => apiBase() || 'https://<project-ref>.supabase.co/functions/v1/ingest';

  /* ── normalise any supported input into items ── */
  const isoDay = (t) => { if (!t) return dayKey(); const m = String(t).match(/^(\d{4})-?(\d{2})-?(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : dayKey(); };
  function codeTarget(system, code, display) {
    const c = String(code || '').trim(), sys = String(system || '').toLowerCase();
    if (/loinc|^ln$/.test(sys) || /^\d{1,6}-\d$/.test(c)) { if (LOINC[c]) return { marker: LOINC[c] }; if (VITAL_LOINC[c]) return { vital: VITAL_LOINC[c] }; }
    const k = c.toLowerCase();
    if (VITALS[k]) return { vital: k };
    const s = OS.state, mk = s && s.markers ? s.markers.find((m) => m.id === k) : null;
    if (mk) return { marker: mk.id };
    if (display && s && s.markers) { const d = String(display).toLowerCase().replace(/[^a-z0-9]/g, ''); const m2 = s.markers.find((m) => [m.name, ...m.aliases].some((a) => { const x = a.toLowerCase().replace(/[^a-z0-9]/g, ''); return x.length > 2 && (d === x || d.includes(x)); })); if (m2) return { marker: m2.id }; }
    return null;
  }
  function obsItem(o, src) {
    const t = codeTarget(o.system, o.code, o.display), v = typeof o.value === 'number' ? o.value : parseFloat(o.value);
    const it = { kind: 'observation', code: o.code, display: o.display || o.code, value: v, unit: o.unit || '', at: o.at || null, d: isoDay(o.at), src };
    if (!Number.isFinite(v)) return { ...it, err: 'value is not a number' };
    if (!t) return { ...it, err: `unknown code ${o.code}` };
    return { ...it, ...t };
  }
  function fromMyo(x, src) {
    if (!x || typeof x !== 'object') return [{ kind: '?', err: 'not an object' }];
    const s0 = x.source && (x.source.vendor || x.source.device) ? [x.source.vendor, x.source.device].filter(Boolean).join(' ') : src;
    if (x.type === 'observation') return [obsItem({ system: x.code && x.code.system, code: x.code && x.code.code, display: x.code && x.code.display, value: x.value, unit: x.unit, at: x.at }, s0)];
    if (x.type === 'session') { const min = +x.minutes; return [{ kind: 'session', sk: String(x.kind || '').toLowerCase(), device: x.device || '', mode: x.mode || (x.settings && x.settings.pulse_hz === 40 ? 'gamma' : x.settings && x.settings.pulse_hz === 10 ? 'alpha' : ''), min, at: x.start || null, d: isoDay(x.start), settings: x.settings || null, ratings: x.ratings || null, src: s0, err: !(min > 0 && min <= 600) ? 'minutes must be 1–600' : !x.kind ? 'kind is required' : null }]; }
    if (x.type === 'sleep') return [{ kind: 'sleep', d: x.date || isoDay(x.wake_at), bed: x.bed || null, wake: x.wake || null, total: +x.total_min || null, score: x.score ?? null, hrv: x.hrv ?? null, rhr: x.rhr ?? null, q: x.quality ?? null, src: s0, err: !x.date ? 'date is required' : !(x.total_min || (x.bed && x.wake)) ? 'total_min or bed and wake are required' : null }];
    if (x.type === 'meal') {   // keep in step with mealItem() in supabase/functions/ingest/normalize.ts
      const n = (v) => (v == null || v === '' ? null : Number(v)), sv = n(x.servings) ?? 1, kcal = n(x.kcal), p = n(x.protein_g) ?? 0, c = n(x.carbs_g) ?? 0, f = n(x.fat_g) ?? 0, r1 = (v) => Math.round(v * sv * 10) / 10;
      const err = !x.name || !String(x.name).trim() ? 'name is required' : kcal == null || !Number.isFinite(kcal) || kcal < 0 || kcal > 5000 ? 'kcal must be 0–5000' : [p, c, f].some((g) => !Number.isFinite(g) || g < 0 || g > 500) ? 'protein_g, carbs_g and fat_g must be 0–500' : !(sv > 0 && sv <= 10) ? 'servings must be more than 0 and at most 10' : null;
      return [{ kind: 'meal', name: String(x.name || '').slice(0, 80), d: (x.at || x.date) ? isoDay(x.at || x.date) : dayKey(), at: x.at || null, kcal: kcal == null ? null : Math.round(kcal * sv), p: r1(p), c: r1(c), f: r1(f), servings: sv, url: typeof x.recipe_url === 'string' && /^https:\/\//.test(x.recipe_url) ? x.recipe_url : null, src: s0, err }];
    }
    return [{ kind: '?', err: `unknown type "${x.type}"` }];
  }
  function fromFhir(r, src) {
    const out = [];
    const one = (o) => {
      if (!o || o.resourceType !== 'Observation') return;
      const when = o.effectiveDateTime || (o.effectivePeriod && o.effectivePeriod.start) || o.issued;
      const cod = (c) => { const cs = (c && c.coding) || []; return cs.find((x) => /loinc/i.test(x.system || '')) || cs[0] || {}; };
      if (o.valueQuantity) { const c = cod(o.code); out.push(obsItem({ system: c.system, code: c.code, display: c.display || (o.code && o.code.text), value: o.valueQuantity.value, unit: o.valueQuantity.unit || o.valueQuantity.code, at: when }, src)); }
      (o.component || []).forEach((cp) => { if (!cp.valueQuantity) return; const c = cod(cp.code); out.push(obsItem({ system: c.system, code: c.code, display: c.display, value: cp.valueQuantity.value, unit: cp.valueQuantity.unit || cp.valueQuantity.code, at: when }, src)); });
    };
    if (r.resourceType === 'Bundle') (r.entry || []).forEach((e) => one(e.resource)); else one(r);
    return out.length ? out : [{ kind: '?', err: 'no Observation with a value found' }];
  }
  function fromHl7(text, src) {
    const segs = text.replace(/\r\n?/g, '\r').replace(/\n/g, '\r').split('\r').map((x) => x.trim()).filter(Boolean), out = [];
    const msh = segs.find((x) => x.startsWith('MSH')); if (!msh) return [{ kind: '?', err: 'no MSH segment' }];
    const fs = msh[3], cs = msh[4] || '^';
    let obrAt = null;
    const ts = (v) => { const m = /^(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?/.exec(v || ''); return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4] || '00'}:${m[5] || '00'}:00` : null; };
    segs.forEach((sg) => {
      const f = sg.split(fs);
      if (f[0] === 'OBR') obrAt = ts(f[7]);
      if (f[0] !== 'OBX') return; // PID and other identifying segments are never read
      if (f[2] && !/^(NM|SN)$/.test(f[2])) return;
      const id = (f[3] || '').split(cs), unit = (f[6] || '').split(cs)[0], val = f[2] === 'SN' ? (f[5] || '').split(cs).filter(Boolean).pop() : f[5];
      out.push(obsItem({ system: id[2] === 'LN' ? 'loinc' : id[2], code: id[0], display: id[1], value: val, unit, at: ts(f[14]) || obrAt }, src));
    });
    return out.length ? out : [{ kind: '?', err: 'no numeric OBX results' }];
  }
  function fromCsv(text, src) {
    let rows = text.split(/\r?\n/).filter((l) => l.trim());
    const sep = (rows[0] || '').includes(';') && !(rows[0] || '').includes(',') ? ';' : rows.join('').includes('\t') && !rows[0].includes(',') ? '\t' : ',';
    const split = (l) => l.split(sep).map((x) => x.trim().replace(/^"|"$/g, ''));
    // LibreView: a title line, then a header with "Device Timestamp" and "Historic Glucose"
    const li = rows.findIndex((l) => /device timestamp/i.test(l) && /glucose/i.test(l));
    if (li >= 0) {
      const h = split(rows[li]).map((x) => x.toLowerCase()), cT = h.findIndex((x) => x.includes('device timestamp')), cG = h.findIndex((x) => x.includes('historic glucose')), unit = /mmol/.test(h[cG]) ? 'mmol/L' : 'mg/dL';
      const out = rows.slice(li + 1).map(split).filter((r) => r[cG]).map((r) => { const m = /(\d{1,2})[-/](\d{1,2})[-/](\d{4})\s+(\d{1,2}):(\d{2})/.exec(r[cT]) || []; const at = m[3] ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}T${m[4].padStart(2, '0')}:${m[5]}:00` : r[cT]; return obsItem({ code: 'glucose', value: r[cG], unit, at }, src || 'LibreView'); });
      return out.length ? out : [{ kind: '?', err: 'no glucose rows' }];
    }
    const h = split(rows.shift() || '').map((x) => x.toLowerCase());
    const col = (re) => h.findIndex((x) => re.test(x));
    const cD = col(/^(date|time|timestamp|at|start)$/), cK = col(/^(kind|type|modality)$/), cM = col(/^(minutes|duration|min)$/), cC = col(/^(code|loinc|marker|name|test)$/), cV = col(/^(value|result)$/), cU = col(/^units?$/), cDev = col(/^device$/), cMode = col(/^mode$/);
    if (cK >= 0 && cM >= 0) return rows.map(split).map((r) => fromMyo({ type: 'session', kind: r[cK], minutes: r[cM], device: cDev >= 0 ? r[cDev] : '', mode: cMode >= 0 ? r[cMode] : '', start: cD >= 0 ? r[cD] : null }, src || 'CSV')[0]);
    if (cC >= 0 && cV >= 0) return rows.map(split).map((r) => obsItem({ code: r[cC], display: r[cC], value: r[cV], unit: cU >= 0 ? r[cU] : '', at: cD >= 0 ? r[cD] : null }, src || 'CSV'));
    return [{ kind: '?', err: 'CSV needs columns date, code, value, unit (results) or date, kind, minutes (sessions)' }];
  }
  function parseInput(text, fmt = 'auto', src = 'Console') {
    const t = String(text || '').trim(); if (!t) return [{ kind: '?', err: 'nothing to read' }];
    const f = fmt !== 'auto' ? fmt : t.startsWith('MSH') ? 'hl7' : /^[[{]/.test(t) ? 'json' : 'csv';
    if (f === 'hl7') return fromHl7(t, src);
    if (f === 'csv') return fromCsv(t, src);
    let j; try { j = JSON.parse(t); } catch (e) { return [{ kind: '?', err: 'JSON: ' + e.message }]; }
    if (j.resourceType) return fromFhir(j, src);
    const list = Array.isArray(j) ? j : Array.isArray(j.items) ? j.items : [j];
    if (list.length > 500) return [{ kind: '?', err: 'at most 500 items per request' }];
    return list.flatMap((x) => (x && x.resourceType ? fromFhir(x, src) : fromMyo(x, src)));
  }
  const REC_K = { sauna: 'sauna', infrared: 'infrared', bath: 'bath', plunge: 'plunge', cold: 'plunge', cold_plunge: 'plunge', shower: 'shower', cryo: 'cryo', cryotherapy: 'cryo', contrast: 'contrast', red_light: 'redlight', redlight: 'redlight', compression: 'compression', percussion: 'percussion', float: 'float', pemf: 'pemf', hbot: 'hbot', hyperbaric: 'hbot' };
  function target(it, s) {
    if (it.err) return { ok: false, to: it.err };
    if (it.kind === 'observation' && it.marker) { const m = s.markers.find((x) => x.id === it.marker); if (!m) return { ok: false, to: 'marker not found' }; const c = convert(it.marker, it.unit, m.unit, it.value); if (c.v != null && !OS.plausible(it.marker, c.v)) return { ok: false, to: `${m.name} ${c.v} ${m.unit} is outside any possible range` }; return c.v == null ? { ok: false, to: c.err } : { ok: true, to: `Biology › ${m.name}`, v: c.v, u: m.unit, note: c.note }; }
    if (it.kind === 'observation' && it.vital) { const [n, u] = VITALS[it.vital]; const c = convert(it.vital, it.unit, u, it.value); return c.v == null ? { ok: false, to: c.err } : { ok: true, to: `Vitals › ${n}`, v: c.v, u, note: c.note }; }
    if (it.kind === 'session') { if (it.sk === 'pbm' || it.sk === 'photobiomodulation') return { ok: true, to: 'Integrations › Vielight sessions', v: it.min, u: 'min' }; const k = REC_K[it.sk]; return k ? { ok: true, to: `Recovery › ${k}`, v: it.min, u: 'min' } : { ok: false, to: `unknown session kind "${it.sk}"` }; }
    if (it.kind === 'sleep') return { ok: true, to: 'Sleep › diary', v: it.total, u: 'min' };
    if (it.kind === 'meal') return { ok: true, to: 'Fuel › meals', v: it.kcal, u: 'kcal' };
    return { ok: false, to: 'not supported' };
  }
  function applyItems(items, srcName) {
    let n = 0;
    OS.update((s) => {
      const M = ensure(s);
      items.forEach((it) => {
        const t = target(it, s); if (!t.ok) return; n++;
        if (it.kind === 'observation' && it.marker) { const m = s.markers.find((x) => x.id === it.marker); m.value = t.v; m.history = (m.history || []).filter((h) => h[0] !== it.d); m.history.push([it.d, t.v]); m.history.sort((a, b) => a[0].localeCompare(b[0])); if (it.d > (s.labsDate || '')) s.labsDate = it.d; s.labsImported = s.labsImported || it.d; }
        else if (it.kind === 'observation') {
          M.readings.push({ at: it.at || new Date().toISOString(), k: it.vital, v: t.v, u: t.u, src: it.src });
          if (it.vital === 'rhr') s.vitals.rhr = Math.round(t.v); if (it.vital === 'hrv') s.vitals.hrv = Math.round(t.v); if (it.vital === 'weight' && s.profile) s.profile.weightKg = Math.round(t.v * 10) / 10;
          if (it.vital === 'steps' && it.d === dayKey()) s.vitals.steps = Math.round(t.v);
          if (it.vital === 'sys' || it.vital === 'dia') { s.vitals.bp = { ...(s.vitals.bp || {}), [it.vital]: Math.round(t.v), at: it.at || new Date().toISOString() }; }
        } else if (it.kind === 'session' && (it.sk === 'pbm' || it.sk === 'photobiomodulation')) {
          const dn = String(it.device || '').toLowerCase(), dev = VL.find((v) => dn.includes(v[1].toLowerCase().replace(/ \d$/, '').replace('neuro ', '').split(' ')[0])) || null;
          const mode = it.mode || (dev && ['gamma', 'alpha', 'custom'].includes(dev[3]) ? dev[3] : '');
          M.sessions.push({ at: it.at || new Date().toISOString(), d: it.d, dev: dev ? dev[0] : 'other', devName: it.device || 'Light therapy device', mode, min: it.min, before: it.ratings && it.ratings.before || null, after: it.ratings && it.ratings.after || null, src: it.src });
        } else if (it.kind === 'session') { if (!s.recovery) s.recovery = { logs: [], screen: {} }; (s.recovery.logs = s.recovery.logs || []).push({ d: it.d, k: REC_K[it.sk], min: it.min, temp: null, src: it.src }); }
        else if (it.kind === 'sleep') {
          if (!s.sleep) s.sleep = { study: null, diary: [], reports: [], recs: [], signs: {} };
          const n0 = { d: it.d, bed: it.bed, wake: it.wake, out: it.wake, sol: 0, waso: 0, q: it.q, src: 'api' };
          if (it.total && it.bed && it.wake && OS.sleep) { const t0 = OS.sleep.nightStats(n0); if (t0) n0.waso = Math.max(0, t0.tib - it.total); }
          const st = OS.sleep ? OS.sleep.nightStats(n0) : null;
          s.sleep.diary = (s.sleep.diary || []).filter((x) => x.d !== it.d); s.sleep.diary.push(st ? { ...n0, ...st } : { ...n0, tst: it.total });
        }
        else if (it.kind === 'meal') {
          const day = (s.nutrition.meals[it.d] = s.nutrition.meals[it.d] || []);
          day.push({ id: OS.uid(), name: it.name, kcal: it.kcal || 0, p: it.p || 0, c: it.c || 0, f: it.f || 0, src: it.src || 'partner', url: it.url || null });
        }
      });
      M.readings = M.readings.slice(-500); M.sessions = M.sessions.slice(-500);
      M.audit.unshift({ at: new Date().toISOString(), src: srcName, n, kinds: [...new Set(items.filter((i) => !i.err).map((i) => i.kind))] }); M.audit = M.audit.slice(0, 40);
    }, { keepSample: true });
    return n;
  }

  /* ── hosted Ingest API (supabase/functions/ingest): keys, webhooks, inbox ── */
  const R = { state: 'unknown', keys: null, hooks: null, newKey: null, newHook: null, busy: '', err: '', pulling: false, lastPull: null };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* private mode */ } return null; };
  const apiReady = () => !!(apiBase() && OS.auth && OS.auth.user);
  async function api(method, path, body) {
    const t = OS.auth && await OS.auth.token(); if (!t) throw new Error('Sign in to your Myo account on the Profile page first.');
    let r; try { r = await fetch(apiBase() + path, { method, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
    catch (e) { R.state = 'down'; throw new Error("Couldn't reach the Ingest API. It may not be deployed yet."); }
    R.state = r.status === 404 && path === '/v1/keys' ? 'down' : 'ok';
    if (r.status === 429) throw new Error('Too many requests. Try again in a minute.');
    const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.detail || `Ingest API error ${r.status}.`);
    return j;
  }
  // server item → the shape applyItems takes
  const fromServer = (x) => x.kind === 'observation' ? { kind: 'observation', marker: x.marker, vital: x.vital, value: x.value, unit: x.unit, d: x.d, at: x.at, display: x.display, code: x.code, src: x.src || x.source }
    : x.kind === 'session' ? { kind: 'session', sk: x.sk, device: x.device, mode: x.mode, min: x.min, d: x.d, at: x.at, ratings: x.ratings, src: x.src || x.source }
    : x.kind === 'meal' ? { kind: 'meal', name: x.name, d: x.d, at: x.at, kcal: x.kcal, p: x.p, c: x.c, f: x.f, servings: x.servings, url: x.url, src: x.src || x.source }
    : { kind: 'sleep', d: x.d, bed: x.bed, wake: x.wake, total: x.total, score: x.score, hrv: x.hrv, rhr: x.rhr, q: x.q, src: x.src || x.source };
  async function pullInbox(manual) {
    if (!apiReady() || R.pulling) return;
    R.pulling = true; let total = 0;
    try {
      const seen = new Set(JSON.parse(ls('myo-ingest-applied') || '[]'));
      for (let guard = 0; guard < 10; guard++) {
        const j = await api('GET', '/v1/inbox?limit=200'), items = j.items || [];
        if (!items.length) break;
        const fresh = items.filter((x) => !seen.has(x.id)); // applied before but not acknowledged: never apply twice
        if (fresh.length) {
          applyItems(fresh.map(fromServer), 'Ingest API');
          const touched = new Set(fresh.filter((x) => x.marker).map((x) => x.marker));
          OS.state.markers.filter((m) => touched.has(m.id)).forEach((m) => { const e = OS.markerEval ? OS.markerEval(m) : null; if (e && e.status === 'bad') emitEvent('marker.out_of_range', { marker: m.id, name: m.name, value: m.value, unit: m.unit }); });
        }
        items.forEach((x) => seen.add(x.id)); ls('myo-ingest-applied', JSON.stringify([...seen].slice(-3000)));
        await api('POST', '/v1/inbox/ack', { ids: items.map((x) => x.id) });
        total += fresh.length; if (!j.more) break;
      }
      R.lastPull = { at: Date.now(), n: total }; R.err = '';
      if (total) { OS.toast(`${total} item${total === 1 ? '' : 's'} arrived through the Ingest API.`); emitScore(); }
      else if (manual) OS.toast('Inbox is empty.');
    } catch (e) { R.err = e.message; if (manual) OS.toast(e.message); }
    finally { R.pulling = false; if (manual && R.keys) loadRemote(true); else if (OS.current === 'connect') OS.render(); }
  }
  const hooksOn = () => Number(ls('myo-ingest-hooks') || 0) > 0;
  async function emitEvent(event, data) { if (!apiReady() || !hooksOn()) return; try { await api('POST', '/v1/events', { event, data }); } catch (e) { /* webhooks are best effort */ } }
  function emitScore() { try { const sc = OS.scores && OS.scores(OS.state); if (!sc || String(sc.mk) === ls('myo-ingest-lastmk')) return; ls('myo-ingest-lastmk', String(sc.mk)); emitEvent('score.updated', { mk: sc.mk, readiness: sc.readiness }); } catch (e) { /* scores unavailable */ } }
  async function loadRemote(force) {
    if (!apiReady() || R.busy || (!force && R.keys)) return;
    R.busy = 'load';
    try { R.keys = (await api('GET', '/v1/keys')).keys; R.hooks = (await api('GET', '/v1/webhooks')).webhooks; ls('myo-ingest-hooks', String(R.hooks.filter((h) => !h.disabled).length)); R.err = ''; }
    catch (e) { R.err = e.message; }
    finally { R.busy = ''; if (OS.current === 'connect') OS.render(); }
  }
  if (typeof document !== 'undefined') { setTimeout(() => pullInbox(false), 8000); setInterval(() => pullInbox(false), 5 * 60e3); }

  /* ── Bluetooth GATT health profiles ── */
  const sfloat = (v) => { if ([0x07ff, 0x0800, 0x07fe, 0x0802, 0x0801].includes(v)) return null; let m = v & 0x0fff, e = v >> 12; if (m >= 0x0800) m -= 0x1000; if (e >= 8) e -= 16; return m * Math.pow(10, e); };
  const float32 = (v) => { let m = v & 0xffffff, e = (v >>> 24) & 0xff; if ([0x7fffff, 0x800000, 0x7ffffe, 0x800002, 0x800001].includes(m)) return null; if (m >= 0x800000) m -= 0x1000000; if (e >= 128) e -= 256; return m * Math.pow(10, e); };
  const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
  function parseHR(dv) { const f = dv.getUint8(0); let o = 1; const hr = f & 1 ? dv.getUint16(o, true) : dv.getUint8(o); o += f & 1 ? 2 : 1; if (f & 8) o += 2; const rr = []; if (f & 16) for (; o + 1 < dv.byteLength; o += 2) rr.push(dv.getUint16(o, true) * 1000 / 1024); return { hr, rr }; }
  function parseBP(dv) { const f = dv.getUint8(0), k = f & 1 ? 7.50062 : 1; const sys = sfloat(dv.getUint16(1, true)), dia = sfloat(dv.getUint16(3, true)); let o = 7; if (f & 2) o += 7; const pulse = f & 4 ? sfloat(dv.getUint16(o, true)) : null; return { sys: sys == null ? null : Math.round(sys * k), dia: dia == null ? null : Math.round(dia * k), pulse: pulse == null ? null : Math.round(pulse) }; }
  function parseWeight(dv) { const f = dv.getUint8(0), raw = dv.getUint16(1, true); if (raw === 0xffff) return { kg: null }; return { kg: r1(f & 1 ? raw * 0.01 * 0.45359237 : raw * 0.005) }; }
  function parsePLX(dv) { return { spo2: r1(sfloat(dv.getUint16(1, true))), pulse: r1(sfloat(dv.getUint16(3, true))) }; }
  function parseTemp(dv) { const f = dv.getUint8(0), t = float32(dv.getUint32(1, true)); return { c: t == null ? null : r1(f & 1 ? (t - 32) / 1.8 : t) }; }
  function rmssd(rr) { const v = rr.filter((x) => x > 300 && x < 2000), d = []; for (let i = 1; i < v.length; i++) if (Math.abs(v[i] - v[i - 1]) < v[i - 1] * 0.2) d.push((v[i] - v[i - 1]) ** 2); return d.length > 10 ? Math.round(Math.sqrt(d.reduce((a, b) => a + b, 0) / d.length)) : null; }
  const BLE = {
    hr: { name: 'Heart rate', sub: 'Chest strap or armband', svc: 0x180d, ch: [0x2a37], parse: parseHR },
    bp: { name: 'Blood pressure', sub: 'Upper-arm or wrist cuff', svc: 0x1810, ch: [0x2a35], parse: parseBP },
    scale: { name: 'Weight', sub: 'Smart scale', svc: 0x181d, ch: [0x2a9d], parse: parseWeight },
    oxi: { name: 'Pulse oximeter', sub: 'Finger clip', svc: 0x1822, ch: [0x2a5f, 0x2a5e], parse: parsePLX },
    temp: { name: 'Temperature', sub: 'Thermometer', svc: 0x1809, ch: [0x2a1c], parse: parseTemp }
  };
  const live = {}; // k → { dev, name, last, hrs: [], rr: [], t0 }
  const bleOk = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
  async function bleConnect(k) {
    const P = BLE[k];
    try {
      const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [P.svc] }] });
      const srv = await dev.gatt.connect(), svc = await srv.getPrimaryService(P.svc);
      live[k] = { dev, name: dev.name || P.name, last: null, hrs: [], rr: [], t0: Date.now() };
      let n = 0;
      for (const id of P.ch) { try { const c = await svc.getCharacteristic(id); await c.startNotifications(); c.addEventListener('characteristicvaluechanged', (e) => onValue(k, e.target.value)); n++; } catch (e) { /* the device may offer only one of the characteristics */ } }
      if (!n) throw new Error('This device does not send standard measurements.');
      dev.addEventListener('gattserverdisconnected', () => { if (live[k]) { finishHr(k); delete live[k]; if (OS.current === 'connect') OS.render(); } });
      OS.toast(`${live[k].name} connected. ${k === 'hr' ? 'Live heart rate below.' : 'Take a measurement on the device.'}`);
    } catch (e) { if (e && e.name !== 'NotFoundError') OS.toast(e.message || 'Bluetooth connection failed.'); }
    if (OS.current === 'connect') OS.render();
  }
  function bleStop(k) { const L = live[k]; if (!L) return; finishHr(k); try { L.dev.gatt.disconnect(); } catch (e) { /* already gone */ } delete live[k]; OS.render(); }
  function finishHr(k) {
    const L = live[k]; if (k !== 'hr' || !L || L.hrs.length < 10) return;
    const avg = Math.round(L.hrs.reduce((a, b) => a + b, 0) / L.hrs.length), lo = Math.min(...L.hrs), rm = rmssd(L.rr), min = Math.round((Date.now() - L.t0) / 6e4);
    OS.update((s) => { ensure(s).readings.push({ at: new Date().toISOString(), k: 'hr', v: avg, u: 'bpm', lo, hrv: rm, min, src: L.name }); }, { keepSample: true, render: false });
  }
  function onValue(k, dv) {
    const L = live[k]; if (!L) return;
    const v = BLE[k].parse(dv); L.last = v;
    if (k === 'hr') { if (v.hr > 25 && v.hr < 240) L.hrs.push(v.hr); L.rr.push(...v.rr); if (L.rr.length > 600) L.rr.splice(0, L.rr.length - 600); }
    else {
      const rec = k === 'bp' ? [['sys', v.sys, 'mmHg'], ['dia', v.dia, 'mmHg'], ['hr', v.pulse, 'bpm']] : k === 'scale' ? [['weight', v.kg, 'kg']] : k === 'oxi' ? [['spo2', v.spo2, '%'], ['hr', v.pulse, 'bpm']] : [['temp', v.c, '°C']];
      const now = new Date().toISOString();
      OS.update((s) => { const M = ensure(s); rec.filter((r) => r[1] != null).forEach(([kk, val, u]) => M.readings.push({ at: now, k: kk, v: val, u, src: L.name })); if (k === 'bp' && v.sys) s.vitals.bp = { sys: v.sys, dia: v.dia, at: now }; }, { keepSample: true, render: OS.current === 'connect' });
    }
    const el = document.querySelector(`[data-live="${k}"]`); if (el) el.textContent = liveText(k, v);
    if (k === 'hr') { const h = document.querySelector('[data-live="hrv"]'); if (h) { const r = rmssd(L.rr); h.textContent = r ? `${r} ms` : 'collecting…'; } }
  }
  const liveText = (k, v) => !v ? 'waiting…' : k === 'hr' ? `${v.hr} bpm` : k === 'bp' ? `${v.sys}/${v.dia} mmHg${v.pulse ? ' · ' + v.pulse + ' bpm' : ''}` : k === 'scale' ? `${v.kg} kg` : k === 'oxi' ? `${v.spo2}% · ${v.pulse} bpm` : `${v.c} °C`;
  // the same plain note under every blood pressure and oxygen reading, never set off by the value itself (launch plan item r0c)
  const DEV_NOTE = 'If a reading surprises you, rest 5 minutes and measure again. A healthcare professional can help you understand your readings. In an emergency, call 911 or your local emergency number.';

  /* ── API reference ── */
  const EX = {
    observation: { type: 'observation', code: { system: 'http://loinc.org', code: '2085-9', display: 'HDL cholesterol' }, value: 58, unit: 'mg/dL', at: '2026-11-18T08:10:00Z', source: { vendor: 'Example Lab' } },
    vital: { items: [{ type: 'observation', code: { system: 'myo', code: 'rhr' }, value: 52, unit: 'bpm', at: '2026-11-22T06:40:00Z', source: { vendor: 'Polar', device: 'H10' } }, { type: 'observation', code: { system: 'http://loinc.org', code: '29463-7' }, value: 179.4, unit: 'lb', at: '2026-11-22T06:45:00Z', source: { vendor: 'Withings' } }] },
    session: { items: [{ type: 'session', kind: 'pbm', device: 'Vielight Neuro Gamma 4', mode: 'gamma', start: '2026-11-22T07:30:00Z', minutes: 20, settings: { wavelength_nm: 810, pulse_hz: 40 }, ratings: { before: { focus: 3, calm: 3 }, after: { focus: 4, calm: 4 } }, source: { vendor: 'Vielight' } }, { type: 'session', kind: 'sauna', start: '2026-11-22T18:00:00Z', minutes: 15, source: { vendor: 'Clinic' } }] },
    sleep: { type: 'sleep', date: '2026-11-22', bed: '23:05', wake: '06:50', total_min: 412, score: 84, hrv: 61, rhr: 52, quality: 4, source: { vendor: 'Example sleep tracker' } },
    meal: { type: 'meal', name: 'Chicken, rice and greens', at: '2026-11-24T12:30:00-05:00', servings: 1, kcal: 640, protein_g: 52, carbs_g: 68, fat_g: 16, recipe_url: 'https://example.com/recipes/chicken-rice', source: { vendor: 'Example meal-prep kitchen' } },
    fhir: { resourceType: 'Bundle', type: 'collection', entry: [{ resource: { resourceType: 'Observation', status: 'final', code: { coding: [{ system: 'http://loinc.org', code: '4548-4', display: 'Hemoglobin A1c' }] }, valueQuantity: { value: 5.3, unit: '%' }, effectiveDateTime: '2026-11-18' } }, { resource: { resourceType: 'Observation', status: 'final', code: { coding: [{ system: 'http://loinc.org', code: '85354-9', display: 'Blood pressure panel' }] }, component: [{ code: { coding: [{ system: 'http://loinc.org', code: '8480-6' }] }, valueQuantity: { value: 118, unit: 'mm[Hg]' } }, { code: { coding: [{ system: 'http://loinc.org', code: '8462-4' }] }, valueQuantity: { value: 76, unit: 'mm[Hg]' } }], effectiveDateTime: '2026-11-21T07:00:00Z' } }] },
    hl7: 'MSH|^~\\&|LAB|EXAMPLE|MYO|MK|202611180915||ORU^R01|MSG0001|P|2.5.1\rOBR|1||A1|24331-1^Lipid panel^LN|||202611180800\rOBX|1|NM|2085-9^HDL Cholesterol^LN||58|mg/dL|>40|N|||F\rOBX|2|NM|2571-8^Triglyceride^LN||1.1|mmol/L|<1.7|N|||F\rOBX|3|NM|1989-3^Vitamin D 25-OH^LN||88|nmol/L|75-250|N|||F',
    csv: 'date,code,value,unit\n2026-11-18,hdl,58,mg/dL\n2026-11-18,vitd,41,ng/mL\n2026-11-22,rhr,52,bpm',
    csvs: 'date,kind,device,minutes,mode\n2026-11-20,pbm,Neuro Gamma 4,20,gamma\n2026-11-21,sauna,,15,\n2026-11-21,plunge,,3,'
  };
  const EP = [
    ['POST', '/v1/observations', 'Lab results and vitals, one item or a batch of up to 500', 'observation', 'observations:write', 'application/json'],
    ['POST', '/v1/observations', 'Vitals from devices (Myo codes or LOINC; pounds convert to kg)', 'vital', 'observations:write', 'application/json'],
    ['POST', '/v1/sessions', 'Device and therapy sessions: photobiomodulation, sauna, cold, cryo, HBOT, red light', 'session', 'sessions:write', 'application/json'],
    ['POST', '/v1/sleep', 'Nightly sleep summaries from any tracker', 'sleep', 'sleep:write', 'application/json'],
    ['POST', '/v1/meals', 'Meals from meal-prep companies and food apps: calories and macros per serving', 'meal', 'meals:write', 'application/json'],
    ['POST', '/v1/fhir', 'FHIR R4 Bundle or Observation with LOINC codes, panels included', 'fhir', 'fhir:write', 'application/fhir+json'],
    ['POST', '/v1/hl7', 'HL7 v2 ORU^R01 lab messages; identifying segments (PID) are dropped', 'hl7', 'hl7:write', 'text/plain'],
    ['POST', '/v1/csv', 'CSV of results (date, code, value, unit) or sessions (date, kind, minutes)', 'csv', 'csv:write', 'text/csv']
  ];
  function sample(lang, ep) {
    const url = base() + ep[1], body = EX[ep[3]], text = typeof body === 'string', file = text ? (ep[3] === 'hl7' ? 'result.hl7' : 'data.csv') : 'payload.json';
    if (lang === 'curl') return ['curl -X POST "' + url + '" \\', '  -H "Authorization: Bearer $MYO_KEY" \\', '  -H "Content-Type: ' + ep[5] + '" \\', '  -H "Idempotency-Key: $(uuidgen)" \\', '  --data-binary @' + file].join('\n');
    if (lang === 'js') return ['const res = await fetch("' + url + '", {', '  method: "POST",', '  headers: {', '    Authorization: "Bearer " + process.env.MYO_KEY,', '    "Content-Type": "' + ep[5] + '",', '    "Idempotency-Key": crypto.randomUUID()', '  },', '  body: ' + (text ? 'payloadText' : 'JSON.stringify(payload)'), '});', 'const { accepted, rejected } = await res.json();'].join('\n');
    return ['import os, uuid, requests', 'r = requests.post(', '    "' + url + '",', '    headers={"Authorization": "Bearer " + os.environ["MYO_KEY"],', '             "Content-Type": "' + ep[5] + '",', '             "Idempotency-Key": str(uuid.uuid4())},', '    ' + (text ? 'data=payload_text.encode()' : 'json=payload') + ')', 'print(r.json())  # {"accepted": n, "rejected": [...]}'].join('\n');
  }
  const exText = (k) => (typeof EX[k] === 'string' ? EX[k] : JSON.stringify(EX[k], null, 2));

  /* ── view ── */
  let tab = 'cat', cat = 'all', lang = 'curl', cFmt = 'auto', cText = '', parsed = null;
  try { tab = localStorage.getItem('myo-connect-tab') || 'cat'; } catch (e) { /* default */ }
  const TABS = [['cat', 'Catalogue'], ['vielight', 'Vielight'], ['ble', 'Bluetooth'], ['api', 'API'], ['console', 'Console']];

  OS.register('connect', {
    title: 'Integrations', icon: 'link',
    render(s) {
      const M = ensure(s), liveN = INTEG.filter((x) => ['live', 'ble'].includes(x[6])).length;
      const body = { cat: tCat, vielight: tVl, ble: tBle, api: tApi, console: tCon }[tab] || tCat;
      return `${OS.ui.head('More · integrations', 'Integrations', 'Connect medical devices, wearables, labs and records. Every source lands in the same places: Biology, Sleep, Recovery and your vitals.',
        `<div class="hstat"><span>Ready to connect</span><b class="num">${liveN} of ${INTEG.length}</b></div><div class="hstat"><span>Readings</span><b class="num">${M.readings.length}</b></div><div class="hstat"><span>Light sessions</span><b class="num">${M.sessions.length}</b></div>`)}
        <div class="seg ig-tabs" role="tablist" aria-label="Integrations">${TABS.map(([k, n]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-act="ig-tab" data-t="${k}">${n}</button>`).join('')}</div>
        ${body(s, M)}`;
    },
    mount(root) {
      const onIn = (e) => { if (e.target.id === 'ig-text') cText = e.target.value; };
      root.addEventListener('input', onIn);
      Object.keys(live).forEach((k) => { const el = root.querySelector(`[data-live="${k}"]`); if (el && live[k].last) el.textContent = liveText(k, live[k].last); });
      return () => root.removeEventListener('input', onIn);
    }
  });

  function tCat() {
    // builds can leave pages out (the public build has no X-ray Mirror): hide cards that would link nowhere
    const list = INTEG.filter((x) => (cat === 'all' || x[1] === cat) && !(x[7] && x[7].startsWith('go:') && !OS.views[x[7].slice(3)]));
    return `<section class="card"><div class="card-h"><h2>Device and data catalogue</h2><div class="seg" role="group" aria-label="Category">${CAT.map(([k, n]) => `<button type="button" class="${cat === k ? 'on' : ''}" data-act="ig-cat" data-k="${k}">${n}</button>`).join('')}</div></div>
      <div class="ig-grid">${list.map(([k, , n, ex, how, to, st, act]) => `<article class="ig-card st-${st}"><div class="ig-ch"><b>${esc(n)}</b>${pill(...ST[st])}</div><span class="small muted">${esc(ex)}</span>
        <dl><div><dt>Connects by</dt><dd>${esc(how)}</dd></div><div><dt>Lands in</dt><dd>${esc(to)}</dd></div></dl>
        ${act ? `<button type="button" class="btn ghost sm" data-act="ig-open" data-a="${act}">${act.startsWith('tab:') ? (st === 'partner' ? 'See the API' : 'Open') : 'Go to page'}</button>` : '<span class="fine">Comes with the native apps</span>'}</article>`).join('')}</div>
      <p class="fine">"Needs partner keys" means the vendor issues API access to approved companies; Myo's adapters follow the same pattern as the Oura and WHOOP proxy. Myo is a wellness app: device readings support tracking and conversations with your clinician, not diagnosis.</p></section>`;
  }

  function vlStats(s, M) {
    const ss = M.sessions, days = new Set(ss.map((x) => x.d));
    const W = s.wear || {}, wd = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).flatMap((k) => (W[k] && W[k].days) || []);
    const next = (d) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + 1); return dayKey(t); };
    const after = wd.filter((x) => days.has(x.d) || [...days].some((d) => next(d) === x.d)), other = wd.filter((x) => !after.includes(x));
    const avg = (xs, f) => { const v = xs.map(f).filter((n) => n != null && Number.isFinite(n)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const rated = ss.filter((x) => x.before && x.after);
    const dF = avg(rated, (x) => x.after.focus - x.before.focus), dC = avg(rated, (x) => x.after.calm - x.before.calm);
    const wk = ss.filter((x) => (Date.now() - Date.parse(x.d)) / 864e5 < 7).length;
    return { n: ss.length, wk, rated: rated.length, dF, dC, cmp: after.length >= 5 && other.length >= 5 ? [['Sleep score', avg(after, (x) => x.sleepScore), avg(other, (x) => x.sleepScore), ''], ['HRV', avg(after, (x) => x.hrv), avg(other, (x) => x.hrv), ' ms'], ['Readiness', avg(after, (x) => x.score), avg(other, (x) => x.score), '']] : null, nA: after.length, nO: other.length };
  }
  function tVl(s, M) {
    const st = vlStats(s, M), last = M.sessions.slice(-8).reverse(), f1 = (x) => (x == null ? '—' : (x > 0 ? '+' : '') + x.toFixed(1));
    return `<div class="grid g-2-1">
      <section class="card"><div class="card-h"><h2>Log a Vielight session</h2><span class="muted small">Photobiomodulation</span></div>
        <form data-submit="vl-log" class="form-grid">
          <label class="field"><span>Device</span><select name="dev" data-change="vl-dev">${VL.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
          <label class="field"><span>Mode</span><select name="mode"><option value="gamma">Gamma · 40 Hz</option><option value="alpha">Alpha · 10 Hz</option><option value="custom">Custom (Pro 2)</option><option value="">Not applicable</option></select></label>
          <label class="field"><span>Date</span><input name="d" type="date" value="${dayKey()}"></label>
          <label class="field"><span>Minutes</span><input name="min" type="number" min="1" max="120" value="20"></label>
          <label class="field"><span>Focus before (1–5)</span><input name="fb" type="number" min="1" max="5" value="3"></label>
          <label class="field"><span>Focus after (1–5)</span><input name="fa" type="number" min="1" max="5" value="3"></label>
          <label class="field"><span>Calm before (1–5)</span><input name="cb" type="number" min="1" max="5" value="3"></label>
          <label class="field"><span>Calm after (1–5)</span><input name="ca" type="number" min="1" max="5" value="3"></label>
          <div class="form-end"><button class="btn sm">Save session</button></div></form>
        <div class="ig-vl">${VL.map(([k, n, d]) => `<div><b>${esc(n)}</b><span class="small muted">${esc(d)}</span></div>`).join('')}</div>
        <p class="fine">Default Neuro sessions run about 20 minutes; follow your device's guide. Vielight states its technology is not FDA approved, and research on light therapy for the brain is early. Ask your doctor first if you have a neurological condition or are pregnant.</p></section>
      <section class="card"><div class="card-h"><h2>Your response</h2>${pill(st.wk >= M.plan ? 'good' : 'muted', `${st.wk} of ${M.plan} this week`)}</div>
        <dl class="ig-kv"><div><dt>Sessions</dt><dd class="num">${st.n}</dd></div><div><dt>Focus change</dt><dd class="num">${f1(st.dF)}</dd></div><div><dt>Calm change</dt><dd class="num">${f1(st.dC)}</dd></div></dl>
        ${st.cmp ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th></th><th>After a session</th><th>Other days</th></tr></thead><tbody>${st.cmp.map(([n, a, b, u]) => `<tr><td>${n}</td><td class="num">${a == null ? '—' : Math.round(a) + u}</td><td class="num">${b == null ? '—' : Math.round(b) + u}</td></tr>`).join('')}</tbody></table></div><p class="fine">${st.nA} days after sessions vs ${st.nO} other days, from your ring or strap. A difference only counts if it holds for weeks.</p>`
          : `<p class="small muted">Log sessions and sync a ring or strap: after 5 days with and 5 without sessions, Myo compares your sleep score, HRV and readiness.</p>`}
        <label class="field-inline small">Plan <input type="number" min="1" max="14" value="${M.plan}" data-change="vl-plan" class="ig-plan"> sessions a week</label>
        ${OS.views.mirror ? `<div class="row"><button class="btn ghost sm" data-act="vl-xray">${icon('mirror', 14)} See module positions on your head</button></div>` : ''}
        ${last.length ? `<ul class="ig-log">${last.map((x) => `<li><span class="num muted small">${esc(x.d)}</span><b>${esc(VL_BY[x.dev] ? VL_BY[x.dev][1] : x.devName)}</b><span class="small">${x.min} min${x.mode && MODE[x.mode] ? ' · ' + MODE[x.mode] : ''}${x.before && x.after ? ` · focus ${x.before.focus}→${x.after.focus}, calm ${x.before.calm}→${x.after.calm}` : ''}</span></li>`).join('')}</ul>` : ''}
      </section></div>
      <section class="card"><div class="card-h"><h2>Direct sync</h2>${pill('warn', 'Needs Vielight partnership')}</div>
        <p class="small">Vielight has no public API. The Neuro Pro 2 app and the Vielight-AI platform hold session data; a partner API or export would let Myo import sessions on its own. Until then, sessions come from this form, a CSV (date, kind, device, minutes, mode) in the Console, or <code>POST /v1/sessions</code> with <code>kind: "pbm"</code> from any system that has them.</p></section>`;
  }

  function tBle(s, M) {
    const ok = bleOk(), recent = M.readings.slice(-10).reverse();
    return `${ok ? '' : '<div class="banner" role="note"><strong>Bluetooth isn\'t available here.</strong> Live device connections need Chrome or Edge on a computer or Android phone, on the hosted Myo (Claude\'s viewer and iPhone browsers block Web Bluetooth). Readings can still come in through the Console or the API.</div>'}
      <div class="ig-ble">${Object.entries(BLE).map(([k, P]) => { const L = live[k]; const fl = L && L.last && (k === 'bp' || k === 'oxi') ? DEV_NOTE : null; return `<section class="card ig-bc ${L ? 'on' : ''}"><div class="card-h"><h2>${P.name}</h2>${L ? pill('good', 'Connected') : pill('muted', 'Standard profile')}</div>
        <span class="small muted">${P.sub} · service 0x${P.svc.toString(16).toUpperCase()}</span>
        ${L ? `<div class="ig-live"><b class="num" data-live="${k}">${L.last ? liveText(k, L.last) : 'waiting…'}</b>${k === 'hr' ? `<span class="small">HRV (RMSSD) <b class="num" data-live="hrv">${rmssd(L.rr) ? rmssd(L.rr) + ' ms' : 'collecting…'}</b></span>` : ''}<span class="fine">${esc(L.name)}</span></div>${fl ? `<p class="small ig-flag">${esc(fl)}</p>` : ''}
          <div class="row"><button class="btn ghost sm" data-act="ble-stop" data-k="${k}">Disconnect</button>${k === 'hr' ? '<span class="fine">Sit still for 2–5 minutes for a resting reading.</span>' : ''}</div>`
          : `<button class="btn sm" data-act="ble-go" data-k="${k}" ${ok ? '' : 'disabled'}>${icon('link', 14)} Connect</button>`}</section>`; }).join('')}</div>
      <section class="card"><div class="card-h"><h2>Recent readings</h2><span class="muted small">${M.readings.length} stored on this device</span></div>
        ${recent.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>When</th><th>Reading</th><th>Value</th><th>From</th><th></th></tr></thead><tbody>${recent.map((r, i) => `<tr><td class="num">${esc(new Date(r.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</td><td>${esc((VITALS[r.k] || [r.k])[0])}${r.min ? ` · ${r.min} min` : ''}</td><td class="num">${r.v} ${esc(r.u || '')}${r.hrv ? ` · HRV ${r.hrv} ms` : ''}</td><td class="small">${esc(r.src || '')}</td><td>${r.k === 'hr' && r.lo ? `<button class="link small" data-act="ig-use" data-i="${M.readings.length - 1 - i}">Use as resting</button>` : r.k === 'weight' ? `<button class="link small" data-act="ig-use" data-i="${M.readings.length - 1 - i}">Set my weight</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
          : '<p class="muted small">No readings yet. Connect a device, or send them through the Console or API.</p>'}
        <p class="fine">Myo decodes the Bluetooth SIG health profiles (IEEE-11073 values) on this device. Proprietary devices that skip these profiles need their vendor's API.</p></section>`;
  }

  const SCOPE_TXT = { 'observations:write': 'Lab results and vitals', 'sessions:write': 'Therapy sessions', 'sleep:write': 'Sleep', 'meals:write': 'Meals', 'fhir:write': 'FHIR', 'hl7:write': 'HL7 lab messages', 'csv:write': 'CSV files' };
  const EVT_TXT = { 'score.updated': 'Myo Score changes', 'marker.out_of_range': 'A marker goes out of range', 'session.logged': 'A light session is logged' };
  const when = (t) => (t ? new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—');
  function tRemote() {
    if (!apiBase()) return `<section class="card"><div class="card-h"><h2>Connect a system</h2>${pill('muted', 'Needs your Supabase project')}</div><p class="small">Partner systems send data with integration keys you create here. Set up member sign-in (Profile) on the hosted Myo and deploy the API with <code>supabase/deploy.ps1</code>; then keys and webhooks appear here.</p></section>`;
    if (!(OS.auth && OS.auth.user)) return `<section class="card"><div class="card-h"><h2>Connect a system</h2>${pill('muted', 'Sign in first')}</div><p class="small">Sign in on the Profile page to create integration keys and webhooks.</p><button class="btn sm" data-act="go" data-to="profile">Go to Profile</button></section>`;
    if (!R.keys && !R.busy && !R.err) setTimeout(() => loadRemote(false), 0);
    const st = R.state === 'ok' ? pill('good', 'Connected') : R.state === 'down' ? pill('warn', 'Not reachable') : pill('muted', 'Checking…');
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>Integration keys</h2>${st}</div>
        ${R.err ? `<p class="small ig-flag">${esc(R.err)}</p>` : ''}
        ${R.newKey ? `<div class="ig-secret" role="alert"><b>Copy this key now. It won't be shown again.</b><div class="row"><input readonly value="${esc(R.newKey.key)}" aria-label="New integration key" class="ig-sec-in"><button class="btn sm" data-act="ig-copy" data-v="${esc(R.newKey.key)}">Copy</button></div><span class="fine">${esc(R.newKey.name)} · ${R.newKey.scopes.map((x) => esc(SCOPE_TXT[x] || x)).join(', ')}. Store it in that system's secret store.</span><button class="link small" data-act="ig-hide">Done</button></div>` : ''}
        ${R.keys && R.keys.length ? `<ul class="ig-keys">${R.keys.map((k) => `<li class="${k.revoked_at ? 'off' : ''}"><div><b>${esc(k.name)}</b><code>${esc(k.prefix)}…</code></div><span class="small muted">${k.scopes.map((x) => esc(SCOPE_TXT[x] || x)).join(' · ')}</span><span class="fine">Created ${esc(when(k.created_at))} · last used ${esc(when(k.last_used_at))}${k.revoked_at ? ' · revoked' : ''}</span>${k.revoked_at ? '' : `<button class="link small ${R.confirm === k.id ? 'ig-danger' : ''}" data-act="ig-revoke" data-id="${esc(k.id)}">${R.confirm === k.id ? 'Click again to revoke: it stops working at once' : 'Revoke'}</button>`}</li>`).join('')}</ul>` : R.keys ? '<p class="small muted">No keys yet.</p>' : '<p class="small muted">Loading…</p>'}
        <form data-submit="ig-newkey" class="ig-form"><label class="field"><span>System name</span><input name="name" maxlength="60" placeholder="e.g. Clinic EHR, Withings bridge" required></label>
          <fieldset><legend class="small muted">It may send</legend>${Object.entries(SCOPE_TXT).map(([k, n]) => `<label class="ped-use"><input type="checkbox" name="scope" value="${k}" ${k === 'observations:write' ? 'checked' : ''}> ${n}</label>`).join('')}</fieldset>
          <button class="btn sm" ${R.busy ? 'disabled' : ''}>Create key</button></form></section>
      <section class="card"><div class="card-h"><h2>Webhooks and inbox</h2><button class="btn ghost sm" data-act="ig-pull" ${R.pulling ? 'disabled' : ''}>${R.pulling ? 'Checking…' : 'Check inbox now'}</button></div>
        <p class="small muted">Items from your keys reach this device automatically every few minutes${R.lastPull ? `; last check ${esc(when(R.lastPull.at))}, ${R.lastPull.n} new` : ''}.</p>
        ${R.newHook ? `<div class="ig-secret" role="alert"><b>Signing secret, shown once.</b><div class="row"><input readonly value="${esc(R.newHook.secret)}" aria-label="Webhook signing secret" class="ig-sec-in"><button class="btn sm" data-act="ig-copy" data-v="${esc(R.newHook.secret)}">Copy</button></div><span class="fine">Verify the X-Myo-Signature header with it.</span><button class="link small" data-act="ig-hide">Done</button></div>` : ''}
        ${R.hooks && R.hooks.length ? `<ul class="ig-keys">${R.hooks.map((h) => `<li class="${h.disabled ? 'off' : ''}"><div><b class="ig-url">${esc(h.url)}</b></div><span class="small muted">${h.events.map((e) => esc(EVT_TXT[e] || e)).join(' · ')}</span><span class="fine">${h.disabled ? 'Paused after repeated failures' : h.last_status ? `Last answer ${h.last_status} at ${esc(when(h.last_sent_at))}` : 'Not called yet'}</span><span class="row"><button class="link small" data-act="ig-htest" data-id="${esc(h.id)}">Send test</button><button class="link small" data-act="ig-hdel" data-id="${esc(h.id)}">Delete</button></span></li>`).join('')}</ul>` : ''}
        <form data-submit="ig-newhook" class="ig-form"><label class="field"><span>Your https endpoint</span><input name="url" type="url" placeholder="https://example.com/myo-webhook" required></label>
          <fieldset><legend class="small muted">Send when</legend>${Object.entries(EVT_TXT).map(([k, n]) => `<label class="ped-use"><input type="checkbox" name="event" value="${k}" checked> ${n}</label>`).join('')}</fieldset>
          <button class="btn sm" ${R.busy ? 'disabled' : ''}>Add webhook</button></form></section></div>`;
  }
  function tApi() {
    return `${tRemote()}<div class="grid g-2-1">
      <section class="card"><div class="card-h"><h2>Myo Ingest API v1</h2>${R.state === 'ok' ? pill('good', 'Live') : pill('warn', apiBase() ? 'Deploy pending' : 'Not deployed yet')}</div>
        <p class="small">One API for any system that wants to send data to a member's Myo: device makers, clinics, labs, EHRs and the member's own scripts. Each system gets its own key from the card above. Data lands in the member's inbox and appears in Myo within minutes. The Console accepts the same payloads on this device.</p>
        <div class="ig-base"><span class="small muted">Base URL</span><code>${esc(base())}</code></div>
        <div class="seg" role="group" aria-label="Code language">${[['curl', 'curl'], ['js', 'JavaScript'], ['py', 'Python']].map(([k, n]) => `<button type="button" class="${lang === k ? 'on' : ''}" data-act="ig-lang" data-k="${k}">${n}</button>`).join('')}</div>
        <div class="ig-eps">${EP.map((ep, i) => `<details class="ig-ep" ${i === 0 ? 'open' : ''}><summary><span class="ig-m">${ep[0]}</span><code>${esc(ep[1])}</code><span class="small">${esc(ep[2])}</span></summary>
          <div class="ig-epb"><div><span class="small muted">Body · ${esc(ep[5])} · scope <code>${esc(ep[4])}</code></span><pre class="ig-pre">${esc(exText(ep[3]))}</pre></div>
          <div><span class="small muted">Request</span><pre class="ig-pre">${esc(sample(lang, ep))}</pre><button type="button" class="btn ghost sm" data-act="ig-try" data-k="${ep[3]}">Try it in the Console</button></div></div></details>`).join('')}</div></section>
      <section class="card"><div class="card-h"><h2>Rules</h2></div><ul class="ath-list">
        <li><b>Auth:</b> <code>Authorization: Bearer &lt;key&gt;</code>. Each integration gets its own key, limited to the scopes it needs, and the member can revoke it.</li>
        <li><b>Idempotency:</b> send <code>Idempotency-Key</code>; a repeat within 24 h returns the first answer.</li>
        <li><b>Answer:</b> <code>202 {"accepted": n, "rejected": [{"index", "error"}]}</code>. Errors: 400 bad payload, 401 key, 403 scope, 409 key reused with a different body, 413 over 1 MB or 500 items, 422 unknown code or unit, 429 rate limit (60 a minute) with <code>Retry-After</code>.</li>
        <li><b>Codes:</b> LOINC for labs and vitals, or Myo codes (marker ids such as <code>hdl</code>, <code>vitd</code>; vitals such as <code>rhr</code>, <code>hrv</code>, <code>weight</code>). Units convert to Myo's (mmol/L, nmol/L, pounds, °F).</li>
        <li><b>Privacy:</b> no names or record numbers; HL7 PID segments and FHIR Patient resources are discarded. Health data from clinics needs a BAA and the member's consent.</li>
        <li><b>Webhooks out:</b> <code>POST /v1/webhooks</code> subscribes a URL to <code>score.updated</code>, <code>marker.out_of_range</code>, <code>session.logged</code>. Each call carries <code>X-Myo-Signature: t=&lt;unix&gt;,v1=&lt;HMAC-SHA256 of "t.body"&gt;</code>; reject if older than 5 minutes.</li></ul></section></div>`;
  }

  function tCon(s, M) {
    const rows = parsed ? parsed.map((it) => ({ it, t: target(it, s) })) : null, okN = rows ? rows.filter((r) => r.t.ok).length : 0;
    return `<div class="grid g-2-1">
      <section class="card"><div class="card-h"><h2>Ingest console</h2><span class="muted small">Validated and applied on this device</span></div>
        <div class="row ig-ctl"><label class="field-inline small">Format <select data-change="ig-fmt">${[['auto', 'Detect'], ['json', 'Myo JSON or FHIR'], ['hl7', 'HL7 v2'], ['csv', 'CSV']].map(([k, n]) => `<option value="${k}" ${cFmt === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="btn ghost sm file">${icon('upload', 14)} Open file<input type="file" accept=".json,.txt,.hl7,.csv,.xml,application/json,text/plain,text/csv" data-change="ig-file"></label>
          <span class="small muted">Examples:</span>${[['observation', 'Lab JSON'], ['vital', 'Vitals'], ['session', 'Sessions'], ['sleep', 'Sleep'], ['fhir', 'FHIR'], ['hl7', 'HL7'], ['csv', 'CSV']].map(([k, n]) => `<button type="button" class="chip-btn" data-act="ig-try" data-k="${k}">${n}</button>`).join('')}</div>
        <textarea id="ig-text" class="ig-text" spellcheck="false" placeholder="Paste Myo JSON, a FHIR Bundle, an HL7 ORU message or CSV">${esc(cText)}</textarea>
        <div class="row"><button class="btn sm" data-act="ig-check">Validate</button>${rows && okN ? `<button class="btn sm" data-act="ig-apply">Apply ${okN} item${okN > 1 ? 's' : ''}</button>` : ''}${rows ? '<button class="btn ghost sm" data-act="ig-clear">Clear</button>' : ''}</div>
        ${rows ? `<div class="tbl-wrap"><table class="tbl compact ig-prev"><thead><tr><th></th><th>Item</th><th>Value</th><th>Goes to</th></tr></thead><tbody>${rows.map(({ it, t }) => `<tr class="${t.ok ? '' : 'bad'}"><td>${t.ok ? pill('good', 'OK') : pill('bad', 'Skip')}</td><td>${esc(it.kind === 'observation' ? (it.display || it.code) : it.kind === 'session' ? `${it.sk} session` : it.kind === 'sleep' ? `Sleep ${it.d}` : 'Unreadable')}<span class="block fine">${esc(it.d || '')}${it.src ? ' · ' + esc(it.src) : ''}</span></td><td class="num">${it.value != null ? esc(String(it.value)) + ' ' + esc(it.unit || '') : it.min ? it.min + ' min' : it.total ? it.total + ' min' : ''}${t.note ? `<span class="block fine">${esc(t.note)}: ${t.v} ${esc(t.u)}</span>` : ''}</td><td class="small">${esc(t.to)}</td></tr>`).join('')}</tbody></table></div>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Recent imports</h2></div>
        ${M.audit.length ? `<ul class="ig-log">${M.audit.slice(0, 10).map((a) => `<li><span class="num muted small">${esc(new Date(a.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</span><b>${a.n} item${a.n === 1 ? '' : 's'}</b><span class="small">${esc(a.src)} · ${esc(a.kinds.join(', '))}</span></li>`).join('')}</ul>` : '<p class="muted small">Nothing imported yet.</p>'}
        <p class="fine">Names, dates of birth and record numbers in pasted data are ignored and never stored.</p></section></div>`;
  }

  /* ── actions ── */
  OS.act('ig-tab', (el) => { tab = el.dataset.t; try { localStorage.setItem('myo-connect-tab', tab); } catch (e) { /* ok */ } OS.render(); });
  OS.act('ig-cat', (el) => { cat = el.dataset.k; OS.render(); });
  OS.act('ig-lang', (el) => { lang = el.dataset.k; OS.render(); });
  OS.act('ig-open', (el) => { const a = el.dataset.a; if (a.startsWith('tab:')) { tab = a.slice(4); OS.render(); window.scrollTo({ top: 0 }); } else OS.go(a.slice(3)); });
  OS.act('ig-try', (el) => { cText = exText(el.dataset.k); cFmt = 'auto'; parsed = null; tab = 'console'; OS.render(); });
  OS.change('ig-fmt', (el) => { cFmt = el.value; });
  OS.change('ig-file', async (el) => { const f = el.files && el.files[0]; el.value = ''; if (!f) return; if (f.size > 1e6) { OS.toast('Files up to 1 MB.'); return; } cText = await f.text(); parsed = parseInput(cText, cFmt, f.name); OS.render(); });
  OS.act('ig-check', () => { const ta = document.getElementById('ig-text'); if (ta) cText = ta.value; parsed = parseInput(cText, cFmt); OS.render(); });
  OS.act('ig-apply', () => { if (!parsed) return; const n = applyItems(parsed, 'Console'); parsed = null; OS.toast(`Applied ${n} item${n === 1 ? '' : 's'}.`); });
  OS.act('ig-clear', () => { parsed = null; cText = ''; OS.render(); });
  OS.act('ble-go', (el) => bleConnect(el.dataset.k));
  OS.act('ble-stop', (el) => bleStop(el.dataset.k));
  OS.act('ig-use', (el) => { const s = OS.state, r = ensure(s).readings[+el.dataset.i]; if (!r) return; OS.update((st) => { if (r.k === 'hr') { st.vitals.rhr = r.lo || r.v; if (r.hrv) st.vitals.hrv = r.hrv; } if (r.k === 'weight' && st.profile) st.profile.weightKg = r.v; }, { keepSample: true }); OS.toast(r.k === 'hr' ? 'Resting heart rate updated.' : 'Weight updated.'); });
  OS.act('ig-newkey', async (f) => {
    const name = f.elements.name.value.trim(), scopes = [...f.querySelectorAll('input[name=scope]:checked')].map((x) => x.value);
    if (!scopes.length) { OS.toast('Pick at least one kind of data.'); return; }
    R.busy = 'key'; OS.render();
    try { R.newKey = await api('POST', '/v1/keys', { name, scopes }); R.keys = null; } catch (e) { OS.toast(e.message); }
    R.busy = ''; await loadRemote(true);
  });
  OS.act('ig-revoke', async (el) => { if (R.confirm !== el.dataset.id) { R.confirm = el.dataset.id; OS.render(); return; } R.confirm = null; try { await api('DELETE', '/v1/keys/' + el.dataset.id); OS.toast('Key revoked.'); } catch (e) { OS.toast(e.message); } await loadRemote(true); });
  OS.act('ig-newhook', async (f) => {
    const url = f.elements.url.value.trim(), events = [...f.querySelectorAll('input[name=event]:checked')].map((x) => x.value);
    if (!events.length) { OS.toast('Pick at least one event.'); return; }
    R.busy = 'hook'; OS.render();
    try { R.newHook = await api('POST', '/v1/webhooks', { url, events }); } catch (e) { OS.toast(e.message); }
    R.busy = ''; await loadRemote(true);
  });
  OS.act('ig-htest', async (el) => { try { const r = await api('POST', `/v1/webhooks/${el.dataset.id}/test`); OS.toast(r.status ? `Your endpoint answered ${r.status}.` : 'Your endpoint did not answer.'); } catch (e) { OS.toast(e.message); } await loadRemote(true); });
  OS.act('ig-hdel', async (el) => { try { await api('DELETE', '/v1/webhooks/' + el.dataset.id); } catch (e) { OS.toast(e.message); } await loadRemote(true); });
  OS.act('ig-copy', async (el) => { try { await navigator.clipboard.writeText(el.dataset.v); OS.toast('Copied.'); } catch (e) { const i = el.parentElement.querySelector('input'); if (i) { i.select(); OS.toast('Selected: press Ctrl+C or Cmd+C.'); } } });
  OS.act('ig-hide', () => { R.newKey = null; R.newHook = null; OS.render(); });
  OS.act('ig-pull', () => pullInbox(true));
  OS.act('vl-log', (f) => {
    const e = f.elements, dev = e.dev.value, min = +e.min.value, cl = (x) => Math.max(1, Math.min(5, +x || 3));
    if (!(min >= 1 && min <= 120)) { OS.toast('Minutes should be 1–120.'); return; }
    OS.update((s) => { ensure(s).sessions.push({ at: new Date().toISOString(), d: e.d.value || dayKey(), dev, devName: VL_BY[dev][1], mode: e.mode.value, min, before: { focus: cl(e.fb.value), calm: cl(e.cb.value) }, after: { focus: cl(e.fa.value), calm: cl(e.ca.value) }, src: 'Myo' }); }, { keepSample: true });
    OS.toast('Session saved.');
    emitEvent('session.logged', { kind: 'pbm', device: VL_BY[dev][1], minutes: min, date: e.d.value || dayKey() });
  });
  OS.change('vl-dev', (el) => { const m = el.form && el.form.elements.mode, d = VL_BY[el.value]; if (m && d) m.value = d[3] === 'gamma' || d[3] === 'alpha' || d[3] === 'custom' ? d[3] : d[3] === 'choose' ? 'gamma' : ''; });
  OS.change('vl-plan', (el) => OS.update((s) => { ensure(s).plan = Math.max(1, Math.min(14, +el.value || 3)); }, { keepSample: true }));
  OS.act('vl-xray', () => { if (OS.XR && OS.XR.setOverlay) OS.XR.setOverlay('vielight'); OS.go('mirror'); });

  OS.connect = { open(k) { tab = k; try { localStorage.setItem('myo-connect-tab', k); } catch (e) { /* ok */ } if (OS.current === 'connect') OS.render(); else OS.go('connect'); }, parseInput, target, applyItems, LOINC, VITAL_LOINC, VITALS, sfloat, float32, parseHR, parseBP, parseWeight, parsePLX, parseTemp, rmssd, convert };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — AVATAR: Myo, the app's AI brain, drawn as a living cell ═══
   A procedural cell on canvas (original art): membrane bilayer with surface proteins, mitochondria, vesicles,
   endoplasmic reticulum, and a nucleus whose neural network and glowing nucleolus are Myo's mind.
   States: idle · listening (dictation) · thinking (waiting on the model) · speaking (streaming or TTS).
   Voice: dictation (speak to Myo) and tts (Myo speaks) light up when the viewer grants them. */
(function () {
  'use strict';
  const A = OS.Avatar = { state: 'idle', subs: new Set(), voice: false };
  try { A.voice = localStorage.getItem('myo-voice') === '1'; } catch {}
  A.set = (st) => { if (A.state === st) return; A.state = st; A.subs.forEach((f) => { try { f(st); } catch {} }); };
  A.on = (f) => { A.subs.add(f); return () => A.subs.delete(f); };
  const LABEL = { idle: 'Online', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' };
  A.label = (st) => LABEL[st || A.state];
  // a burst of neural pulses in every mounted cell (the hub fires one when a connection lights up)
  A.bursts = 0;
  A.burst = () => { A.bursts++; A.subs.forEach((f) => { try { f(A.state); } catch {} }); };

  /* ── cell geometry (unit radius, seeded so it never changes between frames) ── */
  function cellGeo(small) {
    let seed = small ? 7 : 19; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const mito = Array.from({ length: small ? 3 : 7 }, () => ({ a: r() * 6.283, d: 0.6 + r() * 0.17, len: 0.15 + r() * 0.08, rot: r() * 6.283, sp: (r() - 0.5) * 0.12 }));
    const ves = Array.from({ length: small ? 0 : 16 }, () => ({ a: r() * 6.283, d: 0.5 + r() * 0.36, s: 0.018 + r() * 0.03, sp: (r() - 0.5) * 0.2 }));
    const nodes = []; while (nodes.length < (small ? 6 : 26)) { const x = r() * 2 - 1, y = r() * 2 - 1; if (x * x + y * y < 0.78) nodes.push([x * 0.3, y * 0.3]); }
    const edges = []; nodes.forEach((a, i) => nodes.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([j]) => { if (!edges.some(([p, q]) => p === j && q === i)) edges.push([i, j]); }));
    return { mito, ves, nodes, edges, pores: small ? 8 : 22 };
  }
  const GEO = { lg: cellGeo(false), sm: cellGeo(true) };
  const COL = { idle: [86, 196, 255], listening: [64, 236, 200], thinking: [168, 132, 255], speaking: [120, 214, 255] };

  /* ── renderer: a living cell whose nucleus holds Myo's neural network ── */
  A.mount = function (cv, opts = {}) {
    if (!cv) return () => {};
    const small = !!opts.small, G = small ? GEO.sm : GEO.lg;
    const ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, alive = true, last = 0, level = 0, col = COL[A.state].slice(), seen = A.bursts;
    const pulses = [];
    const size = () => { const w = cv.clientWidth || (small ? 34 : 280), h = cv.clientHeight || w; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } return [w, h]; };
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (now - last < (small ? 66 : 30)) return;
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
      const [W, H] = size(), t = reduce ? 2 : now / 1000, st = A.state, tc = COL[st];
      for (let i = 0; i < 3; i++) col[i] += (tc[i] - col[i]) * 0.08;
      const target = st === 'speaking' ? 0.45 + 0.55 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3 + 1)) : 0;
      level += (target - level) * 0.35;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H * (small ? 0.5 : 0.47), R = Math.min(W, H) * (small ? 0.4 : 0.32);
      const rgb = (a) => `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${a})`;
      const memR = (th) => 1 + 0.035 * Math.sin(3 * th + t * 0.9) + 0.022 * Math.sin(5 * th - t * 1.3 + 1) + level * 0.05 * Math.sin(9 * th + t * 14) + (st === 'listening' ? 0.02 * Math.sin(6 * th - t * 5) : 0);
      const memb = (rr) => { ctx.beginPath(); const N = small ? 40 : 96; for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI * 2, m = memR(th); const x = cx + Math.cos(th) * rr * m, y = cy + Math.sin(th) * rr * m; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); };
      // halo and listening ripples
      const hg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.75); hg.addColorStop(0, rgb(st === 'thinking' ? 0.26 : 0.16)); hg.addColorStop(1, rgb(0)); ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      if (st === 'listening' && !reduce) for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; ctx.strokeStyle = rgb(0.45 * (1 - ph)); ctx.lineWidth = small ? 1 : 1.6; ctx.beginPath(); ctx.arc(cx, cy, R * (1.05 + ph * 0.6), 0, Math.PI * 2); ctx.stroke(); }
      // cytoplasm: glassy sphere lit from the upper left
      memb(R);
      const fg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R * 1.05);
      fg.addColorStop(0, 'rgba(255,255,255,.26)'); fg.addColorStop(0.35, rgb(0.13)); fg.addColorStop(0.85, rgb(0.24)); fg.addColorStop(1, rgb(0.42));
      ctx.fillStyle = fg; ctx.fill();
      ctx.save(); memb(R * 0.985); ctx.clip();
      // endoplasmic reticulum: folded ribbons around the nucleus
      if (!small) { ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.strokeStyle = rgb(0.2 - k * 0.04); ctx.beginPath(); for (let i = 0; i <= 70; i++) { const th = -0.6 + k * 0.5 + (i / 70) * 3.6, rr = R * (0.47 + k * 0.06 + 0.02 * Math.sin(th * 9 + t * 0.6 + k)); const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); } }
      // vesicles
      G.ves.forEach((v) => { const a = v.a + t * v.sp, x = cx + Math.cos(a) * v.d * R, y = cy + Math.sin(a) * v.d * R; ctx.beginPath(); ctx.arc(x, y, v.s * R, 0, Math.PI * 2); ctx.fillStyle = rgb(0.22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.7; ctx.stroke(); });
      // mitochondria: the cell's power plants, with folded cristae
      G.mito.forEach((m) => {
        const a = m.a + t * m.sp, x = cx + Math.cos(a) * m.d * R, y = cy + Math.sin(a) * m.d * R, L = m.len * R, Wd = R * (small ? 0.12 : 0.075);
        ctx.save(); ctx.translate(x, y); ctx.rotate(m.rot + t * m.sp * 2);
        ctx.beginPath(); ctx.moveTo(-L / 2 + Wd / 2, -Wd / 2); ctx.lineTo(L / 2 - Wd / 2, -Wd / 2); ctx.arc(L / 2 - Wd / 2, 0, Wd / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-L / 2 + Wd / 2, Wd / 2); ctx.arc(-L / 2 + Wd / 2, 0, Wd / 2, Math.PI / 2, -Math.PI / 2); ctx.closePath();
        ctx.fillStyle = 'rgba(255,128,160,.38)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,190,210,.75)'; ctx.lineWidth = small ? 0.6 : 1; ctx.stroke();
        if (!small) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -L / 2 + Wd / 2 + (i / 8) * (L - Wd); ctx.lineTo(xx, (i % 2 ? 1 : -1) * Wd * 0.3); } ctx.strokeStyle = 'rgba(255,210,225,.6)'; ctx.lineWidth = 0.7; ctx.stroke(); }
        ctx.restore();
      });
      // nucleus: double membrane with pores, holding the neural network (Myo's mind)
      const nx = cx + R * 0.03, ny = cy - R * 0.02, NR = R * 0.37;
      const ng = ctx.createRadialGradient(nx - NR * 0.3, ny - NR * 0.3, NR * 0.1, nx, ny, NR); ng.addColorStop(0, rgb(0.34)); ng.addColorStop(1, rgb(0.18));
      ctx.beginPath(); ctx.arc(nx, ny, NR, 0, Math.PI * 2); ctx.fillStyle = ng; ctx.fill();
      ctx.lineWidth = small ? 0.8 : 1.3; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(nx, ny, NR * 0.93, 0, Math.PI * 2); ctx.strokeStyle = rgb(0.55); ctx.lineWidth = 0.7; ctx.stroke();
      for (let i = 0; i < G.pores; i++) { const a = (i / G.pores) * Math.PI * 2 + t * 0.05; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(nx + Math.cos(a) * NR * 0.965, ny + Math.sin(a) * NR * 0.965, small ? 0.6 : 1.2, 0, Math.PI * 2); ctx.fill(); }
      const rot = t * (st === 'thinking' ? 0.5 : 0.12), cr = Math.cos(rot), sr = Math.sin(rot);
      const pts = G.nodes.map(([x, y]) => [nx + (x * cr - y * sr) * R * 1.05, ny + (x * sr + y * cr) * R * 1.05]);
      if (!small) { ctx.lineWidth = 0.8; G.edges.forEach(([i, j]) => { ctx.strokeStyle = rgb(0.4); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }); }
      const rate = { idle: 2, listening: 6, thinking: 30, speaking: 12 }[st] * (small ? 0.4 : 1);
      if (!reduce && G.edges.length) { let n = rate * dt; while (n > 0) { if (Math.random() < n) pulses.push({ e: (Math.random() * G.edges.length) | 0, u: 0, v: 0.8 + Math.random() * 1.6 }); n -= 1; } }
      if (!reduce && seen !== A.bursts && G.edges.length) { seen = A.bursts; for (let i = 0; i < (small ? 3 : 9); i++) pulses.push({ e: (Math.random() * G.edges.length) | 0, u: Math.random() * 0.3, v: 1.4 + Math.random() * 1.4 }); }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.u += p.v * dt * (st === 'thinking' ? 1.8 : 1); if (p.u >= 1) { pulses.splice(i, 1); continue; }
        const [a, b] = G.edges[p.e], x = pts[a][0] + (pts[b][0] - pts[a][0]) * p.u, y = pts[a][1] + (pts[b][1] - pts[a][1]) * p.u, r = small ? 1.4 : 3;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); gg.addColorStop(0, 'rgba(255,255,255,.95)'); gg.addColorStop(0.4, rgb(0.6)); gg.addColorStop(1, rgb(0)); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
      }
      pts.forEach(([x, y]) => { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x, y, small ? 0.7 : 1.5, 0, Math.PI * 2); ctx.fill(); });
      // nucleolus: the glowing core that pulses with thought and speech
      const pulse = 1 + (st === 'thinking' ? 0.18 * Math.sin(t * 7) : 0.06 * Math.sin(t * 2)) + level * 0.25, cR = NR * 0.3 * pulse;
      const cg = ctx.createRadialGradient(nx, ny, 0, nx, ny, cR * 1.8); cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(0.35, rgb(0.8)); cg.addColorStop(1, rgb(0));
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(nx, ny, cR * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // membrane: lipid bilayer and surface proteins
      memb(R); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = small ? 1 : 1.6; ctx.stroke();
      memb(R * 0.955); ctx.strokeStyle = rgb(0.6); ctx.lineWidth = small ? 0.6 : 0.9; ctx.stroke();
      if (!small) for (let i = 0; i < 36; i++) { const th = (i / 36) * Math.PI * 2 + t * 0.03, m = memR(th); ctx.fillStyle = i % 3 ? rgb(0.8) : 'rgba(255,170,200,.85)'; ctx.beginPath(); ctx.arc(cx + Math.cos(th) * R * m, cy + Math.sin(th) * R * m, i % 3 ? 1.6 : 2.4, 0, Math.PI * 2); ctx.fill(); }
      // specular highlight
      ctx.beginPath(); ctx.ellipse(cx - R * 0.42, cy - R * 0.5, R * 0.22, R * 0.1, -0.6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      if (!small && st === 'speaking') { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, x = cx - R + u * 2 * R, y = cy + R * 1.32 + Math.sin(u * 22 + t * 18) * level * R * 0.1 * Math.sin(u * Math.PI); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      if (reduce) { cancelAnimationFrame(raf); raf = 0; }
    }
    raf = requestAnimationFrame(frame);
    const unsub = A.on(() => { if (!raf && alive) raf = requestAnimationFrame(frame); });
    return () => { alive = false; cancelAnimationFrame(raf); unsub(); };
  };

  /* ── voice: tts (Myo speaks) and dictation (speak to Myo) ────────── */
  const plain = (t) => String(t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/^\s*[-•]\s+/gm, '').replace(/✓/g, '').replace(/\n{2,}/g, '\n').trim();
  A.speak = async (text) => {
    const tts = OS.caps && OS.caps.tts; if (!tts || !A.voice) return;
    let s = plain(text); if (s.length > 1900) { const cut = s.lastIndexOf('.', 1900); s = s.slice(0, cut > 400 ? cut + 1 : 1900); }
    try { A.set('speaking'); await tts.speak(s); }
    catch (e) { if (e && e.code === 'not_granted') { OS.caps.tts = null; A.voice = false; OS.toast('Voice is off for this page.'); } }
    finally { if (A.state === 'speaking') A.set('idle'); }
  };
  A.stopSpeaking = () => { const tts = OS.caps && OS.caps.tts; if (tts) try { tts.stop(); } catch {} };
  A.toggleVoice = () => { A.voice = !A.voice; try { localStorage.setItem('myo-voice', A.voice ? '1' : '0'); } catch {} if (!A.voice) A.stopSpeaking(); };

  // hands-free: Myo sends when you pause, answers (aloud if Voice is on), then listens again
  try { A.handsFree = localStorage.getItem('myo-handsfree') === '1'; } catch { A.handsFree = false; }
  let dict = null, dBase = '', listening = false, pauseT = 0, sending = false;
  const PAUSE_MS = 1800;
  const bump = () => { clearTimeout(pauseT); if (A.handsFree && listening) pauseT = setTimeout(() => { if (listening && dBase.trim()) stopAndSend(); }, PAUSE_MS); };
  A.wireDictation = (d) => {
    dict = d;
    d.onPartial(({ text }) => { const ta = document.getElementById('chat-in'); if (ta) ta.value = (dBase + ' ' + text).trim(); bump(); });
    d.onFinal(({ text }) => {
      if (OS.sos && OS.sos.heard(text, 'coach')) return;   // a call for help opens Voice SOS instead
      dBase = (dBase + ' ' + text).trim(); const ta = document.getElementById('chat-in'); if (ta) ta.value = dBase; bump();
    });
    d.onState(({ state }) => {
      listening = state === 'listening';
      if (!listening) clearTimeout(pauseT);
      if (listening) A.set('listening'); else if (A.state === 'listening') A.set('idle');
      document.querySelectorAll('[data-act="myo-mic"]').forEach((b) => { b.classList.toggle('on', listening); b.setAttribute('aria-pressed', listening); b.lastChild.textContent = listening ? ' Stop and send' : ' Talk to Myo'; });
    });
  };
  function startListen() {
    if (!dict || listening) return;
    A.stopSpeaking(); const ta = document.getElementById('chat-in'); dBase = ta ? ta.value.trim() : '';
    dict.start().catch((e) => {
      if (e && e.code === 'not_granted') { OS.caps.dictation = null; A.handsFree = false; if (OS.voice) OS.voice.micDenied = true; OS.toast('Microphone access was declined. You can still type.'); OS.render(); }
    });
  }
  function stopAndSend() {
    if (!dict || sending) return; sending = true; clearTimeout(pauseT);
    dict.stop().then(() => { const ta = document.getElementById('chat-in'); const v = ta ? ta.value.trim() : dBase; if (ta) ta.value = ''; dBase = ''; if (v && OS.coachSend) OS.coachSend(v); }).catch(() => {}).then(() => { sending = false; });
  }
  // after an answer: listen again, if hands-free is on and you're still on Coach (browser voice can restart on its own;
  // Claude's dictation needs a click, so there it waits for the button)
  A.resumeHandsFree = () => {
    if (!A.handsFree || !dict || listening || document.hidden || OS.current !== 'coach') return;
    if (!dict.browser) return;
    setTimeout(() => { if (A.handsFree && !listening && OS.current === 'coach') startListen(); }, 1300);
  };
  // must start straight from the click: nothing awaited before d.start()
  OS.act('myo-mic', () => { if (!dict) return; if (!listening) startListen(); else stopAndSend(); });
  OS.act('myo-hands', (el) => {
    A.handsFree = !A.handsFree; try { localStorage.setItem('myo-handsfree', A.handsFree ? '1' : '0'); } catch { /* */ }
    el.setAttribute('aria-pressed', A.handsFree); el.classList.toggle('on', A.handsFree);
    OS.toast(A.handsFree ? 'Hands-free on: talk, pause, and Myo answers.' : 'Hands-free off');
    if (A.handsFree && !listening) startListen();
  });
  OS.act('myo-voice', (el) => { A.toggleVoice(); el.setAttribute('aria-pressed', A.voice); el.classList.toggle('on', A.voice); el.lastChild.textContent = A.voice ? ' Voice on' : ' Voice off'; });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-1.197b6cf971.js.map
