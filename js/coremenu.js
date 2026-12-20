/* ═══ MYOKINETICS OS v4 — CORE MENUS: one master drop-down per core module (Body, Training, Myo, Life, More) ═══
   The bar sits in the body column on Today, above the figure, and stays in view with it (js/health.js moduleWings).
   Each master drop-down is master-detail: every page in that core module on the left, and the one you point at (or
   move to with the keyboard) on the right, with Open, its tabs and its sections (built by js/modmenu.js, so the two
   menus always match). Phones get a bottom sheet that drills in: the list, then a page's detail with a Back button.
   Keyboard: in the bar, Left/Right move and switch menus, Down/Enter/Space open. In the list, Up/Down/Home/End and
   letters choose (the detail follows), Enter opens the page, Right goes into its tabs and sections, Left switches to
   the previous core module. In the detail, Left or Escape comes back to the list. Escape or Tab closes. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const PHONE = '(max-width: 560px)';
  const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const chev = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 3l3 3-3 3"/></svg>';
  let pop = null, scrim = null, trig = null, sel = null, hoverT = 0, raf = 0;

  const groups = () => (OS.navGroups ? OS.navGroups() : []).filter((g) => ['body', 'training', 'myo', 'life', 'more'].includes(g.k));
  const bar = () => document.querySelector('.cc-stage .cx-bar');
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
        <div class="cx-list" role="menu" aria-labelledby="cx-h">${items}
          <button type="button" class="cx-only" role="menuitem" tabindex="-1" data-only="${g.k}">Show only ${esc(g.label)} squares</button></div>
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
    if (MM().close) MM().close(false);
    if (trig && trig !== t) trig.setAttribute('aria-expanded', 'false');
    trig = t; t.setAttribute('aria-expanded', 'true');
    t.parentElement.querySelectorAll('.cx-t').forEach((x) => x.setAttribute('tabindex', x === t ? '0' : '-1'));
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

  // under the bar, centred on it, as wide as fits; above it only when there's more room there
  function place() {
    if (!pop || pop.hidden || !trig) return;
    if (pop.classList.contains('is-sheet')) { pop.style.cssText = ''; return; }
    const b = (bar() || trig).getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 8, gap = 8;
    if (!trig.isConnected || b.bottom < 0 || b.top > vh) { close(false); return; }
    const w = Math.min(720, vw - 2 * m);
    const below = vh - b.bottom - gap - m, above = b.top - gap - m, up = below < 320 && above > below;
    const h = Math.max(260, Math.min(620, up ? above : below));
    const left = Math.max(m, Math.min(vw - m - w, b.left + b.width / 2 - w / 2));
    pop.style.width = `${w}px`; pop.style.height = `${h}px`; pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(up ? b.top - gap - h : b.bottom + gap)}px`;
    pop.dataset.side = up ? 'up' : 'down';
  }
  const replace = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };

  function go(n) { close(false); OS.go(n); }
  function onClick(e) {
    if (e.target.closest('[data-back]')) { pop.querySelector('.cx-cols').classList.remove('is-detail'); const it = list().find((b) => b.dataset.r === sel); if (it) it.focus(); return; }
    const only = e.target.closest('[data-only]');
    if (only) { const chip = document.querySelector(`.cc-stage .hub-chips [data-v="${only.dataset.only}"]`); close(true); if (chip) chip.click(); return; }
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

  // the bar: click toggles; Left/Right move along it (and switch the open menu); Down/Enter/Space open, Up opens at the end
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.cc-stage .cx-t');
    if (t) { e.preventDefault(); if (trig === t && pop && !pop.hidden) close(true); else open(t, 'first'); return; }
    if (pop && !pop.hidden && !pop.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', (e) => {
    const t = e.target.closest && e.target.closest('.cc-stage .cx-t'); if (!t) return;
    const ts = [...t.parentElement.querySelectorAll('.cx-t')], i = ts.indexOf(t);
    const to = (j) => { const n = ts[(j + ts.length) % ts.length]; ts.forEach((x) => x.setAttribute('tabindex', x === n ? '0' : '-1')); n.focus(); if (pop && !pop.hidden) open(n, null); };
    if (e.key === 'ArrowRight') { e.preventDefault(); to(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); to(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); to(0); }
    else if (e.key === 'End') { e.preventDefault(); to(ts.length - 1); }
    else if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(t, 'first'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); open(t, 'last'); }
    else if (e.key === 'Escape') { close(true); }
  });
  OS.on('route', () => close(false));
  const scroller = document.getElementById('main');
  if (scroller) scroller.addEventListener('scroll', replace, { passive: true });
  window.addEventListener('resize', () => { if (pop && !pop.hidden) { if (pop.classList.contains('is-sheet') !== mq(PHONE)) close(false); else replace(); } });
})();
