/* ═══ MYO — JOURNAL: your own words, linked to the rest of Myo ═══
   Entries · free text with a date and time. The first line is the entry's title. #tags group entries; [[links]]
             point at another entry (by its title), a Myo page, a medicine, an exercise or a lab test, and open it.
             Each entry shows what else Myo recorded that day and which entries link to it.
   Find    · live search, tag filter, pinned entries first.
   The Health graph (js/graph.js) draws entries, tags and links together with everything else by day.
   Entries are saved with the rest of the record: on this device, and in the member's account when signed in. They
   are part of "Download my data". Myo never reads them for a diagnosis and they don't change any score. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate, uid } = OS;
  const J = { tag: '', edit: null, draft: null, q: '', open: null };
  const MAX = 4000;
  const TAG_RE = /(^|[\s(])#([\p{L}\p{N}_-]{1,40})/gu;
  const LINK_RE = /\[\[([^\]\n]{1,80})\]\]/g;
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const nowHM = () => { const n = new Date(); return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); };

  // sample member only: a fortnight of entries that link to the sample's own data
  const SAMPLE = [
    [-12, '07:40', 'Iron question for the doctor\nFerritin is fine but I feel flat on leg days. Asking whether to recheck [[Ferritin]] and [[Vitamin D]] with the next blood draw. #labs #energy'],
    [-9, '21:15', 'Late coffee again\nHad an espresso at 3 pm and lay awake until midnight. No caffeine after noon this week. #sleep #caffeine'],
    [-7, '18:30', 'Strong pressing day\nHit every set of 8 on [[Machine Shoulder Press]]. Slept well the night before, so [[Sleep]] matters more than I thought. #training #energy'],
    [-4, '08:05', 'Morning light streak\nFour days of 10 minutes outside before work. Falling asleep faster. #sleep #habits'],
    [-2, '19:50', 'Recovery after the long ride\nIce bath 6 min, then mobility. Legs fresh the next morning. See [[Recovery]]. #recovery #training'],
    [-1, '12:10', 'Blood draw booked\nFollow-up to [[Iron question for the doctor]]: added ferritin, vitamin D and ApoB to the order. #labs']
  ];
  function ensure(s) {
    if (!s.journal || !Array.isArray(s.journal.entries)) {
      s.journal = { entries: [] };
      if (s.sample) s.journal.entries = SAMPLE.map(([o, t, text]) => ({ id: uid(), d: dayKey(addDays(new Date(), o)), t, text, sample: true }));
    }
    return s.journal;
  }
  const titleOf = (e) => (String(e.text || '').split('\n').find((l) => l.trim()) || '').trim().slice(0, 80) || 'Untitled';
  const bodyOf = (e) => { const L = String(e.text || '').split('\n'), i = L.findIndex((l) => l.trim()); return L.slice(i + 1).join('\n').trim(); };
  const tagsOf = (text) => [...new Set([...String(text || '').matchAll(TAG_RE)].map((m) => m[2].toLowerCase()))];
  const linksOf = (text) => [...new Set([...String(text || '').matchAll(LINK_RE)].map((m) => m[1].trim()).filter(Boolean))];
  const norm = (x) => String(x || '').trim().toLowerCase();

  // what a [[link]] points at: an entry, a page, a medicine, an exercise or a lab test (in that order)
  function targets(s) {
    const T = [];
    ensure(s).entries.forEach((e) => T.push({ kind: 'entry', name: titleOf(e), id: e.id }));
    Object.entries(OS.views || {}).forEach(([k, v]) => { if (v && v.title && (!OS.canSee || OS.canSee(k))) T.push({ kind: 'page', name: v.title, route: k }); });
    const meds = (s.record && s.record.hist && s.record.hist.meds) || [];
    meds.forEach((m) => m && m.name && T.push({ kind: 'med', name: m.name, route: 'meds' }));
    const ex = new Set([...Object.keys((s.training && s.training.hist) || {}), ...(((s.training && s.training.session && s.training.session.exercises) || []).map((e) => e.name))]);
    ex.forEach((n) => T.push({ kind: 'exercise', name: n, route: 'training' }));
    (s.markers || []).forEach((m) => T.push({ kind: 'marker', name: m.name, alias: m.aliases || [], route: 'biology', id: m.id }));
    if (OS.record && OS.record.X) Object.entries(OS.record.X).forEach(([id, x]) => { if (x && x[0] && !(s.markers || []).some((m) => m.id === id)) T.push({ kind: 'marker', name: x[0], alias: [], route: 'record', id }); });
    return T;
  }
  function resolve(s, name, T) {
    const n = norm(name), L = T || targets(s);
    return L.find((t) => t.kind === 'entry' && norm(t.name) === n) || L.find((t) => t.kind !== 'entry' && norm(t.name) === n)
      || L.find((t) => t.kind === 'marker' && t.alias.some((a) => norm(a) === n)) || L.find((t) => t.kind === 'marker' && norm(t.name).startsWith(n + ' ')) || null;
  }
  const KIND = { entry: 'Entry', page: 'Page', med: 'Medicine', exercise: 'Exercise', marker: 'Lab test' };

  // entry text as HTML: paragraphs, #tags as filter buttons, [[links]] as links
  function textHTML(s, raw, T) {
    return String(raw || '').split(/\n{2,}/).map((p) => {
      let h = esc(p).replace(/\n/g, '<br>');
      h = h.replace(TAG_RE, (m, pre, tag) => `${pre}<button class="jr-tag" data-act="jr-tag" data-tag="${esc(tag.toLowerCase())}">#${esc(tag)}</button>`);
      h = h.replace(LINK_RE, (m, name) => {
        const t = resolve(s, name.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), T);
        if (!t) return `<span class="jr-link none" title="Nothing in Myo has this name yet">${name}</span>`;
        return t.kind === 'entry' ? `<button class="jr-link" data-act="jr-open" data-id="${esc(t.id)}" title="Journal entry">${name}</button>` : `<a class="jr-link" href="#${esc(t.route)}" title="${KIND[t.kind]}">${name}</a>`;
      });
      return `<p>${h}</p>`;
    }).join('');
  }

  // what else Myo recorded on each day (from the log book), for "Same day in Myo"
  function dayIndex(s) {
    const M = {};
    if (OS.logbook) OS.logbook.entries(s).forEach((e) => { if (e.go === 'journal') return; (M[e.day] = M[e.day] || []).push(e); });
    return M;
  }

  function entryHTML(s, e, T, days, back) {
    const same = (days[e.d] || []).slice(0, 3), more = (days[e.d] || []).length - same.length;
    const bl = back[e.id] || [];
    const body = bodyOf(e);
    return `<article class="jr-e ${e.pin ? 'pin' : ''}" id="jr-${esc(e.id)}" data-q="${esc(norm(e.text))}">
      <header class="jr-eh"><div><h3>${esc(titleOf(e))}</h3><span class="muted small">${fmtY(e.d)}${e.t ? ' · ' + esc(e.t) : ''}${e.sample ? ' · sample' : ''}${e.edited ? ' · edited' : ''}</span></div>
        <div class="jr-acts"><button class="link small" data-act="jr-pin" data-id="${esc(e.id)}" aria-pressed="${!!e.pin}">${e.pin ? 'Unpin' : 'Pin'}</button><button class="link small" data-act="jr-edit" data-id="${esc(e.id)}">Edit</button><button class="link small muted" data-act="jr-del" data-id="${esc(e.id)}">Delete</button></div></header>
      ${body ? `<div class="jr-body">${textHTML(s, body, T)}</div>` : ''}
      ${same.length || bl.length ? `<footer class="jr-foot">
        ${same.length ? `<p class="small"><span class="muted">Same day in Myo:</span> ${same.map((x) => `<a href="#${esc(x.go || 'logbook')}">${esc(x.title)}</a>`).join(' · ')}${more > 0 ? ` · <a href="#logbook">${more} more</a>` : ''}</p>` : ''}
        ${bl.length ? `<p class="small"><span class="muted">Linked from:</span> ${bl.map((b) => `<button class="jr-link" data-act="jr-open" data-id="${esc(b.id)}">${esc(titleOf(b))}</button>`).join(' · ')}</p>` : ''}
      </footer>` : ''}
    </article>`;
  }

  function formHTML(s, T) {
    const J0 = ensure(s), e = J.edit ? J0.entries.find((x) => x.id === J.edit) : null;
    const text = J.draft != null ? J.draft : e ? e.text : '';
    const groups = [['page', 'Myo pages'], ['entry', 'Journal entries'], ['med', 'Medicines'], ['exercise', 'Exercises'], ['marker', 'Lab tests']];
    const opts = groups.map(([k, l]) => { const xs = T.filter((t) => t.kind === k).map((t) => t.name).filter((n, i, a) => a.indexOf(n) === i).sort((a, b) => a.localeCompare(b)); return xs.length ? `<optgroup label="${l}">${xs.slice(0, 200).map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>` : ''; }).join('');
    return `<section class="card jr-new"><div class="card-h"><h2>${e ? 'Edit entry' : 'New entry'}</h2><span class="muted small">First line is the title</span></div>
      <form class="jr-form" data-submit="jr-save">
        <label class="sr" for="jr-text">Entry</label>
        <textarea id="jr-text" name="text" rows="5" maxlength="${MAX}" placeholder="What happened, how you feel, what you tried.&#10;Use #tags to group entries and [[links]] to open a page, medicine, exercise, lab test or another entry.">${esc(text)}</textarea>
        <div class="jr-row">
          <label>Date<input name="d" type="date" value="${esc(e ? e.d : dayKey())}" max="${dayKey()}"></label>
          <label>Time<input name="t" type="time" value="${esc(e ? e.t || '' : nowHM())}"></label>
          <label class="jr-ins">Insert a link<select data-change="jr-ins"><option value="">Choose…</option>${opts}</select></label>
          <span class="jr-sp"></span>
          ${e ? '<button class="btn ghost" type="button" data-act="jr-cancel">Cancel</button>' : ''}
          <button class="btn" type="submit">${icon('check', 14)} ${e ? 'Save changes' : 'Save entry'}</button>
        </div>
      </form></section>`;
  }

  OS.register('journal', {
    title: 'Journal', icon: 'journal',
    render(s) {
      const J0 = ensure(s), all = J0.entries.slice(), T = targets(s), days = dayIndex(s);
      const tagCount = {}; all.forEach((e) => tagsOf(e.text).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
      const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      if (J.tag && !tagCount[J.tag]) J.tag = '';
      // backlinks: entries whose [[links]] resolve to another entry
      const back = {}; all.forEach((e) => linksOf(e.text).forEach((n) => { const t = resolve(s, n, T); if (t && t.kind === 'entry' && t.id !== e.id) (back[t.id] = back[t.id] || []).push(e); }));
      const shown = all.filter((e) => !J.tag || tagsOf(e.text).includes(J.tag)).sort((a, b) => (b.d + (b.t || '')).localeCompare(a.d + (a.t || '')));
      const pinned = shown.filter((e) => e.pin), rest = shown.filter((e) => !e.pin);
      const byDay = []; rest.forEach((e) => { const g = byDay[byDay.length - 1]; if (g && g.d === e.d) g.xs.push(e); else byDay.push({ d: e.d, xs: [e] }); });
      const linkN = all.reduce((a, e) => a + linksOf(e.text).length, 0);
      return `${OS.ui.head('Notes in your own words', 'Journal', `${all.length} entr${all.length === 1 ? 'y' : 'ies'} · ${tags.length} tag${tags.length === 1 ? '' : 's'} · ${linkN} link${linkN === 1 ? '' : 's'}`, `<a class="btn ghost" href="#graph">${icon('graph', 16)} Health graph</a>`)}
      ${OS.ui.sampleBanner ? OS.ui.sampleBanner(s) : ''}
      <div class="grid g-2-1">
        <div class="stack">
          ${formHTML(s, T)}
          ${all.length ? `<div class="jr-find">
            <label class="sr" for="jr-q">Search the journal</label><input id="jr-q" type="search" placeholder="Search entries" value="${esc(J.q)}" autocomplete="off">
            <div class="jr-tags" role="group" aria-label="Filter by tag"><button class="tr-chip" data-act="jr-tag" data-tag="" aria-pressed="${!J.tag}">All</button>${tags.slice(0, 14).map(([t, n]) => `<button class="tr-chip" data-act="jr-tag" data-tag="${esc(t)}" aria-pressed="${J.tag === t}">#${esc(t)} <span class="muted">${n}</span></button>`).join('')}</div>
          </div>` : ''}
          <p class="muted small" id="jr-none" hidden>No entries match.</p>
          ${pinned.length ? `<section class="jr-day"><h2 class="jr-dh">Pinned</h2>${pinned.map((e) => entryHTML(s, e, T, days, back)).join('')}</section>` : ''}
          ${byDay.map((g) => `<section class="jr-day"><h2 class="jr-dh">${g.d === dayKey() ? 'Today' : g.d === dayKey(addDays(new Date(), -1)) ? 'Yesterday' : fmtY(g.d)}</h2>${g.xs.map((e) => entryHTML(s, e, T, days, back)).join('')}</section>`).join('')}
          ${!all.length ? '<section class="card"><h2>Your first entry</h2><p class="small">Write how training felt, a symptom you noticed, a question for your doctor, or what you changed. Tag it (#sleep, #knee) and link it to the page it\'s about ([[Sleep]]). The Health graph then shows how your notes connect to everything else.</p></section>' : ''}
        </div>
        <div class="stack">
          <section class="card"><div class="card-h"><h2>How links work</h2></div>
            <ul class="jr-how small">
              <li><b>#tag</b> groups entries. Tap a tag to see only those entries.</li>
              <li><b>[[Name]]</b> links to another entry by its first line, or to a Myo page, medicine, exercise or lab test by its name: [[Sleep]], [[Ferritin]], [[Machine Shoulder Press]].</li>
              <li>A link shown with a dashed line doesn't match anything yet. It starts working once something with that name exists.</li>
              <li>Each entry lists what else Myo recorded that day, and the entries that link to it.</li>
            </ul></section>
          ${tags.length ? `<section class="card"><div class="card-h"><h2>Tags</h2><span class="muted small">${tags.length}</span></div><div class="jr-tags">${tags.map(([t, n]) => `<button class="tr-chip" data-act="jr-tag" data-tag="${esc(t)}" aria-pressed="${J.tag === t}">#${esc(t)} <span class="muted">${n}</span></button>`).join('')}</div></section>` : ''}
          <p class="fine">Your journal is saved with the rest of your record: on this device, and in your account if you're signed in. It is part of Download my data. Myo never reads it for a diagnosis, and it doesn't change any score.</p>
        </div>
      </div>`;
    },
    mount(root) {
      const ta = root.querySelector('#jr-text'); if (ta) ta.addEventListener('input', () => { J.draft = ta.value; });
      const q = root.querySelector('#jr-q');
      const apply = () => {
        const v = norm(J.q); let n = 0;
        root.querySelectorAll('.jr-e').forEach((el) => { const hit = !v || el.dataset.q.includes(v); el.hidden = !hit; if (hit) n++; });
        root.querySelectorAll('.jr-day').forEach((g) => { g.hidden = ![...g.querySelectorAll('.jr-e')].some((el) => !el.hidden); });
        const none = root.querySelector('#jr-none'); if (none) none.hidden = n > 0 || !root.querySelector('.jr-e');
      };
      if (q) { q.addEventListener('input', () => { J.q = q.value; apply(); }); apply(); }
      if (J.open) { const el = root.querySelector('#jr-' + CSS.escape(J.open)); J.open = null; if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); } }
    }
  });

  OS.act('jr-save', (f) => {
    const text = String(f.elements.text.value || '').replace(/\r\n/g, '\n').trim().slice(0, MAX);
    if (!text) { OS.toast('Write something first.'); return; }
    let d = String(f.elements.d.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > dayKey()) d = dayKey();
    const t = /^\d{2}:\d{2}$/.test(f.elements.t.value) ? f.elements.t.value : nowHM();
    const editing = J.edit;
    OS.update((s) => {
      const J0 = ensure(s);
      if (editing) { const e = J0.entries.find((x) => x.id === editing); if (e) { e.text = text; e.d = d; e.t = t; e.edited = new Date().toISOString(); delete e.sample; } }
      else J0.entries.push({ id: uid(), d, t, text });
    });
    J.edit = null; J.draft = null;
    const unknown = linksOf(text).filter((n) => !resolve(OS.state, n));
    OS.toast(editing ? 'Entry updated.' : unknown.length ? `Saved. ${unknown.length} link${unknown.length > 1 ? 's' : ''} don't match anything yet: ${unknown.slice(0, 2).join(', ')}.` : 'Saved to your journal.');
  });
  OS.act('jr-edit', (el) => { J.edit = el.dataset.id; J.draft = null; OS.render(); const ta = document.getElementById('jr-text'); if (ta) { ta.focus(); ta.scrollIntoView({ block: 'center' }); } });
  OS.act('jr-cancel', () => { J.edit = null; J.draft = null; OS.render(); });
  OS.act('jr-del', (el) => {
    const e = ensure(OS.state).entries.find((x) => x.id === el.dataset.id); if (!e) return;
    if (!window.confirm(`Delete "${titleOf(e)}"? This can't be undone.`)) return;
    if (J.edit === e.id) { J.edit = null; J.draft = null; }
    OS.update((s) => { const J0 = ensure(s); J0.entries = J0.entries.filter((x) => x.id !== e.id); });
    OS.toast('Entry deleted.');
  });
  OS.act('jr-pin', (el) => OS.update((s) => { const e = ensure(s).entries.find((x) => x.id === el.dataset.id); if (e) e.pin = !e.pin; }));
  OS.act('jr-tag', (el) => { J.tag = J.tag === el.dataset.tag ? '' : el.dataset.tag; if (OS.current !== 'journal') { OS.go('journal'); return; } OS.render(); });
  OS.act('jr-open', (el) => { J.open = el.dataset.id; J.tag = ''; J.q = ''; if (OS.current !== 'journal') OS.go('journal'); else OS.render(); });
  OS.change('jr-ins', (el) => {
    const v = el.value; el.value = ''; if (!v) return;
    const ta = document.getElementById('jr-text'); if (!ta) return;
    const a = ta.selectionStart ?? ta.value.length, b = ta.selectionEnd ?? a, ins = `[[${v}]]`;
    ta.value = ta.value.slice(0, a) + ins + ta.value.slice(b); J.draft = ta.value;
    ta.focus(); ta.selectionStart = ta.selectionEnd = a + ins.length;
  });

  OS.journal = {
    ensure, titleOf, tagsOf, linksOf, resolve, targets,
    status(s) { const n = ensure(s).entries.length, last = ensure(s).entries.map((e) => e.d).sort().pop(); return n ? [`${n} entr${n === 1 ? 'y' : 'ies'} · last ${last === dayKey() ? 'today' : fmtY(last)}`, 'good'] : null; }
  };
})();
