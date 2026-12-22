/* ═══ MYO — LIVE TWIN: your hologram, moved by your wearables, and with you on every page ═══
   Live twin page  · the hologram twin (js/twinsec.js) driven by the member's own signals: its heart beats at their pulse,
                     its chest rises at their breathing rate, and a layer glows for each signal a wearable sends. With a
                     chest strap connected (js/strap.js) it beats in time with them, live
   Assistant       · a small twin on every page. It opens to a line about today, takes requests by text or voice
                     ("add call the dentist on Friday", "how did I sleep", "what can I do here"), and hands over to
                     Twin secretary, the Life manager or Myo AI only when asked. It can be hidden
   Displays        · Watch (a round face for any small browser), Glasses (light on black, which see-through displays show
                     as clear), and Hologram stand (four mirrored twins for a clear plastic pyramid on a phone or tablet)
   Rules: signals are shown as numbers with where and when they came from. Never good or bad colours, never an alarm, no
   diagnosis (launch plan r0c). Old readings say how old they are. All holograms are gender-neutral.
   Privacy: requests are understood on this device by Twin secretary's rules; the conversation is held in memory and
   never stored or sent. Only the show/hide choice is saved (localStorage "myo-twinlive"). */
(function () {
  'use strict';
  const { esc, icon, dayKey } = OS;
  const KEY = 'myo-twinlive';
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode */ } };
  const TL = { open: false, log: [], listening: false, base: '', wired: false, busy: '', full: null, timer: 0 };
  const TS = () => OS.twinsec, has = (n) => !!(OS.views[n] && (!OS.canSee || OS.canSee(n)));
  const safe = (f, d = null) => { try { const v = f(); return v == null ? d : v; } catch { return d; } };
  const name = () => safe(() => TS().prefs().name, 'Myo');

  /* ── signals: the newest day from the wearable in use, a live strap on top, typed numbers when there is neither ── */
  const DEF = [
    // key, name, unit, layer it moves, page, how to print it
    ['rhr', 'Resting pulse', 'bpm', 'vessel', 'heart', (v) => Math.round(v)], ['hrv', 'HRV', 'ms', 'nerve', 'recovery', (v) => Math.round(v)],
    ['resp', 'Breathing', 'a minute', 'lung', 'breathlab', (v) => (+v).toFixed(1)], ['sleepH', 'Sleep', 'hours', 'nerve', 'sleep', (v) => (+v).toFixed(1)],
    ['spo2', 'Oxygen', '%', 'lung', 'lungs', (v) => Math.round(v)], ['tempDev', 'Temperature', '°C from your normal', 'immune', 'wearables', (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`],
    ['steps', 'Steps', '', 'muscle', 'training', (v) => Math.round(v).toLocaleString()], ['strain', 'Strain', 'of 21', 'muscle', 'training', (v) => (+v).toFixed(1)]
  ];
  const ago = (d) => { const n = Math.round((new Date(`${dayKey()}T12:00`) - new Date(`${d}T12:00`)) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
  function signals(s) {
    const W = s.wear || {}, p = OS.wear ? safe(() => OS.wear.primaryOf(W)) : null, days = p ? W[p].days : [], out = [], v = s.vitals || {};
    const NM = { oura: 'Oura Ring', whoop: 'WHOOP', health: (OS.native && OS.native.healthName) || 'Phone health' };
    DEF.forEach(([k, n, u, l, go, fmt]) => {
      const row = days.slice(-14).reverse().find((x) => Number.isFinite(+x[k]) && x[k] != null);
      const val = row ? +row[k] : { rhr: v.rhr, hrv: v.hrv, sleepH: v.sleepH, steps: v.steps }[k];
      if (val == null || !Number.isFinite(+val) || (k === 'steps' && !val)) return;
      const d = row ? row.d : null, src = row ? (W[p].via === 'sample' ? 'Sample data' : NM[p]) : s.sample ? 'Sample data' : 'Your record';
      out.push({ k, n, u, l, go: has(go) ? go : null, v: fmt(val), raw: +val, src, when: d ? ago(d) : '', old: d ? ago(d).includes('days') : false });
    });
    const live = OS.strap ? OS.strap.hr : null;
    if (live) out.unshift({ k: 'live', n: 'Pulse now', u: 'bpm', l: 'vessel', go: 'heart', v: live, raw: live, src: OS.strap.name, when: 'live', live: true });
    return out;
  }
  const by = (S, k) => S.find((x) => x.k === k);
  // the two clocks the hologram runs on: seconds per beat and seconds per breath
  function clocks(S) {
    const h = by(S, 'live') || by(S, 'rhr'), b = by(S, 'resp');
    return { beat: h ? Math.min(2, Math.max(0.33, 60 / h.raw)) : null, breath: b ? Math.min(12, Math.max(1.5, 60 / b.raw)) : null };
  }
  let uid = 0;
  function holo(s, S, cls = '') {
    const T = TS(); if (!T || !T.holo) return '';
    const c = clocks(S), id = `tlv${++uid}-`, on = [...new Set(S.map((x) => x.l).concat(safe(() => T.lit(s), [])))];
    return `<div class="ts-holo tlv-holo ${cls}" data-on="${on.join(' ')}" data-sig="${[...new Set(S.map((x) => x.l))].join(' ')}" style="--beat:${(c.beat || 1.1).toFixed(3)}s;--br:${(c.breath || 6).toFixed(2)}s">${T.holo().replace(/tsh-/g, id)}</div>`;
  }
  const say = (S) => {
    const c = clocks(S), h = by(S, 'live') || by(S, 'rhr'), b = by(S, 'resp');
    if (!h && !b) return 'Connect a ring, a strap or your phone’s health data and your twin starts to move with you.';
    return `${h ? `Its heart is beating at ${h.live ? 'your pulse right now' : 'your resting pulse'}, ${h.v}` : ''}${h && b ? ', and it' : h ? '.' : 'It'}${b ? ` breathes ${b.v} times a minute, as you do asleep.` : c.beat && !b ? ' Breathing rate isn’t available from your sources, so it breathes at a calm pace.' : ''}`;
  };
  const chip = (x, link = true) => { const t = `<b class="num">${esc(String(x.v))}</b> <small>${esc(x.u)}</small><span>${esc(x.n)}</span><em>${esc(x.src)}${x.when ? ` · ${esc(x.when)}` : ''}</em>`; return link && x.go ? `<a class="tlv-s${x.live ? ' live' : ''}" data-l="${x.l}" href="#${x.go}">${t}</a>` : `<div class="tlv-s${x.live ? ' live' : ''}" data-l="${x.l}">${t}</div>`; };

  /* ── the assistant's answers: this page first, then Twin secretary's own routing ── */
  function here() {
    const n = OS.current, v = OS.views[n]; if (!v) return null;
    const S = (OS.sections || {})[n] || { t: [], h: [] }, names = (S.t.length ? S.t.map((x) => x[0]) : S.h).slice(0, 5), d = (OS.navDesc || {})[n];
    return { say: `This is ${v.title}${d ? `: ${d.charAt(0).toLowerCase()}${d.slice(1)}` : ''}.${names.length ? ` You’ll find ${names.join(', ')}.` : ''}` };
  }
  function wear(s) {
    const S = signals(s), W = S.filter((x) => !x.live).slice(0, 5), L = by(S, 'live');
    return S.length ? { say: `${L ? `Your pulse is ${L.v} right now. ` : ''}${W.map((x) => `${x.n} ${x.v}${x.u ? ` ${x.u}` : ''}`).join(', ')}.${W[0] ? ` From ${W[0].src}${W[0].when ? `, ${W[0].when}` : ''}.` : ''}`, go: 'twinlive', label: 'Open Live twin' } : { say: 'I have no wearable data yet. Connect a ring or strap and I’ll read it each morning.', go: has('wearables') ? 'wearables' : null, label: 'Connect a wearable' };
  }
  function answer(q) {
    const u = TS().urgent(q); if (u) return { ...u, go: has(u.go) ? u.go : null };   // always before the shortcuts below
    if (/\b(what|how).{0,24}\b(here|this page|this screen)\b|explain this page|where am i\b/i.test(q)) return here();
    if (/\b(my|the) (wearable|ring|strap|watch|band|signals|vitals)\b|\bpulse (right )?now\b|heart ?rate (right )?now/i.test(q) && !/\b(add|remind|buy|charge|order|return)\b/i.test(q)) return wear(OS.state);
    return TS().ask(q);
  }
  const canTalk = () => !!(OS.voice && (OS.voice.canSpeak || (OS.caps && OS.caps.tts)));
  function respond(q, voice) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!q) return;
    const r = safe(() => answer(q)) || { say: 'Something went wrong there. Try asking another way.' };
    TL.log = TL.log.concat([{ who: 'you', t: q }, { who: 'twin', t: r.say, go: r.go || null, label: r.label, ai: !r.crisis && r.ai ? r.ai : null }]).slice(-10);
    if (r.now && r.go) { close(false); OS.go(r.go); return; }
    paint(); const i = document.getElementById('tlv-q'); if (i && !voice) i.focus();
    if ((voice || safe(() => TS().prefs().talk)) && canTalk()) { state('speaking'); OS.voice.say(r.say).then(() => state('')).catch(() => state('')); }
  }
  function state(x) { TL.busy = x; const p = document.getElementById('tlv-p'); if (p) p.dataset.st = x || 'idle'; const l = document.getElementById('tlv-st'); if (l) l.textContent = { speaking: 'Speaking', listening: 'Listening' }[x] || 'Ready'; }

  /* ── the small twin on every page ── */
  const HIDE = new Set(['twinsec', 'twinlive', 'glance', 'emergency', 'setup', 'welcome', 'mode', 'coach']);
  const MARK = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="tlv-r" cx="32" cy="32" r="29" fill="none" stroke-width="3" stroke-dasharray="26 10.4" stroke-linecap="round"/><path class="tlv-b" d="M32 13c5.600 0 9.200 4 9.200 9.600 0 4.600-2 8.700-5 10.900v2.700c0 1.500 1.200 2.200 3.200 2.900 5.300 1.700 9.600 4.200 11.100 9.900A26 26 0 0 1 32 57a26 26 0 0 1-18.500-8c1.500-5.700 5.800-8.200 11.100-9.900 2-.7 3.200-1.400 3.200-2.900v-2.700c-3-2.200-5-6.300-5-10.900C22.800 17 26.400 13 32 13z" stroke-width="1.600"/><circle class="tlv-h" cx="35" cy="46" r="3.200"/></svg>';
  function dock() {
    let b = document.getElementById('tlv-dock'); const show = !read().hide && !!TS() && !HIDE.has(OS.current);
    if (!show) { if (b) b.hidden = true; if (TL.open) close(false); return; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'tlv-dock'; b.className = 'tlv-dock'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = MARK;
      b.addEventListener('click', () => (TL.open ? close(true) : open())); document.body.append(b);
    }
    b.hidden = false; b.setAttribute('aria-label', `Ask ${name()}, your twin`); b.title = `Ask ${name()}, your twin`;
    const c = clocks(signals(OS.state)); b.style.setProperty('--beat', `${(c.beat || 1.1).toFixed(3)}s`);
  }
  const firstLine = () => { const T = TS(), L = safe(() => T.lines(OS.state), []); return `${T.greet()}. ${L.length ? L[0].t : 'What do you need?'}`; };
  function paint() {
    const p = document.getElementById('tlv-p'); if (!p) return;
    const s = OS.state, S = signals(s), i0 = document.getElementById('tlv-q'), keep = i0 ? i0.value : '', d = OS.caps && OS.caps.dictation, L = TL.log.slice(-6);
    p.innerHTML = `<div class="tlv-top"><b>${esc(name())}</b><span id="tlv-st">${TL.listening ? 'Listening' : 'Ready'}</span><button type="button" class="tlv-x" data-tlv="close" aria-label="Close">${icon('x', 18)}</button></div>
      <div class="tlv-mini">${holo(s, S, 'mini')}<div class="tlv-ms">${S.length ? S.slice(0, 4).map((x) => `<span><b class="num">${esc(String(x.v))}</b> ${esc(x.u)}<small>${esc(x.n)}${x.live ? ', live' : ''}</small></span>`).join('') : '<p>No wearable yet. I can still run your day.</p>'}${S.length && !by(S, 'live') ? `<em>${esc(S[0].src)}${S[0].when ? ` · ${esc(S[0].when)}` : ''}</em>` : ''}</div></div>
      <div class="tlv-log" aria-live="polite">${L.length ? L.map((m) => `<p class="${m.who}">${esc(m.t)}</p>${m.who === 'twin' && (m.go || m.ai) ? `<div class="tlv-acts">${m.go ? `<a class="btn ghost sm" href="#${m.go}">${esc(m.label || `Open ${OS.views[m.go].title}`)}</a>` : ''}${m.ai && has('coach') ? `<button type="button" class="btn ghost sm" data-tlv="ai" data-q="${esc(m.ai)}">Ask Myo AI</button>` : ''}</div>` : ''}`).join('') : `<p class="twin">${esc(firstLine())}</p>`}</div>
      <div class="tlv-chips">${['Plan my day', 'What can I do here?', 'How did I sleep?', 'What’s this week?', 'Read my wearables: my signals'].map((c) => { const [t, q] = c.split(': '); return `<button type="button" data-tlv="try" data-q="${esc(q || t)}">${esc(t)}</button>`; }).join('')}</div>
      <form class="tlv-ask" autocomplete="off"><label class="sr" for="tlv-q">Tell ${esc(name())} what you need</label><input id="tlv-q" maxlength="300" placeholder="Add a task, or ask me anything" enterkeyhint="send">${d ? `<button type="button" class="tlv-mic" data-tlv="mic" aria-pressed="${TL.listening}" aria-label="${TL.listening ? 'Stop and send' : 'Talk'}">${icon('mic', 18)}</button>` : ''}<button type="submit" class="tlv-send" aria-label="Send">${icon('send', 17)}</button></form>
      <div class="tlv-foot"><a href="#twinlive">Live twin</a><a href="#twinsec">Twin secretary</a><button type="button" data-tlv="hide">Hide me</button></div>`;
    const i = document.getElementById('tlv-q'); if (i) i.value = keep; const lg = p.querySelector('.tlv-log'); if (lg) lg.scrollTop = lg.scrollHeight;
  }
  function open() {
    if (TL.open || !TS()) return; TL.open = true;
    const p = document.createElement('div'); p.id = 'tlv-p'; p.className = 'tlv-p'; p.dataset.st = 'idle'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', `${name()}, your twin`);
    document.body.append(p); paint();
    p.addEventListener('click', onClick);
    p.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); const i = document.getElementById('tlv-q'), q = i.value; i.value = ''; respond(q, false); });
    p.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(true); } });
    document.getElementById('tlv-dock').setAttribute('aria-expanded', 'true'); const i = document.getElementById('tlv-q'); if (i && !matchMedia('(hover: none)').matches) i.focus(); else { p.tabIndex = -1; p.focus(); }
  }
  function close(back) {
    if (TL.listening) { const d = OS.caps && OS.caps.dictation; TL.listening = false; if (d) d.stop().catch(() => {}); if (OS.voice) OS.voice.releaseMic('twinlive'); }
    if (TL.busy === 'speaking' && OS.voice) OS.voice.hush();
    TL.open = false; TL.busy = ''; const p = document.getElementById('tlv-p'), b = document.getElementById('tlv-dock'); if (p) p.remove(); if (b) { b.setAttribute('aria-expanded', 'false'); if (back) b.focus(); }
  }
  function onClick(e) {
    const a = e.target.closest('a'); if (a) { close(false); return; }
    const t = e.target.closest('[data-tlv]'); if (!t) return; const k = t.dataset.tlv;
    if (k === 'close') close(true); else if (k === 'try') respond(t.dataset.q, false); else if (k === 'mic') mic();
    else if (k === 'ai') { const q = t.dataset.q; close(false); OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q); }, 150); }
    else if (k === 'hide') { close(false); write({ ...read(), hide: true }); dock(); OS.toast('Hidden. Bring your twin back from the Live twin page.'); if (OS.current === 'twinlive') OS.render(); }
  }
  function wire() {
    const d = OS.caps && OS.caps.dictation; if (!d || TL.wired) return d; TL.wired = true;
    const put = (t) => { const i = document.getElementById('tlv-q'); if (i) i.value = t.trim(); };
    d.onPartial(({ text }) => { if (TL.listening) put(`${TL.base} ${text}`); });
    d.onFinal(({ text }) => { if (!TL.listening) return; if (OS.sos && OS.sos.heard && OS.sos.heard(text, 'twinlive')) return; TL.base = `${TL.base} ${text}`.trim(); put(TL.base); });
    d.onState(({ state: st }) => { if (!TL.listening) return; if (st === 'listening') { state('listening'); return; } TL.listening = false; if (OS.voice) OS.voice.releaseMic('twinlive'); state(''); const i = document.getElementById('tlv-q'), q = ((i && i.value) || TL.base).trim(); TL.base = ''; if (i) i.value = ''; if (q) respond(q, true); else paint(); });
    return d;
  }
  function mic() {
    const d = wire(); if (!d) return;
    if (TL.listening) { d.stop().catch(() => {}); return; }
    if (OS.voice) { OS.voice.hush(); OS.voice.claimMic('twinlive'); } TL.base = ''; TL.listening = true; state('listening'); const b = document.querySelector('[data-tlv="mic"]'); if (b) b.setAttribute('aria-pressed', 'true');
    d.start().catch((e) => { TL.listening = false; if (OS.voice) OS.voice.releaseMic('twinlive'); state(''); if (e && e.code === 'not_granted') { OS.caps.dictation = null; OS.toast('Microphone access was declined. You can still type.'); } paint(); });
  }

  /* ── displays: a round watch face, glasses, a hologram stand ── */
  const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]\.?M\.?$/i, '');
  const next = () => { const L = safe(() => TS().lines(OS.state), []), x = L.find((l) => ['life', 'care'].includes(l.desk) && /^(Top of|This week|Coming)/.test(l.t)) || L.find((l) => l.desk === 'coach') || L[0]; return x ? x.t : ''; };
  function face(s, S) {
    const L = by(S, 'live') || by(S, 'rhr'), rest = S.filter((x) => x !== L && ['hrv', 'sleepH', 'steps', 'resp'].includes(x.k)).slice(0, 2);
    return `<div class="tlv-watch">${holo(s, S, 'wf')}<div class="tlv-wt"><b class="tlv-clock num">${esc(clock())}</b>${L ? `<span class="tlv-pulse"><i></i><b class="num" data-tlv-hr>${esc(String(L.v))}</b> bpm${L.live ? ' now' : ' rest'}</span>` : ''}<span class="tlv-two">${rest.map((x) => `<span><b class="num">${esc(String(x.v))}</b><small>${esc(x.n)}</small></span>`).join('')}</span><p>${esc(next())}</p></div></div>`;
  }
  function scene(m) {
    const s = OS.state, S = signals(s);
    if (m === 'watch') return face(s, S);
    if (m === 'glasses') return `<div class="tlv-glass"><div class="tlv-gt"><b class="tlv-clock num">${esc(clock())}</b><p>${esc(next())}</p><ul>${S.slice(0, 4).map((x) => `<li><b class="num"${x.live || (x.k === 'rhr' && !by(S, 'live')) ? ' data-tlv-hr' : ''}>${esc(String(x.v))}</b> ${esc(x.u)}<span>${esc(x.n)}</span></li>`).join('')}</ul></div>${holo(s, S, 'gl')}</div>`;
    return `<div class="tlv-stand">${[0, 90, 180, 270].map((a) => `<div style="--a:${a}deg">${holo(s, S, 'st')}</div>`).join('')}<i></i></div>`;
  }
  function show(m) {
    if (TL.full) hide();
    const f = document.createElement('div'); f.className = 'tlv-full'; f.dataset.m = m; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', { watch: 'Watch face', glasses: 'Glasses view', stand: 'Hologram stand' }[m]);
    f.innerHTML = `<div class="tlv-in">${scene(m)}</div><button type="button" class="tlv-fx" aria-label="Close">${icon('x', 20)}</button>`; document.body.append(f);
    const x = f.querySelector('.tlv-fx'), back = document.activeElement; TL.full = { f, m, back };
    x.addEventListener('click', hide); f.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); hide(); } if (e.key === 'Tab') { e.preventDefault(); x.focus(); } }); x.focus();
    if (f.requestFullscreen) f.requestFullscreen().catch(() => {});
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { if (TL.full) TL.full.lock = w; else w.release(); }).catch(() => {}); } catch { /* not offered */ }
    TL.timer = setInterval(() => { if (TL.full) { TL.full.f.querySelectorAll('.tlv-clock').forEach((c) => { c.textContent = clock(); }); } }, 5000);
  }
  function hide() {
    const F = TL.full; if (!F) return; TL.full = null; clearInterval(TL.timer); if (F.lock) { try { F.lock.release(); } catch { /* released */ } }
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); F.f.remove(); if (F.back && F.back.isConnected) F.back.focus();
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && TL.full) hide(); });

  /* ── pages ── */
  const strapRow = () => (!OS.strap ? '' : OS.strap.on ? `<button class="btn ghost sm" data-act="tlv-strap-off">${icon('x', 15)} Disconnect ${esc(OS.strap.name)}</button>` : OS.strap.ok ? `<button class="btn sm" data-act="tlv-strap" ${OS.strap.state === 'connecting' ? 'disabled' : ''}>${icon('wearable', 15)} ${OS.strap.state === 'connecting' ? 'Connecting…' : 'Beat with me: connect a strap'}</button>` : '');
  OS.register('twinlive', {
    title: 'Live twin', icon: 'twin',
    render(s) {
      const S = signals(s), D = read();
      return `${OS.ui.head('Myo · your hologram', 'Live twin', 'Your twin, moved by your wearables, and with you wherever you are in Myo.', `<a class="btn ghost" href="#twinsec">${icon('twinsec', 16)} Twin secretary</a>`)}
        <section class="card ts-stage tlv-stage" aria-label="Your live twin"><div class="tlv-hw">${holo(s, S)}<p class="ts-tag">A drawing moved by your numbers, not a medical image</p></div>
          <div class="tlv-side"><p class="tlv-say">${esc(say(S))}</p>
            <div class="tlv-sigs" id="tlv-sigs">${S.map((x) => chip(x)).join('') || '<p>No signals yet.</p>'}</div>
            <div class="tlv-day"><ul>${safe(() => TS().lines(s), []).slice(0, 4).map((l) => `<li>${icon(l.ic, 16)}<span>${esc(l.t)}</span>${l.go ? `<a class="small" href="#${l.go}">Open</a>` : ''}</li>`).join('')}</ul>
              <form class="tlv-ask" data-submit="tlv-ask" autocomplete="off"><label class="sr" for="tlv-pq">Tell ${esc(name())} what you need</label><input id="tlv-pq" name="q" maxlength="300" placeholder="Add a task, or ask me anything" enterkeyhint="send"><button type="submit" class="tlv-send" aria-label="Send">${icon('send', 17)}</button></form>
              <div class="tlv-ans" id="tlv-ans" aria-live="polite">${TL.ans || ''}</div></div>
            <div class="row">${strapRow()}<a class="btn ghost sm" href="#wearables">${icon('link', 15)} ${S.length ? 'Your wearables' : 'Connect a wearable'}</a></div>
            ${OS.strap && !OS.strap.ok ? '<p class="fine">To have your twin beat in time with you, open Myo in Chrome or Edge on a computer or Android phone and connect a chest strap.</p>' : ''}</div></section>
        <section class="card"><div class="card-h"><h2>Show it on</h2></div><div class="tlv-disp">
          ${[['watch', 'Watch', 'A round face with the time, your pulse and what’s next. On a watch with a browser, open this site and add #glance to the address.'], ['glasses', 'Glasses', 'Light on black. See-through displays show black as clear, so your twin seems to stand in the room.'], ['stand', 'Hologram stand', 'Four mirrored twins for a clear plastic pyramid. Lay the phone or tablet flat, stand the pyramid small end down on the dashed square and dim the room: your twin floats inside.']].map(([k, n, d]) => `<button type="button" data-act="tlv-show" data-m="${k}"><i class="tlv-ic" data-m="${k}" aria-hidden="true"></i><b>${n}</b><small>${d}</small></button>`).join('')}</div>
          <p class="fine">These run in a web browser. Myo doesn’t have its own Apple Watch, Wear OS or glasses app yet.</p></section>
        <section class="card"><div class="card-h"><h2>Your assistant on every page</h2></div><p class="small">The small twin in the corner takes tasks, plans your day, reads your signals and explains the page you’re on. It works out requests on this device. Nothing you say is stored, and a question goes to Myo AI only if you tap Ask Myo AI.</p>
          <div class="row"><button class="btn ${D.hide ? '' : 'ghost'} sm" data-act="tlv-toggle">${D.hide ? 'Show my twin on every page' : 'Hide it'}</button><a class="btn ghost sm" href="#twinsec">Change its name and voice</a></div></section>
        <section class="card"><div class="card-h"><h2>What moves it</h2></div><ul class="small bc-ref"><li><b>Heart:</b> beats at your live pulse with a strap, otherwise at your latest resting pulse.</li><li><b>Chest:</b> rises at your breathing rate from last night.</li><li><b>Glow:</b> a layer lights for each signal you send. Brighter does not mean better, and nothing on it is a warning.</li><li><b>Age of a reading:</b> each number says where it came from and when. Rings and watches send last night’s numbers, not this minute’s.</li></ul></section>`;
    }
  });
  // the watch face as its own address, for a watch or any tiny screen: #glance
  OS.register('glance', { title: 'Watch face', icon: 'today', hidden: true, render(s) { return `<h1 class="sr">Watch face</h1><div class="tlv-glance">${face(s, signals(s))}<a class="btn ghost sm" href="#twinlive">Back to Live twin</a></div>`; }, mount(root) { const t = setInterval(() => { const c = root.querySelector('.tlv-clock'); if (c) c.textContent = clock(); }, 5000); return () => clearInterval(t); } });

  OS.act('tlv-ask', (f) => {
    const q = String(new FormData(f).get('q') || '').trim(), i = f.querySelector('input'); if (!q) return; i.value = ''; const r = safe(() => answer(q)) || { say: 'Try asking another way.' };
    if (r.now && r.go) { OS.go(r.go); return; }
    TL.ans = `<p>${esc(r.say)}</p>${r.go && r.go !== 'twinlive' ? `<a class="btn ghost sm" href="#${r.go}">${esc(r.label || `Open ${OS.views[r.go].title}`)}</a>` : ''}`; const o = document.getElementById('tlv-ans'); if (o) o.innerHTML = TL.ans; i.focus();
  });
  OS.act('tlv-show', (el) => show(el.dataset.m));
  OS.act('tlv-toggle', () => { const d = read(); d.hide = !d.hide; write(d); OS.render(); dock(); OS.toast(d.hide ? 'Hidden from every page' : 'Your twin is back on every page'); });
  OS.act('tlv-strap', () => { const p = OS.strap.connect(); OS.render(); p.then((n) => { OS.toast(`${n} connected: your twin is beating with you`); if (OS.current === 'twinlive') OS.render(); }).catch((e) => { OS.toast(e.message); if (OS.current === 'twinlive') OS.render(); }); });
  OS.act('tlv-strap-off', () => { OS.strap.disconnect(); OS.render(); });

  // live pulse: change the clock and the number in place, so the hologram never restarts
  let lastHr = 0;
  function beat() {
    const hr = OS.strap && OS.strap.hr; if (!hr || hr === lastHr) return; lastHr = hr; const v = `${(60 / hr).toFixed(3)}s`;
    document.querySelectorAll('.tlv-holo, #tlv-dock').forEach((e) => e.style.setProperty('--beat', v));
    document.querySelectorAll('[data-tlv-hr], .tlv-s.live b.num').forEach((e) => { e.textContent = hr; });
    if (OS.current === 'twinlive' && !document.querySelector('.tlv-s.live')) OS.render(); if (TL.open && !document.querySelector('.tlv-ms small')?.textContent.includes('live')) paint();
  }
  if (OS.strap) OS.strap.onChange((L) => { if (L.state === 'on') beat(); else if (lastHr) { lastHr = 0; if (OS.current === 'twinlive') OS.render(); dock(); if (TL.open) paint(); } });
  OS.on('route', (n) => { dock(); if (n !== 'twinlive') TL.ans = ''; });
  document.addEventListener('click', (e) => { if (TL.open && !e.target.closest('#tlv-p, #tlv-dock') && e.target.isConnected) close(false); });

  OS.twinlive = { read, signals, clocks, holo, answer, show, hide, open, close, dock,
    status(s) { const S = signals(s); return S.length ? [`${S.length} signal${S.length === 1 ? '' : 's'} moving your twin`, 'good'] : ['Your hologram, moved by your wearables', 'muted']; } };
})();
