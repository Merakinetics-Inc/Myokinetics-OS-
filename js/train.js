/* ═══ MYOKINETICS OS v4 — PERFORMANCE LAYER: Training · Machines · AR-Vision ═══
   Training is a live workout logger. The session clock and the rest and hold timers stay pinned at the top while
   you scroll, and chime (and vibrate) when time is up, also from another page. Every exercise shows what you did
   last time and today's weight with the reason for it, keeps its history, and marks personal records (estimated
   one-rep max, or the longest hold). Members add their own exercises; holds are timed in seconds. */
(function () {
  'use strict';
  const { esc, clamp, lerp, dayKey, fmtDate, fmt, pill, icon, uid } = OS;
  const H = () => OS.ui;
  const e1rm = (w, r) => (r > 0 ? w * (1 + r / 30) : 0);
  const MUSCLE_LOAD = {
    'Machine Shoulder Press': { delts: 1, triceps: 0.7, chest: 0.3, core: 0.3 }, 'Incline Dumbbell Press': { chest: 1, delts: 0.6, triceps: 0.5 },
    'Cable Fly': { chest: 0.9, delts: 0.3, biceps: 0.2 }, 'ISO Flow Rotation': { core: 1, obliques: 1 },
    'Rope Triceps Extension': { triceps: 1, forearms: 0.3 }, 'Rack Squat': { quads: 1, adductors: 0.6, core: 0.5, calves: 0.3 }
  };
  function muscleLoad(ses) {
    const done = {}, plan = {};
    ses.exercises.forEach((e) => { const m = MUSCLE_LOAD[e.name] || ((xdOf(e) || {}).mus) || {}; const f = e.sets.filter((x) => x.done).length / Math.max(1, e.sets.length); Object.entries(m).forEach(([k, v]) => { done[k] = (done[k] || 0) + v * f; plan[k] = (plan[k] || 0) + v; }); });
    const max = Math.max(1, ...Object.values(plan)); const out = {};
    Object.keys(plan).forEach((k) => { out[k] = { done: done[k] / max, plan: plan[k] / max }; });
    return out;
  }
  // the directory entry for a session exercise (by its link, else its name)
  const xdOf = (e) => (OS.exlib ? (e.xd && OS.exlib.byId(e.xd)) || OS.exlib.find(e.name) : null);
  // today's saved form checks for an exercise: the average score, used to hold the weight until the form is clean
  function formToday(T, name, d = dayKey()) { const L = ((T.form && T.form[name]) || []).filter((x) => x && x.d === d); return L.length ? { n: L.length, score: Math.round(L.reduce((a, x) => a + (+x.score || 0), 0) / L.length) } : null; }
  const machineOf = (s, id) => (!id || id === 'free' ? { name: 'Free weights or bodyweight', status: '' } : s.machines.find((m) => m.id === id) || { name: id, status: 'offline' });

  /* ── logger helpers ── */
  const isHold = (e) => e.target.unit === 's';
  const INC = { lb: 2.5, kg: 1.25, s: 5 };
  const step = (e) => INC[e.target.unit] || 2.5;
  const fw = (x) => Number(x).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const doneSets = (e) => e.sets.filter((x) => x.done);
  // on the APS Machine the weight helps you up: less of it is harder, it isn't weight lifted, and more is never a record
  const isAssist = (e) => !!(xdOf(e) || {}).assist;
  const helpOf = (h) => Math.min(...h.sets.filter((x) => +x[1] > 0).map((x) => +x[0] || 0));
  const setScore = (e, x) => (isAssist(e) ? 0 : isHold(e) ? +x.w || 0 : e1rm(+x.w || 0, +x.r || 0));   // what a record is measured in
  const volOf = (ses) => ses.exercises.reduce((a, e) => a + (isHold(e) || isAssist(e) ? 0 : doneSets(e).reduce((b, x) => b + (+x.w || 0) * (+x.r || 0), 0)), 0);
  const mmss = (ms) => { const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));
  const REST = [60, 90, 120, 180];
  const restTxt = (v) => (v < 120 ? v + ' s' : v / 60 + ' min');

  // per-exercise history, keyed by exercise name: [{ d, unit, sets: [[load, reps, rpe]], best }] oldest first
  function ensure(s) {
    const T = s.training;
    if (!T.hist || typeof T.hist !== 'object' || Array.isArray(T.hist)) {
      T.hist = {};
      // sample member only: four earlier runs of today's session, one load step apart, so "last time" and records show
      if (s.sample) {
        const days = (T.log || []).filter((l) => l.name === T.session.name && l.date < dayKey()).map((l) => l.date).sort().slice(-4);
        T.session.exercises.forEach((e) => {
          if (isHold(e) || !days.length) return;
          T.hist[e.name] = days.map((d, k) => {
            const w = Math.max(step(e), e.target.load - (days.length - k) * step(e)), n = e.target.sets;
            const sets = Array.from({ length: n }, (_, i) => [w, i === n - 1 && k % 2 ? e.target.reps - 1 : e.target.reps, [7, 7.5, 8, 8][Math.min(i, 3)]]);
            return { d, unit: e.target.unit, sets, best: Math.round(Math.max(...sets.map(([a, r]) => e1rm(a, r))) * 10) / 10 };
          });
        });
      }
    }
    if (!REST.includes(T.restSec)) T.restSec = 90;
    return T;
  }
  const histOf = (T, name) => (T.hist && T.hist[name]) || [];
  const lastOf = (T, name, before) => histOf(T, name).filter((h) => h.d < before).slice(-1)[0] || null;
  const recordOf = (T, name, before) => histOf(T, name).filter((h) => !before || h.d < before).reduce((b, h) => (!b || h.best > b.best ? h : b), null);
  function setsTxt(sets, hold, unit) {
    if (hold) return sets.map(([w]) => fw(w) + ' s').join(', ');
    const ws = new Set(sets.map(([w]) => w));
    return ws.size === 1 ? `${fw(sets[0][0])}${unit ? ' ' + unit : ''} × ${sets.map(([, r]) => r).join(', ')}` : sets.map(([w, r]) => `${fw(w)}×${r}`).join(', ') + (unit ? ' ' + unit : '');
  }

  // next session's load from how this one went: every set at the target reps and RPE 8 or less → up one step
  // (at least 2.5%); reps short on half the sets or more → down 5%; anything else → the same load again
  // a camera form check that scored under 70 today keeps the weight the same, whatever the reps say
  function nextLoad(e, d, form) {
    const T = e.target, inc = step(e), load = T.prev != null ? T.prev : T.load;
    if (!d.length) return { load, why: '', dir: 0 };
    // a session Myo eased today (js/fatigue.js) says nothing about being ready for more or less
    if (e.eased && e.eased.d === dayKey()) return { load, why: 'Myo eased today, so the plan picks up where it was', dir: 0 };
    const r = nextLoad0(e, d, T, inc, load);
    if (r.dir > 0 && form && form.score < 70) return { load, why: `the reps were there but your form check scored ${form.score}/100, so the same weight until the form is clean`, dir: 0 };
    // after surgery, hard training stays paused: the weight never steps up until the surgical team clears training (mode.js)
    const R = OS.procedure && OS.state ? OS.procedure.recovery(OS.state) : null;
    if (r.dir > 0 && R && R.phase === 'recovering') return { load, why: `the reps were there, but you are ${R.daysSince} day${R.daysSince === 1 ? '' : 's'} after surgery, so the same weight until your surgical team clears you`, dir: 0 };
    return r;
  }
  function nextLoad0(e, d, T, inc, load) {
    if (isHold(e)) {
      return d.length >= T.sets && d.every((x) => +x.w >= load) ? { load: load + inc, why: `every hold reached ${fw(load)} s`, dir: 1 } : { load, why: `not every hold reached ${fw(load)} s`, dir: 0 };
    }
    const short = d.filter((x) => (+x.r || 0) < T.reps).length;
    if (isAssist(e)) {
      if (d.length >= T.sets && !short && d.every((x) => +x.rpe && +x.rpe <= 8)) return load > 0 ? { load: Math.max(0, load - Math.max(inc, Math.round(load * 0.05 / inc) * inc)), why: `every set hit ${T.reps} reps at RPE 8 or less, so less help`, dir: 1 } : { load: 0, why: 'every set was done with no help, so add a rep or slow the way down', dir: 0 };
      if (short * 2 >= d.length) return { load: load + Math.max(inc, Math.round(load * 0.05 / inc) * inc), why: `${short} of ${d.length} sets fell short of ${T.reps} reps, so more help`, dir: -1 };
    }
    if (d.length >= T.sets && !short && d.every((x) => +x.rpe && +x.rpe <= 8)) return { load: Math.max(load + inc, Math.round(load * 1.025 / inc) * inc), why: `every set hit ${T.reps} reps at RPE 8 or less`, dir: 1 };
    if (short * 2 >= d.length) return { load: Math.max(inc, Math.round(load * 0.95 / inc) * inc), why: `${short} of ${d.length} sets fell short of ${T.reps} reps`, dir: -1 };
    return { load, why: d.length < T.sets ? `${d.length} of ${T.sets} sets were done` : d.some((x) => +x.rpe >= 9.5) ? 'the last sets were close to your limit' : 'not every set was at RPE 8 or less', dir: 0 };
  }
  const dirTxt = (n) => (n.dir > 0 ? 'up' : n.dir < 0 ? 'down' : 'same weight');

  /* ── timers: they live outside the page, so a rest that ends on another page still chimes ── */
  const TM = { rest: null, hold: null, over: 0, int: 0 };
  let AC = null;
  function unlock() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch { AC = null; } }
  function tone(f, dur, at = 0, vol = 0.2) {
    try { unlock(); if (!AC) return; const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.05); } catch { /* no audio */ }
  }
  function chime() { tone(880, 0.25); tone(1320, 0.45, 0.22); try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([200, 100, 200]); } catch { /* no vibration */ } }
  function notify(body) { try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('Myo', { body, icon: 'icons/icon-192.png', tag: 'myo-train' }); } catch { /* no notifications */ } }
  const running = (ses) => !!(ses.startedAt && !ses.finishedAt);
  function startRest(sec) { TM.rest = { end: Date.now() + sec * 1000, total: sec }; TM.over = 0; loop(); paint(); }
  function loop() {
    if (TM.int) return;
    TM.int = setInterval(() => {
      const now = Date.now(), bar = document.getElementById('tr-bar');
      if (TM.rest && now >= TM.rest.end) { TM.rest = null; TM.over = now; chime(); notify('Rest is over. Next set.'); if (!bar) OS.toast('Rest is over. Next set.'); }
      if (TM.hold) {
        const left = Math.ceil((TM.hold.end - now) / 1000);
        if (left >= 1 && left <= 3 && TM.hold.beep !== left) { TM.hold.beep = left; tone(660, 0.12, 0, 0.14); }
        if (now >= TM.hold.end) holdEnd(true);
      }
      paint();
      if (!TM.rest && !TM.hold && (!TM.over || now - TM.over > 6000) && !(bar && running(OS.state.training.session))) { clearInterval(TM.int); TM.int = 0; paint(); }
    }, 250);
  }

  /* ── the pinned session bar ── */
  function barSig(s) {
    const ses = s.training.session, all = ses.exercises.flatMap((e) => e.sets);
    return [!!ses.startedAt, !!ses.finishedAt, ses.saved || '', TM.rest ? 'r' + TM.rest.total : '', TM.hold ? 'h' + TM.hold.e + '.' + TM.hold.i : '', TM.over && Date.now() - TM.over < 6000 ? 'o' : '', s.training.restSec, all.filter((x) => x.done).length + '/' + all.length].join('|');
  }
  function barHTML(s) {
    const T = s.training, ses = T.session, now = Date.now(), d = dayKey();
    const all = ses.exercises.flatMap((e) => e.sets), dn = all.filter((x) => x.done).length;
    const stale = ses.saved || (ses.date && ses.date < d && dn);
    const clock = ses.startedAt
      ? `<span class="tr-clock"><span class="eyebrow">${ses.finishedAt ? 'Session took' : 'Session'}</span><b class="num" data-tr="clock">${mmss((ses.finishedAt || now) - ses.startedAt)}</b></span>`
      : ses.exercises.length ? `<button class="btn sm" data-act="tr-start">${icon('play', 14)} Start session</button>` : '';
    let mid;
    if (TM.hold) {
      const ex = ses.exercises[TM.hold.e];
      mid = `<span class="tr-hold"><span class="eyebrow">Hold · ${esc(ex ? ex.name : '')} · set ${TM.hold.i + 1}</span><b class="num" data-tr="hold">${mmss(TM.hold.end - now)}</b><span class="muted small">of ${TM.hold.total} s</span><button class="btn sm" data-act="tr-hold-stop">${icon('pause', 14)} Stop</button></span>`;
    } else if (TM.rest) {
      mid = `<span class="tr-rest on"><span class="eyebrow">Rest</span><b class="num" data-tr="rest">${mmss(TM.rest.end - now)}</b><span class="tr-prog" aria-hidden="true"><i data-tr="rest-p"></i></span><button class="btn ghost sm" data-act="tr-rest-adj" data-d="-15">−15 s</button><button class="btn ghost sm" data-act="tr-rest-adj" data-d="15">+15 s</button><button class="btn ghost sm" data-act="tr-rest-skip">Skip</button></span>`;
    } else if (TM.over && now - TM.over < 6000) {
      mid = `<span class="tr-rest go" role="status"><b>Rest over · next set</b></span>`;
    } else if (ses.exercises.length && !ses.saved) {
      mid = `<span class="tr-rest"><span class="eyebrow">Rest after each set</span><span class="tr-chips">${REST.map((v) => `<button class="tr-chip" data-act="tr-rest-set" data-v="${v}" aria-pressed="${T.restSec === v}">${restTxt(v)}</button>`).join('')}</span><button class="link small" data-act="tr-rest-go">Rest now</button></span>`;
    } else mid = '';
    const right = stale
      ? `<span class="muted small">${ses.saved ? `Saved ${ses.saved === d ? 'today' : fmtY(ses.saved)}` : `From ${fmtY(ses.date)}`}</span><button class="btn sm" data-act="tr-new">${icon('plus', 14)} New session</button>`
      : ses.exercises.length ? `<span class="num small">${dn}/${all.length} sets</span>` : '';
    return `${clock}${mid}<span class="tr-sp"></span>${right}`;
  }
  function paint() {
    const bar = document.getElementById('tr-bar'); if (!bar) return;
    const s = OS.state, k = barSig(s), now = Date.now(), ses = s.training.session;
    if (bar.dataset.sig !== k) { bar.dataset.sig = k; bar.innerHTML = barHTML(s); }
    const c = bar.querySelector('[data-tr="clock"]'); if (c && ses.startedAt) c.textContent = mmss((ses.finishedAt || now) - ses.startedAt);
    const r = bar.querySelector('[data-tr="rest"]'); if (r && TM.rest) r.textContent = mmss(TM.rest.end - now);
    const p = bar.querySelector('[data-tr="rest-p"]'); if (p && TM.rest) p.style.width = clamp((1 - (TM.rest.end - now) / (TM.rest.total * 1000)) * 100, 0, 100).toFixed(1) + '%';
    const h = bar.querySelector('[data-tr="hold"]'); if (h && TM.hold) h.textContent = mmss(TM.hold.end - now);
  }

  /* ── one exercise ── */
  function exCard(s, e, ei) {
    const help = isAssist(e), T = s.training, ses = T.session, d = dayKey(), m = machineOf(s, e.machine), kit = (xdOf(e) || {}).eq, hold = isHold(e), u = hold ? 's' : e.target.unit;
    const dn = doneSets(e), allDone = e.sets.length && e.sets.every((x) => x.done);
    const best = hold ? Math.max(0, ...dn.map((x) => +x.w || 0)) : isAssist(e) ? 0 : Math.max(0, ...dn.map((x) => e1rm(+x.w, +x.r)));
    const last = lastOf(T, e.name, ses.saved === d ? d : (ses.date || d) < d ? ses.date : d);
    const H2 = histOf(T, e.name), rec = recordOf(T, e.name);
    const saved = ses.saved === d && e.target.prev != null;
    const tgt = hold ? `${e.target.sets} × ${fw(saved ? e.target.prev : e.target.load)} s hold` : `${e.target.sets}×${e.target.reps}${help && !H2.length ? ', set your help' : ` @ ${fw(saved ? e.target.prev : e.target.load)} ${esc(u)}${help ? ' of help' : ''}`}`;
    const xd = xdOf(e), fx = OS.exlib ? OS.exlib.formOf(s, e.name) : null, fT = formToday(T, e.name);
    const nx = allDone && !saved ? nextLoad(e, dn, fT) : null;
    const lastLine = last ? `<p class="tr-last muted">${icon('history', 13)} Last time, ${fmtY(last.d)}: <span class="mono">${esc(setsTxt(last.sets, hold, last.unit || u))}</span>${last.sets.some((x) => x[2]) ? ` · RPE ${fw(Math.max(...last.sets.map((x) => +x[2] || 0)))} at most` : ''}</p>` : '';
    const why = !allDone && !saved ? (e.target.why
      ? `<span class="ai-note">${icon('coach', 14)} Today ${fw(e.target.load)} ${esc(u)}. ${esc(e.target.why)}.</span>`
      : !H2.length && !hold ? `<span class="ai-note">${icon('coach', 14)} ${help ? `First time: set enough help to leave 2 or 3 reps in hand after ${e.target.reps} (RPE 7 to 8). The weight helps you up, so less is harder.` : `First time: pick a weight you could lift 2 or 3 more times than ${e.target.reps} reps (RPE 7 to 8).`}</span>` : '') : '';
    const spark = H2.length >= 2 && !help ? (() => { const pts = H2.slice(-12).map((h) => h.best), lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1; return `<svg class="tr-spark" viewBox="0 0 90 22" aria-hidden="true"><polyline fill="none" stroke="var(--accent)" stroke-width="1.6" points="${pts.map((v, i) => `${(i / (pts.length - 1)) * 88 + 1},${20 - ((v - lo) / sp) * 18}`).join(' ')}"/></svg>`; })() : '';
    const hist = H2.length ? `<details class="tr-hist"><summary>${H2.length} saved session${H2.length > 1 ? 's' : ''} · ${help ? 'least help' : 'best'} ${help ? fw(Math.min(...H2.map(helpOf).filter(Number.isFinite))) + ' ' + esc(u) : hold ? fw(rec.best) + ' s' : 'e1RM ' + fw(Math.round(rec.best)) + ' ' + esc(rec.unit || u)} ${spark}</summary>
      <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Date</th><th>Sets</th><th>${help ? 'Least help' : hold ? 'Longest' : 'e1RM'}</th></tr></thead><tbody>${H2.slice().reverse().slice(0, 8).map((h) => `<tr><td>${fmtY(h.d)}</td><td class="mono small">${esc(setsTxt(h.sets, hold))}</td><td class="num">${help ? (Number.isFinite(helpOf(h)) ? fw(helpOf(h)) : '–') : fw(Math.round(h.best * 10) / 10)}${h === rec && !help ? ' ' + pill('good', 'Record') : ''}</td></tr>`).join('')}</tbody></table></div></details>` : '';
    return `<section class="ex ${allDone ? 'ex-done' : ''}">
      <div class="ex-h">
        <div><p class="ex-n">${esc(e.name)}</p><p class="muted small">${m.status ? `<span class="dot dot-${m.status}"></span> ` : ''}${esc(m.status || !['machine', 'cable'].includes(kit) ? m.name : kit === 'cable' ? 'Cable machine' : 'Gym machine')} · ${saved ? 'today' : 'target'} ${tgt}${e.eased && e.eased.d === d ? ' · eased today' : ''}${saved ? ` · next time ${fw(e.target.load)} ${esc(u)}` : ''}</p></div>
        <div class="ex-r">${best ? `<span class="hstat sm"><span>${hold ? 'Longest' : 'e1RM'}</span><b class="num">${fmt(best)}</b></span>` : ''}${OS.Videos && !e.own ? OS.Videos.videoBtn(e.name) : ''}${xd && OS.exlib.checkable(xd) ? `<button class="btn ghost sm" data-act="fc-open" data-ex="${xd.id}">${icon('ar', 14)} Form check</button>` : xd && xd.motion ? `<button class="btn ghost sm" data-act="xd-motion" data-t="${xd.motion}">${icon('motion', 14)} Motion Lab</button>` : ''}</div>
      </div>
      ${lastLine}${fx ? formLine(e, xd, fx) : ''}
      <div class="sets" role="table" aria-label="${esc(e.name)} sets">
        <div class="set set-h" role="row"><span>Set</span><span>${hold ? 'Seconds' : esc(u)}</span><span>${hold ? 'Timer' : 'Reps'}</span><span>RPE</span><span></span></div>
        ${e.sets.map((x, i) => `<div class="set ${x.done ? 'on' : ''}" role="row"><span class="num tr-sn">${i + 1}${x.pr ? '<i class="tr-pr" title="Personal record">PR</i>' : ''}${x.form ? `<i class="tr-fs ${x.form.score >= 85 ? 'good' : x.form.score >= 70 ? 'warn' : 'bad'}" title="Camera form check: ${x.form.score}/100, ${x.form.clean} of ${x.form.reps} reps clean">${x.form.score}</i>` : ''}</span>
          <label class="sr" for="w-${ei}-${i}">${hold ? 'Seconds' : 'Load'} set ${i + 1}</label><input id="w-${ei}-${i}" type="number" step="${hold ? 1 : 0.5}" min="0" inputmode="decimal" value="${x.w}" data-change="set" data-e="${ei}" data-i="${i}" data-f="w">
          ${hold ? `<button class="btn ghost sm tr-holdb" data-act="tr-hold" data-e="${ei}" data-i="${i}" ${TM.hold ? 'disabled' : ''}>${icon('play', 13)} Hold</button>` : `<label class="sr" for="r-${ei}-${i}">Reps set ${i + 1}</label><input id="r-${ei}-${i}" type="number" min="0" inputmode="numeric" placeholder="${e.target.reps}" value="${x.r}" data-change="set" data-e="${ei}" data-i="${i}" data-f="r">`}
          <label class="sr" for="p-${ei}-${i}">RPE set ${i + 1}</label><input id="p-${ei}-${i}" type="number" step="0.5" min="5" max="10" placeholder="—" value="${x.rpe}" data-change="set" data-e="${ei}" data-i="${i}" data-f="rpe">
          <button class="check" data-act="set-done" data-e="${ei}" data-i="${i}" aria-pressed="${x.done}" aria-label="Complete set ${i + 1}">${icon('check', 14)}</button></div>`).join('')}
      </div>
      <div class="ex-f"><span class="tr-ex-acts"><button class="link small" data-act="set-add" data-e="${ei}">${icon('plus', 14)} Add set</button><button class="link small muted" data-act="tr-rmex" data-e="${ei}">Remove</button></span>${why}${nx ? `<span class="ai-note">${icon('coach', 14)} Next time: ${fw(nx.load)} ${esc(u)}${help ? ' of help' : ` (${dirTxt(nx)})`}. ${esc(nx.why[0].toUpperCase() + nx.why.slice(1))}.</span>` : ''}</div>
      ${hist}
    </section>`;
  }

  // the last camera form check for an exercise, with the drill for its most common fault
  function formLine(e, xd, f) {
    const X = OS.exlib, top = f.top && f.top !== 'tempo' && xd ? X.fixFor(xd, f.top) : null;
    return `<p class="tr-last muted">${icon('ar', 13)} Form check ${f.d === dayKey() ? 'today' : fmtY(f.d)}: <b class="num">${f.score}/100</b>, ${f.hold ? `${f.good} of ${f.sec} s in good form` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ` · most often ${esc(X.faultName(xd, f.top).toLowerCase())}` : ''}${top ? ` · drill: <button class="link small" data-act="xd-add" data-id="${top.id}">${esc(top.name)}</button>` : ''}</p>`;
  }
  function formCard(s) {
    const X = OS.exlib; if (!X) return '';
    const T = s.training, d = dayKey(), rows = Object.entries(T.form || {}).map(([n, L]) => ({ n, f: L && L[L.length - 1], xd: X.find(n) })).filter((r) => r.f && r.f.d && (new Date(d) - new Date(r.f.d)) / 864e5 <= 14).sort((a, b) => (b.f.at || '').localeCompare(a.f.at || ''));
    const body = rows.length
      ? `<ul class="tr-prs">${rows.slice(0, 6).map(({ n, f, xd }) => `<li><span><b>${esc(n)}</b><span class="muted small block">${f.d === d ? 'today' : fmtY(f.d)} · ${f.hold ? `${f.good} of ${f.sec} s good` : `${f.clean} of ${f.reps} reps clean`}${f.top ? ' · ' + esc(X.faultName(xd, f.top).toLowerCase()) : ''}</span></span><span>${pill(f.score >= 85 ? 'good' : f.score >= 70 ? 'warn' : 'bad', f.score + '/100')}${xd && X.checkable(xd) ? ` <button class="btn ghost sm" data-act="fc-open" data-ex="${xd.id}">Check again</button>` : ''}</span></li>`).join('')}</ul>`
      : '<p class="muted small">Film a set with the camera form check and its score, tempo and faults show here. Frames stay on your device.</p>';
    return `<section class="card"><div class="card-h"><h2>${icon('ar', 16)} Form focus</h2><button class="btn ghost sm" data-act="fc-open" data-ex="${esc((T.session.exercises.map(xdOf).find((x) => x && X.checkable(x)) || {}).id || '')}">Form check</button></div>${body}
      <p class="fine">Scores are 2D camera coaching estimates. A form check under 70 keeps next session's weight the same.</p></section>`;
  }

  /* ── personal records: the best saved set per exercise, plus today's sets before they're saved ── */
  function prCard(s) {
    const T = s.training, ses = T.session, d = dayKey();
    const names = [...new Set([...Object.keys(T.hist || {}), ...ses.exercises.filter((e) => doneSets(e).length).map((e) => e.name)])];
    const rows = names.map((n) => {
      const e = ses.exercises.find((x) => x.name === n), rec = recordOf(T, n), hold = rec ? rec.unit === 's' : e && isHold(e);
      let best = rec ? rec.best : 0, date = rec ? rec.d : null, top = rec ? rec.sets.reduce((b, x) => ((hold ? x[0] : e1rm(x[0], x[1])) > (hold ? b[0] : e1rm(b[0], b[1])) ? x : b), rec.sets[0]) : null, unit = rec ? rec.unit : e ? e.target.unit : 'lb';
      if (e && !ses.saved) dn: { const x = doneSets(e).reduce((b, y) => (!b || setScore(e, y) > setScore(e, b) ? y : b), null); if (!x || setScore(e, x) <= best) break dn; best = setScore(e, x); date = d; top = [+x.w, +x.r]; }
      return best ? { n, best, date, top, unit, hold } : null;
    }).filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
    const body = rows.length
      ? `<ul class="tr-prs">${rows.slice(0, 8).map((r) => `<li><span><b>${esc(r.n)}</b><span class="muted small block">${r.top ? (r.hold ? fw(r.top[0]) + ' s hold' : `${fw(r.top[0])} ${esc(r.unit)} × ${r.top[1]}`) : ''} · ${r.date === d ? 'today' : fmtY(r.date)}</span></span><span class="num">${r.hold ? fw(r.best) + ' s' : fw(Math.round(r.best)) + ' ' + esc(r.unit)}${r.date === d ? ' ' + pill('good', 'New') : ''}</span></li>`).join('')}</ul>${rows.length > 8 ? `<p class="muted small">And ${rows.length - 8} more.</p>` : ''}`
      : '<p class="muted small">Finish a session and your best set for each exercise shows here.</p>';
    return `<section class="card"><div class="card-h"><h2>Personal records</h2><span class="muted small">e1RM, or longest hold</span></div>${body}
      <p class="fine">e1RM is an estimate of the most you could lift once, from weight and reps (Epley). Don't test a true one-rep max without a spotter.</p></section>`;
  }

  /* ── add an exercise ── */
  function addCard(s) {
    const T = s.training, known = [...new Set([...Object.keys(T.hist || {}), ...Object.keys(MUSCLE_LOAD), ...(OS.exlib ? OS.exlib.LIB.map((x) => x.name) : [])])].sort();
    const ms = s.machines.filter((m) => m.status === 'online' || m.status === 'beta');
    return `<details class="card tr-add" ${T.session.exercises.length ? '' : 'open'}><summary class="card-h"><h2>${icon('plus', 16)} Add an exercise</h2><span class="muted small">To today's session</span></summary>
      <form class="tr-form" data-submit="tr-addex">
        <label class="tr-wide">Exercise<input name="name" list="tr-known" maxlength="60" required placeholder="e.g. Goblet squat" data-change="tr-name"></label>
        <datalist id="tr-known">${known.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
        <label>Sets<input name="sets" type="number" min="1" max="12" value="3" inputmode="numeric"></label>
        <label>Reps<input name="reps" type="number" min="1" max="100" value="10" inputmode="numeric"></label>
        <label>Load or seconds<input name="load" type="number" min="0" step="0.5" inputmode="decimal" placeholder="Last time's"></label>
        <label>Unit<select name="unit"><option value="lb">lb</option><option value="kg">kg</option><option value="s">seconds (a hold)</option></select></label>
        <label class="tr-wide">Equipment<select name="machine"><option value="free">Free weights or bodyweight</option>${ms.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}</select></label>
        <button class="btn" type="submit">${icon('plus', 14)} Add</button>
      </form>
      <p class="fine">Holds (planks, wall sits, dead hangs) use seconds: each set gets a timer that counts down and chimes. Pick a name from the list to fill in its usual sets and reps, or browse the <button class="link small" data-act="go" data-to="exercises">exercise directory</button>.</p></details>`;
  }

  /* ═══ TRAINING ════════════════════════════════════════════════════ */
  OS.register('training', {
    title: 'Training', icon: 'training',
    mount(root, s) {
      const off = OS.Anatomy ? OS.Anatomy.mountAll(root) : undefined;
      if (TM.rest || TM.hold || running(s.training.session)) loop();
      paint();
      return () => { if (typeof off === 'function') off(); };
    },
    render(s, sc) {
      const T = ensure(s), ses = T.session, pr = T.program;
      const all = ses.exercises.flatMap((e) => e.sets);
      const done = all.filter((x) => x.done);
      const vol = volOf(ses);
      const exRows = ses.exercises.length ? ses.exercises.map((e, ei) => exCard(s, e, ei)).join('')
        : `<section class="card"><h2>No exercises yet</h2><p class="small">Add your first exercise below, or pick a program in Athlete builder and Myo plans the session for you.</p></section>`;
      const log = T.log.slice(-15);
      const R = OS.procedure ? OS.procedure.recovery(s) : null;
      const opCard = R && R.phase === 'recovering' ? `<section class="card tr-op" role="note"><div class="card-h"><h2>${icon('alert', 16)} Hard training paused</h2><span class="muted small">Day ${R.daysSince || 0} of ${OS.procedure.RECOVER_DAYS}</span></div><p class="small">You are recovering from ${esc(R.name || 'your procedure')}. Follow the rehab your surgical team or physiotherapist sets. Myo keeps your weights where they are and won't step them up until you record that your team has cleared you to train, ${esc(OS.procedure.where ? OS.procedure.where() : 'on the Surgery page')}.</p></section>` : '';
      const maxV = Math.max(...log.map((l) => l.volume), 1);
      const niceMax = Math.ceil(maxV / 2000) * 2000;
      const bars = log.map((l, i) => { const h = (l.volume / niceMax) * 120; return `<g><rect x="${40 + i * 22}" y="${140 - h}" width="14" height="${h}" rx="2" fill="var(--accent)" opacity="${i === log.length - 1 ? 1 : 0.55}"><title>${fmtDate(l.date)} · ${esc(l.name)} · ${fmt(l.volume)} lb${l.min ? ' · ' + l.min + ' min' : ''}</title></rect></g>`; }).join('');
      const ticks = [0, niceMax / 2, niceMax].map((v) => `<g><line x1="34" x2="${40 + log.length * 22}" y1="${140 - (v / niceMax) * 120}" y2="${140 - (v / niceMax) * 120}" stroke="var(--line)"/><text x="30" y="${144 - (v / niceMax) * 120}" text-anchor="end" class="axis">${fmt(v / 1000)}k</text></g>`).join('');
      return `${H().head(`${pr.name} · week ${pr.week} of ${pr.weeks}`, `Today: ${ses.name}`, `${done.length} of ${all.length} sets · ${fmt(vol)} lb volume${sc.readiness == null ? '' : ' · readiness ' + sc.readiness}`, `<div class="hstat"><span>Training score</span><b class="num">${OS.dash(sc.parts.training, 0)}</b></div>${OS.views.exercises ? `<button class="btn ghost" data-act="go" data-to="exercises">${icon('athlete', 16)} Exercises</button>` : ''}${ses.exercises.length ? `<button class="btn" data-act="session-finish">${icon('check', 16)} ${ses.saved === dayKey() ? 'Save again' : 'Finish session'}</button>` : ''}`)}
      <div class="tr-bar" id="tr-bar" data-sig="${esc(barSig(s))}" aria-label="Session clock and timers">${barHTML(s)}</div>
      ${opCard}
      <div class="grid g-2-1">
        <div class="stack">${OS.fatigue ? OS.fatigue.banner(s) : ''}${exRows}${addCard(s)}</div>
        <div class="stack">
          ${OS.Videos ? OS.Videos.card() : ''}
          ${formCard(s)}
          ${prCard(s)}
          ${ses.exercises.length ? (() => { const ml = muscleLoad(ses); const lit = Object.fromEntries(Object.entries(ml).map(([k, v]) => [k, Math.max(v.done, v.plan * 0.3)])); const top = Object.entries(ml).sort((a, b) => b[1].plan - a[1].plan).slice(0, 5);
            return top.length ? `<section class="card holo musc-card"><div class="musc-body">${OS.Anatomy ? `<div class="a3d" data-a3d="compact" data-systems="skin,muscular" data-view="torso" data-hi="${top.filter(([, v]) => v.plan > 0).map(([k]) => k).join(',')}" aria-label="Muscles worked today, highlighted on a 3D body"></div>` : OS.anatomy.muscleMap(lit)}</div><div class="musc-side"><p class="eyebrow">Muscles worked today</p>
              <ul class="musc-list">${top.map(([k, v]) => `<li><span>${OS.anatomy.MUSCLE_NAMES[k]}</span><span class="musc-bar"><i style="width:${(v.plan * 100).toFixed(0)}%"></i><b style="width:${(v.done * 100).toFixed(0)}%"></b></span><em class="num">${Math.round(v.done / Math.max(0.01, v.plan) * 100)}%</em></li>`).join('')}</ul>
              <p class="holo-note">Highlighted in orange on the body: the muscles this session trains. Bars: bright is done, faint is planned.</p></div></section>` : ''; })() : ''}
          <section class="card">
            <div class="card-h"><h2>Block progress</h2><span class="num muted">${pr.week}/${pr.weeks}</span></div>
            <div class="weeks">${Array.from({ length: pr.weeks }, (_, i) => `<span class="${i < pr.week - 1 ? 'on' : i === pr.week - 1 ? 'cur' : ''}">${i + 1}</span>`).join('')}</div>
            <p class="muted small">${esc(pr.focus)}. Deload is planned for week ${pr.weeks - 2 > pr.week ? pr.weeks - 2 : pr.weeks}.</p>
          </section>
          ${log.length ? `<section class="card">
            <div class="card-h"><h2>Session volume</h2><span class="muted small">Last ${log.length} sessions, lb</span></div>
            <div class="chart-wrap"><svg viewBox="0 0 ${50 + log.length * 22} 150" class="chart" role="img" aria-label="Session volume bar chart">${ticks}${bars}</svg></div>
          </section>` : ''}
          <section class="card">
            <div class="card-h"><h2>Programs</h2></div>
            <ul class="programs">${T.programs.map((p) => `<li class="${p.name === pr.name ? 'cur' : ''}"><div><b>${esc(p.name)}</b><span class="muted small block">${esc(p.detail)}</span></div><span class="chip">${esc(p.tag)}</span></li>`).join('')}</ul>
          </section>
        </div>
      </div>`;
    }
  });
  OS.change('set', (el) => {
    const { e, i, f } = el.dataset; const v = el.value === '' ? '' : parseFloat(el.value);
    OS.update((s) => { s.training.session.exercises[+e].sets[+i][f] = Number.isFinite(v) ? v : ''; }, { render: false });
  });
  // marks a set done; flags it as a personal record when it beats every saved session and today's other sets
  function markDone(T, ex, x) {
    const ses = T.session, d = dayKey();
    x.done = true; x.pr = false;
    if (!isHold(ex) && x.r === '') x.r = ex.target.reps;
    if (x.w === '') x.w = ex.target.load;
    if (!ses.startedAt) { ses.startedAt = Date.now(); ses.finishedAt = null; ses.date = d; }
    const rec = recordOf(T, ex.name, d), sc = setScore(ex, x);
    const other = Math.max(0, ...ex.sets.filter((y) => y !== x && y.done).map((y) => setScore(ex, y)));
    if (rec && sc > rec.best && sc > other) { x.pr = true; return { name: ex.name, now: sc, was: rec.best, hold: isHold(ex), unit: ex.target.unit }; }
    return null;
  }
  const more = (ses) => ses.exercises.some((e) => e.sets.some((y) => !y.done));
  const prToast = (p) => OS.toast(`New personal record, ${p.name}: ${p.hold ? fw(p.now) + ' s hold' : 'e1RM ' + fw(Math.round(p.now)) + ' ' + p.unit} (was ${p.hold ? fw(p.was) + ' s' : fw(Math.round(p.was))}).`);
  OS.act('set-done', (el) => {
    unlock();
    let p = null, rest = false, ask = false;
    OS.update((s) => {
      const T = ensure(s), ex = T.session.exercises[+el.dataset.e], x = ex && ex.sets[+el.dataset.i]; if (!x) return;
      if (x.done) { x.done = false; x.pr = false; return; }
      if (isAssist(ex) && x.w === '') { ask = true; return; }   // no help is the hardest setting, so it is never assumed
      p = markDone(T, ex, x); rest = more(T.session);
    });
    if (ask) { OS.toast('First enter how much help the machine gave you. Type 0 only if it was none.'); return; }
    if (rest) startRest(OS.state.training.restSec); else if (p === null) paint();
    if (p) prToast(p);
  });
  OS.act('set-add', (el) => OS.update((s) => { const ex = s.training.session.exercises[+el.dataset.e]; const last = ex.sets[ex.sets.length - 1]; ex.sets.push({ w: last ? last.w : ex.target.load, r: '', rpe: '', done: false }); }));
  OS.act('session-finish', () => {
    const s = OS.state, ses = s.training.session;
    const vol = volOf(ses), sets = ses.exercises.reduce((a, e) => a + doneSets(e).length, 0);
    if (!sets) { OS.toast('Complete at least one set first.'); return; }
    const now = Date.now(), min = running(ses) || ses.finishedAt ? Math.max(1, Math.round(((ses.finishedAt || now) - ses.startedAt) / 60000)) : null;
    let prs = 0;
    OS.update((st) => {
      const T = ensure(st), S = T.session, d = dayKey(), again = S.saved === d;
      T.log = T.log.filter((l) => !(l.date === d && l.name === S.name));
      T.log.push({ date: d, name: S.name, volume: Math.round(vol), sets, ...(min ? { min } : {}) });
      S.exercises.forEach((e) => {
        const dn = doneSets(e); if (!dn.length) return;
        const H2 = T.hist[e.name] = (T.hist[e.name] || []).filter((h) => h.d !== d);
        const rec = recordOf(T, e.name), best = Math.max(...dn.map((x) => setScore(e, x)));
        if (rec && best > rec.best) prs++;
        H2.push({ d, unit: e.target.unit, sets: dn.map((x) => [+x.w || 0, +x.r || 0, +x.rpe || null]), best: Math.round(best * 10) / 10 });
        H2.sort((a, b) => a.d.localeCompare(b.d)); if (H2.length > 40) H2.splice(0, H2.length - 40);
        if (!again || e.target.prev == null) e.target.prev = e.target.load;
        const nx = nextLoad(e, dn, formToday(T, e.name, d));
        e.target.load = nx.load; e.target.why = nx.why ? `${isAssist(e) ? (nx.dir > 0 ? 'Less help' : nx.dir < 0 ? 'More help' : 'Same help') : nx.dir > 0 ? 'Up' : nx.dir < 0 ? 'Down' : 'Same weight'}: last time ${nx.why}` : '';
      });
      if (S.startedAt && !S.finishedAt) S.finishedAt = now;
      S.saved = d;
      st.protocolDone[d] = { ...(st.protocolDone[d] || {}), 'p-train': true };
    });
    TM.rest = null; TM.hold = null; paint();
    OS.toast(`Session saved: ${fmt(vol)} lb across ${sets} sets${min ? ` in ${min} min` : ''}${prs ? `, ${prs} new record${prs > 1 ? 's' : ''}` : ''}.`);
  });
  OS.act('tr-new', () => {
    TM.rest = null; TM.hold = null; TM.over = 0;
    OS.update((s) => { const S = s.training.session; S.date = dayKey(); S.startedAt = null; S.finishedAt = null; S.saved = null; S.exercises.forEach((e) => { delete e.eased; delete e.target.prev; e.sets = Array.from({ length: e.target.sets }, () => ({ w: e.target.load, r: '', rpe: '', done: false })); }); });
    OS.toast('New session ready. Weights are set from last time.');
  });
  OS.act('tr-start', () => { unlock(); OS.update((s) => { const S = s.training.session; S.startedAt = Date.now(); S.finishedAt = null; S.date = dayKey(); }); loop(); });
  OS.act('tr-rest-set', (el) => { const v = +el.dataset.v; if (REST.includes(v)) OS.update((s) => { s.training.restSec = v; }, { render: false }); paint(); });
  OS.act('tr-rest-go', () => { unlock(); startRest(OS.state.training.restSec || 90); });
  OS.act('tr-rest-adj', (el) => { if (!TM.rest) return; const d = +el.dataset.d * 1000; TM.rest.end += d; TM.rest.total = Math.max(1, TM.rest.total + d / 1000); if (TM.rest.end <= Date.now()) TM.rest = null; paint(); });
  OS.act('tr-rest-skip', () => { TM.rest = null; TM.over = 0; paint(); });
  OS.act('tr-hold', (el) => {
    unlock();
    const ei = +el.dataset.e, i = +el.dataset.i, ex = OS.state.training.session.exercises[ei]; if (!ex || TM.hold) return;
    const sec = Math.max(1, Math.round(+ex.sets[i].w || +ex.target.load || 30)), now = Date.now();
    TM.rest = null; TM.hold = { e: ei, i, start: now, end: now + sec * 1000, total: sec, beep: 0 }; loop(); paint();
    OS.render();
  });
  // a hold ends at zero (full) or when the member stops it: the set records the seconds actually held
  function holdEnd(full) {
    const h = TM.hold; TM.hold = null; if (!h) return;
    const held = full ? h.total : Math.round((Date.now() - h.start) / 1000);
    if (full) { chime(); notify('Hold done.'); }
    if (held < 1) { OS.render(); return; }
    let p = null, rest = false;
    OS.update((s) => { const T = ensure(s), ex = T.session.exercises[h.e], x = ex && ex.sets[h.i]; if (!x) return; x.w = held; if (!T.session.startedAt) T.session.startedAt = h.start; p = markDone(T, ex, x); rest = more(T.session); });
    if (rest) startRest(OS.state.training.restSec);
    if (p) prToast(p);
  }
  OS.act('tr-hold-stop', () => holdEnd(false));
  OS.act('tr-addex', (f) => {
    const g = (n) => (f.elements[n] ? String(f.elements[n].value).trim() : '');
    const name = g('name').replace(/\s+/g, ' ').slice(0, 60); if (!name) { OS.toast('Name the exercise first.'); return; }
    const unit = ['lb', 'kg', 's'].includes(g('unit')) ? g('unit') : 'lb', T0 = ensure(OS.state);
    const sets = clamp(Math.round(+g('sets') || 3), 1, 12), reps = unit === 's' ? 1 : clamp(Math.round(+g('reps') || 10), 1, 100);
    const last = histOf(T0, name).slice(-1)[0];
    let load = g('load') === '' ? NaN : parseFloat(g('load'));
    if (!Number.isFinite(load) || load < 0) load = last ? (OS.exlib && (OS.exlib.find(name) || {}).assist ? Math.min : Math.max)(...last.sets.map((x) => +x[0] || 0)) : unit === 's' ? 30 : 0;
    const machine = OS.state.machines.some((m) => m.id === g('machine')) ? g('machine') : 'free';
    OS.update((s) => { const T = ensure(s), S = T.session; if (!S.exercises.length && /no session/i.test(S.name)) S.name = 'My session'; const xd = OS.exlib ? OS.exlib.find(name) : null; S.exercises.push({ id: uid(), name: xd ? xd.name : name, ...(xd ? { xd: xd.id } : { own: true }), machine: machine === 'free' && xd && xd.machine && s.machines.some((m) => m.id === xd.machine) ? xd.machine : machine, target: { sets, reps, load, unit }, sets: Array.from({ length: sets }, () => ({ w: xd && xd.assist && !last && g('load') === '' ? '' : load, r: '', rpe: '', done: false })) }); });
    OS.toast(`${name} added to today's session.`);
  });
  OS.act('tr-rmex', (el) => {
    const ses = OS.state.training.session, ex = ses.exercises[+el.dataset.e]; if (!ex) return;
    if (!window.confirm(`Remove ${ex.name} from this session? Its saved history and records stay.`)) return;
    if (TM.hold && TM.hold.e === +el.dataset.e) TM.hold = null;
    OS.update((s) => { s.training.session.exercises.splice(+el.dataset.e, 1); });
  });
  OS.change('tr-name', (el) => {
    const xd = OS.exlib && OS.exlib.find(el.value), f = el.form; if (!xd || !f) return;
    el.value = xd.name; f.elements.sets.value = xd.def[0]; f.elements.unit.value = xd.hold ? 's' : f.elements.unit.value === 's' ? 'lb' : f.elements.unit.value;
    if (!xd.hold) f.elements.reps.value = xd.def[1]; else f.elements.load.value = f.elements.load.value || xd.def[1];
  });
  // a set from the camera form check: fills the next set not done (adding the exercise if needed), keeps the form numbers
  function logSet(xd, vals, form, entry) {
    const out = { set: 0, pr: null };
    OS.update((s) => {
      const T = ensure(s), S = T.session;
      let ex = S.exercises.find((x) => x.xd === xd.id || (OS.exlib && OS.exlib.find(x.name) === xd));
      const unit = xd.hold ? 's' : entry.unit;
      if (!ex) { if (!S.exercises.length && /no session/i.test(S.name)) S.name = 'My session'; ex = { id: uid(), name: xd.name, xd: xd.id, machine: xd.machine && s.machines.some((m) => m.id === xd.machine) ? xd.machine : 'free', target: { sets: xd.def[0], reps: xd.hold ? 1 : xd.def[1], load: vals.w, unit }, sets: Array.from({ length: xd.def[0] }, () => ({ w: vals.w, r: '', rpe: '', done: false })) }; S.exercises.push(ex); }
      let w = +vals.w || 0;
      if (!isHold(ex) && ex.target.unit !== unit && w) w = ex.target.unit === 'kg' ? Math.round(w * 0.4536 * 2) / 2 : Math.round(w / 0.4536 * 2) / 2;
      let i = ex.sets.findIndex((y) => !y.done);
      if (i < 0) { ex.sets.push({ w, r: '', rpe: '', done: false }); i = ex.sets.length - 1; }
      const x = ex.sets[i]; x.w = w; if (!isHold(ex)) x.r = vals.r; if (form) x.form = form;
      out.pr = markDone(T, ex, x); out.set = i + 1;
      if (!form) return;   // a set counted by a motion sensor (js/liftcoach.js) has no camera form score
      T.form = T.form && typeof T.form === 'object' && !Array.isArray(T.form) ? T.form : {};
      T.form[ex.name] = (T.form[ex.name] || []).concat([entry]).slice(-30);
    }, { render: false });
    return out;
  }
  OS.trainLoad = () => muscleLoad(OS.state.training.session);
  OS.training = { ensure, histOf, recordOf, nextLoad, setScore, e1rm, logSet, formToday };


  /* ═══ MACHINES ════════════════════════════════════════════════════ */
  let selMachine = 'aps', pairing = null;
  OS.register('machines', {
    title: 'Machines', icon: 'machines',
    render(s) {
      const m = machineOf(s, selMachine);
      const counts = s.machines.reduce((a, x) => (a[x.status] = (a[x.status] || 0) + 1, a), {});
      return `${H().head('Equipment ecosystem', 'Machines', `${counts.online || 0} connected · ${counts.beta || 0} in beta · ${counts.planned || 0} planned`, `<button class="btn" data-act="pair">${icon('link', 16)} Pair a device</button>${OS.views.rig ? '<a class="btn ghost" href="#rig">Nerve to machine</a>' : ''}`)}
      ${pairing ? pairCard() : ''}
      <div class="fleet">${s.machines.map((x) => `<button class="mcard ${x.id === selMachine ? 'on' : ''}" data-act="msel" data-id="${x.id}">
          <span class="mcard-top"><span class="dot dot-${x.status}"></span><span class="small">${esc(OS.statusText(x.status))}</span></span>
          <b>${esc(x.name)}</b><span class="muted small">${esc(x.kind)}</span><span class="mono small">${esc(x.link)}</span></button>`).join('')}</div>
      <div class="grid g-2-1">
        <section class="card">
          <div class="card-h"><h2>${esc(m.name)} · live ${esc(m.metric.toLowerCase())}</h2>${m.status === 'planned' ? pill('warn', 'Planned') : `<span class="live"><i></i>Sample stream</span>`}</div>
          <div class="tele-wrap"><canvas id="tele" height="220" aria-label="Live telemetry chart for ${esc(m.name)}"></canvas></div>
          <div class="kv4" id="tele-kv"></div>
        </section>
        <section class="card">
          <div class="card-h"><h2>Device</h2></div>
          <dl class="dl">
            <dt>Model</dt><dd>${esc(m.kind)}</dd>
            <dt>Link</dt><dd class="mono">${esc(m.link)}</dd>
            <dt>Sensors</dt><dd>${esc(m.sensors)}</dd>
            <dt>Firmware</dt><dd class="mono">${esc(m.fw)}</dd>
            <dt>Telemetry topic</dt><dd class="mono small">mk/{facility}/${esc(m.id)}/telemetry</dd>
            <dt>Rep events</dt><dd class="mono small">mk/{facility}/${esc(m.id)}/rep</dd>
          </dl>
          ${m.id === 'arv' ? `<button class="btn ghost" data-act="go" data-to="ar">${icon('ar', 16)} Open AR-Vision</button>` : ''}
        </section>
      </div>
      <section class="card">
        <div class="card-h"><h2>Connection protocol</h2><span class="muted small">Shared electronics architecture across APS Machine and ISO Flow</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>Layer</th><th>Standard</th><th>Carries</th></tr></thead><tbody>
          <tr><td>Phone ↔ machine</td><td class="mono">BLE 5.0 GATT · custom MK service</td><td>Rep events, load, ROM, session start/stop</td></tr>
          <tr><td>Third-party cardio</td><td class="mono">Bluetooth FTMS (0x1826)</td><td>Power, cadence, speed, distance</td></tr>
          <tr><td>Heart rate</td><td class="mono">BLE Heart Rate (0x180D)</td><td>HR straps and watches during sessions</td></tr>
          <tr><td>Machine ↔ cloud</td><td class="mono">MQTT over TLS 1.3 · HTTPS</td><td>Fleet telemetry, firmware OTA, maintenance</td></tr>
          <tr><td>App ↔ cloud</td><td class="mono">REST + event stream</td><td>Health graph sync, coach, facility analytics</td></tr>
        </tbody></table></div>
      </section>`;
    },
    mount(root, s) {
      const cv = root.querySelector('#tele'); if (!cv) return;
      const m = machineOf(s, selMachine), kv = root.querySelector('#tele-kv');
      const ctx = cv.getContext('2d');
      const css = getComputedStyle(document.documentElement);
      const col = (n) => css.getPropertyValue(n).trim() || '#00c8b4';
      const dpr = window.devicePixelRatio || 1;
      const size = () => { const w = cv.parentElement.clientWidth; cv.width = w * dpr; cv.height = 220 * dpr; cv.style.width = w + 'px'; cv.style.height = '220px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      size(); const ro = new ResizeObserver(size); ro.observe(cv.parentElement);
      const N = 240, A = [], B = []; let t = 0, reps = 0, peak = 0, lastPhase = 0, raf;
      const sample = () => {
        t += 1 / 30;
        if (m.status === 'planned' || m.status === 'idle') return [m.base * 0.02 * Math.random(), null];
        const cyc = (t % 3.2) / 3.2, phase = Math.sin(cyc * Math.PI * 2);
        if (lastPhase < 0 && phase >= 0) reps++; lastPhase = phase;
        const env = Math.max(0, Math.sin(cyc * Math.PI)) ** 1.4;
        const a = m.base * (0.15 + 0.85 * env) + (Math.random() - 0.5) * m.base * 0.04;
        const b = null;   // one leg at a time on the APS Machine, one torque on ISO Flow
        return [a, b];
      };
      const draw = () => {
        const [a, b] = sample(); A.push(a); if (b != null) B.push(b); if (A.length > N) A.shift(); if (B.length > N) B.shift();
        peak = Math.max(peak * 0.999, a);
        const w = cv.clientWidth, h = 220, max = m.base * 1.15 || 1;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = col('--line'); ctx.lineWidth = 1; ctx.font = '10px "Space Mono", ui-monospace, monospace'; ctx.fillStyle = col('--muted');
        for (let i = 0; i <= 4; i++) { const y = 10 + (i * (h - 30)) / 4; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w, y); ctx.stroke(); ctx.fillText(fmt(max * (1 - i / 4), max < 5 ? 1 : 0), 2, y + 3); }
        const line = (arr, c, dash) => { ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = c; ctx.lineWidth = 2; arr.forEach((v, i) => { const x = 40 + (i * (w - 40)) / (N - 1), y = 10 + (1 - v / max) * (h - 30); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]); };
        line(A, col('--accent')); if (B.length) line(B, col('--accent-2'), [4, 3]);
        ctx.fillStyle = col('--muted'); ctx.fillText('last 8 s', w - 60, h - 6);
        if (kv && (raf % 6 === 0)) {
          const sym = B.length ? 100 - Math.abs(A[A.length - 1] - B[B.length - 1]) / Math.max(1, A[A.length - 1]) * 100 : null;
          kv.innerHTML = `<div><span>${esc(m.metric)}</span><b class="num">${fmt(a, max < 5 ? 2 : 0)} ${esc(m.unit)}</b></div><div><span>Peak</span><b class="num">${fmt(peak, max < 5 ? 2 : 0)}</b></div><div><span>Reps detected</span><b class="num">${reps}</b></div><div><span>${sym != null ? 'L/R symmetry' : 'Signal'}</span><b class="num">${sym != null ? fmt(sym, 1) + '%' : m.status === 'online' || m.status === 'beta' ? 'Good' : '—'}</b></div>`;
        }
        raf = requestAnimationFrame(draw);
      };
      for (let i = 0; i < N - 1; i++) { const [a, b] = sample(); A.push(a); if (b != null) B.push(b); peak = Math.max(peak, a); }
      reps = 0; raf = 0; draw();
      return () => { cancelAnimationFrame(raf); ro.disconnect(); };
    }
  });
  function pairCard() {
    if (pairing.step === 'scan') return `<section class="card pair"><div class="card-h"><h2>Scanning for Merakinetics devices…</h2><button class="icon-btn" data-act="pair-x" aria-label="Cancel">${icon('x', 16)}</button></div><div class="scanbar"><i></i></div><p class="muted small">Sample pairing flow. On the phone app this uses Bluetooth LE and asks for permission first.</p></section>`;
    return `<section class="card pair"><div class="card-h"><h2>Found ${pairing.found.length} devices</h2><button class="icon-btn" data-act="pair-x" aria-label="Close">${icon('x', 16)}</button></div>
      <ul class="found">${pairing.found.map((f, i) => `<li><div><b>${esc(f.name)}</b><span class="mono small block">${esc(f.serial)} · RSSI ${f.rssi} dBm</span></div><button class="btn sm" data-act="pair-add" data-i="${i}">Add</button></li>`).join('')}</ul></section>`;
  }
  OS.act('msel', (el) => { selMachine = el.dataset.id; OS.render(); });
  OS.act('pair', () => { pairing = { step: 'scan' }; OS.render(); setTimeout(() => { if (!pairing) return; pairing = { step: 'found', found: [{ name: 'APS Machine 2.0 #2', serial: 'MK-APS-0242', rssi: -58, base: 'aps' }, { name: 'ISO Flow #2', serial: 'MK-ISO-0117', rssi: -64, base: 'isoflow' }] }; if (OS.current === 'machines') OS.render(); }, 1800); });
  OS.act('pair-x', () => { pairing = null; OS.render(); });
  OS.act('pair-add', (el) => {
    const f = pairing.found.splice(+el.dataset.i, 1)[0];
    OS.update((s) => { const b = s.machines.find((m) => m.id === f.base); s.machines.splice(s.machines.indexOf(b) + 1, 0, { ...b, id: b.id + '-' + f.serial.slice(-4), name: f.name, status: 'online' }); s.machinesPaired = true; });
    if (!pairing.found.length) { pairing = null; OS.render(); }
    OS.toast(`${f.name} paired`);
  });

})();
