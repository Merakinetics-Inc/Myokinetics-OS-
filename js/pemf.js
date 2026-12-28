/* ═══ MYO — PEMF COMPANION: pulsed magnetic field sessions on a device the member already has ═══
   Is it safe    · six questions. Anything ticked holds sessions until a clinician who knows about it has said yes
   My device     · make and model, pulse rate, strength (in µT, mT or gauss, shown side by side), what it is cleared for
   Session       · a timer to the length in the device's own manual, with one rating before and after
   Does it help  · four weeks: two with sessions and two without, order drawn at random in pairs, one score a day; the
                   result stays hidden until the end
   Evidence      · what trials found, use by use, with sources, and how the devices are regulated
   Limits: Myo never controls, starts, sets or connects to a device, and suggests no settings. Nothing here is for the
   head: magnetic devices for the brain are medical treatment, and Myo carries no protocol for them. It makes no claim
   that PEMF treats anything. Names no brand and sells nothing.
   Privacy: this device only (localStorage "myo-pemf"), in "Download my data", removed by "Delete my data". Never sent
   to Myo AI. Web only. */
(function () {
  'use strict';
  const { esc, dayKey, addDays, uid } = OS;
  const KEY = 'myo-pemf', FRESH = 180;
  const txt = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')), today = () => dayKey();
  const plus = (d, n) => dayKey(addDays(new Date(`${d}T12:00`), n)), gap = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
  const score = (v) => { if (v === '' || v == null) return null; const n = Math.round(+v); return n >= 0 && n <= 10 ? n : null; };
  const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, fd = (d) => (OS.fmtDate ? OS.fmtDate(d) : d);

  const ASK = [
    ['implant', 'A pacemaker, defibrillator, insulin pump, nerve stimulator, cochlear implant or any other electronic device in or on your body', 'Ask the clinic that looks after the device. In a lab test, one home system disturbed some pacemakers.'],
    ['preg', 'You are pregnant or might be', 'There isn’t enough research to know it’s safe.'],
    ['seiz', 'You have had a seizure or have epilepsy', 'It’s commonly listed as a reason not to use one.'],
    ['cancer', 'You have cancer, or are being treated for it', 'Ask your cancer team first.'],
    ['young', 'You are under 18', 'The trials were nearly all in adults.'],
    ['new', 'The pain or swelling is new, getting worse or hasn’t been explained', 'Find out what it is first. A device could hide something that needs care.']
  ];
  const AREAS = ['Whole-body mat', 'Knee', 'Hip', 'Lower back', 'Upper back or shoulder', 'Hand or wrist', 'Arm or elbow', 'Leg or calf', 'Foot or ankle'];
  const CLEAR = [['unknown', 'I don’t know'], ['cleared', 'Cleared or approved for a medical use'], ['rx', 'Prescribed for me'], ['well', 'Sold for general wellness']];
  const FEEL = [['pain', 'Pain', 1], ['stiff', 'Stiffness', 1], ['sore', 'Muscle soreness', 1], ['sleep', 'Trouble sleeping', 1]];
  const pm = (id) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
  const ECFR = 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-H/part-890/subpart-F/section-890.5290';
  const EV = [
    ['Knee arthritis', 'Mixed', 'A 2020 review of 15 placebo-controlled arthritis trials found less pain and stiffness in the short term. A 2026 review of nine newer trials found no clear benefit for pain at one month, high risk of bias, and changes that may be too small to notice.', [['Yang 2020', pm(32251502)], ['Chang 2026', pm(42075549)]]],
    ['Long-term lower back pain', 'Mixed', 'A 2022 review of 14 trials found less pain but no better movement or function. In a 2025 review, five of nine trials found a benefit. Settings varied so much that nobody knows which are best.', [['Sun 2022', pm(35077249)], ['Kull 2025', pm(37999784)]]],
    ['Bones that are slow to heal', 'Medical care', 'Across 15 sham-controlled trials of electrical and magnetic stimulators, fewer bones failed to join on X-ray. A 2024 review of fresh fractures found no faster healing. This is prescribed by a bone specialist, not something to try at home.', [['Aleem 2016', pm(27539550)], ['Picelli 2024', pm(39387850)]]],
    ['Soreness after hard exercise', 'Early', 'Two small sham-controlled trials, of 30 and 52 healthy students, found less soreness. Nobody has shown it improves training results.', [['Jeon 2015', pm(24906295)], ['Oymak Soysal 2026', pm(42934881)]]],
    ['Sleep', 'Early', 'One four-week trial of 101 people in 2001 reported large improvements. We found no later trial that repeats it.', [['Pelka 2001', pm(11697020)]]],
    ['Energy, detox, circulation, “recharging cells”', 'Not shown', 'These are common in adverts. We found no good trials in healthy people.', []]
  ];

  /* ── store ── */
  const blank = () => ({ v: 1, ans: null, ansAt: null, okAt: null, dev: { name: '', hz: '', str: '', unit: 'mT', clear: 'unknown', min: 20 }, log: [], study: null, past: [] });
  function cleanStudy(q) {
    if (!q || typeof q !== 'object' || !isDay(q.start) || !Array.isArray(q.plan) || q.plan.length !== 4) return null; const sc = {};
    Object.entries(q.sc && typeof q.sc === 'object' ? q.sc : {}).forEach(([d, v]) => { const n = score(v); if (isDay(d) && n != null) sc[d] = n; });
    return { start: q.start, plan: q.plan.map((x) => (x ? 1 : 0)), k: FEEL.some(([k]) => k === q.k) ? q.k : 'pain', sc, area: AREAS.includes(q.area) ? q.area : AREAS[0], ended: isDay(q.ended) ? q.ended : null };
  }
  function shape(d) {
    const b = blank(); if (!d || typeof d !== 'object') return b; const v = d.dev && typeof d.dev === 'object' ? d.dev : {};
    if (d.ans && typeof d.ans === 'object' && isDay(d.ansAt)) { b.ans = Object.fromEntries(ASK.map(([k]) => [k, !!d.ans[k]])); b.ansAt = d.ansAt; b.okAt = isDay(d.okAt) ? d.okAt : null; }
    b.dev = { name: txt(v.name, 60), hz: +v.hz > 0 && +v.hz < 1e9 ? +v.hz : '', str: +v.str > 0 && +v.str < 1e7 ? +v.str : '', unit: UNIT[v.unit] ? v.unit : 'mT', clear: CLEAR.some(([k]) => k === v.clear) ? v.clear : 'unknown', min: Math.min(60, Math.max(1, Math.round(+v.min) || 20)) };
    b.log = (Array.isArray(d.log) ? d.log : []).filter((x) => x && isDay(x.d)).map((x) => ({ id: txt(x.id, 40) || uid(), d: x.d, min: Math.min(240, Math.max(1, Math.round(+x.min) || 1)), area: AREAS.includes(x.area) ? x.area : AREAS[0], k: FEEL.some(([k]) => k === x.k) ? x.k : 'pain', b: score(x.b), a: score(x.a), note: txt(x.note, 160) })).slice(-1000);
    b.study = cleanStudy(d.study); b.past = (Array.isArray(d.past) ? d.past : []).map(cleanStudy).filter(Boolean).slice(-10); return b;
  }
  function read() { try { return shape(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { return blank(); } }
  const edit = (fn, msg) => { const d = read(); if (fn(d) === false) return; try { localStorage.setItem(KEY, JSON.stringify(d)); if (msg) OS.toast(msg); } catch { OS.toast('This device is out of room, so that wasn’t saved.'); } OS.render(); };

  /* ── strength: 1 mT = 10 gauss = 1,000 µT ── */
  const UNIT = { 'µT': 1, mT: 1000, G: 100 };
  const uT = (v, u) => (+v > 0 && UNIT[u] ? +v * UNIT[u] : null);
  const num = (n) => (n >= 100 ? Math.round(n).toLocaleString() : String(+n.toPrecision(3)));
  const like = (t) => (t < 30 ? 'weaker than the Earth’s own field' : t < 100 ? 'about as strong as the Earth’s own field' : t < 3000 ? 'stronger than the Earth’s field, weaker than a fridge magnet' : t < 20000 ? 'about as strong as a fridge magnet at its surface' : 'stronger than a fridge magnet');

  /* ── safety ── */
  function gate(d, on = today()) {
    const R = OS.procedure && OS.procedure.recovery ? OS.procedure.recovery(OS.state) : null;
    if (R && R.phase === 'recovering') return { ok: false, k: 'surgery', t: `You’re recovering from ${R.name}. Ask your surgical team before using a magnetic device, even far from the wound.` };
    if (!d.ans) return { ok: false, k: 'ask', t: 'Answer six safety questions first.' };
    if (gap(d.ansAt, on) > FRESH) return { ok: false, k: 'old', t: 'It’s been six months. Answer the safety questions again.' };
    const hit = ASK.filter(([k]) => d.ans[k]); if (hit.length && !d.okAt) return { ok: false, k: 'hold', hit, t: 'Check with a clinician before you use it.' };
    return { ok: true, k: hit.length ? 'cleared' : 'ok', hit, t: hit.length ? 'A clinician has said it’s OK for you. Stop and ask again if anything changes.' : 'Nothing you ticked rules it out. Follow your device’s manual.' };
  }

  /* ── four-week test ── */
  function draw(rnd = () => crypto.getRandomValues(new Uint8Array(1))[0] & 1) { const p = () => (rnd() ? [1, 0] : [0, 1]); return [...p(), ...p()]; }
  const week = (q, on = today()) => Math.floor(gap(q.start, on) / 7);
  function result(q) {
    const W = q.plan.map((x, w) => { const v = Array.from({ length: 7 }, (_, i) => q.sc[plus(q.start, w * 7 + i)]).filter((n) => n != null); return { on: x, n: v.length, m: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }; });
    if (W.some((w) => w.n < 4)) return { W, ok: false }; const dif = [0, 2].map((i) => { const a = W[i], b = W[i + 1]; return a.on ? a.m - b.m : b.m - a.m; }), by = (dif[0] + dif[1]) / 2;
    return { W, ok: true, dif, by, say: dif.every((x) => x <= -0.5) && by <= -1 ? 'less' : dif.every((x) => x >= 0.5) && by >= 1 ? 'more' : 'same' };
  }

  /* ── screens ── */
  const U = { tab: 'go', run: null, after: null, flash: '' };
  const TABS = [['go', 'Session'], ['safe', 'Is it safe for me?'], ['dev', 'My device'], ['test', 'Does it help me?'], ['how', 'Evidence and rules']];
  const btn = (a, l, x = '', c = 'btn sm') => `<button type="button" class="${c}" data-act="pmf-${a}" ${x}>${l}</button>`;
  const card = (h, b, s = '') => `<section class="card"><div class="card-h"><h2>${h}</h2>${s}</div>${b}</section>`;
  const fld = (l, n, v, x = '') => `<label class="field"><span>${l}</span><input name="${n}" value="${esc(v == null ? '' : String(v))}" ${x}></label>`;
  const sel = (l, n, o, v) => `<label class="field"><span>${l}</span><select name="${n}">${o.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const rate = (l, n, v = '') => sel(l, n, [['', 'Not now']].concat(Array.from({ length: 11 }, (_, i) => [String(i), i === 0 ? '0, none' : i === 10 ? '10, worst' : String(i)])), v === null ? '' : String(v));
  const feel = (k) => (FEEL.find((f) => f[0] === k) || FEEL[0])[1];
  const areas = AREAS.map((a) => [a, a]);
  const left = () => (U.run ? Math.max(0, Math.ceil((U.run.end - Date.now()) / 1000)) : 0), mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const stops = '<p class="small"><b>Stop</b> if you feel unwell, dizzy, or have palpitations, tingling or more pain. For chest pain, fainting or a seizure, call emergency services.</p>';

  function goTab(d) {
    const G = gate(d), Q = d.study, wk = Q && !Q.ended ? week(Q) : null, L = d.log.slice().sort((a, b) => b.d.localeCompare(a.d)), rated = L.filter((x) => x.b != null && x.a != null).slice(0, 10), H = OS.state.recovery && Array.isArray(OS.state.recovery.logs) ? OS.state.recovery.logs.filter((x) => x.k === 'pemf') : [];
    let main;
    if (U.run) main = card('Session running', `<p class="pmf-t num" id="pmf-t" role="timer" aria-label="Time left">${mmss(left())}</p><p class="small">${esc(U.run.area)}. This is only a timer: start and stop the device yourself.</p>${stops}${btn('end', 'Finish now')} ${btn('cancel', 'Cancel', '', 'btn ghost sm')}`);
    else if (U.after) main = card('How is it now?', `<form data-submit="pmf-save" class="ptb-form"><div class="ptb-two">${rate(`${feel(U.after.k)} now`, 'a')}${fld('Note', 'note', '', 'maxlength="160"')}</div><p class="small">${n1(U.after.min, 'minute')}, ${esc(U.after.area.toLowerCase())}.</p><div class="row"><button class="btn sm">Save session</button>${btn('cancel', 'Don’t save', '', 'btn ghost sm')}</div></form>`);
    else if (!G.ok) main = card('Before you start', `<p>${esc(G.t)}</p>${G.k === 'surgery' ? '' : btn('tab', G.k === 'hold' ? 'See why' : 'Answer the questions', 'data-t="safe"')}`);
    else main = card('Start a session', `${wk != null && wk >= 0 && wk < 4 ? `<p class="banner">${Q.plan[wk] ? 'This is a <strong>session week</strong> in your four-week test.' : 'This is a <strong>week without sessions</strong> in your four-week test. Skip it if you can.'}</p>` : ''}<p class="small">${esc(G.t)}</p><form data-submit="pmf-start" class="ptb-form"><div class="ptb-two">${sel('Where', 'area', areas, L[0] ? L[0].area : AREAS[0])}${fld('Minutes, from the device’s manual', 'min', d.dev.min, 'type="number" min="1" max="60" required')}${sel('What are you tracking?', 'k', FEEL.map(([k, l]) => [k, l]), L[0] ? L[0].k : 'pain')}${rate('How is it now?', 'b')}</div><button class="btn">Start the timer</button></form><p class="fine">Not for the head or neck. Take off watches, and keep phones, bank cards and hearing aids away from the coil. Pulse and brain-wave readings aren’t reliable while the device is on.</p>`);
    const dn = rated.length ? rated.reduce((a, x) => a + (x.a - x.b), 0) / rated.length : null;
    return `${main}${card('Your sessions', `${dn != null && rated.length >= 3 ? `<p class="small">Over your last ${rated.length} rated sessions, your score changed by <b class="num">${dn > 0 ? '+' : dn < 0 ? '−' : ''}${Math.abs(dn).toFixed(1)}</b> on average from before to after. Resting for the same time might do the same. The four-week test is a fairer check.</p>` : ''}${L.length ? `<ul class="ptb-todo">${L.slice(0, 15).map((x) => `<li><span><b>${esc(fd(x.d))}</b><small>${n1(x.min, 'minute')} · ${esc(x.area)}${x.b != null || x.a != null ? ` · ${feel(x.k)} ${x.b == null ? '–' : x.b} → ${x.a == null ? '–' : x.a}` : ''}${x.note ? ` · ${esc(x.note)}` : ''}</small></span>${btn('del', 'Remove', `data-id="${esc(x.id)}" aria-label="Remove the session on ${esc(fd(x.d))}"`, 'btn ghost sm')}</li>`).join('')}</ul>` : '<p class="small">Sessions you save appear here.</p>'}${H.length ? `<p class="small">${n1(H.length, 'more session')} logged in Recovery or sent by a facility.</p>` : ''}`)}`;
  }
  function safeTab(d) {
    const G = gate(d), A = d.ans || {};
    return `${G.k === 'surgery' ? `<p class="banner">${esc(G.t)}</p>` : ''}${card('Tick anything that’s true for you', `<form data-submit="pmf-ans" class="ptb-form">${ASK.map(([k, t]) => `<label class="ptb-ck"><input type="checkbox" name="${k}" ${A[k] ? 'checked' : ''}> <span>${t}</span></label>`).join('')}<button class="btn">${d.ans ? 'Save my answers' : 'Check'}</button></form><p class="fine">Myo asks again every six months. Your answers stay on this device.</p>`)}
      ${d.ans && G.hit && G.hit.length ? card(G.ok ? 'Cleared by a clinician' : 'Check with a clinician first', `<ul class="ptb-todo">${G.hit.map(([, t, w]) => `<li><span><b>${t}</b><small>${w}</small></span></li>`).join('')}</ul>${G.ok ? `<p class="small">You recorded their OK on ${esc(fd(d.okAt))}.</p>${btn('unok', 'Undo', '', 'btn ghost sm')}` : `<p class="small">Show them your device’s name, strength and pulse rate from My device.</p>${btn('ok', 'A clinician who knows about this said it’s OK')}`}`) : d.ans && G.ok ? card('Nothing you ticked rules it out', `<p class="small">Your device’s manual may list other reasons not to use it. If so, follow the manual.</p>${btn('tab', 'Go to sessions', 'data-t="go"')}`) : ''}`;
  }
  function devTab(d) {
    const v = d.dev, t = uT(v.str, v.unit);
    return `${card('My device', `<form data-submit="pmf-dev" class="ptb-form"><div class="ptb-two">${fld('Make and model', 'name', v.name, 'maxlength="60"')}${fld('Pulse rate (Hz)', 'hz', v.hz, 'inputmode="decimal"')}${fld('Peak strength', 'str', v.str, 'inputmode="decimal"')}${sel('Strength in', 'unit', [['µT', 'Microtesla (µT)'], ['mT', 'Millitesla (mT)'], ['G', 'Gauss (G)']], v.unit)}${sel('What it’s sold for', 'clear', CLEAR, v.clear)}${fld('Minutes a session, from the manual', 'min', v.min, 'type="number" min="1" max="60"')}</div><button class="btn">Save</button></form>`)}
      ${t ? card('How strong that is', `<div class="ptb-tiles"><div><span>Microtesla</span><b class="num">${num(t)}</b></div><div><span>Millitesla</span><b class="num">${num(t / 1000)}</b></div><div><span>Gauss</span><b class="num">${num(t / 100)}</b></div></div><p class="small">That’s ${like(t)}. The field drops quickly with distance, so what reaches you is less.</p><p class="fine">Trials have used very different strengths and pulse rates, and stronger isn’t shown to be better. Myo suggests no settings.</p>`) : ''}
      ${v.clear === 'unknown' || v.clear === 'well' ? card('Find out what it’s cleared for', '<p class="small">In the US, “FDA registered” only means the company is on a list. “FDA cleared” means the agency reviewed that device for a stated use. Search the maker’s name in the <a href="https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm" target="_blank" rel="noopener">FDA’s clearance database<span class="sr"> (opens a new tab)</span></a>.</p>') : ''}`;
  }
  function weekRow(q, now) { return `<ol class="pty-s">${q.plan.map((x, w) => `<li ${w === now ? 'aria-current="step"' : ''}><small>Week ${w + 1}${w === now ? ', now' : ''}</small><b>${x ? 'Sessions' : 'No sessions'}</b><small>${esc(fd(plus(q.start, w * 7)))} to ${esc(fd(plus(q.start, w * 7 + 6)))}</small></li>`).join('')}</ol>`; }
  function outcome(q) {
    const R = result(q); if (!R.ok) return '<p>Too many days were missed to say anything fair. Each week needs at least four scores.</p>';
    const f = feel(q.k).toLowerCase(), by = Math.abs(R.by).toFixed(1);
    return `<p><b>${R.say === 'less' ? `Your ${f} was lower in the weeks with sessions, by ${by} points.` : R.say === 'more' ? `Your ${f} was higher in the weeks with sessions, by ${by} points.` : `No clear difference in your ${f}.`}</b></p><div class="ptb-tiles">${R.W.map((w, i) => `<div><span>Week ${i + 1}, ${w.on ? 'sessions' : 'none'}</span><b class="num">${w.m.toFixed(1)}</b><small>${n1(w.n, 'day')} scored</small></div>`).join('')}</div><p class="small">${R.say === 'less' ? 'You knew which weeks were which, and expecting relief can bring some. If it matters to you, run the test again and see whether it repeats.' : R.say === 'more' ? 'Stop using it and talk to a clinician if it stays that way.' : 'The gap was under one point, or the two pairs of weeks disagreed.'}</p>`;
  }
  function testTab(d) {
    const q = d.study, G = gate(d), P = d.past.length ? card('Earlier tests', d.past.slice().reverse().map((x) => `<h3 class="ptb-day">From ${esc(fd(x.start))}</h3>${outcome(x)}`).join('')) : '';
    if (!q) return `${card('A fair four-week test', `<p>Two weeks with sessions and two without, in an order Myo draws at random. You give one score a day. The result stays hidden until the end, so it can’t sway you.</p>${G.ok ? `<form data-submit="pmf-test" class="ptb-form"><div class="ptb-two">${sel('What do you want to change?', 'k', FEEL.map(([k, l]) => [k, l]), 'pain')}${sel('Where', 'area', areas, AREAS[0])}</div><button class="btn">Start today</button></form>` : `<p class="small">${esc(G.t)}</p>${G.k === 'surgery' ? '' : btn('tab', 'Go to the safety questions', 'data-t="safe"')}`}<p class="fine">Keep everything else the same if you can, including medicines. Don’t change a prescribed treatment for this test. If a clinician prescribed your device, ask before you skip a week.</p>`)}${P}`;
    const w = week(q), done = w > 3 || q.ended, n = Object.keys(q.sc).length;
    if (done) return `${card('Your result', `${outcome(q)}${btn('testend', 'Keep this result and finish')}`)}${P}`;
    return `${card(`Week ${w + 1} of 4`, `${weekRow(q, w)}<form data-submit="pmf-score" class="ptb-form row">${rate(`${feel(q.k)} today`, 'v', q.sc[today()] == null ? '' : q.sc[today()])}<button class="btn sm">${q.sc[today()] == null ? 'Save today’s score' : 'Change today’s score'}</button></form><p class="small">${n1(n, 'day')} scored. Each week needs at least four. The result appears after ${esc(fd(plus(q.start, 27)))}.</p>`)}<div class="row">${btn('testx', 'Stop this test', '', 'btn ghost sm')}</div>${P}`;
  }
  function howTab() {
    return `${card('What it is', '<p>PEMF stands for pulsed electromagnetic field. A coil in a mat, pad or ring switches a magnetic field on and off many times a second. You usually feel nothing.</p><p class="small">Myo keeps track of sessions on a device you already have. It doesn’t control the device, choose settings or claim that it treats anything.</p>')}
      ${card('What trials found', `<ul class="ptb-todo pmf-ev">${EV.map(([n, g, t, S]) => `<li><span><b>${n}</b> <span class="chip">${g}</span><small>${t}</small>${S.length ? `<small>${S.map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${l}<span class="sr"> (source, opens a new tab)</span></a>`).join(' · ')}</small>` : ''}</span></li>`).join('')}</ul><p class="fine">Movement and strength work have better evidence for most joint and back pain. ${OS.views.pt ? '<a href="#pt">See Physical therapy</a>.' : ''}</p>`)}
      ${card('Safety', `<p class="small">The trials that looked for serious harm found none, but many didn’t report on it, and most were short. In a lab test of one home system, its stronger pads made some pacemakers misread the heart (<a href="${pm(16607622)}" target="_blank" rel="noopener">Gwechenberger 2006<span class="sr"> (source, opens a new tab)</span></a>).</p>${stops}`)}
      ${card('How it’s regulated in the US', `<p class="small">It depends on the device and the claim. High-frequency pulsed devices for pain and swelling after surgery are Class II and need a prescription (<a href="${ECFR}" target="_blank" rel="noopener">21 CFR 890.5290<span class="sr"> (source, opens a new tab)</span></a>). A mat sold for general wellness can’t claim to treat a disease.</p><p class="small"><b>Not in Myo:</b> anything for the head or brain. Magnetic treatment for depression is medical care, given by clinicians.</p>`)}`;
  }

  let clock = null, lock = null;
  const calm = () => { if (clock) clearInterval(clock); clock = null; if (lock) { try { lock.release(); } catch { /* gone */ } lock = null; } };
  function ring() { try { const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(); o.frequency.value = 660; g.gain.value = 0.08; o.connect(g).connect(A.destination); o.start(); o.stop(A.currentTime + 0.5); o.onended = () => A.close(); } catch { /* no sound here */ } }
  function finish(early) { const r = U.run; if (!r) return; calm(); U.run = null; const mins = early ? Math.max(1, Math.round((Date.now() - r.at) / 6e4)) : r.min; U.after = { ...r, min: mins }; if (!early) { ring(); OS.toast('Time’s up. Turn the device off.'); } if (OS.current === 'pemf') OS.render(); }
  function tick() { const e = document.getElementById('pmf-t'); if (e) e.textContent = mmss(left()); if (U.run && Date.now() >= U.run.end) finish(false); }

  OS.register('pemf', {
    title: 'PEMF companion', icon: 'pemf',
    render() {
      const d = read();
      return `${OS.ui.head('Pulsed magnetic fields', 'PEMF companion', 'Check it’s safe for you, time and log sessions on your own device, and find out fairly whether it helps.')}<div class="cel ptb"><div class="seg kt-tabs" role="tablist" aria-label="PEMF companion">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${U.tab === k}" data-act="pmf-tab" data-t="${k}">${l}</button>`).join('')}</div>${{ go: goTab, safe: safeTab, dev: devTab, test: testTab, how: howTab }[U.tab](d)}</div>`;
    }
  });

  /* ── actions ── */
  const act = (n, f) => OS.act(`pmf-${n}`, f), val = (f, k) => (f.elements[k] ? f.elements[k].value : '');
  act('tab', (el) => { U.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'go'; OS.render(); });
  act('ans', (f) => { const a = Object.fromEntries(ASK.map(([k]) => [k, f.elements[k].checked])); edit((d) => { const same = d.ans && ASK.every(([k]) => !a[k] || d.ans[k]); d.ans = a; d.ansAt = today(); if (!same) d.okAt = null; }, 'Saved'); });
  act('ok', () => { if (window.confirm('Has a clinician who knows about this told you it’s OK to use your device?')) edit((d) => { d.okAt = today(); }, 'Recorded'); });
  act('unok', () => edit((d) => { d.okAt = null; }, 'Removed'));
  act('dev', (f) => { const n = (k) => { const s = val(f, k).trim().replace(',', '.'); return s === '' ? '' : +s; }, hz = n('hz'), st = n('str'); if ((hz !== '' && !(hz > 0)) || (st !== '' && !(st > 0))) { OS.toast('Type the pulse rate and strength as numbers.'); return; } edit((d) => { d.dev = shape({ dev: { name: val(f, 'name'), hz, str: st, unit: val(f, 'unit'), clear: val(f, 'clear'), min: val(f, 'min') } }).dev; }, 'Saved'); });
  act('start', async (f) => {
    const d = read(); if (U.run || !gate(d).ok) { OS.render(); return; } const min = Math.min(60, Math.max(1, Math.round(+val(f, 'min')) || 20)), area = val(f, 'area');
    U.run = { at: Date.now(), end: Date.now() + min * 6e4, min, area: AREAS.includes(area) ? area : AREAS[0], k: val(f, 'k'), b: score(val(f, 'b')) }; U.after = null; clock = setInterval(tick, 500); OS.render();
    try { if (navigator.wakeLock) { const l = await navigator.wakeLock.request('screen'); if (U.run) lock = l; else l.release(); } } catch { /* the timer still works */ }
  });
  act('end', () => finish(true));
  act('cancel', () => { calm(); U.run = null; U.after = null; OS.render(); });
  act('save', (f) => { const r = U.after; if (!r) return; const a = score(val(f, 'a')), note = val(f, 'note'); U.after = null; edit((d) => { d.log.push({ id: uid(), d: today(), min: r.min, area: r.area, k: r.k, b: r.b, a, note: txt(note, 160) }); }, 'Session saved'); });
  act('del', (el) => { if (window.confirm('Remove this session?')) edit((d) => { d.log = d.log.filter((x) => x.id !== el.dataset.id); }, 'Removed'); });
  act('test', (f) => { if (!gate(read()).ok) return; edit((d) => { if (d.study) return false; d.study = { start: today(), plan: draw(), k: val(f, 'k'), area: val(f, 'area'), sc: {}, ended: null }; }, 'Test started'); });
  act('score', (f) => { const v = score(val(f, 'v')); if (v == null) { OS.toast('Pick a score from 0 to 10.'); return; } edit((d) => { if (!d.study) return false; d.study.sc[today()] = v; }, 'Saved'); });
  act('testx', () => { if (window.confirm('Stop this test and delete its scores?')) edit((d) => { d.study = null; }, 'Test stopped'); });
  act('testend', () => edit((d) => { if (!d.study) return false; d.study.ended = today(); d.past.push(d.study); d.study = null; }, 'Kept under Earlier tests'));

  // the pages that already mention PEMF point here, where the safety questions come first
  if (OS.techlab) { const t = OS.techlab.TECH.find((x) => x.k === 'pemf'); if (t) { t.go = 'pemf'; t.does = 'Some trials found less knee or lower back pain for a while; others found no clear benefit. Little for general wellness. PEMF companion has the details.'; t.src = [['Yang 2020, knee and hand arthritis, 15 trials', 32251502], ['Chang 2026, knee arthritis, nine newer trials', 42075549], ['Sun 2022, lower back pain, 14 trials', 35077249]]; } }
  if (OS.recovery) { const m = OS.recovery.MODS.find((x) => x.k === 'pemf'); if (m) m.page = 'pemf'; }

  OS.pemf = { read, shape, gate, draw, result, uT, like, week, EV, ASK, status() { const d = read(), G = gate(d); return d.study ? ['Four-week test running', 'good'] : d.log.length ? [`${n1(d.log.length, 'session')} logged`, 'muted'] : [G.ok ? 'Ready' : 'Safety questions first', 'muted']; } };
})();
