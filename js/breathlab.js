/* ═══ MYO — BREATH LAB: paced breathing by eye, ear or clock, your own best pace, and breath under pressure ═══
   Breathe        · a ring and a rising and falling tone at an even, slow pace; eyes-closed mode (dark screen, tones only);
                    "in time together" locks the ring to the clock, so anyone on the same rhythm breathes in at the same
                    moment, with nothing sent; calm rated before and after; pulse swing live with a strap (js/strap.js)
   Find your pace · five slow paces, two minutes each; with a strap Myo measures how far the pulse swings with each
                    breath and picks the widest, without one the member picks the most comfortable
   Check          · breaths a minute at rest and the comfortable pause after a breath out, compared only with yourself
   Under pressure · a short routine before a big moment, a reset between efforts, and the five parts of performance
                    (breath, mind, movement, recovery, sleep) from data Myo already has
   How it works   · what slow breathing does and doesn't do, who should skip what, sources
   Mind-body practice (js/practice.js) has the breath patterns, meditation and yoga; this page trains one skill in depth.
   No breath holds with heart disease, blood pressure that isn't controlled, or pregnancy (the practice safety check).
   Privacy: everything stays on this device (localStorage "myo-breathlab"), is in "Download my data" and goes with
   "Delete my data". Myo AI gets none of it. Wellness, not treatment. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays } = OS;
  const KEY = 'myo-breathlab';
  const read = () => {
    let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { /* first visit */ }
    return { log: Array.isArray(d.log) ? d.log : [], checks: Array.isArray(d.checks) ? d.checks : [], pace: d.pace && +d.pace.rate ? d.pace : null, routine: d.routine && typeof d.routine === 'object' ? d.routine : {}, prefs: { sound: true, shared: false, min: 5, ...(d.prefs || {}) } };
  };
  const save = (fn) => { const d = read(); fn(d); d.log = d.log.slice(-300); d.checks = d.checks.slice(-200); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { OS.toast('This device is out of room, so Myo couldn’t save that.'); } };
  const TABS = [['go', 'Breathe'], ['find', 'Find your pace'], ['check', 'Check'], ['press', 'Under pressure'], ['how', 'How it works']];
  const RH = {
    settle: { n: 'Settle', in: 5.5, out: 5.5, min: 5, use: 'Even and slow, five and a half seconds each way. For calm at any time of day.' },
    steady: { n: 'Steady', in: 5, out: 5, min: 3, use: 'Six breaths a minute. For a clear head before work, a talk or a match.' },
    down: { n: 'Wind down', in: 4, out: 6, min: 10, use: 'A longer breath out. For the last minutes before bed.' },
    reset: { n: 'Between efforts', in: 3, out: 5, min: 1, use: 'One minute to bring breathing down after a hard set or a rally.' }
  };
  const SRC = {
    laborde: ['Effects of voluntary slow breathing on heart rate and heart rate variability: a systematic review and meta-analysis', 35623448, 'Laborde 2022'],
    fincham: ['Effect of breathwork on stress and mental health: a meta-analysis of randomised-controlled trials', 36624160, 'Fincham 2023'],
    lehrer: ['Heart rate variability biofeedback: how and why does it work?', 25101026, 'Lehrer 2014'],
    steffen: ['The impact of resonance frequency breathing on measures of heart rate variability, blood pressure, and mood', 28890890, 'Steffen 2017'],
    russo: ['The physiological effects of slow breathing in the healthy human', 29209423, 'Russo 2017']
  };
  const PPR = ['The effectiveness of pre-performance routines in sports: a meta-analysis', 'https://doi.org/10.1080/1750984X.2021.1944271', 'Rupprecht 2021'];
  const link = (u, t, l) => `<a href="${u}" target="_blank" rel="noopener" title="${esc(t)}">${esc(l)}</a>`;
  const cite = (...k) => `<span class="mtb-cite">${k.map((x) => (x === 'ppr' ? link(PPR[1], PPR[0], PPR[2]) : link(`https://pubmed.ncbi.nlm.nih.gov/${SRC[x][1]}/`, SRC[x][0], SRC[x][2]))).join(' ')}</span>`;
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
  const BL = { tab: 'go', k: 'settle', stage: 'set', before: null, rec: null, find: null, tap: null, hold: null, drill: null };

  // how far the pulse swings with each breath: highest minus lowest beat in every breath, averaged
  function swing(beats, cycle) {
    if (beats.length < 8) return null;
    const t0 = beats[0][0], by = new Map();
    beats.forEach(([t, rr]) => { const c = Math.floor((t - t0) / cycle); if (!by.has(c)) by.set(c, []); by.get(c).push(60000 / rr); });
    const w = [...by.values()].filter((h) => h.length >= 4).map((h) => Math.max(...h) - Math.min(...h));
    return w.length ? Math.round(mean(w) * 10) / 10 : null;
  }
  const noHold = (s) => {
    const sc = (OS.practice && OS.practice.read().screen) || {}; let pg = false; try { pg = !!(OS.pregnancy && OS.pregnancy.status && OS.pregnancy.status(s)); } catch { /* none */ }
    return !!(sc.heart || sc.bp || sc.preg || pg);
  };

  /* ── the pacer: one clock drives the ring, the tone and the cue; it survives a page redraw ── */
  const P = { on: false, raf: 0, ph: '', ctx: null };
  const wall = () => Date.now() / 1000, mono = () => performance.now() / 1000;
  function tone(kind, sec) {
    if (!P.sound) return;
    try {
      if (!P.ctx) P.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (P.ctx.state === 'suspended') P.ctx.resume();
      const c = P.ctx, t = c.currentTime + 0.02, lo = 174.6, hi = 261.6;
      [[1, 0.07], [2, 0.018]].forEach(([m, g]) => {
        const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.connect(a); a.connect(c.destination);
        o.frequency.setValueAtTime((kind === 'in' ? lo : hi) * m, t); o.frequency.linearRampToValueAtTime((kind === 'in' ? hi : lo) * m, t + sec);
        a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + Math.min(0.8, sec * 0.25)); a.gain.linearRampToValueAtTime(0.0001, t + sec - 0.05);
        o.start(t); o.stop(t + sec); P.osc = (P.osc || []).filter((x) => x.end > c.currentTime).concat({ o, end: t + sec });
      });
    } catch { P.sound = false; }
  }
  const quiet = () => { (P.osc || []).forEach((x) => { try { x.o.stop(); } catch { /* ended */ } }); P.osc = []; };
  // where in the breath are we: [phase, 0 to 1 through it, 0 (empty) to 1 (full)]
  function where(cfg, sec) {
    const cyc = cfg.in + cfg.out, x = ((sec % cyc) + cyc) % cyc, e = (v) => (1 - Math.cos(Math.PI * v)) / 2;
    return x < cfg.in ? ['in', x / cfg.in, e(x / cfg.in)] : ['out', (x - cfg.in) / cfg.out, 1 - e((x - cfg.in) / cfg.out)];
  }
  function start(cfg) {
    stop(); Object.assign(P, { on: true, in: cfg.in, out: cfg.out, len: cfg.min * 60, t0: mono(), shared: !!cfg.shared, sound: cfg.sound !== false, done: cfg.done, ph: '', swingAt: 0 });
    P.raf = requestAnimationFrame(tick);
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { if (P.on) P.lock = w; else w.release(); }).catch(() => {}); } catch { /* not offered */ }
  }
  function stop() {
    P.on = false; cancelAnimationFrame(P.raf); quiet(); if (P.lock) { try { P.lock.release(); } catch { /* released */ } P.lock = null; }
    const d = document.getElementById('blab-dark'); if (d) d.remove();
  }
  function tick() {
    if (!P.on) return;
    const el = mono() - P.t0, [ph, part, full] = where(P, P.shared ? wall() : el), $ = (i) => document.getElementById(i);
    if (el >= P.len) { const f = P.done, sec = P.len; stop(); if (f) f(sec); return; }
    if (ph !== P.ph) { const s = ph === 'in' ? P.in : P.out; tone(ph, Math.max(0.4, s * (1 - part))); P.ph = ph; document.querySelectorAll('.blab-cue').forEach((c) => { c.textContent = ph === 'in' ? 'Breathe in' : 'Breathe out'; }); }
    const r = $('blab-ring'); if (r) r.style.transform = `scale(${(0.42 + 0.58 * full).toFixed(4)})`;
    const l = $('blab-left'); if (l) l.textContent = mmss(P.len - el);
    if (OS.strap && OS.strap.on && el - P.swingAt > 1) {
      P.swingAt = el; const w = swing(OS.strap.beats(Math.min(60, Math.max(20, el))), P.in + P.out), h = $('blab-hr'), z = $('blab-sw');
      if (h) h.textContent = OS.strap.hr || '—'; if (z) z.textContent = w == null ? '—' : Math.round(w);
    }
    P.raf = requestAnimationFrame(tick);
  }
  function dark() {
    if (document.getElementById('blab-dark')) return;
    const d = document.createElement('div'); d.id = 'blab-dark'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Eyes closed');
    d.innerHTML = '<p>Eyes closed. The tone rises as you breathe in and falls as you breathe out.</p><button type="button">Open my eyes</button>'; document.body.append(d);
    const b = d.querySelector('button'), off = () => { d.remove(); const x = document.querySelector('[data-act="blab-dark"]'); if (x) x.focus(); }; b.addEventListener('click', off); d.addEventListener('keydown', (e) => { if (e.key === 'Escape') off(); }); b.focus();
  }

  /* ── pieces ── */
  const cfgOf = (d) => { if (BL.k === 'own' && d.pace) { const h = 30 / d.pace.rate; return { n: 'My pace', in: h, out: h, min: d.prefs.min }; } const r = RH[BL.k] || RH.settle; return { ...r, min: d.prefs[`m_${BL.k}`] || r.min }; };
  const secs = (x) => (Math.round(x * 10) / 10).toString();
  const ring = (big) => `<div class="blab-stage${big ? ' big' : ''}"><div class="blab-ringw" aria-hidden="true"><i class="blab-out"></i><i class="blab-ring" id="blab-ring"></i></div><div class="blab-mid"><b class="blab-cue">${P.on && P.ph === 'out' ? 'Breathe out' : 'Breathe in'}</b><span class="num" id="blab-left" role="timer">${P.on ? mmss(P.len - (mono() - P.t0)) : ''}</span></div></div>`;
  const live = () => (OS.strap && OS.strap.on ? `<div class="blab-live"><span>Pulse <b class="num" id="blab-hr">${OS.strap.hr || '—'}</b></span><span>Swing with each breath <b class="num" id="blab-sw">—</b> beats</span></div>` : '');
  const strapRow = () => (!OS.strap ? '' : OS.strap.on ? `<p class="small">${icon('check', 14)} ${esc(OS.strap.name)} connected. <button class="link small" data-act="blab-strap-off">Disconnect</button></p>` : OS.strap.ok ? `<div class="row"><button class="btn ghost sm" data-act="blab-strap" ${OS.strap.state === 'connecting' ? 'disabled' : ''}>${icon('wearable', 15)} ${OS.strap.state === 'connecting' ? 'Connecting…' : 'Connect a chest strap'}</button></div>` : '<p class="fine">To see your pulse swing with each breath, open Myo in Chrome or Edge on a computer or Android phone and connect a chest strap.</p>');
  const scale = (act, q) => `<fieldset class="blab-rate"><legend>${q}</legend>${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="${act}" data-v="${n}">${n}</button>`).join('')}<span class="fine">1 tense · 5 calm</span></fieldset>`;
  const minutes7 = (d) => Math.round(d.log.filter((x) => x.d >= dayKey(addDays(new Date(), -6))).reduce((a, x) => a + (+x.min || 0), 0));

  function goTab(s) {
    const d = read(), c = cfgOf(d);
    if (BL.stage === 'run') return `<section class="card blab-run"><div class="card-h"><h2>${esc(c.n)}</h2><span class="muted small">in ${secs(c.in)} s · out ${secs(c.out)} s</span></div>${ring(true)}${live()}
        <div class="row blab-c"><button class="btn ghost" data-act="blab-dark">${icon('moon', 15)} Eyes closed</button><button class="btn ghost" data-act="blab-end">Finish now</button></div>
        <p class="fine blab-c">${P.shared ? 'In time together: everyone on this rhythm is breathing in with you, by the clock.' : 'Breathe through your nose if you can, low and quiet.'} Feel light-headed? Go back to your normal breathing.</p></section>`;
    if (BL.stage === 'after') return `<section class="card blab-run"><div class="card-h"><h2>Done: ${secs(BL.rec.min)} minute${BL.rec.min === 1 ? '' : 's'}</h2></div>${scale('blab-after', 'How do you feel now?')}<div class="row blab-c"><button class="btn ghost sm" data-act="blab-after" data-v="0">Skip</button></div></section>`;
    const own = d.pace ? [['own', { n: 'My pace', in: 30 / d.pace.rate, out: 30 / d.pace.rate, use: `Your own best pace, ${d.pace.rate} breaths a minute.` }]] : [];
    const L = d.log.filter((x) => x.a && x.b), up = L.length >= 3 ? mean(L.map((x) => x.b - x.a)) : null, mins = d.prefs[`m_${BL.k}`] || (RH[BL.k] || { min: d.prefs.min }).min;
    return `<section class="card"><div class="card-h"><h2>Choose a rhythm</h2><span class="muted small">${minutes7(d)} min in the last 7 days</span></div>
        <div class="blab-pick" role="group" aria-label="Rhythm">${own.concat(Object.entries(RH)).map(([k, r]) => `<button type="button" data-act="blab-k" data-k="${k}" aria-pressed="${BL.k === k}"><b>${esc(r.n)}</b><span class="num">${secs(r.in)} in · ${secs(r.out)} out</span><small>${esc(r.use)}</small></button>`).join('')}</div>
        <div class="blab-set"><label class="field" for="blab-min"><span>Minutes</span><select id="blab-min" data-change="blab-min">${[1, 2, 3, 5, 10, 15, 20].map((m) => `<option ${m === mins ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
          <label class="blab-ck"><input type="checkbox" data-change="blab-pref" data-k="sound" ${d.prefs.sound ? 'checked' : ''}> Rising and falling tone</label>
          <label class="blab-ck"><input type="checkbox" data-change="blab-pref" data-k="shared" ${d.prefs.shared ? 'checked' : ''}> In time together</label></div>
        ${scale('blab-before', 'How do you feel right now? Tap to start')}
        <div class="row"><button class="btn" data-act="blab-before" data-v="0">${icon('play', 16)} Start without rating</button></div>${strapRow()}
        <p class="fine">In time together sets the ring by the clock, not by when you press start, so you and anyone else on the same rhythm breathe in at the same moment wherever you are. Nothing is sent. Never do this while driving or in water.</p></section>
      ${d.log.length ? `<section class="card"><div class="card-h"><h2>Lately</h2></div>${up != null ? `<p class="small">Across ${L.length} rated sessions, calm moved <b>${up >= 0 ? '+' : '−'}${Math.abs(up).toFixed(1)}</b> on the five-point scale from before to after.</p>` : ''}
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Your last breathing sessions</caption><thead><tr><th scope="col">Day</th><th scope="col">Rhythm</th><th scope="col">Minutes</th><th scope="col">Calm</th>${d.log.some((x) => x.sw) ? '<th scope="col">Pulse swing</th>' : ''}</tr></thead><tbody>${d.log.slice(-6).reverse().map((x) => `<tr><th scope="row">${esc(x.d)}</th><td>${esc(x.n)}</td><td class="num">${secs(x.min)}</td><td class="num">${x.a && x.b ? `${x.a} → ${x.b}` : '—'}</td>${d.log.some((z) => z.sw) ? `<td class="num">${x.sw ? `${Math.round(x.sw)} beats` : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div></section>` : ''}`;
  }

  /* find your pace */
  const PACES = [6.5, 6, 5.5, 5, 4.5];
  function best(res) {
    const S = res.filter((r) => r.sw != null); if (S.length >= 3) return { ...S.reduce((m, r) => (r.sw > m.sw ? r : m)), how: 'strap' };
    const F = res.filter((r) => r.feel); return F.length ? { ...F.reduce((m, r) => (r.feel > m.feel ? r : m)), how: 'feel' } : null;
  }
  function findTab() {
    const d = read(), F = BL.find;
    if (F && F.stage === 'run') return `<section class="card blab-run"><div class="card-h"><h2>Pace ${F.i + 1} of ${PACES.length}</h2><span class="muted small">${PACES[F.i]} breaths a minute</span></div>${ring(true)}${live()}<div class="row blab-c"><button class="btn ghost" data-act="blab-find-skip">Skip to the next</button><button class="btn ghost" data-act="blab-find-stop">Stop</button></div></section>`;
    if (F && F.stage === 'feel') return `<section class="card blab-run"><div class="card-h"><h2>How was ${PACES[F.i]} breaths a minute?</h2></div><fieldset class="blab-rate"><legend>How comfortable was it?</legend>${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="blab-feel" data-v="${n}">${n}</button>`).join('')}<span class="fine">1 a strain · 5 easy</span></fieldset></section>`;
    const res = F && F.stage === 'done' ? F.res : null, b = res ? best(res) : null;
    return `${res ? `<section class="card"><div class="card-h"><h2>${b ? `Your pace: ${b.rate} breaths a minute` : 'Not enough to say yet'}</h2></div>
        ${b ? `<p class="small">${b.how === 'strap' ? `Your pulse swung most at this pace: about ${Math.round(b.sw)} beats with each breath.` : 'This was the most comfortable of the paces you tried.'} That is ${secs(30 / b.rate)} seconds in and ${secs(30 / b.rate)} seconds out.</p>` : '<p class="small">Try at least three paces, or rate one.</p>'}
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Each pace you tried</caption><thead><tr><th scope="col">Breaths a minute</th><th scope="col">${res.some((r) => r.sw != null) ? 'Pulse swing' : 'Comfort'}</th></tr></thead><tbody>${res.map((r) => `<tr><th scope="row" class="num">${r.rate}</th><td class="num">${r.sw != null ? `${Math.round(r.sw)} beats` : r.feel ? `${r.feel} of 5` : '—'}</td></tr>`).join('')}</tbody></table></div>
        ${b ? '<div class="row"><button class="btn" data-act="blab-usepace">Use this pace</button></div>' : ''}</section>` : ''}
      <section class="card"><div class="card-h"><h2>Find your own pace</h2>${d.pace ? `<span class="muted small">Now ${d.pace.rate} a minute, set ${esc(d.pace.d)}</span>` : ''}</div>
        <p>Your pulse speeds up a little as you breathe in and slows as you breathe out. At one slow pace, usually between four and a half and six and a half breaths a minute, that swing is widest.${cite('lehrer')} In one study, people breathing at their own pace felt better afterwards than people breathing slightly faster.${cite('steffen')}</p>
        <p class="small">You’ll try five paces for two minutes each, about ten minutes in all. ${OS.strap && OS.strap.on ? 'Your strap is connected, so Myo will measure the swing.' : 'With a chest strap Myo measures the swing. Without one, you rate how comfortable each pace was.'}</p>
        <div class="row"><button class="btn" data-act="blab-find">${icon('play', 16)} Start</button></div>${strapRow()}</section>`;
  }

  /* check */
  function checkTab(s) {
    const d = read(), T = BL.tap, H = BL.hold, nh = noHold(s), last = (k) => d.checks.filter((c) => c.k === k).slice(-5).reverse();
    const tbl = (k, u) => { const L = last(k); return L.length ? `<p class="small">Your last checks: ${L.map((c) => `<b class="num">${c.v}</b> ${u} <span class="muted">(${esc(c.d.slice(5))})</span>`).join(' · ')}</p>` : ''; };
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Breaths a minute at rest</h2></div>
        <p class="small">Sit quietly for a few minutes first. Then tap the button each time you start to breathe in, for eight breaths. Try not to change how you breathe.</p>
        <button class="blab-tap" data-act="blab-tap">${T ? `<b class="num">${T.length}</b><span>of 9 taps</span>` : '<b>Tap</b><span>at each breath in</span>'}</button>
        ${tbl('rate', 'a minute')}<p class="fine">Adults at rest usually take 12 to 20. A ring or strap that measures you asleep is steadier than counting awake.</p></section>
      <section class="card"><div class="card-h"><h2>Comfortable pause</h2></div>
        ${nh ? '<p>Skipped for you: your safety check lists heart disease, blood pressure or pregnancy, so Myo leaves breath holds out.</p>' : `<p class="small">Breathe normally. After a normal breath <b>out</b>, close your mouth, press start and wait. Stop at the first clear urge to breathe, not as long as you can. Your next breath should be calm.</p>
        <button class="blab-tap" data-act="blab-hold">${H ? '<b class="num" id="blab-holdt">0.0</b><span>tap at the first urge</span>' : '<b>Start</b><span>after a breath out</span>'}</button>${tbl('hold', 's')}
        <p class="fine">A longer pause over weeks can mean you’re more at ease with the urge to breathe. Compare it only with your own earlier checks. Leave this out with heart or lung disease, high blood pressure or pregnancy.</p>`}</section></div>`;
  }

  /* under pressure */
  function parts(s) {
    const safe = (f) => { try { return f(); } catch { return null; } }, sc = OS.scores(s), v = s.vitals || {}, d = read(), k = dayKey(), pr = safe(() => OS.practice.summary(s)), m = minutes7(d) + ((pr && pr.minutesLast7Days) || 0);
    const mood = ((s.life && s.life.mood) || {})[k], sets = (((s.training || {}).session || {}).exercises || []).flatMap((e) => e.sets || []), dn = sets.filter((x) => x.done).length;
    return [['Breath', m ? `${m} minutes in 7 days` : 'Nothing logged this week', !!m, 'breathlab', 'Do three minutes'], ['Mind', mood ? 'Checked in today' : 'No check-in today', !!mood, 'mind', 'Check in'], ['Movement', sets.length ? `${dn} of ${sets.length} sets today` : 'No session planned', dn > 0, 'training', 'Open training'],
      ['Recovery', sc.readiness != null ? `Readiness ${Math.round(sc.readiness)}` : 'No readiness yet', sc.readiness != null, 'recovery', 'Open recovery'], ['Sleep', v.sleepH != null ? `${v.sleepH} hours last night` : 'No sleep yet', v.sleepH != null, 'sleep', 'Open sleep']].filter((p) => p[3] === 'breathlab' || OS.views[p[3]]);
  }
  const STEPS = [[20, 'Two slow breaths', 'In through the nose, a longer breath out. Let your shoulders drop.'], [6, 'Your word', ''], [8, 'Your spot', ''], [6, 'Your first move', '']];
  function pressTab(s) {
    const d = read(), R = d.routine, D = BL.drill;
    const st = (i) => [STEPS[i][2], R.word ? `Say it to yourself: “${R.word}”.` : 'Say one word that brings out your best: “smooth”, “ready”, “drive”.', R.spot ? `Rest your eyes on ${R.spot}.` : 'Rest your eyes on one small thing in front of you.', R.move ? `See it, then do it: ${R.move}.` : 'See the first thing you’ll do, then do it.'][i];
    if (D) return `<section class="card blab-run"><div class="card-h"><h2>${STEPS[D.i][1]}</h2><span class="muted small">Step ${D.i + 1} of 4</span></div><p class="blab-big" aria-live="assertive">${esc(st(D.i))}</p><div class="blab-bar"><i style="animation-duration:${STEPS[D.i][0]}s"></i></div>${D.hard ? `<p class="blab-hard">While you do it, count back from ${D.from} in sevens.</p>` : ''}<div class="row blab-c"><button class="btn ghost" data-act="blab-drill-stop">Stop</button></div></section>`;
    return `<section class="card"><div class="card-h"><h2>Before a big moment</h2><span class="muted small">40 seconds</span></div>
        <p class="small">A short routine you do the same way every time helps performance, in practice and under pressure.${cite('ppr')} Make it yours, then rehearse it until it runs by itself.</p>
        <form data-submit="blab-routine" class="mtb-form" autocomplete="off">
          <label class="field" for="blab-w"><span>My word</span><input id="blab-w" name="word" maxlength="24" value="${esc(R.word || '')}" placeholder="smooth"></label>
          <label class="field" for="blab-s"><span>I look at</span><input id="blab-s" name="spot" maxlength="48" value="${esc(R.spot || '')}" placeholder="the rim, the bar, the back wall"></label>
          <label class="field" for="blab-m"><span>My first move</span><input id="blab-m" name="move" maxlength="60" value="${esc(R.move || '')}" placeholder="push the floor away"></label>
          <div class="row"><button class="btn ghost" type="submit">Save</button></div></form>
        <div class="row"><button class="btn" data-act="blab-drill">${icon('play', 16)} Run it</button><button class="btn ghost" data-act="blab-drill" data-h="1">Run it with a distraction</button></div>
        <p class="fine">With a distraction, you count backwards while you do it. Practising with a little pressure on makes the real thing feel familiar.</p></section>
      <section class="card"><div class="card-h"><h2>Between efforts</h2></div><p class="small">After a hard set your breathing will be fast and that is right. Let it be for a few breaths, then use one minute of longer breaths out to bring it down before you go again.</p><div class="row"><button class="btn ghost" data-act="blab-quick">${icon('play', 16)} One-minute reset</button></div></section>
      <section class="card"><div class="card-h"><h2>Train the whole system</h2><span class="muted small">Today, from what Myo already knows</span></div>
        <ul class="blab-parts">${parts(s).map(([n, t, on, go, cta]) => `<li data-on="${on}"><b>${n}</b><span>${esc(t)}</span>${go === 'breathlab' ? '<button class="link small" data-act="blab-tab" data-t="go">Do three minutes</button>' : `<a class="link small" href="#${go}">${cta}</a>`}</li>`).join('')}</ul></section>`;
  }
  function howTab() {
    return `<section class="card"><div class="card-h"><h2>What slow breathing does</h2></div><ul class="small bc-ref">
        <li>While you breathe slowly, your pulse varies more from beat to beat. That is well shown across many studies.${cite('laborde', 'russo')}</li>
        <li>Across trials, breathwork lowered stress a little to moderately compared with doing something else. Many of those trials were small.${cite('fincham')}</li>
        <li>Pulse and blood pressure rise and fall together in a loop. Around six breaths a minute, breathing falls in step with that loop, which is why the swing gets bigger.${cite('lehrer')}</li></ul></section>
      <section class="card"><div class="card-h"><h2>What Myo won’t claim</h2></div><ul class="small bc-ref">
        <li>You may see apps promise a set percentage off your stress hormone or onto your focus. Results vary too much between people and studies for Myo to promise a number.</li>
        <li>A wide swing is not a health score. It gets smaller with age for everyone.</li>
        <li>Breathing exercises are not a treatment for asthma, high blood pressure, anxiety or panic. They can sit beside the care you have.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Go gently</h2></div><ul class="small bc-ref">
        <li>Light-headed or tingling? You’re breathing too much. Go back to normal breathing.</li>
        <li>If focusing on your breath makes you anxious, try feeling your feet on the floor instead, or use <a href="#practice">Mind-body practice</a>.</li>
        <li>With heart or lung disease, high blood pressure that isn’t controlled, or pregnancy: no breath holds, and ask your clinician before starting.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Sources</h2></div><ol class="ai-src">${Object.values(SRC).map(([t, p, l]) => `<li>${link(`https://pubmed.ncbi.nlm.nih.gov/${p}/`, t, t)} <span class="muted small">${esc(l)}</span></li>`).join('')}<li>${link(PPR[1], PPR[0], PPR[0])} <span class="muted small">${PPR[2]}</span></li></ol></section>`;
  }

  OS.register('breathlab', {
    title: 'Breath lab', icon: 'wave',
    render(s) {
      return `${OS.ui.head('Life · breath', 'Breath lab', 'Slow your breathing by eye or by ear, find the pace that suits you, and use it when it counts.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Breath lab">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BL.tab === k}" class="${BL.tab === k ? 'on' : ''}" data-act="blab-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${{ go: goTab, find: findTab, check: checkTab, press: pressTab, how: howTab }[BL.tab](s)}`;
    }
  });
  const clear = () => { stop(); clearTimeout(BL.dt); clearInterval(BL.ht); BL.stage = 'set'; BL.drill = null; BL.hold = null; BL.tap = null; if (BL.find && BL.find.stage !== 'done') BL.find = null; };
  OS.on('route', (n) => { if (n !== 'breathlab' && (P.on || BL.drill || BL.hold || BL.stage !== 'set' || BL.find)) { clear(); BL.find = null; } });

  function finish(sec) {
    const c = BL.cfg, min = Math.round((sec / 60) * 10) / 10, sw = OS.strap && OS.strap.on ? swing(OS.strap.beats(Math.min(sec, 300)), c.in + c.out) : null;
    if (sec < 20) { BL.stage = 'set'; OS.render(); return; }
    BL.rec = { d: dayKey(), at: new Date().toISOString(), k: BL.k, n: c.n, min, a: BL.before || null, sw }; BL.stage = 'after'; OS.render();
  }
  function begin(v) { const d = read(); BL.before = +v || null; BL.cfg = cfgOf(d); BL.stage = 'run'; BL.tab = 'go'; start({ ...BL.cfg, sound: d.prefs.sound, shared: d.prefs.shared, done: finish }); OS.render(); }
  OS.act('blab-tab', (el) => { clear(); BL.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'go'; OS.render(); });
  OS.act('blab-k', (el) => { BL.k = el.dataset.k; OS.render(); });
  OS.change('blab-min', (el) => save((d) => { d.prefs[BL.k === 'own' ? 'min' : `m_${BL.k}`] = +el.value || 5; }));
  OS.change('blab-pref', (el) => save((d) => { d.prefs[el.dataset.k] = el.checked; }));
  OS.act('blab-before', (el) => begin(el.dataset.v));
  OS.act('blab-quick', () => { BL.k = 'reset'; begin(0); });
  OS.act('blab-end', () => { const sec = mono() - P.t0; stop(); finish(sec); });
  OS.act('blab-dark', dark);
  OS.act('blab-after', (el) => { const v = +el.dataset.v || null; save((d) => { d.log.push({ ...BL.rec, b: v }); }); BL.stage = 'set'; BL.rec = null; OS.render(); OS.toast('Session saved on this device'); });
  OS.act('blab-strap', () => { const p = OS.strap.connect(); OS.render(); p.then((n) => { OS.toast(`${n} connected`); if (OS.current === 'breathlab') OS.render(); }).catch((e) => { OS.toast(e.message); if (OS.current === 'breathlab') OS.render(); }); });
  OS.act('blab-strap-off', () => { OS.strap.disconnect(); OS.render(); });

  function pace() { const F = BL.find, h = 30 / PACES[F.i]; F.stage = 'run'; start({ in: h, out: h, min: 2, sound: read().prefs.sound, done: paceDone }); OS.render(); }
  function paceDone() {
    const F = BL.find, cyc = 60 / PACES[F.i], el = mono() - P.t0, sw = el > 60 && OS.strap && OS.strap.on ? swing(OS.strap.beats(Math.max(30, el - 30)), cyc) : null;
    F.res.push({ rate: PACES[F.i], sw }); if (sw == null && el > 40) { F.stage = 'feel'; OS.render(); return; } nextPace();
  }
  function nextPace() { const F = BL.find; F.i++; if (F.i >= PACES.length) { F.stage = 'done'; OS.render(); } else pace(); }
  OS.act('blab-find', () => { BL.find = { i: 0, res: [], stage: 'run' }; pace(); });
  OS.act('blab-find-skip', () => { stop(); paceDone(); });
  OS.act('blab-find-stop', () => { stop(); const F = BL.find; F.stage = F.res.length ? 'done' : 'none'; if (!F.res.length) BL.find = null; OS.render(); });
  OS.act('blab-feel', (el) => { const F = BL.find; F.res[F.res.length - 1].feel = +el.dataset.v; nextPace(); });
  OS.act('blab-usepace', () => { const b = best(BL.find.res); if (!b) return; save((d) => { d.pace = { rate: b.rate, d: dayKey(), how: b.how }; }); BL.find = null; BL.tab = 'go'; BL.k = 'own'; OS.render(); OS.toast(`Your pace is set to ${b.rate} breaths a minute`); });

  OS.act('blab-tap', () => {
    const t = mono(); if (!BL.tap || t - BL.tap[BL.tap.length - 1] > 20) BL.tap = [];
    BL.tap.push(t); if (BL.tap.length < 9) { OS.render(); const b = document.querySelector('.blab-tap'); if (b) b.focus(); return; }
    const v = Math.round((8 / (t - BL.tap[0])) * 600) / 10; BL.tap = null;
    if (v < 3 || v > 45) { OS.render(); OS.toast('Those taps didn’t look like breaths. Try again, one tap at each breath in.'); return; }
    save((d) => { d.checks.push({ k: 'rate', d: dayKey(), v }); }); OS.render(); OS.toast(`${v} breaths a minute`);
  });
  OS.act('blab-hold', () => {
    if (noHold(OS.state)) return;
    if (!BL.hold) { BL.hold = mono(); OS.render(); clearInterval(BL.ht); BL.ht = setInterval(() => { const e = document.getElementById('blab-holdt'); if (e && BL.hold) e.textContent = (mono() - BL.hold).toFixed(1); if (BL.hold && mono() - BL.hold > 120) { clearInterval(BL.ht); BL.hold = null; OS.render(); } }, 100); return; }
    const v = Math.round((mono() - BL.hold) * 10) / 10; clearInterval(BL.ht); BL.hold = null; if (v < 1.5) { OS.render(); return; }
    save((d) => { d.checks.push({ k: 'hold', d: dayKey(), v }); }); OS.render(); OS.toast(`${v} seconds. Breathe normally now.`);
  });

  OS.act('blab-routine', (f) => { const fd = new FormData(f), g = (k) => String(fd.get(k) || '').trim().slice(0, 60); save((d) => { d.routine = { word: g('word'), spot: g('spot'), move: g('move') }; }); OS.render(); OS.toast('Your routine is saved on this device'); });
  function step() { const D = BL.drill; if (!D) return; clearTimeout(BL.dt); BL.dt = setTimeout(() => { D.i++; if (D.i >= STEPS.length) { BL.drill = null; OS.render(); OS.toast('Go.'); } else { OS.render(); step(); } }, STEPS[D.i][0] * 1000); }
  OS.act('blab-drill', (el) => { BL.drill = { i: 0, hard: !!el.dataset.h, from: 200 + Math.floor(Math.random() * 300) }; OS.render(); step(); });
  OS.act('blab-drill-stop', () => { clearTimeout(BL.dt); BL.drill = null; OS.render(); });

  OS.breathlab = { read, swing, where, best, parts, noHold,
    status() { const d = read(), m = minutes7(d); return m ? [`${m} min this week${d.pace ? ` · your pace ${d.pace.rate}` : ''}`, 'good'] : ['Slow breathing by eye, ear or clock', 'muted']; } };
})();
