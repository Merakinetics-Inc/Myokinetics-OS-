/* ═══ MYO — UNLOAD: put everything in your head down, then do only what fits today ═══
   Put it down · write or dictate anything, in any order. Each thought becomes a task in Life manager (js/secretary.js, one
                 shared list), filed under a part of life. A feeling is kept as a note, never turned into a chore. Words
                 that suggest danger bring up help first and are not saved
   Today       · one to three steps, fewer after short sleep, low HRV or high stress, each with the reason it's there.
                 Anything else due today is always mentioned, so a calm screen never hides a deadline
   Come back   · nothing is called late. A step that keeps returning gets one question: keep, shrink or let go. Undo works
                 on the last change
   Made for anyone whose head gets full, people with ADHD included. Not a treatment, and it measures nothing about you.
   Privacy: this device only (localStorage "myo-unload" and Life manager's own store), in "Download my data", removed by
   "Delete my data". Never sent to Myo AI. */
(function () {
  'use strict';
  const { esc, dayKey, uid } = OS, KEY = 'myo-unload', M = OS.secretary, today = () => dayKey();
  const txt = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n), isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5), n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ids = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []);
  function shape(o) {
    o = o && typeof o === 'object' ? o : {}; return { v: 1, day: isDay(o.day) ? o.day : null, pick: ids(o.pick).slice(0, 5), skip: ids(o.skip).slice(-200), n: [1, 2, 3, 4, 5].includes(o.n) ? o.n : null, notes: (Array.isArray(o.notes) ? o.notes : []).filter((x) => x && isDay(x.d) && x.t).slice(-300).map((x) => ({ id: String(x.id || uid()), d: x.d, t: txt(x.t, 400) })), back: +o.back > 0 ? +o.back : 0, less: +o.less > 0 ? Math.min(5, +o.less) : 0 };
  }
  const read = () => { try { return shape(JSON.parse(localStorage.getItem(KEY))); } catch { return shape(); } };
  const write = (u) => { try { localStorage.setItem(KEY, JSON.stringify(u)); return true; } catch { OS.toast('This device is out of room, so that wasn’t saved.'); return false; } };
  const U = { undo: null, help: '', got: '', small: null, old: false };

  /* ── from words to thoughts ── */
  const DO = /^(call|phone|ring|text|e-?mail|message|reply|pay|book|buy|order|return|renew|cancel|clean|tidy|wash|fix|finish|start|send|write|read|make|cook|pick|drop|get|go|find|check|ask|tell|plan|look|sort|print|sign|fill|submit|apply|schedule|cut|move|put|take|water|feed|walk|update|back ?up|charge|remember|don.?t forget)\b/i;
  const MUST = /\b(need to|have to|has to|must|should|got to|gotta|remember to|don.?t forget to)\b/i;
  const FEEL = /\b(i feel|i.?m feeling|feeling|anxious|sad|worried|scared|afraid|overwhelmed|exhausted|lonely|angry|guilty|ashamed|stressed|hopeless|frustrated|burnt? out|i hate|i miss|i wish|can.?t cope|too much)\b/i;
  function split(raw) {
    const out = []; String(raw || '').split(/\r?\n|;/).forEach((l) => {
      l.replace(/^\s*(?:[•*–-]|\d{1,2}[.)])\s+/, '').split(/(?<=[a-z)][.!?])(?<!\b(?:Dr|Mr|Mrs|Ms|St|vs|etc)\.)\s+(?=[A-Z])|\s+(?:and then|oh and)\s+/i).forEach((p) => {
        const c = p.split(/,\s+/); if (c.length >= 3 && c.every((x) => x.trim().split(/\s+/).length <= 7 && !FEEL.test(x))) out.push(...c.map((x) => x.replace(/^and\s+/i, ''))); else out.push(p);
      });
    });
    return out.map((x) => x.replace(/\s+/g, ' ').trim().replace(/[.,]+$/, '')).filter((x) => /[\p{L}\p{N}]/u.test(x)).slice(0, 60);
  }
  const isFeeling = (t) => FEEL.test(t) && !DO.test(t) && !MUST.test(t);
  const danger = (t) => (OS.twinsec && OS.twinsec.urgent ? OS.twinsec.urgent(t) : null);
  const clean = (t) => t.replace(/^(?:i\s+)?(?:really\s+|also\s+)?(?:need to|have to|must|should|got to|gotta|remember to|don.?t forget to)\s+/i, '');

  /* ── how many, and which ── */
  function room(s, u) { const B = M.body(s), n = B.f >= 1 ? 3 : B.f >= 0.8 ? 2 : 1; return { n: u.n || n, auto: n, why: B.why, own: !!u.n }; }
  const did = (x, k) => x.done === k || (!x.done && (x.log || []).includes(k));   // a repeating task moves to its next date once done
  const ready = (x, k) => !x.done && !did(x, k) && !x.wait && (!x.due || gap(k, x.due) <= 7);
  function choose(tasks, u, k, n) {
    const have = u.pick.map((id) => tasks.find((x) => x.id === id)).filter((x) => x && (!x.done || did(x, k))), out = have.slice(), areas = {}; out.forEach((x) => { areas[x.area] = 1; });
    const pool = tasks.filter((x) => ready(x, k) && !u.skip.includes(x.id) && !out.includes(x)), v = (x) => M.score(x, k) + (areas[x.area] ? 0 : 8) + Math.min(6, (x.moved || 0) * 2);
    while (out.length < n && pool.length) { pool.sort((a, b) => v(b) - v(a) || String(a.at).localeCompare(String(b.at))); const x = pool.shift(); out.push(x); areas[x.area] = 1; }
    return out.map((x) => x.id);
  }
  function reason(x, k) {
    if (x.due) { const g = gap(k, x.due); if (g === 0) return 'It’s for today'; if (g === 1) return 'It’s for tomorrow'; if (g > 1) return `It’s for ${new Date(`${x.due}T12:00`).toLocaleDateString(undefined, { weekday: 'long' })}`; return 'Its date has passed, and it still matters'; }
    if (x.imp || x.star) return 'You marked it important'; if (x.est && x.est <= 10) return 'It’s a quick one'; if (x.moved) return 'You’ve carried it for a while'; return 'It’s from a different part of your life';
  }
  // the first look each day: yesterday's unfinished steps go back quietly, and the day starts empty
  function dayOf(s) {
    const u = read(), k = today(); let T = M.read().tasks || [];
    if (u.day !== k) {
      const left = u.day ? u.pick.filter((id) => { const x = T.find((y) => y.id === id); return x && !x.done && !did(x, u.day); }) : [];
      if (left.length) M.edit((d) => { (d.tasks || []).forEach((x) => { if (left.includes(x.id)) x.moved = (x.moved || 0) + 1; }); });
      u.back = u.day ? Math.max(0, gap(u.day, k)) : 0; u.day = k; u.pick = []; u.skip = []; u.less = 0; write(u); T = M.read().tasks || [];
    }
    const R = room(s, u), p = choose(T, u, k, Math.max(0, R.n - u.less)); if (p.join() !== u.pick.join()) { u.pick = p; write(u); }
    const steps = u.pick.map((id) => T.find((x) => x.id === id)).filter(Boolean), rest = T.filter((x) => !x.done && !u.pick.includes(x.id)), due = rest.filter((x) => !x.wait && x.due && x.due <= k);
    return { u, k, R, steps, rest, due, done: steps.filter((x) => did(x, k)).length, T };
  }

  /* ── drawing ── */
  const btn = (a, l, x = '', c = 'btn ghost sm') => `<button type="button" class="${c}" data-act="unl-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  function thread(n, done) {   // a nerve that lights up from one cell to the next
    if (!n) return ''; const W = 320, x = (i) => (n === 1 ? W / 2 : 24 + (i * (W - 48)) / (n - 1)), y = (i) => (i % 2 ? 40 : 24), seg = Array.from({ length: n - 1 }, (_, i) => `<path class="${i < done - 1 ? 'on' : ''}" d="M${x(i)} ${y(i)}C${x(i) + 40} ${y(i) + 14} ${x(i + 1) - 40} ${y(i + 1) - 14} ${x(i + 1)} ${y(i + 1)}"/>`).join('');
    return `<svg class="unl-t" viewBox="0 0 ${W} 64" role="img" aria-label="${done} of ${n} done">${seg}${Array.from({ length: n }, (_, i) => `<circle class="${i < done ? 'on' : ''}" cx="${x(i)}" cy="${y(i)}" r="9"/>`).join('')}</svg>`;
  }
  function stepRow(x, k) {
    const id = `data-id="${esc(x.id)}"`, on = did(x, k), ask = !on && (x.moved || 0) >= 3 && (x.asked || 0) < x.moved;
    if (U.small === x.id) return `<li><form data-submit="unl-small" ${id} class="unl-form"><label class="field"><span>What’s the first five minutes of “${esc(x.t)}”?</span><input name="t" maxlength="120" required></label><div class="row"><button class="btn sm">Use that instead</button>${btn('smallx', 'Never mind')}</div></form></li>`;
    return `<li class="${on ? 'on' : ''}"><button type="button" class="sx-tick ${on ? 'on' : ''}" data-act="unl-tick" ${id} aria-pressed="${on}" aria-label="${on ? 'Not done' : 'Done'}: ${esc(x.t)}">${OS.icon('check', 14)}</button><div class="unl-b"><b>${esc(x.t)}</b><small>${on ? 'Done' : esc(reason(x, k))}${x.area ? ` · ${esc(M.areaName(x.area))}` : ''}</small>${ask ? `<p class="small">This one keeps coming back. What would help?</p><div class="row">${btn('keep', 'Keep it', id)}${btn('shrink', 'Make it smaller', id)}${btn('go', 'Let it go', id)}</div>` : on ? '' : `<div class="row">${btn('swap', 'Swap', id)}${btn('later', 'Not today', id)}</div>`}</div></li>`;
  }
  function view(s) {
    const D = dayOf(s), { u, k, R, steps } = D, all = steps.length && D.done === steps.length, open = D.rest.filter((x) => !x.done), by = {}; open.forEach((x) => { (by[x.area || ''] = by[x.area || ''] || []).push(x); });
    const say = R.own ? `You chose ${n1(R.n, 'step')} a day.` : R.why.length ? `Fewer today, because ${R.why.join(' and ')}.` : '';
    const put = card(steps.length || open.length ? 'Put something else down' : 'Put it all down', `<form data-submit="unl-put" class="unl-form"><label class="field"><span>Everything on your mind, in any order</span><textarea name="t" rows="${steps.length ? 3 : 6}" maxlength="6000" placeholder="call the dentist&#10;rent is due Friday&#10;I feel behind on everything"></textarea></label><button class="btn">Unload</button></form><p class="small">New line for each thought. To talk instead, use the microphone on your keyboard.</p>`);
    const now = steps.length ? card(all ? 'That’s enough for today' : 'Today', `${thread(steps.length, D.done)}${all ? '<p>Everything you set out to do is done. The rest can wait, and Myo is holding it.</p>' : say ? `<p class="small">${esc(say)}</p>` : ''}<ul class="unl-l">${steps.map((x) => stepRow(x, k)).join('')}</ul>${all && open.some((x) => ready(x, k)) ? btn('more', 'I have room for one more') : ''}`) : open.length ? card('Today', `<p>Nothing else is on for today. Myo is holding the rest.</p>${open.some((x) => ready(x, k)) ? btn('more', 'I have room for one') : ''}`) : '';
    return `${OS.ui.head('Life manager', 'Unload', 'Put everything in your head down here. Myo holds it and shows you only what fits today.')}<div class="unl">
      ${U.help ? `<section class="card" role="alert"><p><b>${esc(U.help)}</b></p><p class="small">That line wasn’t saved or turned into a task.</p><div class="row"><a class="btn sm" href="tel:988">Call 988</a><a class="btn ghost sm" href="sms:988">Text 988</a><a class="btn ghost sm" href="#emergency">Emergency page</a>${btn('helpx', 'Close')}</div></section>` : ''}
      ${U.got || U.undo ? `<p class="unl-f" role="status"><span>${esc(U.got)}</span>${U.undo ? btn('undo', 'Undo') : ''}</p>` : u.back >= 3 && steps.length ? '<p class="unl-f" role="status">Welcome back. Nothing piled up: here’s a fresh day.</p>' : ''}
      ${now}${D.due.length ? `<section class="card"><details><summary>${D.due.length === 1 ? 'One more thing has' : `${D.due.length} more things have`} a date of today or earlier</summary><ul class="unl-l">${D.due.slice(0, 20).map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b>${x.hard ? '<small>Fixed date</small>' : ''}<div class="row">${btn('add', 'Add to today', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul></details></section>` : ''}
      ${put}
      ${open.length ? `<section class="card"><details ${U.old ? 'open' : ''}><summary>Everything Myo is holding (${open.length})</summary>${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([a, L]) => `<h3 class="ptb-day">${esc(a ? M.areaName(a) : 'Everything else')}</h3><ul class="unl-l">${L.slice(0, 40).map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b><div class="row">${btn('add', 'Do today', `data-id="${esc(x.id)}"`)}${btn('go', 'Let it go', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul>`).join('')}<p class="small">Dates, repeats and bills are in <a href="#secretary">Life manager</a>.</p></details></section>` : ''}
      ${u.notes.length ? `<section class="card"><details><summary>Feelings you put down (${u.notes.length})</summary><ul class="unl-l">${u.notes.slice(-20).reverse().map((x) => `<li><div class="unl-b"><b>${esc(x.t)}</b><small>${esc(OS.fmtDate(x.d))}</small><div class="row">${btn('note', 'Remove', `data-id="${esc(x.id)}"`)}</div></div></li>`).join('')}</ul><p class="small">These aren’t tasks. ${OS.views.emotions ? '<a href="#emotions">Emotions</a> can help you look at one more closely.' : ''}</p></details></section>` : ''}
      <section class="card"><details><summary>How it works</summary><form data-submit="unl-n" class="unl-form"><label class="field"><span>Steps a day</span><select name="n"><option value="">Let Myo decide</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${u.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn sm">Save</button></form>
        <ul><li>Myo shows up to three steps, and fewer after short sleep, low heart rate variability or a stressful day.</li><li>People hold only about four things in mind at once (<a href="https://pubmed.ncbi.nlm.nih.gov/11515286/" target="_blank" rel="noopener">Cowan 2001</a>).</li><li>Making a plan for an unfinished goal stopped it from interrupting people’s thoughts (<a href="https://pubmed.ncbi.nlm.nih.gov/21688924/" target="_blank" rel="noopener">Masicampo 2011</a>).</li><li>In a small sleep-lab study, people who wrote a to-do list at bedtime fell asleep faster than people who wrote about finished tasks (<a href="https://pubmed.ncbi.nlm.nih.gov/29058942/" target="_blank" rel="noopener">Scullin 2018</a>).</li></ul>
        <p class="small">Unload is for anyone whose head gets full, including people with ADHD. It hasn’t been tested as a treatment, and it isn’t one. Everything stays on this device.</p></details></section></div>`;
  }
  OS.register('unload', { title: 'Unload', icon: 'unload', render: view });

  /* ── actions: every change can be taken back once ── */
  const act = (n, f) => OS.act(`unl-${n}`, f), snap = () => ({ t: JSON.stringify(M.read()), u: JSON.stringify(read()) });
  function change(msg, fn) { const b = snap(); fn(); U.undo = b; U.got = msg; U.help = ''; OS.render(); }
  const task = (id, fn) => M.edit((d) => { const x = (d.tasks || []).find((y) => y.id === id); if (x) fn(x, d); }), own = (fn) => { const u = read(); fn(u); write(u); };
  function put(raw) {
    const L = split(raw), out = { tasks: 0, notes: 0, help: '' }, T = [], N = [];
    L.forEach((l) => { const g = danger(l); if (g) { out.help = out.help || g.say; return; } if (isFeeling(l)) { N.push({ id: uid(), d: today(), t: txt(l, 400) }); return; } const o = M.parse(clean(l)); if (o.t) T.push(M.mkTask(o)); });
    if (T.length) M.edit((d) => { d.tasks = (d.tasks || []).concat(T).slice(-800); }); if (N.length) own((u) => { u.notes = u.notes.concat(N).slice(-300); }); out.tasks = T.length; out.notes = N.length; return out;
  }
  act('put', (f) => { const raw = f.elements.t.value; if (!raw.trim()) { f.elements.t.focus(); return; } const b = snap(), r = put(raw); U.help = r.help; U.undo = r.tasks || r.notes ? b : null; U.got = [r.tasks ? `${n1(r.tasks, 'thing')} put down` : '', r.notes ? `${n1(r.notes, 'feeling')} kept as a note, not a task` : ''].filter(Boolean).join(', ') + (r.tasks || r.notes ? '.' : ''); OS.render(); });
  act('tick', (el) => { const id = el.dataset.id, k = today(), x = (M.read().tasks || []).find((y) => y.id === id); if (!x) return; change(did(x, k) ? 'Back on today.' : 'Done.', () => task(id, (y) => { if (did(y, k)) { y.log = (y.log || []).filter((d) => d !== k); if (y.done) y.done = null; else y.due = k; } else M.complete(y); })); });
  const drop = (id) => own((u) => { u.pick = u.pick.filter((i) => i !== id); u.skip.push(id); });
  act('swap', (el) => { const D = dayOf(OS.state); if (!D.T.some((x) => ready(x, D.k) && !D.u.pick.includes(x.id) && !D.u.skip.includes(x.id))) { OS.toast('There’s nothing else to swap in right now.'); return; } change('Swapped.', () => drop(el.dataset.id)); });
  act('later', (el) => change('Not today. Myo is holding it.', () => { drop(el.dataset.id); own((u) => { u.less++; }); }));
  act('add', (el) => change('Added to today.', () => own((u) => { u.skip = u.skip.filter((i) => i !== el.dataset.id); if (!u.pick.includes(el.dataset.id)) u.pick = [el.dataset.id].concat(u.pick).slice(0, 5); })));
  act('more', () => { const D = dayOf(OS.state); if (D.steps.length >= 5) { OS.toast('Five is the most for one day.'); return; } const p = choose(D.T, D.u, D.k, D.steps.length + 1); change('One more added.', () => own((u) => { u.pick = p.slice(0, 5); })); });
  act('keep', (el) => change('Kept.', () => task(el.dataset.id, (x) => { x.asked = (x.moved || 0) + 2; })));
  act('shrink', (el) => { U.small = el.dataset.id; OS.render(); const i = document.querySelector('[data-submit="unl-small"] input'); if (i) i.focus(); }); act('smallx', () => { U.small = null; OS.render(); });
  act('small', (f) => { const t = txt(f.elements.t.value, 120); if (!t) return; U.small = null; change('Made smaller.', () => task(f.dataset.id, (x) => { x.note = txt(`${x.note ? `${x.note} · ` : ''}From: ${x.t}`, 300); x.t = t; x.est = 5; x.moved = 0; x.asked = 0; })); });
  act('go', (el) => change('Let go.', () => { M.edit((d) => { d.tasks = (d.tasks || []).filter((x) => x.id !== el.dataset.id); }); drop(el.dataset.id); }));
  act('note', (el) => change('Removed.', () => own((u) => { u.notes = u.notes.filter((x) => x.id !== el.dataset.id); })));
  act('n', (f) => change('Saved.', () => own((u) => { u.less = 0; u.n = f.elements.n.value ? +f.elements.n.value : null; u.pick = u.pick.filter((id) => (M.read().tasks || []).some((x) => x.id === id && did(x, today()))); })));
  act('undo', () => { const b = U.undo; if (!b) return; try { M.edit((d) => { Object.keys(d).forEach((q) => delete d[q]); Object.assign(d, JSON.parse(b.t)); }); localStorage.setItem(KEY, b.u); U.got = 'Undone.'; } catch { U.got = 'That couldn’t be undone.'; } U.undo = null; OS.render(); });
  act('helpx', () => { U.help = ''; OS.render(); });
  if (OS.on) OS.on('route', (n) => { if (n !== 'unload') { U.undo = null; U.got = ''; U.help = ''; U.small = null; } });

  OS.unload = { KEY, read, shape, split, isFeeling, put, choose, reason, room, dayOf, status(s) { const u = read(); if (u.day !== today() || !u.pick.length) return ['Put everything down', 'muted']; const D = dayOf(s); return [D.done === D.steps.length ? 'Enough for today' : `${D.done} of ${D.steps.length} done today`, 'good']; } };
})();
