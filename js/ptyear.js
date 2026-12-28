/* ═══ MYO — TRAINER COACHING YEAR: one plan for a client's year, starting with why it matters to them ═══
   Part of Trainer business (js/ptbiz.js), opened from a client's page.
   Purpose    · why they are doing this, what a good year looks like, what could get in the way, and who else helps
   Tests      · a few simple measures, taken at the start and repeated at the end of each season
   Seasons    · four blocks of 13 weeks, each with one focus, one goal and a number of sessions a week
   Review     · at each season's end: repeat the tests, say what went well and what got in the way, adjust what's next.
                Sessions done, home sessions and check-in averages come from the trainer's own records
   Next year  · keeps the finished year and starts a new one from the same purpose and tests
   Rules: test changes are shown as plain numbers, never as good or bad. A client who still needs a clinician's OK is
   flagged and not asked for tests. The plan sits on the client's record, so "Remove personal details", "Delete everything"
   and the locked backup all cover it. Myo sends nothing. The season layout is a common way to plan, not a proven method. */
(function () {
  'use strict';
  const { esc } = OS, B = OS.ptbiz, T = B.kit;
  const { read, edit, card, btn, fld, sel, fd, byId, today, plus, gap, clean, text, dt, val, copy, give, U } = T;
  const LEN = 91, YEAR = LEN * 4;
  const FOCUS = ['Build a base', 'Build strength', 'Build endurance', 'Build muscle', 'Move better', 'Return after a break', 'Get ready for an event', 'Keep it going', 'Recover and reset'];
  const START = ['Build a base', 'Build strength', 'Build endurance', 'Keep it going'];
  const TESTS = [['Resting pulse', 'bpm'], ['Push-ups', 'reps'], ['Plank', 'sec'], ['Sit-to-stand in 30 seconds', 'reps'], ['Six-minute walk', 'm'], ['One-leg balance', 'sec'], ['Waist', ''], ['Body weight', '']];
  const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, first = (c) => c.name.split(' ')[0];
  const unitFor = (d, k, u) => (k === 'Body weight' ? d.set.unit : k === 'Waist' ? (d.set.unit === 'kg' ? 'cm' : 'in') : u);
  const key = (t) => `${t.k}|${t.u}`;
  const y2 = (act, l, data, cls) => btn(act, l, data, cls).replace(`data-act="ptb-${act}"`, `data-act="pty-${act}"`);
  const num = (v) => { const t = String(v == null ? '' : v).trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(t) && +t < 1e5 ? Math.round(+t * 10) / 10 : null; };

  // makes any stored or restored plan safe to use, or null when there is none
  function cleanY(y) {
    if (!y || typeof y !== 'object' || !dt(String(y.start || ''))) return null; const A = (x) => (Array.isArray(x) ? x.filter((q) => q && typeof q === 'object') : []);
    const tests = A(y.tests).map((t) => ({ k: clean(t.k, 40).replace(/\|/g, ' '), u: clean(t.u, 12).replace(/\|/g, ' ') })).filter((t, i, L) => t.k && L.findIndex((q) => q.k === t.k && q.u === t.u) === i).slice(0, 12), S = A(y.seas);
    return {
      start: y.start, why: text(y.why, 500), win: text(y.win, 500), block: text(y.block, 500), help: text(y.help, 400), tests,
      seas: START.map((f, i) => { const s = S[i] || {}; return { f: clean(s.f, 40) || f, goal: clean(s.goal, 160), n: Math.min(14, Math.max(0, Math.round(+s.n) || 0)) }; }),
      evs: A(y.evs).map((e) => ({ id: clean(e.id, 40) || OS.uid(), d: dt(String(e.d || '')), t: clean(e.t, 80) })).filter((e) => e.d && e.t).slice(0, 20),
      res: A(y.res).map((r) => { const v = {}; Object.entries(r.v && typeof r.v === 'object' ? r.v : {}).forEach(([k, x]) => { const q = num(x); if (q != null) v[clean(k, 60)] = q; }); return { i: Math.round(+r.i), d: dt(String(r.d || '')), v, well: text(r.well, 500), hard: text(r.hard, 500), next: text(r.next, 500) }; }).filter((r, i, L) => r.d && r.i >= 0 && r.i <= 4 && L.findIndex((q) => q.i === r.i) === i)
    };
  }
  // where the year is: -1 before it starts, 0 to 3 for the season, 4 when it's over
  const at = (y, on = today()) => { const g = gap(y.start, on); return g < 0 ? -1 : g >= YEAR ? 4 : Math.floor(g / LEN); };
  const span = (y, i) => [plus(y.start, i * LEN), plus(y.start, i * LEN + LEN - 1)];
  const resOf = (y, i) => y.res.find((r) => r.i === i) || null;
  // what to do now: 0 = starting tests, 1 to 4 = that season's review (from a week before it ends), or null
  function due(y, on = today()) { for (let i = 4; i >= 1; i--) if (on >= plus(y.start, i * LEN - 7)) return resOf(y, i) ? null : i; return on >= y.start && y.tests.length && !resOf(y, 0) ? 0 : null; }
  const hold = (c) => !!(c.health && c.health.need && !c.health.ok);
  function stat(d, c, y, i, on = today()) {
    const [a, b] = span(y, i); if (on < a) return null; const to = b < on ? b : on, inn = (x) => x.c === c.id && x.d >= a && x.d <= to, S = d.sess.filter(inn), K = d.checks.filter(inn), wk = Math.floor((gap(a, to) + 1) / 7);
    const avg = (k) => { const L = K.map((x) => x.a[k]).filter((v) => v); return L.length ? L.reduce((p, q) => p + q, 0) / L.length : null; };
    return { done: S.filter((x) => x.st === 'done').length, plan: y.seas[i].n * wk, home: K.reduce((n, x) => n + (x.a.h || 0), 0), checks: K.length, avg: { Sleep: avg('s'), Energy: avg('e'), Soreness: avg('o'), Stress: avg('r'), Eating: avg('f') } };
  }
  // each test from the start to the latest result
  function change(y) { return y.tests.map((t) => { const L = y.res.slice().sort((a, b) => a.i - b.i).filter((r) => r.v[key(t)] != null).map((r) => ({ i: r.i, d: r.d, v: r.v[key(t)] })), a = L[0], z = L[L.length - 1]; return { t, L, by: L.length > 1 ? Math.round((z.v - a.v) * 10) / 10 : null }; }); }
  const signed = (n, u) => (n === 0 ? 'No change' : `${n > 0 ? '+' : '−'}${Math.abs(n)}${u ? ` ${u}` : ''}`);
  const label = (y, on = today()) => { const i = at(y, on); return i < 0 ? `Year starts ${fd(y.start)}` : i > 3 ? 'Year finished' : `Season ${i + 1} of 4`; };

  function todo(d) {
    const out = [], on = today(); d.clients.forEach((c) => { if (c.st !== 'active' || c.anon || !c.year || hold(c)) return; const w = due(c.year, on); if (w != null) out.push({ k: 'year', t: w ? `${c.name}: season ${w} review and tests` : `${c.name}: take their starting tests`, y: c.id }); }); return out;
  }

  /* ── screens ── */
  function clientCard(d, c) {
    if (c.anon) return ''; const y = c.year;
    if (!y) return card('Coaching year', `<p class="small">Plan their year around what matters to them: four seasons, a few simple tests, and a review at the end of each season.</p>${y2('open', 'Plan their year', { id: c.id }, 'sm')}`);
    const i = at(y), w = due(y), s = i >= 0 && i < 4 ? y.seas[i] : null, st = s && stat(d, c, y, i);
    return card('Coaching year', `${y.why ? `<p>${esc(y.why)}</p>` : ''}<p class="small"><b>${esc(label(y))}</b>${s ? `: ${esc(s.f)}${s.goal ? `. ${esc(s.goal)}` : ''}` : ''}${st ? `. ${n1(st.done, 'session')} done this season.` : ''}</p>${w != null && !hold(c) ? `<p class="small">${w ? `Season ${w} is ready to review.` : 'Starting tests haven’t been taken yet.'}</p>` : ''}${y2('open', 'Open their year', { id: c.id }, 'sm')}`);
  }
  const area = (l, n, v, ph, max = 500) => `<label class="field"><span>${l}</span><textarea name="${n}" rows="2" maxlength="${max}" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`;
  function form(d, c) {
    const y = c.year || { start: today(), why: '', win: c.goal || '', tests: [], seas: START.map((f) => ({ f, goal: '', n: 2 })) }, has = (k) => y.tests.some((t) => t.k === k), own = y.tests.filter((t) => !TESTS.some(([k]) => k === t.k)), rows = own.concat([{ k: '', u: '' }, { k: '', u: '' }]).slice(0, Math.max(2, own.length));
    const S = y.seas.map((s, i) => `<fieldset class="ptb-set"><legend>Season ${i + 1}</legend><div class="ptb-two">${sel('Focus', `f${i}`, [...new Set(FOCUS.concat(s.f))].map((f) => [f, f]), s.f)}${fld('Sessions a week with you', `n${i}`, s.n, 'type="number" min="0" max="14"')}</div>${fld('Goal for the season', `g${i}`, s.goal, 'maxlength="160"')}</fieldset>`).join('');
    return `<div class="row">${y2('back', '← Back', { id: c.id })}</div>${card(c.year ? 'Change the plan' : `Plan a year for ${esc(c.name)}`, `<form data-submit="pty-save" data-id="${esc(c.id)}" class="ptb-form" autocomplete="off">
      <h3 class="ptb-day">Start with them</h3><p class="small">Talk these through together and use their words.</p>${area('Why does this matter to them?', 'why', y.why, 'I want to keep hiking with my grandchildren')}${area('What does a good year look like?', 'win', y.win, 'A three-day hike in September without knee trouble')}${area('What could get in the way?', 'block', y.block, 'Busy season at work from March to May')}${area('Who else helps, and with what?', 'help', y.help, 'Physio: knee. Dietitian: eating', 400)}
      <h3 class="ptb-day">Pick a few tests</h3><p class="small">You’ll take these at the start and again after each season. Three or four is plenty. Do them the same way each time.</p><div class="ptb-start">${TESTS.map(([k, u], i) => `<label class="ptb-ck"><input type="checkbox" name="t${i}" ${has(k) ? 'checked' : ''}> ${k} (${esc(unitFor(d, k, u))})</label>`).join('')}</div>
      ${rows.map((t, i) => `<div class="ptb-two">${fld('Your own test', `ok${i}`, t.k, 'maxlength="40"')}${fld('Measured in', `ou${i}`, t.u, 'maxlength="12"')}</div>`).join('')}
      <h3 class="ptb-day">Shape the four seasons</h3><p class="small">Each season is 13 weeks. Change the focus to suit them. You can adjust the plan after every review.</p>${fld('Year starts on', 'start', y.start, 'type="date" required')}${S}
      <div class="row"><button class="btn">${c.year ? 'Save changes' : 'Save the plan'}</button>${y2('back', 'Cancel', { id: c.id })}</div></form>`)}`;
  }
  function reviewForm(d, c, y, i) {
    const r = resOf(y, i) || { v: {} }, st = i ? stat(d, c, y, i - 1) : null, prev = y.res.filter((q) => q.i < i).sort((a, b) => b.i - a.i), was = (t) => { const q = prev.find((x) => x.v[key(t)] != null); return q ? ` (last time ${q.v[key(t)]})` : ''; }, nx = i > 0 && i < 4 ? y.seas[i] : null;
    return card(i ? `Season ${i} review` : 'Starting tests', `${hold(c) ? '<p class="banner"><strong>Wait before testing:</strong> their health answers mean they need a clinician’s OK first.</p>' : ''}<form data-submit="pty-review" data-id="${esc(c.id)}" data-i="${i}" class="ptb-form" autocomplete="off">${st ? statLine(st) : ''}
      <p class="small">Leave out any test that hurts or doesn’t suit them that day. Stop if they have chest pain, feel faint or are unusually short of breath, and get medical help.</p>
      <div class="ptb-two">${y.tests.map((t, k) => fld(`${esc(t.k)}${t.u ? `, ${esc(t.u)}` : ''}${was(t)}`, `v${k}`, r.v[key(t)], 'inputmode="decimal" maxlength="8"')).join('')}${fld('Date', 'd', r.d || today(), `type="date" required max="${today()}"`)}</div>
      ${i ? `${area('What went well?', 'well', r.well, '')}${area('What got in the way?', 'hard', r.hard, '')}${area('What will you change?', 'next', r.next, '')}` : ''}
      ${nx ? `<fieldset class="ptb-set"><legend>Next: season ${i + 1}</legend><div class="ptb-two">${sel('Focus', 'f', [...new Set(FOCUS.concat(nx.f))].map((f) => [f, f]), nx.f)}${fld('Sessions a week with you', 'n', nx.n, 'type="number" min="0" max="14"')}</div>${fld('Goal for the season', 'g', nx.goal, 'maxlength="160"')}</fieldset>` : ''}
      <div class="row"><button class="btn">${i ? 'Save the review' : 'Save the tests'}</button>${U.yrev != null ? y2('rev', 'Cancel', { i: '' }) : ''}</div></form>`);
  }
  const statLine = (s) => `<div class="ptc-a"><span>Sessions <b class="num">${s.done}</b>${s.plan ? ` of ${s.plan} planned` : ''}</span>${s.home ? `<span>On their own <b class="num">${s.home}</b></span>` : ''}${s.checks ? `<span>Check-ins <b class="num">${s.checks}</b></span>` : ''}${Object.entries(s.avg).filter(([, v]) => v != null).map(([k, v]) => `<span>${k} <b class="num">${v.toFixed(1)}</b> of 5</span>`).join('')}</div>`;
  function seasons(d, c, y) {
    const now = at(y); return `<ol class="pty-s">${y.seas.map((s, i) => { const [a, b] = span(y, i), st = stat(d, c, y, i), r = resOf(y, i + 1), E = y.evs.filter((e) => e.d >= a && e.d <= b); return `<li ${i === now ? 'aria-current="step"' : ''}><small>Season ${i + 1}${i === now ? ', now' : ''}</small><b>${esc(s.f)}</b><small>${esc(fd(a))} to ${esc(fd(b))}</small>${s.goal ? `<p>${esc(s.goal)}</p>` : ''}<p class="small">${s.n ? `${n1(s.n, 'session')} a week` : 'Training on their own'}</p>${E.map((e) => `<p class="small"><b>${esc(fd(e.d))}</b> ${esc(e.t)}</p>`).join('')}${st ? `<div class="ptb-np">${statLine(st)}</div>` : ''}${r ? `<p class="small ptb-np">Reviewed ${esc(fd(r.d))} ${y2('rev', 'Open', { i: i + 1 })}</p>` : ''}</li>`; }).join('')}</ol>`;
  }
  function results(y) {
    const C = change(y).filter((x) => x.L.length); if (!C.length) return ''; const cols = [0, 1, 2, 3, 4].filter((i) => C.some((x) => x.L.some((q) => q.i === i)));
    return `<h3 class="ptb-day">Test results</h3><div class="tbl-wrap pty-t" tabindex="0" role="region" aria-label="Test results"><table class="tbl"><thead><tr><th scope="col">Test</th>${cols.map((i) => `<th scope="col">${i ? `After season ${i}` : 'Start'}</th>`).join('')}<th scope="col">Since the first</th></tr></thead><tbody>${C.map((x) => `<tr><th scope="row">${esc(x.t.k)}</th>${cols.map((i) => { const q = x.L.find((r) => r.i === i); return `<td class="num">${q ? `${q.v}${x.t.u ? ` ${esc(x.t.u)}` : ''}` : '–'}</td>`; }).join('')}<td class="num">${x.by == null ? '–' : esc(signed(x.by, x.t.u))}</td></tr>`).join('')}</tbody></table></div><p class="fine">Small changes can be ordinary day-to-day variation.</p>`;
  }
  function view(d) {
    const c = byId(d.clients, U.year); if (!c || c.anon) return ''; const y = c.year; if (!y || U.yed) return form(d, c);
    const w = due(y), show = U.yrev != null ? U.yrev : hold(c) ? null : w, revs = y.res.filter((r) => r.i && (r.well || r.hard || r.next)).sort((a, b) => b.i - a.i), over = at(y) > 3 || !!resOf(y, 4), P = (l, t) => (t ? `<p><b>${l}</b><br>${esc(t)}</p>` : '');
    return `<div class="row ptb-np">${T.btn('client', `← ${esc(c.name)}`, { id: c.id })}${y2('edit', 'Change the plan')}${y2('copy', 'Copy for client')}${T.btn('print', 'Print or save as PDF')}${y2('ics', 'Add reviews to my calendar')}</div>
      ${hold(c) ? '<p class="banner ptb-np"><strong>Waiting for a clinician’s OK.</strong> Myo won’t ask for tests until you record it on their page.</p>' : ''}
      ${show != null ? `<div class="ptb-np">${reviewForm(d, c, y, show)}</div>` : ''}
      <section class="card ptb-inv"><div class="card-h"><h2>${esc(c.name)}’s year</h2><span class="muted small">${esc(label(y))}</span></div>${P('Why it matters', y.why)}${P('A good year', y.win)}${P('What could get in the way', y.block)}${P('Who else helps', y.help)}${seasons(d, c, y)}${results(y)}</section>
      <div class="ptb-np">${over ? card('Next year', `<p class="small">This keeps the finished year and starts a new one from today, with the same purpose and tests.</p>${y2('renew', 'Start the next year', {}, 'sm')}`) : ''}
      ${revs.length ? card('What you said in reviews', revs.map((r) => `<h3 class="ptb-day">Season ${r.i}</h3>${P('Went well', r.well)}${P('Got in the way', r.hard)}${P('Changing', r.next)}`).join('')) : ''}
      ${card('Dates to plan around', `${y.evs.length ? `<ul class="ptb-todo">${y.evs.slice().sort((a, b) => a.d.localeCompare(b.d)).map((e) => `<li><span><b>${esc(e.t)}</b><small>${esc(fd(e.d))}</small></span>${y2('unev', 'Remove', { id: e.id })}</li>`).join('')}</ul>` : ''}<form data-submit="pty-ev" class="ptb-form row">${fld('What', 't', '', 'required maxlength="80" placeholder="Holiday, race, busy month"')}${fld('Date', 'd', '', 'type="date" required')}<button class="btn ghost sm">Add</button></form>`)}
      ${(c.years || []).length ? card('Earlier years', c.years.map((p) => `<h3 class="ptb-day">From ${esc(fd(p.start))}</h3>${P('Why it mattered', p.why)}${results(p)}`).join('')) : ''}
      <p class="fine">Seasons are a common way to plan training. This layout hasn’t been tested in a study, so use your own judgment.</p>${y2('drop', 'Delete this year’s plan')}</div>`;
  }
  // what the client gets: their purpose, seasons and results. Never the trainer's notes, limits or reviews
  function forClient(d, c) {
    const y = c.year, C = change(y).filter((x) => x.L.length); return [`${first(c)}’s year${d.set.name ? ` with ${d.set.name}` : ''}`, y.why && `Why it matters: ${y.why}`, y.win && `A good year: ${y.win}`, '', ...y.seas.map((s, i) => `Season ${i + 1}, ${fd(span(y, i)[0])} to ${fd(span(y, i)[1])}: ${s.f}${s.goal ? `. ${s.goal}` : ''}${s.n ? ` (${n1(s.n, 'session')} a week)` : ''}`), ...(C.length ? ['', 'Tests:', ...C.map((x) => `${x.t.k}: ${x.L.map((q) => q.v).join(' → ')}${x.t.u ? ` ${x.t.u}` : ''}`)] : [])].filter((x, i) => x || (x === '' && i > 2)).join('\n');
  }

  /* ── actions ── */
  const act = (n, f) => OS.act(`pty-${n}`, f), top = () => { const m = document.getElementById('main'); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };
  const me = (d) => byId(d.clients, U.year), mine = (fn, msg) => edit((d) => { const c = me(d); if (!c || !c.year) return false; return fn(c.year, c, d); }, msg);
  act('open', (el) => { U.log = null; U.inv = null; U.edit = null; U.tab = 'clients'; U.client = U.year = el.dataset.id; U.yed = false; U.yrev = null; OS.render(); top(); });
  act('back', () => { const c = me(read()); if (!c || !c.year) U.year = null; U.yed = false; OS.render(); top(); });
  act('edit', () => { U.yed = true; U.yrev = null; OS.render(); top(); });
  act('rev', (el) => { U.yrev = el.dataset.i === '' ? null : Math.min(4, Math.max(0, +el.dataset.i || 0)); OS.render(); top(); });
  act('save', (f) => {
    const start = dt(val(f, 'start')); if (!start) return; const d0 = read(), tests = []; TESTS.forEach(([k, u], i) => { if (f.elements[`t${i}`].checked) tests.push({ k, u: unitFor(d0, k, u) }); }); for (let i = 0; f.elements[`ok${i}`]; i++) { const k = clean(val(f, `ok${i}`), 40); if (k) tests.push({ k, u: clean(val(f, `ou${i}`), 12) }); }
    const c0 = me(d0); if (!c0) return; const old = c0.year || {}; if ((old.tests || []).some((t) => old.res.some((r) => r.v[key(t)] != null) && !tests.some((q) => q.k === t.k && q.u === t.u)) && !window.confirm('A test with results is no longer in the plan. Its results will be hidden here but stay under Progress. Save anyway?')) return;
    U.yed = false; edit((d) => { const c = me(d); if (!c) return false; c.year = cleanY({ ...old, start, why: val(f, 'why'), win: val(f, 'win'), block: val(f, 'block'), help: val(f, 'help'), tests, seas: START.map((_, i) => ({ f: val(f, `f${i}`), goal: val(f, `g${i}`), n: val(f, `n${i}`) })) }); }, 'Plan saved'); top();
  });
  act('review', (f) => {
    const i = +f.dataset.i, day = dt(val(f, 'd')), y0 = (me(read()) || {}).year; if (!y0 || !(i >= 0 && i <= 4)) return; if (!day || day > today()) { OS.toast('Pick a date that isn’t in the future.'); return; }
    const v = {}; let bad = null; y0.tests.forEach((t, k) => { const s = val(f, `v${k}`).trim(); if (!s) return; const n = num(s); if (n == null) bad = t.k; else v[key(t)] = n; }); if (bad) { OS.toast(`Type ${bad} as a number.`); return; } if (!i && !Object.keys(v).length) { OS.toast('Fill in at least one test.'); return; }
    U.yrev = null; mine((y, c) => {
      const old = resOf(y, i), M = (c.meas || []).filter((m) => !(old && m.d === old.d && old.v[`${m.k}|${m.u}`] === m.v) && !(m.d === day && v[`${m.k}|${m.u}`] != null)); y.tests.forEach((t) => { if (v[key(t)] != null) M.push({ k: t.k, u: t.u, v: v[key(t)], d: day }); }); c.meas = M.slice(-400);
      // results of tests no longer in the plan stay with the record
      const keep = {}; if (old) Object.entries(old.v).forEach(([k, x]) => { if (!y.tests.some((t) => key(t) === k)) keep[k] = x; });
      y.res = y.res.filter((r) => r.i !== i).concat({ i, d: day, v: { ...keep, ...v }, well: text(val(f, 'well'), 500), hard: text(val(f, 'hard'), 500), next: text(val(f, 'next'), 500) }); if (i > 0 && i < 4) y.seas[i] = { f: clean(val(f, 'f'), 40), goal: clean(val(f, 'g'), 160), n: val(f, 'n') }; c.year = cleanY(y);
    }, i ? 'Review saved' : 'Tests saved'); top();
  });
  act('ev', (f) => { const t = clean(val(f, 't')), d0 = dt(val(f, 'd')); if (!t || !d0) return; mine((y) => { y.evs.push({ id: OS.uid(), d: d0, t }); }, 'Added'); });
  act('unev', (el) => mine((y) => { y.evs = y.evs.filter((e) => e.id !== el.dataset.id); }, 'Removed'));
  act('renew', () => { if (!window.confirm('Keep this year and start the next one from today?')) return; U.yed = true; U.yrev = null; mine((y, c) => { c.years = [y].concat(c.years || []).slice(0, 10); c.year = cleanY({ start: today(), why: y.why, help: y.help, tests: y.tests, seas: y.seas.map((s) => ({ f: s.f, n: s.n })) }); }, 'New year started'); top(); });
  act('drop', () => { if (!window.confirm('Delete this plan and its reviews? Test results stay under Progress. This can’t be undone.')) return; mine((y, c) => { delete c.year; U.year = null; }, 'Plan deleted'); top(); });
  act('copy', () => { const d = read(), c = me(d); if (c && c.year) copy(forClient(d, c), 'Copied. Paste it into a message. Your review notes aren’t in it.'); });
  act('ics', () => { const d = read(), c = me(d); if (!c || !c.year || !OS.care || !OS.care.ics) return; const L = [1, 2, 3, 4].map((i) => ({ i, d: span(c.year, i - 1)[1] })).filter((x) => x.d >= today()); if (!L.length) { OS.toast('Every review date has passed.'); return; } give('season-reviews.ics', OS.care.ics(L.map((x) => ({ uid: `pty-${c.id}-${c.year.start}-${x.i}`, d: x.d, title: `Season ${x.i} review: ${c.name}`, desc: 'Open Trainer business in Myo, then their coaching year.', alarm: 0 }))), 'text/calendar'); });

  // the example business: one client, part-way through a year
  function sample(d) {
    const c = d.clients[0], s = plus(today(), -88); if (!c) return; c.year = cleanY({ start: s, why: 'To keep up with my family on long hikes.', win: 'A three-day hike without stopping early.', block: 'Work is busiest in spring.', help: 'Physio: knee.', tests: [{ k: 'Resting pulse', u: 'bpm' }, { k: 'Push-ups', u: 'reps' }, { k: 'Six-minute walk', u: 'm' }], seas: [{ f: 'Build a base', goal: 'Train every week', n: 1 }, { f: 'Build strength', goal: 'Squat own body weight', n: 2 }, { f: 'Build endurance', goal: 'Hike 12 miles', n: 2 }, { f: 'Keep it going', goal: 'The three-day hike', n: 1 }], evs: [{ id: 'ev', d: plus(s, 300), t: 'Three-day hike' }], res: [{ i: 0, d: s, v: { 'Resting pulse|bpm': 68, 'Push-ups|reps': 9, 'Six-minute walk|m': 520 } }] });
  }
  OS.ptyear = { cleanY, at, span, due, stat, change, label, todo, clientCard, view, forClient, sample, hold };
})();
