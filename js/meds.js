/* ═══ MYO — MEDICINES: a log of what you take, as prescribed. Tracking only. ═══
   The list is the Health record's medicines (s.record.hist.meds), so the medical ID, the visit sheet and the
   device-only privacy switch all stay in step. Each medicine adds how often it's taken, a start date, the prescriber,
   how long a fill lasts and the next refill date; each day keeps the times a dose was ticked.
   Adherence counts finished days only (today is still in progress). Myo records what the prescriber or pharmacist
   set: it never suggests a medicine, a dose, a change, a missed-dose plan or an interaction. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate, addDays, uid, icon } = OS;
  const DAY = 864e5;
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const plus = (d, n) => dayKey(addDays(new Date(d + 'T12:00:00'), n));
  // how often: [id, label, doses a day (null = not a daily count), slot names]
  const SCHED = [['d1', 'Once a day', 1, ['Dose']], ['d2', 'Twice a day', 2, ['Morning', 'Evening']], ['d3', 'Three times a day', 3, ['Morning', 'Midday', 'Evening']], ['w1', 'Once a week', null, ['This week']], ['prn', 'As needed', null, []]];
  const schedOf = (m) => SCHED.find((x) => x[0] === m.sched) || null;
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));

  const list = (s) => (OS.record ? OS.record.R(s).hist.meds : []);
  const active = (s) => list(s).filter((m) => !m.stopped);
  const takenOn = (m, d) => ((m.taken && m.taken[d]) || []).length;
  const trackStart = (m) => [m.added, ...Object.keys(m.taken || {})].filter(Boolean).sort()[0] || dayKey();
  const lastDose = (m) => Object.keys(m.taken || {}).filter((d) => takenOn(m, d)).sort().pop() || null;

  // finished days only, from when tracking began, up to 30 days back
  function adherence(m, days = 30) {
    const S = schedOf(m); if (!S || S[0] === 'prn') return null;
    const today = dayKey(), start = [trackStart(m), m.start].filter(Boolean).sort().pop(), end = m.stopped && m.stopped < today ? m.stopped : plus(today, -1);
    if (!start || end < start) return null;
    const from = [start, plus(today, -days)].sort().pop();
    if (S[0] === 'w1') {
      let n = 0, hit = 0;
      for (let a = from; plus(a, 6) <= end; a = plus(a, 7)) { n++; for (let i = 0; i < 7; i++) if (takenOn(m, plus(a, i))) { hit++; break; } }
      return n ? { pct: Math.round((hit / n) * 100), n, unit: 'weeks' } : null;
    }
    let need = 0, got = 0;
    for (let d = from; d <= end; d = plus(d, 1)) { need += S[2]; got += Math.min(S[2], takenOn(m, d)); }
    return need ? { pct: Math.round((got / need) * 100), n: Math.round(need / S[2]), unit: 'days' } : null;
  }
  function refillOf(m) {
    if (!m.refill) return null;
    const days = Math.round((t(m.refill) - t(dayKey())) / DAY);
    return { days, st: days < 0 ? 'bad' : days <= 7 ? 'warn' : 'muted', label: days < 0 ? `Refill date passed (${fmtY(m.refill)})` : days === 0 ? 'Refill today' : `Refill in ${days} day${days > 1 ? 's' : ''} · ${fmtY(m.refill)}` };
  }
  // the last 14 days, one dot each: full, part, missed, a dose (as needed or weekly), or before tracking began
  function strip(m) {
    const S = schedOf(m), today = dayKey(), start = trackStart(m), out = [];
    for (let i = 13; i >= 0; i--) {
      const d = plus(today, -i), n = takenOn(m, d), off = d < start || (m.stopped && d > m.stopped);
      let c = 'off', what = 'not tracked';
      if (!off && S) {
        if (S[2]) { c = n >= S[2] ? 'full' : n ? 'part' : d === today ? 'open' : 'miss'; what = `${Math.min(n, S[2])} of ${S[2]}`; }
        else { c = n ? 'full' : 'none'; what = n ? `${n} dose${n > 1 ? 's' : ''}` : 'none'; }
      }
      out.push(`<i class="md-d md-${c}" title="${esc(fmtDate(d))}: ${esc(what)}"></i>`);
    }
    return `<span class="md-strip" role="img" aria-label="Last 14 days">${out.join('')}</span>`;
  }
  const line = (m) => [m.dose, (schedOf(m) || [, 'how often not set'])[1].toLowerCase(), m.why && `for ${m.why}`].filter(Boolean).join(' · ');

  function todayCard(s) {
    const today = dayKey(), A = active(s), sch = A.filter((m) => schedOf(m)), unset = A.filter((m) => !schedOf(m));
    const rows = sch.map((m) => {
      const S = schedOf(m), n = takenOn(m, today), times = (m.taken && m.taken[today]) || [];
      let ctl;
      if (S[0] === 'prn') ctl = `<button class="btn ghost sm" data-act="md-dose" data-id="${esc(m.id)}">+ Took one</button>${n ? `<span class="small muted">${n} today, last ${esc(times[times.length - 1])}</span><button class="btn ghost sm" data-act="md-undo" data-id="${esc(m.id)}">Undo</button>` : ''}`;
      else if (S[0] === 'w1') { const L = lastDose(m); const doneWk = L && t(today) - t(L) < 7 * DAY; ctl = doneWk && L !== today ? `<span class="small">${pill('good', 'Done')} ${esc(fmtDate(L))} · next around ${esc(fmtDate(plus(L, 7)))}</span>` : `<button class="md-slot ${n ? 'on' : ''}" aria-pressed="${!!n}" data-act="${n ? 'md-undo' : 'md-dose'}" data-id="${esc(m.id)}">${icon('check', 14)} ${n ? `Taken ${esc(times[0])}` : 'Took it today'}</button>`; }
      else ctl = S[3].map((lab, i) => `<button class="md-slot ${i < n ? 'on' : ''}" aria-pressed="${i < n}" data-act="${i < n ? 'md-undo' : 'md-dose'}" data-id="${esc(m.id)}" ${i > n ? 'disabled' : ''}>${icon('check', 14)} ${esc(lab)}${i < n && times[i] ? ` · ${esc(times[i])}` : ''}</button>`).join('');
      return `<li class="md-row"><div><b>${esc(m.name)}</b><span class="muted small block">${esc(line(m))}</span></div><div class="md-ctl">${ctl}</div></li>`;
    }).join('');
    const left = sch.filter((m) => schedOf(m)[2]).reduce((a, m) => a + Math.max(0, schedOf(m)[2] - takenOn(m, today)), 0);
    return `<section class="card"><div class="card-h"><h2>Today</h2><span class="muted small">${sch.length ? (left ? `${left} dose${left > 1 ? 's' : ''} to tick` : 'All scheduled doses ticked') : ''}</span></div>
      ${rows ? `<ul class="md-list">${rows}</ul>` : `<p class="small muted">${A.length ? 'Set how often you take each medicine (Edit, below) to tick doses here.' : 'Add the medicines and supplements you take to tick doses and see refills coming.'}</p>`}
      ${unset.length && rows ? `<p class="small muted">${unset.length} more without a schedule: set how often under Edit.</p>` : ''}
      <p class="fine">Missed a dose? Follow the leaflet or ask your pharmacist. Myo doesn’t advise on doses.</p></section>`;
  }
  function form(m) {
    const k = m ? m.id : 'new', f = (n, l, inp) => `<label class="field" for="md-${k}-${n}"><span>${l}</span>${inp}</label>`, v = (x) => esc(x == null ? '' : String(x));
    return `<form class="md-form" data-submit="md-save" ${m ? `data-id="${esc(m.id)}"` : ''}>
      ${f('name', 'Medicine or supplement', `<input id="md-${k}-name" name="name" type="text" maxlength="80" required value="${v(m && m.name)}" autocomplete="off">`)}
      ${f('dose', 'Dose, as on the label', `<input id="md-${k}-dose" name="dose" type="text" maxlength="60" value="${v(m && m.dose)}" placeholder="e.g. 10 mg tablet" autocomplete="off">`)}
      ${f('sched', 'How often, as prescribed', `<select id="md-${k}-sched" name="sched"><option value="">Choose…</option>${SCHED.map(([id, l]) => `<option value="${id}" ${m && m.sched === id ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
      ${f('why', 'What for', `<input id="md-${k}-why" name="why" type="text" maxlength="60" value="${v(m && m.why)}" autocomplete="off">`)}
      ${f('start', 'Started', `<input id="md-${k}-start" name="start" type="date" max="${dayKey()}" value="${v(m && m.start)}">`)}
      ${f('prescriber', 'Prescriber', `<input id="md-${k}-prescriber" name="prescriber" type="text" maxlength="60" value="${v(m && m.prescriber)}" autocomplete="off">`)}
      ${f('supply', 'A fill lasts (days)', `<input id="md-${k}-supply" name="supply" type="number" min="1" max="365" value="${v(m && m.supply)}">`)}
      ${f('refill', 'Next refill', `<input id="md-${k}-refill" name="refill" type="date" value="${v(m && m.refill)}">`)}
      <div class="form-end"><button class="btn sm">${m ? 'Save changes' : 'Add to my list'}</button></div></form>`;
  }

  OS.register('meds', {
    title: 'Medicines', icon: 'meds',
    render(s) {
      if (!OS.record) return '<section class="card"><p>The Health record isn’t in this build.</p></section>';
      const A = active(s), stopped = list(s).filter((m) => m.stopped), local = !!OS.record.R(s).localOnly;
      const refills = A.map((m) => [m, refillOf(m)]).filter(([, r]) => r).sort((a, b) => a[1].days - b[1].days);
      const adh = A.map((m) => [m, adherence(m)]);
      const meds = A.map((m) => { const r = refillOf(m); return `<li class="md-item"><div class="md-item-h"><div><b>${esc(m.name)}</b><span class="muted small block">${esc(line(m))}</span>
          <span class="muted small block">${[m.start && `since ${fmtY(m.start)}`, m.prescriber && `prescribed by ${m.prescriber}`].filter(Boolean).map(esc).join(' · ')}</span></div>
          <div class="md-acts">${r ? pill(r.st, esc(r.label)) : ''}${m.supply ? `<button class="btn ghost sm" data-act="md-refilled" data-id="${esc(m.id)}">Refilled today</button>` : ''}<button class="btn ghost sm" data-act="md-stop" data-id="${esc(m.id)}">Stopped taking it</button></div></div>
        <details class="md-edit"><summary class="small">Edit</summary>${form(m)}<button class="btn ghost sm md-rm" data-act="md-remove" data-id="${esc(m.id)}">Remove from my list</button></details></li>`; }).join('');
      return `${OS.watch ? OS.watch.banner(s, 'meds') : ''}${OS.ui.head('Tracking only · no dosing advice', 'Medicines', 'What you take, as your prescriber or pharmacist set it. Tick each dose, watch refills coming, and keep a list ready for any visit.',
        `<div class="hstat"><span>Taking</span><b class="num">${A.length}</b></div><div class="hstat"><span>Refills ≤ 7 days</span><b class="num">${refills.filter(([, r]) => r.days <= 7).length}</b></div>`)}
      <div class="banner" role="note"><strong>Myo keeps the record; your prescriber makes the calls.</strong> It never suggests starting, stopping or changing a medicine or dose, and it doesn’t check interactions. Ask your pharmacist or prescriber about any of those.</div>
      <div class="grid g-2-1">${todayCard(s)}
        <section class="card"><div class="card-h"><h2>Refills</h2></div>
          ${refills.length ? `<ul class="md-refills">${refills.map(([m, r]) => `<li><span>${esc(m.name)}</span>${pill(r.st, esc(r.label))}</li>`).join('')}</ul>` : '<p class="small muted">Add a next refill date to a medicine to see it here.</p>'}</section></div>
      <section class="card"><div class="card-h"><h2>Doses taken</h2><span class="muted small">Finished days, up to the last 30 · today is still open</span></div>
        ${adh.length ? `<ul class="md-adh">${adh.map(([m, a]) => `<li><span class="md-an"><b>${esc(m.name)}</b><span class="muted small">${esc((schedOf(m) || [, 'how often not set'])[1])}</span></span>${strip(m)}<span class="md-pct">${a ? `${pill(a.pct >= 90 ? 'good' : a.pct >= 70 ? 'muted' : 'warn', `${a.pct}%`)}<span class="muted small"> of ${a.n} ${a.unit}</span>` : `<span class="muted small">${schedOf(m) && schedOf(m)[0] === 'prn' ? 'as needed' : 'from tomorrow'}</span>`}</span></li>`).join('')}</ul>
          <p class="fine">Full dot: every dose ticked · half: some · hollow: none ticked. A low number can mean a dose wasn’t ticked, not that it was missed.</p>` : '<p class="small muted">Nothing tracked yet.</p>'}</section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Your list</h2>${A.length ? `<button class="btn ghost sm" data-act="md-copy">${icon('send', 14)} Copy for a visit</button>` : ''}</div>
          ${meds ? `<ul class="md-items">${meds}</ul>` : '<p class="small muted">No medicines yet.</p>'}
          ${stopped.length ? `<h3 class="ls-sub">Stopped</h3><ul class="rc-items">${stopped.map((m) => `<li><span>${esc(m.name)}${m.dose ? ` · ${esc(m.dose)}` : ''} <span class="muted small">stopped ${esc(fmtY(m.stopped))}</span></span><span><button class="btn ghost sm" data-act="md-restart" data-id="${esc(m.id)}">Taking it again</button></span></li>`).join('')}</ul>` : ''}</section>
        <section class="card"><div class="card-h"><h2>Add a medicine or supplement</h2></div>${form(null)}
          <p class="fine">${local ? 'Your medical history is set to stay on this device, and this list with it.' : 'This list is part of your medical history: it syncs to your private account when you’re signed in. Keep it on this device only from the Health record’s Medical history tab.'} Current medicines appear on your <a href="#emergency">medical ID</a>.</p></section>
      </div>`;
    }
  });

  /* ── actions ── */
  const save = (fn, o) => OS.update((s) => { const r = OS.record.R(s); fn(r, s); OS.record.syncHistory(s); }, o);
  const find = (r, id) => r.hist.meds.find((m) => m.id === id);
  const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const prune = (m) => { const keys = Object.keys(m.taken || {}).sort(); keys.slice(0, Math.max(0, keys.length - 400)).forEach((k) => delete m.taken[k]); };
  OS.act('md-save', (f) => {
    const E = f.elements, val = (n) => (E[n] && E[n].value.trim()) || '', id = f.dataset.id;
    const name = val('name').slice(0, 80); if (!name) { OS.toast('Add the medicine’s name'); return; }
    const sup = parseInt(val('supply'), 10), date = (x) => (/^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');
    const fields = { name, dose: val('dose').slice(0, 60), why: val('why').slice(0, 60), sched: SCHED.some((x) => x[0] === val('sched')) ? val('sched') : '', start: date(val('start')), prescriber: val('prescriber').slice(0, 60), supply: sup >= 1 && sup <= 365 ? sup : '', refill: date(val('refill')) };
    save((r) => {
      const m = id ? find(r, id) : null;
      if (m) { Object.entries(fields).forEach(([k, v]) => { if (v === '') delete m[k]; else m[k] = v; }); if (!m.added) m.added = dayKey(); }
      else { const n = { id: uid(), added: dayKey(), taken: {} }; Object.entries(fields).forEach(([k, v]) => { if (v !== '') n[k] = v; }); r.hist.meds.push(n); }
      r.hist.reviewed = dayKey();
    });
    if (!id) OS.logEvent('care', 'Medicine added', name, { route: 'meds' });
    OS.toast(id ? 'Saved' : `${name} added to your list`);
  });
  OS.act('md-dose', (el) => save((r) => { const m = find(r, el.dataset.id); if (!m) return; m.taken = m.taken || {}; const d = dayKey(); m.taken[d] = (m.taken[d] || []).concat([now()]).slice(0, 24); if (!m.added) m.added = d; prune(m); }, { keepSample: true }));
  OS.act('md-undo', (el) => save((r) => { const m = find(r, el.dataset.id); if (!m || !m.taken) return; const d = dayKey(), L = (m.taken[d] || []).slice(0, -1); if (L.length) m.taken[d] = L; else delete m.taken[d]; }, { keepSample: true }));
  OS.act('md-refilled', (el) => save((r) => { const m = find(r, el.dataset.id); if (m && m.supply) m.refill = plus(dayKey(), m.supply); }));
  OS.act('md-stop', (el) => { let n = ''; save((r) => { const m = find(r, el.dataset.id); if (m) { m.stopped = dayKey(); n = m.name; } }); if (n) { OS.logEvent('care', 'Medicine stopped', n, { route: 'meds' }); OS.toast(`${n} moved to Stopped. It’s off your medical ID.`); } });
  OS.act('md-restart', (el) => save((r) => { const m = find(r, el.dataset.id); if (m) delete m.stopped; }));
  OS.act('md-remove', (el) => save((r) => { r.hist.meds = r.hist.meds.filter((m) => m.id !== el.dataset.id); }));
  OS.act('md-copy', async () => {
    const A = active(OS.state), text = ['My medicines (from Myo):', ...A.map((m) => `- ${m.name}${m.dose ? `, ${m.dose}` : ''}${schedOf(m) ? `, ${schedOf(m)[1].toLowerCase()}` : ''}${m.why ? `, for ${m.why}` : ''}${m.start ? `, since ${fmtY(m.start)}` : ''}${m.prescriber ? `, prescribed by ${m.prescriber}` : ''}`)].join('\n');
    try { await navigator.clipboard.writeText(text); OS.toast('Copied. Paste it into a message or your visit notes.'); } catch { OS.toast('Couldn’t copy here. The list is on the page.'); }
  });

  // refill dates for the calendar in Care. A downloaded calendar file gets the plain wording, without the medicine's name
  const calendar = (s) => active(s).filter((m) => m.refill).map((m) => ({ d: m.refill < dayKey() ? dayKey() : m.refill, title: `Refill: ${m.name}`, pub: 'Medicine refill', cat: 'Medicines' }));
  OS.meds = { adherence, refillOf, calendar, status(s) {
    const A = active(s); if (!A.length) return null;
    const today = dayKey(), left = A.filter((m) => schedOf(m) && schedOf(m)[2]).reduce((a, m) => a + Math.max(0, schedOf(m)[2] - takenOn(m, today)), 0);
    const due = A.map(refillOf).filter((r) => r && r.days <= 7).length;
    return [left ? `${left} dose${left > 1 ? 's' : ''} to tick today` : due ? `${due} refill${due > 1 ? 's' : ''} this week` : `${A.length} medicine${A.length > 1 ? 's' : ''} tracked`, left || due ? 'warn' : 'good'];
  } };
})();
