/* ═══ MYO — TRAINER CHECK-INS: weekly client check-ins, messages that write themselves, and what to do next ═══
   Part of Trainer business (js/ptbiz.js), on its Check-ins tab.
   Check-in   · each client gets a private link (checkin.html) on their chosen day. They answer on their own phone, and
                the page makes a reply to send back. The trainer pastes it here and Myo files it. No account, no server:
                the link's questions sit after the #, which browsers never send, and the reply travels in the client's
                own message. A trainer can also type the answers in
   Messages   · worked out from the records each time, never stored until handled: session reminders, check-ins and a
                nudge, missed sessions, new bests, a four-week update, packages running low, money owed, and clients who
                have gone quiet. Myo writes them; the trainer sends each one from their own phone or email
   Next steps · plain rules on the latest check-in and the session log. Pain, or a missing clinician's OK, holds back every
                suggestion to do more. Suggestions are for the trainer to judge, and each says why it is there
   Rules: messages are prepared only for clients who agreed to get them. Myo never sends anything itself. Notifications
   carry a count and never a client's name. Nothing here is a diagnosis. Records live with the trainer's other records. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS, B = OS.ptbiz, T = B.kit;
  const { read, edit, card, btn, fld, sel, who, fd, cash, clock, mins, byId, today, plus, gap, clean, text, dt, val, copy, give, U } = T;
  const PUBLIC = 'https://merakinetics-inc.github.io/Myokinetics-OS-/checkin.html';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const AUTO = { remind: true, remindH: 24, checkin: true, nudge: true, missed: true, best: true, update: true, pack: true, owe: false, idle: true, season: true, notify: false, weight: false };
  const TPL = {
    remind: 'Hi {first}, a reminder of your training session {when}{place}.{policy}',
    checkin: 'Hi {first}, it’s check-in time. It takes about a minute: {link}',
    nudge: 'Hi {first}, I haven’t seen this week’s check-in yet. When you have a minute: {link}',
    missed: 'Hi {first}, sorry we missed you {when}. Shall we pick a new time?',
    best: 'Nice work, {first}! That’s a new best on {lift}: {num}.',
    update: 'Hi {first}, your last four weeks: {done}{lifts}. {next}',
    pack: 'Hi {first}, you have {left} left on your package. Would you like to renew and keep your times?',
    owe: 'Hi {first}, a quick note that {owed} is still open on your account. Thank you!',
    idle: 'Hi {first}, it’s been a while since we trained. Would you like to book a session this week?',
    season: 'Hi {first}, season {n} of your year is nearly done. Let’s repeat your tests and look back together. When suits you?'
  };
  const KIND = { remind: ['Session reminder', 'Before each booked session'], checkin: ['Weekly check-in', 'On each client’s check-in day'], nudge: ['Check-in nudge', 'Two days later, if there’s no reply'], missed: ['Missed session', 'After a no-show'], best: ['New best', 'After a lift beats all their earlier ones'], update: ['Progress update', 'Every four weeks'], pack: ['Package running low', 'At two sessions left or fewer'], owe: ['Money owed', 'Once a month while they owe'], idle: ['Gone quiet', 'Ten days with nothing booked'], season: ['Season review', 'A week before each season of a coaching year ends'] };
  const auto = (d) => ({ ...AUTO, ...(d.auto || {}) }), tpl = (d, k) => (d.tpl && d.tpl[k]) || TPL[k];
  const first = (c) => c.name.split(' ')[0], n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ── answers ── */
  // [key, question, low end, high end]
  const ASK = [['s', 'How did you sleep this week?', 'Badly', 'Very well'], ['e', 'How is your energy?', 'Very low', 'Very high'], ['o', 'How sore are you?', 'Not at all', 'Very sore'], ['r', 'How stressed are you?', 'Not at all', 'Very stressed'], ['f', 'How well did eating go?', 'Badly', 'Very well']];
  const SHORT = { s: 'Sleep', e: 'Energy', o: 'Soreness', r: 'Stress', f: 'Eating' };
  const PAIN = ['No pain', 'Some pain', 'Pain that limits me'];
  function cleanA(a) {
    const o = {}; if (!a || typeof a !== 'object') return null; ASK.forEach(([k]) => { const v = Math.round(+a[k]); if (v >= 1 && v <= 5) o[k] = v; }); if (!Object.keys(o).length) return null;
    const p = Math.round(+a.p); o.p = p === 1 || p === 2 ? p : 0; if (o.p && a.pw) o.pw = clean(a.pw, 80); if (a.h != null && a.h !== '') { const h = Math.round(+a.h); if (h >= 0 && h <= 21) o.h = h; }
    if (a.w != null && a.w !== '') { const w = parseFloat(String(a.w).replace(',', '.')); if (w > 0 && w < 1500) o.w = Math.round(w * 10) / 10; } ['win', 'ask'].forEach((k) => { const t = clean(a[k], 240); if (t) o[k] = t; }); return o;
  }
  const enc = (o) => { let s = ''; new TextEncoder().encode(JSON.stringify(o)).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const dec = (t) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0))));
  const token = () => { const u = crypto.getRandomValues(new Uint8Array(9)); let s = ''; u.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_'); };
  // the link carries a random code, the business name and which questions to ask. Never the client's name
  function linkFor(d, c) { if (!c.tok) return ''; const base = location.protocol === 'https:' && !(window.claude && window.claude.use) ? new URL('checkin.html', location.href.split('#')[0]).href.split('?')[0] : PUBLIC; return `${base}#1${enc({ v: 1, t: c.tok, b: clean(d.set.name, 60), h: c.plan || 0, w: auto(d).weight ? d.set.unit : '' })}`; }
  // finds every reply in pasted text. → [{ c, d, a }] with how many were unreadable or from someone unknown
  function parseReplies(d, t) {
    const out = [], seen = new Set(); let bad = 0, unknown = 0; const on = today();
    for (const m of String(t || '').slice(0, 2e5).matchAll(/MYO1\.([A-Za-z0-9_-]{16,6000})/g)) {
      if (seen.has(m[1])) continue; seen.add(m[1]); let j; try { j = dec(m[1]); } catch { bad++; continue; } const a = j && cleanA(j.a), day = j && dt(String(j.d || '')); if (!a || !day || gap(day, on) > 60 || gap(day, on) < -1) { bad++; continue; }
      const c = d.clients.find((x) => x.tok && x.tok === j.t); if (!c) { unknown++; continue; } out.push({ c: c.id, d: day > on ? on : day, a });
    } return { ok: out, bad, unknown };
  }
  // one check-in for each client and day: a second one replaces the first
  function file(d, r) { d.checks = d.checks.filter((x) => !(x.c === r.c && x.d === r.d)); d.checks.push({ id: OS.uid(), c: r.c, d: r.d, a: r.a, seen: false }); d.checks = d.checks.slice(-5000); const c = byId(d.clients, r.c); if (c && r.a.w) { c.meas = (c.meas || []).filter((m) => !(m.k === 'Body weight' && m.d === r.d)); c.meas.push({ k: 'Body weight', v: r.a.w, u: d.set.unit, d: r.d }); } }
  const checksOf = (d, id) => d.checks.filter((x) => x.c === id).sort((a, b) => b.d.localeCompare(a.d));

  /* ── next steps: rules, each with its reason ── */
  function bestSet(d, cid, day, n, u) { let b = null; d.sess.filter((x) => x.c === cid && x.d === day && x.st === 'done').forEach((x) => (x.ex || []).forEach((e) => { if (e.n === n && e.u === u && e.w > 0 && (!b || OS.training.e1rm(e.w, e.reps) > OS.training.e1rm(b.w, b.reps))) b = e; })); return b; }
  function advise(d, c) {
    const out = [], on = today(), L = checksOf(d, c.id), k = L[0] && gap(L[0].d, on) <= 10 ? L[0] : null, a = k ? k.a : null, H = c.health || {}, hold = !!(H.need && !H.ok), S = d.sess.filter((x) => x.c === c.id), done = S.filter((x) => x.st === 'done').sort((p, q) => q.d.localeCompare(p.d)), add = (lv, t, why, msg) => out.push({ lv, t, why, msg });
    if (hold) add(3, 'Wait for the clinician’s OK before training', 'Their health answers mean they need one');
    if (a && a.p === 2) add(3, 'Don’t train the painful area. Talk first, and ask them to see a clinician', `They reported pain that limits them${a.pw ? `: ${a.pw}` : ''}`, 'Thanks for telling me about the pain. Please don’t train that area until we’ve talked. If it’s bad, getting worse or worrying you, see a clinician.');
    else if (a && a.p === 1) add(2, 'Ask about the pain before you start, and use versions that don’t hurt', `They reported some pain${a.pw ? `: ${a.pw}` : ''}`, 'Thanks for mentioning the pain. We’ll start by checking it and pick exercises that don’t set it off. If it gets worse, see a clinician.');
    const low = a ? [a.s && a.s <= 2 && 'poor sleep', a.e && a.e <= 2 && 'low energy', a.o >= 4 && 'very sore', a.r >= 4 && 'high stress'].filter(Boolean) : [];
    if (low.length >= 2) add(2, 'Make the next session lighter: about a third fewer sets, and stop with 3 or more reps in reserve', `This week: ${low.join(', ')}`, 'You’ve had a hard week, so we’ll keep the next session lighter. Go for early nights where you can.'); else if (low.length === 1) add(1, 'Check how they feel in the warm-up, then decide how hard to go', `This week: ${low[0]}`);
    const easy = !hold && !(a && a.p) && !low.length, last = done[0];
    if (easy && last && gap(last.d, on) <= 14 && (a ? (a.s || 0) >= 3 && (a.e || 0) >= 3 : false) && (!last.eff || last.eff <= 8)) { const e = (last.ex || []).filter((x) => x.w > 0 && (!x.rpe || x.rpe <= 8)).sort((p, q) => q.w - p.w)[0]; if (e) { const st = e.u === 'kg' ? 2.5 : 5, w = e.w + Math.max(st, Math.round((e.w * 0.025) / st) * st); add(1, `Room to add a little: try ${e.n} at ${w} ${e.u} for ${e.reps}, or one more rep at ${e.w}`, `They feel fine, and last did ${e.sets} sets of ${e.reps} at ${e.w} ${e.u}${e.rpe ? `, effort ${e.rpe}` : ''}`); } }
    if (easy) B.lifts(d, c.id).filter((x) => x.L.length >= 4).forEach((x) => { const z = x.L.slice(-4), was = Math.max(...x.L.slice(0, -3).map((q) => q[1])); if (gap(z[1][0], on) >= 14 && gap(z[3][0], on) <= 14 && z.slice(1).every((q) => q[1] <= was * 1.005)) add(1, `${x.n} has stalled. Change the rep range, or take an easier week`, 'No new best in the last three times'); });
    if (a && c.plan && a.h != null && a.h < c.plan / 2) add(1, 'Make the plan for home smaller, so it gets done', `They did ${a.h} of ${c.plan} sessions on their own`, 'Let’s shrink your home plan so it fits a busy week. Even one short session counts.');
    if (a && a.f && a.f <= 2) add(1, 'Agree on one small food habit for the week', 'They said eating went badly', 'Let’s pick one small food habit for this week. What feels easiest to change?');
    if (a && a.ask) add(2, 'Answer their question', a.ask);
    const miss = S.filter((x) => x.st === 'noshow' && gap(x.d, on) <= 30 && gap(x.d, on) >= 0).length; if (miss >= 2) add(2, 'Ask whether their session time still works', `${miss} no-shows in 30 days`);
    const T3 = L.slice(0, 3); if (T3.length === 3 && gap(T3[2].d, on) <= 35 && T3[0].a.s < T3[1].a.s && T3[1].a.s < T3[2].a.s) add(1, 'Ask what’s getting in the way of sleep', 'Sleep has dropped three check-ins in a row');
    const sent = d.out.filter((x) => x.c === c.id && x.k === 'checkin' && x.how !== 'Skipped').sort((p, q) => q.d.localeCompare(p.d)).slice(0, 2); if (sent.length === 2 && gap(sent[0].d, on) >= 2 && !L.some((x) => x.d >= sent[1].d)) add(2, 'Call them instead of sending another message', 'The last two check-ins had no reply');
    return out.sort((p, q) => q.lv - p.lv);
  }

  /* ── the message queue: what is due now and not handled yet ── */
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, (_, k) => (o[k] == null ? '' : String(o[k]))).replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1').trim(); }
  function pending(d, now = new Date()) {
    const A = auto(d), on = dayKey(now), out = [], had = new Set(d.out.map((x) => x.key)), ago = (x) => gap(x, on);
    const rel = (x, t) => { const g = gap(on, x); return `${g === 0 ? 'today' : g === 1 ? 'tomorrow' : g === -1 ? 'yesterday' : `on ${new Date(`${x}T12:00`).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}`}${t ? ` at ${clock(t)}` : ''}`; };
    d.clients.forEach((c) => {
      if (!c.okmsg || c.anon || c.st !== 'active') return; const S = d.sess.filter((x) => x.c === c.id), add = (k, id, o, why) => { const key = `${k}|${c.id}|${id}`; if (A[k] && !had.has(key)) out.push({ key, k, c: c.id, why, t: fill(tpl(d, k), { first: first(c), ...o }) }); };
      S.filter((x) => x.st === 'booked').forEach((x) => { const at = new Date(`${x.d}T${x.t}`), h = (at - now) / 36e5; if (h > 0 && h <= A.remindH) add('remind', `${x.id}|${x.d}|${x.t}`, { when: rel(x.d, x.t), place: x.where ? `, ${x.where}` : '', policy: d.set.cancelH ? ` If you can’t make it, please tell me at least ${n1(d.set.cancelH, 'hour')} before.` : '' }, `Session ${rel(x.d, x.t)}`); });
      if (c.ciDay != null && c.tok) {
        const back = (new Date(`${on}T12:00`).getDay() - c.ciDay + 7) % 7, D = plus(on, -back), got = d.checks.some((x) => x.c === c.id && x.d >= D), id = `${D}`, sent = d.out.find((x) => x.key === `checkin|${c.id}|${id}`);
        if (!got && back <= 2 && (!c.since || c.since <= D)) add('checkin', id, { link: linkFor(d, c) }, `${DAYS[c.ciDay]} check-in`); if (!got && sent && sent.how !== 'Skipped' && ago(sent.d) >= 2 && ago(sent.d) <= 5) add('nudge', id, { link: linkFor(d, c) }, 'No reply yet');
      }
      S.filter((x) => x.st === 'noshow' && ago(x.d) >= 0 && ago(x.d) <= 3).forEach((x) => add('missed', x.id, { when: rel(x.d) }, 'Didn’t come'));
      if (OS.training) B.lifts(d, c.id).forEach((x) => { const l = x.L[x.L.length - 1]; if (x.L.length < 3 || ago(l[0]) > 3 || ago(l[0]) < 0 || l[1] <= Math.max(...x.L.slice(0, -1).map((q) => q[1])) * 1.005) return; const e = bestSet(d, c.id, l[0], x.n, x.u); if (e) add('best', `${x.n}|${l[0]}`, { lift: x.n, num: `${e.w} ${e.u} for ${n1(e.reps, 'rep')}` }, `New best on ${x.n}`); });
      const done = S.filter((x) => x.st === 'done' && x.d <= on).sort((p, q) => p.d.localeCompare(q.d)), up = S.some((x) => x.st === 'booked' && x.d >= on);
      if (done.length) {
        const n = Math.floor(gap(done[0].d, on) / 28), into = gap(done[0].d, on) % 28, rec = done.filter((x) => ago(x.d) < 28).length;
        if (n >= 1 && into <= 5 && rec) { const g = B.lifts(d, c.id).map((x) => { const was = x.L.filter((q) => ago(q[0]) >= 28).pop(), l = x.L[x.L.length - 1]; return was && ago(l[0]) < 28 && l[1] > was[1] * 1.01 ? `${x.n} up ${Math.round((l[1] / was[1] - 1) * 100)}%` : null; }).filter(Boolean).slice(0, 2), nx = S.filter((x) => x.st === 'booked' && x.d >= on).sort((p, q) => (p.d + p.t).localeCompare(q.d + q.t))[0]; add('update', n, { done: `${n1(rec, 'session')} done`, lifts: g.length ? `, ${g.join(' and ')}` : '', next: nx ? `See you ${rel(nx.d, nx.t)}.` : 'Shall we book the next one?' }, `${n * 4} weeks of training`); }
        const l = done[done.length - 1]; if (!up && ago(l.d) >= 10 && ago(l.d) <= 60) add('idle', l.id, {}, `Last trained ${fd(l.d)}`);
      }
      const packs = d.sales.filter((q) => q.c === c.id && q.n > 1).sort((p, q) => q.d.localeCompare(p.d)), left = B.credits(d, c.id, on); if (packs.length && left <= 2 && ago(packs[0].d) <= 200) add('pack', `${packs[0].id}|${left}`, { left: n1(left, 'session') }, `${n1(left, 'session')} left`);
      if (OS.ptyear && c.year && !OS.ptyear.hold(c)) { const w = OS.ptyear.due(c.year, on); if (w && on <= plus(c.year.start, w * 91 + 14)) add('season', `${c.year.start}|${w}`, { n: w }, `Season ${w} review`); }
      const b = B.balance(d, c.id); if (b > 0) add('owe', on.slice(0, 7), { owed: cash(b, d) }, `Owes ${cash(b, d)}`);
    });
    const rank = Object.keys(KIND); return out.sort((p, q) => rank.indexOf(p.k) - rank.indexOf(q.k));
  }
  // a phone number or email inside whatever the trainer typed as the contact
  function reach(c) { const s = String(c.contact || ''), m = /[^\s<>,;]+@[^\s<>,;]+\.[a-z]{2,}/i.exec(s), p = /\+?\d[\d\s().-]{6,}\d/.exec(s.replace(m ? m[0] : '\u0000', ' ')); return { mail: m ? m[0] : null, tel: p ? p[0].replace(/[^\d+]/g, '') : null }; }

  /* ── screens ── */
  const scale = (a) => ASK.filter(([k]) => a[k]).map(([k]) => `<span>${SHORT[k]} <b class="num">${a[k]}</b></span>`).join('');
  const b2 = (act, l, data, cls) => btn(act, l, data, cls).replace(`data-act="ptb-${act}"`, `data-act="ptc-${act}"`);
  const recs = (d, c, L) => (L.length ? `<ul class="ptb-todo ptc-rec">${L.map((r, i) => `<li data-lv="${r.lv}"><span><b>${esc(r.t)}</b><small>${esc(r.why)}</small></span>${r.msg ? b2('rec', 'Copy for client', { id: c.id, i }) : ''}</li>`).join('')}</ul>` : '');
  const answers = (x) => `<div class="ptc-a">${scale(x.a)}${x.a.h != null ? `<span>On their own <b class="num">${x.a.h}</b></span>` : ''}${x.a.w ? `<span>Weight <b class="num">${x.a.w}</b></span>` : ''}</div>${x.a.p ? `<p class="small"><b>${PAIN[x.a.p]}</b>${x.a.pw ? `: ${esc(x.a.pw)}` : ''}</p>` : ''}${x.a.win ? `<p class="small">Went well: ${esc(x.a.win)}</p>` : ''}${x.a.ask ? `<p class="small">Asked: ${esc(x.a.ask)}</p>` : ''}`;
  function queue(d) {
    const Q = pending(d), act = d.clients.filter((c) => c.st === 'active' && !c.anon), no = act.filter((c) => !c.okmsg), row = (q) => { const c = byId(d.clients, q.c), r = reach(c); return `<li data-key="${esc(q.key)}"><div class="row"><b>${esc(c.name)}</b><span class="small muted">${KIND[q.k][0]} · ${esc(q.why)}</span></div><textarea rows="3" maxlength="1500" aria-label="Message to ${esc(c.name)}">${esc(U.msgs && U.msgs[q.key] != null ? U.msgs[q.key] : q.t)}</textarea><div class="row">${r.tel ? b2('send', 'Text', { how: 'Text' }, 'sm') : ''}${r.mail ? b2('send', 'Email', { how: 'Email' }, r.tel ? 'ghost sm' : 'sm') : ''}${b2('send', 'Copy', { how: 'Copied' }, r.tel || r.mail ? 'ghost sm' : 'sm')}${b2('send', 'Skip', { how: 'Skipped' })}</div></li>`; };
    return card('Ready to send', `${Q.length ? `<p class="small">Myo wrote these. Change anything you like, then send each one from your own phone or email.</p><ul class="ptc-q">${Q.slice(0, 30).map(row).join('')}</ul>${Q.length > 30 ? `<p class="small muted">And ${Q.length - 30} more after these.</p>` : ''}` : '<p>Nothing to send right now. Myo adds messages here as they come due.</p>'}${no.length ? `<p class="small">${n1(no.length, 'active client')} ${no.length === 1 ? 'hasn’t' : 'haven’t'} agreed to messages, so Myo prepares none for them: ${no.slice(0, 6).map((c) => who(d, c.id)).join(', ')}${no.length > 6 ? ' and others' : ''}.</p>` : ''}`, `<span class="muted small">${Q.length}</span>`);
  }
  function tab(d) {
    const act = d.clients.filter((c) => c.st === 'active' && !c.anon), A = auto(d), fresh = d.checks.filter((x) => !x.seen).sort((p, q) => q.d.localeCompare(p.d)), adv = act.map((c) => [c, advise(d, c)]).filter(([, L]) => L.length).sort((p, q) => q[1][0].lv - p[1][0].lv), days = [...new Set(act.filter((c) => c.ciDay != null).map((c) => c.ciDay))], log = d.out.slice().reverse().slice(0, 25), perm = 'Notification' in window ? Notification.permission : 'none';
    if (!d.clients.length) return card('Check-ins', `<p>Add a client first, then choose their check-in day.</p>${btn('tab', 'Add a client', { t: 'clients' }, 'sm')}`);
    return `${queue(d)}
      ${card('Bring in replies', `<p class="small">When a client sends their check-in back, paste the whole message here. You can paste several at once.</p><form data-submit="ptc-paste" class="ptb-form"><label class="field"><span>Their message</span><textarea name="t" rows="3" maxlength="200000" required></textarea></label><button class="btn sm">Read replies</button></form>`)}
      ${fresh.length ? card('New check-ins', `<ul class="ptb-hist">${fresh.slice(0, 20).map((x) => `<li><div class="row">${who(d, x.c)}<span class="small muted">${esc(fd(x.d))}</span><span class="ptb-sp"></span>${b2('seen', 'Done with this', { id: x.id })}</div>${answers(x)}</li>`).join('')}</ul>`, `<span class="muted small">${fresh.length}</span>`) : ''}
      ${card('Next steps', adv.length ? `${adv.slice(0, 20).map(([c, L]) => `<h3 class="ptb-day">${who(d, c.id)}</h3>${recs(d, c, L)}`).join('')}<p class="fine">Simple rules from their latest check-in and your session log. They haven’t been tested in a study, so use your own judgment.</p>` : '<p class="small">Suggestions appear here once check-ins and sessions come in.</p>')}
      ${card('What Myo prepares', `<form data-submit="ptc-auto" class="ptb-form"><div class="ptc-auto">${Object.entries(KIND).map(([k, [n, w]]) => `<label class="ptb-ck"><input type="checkbox" name="${k}" ${A[k] ? 'checked' : ''}><span><b>${n}</b><small>${w}</small></span></label>`).join('')}</div><div class="ptb-two">${sel('Send session reminders', 'remindH', [[12, '12 hours before'], [24, '1 day before'], [48, '2 days before']], A.remindH)}</div><label class="ptb-ck"><input type="checkbox" name="weight" ${A.weight ? 'checked' : ''}><span>Ask for body weight in check-ins<small>Leave this off for anyone it could upset</small></span></label><button class="btn sm">Save</button></form>
        <details><summary>Change the wording</summary><form data-submit="ptc-tpl" class="ptb-form">${Object.entries(KIND).map(([k, [n]]) => `<label class="field"><span>${n}</span><textarea name="${k}" rows="2" maxlength="600">${esc(tpl(d, k))}</textarea></label>`).join('')}<p class="fine">Words in curly brackets, such as {first} and {link}, are filled in for each client.</p><div class="row"><button class="btn sm">Save wording</button>${b2('tplx', 'Use Myo’s wording')}</div></form></details>`)}
      ${card('Remind me', `<p class="small">Myo works these out when it’s open, and can’t send anything while it’s closed. Pick one of these so you remember to look.</p><div class="row">${days.length ? b2('ics', 'Add check-in days to my calendar') : ''}${perm === 'granted' ? `<label class="ptb-ck"><input type="checkbox" data-change="ptc-notify" ${A.notify ? 'checked' : ''}> Notify me on this device while Myo is open</label>` : perm === 'default' ? b2('perm', 'Turn on notifications') : ''}</div><p class="fine">Notifications show how many messages are ready, never a client’s name.</p>`)}
      ${log.length ? card('Sent and skipped', `<ul class="ptb-todo">${log.map((x) => `<li><span><b>${esc(T.nm(d, x.c))}</b><small>${KIND[x.k] ? KIND[x.k][0] : ''} · ${esc(x.how)} · ${esc(fd(x.d))}</small></span>${b2('undo', 'Put back', { id: x.id })}</li>`).join('')}</ul><p class="fine">Myo knows you opened or copied a message, not whether it was sent.</p>`) : ''}`;
  }
  // on a client's page
  function clientCard(d, c) {
    if (c.anon) return ''; const L = checksOf(d, c.id), A = advise(d, c), P = L.slice(0, 8).reverse(), line = (k) => { const v = P.filter((x) => x.a[k]); return v.length > 1 ? `<div><span>${SHORT[k]}</span><svg class="cns-line" viewBox="0 0 150 34" aria-hidden="true"><path d="${v.map((x, i) => `${i ? 'L' : 'M'}${(3 + (i / (v.length - 1)) * 144).toFixed(1)} ${(30 - ((x.a[k] - 1) / 4) * 26).toFixed(1)}`).join('')}"/></svg><b class="num">${v[v.length - 1].a[k]}</b></div>` : ''; };
    return card('Check-ins and next steps', `${A.length ? recs(d, c, A) : ''}<p class="small">${c.ciDay != null ? `Checks in on ${DAYS[c.ciDay]}s.` : 'No check-in day yet. Choose one with Edit.'} ${c.okmsg ? '' : 'They haven’t agreed to messages, so Myo prepares none.'}</p>
      ${P.length > 1 ? `<div class="ptc-tr">${ASK.map(([k]) => line(k)).join('')}</div>` : ''}${L.length ? `<ul class="ptb-hist">${L.slice(0, 6).map((x) => `<li><b>${esc(fd(x.d))}</b>${answers(x)}</li>`).join('')}</ul>` : ''}
      <div class="row">${c.tok ? b2('link', 'Copy their check-in link', { id: c.id }) : ''}</div><details><summary>Type in a check-in yourself</summary><form data-submit="ptc-manual" data-id="${esc(c.id)}" class="ptb-form"><div class="ptb-two">${ASK.map(([k, n, lo, hi]) => sel(n, k, [['', 'Not asked'], [1, `1, ${lo.toLowerCase()}`], [2, '2'], [3, '3'], [4, '4'], [5, `5, ${hi.toLowerCase()}`]], '')).join('')}${sel('Any pain?', 'p', PAIN.map((x, i) => [i, x]), 0)}${fld('Where', 'pw', '', 'maxlength="80"')}${fld('Sessions on their own', 'h', '', 'type="number" min="0" max="21"')}${fld('What went well', 'win', '', 'maxlength="240"')}${fld('Question for you', 'ask', '', 'maxlength="240"')}${fld('On', 'd', today(), `type="date" required max="${today()}"`)}</div><button class="btn sm">Save check-in</button></form></details>`);
  }
  // fields in the client form
  const formBits = (c) => `<fieldset class="ptb-set"><legend>Messages and check-ins</legend><label class="ptb-ck"><input type="checkbox" name="okmsg" ${c.okmsg ? 'checked' : ''}> They agreed to get reminders and coaching messages from me</label><div class="ptb-two">${sel('Weekly check-in', 'ciDay', [['', 'No check-in']].concat(DAYS.map((n, i) => [i, n])), c.ciDay == null ? '' : c.ciDay)}${fld('Sessions a week to do on their own', 'plan', c.plan || '', 'type="number" min="0" max="14"')}</div><p class="fine">Ask first, and untick this the moment someone asks you to stop.</p></fieldset>`;
  function fromForm(f, c) { const v = val(f, 'ciDay'); c.okmsg = f.elements.okmsg.checked; c.ciDay = v === '' ? null : Math.min(6, Math.max(0, +v || 0)); c.plan = Math.min(14, Math.max(0, Math.round(+val(f, 'plan')) || 0)); if (c.ciDay != null && !c.tok) c.tok = token(); }
  function todo(d) { const out = [], q = pending(d).length, f = d.checks.filter((x) => !x.seen); if (q) out.push({ k: 'msg', t: `${n1(q, 'message')} ready to send`, go: 'checks' }); f.forEach((x) => { const c = byId(d.clients, x.c); if (!c) return; const L = advise(d, c); out.push({ k: 'ci', t: `${c.name} checked in${L.length && L[0].lv >= 3 ? ': needs a look before you train' : ''}`, go: 'checks' }); }); return out; }

  /* ── actions ── */
  const act = (n, f) => OS.act(`ptc-${n}`, f);
  act('send', (el) => {
    const li = el.closest('[data-key]'), key = li.dataset.key, d = read(), q = pending(d).find((x) => x.key === key), how = el.dataset.how, t = text(li.querySelector('textarea').value, 1500), c = q && byId(d.clients, q.c); if (!q || !c || !['Text', 'Email', 'Copied', 'Skipped'].includes(how)) return; if (!t && how !== 'Skipped') { OS.toast('The message is empty.'); return; }
    const r = reach(c); if (how === 'Copied') copy(t, 'Copied. Paste it into a message.');
    if (U.msgs) delete U.msgs[key]; edit((x) => { x.out.push({ id: OS.uid(), key, k: q.k, c: q.c, how, d: today() }); x.out = x.out.slice(-3000); }, how === 'Skipped' ? 'Skipped' : how === 'Copied' ? '' : 'Opening your app. Press send there.');
    if (!B.demo && how === 'Text' && r.tel) location.href = `sms:${r.tel}?&body=${encodeURIComponent(t)}`; if (!B.demo && how === 'Email' && r.mail) location.href = `mailto:${encodeURIComponent(r.mail).replace('%40', '@')}?subject=${encodeURIComponent(d.set.name ? `Message from ${d.set.name}` : 'Your training')}&body=${encodeURIComponent(t)}`;
  });
  document.addEventListener('input', (e) => { const li = e.target.matches && e.target.matches('.ptc-q textarea') ? e.target.closest('[data-key]') : null; if (li) (U.msgs = U.msgs || {})[li.dataset.key] = e.target.value; });
  act('undo', (el) => edit((d) => { d.out = d.out.filter((x) => x.id !== el.dataset.id); }, 'Put back'));
  act('paste', (f) => { const R = parseReplies(read(), val(f, 't')); if (!R.ok.length) { OS.toast(R.unknown ? 'That reply is from someone who isn’t in your client list.' : R.bad ? 'That reply is damaged. Ask them to send it again.' : 'No check-in found. Paste the whole message, including the line that starts with MYO1.'); return; } edit((d) => { R.ok.forEach((r) => file(d, r)); }, `${n1(R.ok.length, 'check-in')} filed${R.bad + R.unknown ? `, ${R.bad + R.unknown} couldn’t be used` : ''}`); });
  act('manual', (f) => { const a = cleanA(Object.fromEntries(['s', 'e', 'o', 'r', 'f', 'p', 'pw', 'h', 'win', 'ask'].map((k) => [k, val(f, k)]))), day = dt(val(f, 'd')); if (!a) { OS.toast('Answer at least one of the first five questions.'); return; } if (!day || day > today()) return; edit((d) => { file(d, { c: f.dataset.id, d: day, a }); }, 'Check-in saved'); });
  act('seen', (el) => edit((d) => { const x = byId(d.checks, el.dataset.id); if (x) x.seen = true; }));
  act('rec', (el) => { const d = read(), c = byId(d.clients, el.dataset.id), r = c && advise(d, c)[+el.dataset.i]; if (r && r.msg) copy(`Hi ${first(c)}. ${r.msg}`, 'Copied. Paste it into a message.'); });
  act('link', (el) => { const d = read(), c = byId(d.clients, el.dataset.id); if (c && c.tok) copy(linkFor(d, c), 'Link copied. It’s only for this client.'); });
  act('auto', (f) => edit((d) => { const o = {}; Object.keys(KIND).concat('weight').forEach((k) => { o[k] = f.elements[k].checked; }); d.auto = { ...auto(d), ...o, remindH: [12, 24, 48].includes(+val(f, 'remindH')) ? +val(f, 'remindH') : 24 }; }, 'Saved'));
  act('tpl', (f) => { const no = ['checkin', 'nudge'].filter((k) => !/\{link\}/.test(val(f, k))); if (no.length) { OS.toast('Keep {link} in the check-in messages, or clients can’t answer.'); return; } edit((d) => { d.tpl = {}; Object.keys(TPL).forEach((k) => { const v = text(val(f, k), 600); if (v && v !== TPL[k]) d.tpl[k] = v; }); }, 'Wording saved'); });
  act('tplx', () => edit((d) => { d.tpl = {}; }, 'Back to Myo’s wording'));
  act('ics', () => { const d = read(), D = [...new Set(d.clients.filter((c) => c.st === 'active' && c.ciDay != null).map((c) => c.ciDay))], on = today(), w = new Date(`${on}T12:00`).getDay(); if (D.length && OS.care && OS.care.ics) give('client-check-ins.ics', OS.care.ics(D.map((k) => ({ uid: `ptc-${k}`, d: plus(on, (k - w + 7) % 7), time: '09:00', dur: 15, title: 'Send client check-ins', desc: 'Open Trainer business in Myo, then Check-ins.', rrule: 'FREQ=WEEKLY', alarm: 0 }))), 'text/calendar'); });
  act('perm', async () => { try { await Notification.requestPermission(); } catch { /* not offered */ } if (Notification.permission === 'granted') edit((d) => { d.auto = { ...auto(d), notify: true }; }, 'Notifications on'); else OS.render(); });
  OS.change('ptc-notify', (el) => edit((d) => { d.auto = { ...auto(d), notify: el.checked }; }));
  // while Myo is open, on any page: say once when new messages come due
  const told = new Set(); function tell() { try { if (B.demo || !('Notification' in window) || Notification.permission !== 'granted') return; const d = read(); if (!auto(d).notify) return; const Q = pending(d), N = Q.filter((x) => !told.has(x.key)); Q.forEach((x) => told.add(x.key)); if (N.length) new Notification('Myo', { body: `${n1(Q.length, 'coaching message')} ready to send`, icon: 'icons/icon-192.png', tag: 'myo-ptc' }); } catch { /* not allowed here */ } }
  setTimeout(tell, 20000); setInterval(tell, 5 * 60e3);

  OS.ptcoach = { tab, clientCard, formBits, fromForm, todo, pending, advise, parseReplies, file, cleanA, linkFor, reach, fill, enc, dec, token, KIND, TPL };
})();
