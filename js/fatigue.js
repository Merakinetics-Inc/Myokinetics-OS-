/* ═══ MYO — FATIGUE MANAGER: the whole day's load, and what it means for today's training ═══
   Signals  · sleep, HRV, resting pulse, stress and energy check-ins, speed tests, work, care, drinks, food, illness, finished
              tasks, training and anything the member logs (minutes × effort). Each adds points to one of two sides:
              nervous system (sleep, stress, focus, speed) or body (physical work, soreness, fuel)
   Plan     · fewer sets when the body is tired, lighter weights and an effort cap when the nervous system is. It can only
              ease a session, never add to it. Ill or recovering from surgery means no plan at all
   Automatic· when on, exercises with no finished set are eased as the day changes. One tap puts the plan back, and an eased day
              never counts as a reason to go heavier or lighter next time
   Week     · days easy or hard in a row, a lighter week when several are low, and a clinician if it doesn't lift
   Honesty  · central nervous system fatigue can't be measured at home. This is an estimate from signs, its points are
              starting values, and it hasn't been tested in a trial. The acute:chronic workload ratio isn't used
   Privacy: this device only (localStorage "myo-fatigue"), in "Download my data", removed by "Delete my data". Never sent
   to Myo AI. */
(function () {
  'use strict';
  const { esc, dayKey, addDays, clamp, uid } = OS, KEY = 'myo-fatigue', today = () => dayKey(), back = (n, k = today()) => dayKey(addDays(new Date(`${k}T12:00`), -n));
  const num = (v) => (v == null || v === '' || !Number.isFinite(+v) ? null : +v), txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').trim().slice(0, n), isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, safe = (f, d) => { try { const v = f(); return v == null ? d : v; } catch { return d; } }, med = (a) => { const b = a.slice().sort((x, y) => x - y), h = b.length >> 1; return b.length ? (b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2) : null; };
  // [key, name, side, effort the form starts at]
  const KINDS = [['sport', 'Sport or cardio', 'b', 6], ['lift', 'Extra strength work', 'b', 7], ['labor', 'Physical work or chores', 'b', 4], ['feet', 'Walking or on my feet', 'b', 2], ['focus', 'Focused work, study or meetings', 'n', 5], ['drive', 'Driving or travel', 'n', 4], ['care', 'Looking after others', 'n', 5], ['tense', 'Conflict or a stressful event', 'n', 8], ['calm', 'A nap or real rest', 'r', 0]];
  const kind = (k) => KINDS.find((x) => x[0] === k);
  function shape(o) {
    o = o && typeof o === 'object' ? o : {}; const N = (v, a, b) => { const x = num(v); return x == null ? null : clamp(x, a, b); };
    return { v: 1, auto: o.auto !== false, off: isDay(o.off) ? o.off : null, light: isDay(o.light) ? o.light : null, hand: isDay(o.hand) ? o.hand : null, acts: (Array.isArray(o.acts) ? o.acts : []).filter((a) => a && isDay(a.d) && kind(a.k) && num(a.min) > 0).slice(-1200).map((a) => ({ id: String(a.id || uid()), d: a.d, t: /^\d\d:\d\d$/.test(a.t) ? a.t : '', k: a.k, min: clamp(+a.min, 1, 1440), eff: clamp(num(a.eff) || 0, 0, 10) })),
      feel: Object.fromEntries(Object.entries(o.feel && typeof o.feel === 'object' && !Array.isArray(o.feel) ? o.feel : {}).filter(([d, f]) => isDay(d) && f && typeof f === 'object').slice(-120).map(([d, f]) => [d, { sore: N(f.sore, 0, 10), push: N(f.push, 0, 10), ill: !!f.ill }])),
      days: Object.fromEntries(Object.entries(o.days && typeof o.days === 'object' && !Array.isArray(o.days) ? o.days : {}).filter(([d, x]) => isDay(d) && x && num(x.n) != null && num(x.b) != null).slice(-180).map(([d, x]) => [d, { n: clamp(+x.n, 0, 100), b: clamp(+x.b, 0, 100) }])) };
  }
  const read = () => { try { return shape(JSON.parse(localStorage.getItem(KEY))); } catch { return shape(); } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { OS.toast('This device is out of room, so that wasn’t saved.'); return false; } };

  /* ── load: minutes × effort (0 to 10), the session-RPE method ── */
  const doneSets = (S) => ((S && S.exercises) || []).flatMap((e) => (e.sets || []).filter((x) => x.done));
  function loads(s, f, k) {
    const b = {}, n = {}, put = (o, d, v) => { o[d] = (o[d] || 0) + v; };
    f.acts.forEach((a) => { const K = kind(a.k); if (K[2] === 'b') put(b, a.d, a.min * a.eff); else if (K[2] === 'n') put(n, a.d, a.min * a.eff); });
    const own = { ...b }; ((s.training && s.training.log) || []).forEach((l) => { if (l && isDay(l.date) && l.date < k) put(b, l.date, (num(l.min) || (num(l.sets) || 0) * 3) * 6); });
    const usual = med(Array.from({ length: 28 }, (_, i) => b[back(i + 1, k)] || 0).filter((v) => v > 0)), hist = Array.from({ length: 28 }, (_, i) => b[back(i + 1, k)]).filter((v) => v > 0).length;
    return { b, n, own, usual: hist >= 4 ? Math.max(150, usual) : 300, known: hist >= 4 };
  }

  /* ── every sign that counts today: { side, pts, t (words), go } ── */
  function signs(s, f, k = today()) {
    const out = [], seen = new Set(), add = (key, side, pts, t, go) => { seen.add(key); if (pts > 0) out.push({ k: key, side, pts: Math.round(pts), t, go }); }, V = s.vitals || {}, F = f.feel[k] || {}, L = loads(s, f, k);
    const sl = num(V.sleepH); if (sl != null) add('sleep', 'n', sl >= 7 ? 0 : sl >= 6 ? 10 : sl >= 5 ? 20 : 35, `You slept ${sl.toFixed(1)} hours`, 'sleep');
    const h = num(V.hrv), hb = num(V.hrvBase); if (h && hb) { const c = (h / hb - 1) * 100; add('hrv', 'n', c <= -15 ? 16 : c <= -5 ? 8 : 0, `Heart rate variability is ${Math.round(-c)}% under your usual`, 'wearables'); }
    const r = num(V.rhr), rb = num(V.rhrBase); if (r && rb) add('rhr', 'n', r - rb >= 10 ? 15 : r - rb >= 5 ? 8 : 0, `Resting pulse is ${Math.round(r - rb)} above your usual`, 'wearables');
    const m = (((s.life || {}).mood) || {})[k] || {}, st = num(m.stress), en = num(m.energy); if (st != null) add('stress', 'n', st >= 5 ? 15 : st >= 4 ? 8 : 0, 'You marked stress as high', 'mind'); if (en != null) add('energy', 'n', en <= 1 ? 18 : en <= 2 ? 10 : 0, 'You marked energy as low', 'mind');
    if (F.push != null) add('push', 'n', F.push <= 3 ? 20 : F.push <= 5 ? 10 : 0, 'You don’t feel ready to push', ''); if (F.sore != null) add('sore', 'b', F.sore >= 4 ? Math.min(35, (F.sore - 3) * 5) : 0, `Soreness ${F.sore} out of 10`, '');
    let tests = 0; safe(() => OS.neuromotor.readiness(s).rows, []).forEach((x) => { if (['tap', 'rt', 'jump', 'bar'].includes(x.k) && x.lv != null) { const p = Math.min(30 - tests, x.lv === 0 ? 16 : x.lv === 0.5 ? 8 : 0); tests += p; add(x.k, 'n', p, `${x.name}: ${String(x.label).toLowerCase()}`, 'neuromotor'); } });
    let mind = L.n[k] || 0; const W = safe(() => OS.areas.logs('work'), []).slice(-1)[0], wd = new Date(`${k}T12:00`).getDay();
    if (!mind && W && isDay(W.d) && W.d >= back(7, k) && num(W.hours) > 0 && wd > 0 && wd < 6) mind = (num(W.hours) / 5) * 60 * 4;   // a typical workday, only when nothing was logged today
    const T = safe(() => OS.secretary.read().tasks, []).filter((x) => x && x.done === k).reduce((a, x) => a + (num(x.est) || 15), 0); mind += T * 3;
    if (mind > 0) add('mind', 'n', clamp((mind - 600) / 75, 0, 20), 'A lot of focused or tense time today', '');
    const dr = safe(() => OS.areas.logs('substances'), []).filter((e) => e && (e.d === back(1, k))).reduce((a, e) => a + (num(e.drinks) || 0), 0); if (dr) add('drink', 'n', dr >= 5 ? 15 : dr >= 2 ? 8 : 0, `${dr} drinks yesterday`, 'substances');
    const own = L.own[k] || 0; if (own) add('work', 'b', clamp((own / L.usual) * 12, 0, 30), 'You’ve already done physical work today', ''); const res = (((L.b[back(1, k)] || 0) * 0.5 + (L.b[back(2, k)] || 0) * 0.25 + (L.b[back(3, k)] || 0) * 0.125) / (L.usual * 0.875)); if (L.known) add('recent', 'b', clamp((res - 1) * 20, 0, 25), 'The last three days were harder than usual', 'training');
    const Y = safe(() => s.nutrition.meals[back(1, k)], []), kc = Y.reduce((a, x) => a + (num(x.kcal) || 0), 0), tk = safe(() => OS.targets(s.profile).kcal, 0); if (Y.length >= 2 && tk) add('fuel', 'b', kc < tk * 0.6 ? 8 : 0, 'You logged much less food than usual yesterday', 'fuel');
    const rest = f.acts.filter((a) => a.d === k && a.k === 'calm').reduce((a, x) => a + x.min, 0); if (rest >= 15) out.push({ k: 'calm', side: 'n', pts: -Math.min(8, Math.round(rest / 5)), t: `${rest} minutes of real rest`, go: '' });
    return { out, seen, ill: !!F.ill, load: L, mind, phys: own };
  }

  /* ── the plan ── */
  const lvl = (v) => (v >= 75 ? 0 : v >= 60 ? 1 : v >= 40 ? 2 : 3), VOL = [1, 0.85, 0.67, 0.5], INT = [1, 1, 0.95, 0.9], CAP = [null, 8, 7, 6];
  function plan(s, f = read(), k = today()) {
    const G = signs(s, f, k), side = (q) => clamp(100 - G.out.filter((x) => x.side === q).reduce((a, x) => a + x.pts, 0), 0, 100), n = side('n'), b = side('b'), felt = ['sleep', 'push', 'sore', 'energy', 'stress'].some((x) => G.seen.has(x)), R = safe(() => OS.procedure.recovery(s), null), P = { n, b, signs: G.out.sort((x, y) => y.pts - x.pts), seen: G.seen.size, enough: G.seen.size >= 2 && felt, mind: G.mind, phys: G.phys, usual: G.load.usual, vol: 1, int: 1, cap: null, state: 'go' };
    const off = OS.control && !OS.control.on('fatigue') ? OS.control.why('fatigue') : '';
    if (R && R.phase === 'recovering') return { ...P, state: 'hold', head: 'Training is paused', say: 'You’re recovering from surgery. Your surgical team decides when you train again.' };
    if (G.ill) return { ...P, state: 'hold', head: 'Rest today', say: 'You marked that you’re ill. Leave training until you feel well. With a fever, chest pain, trouble breathing or fainting, get medical help.' };
    if (off) return { ...P, state: 'off', head: 'Stopped', say: `This model is stopped in the Control room. ${off}` };
    if (!P.enough) return { ...P, state: 'none', head: 'Not enough to go on', say: 'Answer the two quick questions, or connect sleep, and Myo can adjust today.' };
    const ln = lvl(n), lb = lvl(b), light = f.light && f.light >= k; P.vol = Math.min(VOL[lb], ln === 3 ? 0.67 : 1, light ? 0.6 : 1); P.int = INT[ln]; P.cap = CAP[Math.max(ln, lb === 3 ? 2 : lb === 2 ? 1 : 0)]; if (light && !P.cap) P.cap = 7;
    P.state = ln === 3 && lb === 3 ? 'rest' : P.vol < 1 || P.int < 1 || P.cap ? 'ease' : 'go';
    P.head = P.state === 'rest' ? 'A rest day would do more' : P.state === 'ease' ? 'Ease off today' : 'Train as planned'; const bits = [P.vol < 1 ? `about ${Math.round((1 - P.vol) * 100)}% fewer sets` : '', P.int < 1 ? `${Math.round((1 - P.int) * 100)}% lighter` : '', P.cap ? `stop at effort ${P.cap} of 10` : ''].filter(Boolean);
    P.say = P.state === 'go' ? 'Nothing today says to hold back.' : `${bits.join(', ')}.`.replace(/^./, (c) => c.toUpperCase()) + (light ? ' You’re in a lighter week.' : ''); return P;
  }

  /* ── easing a session. Only exercises with no finished set change, and the original is kept beside them ── */
  const fresh = (e) => !(e.sets || []).some((x) => x.done), xd = (e) => (OS.exlib ? (e.xd && OS.exlib.byId(e.xd)) || OS.exlib.find(e.name) : null);
  function restore(S) { let n = 0; ((S && S.exercises) || []).forEach((e) => { if (e.eased && Array.isArray(e.eased.sets) && fresh(e)) { e.sets = e.eased.sets.map((x) => ({ ...x })); delete e.eased; n++; } }); return n; }
  function ease(S, P, k = today()) {
    let cut = 0, touched = 0; if (P.vol >= 1 && P.int >= 1) return { cut, touched };
    ((S && S.exercises) || []).forEach((e) => {
      if (!fresh(e) || e.eased || !(e.sets || []).length) return; const n = e.sets.length, hold = e.target && e.target.unit === 's', x = xd(e) || {}, keep = P.vol >= 1 ? n : n >= 3 ? Math.max(1, Math.min(n - 1, Math.round(n * P.vol))) : P.vol <= 0.5 ? Math.max(1, n - 1) : n, inc = hold ? 5 : e.target && e.target.unit === 'kg' ? 1.25 : 2.5;
      const w = (v) => { const q = num(v); if (q == null || q <= 0 || P.int >= 1) return v; if (x.assist) return Math.max(q + inc, Math.round((q * (2 - P.int)) / inc) * inc); return Math.max(inc, Math.min(q - (q > inc ? inc : 0), Math.round((q * P.int) / inc) * inc)); }, sets = e.sets.slice(0, keep).map((q) => ({ ...q, w: w(q.w) }));
      if (keep === n && sets.every((q, i) => q.w === e.sets[i].w)) return; e.eased = { d: k, sets: e.sets.map((q) => ({ ...q })) }; e.sets = sets; cut += n - keep; touched++;
    });
    return { cut, touched };
  }
  const saved = (S, k) => !!S && S.saved === k;
  // brings today's session in line with today's plan; safe to call any time
  function sync(render) {
    const s = OS.state, f = read(), k = today(), S = s && s.training && s.training.session; if (!S || !Array.isArray(S.exercises)) return null; const P = plan(s, f, k), want = (f.auto || f.hand === k) && f.off !== k && ['ease', 'rest'].includes(P.state) && !saved(S, k);
    const sig = (x) => JSON.stringify(x.exercises.map((e) => [e.eased ? 1 : 0, e.sets.map((q) => q.w)])), T = JSON.parse(JSON.stringify(S)); if (!saved(S, k)) restore(T); if (want) ease(T, P, k);
    if (sig(T) !== sig(S)) OS.update((q) => { if (!saved(q.training.session, k)) restore(q.training.session); if (want) ease(q.training.session, P, k); }, { render: !!render, keepSample: true });
    if (P.enough && !s.sample) { const d = f.days[k]; if (!d || d.n !== P.n || d.b !== P.b) { f.days[k] = { n: P.n, b: P.b }; write(f); } } return P;
  }
  function trend(f = read(), k = today()) { const L = Array.from({ length: 14 }, (_, i) => f.days[back(13 - i, k)] || null), low = (x) => x && Math.min(x.n, x.b) < 60, w = L.slice(7), n7 = w.filter(low).length, n14 = L.filter(low).length; return { L, n7, n14, light: n7 >= 4, care: n14 >= 10 }; }

  /* ── drawing ── */
  const btn = (a, l, x = '', c = 'btn ghost sm') => `<button type="button" class="${c}" data-act="ftg-${a}" ${x}>${l}</button>`, card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const changed = (s) => { const S = s.training.session, E = S.exercises.filter((e) => e.eased && e.eased.d === today()); return { n: E.length, cut: E.reduce((a, e) => a + e.eased.sets.length - e.sets.length, 0) }; };
  function banner(s) {   // on the Training page
    const f = read(), P = plan(s, f), C = changed(s); if (P.state === 'off') return ''; const why = P.signs.filter((x) => x.pts > 0).slice(0, 2).map((x) => x.t.toLowerCase()).join(', ');
    return `<section class="card ftg-b" role="status"><div><b>${esc(P.head)}</b><p class="small">${esc(P.say)}${why && P.state !== 'go' ? ` ${esc(why[0].toUpperCase() + why.slice(1))}.` : ''}${C.n ? ` Myo changed ${n1(C.n, 'exercise')}${C.cut ? ` and took out ${n1(C.cut, 'set')}` : ''}.` : ''}</p></div><div class="row">${C.n ? btn('undo', 'Use the full plan') : f.off === today() && ['ease', 'rest'].includes(P.state) ? btn('redo', 'Ease it again') : !f.auto && ['ease', 'rest'].includes(P.state) && !saved(s.training.session, today()) ? btn('apply', 'Ease this session') : ''}<a class="btn ghost sm" href="#fatigue">${P.state === 'none' ? 'Answer now' : 'Why'}</a></div></section>`;
  }
  const meter = (l, v, say) => `<div class="ftg-m"><div><span>${l}</span><b class="num">${v}</b></div><i role="img" aria-label="${l} ${v} out of 100"><em style="width:${v}%"></em></i><small>${say}</small></div>`, word = (v) => (v >= 75 ? 'Fresh' : v >= 60 ? 'A little tired' : v >= 40 ? 'Tired' : 'Very tired');
  function view(s) {
    const f = read(), k = today(), P = plan(s, f, k), F = f.feel[k] || {}, A = f.acts.filter((a) => a.d === k).sort((a, b) => a.t.localeCompare(b.t)), C = changed(s), T = trend(f, k), opt = (v, L) => L.map(([x, t]) => `<option value="${x}" ${v != null && +v === x ? 'selected' : ''}>${t}</option>`).join(''), now = new Date(), dl = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return `${OS.ui.head('Training', 'Fatigue manager', 'Everything your day asks of you, and what it means for today’s training.')}<div class="cel ptb ftg">
      <section class="card"><div class="card-h"><h2>${esc(P.head)}</h2></div><p>${esc(P.say)}</p>${P.enough ? `<div class="ftg-ms">${meter('Nervous system', P.n, word(P.n))}${meter('Body', P.b, word(P.b))}</div>` : ''}${C.n ? `<p>Myo eased ${n1(C.n, 'exercise')}${C.cut ? ` and took out ${n1(C.cut, 'set')}` : ''}.</p>` : ''}<div class="row"><a class="btn sm" href="#training">Open today’s session</a>${C.n ? btn('undo', 'Use the full plan') : f.off === k && ['ease', 'rest'].includes(P.state) ? btn('redo', 'Ease it again') : !f.auto && ['ease', 'rest'].includes(P.state) && !saved(s.training.session, k) ? btn('apply', 'Ease this session') : ''}</div></section>
      ${card('How do you feel now?', `<form data-submit="ftg-feel" class="ptb-form"><div class="ptb-two"><label class="field"><span>How ready are you to push?</span><select name="push"><option value="">Choose</option>${opt(F.push, [[9, 'Very ready'], [7, 'Ready'], [5, 'Not sure'], [3, 'Not really'], [1, 'Not at all']])}</select></label><label class="field"><span>How sore are you?</span><select name="sore"><option value="">Choose</option>${opt(F.sore, [[0, 'Not sore'], [3, 'A little'], [5, 'Fairly sore'], [7, 'Very sore'], [9, 'It hurts to move']])}</select></label></div><label class="ptb-ck"><input type="checkbox" name="ill" ${F.ill ? 'checked' : ''}> I’m ill today</label><button class="btn sm">Save</button></form>`)}
      ${card('What your day has asked', `${P.signs.length ? `<ul class="ptb-todo">${P.signs.map((x) => `<li><span><b>${esc(x.t)}</b><small>${x.pts > 0 ? `${x.side === 'n' ? 'Nervous system' : 'Body'}, −${x.pts}` : `Nervous system, +${-x.pts}`}</small></span>${x.go && OS.views[x.go] ? `<a class="btn ghost sm" href="#${x.go}">Open</a>` : ''}</li>`).join('')}</ul>` : `<p>${P.seen ? 'Nothing is pulling you down right now.' : 'No signs yet today.'}</p>`}
        ${A.length ? `<h3 class="ptb-day">Logged today</h3><ul class="ptb-todo">${A.map((a) => `<li><span><b>${kind(a.k)[1]}</b><small>${a.t ? `${a.t}, ` : ''}${a.min} minutes${a.k === 'calm' ? '' : `, effort ${a.eff} of 10`}</small></span>${btn('del', 'Remove', `data-id="${esc(a.id)}"`)}</li>`).join('')}</ul>` : ''}
        <h3 class="ptb-day">Add something</h3><form data-submit="ftg-add" class="ptb-form"><div class="ptb-two"><label class="field"><span>What</span><select name="k" data-change="ftg-kind">${KINDS.map(([x, l]) => `<option value="${x}">${l}</option>`).join('')}</select></label><label class="field"><span>Minutes</span><input name="min" inputmode="numeric" required></label><label class="field"><span>How hard, 0 to 10</span><input name="eff" type="number" min="0" max="10" step="1" value="6"></label><label class="field"><span>When</span><input name="t" type="time" value="${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}"></label></div><button class="btn sm">Add</button></form><p class="small">Sleep, wearables, check-ins, tests, work hours, drinks, food, finished tasks and saved workouts count by themselves when Myo has them. Don’t add those twice.</p>`)}
      ${card('Your last two weeks', `${T.L.some(Boolean) ? `<div class="ftg-w" role="img" aria-label="The lower of the two scores on each of the last 14 days">${T.L.map((x, i) => { const v = x ? Math.min(x.n, x.b) : null, d = new Date(`${back(13 - i, k)}T12:00`); return `<div title="${v == null ? 'No score' : `${v} out of 100`}"><i><em class="${v != null && v < 60 ? 'low' : ''}" style="height:${v == null ? 0 : Math.max(4, v)}%"></em></i><small>${dl[d.getDay()][0]}</small></div>`; }).join('')}</div><p class="small">The lower of your two scores each day. Striped bars are under 60.</p>` : '<p>Your days build up here once Myo has enough to score them.</p>'}
        ${f.light && f.light >= k ? `<p><b>Lighter week</b> until ${esc(OS.fmtDate(f.light))}: about 40% fewer sets.</p>${btn('lightx', 'End it now')}` : T.light ? `<p><b>${T.n7} of the last 7 days were low.</b> A lighter week may help more than pushing on.</p>${btn('light', 'Make the next 7 days lighter', '', 'btn sm')}` : btn('light', 'Plan a lighter week')}${T.care ? `<p>You’ve been low on ${T.n14} of the last 14 days. If rest isn’t helping, see a clinician: tiredness that lasts has many causes.</p>${OS.views.careplan ? '<a class="btn ghost sm" href="#careplan">Find care</a>' : ''}` : ''}`)}
      ${card('Automatic changes', `<label class="ptb-ck"><input type="checkbox" data-change="ftg-auto" ${f.auto ? 'checked' : ''}> Ease my session as my day changes</label><p class="small">Myo only eases. It never adds sets or weight, never touches an exercise you’ve started, and you can put the plan back in one tap.</p>`)}
      <section class="card"><details><summary>How it works, and what it can’t know</summary><ul><li>Two scores start at 100. Each sign takes points off one of them. Under 75 trims, under 60 trims more, under 40 cuts about half the sets.</li><li>A tired body means fewer sets. A tired nervous system means lighter weights and a lower effort limit.</li><li>Nobody can measure central nervous system fatigue at home. This is an estimate from signs that often go with it.</li><li>The points are starting values. They haven’t been tested in a trial or checked against a lab.</li></ul><p class="small">Sources: ${[['how you feel tracks training stress better than most devices', 26423706], ['minutes times effort as a measure of load', 29163016], ['mental fatigue makes exercise feel harder', 19131473], ['and affects endurance more than strength', 28044281], ['short sleep lowers performance', 35708888], ['more weekly sets build more muscle, up to a point', 27433992], ['coaches’ agreement on lighter weeks', 37730925], ['overtraining, and when to see a doctor', 23247672], ['why Myo doesn’t use the acute to chronic ratio', 32502973]].map(([t, i]) => `<a href="https://pubmed.ncbi.nlm.nih.gov/${i}/" target="_blank" rel="noopener">${t}</a>`).join(', ')}.</p></details></section></div>`;
  }
  OS.register('fatigue', { title: 'Fatigue manager', icon: 'fatigue', render: view });

  /* ── actions ── */
  const act = (n, f) => OS.act(`ftg-${n}`, f), edit = (fn, msg) => { const d = read(); fn(d); if (write(shape(d)) && msg) OS.toast(msg); sync(false); OS.render(); };
  act('feel', (f) => { const E = f.elements; edit((d) => { d.feel[today()] = { push: E.push.value === '' ? null : +E.push.value, sore: E.sore.value === '' ? null : +E.sore.value, ill: E.ill.checked }; }, 'Saved'); });
  act('add', (f) => { const E = f.elements, m = num(String(E.min.value).replace(',', '.')), k = E.k.value; if (!(m > 0 && m <= 1440)) { OS.toast('Type the minutes as a number.'); E.min.focus(); return; } edit((d) => { d.acts.push({ id: uid(), d: today(), t: E.t.value, k, min: m, eff: k === 'calm' ? 0 : clamp(num(E.eff.value) || 0, 0, 10) }); }, 'Added'); });
  OS.change('ftg-kind', (el) => { const e = el.form.elements.eff; e.value = kind(el.value)[3]; e.disabled = el.value === 'calm'; });
  act('del', (el) => edit((d) => { d.acts = d.acts.filter((a) => a.id !== el.dataset.id); }, 'Removed'));
  act('undo', () => edit((d) => { d.off = today(); d.hand = null; }, 'Your full plan is back for today')); act('redo', () => edit((d) => { d.off = null; if (!d.auto) d.hand = today(); }, 'Eased again')); OS.change('ftg-auto', (el) => edit((d) => { d.auto = el.checked; d.off = null; }, el.checked ? 'Automatic changes are on' : 'Automatic changes are off'));
  act('apply', () => edit((d) => { d.hand = today(); d.off = null; }, 'Session eased'));
  act('light', () => edit((d) => { d.light = back(-6); d.off = null; }, 'The next 7 days are lighter')); act('lightx', () => edit((d) => { d.light = null; }, 'Back to your normal plan'));
  // the session follows the day: brought up to date whenever one of these pages opens, and after every entry here
  const tick = () => sync(false);
  if (OS.on) OS.on('route', (n) => { if (['today', 'training', 'fatigue', 'liftcoach'].includes(n)) setTimeout(() => { try { const b = JSON.stringify(OS.state.training.session.exercises.map((e) => !!e.eased)); tick(); if (b !== JSON.stringify(OS.state.training.session.exercises.map((e) => !!e.eased)) && OS.current === n) OS.render(); } catch (e) { if (OS.logError) OS.logError('fatigue', e && e.message, 'sync'); } }, 0); });

  OS.fatigue = { KEY, KINDS, read, shape, loads, signs, plan, ease, restore, sync, trend, banner, today: (s) => { const P = plan(s); return P.state === 'rest' || P.state === 'hold' ? 'rest' : P.state === 'ease' ? 'steady' : P.state === 'go' ? 'go' : null; }, status(s) { const P = plan(s); return [P.state === 'none' ? 'Two quick questions' : P.head, P.state === 'go' ? 'good' : P.state === 'none' || P.state === 'off' ? 'muted' : 'warn']; } };
})();
