/* ═══ MYO — LIFT COACH: a wearable strength coach, with the phone as its sensor today and a clip-on one later ═══
   Lift     · pick the lift, weight and target; clip or strap the phone to your wrist, the bar, your body or the machine;
              Myo counts each rep out loud, watches rep speed, calls the set when speed has dropped past your limit, times
              the rest and suggests the next weight. The rep engine is the Neuromotor lab's (js/neuromotor.js analyse).
   Bring in · sets from any lifting wearable or app, as a CSV file: read on this device, checked, then added to the
              training history that records, next loads and Insights already use
   Sensors  · what can feed this page now and what can't yet, and where every rep goes in Myo
   How it works · the numbers, their limits and the sources
   One saved set goes to today's session and its records (OS.training.logSet) and to the bar-speed history that the
   nervous-system readiness reads (s.neuromotor.sets). Demo sets are never saved. Raw motion is never stored or sent.
   Third-party devices are named only to say whether they connect. Myo isn't affiliated with their makers. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, clamp } = OS;
  const LS = 'myo-liftcoach';
  const DEF = { xd: 'back-squat', w: 0, unit: 'lb', reps: 8, limit: 20, rest: 120, voice: true, place: 'wrist' };
  const read = () => { try { return { ...DEF, ...(JSON.parse(localStorage.getItem(LS)) || {}) }; } catch { return { ...DEF }; } };
  const write = (o) => { try { localStorage.setItem(LS, JSON.stringify({ ...read(), ...o })); } catch { /* private mode */ } };
  const TABS = [['lift', 'Lift'], ['import', 'Bring in your sets'], ['sensors', 'Sensors and connections'], ['how', 'How it works']];
  const PLACE = [['wrist', 'Wrist or forearm', 'An armband. Best for dumbbells, presses, rows and curls.'], ['bar', 'Bar', 'Strapped tight to the bar, close to the middle. Best for squats, bench and deadlifts.'],
    ['body', 'Body', 'A waist or thigh strap, or a snug pocket. Best for pull-ups, dips, lunges and squats.'], ['machine', 'Machine', 'Strapped to the moving weight stack or arm.']];
  const L = { tab: 'lift', st: null, imp: null, err: '' };
  const lib = () => (OS.exlib ? OS.exlib.LIB.filter((e) => !e.hold) : []);
  const lift = (d) => (OS.exlib && OS.exlib.byId(d.xd)) || lib()[0] || null;
  const recovering = (s) => { const R = OS.procedure ? OS.procedure.recovery(s) : null; return R && R.phase === 'recovering' ? R : null; };
  const step = (w, unit) => (unit === 'kg' ? (w >= 20 ? 2.5 : 1) : (w >= 45 ? 5 : 2.5));
  const roundTo = (w, k) => Math.round(w / k) * k;
  const say = (t) => { if (read().voice && OS.voice && OS.voice.canSpeak) OS.voice.say(t); };
  const f2 = (x) => (Number.isFinite(+x) ? (+x).toFixed(2) : '–');

  /* ── the next set, from this one ── */
  // o: reps done, target, vloss (% or null), limit, w, unit, hold (true = never raise: surgery recovery or low readiness)
  function next(o) {
    if (o.assist && o.w > 0) {   // the weight helps, so the steps run the other way
      const n = next({ ...o, assist: false }), k = step(o.w, o.unit); if (!n.dir) return n;
      return n.dir > 0 ? { w: Math.max(0, o.w - k), dir: 1, why: `All ${o.target} reps with only ${Math.round(o.vloss)}% speed loss, so a little less help.` } : { w: o.w + k, dir: -1, why: o.reps < o.target - 1 ? `You got ${o.reps} of ${o.target}, so a little more help.` : `Speed fell ${Math.round(o.vloss)}%, well past your ${o.limit}% limit, so a little more help.` };
    }
    const k = step(o.w, o.unit), over = o.vloss != null && o.vloss > o.limit + 10;
    if (!(o.w > 0)) return { w: 0, dir: 0, why: o.reps >= o.target ? 'Bodyweight: add a rep or two next set.' : 'Bodyweight: rest a little longer and aim for the same reps.' };
    if (o.reps < o.target - 1 || over) {
      const w = Math.max(k, Math.min(o.w - k, roundTo(o.w * 0.95, k)));
      return { w, dir: -1, why: o.reps < o.target - 1 ? `You got ${o.reps} of ${o.target}, so a little lighter.` : `Speed fell ${Math.round(o.vloss)}%, well past your ${o.limit}% limit, so a little lighter.` };
    }
    if (o.reps >= o.target && o.vloss != null && o.vloss < o.limit / 2) {
      if (o.hold) return { w: o.w, dir: 0, why: 'The reps were there. Same weight today, because Myo is holding your load.' };
      return { w: o.w + k, dir: 1, why: `All ${o.target} reps with only ${Math.round(o.vloss)}% speed loss, so one step up.` };
    }
    return { w: o.w, dir: 0, why: o.vloss != null && o.vloss > o.limit ? 'You slowed past your limit. Same weight, and stop a rep or two sooner.' : 'On target. Same weight.' };
  }
  const holdLoad = (s) => { const sc = OS.scores(s); return !!recovering(s) || (sc.readiness != null && sc.readiness < 60) || !!(OS.fatigue && ['rest', 'steady'].includes(OS.fatigue.today(s))); };

  /* ── sets from another device, as CSV ── */
  function rows(text) {
    const out = [], sep = (text.split(/\r?\n/)[0].match(/;/g) || []).length > (text.split(/\r?\n/)[0].match(/,/g) || []).length ? ';' : ','; let r = [], c = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true;
      else if (ch === sep) { r.push(c); c = ''; } else if (ch === '\n') { r.push(c.replace(/\r$/, '')); out.push(r); r = []; c = ''; } else c += ch;
    }
    if (c || r.length) { r.push(c.replace(/\r$/, '')); out.push(r); }
    return out.filter((x) => x.some((y) => y.trim()));
  }
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function day(t, dmy) {
    t = String(t || '').trim(); let y, m, d, x;
    if ((x = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t))) [y, m, d] = [+x[1], +x[2], +x[3]];
    else if ((x = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(t))) [y, m, d] = dmy ? [+x[3], +x[2], +x[1]] : [+x[3], +x[1], +x[2]];
    else if ((x = /^(\d{1,2}) ([a-z]{3})[a-z]*\.?,? (\d{4})/i.exec(t))) [y, m, d] = [+x[3], MON.indexOf(x[2].toLowerCase()) + 1, +x[1]];
    else if ((x = /^([a-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})/i.exec(t))) [y, m, d] = [+x[3], MON.indexOf(x[1].toLowerCase()) + 1, +x[2]];
    else return null;
    const D = new Date(y, m - 1, d, 12); return y > 1999 && D.getMonth() === m - 1 && D.getDate() === d ? dayKey(D) : null;
  }
  // → { ok, sets: [{ d, name, w, unit, r, rpe }], skipped, dmy } or { ok: false, why }
  function parse(text, unit = 'lb') {
    if (String(text).length > 5e6) return { ok: false, why: 'That file is over 5 MB. Export a shorter period.' };
    const R = rows(String(text).replace(/^\uFEFF/, '')); if (R.length < 2) return { ok: false, why: 'No rows were found. Export your sets as a CSV file.' };
    const H = R[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
    const col = (...re) => { for (const x of re) { const i = H.findIndex((h) => x.test(h)); if (i >= 0) return i; } return -1; };
    const C = { d: col(/^date$/, /\bdate\b|^day$/, /start time|^time$|timestamp/), n: col(/^exercise( name| title)?$/, /exercise|movement|^lift$/), w: col(/^weight( |$)/, /\bweight\b|\bload\b/), r: col(/^reps?$/, /\breps?\b|repetitions/), u: col(/\bunits?\b/), rpe: col(/^rpe$/), kind: col(/set (type|order)/) };
    if (C.d < 0 || C.n < 0 || C.r < 0) return { ok: false, why: `The file needs a date, an exercise and a reps column. Found: ${R[0].slice(0, 8).join(', ')}.` };
    const hu = C.w >= 0 ? (/\bkgs?\b/.test(H[C.w]) ? 'kg' : /\blbs?\b|pound/.test(H[C.w]) ? 'lb' : null) : null, num = (t) => { const m = /-?\d+(?:[.,]\d+)?/.exec(String(t || '')); return m ? parseFloat(m[0].replace(',', '.')) : NaN; };
    // 13/02/2026 can only be day first: one such date settles the file
    const dmy = R.slice(1).some((x) => { const m = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d{4}/.exec(String(x[C.d] || '').trim()); return m && +m[1] > 12; });
    const today = dayKey(), sets = []; let skipped = 0;
    R.slice(1, 20001).forEach((x) => {
      const d = day(x[C.d], dmy), name = String(x[C.n] || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), r = Math.round(num(x[C.r]));
      const cu = C.u >= 0 ? String(x[C.u]).toLowerCase() : C.w >= 0 ? String(x[C.w]).toLowerCase() : '', u = /kg/.test(cu) ? 'kg' : /lb|pound/.test(cu) ? 'lb' : hu || unit;
      const w = C.w >= 0 && String(x[C.w] || '').trim() !== '' ? num(x[C.w]) : 0, rpe = C.rpe >= 0 ? num(x[C.rpe]) : NaN;
      if (!d || d > today || !name || !(r >= 1 && r <= 200) || !(w >= 0 && w <= 1500) || (C.kind >= 0 && /warm/i.test(x[C.kind]))) { skipped++; return; }
      const known = OS.exlib && OS.exlib.find(name);
      sets.push({ d, name: known ? known.name : name, w, unit: u, r, rpe: rpe >= 1 && rpe <= 10 ? rpe : null });
    });
    return sets.length ? { ok: true, sets, skipped, dmy, ambiguous: !dmy && /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}/.test(String(R[1][C.d]).trim()), unitGuessed: !hu && C.u < 0 } : { ok: false, why: 'No usable sets were found. Check that dates, exercises and reps are filled in.' };
  }
  // adds them to the training history: a day already there for that exercise is left alone. Returns what was added.
  function merge(s, sets) {
    const T = OS.training.ensure(s), by = {}; let days = 0, kept = 0, n = 0;
    sets.forEach((x) => { const k = `${x.name}|${x.d}`; (by[k] = by[k] || []).push(x); });
    Object.values(by).forEach((G) => {
      const { name, d } = G[0], H = T.hist[name] = T.hist[name] || [];
      if (H.some((h) => h.d === d)) { kept++; return; }
      const unit = (H[H.length - 1] || {}).unit || G[0].unit, cv = (x) => (x.unit === unit ? x.w : unit === 'kg' ? Math.round(x.w * 0.4536 * 2) / 2 : Math.round(x.w / 0.4536 * 2) / 2);
      if (unit === 's') { kept++; return; }
      const list = G.slice(0, 12).map((x) => [cv(x), x.r, x.rpe]);
      H.push({ d, unit, sets: list, best: (OS.exlib && (OS.exlib.find(name) || {}).assist) ? 0 : Math.round(Math.max(...list.map(([w, r]) => OS.training.e1rm(w, r))) * 10) / 10, src: 'import' }); H.sort((a, b) => (a.d < b.d ? -1 : 1));
      days++; n += list.length;
    });
    return { days, kept, n };
  }

  /* ── one set, live ── */
  let wl = null;
  function stop() {
    const S = L.st; if (!S) return;
    if (S.onm) window.removeEventListener('devicemotion', S.onm);
    ['t1', 'noT', 'maxT'].forEach((k) => clearTimeout(S[k])); clearInterval(S.live); clearInterval(S.rt); S.onm = null;
    try { if (wl) wl.release(); } catch { /* released */ } wl = null;
  }
  const paint = () => { if (OS.current === 'liftcoach') OS.render(); };
  function finish(why) {
    const S = L.st; if (!S || S.phase !== 'rec') return; stop();
    S.res = OS.neuromotor.analyse(S.S, 'phone'); S.phase = 'done'; S.why = why || '';
    if (S.res.ok) { S.n = S.res.n; say(`${S.res.n} reps. ${why === 'speed' ? 'Good place to stop.' : 'Set done.'}`); } else say('I could not read that set.');
    paint();
  }
  function tick() {
    const S = L.st; if (!S || S.phase !== 'rec' || S.S.length < 150) return;
    const R = OS.neuromotor.analyse(S.S, 'phone'), n = R.ok ? R.n : 0, D = read(), el = document.getElementById('lfc-n'), sp = document.getElementById('lfc-v');
    if (n > S.said) { S.said = n; S.last = performance.now(); say(n === D.reps ? `${n}. That is your target.` : n === D.reps - 1 ? `${n}. One more.` : String(n)); }
    if (el) el.textContent = String(S.said); if (sp) sp.textContent = R.ok && R.vloss != null ? `${f2(R.last)} m/s · speed down ${Math.round(R.vloss)}%` : 'Reading your movement';
    if (R.ok && n >= 3 && R.vloss != null && R.vloss >= D.limit) { S.slow = (S.slow || 0) + 1; if (S.slow === 2) { S.warned = true; say('You are slowing down. Rack it when you are ready.'); } } else S.slow = 0;
    if (S.last && performance.now() - S.last > 8000) finish(S.warned ? 'speed' : '');   // no new rep for 8 seconds: the set is over
  }
  function record() {
    const S = L.st; if (!S) return;
    Object.assign(S, { phase: 'rec', S: [], said: 0, last: 0, seen: false });
    S.onm = (e) => { const g = e.accelerationIncludingGravity; if (!g || g.x == null) return; S.seen = true; const l = e.acceleration, r = e.rotationRate; S.S.push({ t: performance.now(), ax: g.x, ay: g.y, az: g.z, lx: l && l.x != null ? l.x : null, ly: l && l.y != null ? l.y : null, lz: l && l.z != null ? l.z : null, gx: r && r.beta != null ? r.beta : null, gy: r && r.gamma != null ? r.gamma : null, gz: r && r.alpha != null ? r.alpha : null }); };
    window.addEventListener('devicemotion', S.onm);
    S.noT = setTimeout(() => { if (L.st === S && !S.seen) { stop(); S.phase = 'done'; S.res = { ok: false, why: 'No motion data arrived. Open Myo on your phone to use it as the sensor, or try the demo set here.' }; paint(); } }, 2500);
    S.maxT = setTimeout(() => { if (L.st === S) finish(); }, 120000);
    S.live = setInterval(tick, 700); say('Go.'); paint();
  }
  function countdown() {
    const S = L.st; if (!S || S.phase !== 'count') return;
    if (S.c <= 0) { record(); return; }
    if (S.c <= 3) say(String(S.c)); paint(); S.t1 = setTimeout(() => { if (L.st === S) { S.c--; countdown(); } }, 1000);
  }
  function start() {
    const go = () => { stop(); L.st = { phase: 'count', c: 5 }; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { wl = w; }, () => {}); } catch { /* optional */ } say('Get set.'); countdown(); };
    const no = (why) => { L.st = { phase: 'done', res: { ok: false, why } }; paint(); };
    if (typeof DeviceMotionEvent === 'undefined') { no('This browser has no motion sensors. Open Myo on your phone, or try the demo set.'); return; }
    if (typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then((p) => (p === 'granted' ? go() : no('Motion access wasn’t allowed. Tap Start again and choose Allow. If iPhone doesn’t ask, close Myo, open it again and try once more.')), () => no('Motion access couldn’t be requested here.'));
    else go();
  }
  function rest(sec) {
    const S = L.st = { phase: 'rest', end: Date.now() + sec * 1000, half: false };
    S.rt = setInterval(() => {
      if (L.st !== S) { clearInterval(S.rt); return; }
      const left = Math.ceil((S.end - Date.now()) / 1000), el = document.getElementById('lfc-rest'); if (el) el.textContent = mmss(Math.max(0, left));
      if (left <= 15 && !S.half && sec > 30) { S.half = true; say('Fifteen seconds.'); }
      if (left <= 0) { stop(); L.st = null; say('Rest over. Next set.'); paint(); }
    }, 500);
  }
  const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

  const lastLoad = (s, e) => { const h = e ? OS.training.histOf(OS.training.ensure(s), e.name).slice(-1)[0] : null; return h && h.unit !== 's' ? { w: (e.assist ? Math.min : Math.max)(...(e.assist ? [] : [0]), ...h.sets.map((x) => +x[0] || 0)), unit: h.unit } : null; };

  /* ── the page ── */
  const card = (h, sub, b) => `<section class="card"><div class="card-h"><h2>${h}</h2>${sub ? `<span class="muted small">${sub}</span>` : ''}</div>${b}</section>`;
  function setup(s, D) {
    if (!D.w && !L.filled) { L.filled = true; const w0 = lastLoad(s, lift(D)); if (w0) { write(w0); D = read(); } }   // start from the lift's own last weight
    const e = lift(D), done = ((s.training.session || {}).exercises || []).find((x) => e && (x.xd === e.id || x.name === e.name)), n = done ? done.sets.filter((x) => x.done).length : 0;
    return card('Your next set', e ? `${n} set${n === 1 ? '' : 's'} of ${esc(e.name)} done today` : '', `
      <form data-submit="lfc-go" class="lfc-form">
        <label class="field" for="lfc-x"><span>Exercise</span><select id="lfc-x" name="xd" data-change="lfc-set">${lib().map((x) => `<option value="${esc(x.id)}" ${e && x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <label class="field" for="lfc-w"><span>Weight</span><input id="lfc-w" name="w" type="number" min="0" max="1500" step="0.5" value="${+D.w || 0}" data-change="lfc-set"></label>
        <label class="field" for="lfc-u"><span>Unit</span><select id="lfc-u" name="unit" data-change="lfc-set">${['lb', 'kg'].map((u) => `<option ${D.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
        <label class="field" for="lfc-r"><span>Target reps</span><input id="lfc-r" name="reps" type="number" min="1" max="50" value="${D.reps}" data-change="lfc-set"></label>
        <label class="field" for="lfc-l"><span>Stop when speed drops</span><select id="lfc-l" name="limit" data-change="lfc-set">${[[10, '10% · fresh, for power'], [20, '20% · for strength'], [30, '30% · for muscle size'], [40, '40% · close to your limit']].map(([v, t]) => `<option value="${v}" ${+D.limit === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="field" for="lfc-t"><span>Rest</span><select id="lfc-t" name="rest" data-change="lfc-set">${[60, 90, 120, 180, 240].map((v) => `<option value="${v}" ${+D.rest === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></label>
        <fieldset class="lfc-place"><legend>Where the sensor sits</legend>${PLACE.map(([k, t, d]) => `<label><input type="radio" name="place" value="${k}" ${D.place === k ? 'checked' : ''} data-change="lfc-set"><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset>
        <div class="row"><button class="btn">${icon('play', 14)} Start the set</button><button type="button" class="btn ghost" data-act="lfc-demo">Try a demo set</button>
          <label class="lfc-ck"><input type="checkbox" name="voice" ${D.voice ? 'checked' : ''} data-change="lfc-set"> Coach me out loud</label></div>
      </form><p class="fine">Wear one earbud and keep hearing the room. Fix the phone so it can’t slip, and never put it where it could fall on you. Use a spotter or safety pins for heavy sets.</p>`);
  }
  function result(s, S, D) {
    const A = S.res; if (!A.ok) return card('That set couldn’t be read', '', `<p class="small">${esc(A.why)}</p><div class="row"><button class="btn" data-act="lfc-clear">Back</button><button class="btn ghost" data-act="lfc-demo">Try a demo set</button></div>`);
    const e = lift(D), demo = !!S.demo, reps = S.n, nx = next({ reps, target: +D.reps, vloss: A.vloss, limit: +D.limit, w: +D.w || 0, unit: D.unit, hold: holdLoad(s), assist: !!(e && e.assist) }), mx = Math.max(...A.reps.map((r) => r.mcv));
    return card(`${esc(e ? e.name : 'Your set')}${demo ? ' (demo)' : ''}`, `${A.reps.length} reps counted`, `
      <div class="lfc-bars" role="img" aria-label="Speed of each rep, metres a second: ${A.reps.map((r) => f2(r.mcv)).join(', ')}">${A.reps.map((r, i) => `<span><i style="height:${Math.max(6, Math.round(r.mcv / mx * 92))}px" class="${(A.best - r.mcv) / A.best * 100 > +D.limit ? 'slow' : ''}"></i><small>${i + 1}</small></span>`).join('')}</div>
      <div class="mtb-ts"><div class="mtb-t"><span>Average speed</span><b class="num">${f2(A.mcv)}</b><small>metres a second</small></div><div class="mtb-t"><span>Speed loss</span><b class="num">${A.vloss == null ? '–' : `${Math.round(A.vloss)}%`}</b><small>your limit is ${D.limit}%</small></div>
        <div class="mtb-t"><span>Tempo</span><b class="num">${A.ecc == null ? '–' : A.ecc.toFixed(1)} / ${A.con.toFixed(1)}</b><small>seconds down / up</small></div><div class="mtb-t"><span>Next set</span><b class="num">${nx.w ? `${nx.w} ${esc(D.unit)}` : 'Bodyweight'}</b><small>${esc(nx.why)}</small></div></div>
      ${demo ? `<p class="small">A demo set, so nothing is saved.</p><div class="row"><button class="btn" data-act="lfc-clear">Back</button></div>`
        : `<form data-submit="lfc-save" class="row lfc-save"><label class="field" for="lfc-fix"><span>Reps (correct it if the count is off)</span><input id="lfc-fix" name="n" type="number" min="1" max="100" value="${reps}" required></label><button class="btn">Save and rest</button><button type="button" class="btn ghost" data-act="lfc-clear">Discard</button></form>`}
      <p class="fine">Speeds from a phone are estimates. Compare a lift with itself, not with someone else’s.</p>`);
  }
  function liftTab(s) {
    const D = read(), S = L.st, R = recovering(s);
    const ban = R ? `<div class="banner" role="note"><strong>Hard training is paused while you recover from ${esc(R.name)}.</strong> Follow the plan your surgical team gave you. Myo won’t raise a weight until they clear you.</div>` : holdLoad(s) ? '<div class="banner" role="note"><strong>Your readiness is low today.</strong> Myo keeps the weight the same, whatever the reps say.</div>' : '';
    if (S && S.phase === 'count') return card('Get set', '', `<div class="lfc-live"><b class="num">${S.c}</b><span>Fix the phone and take your position</span><button class="btn ghost" data-act="lfc-clear">Cancel</button></div>`);
    if (S && S.phase === 'rec') return card(esc((lift(D) || {}).name || 'Your set'), `Target ${D.reps}`, `<div class="lfc-live"><b class="num" id="lfc-n">${S.said}</b><span id="lfc-v" aria-live="off">Reading your movement</span><button class="btn" data-act="lfc-stop">Stop</button></div><p class="fine">The set ends by itself 8 seconds after your last rep.</p>`);
    if (S && S.phase === 'done') return ban + result(s, S, D);
    if (S && S.phase === 'rest') return card('Rest', 'Set saved', `<div class="lfc-live"><b class="num" id="lfc-rest">${mmss(Math.max(0, Math.ceil((S.end - Date.now()) / 1000)))}</b><span>Next: ${D.w ? `${D.w} ${esc(D.unit)}` : 'bodyweight'} for ${D.reps}</span><button class="btn" data-act="lfc-clear">Start now</button></div>`);
    return ban + setup(s, D);
  }
  function importTab() {
    const I = L.imp, P = I && I.ok ? I : null, names = P ? [...new Set(P.sets.map((x) => x.name))] : [], ds = P ? P.sets.map((x) => x.d).sort() : [];
    return card('Bring in your sets', 'Any lifting wearable or app that exports a CSV', `
      <p class="small">Export your workouts from the other app as a CSV file, then open it here. It needs a date, an exercise and reps; weight is used if it’s there. The file is read on this device and not kept.</p>
      <div class="row"><label class="field" for="lfc-iu"><span>Unit, if the file doesn’t say</span><select id="lfc-iu">${['lb', 'kg'].map((u) => `<option ${read().unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
      <label class="btn" for="lfc-file">Choose a CSV file<input id="lfc-file" type="file" accept=".csv,text/csv,text/plain" data-change="lfc-file" class="sr"></label></div>
      ${I && !I.ok ? `<p class="small warn" role="alert">${esc(I.why)}</p>` : ''}
      ${P ? `<div class="lfc-prev"><p><b>${P.sets.length} sets</b> of ${names.length} exercise${names.length === 1 ? '' : 's'}, ${esc(OS.fmtDate(ds[0]))} to ${esc(OS.fmtDate(ds[ds.length - 1]))}.${P.skipped ? ` ${P.skipped} row${P.skipped === 1 ? ' was' : 's were'} left out (warm-ups, or missing a date or reps).` : ''}</p>
        ${P.ambiguous ? '<p class="small">Dates were read as month/day/year. If yours are day/month/year, export with the year first.</p>' : ''}
        <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Exercise</th><th class="r">Weight</th><th class="r">Reps</th></tr></thead><tbody>${P.sets.slice(0, 6).map((x) => `<tr><td>${esc(OS.fmtDate(x.d))}</td><td>${esc(x.name)}</td><td class="r">${x.w ? `${x.w} ${x.unit}` : 'Bodyweight'}</td><td class="r">${x.r}</td></tr>`).join('')}</tbody></table></div>
        <div class="row"><button class="btn" data-act="lfc-import">Add to my training history</button><button class="btn ghost" data-act="lfc-import-no">Cancel</button></div></div>` : ''}`);
  }
  function sensorsTab(s) {
    const has = (r) => !!OS.views[r], N = ((s.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo').length, link = (r, t) => (has(r) ? `<a href="#${r}">${t}</a>` : t);
    const row = (n, d, p) => `<li><div><b>${n}</b><span class="small">${d}</span></div>${p}</li>`;
    return card('What can be your sensor', 'Nothing here goes into the body', `<ul class="lfc-dev">
        ${row('Your phone', 'Counts reps and measures speed with its own motion sensors, strapped to you, the bar or the machine.', pill('good', 'Works now'))}
        ${row('Your camera', `Checks technique rep by rep on ${link('ar', 'Form check')}.`, pill('good', 'Works now'))}
        ${row('Any lifting wearable with a CSV export', 'Its sets join your history on Bring in your sets.', pill('good', 'Works now'))}
        ${row('Merakinetics machines', `Load, reps and tempo straight from the machine, on ${link('machines', 'Machines')}. The feed shown today is sample data.`, pill('muted', 'In development'))}
        ${row('Calibrex Cronus', 'A clip-on strength sensor with an audio coach, made by Calibrex, Inc. On pre-order, with shipping announced for January 2027. As of 22 December 2026 we found no public way for other apps to connect to it, so Myo can’t read it directly. If it gets a CSV export, Myo can bring that in. Myo isn’t affiliated with Calibrex.', pill('muted', 'Not connected'))}
        ${has('chip') ? row('Myo Chip', `Myo’s own needle-free, skin-worn sensor. A ${link('chip', 'design')}, not a product yet.`, pill('muted', 'Concept')) : ''}</ul>`)
      + card('Where each saved set goes', N ? `${N} set${N === 1 ? '' : 's'} with rep speed so far` : '', `<ul class="lfc-dev">
        ${row(link('training', 'Training'), 'Today’s session, personal records and the weight for next time.', '')}
        ${row(link('neuromotor', 'Neuromotor lab'), 'Your rep speed against your own normal: one of the signs of a fresh or tired nervous system.', '')}
        ${row(link('insights', 'Insights'), 'Training beside sleep, food and mood, to see what moves together.', '')}
        ${row(link('coach', 'Coach'), 'Today’s sets and readiness when you ask how hard to train.', '')}
        ${row(link('logbook', 'Log book'), 'One line for each set, with its time.', '')}</ul>`);
  }
  const SRC = [['González-Badillo and Sánchez-Medina 2010: rep speed tracks how heavy a load is for you', 20180176], ['Sánchez-Medina and González-Badillo 2011: speed loss in a set tracks fatigue', 21311352], ['Pareja-Blanco 2017: stopping at 20% or 40% speed loss, squat training for 8 weeks', 27038416]];
  function howTab() {
    return card('How it works', '', `<ul class="bk-how">
      <li><b>Counting.</b> The phone’s motion sensors show each lift as a wave: Myo finds the turning points and counts full reps. A slipping phone, a very slow tempo or a short range can throw it off, so you can correct the count before saving.</li>
      <li><b>Speed.</b> Average speed of the lifting part of each rep, estimated from acceleration. Good for comparing your own sets, not a lab measurement.</li>
      <li><b>Speed loss.</b> How much slower the last rep is than the fastest of the first three. In an 8-week squat study, stopping at 20% gave similar strength gains to 40% with fewer reps, while 40% built more muscle.</li>
      <li><b>Next weight.</b> One step up when you hit your target with little speed loss, one step down when you miss it or slow well past your limit, otherwise the same. Never up when readiness is under 60 or while you recover from surgery.</li>
      <li><b>Privacy.</b> Raw motion is used in memory and thrown away. A saved set keeps its numbers with your training data; your settings stay on this device.</li>
      <li><b>Not a diagnosis.</b> Stop if something hurts, or if you feel dizzy or have chest pain. In an emergency, call 911 or your local emergency number.</li></ul>`)
      + card('Sources', `${SRC.length}`, `<ol class="bs-src">${SRC.map(([t, id]) => `<li><a href="https://pubmed.ncbi.nlm.nih.gov/${id}/" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol>`);
  }

  OS.register('liftcoach', {
    title: 'Lift coach', icon: 'training',
    render(s) {
      return `${OS.ui.head('Training · wearable strength coach', 'Lift coach', 'A coach in your ear that counts your reps, watches your speed and sets the next weight, with your phone as the sensor.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Lift coach">${TABS.map(([k, l]) => `<button role="tab" class="${L.tab === k ? 'on' : ''}" data-act="lfc-tab" data-t="${k}" aria-selected="${L.tab === k}">${l}</button>`).join('')}</div>
        <div class="lfc">${{ lift: () => liftTab(s), import: importTab, sensors: () => sensorsTab(s), how: howTab }[L.tab]()}</div>`;
    },
    mount() { return () => { if (location.hash !== '#liftcoach' && L.st) { stop(); L.st = null; } }; }
  });
  OS.act('lfc-tab', (el) => { L.tab = el.dataset.t; OS.render(); });
  const take = (f) => {
    const g = (n) => (f.elements[n] || {}).value; if (!f || !f.elements.xd) return;
    write({ xd: g('xd'), w: clamp(+g('w') || 0, 0, 1500), unit: g('unit') === 'kg' ? 'kg' : 'lb', reps: clamp(Math.round(+g('reps') || 8), 1, 50), limit: +g('limit') || 20, rest: +g('rest') || 120, place: g('place') || 'wrist', voice: f.elements.voice.checked });
  };
  OS.change('lfc-set', (el) => {
    const was = read().xd; take(el.form); const D = read();
    if (el.name === 'xd' && D.xd !== was) { // a new lift starts from its own last weight
      write(lastLoad(OS.state, lift(D)) || { w: 0 }); OS.render();
    }
  });
  OS.act('lfc-go', (f) => { take(f); start(); });
  OS.act('lfc-stop', () => finish());
  OS.act('lfc-clear', () => { stop(); L.st = null; if (OS.voice) OS.voice.hush(); OS.render(); });
  OS.act('lfc-demo', () => { stop(); const res = OS.neuromotor.analyse(OS.neuromotor.demoSamples(3), 'demo'); L.st = { phase: 'done', demo: true, res, n: res.ok ? res.n : 0 }; OS.render(); });
  function save(res, n, demo) {
    const D = read(), e = lift(D); if (demo || !e || !res || !res.ok) return null;
    const w = +D.w || 0, nx = next({ reps: n, target: +D.reps, vloss: res.vloss, limit: +D.limit, w, unit: D.unit, hold: holdLoad(OS.state), assist: e.assist });
    const r = OS.training.logSet(e, { w, r: n }, null, { unit: D.unit });
    const rec = OS.neuromotor.record(res, e.name, dayKey(), 'phone'); rec.n = n;
    OS.update((s) => { const N = OS.neuromotor.ensure(s); N.sets = N.sets.concat([rec]).slice(-200); }, { render: false });
    if (OS.logEvent) OS.logEvent('training', `${e.name}: ${n} reps${w ? ` at ${w} ${D.unit}` : ''}`, `${f2(res.mcv)} m/s average${res.vloss == null ? '' : ` · ${Math.round(res.vloss)}% speed loss`}`, { route: 'liftcoach' });
    write({ w: nx.w });
    return { set: r.set, pr: r.pr, next: nx, name: e.name };
  }
  OS.act('lfc-save', (f) => {
    const S = L.st; if (!S || S.phase !== 'done') return;
    const n = clamp(Math.round(+f.elements.n.value || S.n), 1, 100), D = read(), r = save(S.res, n, S.demo); if (!r) return;
    rest(+D.rest); OS.render(); OS.toast(`Saved to ${r.name}: set ${r.set}.`); if (r.pr) OS.toast(`New personal record, ${r.name}.`);
    say(`Saved. Rest ${D.rest >= 60 ? `${Math.round(D.rest / 30) / 2} minutes` : `${D.rest} seconds`}. Next, ${r.next.w ? `${r.next.w} ${D.unit === 'kg' ? 'kilos' : 'pounds'}` : 'bodyweight'}.`);
  });
  OS.change('lfc-file', (el) => {
    const f = el.files && el.files[0], u = (document.getElementById('lfc-iu') || {}).value || 'lb'; if (!f) return;
    f.text().then((t) => { L.imp = parse(t, u); OS.render(); }, () => { L.imp = { ok: false, why: 'That file couldn’t be opened.' }; OS.render(); });
  });
  OS.act('lfc-import-no', () => { L.imp = null; OS.render(); });
  OS.act('lfc-import', () => {
    if (!L.imp || !L.imp.ok) return; const sets = L.imp.sets; let r = null; L.imp = null;
    OS.update((s) => { r = merge(s, sets); });
    if (OS.logEvent && r.n) OS.logEvent('training', `${r.n} sets brought in from a file`, `${r.days} exercise day${r.days === 1 ? '' : 's'}`, { route: 'liftcoach' });
    OS.toast(r.n ? `${r.n} sets added.${r.kept ? ` ${r.kept} exercise day${r.kept === 1 ? ' was' : 's were'} already there and left as they were.` : ''}` : 'Those days were already in your history, so nothing changed.');
  });

  OS.liftcoach = { read, write, next, parse, merge, save, status(s) { const n = ((s.neuromotor || {}).sets || []).filter((x) => x.src !== 'demo' && x.d === dayKey()).length; return n ? [`${n} set${n === 1 ? '' : 's'} with rep speed today`, 'good'] : ['Counts your reps out loud', 'muted']; } };
})();
