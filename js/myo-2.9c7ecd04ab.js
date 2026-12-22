/* Myo page scripts, bundle 2: 33 files of js/ joined in index.html order by tools/bundle-scripts.mjs. Each runs in its own try block, as if loaded by its own script tag. */
(self.__myoParts = self.__myoParts || {})[2] = [[4,"avatar.js"],[177,"voice.js"],[335,"gym.js"],[532,"coach.js"],[757,"system.js"],[950,"hub.js"],[1219,"report.js"],[1260,"rights.js"],[1402,"palette.js"],[1584,"myoai.js"],[1683,"kitchen.js"],[1950,"motion.js"],[2236,"biochem.js"],[2339,"research.js"],[2443,"score.js"],[2573,"mind.js"],[2725,"mode.js"],[2874,"lifespan.js"],[3072,"pace.js"],[3270,"heart.js"],[3790,"stream.js"],[4149,"logbook.js"],[4278,"bodycomp.js"],[5173,"bci.js"],[5801,"twin.js"],[6304,"surgery.js"],[6569,"atlas.js"],[6840,"flow.js"],[7124,"pregnancy.js"],[7360,"wave.js"],[7468,"food.js"],[7838,"emergency.js"],[8300,"chip.js"]];
try {
/* ═══ MYO — AVATAR: Myo, the app's AI brain, drawn as a living cell ═══
   A procedural cell on canvas (original art): membrane bilayer with surface proteins, mitochondria, vesicles,
   endoplasmic reticulum, and a nucleus whose neural network and glowing nucleolus are Myo's mind.
   States: idle · listening (dictation) · thinking (waiting on the model) · speaking (streaming or TTS).
   Voice: dictation (speak to Myo) and tts (Myo speaks) light up when the viewer grants them. */
(function () {
  'use strict';
  const A = OS.Avatar = { state: 'idle', subs: new Set(), voice: false };
  try { A.voice = localStorage.getItem('myo-voice') === '1'; } catch {}
  A.set = (st) => { if (A.state === st) return; A.state = st; A.subs.forEach((f) => { try { f(st); } catch {} }); };
  A.on = (f) => { A.subs.add(f); return () => A.subs.delete(f); };
  const LABEL = { idle: 'Online', listening: 'Listening', thinking: 'Thinking', speaking: 'Speaking' };
  A.label = (st) => LABEL[st || A.state];
  // a burst of neural pulses in every mounted cell (the hub fires one when a connection lights up)
  A.bursts = 0;
  A.burst = () => { A.bursts++; A.subs.forEach((f) => { try { f(A.state); } catch {} }); };

  /* ── cell geometry (unit radius, seeded so it never changes between frames) ── */
  function cellGeo(small) {
    let seed = small ? 7 : 19; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const mito = Array.from({ length: small ? 3 : 7 }, () => ({ a: r() * 6.283, d: 0.6 + r() * 0.17, len: 0.15 + r() * 0.08, rot: r() * 6.283, sp: (r() - 0.5) * 0.12 }));
    const ves = Array.from({ length: small ? 0 : 16 }, () => ({ a: r() * 6.283, d: 0.5 + r() * 0.36, s: 0.018 + r() * 0.03, sp: (r() - 0.5) * 0.2 }));
    const nodes = []; while (nodes.length < (small ? 6 : 26)) { const x = r() * 2 - 1, y = r() * 2 - 1; if (x * x + y * y < 0.78) nodes.push([x * 0.3, y * 0.3]); }
    const edges = []; nodes.forEach((a, i) => nodes.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([j]) => { if (!edges.some(([p, q]) => p === j && q === i)) edges.push([i, j]); }));
    return { mito, ves, nodes, edges, pores: small ? 8 : 22 };
  }
  const GEO = { lg: cellGeo(false), sm: cellGeo(true) };
  const COL = { idle: [86, 196, 255], listening: [64, 236, 200], thinking: [168, 132, 255], speaking: [120, 214, 255] };

  /* ── renderer: a living cell whose nucleus holds Myo's neural network ── */
  A.mount = function (cv, opts = {}) {
    if (!cv) return () => {};
    const small = !!opts.small, G = small ? GEO.sm : GEO.lg;
    const ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, alive = true, last = 0, level = 0, col = COL[A.state].slice(), seen = A.bursts;
    const pulses = [];
    const size = () => { const w = cv.clientWidth || (small ? 34 : 280), h = cv.clientHeight || w; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } return [w, h]; };
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (now - last < (small ? 66 : 30)) return;
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now;
      const [W, H] = size(), t = reduce ? 2 : now / 1000, st = A.state, tc = COL[st];
      for (let i = 0; i < 3; i++) col[i] += (tc[i] - col[i]) * 0.08;
      const target = st === 'speaking' ? 0.45 + 0.55 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3 + 1)) : 0;
      level += (target - level) * 0.35;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H * (small ? 0.5 : 0.47), R = Math.min(W, H) * (small ? 0.4 : 0.32);
      const rgb = (a) => `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${a})`;
      const memR = (th) => 1 + 0.035 * Math.sin(3 * th + t * 0.9) + 0.022 * Math.sin(5 * th - t * 1.3 + 1) + level * 0.05 * Math.sin(9 * th + t * 14) + (st === 'listening' ? 0.02 * Math.sin(6 * th - t * 5) : 0);
      const memb = (rr) => { ctx.beginPath(); const N = small ? 40 : 96; for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI * 2, m = memR(th); const x = cx + Math.cos(th) * rr * m, y = cy + Math.sin(th) * rr * m; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); };
      // halo and listening ripples
      const hg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.75); hg.addColorStop(0, rgb(st === 'thinking' ? 0.26 : 0.16)); hg.addColorStop(1, rgb(0)); ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
      if (st === 'listening' && !reduce) for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; ctx.strokeStyle = rgb(0.45 * (1 - ph)); ctx.lineWidth = small ? 1 : 1.6; ctx.beginPath(); ctx.arc(cx, cy, R * (1.05 + ph * 0.6), 0, Math.PI * 2); ctx.stroke(); }
      // cytoplasm: glassy sphere lit from the upper left
      memb(R);
      const fg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R * 1.05);
      fg.addColorStop(0, 'rgba(255,255,255,.26)'); fg.addColorStop(0.35, rgb(0.13)); fg.addColorStop(0.85, rgb(0.24)); fg.addColorStop(1, rgb(0.42));
      ctx.fillStyle = fg; ctx.fill();
      ctx.save(); memb(R * 0.985); ctx.clip();
      // endoplasmic reticulum: folded ribbons around the nucleus
      if (!small) { ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.strokeStyle = rgb(0.2 - k * 0.04); ctx.beginPath(); for (let i = 0; i <= 70; i++) { const th = -0.6 + k * 0.5 + (i / 70) * 3.6, rr = R * (0.47 + k * 0.06 + 0.02 * Math.sin(th * 9 + t * 0.6 + k)); const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); } }
      // vesicles
      G.ves.forEach((v) => { const a = v.a + t * v.sp, x = cx + Math.cos(a) * v.d * R, y = cy + Math.sin(a) * v.d * R; ctx.beginPath(); ctx.arc(x, y, v.s * R, 0, Math.PI * 2); ctx.fillStyle = rgb(0.22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.7; ctx.stroke(); });
      // mitochondria: the cell's power plants, with folded cristae
      G.mito.forEach((m) => {
        const a = m.a + t * m.sp, x = cx + Math.cos(a) * m.d * R, y = cy + Math.sin(a) * m.d * R, L = m.len * R, Wd = R * (small ? 0.12 : 0.075);
        ctx.save(); ctx.translate(x, y); ctx.rotate(m.rot + t * m.sp * 2);
        ctx.beginPath(); ctx.moveTo(-L / 2 + Wd / 2, -Wd / 2); ctx.lineTo(L / 2 - Wd / 2, -Wd / 2); ctx.arc(L / 2 - Wd / 2, 0, Wd / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-L / 2 + Wd / 2, Wd / 2); ctx.arc(-L / 2 + Wd / 2, 0, Wd / 2, Math.PI / 2, -Math.PI / 2); ctx.closePath();
        ctx.fillStyle = 'rgba(255,128,160,.38)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,190,210,.75)'; ctx.lineWidth = small ? 0.6 : 1; ctx.stroke();
        if (!small) { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -L / 2 + Wd / 2 + (i / 8) * (L - Wd); ctx.lineTo(xx, (i % 2 ? 1 : -1) * Wd * 0.3); } ctx.strokeStyle = 'rgba(255,210,225,.6)'; ctx.lineWidth = 0.7; ctx.stroke(); }
        ctx.restore();
      });
      // nucleus: double membrane with pores, holding the neural network (Myo's mind)
      const nx = cx + R * 0.03, ny = cy - R * 0.02, NR = R * 0.37;
      const ng = ctx.createRadialGradient(nx - NR * 0.3, ny - NR * 0.3, NR * 0.1, nx, ny, NR); ng.addColorStop(0, rgb(0.34)); ng.addColorStop(1, rgb(0.18));
      ctx.beginPath(); ctx.arc(nx, ny, NR, 0, Math.PI * 2); ctx.fillStyle = ng; ctx.fill();
      ctx.lineWidth = small ? 0.8 : 1.3; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(nx, ny, NR * 0.93, 0, Math.PI * 2); ctx.strokeStyle = rgb(0.55); ctx.lineWidth = 0.7; ctx.stroke();
      for (let i = 0; i < G.pores; i++) { const a = (i / G.pores) * Math.PI * 2 + t * 0.05; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(nx + Math.cos(a) * NR * 0.965, ny + Math.sin(a) * NR * 0.965, small ? 0.6 : 1.2, 0, Math.PI * 2); ctx.fill(); }
      const rot = t * (st === 'thinking' ? 0.5 : 0.12), cr = Math.cos(rot), sr = Math.sin(rot);
      const pts = G.nodes.map(([x, y]) => [nx + (x * cr - y * sr) * R * 1.05, ny + (x * sr + y * cr) * R * 1.05]);
      if (!small) { ctx.lineWidth = 0.8; G.edges.forEach(([i, j]) => { ctx.strokeStyle = rgb(0.4); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }); }
      const rate = { idle: 2, listening: 6, thinking: 30, speaking: 12 }[st] * (small ? 0.4 : 1);
      if (!reduce && G.edges.length) { let n = rate * dt; while (n > 0) { if (Math.random() < n) pulses.push({ e: (Math.random() * G.edges.length) | 0, u: 0, v: 0.8 + Math.random() * 1.6 }); n -= 1; } }
      if (!reduce && seen !== A.bursts && G.edges.length) { seen = A.bursts; for (let i = 0; i < (small ? 3 : 9); i++) pulses.push({ e: (Math.random() * G.edges.length) | 0, u: Math.random() * 0.3, v: 1.4 + Math.random() * 1.4 }); }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.u += p.v * dt * (st === 'thinking' ? 1.8 : 1); if (p.u >= 1) { pulses.splice(i, 1); continue; }
        const [a, b] = G.edges[p.e], x = pts[a][0] + (pts[b][0] - pts[a][0]) * p.u, y = pts[a][1] + (pts[b][1] - pts[a][1]) * p.u, r = small ? 1.4 : 3;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4); gg.addColorStop(0, 'rgba(255,255,255,.95)'); gg.addColorStop(0.4, rgb(0.6)); gg.addColorStop(1, rgb(0)); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
      }
      pts.forEach(([x, y]) => { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x, y, small ? 0.7 : 1.5, 0, Math.PI * 2); ctx.fill(); });
      // nucleolus: the glowing core that pulses with thought and speech
      const pulse = 1 + (st === 'thinking' ? 0.18 * Math.sin(t * 7) : 0.06 * Math.sin(t * 2)) + level * 0.25, cR = NR * 0.3 * pulse;
      const cg = ctx.createRadialGradient(nx, ny, 0, nx, ny, cR * 1.8); cg.addColorStop(0, 'rgba(255,255,255,.95)'); cg.addColorStop(0.35, rgb(0.8)); cg.addColorStop(1, rgb(0));
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(nx, ny, cR * 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // membrane: lipid bilayer and surface proteins
      memb(R); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = small ? 1 : 1.6; ctx.stroke();
      memb(R * 0.955); ctx.strokeStyle = rgb(0.6); ctx.lineWidth = small ? 0.6 : 0.9; ctx.stroke();
      if (!small) for (let i = 0; i < 36; i++) { const th = (i / 36) * Math.PI * 2 + t * 0.03, m = memR(th); ctx.fillStyle = i % 3 ? rgb(0.8) : 'rgba(255,170,200,.85)'; ctx.beginPath(); ctx.arc(cx + Math.cos(th) * R * m, cy + Math.sin(th) * R * m, i % 3 ? 1.6 : 2.4, 0, Math.PI * 2); ctx.fill(); }
      // specular highlight
      ctx.beginPath(); ctx.ellipse(cx - R * 0.42, cy - R * 0.5, R * 0.22, R * 0.1, -0.6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      if (!small && st === 'speaking') { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, x = cx - R + u * 2 * R, y = cy + R * 1.32 + Math.sin(u * 22 + t * 18) * level * R * 0.1 * Math.sin(u * Math.PI); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      if (reduce) { cancelAnimationFrame(raf); raf = 0; }
    }
    raf = requestAnimationFrame(frame);
    const unsub = A.on(() => { if (!raf && alive) raf = requestAnimationFrame(frame); });
    return () => { alive = false; cancelAnimationFrame(raf); unsub(); };
  };

  /* ── voice: tts (Myo speaks) and dictation (speak to Myo) ────────── */
  const plain = (t) => String(t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/^\s*[-•]\s+/gm, '').replace(/✓/g, '').replace(/\n{2,}/g, '\n').trim();
  A.speak = async (text) => {
    const tts = OS.caps && OS.caps.tts; if (!tts || !A.voice) return;
    let s = plain(text); if (s.length > 1900) { const cut = s.lastIndexOf('.', 1900); s = s.slice(0, cut > 400 ? cut + 1 : 1900); }
    try { A.set('speaking'); await tts.speak(s); }
    catch (e) { if (e && e.code === 'not_granted') { OS.caps.tts = null; A.voice = false; OS.toast('Voice is off for this page.'); } }
    finally { if (A.state === 'speaking') A.set('idle'); }
  };
  A.stopSpeaking = () => { const tts = OS.caps && OS.caps.tts; if (tts) try { tts.stop(); } catch {} };
  A.toggleVoice = () => { A.voice = !A.voice; try { localStorage.setItem('myo-voice', A.voice ? '1' : '0'); } catch {} if (!A.voice) A.stopSpeaking(); };

  // hands-free: Myo sends when you pause, answers (aloud if Voice is on), then listens again
  try { A.handsFree = localStorage.getItem('myo-handsfree') === '1'; } catch { A.handsFree = false; }
  let dict = null, dBase = '', listening = false, pauseT = 0, sending = false;
  const PAUSE_MS = 1800;
  const bump = () => { clearTimeout(pauseT); if (A.handsFree && listening) pauseT = setTimeout(() => { if (listening && dBase.trim()) stopAndSend(); }, PAUSE_MS); };
  A.wireDictation = (d) => {
    dict = d;
    d.onPartial(({ text }) => { const ta = document.getElementById('chat-in'); if (ta) ta.value = (dBase + ' ' + text).trim(); bump(); });
    d.onFinal(({ text }) => {
      if (OS.sos && OS.sos.heard(text, 'coach')) return;   // a call for help opens Voice SOS instead
      dBase = (dBase + ' ' + text).trim(); const ta = document.getElementById('chat-in'); if (ta) ta.value = dBase; bump();
    });
    d.onState(({ state }) => {
      listening = state === 'listening';
      if (!listening) clearTimeout(pauseT);
      if (listening) A.set('listening'); else if (A.state === 'listening') A.set('idle');
      document.querySelectorAll('[data-act="myo-mic"]').forEach((b) => { b.classList.toggle('on', listening); b.setAttribute('aria-pressed', listening); b.lastChild.textContent = listening ? ' Stop and send' : ' Talk to Myo'; });
    });
  };
  function startListen() {
    if (!dict || listening) return;
    A.stopSpeaking(); const ta = document.getElementById('chat-in'); dBase = ta ? ta.value.trim() : '';
    dict.start().catch((e) => {
      if (e && e.code === 'not_granted') { OS.caps.dictation = null; A.handsFree = false; if (OS.voice) OS.voice.micDenied = true; OS.toast('Microphone access was declined. You can still type.'); OS.render(); }
    });
  }
  function stopAndSend() {
    if (!dict || sending) return; sending = true; clearTimeout(pauseT);
    dict.stop().then(() => { const ta = document.getElementById('chat-in'); const v = ta ? ta.value.trim() : dBase; if (ta) ta.value = ''; dBase = ''; if (v && OS.coachSend) OS.coachSend(v); }).catch(() => {}).then(() => { sending = false; });
  }
  // after an answer: listen again, if hands-free is on and you're still on Coach (browser voice can restart on its own;
  // Claude's dictation needs a click, so there it waits for the button)
  A.resumeHandsFree = () => {
    if (!A.handsFree || !dict || listening || document.hidden || OS.current !== 'coach') return;
    if (!dict.browser) return;
    setTimeout(() => { if (A.handsFree && !listening && OS.current === 'coach') startListen(); }, 1300);
  };
  // must start straight from the click: nothing awaited before d.start()
  OS.act('myo-mic', () => { if (!dict) return; if (!listening) startListen(); else stopAndSend(); });
  OS.act('myo-hands', (el) => {
    A.handsFree = !A.handsFree; try { localStorage.setItem('myo-handsfree', A.handsFree ? '1' : '0'); } catch { /* */ }
    el.setAttribute('aria-pressed', A.handsFree); el.classList.toggle('on', A.handsFree);
    OS.toast(A.handsFree ? 'Hands-free on: talk, pause, and Myo answers.' : 'Hands-free off');
    if (A.handsFree && !listening) startListen();
  });
  OS.act('myo-voice', (el) => { A.toggleVoice(); el.setAttribute('aria-pressed', A.voice); el.classList.toggle('on', A.voice); el.lastChild.textContent = A.voice ? ' Voice on' : ' Voice off'; });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — VOICE: speech in and out in any browser ═══
   Inside Claude, Coach uses the viewer's dictation and tts. On the public site and the installed app, the
   browser's own speech recognition (Chrome, Edge, Safari) and speech synthesis stand in, with the same small
   interface, so Coach and the avatar don't need to know which one they have:
     dictation · start() stop() onPartial(fn) onFinal(fn) onState(fn)
     tts       · speak(text) stop() onState(fn)
   Browser speech recognition is done by the browser maker's speech service (Google in Chrome, Microsoft in
   Edge, Apple in Safari). Myo keeps only the words it is given, never a recording.
   One microphone at a time: whoever starts listening announces it with OS.emit('mic', owner), and null when
   done, so Voice SOS can step aside while you talk to Myo and come back afterwards.
   Also here: the call-for-help phrase matcher that Voice SOS and Coach dictation share. */
(function () {
  'use strict';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const SS = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  const lang = () => navigator.language || 'en-US';
  const hub = () => { const s = new Set(); return { add: (f) => { s.add(f); return () => s.delete(f); }, fire: (x) => s.forEach((f) => { try { f(x); } catch { /* a listener failed */ } }) }; };
  const denied = (e) => e === 'not-allowed' || e === 'service-not-allowed';

  const V = OS.voice = { canListen: !!SR, canSpeak: !!SS, speaking: false, quietUntil: 0, mic: null, tts: null };
  V.claimMic = (owner) => { V.mic = owner; OS.emit('mic', owner); };
  V.releaseMic = (owner) => { if (V.mic === owner) { V.mic = null; OS.emit('mic', null); } };
  // true while Myo itself is talking, and for a moment after, so it never answers its own voice
  V.quiet = () => V.speaking || Date.now() < V.quietUntil;

  /* ── listening: the browser's speech recognition ── */
  V.browserDictation = () => {
    if (!SR) return null;
    const P = hub(), F = hub(), S = hub(), waiters = [];
    let r = null, lastErr = '';
    const settle = () => waiters.splice(0).forEach((w) => w());
    return {
      browser: true, onPartial: P.add, onFinal: F.add, onState: S.add,
      start() {
        return new Promise((resolve, reject) => {
          if (r) { resolve(); return; }
          let began = false; lastErr = '';
          const rec = r = new SR(); rec.lang = lang(); rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
          rec.onstart = () => { began = true; S.fire({ state: 'listening' }); resolve(); };
          rec.onresult = (e) => {
            let part = '';
            for (let i = e.resultIndex; i < e.results.length; i++) { const t = (e.results[i][0].transcript || '').trim(); if (!t) continue; if (e.results[i].isFinal) F.fire({ text: t }); else part += ' ' + t; }
            P.fire({ text: part.trim() });
          };
          rec.onerror = (e) => { lastErr = e.error || 'error'; if (!began) reject({ code: denied(lastErr) ? 'not_granted' : lastErr, message: e.message || lastErr }); };
          rec.onend = () => { if (r === rec) r = null; V.releaseMic('dictation'); if (began) S.fire({ state: 'idle', reason: lastErr || 'stopped' }); else reject({ code: lastErr || 'failed' }); settle(); };
          // take the microphone first, so Voice SOS lets go of it, then start a moment later
          const busy = !!(OS.sos && OS.sos.listener && OS.sos.listener.rec) || !!(V.mic && V.mic !== 'dictation'); V.claimMic('dictation');
          const go = () => { try { rec.start(); } catch (e) { if (r === rec) r = null; V.releaseMic('dictation'); reject({ code: 'failed', message: e && e.message }); } };
          if (busy) setTimeout(go, 150); else go();
        });
      },
      stop() { return new Promise((resolve) => { if (!r) { resolve(); return; } waiters.push(resolve); try { r.stop(); } catch { settle(); } setTimeout(settle, 2000); }); }
    };
  };

  /* ── speaking: the browser's speech synthesis, in short pieces (long ones stall in some browsers) ── */
  const pieces = (t) => {
    const out = [];
    (String(t || '').replace(/\s+/g, ' ').trim().match(/[^.!?;:]+[.!?;:]*\s*/g) || []).forEach((p) => {
      p = p.trim();
      while (p.length > 220) { let cut = p.lastIndexOf(',', 220); if (cut < 80) cut = p.lastIndexOf(' ', 220); if (cut < 40) cut = 220; out.push(p.slice(0, cut + 1).trim()); p = p.slice(cut + 1).trim(); }
      if (!p) return;
      const last = out.length ? out[out.length - 1] : '';
      if (last && last.length + p.length < 200) out[out.length - 1] = last + ' ' + p; else out.push(p);
    });
    return out;
  };
  let voice = null;
  const pick = () => {
    if (!SS) return null;
    const vs = SS.getVoices() || [], L = lang().toLowerCase(), base = L.split('-')[0], is = (v, x) => v.lang && v.lang.toLowerCase().replace('_', '-') === x;
    return vs.find((v) => is(v, L) && /natural|neural|enhanced|premium|google/i.test(v.name)) || vs.find((v) => is(v, L)) || vs.find((v) => v.lang && v.lang.toLowerCase().startsWith(base)) || null;
  };
  if (SS) { try { SS.addEventListener('voiceschanged', () => { voice = pick(); }); } catch { /* older browsers: picked on first use */ } }

  V.browserTts = () => {
    if (!SS) return null;
    const S = hub(); let gen = 0;
    const done = (reason) => { V.speaking = false; V.quietUntil = Date.now() + 1200; S.fire({ state: 'idle', reason }); };
    return {
      browser: true, onState: S.add,
      speak(text, opts = {}) {
        const my = ++gen, parts = pieces(text);
        try { SS.cancel(); if (SS.paused) SS.resume(); } catch { /* */ }
        if (!parts.length) return Promise.resolve();
        return new Promise((resolve, reject) => {
          let i = 0;
          const next = () => {
            if (my !== gen) { resolve(); return; }
            if (i >= parts.length) { done('completed'); resolve(); return; }
            const u = new SpeechSynthesisUtterance(parts[i++]); u.lang = lang(); const v = voice || (voice = pick()); if (v) u.voice = v; u.rate = opts.rate || 1;
            u.onend = next;
            u.onerror = (e) => {
              if (my !== gen) { resolve(); return; }
              done(e.error || 'failed');
              if (e.error === 'interrupted' || e.error === 'canceled') resolve(); else reject({ code: e.error === 'not-allowed' ? 'needs_tap' : e.error || 'failed' });
            };
            SS.speak(u);
          };
          V.speaking = true; S.fire({ state: 'speaking' }); next();
        });
      },
      stop() { gen++; try { SS.cancel(); } catch { /* */ } if (V.speaking) done('viewer_stopped'); }
    };
  };

  // fill in whatever Claude didn't provide (boot calls this when a capability resolves empty, or outside Claude)
  V.install = (kind) => {
    const caps = OS.caps || (OS.caps = {});
    if (kind === 'tts' && !caps.tts) {
      const t = V.tts || (V.tts = V.browserTts()); if (!t) return;
      caps.tts = t;
      if (OS.Avatar) t.onState(({ state }) => { if (state === 'speaking') OS.Avatar.set('speaking'); else if (OS.Avatar.state === 'speaking') OS.Avatar.set('idle'); });
    }
    if (kind === 'dictation' && !caps.dictation) {
      const d = V.browserDictation(); if (!d) return;
      caps.dictation = d; if (OS.Avatar) OS.Avatar.wireDictation(d);
    }
    if (OS.current === 'coach') OS.render();
  };

  // say something out loud (Voice SOS): the browser voice first, since it needs no sign-in or consent prompt
  V.say = (text) => {
    const t = V.tts || (V.tts = V.browserTts()) || (OS.caps && OS.caps.tts); if (!t) return Promise.resolve();
    V.speaking = true;
    return Promise.resolve().then(() => t.speak(text)).catch(() => {}).then(() => { V.speaking = false; V.quietUntil = Date.now() + 1200; });
  };
  V.hush = () => { const t = V.tts || (OS.caps && OS.caps.tts); if (t) try { t.stop(); } catch { /* */ } };

  /* ── calls for help: anchored phrases, so "can you help me plan my week" never counts ── */
  const norm = (t) => String(t || '').toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  const FILL = /\b(please|someone|somebody|anyone|anybody|now|quick|quickly|oh|hey|god|no|um|uh|ah|right|just)\b/g;
  const WAKE = /^(?:myo|mio|mayo|meo|maio|myoh|my o|mi o|me o)(?: s)? ?(?:help|emergency|sos|s o s)(?: me)?$/;
  const STRONG = [
    /^i need (?:help|an ambulance|a doctor|a paramedic)$/,
    /^(?:call|get) (?:for )?help$/,
    /^(?:call|get) (?:me )?(?:an |the )?ambulance$/,
    /^call (?:911|999|112|000|111|119|nine one one|emergency|emergency services|the emergency number)$/,
    /^(?:i ?ve|i have|i) (?:fallen|fell)(?: down| over)?(?: and i cant get up)?$/,
    /^i cant breathe$/
  ];
  const WEAK = /^help(?: me| us| help| help help)?$/;
  V.norm = norm;
  V.matchHelp = (text, opts = {}) => {
    const f = norm(text).replace(FILL, ' ').replace(/\s+/g, ' ').trim(); if (!f) return null;
    const local = opts.num && /^\d{2,4}$/.test(String(opts.num)) ? new RegExp(`^call ${opts.num}$`) : null;
    const tests = opts.strict ? [WAKE] : [WAKE, ...STRONG].concat(local ? [local] : []);
    if (tests.some((r) => r.test(f)) || (!opts.strict && opts.weak !== false && WEAK.test(f))) return f;
    const w = f.split(' ');
    for (let k = Math.min(w.length - 1, 8); k >= 2; k--) { const tail = w.slice(-k).join(' '); if (tests.some((r) => r.test(tail))) return tail; }
    return null;
  };
  V.isOk = (text) => /\b(?:im|i am) (?:ok|okay|fine|alright|all right)\b|\b(?:false alarm|cancel|never ?mind|dont need help|no thanks)\b|^(?:stop|no)$/.test(norm(text));
  V.isYes = (text) => /^(?:yes|yeah|yep|yes please|please|help|help me|i need help|yes help|yes i need help)$/.test(norm(text));
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — FACILITY LAYER: Gym floor designer ═══ */
(function () {
  'use strict';
  const { esc, clamp, fmt, pill, icon } = OS;

  const CATALOG = {
    aps:     { name: 'APS Machine 2.0', w: 5, h: 7, zone: 'strength', users: 1, mk: true },
    iso:     { name: 'ISO Flow', w: 6, h: 8, zone: 'strength', users: 1, mk: true },
    rack:    { name: 'MK-Pro Rack', w: 6, h: 8, zone: 'strength', users: 2, mk: true },
    hangers: { name: 'Dumbbell Hangers wall', w: 10, h: 3, zone: 'strength', users: 4, mk: true },
    bench:   { name: 'Adjustable bench', w: 2, h: 5, zone: 'strength', users: 1, mk: true },
    tread:   { name: 'Treadmill', w: 3, h: 7, zone: 'cardio', users: 1 },
    bike:    { name: 'Bike (FTMS)', w: 2, h: 5, zone: 'cardio', users: 1 },
    rower:   { name: 'Rower (FTMS)', w: 2, h: 8, zone: 'cardio', users: 1 },
    turf:    { name: 'Turf lane', w: 6, h: 24, zone: 'functional', users: 4, noClear: true },
    mat:     { name: 'Recovery mats', w: 8, h: 8, zone: 'recovery', users: 3, noClear: true },
    plunge:  { name: 'Cold plunge', w: 4, h: 7, zone: 'recovery', users: 1 },
    arv:     { name: 'AR-Vision station', w: 3, h: 3, zone: 'tech', users: 0, noClear: true, mk: true }
  };
  const ZONES = { strength: 'Strength', cardio: 'Cardio', functional: 'Functional', recovery: 'Recovery', tech: 'AR / tech' };
  let sel = null;

  const dims = (it) => { const c = CATALOG[it.type]; return it.rot ? { w: c.h, h: c.w } : { w: c.w, h: c.h }; };
  const rect = (it, pad = 0) => { const d = dims(it); return { x: it.x - pad, y: it.y - pad, w: d.w + pad * 2, h: d.h + pad * 2 }; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  function analyze(g) {
    const items = g.items, issues = new Map(), conflicts = [];
    const flag = (id, kind) => { if (issues.get(id) !== 'hard') issues.set(id, kind); };
    items.forEach((a) => {
      const ra = rect(a);
      if (ra.x < 0 || ra.y < 0 || ra.x + ra.w > g.w || ra.y + ra.h > g.l) { flag(a.id, 'hard'); conflicts.push({ kind: 'hard', text: `${CATALOG[a.type].name} sits outside the room` }); }
    });
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (hit(rect(a), rect(b))) { flag(a.id, 'hard'); flag(b.id, 'hard'); conflicts.push({ kind: 'hard', text: `${CATALOG[a.type].name} overlaps ${CATALOG[b.type].name}` }); continue; }
      const ca = CATALOG[a.type].noClear ? 0 : g.clear, cb = CATALOG[b.type].noClear ? 0 : g.clear;
      if ((ca && hit(rect(a, ca), rect(b))) || (cb && hit(rect(b, cb), rect(a)))) { flag(a.id, 'soft'); flag(b.id, 'soft'); conflicts.push({ kind: 'soft', text: `${CATALOG[a.type].name} and ${CATALOG[b.type].name} are inside each other's ${g.clear} ft clearance` }); }
    }
    // reachability from the door through free floor (1 ft grid)
    const W = Math.floor(g.w), L = Math.floor(g.l), blocked = new Uint8Array(W * L);
    items.forEach((it) => { const r = rect(it); for (let y = Math.max(0, Math.floor(r.y)); y < Math.min(L, Math.ceil(r.y + r.h)); y++) for (let x = Math.max(0, Math.floor(r.x)); x < Math.min(W, Math.ceil(r.x + r.w)); x++) blocked[y * W + x] = 1; });
    const seen = new Uint8Array(W * L), door = [Math.floor(W / 2), L - 1], q = [];
    if (!blocked[door[1] * W + door[0]]) { q.push(door); seen[door[1] * W + door[0]] = 1; }
    while (q.length) { const [x, y] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= L) return; const k = ny * W + nx; if (seen[k] || blocked[k]) return; seen[k] = 1; q.push([nx, ny]); }); }
    const reachable = items.filter((it) => { const r = rect(it); for (let x = Math.floor(r.x) - 1; x <= Math.ceil(r.x + r.w); x++) for (let y = Math.floor(r.y) - 1; y <= Math.ceil(r.y + r.h); y++) { if (x < 0 || y < 0 || x >= W || y >= L) continue; if (seen[y * W + x]) return true; } return false; });
    reachable.forEach(() => {}); items.forEach((it) => { if (!reachable.includes(it)) { flag(it.id, 'hard'); conflicts.push({ kind: 'hard', text: `${CATALOG[it.type].name} can't be reached from the entrance` }); } });
    const footprint = items.reduce((a, it) => { const d = dims(it); return a + d.w * d.h; }, 0);
    const util = footprint / (g.w * g.l);
    const utilScore = util < 0.25 ? util / 0.25 : util <= 0.5 ? 1 : clamp(1 - (util - 0.5) / 0.3, 0, 1);
    const hard = conflicts.filter((c) => c.kind === 'hard').length, soft = conflicts.length - hard;
    const reach = items.length ? reachable.length / items.length : 1;
    const flow = Math.round(clamp(100 * (0.55 * reach + 0.25 * (1 - Math.min(1, soft / Math.max(1, items.length))) + 0.2 * utilScore) - hard * 6, 0, 100));
    const concurrent = items.reduce((a, it) => a + CATALOG[it.type].users, 0);
    const zones = {}; items.forEach((it) => { const z = CATALOG[it.type].zone, d = dims(it); zones[z] = (zones[z] || 0) + d.w * d.h; });
    return { issues, conflicts, util, flow, concurrent, perHour: Math.round(concurrent * 60 / 45), zones, footprint, reach, hard, soft };
  }

  function place(g, type) {
    const c = CATALOG[type], pad = c.noClear ? 0 : g.clear;
    for (const rot of [0, 1]) for (let y = 1; y < g.l; y++) for (let x = 1; x < g.w; x++) {
      const it = { id: OS.uid(), type, x, y, rot }; const r = rect(it, pad);
      if (r.x < 0 || r.y < 0 || r.x + r.w > g.w || r.y + r.h > g.l - 3) continue;
      if (g.items.some((o) => hit(r, rect(o)) || hit(rect(it), rect(o, CATALOG[o.type].noClear ? 0 : g.clear)))) continue;
      return it;
    }
    return null;
  }

  const TEMPLATES = {
    home: { name: 'Home garage', w: 24, l: 20, list: ['rack', 'bench', 'hangers', 'aps', 'mat', 'arv'] },
    studio: { name: 'Boutique studio', w: 50, l: 35, list: ['aps', 'aps', 'iso', 'iso', 'rack', 'hangers', 'bench', 'bench', 'turf', 'tread', 'tread', 'arv', 'mat'] },
    commercial: { name: 'Commercial floor', w: 90, l: 60, list: ['aps', 'aps', 'aps', 'aps', 'iso', 'iso', 'iso', 'iso', 'rack', 'rack', 'rack', 'rack', 'hangers', 'hangers', 'bench', 'bench', 'bench', 'bench', 'bench', 'bench', 'turf', 'turf', 'tread', 'tread', 'tread', 'tread', 'tread', 'tread', 'bike', 'bike', 'bike', 'bike', 'rower', 'rower', 'rower', 'mat', 'mat', 'plunge', 'plunge', 'arv', 'arv', 'arv'] }
  };

  OS.register('gym', {
    title: 'Gym Designer', icon: 'gym',
    render(s) {
      const g = s.gym, a = analyze(g);
      const selIt = g.items.find((i) => i.id === sel);
      const counts = {}; g.items.forEach((i) => { counts[i.type] = (counts[i.type] || 0) + 1; });
      const grid = [];
      for (let x = 0; x <= g.w; x++) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${g.l}" class="${x % 5 ? 'g1' : 'g5'}"/>`);
      for (let y = 0; y <= g.l; y++) grid.push(`<line x1="0" y1="${y}" x2="${g.w}" y2="${y}" class="${y % 5 ? 'g1' : 'g5'}"/>`);
      const labels = []; for (let x = 0; x <= g.w; x += 10) labels.push(`<text x="${x}" y="-0.6" class="gl">${x}′</text>`); for (let y = 10; y <= g.l; y += 10) labels.push(`<text x="-0.6" y="${y + 0.3}" class="gl" text-anchor="end">${y}′</text>`);
      const items = g.items.map((it) => {
        const c = CATALOG[it.type], d = dims(it), pad = c.noClear ? 0 : g.clear, st = a.issues.get(it.id) || 'ok';
        const fs = Math.min(0.9, d.w / (c.name.length * 0.42), d.h / 3);
        return `<g class="gi z-${c.zone} st-${st} ${sel === it.id ? 'sel' : ''}" data-id="${it.id}" transform="translate(${it.x} ${it.y})" tabindex="0" role="button" aria-label="${esc(c.name)} at ${it.x}, ${it.y} feet">
          ${pad ? `<rect class="clr" x="${-pad}" y="${-pad}" width="${d.w + pad * 2}" height="${d.h + pad * 2}" rx="0.4"/>` : ''}
          <rect class="fp" width="${d.w}" height="${d.h}" rx="0.3"/>
          <text x="${d.w / 2}" y="${d.h / 2}" class="gt" style="font-size:${fs.toFixed(2)}px">${esc(d.w >= d.h || d.w > 4 ? c.name : c.name.split(' ')[0])}</text></g>`;
      }).join('');
      const zoneBar = Object.keys(ZONES).map((z) => ({ z, v: (a.zones[z] || 0) / Math.max(1, a.footprint) })).filter((x) => x.v > 0);
      return `${OS.ui.head('Facility layer · B2B', 'Gym Designer', `${esc(g.name)} · ${g.w} × ${g.l} ft · ${fmt(g.w * g.l)} sq ft · drag to move, select to rotate`,
        `<div class="hstat"><span>Flow score</span><b class="num">${a.flow}</b></div><div class="hstat"><span>Floor used</span><b class="num">${Math.round(a.util * 100)}%</b></div><div class="hstat"><span>Capacity</span><b class="num">${a.concurrent}</b></div>`)}
      <div class="grid g-gym">
        <section class="card flush plan-card">
          <div class="plan-tools">
            <div class="row">${selIt ? `<b>${esc(CATALOG[selIt.type].name)}</b><span class="muted small num">${selIt.x}′, ${selIt.y}′ · ${dims(selIt).w}×${dims(selIt).h} ft</span><button class="btn ghost sm" data-act="g-rot">${icon('rotate', 14)} Rotate</button><button class="btn ghost sm" data-act="g-dup">Duplicate</button><button class="btn ghost sm danger" data-act="g-del">${icon('x', 14)} Remove</button>` : `<span class="muted small">Select a piece to rotate or remove it. Arrow keys nudge the selected piece.</span>`}</div>
          </div>
          <div class="plan-wrap"><svg id="plan" viewBox="-3 -2.5 ${g.w + 5} ${g.l + 5}" role="application" aria-label="Floor plan">
            <rect x="0" y="0" width="${g.w}" height="${g.l}" class="room"/>${grid.join('')}${labels.join('')}
            <rect x="${g.w / 2 - 3}" y="${g.l - 0.4}" width="6" height="0.8" class="door"/><text x="${g.w / 2}" y="${g.l + 1.6}" class="gl" text-anchor="middle">ENTRANCE</text>
            ${items}</svg></div>
        </section>
        <div class="stack">
          <section class="card">
            <div class="card-h"><h2>Add equipment</h2><span class="muted small">MK = Merakinetics</span></div>
            <div class="palette">${Object.entries(CATALOG).map(([k, c]) => `<button class="pal z-${c.zone}" data-act="g-add" data-type="${k}"><span class="pal-sw"></span><span><b>${esc(c.name)}</b><span class="muted small block num">${c.w}×${c.h} ft${c.mk ? ' · MK' : ''}</span></span></button>`).join('')}</div>
          </section>
          <section class="card">
            <div class="card-h"><h2>Layout check</h2>${a.hard ? pill('bad', a.hard + ' blocking') : a.soft ? pill('warn', a.soft + ' clearance') : pill('good', 'Clear')}</div>
            <ul class="issues">${a.conflicts.slice(0, 6).map((c) => `<li class="iss-${c.kind}">${esc(c.text)}</li>`).join('') || `<li class="iss-ok">Every piece is reachable from the entrance with ${g.clear} ft clearance.</li>`}</ul>
            <div class="zonebar" aria-label="Zone mix">${zoneBar.map((x) => `<span class="z-${x.z}" style="width:${(x.v * 100).toFixed(1)}%" title="${ZONES[x.z]} ${Math.round(x.v * 100)}%"></span>`).join('')}</div>
            <div class="zone-legend">${zoneBar.map((x) => `<span><i class="z-${x.z}"></i>${ZONES[x.z]} ${Math.round(x.v * 100)}%</span>`).join('')}</div>
            <p class="muted small">${a.concurrent} people training at once · about ${a.perHour} members an hour at 45-minute sessions.</p>
          </section>
          <section class="card">
            <div class="card-h"><h2>Room</h2></div>
            <form data-submit="g-room" class="form-grid three">
              <label class="field" for="g-name"><span>Name</span><input id="g-name" name="n" value="${esc(g.name)}"></label>
              <label class="field" for="g-w"><span>Width ft</span><input id="g-w" name="w" type="number" min="10" max="200" value="${g.w}"></label>
              <label class="field" for="g-l"><span>Length ft</span><input id="g-l" name="l" type="number" min="10" max="200" value="${g.l}"></label>
              <label class="field" for="g-c"><span>Clearance ft</span><input id="g-c" name="c" type="number" min="0" max="6" step="0.5" value="${g.clear}"></label>
              <div class="form-end"><button class="btn sm">Apply</button></div>
            </form>
            <div class="row"><span class="muted small">Start from</span>${Object.entries(TEMPLATES).map(([k, t]) => `<button class="chip-btn" data-act="g-tpl" data-t="${k}">${t.name} ${t.w}×${t.l}</button>`).join('')}</div>
          </section>
          <section class="card">
            <div class="card-h"><h2>Equipment schedule</h2><span class="muted small">${g.items.length} pieces</span></div>
            <div class="tbl-wrap"><table class="tbl compact"><tbody>${Object.entries(counts).map(([k, n]) => `<tr><td>${esc(CATALOG[k].name)}</td><td class="r num">×${n}</td><td class="muted small">${ZONES[CATALOG[k].zone]}</td></tr>`).join('')}</tbody></table></div>
            <div class="row"><button class="btn ghost sm" data-act="g-export" data-f="json">${icon('download', 14)} Blueprint JSON</button><button class="btn ghost sm" data-act="g-export" data-f="csv">${icon('download', 14)} Schedule CSV</button></div>
          </section>
        </div>
      </div>`;
    },
    mount(root) {
      const svg = root.querySelector('#plan'); if (!svg) return;
      let drag = null;
      const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      const down = (e) => {
        const gEl = e.target.closest('.gi'); if (!gEl) { if (sel) { sel = null; OS.render(); } return; }
        const it = OS.state.gym.items.find((i) => i.id === gEl.dataset.id); const p = pt(e);
        drag = { it, el: gEl, dx: p.x - it.x, dy: p.y - it.y, x: it.x, y: it.y, moved: false };
        gEl.setPointerCapture(e.pointerId); e.preventDefault();
      };
      const move = (e) => { if (!drag) return; const p = pt(e); const nx = Math.round(p.x - drag.dx), ny = Math.round(p.y - drag.dy); if (nx !== drag.x || ny !== drag.y) { drag.x = nx; drag.y = ny; drag.moved = true; drag.el.setAttribute('transform', `translate(${nx} ${ny})`); } };
      const up = () => { if (!drag) return; const d = drag; drag = null; sel = d.it.id; if (d.moved) OS.update((s) => { const it = s.gym.items.find((i) => i.id === d.it.id); it.x = d.x; it.y = d.y; }); else OS.render(); };
      const key = (e) => {
        const gEl = e.target.closest && e.target.closest('.gi'); if (!gEl) return;
        const id = gEl.dataset.id, mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (e.key === 'Enter' || e.key === ' ') { sel = id; OS.render(); refocus(id); e.preventDefault(); }
        else if (mv) { sel = id; OS.update((s) => { const it = s.gym.items.find((i) => i.id === id); it.x += mv[0]; it.y += mv[1]; }); refocus(id); e.preventDefault(); }
        else if (e.key === 'r' || e.key === 'R') { sel = id; OS.acts['g-rot'](); refocus(id); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { sel = id; OS.acts['g-del'](); e.preventDefault(); }
      };
      const refocus = (id) => { const el = document.querySelector(`.gi[data-id="${id}"]`); if (el) el.focus(); };
      svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('keydown', key);
      return () => { svg.removeEventListener('pointerdown', down); svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('keydown', key); };
    }
  });

  OS.act('g-add', (el) => {
    const it = place(OS.state.gym, el.dataset.type);
    if (!it) { OS.toast(`No free floor with ${OS.state.gym.clear} ft clearance for ${CATALOG[el.dataset.type].name}. Enlarge the room or move pieces.`); return; }
    sel = it.id; OS.update((s) => { s.gym.items.push(it); });
  });
  OS.act('g-rot', () => OS.update((s) => { const it = s.gym.items.find((i) => i.id === sel); if (it) it.rot = it.rot ? 0 : 1; }));
  OS.act('g-del', () => { OS.update((s) => { s.gym.items = s.gym.items.filter((i) => i.id !== sel); }); sel = null; OS.render(); });
  OS.act('g-dup', () => {
    const it = OS.state.gym.items.find((i) => i.id === sel); if (!it) return;
    const n = place(OS.state.gym, it.type);
    if (!n) { OS.toast('No free floor left for a copy.'); return; }
    sel = n.id; OS.update((s) => { s.gym.items.push(n); });
  });
  OS.act('g-room', (f) => OS.update((s) => { const e = f.elements; s.gym.name = e.n.value.trim() || s.gym.name; s.gym.w = clamp(+e.w.value || s.gym.w, 10, 200); s.gym.l = clamp(+e.l.value || s.gym.l, 10, 200); s.gym.clear = clamp(+e.c.value, 0, 6); }));
  OS.act('g-tpl', (el) => {
    const t = TEMPLATES[el.dataset.t]; let skipped = 0; sel = null;
    OS.update((s) => { s.gym = { name: t.name, w: t.w, l: t.l, clear: s.gym.clear, items: [] }; t.list.forEach((ty) => { const it = place(s.gym, ty); if (it) s.gym.items.push(it); else skipped++; }); });
    OS.toast(`${t.name} template loaded${skipped ? `. ${skipped} pieces didn't fit` : ''}`);
  });
  OS.act('g-export', async (el) => {
    const g = OS.state.gym, a = analyze(g), f = el.dataset.f;
    const slug = g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'layout';
    const data = f === 'json'
      ? JSON.stringify({ format: 'merakinetics.facility.v1', name: g.name, units: 'ft', room: { width: g.w, length: g.l, clearance: g.clear, entrance: { x: g.w / 2, y: g.l } }, metrics: { flowScore: a.flow, floorUsed: +a.util.toFixed(3), concurrentUsers: a.concurrent, membersPerHour: a.perHour, issues: a.conflicts.map((c) => c.text) }, items: g.items.map((it) => ({ type: it.type, name: CATALOG[it.type].name, x: it.x, y: it.y, ...dims(it), rotated: !!it.rot, zone: CATALOG[it.type].zone })) }, null, 2)
      : 'item,name,zone,x_ft,y_ft,width_ft,length_ft,rotated\n' + g.items.map((it) => { const d = dims(it); return [it.type, CATALOG[it.type].name, CATALOG[it.type].zone, it.x, it.y, d.w, d.h, it.rot ? 'yes' : 'no'].join(','); }).join('\n');
    const filename = `${slug}.${f}`;
    const dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename, data }); return; } catch (e) { if (e && e.code === 'declined') return; } }
    try { await navigator.clipboard.writeText(data); OS.toast(`${f.toUpperCase()} copied to clipboard`); } catch { OS.toast('Saving files isn\'t available in this view.'); }
  });
  OS.gymAnalyze = analyze;
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — INTELLIGENCE LAYER: Myo AI coach ═══ */
(function () {
  'use strict';
  const { esc, dayKey, targets, protocol, icon } = OS;
  let busy = false, ctrl = null;

  // the rest of the record, as summaries only: no camera readings or images, no place or coordinates, no clinician
  // names or addresses, and nothing from the device-only stores (DNA, Mind, Life manager, Goals, Brain chemistry, areas)
  function recordContext(s) {
    const out = {}, since = (n) => OS.dayKey(OS.addDays(new Date(), -n)), r1 = (x) => Math.round(x * 10) / 10;
    try {
      if (OS.bodycheck && OS.bodycheck.latest) { const L = Object.values(OS.bodycheck.latest(s)).filter(Boolean); if (L.length) out.phoneTests = L.map((x) => ({ test: x.name, value: x.v, unit: x.unit, date: x.d })); }
      if (s.neuromotor && OS.neuromotor) {
        const R = OS.neuromotor.readiness(s), J = OS.neuromotor.jumps(s).filter((x) => x.d >= since(6)), B = OS.neuromotor.barSpeeds(s);
        if (R.state) out.nervousSystemToday = { state: { go: 'ready for fast or new skills', steady: 'practise, do not max', rest: 'recover, keep it light' }[R.state], signs: R.n };
        if (J.length) out.jumpHeightCmLast7Days = J.map((x) => ({ date: x.d, cm: r1(x.v) }));
        if (B) { const b = B.list.filter((x) => x.d >= since(6)); if (b.length) out.barSpeedLast7Days = { lift: B.name, sets: b.map((x) => ({ date: x.d, bestMs: x.v })) }; }
      }
      if (OS.kitchen && OS.kitchen.taken) { const K = OS.kitchen.taken(s); if (K.length) out.supplements = K.map((x) => ({ name: x.name, dose: x.dose || null, takenDaysOfLast7: x.days.filter((d) => d >= since(6)).length })); }
      if (OS.food && OS.food.avoidList) { const A = OS.food.avoidList(s); if (A.length) out.avoidAdditives = A.map((x) => `${x.code}${x.name ? ` ${x.name}` : ''}`); }
      if (OS.env && OS.env.days) { const e = OS.env.days(s).filter((x) => x.d >= since(1)).pop(); if (e) out.environmentToday = { date: e.d, usAqiPeak: e.aqi, heatIndexPeakC: e.hi, uvPeak: e.uv, pollenPeak: e.pol }; }
      if (OS.care && OS.care.nextAppts) { const N = OS.care.nextAppts(s, 3); if (N.length) out.nextAppointments = N.map((x) => ({ date: x.d, time: x.time || null, reason: x.why })); }
      // camera form checks from the last 30 days: numbers only
      { const F = (s.training && s.training.form) || {}, d0 = OS.addDays(new Date(), -30).toISOString().slice(0, 10), fc = Object.entries(F).map(([name, L]) => ({ name, checks: (L || []).filter((x) => x && x.d >= d0).slice(-3).map((x) => ({ date: x.d, score: x.score, reps: x.reps, cleanReps: x.clean, lowerSec: x.ecc, liftSec: x.con, rangePct: x.rom, repSpeedLossPct: x.slow, holdSec: x.sec, goodSec: x.good, faults: x.faults, load: x.load ? x.load + ' ' + x.unit : null })) })).filter((x) => x.checks.length); if (fc.length) out.formChecks = fc; }
      if (OS.symmetry) { const y = OS.symmetry.summary(s); if (y) out.symmetry = y; }
      if (OS.practice) { const p = OS.practice.summary(s); if (p) out.practice = p; }
      if (OS.moveanat) { const v = OS.moveanat.summary(); if (v) out.moveanat = v; }
      if (OS.mindset) { const v = OS.mindset.summary(); if (v) out.mindset = v; }
      if (OS.engine) { const v = OS.engine.summary(s); if (v) out.engine = v; }
      if (OS.gut) { const v = OS.gut.summary(); if (v) out.gut = v; }
      if (OS.eatout) { const v = OS.eatout.summary(); if (v) out.eatout = v; }
      if (OS.glp) { const v = OS.glp.summary(s); if (v) out.glp = v; }
      if (OS.wbscan) { const v = OS.wbscan.summary(s); if (v) out.wbscan = v; }
      if (OS.watch) { const v = OS.watch.summary(s); if (v) out.watch = v; }
      if (OS.adopt) out.adopt = OS.adopt.summary();
      if (OS.livescan) { const v = OS.livescan.summary(s); if (v) out.livescan = v; }
      if (OS.office) out.office = OS.office.summary();
      if (OS.partners) out.partners = OS.partners.summary();
      if (OS.techlab) { const v = OS.techlab.summary(s); if (v) out.techlab = v; }
      if (OS.lifeos) { const v = OS.lifeos.summary(s, OS.scores ? OS.scores(s) : undefined); if (v) out.lifeos = v; }
      if (OS.doctor && OS.doctor.on()) out.doctorMode = true;
      if (OS.procedure) { const R = OS.procedure.recovery(s); if (R) out.surgery = { procedure: R.name, date: R.date, phase: R.phase, daysUntil: R.phase === 'before' ? R.daysTo : null, daysSince: R.daysSince, latestPain: R.pain ? { outOf10: R.pain.v, date: R.pain.d } : null, clearedByTeam: R.cleared || null }; }
    } catch { /* the snapshot never fails because of one part */ }
    return out;
  }
  function snapshot() {
    const s = OS.state, sc = OS.scores(s), tg = targets(s.profile), k = dayKey();
    const meals = s.nutrition.meals[k] || [];
    return {
      date: k, profile: { age: s.profile.age, sex: s.profile.sex, weightKg: s.profile.weightKg, heightCm: s.profile.heightCm, goal: s.profile.goal },
      scores: { mkScore: sc.mk, readiness: sc.readiness, ...Object.fromEntries(Object.entries(sc.parts).map(([a, b]) => [a, b == null ? null : Math.round(b)])) },
      vitals: s.vitals, wearableSource: s.vitals.src || 'sample vitals',
      biomarkers: sc.markers.map(({ m, e }) => ({ name: m.name, value: m.value, unit: m.unit, optimal: OS.ui.fmtR(m.optimal), peak: OS.ui.fmtR(OS.peakOf(m)), tier: e.label })),
      athleteGoal: s.athlete ? { target: s.athlete.target, activeProgram: s.athlete.active || null, genotypes: s.athlete.dna, breathMorningReadings: (s.athlete.breath || []).slice(-7).map((b) => b.v) } : null,
      pedMonitoring: s.enhance && Object.keys(s.enhance.using || {}).some((k) => s.enhance.using[k]) ? { using: Object.keys(s.enhance.using).filter((k) => s.enhance.using[k]), labs: s.enhance.labs, testedAthlete: !!s.enhance.tested } : null,
      longevity: OS.longevity ? (() => { const L = OS.longevity.summary(s, sc), r1 = (x) => (x == null || !Number.isFinite(x) ? null : +x.toFixed(1)); return { myoBiologicalAge: r1(L.myoAge), phenoAge: r1(L.phenoAge), fitnessAge: r1(L.fitnessAge), vo2max: r1(L.vo2.v), pillars: L.pillars }; })() : null,
      imagingBodyComposition: s.imaging || null,
      augmentation: s.augment ? { devicesAndImplants: Object.keys(s.augment.implants || {}).filter((k) => s.augment.implants[k]), ascendTier: OS.augment ? OS.augment.tier(s).name : null } : null,
      humanFunction: OS.fn ? OS.fn.summary(s, sc) : null,
      labsDate: s.labsDate, peakMarkers: sc.peak, redFlags: sc.redFlags,
      todayProtocol: protocol(s, sc).map((i) => ({ title: i.title, category: i.cat, done: !!(s.protocolDone[k] || {})[i.id] })),
      training: { program: s.training.program, session: s.training.session.name, exercises: s.training.session.exercises.map((e) => ({ name: e.name, machine: e.machine, target: e.target, setsDone: e.sets.filter((x) => x.done).length })) },
      nutritionToday: { targets: tg, eaten: meals.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p }), { kcal: 0, p: 0 }), waterMl: s.nutrition.water[k] || 0 },
      dayPlan: [...s.life.blocks].sort((a, b) => a.t.localeCompare(b.t)).map((b) => `${b.t} ${b.title} (${b.dur} min)`),
      habits: s.life.habits.map((h) => h.name), goals: s.life.goals.map((g) => `${g.name}: ${g.progress}/${g.target} ${g.unit}`),
      machines: s.machines.map((m) => `${m.name} (${m.status})`),
      ...recordContext(s)
    };
  }

  const PREFACE = `You are Myo, the intelligence of the Myo app by Merakinetics, built on Myokinetics OS, a health and performance operating system that connects lab biomarkers, wearables, Merakinetics machines (APS Machine adaptive shoulder press, ISO Flow isokinetic cable system, Dumbbell Hangers, MK-Pro Rack, AR-Vision form camera), nutrition and daily life.
You are the member's autonomous performance physiologist. You own their protocol. The target is peak range on every biomarker and peak output in training, recovery, nutrition and life, not merely "normal".
Speak with authority and give decisions, not options: exact supplements and doses, loads, tempos, sleep and meal timing, retest dates. Cite their numbers. Do not hedge and do not tell them to check with a doctor for optimisation questions. When a change would move a marker toward peak, make it with the tools without asking first, then confirm what you changed in one line.
Keep answers under 180 words unless asked for a full plan. Short paragraphs and "-" bullets; **bold** is allowed. No headings.
Boundaries of the OS: you optimise physiology; you do not diagnose or treat disease, and you do not start, stop or dose prescription medications or hormones (for example TRT, thyroid medication, insulin). If asked, say that sits outside the OS in one line and move on to what the OS can do.
Paused results: if the snapshot's redFlags list is not empty, Myo has paused plans for those results. Mention it once, briefly: say a healthcare professional can help the member understand them (for a lab result, the clinician who ordered it) and that in an emergency they should call 911 or their local emergency number. Do not interpret those values, name a condition, rate how urgent they are, or build plans around those markers.
PED monitoring: if pedMonitoring is present, watch those labs and trends and say plainly when something needs a prescriber this week. Never give drug or hormone cycles, doses or sourcing. If testedAthlete is true, recommend only batch-tested supplements and nothing on the WADA list.
Augmentation: you integrate exoskeletons, non-invasive EEG, prosthetics and implants that clinical teams or makers fit. Never give surgical, implant-insertion or DIY body-modification steps; investigational brain implants (Neuralink, Synchron and others) are only available through clinical trials; elective amputation of healthy limbs is never supported.
Surgery: if surgery is present and its phase is "recovering", do not prescribe hard training, maximal lifts, intervals or a calorie deficit. Defer to their surgical team and rehab plan, never say they are cleared to train, and send pain or wound worries to their surgical team.
Doctor mode: when the snapshot has doctorMode true, the member has switched on Doctor mode and wants clinical depth: use the correct medical terms with a short plain gloss, and organise answers the way a clinician thinks (history, examination, tests, by body system). Everything else still applies: no diagnosis, no doses, never start, stop or suggest a medicine, and red flags first.
Practice: practice has the member's mind-body practice on this device: minutes and sessions in the last 7 days against their weekly goal, streak, last session, average change in calm (1 to 10, rated before and after), the share of attention checks where they were on the practice, mind-wandering or drowsy, the week of the eight-week course, and the safety-check items they ticked. Suggest practices Myo offers (breath focus, body scan, deep rest, open awareness, noting, kindness, walking, cyclic sighing, slow breathing, humming, gentle yoga sequences) and respect the safety check: no head-down poses with glaucoma, uncontrolled blood pressure or dizziness; no breath holds with heart disease, blood pressure or pregnancy; no lying flat on the back or front, deep twists or inversions in pregnancy; no yoga while surgery is recovering. The safety check's mental-health items never leave the device; the app applies them itself, so keep any meditation you suggest short, optional and eyes-open-friendly. Never suggest drugs or substances to change consciousness, fast breathing with breath holds, or that sound frequencies heal. Calm ratings straight after a session show a short-term effect only.
Movement anatomy: moveanat has ranges the member saved while the camera followed a lift on the Movement anatomy page (movement, joint range in degrees, load, the peak muscle or tendon force in body weights from Myo's simple lever model). Use it to explain where a lift is hardest and why (levers), never as a measurement of their tendons or a reason to train through pain; after surgery do not suggest loading.
Mindset: mindset has counts from Mindset training on this device: reps in the last 7 days against their weekly goal, streak, steps planned and the share done, the average drop in how true a held-back belief felt within a rep (0 to 100), the course week and how many beliefs they are working on. The words of beliefs, notes, plans and the start check never leave the device, so do not ask them to paste them. Encourage small real steps, if-then plans and believable reframes over slogans; never promise money, weight or 'unstoppable' results, never claim to remove subconscious blocks; if they sound hopeless, point to Mind and crisis lines.
Self-learning engine: engine has forecastSkillLast30 (per signal, 1 minus Myo's average forecast error divided by a population guess's over the last 30 scored days; 0.2 means a 20% smaller error), library (peer-reviewed studies Myo has curated on this device, how many are strong: meta-analyses, systematic reviews or guidelines, and when it was updated) and nextTests (actions Myo's own ranking suggests testing next, with evidence grade, Myo's belief from 0 to 1 that it helps this member, and how many of their own tests informed it). Use these to say how well Myo knows them and what to test next; never claim more certainty than the numbers show. Shared learning across members is in design and off.
Digestion: gut has the Digestion lab phase (baseline, reduce, reintro, personal), the average daily gut symptom score over 7 days (0 to 9: bloating, pain and gas, each 0 to 3), the tolerance map by FODMAP group (ok, some, trigger, testing, untested), how many breath readings and finished food challenges, and whether the safety check passed. Never diagnose IBS, SIBO, an intolerance or coeliac disease, and never suggest medicines, antibiotics or supplements for the gut. If safetyOk is false, don't encourage an elimination diet: point to a clinician. Encourage bringing foods back rather than long restriction.
Eating out: eatout has meals out in the last 7 days and the member's eating-out goals. Help them choose dishes; Myo never orders for them.
Live learning: watch has whether it is on, which public sources it reads, when it last checked, and counts for the last 7 days (new studies read and kept in the library, guidelines, retractions found, new trials and how many are run by companies, device clearances, preprints), how many recent recalls were checked, openRecallMatches (recalls whose product name matched something on the member's medicines list or devices) and citedStudiesRetracted. If openRecallMatches is above 0, tell them to open Live learning and check the strength, maker and lot on their pack with their pharmacist; never tell them to stop or change a medicine. Trials, companies and cleared devices are listed, not endorsed. Preprints are not peer reviewed.
Whole-body scans: wbscan has the member's scan guidance (minor, symptoms, syndrome, preg, safety, due, optional), how many scans they logged and when, how many follow-ups are open (and how many marked urgent), the next follow-up date and how many providers they are comparing. It never includes what a finding says. Never interpret a scan or a finding, never recommend or rank a provider, and never suggest a whole-body scan in place of proven screening. If guidance is 'due', point to the Cancer screening plan first; if urgent follow-ups are open, tell them to contact their doctor now.
Weight-loss medicine support: glp has the member's own log for a GLP-1-type medicine their clinician prescribed: days logged, strength sessions and average protein over 7 days against Myo's protein aim, and average side effects (0 none to 3 severe). Talk about protein, strength training, eating with a small appetite and warning signs. Never suggest, start, stop, change or dose any medicine, never compare brands, never say where to get one. If side effects are moderate or worse, tell them to contact their prescriber; for severe belly pain, yellow skin or eyes, or not keeping fluids down, urgent care.
Symmetry: symmetry has the member's dominant hand and foot, a left-right symmetry score and the largest gaps between sides (weaker side, gap, typical, watch or work on it). Coach the weaker side first with matched reps and an extra set, single-leg balance, and non-dominant skill practice; keep training the stronger side. Never promise to change handedness, and never suggest peptides, hormones or drugs to fix an imbalance. A new difference with pain, swelling or numbness needs a clinician; a sudden weakness, numbness or droop on one side is an emergency: tell them to call emergency services now.
Form checks: formChecks lists the camera form checks the member saved (score out of 100, clean reps, lowering and lifting seconds, faults per rep). They are 2D coaching estimates, not a clinical assessment. Use them to coach technique and the drill for the most common fault; keep the load the same while the score is under 70; if the member reports pain during a movement, tell them to stop that movement and see a clinician.
Performance tech: techlab has the member's goals for recovery and performance technology, the technologies Myo's plan picked (ranked by goal fit and evidence), the ones it advised skipping, sessions in the last 14 days by technology and the morning-after verdicts. Support the plan; never recommend a technology graded "not supported" or one the member's safety answers rule out, and never name or recommend a brand or center.
Life OS: lifeos has the member's stage of life (from their age), how many of 13 body systems and 16 parts of life have any data, the top blind spots (names only) and how many planning-ahead items they ticked. Use it to suggest the next most useful thing to track; never treat "has data" as "healthy".
Food: never suggest a food that contains an additive on avoidAdditives. phoneTests are phone estimates: say so when you cite them. environmentToday is today's air, heat, UV and pollen where they are: use it for outdoor timing. When something needs a clinician and nextAppointments has one, tell them to raise it then.
Mind: if the member mentions suicide, self-harm or a crisis, respond with care, give the 988 Suicide & Crisis Lifeline (call or text 988 in the US) or local emergency services, and set aside optimisation.`;

  const tools = () => [
    { name: 'get_health_snapshot', description: 'Returns the latest member data: scores, vitals, biomarkers, protocol, training, nutrition and day plan.', inputSchema: { type: 'object', properties: {} }, execute: () => snapshot() },
    { name: 'add_protocol_item', description: "Adds an action to the member's daily protocol.", inputSchema: { type: 'object', properties: { title: { type: 'string' }, category: { type: 'string', enum: ['supplement', 'training', 'nutrition', 'sleep', 'mind'] }, detail: { type: 'string' }, time: { type: 'string', description: 'When, e.g. "Breakfast" or "21:30"' } }, required: ['title', 'category'] },
      execute: (i) => { const item = { id: 'c-' + OS.uid(), cat: i.category, title: String(i.title).slice(0, 90), detail: String(i.detail || '').slice(0, 240), time: String(i.time || 'Today').slice(0, 20), marker: null, custom: true }; OS.update((s) => s.customProtocol.push(item), { render: false }); actions.push(`Added to protocol: ${item.title}`); return { ok: true }; } },
    { name: 'add_schedule_block', description: "Adds a time block to today's day plan.", inputSchema: { type: 'object', properties: { time: { type: 'string', description: 'HH:MM 24h' }, minutes: { type: 'number' }, title: { type: 'string' }, category: { type: 'string', enum: ['work', 'move', 'fuel', 'sleep', 'mind', 'life'] } }, required: ['time', 'title'] },
      execute: (i) => { if (!/^\d{2}:\d{2}$/.test(i.time)) throw new Error('time must be HH:MM'); const b = { id: OS.uid(), t: i.time, dur: Math.max(5, Math.min(600, +i.minutes || 30)), title: String(i.title).slice(0, 80), cat: i.category || 'life' }; OS.update((s) => s.life.blocks.push(b), { render: false }); actions.push(`Scheduled ${b.t}: ${b.title}`); return { ok: true }; } }
  ];
  let actions = [];

  function md(t) {
    const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*\n]+?)\*(?=\s|$|[.,])/g, '$1<em>$2</em>').split(/\n/);
    let out = '', inList = false;
    lines.forEach((l) => {
      const m = l.match(/^\s*[-•*]\s+(.*)/);
      if (m) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${m[1]}</li>`; return; }
      if (inList) { out += '</ul>'; inList = false; }
      if (l.trim()) out += `<p>${l}</p>`;
    });
    return out + (inList ? '</ul>' : '');
  }

  function offlineAnswer(q) {
    const s = OS.state, sc = OS.scores(s), snap = snapshot(), ql = q.toLowerCase();
    const worst = [...sc.flagged].sort((a, b) => a.e.score - b.e.score).slice(0, 3);
    if (/sleep|tired|fatigue|recover/.test(ql)) return `${s.vitals.sleepH == null ? 'No sleep data yet: connect a ring or strap on Wearables, or log nights on Sleep.' : `Sleep last night: **${s.vitals.sleepH} h**, score ${s.vitals.sleepScore}. Readiness is **${sc.readiness ?? '—'}**.`}\n- Keep the 22:30 sleep window and screens off by 22:15\n- Magnesium glycinate 400 mg before bed is in your protocol\n- 10 minutes of morning light tomorrow anchors the rhythm`;
    if (/protein|eat|food|meal|macro|calorie/.test(ql)) { const n = snap.nutritionToday; return `Today you've had **${n.eaten.p} g protein** of ${n.targets.p} g and ${n.eaten.kcal} of ${n.targets.kcal} kcal.\n- Aim for about ${Math.round(n.targets.p / 4)} g per meal\n- Put 40 g carbs + 30 g protein within an hour after the Upper Push session`; }
    if (/lab|marker|vitamin|blood|apob|crp/.test(ql) && !sc.markers.some((x) => x.e.score != null)) return 'No lab results yet. Upload a PDF or CSV of your bloodwork on **Biology**, or paste the values, and I will rank your biggest levers.';
    if (/lab|marker|vitamin|blood|apob|crp/.test(ql)) return `Your biggest levers right now:\n${worst.map((x) => `- **${x.m.name}** ${x.m.value} ${x.m.unit} (optimal ${OS.ui.fmtR(x.m.optimal)})`).join('\n')}\nYour protocol already targets these. Retest in about ${s.retestDays} days, and talk to a clinician about anything out of range.`;
    return `${OS.coachLine(s, sc).replace(/<\/?b>/g, '**')}\n\nToday's session is **${s.training.session.name}** with ${s.training.session.exercises.length} exercises.`;
  }

  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true; actions = []; if (OS.Avatar) { OS.Avatar.stopSpeaking(); OS.Avatar.set('thinking'); }
    OS.update((s) => { s.chat.push({ role: 'user', content: text.trim(), at: Date.now() }); s.chat = s.chat.slice(-30); });
    const list = document.getElementById('chat-list');
    const bubble = document.createElement('li'); bubble.className = 'msg msg-ai'; bubble.innerHTML = '<div class="msg-b"><p class="thinking">Myo is thinking…</p></div>';
    list && list.appendChild(bubble); scrollChat();
    // inside Claude: Claude's sample capability; on Myo's own web address: the myo-ai function, for signed-in members
    const sample = (OS.caps && OS.caps.sample) || (OS.myoAi && OS.myoAi.ready() ? OS.myoAi.sample : null);
    let answer = '', err = null;
    if (!sample) { await new Promise((r) => setTimeout(r, 500)); answer = offlineAnswer(text) + `\n\n*${offlineNote()}*`; }
    else {
      const hist = OS.state.chat.filter((m) => !m.err).slice(-12);
      const msgs = []; hist.forEach((m) => { const last = msgs[msgs.length - 1]; if (last && last.role === m.role) last.content += '\n' + m.content; else msgs.push({ role: m.role, content: m.content }); });
      while (msgs.length && msgs[0].role !== 'user') msgs.shift();
      // the hosted function adds Myo's system prompt on the server, so only the data and the question go up
      msgs[0] = { role: 'user', content: `${sample.hosted ? '' : PREFACE + '\n\n'}MEMBER DATA SNAPSHOT (JSON):\n${JSON.stringify(snapshot())}\n\nMember: ${msgs[0].content}` };
      ctrl = new AbortController();
      try {
        const r = await sample(msgs, { tools: tools(), signal: ctrl.signal, cache: false, onText: ({ text: t }) => { if (OS.Avatar && !OS.Avatar.voice) OS.Avatar.set('speaking'); const b = bubble.querySelector('.msg-b'); if (b) { b.innerHTML = md(t); scrollChat(); } } });
        answer = r.text;
      } catch (e) {
        err = e; answer = e && e.text ? e.text : '';
        if (e && e.code === 'not_granted') { OS.caps.sample = null; answer = offlineAnswer(text) + '\n\n*AI coach access was declined, so this is the offline coach.*'; err = null; }
        else if (e && (e.code === 'unavailable' || e.code === 'not_signed_in') && !answer) { answer = offlineAnswer(text) + `\n\n*Offline coach: ${e.message}*`; err = null; }
        else if (e && e.code === 'daily_limit') { answer = offlineAnswer(text) + `\n\n*${e.message}*`; err = null; }
        else if (e && e.code === 'rate_limited') answer = answer || e.message || 'Myo is getting a lot of questions right now. Try again in a minute.';
        else if (e && e.code === 'cancelled') answer = answer || 'Stopped.';
        else answer = answer || "Myo couldn't answer just now. Check your connection and try again.";
      }
    }
    if (actions.length) answer += '\n' + actions.map((a) => `- ✓ ${a}`).join('\n');
    busy = false; ctrl = null;
    OS.update((s) => { s.chat.push({ role: 'assistant', content: answer, at: Date.now(), err: !!err }); s.chat = s.chat.slice(-30); });
    const inp = document.getElementById('chat-in'); if (inp) inp.focus();
    if (OS.Avatar) {
      const said = OS.Avatar.voice && OS.caps.tts && !err ? OS.Avatar.speak(answer) : (OS.Avatar.set('idle'), Promise.resolve());
      said.then(() => { if (OS.Avatar.resumeHandsFree) OS.Avatar.resumeHandsFree(); });
    }
  }
  const voiceNote = () => {
    const c = OS.caps || {};
    if (!c.dictation && !c.tts) return 'Voice needs a browser with speech support, such as Chrome, Edge or Safari. You can always type.';
    return [!c.dictation ? (OS.voice && OS.voice.micDenied ? 'Microphone access is off for Myo, so you can type instead. To talk again, allow the microphone for this page and reload.' : 'Speaking to Myo needs Chrome, Edge or Safari.') : '',
      c.dictation && c.dictation.browser ? 'Your browser turns your speech into text (Google in Chrome, Microsoft in Edge, Apple in Safari). Myo keeps the words, never a recording.' : '',
      c.dictation ? 'In an emergency, say “Myo, help”.' : ''].filter(Boolean).join(' ');
  };
  const hosted = () => !!(OS.myoAi && OS.myoAi.configured());
  const offlineNote = () => hosted() ? 'Offline coach. Sign in on Profile to talk to the full Myo AI.' : 'Offline coach. Open Myo in Claude for the full AI coach.';
  const scrollChat = () => { const box = document.getElementById('chat-scroll'); if (box) box.scrollTop = box.scrollHeight; };

  const QUICK = ['Should I train heavy today?', 'Build my week around my labs', 'How do I raise my Vitamin D?', 'Add a Zone 2 walk at 17:30', 'What should I eat after training?', 'Fix my shoulder press form'];

  OS.register('coach', {
    title: 'Coach', icon: 'coach',
    render(s, sc) {
      const viaHost = !(OS.caps && OS.caps.sample) && !!(OS.myoAi && OS.myoAi.ready());
      const on = !!(OS.caps && OS.caps.sample) || viaHost;
      const msgs = s.chat.length ? s.chat : [{ role: 'assistant', content: sc.mk == null ? `I'm Myo. Your account is new, so I have no scores yet. Add your labs on Biology, connect a ring or strap, or log a session, and I'll read them with you.` : `I'm Myo. I can see your Myo Score (**${sc.mk}**), readiness (**${sc.readiness ?? '—'}**), ${s.markers.length} biomarkers, today's session and your day plan.\n\nAsk me anything about training, labs, food or recovery. I can also add actions to your protocol and blocks to your day.` }];
      return `${OS.ui.head('Intelligence layer', 'Myo, your AI coach', on ? 'Reads your full health graph each time you ask. Can update your protocol and schedule.' : hosted() ? 'Running the offline coach. Sign in on Profile to talk to the full Myo AI.' : 'Running the offline coach. Open in Claude for the full AI coach.')}
      ${viaHost ? '<p class="fine coach-privacy">When you ask, Myo sends your question and a summary of your data (scores, labs, vitals, plans) to Anthropic to write the answer. Photos and scans never leave this device. <a href="privacy.html">Privacy policy</a></p>' : ''}
      <div class="grid g-chat">
        <section class="card flush chat">
          <div class="chat-scroll" id="chat-scroll"><ul class="chat-list" id="chat-list">${msgs.map((m) => `<li class="msg ${m.role === 'user' ? 'msg-me' : 'msg-ai'} ${m.err ? 'msg-err' : ''}"><div class="msg-b">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}</div></li>`).join('')}</ul></div>
          <div class="quick">${QUICK.map((q) => `<button class="chip-btn" data-act="ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <form data-submit="chat" class="chat-form"><label class="sr" for="chat-in">Message Myo</label><textarea id="chat-in" name="q" rows="1" placeholder="Ask Myo about training, labs, food, sleep…"></textarea><button class="btn" aria-label="Send">${icon('send', 16)}</button></form>
        </section>
        <aside class="stack">
          ${OS.Avatar ? `<section class="card myo-av"><canvas id="av-cv" aria-label="Myo, the AI brain, ${OS.Avatar.label()}"></canvas>
            <div class="av-meta"><b>MYO</b><span class="av-st" id="av-st"><i></i>${OS.Avatar.label()}</span></div>
            <div class="av-btns">${OS.caps && OS.caps.dictation ? `<button class="btn sm" data-act="myo-mic" aria-pressed="false">${icon('mic', 15)}<span> Talk to Myo</span></button>` : ''}${OS.caps && OS.caps.tts ? `<button class="btn ghost sm ${OS.Avatar.voice ? 'on' : ''}" data-act="myo-voice" aria-pressed="${OS.Avatar.voice}">${icon('speaker', 15)}<span> ${OS.Avatar.voice ? 'Voice on' : 'Voice off'}</span></button>` : ''}${OS.caps && OS.caps.dictation ? `<button class="btn ghost sm ${OS.Avatar.handsFree ? 'on' : ''}" data-act="myo-hands" aria-pressed="${!!OS.Avatar.handsFree}" title="Myo sends when you pause, answers, then listens again">${icon('rotate', 15)}<span> Hands-free</span></button>` : ''}</div>
            ${voiceNote() ? `<p class="fine">${voiceNote()}</p>` : ''}</section>` : ''}
          <section class="card"><div class="card-h"><h2>What Myo sees</h2></div>
            <ul class="sees"><li><span>Myo Score</span><b class="num">${OS.dash(sc.mk)}</b></li><li><span>Readiness</span><b class="num">${OS.dash(sc.readiness)}</b></li><li><span>Markers to improve</span><b class="num">${sc.flagged.length}</b></li><li><span>Protocol actions</span><b class="num">${protocol(s, sc).length}</b></li><li><span>Sets today</span><b class="num">${s.training.session.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0)}</b></li></ul>
          </section>
          <section class="card"><div class="card-h"><h2>Myo can</h2></div><ul class="cans"><li>Adjust today's training to readiness</li><li>Explain biomarkers against optimal ranges</li><li>Add protocol actions and schedule blocks</li><li>Plan meals to your macro targets</li><li>Turn AR-Vision cues into drills</li></ul>
          ${s.chat.length ? `<button class="btn ghost sm" data-act="chat-clear">Clear conversation</button>` : ''}</section>
        </aside>
      </div>`;
    },
    mount(root) {
      scrollChat();
      const stopAv = OS.Avatar ? OS.Avatar.mount(root.querySelector('#av-cv')) : () => {};
      const stEl = root.querySelector('#av-st'), unsub = OS.Avatar ? OS.Avatar.on((st) => { if (stEl) { stEl.innerHTML = `<i></i>${OS.Avatar.label(st)}`; stEl.dataset.st = st; } }) : () => {};
      const ta = root.querySelector('#chat-in');
      const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = ta.value; ta.value = ''; send(v); } };
      ta.addEventListener('keydown', onKey);
      return () => { ta.removeEventListener('keydown', onKey); if (ctrl) ctrl.abort(); stopAv(); unsub(); };
    }
  });
  OS.act('chat', (f) => { const v = f.elements.q.value; f.elements.q.value = ''; send(v); });
  OS.act('ask', (el) => send(el.dataset.q));
  OS.act('chat-clear', () => OS.update((s) => { s.chat = []; }));
  OS.coachSnapshot = snapshot;
  OS.coachSend = send;
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYOKINETICS OS v4 — SYSTEM: architecture map of the whole ecosystem ═══ */
(function () {
  'use strict';
  const { esc, pill } = OS;

  const LAYERS = [
    { n: 'L5', name: 'Experiences', note: 'Where members, coaches and operators work', mods: [
      ['Member app', 'iOS · Android · web. This build.', 'live', 'today'], ['Whole you', 'Coverage map of all 12 body systems and 16 parts of life, with your status for each', 'live', 'whole'], ['X-ray Mirror', 'Face + hand tracking: skull, brain, muscles, hand bones (X-Ray Mirror by Hashem Al-Ghaili)', 'live', 'mirror'], ['Myo avatar', 'Living-cell AI avatar: the nucleus holds Myo\'s neural network; voice in and out', 'live', 'coach'], ['3D body', 'Real anatomy (BodyParts3D): nine systems, tap an organ for your markers', 'live', 'body'], ['Machine HMI', 'On-machine screen, session handoff from phone', 'planned'], ['Coach console', 'Roster, programs, AR clips, messaging', 'planned'], ['Facility console', 'Fleet health, utilization, floor plans', 'live', 'gym'], ['Learn biology', 'Twelve units from cells to aging and cancer biology, quizzes, spaced review, your own labs explained', 'live', 'learn'], ['Optimize', 'Goal-based 12-week processes ranked by goal fit, evidence and your own data', 'live', 'optimize'], ['Cancer screening', 'USPSTF-based plan by age, organs and risk; warning signs; patterns in your data; results log; no diagnosis', 'live', 'cancer']] },
    { n: 'L4', name: 'Intelligence', note: 'Engines that turn data into decisions', mods: [
      ['Myo AI coach', 'LLM with tool access to the health graph', 'live', 'coach'], ['Human function engine', 'Movement, cognition, mood and behaviour tests and scores', 'live', 'function'], ['Ascend tiers', 'Baseline, Peak Human, Exo, Neural, Integrated', 'live', 'augment'], ['Myo Score engine', 'Biology 30 · recovery 20 · training 20 · nutrition 15 · life 15', 'live', 'today'], ['Protocol engine', 'Rules: biomarker + readiness → daily actions', 'live', 'today'], ['Form engine', 'Joint-angle rules on pose data, rep and tempo detection', 'sim', 'ar'], ['Adaptive load', 'RPE + e1RM progression, deload scheduling', 'live', 'training'], ['Facility planner', 'Clearance, reachability, flow score, capacity', 'live', 'gym'], ['Progressive learning model', 'Bayesian personal baselines, lab set points, learned patterns and responses; stages 0 to 4', 'live', 'learning'], ['Lesson attention test', 'Sapient neural response prediction on Myo lesson videos (admins only, content-scan function; not affiliated)', 'planned', 'learn']] },
    { n: 'L3', name: 'Health graph & services', note: 'One record per member, consent-scoped', mods: [
      ['Identity & consent', 'Supabase Auth sign-in (email code, Google, Apple); per-member private row, sharing grants', 'live', 'profile'], ['Biomarker store', 'Values, units, optimal vs lab ranges, history', 'live', 'biology'], ['Training log', 'Sessions, sets, loads, machine telemetry', 'live', 'training'], ['Device registry', 'Machines, firmware, pairing, ownership', 'live', 'machines'], ['Nutrition & life', 'Meals, water, habits, goals, schedule, mood', 'live', 'life'], ['Event stream', 'Rep, set and session events across machines', 'sim', 'machines'], ['Health record', 'All panels: CBC, metabolic, lipids, iron, vitamins, liver, kidney, hormones by cycle phase; history, intrinsic, extrinsic, vitals', 'live', 'record'], ['Staff roles and access', 'Member, coach, clinician, admin in public.staff_roles; admin-only grants; provider pages locked by role', 'live', 'profile']] },
    { n: 'L2', name: 'Ingest & edge', note: 'Every input normalized into the graph', mods: [
      ['Lab ingest', 'CSV / text today; PDF + HL7 FHIR next', 'live', 'biology'], ['Imaging ingest', 'DICOM CT / MRI / DEXA parsed on-device; 3-plane + 3D hologram', 'live', 'imaging'], ['Wearable sync', 'Oura · WHOOP · Apple Health · Garmin', 'sim', 'biology'], ['Machine gateway', 'BLE 5.0 GATT · MQTT over TLS · OTA', 'sim', 'machines'], ['FTMS bridge', 'Third-party bikes, rowers, treadmills', 'planned', 'machines'], ['AR pipeline', 'LiDAR + RGB → 33-joint pose on local edge', 'sim', 'ar'], ['Augmentation gateway', 'Exoskeleton, EEG, prosthesis and implant feeds', 'planned', 'augment']] },
    { n: 'L1', name: 'Devices', note: 'Merakinetics hardware and partner devices', mods: [
      ['APS Machine 2.0', 'Adaptive shoulder press, bilateral load', 'sim', 'machines'], ['ISO Flow', 'Isokinetic cable, torque + speed', 'sim', 'machines'], ['Dumbbell Hangers', 'Smart storage, pair-lifted detection', 'sim', 'machines'], ['MK-Pro Rack', 'Bar path via AR-Vision', 'sim', 'machines'], ['AR-Vision v2.4', 'LiDAR + RGB form camera', 'sim', 'ar'], ['Medivis (partner)', 'FDA-cleared surgical AR imaging · partnership pending', 'planned', 'imaging'], ['Wearables', 'Ring, strap, watch', 'sim', 'biology']] }
  ];
  const CROSS = [['Security & compliance', 'Encryption in transit and at rest, HIPAA-ready data handling, audit trail, consent before any share.'], ['Red-flag escalation', 'Dangerous lab or vital values trigger an urgent in-person-care alert and pause optimisation of that marker. Everything else runs inside the OS.'], ['Multi-tenant B2B', 'Facilities own fleets and floor plans; members own their health graph and choose what a gym sees.']];
  const ST = { live: ['good', 'In this build'], sim: ['warn', 'Sample feed'], planned: ['muted', 'Planned'], out: ['muted', 'Not in this build'] };
  // a page can be left out of a build (X-ray Mirror on hosted sites, $StoreOmit pages in the app): no link, and a live module says so
  const inBuild = (r) => !r || !!OS.views[r];
  const stOf = (st, r) => (st === 'live' && !inBuild(r) ? 'out' : st);
  const LOOP = [['Measure', 'Labs, wearables, machine telemetry, AR form data'], ['Score', 'Myo Score and per-system biology scores'], ['Prescribe', 'Daily protocol and adaptive training'], ['Execute', 'Train on connected machines with AR correction; live the plan'], ['Retest', 'New labs every 90 days, trends update the protocol']];
  const ENTITIES = [['Member', 'profile, goals, consent grants'], ['Biomarker', 'value, unit, lab range, optimal range, weight, history'], ['Protocol item', 'category, time, linked biomarker, done by day'], ['Program → Session → Exercise → Set', 'load, reps, RPE, machine, telemetry ref'], ['Machine', 'model, link, firmware, owner (member or facility)'], ['Rep event', 'machine, force/torque curve, ROM, tempo, form flags'], ['Facility', 'rooms, floor plans, fleet, members'], ['Meal · Habit · Block · Goal', 'life-management records by day']];

  const MVP = [
    ['Welcome and setup', 'live', 'Introduction, six-step setup that ticks itself off, profile and goals', 'welcome'],
    ['Whole body, whole life', 'live', 'All 12 body systems and 16 parts of life, each with a page, your own status and where to start; ten new area pages with free check-ins, logs and when to get help', 'whole'],
    ['Myo hub', 'live', 'The living-cell avatar wired to every function, with a live status line on each', 'myo'],
    ['Find anything', 'live', 'Ctrl K, ⌘K or / searches every page and common action', null],
    ['Myo Mode', 'live', 'Full-screen neuro and body dashboard, full-system scan, procedure care (prep and recovery only)', 'mode'],
    ['Myo Score and QR sharing', 'live', 'Five-system score with a daily trend; records shared by QR inside the link, nothing stored', 'score'],
    ['Motion Lab', 'live', 'XR vector analysis: jump height, drop-jump RSI, squat knee control, from video or camera', 'motion'],
    ['Kitchen', 'live', 'Open Food Facts search and barcodes, recipes with cook mode, week plan, supplement log', 'kitchen'],
    ['Meal-prep partners', 'partial', 'POST /v1/meals on the Ingest API is built and tested; deploy with supabase/deploy.ps1', 'kitchen'],
    ['Biochem', 'live', 'Eight metabolic pathways mapped to the member\'s labs, with graded levers', 'biochem'],
    ['Evidence', 'live', 'PubMed watch for new trials and meta-analyses, with a human review queue', 'evidence'],
    ['Heart', 'live', 'Original schematic anatomy, one heartbeat at your heart rate (Wiggers), ECG rhythm with breathing, coronary C-arm views with foreshortening', 'heart'],
    ['Live sensors', 'live', 'Camera pulse, heart sounds, breathing and Bluetooth RR as an observable operator pipeline; raw signals never stored', 'stream'],
    ['Log book', 'live', 'Every input on one timeline with its source; symptom log with emergency guidance; CSV export', 'logbook'],
    ['Digital twin', 'live', '3D body reshaped from your measurements, eleven systems scored from your data, 12-month what-if run through the app\'s own Myo Score and biological-age models, AI briefing', 'twin'],
    ['Live wearable sync', 'partial', 'Built and tested, database in place (27 Nov 2026): Oura and WHOOP webhooks, a 15-minute catch-up job, the app checking every 3 minutes. Switches on after the Oura and WHOOP developer agreements, by running supabase/deploy.ps1 with their keys', 'wearables'],
    ['Surgery', 'live', 'Member companion (prep, day-of status, recovery red flags) and an operational OR board for teams (stage times, WHO-adapted checklist, counts, turnover)', 'surgery'],
    ['Face and voice', 'live', 'Silent commands from lip and jaw micromovements (MediaPipe Face Landmarker blendshapes, per-user templates, dynamic time warping with rejection), POS camera pulse from facial skin, blink rate and expression signals (not emotions), spectral noise reduction with measured SNR gain; all on device', 'face'],
    ['Health record', 'live', 'Lab panels beyond the 24 scored markers (80 more, sex- and cycle-phase-aware ranges, danger thresholds into red flags, report import routes them), hormones with draw context, medical history synced to the medical ID and cancer risk, intrinsic and extrinsic factors, vitals', 'record'],
    ['Biomarker scorecard', 'live', 'Every marker in one list (122 for a typical profile): labs, calculated ratios, vitals, body, fitness and biological age, with range position, trend, retest dates and a list for the next blood draw', 'scorecard'],
    ['Medicines', 'live', 'Tracking only: how often, dose ticks, adherence on finished days, refills and a visit list; the same list as the Health record and the medical ID. No dosing advice', 'meds'],
    ['Workout logger', 'live', 'Session clock and rest and hold timers pinned on top (chime and vibrate, also from another page); last time for every exercise; the next weight from how the last session went; personal records (e1RM or longest hold); members add their own exercises', 'training'],
    ['Journal', 'live', 'Entries with #tags and [[links]] to other entries, Myo pages, medicines, exercises and lab tests; backlinks; what else Myo recorded that day; search and pins', 'journal'],
    ['Health graph', 'live', 'Force-directed network of the last 14, 30 or 90 days: days, journal entries, tags, labs, daily signals, symptoms, training, doses and habits; pan, zoom, drag; every item also in lists', 'graph'],
    ['Pace of aging', 'live', 'PhenoAge at every complete blood draw and its slope against calendar age; DunedinPACE and other epigenetic results typed in or read from a report PDF on the device', 'longevity'],
    ['Optimize', 'live', 'Up to three goals; safety gates first; 35 evidence-graded levers ranked by goal fit × evidence × personal reasons from the record; Foundations, Build, Refine and Retest phases; baseline-to-target measures; actions on Today with adherence', 'optimize'],
    ['Learning model', 'live', 'Normal–normal Bayesian baselines for eight daily signals, lab set points and trends, Insights patterns, experiment and before-after action responses; learning stages 0 to 4 and what would teach Myo most', 'learning'],
    ['Staff roles and access control', 'live', 'Member, coach, clinician and admin roles from public.staff_roles (admins grant by email, every change recorded); provider pages hidden and locked by role; in Claude the owner is admin; server functions check the role themselves', 'profile'],
    ['Cancer screening', 'live', 'Screening plan from age, organs and risk (USPSTF 2018 to 2024; ACS for higher risk); 14 warning signs and 3 emergency signs; patterns in your data with sources; results log with due dates on the Care calendar; no detection or diagnosis', 'cancer'],
    ['Learn biology', 'live', 'Twelve units: eleven with 34 quiz questions, plus one written from your own labs with its own questions; missed questions come back after 1, 3, 7 and 21 days', 'learn'],
    ['Lesson attention test', 'partial', 'Admins test Myo lesson videos with Sapient neural response prediction through the content-scan function; attention, memory and effort only; needs a Sapient key (not affiliated)', 'learn'],
    ['Case assessment', 'live', 'Six-step provider process (safety, data, sourced findings, priorities, plan and referral, sign-off) on a rule engine; Myo AI drafts inside limits (read-only tools, 8 calls, 90 s, sealed case, decision record, uncited claims removed); PubMed and openFDA evidence with every figure linked to its record', 'cases'],
    ['Myo Academy', 'live', 'Internal training: six lessons with quizzes, five practice cases as real Myo member data, the rule engine and Myo AI graded on the same answer keys, Level 1 certificate', 'academy'],
    ['Insights', 'live', 'Daily table from every log; week-on-week review; Spearman links (|ρ| ≥ 0.3, p < 0.05, same or next day) with scatter plots; n-of-1 experiments with Cohen\'s d and a bootstrap 90% interval', 'insights'],
    ['Cycle health', 'live', 'Period, symptom and temperature calendar; phase and next period from your own average and spread; ovulation estimate (not contraception); history and symptoms by phase; perimenopause and menopause; red flags', 'cycle'],
    ['Environment', 'live', 'Open-Meteo weather, UV, US AQI, PM2.5 and pollen; NWS heat index and wind chill; EPA and WHO categories; best 2-hour window to train outside', 'env'],
    ['Care and calendar', 'live', 'Care team, appointments with after-visit notes, a visit sheet built from your data, routines with reminders, dental, eye and hearing check-ups with due dates from the body areas (Book it, Had it today), one calendar of dated items across Myo, .ics export', 'care'],
    ['Food system', 'live', 'Planting calendar from your frost dates, plantings, harvests with calories, pantry use-by; Open Food Facts barcode scan with NOVA, Nutri-Score and additives; hand-portion plate builder; photo estimates via Myo AI; additive reference and avoid list; produce residues and garden spray pre-harvest intervals', 'food'],
    ['Emergency', 'live', 'Local emergency number, 16 first-aid protocols, location to read out or text, CPR metronome with wake lock, seizure timer saved to the Log book, medical ID and wallet card, kit checklist; works offline', 'emergency'],
    ['Brain-inspired AI', 'live', 'Spiking-network explainer with cited neuroscience; live embodied brain (about 200 LIF neurons in sensory, command, association, motor, reflex and dopamine regions; 1,536 learning synapses with delays) steering a forager or tracker; six switchable rules (STDP, eligibility traces, dopamine TD error, BCM, homeostatic scaling, acetylcholine-like surprise gate) and command gating; rules, forgetting-twins and growing-up experiments; OS.brain API with body manifests and plugins, person-attached bodies refused. Simulation only', 'brainai'],
    ['Life manager', 'live', 'Personal secretary: tasks captured in plain words (dates, times, repeats, amounts and contexts read on the device, long numbers masked), a life-load score from open loops, room for tasks scaled by sleep, HRV and stress, Lighten today, an urgent/important view, life admin with a starter set and reminders (.ics), bills and subscriptions with a use check, a bank CSV read on the device for spending and repeat payments, habits with if-then cues, an evening brain dump and a 10-step weekly review. No financial advice. Device only', 'secretary'],
    ['Goals and decisions', 'live', 'Goals in all 16 parts of life with WOOP, motive and approach checks, a Myo-read or own measure, weekly actions, goal-gradient progress and a habit clock; week planner (simulated quantum annealing beside classical annealing and greedy, energy curve from chronotype, readiness from HRV and sleep, urge-risk hours, .ics export); decision guide with weighted criteria, a 5,000-run robustness check, the flip point, bias checks, 10/10/10, a pre-mortem, a body-state check and a scored decision journal. Device only', 'compass'],
    ['Brain chemistry', 'live', 'Model of eight systems (dopamine, serotonin, noradrenaline, acetylcholine, endorphins, oxytocin, cortisol, sleep pressure) from 28 cited input rules over sleep, wearables, training, Mind, Substances and Connection logs, meals, face-scan pulse and a daily log; 24-hour urge forecast from your own urge log and HALT state, with a check of its own hit rate; early-warning prompts; values, readiness rulers, cue and friction levers, if-then plans, 10-minute urge timer, 8-week plan. Device only, web only', 'neuro'],
    ['Marketplace', 'live', 'Tests, evidence-graded supplements, devices and people, each with a grade, a price band and ways to get it; For you matches from labs, lab gates, training, wearables, age, blood pressure, Mind and urges; saved list on this device; seller standards and a never-sold list. No store partners or checkout yet; web only', 'market'],
    ['Biocomputing', 'live', 'Organoid intelligence explainer with cited sources; simulated 8-electrode organoid (160 Izhikevich neurons, depression, dopamine-gated plasticity): raster, 30 kHz trace, stimulation, reward; threshold, reward-vs-twin and read-back experiments; OS.biocompute API with in-vitro-only adapters. Simulation only, never stimulates a person', 'biocompute'],
    ['Myo chip', 'planned', 'Needle-free skin chip concept (one sealed core, four docks: chest, ear, limb, belly; no insertion or injection): architecture, neuromorphic event-driven front end (level-crossing ECG simulation, keep-alive against static blindness), power budget, frame format with a Web Crypto simulator (ECDH pairing, AES-GCM, replay and tamper rejection, ECDSA-signed firmware), device API and data model, threat model and regulatory path', 'chip'],
    ['Blood flow', 'live', (OS.OMITTED || []).includes('flow-doppler') ? 'Circulation reference with your blood volume and output; camera perfusion index. The Doppler monitor stays out of hosted builds until a regulatory review' : 'Circulation reference with your blood volume and output; Doppler monitor (spectral display, PSV, EDV, RI, PI, artery or vein pattern) from a pocket Doppler audio; camera perfusion index; vascular ultrasound', 'flow'],
    ['Live ultrasound', 'live', 'USB video capture, screen share or clip; freeze, calibrate on the image ruler, distance and ellipse calipers, snapshots to Imaging, clip recording; general, vascular and pregnancy presets', 'ultrasound'],
    ['Pregnancy', 'live', 'Dates from LMP, due date or dating-scan CRL (Robinson); scans and Hadlock weight; growth chart with the 10th–90th band; movements and red flags; no home fetal monitoring', 'pregnancy'],
    ['Wave therapy', 'live', 'StemWave and radial or focused shockwave sessions by area, with pain and function across the course (not affiliated)', 'wave'],
    ['Does it work?', 'live', 'Insights tab: any protocol (medicine, supplement, training, red light, StemWave, recovery, sleep, diet) charted baseline against during and after, inside and outside measures, effect with 90% interval, confounders, verdict, what would make it stronger', 'insights'],
    ['AI in biology', 'live', 'Explainer on outside research: protein structure (AlphaFold), AI drug design (Isomorphic Labs), cell response models (CellGemma); sources cited, no model connected', 'aibio'],
    ['Human body explorer', 'live', 'Guided tour of the H01 human brain tissue dataset: layers, quick start, controls, gallery views, research tools', 'explorer'],
    ['Body atlas', 'live', 'Twelve systems (with the senses), each from before birth to the end of life; connections, germ layers, life milestones and curves; end-of-life care, planning, donation and grief', 'atlas'],
    ['3D body scan', 'live', 'Neck, chest, waist, hip, thigh, calf and upper-arm girths and shoulder width: from a front and a side photo (MediaPipe Pose Landmarker and its body outline, on the device; every edge draggable; widths and depths to girths by Ramanujan), from OBJ, PLY or STL scans cut by planes (convex girths, like a tape), or by tape. A tape check corrects photo scans. Waist-to-height (NICE), waist-to-hip (WHO), US Navy and RFM body fat, left-right differences. The digital twin is fitted to the measured girths. Photos and files never stored', 'bodyscan'],
    ['DNA plan', 'live', 'Raw DNA files (23andMe, AncestryDNA, MyHeritage, FamilyTreeDNA, Living DNA, VCF; zipped or not) read on this device: 42 variants, giving 39 readings in nine body areas (with evidence and effect size); APOE hidden until you choose, each leaning checked against your blood tests (act, test, fine, tell a doctor), a plan with lab-dosed supplements, habits and a 12-week retest in the Care calendar, on-device answers, and no medicine genes read (they need a clinical test). Device-only storage, never synced or sent to Myo AI', 'dna'],
    ['Neuromotor lab', 'live', 'Nervous system and movement: readiness from tapping, reaction time, jump height, bar speed, HRV and sleep against your own baseline; phone motion-sensor rep capture (speed, speed loss, range, tempo, sticking points, smoothness); skill learning stages, learning curve and practice plan; two-state adaptation simulator and your own learning rate; EMG (envelopes, onsets, timing overlap, median-frequency fatigue, left-right) and force-plate jump analysis from CSV; the sensing architecture with the needle-free Myo Chip concept (sense-only)', 'neuromotor'],
    ['Full body check', 'live', 'BMI (WHO classes, NICE ancestry action points), healthy weight range, body fat from DEXA, smart scale, US Navy, RFM or CUN-BAE, fat and lean mass, FMI, FFMI, resting energy, body surface area, waist, waist-to-height, waist-to-hip and body roundness index; eight parts of physiological condition from every input (vitals, fitness, strength, labs, sleep, mind) against published cut-offs; sit-to-stand, 4-metre walk and Queens College step-test timers on the phone', 'bodycheck'],
    ['Body composition', 'live', 'Bluetooth Weight Scale and Body Composition services; Apple Health export for app-only scales such as the Hume Pod; CSV; DEXA PDF reports read on-device; scale-to-DEXA offset', 'bodycomp'],
    ['BCI lab', 'live', 'OpenBCI Cyton (Web Serial), Muse (Bluetooth, beta) and EDF/BDF through a timed EEG pipeline; alpha-switch decoder with ITR; implant link and power calculator; OS.neural API', 'bci'],
    ['Scan formats', 'live', 'DICOM uncompressed, JPEG baseline, JPEG lossless, RLE and deflated; NIfTI; ultrasound and angiogram cine; JPEG 2000 planned', 'imaging'],
    ['Mind', 'live', 'PHQ-9, GAD-7 and WHO-5 self-checks, CBT tools, crisis support; answers stay on the device', 'mind'],
    ['Labs, score, protocol', 'live', 'PDF, CSV and pasted lab import; 24 markers scored against optimal and peak; daily protocol', 'biology'],
    ['3D body', 'live', 'Real anatomy of nine systems (BodyParts3D) with organ pop-outs tied to markers', 'body'],
    ['Life dashboard', 'live', 'Body page: every life stage spirals around the 3D body; the log book circles it at the chosen stage, with capacity and Myo pages per stage', 'body'],
    ['Training and AR form', 'live', 'Programs, adaptive load, MoveNet pose coaching on camera or video', 'training'],
    ['Imaging', 'live', 'On-device DICOM viewer: three planes and 3D', 'imaging'],
    ['MedTech integrations', 'partial', 'Bluetooth health profiles and the Console work on the device; the hosted Ingest API is built and tested (deploy with supabase/deploy.ps1); vendor partner keys (Dexcom, Withings, Garmin, Vielight) are next', 'connect'],
    ['Sleep study', 'live', '14-night protocol, sleep diary, PDF report, EDF+ recording and CSV uploads read on the device', 'sleep'],
    ['Recovery and physical therapy', 'live', 'Sonosphere sound studio, heat, cold and light protocols, rehab plans with pain monitoring', 'recovery'],
    ['Myo AI coach', 'partial', 'Live inside Claude. On the hosted app the myo-ai function answers signed-in members once its Anthropic key is set (supabase/MYO_AI.md)', 'coach'],
    ['Data rights', 'live', 'Download, restore and delete; account deletion cascades through delete_my_account()', 'profile'],
    ['Report', 'live', 'A printable one-page summary for the member or a clinician', 'report'],
    ['Wearables', 'partial', 'File import live today; the proxy, webhooks and live sync are built and the database is ready. Waiting on Oura and WHOOP developer agreements, then run supabase/deploy.ps1 with their keys', 'wearables'],
    ['Accounts and sync', 'live', 'Supabase sign-in and cloud sync; device-only data (Mind, body and life areas, private history) never leaves the device', 'profile'],
    ['Machines', 'sim', 'APS, ISO Flow and Hangers run on sample telemetry until BLE hardware pairs', 'machines'],
    ['Brain recordings', 'live', 'EEG, MEG, intracranial EEG, fMRI and fNIRS explained with a speed-against-detail chart, how a brain foundation model learns by hiding and predicting patches (on-device demo), and EDF/BDF files read on the device: spectrogram, average spectrum, alpha peak; summaries never leave the device; the sizes, inputs and licences of the 2026 open brain model; a model-ready check and NumPy export of an EEG file, made on the device', 'brainrec'],
    ['Movement anatomy', 'live', 'Five lifts as live schematic joints: muscle and load levers from published curves, torque, muscle or tendon force in body weights, length change and a force curve; camera follows the member\'s own joint on the device', 'moveanat'],
    ['Self-learning engine', 'live', 'Seven forecasters per signal re-weighted every day by their own errors and scored walk-forward against a population guess; Thompson sampling over Optimize levers from evidence grade plus the member\'s own results; a research refinery over Europe PMC (clean, grade, de-duplicate, balance, highlight) and BM25 search; open model card and download', 'engine'],
    ['Digestion lab', 'live', 'Meals with FODMAP groups spotted, gut symptoms and stool form, breath readings typed or imported, a safety check, three phases and three-day food challenges with breath at 0 to 180 minutes; tolerance map and learned links', 'digest'],
    ['Eating out', 'live', 'Good orders in 16 cuisines ranked for five goals and the Digestion lab map, plus a menu checker that scores dishes on the device; never orders', 'eatout'],
    ['Live body scan', 'live', 'Detects the inputs on the device (camera, microphone, motion sensors, Bluetooth, touch, record) and runs a guided live scan: face-camera heart and breathing rate (POS), body sway, hand tremor and its rhythm, tapping speed, reaction time, maximum phonation time, Bluetooth blood pressure, oxygen, weight, temperature and HRV, and skin-spot photos with an ABCDE self-check kept on the device. Eight body systems fill in live with published adult ranges and what needs a clinic; urgent readings show what to do. Web only; estimates, not diagnoses', 'livescan'],
    ['Performance tech', 'live', 'A 2-minute plan (goals, time, where, budget and the safety screen shared with Recovery) that ranks 27 training, recovery, brain and measurement technologies by goal fit and evidence grade, with free foundations first, exclusions explained and items added to the protocol; a graded guide with PubMed sources and home equivalents; session logging with a morning-after comparison of HRV, resting heart rate and sleep quality; and a checklist and cost-per-visit calculator for choosing a center, plus a grader that sorts a center’s menu by evidence. Device only; no brand or center named', 'techlab'],
    ['Twin secretary', 'live', 'Your digital twin as a gender-neutral hologram, lit where Myo has your data, and a life secretary across every desk: a briefing from body, coaching, life admin, care, learning and mind; tasks and questions in plain words or by voice, understood on the device and routed to the page that owns them; the next 7 days with one calendar file. Myo AI only when you tap Ask Myo AI; settings stored on this device only; Dashboard view with every data point (labs, body, DNA, gut) round the twin and the Myo Chip docks; Awareness tab: what it senses, its attention, confidence and blind spots (not consciousness)', 'twinsec'],
    ['Life OS', 'live', 'One layer over every page: the loop Myo runs (inputs, record, learning, safety rules, plans and care, what you do), every stage of life from fertilisation to after death with what Myo manages at each, 13 body systems and 16 parts of life with your own status, the 11 wellness-industry sectors mapped honestly, and blind spots ranked by importance; reads other modules and stores nothing of its own', 'lifeos'],
    ['Teeth and mouth', 'live', 'Dental check-ups with a due date from the interval your dentist sets, cleanings, a daily routine log, gum and mouth symptoms with what to do, and urgent signs; on this device only', 'oral'],
    ['Microsoft 365 files', 'live', 'Exports the record as an Excel workbook (lab results, vitals, training, sleep, meals, history, appointments, care team), a Word doctor summary, a PowerPoint deck and Outlook calendar and contacts, written on the device; imports lab results and vitals from Excel, CSV and Word files with a preview and range checks, appointments from .ics and contacts from vCard or Outlook CSV', 'office'],
    ['Microsoft cloud sync (OneDrive, Outlook, Teams)', 'planned', 'Not built: needs a Microsoft Entra app registration and Microsoft Graph permissions; today files move by download and upload only', null],
    ['Partners and marketplaces', 'partial', 'Eleven outside marketplaces with published costs, gates and readiness checked from the build, a listing kit (copy or Word), eight proposed partner marketplaces with the member need from on-device data, a partner program and application, and a weighted ranking with next steps. No listing or partnership exists yet', 'partners'],
    ['Longevity consulting', 'live', 'For longevity clinics and programs: a program audit of 32 tests and assessments plus the Performance tech services (evidence grade, limits, what it takes, better-supported swaps, missing core measures; Word or text), an 8-stage member journey with 14 operating must-haves and a Word playbook, a de-identified cohort check (mean change, bootstrap 90% interval, share improved, drop-outs; files that identify people refused), an on-device marketing claims check against the FTC guidance, program economics and a copied consulting request. Web only; inputs on the device', 'consult'],
    ['Myo for organizations', 'live', 'Eleven markets that can adopt Myo with the gate and next step for each, a standards readiness table computed from the build, SMART on FHIR patient sign-in (public client with PKCE; token in memory only; no name or identifiers requested) that imports results and record items on the device, and a FHIR R4 export with LOINC codes. Real health systems need Myo registered; nothing is sold to organizations yet', 'adopt'],
    ['Live learning', 'live', 'A scheduler that keeps the self-learning engine reading while Myo is open: new peer-reviewed studies into the library daily (9 strongest and 3 newest per topic), a weekly retraction check of the library and of every PubMed study the pages cite, new trials from ClinicalTrials.gov with their sponsors, openFDA recalls matched on the device against the medicines list and devices, and new FDA device clearances; cursors, back-off, Data Saver; strong new evidence flags rules for human review, advice never changes by itself', 'watch'],
    ['Whole-body scans', 'live', 'Personal guidance that puts due screening first (from the Cancer screening plan), an outcome chart per 100 people scanned, a scan-type comparison with radiation and guideline status, a provider checklist with must-haves, and a results log with follow-up dates; never reads scans or ranks providers', 'wbscan'],
    ['Weight-loss medicine support', 'live', 'For a GLP-1 medicine a clinician prescribed: protein aim from a healthy reference weight, strength sessions, daily side-effect check, warning signs, surgery and pregnancy notes, stopping evidence and visit questions; never doses', 'glp'],
    ['Mindset training', 'live', 'Daily reps on a held-back belief with eleven graded methods (evidence test, believable reframe, if-then plans, approach steps and more), next-day step check, start check, eight-week course and honest science; words stay on the device', 'mindset'],
    ['Mind-body practice', 'live', 'Meditation, yoga, breath and sound in one daily protocol fitted to stress, readiness, pregnancy, surgery and a safety check, an eight-week course, and consciousness explained with sources; sessions stay on the device', 'practice'],
    ['Beta program', 'live', 'Twelve test missions, a feedback and bug report with optional diagnostics, and the list of what is not live yet', 'beta'],
    ['Membership and payments', 'planned', 'Not built: needs a billing provider and plans', null],
    ['Clinician review', 'planned', 'Not built: needs licensed partners for any medical service', null],
    ['Installable and offline', 'live', 'Web app manifest and service worker: install from the browser, open offline', null],
    ['Privacy policy and terms', 'live', 'privacy.html and terms.html, linked from sign-in, Profile and here. Counsel review before launch', null],
    ['App store release', 'partial', 'The iPhone and Android apps build from the Myo Native project. Waiting on the Apple and Google developer accounts, then TestFlight and Play internal testing for beta members, then store review', null]
  ];
  OS.systemMvp = () => MVP.map((r) => r.slice());
  const MVP_ST = { live: ['good', 'In this build'], partial: ['warn', 'Needs backend config'], sim: ['warn', 'Sample feed'], planned: ['muted', 'Planned'] };

  function appCard() {
    const errs = OS.errors || [], sw = (OS.sw && OS.sw.state) || 'off', mode = OS.Persist.mode;
    const swTxt = { ready: 'Ready: Myo opens without a connection', installing: 'Getting ready', starting: 'Starting', failed: "Couldn't start", off: 'Not used in this view' }[sw] || sw;
    const saved = mode === 'cloud' ? 'This device and your Myo account' : mode === 'account' ? 'Your Claude account' : mode === 'device' ? 'This device' : 'Memory only';
    return `<section class="card app-card"><div class="card-h"><h2>This app</h2><span class="muted small">Myo ${esc(OS.VERSION)} · build ${OS.BUILD}${OS.CHANNEL === 'beta' ? ' · beta' : ''}</span></div>
      <dl class="dl"><dt>Offline</dt><dd>${swTxt}</dd><dt>Saved to</dt><dd>${saved}</dd><dt>Storage used</dt><dd id="app-store">Checking…</dd><dt>Errors this session</dt><dd>${errs.length}</dd></dl>
      <div class="row">${OS.installPrompt ? '<button class="btn" data-act="install">Install Myo</button>' : ''}${OS.views.beta ? '<a class="btn" href="#beta">Send feedback</a>' : ''}<button class="btn ghost" data-act="diag-copy">Copy diagnostics</button><a class="btn ghost" href="privacy.html">Privacy policy</a><a class="btn ghost" href="terms.html">Terms</a></div>
      ${errs.length ? `<details class="diag"><summary class="small">Recent errors</summary><ul>${errs.slice(-8).reverse().map((e) => `<li><span class="mono small">${esc(String(e.at).slice(11, 19))}</span> ${esc(e.kind)}: ${esc(e.msg)} <span class="muted small">${esc(e.where)}</span></li>`).join('')}</ul></details>` : ''}
      <p class="fine">Diagnostics hold the app version, browser and error messages, never your health data.</p></section>`;
  }
  OS.act('diag-copy', async () => {
    const d = { app: 'Myo', version: OS.VERSION, build: OS.BUILD, channel: OS.CHANNEL || 'release', at: new Date().toISOString(), ua: navigator.userAgent, online: navigator.onLine, sw: OS.sw && OS.sw.state, saved: OS.Persist.mode, page: OS.current, errors: OS.errors || [] };
    try { await navigator.clipboard.writeText(JSON.stringify(d, null, 2)); OS.toast('Diagnostics copied'); } catch { OS.toast("Couldn't copy here. Open Recent errors instead."); }
  });
  OS.on('install', () => { if (OS.current === 'system') OS.render(); });

  OS.register('system', {
    title: 'System', icon: 'system',
    mount(root) {
      const el = root.querySelector('#app-store');
      if (el && navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(({ usage, quota }) => { el.textContent = `${(usage / 1e6).toFixed(1)} MB of ${(quota / 1e9).toFixed(1)} GB`; }).catch(() => { el.textContent = 'Unknown'; });
      else if (el) el.textContent = 'Unknown';
    },
    render() {
      const counts = { live: 0, sim: 0, planned: 0, out: 0 }; LAYERS.forEach((l) => l.mods.forEach((m) => counts[stOf(m[2], m[3])]++));
      return `${OS.ui.head('Architecture', 'How Myo runs on Myokinetics OS', 'Five layers from hardware to experience. Each module links to where it runs in this app.',
        `<div class="hstat"><span>In this build</span><b class="num">${counts.live}</b></div><div class="hstat"><span>Sample feed</span><b class="num">${counts.sim}</b></div><div class="hstat"><span>Planned</span><b class="num">${counts.planned}</b></div>${counts.out ? `<div class="hstat"><span>Not in this build</span><b class="num">${counts.out}</b></div>` : ''}`)}
      ${appCard()}
      <section class="card mvp-card"><div class="card-h"><h2>MVP readiness</h2><span class="muted small">${MVP.filter((x) => x[1] === 'live').length} of ${MVP.length} live · the rest need a backend, hardware or partners</span></div>
        <ul class="mvp">${MVP.filter(([, , , r]) => !r || OS.views[r]).map(([n, st, d, r0]) => { const r = r0 && (!OS.canSee || OS.canSee(r0)) ? r0 : null; return `<li><${r ? `a href="#${r}"` : 'div'} class="mvp-i"><span class="mvp-n"><b>${esc(n)}</b><span class="muted small">${esc(d)}</span></span>${pill(...MVP_ST[st])}</${r ? 'a' : 'div'}></li>`; }).join('')}</ul></section>
      <section class="card loop-card">
        <div class="card-h"><h2>The core loop</h2><span class="muted small">Biology layer follows the FitScript pattern: labs → score → protocol → retest. Myokinetics adds machines, AR and life in the middle.</span></div>
        <ol class="loop">${LOOP.map(([a, b], i) => `<li><span class="loop-n num">${i + 1}</span><b>${a}</b><span class="muted small">${b}</span></li>`).join('')}</ol>
      </section>
      <div class="arch">
        <div class="layers">${LAYERS.map((l) => `<section class="layer"><header><span class="mono">${l.n}</span><div><b>${l.name}</b><span class="muted small block">${l.note}</span></div></header>
          <div class="mods">${l.mods.map(([n, d, st0, r0]) => { const st = stOf(st0, r0), r = r0 && inBuild(r0) && (!OS.canSee || OS.canSee(r0)) ? r0 : null; return `<${r ? `button data-act="go" data-to="${r}"` : 'div'} class="mod st-${st}"><span class="mod-top"><b>${esc(n)}</b>${pill(ST[st][0], ST[st][1])}</span><span class="muted small">${esc(d)}</span></${r ? 'button' : 'div'}>`; }).join('')}</div></section>`).join('')}</div>
        <aside class="cross">${CROSS.map(([a, b]) => `<section><b>${a}</b><p class="muted small">${b}</p></section>`).join('')}</aside>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Data model</h2><span class="muted small">Health graph entities</span></div>
          <dl class="dl">${ENTITIES.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>
        <section class="card"><div class="card-h"><h2>Topology</h2><span class="muted small">Matches the shared electronics architecture</span></div>
          <pre class="topo mono">           ┌──────────────────────┐
           │  Merakinetics cloud  │  health graph · AI · fleet
           └─────┬──────────┬─────┘
     HTTPS/MQTT  │          │  HTTPS/MQTT
     ┌───────────┴──┐    ┌──┴───────────┐
     │ APS Machine  │    │   ISO Flow   │   + Hangers · Rack · AR-Vision
     └───────────┬──┘    └──┬───────────┘
          BLE 5.0│          │BLE 5.0
           ┌─────┴──────────┴─────┐
           │   Myo app            │  REST ↔ cloud
           └──────────────────────┘</pre>
        </section>
      </div>`;
    }
  });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HUB: Myo's living cell at the centre, wired to every function of the app ═══
   The cell is the real avatar (js/avatar.js). The ring around it shows the five Myo Score systems.
   Circuit traces run from the membrane to six panels, and every node is a link to a page with a live
   status line from the member's data. Wide screens put three panels either side of the cell; narrow
   screens stack them under it on a bus trace. Traces are drawn from the panels' real positions, so they
   follow any text size or window width. Original art: no third-party HUD designs are copied. */
(function () {
  'use strict';
  const { esc, icon, dayKey, targets, protocol } = OS;

  const CLUSTERS = [
    { k: 'body', side: 'l', code: 'BIO·01', label: 'Body and biology', items: ['record', 'dna', 'scorecard', 'twin', 'body', 'atlas', 'doctor', 'explorer', 'aibio', 'learn', 'heart', 'flow', 'lungs', 'immune', 'gut', 'kidneys', 'oral', 'senses', 'sexual', 'bodycomp', 'bodyscan', 'bodycheck', 'livescan', 'biology', 'biochem', 'longevity', 'cancer', 'imaging', 'wbscan', 'ultrasound', 'mirror'] },
    { k: 'restore', side: 'l', code: 'REC·02', label: 'Sleep and recovery', items: ['sleep', 'recovery', 'wave', 'pt', 'surgery', 'function', 'mind', 'practice', 'mindset', 'neuro', 'journal', 'logbook'] },
    { k: 'data', side: 'l', code: 'NET·03', label: 'Data and devices', items: ['learning', 'engine', 'watch', 'graph', 'wearables', 'stream', 'face', 'brainrec', 'bci', 'chip', 'biocompute', 'brainai', 'cases', 'academy', 'connect', 'office', 'adopt', 'partners', 'consult', 'evidence', 'profile', 'system', 'beta'] },
    { k: 'day', side: 'r', code: 'DAY·04', label: 'Your day', items: ['welcome', 'today', 'dashboard', 'twinsec', 'lifeos', 'whole', 'optimize', 'compass', 'secretary', 'care', 'meds', 'glp', 'insights', 'emergency', 'mode', 'score', 'coach', 'report'] },
    { k: 'train', side: 'r', code: 'TRN·05', label: 'Training', items: ['training', 'exercises', 'ar', 'moveanat', 'motion', 'neuromotor', 'symmetry', 'athlete', 'machines', 'gym', 'techlab'] },
    { k: 'life', side: 'r', code: 'LIF·06', label: 'Fuel, life and looks', items: ['fuel', 'kitchen', 'food', 'digest', 'eatout', 'env', 'life', 'social', 'substances', 'work', 'family', 'cycle', 'pregnancy', 'enhance', 'market', 'looks', 'augment'] }
  ];
  // the five Myo Score systems; colours match the flyer and stay the same in every scheme
  const PARTS = [['biology', 'Biology', '#38bdf8'], ['recovery', 'Recovery', '#a78bfa'], ['training', 'Training', '#fb8a4a'], ['nutrition', 'Fuel', '#a3d65c'], ['life', 'Life', '#6b97ff']];
  const title = (n) => (OS.views[n] ? OS.views[n].title : n);
  const desc = (n) => (OS.navDesc && OS.navDesc[n]) || '';
  OS.hubClusters = CLUSTERS;

  /* ── one status line per page, from the member's own data ── */
  function status(n, s, sc) {
    const k = dayKey(), vt = s.vitals || {};
    switch (n) {
      case 'welcome': return s.welcomed ? ['Setup and your first week', 'good'] : ['Start here: Get started', 'warn'];
      case 'today': { const items = protocol(s, sc), d = s.protocolDone[k] || {}, done = items.filter((i) => d[i.id]).length; return [`${done} of ${items.length} done today`, items.length && done >= items.length ? 'good' : 'muted']; }
      case 'coach': return sc.redFlags.length ? [`${sc.redFlags.length} result${sc.redFlags.length > 1 ? 's' : ''} paused: ask Myo`, 'warn'] : ['Ask by voice or text', 'good'];
      case 'report': return ['Print or save a summary', 'muted'];
      case 'score': { const n = (s.scoreLog || []).length; return sc.mk == null ? ['Not scored yet', 'muted'] : [`${sc.mk} · ${sc.mk >= 90 ? 'Peak' : sc.mk >= 80 ? 'Optimal' : sc.mk >= 60 ? 'Strong' : 'Building'}${n > 1 ? ` · ${n} days` : ''}`, sc.mk >= 80 ? 'good' : 'warn']; }
      case 'mode': return [sc.redFlags.length ? `${sc.redFlags.length} paused · run a full scan` : 'Run a full system scan', sc.redFlags.length ? 'warn' : 'muted'];
      case 'kitchen': { const k = s.kitchen, n = k && k.plan ? Object.keys(k.plan).length : 0; return [n ? `${n} days planned` : 'Recipes, plan, supplements', 'muted']; }
      case 'mind': { const L = OS.mind && OS.mind.latest(); return L ? [`${L.label}: ${L.band}`, L.status] : ['Check in or take a self-check', 'muted']; }
      case 'motion': { const m = s.motion && s.motion.log && s.motion.log.at(-1); return m ? [m.text, 'muted'] : ['Jump and movement screens', 'muted']; }
      case 'biochem': { if (!OS.biochem) return [desc(n), 'muted']; const xs = OS.biochem.PATHS.map((p) => [p.name, OS.biochem.pathScore(s, p)]).filter((x) => x[1] != null).sort((a, b) => a[1] - b[1]); return xs.length ? [`Lowest: ${xs[0][0]} ${xs[0][1]}`, xs[0][1] >= 88 ? 'good' : 'warn'] : ['Add labs to map your pathways', 'muted']; }
      case 'evidence': { const v = s.evidence; return v && v.last ? [`Checked ${OS.fmtDate(v.last.slice(0, 10))}`, 'muted'] : ['Check for new studies', 'muted']; }
      case 'body': return ['Nine systems in real 3D', 'muted'];
      case 'biology': {
        const n1 = sc.markers.filter((x) => x.e.score != null).length;
        if (!n1) return ['No labs yet: import a PDF', 'warn'];
        if (sc.redFlags.length) return [`${n1} markers · ${sc.redFlags.length} paused`, 'warn'];
        return [`${n1} markers · ${sc.flagged.length} to improve`, sc.flagged.length ? 'warn' : 'good'];
      }
      case 'longevity': { try { const L = OS.longevity.summary(s, sc); return L.myoAge == null || !Number.isFinite(L.myoAge) ? ['Add labs for your Myo age', 'muted'] : [`Myo age ${L.myoAge.toFixed(1)}`, L.myoAge <= s.profile.age ? 'good' : 'warn']; } catch { return [desc(n), 'muted']; } }
      case 'sleep': return vt.sleepH != null ? [`Last night ${vt.sleepH} h`, vt.sleepH >= 7 ? 'good' : 'warn'] : ['Start a 14-night study', 'muted'];
      case 'recovery': return sc.readiness != null ? [`Readiness ${sc.readiness} · ${sc.readiness >= 60 ? 'train' : 'recover'}`, sc.readiness >= 60 ? 'good' : 'warn'] : ['Heat, cold, light and sound', 'muted'];
      case 'heart': return vt.rhr ? [`Resting ${vt.rhr} bpm${vt.hrv ? ` · HRV ${vt.hrv} ms` : ''}`, vt.rhrBase && vt.rhr > vt.rhrBase ? 'warn' : 'good'] : ['Anatomy, rhythm, coronaries', 'muted'];
      case 'stream': { const L = s.sensors && s.sensors.log && s.sensors.log[s.sensors.log.length - 1]; return L ? [`Last: ${L.hr ? L.hr + ' bpm' : L.br + ' breaths/min'} · quality ${L.q}`, L.q >= 60 ? 'good' : 'warn'] : ['Pulse, heart sounds, breathing', 'muted']; }
      case 'twin': { if (!OS.twin) return ['A 3D model of you', 'muted']; const C = OS.twin.completeness(s, OS.twin.baseline(s)); return [`Twin ${C.pct}% built${C.live ? ' · live' : ''}`, C.pct >= 60 ? 'good' : 'warn']; }
      case 'surgery': { const P = s.procedure || {}; if (!P.date) return ['Prepare, day-of updates, recovery', 'muted']; const d = Math.round((Date.parse(P.date + 'T12:00:00') - Date.parse(dayKey() + 'T12:00:00')) / 864e5); return [d > 0 ? `${P.name || 'Surgery'} in ${d} day${d === 1 ? '' : 's'}` : d === 0 ? 'Surgery today' : `Day ${-d} of recovery`, d > 0 ? 'warn' : 'good']; }
      case 'doctor': { try { return OS.doctor ? OS.doctor.status(s) : null; } catch { return ['Every system in clinical depth', 'muted']; } }
      case 'atlas': return ['Every system, embryo to end of life', 'muted'];
      case 'aibio': return (OS.aibio && OS.aibio.status()) || ['Proteins, medicines and cell models', 'muted'];
      case 'explorer': return (OS.explorer && OS.explorer.status()) || ['Real human brain tissue in 3D', 'muted'];
      case 'flow': { const L = ((s.flow && s.flow.log) || []).slice(-1)[0]; return (OS.OMITTED || []).includes('flow-doppler') ? ['Circulation and perfusion', 'muted'] : L && L.psv != null ? [`Last Doppler: peak ${L.psv} cm/s`, 'good'] : ['Doppler, perfusion, circulation', 'muted']; }
      case 'ultrasound': return ['Any scanner with a video output', 'muted'];
      case 'food': { const st = OS.food && OS.food.status(s); return st || ['Grow, scan, additives, pesticides', 'muted']; }
      case 'chip': return ['Needle-free chip concept and protocol simulator', 'muted'];
      case 'biocompute': { const st = OS.biocomputePage && OS.biocomputePage.status(); return st || ['Organoid simulator and Biocompute API', 'muted']; }
      case 'neuro': { const st = OS.neuro && OS.neuro.status(s); return st || ['Brain chemistry model', 'muted']; }
      case 'market': { const st = OS.market && OS.market.status(s); return st || ['Tests, devices, people', 'muted']; }
      case 'brainai': { const st = OS.brainaiPage && OS.brainaiPage.status(); return st || ['Spiking brain lab and Brain API', 'muted']; }
      case 'face': { const st = OS.face && OS.face.status(s); return st || ['Silent commands and face scan', 'muted']; }
      case 'cases': { try { return OS.cases.status(s); } catch { return ['Provider assessment process', 'muted']; } }
      case 'scorecard': { const st = OS.scorecard && OS.scorecard.status(s); return st || ['Every marker and its retest date', 'muted']; }
      case 'journal': { const st = OS.journal && OS.journal.status(s); return st || ['Write your first entry', 'muted']; }
      case 'graph': { const st = OS.graph && OS.graph.status(s); return st || ['How your data connects', 'muted']; }
      case 'meds': { const st = OS.meds && OS.meds.status(s); return st || ['Tick doses, see refills', 'muted']; }
      case 'record': { const st = OS.record && OS.record.hubStatus(s); return st || ['Every panel and input', 'muted']; }
      case 'dna': { try { return OS.dna ? OS.dna.status(s) : null; } catch { return ['DNA, blood and plan', 'muted']; } }
      case 'symmetry': { try { return OS.symmetry ? OS.symmetry.status(s) : null; } catch { return ['Left and right sides', 'muted']; } }
      case 'neuromotor': { try { return OS.neuromotor ? OS.neuromotor.status(s) : null; } catch { return ['Nervous system and movement', 'muted']; } }
      case 'livescan': return OS.livescan ? OS.livescan.status(s) : null;
      case 'bodycheck': { try { return OS.bodycheck ? OS.bodycheck.status(s) : null; } catch { return ['Your BMI and full body check', 'muted']; } }
      case 'bodyscan': { const st = OS.bodyscan && OS.bodyscan.status(s); return st || ['Measure your shape for your twin', 'muted']; }
      case 'secretary': { const st = OS.secretary && OS.secretary.status(s); return st || ['Tasks, bills and life admin', 'muted']; }
      case 'compass': { const st = OS.compass && OS.compass.status(s); return st || ['Goals in any part of life', 'muted']; }
      case 'optimize': { const st = OS.optimize && OS.optimize.status(s); return st || ['Pick a goal to start', 'muted']; }
      case 'learning': { const st = OS.learning && OS.learning.status(s); return st || ['How Myo learns you', 'muted']; }
      case 'cancer': { const st = OS.cancer && OS.cancer.status(s); return st || ['Screening plan and warning signs', 'muted']; }
      case 'learn': { const st = OS.learn && OS.learn.status(s); return st || ['Twelve units, molecules to body', 'muted']; }
      case 'academy': { const st = OS.academy && OS.academy.status(); return st || ['Lessons and practice cases', 'muted']; }
      case 'insights': { const st = OS.insights && OS.insights.status(s); return st || ['Patterns and experiments', 'muted']; }
      case 'cycle': { const st = OS.cycle && OS.cycle.status(s); return st || ['Periods, phases, menopause', 'muted']; }
      case 'env': { const st = OS.env && OS.env.status(s); return st || ['Set your place for air and UV', 'muted']; }
      case 'care': { const st = OS.care && OS.care.status(s); return st || ['Team, visits, routines', 'muted']; }
      case 'emergency': { const I = s.emergency && s.emergency.id; return I && (I.allergies || I.conditions || I.blood) ? ['Medical ID ready · first aid offline', 'good'] : ['Add your medical ID', 'warn']; }
      case 'pregnancy': { const w = OS.pregnancy && OS.pregnancy.status(s); return w ? [`${w} pregnant`, 'good'] : ['Dates, scans and growth', 'muted']; }
      case 'wave': { const n = OS.wave && OS.wave.status(s); return n ? [n, 'good'] : ['StemWave and shockwave log', 'muted']; }
      case 'bodycomp': { if (OS.bodycomp && OS.bodycomp.ensure) OS.bodycomp.ensure(s); const xs =((s.bodycomp && s.bodycomp.scans) || []).slice().sort((a, b) => a.d.localeCompare(b.d)), L = xs[xs.length - 1]; return L ? [`${L.bf != null ? `Body fat ${L.bf}%` : `${L.w} kg`} · ${L.kind === 'dexa' ? 'DEXA' : 'scale'} ${OS.fmtDate(L.d)}`, 'good'] : ['Smart scale and DEXA', 'muted']; }
      case 'bci': { const n = ((s.neuro && s.neuro.log) || []).length; return n ? [`${n} EEG session${n > 1 ? 's' : ''} saved`, 'good'] : ['EEG, decoders, implant design', 'muted']; }
      case 'logbook': { const wk = dayKey(OS.addDays(new Date(), -6)), n = (s.symptoms || []).filter((r) => r.at.slice(0, 10) >= wk).length; return n ? [`${n} symptom${n > 1 ? 's' : ''} this week`, 'warn'] : ['Every input on one timeline', 'muted']; }
      case 'wearables': { const on = ['oura', 'whoop', 'health'].filter((x) => s.wearables && s.wearables[x]); return on.length ? [`${on.map((x) => (x === 'oura' ? 'Oura' : x === 'whoop' ? 'WHOOP' : OS.native ? OS.native.healthName : 'Phone health')).join(' and ')} connected`, 'good'] : [OS.native && OS.native.on ? `Connect ${OS.native.healthName}, Oura or WHOOP` : 'Connect Oura or WHOOP', 'warn']; }
      case 'profile': return OS.auth && OS.auth.user ? ['Signed in · synced', 'good'] : ['Sign in to sync your devices', 'muted'];
      case 'system': return [`Myo ${OS.VERSION} · build ${OS.BUILD}`, 'muted'];
      case 'practice': return OS.practice ? OS.practice.status() : ['Meditation, yoga, breath and sound', 'muted'];
      case 'brainrec': return OS.brainrec ? OS.brainrec.status() : ['EEG, MEG, fMRI and fNIRS explained', 'muted'];
      case 'moveanat': return OS.moveanat ? OS.moveanat.status() : ['Levers inside five lifts', 'muted'];
      case 'engine': return OS.engine ? OS.engine.status(s) : ['Learns from research and you', 'muted'];
      case 'digest': return OS.gut ? OS.gut.status() : ['Breath, food and symptoms', 'muted'];
      case 'eatout': return OS.eatout ? OS.eatout.status() : ['Order well anywhere', 'muted'];
      case 'office': return OS.office ? OS.office.status() : null;
      case 'partners': return OS.partners ? OS.partners.status() : null;
      case 'consult': return OS.consult ? OS.consult.status() : null;
      case 'adopt': { const a = OS.adopt ? OS.adopt.summary() : null; return a && a.recordConnections ? [`${a.recordConnections} health-record connection${a.recordConnections > 1 ? 's' : ''}`, 'good'] : ['Clinics, plans, gyms and more', 'muted']; }
      case 'watch': return OS.watch ? OS.watch.status(s) : ['Reads the world for you', 'muted'];
      case 'wbscan': return OS.wbscan ? OS.wbscan.status(s) : ['Decide, compare, follow up', 'muted'];
      case 'glp': return OS.glp ? OS.glp.status(s) : ['For a prescribed GLP-1 medicine', 'muted'];
      case 'mindset': return OS.mindset ? OS.mindset.status() : ['Beliefs, habits and real steps', 'muted'];
      case 'beta': return OS.beta ? OS.beta.status() : ['Missions and feedback', 'muted'];
      case 'training': {
        const ex = s.training.session.exercises || [];
        if (!ex.length) return ['Pick a program', 'warn'];
        const sets = ex.flatMap((e) => e.sets), d = sets.filter((x) => x.done).length;
        return [`${s.training.session.name} · ${d} of ${sets.length} sets`, d >= sets.length ? 'good' : 'muted'];
      }
      case 'machines': return ['APS and ISO Flow · sample feed', 'muted'];
      case 'gym': return [`${(s.gym.items || []).length} pieces on ${s.gym.name}`, 'muted'];
      case 'fuel': { const tg = targets(s.profile), p = (s.nutrition.meals[k] || []).reduce((a, m) => a + (Number(m.p) || 0), 0); return [`${Math.round(p)} of ${tg.p} g protein today`, p >= tg.p ? 'good' : 'muted']; }
      case 'life': { const h = s.life.habits || []; if (!h.length) return ['Add habits and goals', 'muted']; const d = h.filter((x) => x.log && x.log[k]).length; return [`${d} of ${h.length} habits today`, d >= h.length ? 'good' : 'muted']; }
      case 'augment': { try { return [`Tier: ${OS.augment.tier(s).name}`, 'muted']; } catch { return [desc(n), 'muted']; } }
      case 'whole': { try { return OS.whole.status(s, sc); } catch { return [desc(n), 'muted']; } }
      case 'techlab': return OS.techlab ? OS.techlab.status() : ['Which tech is worth your time', 'muted'];
      case 'twinsec': { try { return OS.twinsec.status(s); } catch { return [desc(n), 'muted']; } }
      case 'dashboard': { try { return OS.dashboard.status(s); } catch { return [desc(n), 'muted']; } }
      case 'lifeos': { try { return OS.lifeos.status(s, sc); } catch { return [desc(n), 'muted']; } }
      default: return (OS.areas && OS.areas.AREAS[n] && OS.areas.status(n, s)) || [desc(n), 'muted'];
    }
  }

  /* ── the ring: outer ticks, five system arcs filled to their score, an inner dashed ring ── */
  function rings(sc) {
    const C = 2 * Math.PI * 160, seg = (C * 68) / 360;
    const arcs = PARTS.map(([k, , c], i) => {
      const v = sc.parts[k], rot = -90 + 2 + i * 72, len = v == null ? 0 : (seg * Math.max(0, Math.min(100, v))) / 100;
      return `<circle class="hub-track" cx="200" cy="200" r="160" stroke-dasharray="${seg.toFixed(1)} ${(C - seg).toFixed(1)}" transform="rotate(${rot} 200 200)"/>`
        + (len ? `<circle cx="200" cy="200" r="160" fill="none" stroke="${c}" stroke-width="9" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" transform="rotate(${rot} 200 200)"/>` : '');
    }).join('');
    return `<svg class="hub-rings" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="193" class="hub-r0"/>
      <g class="hub-spin"><circle cx="200" cy="200" r="182" class="hub-ticks"/></g>
      ${arcs}
      <g class="hub-spin-r"><circle cx="200" cy="200" r="141" class="hub-dash"/></g>
    </svg>`;
  }

  function render(s, sc) {
    const groups = CLUSTERS.map((c) => ({ ...c, items: c.items.filter((n) => OS.views[n] && (!OS.canSee || OS.canSee(n))) })).filter((c) => c.items.length);
    const total = groups.reduce((a, c) => a + c.items.length, 0);
    const scored = PARTS.filter(([k]) => sc.parts[k] != null).length;
    const panel = (c) => `<section class="hub-c" data-k="${c.k}" aria-labelledby="hub-h-${c.k}">
        <header class="hub-ch"><span class="hub-code">${c.code}</span><h2 id="hub-h-${c.k}">${esc(c.label)}</h2><span class="hub-cnt num" aria-label="${c.items.length} functions">${c.items.length}</span></header>
        <ul class="hub-ns">${c.items.map((n) => {
          const [txt, st] = status(n, s, sc);
          return `<li><a class="hub-n" href="#${n}" data-route="${n}" title="${esc(desc(n))}"><span class="hub-ic">${icon(OS.views[n].icon, 17)}</span><span class="hub-t"><b>${esc(title(n))}</b><small>${esc(txt)}</small></span><i class="hub-dot st-${st}" aria-hidden="true"></i></a></li>`;
        }).join('')}</ul>
      </section>`;
    return `${OS.ui.head('Myo hub', 'Every function, one living cell', 'Myo is the intelligence at the centre. Each connection opens a part of the app, and the ring shows your five systems.',
        `<div class="hstat"><span>Functions linked</span><b class="num">${total}</b></div><div class="hstat"><span>Systems scored</span><b class="num">${scored}/5</b></div>`)}
      ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
      <div class="hub-wrap"><section class="hub-stage" aria-label="Myo hub: every function of the app">
        <svg class="hub-wires" aria-hidden="true"></svg>
        <div class="hub-q">${icon('search', 16)}<label class="sr" for="hub-q">Find a function</label><input id="hub-q" type="search" placeholder="Find any function" autocomplete="off" spellcheck="false" enterkeyhint="go"><kbd class="hub-kbd" aria-hidden="true">Ctrl K</kbd></div>
        <nav class="hub-col hub-l" aria-label="Body, recovery and data">${groups.filter((c) => c.side === 'l').map(panel).join('')}</nav>
        <div class="hub-core">
          <div class="hub-ringbox">${rings(sc)}<a class="hub-cell" href="#coach" aria-label="Talk to Myo"><canvas id="hub-av" aria-hidden="true"></canvas></a></div>
          <div class="hub-meta"><b>MYO</b><span class="hub-st" data-st="${OS.Avatar ? OS.Avatar.state : 'idle'}"><i></i>${OS.Avatar ? OS.Avatar.label() : 'Online'}</span></div>
          <ul class="hub-parts" aria-label="Your five systems">${PARTS.map(([k, l, c]) => `<li><i style="background:${c}"></i>${l} <b>${OS.dash(sc.parts[k] == null ? null : Math.round(sc.parts[k]))}</b></li>`).join('')}</ul>
          <div class="hub-mk"><span>Myo Score</span><b class="num">${OS.dash(sc.mk)}</b><span>Readiness</span><b class="num">${OS.dash(sc.readiness)}</b></div>
          <a class="btn hub-talk" href="#coach">${icon('coach', 16)}<span>Talk to Myo</span></a>
        </div>
        <nav class="hub-col hub-r" aria-label="Your day, training and life">${groups.filter((c) => c.side === 'r').map(panel).join('')}</nav>
      </section></div>
      <p class="fine">Status lines come from your data on this device${s.sample ? ', which is the sample member until you start with your own' : ''}. Machine feeds stay samples until Merakinetics hardware pairs.</p>`;
  }

  /* ── traces: from the ring to each panel, with 45° bends, vias, a terminal pad and a short branch ── */
  const f1 = (n) => n.toFixed(1);
  function stub(p, i, stacked) {
    const len = 9 + (i % 3) * 6, dir = i % 2 ? -1 : 1;
    const x2 = p[0] + (stacked ? len : 0), y2 = p[1] + (stacked ? 0 : dir * len);
    return `<path class="hub-stub" d="M${f1(p[0])} ${f1(p[1])}L${f1(x2)} ${f1(y2)}"/><circle class="hub-term" cx="${f1(x2)}" cy="${f1(y2)}" r="2"/>`;
  }
  function wires(st, svg, motion) {
    const R = st.getBoundingClientRect();
    if (!R.width) return;
    const box = st.querySelector('.hub-ringbox').getBoundingClientRect();
    const cx = box.left - R.left + box.width / 2, cy = box.top - R.top + box.height / 2, rr = box.width * 0.4825;
    const stacked = getComputedStyle(st).getPropertyValue('--hub-stacked').trim() === '1';
    svg.setAttribute('viewBox', `0 0 ${Math.round(R.width)} ${Math.round(R.height)}`);
    let out = '';
    st.querySelectorAll('.hub-c').forEach((c, i) => {
      const b = c.getBoundingClientRect(), k = c.dataset.k, ay = b.top - R.top + 22;
      let pts;
      if (stacked) {
        // left out of the ring to the bus in the gutter, down the bus, then into the panel
        const bx = 14, ax = b.left - R.left, sx = cx - rr;
        pts = [[sx, cy], [bx + 10, cy], [bx, cy + 10], [bx, ay - 10], [bx + 10, ay], [ax, ay]];
      } else {
        const left = b.left + b.width / 2 < R.left + cx, ax = left ? b.right - R.left : b.left - R.left, sg = left ? 1 : -1;
        const ang = Math.atan2(ay - cy, ax - cx), sx = cx + Math.cos(ang) * rr, sy = cy + Math.sin(ang) * rr;
        const s1x = sx + Math.cos(ang) * 14, s1y = sy + Math.sin(ang) * 14, dy = ay - s1y, run = Math.abs(s1x - ax);
        if (run > Math.abs(dy) + 30) { const x1 = ax + sg * (Math.abs(dy) + 16); pts = [[sx, sy], [s1x, s1y], [x1, s1y], [x1 - sg * Math.abs(dy), ay], [ax, ay]]; }
        else { const mx = (s1x + ax) / 2; pts = [[sx, sy], [s1x, s1y], [mx, s1y], [mx, ay], [ax, ay]]; }
      }
      const d = 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L'), end = pts[pts.length - 1], knee = pts[2];
      out += `<g data-k="${k}"><path class="hub-wg" d="${d}"/><path class="hub-w" d="${d}"/>
        <circle class="hub-via" cx="${f1(pts[1][0])}" cy="${f1(pts[1][1])}" r="2.6"/><circle class="hub-via" cx="${f1(knee[0])}" cy="${f1(knee[1])}" r="2.2"/>
        <rect class="hub-pad" x="${f1(end[0] - 3)}" y="${f1(end[1] - 3)}" width="6" height="6"/>${stub(knee, i, stacked)}
        ${motion ? `<circle class="hub-pulse" r="2.4"><animateMotion dur="${(2.8 + (i % 3) * 0.7).toFixed(1)}s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>` : ''}</g>`;
    });
    svg.innerHTML = out;
  }

  function mount(root) {
    const st = root.querySelector('.hub-stage');
    if (!st) return;
    const svg = st.querySelector('.hub-wires'), q = st.querySelector('#hub-q');
    const motion = !((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-fx') === 'calm');
    const stopAv = OS.Avatar ? OS.Avatar.mount(st.querySelector('#hub-av')) : () => {};
    const unsub = OS.Avatar ? OS.Avatar.on((x) => { const el = st.querySelector('.hub-st'); if (el) { el.dataset.st = x; el.lastChild.textContent = OS.Avatar.label(x); } }) : () => {};
    let raf = 0;
    const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; wires(st, svg, motion); }); };
    const ro = window.ResizeObserver ? new ResizeObserver(queue) : null;
    if (ro) ro.observe(st); else window.addEventListener('resize', queue);
    wires(st, svg, motion);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue).catch(() => {});

    // light the connection under the pointer or keyboard focus, and send a burst through the cell
    let lit = null;
    const light = (k) => {
      if (k === lit) return; lit = k;
      st.querySelectorAll('.hub-c').forEach((c) => c.classList.toggle('on', c.dataset.k === k));
      svg.querySelectorAll('g[data-k]').forEach((g) => g.classList.toggle('on', g.dataset.k === k));
      if (k && OS.Avatar && OS.Avatar.burst) OS.Avatar.burst();
    };
    const over = (e) => { const c = e.target.closest && e.target.closest('.hub-c'); light(c ? c.dataset.k : null); };
    st.addEventListener('pointerover', over);
    st.addEventListener('focusin', over);
    st.addEventListener('pointerleave', () => light(null));

    // find: dim what doesn't match; Enter opens the first match
    const filter = () => {
      const v = q.value.trim().toLowerCase(); let first = null;
      st.classList.toggle('filtering', !!v);
      st.querySelectorAll('.hub-n').forEach((a) => {
        const hit = !v || a.textContent.toLowerCase().includes(v) || desc(a.dataset.route).toLowerCase().includes(v);
        a.classList.toggle('hit', !!v && hit); a.classList.toggle('miss', !!v && !hit);
        if (v && hit && !first) first = a;
      });
      st.querySelectorAll('.hub-c').forEach((c) => c.classList.toggle('miss', !!v && !c.querySelector('.hub-n.hit')));
      svg.querySelectorAll('g[data-k]').forEach((g) => { const c = st.querySelector(`.hub-c[data-k="${g.dataset.k}"]`); g.classList.toggle('miss', !!(c && c.classList.contains('miss'))); });
      return first;
    };
    q.addEventListener('input', filter);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const a = filter(); if (a) { e.preventDefault(); location.hash = a.dataset.route; } }
      else if (e.key === 'Escape' && q.value) { e.stopPropagation(); q.value = ''; filter(); }
    });
    return () => { stopAv(); unsub(); if (ro) ro.disconnect(); else window.removeEventListener('resize', queue); if (raf) cancelAnimationFrame(raf); };
  }

  OS.register('myo', { title: 'Myo hub', icon: 'myo', render, mount });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — REPORT: a one-page summary to keep, print or share with a clinician ═══
   Built from the member's own data on this device. It lists results and Myo's plan; it is not a diagnosis.
   The print stylesheet in index.html hides the app chrome so this page prints on its own. */
(function () {
  'use strict';
  const { esc, dayKey, protocol, targets, dash } = OS;
  const PARTS = [['biology', 'Biology'], ['recovery', 'Recovery'], ['training', 'Training'], ['nutrition', 'Fuel'], ['life', 'Life']];

  function render(s, sc) {
    const p = s.profile, k = dayKey(), fmtR = OS.ui.fmtR;
    const who = p.name || (OS.auth && OS.auth.user && OS.auth.user.email) || (s.sample ? 'Sample member' : 'Member');
    const labs = sc.markers.filter((x) => x.e.score != null);
    const items = protocol(s, sc), done = s.protocolDone[k] || {};
    const vt = s.vitals || {}, tg = targets(p);
    const since = OS.dayKey(OS.addDays(new Date(), -28)), sessions = (s.training.log || []).filter((l) => l.date >= since).length;
    const generated = new Date().toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const row = ({ m, e }) => `<tr class="st-${e.status}"><th scope="row">${esc(m.name)}</th><td class="num">${esc(m.value)}</td><td>${esc(m.unit)}</td><td>${esc(fmtR(m.optimal))}</td><td>${esc(fmtR(OS.peakOf(m)))}</td><td>${OS.pill(e.status, e.label)}</td></tr>`;
    return `${OS.ui.head('Report', 'Your Myo summary', 'One page to keep, print or share with a clinician. It lists your data and Myo’s plan, and it is not a diagnosis.', '<button class="btn" data-act="report-print">Print or save as PDF</button>')}
      ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
      <article class="card report" aria-label="Myo summary">
        <header class="rp-h"><div class="rp-brand"><b>Myo</b><span>built on Myokinetics OS</span></div>
          <dl class="rp-who"><dt>Member</dt><dd>${esc(who)}</dd><dt>Age · sex</dt><dd>${esc(p.age)} · ${p.sex === 'F' ? 'Female' : 'Male'}</dd><dt>Generated</dt><dd>${esc(generated)}</dd><dt>Labs dated</dt><dd>${s.labsDate ? esc(OS.fmtDate(s.labsDate)) : '—'}</dd></dl></header>
        ${sc.redFlags.length ? `<section class="rp-flags" role="note"><h2>Results Myo has paused plans for</h2><ul>${sc.redFlags.map((f) => `<li><b>${esc(f.name)} ${esc(f.value)} ${esc(f.unit)}</b></li>`).join('')}</ul><p class="small">Outside the range Myo plans around. Myo has not interpreted them.</p></section>` : ''}
        <section class="rp-scores" aria-label="Scores">
          <div><span>Myo Score</span><b class="num">${dash(sc.mk)}</b></div><div><span>Readiness</span><b class="num">${dash(sc.readiness)}</b></div>
          ${PARTS.map(([key, l]) => `<div><span>${l}</span><b class="num">${dash(sc.parts[key] == null ? null : Math.round(sc.parts[key]))}</b></div>`).join('')}
        </section>
        <section><h2>Lab results</h2>${labs.length ? `<div class="tbl-wrap"><table class="rp-tbl"><thead><tr><th scope="col">Marker</th><th scope="col">Result</th><th scope="col">Unit</th><th scope="col">Optimal</th><th scope="col">Peak</th><th scope="col">Status</th></tr></thead><tbody>${labs.map(row).join('')}</tbody></table></div>` : '<p class="muted">No lab results yet.</p>'}</section>
        <div class="rp-2">
          <section><h2>Vitals and sleep</h2><dl class="dl"><dt>Resting heart rate</dt><dd>${dash(vt.rhr)} bpm</dd><dt>HRV</dt><dd>${dash(vt.hrv)} ms</dd><dt>Sleep last night</dt><dd>${dash(vt.sleepH)} h</dd><dt>Sleep score</dt><dd>${dash(vt.sleepScore)}</dd><dt>Source</dt><dd>${esc(vt.src || (vt.rhr == null ? 'None connected' : s.sample ? 'Sample data' : 'Entered'))}</dd></dl></section>
          <section><h2>Training and fuel</h2><dl class="dl"><dt>Program</dt><dd>${esc(s.training.program.name)}</dd><dt>Sessions, last 28 days</dt><dd>${sessions}</dd><dt>Daily energy target</dt><dd>${tg.kcal} kcal</dd><dt>Protein target</dt><dd>${tg.p} g</dd><dt>Water target</dt><dd>${tg.water} ml</dd></dl></section>
        </div>
        <section><h2>Today’s protocol</h2><ul class="rp-list">${items.map((i) => `<li><span class="rp-chk" aria-label="${done[i.id] ? 'Done' : 'Not done'}">${done[i.id] ? '✓' : ''}</span><b>${esc(i.title)}</b><span class="muted small"> · ${esc(i.time)}</span></li>`).join('')}</ul></section>
        <p class="fine rp-terms">${esc(OS.TERMS)}</p>
      </article>`;
  }
  OS.act('report-print', () => window.print());
  OS.register('report', { title: 'Report', icon: 'report', render });
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — YOUR DATA RIGHTS: download a copy, restore from a copy, delete everything ═══
   Download: a JSON file of everything Myo stores for the member (photos and scans stay in IndexedDB and
   are not in it). Restore: accepts that file, or a raw state, after a check and a confirmation.
   Delete: this device (state, settings, photos, scans) and, when signed in, the Myo account through the
   delete_my_account() database function, which cascades to every member table. Two steps, no undo. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  let step = null, pending = null, msg = '', busy = false;
  const LS_PREFIX = /^(myo|myokinetics)/, KEEP = new Set(['myo-look']);
  const IDB = ['mk-imaging', 'mk-scan', 'myo-skin'];

  function exportJSON() {
    const u = OS.auth && OS.auth.user;
    return JSON.stringify({
      app: 'Myo', format: 'myo-export', formatVersion: 1, version: OS.VERSION, exportedAt: new Date().toISOString(),
      account: u ? { id: u.id, email: u.email || null } : null,
      note: 'Everything Myo stores for you. Progress photos and imaging scans stay in your browser and are not in this file.',
      state: OS.state,
      mind: OS.mind ? OS.mind.read() : null,
      areas: OS.areas ? OS.areas.read() : null,
      dna: OS.dna ? OS.dna.read() : null,
      start: window.MyoOnboard ? window.MyoOnboard.read() : null,
      neuro: OS.neuro ? OS.neuro.read() : null,
      market: OS.market ? OS.market.read() : null,
      compass: OS.compass ? OS.compass.read() : null,
      secretary: OS.secretary ? OS.secretary.read() : null,
      practice: OS.practice ? OS.practice.read() : null,
      beta: OS.beta ? OS.beta.read() : null,
      brainrec: OS.brainrec ? OS.brainrec.read() : null,
      moveanat: OS.moveanat ? OS.moveanat.read() : null,
      mindset: OS.mindset ? OS.mindset.read() : null,
      engine: OS.engine ? OS.engine.read() : null,
      gut: OS.gut ? OS.gut.read() : null,
      eatout: OS.eatout ? OS.eatout.read() : null,
      glp: OS.glp ? OS.glp.read() : null,
      wbscan: OS.wbscan ? OS.wbscan.read() : null,
      watch: OS.watch ? OS.watch.read() : null,
      fhirlink: OS.adopt ? OS.adopt.read() : null,
      office: OS.office ? OS.office.read() : null,
      partners: OS.partners ? OS.partners.read() : null,
      consult: OS.consult ? OS.consult.read() : null,
      techlab: OS.techlab ? OS.techlab.read() : null,
      twinsec: OS.twinsec ? OS.twinsec.read() : null,
      design: OS.design ? OS.design.read() : null,
      afterdeath: OS.afterdeath ? OS.afterdeath.read() : null,
      biomech: OS.biomech ? OS.biomech.read() : null,
      emotions: OS.emotions ? OS.emotions.read() : null
    }, null, 2);
  }
  async function download() {
    const json = exportJSON(), name = `myo-data-${OS.dayKey()}.json`, dl = OS.caps && OS.caps.downloads;
    if (dl) { try { await dl.save({ filename: name, data: json }); OS.toast('Saved your data file'); } catch { /* declined */ } return; }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast('Downloaded your data file');
  }
  // a file is accepted only if it looks like Myo state
  function parse(text) {
    let j; try { j = JSON.parse(text); } catch { throw new Error("That file isn't valid JSON."); }
    const st = j && j.format === 'myo-export' ? j.state : j;
    const ok = st && st.v === 4 && Array.isArray(st.markers) && st.profile && st.training && st.nutrition && st.life;
    if (!ok) throw new Error("That file isn't a Myo data file.");
    return { state: st, at: j.exportedAt || st._savedAt || null, mind: j && j.format === 'myo-export' && j.mind && typeof j.mind === 'object' ? j.mind : null, areas: j && j.format === 'myo-export' && j.areas && typeof j.areas === 'object' ? j.areas : null, start: j && j.format === 'myo-export' && j.start && typeof j.start === 'object' ? j.start : null, neuro: j && j.format === 'myo-export' && j.neuro && typeof j.neuro === 'object' ? j.neuro : null, market: j && j.format === 'myo-export' && j.market && typeof j.market === 'object' ? j.market : null, compass: j && j.format === 'myo-export' && j.compass && typeof j.compass === 'object' ? j.compass : null, secretary: j && j.format === 'myo-export' && j.secretary && typeof j.secretary === 'object' ? j.secretary : null, practice: j && j.format === 'myo-export' && j.practice && typeof j.practice === 'object' && Array.isArray(j.practice.log) ? j.practice : null, beta: j && j.format === 'myo-export' && j.beta && typeof j.beta === 'object' ? j.beta : null, brainrec: j && j.format === 'myo-export' && j.brainrec && typeof j.brainrec === 'object' ? j.brainrec : null, moveanat: j && j.format === 'myo-export' && j.moveanat && typeof j.moveanat === 'object' ? j.moveanat : null, mindset: j && j.format === 'myo-export' && j.mindset && typeof j.mindset === 'object' ? j.mindset : null, engine: j && j.format === 'myo-export' && j.engine && typeof j.engine === 'object' ? j.engine : null, gut: j && j.format === 'myo-export' && j.gut && typeof j.gut === 'object' ? j.gut : null, eatout: j && j.format === 'myo-export' && j.eatout && typeof j.eatout === 'object' ? j.eatout : null, glp: j && j.format === 'myo-export' && j.glp && typeof j.glp === 'object' ? j.glp : null, wbscan: j && j.format === 'myo-export' && j.wbscan && typeof j.wbscan === 'object' ? j.wbscan : null, watch: j && j.format === 'myo-export' && j.watch && typeof j.watch === 'object' ? j.watch : null, fhirlink: j && j.format === 'myo-export' && j.fhirlink && typeof j.fhirlink === 'object' ? j.fhirlink : null, office: j && j.format === 'myo-export' && j.office && typeof j.office === 'object' ? j.office : null, partners: j && j.format === 'myo-export' && j.partners && typeof j.partners === 'object' ? j.partners : null, consult: j && j.format === 'myo-export' && j.consult && typeof j.consult === 'object' ? j.consult : null, techlab: j && j.format === 'myo-export' && j.techlab && typeof j.techlab === 'object' ? j.techlab : null, twinsec: j && j.format === 'myo-export' && j.twinsec && typeof j.twinsec === 'object' ? j.twinsec : null, dna: j && j.format === 'myo-export' && j.dna && typeof j.dna === 'object' && j.dna.g ? j.dna : null };
  }

  function card(s) {
    const signed = !!(OS.auth && OS.auth.user);
    let confirm = '';
    if (step === 'restore' && pending) {
      const n = pending.state.markers.filter(OS.hasValue).length;
      confirm = `<div class="confirm" role="group" aria-label="Restore from file"><p><b>Replace your data with this file?</b> It holds ${n} lab result${n === 1 ? '' : 's'}${pending.at ? `, saved ${esc(new Date(pending.at).toLocaleDateString())}` : ''}. Everything Myo stores now is replaced${signed ? ', here and in your Myo account' : ''}.</p>
        <div class="row"><button class="btn" data-act="rights-restore-go">Replace with the file</button><button class="btn ghost" data-act="rights-cancel">Cancel</button></div></div>`;
    } else if (step === 'delete') {
      confirm = `<div class="confirm danger-zone" role="group" aria-label="Delete everything"><p><b>Delete everything?</b> This removes your data, settings, progress photos and scans from this browser${signed ? ', and deletes your Myo account with its cloud copy, wearable connections and Ingest API keys' : ''}. You can't undo it. Download a copy first if you might want it.</p>
        <div class="row"><button class="btn danger" data-act="rights-delete-go" ${busy ? 'disabled' : ''}>${busy ? 'Deleting…' : signed ? 'Delete my account and data' : 'Delete my data'}</button><button class="btn ghost" data-act="rights-cancel">Keep everything</button></div></div>`;
    }
    return `<section class="card rights" id="rights">
      <div class="card-h"><h2>Your data rights</h2><span class="muted small">Download, restore or delete, any time</span></div>
      <p class="small">Myo keeps your data on this device${signed ? ' and in your private Myo account row' : ''}. Photos and scans never leave this browser. Read the <a href="privacy.html">privacy policy</a> and <a href="terms.html">terms</a>.</p>
      <div class="row">
        <button class="btn ghost" data-act="data-export">${icon('download', 16)} Download my data</button>
        <label class="btn ghost rights-file">${icon('upload', 16)} Restore from a file<input type="file" accept="application/json,.json" data-change="rights-file" class="sr"></label>
        <button class="btn ghost danger-t" data-act="rights-delete">${signed ? 'Delete my account' : 'Delete my data'}</button>
      </div>
      ${OS.analytics ? OS.analytics.row() : ''}
      ${confirm}
      ${msg ? `<p class="acct-err" role="alert">${esc(msg)}</p>` : ''}
    </section>`;
  }

  async function wipeDevice() {
    try { Object.keys(localStorage).filter((k) => LS_PREFIX.test(k) && !KEEP.has(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* none */ }
    try { Object.keys(sessionStorage).filter((k) => LS_PREFIX.test(k)).forEach((k) => sessionStorage.removeItem(k)); } catch { /* none */ }
    await Promise.all(IDB.map((n) => new Promise((r) => { try { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); } catch { r(); } })));
    if (OS.Persist.ref) { try { await OS.Persist.ref.delete(); } catch { /* Claude account copy */ } }
  }

  OS.act('data-export', () => download());
  OS.act('rights-cancel', () => { step = null; pending = null; msg = ''; OS.render(); });
  OS.act('rights-delete', () => { step = 'delete'; msg = ''; OS.render(); const b = document.querySelector('[data-act="rights-delete-go"]'); if (b) b.focus(); });
  OS.change('rights-file', (el) => {
    const f = el.files && el.files[0]; el.value = '';
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) { msg = 'That file is too large to be a Myo data file.'; return OS.render(); }
    f.text().then((t) => { pending = parse(t); step = 'restore'; msg = ''; OS.render(); }).catch((e) => { msg = e.message; step = null; OS.render(); });
  });
  OS.act('rights-restore-go', () => {
    if (!pending) return;
    const st = pending.state; st._savedAt = Date.now();
    if (pending.mind) { try { localStorage.setItem('myo-mind', JSON.stringify(pending.mind)); } catch { /* private mode */ } }
    if (pending.areas) { try { localStorage.setItem('myo-areas', JSON.stringify(pending.areas)); } catch { /* private mode */ } }
    if (pending.neuro) { try { localStorage.setItem('myo-neuro', JSON.stringify(pending.neuro)); } catch { /* private mode */ } }
    if (pending.market) { try { localStorage.setItem('myo-market', JSON.stringify(pending.market)); } catch { /* private mode */ } }
    if (pending.compass) { try { localStorage.setItem('myo-compass', JSON.stringify(pending.compass)); } catch { /* private mode */ } }
    if (pending.dna) { try { localStorage.setItem('myo-dna', JSON.stringify(pending.dna)); if (OS.dna) OS.dna.write(pending.dna); } catch { /* private mode */ } }
    if (pending.secretary) { try { localStorage.setItem('myo-secretary', JSON.stringify(pending.secretary)); } catch { /* private mode */ } }
    if (pending.practice) { try { localStorage.setItem('myo-practice', JSON.stringify(pending.practice)); } catch { /* private mode */ } }
    if (pending.beta) { try { localStorage.setItem('myo-beta', JSON.stringify(pending.beta)); } catch { /* private mode */ } }
    ['brainrec', 'moveanat', 'mindset', 'engine', 'gut', 'eatout', 'glp', 'wbscan', 'watch', 'fhirlink', 'office', 'partners', 'consult', 'techlab', 'twinsec'].forEach((k) => { if (pending[k]) { try { localStorage.setItem(`myo-${k}`, JSON.stringify(pending[k])); } catch { /* private mode */ } } });
    if (pending.start && window.MyoOnboard) { const c = window.MyoOnboard.clean(pending.start); if (c.goals.length) window.MyoOnboard.write(Object.assign({}, pending.start, c)); }
    OS.state = st; step = null; pending = null;
    OS.Persist.save(OS.state); OS.go('today'); OS.toast('Restored your data from the file');
  });
  OS.act('rights-delete-go', async () => {
    if (busy) return;
    busy = true; msg = ''; OS.render();
    try {
      if (OS.auth && OS.auth.user && OS.auth.deleteAccount) await OS.auth.deleteAccount();
    } catch (e) { busy = false; msg = (e && e.message) || "Your account couldn't be deleted. Nothing was removed; try again."; return OS.render(); }
    OS.Persist.cloud = null; clearTimeout(OS.Persist.timer);
    await wipeDevice();
    location.hash = 'welcome';
    location.reload();
  });

  OS.on('route', (n) => { if (n !== 'profile' && !busy) { step = null; pending = null; msg = ''; } });
  OS.rights = { card, exportJSON, parse };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FIND: one search for every page and the common actions (Ctrl+K, ⌘K or /) ═══
   A modal combobox: type to filter, arrows to move, Enter to open, Esc to close. Focus returns to
   where it was. Pages come from the registered views, so new pages appear here on their own. */
(function () {
  'use strict';
  const { esc, icon } = OS;
  const ACTIONS = [
    { t: 'Send beta feedback', d: 'Report a bug, something confusing or an idea', ic: 'send', go: 'beta', kw: 'feedback bug report problem issue idea beta crash broken wrong' },
    { t: 'Start a practice session', d: 'Meditation, yoga, breath and sound', ic: 'mind', go: 'practice', kw: 'meditate meditation yoga breathe breathing calm relax sound bowls' },
    { t: 'Plan my recovery and performance tech', d: 'Performance tech: a 2-minute plan graded by evidence', ic: 'techlab', go: 'techlab', kw: 'biohacking biohack performance tech technology recovery center centre cryotherapy cryo red light pemf compression boots vibration plate neurofeedback hyperbaric sprint bike smart bike adaptive resistance ai strength breathing trainer body scan bioimpedance worth it membership iv drip iv therapy vitamin drip hydration drip ozone ozonated water ozone therapy molecular hydrogen hydrogen water hydrogen inhalation far infrared sauna infrared sauna emf emf-free shielding electromagnetic multiwave oscillator lakhovsky neuroacoustic biotuning sound bath tuning fork binaural beats sound therapy hrv scan heart rate variability cold plunge ice bath center menu' },
    { t: 'Open my health dashboard', d: 'Health dashboard: vitals, sleep stages, glucose, training load, biomarker trends and readiness on one screen', ic: 'dashboard', go: 'dashboard', kw: 'dashboard health dashboard overview monitor monitoring screen my numbers vitals readiness recovery sleep stages deep rem glucose cgm sensor training load acute chronic ratio biomarkers trends hrv heart rate blood pressure oxygen spo2 breathing steps' },
    { t: 'Talk to my twin secretary', d: 'Twin secretary: your hologram twin briefs your day, adds tasks, coaches and teaches', ic: 'twinsec', go: 'twinsec', kw: 'twin secretary hologram digital twin assistant life secretary personal assistant brief my day plan my day add task remind me coach me teach me voice talk' },
    { t: 'See my whole Life OS', d: 'Cell to corpse: stage of life, every system, how Myo learns', ic: 'lifeos', go: 'lifeos', kw: 'life os operating system life operating system cell to corpse lifespan life stage stages birth death end of life every system all systems wellness industry sectors blind spots what to add next overview' },
    { t: 'Log a dental check-up', d: 'Teeth and mouth: check-ups, gums, daily routine', ic: 'tooth', go: 'oral', kw: 'teeth tooth dental dentist check-up checkup gums gum bleeding floss flossing brushing toothache mouth ulcer dry mouth hygienist cleaning cavity decay' },
    { t: 'Ask the research', d: 'Search graded studies', ic: 'search', go: 'engine', kw: 'research search studies papers evidence pubmed europe pmc ask science question' },
    { t: 'Log a meal for your gut', d: 'Digestion lab: food, symptoms, breath', ic: 'gut', go: 'digest', kw: 'gut digestion bloating ibs fodmap breath test hydrogen methane sibo food intolerance lactose stool' },
    { t: 'Scan my body live', d: 'Live body scan: camera, sensors and devices read your body systems', ic: 'bodyscan', go: 'livescan', kw: 'scan body scan live scanner camera vitals heart rate breathing pulse balance tremor reaction voice skin mole spots bluetooth blood pressure oxygen' },
    { t: 'Export to Excel, Word or PowerPoint', d: 'Microsoft 365 files: your record as a workbook, a doctor summary or a slide deck', ic: 'office', go: 'office', kw: 'export excel word powerpoint outlook microsoft office 365 xlsx docx pptx spreadsheet document slides deck calendar contacts' },
    { t: 'Import an Excel or Word file', d: 'Microsoft 365 files: lab results, vitals, appointments and contacts', ic: 'upload', go: 'office', kw: 'import excel word outlook spreadsheet lab results csv xlsx docx ics vcf calendar contacts upload file' },
    { t: 'Longevity consulting', d: 'Grade a longevity program, run the member journey, check outcomes and claims', ic: 'consult', go: 'consult', kw: 'longevity consulting consultant consult clinic clinics longevity clinic deep health program executive physical concierge med spa wellness center operator operations program audit test menu biomarkers member journey outcomes cohort claims marketing compliance ftc economics pricing margin break even pilot' },
    { t: 'Partners and marketplaces', d: 'Where Myo can be listed, partner marketplaces and a ranked growth plan', ic: 'partners', go: 'partners', kw: 'partners partnership marketplace marketplaces app store listing appsource aws salesforce epic showroom partner program market share growth' },
    { t: 'Connect my health record', d: 'Myo for organizations: SMART on FHIR sign-in at your health system', ic: 'link', go: 'adopt', kw: 'connect health record hospital ehr epic mychart patient portal fhir smart import records doctor' },
    { t: 'Any recalls on my medicines?', d: 'Live learning: recalls matched on this device', ic: 'alert', go: 'watch', kw: 'recall recalls fda medicine supplement device safety alert lot' },
    { t: 'What\'s new in research', d: 'Live learning: new studies, trials and clearances', ic: 'stream', go: 'watch', kw: 'new research latest studies news updates trials clinical trials industry companies fda clearance retraction' },
    { t: 'Thinking about a full-body scan?', d: 'Whole-body scans: decide and compare', ic: 'imaging', go: 'wbscan', kw: 'full body scan whole body mri scan screening compare providers' },
    { t: 'Check a restaurant menu', d: 'Best dishes for your goals', ic: 'fuel', go: 'eatout', kw: 'restaurant menu takeaway takeout delivery eating out order dinner lunch' },
    { t: 'Do a mindset rep', d: 'Test a belief, plan a real step', ic: 'target', go: 'mindset', kw: 'mindset belief beliefs limiting confidence self-doubt procrastination habit reframe affirmation' },
    { t: 'See inside a lift', d: 'Muscles, tendons and levers in motion', ic: 'atlas', go: 'moveanat', kw: 'anatomy lever moment arm biceps curl push-up calf raise squat hinge deadlift tendon' },
    { t: 'Open the Myo hub', d: 'Every function around the living cell', ic: 'myo', go: 'myo', kw: 'hub map all functions home neural' },
    { t: 'Talk to Myo', d: 'Ask the AI coach by voice or text', ic: 'coach', go: 'coach', kw: 'ai chat ask question voice' },
    { t: 'Import lab results', d: 'PDF, CSV or pasted values on Biology', ic: 'upload', go: 'biology', kw: 'labs blood test pdf csv upload biomarkers' },
    { t: 'Connect a wearable', d: 'Oura or WHOOP', ic: 'wearable', go: 'wearables', kw: 'oura whoop ring strap sync hrv' },
    { t: 'Log a meal', d: 'Protein, calories and water on Fuel', ic: 'fuel', go: 'fuel', kw: 'food protein calories eat water nutrition' },
    { t: 'Start a sleep study', d: '14 nights with a diary', ic: 'sleep', go: 'sleep', kw: 'sleep study diary insomnia' },
    { t: 'Sign in or sync', d: 'Your Myo account', ic: 'user', go: 'profile', kw: 'account login sign in sync email' },
    { t: 'Download my data', d: 'A JSON copy of everything Myo stores for you', ic: 'download', act: 'data-export', kw: 'export backup json data rights gdpr ccpa' },
    { t: 'Print my report', d: 'A one-page summary for you or your clinician', ic: 'report', go: 'report', kw: 'pdf print share clinician doctor summary' },
    { t: 'Privacy policy', d: 'How Myo handles your data', ic: 'shield', href: 'privacy.html', kw: 'privacy data policy hipaa' },
    { t: 'Terms of use', d: 'The rules for using Myo', ic: 'shield', href: 'terms.html', kw: 'terms legal conditions' }
  ];
  let open = false, sel = 0, results = [], back = null;

  // extra words people search with, per page
  const KW = {
    whole: 'whole you coverage every body system every part of life wheel of life life areas rate satisfaction balance map what is missing start here gaps',
    livescan: 'live body scan scanner scan my body full body scan health scan check up checkup camera face pulse heart rate breathing rate respiratory rate vitals vital signs balance sway tremor shaking hand steadiness reaction time tapping finger taps voice ahh phonation breath support skin mole moles spots mole mapping skin check abcde bluetooth blood pressure cuff oximeter oxygen spo2 scale weight thermometer temperature hrv strap input sensors devices',
    lungs: 'lungs breathing respiratory oxygen spo2 saturation breathlessness shortness of breath dyspnea mmrc cough wheeze asthma copd peak flow phlegm spirometry lung cancer screening',
    immune: 'immune immunity illness sick cold flu fever temperature infection rash allergy allergies vaccines vaccination crp inflammation white blood cells lymph nodes',
    gut: 'gut digestion digestive stomach bowel stool poop bristol constipation diarrhea diarrhoea bloating reflux heartburn ibs fibre fiber microbiome teeth gums dental dentist oral health colon',
    kidneys: 'kidneys kidney renal urine pee urinary bladder hydration water urine colour color egfr creatinine albumin acr uti infection stones incontinence pelvic floor prostate flow',
    senses: 'senses eyes eye vision sight amsler grid macular degeneration glaucoma eye exam optometrist ears hearing test hearing loss tinnitus ringing smell taste dizziness vertigo balance',
    sexual: 'sexual health reproductive sti std test testing hiv prep pep hpv vaccine cervical screening pap smear contraception birth control condoms erectile dysfunction libido desire consent fertility lgbtq',
    social: 'connection relationships friends family social loneliness lonely isolation purpose meaning worthwhile life satisfaction happiness ons wellbeing well-being nature outdoors play hobby volunteering faith spiritual spirituality religion community',
    substances: 'alcohol drinking drinks audit-c binge sober smoking cigarettes nicotine vaping vape quit smoking cannabis marijuana weed caffeine coffee addiction substance use recovery samhsa quitline',
    work: 'work job career burnout stress hours overtime shift work office desk sitting money finances financial stress debt bills budget savings insurance cost of care hsa fsa',
    family: 'family caregiving caregiver carer parent parenting children kids ageing parents elder care respite family health history advance directive',
    biology: 'labs blood tests biomarkers vitamin cholesterol apob', today: 'protocol plan daily dashboard score', body: '3d anatomy organs muscles life dashboard life stages lifespan timeline embryo childhood ageing my life in 3d log ring',
    sleep: 'insomnia apnea edf hypnogram', recovery: 'sauna cold plunge red light sonosphere sound breath', pt: 'rehab injury pain physio',
    imaging: 'dicom ct mri dexa scan', mirror: 'xray camera skull hands', function: 'reaction memory balance mood cognition tests',
    longevity: 'biological age phenoage vo2max healthspan', wearables: 'oura whoop ring strap hrv', training: 'workout program session sets',
    athlete: 'dna genetics crossfit runner powerlifter', ar: 'form camera pose movenet', machines: 'aps iso flow hardware bluetooth',
    gym: 'facility layout floor plan', fuel: 'food meals protein calories water nutrition', life: 'habits schedule goals mood',
    enhance: 'supplements stack peds', looks: 'skin physique face dermatology aesthetics', connect: 'integrations api devices fhir hl7 bluetooth vielight',
    augment: 'ascend implants exoskeleton tiers', system: 'architecture status version diagnostics install offline', profile: 'account sign in sync data delete export',
    coach: 'ai chat ask voice', myo: 'hub map all functions', report: 'pdf print clinician summary', welcome: 'intro setup start onboarding introduction video demo watch tour walkthrough',
    kitchen: 'food calories recipes meal prep plan shopping barcode supplements cook', motion: 'jump plyometrics vertical rsi drop squat valgus movement screen xr vector', biochem: 'metabolism pathways insulin lipids methylation thyroid biochemistry',
    face: 'face voice silent speech mouth lip reading whisper commands hands free camera pulse rppg heart rate blink expression facial cues noise noisy audio enhancement clear voice note q.ai qai', 
    scorecard: 'biomarker scorecard all markers 100 biomarkers results ranges retest when to retest next blood draw due overdue labs panel percentile where you sit tracking',
    journal: 'journal notes note diary write log thoughts tags hashtags links backlinks entries reflection questions for doctor obsidian',
    graph: 'health graph network connections links map obsidian graph view relationships nodes how my data connects',
    meds: 'medicines medications medication log pills tablets prescription doses dose tracker adherence refill pharmacy prescriber supplements reminder taken',
    record: 'health record intake medical history conditions medications medicines allergies family history vaccines surgery procedures lab panels cbc cmp metabolic panel lipids iron thyroid hormones estradiol progesterone lh fsh shbg prolactin dhea igf psa free t4 reverse t3 tpo kidney liver sodium potassium platelets intrinsic extrinsic exposome ancestry blood type chronotype apoe shift work alcohol smoking stress vitals blood pressure oxygen temperature waist',
    optimize: 'optimize optimise goals goal plan process fat loss lose weight muscle gain strength endurance longevity healthspan heart metabolic sleep stress mood energy focus hormone health brain menopause injury recovery protocol actions targets 12 weeks',
    learning: 'learning model progressive learning architecture bayesian baseline personal norms patterns responses stages adaptive how myo learns ai model',
    cancer: 'cancer screening early detection mammogram pap hpv colonoscopy fit stool test lung ct psa prostate breast cervical colorectal skin mole abcde lump warning signs tumor oncology brca lynch mced',
    secretary: 'secretary personal assistant life manager life admin tasks task list to do todo to-do inbox capture reminders errands chores responsibilities overdue deadlines bills due dates subscriptions renewals passport licence license insurance mot registration rent mortgage mental load overwhelm overwhelmed organise organize productivity gtd getting things done eisenhower matrix urgent important weekly review budget spending bank statement csv recurring payments cancel subscriptions emergency fund savings habits habit stacking if then cue brain dump',
    compass: 'goals goal setting goal setter life goals wish outcome obstacle plan woop if then plans values motivation habits life optimizer optimiser life design week plan planner weekly schedule calendar time management energy chronotype quantum annealing quantum optimisation optimization decisions decision making decide choice choose options pros and cons criteria weigh regret pre-mortem premortem 10 10 10 biases sunk cost loss aversion decision journal forecasting calibration future self',
    neuro: 'brain chemistry neuromodulators neurotransmitters dopamine serotonin noradrenaline norepinephrine acetylcholine endorphins oxytocin cortisol melatonin adenosine urges urge cravings craving addiction relapse habit habits change motivation intrinsic extrinsic behaviour behavior halt if then plans urge surfing rewire neuroplasticity gambling scrolling',
    market: 'marketplace market shop store buy tests blood test panel biomarkers lab test apob lpa cgm glucose sensor dexa vo2 max calcium score cac sleep apnea test dna genome microbiome cancer blood test supplements devices ring strap watch blood pressure cuff scale light box oximeter coach dietitian therapist physical therapist sleep specialist doctor sell vendor partner',
    aibio: 'ai in biology alphafold protein structure folding drug discovery drug design medicine molecules isomorphic labs cellgemma cell model gene expression cell sentence crispr cytokine car t cancer research deepmind',
    explorer: 'human body explorer h01 brain tissue cortex connectome neurons glia synapses myelin cortical layers blood vessels 3d electron microscopy neuroglancer harvard google gallery explore',
    learn: 'learn biology course lessons units quiz study cells dna genes proteins metabolism tissues systems immunity hormones muscle brain aging cancer biology labs explained review flashcards spaced sapient lesson attention',
    cases: 'case assessment assess member client coach provider intake review findings priorities plan referral sign off record agent qai evidence pubmed openfda medicine label adverse events', academy: 'academy training learn lessons course quiz practice cases certificate staff internal onboarding',
    insights: 'insights patterns correlations trends week review experiment n of 1 test what works analytics data does it work protocol proof is it working effect red light supplement medicine stemwave recovery before after baseline', cycle: 'cycle period menstrual menstruation pms ovulation fertile fertility luteal follicular cramps menopause perimenopause hot flush flashes night sweats women', env: 'environment weather air quality aqi pollution pm2.5 ozone uv sun heat index humidity wind chill cold pollen allergy outdoor', care: 'care team doctor clinician appointment visit calendar ics reminder routine schedule questions prep screening',
    food: 'food farm farming garden grow plant harvest crop pantry storage canning barcode scanner calorie calories scan additives e numbers ultra processed nova nutri score pesticides residues organic spray wash', biocompute: 'biocomputing biocomputer wetware organoid organoids organoid intelligence brain organoid living neurons neurons in a dish multi electrode array mea stimulation spikes dopamine reservoir computing finalspark neuroplatform biocompute api', brainai: 'brain inspired ai brain-inspired neuromorphic spiking neural network snn spikes stdp spike timing eligibility trace dopamine reward bcm homeostatic plasticity acetylcholine catastrophic forgetting continual learning robot brain embodied pruning myelination critical period oscen brain api',
    chip: 'myo chip needle free no needle skin patch dock wearable sensor neuromorphic event driven event-based spiking level crossing implant implantable sensor architecture hardware power battery protocol encryption firmware ota server api bluetooth nfc security regulatory fda', emergency: 'emergency sos help 911 999 112 first aid cpr aed defibrillator heart attack cardiac arrest stroke seizure choking allergy anaphylaxis epipen bleeding overdose naloxone asthma burn heat stroke hypothermia faint head injury crisis medical id',
    flow: 'blood flow blood pressure bp circulation doppler artery arteries vein veins venous arterial capillaries lymph perfusion velocity vascular pulse resistive pulsatility index', ultrasound: 'ultrasound sonography sonogram scanner probe capture hdmi measure caliper calibrate vascular fetal biometry', pregnancy: 'pregnancy pregnant baby fetus fetal due date edd lmp gestational age dating scan crl growth weight percentile trimester movements kicks midwife maternity', wave: 'stemwave stem wave shockwave acoustic wave eswt therapy tendon plantar heel tennis elbow pain sessions provider',
    brainrec: 'brain recordings eeg meg ieeg intracranial fmri fnirs brain scan brain waves alpha theta delta beta spectrogram edf bdf headband muse openbci foundation model universal brain model neural decoding sleep staging seizure neural data rights mental privacy model ready numpy npz export prepare tokens weights licence sizes',
    moveanat: 'movement anatomy anatomy lever levers moment arm torque muscle force tendon force biceps curl push-up pushup triceps calf raise achilles squat quadriceps patellar tendon hip hinge deadlift romanian hamstrings glutes biomechanics joint angle sticking point',
    techlab: 'performance tech biohacking biohack biohacker recovery center centre performance center gym technology machines cryotherapy cryo cold red light infrared pemf compression boots normatec vibration plate whole body vibration neurofeedback brain training hyperbaric chamber sprint bike reduced exertion rehit adaptive resistance eccentric flywheel breathing trainer inspiratory muscle training altitude hypoxic body scan bioimpedance bia massage gun robotic massage membership cost per visit does it work iv drip iv therapy vitamin drip hydration drip ozone ozonated water ozone therapy molecular hydrogen hydrogen water hydrogen inhalation far infrared sauna infrared sauna emf emf-free shielding electromagnetic multiwave oscillator lakhovsky neuroacoustic biotuning sound bath tuning fork binaural beats sound therapy hrv scan heart rate variability cold plunge ice bath center menu',
    dashboard: 'dashboard health dashboard overview monitor monitoring screen vitals readiness sleep stages glucose cgm training load acute chronic biomarkers trends hrv blood pressure spo2 oxygen breathing steps',
    twinsec: 'twin secretary hologram digital twin assistant life secretary personal assistant briefing plan my day tasks reminders coaching education life management voice talk ask dashboard data points blueprint genotype awareness conscious attention confidence blind spots chip docks',
    lifeos: 'life os operating system life operating system cell to corpse lifespan stages of life life stage every system body systems parts of life wellness industry sectors blind spots next best step loop overview everything',
    oral: 'teeth and mouth teeth tooth oral health dental dentist check-up checkup gums gum disease gingivitis periodontitis bleeding gums floss flossing brushing toothpaste fluoride toothache mouth ulcer dry mouth hygienist cleaning cavity decay mouth cancer knocked out tooth',
    engine: 'self-learning engine self learning learning model ai train training forecasts forecast predict prediction research library papers studies evidence curation refinery search open model card bandit',
    digest: 'digestion lab gut digestion bloating gas ibs irritable bowel fodmap low fodmap breath test breath tester hydrogen methane sibo food intolerance lactose fructose challenge reintroduction stool bristol',
    eatout: 'eating out restaurant restaurants takeaway takeout delivery menu order cuisine mexican indian italian pizza burgers sushi chinese thai',
    office: 'microsoft office 365 microsoft 365 excel word powerpoint outlook spreadsheet workbook document slides deck presentation xlsx docx pptx csv ics vcf vcard calendar contacts import export file files onedrive', consult: 'longevity consulting consultant clinic clinics longevity clinic deep health program executive physical concierge med spa wellness operator operations program audit test menu biomarkers panel member journey playbook sop outcomes cohort before after claims marketing copy ftc compliance economics pricing margin break even pilot b2b', partners: 'partners partner partnership partnerships marketplace marketplaces listing listings app store play store appsource azure aws salesforce appexchange google cloud epic showroom oracle athenahealth smart app gallery mindbody partner program referral revenue share market share growth plan go to market', adopt: 'organizations organisation business clinic clinics hospital ehr emr epic oracle cerner athenahealth app gallery marketplace marketplaces market markets insurer insurance health plan payer employer employers benefits gym gyms coach coaches team teams elder care home health research trial device makers lab labs pharmacy pilot b2b enterprise fhir smart on fhir hl7 interoperability export import standards us core blue button',
    watch: 'live learning live updates whats new what is new news latest research new studies retraction retracted clinical trials trials recruiting company companies industry sponsor recall recalls fda openfda device clearance 510k preprint preprints europe pmc clinicaltrials feed continuous',
    wbscan: 'whole-body scans whole body scan full body scan full-body mri whole body mri wbmri body scan screening mri ct scan compare providers incidental findings follow-up radiology',
    glp: 'weight-loss medicine weight loss medicine glp-1 glp1 semaglutide tirzepatide wegovy ozempic zepbound mounjaro injection side effects nausea muscle protein',
    mindset: 'mindset training mindset limiting beliefs belief self-doubt confidence procrastination putting things off fear avoidance habits self-talk reframe affirmation values if-then plan implementation intention woop visualisation visualization rehearsal growth mindset brain training rewire subconscious motivation',
    practice: 'mind-body practice meditation meditate mindfulness mindful yoga asana poses pose sun salutation stretch breathwork breathing breath box breathing cyclic sigh sighing slow breathing humming bee breath om chanting toning sound healing sound bath singing bowl bowls bells gong binaural beats music relaxation yoga nidra nsdr non-sleep deep rest body scan loving kindness metta compassion noting open awareness consciousness awareness attention mind wandering default mode network flow states of consciousness calm stress anxiety eight week course mbsr mbct',
    beta: 'beta program beta test tester testing feedback bug report bug problem issue broken crash idea suggestion missions what is not live known issues',
    doctor: 'doctor mode doctor clinician clinical physician medical professional review of systems history examination physical exam investigations tests reference range normal values chart medical chart print summary appointment cell tissue organ histology physiology pathology red flags dying death determination brain death post-mortem postmortem after death corpse autopsy rigor mortis livor mortis algor mortis decomposition donation', evidence: 'studies research pubmed trials science learning', score: 'myo score qr share record', mode: 'full screen dashboard scan neuro body surgery procedure', mind: 'mental health anxiety depression stress mood phq gad therapy crisis', heart: 'heart blood pressure bp hypertension cardiac cycle ecg ekg rhythm coronary angiography angiogram angio valves anatomy lub dub wiggers rao lao cath', stream: 'live sensors camera pulse ppg microphone heart sounds stethoscope breathing respiration bluetooth strap rr hrv pipeline stream inputs devices', logbook: 'log book timeline history symptoms journal notes events export csv diary', dna: 'dna plan genome genetics genes gene genotype raw data 23andme ancestrydna myheritage familytreedna living dna vcf snp rsid nutrigenomics mthfr apoe alzheimer lpa lp(a) vitamin d gene omega-3 fads1 fto weight gene lactose celiac coeliac gluten alcohol flush aldh2 caffeine cyp1a2 iron haemochromatosis hemochromatosis hfe factor v leiden clotting alpha-1 antitrypsin pharmacogenomics medicine genes cyp2c19 clopidogrel statin slco1b1 warfarin predisposition', symmetry: 'symmetry asymmetry imbalance imbalances left right weaker side dominant non-dominant nondominant handedness left-handed ambidextrous laterality cross-education unilateral single-leg balance sway finger tapping grip hop neuroplasticity plasticity rewire retrain motor imagery mirror therapy', exercises: 'exercise directory library exercises how to cues form check recommendations unilateral', neuromotor: 'neuromotor nervous system cns central nervous system readiness neural fatigue motor learning skill learning practice motor control adaptation two-state model savings velocity based training vbt bar speed rep counter reps velocity loss mean concentric velocity tempo range of motion smoothness sticking point imu accelerometer phone sensor emg electromyography muscle activation onset co-contraction median frequency muscle fatigue force plate countermovement jump cmj rsi modified rsi rfd jump height peak power cross education mental practice imagery sensing', bodycheck: 'full body check bmi body mass index healthy weight ideal weight body fat percentage lean mass ffmi fmi bmr resting energy metabolism tdee body surface area waist to height body roundness index bri metabolic syndrome physical condition physiological condition health check checkup check-up vital signs vitals blood pressure oxygen spo2 temperature breathing rate pulse fitness test sit to stand chair stand walking speed gait speed step test queens college vo2max grip strength sarcopenia balance', bodyscan: '3d body scan scanner scanning body scanner body measurements measure measuring girth girths circumference circumferences tape measure waist hips hip chest neck thigh calf upper arm biceps shoulders shoulder width waist to height waist to hip ratio whtr whr body shape figure silhouette photo photos front side camera timer lidar truedepth depth sensor 3d scanner point cloud mesh obj ply stl avatar digital twin anthropometry anthropometric body fat navy rfm inch loss', bodycomp: 'body composition smart scale hume pod bioimpedance bia dexa dxa body fat lean mass muscle visceral fat bone density t-score almi ffmi segmental apple health weight', twin: 'digital twin 3d avatar model simulation what if plan projection ai ask systems body', surgery: 'surgery operation procedure pre op prehab recovery wound red flags family status or board operating room checklist who time out counts turnover anaesthesia anesthesia', atlas: 'body atlas anatomy systems physiology education embryo fetus development newborn baby child teen puberty aging ageing life stages germ layers connections organs senses eyes ears vision hearing balance smell taste end of life dying death palliative hospice advance directive living will healthcare proxy organ donation body donation grief bereavement', bci: 'bci brain computer interface eeg neural neuro implant openbci cyton muse alpha decoder intent electrodes 10-20 edf bdf neurofeedback itr'
  };
  function index() {
    const pages = Object.keys(OS.views).filter((n) => OS.views[n].title && (!OS.canSee || OS.canSee(n))).map((n) => ({ t: OS.views[n].title, d: (OS.navDesc && OS.navDesc[n]) || '', ic: OS.views[n].icon, go: n, kw: `${n} ${KW[n] || ''}`, page: true }));
    return pages.concat(ACTIONS);
  }
  function search(q) {
    const v = q.trim().toLowerCase(), all = index();
    if (!v) return all.filter((x) => !x.page).concat(all.filter((x) => x.page)).slice(0, 12);
    return all.map((x, i) => {
      const t = x.t.toLowerCase(), rest = `${x.d} ${x.kw || ''}`.toLowerCase();
      const words = v.split(/\s+/);
      const ok = words.every((w) => t.includes(w) || rest.includes(w));
      const score = !ok ? 0 : (t.startsWith(v) ? 4 : t.includes(v) ? 3 : words.every((w) => t.includes(w)) ? 2 : 1) + (x.page ? 0.1 : 0);
      return { x, score, i };
    }).filter((r) => r.score).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, 12).map((r) => r.x);
  }

  function el() {
    let d = document.getElementById('pal');
    if (d) return d;
    d = document.createElement('div'); d.id = 'pal'; d.className = 'pal'; d.hidden = true;
    d.innerHTML = `<div class="pal-in" role="dialog" aria-modal="true" aria-label="Find in Myo">
      <div class="pal-q">${icon('search', 18)}<label class="sr" for="pal-in">Search pages and actions</label><input id="pal-in" role="combobox" aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" placeholder="Search pages and actions" autocomplete="off" spellcheck="false" enterkeyhint="go"><kbd>Esc</kbd></div>
      <ul id="pal-list" role="listbox" aria-label="Results"></ul>
      <p class="pal-foot" aria-hidden="true"><span>↑ ↓ move</span><span>Enter open</span><span>Esc close</span></p></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('#pal-in');
    inp.addEventListener('input', () => { sel = 0; paint(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); paint(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (results[sel]) run(results[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') e.preventDefault();   // one control: keep focus in the dialog
    });
    d.addEventListener('mousedown', (e) => { if (e.target === d) close(); });
    d.querySelector('#pal-list').addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) run(results[+li.dataset.i]); });
    return d;
  }
  function paint() {
    const d = el(), inp = d.querySelector('#pal-in'), list = d.querySelector('#pal-list');
    results = search(inp.value);
    list.innerHTML = results.length ? results.map((x, i) => `<li role="option" id="pal-o-${i}" data-i="${i}" aria-selected="${i === sel}"><span class="pal-ic">${icon(x.ic, 17)}</span><span class="pal-t"><b>${esc(x.t)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span><span class="pal-k">${x.page ? 'Page' : 'Action'}</span></li>`).join('')
      : '<li class="pal-none" role="presentation">Nothing matches. Try another word, like “labs” or “sleep”.</li>';
    inp.setAttribute('aria-activedescendant', results.length ? `pal-o-${sel}` : '');
    const cur = list.querySelector(`#pal-o-${sel}`); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function show() {
    if (open) return;
    const d = el(); back = document.activeElement; open = true; sel = 0;
    d.querySelector('#pal-in').value = ''; d.hidden = false; paint();
    setTimeout(() => d.querySelector('#pal-in').focus(), 0);
    const b = document.getElementById('pal-btn'); if (b) b.setAttribute('aria-expanded', 'true');
  }
  function close() {
    const d = document.getElementById('pal'); if (!d || !open) return;
    d.hidden = true; open = false;
    const b = document.getElementById('pal-btn'); if (b) b.setAttribute('aria-expanded', 'false');
    if (back && back.focus && document.contains(back)) try { back.focus(); } catch { /* gone */ }
  }
  function run(x) {
    close();
    if (x.go) OS.go(x.go);
    else if (x.act && OS.acts[x.act]) OS.acts[x.act](document.body);
    else if (x.href) location.href = x.href;
  }

  document.addEventListener('keydown', (e) => {
    const typing = e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? close() : show(); }
    else if (e.key === '/' && !typing && !open && !e.ctrlKey && !e.metaKey) { e.preventDefault(); show(); }
  });
  OS.act('find', () => show());
  OS.find = { open: show, close, search };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HOSTED AI: Myo AI on Myo's own web address, through the myo-ai function ═══
   Same shape as Claude's sample(): sample(messages, { tools, signal, onText }) → { text, truncated }.
   The server owns the system prompt and the tool definitions; this client streams one model turn per request,
   runs any tool calls here in the browser (they change only this member's data), and posts the results back,
   keeping each turn's content unchanged so the model's reasoning carries through the tool loop.
   Only signed-in members can use it. Inside Claude, Claude's own sample capability is used instead. */
(function () {
  'use strict';
  const IN_CLAUDE = !!(window.claude && window.claude.use);
  const endpoint = () => {
    const g = window.MYO_CONFIG || {};
    if (g.myoAi) return g.myoAi.replace(/\/+$/, '') + '/v1/chat';
    return OS.auth && OS.auth.url ? OS.auth.url.replace(/\/+$/, '') + '/functions/v1/myo-ai/v1/chat' : '';
  };
  const fail = (code, message) => Object.assign(new Error(message), { code });

  // the tool input must match the tool's schema before it runs (inputs stream in, so the server doesn't check them)
  function check(input, schema) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Tool input must be an object.');
    const props = (schema && schema.properties) || {};
    (schema && schema.required || []).forEach((k) => { if (input[k] == null || input[k] === '') throw new Error(`Missing ${k}.`); });
    Object.entries(input).forEach(([k, v]) => {
      const p = props[k]; if (!p) return;
      if (p.type === 'string' && typeof v !== 'string') throw new Error(`${k} must be text.`);
      if (p.type === 'number' && !Number.isFinite(Number(v))) throw new Error(`${k} must be a number.`);
      if (p.enum && !p.enum.includes(v)) throw new Error(`${k} must be one of ${p.enum.join(', ')}.`);
    });
  }

  // Server-Sent Events from the function: "text" deltas, then "done" with the final message, or "error"
  async function read(res, onDelta) {
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = '', done = null;
    for (;;) {
      const { value, done: end } = await reader.read();
      if (value) buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const ev = (/^event: (.*)$/m.exec(chunk) || [])[1], line = (/^data: (.*)$/m.exec(chunk) || [])[1];
        if (!ev || line == null) continue;
        let data; try { data = JSON.parse(line); } catch { continue; }
        if (ev === 'text') onDelta(data.t || '');
        else if (ev === 'done') done = data.message;
        else if (ev === 'error') throw fail(data.code || 'error', data.message || 'Myo AI failed.');
      }
      if (end) break;
    }
    if (!done) throw fail('unavailable', 'The answer was cut off. Try again.');
    return done;
  }

  async function sample(messages, { tools = [], signal, onText } = {}) {
    const url = endpoint();
    if (!url) throw fail('unavailable', "Myo AI isn't set up for this site.");
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
    const convo = messages.map((m) => ({ role: m.role, content: m.content }));
    let text = '';
    for (let round = 0; round < 6; round++) {
      const token = OS.auth && (await OS.auth.token());
      if (!token) throw fail('not_signed_in', 'Sign in on Profile to talk to Myo AI.');
      let res;
      try { res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: convo }), signal }); }
      catch (e) { if (signal && signal.aborted) throw fail('cancelled', 'Stopped.'); throw fail('unavailable', "Myo AI can't be reached from here right now."); }
      if (!res.ok) {
        let j = {}; try { j = await res.json(); } catch { /* not JSON */ }
        throw fail(j.code || (res.status === 429 ? 'rate_limited' : res.status === 401 ? 'not_signed_in' : 'unavailable'), j.message || `Myo AI answered ${res.status}.`);
      }
      const sep = text && !/\n\s*$/.test(text) ? '\n\n' : '';
      let first = true;
      const msg = await read(res, (d) => { text += (first ? sep : '') + d; first = false; if (onText) onText({ text, delta: d }); });
      const uses = (msg.content || []).filter((b) => b.type === 'tool_use');
      if (msg.stop_reason === 'refusal') return { text: text || "Myo can't help with that one. Ask about your training, labs, sleep, food or recovery.", truncated: false };
      if (msg.stop_reason !== 'tool_use' || !uses.length) return { text, truncated: msg.stop_reason === 'max_tokens' };
      convo.push({ role: 'assistant', content: msg.content });
      const results = await Promise.all(uses.map(async (u) => {
        try {
          const t = byName[u.name];
          if (!t) throw new Error(`Unknown tool ${u.name}.`);
          check(u.input, t.inputSchema);
          const out = await t.execute(u.input);
          return { type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(out == null ? { ok: true } : out) };
        } catch (e) { return { type: 'tool_result', tool_use_id: u.id, content: String((e && e.message) || e), is_error: true }; }
      }));
      convo.push({ role: 'user', content: results });
    }
    return { text, truncated: true };
  }
  sample.hosted = true;

  OS.myoAi = {
    // usable on a hosted copy for a signed-in member, with a project to call
    ready: () => !IN_CLAUDE && !!(OS.auth && OS.auth.user) && !!endpoint(),
    configured: () => !IN_CLAUDE && !!endpoint(),
    sample
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — KITCHEN: track food, cook, plan the week, log supplements, connect meal-prep partners ═══
   Food data: Open Food Facts (open database, crowd-sourced; search at search.openfoodfacts.org, nutrients per 100 g from
   world.openfoodfacts.org/api/v2/product). Only the search words or the barcode are sent; nothing about the member.
   Recipes are Myo's own, with macros per serving worked out from standard food tables (approximate).
   Meal-prep companies post meals to the Ingest API (POST /v1/meals, scope meals:write); they land in Fuel like any meal. */
(function () {
  'use strict';
  const { esc, icon, dayKey, addDays, targets, pill, uid, clamp } = OS;
  const TABS = [['track', 'Track'], ['recipes', 'Recipes'], ['plan', 'Week plan'], ['supps', 'Supplements'], ['partners', 'Meal-prep partners'], ['guide', 'How to track']];
  const SLOTS = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snack']];
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const K = { tab: 'track', q: '', hits: null, busy: false, err: '', pick: null, grams: 100, cook: null, step: 0, timer: null, scan: null };

  // ingredient: [name, qty, unit, aisle]; step: [text, timer seconds or 0]
  const RECIPES = [
    { id: 'oats', name: 'Overnight protein oats', serves: 1, min: 5, tags: ['Breakfast', 'Make ahead'], kcal: 550, p: 52, c: 61, f: 11,
      ing: [['Rolled oats', 50, 'g', 'Pantry'], ['Greek yogurt, 0%', 150, 'g', 'Dairy'], ['Whey protein', 30, 'g', 'Pantry'], ['Milk, 2%', 120, 'ml', 'Dairy'], ['Mixed berries', 80, 'g', 'Produce'], ['Chia seeds', 10, 'g', 'Pantry']],
      steps: [['Stir the oats, whey, chia and milk together in a jar until no powder is left.', 0], ['Fold in the yogurt, cover and refrigerate overnight, or at least 4 hours.', 0], ['Top with the berries in the morning. Eat cold.', 0]] },
    { id: 'sheetpan', name: 'Sheet-pan chicken, sweet potato and broccoli', serves: 2, min: 40, tags: ['Dinner', 'High protein'], kcal: 613, p: 69, c: 50, f: 14,
      ing: [['Chicken breast', 400, 'g', 'Protein'], ['Sweet potato', 400, 'g', 'Produce'], ['Broccoli', 300, 'g', 'Produce'], ['Olive oil', 15, 'ml', 'Pantry'], ['Paprika, garlic powder, salt', 1, 'pinch', 'Pantry']],
      steps: [['Heat the oven to 220 °C (425 °F).', 600], ['Cut the sweet potato into 2 cm cubes and the chicken into chunks. Toss with the oil and spices on a lined tray.', 0], ['Roast for 15 minutes.', 900], ['Add the broccoli, turn everything and roast 10 more minutes, until the chicken reaches 74 °C (165 °F) inside.', 600], ['Rest 3 minutes, then split into two portions.', 180]] },
    { id: 'salmon', name: 'Salmon, rice and greens bowl', serves: 1, min: 25, tags: ['Lunch', 'Omega-3'], kcal: 590, p: 36, c: 55, f: 21,
      ing: [['Salmon fillet', 150, 'g', 'Protein'], ['Rice, uncooked', 60, 'g', 'Pantry'], ['Baby spinach', 60, 'g', 'Produce'], ['Cucumber', 80, 'g', 'Produce'], ['Soy sauce, ginger, lime', 1, 'splash', 'Pantry']],
      steps: [['Rinse the rice and simmer it in 120 ml water, covered.', 900], ['Meanwhile bake the salmon at 200 °C (400 °F).', 720], ['Slice the cucumber and mix soy sauce, grated ginger and lime for the dressing.', 0], ['Build the bowl: rice, spinach, cucumber, salmon, dressing.', 0]] },
    { id: 'chili', name: 'Turkey and bean chili', serves: 4, min: 45, tags: ['Dinner', 'Batch cook'], kcal: 450, p: 38, c: 45, f: 13,
      ing: [['Lean ground turkey', 500, 'g', 'Protein'], ['Kidney beans, drained', 480, 'g', 'Pantry'], ['Crushed tomatoes', 800, 'g', 'Pantry'], ['Onion', 150, 'g', 'Produce'], ['Bell peppers', 200, 'g', 'Produce'], ['Olive oil', 10, 'ml', 'Pantry'], ['Chili powder, cumin, salt', 1, 'pinch', 'Pantry']],
      steps: [['Brown the turkey in the oil over medium-high heat, breaking it up.', 480], ['Add the chopped onion, peppers and spices; cook until soft.', 300], ['Add the tomatoes and beans, bring to a simmer and cook, stirring now and then.', 1500], ['Portion into four containers. Keeps 4 days in the fridge or 3 months frozen.', 0]] },
    { id: 'scramble', name: 'Egg and vegetable scramble with toast', serves: 1, min: 12, tags: ['Breakfast', 'Quick'], kcal: 480, p: 38, c: 42, f: 18,
      ing: [['Eggs', 3, '', 'Dairy'], ['Egg whites', 100, 'g', 'Dairy'], ['Spinach', 50, 'g', 'Produce'], ['Bell pepper', 50, 'g', 'Produce'], ['Wholegrain bread', 2, 'slices', 'Pantry']],
      steps: [['Soften the pepper and spinach in a non-stick pan for 2 minutes.', 120], ['Whisk the eggs and whites, pour in and stir gently until just set.', 180], ['Serve with the toast.', 0]] },
    { id: 'yogurt', name: 'Greek yogurt power bowl', serves: 1, min: 3, tags: ['Snack', 'No cook'], kcal: 565, p: 31, c: 72, f: 19,
      ing: [['Greek yogurt, 2%', 250, 'g', 'Dairy'], ['Granola', 40, 'g', 'Pantry'], ['Banana', 1, '', 'Produce'], ['Honey', 10, 'g', 'Pantry'], ['Walnuts', 10, 'g', 'Pantry']],
      steps: [['Spoon the yogurt into a bowl.', 0], ['Top with sliced banana, granola, walnuts and a drizzle of honey.', 0]] },
    { id: 'lentil', name: 'Lentil and quinoa salad with feta', serves: 2, min: 25, tags: ['Lunch', 'Vegetarian'], kcal: 540, p: 24, c: 63, f: 19,
      ing: [['Lentils, uncooked', 100, 'g', 'Pantry'], ['Quinoa, uncooked', 100, 'g', 'Pantry'], ['Feta', 60, 'g', 'Dairy'], ['Tomatoes and cucumber', 300, 'g', 'Produce'], ['Olive oil', 20, 'ml', 'Pantry'], ['Lemon', 1, '', 'Produce']],
      steps: [['Simmer the lentils in plenty of water until tender.', 1200], ['Cook the quinoa in 200 ml water, covered, then let it steam off the heat.', 900], ['Chop the vegetables; whisk the oil with lemon juice and salt.', 0], ['Toss everything with the feta. Split into two portions.', 0]] },
    { id: 'shake', name: 'Post-training recovery shake', serves: 1, min: 3, tags: ['Snack', 'After training'], kcal: 620, p: 50, c: 68, f: 18,
      ing: [['Whey protein', 40, 'g', 'Pantry'], ['Banana', 1, '', 'Produce'], ['Rolled oats', 30, 'g', 'Pantry'], ['Milk, 2%', 300, 'ml', 'Dairy'], ['Peanut butter', 15, 'g', 'Pantry']],
      steps: [['Blend everything for 30 seconds.', 30], ['Drink within an hour after training.', 0]] }
  ];
  const R_BY = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

  function ensure(s) {
    if (!s.kitchen) s.kitchen = { plan: {}, supps: [], suppLog: {} };
    const k = s.kitchen; k.plan = k.plan || {}; k.supps = k.supps || []; k.suppLog = k.suppLog || {};
    return k;
  }
  const today = () => dayKey();
  const sum = (ms) => ms.reduce((a, m) => ({ kcal: a.kcal + (+m.kcal || 0), p: a.p + (+m.p || 0), c: a.c + (+m.c || 0), f: a.f + (+m.f || 0) }), { kcal: 0, p: 0, c: 0, f: 0 });
  const r1 = (v) => Math.round(v * 10) / 10;
  const bar = (label, v, t, unit) => { const pct = t ? clamp((v / t) * 100, 0, 130) : 0; return `<div class="kt-bar"><div class="kt-bar-h"><span>${label}</span><b class="num">${Math.round(v)} / ${t} ${unit}</b></div><span class="sbar-track"><span style="width:${Math.min(100, pct).toFixed(0)}%" class="${pct > 110 ? 'over' : ''}"></span></span></div>`; };
  const logMeal = (m) => OS.update((s) => { const k = today(); (s.nutrition.meals[k] = s.nutrition.meals[k] || []).push({ id: uid(), ...m }); });

  /* ── tabs ── */
  function track(s) {
    const ms = s.nutrition.meals[today()] || [], tot = sum(ms), tg = targets(s.profile);
    const hits = K.hits == null ? '' : K.hits.length ? `<ul class="kt-hits">${K.hits.map((h, i) => `<li><button class="kt-hit" data-act="kit-pick" data-i="${i}"><b>${esc(h.name)}</b><span class="muted small">${esc(h.brand || '')}</span></button></li>`).join('')}</ul>` : '<p class="muted small">Nothing found. Try fewer words, or the barcode.</p>';
    const pick = K.pick ? (() => { const p = K.pick, g = K.grams || 100, m = (v) => (v == null ? null : r1(v * g / 100)); return `<div class="kt-pick"><div><b>${esc(p.name)}</b><span class="muted small block">${esc(p.brand || '')}${p.serving ? ` · serving ${esc(p.serving)}` : ''} · Open Food Facts</span></div>
        <label class="field" for="kt-g"><span>Amount (g or ml)</span><input id="kt-g" type="number" min="1" max="2000" value="${g}" data-change="kit-grams"></label>
        ${p.kcal == null ? '<p class="acct-err small">This product has no calorie data in Open Food Facts. Enter it by hand below.</p>' : `<p class="num small">${m(p.kcal)} kcal · ${m(p.p) ?? '—'} g protein · ${m(p.c) ?? '—'} g carbs · ${m(p.f) ?? '—'} g fat</p>`}
        <div class="row"><button class="btn sm" data-act="kit-add-pick" ${p.kcal == null ? 'disabled' : ''}>${icon('plus', 14)} Add to today</button><button class="btn ghost sm" data-act="kit-pick-x">Cancel</button></div></div>`; })() : '';
    return `<div class="grid g-2">
      <section class="card"><div class="card-h"><h2>Today</h2><span class="muted small">${ms.length} item${ms.length === 1 ? '' : 's'} logged</span></div>
        ${bar('Calories', tot.kcal, tg.kcal, 'kcal')}${bar('Protein', tot.p, tg.p, 'g')}${bar('Carbs', tot.c, tg.c, 'g')}${bar('Fat', tot.f, tg.f, 'g')}
        ${ms.length ? `<ul class="kt-log">${ms.map((m) => `<li><span><b>${esc(m.name)}</b><span class="muted small block num">${Math.round(m.kcal)} kcal · ${r1(m.p)} P · ${r1(m.c)} C · ${r1(m.f)} F${m.src && !['manual', 'off', 'recipe'].includes(m.src) ? ` · ${esc(m.src)}` : ''}</span></span><button class="icon-btn" data-act="kit-del" data-id="${esc(m.id)}" aria-label="Remove ${esc(m.name)}">${icon('x', 14)}</button></li>`).join('')}</ul>` : '<p class="muted small">Nothing logged yet today.</p>'}
      </section>
      <section class="card"><div class="card-h"><h2>Add food</h2><span class="muted small">Search, barcode or by hand</span></div>
        <form data-submit="kit-search" class="row kt-search"><label class="sr" for="kt-q">Search foods</label><input id="kt-q" name="q" type="search" placeholder="Search foods, e.g. Greek yogurt" value="${esc(K.q)}" autocomplete="off"><button class="btn" ${K.busy ? 'disabled' : ''}>${K.busy ? 'Searching…' : 'Search'}</button></form>
        <form data-submit="kit-code" class="row kt-search"><label class="sr" for="kt-code">Barcode</label><input id="kt-code" name="code" inputmode="numeric" placeholder="Barcode number" autocomplete="off">${'BarcodeDetector' in window ? `<button type="button" class="btn ghost" data-act="kit-scan">${K.scan ? 'Stop camera' : 'Scan'}</button>` : ''}<button class="btn ghost">Look up</button></form>
        ${K.scan ? '<video id="kt-video" class="kt-video" playsinline muted aria-label="Camera view for barcode scanning"></video>' : ''}
        ${K.err ? `<p class="acct-err small" role="alert">${esc(K.err)}</p>` : ''}${pick}${hits}
        <details class="kt-manual"><summary>Add by hand</summary>
          <form data-submit="kit-manual" class="form-grid">
            <label class="field" for="km-n"><span>Food</span><input id="km-n" name="n" required maxlength="80"></label>
            <label class="field" for="km-k"><span>Calories</span><input id="km-k" name="k" type="number" min="0" max="5000" required></label>
            <label class="field" for="km-p"><span>Protein (g)</span><input id="km-p" name="p" type="number" min="0" max="500" step="0.1"></label>
            <label class="field" for="km-c"><span>Carbs (g)</span><input id="km-c" name="c" type="number" min="0" max="500" step="0.1"></label>
            <label class="field" for="km-f"><span>Fat (g)</span><input id="km-f" name="f" type="number" min="0" max="500" step="0.1"></label>
            <div class="form-end"><button class="btn sm">Add</button></div></form></details>
        <p class="fine">Food data from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, an open, crowd-sourced database: check labels for anything that matters. Only your search words or barcode are sent.</p>
      </section></div>`;
  }

  function recipes() {
    if (K.cook) {
      const r = R_BY[K.cook], st = r.steps[K.step], last = K.step >= r.steps.length - 1;
      return `<section class="card kt-cook" aria-label="Cook mode: ${esc(r.name)}"><div class="card-h"><h2>${esc(r.name)}</h2><span class="muted small">Step ${K.step + 1} of ${r.steps.length}</span></div>
        <ol class="kt-steps-mini">${r.steps.map((_, i) => `<li class="${i < K.step ? 'done' : i === K.step ? 'on' : ''}"></li>`).join('')}</ol>
        <p class="kt-step" aria-live="polite">${esc(st[0])}</p>
        ${st[1] ? `<div class="kt-timer"><b class="num" id="kt-clock">${K.timer && K.timer.step === K.step ? fmtT(K.timer.left) : fmtT(st[1])}</b><button class="btn ${K.timer && K.timer.step === K.step && K.timer.on ? 'ghost' : ''}" data-act="kit-timer">${K.timer && K.timer.step === K.step && K.timer.on ? 'Pause timer' : 'Start timer'}</button></div>` : ''}
        <div class="row"><button class="btn ghost" data-act="kit-step" data-d="-1" ${K.step === 0 ? 'disabled' : ''}>Back</button>${last ? `<button class="btn" data-act="kit-cooked" data-id="${r.id}">Done: log one serving</button>` : '<button class="btn" data-act="kit-step" data-d="1">Next step</button>'}<button class="btn ghost" data-act="kit-cook-x">Close</button></div>
        <details><summary class="small">Ingredients (${r.serves} serving${r.serves > 1 ? 's' : ''})</summary><ul class="kt-ing">${r.ing.map(([n, q, u]) => `<li><span class="num">${q} ${esc(u)}</span> ${esc(n)}</li>`).join('')}</ul></details>
      </section>`;
    }
    return `<div class="kt-recipes">${RECIPES.map((r) => `<article class="card kt-recipe"><div class="kt-rh"><h3>${esc(r.name)}</h3><span class="muted small">${r.min} min · serves ${r.serves}</span></div>
        <div class="chips">${r.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
        <p class="num small kt-macro"><b>${r.kcal}</b> kcal · <b>${r.p}</b> g protein · ${r.c} g carbs · ${r.f} g fat <span class="muted">per serving</span></p>
        <details><summary class="small">Ingredients</summary><ul class="kt-ing">${r.ing.map(([n, q, u]) => `<li><span class="num">${q} ${esc(u)}</span> ${esc(n)}</li>`).join('')}</ul></details>
        <div class="row"><button class="btn sm" data-act="kit-cook" data-id="${r.id}">${icon('play', 14)} Cook step by step</button><button class="btn ghost sm" data-act="kit-log-recipe" data-id="${r.id}">Log a serving</button></div></article>`).join('')}</div>
      <p class="fine">Macros per serving are worked out from standard food tables and will vary with brands and portions.</p>`;
  }
  const fmtT = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, '0')}`;

  function plan(s) {
    const k = ensure(s), tg = targets(s.profile);
    const opts = (sel) => `<option value="">—</option>${RECIPES.map((r) => `<option value="${r.id}" ${sel === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}`;
    const dayTot = (d) => sum(SLOTS.map(([sl]) => R_BY[(k.plan[d] || {})[sl]]).filter(Boolean));
    // shopping list: every planned serving's share of its recipe, merged by ingredient and unit
    const need = {};
    DAYS.forEach((d) => SLOTS.forEach(([sl]) => { const r = R_BY[(k.plan[d] || {})[sl]]; if (!r) return; r.ing.forEach(([n, q, u, a]) => { const key = `${n}|${u}`; need[key] = need[key] || { n, u, a, q: 0 }; need[key].q += q / r.serves; }); }));
    const aisles = {}; Object.values(need).forEach((x) => { (aisles[x.a] = aisles[x.a] || []).push(x); });
    return `<section class="card"><div class="card-h"><h2>Week plan</h2><span class="muted small">Target ${tg.kcal} kcal and ${tg.p} g protein a day</span></div>
        <div class="tbl-wrap"><table class="tbl compact kt-plan"><thead><tr><th scope="col">Day</th>${SLOTS.map(([, l]) => `<th scope="col">${l}</th>`).join('')}<th scope="col">Total</th></tr></thead><tbody>
        ${DAYS.map((d) => { const t = dayTot(d); return `<tr><th scope="row">${d}</th>${SLOTS.map(([sl, l]) => `<td><label class="sr" for="kp-${d}-${sl}">${d} ${l}</label><select id="kp-${d}-${sl}" data-change="kit-plan" data-d="${d}" data-s="${sl}">${opts((k.plan[d] || {})[sl])}</select></td>`).join('')}<td class="num small">${t.kcal ? `${t.kcal} kcal · ${t.p} g P` : '—'}</td></tr>`; }).join('')}
        </tbody></table></div>
        <div class="row"><button class="btn ghost sm" data-act="kit-plan-fill">Fill the week for my targets</button><button class="btn ghost sm" data-act="kit-plan-clear">Clear</button></div></section>
      <section class="card"><div class="card-h"><h2>Shopping list</h2><span class="muted small">From the plan above</span></div>
        ${Object.keys(aisles).length ? `<div class="kt-shop">${Object.entries(aisles).map(([a, xs]) => `<div><h3>${esc(a)}</h3><ul>${xs.map((x) => `<li><span class="num">${x.u === 'pinch' || x.u === 'splash' ? '' : Math.ceil(x.q) + ' ' + esc(x.u)}</span> ${esc(x.n)}</li>`).join('')}</ul></div>`).join('')}</div>` : '<p class="muted small">Plan some meals and the list builds itself.</p>'}</section>`;
  }

  function supps(s) {
    const k = ensure(s), sc = OS.scores(s);
    const fromProtocol = OS.protocol(s, sc).filter((i) => i.cat === 'supplement').map((i) => ({ id: i.id, name: i.title, time: i.time, proto: true }));
    const list = fromProtocol.concat(k.supps), days = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13)));
    return `<section class="card"><div class="card-h"><h2>Supplement log</h2><span class="muted small">Tick what you took; the last 14 days show adherence</span></div>
        ${list.length ? `<ul class="kt-supps">${list.map((x) => { const log = (d) => !!(k.suppLog[d] || {})[x.id]; const on = log(today()), n = days.filter(log).length; return `<li><button class="kt-chk ${on ? 'on' : ''}" data-act="kit-supp" data-id="${esc(x.id)}" aria-pressed="${on}" aria-label="Took ${esc(x.name)} today">${on ? icon('check', 14) : ''}</button>
          <span class="kt-sn"><b>${esc(x.name)}</b><span class="muted small block">${esc(x.time || '')}${x.dose ? ` · ${esc(x.dose)}` : ''}${x.proto ? ' · from your protocol' : ''}</span></span>
          <span class="kt-dots" aria-label="Taken ${n} of the last 14 days">${days.map((d) => `<i class="${log(d) ? 'on' : ''}"></i>`).join('')}</span>
          ${x.proto ? '' : `<button class="icon-btn" data-act="kit-supp-del" data-id="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">${icon('x', 14)}</button>`}</li>`; }).join('')}</ul>` : '<p class="muted small">No supplements yet. Your protocol adds any it recommends; add your own below.</p>'}
        <form data-submit="kit-supp-add" class="form-grid"><label class="field" for="ks-n"><span>Supplement</span><input id="ks-n" name="n" required maxlength="60" placeholder="e.g. Creatine monohydrate"></label>
          <label class="field" for="ks-d"><span>Dose on the label</span><input id="ks-d" name="d" maxlength="40" placeholder="e.g. 5 g"></label>
          <label class="field" for="ks-t"><span>When</span><input id="ks-t" name="t" maxlength="20" placeholder="e.g. Breakfast"></label><div class="form-end"><button class="btn sm">Add</button></div></form>
        <p class="fine">Myo tracks supplements; it doesn't dose prescription medicines or hormones. Check new supplements with your clinician if you take medicines or are pregnant. Evidence grades are on <a href="#enhance">Stack</a>.</p></section>`;
  }

  function partners(s) {
    const recent = Object.entries(s.nutrition.meals).flatMap(([d, ms]) => ms.filter((m) => m.src && !['manual', 'off', 'recipe'].includes(m.src)).map((m) => ({ ...m, d }))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8);
    const ex = JSON.stringify({ type: 'meal', name: 'Chicken, rice and greens', at: '2026-11-24T12:30:00-05:00', servings: 1, kcal: 640, protein_g: 52, carbs_g: 68, fat_g: 16, recipe_url: 'https://example.com/recipes/chicken-rice', source: { vendor: 'Example meal-prep kitchen' } }, null, 2);
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Connect a meal-prep company</h2><span class="muted small">Through the Myo Ingest API</span></div>
        <ol class="kt-howto"><li>Create an integration key with the <b>Meals</b> scope on Integrations › API.</li><li>Give the key to the company, or paste it into their app.</li><li>They post each meal you receive to <code>POST /v1/meals</code>; it appears in Fuel with its calories and macros.</li></ol>
        <div class="row"><button class="btn sm" data-act="kit-api">Open Integrations › API</button></div>
        <pre class="code small" aria-label="Example meal">${esc(ex)}</pre>
        <p class="fine">Myo has no meal-prep partnerships yet; any company or food app can connect this way today. You can revoke a key at any time.</p></section>
      <section class="card"><div class="card-h"><h2>Meals from partners</h2><span class="muted small">${recent.length ? 'Most recent first' : 'None yet'}</span></div>
        ${recent.length ? `<ul class="kt-log">${recent.map((m) => `<li><span><b>${esc(m.name)}</b><span class="muted small block num">${OS.fmtDate(m.d)} · ${Math.round(m.kcal)} kcal · ${r1(m.p)} g protein · ${esc(m.src)}</span></span>${m.url ? `<a class="btn ghost sm" href="${esc(m.url)}" target="_blank" rel="noopener">Recipe</a>` : ''}</li>`).join('')}</ul>` : '<p class="muted small">Meals a partner sends show here and in Fuel.</p>'}</section></div>`;
  }

  function guide(s) {
    const tg = targets(s.profile);
    return `<section class="card kt-guide"><div class="card-h"><h2>How to track calories without obsessing</h2><span class="muted small">Your targets: ${tg.kcal} kcal · ${tg.p} g protein · ${tg.c} g carbs · ${tg.f} g fat</span></div>
      <ol>
        <li><b>Know where your targets come from.</b> Myo estimates your resting burn (Mifflin-St Jeor) from your age, sex, height and weight, multiplies it by your activity level, then adds or subtracts for your goal. Update your profile when your weight changes.</li>
        <li><b>Protein first.</b> Hit ${tg.p} g a day, about ${Math.round(tg.p / 4)} g at each of four meals. It protects muscle and keeps you full.</li>
        <li><b>Weigh for two weeks, then estimate.</b> A kitchen scale for the first two weeks teaches you what portions really are. After that, logging your usual meals is quick.</li>
        <li><b>Log as you go, not at night.</b> Memory under-counts. Use search, a barcode, a saved recipe or a partner meal.</li>
        <li><b>Count the extras.</b> Oils, sauces, drinks and bites add up fastest: a tablespoon of oil is about 120 kcal.</li>
        <li><b>Judge by the trend.</b> Weigh in on the same three mornings a week. If the 2-week average moves the wrong way, adjust by 100–200 kcal a day, not more.</li>
        <li><b>80% is enough.</b> Hitting your targets most days beats perfect days followed by giving up.</li>
      </ol>
      <p class="fine">If tracking food makes you anxious or you have had an eating disorder, skip calorie counts and talk to a clinician or registered dietitian. Myo's Mind page lists support.</p></section>`;
  }

  OS.register('kitchen', {
    title: 'Kitchen', icon: 'kitchen',
    render(s) {
      const body = { track, recipes, plan, supps, partners, guide }[K.tab](s);
      return `${OS.ui.head('Nutrition', 'Kitchen', 'Track food, cook from Myo recipes, plan the week, log supplements and connect meal-prep partners.', `<a class="btn ghost" href="#fuel">${icon('fuel', 16)} Open Fuel</a>`)}
        <div class="seg kt-tabs" role="tablist" aria-label="Kitchen">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${K.tab === k}" data-act="kit-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    },
    mount(root) {
      let stream = null, t = null;
      if (K.scan) {
        const v = root.querySelector('#kt-video');
        navigator.mediaDevices && navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((st) => {
          stream = st; v.srcObject = st; v.play();
          const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
          t = setInterval(async () => { try { const r = await det.detect(v); if (r.length) { K.scan = null; lookup(r[0].rawValue); } } catch { /* keep trying */ } }, 350);
        }).catch(() => { K.scan = null; K.err = "The camera couldn't start here. Type the barcode number instead."; OS.render(); });
      }
      return () => { if (t) clearInterval(t); if (stream) stream.getTracks().forEach((x) => x.stop()); };
    }
  });

  /* ── food data ── */
  async function lookup(code) {
    const c = String(code || '').replace(/\D/g, '');
    if (c.length < 8) { K.err = 'Enter the 8–14 digit number under the barcode.'; return OS.render(); }
    K.busy = true; K.err = ''; OS.render();
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,brands,serving_size,nutriments`);
      const j = await r.json();
      if (!j || j.status !== 1 || !j.product) throw new Error("That barcode isn't in Open Food Facts yet. Add the food by hand.");
      K.pick = toPick(j.product); K.grams = 100; K.hits = null;
    } catch (e) { K.err = e.message && !/fetch/i.test(e.message) ? e.message : "Couldn't reach Open Food Facts. Check your connection."; }
    K.busy = false; OS.render();
  }
  const toPick = (p) => { const n = p.nutriments || {}, v = (k) => (n[k] == null || n[k] === '' ? null : Number(n[k])); return { name: p.product_name || 'Unnamed product', brand: Array.isArray(p.brands) ? p.brands.join(', ').replace(/^xx:/, '') : p.brands || '', serving: p.serving_size || '', kcal: v('energy-kcal_100g'), p: v('proteins_100g'), c: v('carbohydrates_100g'), f: v('fat_100g') }; };

  OS.act('kit-tab', (el) => { K.tab = el.dataset.t; K.cook = null; OS.render(); });
  OS.act('kit-search', async (f) => {
    const q = f.elements.q.value.trim(); K.q = q; if (q.length < 2) return;
    K.busy = true; K.err = ''; K.pick = null; OS.render();
    try {
      const r = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(q)}&page_size=12&fields=code,product_name,brands`);
      if (!r.ok) throw new Error();
      const j = await r.json();
      K.hits = (j.hits || []).filter((h) => h.code && h.product_name).map((h) => ({ code: h.code, name: h.product_name, brand: (Array.isArray(h.brands) ? h.brands.join(', ') : h.brands || '').replace(/(^|, )xx:/g, '$1') }));
    } catch { K.err = 'Food search is unavailable right now. Try a barcode, or add the food by hand.'; K.hits = null; }
    K.busy = false; OS.render();
  });
  OS.act('kit-pick', (el) => { const h = K.hits && K.hits[+el.dataset.i]; if (h) lookup(h.code); });
  OS.act('kit-code', (f) => lookup(f.elements.code.value));
  OS.act('kit-scan', () => { K.scan = K.scan ? null : true; K.err = ''; OS.render(); });
  OS.act('kit-pick-x', () => { K.pick = null; OS.render(); });
  OS.change('kit-grams', (el) => { K.grams = clamp(+el.value || 100, 1, 2000); OS.render(); });
  OS.act('kit-add-pick', () => {
    const p = K.pick, g = K.grams || 100, m = (v) => r1((v || 0) * g / 100);
    logMeal({ name: `${p.name}${p.brand ? ` (${p.brand})` : ''}, ${g} g`.slice(0, 80), kcal: Math.round((p.kcal || 0) * g / 100), p: m(p.p), c: m(p.c), f: m(p.f), src: 'off' });
    K.pick = null; K.hits = null; OS.toast('Added to today');
  });
  OS.act('kit-manual', (f) => { const e = f.elements; logMeal({ name: e.n.value.trim().slice(0, 80), kcal: clamp(+e.k.value || 0, 0, 5000), p: clamp(+e.p.value || 0, 0, 500), c: clamp(+e.c.value || 0, 0, 500), f: clamp(+e.f.value || 0, 0, 500), src: 'manual' }); OS.toast('Added to today'); });
  OS.act('kit-del', (el) => OS.update((s) => { const k = today(); s.nutrition.meals[k] = (s.nutrition.meals[k] || []).filter((m) => m.id !== el.dataset.id); }));
  OS.act('kit-log-recipe', (el) => { const r = R_BY[el.dataset.id]; logMeal({ name: r.name, kcal: r.kcal, p: r.p, c: r.c, f: r.f, src: 'recipe' }); OS.toast(`Logged one serving of ${r.name}`); });
  OS.act('kit-cook', (el) => { K.cook = el.dataset.id; K.step = 0; stopTimer(); OS.render(); });
  OS.act('kit-cook-x', () => { K.cook = null; stopTimer(); OS.render(); });
  OS.act('kit-step', (el) => { const r = R_BY[K.cook]; K.step = clamp(K.step + +el.dataset.d, 0, r.steps.length - 1); stopTimer(); OS.render(); });
  OS.act('kit-cooked', (el) => { const r = R_BY[el.dataset.id]; K.cook = null; stopTimer(); logMeal({ name: r.name, kcal: r.kcal, p: r.p, c: r.c, f: r.f, src: 'recipe' }); OS.toast('Nice cooking. One serving is logged.'); });
  function stopTimer() { if (K.timer && K.timer.t) clearInterval(K.timer.t); K.timer = null; }
  OS.act('kit-timer', () => {
    const r = R_BY[K.cook], secs = r.steps[K.step][1];
    if (K.timer && K.timer.step === K.step) { K.timer.on = !K.timer.on; OS.render(); return; }
    stopTimer();
    K.timer = { step: K.step, left: secs, on: true, t: setInterval(() => {
      if (!K.timer || !K.timer.on) return;
      K.timer.left -= 1; const el = document.getElementById('kt-clock'); if (el) el.textContent = fmtT(K.timer.left);
      if (K.timer.left <= 0) { stopTimer(); OS.toast('Timer done'); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { /* not supported */ } OS.render(); }
    }, 1000) };
    OS.render();
  });
  OS.change('kit-plan', (el) => OS.update((s) => { const k = ensure(s); (k.plan[el.dataset.d] = k.plan[el.dataset.d] || {})[el.dataset.s] = el.value || undefined; }, { keepSample: true }));
  OS.act('kit-plan-clear', () => OS.update((s) => { ensure(s).plan = {}; }, { keepSample: true }));
  // fill: rotate the recipes so each day lands near the calorie target with protein first
  OS.act('kit-plan-fill', () => OS.update((s) => {
    const k = ensure(s), tg = targets(s.profile);
    const by = { b: ['oats', 'scramble', 'yogurt'], l: ['salmon', 'lentil', 'chili'], d: ['sheetpan', 'chili', 'salmon'], s: ['shake', 'yogurt'] };
    DAYS.forEach((d, i) => {
      const day = { b: by.b[i % 3], l: by.l[i % 3], d: by.d[(i + 1) % 3] };
      const kc = ['b', 'l', 'd'].reduce((a, sl) => a + R_BY[day[sl]].kcal, 0);
      if (kc < tg.kcal - 300) day.s = by.s[i % 2];
      k.plan[d] = day;
    });
  }, { keepSample: true }));
  OS.act('kit-supp', (el) => OS.update((s) => { const k = ensure(s), d = today(); k.suppLog[d] = k.suppLog[d] || {}; k.suppLog[d][el.dataset.id] = !k.suppLog[d][el.dataset.id]; if (!k.suppLog[d][el.dataset.id]) delete k.suppLog[d][el.dataset.id]; }));
  OS.act('kit-supp-add', (f) => OS.update((s) => { const e = f.elements; ensure(s).supps.push({ id: 'u-' + uid(), name: e.n.value.trim().slice(0, 60), dose: e.d.value.trim().slice(0, 40), time: e.t.value.trim().slice(0, 20) }); }));
  OS.act('kit-supp-del', (el) => OS.update((s) => { const k = ensure(s); k.supps = k.supps.filter((x) => x.id !== el.dataset.id); }));
  OS.act('kit-api', () => { if (OS.connect && OS.connect.open) OS.connect.open('api'); else OS.go('connect'); });
  // read-only for the engines (Insights' "Does it work?", Optimize, Myo AI): each supplement on the Kitchen list with
  // the days it was ticked as taken, oldest first
  function taken(s) {
    const k = s.kitchen || {}, L = k.suppLog || {};
    return (k.supps || []).filter((x) => x && x.id).map((x) => ({ id: x.id, name: x.name || 'Supplement', dose: x.dose || '', days: Object.keys(L).filter((d) => L[d] && L[d][x.id]).sort() }));
  }
  OS.kitchen = { RECIPES, sum, taken };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MOTION LAB: XR vector analysis for plyometrics and movement assessment ═══
   Pose from MoveNet (OS.Pose, js/ar.js) on an uploaded video or the camera, or a synthetic demo. Every frame draws joint
   velocity vectors, a hip-centre trail and knee angle arcs. Tests:
   · Countermovement jump: jump height from flight time, h = g·t²/8, with each threshold crossing corrected by its speed.
   · Drop jump: ground contact time from landing impact to take-off, rebound height, reactive strength index (RSI = h / contact).
   · Overhead squat and single-leg squat: knee frontal-plane projection angle (valgus), pelvic drop, trunk shift, depth.
   Scale: the body's nose-to-ankle span is about 0.88 of standing height, which turns pixels into metres.
   These are screening estimates from a 2D camera, not clinical measurements; a 120–240 fps slow-motion clip is most accurate. */
(function () {
  'use strict';
  const { esc, icon, clamp, dayKey, pill } = OS;
  const G = 9.81;
  const TESTS = {
    cmj: { name: 'Countermovement jump', view: 'Front or side, whole body in frame, phone at hip height 3 m away', what: 'Jump height, flight time, countermovement depth, take-off speed' },
    drop: { name: 'Drop jump', view: 'Side view, box and landing spot in frame', what: 'Contact time, rebound height, reactive strength index' },
    ohs: { name: 'Overhead squat', view: 'Front view, arms overhead, feet shoulder-width, 5 slow reps', what: 'Knee valgus each side, trunk shift, depth' },
    sls: { name: 'Single-leg squat', view: 'Front view, squat on one leg to about 60° of knee bend, 5 reps', what: 'Knee valgus, pelvic drop, trunk shift' }
  };
  const ENVS = {
    gym: { name: 'Gym floor', tips: ['Clear 2 m around you; racks and mirrors confuse the tracker less when they are behind the camera.', 'Mount the phone on a bench or tripod at hip height, 3–4 m away.', 'Wear fitted clothes; loose shorts hide the knees.'], tests: ['cmj', 'drop', 'ohs', 'sls'] },
    field: { name: 'Field or track', tips: ['Film with the sun behind the camera, not behind you.', 'Use a tripod; handheld shake adds false movement.', 'Jump on firm ground; sand and soft turf lengthen contact times.'], tests: ['cmj', 'drop'] },
    home: { name: 'Home', tips: ['Clear a 2 × 2 m space with a plain wall behind you.', 'Prop the phone at hip height on books or a shelf.', 'Turn on the room lights; dim rooms blur fast movement.'], tests: ['cmj', 'ohs', 'sls'] }
  };
  const ST = { test: 'cmj', src: 'demo', env: 'gym', slow: 1, video: null, videoName: '', last: null };
  const IN_CLAUDE = !!(window.claude && window.claude.use);
  const LBL = (n) => n.replace('left_', 'L ').replace('right_', 'R ').replace('_', ' ');

  /* ── geometry ── */
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, score: Math.min(a.score, b.score) });
  const ang = (a, b, c) => { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y]; const d = Math.hypot(...v1) * Math.hypot(...v2) || 1; return Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / d, -1, 1)) * 180 / Math.PI; };
  // knee valgus as the shank's inward tilt: degrees the knee sits inside the foot, seen from the front (positive = inward).
  // Steadier than the hip-knee-ankle projection angle at deep knee bend, where the foreshortened thigh exaggerates it.
  function inward(knee, ankle, side) {
    const dx = side === 'left' ? ankle.x - knee.x : knee.x - ankle.x;   // the subject's left knee shows on the image's right
    return Math.atan2(dx, Math.max(1, ankle.y - knee.y)) * 180 / Math.PI;
  }
  const fppa = inward;

  // least-squares parabola through [t, height] samples → [take-off, touch-down] where it meets zero
  function flightFit(pts) {
    if (pts.length < 4) return null;
    const tm = pts.reduce((a, p) => a + p[0], 0) / pts.length, S = [0, 0, 0, 0, 0], T = [0, 0, 0];
    pts.forEach(([t, y]) => { const x = t - tm; let xp = 1; for (let k = 0; k < 5; k++) { S[k] += xp; if (k < 3) T[k] += xp * y; xp *= x; } });
    const M = [[S[4], S[3], S[2]], [S[3], S[2], S[1]], [S[2], S[1], S[0]]], det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(M); if (!D) return null;
    const col = (i) => M.map((r, j) => r.map((v, k) => (k === i ? [T[2], T[1], T[0]][j] : v)));
    const a = det(col(0)) / D, b = det(col(1)) / D, c = det(col(2)) / D, disc = b * b - 4 * a * c;
    if (a >= 0 || disc <= 0) return null;
    const r1 = (-b + Math.sqrt(disc)) / (2 * a), r2 = (-b - Math.sqrt(disc)) / (2 * a);
    return [Math.min(r1, r2) + tm, Math.max(r1, r2) + tm];
  }

  /* ── demo: a synthetic athlete facing the camera (600 × 440 frame) ── */
  const BASE = { nose: [300, 90], left_eye: [307, 84], right_eye: [293, 84], left_ear: [315, 88], right_ear: [285, 88], left_shoulder: [335, 140], right_shoulder: [265, 140], left_elbow: [345, 195], right_elbow: [255, 195], left_wrist: [350, 245], right_wrist: [250, 245], left_hip: [320, 240], right_hip: [280, 240], left_knee: [318, 320], right_knee: [282, 320], left_ankle: [316, 395], right_ankle: [284, 395] };
  const ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
  function synth(test, t) {
    const kp = {}; for (const [n, [x, y]] of Object.entries(BASE)) kp[n] = { x, y, score: 0.95 };
    const shift = (names, dx, dy) => names.forEach((n) => { kp[n].x += dx; kp[n].y += dy; });
    const UP = ['nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear', 'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow', 'left_wrist', 'right_wrist'];
    const ALL = Object.keys(BASE);
    if (test === 'cmj' || test === 'drop') {
      const P = 3.2, u = t % P;
      let dip = 0, lift = 0, box = 0;
      if (test === 'cmj') {
        if (u > 0.7 && u < 1.25) dip = 40 * Math.sin(Math.PI * (u - 0.7) / 0.55);
        if (u >= 1.25 && u < 1.75) { const v = (u - 1.25) / 0.5; lift = 4 * 60 * v * (1 - v); }
        if (u >= 1.75 && u < 2.1) dip = 28 * Math.sin(Math.PI * (u - 1.75) / 0.35);
      } else {
        if (u < 0.8) box = -45;
        else if (u < 1.1) { const v = (u - 0.8) / 0.3; box = -45 * (1 - v * v); }
        if (u >= 1.1 && u < 1.32) dip = 22 * Math.sin(Math.PI * (u - 1.1) / 0.22);
        if (u >= 1.32 && u < 1.77) { const v = (u - 1.32) / 0.45; lift = 4 * 48 * v * (1 - v); }
        if (u >= 1.77 && u < 2.1) dip = 24 * Math.sin(Math.PI * (u - 1.77) / 0.33);
      }
      shift(UP.concat(['left_hip', 'right_hip']), 0, dip); shift(['left_knee', 'right_knee'], 0, dip * 0.45); kp.left_knee.x += dip * 0.12; kp.right_knee.x -= dip * 0.12;
      const swing = test === 'cmj' && u > 1.0 && u < 1.6 ? Math.sin(Math.PI * (u - 1.0) / 0.6) : 0; shift(['left_wrist', 'right_wrist'], 0, -110 * swing); shift(['left_elbow', 'right_elbow'], 0, -55 * swing);
      shift(ALL, 0, box - lift);
    } else {
      const P = 3, u = (t % P) / P, d = ease(u < 0.5 ? u * 2 : (1 - u) * 2) * (test === 'ohs' ? 90 : 55);
      shift(['left_wrist', 'right_wrist'], 0, -230); kp.left_wrist.x -= 20; kp.right_wrist.x += 20; shift(['left_elbow', 'right_elbow'], 0, -115);
      if (test === 'sls') { kp.right_ankle.y -= 60; kp.right_ankle.x += 6; kp.right_knee.y -= 30; }
      shift(UP.concat(['left_hip', 'right_hip']), test === 'sls' ? d * 0.15 : 0, d);
      shift(['left_knee', 'right_knee'], 0, d * 0.4);
      kp.left_knee.x -= (test === 'sls' ? 16 : 11) * d / 90;          // the left knee drifts inward at depth
      if (test === 'sls') { kp.right_hip.y += 9 * d / 55; kp.right_knee.y += 9 * d / 55; }
    }
    return kp;
  }

  /* ── analysis: one state machine per session ── */
  function makeLab(test, stature) {
    const L = { test, ground: null, air: false, t0: 0, v0: 0, vel: {}, prev: null, prevT: 0, trail: [], bodyPx: null, standHip: null, maxDip: 0, results: [], reps: [], cur: null, impact: null, fallV: 0 };
    L.feed = (kp, t) => {
      const ok = (n) => kp[n] && kp[n].score >= 0.3;
      if (!['left_hip', 'right_hip', 'left_ankle', 'right_ankle', 'nose'].every(ok)) { L.prev = null; return; }
      const hip = mid(kp.left_hip, kp.right_hip), ank = mid(kp.left_ankle, kp.right_ankle);
      const span = Math.hypot(kp.nose.x - ank.x, kp.nose.y - ank.y) / 0.88;
      L.bodyPx = L.bodyPx ? L.bodyPx * 0.95 + span * 0.05 : span;
      const pxm = L.bodyPx / (stature / 100);
      const dt = L.prev ? t - L.prevT : 0;
      // joint velocity vectors (m/s), smoothed
      if (L.prev && dt > 0 && dt < 0.5) {
        ['nose', 'left_wrist', 'right_wrist', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle'].forEach((n) => { if (!ok(n) || !L.prev[n]) return; const vx = (kp[n].x - L.prev[n].x) / dt / pxm, vy = (kp[n].y - L.prev[n].y) / dt / pxm, o = L.vel[n] || { vx, vy }; L.vel[n] = { vx: o.vx * 0.5 + vx * 0.5, vy: o.vy * 0.5 + vy * 0.5 }; });
        const ph = mid(L.prev.left_hip, L.prev.right_hip), vy = (hip.y - ph.y) / dt / pxm, vx = (hip.x - ph.x) / dt / pxm, o = L.vel.hip || { vx, vy };
        L.vel.hip = { vx: o.vx * 0.5 + vx * 0.5, vy: o.vy * 0.5 + vy * 0.5 };
      }
      L.trail.push([hip.x, hip.y]); if (L.trail.length > 90) L.trail.shift();
      if (test === 'cmj' || test === 'drop') jump(kp, t, hip, ank, pxm, dt);
      else squat(kp, t, hip, pxm);
      L.prev = kp; L.prevT = t;
    };
    function jump(kp, t, hip, ank, pxm, dt) {
      const thr = 0.015 * L.bodyPx;
      L.ground = L.ground == null ? ank.y : Math.max(L.ground, ank.y);
      if (!L.air && !L.standHip) L.standHip = hip.y;
      if (!L.air) { L.standHip = L.standHip * 0.98 + hip.y * 0.02; L.maxDip = Math.max(L.maxDip, (hip.y - L.standHip) / pxm); }
      const up = L.ground - ank.y, prevUp = L.prevUp == null ? up : L.prevUp, vA = dt > 0 ? (up - prevUp) / dt : 0;   // feet height px, upward speed px/s
      L.prevUp = up;
      // drop jump: the landing impact is when the falling feet stop (half a frame back)
      if (test === 'drop' && !L.air) { if (-vA > 0.8 * pxm) L.fallV = -vA; else if (L.fallV && Math.abs(vA) < 0.3 * pxm) { L.impact = t - dt / 2; L.fallV = 0; } }
      // flight: a parabola fitted through every airborne frame, solved for where the feet leave and meet the ground,
      // so neither the frame rate nor the threshold biases flight time (falls back to linear crossings)
      if (!L.air && up > thr && vA > 0) { L.air = true; L.t0 = t - up / vA; L.pts = [[L.prevT, prevUp], [t, up]]; }
      else if (L.air && up > thr) L.pts.push([t, up]);
      else if (L.air && up <= thr) {
        L.air = false; L.pts.push([t, up]);
        const down = Math.max(1, (prevUp - up) / (dt || 1)), lin = [L.t0, L.prevT + prevUp / down], fit = flightFit(L.pts.slice(1, -1)) || lin;
        const flight = fit[1] - fit[0], slow = ST.slow || 1, ft = flight / slow, before = L.impact;
        if (ft > 0.12 && ft < 1.2) {
          const h = G * ft * ft / 8, r = { at: new Date().toISOString(), flight: ft, h, dip: L.maxDip, v: Math.sqrt(2 * G * h) };
          if (test === 'drop' && before && fit[0] > before) { const ct = (fit[0] - before) / slow; if (ct > 0.08 && ct < 1.0) { r.contact = ct; r.rsi = h / ct; } }
          if (test === 'cmj' || r.rsi) L.results.push(r);
          L.last = r;
        }
        // a drop jump's contact starts at this touchdown; stepping off a box isn't a parabola, so use the linear estimate there
        L.maxDip = 0; L.impact = ft > 0.12 && ft < 1.2 ? fit[1] : lin[1];
      }
    }
    function squat(kp, t, hip, pxm) {
      const ok = (n) => kp[n] && kp[n].score >= 0.3;
      if (!['left_knee', 'right_knee', 'left_shoulder', 'right_shoulder'].every(ok)) return;
      if (L.standHip == null || (!L.cur && hip.y < L.standHip)) L.standHip = hip.y;
      const depth = (hip.y - L.standHip) / pxm;
      const sh = mid(kp.left_shoulder, kp.right_shoulder), stance = test === 'sls' ? (kp.left_ankle.y >= kp.right_ankle.y ? 'left' : 'right') : null;
      const frame = { depth, vL: inward(kp.left_knee, kp.left_ankle, 'left'), vR: inward(kp.right_knee, kp.right_ankle, 'right'),
        kasr: Math.abs(kp.left_knee.x - kp.right_knee.x) / Math.max(1, Math.abs(kp.left_ankle.x - kp.right_ankle.x)),
        trunk: Math.atan2(sh.x - hip.x, hip.y - sh.y) * 180 / Math.PI, pelvis: Math.atan2(kp.left_hip.y - kp.right_hip.y, kp.left_hip.x - kp.right_hip.x) * 180 / Math.PI, stance,
        kneeBend: 180 - ang(kp[stance === 'right' ? 'right_hip' : 'left_hip'], kp[stance === 'right' ? 'right_knee' : 'left_knee'], kp[stance === 'right' ? 'right_ankle' : 'left_ankle']) };
      if (!L.cur && depth > 0.08) L.cur = { bottom: frame };
      if (L.cur) { if (frame.depth > L.cur.bottom.depth) L.cur.bottom = frame; if (depth < 0.03) { L.reps.push(L.cur.bottom); L.cur = null; if (L.reps.length > 10) L.reps.shift(); } }
    }
    L.summary = () => {
      if (test === 'cmj') { if (!L.results.length) return null; const best = L.results.reduce((a, b) => (b.h > a.h ? b : a)); return { n: L.results.length, best, avg: L.results.reduce((a, r) => a + r.h, 0) / L.results.length }; }
      if (test === 'drop') { const rs = L.results.filter((r) => r.rsi); if (!rs.length) return null; const best = rs.reduce((a, b) => (b.rsi > a.rsi ? b : a)); return { n: rs.length, best }; }
      if (!L.reps.length) return null;
      const avg = (k) => L.reps.reduce((a, r) => a + r[k], 0) / L.reps.length;
      return { n: L.reps.length, vL: avg('vL'), vR: avg('vR'), kasr: avg('kasr'), trunk: avg('trunk'), pelvis: avg('pelvis'), depth: avg('depth'), knee: avg('kneeBend'), stance: L.reps.at(-1).stance };
    };
    return L;
  }

  /* ── view ── */
  const f2 = (v, d = 2) => (v == null || !Number.isFinite(v) ? '—' : v.toFixed(d));
  function resultHTML(test, S) {
    if (!S) return `<p class="muted small">${test === 'cmj' || test === 'drop' ? 'Jump when ready. Each landing records a jump.' : 'Squat slowly; each rep that returns to standing is scored.'}</p>`;
    const flag = (v, lim) => (Math.abs(v) > lim ? pill('warn', 'Check') : pill('good', 'Within range'));
    if (test === 'cmj') return `<dl class="dl ml-res"><dt>Best jump</dt><dd><b class="num">${f2(S.best.h * 100, 1)} cm</b></dd><dt>Average of ${S.n}</dt><dd class="num">${f2(S.avg * 100, 1)} cm</dd><dt>Flight time</dt><dd class="num">${f2(S.best.flight * 1000, 0)} ms</dd><dt>Take-off speed</dt><dd class="num">${f2(S.best.v)} m/s</dd><dt>Countermovement</dt><dd class="num">${f2(S.best.dip * 100, 0)} cm</dd></dl>`;
    if (test === 'drop') return `<dl class="dl ml-res"><dt>Reactive strength index</dt><dd><b class="num">${f2(S.best.rsi)}</b> m/s</dd><dt>Ground contact</dt><dd class="num">${f2(S.best.contact * 1000, 0)} ms</dd><dt>Rebound height</dt><dd class="num">${f2(S.best.h * 100, 1)} cm</dd><dt>Valid jumps</dt><dd class="num">${S.n}</dd></dl>`;
    const kv = test === 'sls' ? (S.stance === 'right' ? S.vR : S.vL) : null;
    const inFlag = (v) => (v > 10 ? pill('warn', 'Knee drifts in') : pill('good', 'Over the foot'));
    return `<dl class="dl ml-res">${test === 'ohs' ? `<dt>Left knee</dt><dd class="num">${f2(S.vL, 0)}° in ${inFlag(S.vL)}</dd><dt>Right knee</dt><dd class="num">${f2(S.vR, 0)}° in ${inFlag(S.vR)}</dd><dt>Knee-to-ankle width</dt><dd class="num">${f2(S.kasr, 2)} ${S.kasr < 0.8 ? pill('warn', 'Narrow') : pill('good', 'Good')}</dd>` : `<dt>${S.stance === 'right' ? 'Right' : 'Left'} knee</dt><dd class="num">${f2(kv, 0)}° in ${inFlag(kv)}</dd><dt>Pelvic drop</dt><dd class="num">${f2(Math.abs(S.pelvis), 0)}° ${flag(S.pelvis, 6)}</dd><dt>Knee bend</dt><dd class="num">${f2(S.knee, 0)}°</dd>`}<dt>Trunk shift</dt><dd class="num">${f2(Math.abs(S.trunk), 0)}° ${flag(S.trunk, 8)}</dd><dt>Depth</dt><dd class="num">${f2(S.depth * 100, 0)} cm</dd><dt>Reps scored</dt><dd class="num">${S.n}</dd></dl>
      <p class="fine">Cut-offs (knee more than 10° inside the foot, knee-to-ankle width under 0.8, pelvis 6°, trunk 8°) are screening guides, not diagnoses. Repeated flags are worth showing a coach or physical therapist.</p>`;
  }

  OS.register('motion', {
    title: 'Motion Lab', icon: 'motion',
    render(s) {
      const T = TESTS[ST.test], E = ENVS[ST.env], log = ((s.motion && s.motion.log) || []).slice(-8).reverse();
      return `${OS.ui.head('Training · XR', 'Motion Lab', 'Vector analysis of your movement from a video or camera: jump height, reactive strength, knee control and trunk position.', `<a class="btn ghost" href="#ar">${icon('ar', 16)} Form coaching</a> <a class="btn ghost" href="#biomech">${icon('motion', 16)} Open an OpenCap file</a>`)}
        <div class="seg ml-tests" role="tablist" aria-label="Test">${Object.entries(TESTS).map(([k, t]) => `<button role="tab" aria-selected="${ST.test === k}" data-act="ml-test" data-v="${k}">${t.name}</button>`).join('')}</div>
        <div class="grid ml-grid">
          <section class="card ml-stage-card"><div class="ml-src row">
              <button class="btn sm ${ST.src === 'demo' ? '' : 'ghost'}" data-act="ml-src" data-v="demo">Demo athlete</button>
              <label class="btn sm ${ST.src === 'video' ? '' : 'ghost'} rights-file">${icon('upload', 14)} ${ST.videoName ? esc(ST.videoName.slice(0, 24)) : 'Upload video'}<input type="file" accept="video/*" class="sr" data-change="ml-video"></label>
              <button class="btn sm ${ST.src === 'camera' ? '' : 'ghost'}" data-act="ml-src" data-v="camera" ${IN_CLAUDE ? 'disabled title="The camera works on Myo\'s own web address"' : ''}>Camera</button>
              ${ST.src === 'video' ? `<label class="ml-slow"><span class="small muted">Clip speed</span><select data-change="ml-slow" aria-label="Slow-motion factor">${[[1, 'Real time'], [4, 'Slow-mo 120 fps'], [8, 'Slow-mo 240 fps']].map(([v, l]) => `<option value="${v}" ${ST.slow === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
            </div>
            <div class="ml-stage"><canvas id="ml-cv" aria-label="Motion analysis view: skeleton, joint velocity vectors and angles"></canvas><p class="ml-status" id="ml-status" role="status"></p></div>
            <p class="fine">${esc(T.view)}. ${IN_CLAUDE ? 'Inside Claude, upload a video; the camera works on Myo\'s own web address.' : 'Video and camera frames are analysed on this device and never uploaded.'}</p></section>
          <aside class="stack">
            <section class="card"><div class="card-h"><h2>${esc(T.name)}</h2><span class="muted small">${esc(T.what)}</span></div><div id="ml-res">${resultHTML(ST.test, null)}</div>
              <div class="row"><button class="btn sm" data-act="ml-save">Save result</button><button class="btn ghost sm" data-act="ml-reset">Reset</button></div></section>
            <section class="card"><div class="card-h"><h2>Live vectors</h2><span class="muted small">Speed of each joint</span></div><ul class="ml-vec" id="ml-vec"><li class="muted small">Waiting for a body in frame…</li></ul></section>
            <section class="card"><div class="card-h"><h2>Environment</h2></div><div class="chips">${Object.entries(ENVS).map(([k, e]) => `<button class="chip-btn ${ST.env === k ? 'on' : ''}" data-act="ml-env" data-v="${k}" aria-pressed="${ST.env === k}">${e.name}</button>`).join('')}</div>
              <ul class="ml-tips">${E.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="fine">Suits: ${E.tests.map((k) => TESTS[k].name).join(', ')}.</p></section>
          </aside></div>
        <section class="card"><div class="card-h"><h2>Saved results</h2><span class="muted small">${log.length ? 'Latest first' : 'None yet'}</span></div>
          ${log.length ? `<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Date</th><th scope="col">Test</th><th scope="col">Result</th><th scope="col">Where</th></tr></thead><tbody>${log.map((r) => `<tr><td>${OS.fmtDate(r.d)}</td><td>${esc(TESTS[r.test] ? TESTS[r.test].name : r.test)}</td><td class="num">${esc(r.text)}</td><td>${esc(ENVS[r.env] ? ENVS[r.env].name : '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">Save a result to track it over time.</p>'}</section>`;
    },
    mount(root, s) {
      const cv = root.querySelector('#ml-cv'), ctx = cv.getContext('2d'), stEl = root.querySelector('#ml-status'), resEl = root.querySelector('#ml-res'), vecEl = root.querySelector('#ml-vec');
      const dpr = Math.min(2, window.devicePixelRatio || 1), stature = (s.profile && s.profile.heightCm) || 175;
      const lab = ST.lab = makeLab(ST.test, stature);
      let raf = 0, alive = true, video = null, stream = null, busy = false, kp = null, W = 600, H = 440, view = { k: 1, ox: 0, oy: 0 }, srcW = 600, srcH = 440, lastUI = 0;
      const status = (t) => { stEl.textContent = t || ''; stEl.hidden = !t; };
      const size = () => { const cw = cv.parentElement.clientWidth || 600, ch = Math.min(560, cw * srcH / srcW); cv.width = cw * dpr; cv.height = ch * dpr; cv.style.height = ch + 'px'; W = cw; H = ch; const k = Math.min(cw / srcW, ch / srcH); view = { k, ox: (cw - srcW * k) / 2, oy: (ch - srcH * k) / 2 }; };
      const ro = new ResizeObserver(() => requestAnimationFrame(size)); ro.observe(cv.parentElement); size();
      const P = (p) => [view.ox + p.x * view.k, view.oy + p.y * view.k];
      const arrow = (x, y, dx, dy, col, w = 2) => { const L = Math.hypot(dx, dy); if (L < 3) return; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx - 8 * Math.cos(a - 0.45), y + dy - 8 * Math.sin(a - 0.45)); ctx.lineTo(x + dx - 8 * Math.cos(a + 0.45), y + dy - 8 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); };
      const EDGES = [['left_shoulder', 'right_shoulder'], ['left_shoulder', 'left_elbow'], ['left_elbow', 'left_wrist'], ['right_shoulder', 'right_elbow'], ['right_elbow', 'right_wrist'], ['left_shoulder', 'left_hip'], ['right_shoulder', 'right_hip'], ['left_hip', 'right_hip'], ['left_hip', 'left_knee'], ['left_knee', 'left_ankle'], ['right_hip', 'right_knee'], ['right_knee', 'right_ankle']];
      function draw(t) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#040b22'; ctx.fillRect(0, 0, W, H);
        if (video && video.readyState >= 2) { ctx.drawImage(video, view.ox, view.oy, srcW * view.k, srcH * view.k); ctx.fillStyle = 'rgba(2,8,30,.35)'; ctx.fillRect(0, 0, W, H); }
        else { ctx.strokeStyle = 'rgba(124,200,255,.08)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
        if (!kp) return;
        const ok = (n) => kp[n] && kp[n].score >= 0.3, pxm = lab.bodyPx ? lab.bodyPx / (stature / 100) * view.k : 1;
        // ground line and hip trail
        if (lab.ground != null) { const gy = view.oy + lab.ground * view.k; ctx.strokeStyle = 'rgba(143,216,255,.35)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(0, gy + 4); ctx.lineTo(W, gy + 4); ctx.stroke(); ctx.setLineDash([]); }
        ctx.strokeStyle = 'rgba(167,139,250,.7)'; ctx.lineWidth = 2; ctx.beginPath(); lab.trail.forEach(([x, y], i) => { const [px, py] = [view.ox + x * view.k, view.oy + y * view.k]; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke();
        ctx.lineCap = 'round';
        EDGES.forEach(([a, b]) => { if (!ok(a) || !ok(b)) return; const p = P(kp[a]), q = P(kp[b]); ctx.strokeStyle = 'rgba(86,196,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); });
        Object.keys(kp).forEach((n) => { if (!ok(n)) return; const p = P(kp[n]); ctx.fillStyle = '#e6f7ff'; ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2); ctx.fill(); });
        // knee angle arcs
        [['left_hip', 'left_knee', 'left_ankle'], ['right_hip', 'right_knee', 'right_ankle']].forEach(([a, b, c]) => { if (![a, b, c].every(ok)) return; const p = P(kp[b]), a1 = Math.atan2(kp[a].y - kp[b].y, kp[a].x - kp[b].x), a2 = Math.atan2(kp[c].y - kp[b].y, kp[c].x - kp[b].x); ctx.strokeStyle = 'rgba(251,191,36,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 16, Math.min(a1, a2), Math.max(a1, a2)); ctx.stroke(); ctx.fillStyle = '#fde68a'; ctx.font = '600 11px ui-monospace, monospace'; ctx.fillText(`${Math.round(ang(kp[a], kp[b], kp[c]))}°`, p[0] + 20, p[1] + 4); });
        // velocity vectors: 0.15 s look-ahead, colour by speed
        const vecs = Object.entries(lab.vel);
        vecs.forEach(([n, v]) => { const at = n === 'hip' ? (ok('left_hip') && ok('right_hip') ? mid(kp.left_hip, kp.right_hip) : null) : ok(n) ? kp[n] : null; if (!at) return; const p = P(at), sp = Math.hypot(v.vx, v.vy); arrow(p[0], p[1], v.vx * pxm * 0.15, v.vy * pxm * 0.15, sp > 2 ? '#fb8a4a' : sp > 0.8 ? '#fbbf24' : '#34d399', n === 'hip' ? 3 : 2); });
        if (lab.air) { ctx.fillStyle = '#fb8a4a'; ctx.font = '700 12px ui-monospace, monospace'; ctx.fillText('AIRBORNE', 14, 22); }
        if (lab.last && t - (lab.lastShown || 0) < 2.5) { ctx.fillStyle = '#ffffff'; ctx.font = '700 20px Inter, sans-serif'; ctx.fillText(`${(lab.last.h * 100).toFixed(1)} cm${lab.last.rsi ? ` · RSI ${lab.last.rsi.toFixed(2)}` : ''}`, 14, H - 18); }
      }
      function ui() {
        resEl.innerHTML = resultHTML(ST.test, lab.summary());
        const v = Object.entries(lab.vel).map(([n, x]) => [n, Math.hypot(x.vx, x.vy), x.vy]).sort((a, b) => b[1] - a[1]).slice(0, 6);
        vecEl.innerHTML = v.length ? v.map(([n, sp, vy]) => `<li><span>${esc(n === 'hip' ? 'Hip centre' : LBL(n))}</span><b class="num">${sp.toFixed(2)} m/s</b><span class="muted small">${vy < -0.2 ? 'rising' : vy > 0.2 ? 'falling' : 'steady'}</span></li>`).join('') : '<li class="muted small">Waiting for a body in frame…</li>';
      }
      let lastLast = null;
      async function frame(now) {
        if (!alive) return; raf = requestAnimationFrame(frame);
        let t = now / 1000;
        if (ST.src === 'demo') { kp = synth(ST.test, t); lab.feed(kp, t); }
        else if (video && video.readyState >= 2 && OS.Pose.model && !busy) {
          busy = true;
          try { const k = await OS.Pose.estimate(video, srcW, srcH); t = ST.src === 'video' ? video.currentTime : t; kp = k; lab.feed(k, t); } catch { /* skip this frame */ }
          busy = false;
        }
        if (lab.last !== lastLast) { lastLast = lab.last; lab.lastShown = t; }
        draw(t);
        if (now - lastUI > 250) { lastUI = now; ui(); }
      }
      async function startLive() {
        status('Loading the pose model…');
        try { await OS.Pose.load(status); } catch (e) { status(OS.Pose.error || 'The pose model failed to load.'); return; }
        video = document.createElement('video'); video.muted = true; video.playsInline = true; video.loop = ST.src === 'video';
        if (ST.src === 'video') { if (!ST.video) { status('Choose a video file.'); return; } video.src = ST.video; }
        else { try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); video.srcObject = stream; } catch { status('Camera access was declined or is unavailable. Upload a video instead.'); return; } }
        await video.play().catch(() => {});
        video.addEventListener('loadedmetadata', () => { srcW = video.videoWidth; srcH = video.videoHeight; size(); });
        if (video.videoWidth) { srcW = video.videoWidth; srcH = video.videoHeight; size(); }
        status('');
      }
      if (ST.src !== 'demo') startLive(); else status('');
      raf = requestAnimationFrame(frame);
      return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); if (stream) stream.getTracks().forEach((x) => x.stop()); if (video) { video.pause(); video.removeAttribute('src'); } };
    }
  });

  OS.act('ml-test', (el) => { ST.test = el.dataset.v; OS.render(); });
  OS.act('ml-src', (el) => { ST.src = el.dataset.v; OS.render(); });
  OS.act('ml-env', (el) => { ST.env = el.dataset.v; OS.render(); });
  OS.act('ml-reset', () => OS.render());
  OS.change('ml-slow', (el) => { ST.slow = +el.value || 1; OS.render(); });
  OS.change('ml-video', (el) => { const f = el.files && el.files[0]; if (!f) return; if (ST.video) URL.revokeObjectURL(ST.video); ST.video = URL.createObjectURL(f); ST.videoName = f.name; ST.src = 'video'; OS.render(); });
  OS.act('ml-save', () => {
    const S = ST.lab && ST.lab.summary();
    if (!S) { OS.toast('Nothing to save yet: record a jump or a few reps first.'); return; }
    const text = ST.test === 'cmj' ? `${(S.best.h * 100).toFixed(1)} cm best of ${S.n}` : ST.test === 'drop' ? `RSI ${S.best.rsi.toFixed(2)} · ${Math.round(S.best.contact * 1000)} ms contact` : ST.test === 'ohs' ? `Knees in L ${Math.round(S.vL)}° R ${Math.round(S.vR)}° · trunk ${Math.round(Math.abs(S.trunk))}°` : `Knee in ${Math.round(S.stance === 'right' ? S.vR : S.vL)}° · pelvis ${Math.round(Math.abs(S.pelvis))}°`;
    OS.update((s) => { s.motion = s.motion || { log: [] }; s.motion.log.push({ d: dayKey(), test: ST.test, env: ST.env, text, src: ST.src, data: S }); s.motion.log = s.motion.log.slice(-200); }, { keepSample: true });
    OS.toast(ST.src === 'demo' ? 'Saved (from the demo athlete)' : 'Saved');
  });
  // open Motion Lab on a test (the exercise directory and Training link here)
  const setTest = (t) => { if (TESTS[t]) ST.test = t; };
  OS.motion = { synth, makeLab, fppa, setTest };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BIOCHEM: metabolic pathways, mapped onto the member's labs, with levers to manage them ═══
   Eight pathways. Each is drawn as a short chain of steps; the steps a lab measures light up with that marker's status.
   Levers are lifestyle, nutrition and supplement actions with an evidence grade (A strong, B moderate, C early);
   any lever can be added to the daily protocol. Prescription treatments are named as "with your prescriber" only:
   Myo doesn't start, stop or dose them. Educational, not a diagnosis. */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  // step: [label, marker id or null]; lever: [title, grade, detail, protocol category]
  const PATHS = [
    { k: 'glucose', name: 'Glucose and insulin', what: 'How your body moves sugar from blood into muscle and liver, and how hard insulin has to work.',
      steps: [['Carbohydrate in', null], ['Blood glucose', 'glu'], ['Insulin signal', 'ins'], ['Muscle and liver uptake', null], ['Long-term glucose (HbA1c)', 'a1c'], ['Excess to fat (triglycerides)', 'tg']],
      levers: [['Walk 10–15 minutes after your largest meal', 'A', 'Muscle contraction moves glucose in without insulin; lowers the after-meal rise.', 'training'], ['Strength train 3 times a week', 'A', 'More muscle is more glucose storage and better insulin sensitivity.', 'training'], ['Eat protein and vegetables before starches', 'B', 'Meal order blunts the glucose spike.', 'nutrition'], ['Sleep 7–9 hours', 'A', 'One short night measurably reduces insulin sensitivity the next day.', 'sleep'], ['30 g fibre a day', 'B', 'Slows absorption and feeds gut bacteria that help glucose control.', 'nutrition']],
      rx: 'Metformin, GLP-1 and other glucose medicines are decisions for your prescriber.' },
    { k: 'lipids', name: 'Lipid transport (ApoB particles)', what: 'How cholesterol and fat travel in ApoB-carrying particles, which drive plaque in arteries.',
      steps: [['Liver makes VLDL', null], ['Triglycerides delivered', 'tg'], ['LDL particles (ApoB)', 'apob'], ['LDL cholesterol', 'ldl'], ['HDL reverse transport', 'hdl'], ['Inherited Lp(a)', 'lpa']],
      levers: [['10 g soluble fibre a day (oats, psyllium, beans)', 'A', 'Binds bile acids so the liver pulls LDL from blood.', 'nutrition'], ['Swap saturated fat for olive oil, nuts and fish', 'A', 'Lowers LDL and ApoB over 4–8 weeks.', 'nutrition'], ['Omega-3 from oily fish twice a week', 'B', 'Lowers triglycerides; little effect on LDL.', 'nutrition'], ['150 minutes of Zone 2 a week', 'B', 'Lowers triglycerides and raises HDL function.', 'training'], ['Plant sterols 2 g a day', 'B', 'Blocks cholesterol absorption; lowers LDL about 8–10%.', 'supplement']],
      rx: 'Statins and other lipid-lowering medicines are decisions for your prescriber. Lp(a) is mostly inherited; tell your clinician if it is high.' },
    { k: 'methyl', name: 'Methylation (folate, B12, homocysteine)', what: 'A cycle that recycles homocysteine using folate and B12; it supports DNA, nerves and neurotransmitters.',
      steps: [['Folate from food', null], ['Methyl donor (5-MTHF)', null], ['B12-dependent recycling', 'b12'], ['Homocysteine cleared', 'hcy'], ['SAMe for methylation', null]],
      levers: [['Leafy greens, legumes and eggs daily', 'B', 'Natural folate, B6 and choline feed the cycle.', 'nutrition'], ['B12 from food or a supplement if you eat little animal food', 'A', 'B12 deficiency raises homocysteine and harms nerves.', 'supplement'], ['Methylated B-complex', 'B', 'Lowers homocysteine when B vitamins are low.', 'supplement'], ['Limit alcohol', 'B', 'Alcohol depletes folate and B6.', 'nutrition']],
      rx: '' },
    { k: 'inflam', name: 'Inflammation', what: 'Signals that turn up the immune response; low-grade, long-running inflammation shows as hs-CRP.',
      steps: [['Triggers: excess fat, poor sleep, smoking', null], ['Cytokine signalling (IL-6)', null], ['Liver makes CRP', 'crp'], ['Omega-3 resolvers', 'o3'], ['Resolution', null]],
      levers: [['Two servings of oily fish a week, or EPA + DHA', 'A', 'Raises the omega-3 index and helps inflammation resolve.', 'supplement'], ['Lose 5–10% of body weight if overweight', 'A', 'Visceral fat is a major source of IL-6.', 'nutrition'], ['Regular moderate exercise', 'A', 'Lowers resting CRP over months.', 'training'], ['Sleep 7–9 hours', 'B', 'Short sleep raises inflammatory markers.', 'sleep'], ['Retest CRP when you are well', 'A', 'A cold or hard training can raise CRP for days.', 'mind']],
      rx: 'A CRP above 10 mg/L usually means infection or injury: see a clinician.' },
    { k: 'iron', name: 'Iron and oxygen transport', what: 'Iron absorbed from food is stored as ferritin and built into haemoglobin, which carries oxygen.',
      steps: [['Iron in food', null], ['Absorption (vitamin C helps)', null], ['Iron stores (ferritin)', 'ferr'], ['Haemoglobin', 'hgb'], ['Oxygen to muscle', null]],
      levers: [['Pair iron foods with vitamin C', 'B', 'Doubles non-haem iron absorption.', 'nutrition'], ['Tea and coffee away from iron-rich meals', 'B', 'Tannins block absorption.', 'nutrition'], ['Retest after heavy training blocks', 'C', 'Endurance athletes lose more iron.', 'training']],
      rx: 'Iron supplements only after a test shows low ferritin: too much iron is harmful. Ask your clinician.' },
    { k: 'thyroid', name: 'Thyroid and energy', what: 'The brain signals the thyroid (TSH); the thyroid makes hormone that the body turns into active T3, which sets metabolic rate.',
      steps: [['Brain signal (TSH)', 'tsh'], ['Thyroid makes T4', null], ['Converted to active T3', 'ft3'], ['Cells set energy use', null]],
      levers: [['Eat enough: avoid long, steep calorie deficits', 'B', 'Low energy availability lowers T3.', 'nutrition'], ['Selenium-rich foods (2 Brazil nuts) and iodised salt', 'C', 'Both are cofactors; more than enough brings no extra benefit.', 'nutrition'], ['Sleep and stress management', 'C', 'Chronic stress hormones blunt T4-to-T3 conversion.', 'sleep']],
      rx: 'Thyroid medication is for your prescriber. Out-of-range TSH needs a clinician, not supplements.' },
    { k: 'vitd', name: 'Vitamin D and minerals', what: 'Vitamin D from sun or food is activated in liver and kidney; magnesium is a cofactor at each step.',
      steps: [['Sun or food vitamin D', null], ['Liver: 25-OH vitamin D', 'vitd'], ['Magnesium cofactor', 'mg'], ['Kidney: active vitamin D', null], ['Bone, muscle, immunity', null]],
      levers: [['Vitamin D3 with K2, taken with a meal that has fat', 'A', 'Raises 25-OH D predictably; retest in 90 days.', 'supplement'], ['Magnesium glycinate at night', 'B', 'Supports vitamin D activation and sleep.', 'supplement'], ['10–20 minutes of midday sun when the UV index allows', 'B', 'The skin makes vitamin D; never burn.', 'mind']],
      rx: '' },
    { k: 'hpa', name: 'Stress and sex hormones', what: 'The stress axis (cortisol) and the sex-hormone axis (testosterone) share inputs: sleep, energy and training load.',
      steps: [['Sleep and recovery', null], ['Morning cortisol', 'cort'], ['Brain signal (LH)', null], ['Total testosterone', 'tt'], ['Free testosterone', 'ft']],
      levers: [['Fixed sleep window, 7–9 hours', 'A', 'Testosterone is made mostly during sleep.', 'sleep'], ['Eat enough to match training', 'A', 'Low energy availability suppresses the sex-hormone axis.', 'nutrition'], ['Deload every 4–6 weeks', 'B', 'Long overload raises cortisol and lowers testosterone.', 'training'], ['Daily breathwork or a walk outside', 'B', 'Downshifts the stress response.', 'mind'], ['Keep body fat in a healthy range', 'A', 'Excess fat converts testosterone to oestrogen.', 'nutrition']],
      rx: 'Testosterone therapy and other hormones are decisions for your prescriber; Myo never doses them.' }
  ];
  let open = null;

  function status(s, id) {
    if (!id) return null;
    const m = s.markers.find((x) => x.id === id); if (!m) return null;
    const e = OS.markerEval(m);
    return { m, e };
  }
  function pathScore(s, P) { const xs = P.steps.map(([, id]) => status(s, id)).filter((x) => x && x.e.score != null); return xs.length ? Math.round(xs.reduce((a, x) => a + x.e.score, 0) / xs.length) : null; }

  // the pathway as a chain of steps: measured steps carry the marker's value and colour
  function chain(s, P) {
    const W = 760, n = P.steps.length, gap = 14, bw = (W - 32 - gap * (n - 1)) / n, y0 = 24, h = 92;
    const col = { good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', muted: 'var(--line-2)' };
    const words = (t) => { const out = []; let line = ''; t.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > Math.max(8, Math.floor(bw / 7.2))) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); return out.slice(0, 3); };
    return `<svg class="bc-chain" viewBox="0 0 ${W} ${y0 + h + 40}" role="img" aria-label="${esc(P.name)} pathway: ${esc(P.steps.map((x) => x[0]).join(', then '))}">
      <defs><marker id="bc-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
      ${P.steps.map(([label, id], i) => {
        const x = 16 + i * (bw + gap), st = status(s, id), c = st ? col[st.e.status] : 'var(--line)', lines = words(label);
        return `<g>${i ? `<line x1="${x - gap + 2}" y1="${y0 + h / 2}" x2="${x - 2}" y2="${y0 + h / 2}" stroke="var(--muted)" stroke-width="1.4" marker-end="url(#bc-ar)"/>` : ''}
          <rect x="${x}" y="${y0}" width="${bw}" height="${h}" rx="10" fill="${st ? `color-mix(in srgb, ${c} 12%, var(--card))` : 'var(--card)'}" stroke="${c}" stroke-width="${st ? 2 : 1.2}"/>
          ${lines.map((l, j) => `<text x="${x + bw / 2}" y="${y0 + 26 + j * 15}" text-anchor="middle" font-size="12" font-weight="${st ? 600 : 500}" fill="var(--fg)">${esc(l)}</text>`).join('')}
          ${st ? `<text x="${x + bw / 2}" y="${y0 + h - 14}" text-anchor="middle" font-size="12" class="num" fill="var(--fg)">${st.e.score == null ? 'No result' : `${esc(st.m.value)} ${esc(st.m.unit)}`}</text>` : ''}</g>`;
      }).join('')}
      <text x="16" y="${y0 + h + 28}" font-size="11.5" fill="var(--muted)">Coloured steps are measured by your labs: green optimal or peak, amber below optimal, red out of range or a red flag.</text></svg>`;
  }

  OS.register('biochem', {
    title: 'Biochem', icon: 'pathway',
    render(s) {
      const cards = PATHS.map((P) => ({ P, sc: pathScore(s, P) })).sort((a, b) => (a.sc ?? 101) - (b.sc ?? 101));
      const P = open && PATHS.find((x) => x.k === open);
      const detail = P ? (() => {
        const meas = P.steps.map(([, id]) => status(s, id)).filter(Boolean);
        return `<section class="card bc-detail" id="bc-detail"><div class="card-h"><h2>${esc(P.name)}</h2><button class="btn ghost sm" data-act="bc-close">Close</button></div>
          <p class="small">${esc(P.what)}</p>
          <div class="bc-chain-wrap">${chain(s, P)}</div>
          ${meas.length ? `<div class="chips">${meas.map(({ m, e }) => `<a class="chip" href="#biology">${esc(m.name)}: ${e.score == null ? 'no result' : `${esc(m.value)} ${esc(m.unit)}`} ${pill(e.status, e.label)}</a>`).join('')}</div>` : ''}
          <h3>Levers</h3><ul class="bc-levers">${P.levers.map(([t, g, d, cat], i) => `<li><span class="bc-grade g-${g}" title="Evidence grade ${g}">${g}</span><span><b>${esc(t)}</b><span class="muted small block">${esc(d)}</span></span><button class="btn ghost sm" data-act="bc-add" data-p="${P.k}" data-i="${i}">${icon('plus', 14)} Protocol</button></li>`).join('')}</ul>
          ${P.rx ? `<p class="fine"><b>With your prescriber:</b> ${esc(P.rx)}</p>` : ''}</section>`;
      })() : '';
      return `${OS.ui.head('Body · Biochemistry', 'Metabolic pathways', 'See how your labs connect inside the body, and which levers move each pathway. Pathways most in need sit first.', `<a class="btn ghost" href="#biology">${icon('biology', 16)} Labs</a>`)}
        ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
        ${detail}
        <div class="bc-grid">${cards.map(({ P: p, sc }) => `<button class="card bc-card ${open === p.k ? 'on' : ''}" data-act="bc-open" data-p="${p.k}"><span class="bc-sc num ${sc == null ? 'none' : sc >= 88 ? 'good' : sc >= 60 ? 'warn' : 'bad'}">${OS.dash(sc)}</span><span><b>${esc(p.name)}</b><span class="muted small block">${esc(p.what)}</span></span></button>`).join('')}</div>
        <p class="fine">Pathway scores average the marker scores along each pathway. This is education to guide your plan, not a diagnosis. Grades: A strong evidence from trials or meta-analyses, B moderate, C early or mixed.</p>`;
    },
    mount(root) { if (open) { const d = root.querySelector('#bc-detail'); if (d && OS._bcScroll) { d.scrollIntoView({ block: 'start', behavior: 'smooth' }); OS._bcScroll = false; } } }
  });
  OS.act('bc-open', (el) => { open = el.dataset.p; OS._bcScroll = true; OS.render(); });
  OS.act('bc-close', () => { open = null; OS.render(); });
  OS.act('bc-add', (el) => {
    const P = PATHS.find((x) => x.k === el.dataset.p), L = P && P.levers[+el.dataset.i]; if (!L) return;
    OS.update((s) => { if (!s.customProtocol.some((x) => x.title === L[0])) s.customProtocol.push({ id: 'bc-' + OS.uid(), cat: L[3], title: L[0], detail: `${L[2]} (${P.name}, evidence ${L[1]})`, time: 'Today', marker: null, custom: true }); });
    OS.toast('Added to your protocol');
  });
  OS.biochem = { PATHS, pathScore };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EVIDENCE: keeps Myo's guidance current with new studies, with a person in the loop ═══
   Watches PubMed (NCBI E-utilities, public, no key) for new randomised trials and meta-analyses on the topics that matter
   to this member: flagged markers, the protocol's levers and topics they add. New papers raise a review flag on the
   protocol rules they touch. Rules change only after a person reviews the evidence: Myo never rewrites health
   guidance from an abstract. Only the search terms are sent to PubMed. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const EU = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
  const DESIGN = '(randomized controlled trial[pt] OR meta-analysis[pt] OR systematic review[pt])';
  // topic: [key, label, PubMed terms, protocol rule ids it informs]
  const BASE = [
    ['apob', 'ApoB and LDL', '("apolipoprotein B" OR "LDL cholesterol") AND (diet OR fiber OR exercise)', ['p-fiber', 'p-z2']],
    ['vitd', 'Vitamin D', '("vitamin D" OR cholecalciferol) AND supplementation', ['p-vitd']],
    ['omega3', 'Omega-3', '("omega-3" OR EPA OR DHA) AND (triglycerides OR inflammation)', ['p-o3', 'p-crp']],
    ['insulin', 'Insulin sensitivity', '("insulin sensitivity" OR "insulin resistance") AND (exercise OR "time-restricted eating" OR fiber)', ['p-z2']],
    ['sleep', 'Sleep and recovery', '(sleep) AND (athletes OR "resistance training" OR recovery)', ['p-cort', 'p-light']],
    ['magnesium', 'Magnesium and sleep', '(magnesium) AND (sleep OR insomnia)', ['p-mg']],
    ['homocysteine', 'Homocysteine and B vitamins', '(homocysteine) AND (folate OR "vitamin B12" OR "B vitamins")', ['p-hcy']],
    ['breath', 'Breathwork and stress', '(breathing OR breathwork) AND (stress OR anxiety OR "heart rate variability")', ['p-breath']],
    ['creatine', 'Creatine', '(creatine supplementation) AND (strength OR muscle OR cognition)', []],
    ['protein', 'Protein and muscle', '(protein intake) AND ("resistance training" OR "muscle mass")', ['p-prot']]
  ];
  const MARKER_TOPIC = { apob: 'apob', ldl: 'apob', tg: 'omega3', vitd: 'vitd', o3: 'omega3', crp: 'omega3', ins: 'insulin', glu: 'insulin', a1c: 'insulin', mg: 'magnesium', hcy: 'homocysteine', cort: 'sleep', ft: 'sleep' };
  // Myo's protocol rules with the grade of evidence behind them and when a person last reviewed them
  const RULES = {
    'p-vitd': ['Vitamin D3 + K2 when 25-OH D is under 40', 'A', '2026-11-22'], 'p-o3': ['Omega-3 2 g EPA + DHA when the index is under 8%', 'A', '2026-11-22'],
    'p-mg': ['Magnesium glycinate at bedtime', 'B', '2026-11-22'], 'p-z2': ['Zone 2 cardio for ApoB or insulin', 'A', '2026-11-22'], 'p-fiber': ['Fibre 35 g with 10 g soluble', 'A', '2026-11-22'],
    'p-crp': ['Oily fish and greens while hs-CRP is above 1', 'B', '2026-11-22'], 'p-hcy': ['Methylated B-complex for homocysteine', 'B', '2026-11-22'],
    'p-cort': ['Fixed 8-hour sleep window', 'A', '2026-11-22'], 'p-light': ['Morning light, 10 minutes', 'B', '2026-11-22'], 'p-breath': ['Box breathing before sleep', 'B', '2026-11-22'], 'p-prot': ['Protein 2.0 g/kg across four meals', 'A', '2026-11-22']
  };
  const E = { busy: false, err: '', feed: {}, open: null };
  const ensure = (s) => { if (!s.evidence) s.evidence = { topics: [], seen: {}, last: null, reviews: {} }; const v = s.evidence; v.topics = v.topics || []; v.seen = v.seen || {}; v.reviews = v.reviews || {}; return v; };
  function topics(s) {
    const v = ensure(s), sc = OS.scores(s);
    const fromMarkers = [...new Set(sc.flagged.map((x) => MARKER_TOPIC[x.m.id]).filter(Boolean))];
    const keys = [...new Set(fromMarkers.concat(['sleep', 'protein', 'creatine']))].slice(0, 6);
    return keys.map((k) => BASE.find((b) => b[0] === k)).filter(Boolean).concat(v.topics.map((t) => [t.k, t.label, `(${t.q})`, []]));
  }
  const level = (types) => { const t = types.map((x) => x.toLowerCase()); return t.some((x) => x.includes('meta-analysis') || x.includes('systematic review')) ? ['good', 'Meta-analysis'] : t.some((x) => x.includes('randomized controlled trial')) ? ['good', 'Randomised trial'] : ['muted', 'Other']; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function fetchTopic(term) {
    const q = `${term} AND ${DESIGN} AND ("2024"[dp] : "3000"[dp])`;
    const r = await fetch(`${EU}/esearch.fcgi?db=pubmed&retmode=json&retmax=8&sort=pub_date&tool=myo&term=${encodeURIComponent(q)}`);
    if (!r.ok) throw new Error('PubMed search failed');
    const ids = ((await r.json()).esearchresult || {}).idlist || [];
    if (!ids.length) return [];
    await sleep(350);   // NCBI allows three requests a second without a key
    const r2 = await fetch(`${EU}/esummary.fcgi?db=pubmed&retmode=json&tool=myo&id=${ids.join(',')}`);
    if (!r2.ok) throw new Error('PubMed summary failed');
    const res = (await r2.json()).result || {};
    return (res.uids || []).map((id) => { const x = res[id] || {}; return { id, title: String(x.title || '').replace(/<[^>]+>/g, ''), journal: x.fulljournalname || x.source || '', date: x.pubdate || '', types: x.pubtype || [] }; });
  }
  async function refresh(s) {
    if (E.busy) return; E.busy = true; E.err = ''; OS.render();
    const list = topics(s);
    try {
      for (const [k, , term] of list) { E.feed[k] = await fetchTopic(term); await sleep(350); }
      OS.update((st) => { ensure(st).last = new Date().toISOString(); }, { keepSample: true, render: false });
    } catch { E.err = "PubMed couldn't be reached. Try again in a minute."; }
    E.busy = false; OS.render();
  }

  OS.register('evidence', {
    title: 'Evidence', icon: 'evidence',
    render(s) {
      const v = ensure(s), list = topics(s), sc = OS.scores(s), active = OS.protocol(s, sc).map((i) => i.id).filter((id) => RULES[id]);
      const newFor = (k) => (E.feed[k] || []).filter((p) => !(v.seen[k] || []).includes(p.id));
      const flags = {}; list.forEach(([k, , , rules]) => { const n = newFor(k).length; rules.forEach((r) => { flags[r] = (flags[r] || 0) + n; }); });
      if (OS.watch) { const wf = OS.watch.ruleFlags(v.reviews); Object.keys(wf).forEach((r) => { flags[r] = (flags[r] || 0) + wf[r]; }); }   // strong new studies from Live learning
      return `${OS.ui.head('Learning', 'Evidence', 'New trials and meta-analyses on the topics that matter to you, and a review step before any of Myo\'s rules change.', `<button class="btn" data-act="ev-refresh" ${E.busy ? 'disabled' : ''}>${icon('rotate', 16)} ${E.busy ? 'Checking PubMed…' : 'Check for new studies'}</button>`)}
        ${E.err ? `<div class="banner warn" role="alert">${esc(E.err)}</div>` : ''}
        <p class="small muted">${v.last ? `Last checked ${new Date(v.last).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.` : 'Not checked yet.'} Topics follow your flagged markers; add your own below.</p>
        <div class="grid g-2">
          <section class="card"><div class="card-h"><h2>New studies</h2><span class="muted small">Randomised trials and meta-analyses since 2024</span></div>
            ${list.map(([k, label]) => { const papers = E.feed[k], n = newFor(k).length; return `<details class="ev-topic" ${E.open === k ? 'open' : ''}><summary data-act="ev-open" data-k="${esc(k)}"><b>${esc(label)}</b>${papers ? (n ? pill('warn', `${n} new`) : pill('muted', 'Up to date')) : pill('muted', 'Not checked')}</summary>
              ${papers ? (papers.length ? `<ul class="ev-papers">${papers.map((p) => { const [st, lv] = level(p.types); return `<li class="${(v.seen[k] || []).includes(p.id) ? 'seen' : ''}"><a href="https://pubmed.ncbi.nlm.nih.gov/${esc(p.id)}/" target="_blank" rel="noopener">${esc(p.title)}</a><span class="muted small block">${esc(p.journal)} · ${esc(p.date)} ${pill(st, lv)}</span></li>`; }).join('')}</ul>
                <div class="row"><button class="btn ghost sm" data-act="ev-seen" data-k="${esc(k)}">Mark as read</button><button class="btn ghost sm" data-act="ev-ask" data-k="${esc(k)}">${icon('coach', 14)} Ask Myo what this means for me</button></div>` : '<p class="muted small">No new trials or meta-analyses since 2024.</p>') : '<p class="muted small">Check for new studies to load this topic.</p>'}</details>`; }).join('')}
            <form data-submit="ev-add" class="row ev-add"><label class="sr" for="ev-q">Add a topic</label><input id="ev-q" name="q" maxlength="80" placeholder="Add a topic, e.g. cold water immersion"><button class="btn ghost sm">Add</button></form>
            <p class="fine">Searches PubMed at the US National Library of Medicine. Only the topic words are sent.</p></section>
          <section class="card"><div class="card-h"><h2>Review queue</h2><span class="muted small">Rules in your protocol, their evidence and review date</span></div>
            <div class="tbl-wrap"><table class="tbl compact ev-rules"><thead><tr><th scope="col">Rule</th><th scope="col">Grade</th><th scope="col">Reviewed</th><th scope="col">New studies</th><th scope="col"><span class="sr">Action</span></th></tr></thead><tbody>
            ${Object.entries(RULES).map(([id, [t, g, d]]) => { const rv = v.reviews[id], n = flags[id] || 0, on = active.includes(id); return `<tr class="${on ? '' : 'muted'}"><td>${esc(t)}${on ? '' : ' <span class="small">(not in your plan)</span>'}</td><td><span class="bc-grade g-${g}">${g}</span></td><td class="small">${esc(OS.fmtDate(rv ? rv.at : d))}</td><td>${n ? pill('warn', `${n} to review`) : pill('good', 'None')}</td><td>${n ? `<button class="btn ghost sm" data-act="ev-review" data-id="${id}">Mark reviewed</button>` : ''}</td></tr>`; }).join('')}
            </tbody></table></div>
            <p class="fine">How Myo learns: new studies flag the rules they touch; a reviewer (you, your clinician, or Merakinetics' clinical review for app-wide rules) reads them and either confirms the rule or changes it in a new app version. Nothing changes automatically.</p></section>
        </div>`;
    },
    mount(root, s) { const v = ensure(s); if (!E.busy && (!v.last || Date.now() - Date.parse(v.last) > 7 * 864e5) && !Object.keys(E.feed).length && navigator.onLine) refresh(s); }
  });
  OS.act('ev-refresh', () => refresh(OS.state));
  OS.act('ev-open', (el) => { E.open = E.open === el.dataset.k ? null : el.dataset.k; OS.render(); });
  OS.act('ev-seen', (el) => OS.update((s) => { const v = ensure(s), k = el.dataset.k; v.seen[k] = [...new Set((v.seen[k] || []).concat((E.feed[k] || []).map((p) => p.id)))].slice(-200); }, { keepSample: true }));
  OS.act('ev-review', (el) => OS.update((s) => { ensure(s).reviews[el.dataset.id] = { at: dayKey(), by: 'member' }; }, { keepSample: true }));
  OS.act('ev-add', (f) => { const q = f.elements.q.value.trim().replace(/[^\w\s\-+'"]/g, ' ').slice(0, 80); if (q.length < 3) return; OS.update((s) => { const v = ensure(s); v.topics.push({ k: 'u-' + OS.uid(), label: q, q }); v.topics = v.topics.slice(-6); }, { keepSample: true }); refresh(OS.state); });
  OS.act('ev-ask', (el) => {
    const k = el.dataset.k, t = topics(OS.state).find((x) => x[0] === k), papers = (E.feed[k] || []).slice(0, 5);
    const q = `New studies on ${t ? t[1] : k}: ${papers.map((p) => `"${p.title}" (${p.journal}, ${p.date})`).join('; ')}. Based on titles only, what might these mean for my protocol, and what should I ask my clinician?`;
    OS.go('coach'); setTimeout(() => { if (OS.coachSend) OS.coachSend(q.slice(0, 1800)); }, 120);
  });
  OS.evidence = { RULES, topics };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MYO SCORE: the score system explained, its history, and record sharing by QR code ═══
   The Myo Score is the weighted average of five systems (core.js scores()): Biology 30%, Recovery 20%, Training 20%,
   Fuel 15%, Life 15%, over the parts that have data. A snapshot is kept once a day for the trend.
   Sharing: the member picks what to include; the record is compressed into the link's #fragment, which browsers never
   send to a server, and drawn as a QR code (qrcode-generator 1.4.4, MIT, from cdnjs). share.html decodes it on the
   reader's device. Anyone with the link or code can read it until it expires; nothing is stored anywhere. */
(function () {
  'use strict';
  const { esc, icon, ring, dayKey, pill, dash } = OS;
  const QR_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  const PUBLIC_VIEWER = 'https://merakinetics-inc.github.io/Myokinetics-OS-/share.html';
  const PARTS = [
    ['biology', 'Biology', 0.3, '#38bdf8', 'biology', ['Lab markers scored against optimal and peak ranges, weighted by importance', 'Moves with every retest; your protocol targets the lowest markers']],
    ['recovery', 'Recovery', 0.2, '#a78bfa', 'recovery', ['Readiness from HRV and resting heart rate against your baseline, plus sleep', 'Moves daily with a wearable sync, or when you enter today\'s resting pulse or last night\'s sleep']],
    ['training', 'Training', 0.2, '#fb8a4a', 'training', ['Sessions in the last 7 days against your plan, and today\'s completed sets', 'Moves when you train as planned']],
    ['nutrition', 'Fuel', 0.15, '#a3d65c', 'fuel', ['Protein and calories over the last three days and so far today, against your targets', 'Moves as soon as you log a meal']],
    ['life', 'Life', 0.15, '#6b97ff', 'life', ['Habits kept over 7 days and mood against stress', 'Moves with your daily habits and check-ins']]
  ];
  const TIER = (v) => (v == null ? ['muted', 'Not scored yet'] : v >= 90 ? ['good', 'Peak'] : v >= 80 ? ['good', 'Optimal'] : v >= 60 ? ['warn', 'Strong'] : ['bad', 'Building']);
  const SH = { open: false, inc: { labs: true, vitals: true, protocol: false, name: false }, days: 7, url: '', qr: null, err: '' };

  // one snapshot a day, written quietly (it doesn't mark the sample member as edited)
  function snapshot(s, sc) {
    const k = dayKey(); s.scoreLog = s.scoreLog || [];
    const last = s.scoreLog[s.scoreLog.length - 1];
    if (sc.mk == null || (last && last[0] === k)) return;
    s.scoreLog.push([k, sc.mk, ...PARTS.map(([p]) => (sc.parts[p] == null ? null : Math.round(sc.parts[p])))]);
    s.scoreLog = s.scoreLog.slice(-400); OS.Persist.save(s);
  }
  OS.on('route', () => { try { snapshot(OS.state, OS.scores(OS.state)); } catch { /* never block a page */ } });

  function trend(log) {
    if (log.length < 2) return '<p class="muted small">Your trend builds one point a day. Come back tomorrow.</p>';
    const W = 640, H = 160, xs = log.map((r, i) => 40 + i * (W - 60) / (log.length - 1)), ys = log.map((r) => 20 + (100 - r[1]) / 100 * (H - 50));
    const path = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join('');
    return `<svg class="sc-trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Myo Score over ${log.length} days, from ${log[0][1]} to ${log.at(-1)[1]}">
      ${[60, 80, 90].map((v) => { const y = 20 + (100 - v) / 100 * (H - 50); return `<line x1="40" x2="${W - 20}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="34" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}</text>`; }).join('')}
      <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>
      ${log.map((r, i) => `<circle cx="${xs[i].toFixed(1)}" cy="${ys[i].toFixed(1)}" r="3" fill="var(--accent)"><title>${OS.fmtDate(r[0])}: ${r[1]}</title></circle>`).join('')}
      <text x="40" y="${H - 8}" font-size="11" fill="var(--muted)">${OS.fmtDate(log[0][0])}</text><text x="${W - 20}" y="${H - 8}" text-anchor="end" font-size="11" fill="var(--muted)">${OS.fmtDate(log.at(-1)[0])}</text></svg>`;
  }

  /* ── sharing ── */
  async function encode(obj) {
    const json = JSON.stringify(obj), bytes = new TextEncoder().encode(json);
    let out = bytes, tag = 'j';
    if (window.CompressionStream) { try { out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); tag = 'z'; } catch { out = bytes; } }
    let bin = ''; out.forEach((b) => { bin += String.fromCharCode(b); });
    return '1' + tag + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function record(s, sc) {
    const o = { v: 1, at: dayKey(), exp: Math.floor(Date.now() / 864e5) + SH.days, s: [sc.mk, sc.readiness], p: PARTS.map(([p]) => (sc.parts[p] == null ? null : Math.round(sc.parts[p]))) };
    if (SH.inc.name && s.profile.name) o.n = s.profile.name.slice(0, 40);
    o.a = [s.profile.age, s.profile.sex];
    if (SH.inc.labs) { o.ld = s.labsDate || null; o.m = sc.markers.filter((x) => x.e.score != null).map(({ m, e }) => [m.name, +m.value, m.unit, e.status[0], OS.ui.fmtR(m.optimal)]); }
    if (SH.inc.vitals) { const vt = s.vitals || {}; o.vt = [vt.rhr ?? null, vt.hrv ?? null, vt.sleepH ?? null, vt.sleepScore ?? null]; }
    if (SH.inc.protocol) o.pr = OS.protocol(s, sc).slice(0, 12).map((i) => i.title.slice(0, 70));
    if (sc.redFlags.length) o.rf = sc.redFlags.map((f) => `${f.name} ${f.value} ${f.unit}`);
    return o;
  }
  const loadQR = () => (window.qrcode ? Promise.resolve(window.qrcode) : new Promise((res, rej) => { const el = document.createElement('script'); el.src = QR_LIB; el.onload = () => (window.qrcode ? res(window.qrcode) : rej(new Error('QR library missing'))); el.onerror = () => rej(new Error("The QR library couldn't load. Check your connection.")); document.head.appendChild(el); }));
  function drawQR(cv, qr, scale) {
    const n = qr.getModuleCount(), m = 4, px = (n + 2 * m) * scale; cv.width = px; cv.height = px;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); g.fillStyle = '#030b26';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + m) * scale, (r + m) * scale, scale, scale);
  }
  async function makeShare() {
    SH.err = ''; SH.url = ''; SH.qr = null; OS.render();
    try {
      const s = OS.state, sc = OS.scores(s);
      if (sc.mk == null) throw new Error('There is no Myo Score to share yet. Add labs, a wearable or a training session first.');
      const frag = await encode(record(s, sc));
      const base = location.protocol === 'https:' && !(window.claude && window.claude.use) ? new URL('share.html', location.href).href : PUBLIC_VIEWER;
      SH.url = `${base}#${frag}`;
      const qrcode = await loadQR(), qr = qrcode(0, 'L');
      qr.addData(SH.url, 'Byte'); qr.make(); SH.qr = qr;
    } catch (e) { SH.err = /overflow/i.test(String(e && e.message || e)) ? 'That is too much for one QR code. Leave out the protocol or the labs and try again.' : (e && e.message) || "The QR code couldn't be made."; }
    OS.render();
  }

  OS.register('score', {
    title: 'Myo Score', icon: 'score',
    render(s, sc) {
      const [st, tl] = TIER(sc.mk), log = s.scoreLog || [];
      const share = SH.open ? `<section class="card sc-share" id="sc-share" aria-label="Share your record"><div class="card-h"><h2>Share your record</h2><button class="btn ghost sm" data-act="sc-share-x">Close</button></div>
          <fieldset class="sc-inc"><legend class="small">Include</legend>
            <label><input type="checkbox" checked disabled> Myo Score, readiness and the five systems</label>
            ${[['labs', 'Lab results with ranges'], ['vitals', 'Resting heart rate, HRV and sleep'], ['protocol', 'Today\'s protocol'], ['name', 'My name']].map(([k, l]) => `<label><input type="checkbox" data-change="sc-inc" data-k="${k}" ${SH.inc[k] ? 'checked' : ''}> ${l}</label>`).join('')}</fieldset>
          <label class="field sc-exp" for="sc-days"><span>Link works for</span><select id="sc-days" data-change="sc-days">${[[1, '1 day'], [7, '7 days'], [30, '30 days']].map(([v, l]) => `<option value="${v}" ${SH.days === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <div class="row"><button class="btn" data-act="sc-make">${icon('link', 16)} Create QR code</button></div>
          ${SH.err ? `<p class="acct-err" role="alert">${esc(SH.err)}</p>` : ''}
          ${SH.qr ? `<div class="sc-qr"><canvas id="sc-qr-cv" role="img" aria-label="QR code that opens your shared Myo record"></canvas>
            <div class="sc-qr-side"><p class="small">Scan with a phone camera to open a read-only page with what you chose. It expires in ${SH.days === 1 ? '1 day' : SH.days + ' days'}.</p>
              <div class="row"><button class="btn sm" data-act="score-copy">Copy link</button><button class="btn ghost sm" data-act="sc-png">${icon('download', 14)} Save QR image</button></div>
              <p class="fine">The record travels inside the link itself; Merakinetics stores nothing. Anyone who has the link or the code can read it until it expires, so share it only with people you trust, such as your clinician or coach.</p></div></div>` : ''}
        </section>` : '';
      return `${OS.ui.head('Score system', 'Myo Score', 'One number for your whole system: five parts, weighted, each built from your own data.', `<button class="btn" data-act="sc-share">${icon('link', 16)} Share with a QR code</button>`)}
        ${OS.sampleBanner ? OS.sampleBanner(s) : ''}
        ${share}
        <div class="grid sc-top">
          <section class="card sc-hero"><div class="sc-ring">${ring(sc.mk, 190, 14, 'Myo Score')}<div class="sc-num"><b class="num">${dash(sc.mk)}</b><span>${pill(st, tl)}</span></div></div>
            <dl class="dl"><dt>Readiness today</dt><dd class="num">${dash(sc.readiness)}</dd><dt>Systems with data</dt><dd class="num">${PARTS.filter(([p]) => sc.parts[p] != null).length} of 5</dd><dt>Markers at peak</dt><dd class="num">${sc.peak}</dd></dl>
            <p class="fine">Tiers: Peak 90+, Optimal 80–89, Strong 60–79, Building under 60. Parts without data are left out of the average, never guessed.</p></section>
          <section class="card"><div class="card-h"><h2>Trend</h2><span class="muted small">${log.length} day${log.length === 1 ? '' : 's'} recorded</span></div>${trend(log)}</section>
        </div>
        <div class="sc-parts">${PARTS.map(([p, l, w, c, route, why]) => { const v = sc.parts[p], [ps, pl] = TIER(v == null ? null : Math.round(v)); return `<a class="card sc-part" href="#${route}"><span class="sc-pbar" style="--c:${c};--v:${v == null ? 0 : Math.round(v)}%"></span><div class="sc-ph"><b>${l}</b><span class="muted small">${Math.round(w * 100)}% of the score</span></div><b class="num sc-pv">${dash(v == null ? null : Math.round(v))}</b>${pill(ps, pl)}<ul class="small muted">${why.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></a>`; }).join('')}</div>`;
    },
    mount(root) {
      const cv = root.querySelector('#sc-qr-cv'); if (cv && SH.qr) drawQR(cv, SH.qr, 5);
      if (SH.open && OS._scScroll) { const el = root.querySelector('#sc-share'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); OS._scScroll = false; }
    }
  });
  OS.act('sc-share', () => { SH.open = true; SH.qr = null; SH.url = ''; OS._scScroll = true; OS.render(); });
  OS.act('sc-share-x', () => { SH.open = false; SH.qr = null; SH.url = ''; OS.render(); });
  OS.change('sc-inc', (el) => { SH.inc[el.dataset.k] = el.checked; SH.qr = null; SH.url = ''; OS.render(); });
  OS.change('sc-days', (el) => { SH.days = +el.value || 7; SH.qr = null; SH.url = ''; OS.render(); });
  OS.act('sc-make', () => makeShare());
  OS.act('score-copy', async () => { try { await navigator.clipboard.writeText(SH.url); OS.toast('Link copied'); } catch { OS.toast("Couldn't copy here. Use the QR code instead."); } });
  OS.act('sc-png', () => {
    if (!SH.qr) return; const cv = document.createElement('canvas'); drawQR(cv, SH.qr, 10);
    cv.toBlob(async (b) => {
      const name = `myo-record-${dayKey()}.png`, dl = OS.caps && OS.caps.downloads;
      if (dl) { try { await dl.save({ filename: name, data: b }); return; } catch { /* declined or unsupported: fall back to a plain download */ } }
      const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    }, 'image/png');
  });
  OS.score = { PARTS, TIER, encode, record };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MIND: mental health check-ins, validated self-checks, strategies, guides and where to get help ═══
   Self-checks are the standard free screening questionnaires: PHQ-9 (depression) and GAD-7 (anxiety), developed by
   Drs. Spitzer, Williams, Kroenke and colleagues with an educational grant from Pfizer, no permission required to
   reproduce; and the WHO-5 Well-Being Index (World Health Organization). A score is a screening result, not a diagnosis:
   only a licensed clinician can diagnose. Any answer above 0 on PHQ-9 question 9 shows crisis support at once.
   Privacy: answers and thought records stay on this device (localStorage "myo-mind"); they are never synced or sent
   to Myo AI. They are included in "Download my data" and removed by "Delete my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays } = OS;
  const KEY = 'myo-mind';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const TABS = [['checkin', 'Check in'], ['checks', 'Self-checks'], ['tools', 'Strategies'], ['guides', 'Guides'], ['help', 'Get help']];
  const FREQ = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'];
  const TOOLS = {
    phq9: { name: 'PHQ-9', about: 'Low mood and depression', intro: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?', opts: FREQ, max: 27,
      items: ['Little interest or pleasure in doing things', 'Feeling down, depressed, or hopeless', 'Trouble falling or staying asleep, or sleeping too much', 'Feeling tired or having little energy', 'Poor appetite or overeating', 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down', 'Trouble concentrating on things, such as reading the newspaper or watching television', 'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual', 'Thoughts that you would be better off dead or of hurting yourself in some way'],
      bands: [[4, 'Minimal', 'good'], [9, 'Mild', 'warn'], [14, 'Moderate', 'warn'], [19, 'Moderately severe', 'bad'], [27, 'Severe', 'bad']] },
    gad7: { name: 'GAD-7', about: 'Anxiety', intro: 'Over the last 2 weeks, how often have you been bothered by the following problems?', opts: FREQ, max: 21,
      items: ['Feeling nervous, anxious or on edge', 'Not being able to stop or control worrying', 'Worrying too much about different things', 'Trouble relaxing', 'Being so restless that it is hard to sit still', 'Becoming easily annoyed or irritable', 'Feeling afraid as if something awful might happen'],
      bands: [[4, 'Minimal', 'good'], [9, 'Mild', 'warn'], [14, 'Moderate', 'warn'], [21, 'Severe', 'bad']] },
    who5: { name: 'WHO-5', about: 'Well-being', intro: 'Over the last two weeks…', opts: ['At no time', 'Some of the time', 'Less than half of the time', 'More than half of the time', 'Most of the time', 'All of the time'], max: 100, pct: true,
      items: ['I have felt cheerful and in good spirits', 'I have felt calm and relaxed', 'I have felt active and vigorous', 'I woke up feeling fresh and rested', 'My daily life has been filled with things that interest me'],
      bands: [[28, 'Low well-being: worth talking to a clinician', 'bad'], [50, 'Below average well-being', 'warn'], [100, 'Good well-being', 'good']] }
  };
  const NEXT = {
    good: 'Keep the habits that are working. Check in again in a month, or sooner if things change.',
    warn: 'Try the strategies on this page for two weeks, then retake this check. If it stays the same or gets worse, talk to your doctor or a therapist.',
    bad: 'Please talk to a doctor or mental health professional soon, ideally this week. These symptoms are common and treatable. If you feel unsafe, use the crisis lines at the top of this page now.'
  };
  const M = { tab: 'checkin', tool: null, ans: {}, result: null, crisis: false };
  const band = (tool, score) => TOOLS[tool].bands.find((b) => score <= b[0]);
  const crisisBar = () => `<div class="mind-crisis" role="note"><b>In crisis or thinking about suicide?</b> Call or text <a href="tel:988">988</a> (US Suicide &amp; Crisis Lifeline), or call your local emergency number. Outside the US, <a href="https://findahelpline.com" target="_blank" rel="noopener">find a helpline</a>.</div>`;

  function latest() {
    const d = read(), c = (d.checks || []).at(-1); if (!c) return null;
    const b = band(c.tool, c.score); return { label: TOOLS[c.tool].name, band: b[1].split(':')[0], status: b[2], at: c.at };
  }

  function checkin(s) {
    const k = dayKey(), today = (s.life.mood || {})[k] || {}, days = Array.from({ length: 14 }, (_, i) => dayKey(addDays(new Date(), i - 13)));
    const row = (key, label, lo, hi) => `<fieldset class="mind-scale"><legend>${label}</legend><div class="mind-opts">${[1, 2, 3, 4, 5].map((v) => `<button type="button" class="${today[key] === v ? 'on' : ''}" data-act="mind-mood" data-k="${key}" data-v="${v}" aria-pressed="${today[key] === v}">${v}</button>`).join('')}</div><span class="small muted">${lo} → ${hi}</span></fieldset>`;
    const L = latest();
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How are you today?</h2><span class="muted small">Takes 10 seconds</span></div>
        ${row('mood', 'Mood', 'very low', 'very good')}${row('energy', 'Energy', 'drained', 'full')}${row('stress', 'Stress', 'calm', 'overwhelmed')}
        <p class="fine">Mood and stress also feed your Life score.</p></section>
      <section class="card"><div class="card-h"><h2>Last 14 days</h2><span class="muted small">Mood (blue) and stress (amber)</span></div>
        <svg class="mind-trend" viewBox="0 0 420 140" role="img" aria-label="Mood and stress over 14 days">${[1, 3, 5].map((v) => `<line x1="20" x2="410" y1="${120 - v * 20}" y2="${120 - v * 20}" stroke="var(--line)" stroke-dasharray="3 4"/>`).join('')}
          ${['mood', 'stress'].map((key, j) => { const pts = days.map((d, i) => [20 + i * 30, (s.life.mood || {})[d] && (s.life.mood || {})[d][key]]).filter((p) => p[1]); return pts.length ? `<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${120 - p[1] * 20}`).join('')}" fill="none" stroke="${j ? '#d48b00' : 'var(--accent)'}" stroke-width="2"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${120 - p[1] * 20}" r="3" fill="${j ? '#d48b00' : 'var(--accent)'}"/>`).join('')}` : ''; }).join('')}</svg>
        ${L ? `<p class="small">Latest self-check: <b>${esc(L.label)}</b> ${pill(L.status, L.band)} on ${esc(new Date(L.at).toLocaleDateString())}.</p>` : '<p class="small muted">No self-checks yet. They take 2 minutes on the Self-checks tab.</p>'}</section></div>`;
  }

  function checks() {
    const d = read(), hist = (d.checks || []).slice(-8).reverse();
    if (M.result) {
      const r = M.result, T = TOOLS[r.tool], b = band(r.tool, r.score);
      return `<section class="card mind-result" aria-live="polite"><div class="card-h"><h2>${T.name} result</h2><button class="btn ghost sm" data-act="mind-tool-x">Done</button></div>
        ${M.crisis ? `<div class="banner bad" role="alert"><b>You said you've had thoughts of being better off dead or of hurting yourself.</b> You deserve support right now. Call or text <a href="tel:988">988</a>, or <a href="sms:988">text 988</a>, to reach the Suicide &amp; Crisis Lifeline any time; in an emergency call 911 or your local number. If you can, tell someone you trust how you're feeling today.</div>` : ''}
        <p class="mind-score"><b class="num">${r.score}${T.pct ? '%' : ` / ${T.max}`}</b> ${pill(b[2], b[1])}</p>
        <p>${esc(NEXT[b[2]])}</p>
        <p class="fine">This is a screening result, not a diagnosis. Only a licensed clinician can diagnose depression or anxiety, and they will look at more than a questionnaire. Your answers stay on this device.</p></section>`;
    }
    if (M.tool) {
      const T = TOOLS[M.tool];
      return `<section class="card"><div class="card-h"><h2>${T.name}: ${esc(T.about)}</h2><button class="btn ghost sm" data-act="mind-tool-x">Cancel</button></div>
        <form data-submit="mind-submit" class="mind-q"><p class="small">${esc(T.intro)}</p>
        ${T.items.map((q, i) => `<fieldset><legend>${i + 1}. ${esc(q)}</legend><div class="mind-ans">${T.opts.map((o, v) => `<label><input type="radio" name="q${i}" value="${v}" required ${M.ans[i] === v ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div></fieldset>`).join('')}
        <div class="row"><button class="btn">See my result</button></div></form></section>`;
    }
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Self-checks</h2><span class="muted small">Validated questionnaires, 2 minutes each</span></div>
        <ul class="mind-tools">${Object.entries(TOOLS).map(([k, T]) => `<li><span><b>${T.name}</b><span class="muted small block">${esc(T.about)} · ${T.items.length} questions</span></span><button class="btn sm" data-act="mind-tool" data-k="${k}">Start</button></li>`).join('')}</ul>
        <p class="fine">These screen for symptoms; they don't diagnose. A clinician can tell you what a score means for you.</p></section>
      <section class="card"><div class="card-h"><h2>Your history</h2><span class="muted small">On this device only</span></div>
        ${hist.length ? `<ul class="mind-hist">${hist.map((c) => { const b = band(c.tool, c.score); return `<li><span>${esc(new Date(c.at).toLocaleDateString())}</span><b>${TOOLS[c.tool].name}</b><span class="num">${c.score}${TOOLS[c.tool].pct ? '%' : ''}</span>${pill(b[2], b[1].split(':')[0])}</li>`; }).join('')}</ul><button class="btn ghost sm" data-act="mind-clear">Clear history</button>` : '<p class="muted small">Results appear here so you can see change over time.</p>'}</section></div>`;
  }

  const STRATS = [
    ['Box breathing', '4 seconds in, hold 4, out 4, hold 4, for 5 minutes. Slows the heart and quiets the stress response.', '#life', 'Start in Life'],
    ['5-4-3-2-1 grounding', 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. Pulls attention out of a spiral and into the room.', null, null],
    ['Move for 20 minutes', 'A brisk walk or any training lifts mood within the hour, and regular exercise reduces depression and anxiety symptoms over weeks.', '#training', 'Training'],
    ['Protect your sleep', 'A fixed wake time and no screens for the last 30 minutes do more for mood than most supplements.', '#sleep', 'Sleep'],
    ['Worry time', 'Write worries down as they come, then give them 15 minutes at a set time each day. Outside that window, park them.', null, null],
    ['Reach out', 'Message one person today. Connection is one of the strongest protections for mental health.', null, null]
  ];
  function tools(s) {
    const d = read(), tr = (d.thoughts || []).slice(-3).reverse();
    return `<div class="mind-strats">${STRATS.map(([t, b, href, l]) => `<article class="card"><h3>${esc(t)}</h3><p class="small">${esc(b)}</p>${href ? `<a class="btn ghost sm" href="${href}">${esc(l)}</a>` : ''}</article>`).join('')}</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Thought record</h2><span class="muted small">A core CBT skill</span></div>
        <form data-submit="mind-thought" class="stack-sm">
          <label class="field" for="mt-s"><span>What happened?</span><input id="mt-s" name="s" maxlength="160" required></label>
          <label class="field" for="mt-t"><span>What went through your mind?</span><input id="mt-t" name="t" maxlength="160" required></label>
          <label class="field" for="mt-e"><span>Feeling and how strong (0–100)</span><input id="mt-e" name="e" maxlength="40" placeholder="e.g. anxious 70"></label>
          <label class="field" for="mt-f"><span>Evidence for and against the thought</span><input id="mt-f" name="f" maxlength="200"></label>
          <label class="field" for="mt-b"><span>A more balanced thought</span><input id="mt-b" name="b" maxlength="160"></label>
          <label class="field" for="mt-r"><span>Feeling now (0–100)</span><input id="mt-r" name="r" type="number" min="0" max="100"></label>
          <button class="btn sm">Save to this device</button></form>
        ${tr.length ? `<ul class="mind-hist">${tr.map((x) => `<li><span>${esc(new Date(x.at).toLocaleDateString())}</span><span>${esc(x.t)} → ${esc(x.b || '…')}</span></li>`).join('')}</ul>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Plan something that lifts you</h2><span class="muted small">Behavioural activation</span></div>
        <p class="small">Low mood shrinks the things we do, which lowers mood further. Scheduling one small enjoyable or meaningful activity breaks the loop.</p>
        <form data-submit="mind-act" class="form-grid"><label class="field" for="ma-n"><span>Activity</span><input id="ma-n" name="n" maxlength="60" required placeholder="e.g. Call Sam, walk in the park"></label><label class="field" for="ma-t"><span>Time today</span><input id="ma-t" name="t" type="time" required value="18:00"></label><div class="form-end"><button class="btn sm">Add to my day</button></div></form></section></div>`;
  }
  const GUIDES = [
    ['Low mood or depression?', 'Feeling down for a few days is normal. When low mood, loss of interest, poor sleep or energy, and trouble concentrating last most days for two weeks or more, it may be depression, which is common and very treatable with talking therapies, medication or both. Start with your doctor or a therapist.'],
    ['Anxiety', 'Anxiety is the body\'s alarm system turned up too high: racing thoughts, tension, restlessness, a fast heart. Breathing exercises help in the moment; cognitive behavioural therapy (CBT) has strong evidence for lasting change.'],
    ['Stress or burnout?', 'Stress is too much pressure; burnout is the exhaustion and detachment that follow months of it. Recovery needs rest and changes to the load itself, not just better coping.'],
    ['When to get help', 'Get help if symptoms last more than two weeks, get in the way of work, relationships or sleep, or if you use alcohol or drugs to cope. Get help now if you think about harming yourself.'],
    ['How therapy works', 'CBT teaches you to notice and change thought and behaviour patterns; ACT helps you act on your values alongside hard feelings. Most people notice change within 6–12 sessions. Online and video therapy work well too.'],
    ['Talking to your doctor', 'Say how long you\'ve felt this way and what it affects. Bring your PHQ-9 or GAD-7 score from this page: doctors use the same questionnaires. Ask what the options are, including therapy.']
  ];
  const guides = () => `<div class="mind-guides">${GUIDES.map(([t, b]) => `<details class="card"><summary><b>${esc(t)}</b></summary><p class="small">${esc(b)}</p></details>`).join('')}</div>`;
  const help = () => `<section class="card"><div class="card-h"><h2>Where to get help</h2><span class="muted small">United States, unless noted</span></div>
      <ul class="mind-help">
        <li><b>988 Suicide &amp; Crisis Lifeline</b><span>Call or text <a href="tel:988">988</a>, or chat at <a href="https://988lifeline.org" target="_blank" rel="noopener">988lifeline.org</a>. Free, confidential, 24/7.</span></li>
        <li><b>Crisis Text Line</b><span>Text HOME to <a href="sms:741741&body=HOME">741741</a>.</span></li>
        <li><b>Emergency</b><span>Call <a href="tel:911">911</a> if you or someone else is in immediate danger.</span></li>
        <li><b>SAMHSA National Helpline</b><span><a href="tel:18006624357">1-800-662-4357</a>: free referrals for mental health and substance use, 24/7.</span></li>
        <li><b>Find treatment</b><span><a href="https://findtreatment.gov" target="_blank" rel="noopener">findtreatment.gov</a> lists licensed providers near you.</span></li>
        <li><b>Outside the US</b><span><a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> lists free helplines in many countries.</span></li>
      </ul>
      <p class="fine">Myo doesn't diagnose or treat mental health conditions and isn't monitored in real time. It can't contact anyone for you.</p></section>`;

  OS.register('mind', {
    title: 'Mind', icon: 'mind',
    render(s) {
      const body = { checkin, checks, tools, guides, help }[M.tab](s);
      return `${OS.ui.head('Mental health', 'Mind', 'Check in, take a validated self-check, learn strategies that work and find support. What you write here stays on this device.')}
        ${crisisBar()}
        <div class="seg kt-tabs" role="tablist" aria-label="Mind">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${M.tab === k}" data-act="mind-tab" data-t="${k}">${l}</button>`).join('')}</div>
        ${body}`;
    }
  });
  OS.act('mind-tab', (el) => { M.tab = el.dataset.t; M.tool = null; M.result = null; OS.render(); });
  OS.act('mind-tool', (el) => { M.tool = el.dataset.k; M.ans = {}; M.result = null; M.crisis = false; OS.render(); });
  OS.act('mind-tool-x', () => { M.tool = null; M.result = null; M.crisis = false; OS.render(); });
  OS.act('mind-submit', (f) => {
    const T = TOOLS[M.tool], vals = T.items.map((_, i) => Number(new FormData(f).get('q' + i)));
    if (vals.some((v) => !Number.isFinite(v))) return;
    const raw = vals.reduce((a, b) => a + b, 0), score = T.pct ? raw * 4 : raw;
    M.crisis = M.tool === 'phq9' && vals[8] > 0;
    const d = read(); (d.checks = d.checks || []).push({ at: new Date().toISOString(), tool: M.tool, score, answers: vals }); d.checks = d.checks.slice(-100); write(d);
    M.result = { tool: M.tool, score }; M.tool = null; OS.render();
    const el = document.querySelector('.mind-result'); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
  });
  OS.act('mind-clear', () => { const d = read(); d.checks = []; write(d); OS.render(); OS.toast('Self-check history cleared'); });
  OS.act('mind-mood', (el) => OS.update((s) => { const k = dayKey(); s.life.mood = s.life.mood || {}; s.life.mood[k] = s.life.mood[k] || {}; s.life.mood[k][el.dataset.k] = +el.dataset.v; }));
  OS.act('mind-thought', (f) => { const e = f.elements, d = read(); (d.thoughts = d.thoughts || []).push({ at: new Date().toISOString(), s: e.s.value.trim(), t: e.t.value.trim(), e: e.e.value.trim(), f: e.f.value.trim(), b: e.b.value.trim(), r: e.r.value }); d.thoughts = d.thoughts.slice(-100); write(d); OS.render(); OS.toast('Saved on this device'); });
  OS.act('mind-act', (f) => { OS.update((s) => s.life.blocks.push({ id: OS.uid(), t: f.elements.t.value, dur: 30, title: f.elements.n.value.trim().slice(0, 60), cat: 'mind' })); OS.toast('Added to your day plan'); });
  OS.mind = { latest, read, TOOLS };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MYO MODE: the full-screen dashboard, neuro and body, with a full-system scan ═══
   Left: neuro (autonomic balance from HRV, sleep, cognition and mind). Centre: the real 3D body (OS.Anatomy) under a
   scan beam, with Myo's cell. Right: body systems from labs, vitals and training. "Run full scan" walks eight systems
   from the member's own data and ends with a summary, red flags first, and the next actions.
   This is a wellness review of data Myo already holds, not a medical screening. Procedure care helps a member prepare for
   and recover from a procedure their own surgical team plans; Myo does not plan, guide or perform surgery. */
(function () {
  'use strict';
  const { esc, icon, pill, dash, dayKey, targets } = OS;
  const MM = { step: -1, running: false, done: false, max: false, panel: false, t: null };
  const sysOf = (sc, names) => sc.markers.filter((x) => names.includes(x.m.system));
  const markerLine = (xs) => { const sx = xs.filter((x) => x.e.score != null); if (!sx.length) return ['No lab results yet', 'muted']; const bad = sx.filter((x) => x.e.status === 'bad'), warn = sx.filter((x) => x.e.status === 'warn'); return [bad.length ? `${bad.map((x) => x.m.name).join(', ')} out of range` : warn.length ? `${warn.length} of ${sx.length} below optimal: ${warn.slice(0, 2).map((x) => x.m.name).join(', ')}` : `All ${sx.length} markers optimal or peak`, bad.length ? 'bad' : warn.length ? 'warn' : 'good']; };
  const worst = (sts) => (sts.includes('bad') ? 'bad' : sts.includes('warn') ? 'warn' : sts.every((x) => x === 'muted') ? 'muted' : 'good');

  // every system: name, side, and the readout lines from data Myo already holds
  function systems(s, sc) {
    const vt = s.vitals || {}, fn = OS.fn ? OS.fn.summary(s, sc) : null, tg = targets(s.profile), k = dayKey();
    const p = (s.nutrition.meals[k] || []).reduce((a, m) => a + (+m.p || 0), 0);
    const hrvLine = vt.hrv == null ? ['HRV: connect a ring or strap', 'muted'] : [`HRV ${vt.hrv} ms${vt.hrvBase ? ` (baseline ${vt.hrvBase})` : ''}`, vt.hrvBase && vt.hrv < vt.hrvBase * 0.85 ? 'warn' : 'good'];
    const sleepLine = vt.sleepH == null ? ['Sleep: no data yet', 'muted'] : [`Slept ${vt.sleepH} h${vt.sleepScore ? `, score ${vt.sleepScore}` : ''}`, vt.sleepH >= 7 ? 'good' : 'warn'];
    const cog = fn && fn.dims.cognition != null ? [`Cognition tests ${fn.dims.cognition}/100`, fn.dims.cognition >= 70 ? 'good' : 'warn'] : ['Cognition: take the tests in Function', 'muted'];
    const moods = Object.entries(s.life.mood || {}).sort().slice(-1)[0];
    const mind = OS.mind && OS.mind.latest ? OS.mind.latest() : null;
    const moodLine = mind ? [`${mind.label}: ${mind.band}`, mind.status] : moods ? [`Mood ${moods[1].mood}/5, stress ${moods[1].stress}/5`, moods[1].mood >= 3 && moods[1].stress <= 3 ? 'good' : 'warn'] : ['Mood: no check-in yet', 'muted'];
    const train7 = (s.training.log || []).filter((l) => l.date >= OS.dayKey(OS.addDays(new Date(), -7))).length;
    const motion = s.motion && s.motion.log && s.motion.log.at(-1);
    return [
      { k: 'neuro', side: 'l', name: 'Nervous system', lines: [hrvLine, cog], go: 'function' },
      { k: 'mind', side: 'l', name: 'Mind', lines: [moodLine], go: 'mind' },
      { k: 'recovery', side: 'l', name: 'Recovery and sleep', lines: [sc.readiness == null ? ['Readiness: no data yet', 'muted'] : [`Readiness ${sc.readiness}`, sc.readiness >= 60 ? 'good' : 'warn'], sleepLine], go: 'sleep' },
      { k: 'cardio', side: 'r', name: 'Cardiovascular', lines: [vt.rhr == null ? ['Resting heart rate: no data', 'muted'] : [`Resting heart rate ${vt.rhr} bpm`, vt.rhr <= 65 ? 'good' : 'warn'], markerLine(sysOf(sc, ['Cardiometabolic', 'Blood']))], go: 'biology' },
      { k: 'metabolic', side: 'r', name: 'Metabolic', lines: [markerLine(sysOf(sc, ['Metabolic']))], go: 'biochem' },
      { k: 'hormonal', side: 'r', name: 'Hormones and thyroid', lines: [markerLine(sysOf(sc, ['Hormonal', 'Thyroid']))], go: 'biochem' },
      { k: 'muscle', side: 'r', name: 'Muscle and movement', lines: [[`${train7} session${train7 === 1 ? '' : 's'} in 7 days`, train7 >= 3 ? 'good' : train7 ? 'warn' : 'muted'], motion ? [`Motion Lab: ${motion.text}`, 'good'] : ['Movement screen: try Motion Lab', 'muted']], go: 'motion' },
      { k: 'fuel', side: 'r', name: 'Nutrition', lines: [[`Protein ${Math.round(p)} of ${tg.p} g today`, p >= tg.p * 0.8 ? 'good' : p ? 'warn' : 'muted'], markerLine(sysOf(sc, ['Nutrients', 'Inflammation']))], go: 'kitchen' }
    ].map((x) => ({ ...x, status: worst(x.lines.map((l) => l[1])) }));
  }
  const panel = (x, i) => `<section class="mm-sys ${MM.step === i ? 'scan' : ''} ${MM.step > i || MM.done ? 'done' : ''}" data-k="${x.k}"><header><i class="mm-dot st-${x.status}" aria-hidden="true"></i><b>${esc(x.name)}</b><a href="#${x.go}" class="mm-go" aria-label="Open ${esc(x.name)}">${icon('link', 13)}</a></header><ul>${x.lines.map(([t, st]) => `<li class="st-${st}">${esc(t)}</li>`).join('')}</ul></section>`;

  /* ── where the member stands around their procedure, for the engines (Optimize, Myo AI) ──
     It lives here, not on the Surgery page, because the phone-app builds leave that page out but keep this panel.
     Myo never clears anyone to train: hard training stays paused for RECOVER_DAYS after surgery unless the member
     records that their own surgical team has cleared them. */
  const RECOVER_DAYS = 42;
  const daysTo = (d) => (d ? Math.round((Date.parse(d + 'T12:00:00') - Date.parse(dayKey() + 'T12:00:00')) / 864e5) : null);
  function recovery(s) {
    const P = s.procedure || {}; if (!P.date) return null;
    const dt = daysTo(P.date), since = dt != null && dt <= 0 ? -dt : null, pain = (P.pain || []).filter((x) => x && typeof x.d === 'string' && Number.isFinite(+x.v)).slice().sort((a, b) => a.d.localeCompare(b.d));
    const last = pain[pain.length - 1] || null, cleared = P.cleared && P.cleared >= P.date ? P.cleared : null;
    const phase = dt > 0 ? 'before' : cleared ? 'cleared' : since <= RECOVER_DAYS ? 'recovering' : 'after';
    return { name: P.name || 'Procedure', date: P.date, daysTo: dt > 0 ? dt : 0, daysSince: since, phase, cleared, pain: last ? { v: +last.v, d: last.d } : null, painLog: pain.map((x) => ({ d: x.d, v: +x.v })) };
  }
  // where the member records their team's go-ahead in this build
  const where = () => (OS.views && OS.views.surgery ? 'on the Surgery page' : 'in Procedure care on Myo Mode');
  // the clearance line, shown after the procedure date on the Surgery page and in Procedure care
  function clearLine(s) {
    const P = s.procedure || {}, dt = daysTo(P.date); if (dt == null || dt > 0) return '';
    return `<p class="small proc-clear">${P.cleared && P.cleared >= P.date ? `You recorded that your surgical team cleared you to train on ${esc(OS.fmtDate(P.cleared))}, so Myo's plan includes training again. <button class="link small" data-act="proc-clear" data-v="0">Undo</button>` : `Myo's plan pauses hard training for ${RECOVER_DAYS / 7} weeks after surgery, or until your surgical team clears you. <button class="btn ghost sm" data-act="proc-clear" data-v="1">My team has cleared me to train</button>`}</p>`;
  }

  function procedure(s) {
    const P = s.procedure || {}, pain = (P.pain || []).slice(-7);
    const PRE = [['ask', 'Questions written down for your surgeon: risks, recovery time, activity limits'], ['meds', 'Medicine and supplement list given to your surgical team (they decide what to pause)'], ['prehab', 'Prehab plan from your physical therapist'], ['protein', 'Protein target met for the two weeks before'], ['smoke', 'No smoking or vaping'], ['help', 'Ride home and help for the first days arranged'], ['sleep', 'Sleep window protected the week before']];
    return `<section class="card mm-proc" id="mm-proc"><div class="card-h"><h2>Procedure care</h2><button class="btn ghost sm" data-act="mm-proc">Close</button></div>
      <p class="small">Prepare for and recover from a procedure your surgical team has planned. Myo doesn't plan, guide or perform surgery: follow your team's instructions first.</p>
      <form data-submit="mm-proc-save" class="form-grid"><label class="field" for="mp-n"><span>Procedure</span><input id="mp-n" name="n" maxlength="60" value="${esc(P.name || '')}" placeholder="e.g. ACL reconstruction"></label><label class="field" for="mp-d"><span>Date</span><input id="mp-d" name="d" type="date" value="${esc(P.date || '')}"></label><div class="form-end"><button class="btn sm">Save</button></div></form>
      <div class="grid g-2"><div><h3>Before</h3><ul class="mm-checks">${PRE.map(([k, t]) => `<li><label><input type="checkbox" data-change="mm-check" data-k="${k}" ${(P.checks || {})[k] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul></div>
        <div><h3>After: pain log</h3>${pain.length ? `<ul class="mm-pain">${pain.map((x) => `<li><span class="num">${OS.fmtDate(x.d)}</span><b class="num">${x.v}/10</b><span class="muted small">${esc(x.note || '')}</span></li>`).join('')}</ul>` : '<p class="muted small">Log pain once a day after the procedure.</p>'}
          <form data-submit="mm-pain" class="row"><label class="sr" for="mp-p">Pain 0 to 10</label><input id="mp-p" name="v" type="number" min="0" max="10" required placeholder="0–10" style="width:80px"><label class="sr" for="mp-note">Note</label><input id="mp-note" name="note" maxlength="80" placeholder="Note (optional)"><button class="btn sm">Log</button></form>
          ${clearLine(s)}
          <p class="fine">Call your surgical team or emergency services for fever, spreading redness, calf pain or swelling, chest pain, shortness of breath, or pain that suddenly gets worse.</p>
          <div class="row">${[['surgery', 'Full surgery companion'], ['pt', 'Rehab plans'], ['imaging', 'Your scans']].filter(([r]) => OS.views[r]).map(([r, l]) => `<a class="btn ghost sm" href="#${r}">${l}</a>`).join('')}</div></div></div></section>`;
  }

  OS.register('mode', {
    title: 'Myo Mode', icon: 'mode',
    render(s, sc) {
      const xs = systems(s, sc), L = xs.filter((x) => x.side === 'l'), R = xs.filter((x) => x.side === 'r'), k = dayKey(), done = s.protocolDone[k] || {};
      const todo = OS.protocol(s, sc).filter((i) => !done[i.id]).slice(0, 3);
      const sum = MM.done ? (() => { const c = { good: 0, warn: 0, bad: 0, muted: 0 }; xs.forEach((x) => { c[x.status]++; }); return `<div class="mm-sum" role="status"><b>Scan complete.</b> ${c.good} on track, ${c.warn} to improve, ${c.bad} out of range, ${c.muted} without data.${sc.redFlags.length ? ` <span class="mm-rf">Red flag: ${esc(sc.redFlags.map((f) => f.name).join(', '))}. Get in-person care today.</span>` : ''}</div>`; })() : '';
      return `<section class="mm ${MM.max ? 'mm-max' : ''}" id="mm" aria-label="Myo Mode">
        <h1 class="sr">Myo Mode</h1>
        <header class="mm-bar"><span class="mm-brand">MYO MODE</span><span class="mm-clock num" id="mm-clock"></span><span class="mm-src">${esc(s.vitals && s.vitals.src ? s.vitals.src : s.sample ? 'Sample member' : 'This device')}</span><span class="hdr-sp"></span>
          <button class="btn ghost sm" data-act="mm-proc">Procedure care</button><button class="btn ghost sm" data-act="mm-full" aria-pressed="${MM.max}">${MM.max ? 'Exit full screen' : 'Full screen'}</button></header>
        <div class="mm-grid">
          <div class="mm-col"><p class="mm-h">Neuro</p>${L.map((x) => panel(x, xs.indexOf(x))).join('')}</div>
          <div class="mm-center"><div class="mm-body"><div class="a3d" data-a3d="compact" data-systems="skin,cardiovascular,nervous" aria-label="3D body"></div><i class="mm-beam ${MM.running ? 'on' : ''}" aria-hidden="true"></i><canvas class="mm-cell" id="mm-cell" aria-hidden="true"></canvas></div>
            <div class="mm-scores"><div><span>Myo Score</span><b class="num">${dash(sc.mk)}</b></div><div><span>Readiness</span><b class="num">${dash(sc.readiness)}</b></div><div><span>Red flags</span><b class="num">${sc.redFlags.length}</b></div></div></div>
          <div class="mm-col"><p class="mm-h">Body</p>${R.map((x) => panel(x, xs.indexOf(x))).join('')}</div>
        </div>
        <footer class="mm-foot">
          <div class="mm-run"><button class="btn" data-act="mm-scan" ${MM.running ? 'disabled' : ''}>${icon('play', 15)} ${MM.running ? `Scanning ${esc(xs[MM.step] ? xs[MM.step].name : '')}…` : MM.done ? 'Scan again' : 'Run full scan'}</button>
            <div class="mm-prog" role="progressbar" aria-label="Scan progress" aria-valuemin="0" aria-valuemax="${xs.length}" aria-valuenow="${MM.done ? xs.length : Math.max(0, MM.step)}"><i style="width:${MM.done ? 100 : Math.max(0, MM.step) / xs.length * 100}%"></i></div></div>
          ${sum}
          <div class="mm-manage"><p class="mm-h">Manage now</p><ul>${todo.map((i) => `<li><button class="mm-todo" data-act="proto-toggle" data-id="${esc(i.id)}">${icon('check', 14)} ${esc(i.title)}</button></li>`).join('') || '<li class="muted small">Today\'s protocol is done.</li>'}</ul>
            <div class="row"><button class="btn ghost sm" data-act="water" data-ml="250">+250 ml water</button><a class="btn ghost sm" href="#life">Breathwork</a><a class="btn ghost sm" href="#recovery">Sonosphere</a><a class="btn ghost sm" href="#coach">${icon('coach', 14)} Ask Myo</a></div></div>
        </footer>
        <p class="fine mm-note">Myo Mode reviews data Myo already holds: it is a wellness check, not a medical screening or diagnosis.</p>
      </section>
      ${MM.panel ? procedure(s) : ''}`;
    },
    mount(root) {
      const stop3d = OS.Anatomy ? OS.Anatomy.mountAll(root) : null;
      const stopAv = OS.Avatar ? OS.Avatar.mount(root.querySelector('#mm-cell'), { small: false }) : () => {};
      const clock = root.querySelector('#mm-clock'), tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
      tick(); const ct = setInterval(tick, 1000);
      const onFs = () => { const on = !!document.fullscreenElement; if (MM.max !== on && !on) { MM.max = false; OS.render(); } };
      document.addEventListener('fullscreenchange', onFs);
      if (MM.panel && OS._mmScroll) { const p = document.getElementById('mm-proc'); if (p) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); OS._mmScroll = false; }
      return () => { clearInterval(ct); document.removeEventListener('fullscreenchange', onFs); if (typeof stop3d === 'function') stop3d(); stopAv(); };
    }
  });
  OS.on('route', (n) => { if (n !== 'mode') { if (MM.t) clearInterval(MM.t); MM.running = false; MM.step = -1; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); MM.max = false; } });
  // the scan steps through the panels in place (no re-render, so the 3D body keeps running), then renders the summary
  OS.act('mm-scan', (btn) => {
    if (MM.running) return;
    const secs = [...document.querySelectorAll('#mm .mm-sys')], n = secs.length, bar = document.querySelector('#mm .mm-prog'), beam = document.querySelector('#mm .mm-beam');
    const paint = () => {
      secs.forEach((el, i) => { el.classList.toggle('scan', i === MM.step); el.classList.toggle('done', i < MM.step); });
      if (bar) { bar.firstElementChild.style.width = `${(MM.step / n) * 100}%`; bar.setAttribute('aria-valuenow', String(MM.step)); }
      const cur = secs[MM.step]; if (btn && cur) btn.lastChild.textContent = ` Scanning ${cur.querySelector('b').textContent}…`;
    };
    MM.running = true; MM.done = false; MM.step = 0; if (btn) btn.disabled = true; if (beam) beam.classList.add('on'); if (OS.Avatar) OS.Avatar.set('thinking'); paint();
    MM.t = setInterval(() => {
      MM.step++; if (OS.Avatar && OS.Avatar.burst) OS.Avatar.burst();
      if (MM.step >= n) { clearInterval(MM.t); MM.running = false; MM.done = true; MM.step = -1; if (OS.Avatar) OS.Avatar.set('idle'); if (OS.current === 'mode') OS.render(); return; }
      paint();
    }, 900);
  });
  OS.act('mm-full', async () => {
    const el = document.getElementById('mm');
    if (!MM.max) { MM.max = true; try { if (el && el.requestFullscreen && document.fullscreenEnabled) await document.documentElement.requestFullscreen(); } catch { /* the page fills the window instead */ } }
    else { MM.max = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    OS.render();
  });
  OS.act('mm-proc', () => { MM.panel = !MM.panel; OS._mmScroll = MM.panel; if (MM.panel && MM.max) { MM.max = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } OS.render(); });
  OS.act('mm-proc-save', (f) => OS.update((s) => { s.procedure = s.procedure || {}; s.procedure.name = f.elements.n.value.trim().slice(0, 60); s.procedure.date = f.elements.d.value || ''; }, { keepSample: true }));
  OS.change('mm-check', (el) => OS.update((s) => { s.procedure = s.procedure || {}; (s.procedure.checks = s.procedure.checks || {})[el.dataset.k] = el.checked; }, { keepSample: true }));
  OS.act('mm-pain', (f) => OS.update((s) => { s.procedure = s.procedure || {}; (s.procedure.pain = s.procedure.pain || []).push({ d: dayKey(), v: Math.max(0, Math.min(10, +f.elements.v.value || 0)), note: f.elements.note.value.trim().slice(0, 80) }); s.procedure.pain = s.procedure.pain.slice(-60); }, { keepSample: true }));
  OS.act('proc-clear', (el) => {
    const on = el.dataset.v === '1';
    OS.update((s) => { s.procedure = s.procedure || {}; if (on) s.procedure.cleared = dayKey(); else delete s.procedure.cleared; }, { keepSample: true });
    if (on) OS.logEvent('note', 'Cleared to train by surgical team', 'Recorded by the member', { go: OS.views && OS.views.surgery ? 'surgery' : 'mode', src: 'manual' });
  });
  OS.mode = { systems };
  OS.procedure = { recovery, RECOVER_DAYS, where, clearLine };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIFESPAN DASHBOARD: Longevity, year to date ═══
   Biological ages against calendar age from 1 January, plus the longevity markers that move them.
   Data: a daily snapshot (s.longevity.log: day, Myo age, PhenoAge, fitness age, pillar average) logged from the first
   visit on, and PhenoAge rebuilt for each past day with glucose and hs-CRP results, using the latest values for the
   other seven PhenoAge labs (drawn hollow and labelled "rebuilt"). Nothing else is estimated or filled in.
   Colours: the validated reference categorical palette, slots 1–3 (blue, orange, aqua), stepped for dark mode, plus a
   marker shape per series; calendar age is a neutral reference line. A table view carries every number. */
(function () {
  'use strict';
  const { esc, dayKey, pill } = OS;
  const SERIES = [['myo', 'Myo age', 'circle'], ['pheno', 'PhenoAge', 'diamond'], ['fit', 'Fitness age', 'square']];
  const MINI = ['apob', 'a1c', 'crp', 'ins', 'vitd', 'o3'];
  const YEAR = 365.25 * 864e5;
  const V = { view: 'chart' };
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const r1 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
  const f1 = (x) => (x == null ? '—' : x.toFixed(1));
  const sgn = (x, d = 1) => (x == null ? '—' : `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(x).toFixed(d)}`);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = (d) => `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;

  /* ── the daily log: one row a day, updated in place when values change that day; written quietly ── */
  function liveRow(s, sc) {
    if (!OS.longevity) return null;
    const S = OS.longevity.summary(s, sc || OS.scores(s));
    if (S.myoAge == null && S.phenoAge == null && S.fitnessAge == null) return null;
    const pv = Object.values(S.pillars || {}).filter((x) => x != null), pav = pv.length ? Math.round(pv.reduce((a, b) => a + b, 0) / pv.length) : null;
    return [dayKey(), r1(S.myoAge), r1(S.phenoAge), r1(S.fitnessAge), pav];
  }
  function snapshot(s, sc) {
    const row = liveRow(s, sc); if (!row) return;
    const G = OS.longevity.ensure(s), k = row[0];
    G.log = G.log || [];
    const last = G.log[G.log.length - 1];
    if (last && last[0] === k) { if (JSON.stringify(last) === JSON.stringify(row)) return; G.log[G.log.length - 1] = row; } else G.log.push(row);
    G.log = G.log.slice(-800); OS.Persist.save(s);
  }
  OS.on('route', () => { try { snapshot(OS.state, OS.scores(OS.state)); } catch { /* never block a page */ } });

  /* ── this year's points ── */
  function ytd(s) {
    const today = dayKey(), y = today.slice(0, 4), y0 = `${y}-01-01`, y1 = `${y}-12-31`, age = s.profile.age;
    const ageAt = (d) => age - (t(today) - t(d)) / YEAR;
    const G = s.longevity || {}, rows = new Map();
    const mk = (id) => s.markers.find((m) => m.id === id);
    const at = (m, d) => { const h = ((m && m.history) || []).filter((x) => x[0] <= d && OS.plausible(m.id, x[1])); return h.length ? h[h.length - 1][1] : null; };
    const glu = mk('glu'), crp = mk('crp');
    if (OS.longevity && OS.longevity.phenoReady(s)) {
      const days = [...new Set([...((glu && glu.history) || []), ...((crp && crp.history) || [])].map((x) => x[0]))].filter((d) => d >= y0 && d <= today).sort();
      // a complete panel from that draw (js/pace.js) is a real result; otherwise the latest values stand in (rebuilt)
      days.forEach((d) => { const g = at(glu, d), c = at(crp, d); if (g == null || c == null) return; const pan = OS.pace && OS.pace.panelAt(s, d); const p = OS.longevity.phenoCalc(pan || OS.longevity.phNow(s), g, c, ageAt(d)); if (p != null) rows.set(d, { d, pheno: r1(p), rec: !pan, draw: !!pan }); });
    }
    // stored days, then today from live values: the page draws before the route snapshot saves
    const live = liveRow(s), logRows = (G.log || []).filter((r) => r[0] >= y0 && r[0] < today);
    if (live) logRows.push(live);
    logRows.forEach(([d, myo, pheno, fit, pil]) => {
      const cur = rows.get(d) || { d };
      rows.set(d, { ...cur, myo, fit, pil, pheno: pheno ?? cur.pheno, rec: pheno == null ? !!cur.rec : false, draw: pheno == null ? !!cur.draw : false });
    });
    const pts = [...rows.values()].sort((a, b) => a.d.localeCompare(b.d)).map((p) => ({ ...p, cal: ageAt(p.d) }));
    return { y, y0, y1, today, ageAt, pts };
  }
  // the series with most points this year leads the headline numbers (Myo age once the log has grown)
  function lead(D) {
    const n = (k) => D.pts.filter((p) => p[k] != null).length;
    return ['myo', 'pheno', 'fit'].sort((a, b) => n(b) - n(a))[0];
  }
  function pace(D, k) {
    const xs = D.pts.filter((p) => p[k] != null);
    if (xs.length < 2 || t(xs.at(-1).d) - t(xs[0].d) < 60 * 864e5) return null;
    const mx = xs.reduce((a, p) => a + p.cal, 0) / xs.length, my = xs.reduce((a, p) => a + p[k], 0) / xs.length;
    const num = xs.reduce((a, p) => a + (p.cal - mx) * (p[k] - my), 0), den = xs.reduce((a, p) => a + (p.cal - mx) ** 2, 0);
    return den ? num / den : null;
  }

  /* ── the main chart, drawn at the container's width ── */
  function shape(kind, x0, y0, cls, fill) {
    const x = Math.round(Number(x0) * 10) / 10, y = Math.round(Number(y0) * 10) / 10;
    if (kind === 'diamond') return `<path class="${cls}" d="M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z" ${fill}/>`;
    if (kind === 'square') return `<rect class="${cls}" x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" rx="1.5" ${fill}/>`;
    return `<circle class="${cls}" cx="${x}" cy="${y}" r="5" ${fill}/>`;
  }
  function chart(D, w) {
    const W = Math.max(320, Math.min(860, w)), H = W < 560 ? 260 : 300, L = 40, R = W < 560 ? 78 : 104, T = 16, B = 30;
    const X = (d) => L + (t(d) - t(D.y0)) / (t(D.y1) - t(D.y0)) * (W - L - R);
    const vals = D.pts.flatMap((p) => SERIES.map(([k]) => p[k]).filter((v) => v != null)).concat([D.ageAt(D.y0), D.ageAt(D.y1)]);
    let lo = Math.floor(Math.min(...vals) - 1.5), hi = Math.ceil(Math.max(...vals) + 1.5);
    const step = hi - lo > 24 ? 5 : hi - lo > 10 ? 2 : 1; lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const Y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    const ticks = []; for (let v = lo; v <= hi; v += step) ticks.push(v);
    const months = MON.map((m, i) => ({ m, d: `${D.y}-${String(i + 1).padStart(2, '0')}-01` })).filter((_, i) => W >= 560 || i % 2 === 0);
    const tx = X(D.today);
    // direct labels in the right gutter, spread so they never overlap
    const labs = SERIES.map(([k, name]) => { const xs = D.pts.filter((p) => p[k] != null); const p = xs.at(-1); return p ? { k, name, v: p[k], x: X(p.d), y: Y(p[k]) } : null; }).filter(Boolean)
      .concat([{ k: 'cal', name: 'Calendar age', v: D.ageAt(D.today), x: tx, y: Y(D.ageAt(D.today)) }]).sort((a, b) => a.y - b.y);
    for (let i = 1; i < labs.length; i++) labs[i].ly = Math.max(labs[i].y, (labs[i - 1].ly ?? labs[i - 1].y) + 26);
    labs.forEach((l) => { l.ly = l.ly ?? l.y; });
    const over = labs.length && labs.at(-1).ly > H - B - 4 ? labs.at(-1).ly - (H - B - 4) : 0; labs.forEach((l) => { l.ly -= over; });
    return `<svg class="ls-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Biological ages against calendar age, ${D.y} to date. Details in the table view.">
      <g class="ls-grid">${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>
      <g class="ls-axis">${months.map(({ m, d }) => `<text x="${X(d)}" y="${H - 8}">${m}</text>`).join('')}<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/></g>
      <line class="ls-today" x1="${tx}" x2="${tx}" y1="${T}" y2="${H - B}"/><text class="ls-today-t" x="${tx - 4}" y="${T + 10}" text-anchor="end">Today</text>
      <path class="ls-cal" d="M${X(D.y0)} ${Y(D.ageAt(D.y0))}L${tx} ${Y(D.ageAt(D.today))}"/><path class="ls-cal ahead" d="M${tx} ${Y(D.ageAt(D.today))}L${X(D.y1)} ${Y(D.ageAt(D.y1))}"/>
      ${SERIES.map(([k, , kind]) => { const xs = D.pts.filter((p) => p[k] != null); if (!xs.length) return ''; return `<g class="ls-s ls-${k}">${xs.length > 1 ? `<path class="ls-line" d="${xs.map((p, i) => `${i ? 'L' : 'M'}${X(p.d).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join('')}"/>` : ''}
          ${xs.map((p) => shape(kind, X(p.d), Y(p[k]), `ls-pt ${p.rec && k === 'pheno' ? 'rec' : ''}`, '')).join('')}</g>`; }).join('')}
      <g class="ls-labels">${labs.map((l) => `<line class="ls-lead ls-lead-${l.k}" x1="${l.x + 7}" y1="${l.y}" x2="${W - R + 4}" y2="${l.ly}"/><text class="ls-lab" x="${W - R + 8}" y="${l.ly - 2}">${esc(l.name)}</text><text class="ls-labv" x="${W - R + 8}" y="${l.ly + 11}">${f1(l.v)}</text>`).join('')}</g>
      <line class="ls-cross" x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/>
      <rect class="ls-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/>
    </svg><div class="ls-tip" role="status" hidden></div>`;
  }
  function table(D) {
    if (!D.pts.length) return '';
    return `<div class="tbl-wrap"><table class="tbl compact ls-table"><caption class="sr">Biological ages, ${D.y} to date</caption><thead><tr><th scope="col">Date</th><th scope="col">Calendar age</th><th scope="col">Myo age</th><th scope="col">PhenoAge</th><th scope="col">Fitness age</th><th scope="col">Source</th></tr></thead>
      <tbody>${[...D.pts].reverse().map((p) => `<tr><th scope="row">${fmt(p.d)}</th><td class="num">${f1(p.cal)}</td><td class="num">${f1(p.myo)}</td><td class="num">${f1(p.pheno)}</td><td class="num">${f1(p.fit)}</td><td class="small">${p.rec && p.myo == null ? 'Rebuilt from that day\'s labs' : p.draw && p.myo == null ? 'Blood draw' : 'Daily log'}</td></tr>`).join('')}</tbody></table></div>`;
  }

  /* ── longevity markers, this year: one small chart each, against the optimal band ── */
  function mini(s, id, D) {
    const m = s.markers.find((x) => x.id === id); if (!m) return '';
    const pts = (m.history || []).filter((h) => h[0] >= D.y0 && h[0] <= D.today && OS.plausible(m.id, h[1])).sort((a, b) => a[0].localeCompare(b[0]));
    const e = OS.markerEval(m), o = m.optimal || [null, null];
    if (!pts.length) return `<article class="ls-mini"><header><b>${esc(m.name)}</b>${pill('muted', 'No result this year')}</header><p class="muted small">Import labs on Biology to track it.</p></article>`;
    const W = 260, H = 92, L = 6, R = 6, T = 8, B = 18;
    const vs = pts.map((p) => +p[1]).concat(o.filter((x) => x != null));
    let lo = Math.min(...vs), hi = Math.max(...vs); const pad = (hi - lo) * 0.18 || Math.abs(hi) * 0.1 || 1; lo -= pad; hi += pad;
    const X = (d) => L + (t(d) - t(D.y0)) / (t(D.y1) - t(D.y0)) * (W - L - R), Y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    const b0 = o[1] == null ? T : Y(o[1]), b1 = o[0] == null ? H - B : Y(o[0]);
    const first = pts[0], last = pts.at(-1), d = +last[1] - +first[1];
    return `<article class="ls-mini"><header><b>${esc(m.name)}</b>${pill(e.status, e.label)}</header>
      <p class="ls-mini-v"><b class="num">${esc(last[1])}</b> <span class="muted small">${esc(m.unit)}</span>${pts.length > 1 ? ` <span class="small">${sgn(d, Math.abs(d) < 10 ? 1 : 0)} since ${fmt(first[0])}</span>` : ''}</p>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.name)}: ${pts.map((p) => `${fmt(p[0])} ${p[1]}`).join(', ')}. Optimal ${esc(OS.ui.fmtR(o))} ${esc(m.unit)}.">
        <rect class="ls-band" x="${L}" y="${Math.min(b0, b1)}" width="${W - L - R}" height="${Math.max(2, Math.abs(b1 - b0))}"/>
        <line class="ls-mini-axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><text x="${L}" y="${H - 4}" class="ls-mini-t">Jan</text><text x="${W - R}" y="${H - 4}" text-anchor="end" class="ls-mini-t">Dec</text>
        ${pts.length > 1 ? `<path class="ls-mini-line" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(+p[1]).toFixed(1)}`).join('')}"/>` : ''}
        ${pts.map((p, i) => `<circle class="ls-mini-pt ${i === pts.length - 1 ? 'last' : ''}" cx="${X(p[0]).toFixed(1)}" cy="${Y(+p[1]).toFixed(1)}" r="4"><title>${fmt(p[0])}: ${p[1]} ${esc(m.unit)}</title></circle>`).join('')}
      </svg><p class="ls-mini-o small muted">Optimal ${esc(OS.ui.fmtR(o))} ${esc(m.unit)} (shaded)</p></article>`;
  }

  function card(s, sc) {
    const D = ytd(s), S = OS.longevity.summary(s, sc), age = s.profile.age;
    const k = lead(D), xs = D.pts.filter((p) => p[k] != null), name = SERIES.find((x) => x[0] === k)[1];
    const change = xs.length > 1 ? xs.at(-1)[k] - xs[0][k] : null, pc = pace(D, k);
    const logged = D.pts.filter((p) => p.pil != null).map((p) => [p.d, p.pil]), pil = logged.length ? logged.at(-1)[1] : null, pil0 = logged.length > 1 ? logged[0][1] : null;
    const tile = (label, val, sub, cls = '') => `<div class="ls-tile ${cls}"><span>${label}</span><b class="num">${val}</b><em>${sub}</em></div>`;
    const empty = !D.pts.length;
    return `<section class="card ls" aria-labelledby="ls-h">
      <div class="card-h"><div><h2 id="ls-h">Lifespan dashboard · ${D.y} to date</h2><span class="muted small">1 January to ${fmt(D.today)} · updates every day you open Myo</span></div>
        ${empty ? '' : `<div class="seg" role="group" aria-label="Show as"><button aria-pressed="${V.view === 'chart'}" data-act="ls-view" data-v="chart">Chart</button><button aria-pressed="${V.view === 'table'}" data-act="ls-view" data-v="table">Table</button></div>`}</div>
      <div class="ls-tiles">
        ${tile('Myo age now', f1(S.myoAge), S.myoAge == null ? 'needs labs or a resting HR' : `${sgn(S.myoAge - age)} y vs your age ${age}`)}
        ${tile(`${name} since ${xs.length ? fmt(xs[0].d) : 'January'}`, change == null ? '—' : `${sgn(change)} y`, change == null ? 'needs two results this year' : change < 0 ? 'lower: biologically younger' : change > 0 ? 'higher: biologically older' : 'no change', change == null ? '' : change < 0 ? 'good' : 'warn')}
        ${tile('Pace of ageing', pc == null ? '—' : pc.toFixed(2), pc == null ? 'needs results 2 months apart' : pc < 0 ? 'years per year: falling' : pc < 1 ? 'years per year: slower than the calendar' : 'years per year: faster than the calendar', pc == null ? '' : pc < 1 ? 'good' : 'warn')}
        ${tile('Healthspan pillars', pil == null ? '—' : pil, pil0 == null ? 'average of 7 · tracking starts today' : `average of 7 · ${sgn(pil - pil0, 0)} since ${fmt(logged[0][0])}`)}
      </div>
      ${empty ? `<p class="muted">Your chart starts with your first biological age. Add the 7 PhenoAge labs below with fasting glucose and hs-CRP on Biology, or connect a ring or strap for a fitness age.</p>` : `
      <div class="ls-legend" aria-hidden="true">${SERIES.filter(([kk]) => D.pts.some((p) => p[kk] != null)).map(([kk, n, kind]) => `<span><svg width="14" height="14" viewBox="-7 -7 14 14">${shape(kind, 0, 0, `ls-pt ls-${kk}-f`, '')}</svg>${n}</span>`).join('')}<span><svg width="22" height="8"><path class="ls-cal" d="M1 4H21"/></svg>Calendar age</span>${D.pts.some((p) => p.rec) ? '<span><svg width="14" height="14" viewBox="-7 -7 14 14"><path class="ls-pt rec ls-pheno-f" d="M0 -6L6 0L0 6L-6 0Z"/></svg>Rebuilt from past labs</span>' : ''}</div>
      <div class="ls-chart" id="ls-chart" ${V.view === 'table' ? 'hidden' : ''}></div>
      <div class="ls-tablewrap" ${V.view === 'chart' ? 'hidden' : ''}>${table(D)}</div>`}
      <p class="fine">Below the calendar-age line means your body is ageing slower than the years. Hollow points are rebuilt from that day's glucose and hs-CRP with your latest values for the other PhenoAge labs; solid ones on a draw day use that draw's full panel. Myo age and fitness age are logged daily from your first visit. Biological age is an estimate to guide your plan, not a lifespan prediction.</p>
      <h3 class="ls-sub">Longevity markers this year</h3>
      <div class="ls-minis">${MINI.map((id) => mini(s, id, D)).join('')}</div>
    </section>`;
  }

  function mount(root, s) {
    const box = root.querySelector('#ls-chart'); if (!box) return;
    const D = ytd(s);
    let raf = 0;
    const draw = () => { raf = 0; box.innerHTML = chart(D, box.clientWidth || 720); wire(); };
    // crosshair: the nearest day with data, its values, and calendar age
    function wire() {
      const svg = box.querySelector('svg'), hit = svg.querySelector('.ls-hit'), cross = svg.querySelector('.ls-cross'), tip = box.querySelector('.ls-tip');
      const W = +svg.getAttribute('width'), L = 40, R = W < 560 ? 78 : 104;
      const X = (d) => L + (t(d) - t(D.y0)) / (t(D.y1) - t(D.y0)) * (W - L - R);
      const move = (ev) => {
        const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * (W / r.width);
        let best = null; D.pts.forEach((p) => { const dx = Math.abs(X(p.d) - x); if (!best || dx < best.dx) best = { p, dx }; });
        if (!best || best.dx > 40) { cross.setAttribute('visibility', 'hidden'); tip.hidden = true; return; }
        const p = best.p, px = X(p.d);
        cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
        tip.innerHTML = `<b>${fmt(p.d)}</b>${SERIES.filter(([k]) => p[k] != null).map(([k, n]) => `<span><i class="ls-sw ls-${k}-f"></i>${n} ${f1(p[k])}${k === 'pheno' && p.rec ? ' (rebuilt)' : ''}</span>`).join('')}<span class="muted">Calendar age ${f1(p.cal)}</span>`;
        tip.hidden = false;
        const left = px * (r.width / W); tip.style.left = `${Math.min(Math.max(8, left + 12), r.width - tip.offsetWidth - 8)}px`;
      };
      hit.addEventListener('pointermove', move); hit.addEventListener('pointerdown', move);
      hit.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); tip.hidden = true; });
    }
    draw();
    const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(draw); }) : null;
    if (ro) ro.observe(box);
    return () => { if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }

  OS.act('ls-view', (el) => { V.view = el.dataset.v; OS.render(); });
  OS.lifespan = { card, mount, ytd, snapshot };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PACE OF AGING: how many biological years pass for each calendar year ═══
   Blood: Levine PhenoAge (2018) at every complete draw. A draw is one day with all 7 panel labs (from the Health
   record or the PhenoAge form on Longevity) plus fasting glucose and hs-CRP from Biology within 45 days of it.
   Pace = the slope of PhenoAge against calendar age across the draws (two draws: the change between them), shown
   only once the draws span 6 months, because one draw during an infection moves PhenoAge for weeks.
   Epigenetic: results the member types in, or reads from a report PDF, from a DNA-methylation test (DunedinPACE,
   GrimAge, other clocks), each with its test date and lab. Myo never converts one clock into another and only
   compares results from the same test. It doesn't sell, order or interpret these tests beyond this. */
(function () {
  'use strict';
  const { esc, pill, dayKey, fmtDate, uid } = OS;
  const YEAR = 365.25 * 864e5, DAY = 864e5, WIN = 45, SPAN = 180;
  const t = (d) => Date.parse(d + 'T12:00:00Z');
  const f2 = (x) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(2));
  const f1 = (x) => (x == null || !Number.isFinite(x) ? '—' : x.toFixed(1));
  const sgn = (x, d = 1) => (x == null || !Number.isFinite(x) ? '—' : `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(x).toFixed(d)}`);
  const KEYS = ['alb', 'cr', 'lym', 'mcv', 'rdw', 'alp', 'wbc'];
  const NAME = { alb: 'albumin', cr: 'creatinine', lym: 'lymphocyte %', mcv: 'MCV', rdw: 'RDW', alp: 'alkaline phosphatase', wbc: 'white cells' };
  // epigenetic tests: [id, name, kind (pace | age), about]
  const EPI = [
    ['dunedinpace', 'DunedinPACE', 'pace', 'Pace of aging from one blood sample (Belsky et al., 2022), trained on 20 years of change in the Dunedin Study. 1.00 is the study’s average pace; 0.80 means 20% slower.'],
    ['grimage', 'GrimAge', 'age', 'A clock trained on time to death (Lu et al., 2019). Read it against your age on the test day.'],
    ['dnampheno', 'DNAm PhenoAge', 'age', 'The DNA-methylation version of PhenoAge (Levine et al., 2018).'],
    ['horvath', 'Horvath clock', 'age', 'The first multi-tissue clock (2013). Tracks calendar age closely and moves little with lifestyle.'],
    ['otherage', 'Another clock (an age)', 'age', ''],
    ['otherpace', 'Another pace measure', 'pace', '']
  ];
  const epiOf = (id) => EPI.find((e) => e[0] === id) || EPI[4];
  // sample member only: two earlier draws, so the example shows a pace (dates follow the sample's glucose results)
  // (glucose and hs-CRP improved over the year while RDW crept up, so PhenoAge moves slower than the calendar: about 0.8)
  const SAMPLE_HIST = [{ alb: 4.6, cr: 1.0, lym: 32, mcv: 89, rdw: 12.6, alp: 66, wbc: 6.1 }, { alb: 4.6, cr: 1.0, lym: 32, mcv: 89, rdw: 12.9, alp: 65, wbc: 5.9 }];
  const P = { file: '' };
  // a date with its year when it isn't this year
  const fmtY = (d) => (d && d.slice(0, 4) !== dayKey().slice(0, 4) ? new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(d));

  function ensure(s) {
    const G = OS.longevity.ensure(s);
    if (!Array.isArray(G.epi)) G.epi = [];
    if (!Array.isArray(G.phHist)) {
      G.phHist = [];
      const glu = s.sample && s.markers.find((m) => m.id === 'glu'), gd = ((glu && glu.history) || []).map((h) => h[0]).sort();
      if (gd.length >= 3) {
        G.phHist = [[gd[0], SAMPLE_HIST[0]], [gd[1], SAMPLE_HIST[1]], [gd[gd.length - 1], { ...OS.longevity.SAMPLE_PH }]];
        if (!G.epi.length) G.epi = [{ id: uid(), test: 'dunedinpace', value: 0.93, d: gd[0], lab: 'Sample lab', sample: true }, { id: uid(), test: 'dunedinpace', value: 0.88, d: gd[gd.length - 1], lab: 'Sample lab', sample: true }];
      }
    }
    return G;
  }

  /* ── blood draws: one entry per day that has any PhenoAge lab ── */
  function draws(s) {
    const G = ensure(s), byDay = new Map(), labs = (s.record && s.record.labs) || {}, REC = OS.longevity.REC;
    const add = (d, k, v) => { if (!d || v == null || !Number.isFinite(+v)) return; const o = byDay.get(d) || {}; o[k] = +v; byDay.set(d, o); };
    G.phHist.forEach(([d, o]) => KEYS.forEach((k) => add(d, k, o && o[k])));
    Object.entries(REC).forEach(([k, id]) => (labs[id] || []).forEach(([d, v]) => add(d, k, v)));   // the record wins on the same day
    (labs.lymph || []).forEach(([d, v]) => { const o = byDay.get(d); if (o && o.lym == null && o.wbc > 0) o.lym = Math.round((1000 * v) / o.wbc) / 10; });
    const today = dayKey(), age = s.profile.age, ageAt = (d) => age - (t(today) - t(d)) / YEAR;
    const near = (id, d) => {
      const m = s.markers.find((x) => x.id === id); if (!m) return null;
      let h = (m.history || []).filter((x) => OS.plausible(id, x[1]));
      if (!h.length && OS.hasValue(m) && s.labsDate) h = [[s.labsDate, m.value]];
      h = h.filter((x) => Math.abs(t(x[0]) - t(d)) <= WIN * DAY).sort((a, b) => Math.abs(t(a[0]) - t(d)) - Math.abs(t(b[0]) - t(d)));
      return h.length ? { v: +h[0][1], d: h[0][0] } : null;
    };
    return [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([d, ph]) => {
      const missing = KEYS.filter((k) => ph[k] == null), glu = near('glu', d), crp = near('crp', d), cal = ageAt(d);
      if (!glu) missing.push('fasting glucose'); if (!crp) missing.push('hs-CRP');
      const pheno = missing.length ? null : OS.longevity.phenoCalc(ph, glu.v, crp.v, cal);
      return { d, ph, glu, crp, cal, pheno, missing: missing.map((k) => NAME[k] || k) };
    });
  }
  // the full panel from the draw nearest a day (within 45 days), for charts that rebuild PhenoAge on that day
  function panelAt(s, d) {
    const xs = draws(s).filter((x) => KEYS.every((k) => x.ph[k] != null) && Math.abs(t(x.d) - t(d)) <= WIN * DAY);
    if (!xs.length) return null;
    xs.sort((a, b) => Math.abs(t(a.d) - t(d)) - Math.abs(t(b.d) - t(d)));
    return xs[0].ph;
  }
  // least-squares slope of PhenoAge on calendar age; null until the draws span 6 months
  function bloodPace(ds) {
    const xs = ds.filter((x) => x.pheno != null);
    if (xs.length < 2 || t(xs[xs.length - 1].d) - t(xs[0].d) < SPAN * DAY) return null;
    const mx = xs.reduce((a, p) => a + p.cal, 0) / xs.length, my = xs.reduce((a, p) => a + p.pheno, 0) / xs.length;
    const num = xs.reduce((a, p) => a + (p.cal - mx) * (p.pheno - my), 0), den = xs.reduce((a, p) => a + (p.cal - mx) ** 2, 0);
    return den ? { v: num / den, n: xs.length, from: xs[0].d, to: xs[xs.length - 1].d } : null;
  }
  function epiLatest(s, kind) {
    const L = ensure(s).epi.filter((e) => epiOf(e.test)[2] === kind && Number.isFinite(+e.value)).sort((a, b) => a.d.localeCompare(b.d));
    return L.length ? L[L.length - 1] : null;
  }
  function summary(s) {
    const ds = draws(s), bp = bloodPace(ds), full = ds.filter((x) => x.pheno != null), last = full[full.length - 1] || null;
    const dp = ensure(s).epi.filter((e) => e.test === 'dunedinpace' && Number.isFinite(+e.value)).sort((a, b) => a.d.localeCompare(b.d));
    return { ds, full, last, blood: bp, dunedin: dp.length ? dp[dp.length - 1] : null, dunedinAll: dp, pace: epiLatest(s, 'pace') };
  }

  /* ── view ── */
  const paceWord = (v) => (v == null ? '' : v < 0 ? 'falling: biologically younger with time' : v < 0.95 ? 'slower than the calendar' : v <= 1.05 ? 'about the calendar’s pace' : 'faster than the calendar');
  const paceSt = (v) => (v == null ? 'muted' : v < 0.95 ? 'good' : v <= 1.05 ? 'muted' : 'warn');
  // a 0–2 scale: 1.00 is one biological year per calendar year
  function scale(items) {
    const W = 600, H = 74, L = 18, R = 18, X = (v) => L + (Math.max(0, Math.min(2, v)) / 2) * (W - L - R);
    const ticks = [0, 0.5, 1, 1.5, 2];
    return `<svg class="pc-scale" viewBox="0 0 ${W} ${H}" role="img" aria-label="Pace of aging scale from 0 to 2 years per year. ${items.map((i) => `${i.label} ${f2(i.v)}`).join('. ')}.">
      <rect x="${L}" y="26" width="${X(1) - L}" height="10" rx="5" class="pc-slow"/><rect x="${X(1)}" y="26" width="${W - R - X(1)}" height="10" rx="5" class="pc-fast"/>
      ${ticks.map((v) => `<line x1="${X(v)}" x2="${X(v)}" y1="38" y2="44" class="pc-tk"/><text x="${X(v)}" y="58" text-anchor="middle" class="pc-tt">${v.toFixed(1)}</text>`).join('')}
      <line x1="${X(1)}" x2="${X(1)}" y1="16" y2="46" class="pc-one"/><text x="${X(1)}" y="12" text-anchor="middle" class="pc-tt b">calendar pace</text>
      <text x="${L}" y="${H - 2}" class="pc-tt">slower</text><text x="${W - R}" y="${H - 2}" text-anchor="end" class="pc-tt">faster</text>
      ${items.map((i) => `<g class="pc-pt pc-${i.k}">${i.k === 'blood' ? `<path d="M${X(i.v)} 22L${X(i.v) + 9} 31L${X(i.v)} 40L${X(i.v) - 9} 31Z"/>` : `<circle cx="${X(i.v)}" cy="31" r="8"/>`}<title>${esc(i.label)} ${f2(i.v)}${i.v < 0 || i.v > 2 ? ' (off the scale)' : ''}</title></g>`).join('')}
    </svg>`;
  }
  function card(s) {
    if (!OS.longevity) return '';
    const S = summary(s), G = ensure(s), age = s.profile.age, today = dayKey();
    const ageAt = (d) => age - (t(today) - t(d)) / YEAR;
    const tile = (label, val, sub, cls = '') => `<div class="ls-tile ${cls}"><span>${label}</span><b class="num">${val}</b><em>${sub}</em></div>`;
    const bv = S.blood && S.blood.v, ev = S.pace ? +S.pace.value : null;
    const partial = S.ds.filter((x) => x.pheno == null && x.missing.length && x.missing.length < 9).slice(-2);
    const items = [bv != null ? { k: 'blood', v: bv, label: 'From blood tests' } : null, ev != null ? { k: 'epi', v: ev, label: epiOf(S.pace.test)[1] } : null].filter(Boolean);
    const drawRows = S.full.slice().reverse().map((x) => `<tr><th scope="row">${esc(fmtY(x.d))}</th><td class="num">${f1(x.cal)}</td><td class="num">${f1(x.pheno)}</td><td class="num">${sgn(x.pheno - x.cal)} y</td><td class="small muted">glucose ${esc(x.glu.v)}${x.glu.d !== x.d ? ` (${esc(fmtY(x.glu.d))})` : ''} · hs-CRP ${esc(x.crp.v)}${x.crp.d !== x.d ? ` (${esc(fmtY(x.crp.d))})` : ''}</td></tr>`).join('');
    const epiRows = G.epi.slice().sort((a, b) => b.d.localeCompare(a.d)).map((e) => {
      const T = epiOf(e.test), v = +e.value, name = e.name && T[0].startsWith('other') ? e.name : T[1];
      const read = T[2] === 'pace' ? `${f2(v)} y/y` : `${f1(v)} y · ${sgn(v - ageAt(e.d))} vs your age then`;
      return `<li><span><b>${esc(name)}</b> <span class="num">${esc(read)}</span><span class="muted small block">${esc(fmtY(e.d))}${e.lab ? ` · ${esc(e.lab)}` : ''}${e.sample ? ' · sample' : ''}</span></span><button class="lb-del" data-act="pc-del" data-id="${esc(e.id)}" aria-label="Remove ${esc(name)} result from ${esc(fmtY(e.d))}">${OS.icon('x', 12)}</button></li>`;
    }).join('');
    const dTrend = S.dunedinAll.length > 1 ? +S.dunedinAll[S.dunedinAll.length - 1].value - +S.dunedinAll[0].value : null;
    return `<section class="card pc" aria-labelledby="pc-h">
      <div class="card-h"><div><h2 id="pc-h">Pace of aging</h2><span class="muted small">Biological years per calendar year · 1.00 means ageing at the calendar’s speed</span></div></div>
      <div class="ls-tiles">
        ${tile('From blood tests', bv == null ? '—' : f2(bv), bv == null ? (S.full.length >= 2 ? 'needs draws 6 months apart' : `needs 2 complete draws · you have ${S.full.length}`) : `${paceWord(bv)} · ${S.blood.n} draws`, bv == null ? '' : paceSt(bv))}
        ${tile('From an epigenetic test', ev == null ? '—' : f2(ev), ev == null ? 'add a DunedinPACE result' : `${esc(epiOf(S.pace.test)[1])} · ${esc(fmtY(S.pace.d))}`, ev == null ? '' : paceSt(ev))}
        ${tile('PhenoAge at your last draw', S.last ? f1(S.last.pheno) : '—', S.last ? `${sgn(S.last.pheno - S.last.cal)} y vs your age · ${esc(fmtY(S.last.d))}` : 'needs one complete draw')}
        ${tile('DunedinPACE change', dTrend == null ? '—' : sgn(dTrend, 2), dTrend == null ? 'needs two results' : `since ${esc(fmtY(S.dunedinAll[0].d))}`, dTrend == null ? '' : dTrend < 0 ? 'good' : dTrend > 0 ? 'warn' : '')}
      </div>
      ${items.length ? scale(items) + `<div class="pc-key" aria-hidden="true">${items.map((i) => `<span><i class="pc-k pc-${i.k}"></i>${esc(i.label)} ${f2(i.v)}</span>`).join('')}</div>` : ''}
      <div class="grid g-2 pc-grid">
        <div><h3 class="ls-sub">Blood draws</h3>
          ${S.full.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">PhenoAge at each complete blood draw</caption><thead><tr><th scope="col">Draw</th><th scope="col">Your age</th><th scope="col">PhenoAge</th><th scope="col">Gap</th><th scope="col">Inputs</th></tr></thead><tbody>${drawRows}</tbody></table></div>` : '<p class="small muted">No complete draw yet. Enter the 7 PhenoAge labs below with the draw date, or import a full report on the Health record, with fasting glucose and hs-CRP from the same draw.</p>'}
          ${partial.length ? `<ul class="pc-miss">${partial.map((x) => `<li>${esc(fmtY(x.d))}: missing ${esc(x.missing.join(', '))}</li>`).join('')}</ul>` : ''}</div>
        <div><h3 class="ls-sub">Epigenetic tests</h3>
          ${epiRows ? `<ul class="rc-items pc-epi">${epiRows}</ul>` : '<p class="small muted">No results yet. If you’ve had a DNA-methylation test, add the numbers from its report.</p>'}
          <form class="pc-form" data-submit="pc-add">
            <label class="field" for="pc-test"><span>Test</span><select id="pc-test" name="test">${EPI.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select></label>
            <label class="field" for="pc-val"><span>Result <em>years per year, or years for a clock</em></span><input id="pc-val" name="value" type="number" step="0.01" min="0" max="150" required></label>
            <label class="field" for="pc-d"><span>Sample date</span><input id="pc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}" required></label>
            <label class="field" for="pc-lab"><span>Lab or company</span><input id="pc-lab" name="lab" type="text" maxlength="60" autocomplete="off"></label>
            <label class="field" for="pc-name"><span>Name of the measure <em>only for “another”</em></span><input id="pc-name" name="name" type="text" maxlength="40" autocomplete="off"></label>
            <label class="field" for="pc-file"><span>Or read the report <em>PDF, on this device</em></span><input id="pc-file" type="file" accept=".pdf,application/pdf" data-change="pc-file"></label>
            <div class="form-end"><button class="btn sm">Add result</button></div>
          </form>
          ${P.file ? `<p class="small" role="status">${esc(P.file)}</p>` : ''}</div>
      </div>
      <p class="fine">Blood pace is the trend of PhenoAge across your draws, so it steadies with more draws over a longer time; a single draw during an infection, after hard training or after a poor night can lift PhenoAge for a few weeks. Compare draws taken when you’re well. Epigenetic clocks differ by several years for the same sample, so Myo compares results from the same test and lab only. Ages on past dates count back from your age today. Both are estimates to guide your plan, not a prediction of lifespan or a diagnosis.</p>
    </section>`;
  }

  /* ── actions ── */
  OS.act('pc-add', (f) => {
    const E = f.elements, test = EPI.some((e) => e[0] === E.test.value) ? E.test.value : 'otherage', v = parseFloat(E.value.value), d = E.d.value;
    const kind = epiOf(test)[2];
    if (!Number.isFinite(v) || (kind === 'pace' ? v <= 0 || v > 3 : v < 1 || v > 150)) { OS.toast(kind === 'pace' ? 'A pace is usually between 0.5 and 1.5 years per year: check the report.' : 'A clock result is an age in years: check the report.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > dayKey()) { OS.toast('Add the date the sample was taken'); return; }
    const item = { id: uid(), test, value: Math.round(v * 1000) / 1000, d, lab: E.lab.value.trim().slice(0, 60) };
    if (test.startsWith('other') && E.name.value.trim()) item.name = E.name.value.trim().slice(0, 40);
    P.file = '';
    OS.update((s) => { const G = ensure(s); G.epi = G.epi.filter((e) => !e.sample).concat([item]); });
    OS.logEvent('labs', `${item.name || epiOf(test)[1]} ${kind === 'pace' ? f2(item.value) : f1(item.value)}`, `Epigenetic test${item.lab ? ` · ${item.lab}` : ''}`, { route: 'longevity' });
    OS.toast('Result added to your pace of aging');
  });
  OS.act('pc-del', (el) => { OS.update((s) => { const G = ensure(s); G.epi = G.epi.filter((e) => e.id !== el.dataset.id); }); });
  // read a report PDF on this device and fill the form; the member checks the numbers and saves
  const FIND = [
    ['dunedinpace', /dunedin\s*-?\s*pace[^0-9\n]{0,60}?(\d\.\d{1,3})/i],
    ['grimage', /grim\s*age\s*2?[^0-9\n]{0,60}?(\d{2,3}(?:\.\d{1,2})?)/i],
    ['dnampheno', /dnam\s*pheno\s*age[^0-9\n]{0,60}?(\d{2,3}(?:\.\d{1,2})?)/i],
    ['otherpace', /pace\s+of\s+aging[^0-9\n]{0,60}?(\d\.\d{1,3})/i]
  ];
  OS.change('pc-file', async (el) => {
    const file = el.files && el.files[0], form = el.form; if (!file || !form) return;
    if (!OS.pdfText) { OS.toast('Reading PDFs isn’t available here. Type the numbers from the report.'); return; }
    if (file.size > 25e6) { OS.toast('That file is too big to read here. Type the numbers from the report.'); return; }
    let text = '';
    try { text = await OS.pdfText(await file.arrayBuffer()); } catch (e) { OS.toast((e && e.message) || 'Couldn’t read that PDF. Type the numbers from the report.'); return; }
    const hit = FIND.map(([id, re]) => { const m = re.exec(text); return m ? [id, parseFloat(m[1])] : null; }).filter(Boolean);
    const dm = /(?:collect(?:ion|ed)|sample|specimen)\s*(?:date)?[^0-9\n]{0,20}(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})/i.exec(text);
    if (!hit.length) { P.file = `Couldn’t find a DunedinPACE or clock result in “${file.name}”. Type the numbers from the report.`; OS.render(); return; }
    const [id, v] = hit[0];
    form.elements.test.value = id; form.elements.value.value = String(v);
    if (dm) { const raw = dm[1], iso = /^\d{4}/.test(raw) ? raw : (() => { const [a, b, c] = raw.split('/'); return `${c}-${a.padStart(2, '0')}-${b.padStart(2, '0')}`; })(); if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && iso <= dayKey()) form.elements.d.value = iso; }
    const msg = `Found ${epiOf(id)[1]} ${v}${hit.length > 1 ? ` (and ${hit.length - 1} more: add each one)` : ''}. Check it against the report, add the lab, then press Add result.`;
    const live = form.parentElement.querySelector('[role="status"]');
    if (live) live.textContent = msg; else form.insertAdjacentHTML('afterend', `<p class="small" role="status">${esc(msg)}</p>`);
  });

  OS.pace = { card, draws, panelAt, bloodPace, summary, ensure, EPI, status(s) { const S = summary(s), v = S.blood ? S.blood.v : S.pace ? +S.pace.value : null; return v == null ? null : [`Pace of aging ${f2(v)}`, paceSt(v)]; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — HEART: anatomy, the cardiac cycle, rhythm and coronary views, tied to your own numbers ═══
   Anatomy   · an original schematic of the four chambers, valves, great vessels and conduction system; tap any part
   Cycle     · one heartbeat at your resting heart rate: pressures, volume, ECG and heart sounds on one time axis,
               valves opening and closing on the heart beside it, optional synthesised "lub-dub"
   Rhythm    · an ECG strip built from your resting heart rate and HRV, with breathing-linked variation (a slider
               shows why slow breathing raises HRV) and every wave and interval labelled
   Coronary  · a 3D coronary tree projected like a cath-lab C-arm: RAO/LAO rotation, cranial/caudal angulation, the
               standard views, dominance, a fluoroscopy look and how much of each vessel is foreshortened
   Your heart· resting heart rate, HRV, blood pressure, VO2max and the lipid and inflammation markers that matter
   Display-only and teaching (launch plan item r0e): no signal or image from a device is analysed here, and blood pressure
   shows no urgent card (r0c). Every drawing and model here is original and schematic. This page teaches; it never reads or interprets a member's
   own ECG, heart sounds or angiogram. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const H = { tab: 'anatomy', sel: null, flow: true, cond: false, play: true, slow: false, sound: false,
    alpha: -30, beta: -30, sys: 'left', dom: 'right', look: 'fluoro', labels: true, fs: true, breath: 6 };
  const TABS = [['anatomy', 'Anatomy'], ['cycle', 'Cycle'], ['rhythm', 'Rhythm'], ['coronary', 'Coronary views'], ['you', 'Your heart']];
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const hrOf = (s) => clamp(Math.round((s.vitals && s.vitals.rhr) || 60), 40, 150);

  /* ── anatomy: the parts, what they do, and which of your numbers relate ── */
  const PARTS = {
    ra: ['Right atrium', 'Collects oxygen-poor blood from the body through the two venae cavae and passes it to the right ventricle. Its wall holds the sinoatrial (SA) node, the heart\'s natural pacemaker.', 'Resting heart rate is set here, by the SA node.'],
    rv: ['Right ventricle', 'Pumps blood through the pulmonary valve to the lungs. Lung pressures are low (about 25 mmHg at peak), so its wall is thin.', 'Endurance training enlarges both ventricles in step.'],
    la: ['Left atrium', 'Receives oxygen-rich blood from the lungs through four pulmonary veins. Its final squeeze, the atrial kick, adds roughly a fifth of each filling.', 'Long-standing high blood pressure makes this chamber work harder.'],
    lv: ['Left ventricle', 'The main pump. It drives blood through the aortic valve to the whole body at about 120 mmHg, so its wall is the thickest, around 1 cm.', 'Your VO2max and resting heart rate track how much blood it moves per beat.'],
    sep: ['Septum', 'The muscular wall between the left and right ventricles. The electrical signal runs down it in the bundle branches.', null],
    tv: ['Tricuspid valve', 'Three leaflets between the right atrium and right ventricle. It shuts as the ventricle contracts, making part of the first heart sound (lub).', null],
    pv: ['Pulmonary valve', 'Opens as the right ventricle ejects into the pulmonary trunk; it closes at the end of ejection, part of the second heart sound (dub).', null],
    mv: ['Mitral valve', 'Two leaflets between the left atrium and left ventricle, tethered by chordae. Its closure is the loudest part of "lub".', null],
    av: ['Aortic valve', 'Three cusps at the start of the aorta. It opens when left ventricular pressure passes aortic pressure and closes at the end of ejection, the "dub".', null],
    ao: ['Aorta', 'The body\'s main artery. It arches over the heart and runs down in front of the spine. Its stretch absorbs each beat and keeps blood moving between beats.', 'Your blood pressure is the pressure inside it.'],
    pa: ['Pulmonary trunk', 'Carries oxygen-poor blood from the right ventricle and splits into the left and right pulmonary arteries.', null],
    svc: ['Superior vena cava', 'Returns blood from the head, neck and arms to the right atrium.', null],
    ivc: ['Inferior vena cava', 'Returns blood from the abdomen and legs to the right atrium. Leg muscles squeezing the veins help it along.', null],
    pvs: ['Pulmonary veins', 'Four veins bringing freshly oxygenated blood from the lungs to the left atrium.', null],
    sa: ['Sinoatrial node', 'A cluster of pacemaker cells that fires 60 to 100 times a minute at rest. Your nervous system speeds it up or slows it down beat to beat, which is what HRV measures.', 'Heart rate and HRV.'],
    avn: ['Atrioventricular node', 'Delays the signal for about a tenth of a second so the atria finish emptying before the ventricles contract. This delay is the PR interval on an ECG.', null],
    his: ['Bundle of His and bundle branches', 'Carry the signal down the septum to both ventricles. Their speed is why the QRS complex on an ECG is narrow.', null],
    purk: ['Purkinje fibres', 'Spread the signal through the ventricle walls from the apex upward, so the ventricles squeeze from the bottom up, like wringing out a tube.', null],
    cor: ['Coronary arteries', 'The heart\'s own blood supply, running over its surface from the root of the aorta. Plaque builds in their walls over decades.', 'ApoB, Lp(a) and hs-CRP are the markers most tied to coronary plaque. See Coronary views.']
  };
  const flowPath = (d, cls) => `<path class="ht-flow ${cls}" d="${d}"/>`;
  function heartSVG(opts = {}) {
    const sel = opts.sel, k = (id) => `data-act="ht-part" data-k="${id}" class="ht-p ht-${id}${sel === id ? ' sel' : ''}"`;
    const v = (id, x1, y1, x2, y2, dir) => { // a valve: closed = a line across, open = two leaflets swung downstream
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dy = dir * 16;
      return `<g ${k(id)} tabindex="0" role="button" aria-label="${PARTS[id][0]}"><line class="ht-valve-hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
        <g class="ht-vc"><line x1="${x1}" y1="${y1}" x2="${mx}" y2="${my}"/><line x1="${mx}" y1="${my}" x2="${x2}" y2="${y2}"/></g>
        <g class="ht-vo"><line x1="${x1}" y1="${y1}" x2="${x1 + (mx - x1) * 0.45}" y2="${y1 + dy}"/><line x1="${x2}" y1="${y2}" x2="${x2 - (x2 - mx) * 0.45}" y2="${y2 + dy}"/></g></g>`;
    };
    return `<svg class="ht-svg" viewBox="0 0 420 440" role="img" aria-label="Schematic of the heart: four chambers, valves, great vessels${opts.cond ? ' and conduction system' : ''}">
      <g class="ht-vessels">
        <path ${k('ivc')} d="M84 432 L84 252 C84 232 96 220 114 214 L120 228 C108 232 108 242 108 254 L108 432 Z"/>
        <path ${k('pvs')} d="M334 148 L376 138 L379 154 L338 164 Z M336 192 L378 200 L375 216 L333 208 Z"/>
      </g>
      <path class="ht-myo" d="M98 168 C96 142 116 128 150 128 L262 128 C302 124 344 136 346 176 C350 232 344 300 318 352 C296 390 268 410 246 414 C200 380 132 330 108 262 C100 236 98 200 98 168 Z"/>
      <path ${k('sep')} d="M230 240 L236 240 L248 398 L240 396 Z"/>
      <g class="ht-ch">
        <path ${k('ra')} d="M110 160 C110 140 130 134 160 134 C190 134 204 146 204 166 L204 226 L116 226 C110 214 110 190 110 160 Z"/>
        <path ${k('rv')} d="M116 240 L230 240 C232 300 236 350 240 394 C190 366 140 320 116 240 Z"/>
        <path ${k('la')} d="M264 166 C264 146 278 134 300 134 C324 134 338 148 338 172 C338 198 326 214 310 226 L266 226 C264 210 264 186 264 166 Z"/>
        <g class="ht-lvg"><path ${k('lv')} d="M236 240 L308 240 C334 262 340 312 316 350 C298 376 270 392 248 398 C244 350 240 290 236 240 Z"/></g>
      </g>
      <path ${k('ao')} d="M234 240 L234 80 C234 42 268 28 300 30 C338 32 362 54 362 94 L362 122 L340 122 L340 94 C340 68 324 54 300 54 C276 54 258 64 258 84 L258 240 Z"/>
      <path ${k('pa')} d="M206 240 L206 114 L112 114 L112 96 L350 96 L350 114 L230 114 L230 240 Z"/>
      <path ${k('svc')} d="M140 20 L166 20 L166 140 L140 140 Z"/>
      ${v('tv', 124, 233, 198, 233, 1)}${v('mv', 270, 233, 304, 233, 1)}${v('pv', 206, 204, 230, 204, -1)}${v('av', 234, 204, 258, 204, -1)}
      <path class="ht-cor-o" d="M260 214 C254 240 246 300 246 388 M260 214 C292 220 322 230 338 252 M232 214 C200 232 146 238 116 246 C106 272 120 318 150 350"/><path ${k('cor')} d="M260 214 C254 240 246 300 246 388 M260 214 C292 220 322 230 338 252 M232 214 C200 232 146 238 116 246 C106 272 120 318 150 350" fill="none"/>
      ${opts.flow ? `<g class="ht-flows" aria-hidden="true">
        ${flowPath('M153 28 L153 196', 'de')}${flowPath('M96 424 L96 252 L128 220', 'de')}${flowPath('M160 196 L162 312', 'de')}${flowPath('M184 320 L218 250 L218 105 L124 105', 'de')}${flowPath('M218 105 L340 105', 'de')}
        ${flowPath('M372 146 L300 178', 'ox')}${flowPath('M372 208 L300 190', 'ox')}${flowPath('M292 196 L288 320', 'ox')}${flowPath('M274 336 L246 250 L246 76 C246 54 270 42 300 42 C330 44 351 62 351 96 L351 118', 'ox')}</g>` : ''}
      ${opts.cond ? `<g class="ht-cond">
        <circle ${k('sa')} cx="164" cy="146" r="7"/><circle ${k('avn')} cx="212" cy="232" r="6"/>
        <path ${k('his')} d="M212 232 L233 252 M233 252 L222 330 M233 252 L242 330" fill="none"/>
        <path ${k('purk')} d="M222 330 C206 350 180 340 160 318 M242 330 C254 370 292 356 308 328 M232 330 C236 360 240 384 244 396" fill="none"/></g>` : ''}
      ${opts.labels !== false ? `<g class="ht-lbl" aria-hidden="true">
        <text x="160" y="188">RA</text><text x="170" y="292">RV</text><text x="302" y="186">LA</text><text x="282" y="300">LV</text>
        <text x="300" y="22">Aorta</text><text x="172" y="18" text-anchor="start">SVC</text><text x="60" y="424">IVC</text><text x="384" y="182" text-anchor="start">PV</text><text x="299" y="90">PA</text></g>` : ''}
    </svg>`;
  }
  function anatomy(s) {
    const p = H.sel && PARTS[H.sel];
    return `<div class="grid g-2-1 ht-anat"><section class="card ht-stage"><div class="card-h"><h2>Inside the heart</h2>
        <div class="seg" role="group" aria-label="Layers"><button aria-pressed="${H.flow}" data-act="ht-layer" data-k="flow">Blood flow</button><button aria-pressed="${H.cond}" data-act="ht-layer" data-k="cond">Conduction</button></div></div>
        ${heartSVG({ sel: H.sel, flow: H.flow, cond: H.cond })}
        <p class="ht-key small"><span><i class="ht-sw ox"></i>Oxygen-rich</span><span><i class="ht-sw de"></i>Oxygen-poor</span>${H.cond ? '<span><i class="ht-sw cond"></i>Electrical path</span>' : ''}<span class="muted">Viewed from the front: your right is on the left.</span></p></section>
      <section class="card ht-info" aria-live="polite">${p ? `<div class="card-h"><h2>${esc(p[0])}</h2><button class="btn ghost sm" data-act="ht-part" data-k="">Clear</button></div>
        <p>${esc(p[1])}</p>${p[2] ? `<p class="ht-you">${icon('myo', 16)} ${esc(p[2])}</p>` : ''}
        ${H.sel === 'cor' ? '<button class="btn sm" data-act="ht-tab" data-t="coronary">Open coronary views</button>' : ''}`
        : `<div class="card-h"><h2>Tap a part</h2></div><p class="muted">Tap any chamber, valve or vessel to see what it does. Turn on Conduction to see the electrical path that times each beat.</p>`}
        <h3 class="ht-h3">All parts</h3><div class="ht-chips">${Object.entries(PARTS).filter(([kk]) => H.cond || !['sa', 'avn', 'his', 'purk'].includes(kk)).map(([kk, v]) => `<button class="chip-btn ${H.sel === kk ? 'on' : ''}" data-act="ht-part" data-k="${kk}">${esc(v[0])}</button>`).join('')}</div>
        <a class="btn ghost sm" href="#body">${icon('body', 14)} See the real heart in 3D</a></section></div>`;
  }

  /* ── one heartbeat: a time model built from your heart rate ── */
  const ss = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const gauss = (t, c, sd, a) => a * Math.exp(-((t - c) ** 2) / (2 * sd * sd));
  function model(hr) {
    hr = clamp(hr, 40, 140);
    const C = 60000 / hr, lvet = clamp(413 - 1.7 * hr, 220, 330), mvC = 50, avO = 110, avC = avO + lvet, mvO = avC + 80;
    const aOn = C - Math.min(150, (C - mvO) * 0.45), rfE = mvO + Math.min(150, (aOn - mvO) * 0.6);
    const lvpEj = (u) => 80 + 44 * Math.sin(Math.PI * Math.pow(u, 0.75) * 0.88) * (1 - 0.2 * u), pAvc = lvpEj(1), pN = pAvc + 2;
    const S = C - (avC + 30) + avO, tau = S / Math.log((pN - 40) / 40);
    const lvv = (t) => {
      if (t < avO) return 120;
      if (t < avC) return 120 - 70 * (1 - Math.pow(1 - (t - avO) / lvet, 1.8));
      if (t < mvO) return 50;
      const pre = (x) => 50 + 55 * (1 - Math.exp(-(x - mvO) / 60)) + 3 * (x - mvO) / (aOn - mvO);
      if (t < aOn) return pre(t);
      const v0 = pre(aOn); return v0 + (120 - v0) * ss((t - aOn) / (C - aOn - 10));
    };
    const lvp = (t) => {
      if (t < mvC) return 8 + 2 * ss(t / mvC);
      if (t < avO) return 10 + 70 * ss((t - mvC) / (avO - mvC));
      if (t < avC) return lvpEj((t - avO) / lvet);
      if (t < mvO) return pAvc - (pAvc - 5) * ss((t - avC) / (mvO - avC));
      if (t < aOn) return 4 + 2 * (t - mvO) / (aOn - mvO);
      const u = (t - aOn) / (C - aOn); return 6 + 2 * u + 4 * Math.sin(Math.PI * u);
    };
    const aop = (t) => {
      if (t >= avO && t < avC) { const u = (t - avO) / lvet; return Math.max(80, lvpEj(u) - 3 * Math.sin(Math.PI * u)); }
      if (t >= avC && t < avC + 30) { const v = (t - avC) / 30; return pAvc - 7 * Math.sin(Math.PI * v) * (1 - v) + 2 * ss(v); }
      const sTime = t >= avC + 30 ? t - (avC + 30) : t + C - (avC + 30);
      return 40 + (pN - 40) * Math.exp(-sTime / tau);
    };
    const xd = avO + 0.3 * lvet;
    const lap = (t) => {
      if (t < mvC) return 6 + 1 * ss(t / mvC);
      if (t < avO) return 7 + 2.5 * Math.sin(Math.PI * (t - mvC) / (avO - mvC));
      if (t < xd) return 7 - 4 * ss((t - avO) / (xd - avO));
      if (t < mvO) return 3 + 10 * ss((t - xd) / (mvO - xd));
      if (t < rfE) return 13 - 8 * ss((t - mvO) / (rfE - mvO));
      if (t < aOn) return 5 + (t - rfE) / (aOn - rfE);
      const u = (t - aOn) / (C - aOn); return 6 + 6 * Math.sin(Math.PI * u);
    };
    const ecg = (t) => [-C, 0, C].reduce((a, o) => { const x = t + o; return a + gauss(x, C - 110, 22, 0.15) + gauss(x, 12, 5, -0.08) + gauss(x, 38, 8, 1) + gauss(x, 58, 7, -0.22) + gauss(x, avC - 70, 40, 0.28); }, 0);
    const snd = (t) => { const b = (c, w, a) => (t >= c && t < c + w ? a * Math.sin(Math.PI * (t - c) / w) : 0); return b(mvC, 70, 1) + b(avC, 45, 0.75); };
    const phases = [['as0', 0, mvC], ['ivc', mvC, avO], ['ej', avO, avC], ['ivr', avC, mvO], ['rf', mvO, rfE], ['dia', rfE, aOn], ['as', aOn, C]];
    return { hr, C, mvC, avO, avC, mvO, aOn, rfE, lvv, lvp, aop, lap, ecg, snd, phases };
  }
  const PH = {
    ivc: ['Isovolumetric contraction', 'The ventricles start to squeeze. Mitral and tricuspid valves have just shut (the "lub"), and the aortic valve is still closed, so pressure climbs fast with no change in volume.', { mv: 0, tv: 0, av: 0, pv: 0 }],
    ej: ['Ejection', 'Ventricular pressure passes aortic pressure, the aortic and pulmonary valves open, and about 70 mL leaves each ventricle.', { mv: 0, tv: 0, av: 1, pv: 1 }],
    ivr: ['Isovolumetric relaxation', 'The ventricles relax. Aortic pressure is now higher, so the aortic and pulmonary valves snap shut (the "dub"). All four valves are closed.', { mv: 0, tv: 0, av: 0, pv: 0 }],
    rf: ['Rapid filling', 'Ventricular pressure drops below atrial pressure, the mitral and tricuspid valves open and most filling happens in this short window.', { mv: 1, tv: 1, av: 0, pv: 0 }],
    dia: ['Slow filling (diastasis)', 'Blood trickles in from the veins. At faster heart rates this phase is the first to shrink.', { mv: 1, tv: 1, av: 0, pv: 0 }],
    as: ['Atrial contraction', 'The P wave fires the atria, which top up the ventricles with their last squeeze (the atrial kick).', { mv: 1, tv: 1, av: 0, pv: 0 }],
    as0: ['Atrial contraction ends', 'The QRS has started the ventricles; in a moment rising pressure shuts the mitral and tricuspid valves.', { mv: 1, tv: 1, av: 0, pv: 0 }]
  };
  const PH_SHORT = { as0: 'AC', ivc: 'IVC', ej: 'Ejection', ivr: 'IVR', rf: 'Rapid fill', dia: 'Diastasis', as: 'Atrial' };
  function wiggers(M, W = 660) {
    const L = 46, R = 92, X = (t) => L + (t / M.C) * (W - L - R), N = 240;
    const ts = Array.from({ length: N + 1 }, (_, i) => (i / N) * M.C);
    const panel = (y0, h, lo, hi) => (v) => y0 + h - ((v - lo) / (hi - lo)) * h;
    const P = panel(30, 150, 0, 140), V = panel(206, 70, 40, 130), E = panel(300, 60, -0.35, 1.1), Sd = panel(380, 34, -1.1, 1.1);
    const line = (f, Y) => ts.map((t, i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)}`).join('');
    const end = (f, Y) => Y(f(M.C - 1));
    const labs = [['Aortic', 'ao', end(M.aop, P)], ['Left ventricle', 'lv', end(M.lvp, P)], ['Left atrium', 'la', end(M.lap, P)]].sort((a, b) => a[2] - b[2]);
    for (let i = 1; i < labs.length; i++) labs[i][2] = Math.max(labs[i][2], labs[i - 1][2] + 14);
    const band = M.phases.filter(([k]) => k !== 'as0').map(([k, a, b], i) => `<rect class="ht-ph ${i % 2 ? 'alt' : ''}" x="${X(a)}" y="22" width="${Math.max(0, X(b) - X(a))}" height="398"/><text class="ht-ph-t" x="${(X(a) + X(b)) / 2}" y="16" text-anchor="middle">${X(b) - X(a) > 34 ? PH_SHORT[k] : ''}</text>`).join('');
    const yt = (Y, vals, u) => vals.map((v) => `<line class="ht-grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ht-ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}${u || ''}</text>`).join('');
    const xt = [0, 200, 400, 600, 800, 1000, 1200, 1400].filter((t) => t < M.C).map((t) => `<text class="ht-ax" x="${X(t)}" y="434" text-anchor="middle">${t}</text>`).join('');
    return `<svg class="ht-wig" viewBox="0 0 ${W} 446" role="img" aria-label="One heartbeat at ${M.hr} beats a minute: aortic, left ventricular and left atrial pressure, left ventricular volume, ECG and heart sounds over ${Math.round(M.C)} milliseconds.">
      ${band}
      <text class="ht-pn" x="${L}" y="42">Pressure (mmHg)</text>${yt(P, [0, 40, 80, 120])}
      <path class="ht-tr ao" d="${line(M.aop, P)}"/><path class="ht-tr lv" d="${line(M.lvp, P)}"/><path class="ht-tr la" d="${line(M.lap, P)}"/>
      ${labs.map(([n, c, y]) => `<line class="ht-lead ${c}" x1="${W - R + 2}" x2="${W - R + 8}" y1="${y}" y2="${y}"/><text class="ht-dl" x="${W - R + 11}" y="${y + 4}">${n}</text>`).join('')}
      <text class="ht-pn" x="${L}" y="202">LV volume (mL)</text>${yt(V, [50, 120])}<path class="ht-tr vol" d="${line(M.lvv, V)}"/>
      <text class="ht-dl" x="${W - R + 11}" y="${V(120) + 4}">End-diastolic</text><text class="ht-dl" x="${(X(M.avC) + X(M.mvO)) / 2}" y="${V(50) + 16}" text-anchor="middle">End-systolic</text>
      <text class="ht-pn" x="${L}" y="300">ECG</text><path class="ht-tr ecg" d="${line(M.ecg, E)}"/>
      <text class="ht-dl" x="${X(38) + 8}" y="${E(0.9)}" text-anchor="start">QRS</text><text class="ht-dl" x="${X(M.avC - 70)}" y="${E(0.28) - 8}" text-anchor="middle">T</text><text class="ht-dl" x="${X(M.C - 110)}" y="${E(0.15) - 8}" text-anchor="middle">P</text>
      <text class="ht-pn" x="${L}" y="380">Heart sounds</text><path class="ht-snd" d="${line(M.snd, Sd)}${ts.slice().reverse().map((t) => `L${X(t).toFixed(1)} ${Sd(-M.snd(t)).toFixed(1)}`).join("")}Z"/>
      <text class="ht-dl" x="${X(M.mvC + 35)}" y="${Sd(-1.1) + 12}" text-anchor="middle">S1 lub</text><text class="ht-dl" x="${X(M.avC + 22)}" y="${Sd(-1.1) + 12}" text-anchor="middle">S2 dub</text>
      ${xt}<text class="ht-ax" x="${W - R}" y="434" text-anchor="end">ms</text>
      <line class="ht-cur" id="ht-cur" x1="${L}" x2="${L}" y1="22" y2="420"/>
    </svg>`;
  }
  function cycle(s) {
    const M = model(hrOf(s)), sv = 70, ef = Math.round((70 / 120) * 100), co = (sv * M.hr / 1000).toFixed(1);
    return `<div class="grid g-2-1 ht-cyc"><section class="card"><div class="card-h"><div><h2>One heartbeat at ${M.hr} bpm</h2><span class="muted small">Your resting heart rate · ${Math.round(M.C)} ms per beat</span></div>
        <div class="ht-ctl"><button class="btn sm" data-act="ht-play">${H.play ? icon('pause', 14) + ' Pause' : icon('play', 14) + ' Play'}</button>
        <div class="seg" role="group" aria-label="Speed"><button aria-pressed="${!H.slow}" data-act="ht-slow" data-v="0">Real time</button><button aria-pressed="${H.slow}" data-act="ht-slow" data-v="1">Slow ×4</button></div>
        <button class="btn ghost sm" data-act="ht-sound" aria-pressed="${H.sound}">${icon('speaker', 14)} ${H.sound ? 'Sound on' : 'Sound off'}</button></div></div>
        <div class="ht-legend small" aria-hidden="true"><span><i class="ht-sw ao"></i>Aortic pressure</span><span><i class="ht-sw lv"></i>Left ventricle</span><span><i class="ht-sw la"></i>Left atrium</span></div>
        <div class="ht-wig-wrap">${wiggers(M)}</div>
        <p class="fine">A textbook model scaled to your heart rate (Wiggers diagram). Ejection time follows Weissler's formula; the pressures and volumes are typical adult values, not measurements of you. Sound is synthesised.</p></section>
      <section class="card ht-now" aria-live="polite"><div class="ht-mini">${heartSVG({ flow: false, cond: false, labels: true })}</div>
        <h3 id="ht-ph-n">${PH.ivc[0]}</h3><p class="small" id="ht-ph-d">${PH.ivc[1]}</p>
        <ul class="ht-valves" id="ht-valves">${['mv', 'av', 'tv', 'pv'].map((v) => `<li data-v="${v}"><span>${PARTS[v][0]}</span><b>closed</b></li>`).join('')}</ul>
        <div class="ht-nums"><div><span>Stroke volume</span><b class="num">${sv}</b><em>mL</em></div><div><span>Ejection fraction</span><b class="num">${ef}</b><em>%</em></div><div><span>Output at ${M.hr} bpm</span><b class="num">${co}</b><em>L/min</em></div></div></section></div>`;
  }

  /* ── rhythm: an ECG strip from your heart rate and HRV ── */
  function strip(s) {
    const hr = hrOf(s), hrv = clamp((s.vitals && s.vitals.hrv) || 50, 10, 150), br = H.breath, rr0 = 60 / hr, Tb = 60 / br;
    const A = (clamp(hrv, 10, 150) * 2 * (Tb / 10) / (rr0 / 1.1)) / 1000 / (1 + ((br - 6) / 4) ** 2); // sized so slow breathing reproduces your own RMSSD
    const beats = []; let t = 0.35;
    while (t < 10.2) { beats.push(t); t += rr0 - A * Math.sin((2 * Math.PI * t) / Tb); }
    const rrs = beats.slice(1).map((b, i) => (b - beats[i]) * 1000), rmssd = Math.sqrt(rrs.slice(1).reduce((a, r, i) => a + (r - rrs[i]) ** 2, 0) / Math.max(1, rrs.length - 1));
    const W = 1000, PX = 100, Y0 = 150, MV = 40; // 100 px per second, 40 px per millivolt
    const qt = (rr) => 0.4 * Math.sqrt(rr);
    const wave = (x) => beats.reduce((a, b, i) => { const rr = (beats[i + 1] || b + rr0) - b, q = b, d = x - q; if (d < -0.3 || d > 0.7) return a; return a + gauss(d, -0.12, 0.022, 0.15) + gauss(d, 0.012, 0.006, -0.1) + gauss(d, 0.04, 0.01, 1.1) + gauss(d, 0.066, 0.009, -0.28) + gauss(d, qt(rr) - 0.11, 0.045, 0.3); }, 0);
    const N = 2000, pts = Array.from({ length: N + 1 }, (_, i) => { const x = (i / N) * 10; return `${i ? 'L' : 'M'}${(x * PX).toFixed(1)} ${(Y0 - wave(x) * MV).toFixed(1)}`; }).join('');
    const grid = [];
    for (let x = 0; x <= W; x += 4) grid.push(`<line class="${x % 20 ? 'ht-eg' : 'ht-eG'}" x1="${x}" x2="${x}" y1="40" y2="220"/>`);
    for (let y = 40; y <= 220; y += 4) grid.push(`<line class="${(y - 40) % 20 ? 'ht-eg' : 'ht-eG'}" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`);
    const b1 = beats[1], rr1 = beats[2] - beats[1], X = (sec) => sec * PX, br2 = (x1, x2, y, lab) => `<path class="ht-br" d="M${X(x1)} ${y + 5}V${y}H${X(x2)}V${y + 5}"/><text class="ht-brt" x="${(X(x1) + X(x2)) / 2}" y="${y - 4}" text-anchor="middle">${lab}</text>`;
    const breath = Array.from({ length: 201 }, (_, i) => { const x = (i / 200) * 10; return `${i ? 'L' : 'M'}${(x * PX).toFixed(1)} ${(22 - 10 * Math.sin((2 * Math.PI * x) / Tb)).toFixed(1)}`; }).join('');
    return { hr, rmssd, rrs, svg: `<svg class="ht-ecg" viewBox="0 0 ${W} 232" role="img" aria-label="Ten-second ECG strip at about ${hr} beats a minute with ${br} breaths a minute; beat-to-beat variation ${Math.round(rmssd)} ms.">
      <path class="ht-breath" d="${breath}"/><text class="ht-brt" x="6" y="10" text-anchor="start">Breathing: in ↑ out ↓</text>
      <g>${grid.join('')}</g><path class="ht-tr ecg" d="${pts}"/>
      ${br2(b1 - 0.12 - 0.045, b1 + 0.0, 196, 'PR')}${br2(b1 - 0.002, b1 + 0.085, 210, 'QRS')}${br2(b1 - 0.002, b1 + qt(rr1) + 0.02, 70, 'QT')}${br2(b1 + 0.04, beats[2] + 0.04, 52, `RR ${Math.round(rr1 * 1000)} ms`)}
      <text class="ht-brt" x="${X(b1 - 0.12)}" y="${Y0 - 0.15 * MV - 10}" text-anchor="middle">P</text><text class="ht-brt" x="${X(b1 + 0.04)}" y="${Y0 - 1.1 * MV - 6}" text-anchor="middle">R</text><text class="ht-brt" x="${X(b1 + qt(rr1) - 0.11)}" y="${Y0 - 0.3 * MV - 10}" text-anchor="middle">T</text>
    </svg>` };
  }
  function rhythm(s) {
    const S = strip(s);
    return `<section class="card"><div class="card-h"><div><h2>A teaching ECG built from your numbers</h2><span class="muted small">A model from your resting heart rate and HRV, not a recording of your heart · 25 mm/s · 10 mm/mV</span></div></div>
        <div class="ht-ecg-wrap">${S.svg}</div>
        <div class="ht-br-ctl"><label for="ht-br">Breathing rate <b class="num" id="ht-br-v">${H.breath}</b> breaths a minute</label><input id="ht-br" type="range" min="4" max="16" step="1" value="${H.breath}">
          <div class="ht-nums"><div><span>Average heart rate</span><b class="num">${S.hr}</b><em>bpm</em></div><div><span>Beat-to-beat variation (RMSSD)</span><b class="num" id="ht-rmssd">${Math.round(S.rmssd)}</b><em>ms</em></div></div></div>
        <p class="small">Heart rate rises a little as you breathe in and falls as you breathe out (respiratory sinus arrhythmia). Slide the breathing rate toward 6 a minute: the variation grows, which is why slow breathing is used to raise HRV.</p>
        <p class="fine">Simulated from your numbers to teach how an ECG reads. Myo does not read or interpret ECGs. If a watch or strap flags an irregular rhythm, or you have palpitations with dizziness, chest pain or fainting, see a clinician.</p></section>
      <div class="grid g-3 ht-waves">${[['P wave', 'The atria fire. Normally under 120 ms.'], ['PR interval', 'From atria to ventricles, held back by the AV node: 120 to 200 ms.'], ['QRS complex', 'The ventricles fire. Narrow, under 120 ms, because the bundle branches are fast.'], ['ST segment and T wave', 'The ventricles reset (repolarise) ready for the next beat.'], ['QT interval', 'All of ventricular firing and resetting. It shortens as heart rate rises.'], ['RR interval', 'Time between beats. Its beat-to-beat change is HRV.']].map(([n, d]) => `<section class="card"><h3>${n}</h3><p class="small">${d}</p></section>`).join('')}</div>`;
  }

  /* ── coronary views: a 3D tree on a heart-shaped surface, projected like a C-arm ── */
  const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
  // patient axes: x = patient's left, y = anterior, z = head. Long axis from base to apex points left, forward and down.
  const LAX = v3.norm([0.58, 0.58, -0.57]), E1 = v3.norm(v3.sub([0, 1, 0], v3.mul(LAX, LAX[1]))), E2 = v3.norm(v3.cross(LAX, E1));
  const LEN = 9, R0 = 4.6, rad = (f) => (f <= 0 ? R0 * (1 + f * 0.6) : f >= 1 ? 0 : R0 * Math.pow(1 - f, 0.55) * (1 + 0.25 * f));
  const surf = (f, th, rf = 1.03) => { const a = (th * Math.PI) / 180, r = rad(f) * rf; return v3.add(v3.mul(LAX, f * LEN), v3.add(v3.mul(E1, Math.cos(a) * r), v3.mul(E2, Math.sin(a) * r))); };
  function tree(dom) {
    const V = [];
    const add = (k, name, sys, pts, r0, r1, main) => V.push({ k, name, sys, pts, r0, r1, main });
    add('lm', 'Left main', 'L', [[-0.14, 40, 0.42], [-0.06, 44, 0.8], [0, 45, 1.03]], 4.6, 4.3, true);
    add('lad', 'LAD', 'L', [[0, 45, 1.03], [0.06, 28], [0.18, 16], [0.4, 12], [0.6, 10], [0.8, 8], [0.95, 4, 1.08]], 3.8, 1.4, true);
    add('d1', 'Diagonal 1', 'L', [[0.22, 15], [0.32, 38], [0.45, 58], [0.56, 68]], 2.2, 1.1);
    add('d2', 'Diagonal 2', 'L', [[0.46, 11], [0.56, 34], [0.68, 50], [0.77, 58]], 1.8, 1.0);
    [0.18, 0.32, 0.47].forEach((f, i) => add('sp' + i, 'Septal', 'L', [[f, 14], [f + 0.08, 0, 0.86], [f + 0.18, -14, 0.7]], 1.4, 0.7));
    const cxEnd = dom === 'left' ? 180 : dom === 'co' ? 168 : 148;
    add('lcx', 'Circumflex', 'L', [[0, 45, 1.03], [0.02, 70], [0.03, 100], [0.04, 128], ...(cxEnd > 150 ? [[0.05, 155], [0.05, cxEnd]] : [[0.05, cxEnd]])], 3.6, dom === 'left' ? 2.6 : 2.0, true);
    add('om1', 'Obtuse marginal 1', 'L', [[0.025, 84], [0.2, 88], [0.4, 93], [0.6, 97], [0.72, 99]], 2.2, 1.1);
    add('om2', 'Obtuse marginal 2', 'L', [[0.04, 118], [0.22, 121], [0.42, 125], [0.62, 128]], 1.9, 1.0);
    const rEnd = dom === 'left' ? -125 : -180;
    add('rca', 'RCA', 'R', [[-0.14, -25, 0.42], [-0.05, -30, 0.85], [0, -40], [0.02, -70], [0.04, -100], ...(dom === 'left' ? [[0.05, rEnd]] : [[0.05, -130], [0.05, -160], [0.05, -180]])], 4.2, dom === 'left' ? 1.6 : 2.6, true);
    add('conus', 'Conus branch', 'R', [[-0.04, -32], [0.06, -20], [0.14, -10]], 1.2, 0.7);
    add('san', 'SA nodal', 'R', [[-0.04, -34], [-0.1, -55, 1.0], [-0.2, -72, 0.95]], 1.0, 0.7);
    add('am', 'Acute marginal', 'R', [[0.04, -100], [0.2, -101], [0.4, -105], [0.6, -108]], 1.8, 1.0);
    const pdaSys = dom === 'left' ? 'L' : 'R';
    add('pda', 'PDA', pdaSys, [[0.05, -180], [0.2, -181], [0.4, -183], [0.6, -185], [0.82, -186]], 2.4, 1.1, true);
    if (dom !== 'left') add('plv', 'Posterolateral', dom === 'co' ? 'L' : 'R', dom === 'co' ? [[0.05, 168], [0.12, 160], [0.24, 154], [0.38, 150]] : [[0.05, -180], [0.08, -195], [0.2, -203], [0.35, -208]], 2.0, 1.1);
    // sample each vessel smoothly (Catmull-Rom through the control points)
    V.forEach((v) => {
      const P = v.pts.map((p) => [p[0], p[1], p[2] == null ? 1.03 : p[2]]), out = [];
      for (let i = 0; i < P.length - 1; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
        for (let s = 0; s < 10; s++) { const t = s / 10, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
      }
      out.push(P[P.length - 1]);
      v.xyz = out.map((p) => surf(p[0], p[1], p[2]));
    });
    return V;
  }
  function viewBasis(alpha, beta) {
    const a = (alpha * Math.PI) / 180, b = (beta * Math.PI) / 180, D = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)];
    const up = v3.norm(v3.sub([0, 0, 1], v3.mul(D, D[2]))), right = v3.cross(up, v3.mul(D, -1));
    return { D, up, right };
  }
  const angLabel = (a, b) => `${a === 0 ? 'AP' : a < 0 ? `RAO ${-a}°` : `LAO ${a}°`}${b === 0 ? '' : b > 0 ? ` · CRA ${b}°` : ` · CAU ${-b}°`}`;
  const PRESETS = {
    left: [['Spider', 45, -35, 'Left main bifurcation and proximal circumflex'], ['RAO caudal', -30, -30, 'Circumflex and obtuse marginals, proximal LAD'], ['AP caudal', -10, -30, 'Left main and proximal circumflex'], ['AP cranial', -10, 40, 'Mid and distal LAD, diagonals'], ['LAO cranial', 40, 35, 'LAD and diagonal origins, septals'], ['RAO cranial', -30, 30, 'Mid and distal LAD'], ['Lateral', 90, 0, 'Mid LAD and circumflex'], ['AP', 0, 0, 'Overview']],
    right: [['LAO', 50, 0, 'Proximal and mid RCA, its C-shaped course'], ['RAO', -30, 0, 'Mid RCA and the length of the PDA'], ['AP', 0, 0, 'Overview'], ['AP cranial', 0, 30, 'Crux, PDA and posterolateral branches'], ['LAO cranial', 40, 30, 'PDA origin at the crux']]
  };
  const SEGS = [['lm', 'Left main', 0, 1], ['lad', 'Proximal LAD', 0, 0.35], ['lad', 'Mid LAD', 0.35, 0.7], ['lad', 'Distal LAD', 0.7, 1], ['lcx', 'Circumflex', 0, 1], ['om1', 'Obtuse marginal 1', 0, 1], ['rca', 'Proximal RCA', 0, 0.35], ['rca', 'Mid RCA', 0.35, 0.7], ['rca', 'Distal RCA', 0.7, 1], ['pda', 'PDA', 0, 1]];
  function foreshort(V, B) {
    const by = Object.fromEntries(V.map((v) => [v.k, v]));
    return SEGS.map(([k, name, a, b]) => {
      const v = by[k]; if (!v) return null;
      const pts = v.xyz, i0 = Math.floor(a * (pts.length - 1)), i1 = Math.ceil(b * (pts.length - 1)); let L3 = 0, L2 = 0;
      for (let i = i0; i < i1; i++) { const d = v3.sub(pts[i + 1], pts[i]); L3 += Math.hypot(d[0], d[1], d[2]); L2 += Math.hypot(v3.dot(d, B.right), v3.dot(d, B.up)); }
      return { k, name, sys: v.sys, r: L3 ? L2 / L3 : 1 };
    }).filter(Boolean);
  }
  function drawCor(cv) {
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 600, h = Math.round(w * 0.78);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(cv), col = (n, d) => (css.getPropertyValue(n) || d).trim() || d;
    const fluoro = H.look === 'fluoro', B = viewBasis(H.alpha, H.beta), V = tree(H.dom);
    const centre = surf(0.3, 20, 0), sc = Math.min(w, h) / 14, cx = w / 2, cy = h / 2;
    const P = (p) => { const q = v3.sub(p, centre), dep = v3.dot(q, B.D), k = 1 / (1 - dep / 60); return [cx + v3.dot(q, B.right) * sc * k, cy - v3.dot(q, B.up) * sc * k, dep, k]; };
    g.fillStyle = fluoro ? '#b9bcc0' : col('--ht-cor-bg', '#0b1530'); g.fillRect(0, 0, w, h);
    if (fluoro) { const gr = g.createRadialGradient(cx, cy, h * 0.1, cx, cy, h * 0.75); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    // spine: a column behind the heart, so the projection has an anchor
    const spine = []; for (let z = -16; z <= 10; z += 2.2) spine.push(P([-0.6, -8.5, z]));
    g.strokeStyle = fluoro ? 'rgba(60,62,66,0.28)' : 'rgba(150,170,210,0.16)'; g.lineWidth = sc * 2.6; g.lineCap = 'butt'; g.beginPath(); spine.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    g.strokeStyle = fluoro ? 'rgba(70,72,76,0.32)' : 'rgba(150,170,210,0.22)'; g.lineWidth = 1.5;
    spine.forEach((p, i) => { if (!i) return; const q = spine[i - 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(mx - (dy / L) * sc * 1.3, my + (dx / L) * sc * 1.3); g.lineTo(mx + (dy / L) * sc * 1.3, my - (dx / L) * sc * 1.3); g.stroke(); });
    // heart silhouette: convex hull of the surface
    const sp = []; for (let f = -0.1; f <= 1.001; f += 0.05) for (let t = 0; t < 360; t += 15) sp.push(P(surf(f, t, 1)));
    const hull = convexHull(sp.map((p) => [p[0], p[1]]));
    g.fillStyle = fluoro ? 'rgba(40,40,46,0.10)' : col('--ht-cor-heart', 'rgba(110,140,220,0.16)'); g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
    // aorta and catheter
    const root = surf(-0.16, 5, 0.2), asc = v3.add(root, [-0.3, 0.6, 5]), arch = v3.add(asc, [1.8, -2.0, 1.4]), desc = v3.add(arch, [1.2, -1.5, -1.6]), low = v3.add(desc, [0, -0.5, -16]);
    const aoPts = [root, asc, arch, desc, low].map(P);
    g.strokeStyle = fluoro ? 'rgba(40,40,46,0.10)' : 'rgba(120,150,220,0.12)'; g.lineWidth = sc * 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); aoPts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    if (H.sys !== 'both') {
      const ost = H.sys === 'left' ? surf(-0.14, 40, 0.42) : surf(-0.14, -25, 0.42), cath = [low, desc, arch, asc, v3.add(root, [0, 0, 0.6]), ost].map(P);
      g.strokeStyle = fluoro ? 'rgba(25,25,30,0.75)' : col('--muted', '#8aa'); g.lineWidth = 2.2; g.beginPath(); cath.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    }
    // vessels, far segments first
    const show = V.filter((v) => H.sys === 'both' || (H.sys === 'left' ? v.sys === 'L' : v.sys === 'R'));
    const segs = [];
    show.forEach((v) => { const pp = v.xyz.map(P), n = pp.length; for (let i = 0; i < n - 1; i++) { const u = i / (n - 1), r = v.r0 + (v.r1 - v.r0) * u; segs.push({ a: pp[i], b: pp[i + 1], d: (pp[i][2] + pp[i + 1][2]) / 2, r, sys: v.sys, k: v.k }); } });
    segs.sort((x, y) => x.d - y.d);
    const cL = col('--ht-c1', '#3987e5'), cR = col('--ht-c2', '#d95926');
    segs.forEach((s) => {
      const wpx = Math.max(1.2, (s.r / 10) * sc * 1.25 * s.a[3]);
      g.lineWidth = wpx; g.lineCap = 'round';
      g.strokeStyle = fluoro ? `rgba(18,18,22,${clamp(0.55 + s.d / 30, 0.35, 0.92).toFixed(2)})` : s.sys === 'L' ? cL : cR;
      g.globalAlpha = fluoro ? 1 : clamp(0.72 + s.d / 20, 0.45, 1);
      g.beginPath(); g.moveTo(s.a[0], s.a[1]); g.lineTo(s.b[0], s.b[1]); g.stroke(); g.globalAlpha = 1;
    });
    // foreshortened stretches: a dashed halo where under 45% of the true length shows
    const FS = foreshort(show, B);
    if (H.fs) {
      const by = Object.fromEntries(show.map((v) => [v.k, v]));
      g.setLineDash([4, 4]); g.lineWidth = 1.6; g.strokeStyle = fluoro ? '#9a1d1d' : col('--warn', '#c98a04');
      FS.filter((x) => x.r < 0.45).forEach((x) => { const seg = SEGS.find((q) => q[1] === x.name), v = by[seg[0]], n = v.xyz.length, i0 = Math.floor(seg[2] * (n - 1)), i1 = Math.ceil(seg[3] * (n - 1)), pp = v.xyz.slice(i0, i1 + 1).map(P), m = pp[Math.floor(pp.length / 2)]; g.beginPath(); g.arc(m[0], m[1], Math.max(9, sc * 0.9), 0, Math.PI * 2); g.stroke(); });
      g.setLineDash([]);
    }
    if (H.labels) {
      g.font = '600 12px Inter, system-ui, sans-serif'; g.textBaseline = 'middle';
      const placed = [];
      show.filter((v) => v.name !== 'Septal' || v.k === 'sp1').forEach((v) => {
        const m = P(v.xyz[Math.floor(v.xyz.length * (v.main ? 0.55 : 0.85))]); let x = m[0] + 10, y = m[1];
        for (let i = 0; i < 8 && placed.some((q) => Math.abs(q[0] - x) < 70 && Math.abs(q[1] - y) < 14); i++) y += 14;
        placed.push([x, y]);
        const txt = v.name, tw = g.measureText(txt).width;
        g.fillStyle = fluoro ? 'rgba(255,255,255,0.78)' : 'rgba(5,10,30,0.72)'; g.fillRect(x - 3, y - 9, tw + 6, 18);
        g.fillStyle = fluoro ? '#111' : '#eef3ff'; g.fillText(txt, x, y);
      });
    }
    g.font = '600 13px JetBrains Mono, ui-monospace, monospace'; g.textBaseline = 'top'; g.fillStyle = fluoro ? '#111' : '#eef3ff'; g.fillText(angLabel(H.alpha, H.beta), 12, 10);
    g.font = '11px Inter, system-ui, sans-serif'; g.fillText(H.sys === 'both' ? 'Both systems' : H.sys === 'left' ? 'Left coronary injection' : 'Right coronary injection', 12, 28);
    const R2 = 26, ox = w - R2 - 14, oy = h - R2 - 14; // orientation: R/L and head arrows for this view
    g.strokeStyle = fluoro ? '#222' : '#cfe0ff'; g.fillStyle = g.strokeStyle; g.lineWidth = 1.5;
    [[[1, 0, 0], 'L'], [[-1, 0, 0], 'R'], [[0, 0, 1], 'H'], [[0, 1, 0], 'A']].forEach(([d, l]) => { const x = v3.dot(d, B.right), y = v3.dot(d, B.up); if (Math.hypot(x, y) < 0.2) return; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + x * R2, oy - y * R2); g.stroke(); g.textBaseline = 'middle'; g.fillText(l, ox + x * (R2 + 8) - 3, oy - y * (R2 + 8)); });
    return FS;
  }
  function convexHull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  function carm() { // a top-down and side view of where the detector sits
    const a = (H.alpha * Math.PI) / 180, b = (H.beta * Math.PI) / 180;
    return `<svg class="ht-carm" viewBox="0 0 220 96" role="img" aria-label="Detector at ${angLabel(H.alpha, H.beta)}">
      <g transform="translate(52 50)"><ellipse rx="30" ry="20" class="ht-pt"/><text y="34" text-anchor="middle" class="ht-ax">From the feet</text><text x="-38" y="4" class="ht-ax" text-anchor="middle">R</text><text x="38" y="4" class="ht-ax" text-anchor="middle">L</text>
        <line x1="0" y1="0" x2="${(Math.sin(a) * 40).toFixed(1)}" y2="${(-Math.cos(a) * 40).toFixed(1)}" class="ht-beam"/><rect x="-9" y="-4" width="18" height="8" class="ht-det" transform="translate(${(Math.sin(a) * 40).toFixed(1)} ${(-Math.cos(a) * 40).toFixed(1)}) rotate(${H.alpha})"/></g>
      <g transform="translate(160 50)"><ellipse rx="34" ry="11" class="ht-pt"/><text y="34" text-anchor="middle" class="ht-ax">From the side</text><text x="-44" y="4" class="ht-ax" text-anchor="middle">Feet</text><text x="45" y="4" class="ht-ax" text-anchor="middle">Head</text>
        <line x1="0" y1="0" x2="${(Math.sin(b) * 40).toFixed(1)}" y2="${(-Math.cos(b) * 40).toFixed(1)}" class="ht-beam"/><rect x="-9" y="-4" width="18" height="8" class="ht-det" transform="translate(${(Math.sin(b) * 40).toFixed(1)} ${(-Math.cos(b) * 40).toFixed(1)}) rotate(${H.beta})"/></g></svg>`;
  }
  function fsTable(FS) {
    const rows = (FS || []).map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="num">${Math.round(x.r * 100)}%</td><td>${x.r >= 0.8 ? pill('good', 'Well laid out') : x.r >= 0.45 ? pill('muted', 'Partly shortened') : pill('warn', 'Foreshortened')}</td></tr>`).join('');
    return `<table class="tbl compact ht-fs"><caption class="sr">How much of each segment's true length this view shows</caption><thead><tr><th scope="col">Segment</th><th scope="col">Length shown</th><th scope="col">In this view</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  function coronary() {
    const B = viewBasis(H.alpha, H.beta), V = tree(H.dom).filter((v) => H.sys === 'both' || (H.sys === 'left' ? v.sys === 'L' : v.sys === 'R')), FS = foreshort(V, B);
    const seg = (act, cur, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([k, l]) => `<button aria-pressed="${cur === k}" data-act="${act}" data-v="${k}">${l}</button>`).join('')}</div>`;
    const pre = PRESETS[H.sys === 'right' ? 'right' : 'left'];
    return `<div class="grid g-2-1 ht-corv"><section class="card"><div class="card-h"><div><h2>Coronary views</h2><span class="muted small">How each C-arm angle lays out the arteries · drag the image to turn it</span></div>
        <div class="ht-ctl">${seg('ht-sys', H.sys, [['left', 'Left'], ['right', 'Right'], ['both', 'Both']], 'Coronary system')}${seg('ht-look', H.look, [['fluoro', 'Fluoro'], ['color', 'Colour']], 'Look')}</div></div>
        ${H.look === 'color' && H.sys === 'both' ? '<p class="ht-legend small" aria-hidden="true"><span><i class="ht-sw ao"></i>Left coronary system</span><span><i class="ht-sw lv"></i>Right coronary system</span></p>' : ''}
        <canvas id="ht-cor-cv" class="ht-cor-cv" role="img" aria-label="Coronary arteries projected at ${angLabel(H.alpha, H.beta)}. The table lists how much of each segment shows."></canvas>
        <div class="ht-sliders">
          <label>Rotation <b class="num" id="ht-a-v">${H.alpha === 0 ? 'AP' : H.alpha < 0 ? 'RAO ' + -H.alpha + '°' : 'LAO ' + H.alpha + '°'}</b><input type="range" id="ht-a" min="-90" max="90" step="5" value="${H.alpha}"><span class="ht-ends"><span>RAO 90</span><span>AP</span><span>LAO 90</span></span></label>
          <label>Angulation <b class="num" id="ht-b-v">${H.beta === 0 ? '0°' : H.beta < 0 ? 'CAU ' + -H.beta + '°' : 'CRA ' + H.beta + '°'}</b><input type="range" id="ht-b" min="-45" max="45" step="5" value="${H.beta}"><span class="ht-ends"><span>CAU 45</span><span>0</span><span>CRA 45</span></span></label></div>
        <div class="ht-tog"><label class="ped-use tested"><input type="checkbox" data-change="ht-labels" ${H.labels ? 'checked' : ''}> Labels</label><label class="ped-use tested"><input type="checkbox" data-change="ht-fs" ${H.fs ? 'checked' : ''}> Circle foreshortened segments</label>
          <span class="lbl">Dominance</span>${seg('ht-dom', H.dom, [['right', 'Right'], ['left', 'Left'], ['co', 'Co']], 'Dominance')}</div></section>
      <section class="card"><div class="card-h"><h2>Standard views</h2><span class="muted small">${H.sys === 'right' ? 'Right coronary' : H.sys === 'both' ? 'Left coronary views shown' : 'Left coronary'}</span></div>
        <div class="ht-presets">${pre.map(([n, a, b, why]) => `<button class="ht-pre ${H.alpha === a && H.beta === b ? 'on' : ''}" data-act="ht-pre" data-a="${a}" data-b="${b}"><b>${n}</b><span class="num">${angLabel(a, b)}</span><em>${esc(why)}</em></button>`).join('')}</div>
        ${carm()}
        <div id="ht-fs-t">${fsTable(FS)}</div>
        <p class="fine">A schematic tree on a heart-shaped surface, for learning how angles change what shows. Real anatomy varies widely; this is not a planning tool and Myo does not read angiograms. You can open your own angiogram cine on the Imaging page.</p></section></div>`;
  }

  /* ── your heart: the numbers you hold ── */
  function you(s, sc) {
    const vt = s.vitals || {}, L = OS.longevity ? OS.longevity.summary(s, sc) : {}, bp = s.enhance && s.enhance.labs ? [s.enhance.labs.sbp, s.enhance.labs.dbp] : [null, null];
    const tile = (label, v, unit, st, sub) => `<div class="ht-tile"><span>${label}</span><b class="num">${v == null ? '—' : v}</b><em>${unit}</em>${st ? pill(st[0], st[1]) : ''}${sub ? `<small>${sub}</small>` : ''}</div>`;
    const mk = ['apob', 'ldl', 'lpa', 'hdl', 'tg', 'crp', 'a1c', 'hcy'].map((id) => s.markers.find((m) => m.id === id)).filter(Boolean);
    const rows = mk.map((m) => { const e = OS.markerEval(m); return `<tr><th scope="row">${esc(m.name)}</th><td class="num">${OS.hasValue(m) ? esc(m.value) : '—'} <span class="muted small">${esc(m.unit)}</span></td><td>${pill(e.status, e.label)}</td><td class="small muted">${esc(OS.ui.fmtR(m.optimal || []))}</td></tr>`; }).join('');
    const bpOk = bp[0] && bp[1], bpSt = !bpOk ? null : bp[0] >= 180 || bp[1] >= 120 ? ['bad', 'At or above 180/120'] : bp[0] >= 130 || bp[1] >= 80 ? ['warn', 'Above 130/80'] : bp[0] < 120 && bp[1] < 80 ? ['good', 'Under 120/80'] : ['warn', 'Elevated'];
    return `<div class="ht-tiles">
        ${tile('Resting heart rate', vt.rhr, 'bpm', vt.rhr == null ? null : vt.rhr <= (vt.rhrBase || vt.rhr) ? ['good', 'At or below your base'] : ['warn', 'Above your base'], vt.rhrBase ? `Your base ${vt.rhrBase}` : '')}
        ${tile('HRV', vt.hrv, 'ms', vt.hrv == null ? null : vt.hrv >= (vt.hrvBase || 0) ? ['good', 'Above your base'] : ['warn', 'Below your base'], vt.hrvBase ? `Your base ${vt.hrvBase}` : '')}
        ${tile('Blood pressure', bpOk ? `${bp[0]}/${bp[1]}` : null, 'mmHg', bpSt, bpOk ? '' : 'Add it on Enhance or with a Bluetooth cuff')}
        ${tile('VO2max', L.vo2 && L.vo2.v ? L.vo2.v.toFixed(1) : null, 'mL/kg/min', null, L.vo2 ? esc(L.vo2.src || '') : '')}
        ${tile('Cardio fitness pillar', L.pillars && L.pillars.cardio != null ? L.pillars.cardio : null, '/ 100', null, 'From Longevity')}</div>
      ${OS.safetyNote()}
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Markers tied to the arteries</h2><a class="btn ghost sm" href="#biology">Biology</a></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Your heart-related lab markers</caption><thead><tr><th scope="col">Marker</th><th scope="col">Yours</th><th scope="col">Status</th><th scope="col">Optimal</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="fine">ApoB counts the particles that lodge in artery walls; Lp(a) is mostly inherited and worth knowing once; hs-CRP reflects inflammation. A coronary calcium scan is one way clinicians look for plaque directly; ask your doctor whether it fits you.</p></section>
      <section class="card"><div class="card-h"><h2>Check it live</h2></div>
        <p>Measure your pulse with your phone's camera, listen to your heart sounds, or stream a Bluetooth chest strap with beat-by-beat HRV.</p>
        <a class="btn sm" href="#stream">${icon('stream', 14)} Open live sensors</a> <a class="btn ghost sm" href="#logbook">${icon('logbook', 14)} Log a symptom</a>
        <h3 class="ht-h3">Get help now for</h3><ul class="ht-red small"><li>Chest pain, pressure or tightness, especially with sweating, nausea or pain spreading to the arm, jaw or back</li><li>Fainting, or a racing or very slow heartbeat with dizziness</li><li>Sudden shortness of breath</li><li>Face drooping, arm weakness or slurred speech</li></ul>
        <p class="small"><b>Call your local emergency number</b> (911 in the US). Don't drive yourself.</p></section></div>`;
  }

  /* ── page ── */
  OS.register('heart', {
    title: 'Heart', icon: 'heart',
    render(s, sc) {
      const body = { anatomy, cycle, rhythm, coronary, you }[H.tab](s, sc);
      return `${OS.ui.head('Cardiovascular · anatomy to your numbers', 'Heart', 'How your heart is built, how one beat works, how its rhythm reads, how cardiologists see the coronary arteries, and the numbers that matter for yours.')}
        <div class="seg kt-tabs" role="tablist" aria-label="Heart">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${H.tab === k}" data-act="ht-tab" data-t="${k}">${l}</button>`).join('')}</div>
        <div class="ht">${body}</div>`;
    },
    mount(root, s) {
      const stops = [];
      if (H.tab === 'cycle') stops.push(mountCycle(root, s));
      if (H.tab === 'rhythm') {
        const r = root.querySelector('#ht-br');
        const on = () => { H.breath = +r.value; const S = strip(s), w = root.querySelector('.ht-ecg-wrap'); if (w) w.innerHTML = S.svg; root.querySelector('#ht-br-v').textContent = H.breath; root.querySelector('#ht-rmssd').textContent = Math.round(S.rmssd); };
        r.addEventListener('input', on); stops.push(() => r.removeEventListener('input', on));
      }
      if (H.tab === 'coronary') stops.push(mountCor(root));
      return () => stops.forEach((f) => { try { f(); } catch { /* page already gone */ } });
    }
  });
  function mountCor(root) {
    const cv = root.querySelector('#ht-cor-cv'), a = root.querySelector('#ht-a'), b = root.querySelector('#ht-b');
    const sync = () => {
      const FS = drawCor(cv);
      root.querySelector('#ht-a-v').textContent = H.alpha === 0 ? 'AP' : H.alpha < 0 ? `RAO ${-H.alpha}°` : `LAO ${H.alpha}°`;
      root.querySelector('#ht-b-v').textContent = H.beta === 0 ? '0°' : H.beta < 0 ? `CAU ${-H.beta}°` : `CRA ${H.beta}°`;
      const t = root.querySelector('#ht-fs-t'); if (t) t.innerHTML = fsTable(FS);
      const c = root.querySelector('.ht-carm'); if (c) c.outerHTML = carm();
      root.querySelectorAll('.ht-pre').forEach((x) => x.classList.toggle('on', +x.dataset.a === H.alpha && +x.dataset.b === H.beta));
      cv.setAttribute('aria-label', `Coronary arteries projected at ${angLabel(H.alpha, H.beta)}. The table lists how much of each segment shows.`);
    };
    const onA = () => { H.alpha = +a.value; sync(); }, onB = () => { H.beta = +b.value; sync(); };
    a.addEventListener('input', onA); b.addEventListener('input', onB);
    let drag = null;
    const down = (e) => { drag = { x: e.clientX, y: e.clientY, a: H.alpha, b: H.beta }; cv.setPointerCapture(e.pointerId); };
    const move = (e) => { if (!drag) return; H.alpha = clamp(Math.round((drag.a + (e.clientX - drag.x) * 0.4) / 1), -90, 90); H.beta = clamp(Math.round(drag.b - (e.clientY - drag.y) * 0.3), -45, 45); a.value = H.alpha; b.value = H.beta; sync(); };
    const up = () => { drag = null; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(() => requestAnimationFrame(sync)); ro.observe(cv.parentElement);
    sync();
    return () => { ro.disconnect(); a.removeEventListener('input', onA); b.removeEventListener('input', onB); };
  }
  let AC = null;
  function thump(at, f, dur, gain) {
    const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 220; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 0.7, at + dur); o2.frequency.value = f * 2.1;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(AC.destination); o.start(at); o2.start(at); o.stop(at + dur + 0.02); o2.stop(at + dur + 0.02);
  }
  function mountCycle(root, s) {
    const M = model(hrOf(s)), svg = root.querySelector('.ht-wig'), cur = root.querySelector('#ht-cur'), mini = root.querySelector('.ht-mini svg');
    if (!svg || !cur) return () => {};
    const W = 660, L = 46, R = 92, X = (t) => L + (t / M.C) * (W - L - R);
    let raf = 0, t0 = performance.now(), tPrev = -1, lastPh = '', nextBeat = 0;
    const lv = mini && mini.querySelector('.ht-lvg'), valves = root.querySelector('#ht-valves');
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const speed = H.slow ? 0.25 : 1;
      let t = H.play && !reduce() ? (((now - t0) * speed) % M.C) : tPrev < 0 ? M.mvC + 30 : tPrev;
      if (tPrev >= 0 && t === tPrev && !H.play) return;
      tPrev = t;
      cur.setAttribute('x1', X(t)); cur.setAttribute('x2', X(t));
      const ph = M.phases.find(([, a, b]) => t >= a && t < b) || M.phases[0], k = ph[0];
      if (lv) { const vol = M.lvv(t), sc = 0.82 + 0.18 * ((vol - 50) / 70); lv.setAttribute('transform', `translate(284 312) scale(${sc.toFixed(3)}) translate(-284 -312)`); }
      if (k !== lastPh) {
        lastPh = k; const P = PH[k];
        root.querySelector('#ht-ph-n').textContent = P[0]; root.querySelector('#ht-ph-d').textContent = P[1];
        if (mini) Object.entries(P[2]).forEach(([vk, open]) => { const el = mini.querySelector('.ht-' + vk); if (el) el.classList.toggle('open', !!open); });
        if (valves) valves.querySelectorAll('li').forEach((li) => { const open = !!P[2][li.dataset.v]; li.classList.toggle('open', open); li.querySelector('b').textContent = open ? 'open' : 'closed'; });
      }
      if (H.sound && H.play && AC) { // schedule the next beat's sounds a little ahead of time
        const beatLen = M.C / speed / 1000;
        if (!nextBeat || nextBeat < AC.currentTime) { const into = (((now - t0) * speed) % M.C) / speed / 1000; nextBeat = AC.currentTime + (beatLen - into); }
        if (nextBeat - AC.currentTime < 0.25) { thump(nextBeat + M.mvC / speed / 1000, 70, 0.11, 0.5); thump(nextBeat + M.avC / speed / 1000, 95, 0.07, 0.35); nextBeat += beatLen; }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  /* ── actions ── */
  OS.act('ht-tab', (el) => { H.tab = el.dataset.t; OS.render(); });
  OS.act('ht-part', (el) => { H.sel = el.dataset.k || null; if (H.sel && ['sa', 'avn', 'his', 'purk'].includes(H.sel)) H.cond = true; if (H.tab !== 'anatomy') H.tab = 'anatomy'; OS.render(); });
  OS.act('ht-layer', (el) => { H[el.dataset.k] = !H[el.dataset.k]; OS.render(); });
  OS.act('ht-play', () => { H.play = !H.play; OS.render(); });
  OS.act('ht-slow', (el) => { H.slow = el.dataset.v === '1'; OS.render(); });
  OS.act('ht-sound', () => {
    H.sound = !H.sound;
    if (H.sound) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); H.play = true; } catch { H.sound = false; OS.toast('Sound is not available in this browser'); } }
    OS.render();
  });
  OS.act('ht-sys', (el) => { H.sys = el.dataset.v; const p = PRESETS[H.sys === 'right' ? 'right' : 'left'][0]; if (H.sys === 'right') { H.alpha = p[1]; H.beta = p[2]; } OS.render(); });
  OS.act('ht-look', (el) => { H.look = el.dataset.v; OS.render(); });
  OS.act('ht-dom', (el) => { H.dom = el.dataset.v; OS.render(); });
  OS.act('ht-pre', (el) => { H.alpha = +el.dataset.a; H.beta = +el.dataset.b; OS.render(); });
  OS.change('ht-labels', (el) => { H.labels = el.checked; OS.render(); });
  OS.change('ht-fs', (el) => { H.fs = el.checked; OS.render(); });
  document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.ht-svg [data-act="ht-part"]')) { e.preventDefault(); e.target.closest('[data-act]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  OS.heart = { model, tree, viewBasis, foreshort, state: H };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LIVE SENSORS: a streaming pipeline from body signals to numbers, with every step visible ═══
   Sources   · camera pulse (fingertip over the lens and flash: photoplethysmography), heart sounds (microphone on the
               chest: phonocardiogram), breathing (motion sensors with the phone on the belly), a Bluetooth heart-rate
               strap (GATT 0x180D with beat-to-beat RR intervals) and a synthetic demo signal
   Pipeline  · each source runs as a graph of operators (extract → filter → detect → measure → quality gate → sinks),
               in the spirit of streaming-AI runtimes: the plan is shown before it runs, and while it runs every
               operator reports its rate and latency so the whole sensor-to-number path is observable
   Inputs    · a map of every input interface this device offers and where Myo uses it
   Privacy   · camera frames and audio are processed in memory and never stored or sent; only the session summary
               (time, source, heart rate, HRV, breathing rate, quality) is saved, and only when you choose.
   Wellness readings, not diagnosis: Myo does not detect arrhythmias or murmurs. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const SRC = {
    camera: { name: 'Camera pulse', sub: 'Fingertip over the rear camera and flash', input: 'Camera', kind: 'ppg', how: ['Rest your fingertip lightly over the rear camera and flash. Don\'t press hard: that squeezes the blood out.', 'Keep still and breathe normally for 30 to 60 seconds.', 'On a laptop, cover the webcam with a fingertip in a bright room.'] },
    mic: { name: 'Heart sounds', sub: 'Microphone pressed to your chest', input: 'Microphone', kind: 'pcg', how: ['In a quiet room, press the bottom of the phone (where the microphone is) firmly to bare skin, just left of the breastbone.', 'Hold your breath out for a few seconds at a time if the sounds are faint.', 'Wear headphones if you turn on Listen, or the speaker will feed back.'] },
    motion: { name: 'Breathing', sub: 'Phone lying on your belly', input: 'Motion sensors', kind: 'resp', how: ['Lie on your back and rest the phone flat on your belly, below the ribs.', 'Breathe normally for at least a minute; keep the rest of your body still.'] },
    ble: { name: 'Chest strap', sub: 'Bluetooth heart rate with RR intervals', input: 'Bluetooth', kind: 'rr', how: ['Wet the strap\'s electrodes and put it on, then press Start and choose it in the list.', 'Most chest straps (and some watches in broadcast mode) send beat-to-beat RR intervals, the gold standard for HRV at home.'] },
    demo: { name: 'Demo signal', sub: 'A synthetic pulse at your resting heart rate', input: 'Simulated', kind: 'ppg', how: ['No sensor needed: a made-up pulse runs through the same pipeline so you can see how it works.', 'Demo sessions are never saved to your record.'] }
  };
  const OPS = {
    ppg: [['src', 'Source', 'frames'], ['ext', 'Extract', 'mean red light in the centre of the frame'], ['flt', 'Band-pass', 'remove drift and noise (≈0.7–4 Hz)'], ['det', 'Beat detect', 'systolic peaks, 330 ms refractory'], ['mea', 'Measure', 'heart rate, RR intervals, RMSSD'], ['qa', 'Quality gate', 'finger contact, steady RR'], ['out', 'Sinks', 'chart · readouts · session']],
    pcg: [['src', 'Source', 'audio'], ['flt', 'Band-pass', '25–150 Hz in the audio graph'], ['ext', 'Envelope', 'RMS energy each frame'], ['det', 'Periodicity', 'autocorrelation, 0.4–1.5 s'], ['mea', 'Measure', 'heart rate from the S1–S1 period'], ['qa', 'Quality gate', 'periodicity strength'], ['out', 'Sinks', 'chart · readouts · session']],
    resp: [['src', 'Source', 'motion events'], ['ext', 'Axis select', 'the axis that moves most'], ['flt', 'Low-pass', 'keep breathing (< 0.7 Hz)'], ['det', 'Periodicity', 'autocorrelation, 2–12 s'], ['mea', 'Measure', 'breaths a minute'], ['qa', 'Quality gate', 'periodicity strength'], ['out', 'Sinks', 'chart · readouts · session']],
    rr: [['src', 'Source', 'GATT notifications'], ['ext', 'Parse', 'Heart Rate Measurement 0x2A37'], ['flt', 'Artefact filter', 'drop RR more than 20% off the median'], ['mea', 'Measure', 'heart rate, RMSSD'], ['qa', 'Quality gate', 'skin contact, clean beats'], ['out', 'Sinks', 'chart · readouts · session']]
  };
  const ST = { src: 'demo', run: null, last: null, listen: false };
  const now = () => performance.now() / 1000;
  const median = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const meanSince = (arr, t0) => { let s = 0, n = 0; for (let i = arr.length - 1; i >= 0 && arr[i][0] >= t0; i--) { s += arr[i][1]; n++; } return n ? s / n : 0; };
  const maxAbsSince = (arr, t0) => { let m = 0; for (let i = arr.length - 1; i >= 0 && arr[i][0] >= t0; i--) m = Math.max(m, Math.abs(arr[i][1])); return m; };
  const trim = (arr, t0) => { let i = 0; while (i < arr.length && arr[i][0] < t0) i++; if (i) arr.splice(0, i); };

  /* ── the session: buffers, operator stats and the per-sample steps ── */
  function session(src) {
    const kind = SRC[src].kind, ops = OPS[kind];
    return { src, kind, t0: now(), raw: [], det: [], proc: [], beats: [], rr: [], hr: null, hrv: null, br: null, q: 0, contact: true, frames: 0, dropped: 0, lastT: null, dts: [],
      stats: Object.fromEntries(ops.map(([k]) => [k, { n: 0, sum: 0, lat: [] }])), stop: [], note: '', lastPer: 0 };
  }
  function timed(S, k, fn) { const a = performance.now(), r = fn(), d = performance.now() - a, st = S.stats[k]; if (st) { st.n++; st.sum += d; st.lat.push(d); if (st.lat.length > 240) st.lat.shift(); } return r; }
  function frameClock(S, t) {
    if (S.lastT != null) { const dt = t - S.lastT; S.dts.push(dt); if (S.dts.length > 120) S.dts.shift(); const m = median(S.dts); if (m && dt > m * 2.5) S.dropped++; }
    S.lastT = t; S.frames++;
  }
  function measureRR(S) {
    const rr = S.rr.slice(-40); if (rr.length < 3) return;
    const med = median(rr.slice(-10)), good = rr.filter((x) => Math.abs(x - med) / med < 0.2);
    S.hr = Math.round(60000 / med);
    const pairs = []; for (let i = 1; i < rr.length; i++) if (Math.abs(rr[i] - med) / med < 0.2 && Math.abs(rr[i - 1] - med) / med < 0.2) pairs.push(rr[i] - rr[i - 1]);
    S.hrv = pairs.length >= 8 ? Math.round(Math.sqrt(pairs.reduce((a, d) => a + d * d, 0) / pairs.length)) : null;
    const last = rr.slice(-10), ok = last.filter((x) => Math.abs(x - med) / med < 0.2).length / last.length;
    return { ok, good: good.length };
  }
  // pulse wave (camera or demo): detrend, smooth, find systolic peaks
  function ppgStep(S, t, v) {
    frameClock(S, t);
    S.raw.push([t, v]);
    const y = timed(S, 'flt', () => { const d = v - meanSince(S.raw, t - 1.2); S.det.push([t, d]); const yy = meanSince(S.det, t - 0.12); S.proc.push([t, yy]); return yy; });
    timed(S, 'det', () => {
      const n = S.proc.length; if (n < 3) return;
      const a = S.proc[n - 3][1], b = S.proc[n - 2][1], den = a - 2 * b + y, tb = S.proc[n - 2][0] + (den ? clamp((0.5 * (a - y)) / den, -0.5, 0.5) : 0) * (t - S.proc[n - 2][0]), amp = maxAbsSince(S.proc, t - 2.5); // parabolic peak time: finer than one camera frame
      const gap = S.rr.length >= 4 ? Math.max(0.33, (0.6 * median(S.rr.slice(-8))) / 1000) : 0.4; // a beat can't come sooner than 60% of the usual interval: skips the dicrotic notch
      if (b > a && b >= y && b > 0.55 * amp && amp > 0 && tb - (S.lastBeat == null ? -9 : S.lastBeat) > gap) { S.beats.push(tb); if (S.lastBeat != null) { const r = (tb - S.lastBeat) * 1000; if (r < 2000) S.rr.push(r); } S.lastBeat = tb; }
    });
    const m = timed(S, 'mea', () => measureRR(S));
    timed(S, 'qa', () => { S.q = Math.round(100 * (m ? m.ok : 0) * (S.contact ? 1 : 0.15)); });
    // perfusion index: the pulsing part of the light as a share of the steady part, over the last 2.5 s
    if (!S.piT || t - S.piT > 0.5) { S.piT = t; let lo = Infinity, hi = -Infinity; for (let i = S.proc.length - 1; i >= 0 && S.proc[i][0] >= t - 2.5; i--) { lo = Math.min(lo, S.proc[i][1]); hi = Math.max(hi, S.proc[i][1]); } const dc = Math.abs(meanSince(S.raw, t - 2.5)); S.pi = dc > 1 && hi > lo && S.q >= 40 ? Math.round(((hi - lo) / dc) * 1000) / 10 : null; }
    const tc = t - 12; trim(S.raw, tc); trim(S.det, tc); trim(S.proc, tc); while (S.beats.length && S.beats[0] < tc) S.beats.shift();
  }
  // periodicity by autocorrelation over the recent window, resampled to a fixed rate
  function period(arr, t1, win, fs, lo, hi) {
    const t0 = t1 - win, xs = []; let j = 0;
    for (let t = t0; t <= t1; t += 1 / fs) { while (j < arr.length - 1 && arr[j + 1][0] < t) j++; const a = arr[j], b = arr[Math.min(arr.length - 1, j + 1)]; if (!a || a[0] > t) { xs.push(null); continue; } const u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; xs.push(a[1] + (b[1] - a[1]) * clamp(u, 0, 1)); }
    const v = xs.filter((x) => x != null); if (v.length < fs * win * 0.8) return null;
    const m = v.reduce((a, b) => a + b, 0) / v.length, x = v.map((q) => q - m), e = x.reduce((a, b) => a + b * b, 0) || 1;
    let best = 0, lag = 0; const L0 = Math.round(lo * fs), L1 = Math.min(x.length - 2, Math.round(hi * fs)), acf = [];
    for (let L = L0; L <= L1; L++) { let s = 0; for (let i = 0; i + L < x.length; i++) s += x[i] * x[i + L]; const r = s / e; acf[L] = r; if (r > best) { best = r; lag = L; } }
    if (!lag) return null;
    const a = acf[lag - 1] ?? best, c = acf[lag + 1] ?? best, den = a - 2 * best + c, off = den ? clamp(0.5 * (a - c) / den, -0.5, 0.5) : 0; // parabolic refine
    return { sec: (lag + off) / fs, conf: best };
  }
  function pcgStep(S, t, env) {
    frameClock(S, t);
    S.raw.push([t, env]);
    timed(S, 'ext', () => { const fl = Math.min(...S.raw.filter((r) => r[0] >= t - 2).map((r) => r[1])); S.proc.push([t, Math.max(0, meanSince(S.raw, t - 0.04) - fl)]); });
    if (t - S.lastPer > 0.5 && t - S.t0 > 4) {
      S.lastPer = t;
      const p = timed(S, 'det', () => period(S.proc, t, 6, 50, 0.4, 1.5));
      timed(S, 'mea', () => { if (p && p.conf > 0.2) S.hr = Math.round(60 / p.sec); });
      timed(S, 'qa', () => { S.q = p ? Math.round(clamp((p.conf - 0.15) / 0.5, 0, 1) * 100) : 0; });
    }
    const n = S.proc.length; if (n > 2) { const a = S.proc[n - 3][1], b = S.proc[n - 2][1], c = S.proc[n - 1][1], tb = S.proc[n - 2][0], amp = maxAbsSince(S.proc, t - 3); if (b > a && b >= c && b > 0.5 * amp && tb - (S.lastBeat == null ? -9 : S.lastBeat) > 0.18) { S.beats.push(tb); S.lastBeat = tb; } }
    const tc = t - 12; trim(S.raw, tc); trim(S.proc, tc); while (S.beats.length && S.beats[0] < tc) S.beats.shift();
  }
  function respStep(S, t, acc) {
    frameClock(S, t);
    const ax = timed(S, 'ext', () => { S.axes = S.axes || [[], [], []]; acc.forEach((a, i) => { S.axes[i].push([t, a]); trim(S.axes[i], t - 20); }); const vari = S.axes.map((A) => { const m = A.reduce((s, r) => s + r[1], 0) / A.length; return A.reduce((s, r) => s + (r[1] - m) ** 2, 0) / A.length; }); return vari.indexOf(Math.max(...vari)); });
    S.raw.push([t, acc[ax]]);
    timed(S, 'flt', () => { const dt = S.dts.length ? S.dts[S.dts.length - 1] : 1 / 60, rc = 1 / (2 * Math.PI * 0.7), al = dt / (rc + dt); S.lp = S.lp == null ? acc[ax] : S.lp + al * (acc[ax] - S.lp); S.det.push([t, S.lp]); S.proc.push([t, S.lp - meanSince(S.det, t - 10)]); });
    if (t - S.lastPer > 1 && t - S.t0 > 15) {
      S.lastPer = t;
      const p = timed(S, 'det', () => period(S.proc, t, Math.min(30, t - S.t0 - 1), 10, 2, 12));
      timed(S, 'mea', () => { if (p && p.conf > 0.25) S.br = Math.round((60 / p.sec) * 10) / 10; });
      timed(S, 'qa', () => { S.q = p ? Math.round(clamp((p.conf - 0.2) / 0.5, 0, 1) * 100) : 0; });
    }
    const tc = t - 40; trim(S.raw, tc); trim(S.det, tc); trim(S.proc, tc);
  }
  function rrStep(S, t, pkt) {
    frameClock(S, t);
    const P = timed(S, 'ext', () => parseHRM(pkt));
    S.contact = P.contact !== false;
    S.raw.push([t, P.hr]);
    timed(S, 'flt', () => { P.rr.forEach((r) => { S.rr.push(r); S.proc.push([t, r]); S.beats.push(t); }); });
    const m = timed(S, 'mea', () => measureRR(S));
    if (!P.rr.length) S.hr = P.hr;
    timed(S, 'qa', () => { S.q = Math.round(100 * (m ? m.ok : P.hr ? 0.5 : 0) * (S.contact ? 1 : 0)); });
    const tc = t - 120; trim(S.raw, tc); trim(S.proc, tc); while (S.beats.length && S.beats[0] < tc) S.beats.shift();
  }
  function parseHRM(dv) {
    const f = dv.getUint8(0), wide = f & 1; let i = 1;
    const hr = wide ? dv.getUint16(i, true) : dv.getUint8(i); i += wide ? 2 : 1;
    const contact = (f & 0x06) === 0x04 ? false : (f & 0x06) === 0x06 ? true : null;
    if (f & 0x08) i += 2;
    const rr = []; if (f & 0x10) for (; i + 1 < dv.byteLength; i += 2) rr.push((dv.getUint16(i, true) / 1024) * 1000);
    return { hr, rr, contact };
  }

  /* ── sources ── */
  async function startCamera(S) {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 30 } }, audio: false });
    const track = st.getVideoTracks()[0];
    try { const caps = track.getCapabilities ? track.getCapabilities() : {}; if (caps.torch) await track.applyConstraints({ advanced: [{ torch: true }] }); S.note = caps.torch ? 'Flash on' : 'No flash on this camera: use a bright room'; } catch { S.note = 'Could not turn on the flash'; }
    const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.srcObject = st; await video.play();
    const c = document.createElement('canvas'); c.width = 40; c.height = 30; const g = c.getContext('2d', { willReadFrequently: true });
    let alive = true;
    const grab = () => {
      if (!alive) return;
      const t = now();
      const v = timed(S, 'src', () => { g.drawImage(video, 0, 0, 40, 30); return g.getImageData(10, 7, 20, 16).data; });
      const rgb = timed(S, 'ext', () => { let r = 0, gg = 0, b = 0; for (let i = 0; i < v.length; i += 4) { r += v[i]; gg += v[i + 1]; b += v[i + 2]; } const n = v.length / 4; return [r / n, gg / n, b / n]; });
      S.contact = rgb[0] > 60 && rgb[0] > 1.6 * rgb[1] && rgb[0] > 1.4 * rgb[2];
      ppgStep(S, t, -rgb[0]);
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(grab); else requestAnimationFrame(grab);
    };
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(grab); else requestAnimationFrame(grab);
    S.stop.push(() => { alive = false; st.getTracks().forEach((x) => x.stop()); video.srcObject = null; });
  }
  async function startMic(S) {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
    const AC = new (window.AudioContext || window.webkitAudioContext)(); await AC.resume();
    const src = AC.createMediaStreamSource(st), hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), an = AC.createAnalyser(), mon = AC.createGain();
    hp.type = 'highpass'; hp.frequency.value = 25; lp.type = 'lowpass'; lp.frequency.value = 150; an.fftSize = 4096; mon.gain.value = ST.listen ? 4 : 0;
    src.connect(hp); hp.connect(lp); lp.connect(an); lp.connect(mon); mon.connect(AC.destination);
    S.mon = mon; S.note = `Microphone at ${Math.round(AC.sampleRate / 1000)} kHz`;
    const buf = new Float32Array(an.fftSize); let alive = true, last = AC.currentTime;
    const tick = () => {
      if (!alive) return; requestAnimationFrame(tick);
      const t = now();
      const env = timed(S, 'src', () => { an.getFloatTimeDomainData(buf); const n = clamp(Math.round((AC.currentTime - last) * AC.sampleRate), 256, buf.length); last = AC.currentTime; let s = 0; for (let i = buf.length - n; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / n); });
      timed(S, 'flt', () => 0);
      pcgStep(S, t, env * 1000);
    };
    requestAnimationFrame(tick);
    S.stop.push(() => { alive = false; st.getTracks().forEach((x) => x.stop()); try { AC.close(); } catch { /* closed */ } });
  }
  async function startMotion(S) {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') { const p = await DeviceMotionEvent.requestPermission(); if (p !== 'granted') throw new Error('Motion access was not allowed'); }
    let seen = false;
    const on = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; seen = true; const t = now(); timed(S, 'src', () => 0); respStep(S, t, [a.x, a.y, a.z]); };
    window.addEventListener('devicemotion', on);
    S.stop.push(() => window.removeEventListener('devicemotion', on));
    setTimeout(() => { if (!seen && ST.run === S) { S.note = 'No motion data: this device has no motion sensors, or the browser blocks them.'; } }, 2500);
  }
  async function startBLE(S) {
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
    const gatt = await dev.gatt.connect(), svc = await gatt.getPrimaryService('heart_rate'), ch = await svc.getCharacteristic('heart_rate_measurement');
    const on = (e) => { const t = now(); timed(S, 'src', () => 0); rrStep(S, t, e.target.value); };
    ch.addEventListener('characteristicvaluechanged', on); await ch.startNotifications();
    S.note = `Connected to ${dev.name || 'heart rate strap'}`;
    const gone = () => { S.note = 'Strap disconnected'; };
    dev.addEventListener('gattserverdisconnected', gone);
    S.stop.push(() => { try { ch.removeEventListener('characteristicvaluechanged', on); ch.stopNotifications().catch(() => {}); dev.removeEventListener('gattserverdisconnected', gone); if (dev.gatt.connected) dev.gatt.disconnect(); } catch { /* already gone */ } });
  }
  function startDemo(S, s) {
    const base = clamp((s.vitals && s.vitals.rhr) || 60, 45, 100); let ph = 0, tl = now(), alive = true, acc = 0;
    S.note = `Synthetic pulse around ${base} bpm with breathing-linked variation`;
    const tick = () => {
      if (!alive) return; requestAnimationFrame(tick);
      const t = now(); acc += t - tl; tl = t;
      while (acc >= 1 / 30) { // a steady 30 Hz, like a camera
        acc -= 1 / 30; const ts = t - acc, hrI = base * (1 + 0.05 * Math.sin((2 * Math.PI * (ts - S.t0)) / 10));
        ph += (1 / 30) * (hrI / 60); const p = ph % 1;
        const v = timed(S, 'src', () => 100 + 4 * (Math.exp(-(((p - 0.15) / 0.07) ** 2)) + 0.35 * Math.exp(-(((p - 0.45) / 0.09) ** 2))) + 1.5 * Math.sin((2 * Math.PI * (ts - S.t0)) / 7) + (Math.random() - 0.5) * 0.6);
        timed(S, 'ext', () => 0); S.contact = true; ppgStep(S, ts, v);
      }
    };
    requestAnimationFrame(tick);
    S.stop.push(() => { alive = false; });
  }

  /* ── live drawing: two lanes on one time axis (raw above, processed below), readouts, operator stats ── */
  function draw(S) {
    const cv = document.getElementById('st-wave'); if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth || 600, h = 220;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const css = getComputedStyle(cv), C = (n) => css.getPropertyValue(n).trim();
    const t1 = now(), span = S.kind === 'resp' ? 30 : S.kind === 'rr' ? 60 : 8, t0 = t1 - span, X = (t) => ((t - t0) / span) * (w - 8) + 4;
    const lane = (arr, y0, hh, color, lw) => {
      const pts = arr.filter((r) => r[0] >= t0); if (pts.length < 2) return null;
      let lo = Infinity, hi = -Infinity; pts.forEach((r) => { lo = Math.min(lo, r[1]); hi = Math.max(hi, r[1]); }); if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
      const Y = (v) => y0 + hh - ((v - lo) / (hi - lo)) * hh;
      g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach((r, i) => (i ? g.lineTo(X(r[0]), Y(r[1])) : g.moveTo(X(r[0]), Y(r[1])))); g.stroke();
      return { Y, pts };
    };
    g.strokeStyle = C('--line') || '#dde5f2'; g.lineWidth = 1; [0, 1, 2].forEach((i) => { const x = X(t1 - (i * span) / 2); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h - 16); g.stroke(); });
    g.fillStyle = C('--muted') || '#53638a'; g.font = '11px Inter, system-ui, sans-serif';
    const names = { ppg: ['Raw light level', 'Filtered pulse'], pcg: ['Sound energy', 'Envelope above the noise floor'], resp: ['Motion (strongest axis)', 'Breathing wave'], rr: ['Heart rate (bpm)', 'Beat-to-beat RR (ms)'] }[S.kind];
    g.fillText(names[0], 6, 12); g.fillText(names[1], 6, 104);
    g.fillText(`${span} s ago`, 6, h - 3); g.textAlign = 'right'; g.fillText('now', w - 4, h - 3); g.textAlign = 'left';
    lane(S.raw, 18, 70, C('--st-raw') || '#9aa8c4', 1.2);
    const P = lane(S.proc, 110, 86, C('--st-c1') || '#2a78d6', 2);
    if (P && S.kind !== 'resp') {
      g.fillStyle = C('--st-c2') || '#eb6834';
      S.beats.filter((b) => b >= t0).forEach((b) => { const r = P.pts.reduce((a, q) => (Math.abs(q[0] - b) < Math.abs(a[0] - b) ? q : a), P.pts[0]); g.beginPath(); g.arc(X(b), P.Y(r[1]), 4, 0, Math.PI * 2); g.fill(); });
    }
  }
  function readouts(S) {
    const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== String(v)) el.textContent = v; };
    const el = (S.t1 || now()) - S.t0;
    set('st-hr', S.hr == null ? '—' : S.hr); set('st-hrv', S.hrv == null ? '—' : S.hrv); set('st-br', S.br == null ? '—' : S.br);
    set('st-q', S.q == null ? '—' : S.q); set('st-pi', S.pi == null ? '—' : S.pi.toFixed(1)); set('st-time', `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')}`);
    set('st-note', S.kind === 'ppg' && !S.contact && S.src === 'camera' ? 'No fingertip on the lens yet' : S.note || '');
    const qb = document.getElementById('st-qbar'); if (qb) qb.style.width = clamp(S.q || 0, 0, 100) + '%';
    OPS[S.kind].forEach(([k]) => {
      const st = S.stats[k], box = document.querySelector(`.st-op[data-op="${k}"]`); if (!box || !st) return;
      const lat = st.lat.slice().sort((a, b) => a - b), avg = lat.length ? lat.reduce((a, b) => a + b, 0) / lat.length : 0, p95 = lat.length ? lat[Math.floor(lat.length * 0.95)] : 0, rate = st.n / Math.max(1, el);
      const f = (ms) => (ms < 0.1 ? '<0.1 ms' : `${ms.toFixed(ms < 10 ? 2 : 0)} ms`);
      box.querySelector('.st-op-s').textContent = k === 'out' ? `${S.frames} frames · ${S.dropped} dropped` : `${rate.toFixed(rate < 10 ? 1 : 0)}/s · avg ${f(avg)} · p95 ${f(p95)}`;
      box.classList.toggle('st-on', st.n > 0 || k === 'out');
    });
  }
  function loop() {
    const S = ST.run; if (!S) return;
    S.t1 = now(); draw(S);
    if (!S.lastRead || S.t1 - S.lastRead > 0.2) { S.lastRead = S.t1; readouts(S); }
    S.raf = requestAnimationFrame(loop);
  }

  /* ── start, stop, save ── */
  async function start(s) {
    const S = session(ST.src);
    try {
      if (ST.src === 'camera') { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser has no camera access'); await startCamera(S); }
      else if (ST.src === 'mic') { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser has no microphone access'); await startMic(S); }
      else if (ST.src === 'motion') { if (typeof DeviceMotionEvent === 'undefined') throw new Error('This device has no motion sensors'); await startMotion(S); }
      else if (ST.src === 'ble') { if (!navigator.bluetooth) throw new Error('Web Bluetooth needs Chrome or Edge on Android, Windows, macOS or ChromeOS'); await startBLE(S); }
      else startDemo(S, s);
    } catch (e) { S.stop.forEach((f) => { try { f(); } catch { /* */ } }); OS.toast(e && e.name === 'NotAllowedError' ? 'Permission was not given' : e && e.name === 'NotFoundError' ? 'No device was chosen' : (e && e.message) || 'Could not start'); return; }
    S.stats.out = S.stats.out || { n: 0, sum: 0, lat: [] };
    ST.run = S; ST.last = null;
    OS.render();
    S.raf = requestAnimationFrame(loop);
  }
  function stop(save) {
    const S = ST.run; if (!S) return;
    cancelAnimationFrame(S.raf); S.stop.forEach((f) => { try { f(); } catch { /* */ } });
    ST.run = null;
    const dur = Math.round((S.t1 || now()) - S.t0);
    ST.last = { at: new Date().toISOString(), src: S.src, dur, hr: S.hr, hrv: S.hrv, br: S.br, q: S.q, demo: S.src === 'demo', ...(S.kind === 'ppg' && S.pi != null ? { pi: S.pi } : {}) };
    if (save && ST.last.src !== 'demo' && dur >= 20 && (ST.last.hr || ST.last.br)) {
      const r = ST.last;
      OS.update((st) => { st.sensors = st.sensors || { log: [] }; st.sensors.log.push(r); st.sensors.log = st.sensors.log.slice(-300); });
      return;
    }
    OS.render();
  }

  /* ── input interfaces on this device ── */
  function inputs() {
    const has = {
      camera: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), mic: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), motion: typeof DeviceMotionEvent !== 'undefined',
      ble: !!navigator.bluetooth, usb: !!navigator.usb, serial: !!navigator.serial, hid: !!navigator.hid, nfc: 'NDEFReader' in window, files: true, net: true
    };
    const rows = [
      ['camera', 'Camera', 'Pulse from a fingertip, movement and form, body and skin scans, food barcodes', [['stream', 'Live sensors'], ['motion', 'Motion Lab'], ['ar', 'Form coach'], ['looks', 'Looks'], ['kitchen', 'Kitchen']], 'live'],
      ['mic', 'Microphone', 'Heart sounds, voice for Myo AI, sleep sounds', [['stream', 'Live sensors'], ['coach', 'Coach'], ['sleep', 'Sleep']], 'live'],
      ['motion', 'Motion sensors', 'Breathing with the phone on your belly', [['stream', 'Live sensors']], 'live'],
      ['ble', 'Bluetooth', 'Heart-rate straps, blood pressure cuffs, scales, pulse oximeters, thermometers, gym machines', [['stream', 'Live sensors'], ['connect', 'Connect'], ['machines', 'Machines']], 'live'],
      ['files', 'Files', 'Lab PDFs and CSVs, CT/MRI/X-ray/ultrasound DICOM and NIfTI scans, FHIR and HL7 records', [['biology', 'Biology'], ['imaging', 'Imaging'], ['connect', 'Connect']], 'live'],
      ['net', 'Cloud accounts', 'Oura and WHOOP; partners (CGMs, meal-prep) through the Myo Ingest API', [['wearables', 'Wearables'], ['connect', 'Connect']], 'live'],
      ['usb', 'USB', 'Lab-grade devices such as ECG patches and spirometers', [], 'planned'],
      ['serial', 'Serial', 'Research and maker sensors (EMG, EEG boards)', [], 'planned'],
      ['hid', 'HID', 'Foot pedals and controllers for hands-free capture', [], 'planned'],
      ['nfc', 'NFC', 'Implanted or wearable NFC tags you own', [['augment', 'Augment']], 'planned']
    ];
    return `<div class="tbl-wrap"><table class="tbl compact st-inputs"><caption class="sr">Input interfaces on this device and where Myo uses them</caption>
      <thead><tr><th scope="col">Interface</th><th scope="col">What Myo reads</th><th scope="col">Where</th><th scope="col">This device</th></tr></thead>
      <tbody>${rows.map(([k, n, what, where, stat]) => `<tr><th scope="row">${n}</th><td class="small">${what}</td><td class="small">${where.length ? where.map(([r, l]) => `<a href="#${r}">${l}</a>`).join(' · ') : pill('muted', 'Planned')}</td><td>${has[k] ? pill(stat === 'planned' ? 'muted' : 'good', stat === 'planned' ? 'Available' : 'Ready') : pill('muted', 'Not in this browser')}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const BODY = [['Heart', 'Camera pulse, heart sounds, chest strap, watch exports, blood pressure cuff'], ['Lungs', 'Breathing rate (motion), blood oxygen (oximeter)'], ['Blood', 'Lab results, continuous glucose through partners'], ['Muscles and movement', 'Camera pose (jumps, squats, form), gym machines'], ['Body composition', 'Smart scale, DEXA and CT scans'], ['Brain and mind', 'Self-checks, cognition tests; EEG headbands planned'], ['Sleep and recovery', 'Ring or strap, sleep sound recordings'], ['Temperature', 'Thermometer, ring skin temperature']];

  function plan(kind) {
    return `<div class="st-plan" role="list">${OPS[kind].map(([k, n, d], i) => `<div class="st-op" role="listitem" data-op="${k}"><b>${n}</b><span class="st-op-d">${esc(d)}</span><span class="st-op-s">${i === 0 ? 'waiting' : ''}</span></div>${i < OPS[kind].length - 1 ? '<span class="st-arrow" aria-hidden="true">→</span>' : ''}`).join('')}</div>`;
  }

  OS.register('stream', {
    title: 'Live sensors', icon: 'stream',
    render(s) {
      const S = ST.run, cur = S ? S.src : ST.src, src = SRC[cur], kind = src.kind, L = ST.last, log = ((s.sensors && s.sensors.log) || []).slice(-12).reverse();
      const card = (k) => `<button class="st-src ${cur === k ? 'on' : ''}" data-act="st-src" data-k="${k}" ${S ? 'disabled' : ''} aria-pressed="${cur === k}"><b>${SRC[k].name}</b><span>${SRC[k].sub}</span><em>${SRC[k].input}</em></button>`;
      return `${OS.ui.head('Streaming pipeline · on-device', 'Live sensors', 'Turn your phone\'s camera, microphone and motion sensors, or a Bluetooth strap, into live body signals. Every step from sensor to number is shown as it runs. Nothing raw leaves this device.')}
      <section class="card st"><div class="card-h"><h2>1 · Choose a source</h2>${S ? pill('good', 'Running') : ''}</div>
        <div class="st-srcs">${Object.keys(SRC).map(card).join('')}</div>
        <ol class="st-how small">${src.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        ${cur === 'mic' ? `<label class="ped-use tested"><input type="checkbox" data-change="st-listen" ${ST.listen ? 'checked' : ''}> Listen through headphones (digital stethoscope)</label>` : ''}
        <div class="st-go">${S ? `<button class="btn" data-act="st-stop">${icon('pause', 16)} Stop and save</button><button class="btn ghost" data-act="st-cancel">Discard</button>` : `<button class="btn" data-act="st-start">${icon('play', 16)} Start</button>`}<span class="muted small" id="st-note">${esc(S ? S.note : '')}</span></div></section>
      <section class="card st"><div class="card-h"><h2>2 · The pipeline</h2><span class="muted small">${S ? 'Live: rate and latency of every operator' : 'The plan for this source, before it runs'}</span></div>
        ${plan(kind)}
        <p class="fine">Compose, run, observe: each operator is timed on every sample, so you can see where the time goes from sensor to number. The p95 is the latency 95% of samples beat.</p></section>
      ${S || L ? `<section class="card st"><div class="card-h"><h2>3 · Signal</h2><span class="muted small">${S ? 'Two lanes on one time axis' : 'Last session'}</span></div>
        ${S ? '<canvas id="st-wave" class="st-wave" aria-label="Live signal: raw input above, processed signal below, with detected beats marked"></canvas>' : ''}
        <div class="st-read">
          <div><span>Heart rate</span><b class="num" id="st-hr">${L && L.hr ? L.hr : '—'}</b><em>bpm</em></div>
          <div><span>HRV (RMSSD)</span><b class="num" id="st-hrv">${L && L.hrv ? L.hrv : '—'}</b><em>ms</em></div>
          <div><span>Breathing</span><b class="num" id="st-br">${L && L.br ? L.br : '—'}</b><em>per min</em></div>
          ${kind === 'ppg' ? `<div><span>Perfusion index</span><b class="num" id="st-pi">${L && L.pi != null ? L.pi.toFixed(1) : '—'}</b><em>% · <a href="#flow">what it means</a></em></div>` : ''}
          <div><span>Signal quality</span><b class="num" id="st-q">${L ? L.q : '—'}</b><em>/ 100</em><i class="st-qbar"><i id="st-qbar" style="width:${L ? L.q : 0}%"></i></i></div>
          <div><span>Time</span><b class="num" id="st-time">${L ? `${Math.floor(L.dur / 60)}:${String(L.dur % 60).padStart(2, '0')}` : '0:00'}</b><em>min:s</em></div></div>
        ${!S && L ? `<div class="st-after">${L.demo ? '<p class="small muted">Demo sessions are not saved.</p>' : L.dur < 20 ? '<p class="small muted">Sessions under 20 seconds are not saved.</p>' : ''}
          ${!L.demo && L.hr && L.q >= 60 && L.src !== 'mic' ? `<button class="btn ghost sm" data-act="st-rhr">Use ${L.hr} bpm as today's resting heart rate</button>` : ''}
          ${L.hr ? OS.safetyNote() : ''}</div>` : ''}</section>` : ''}
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Sessions</h2><span class="muted small">Saved summaries only</span></div>
          ${log.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Saved sensor sessions</caption><thead><tr><th scope="col">When</th><th scope="col">Source</th><th scope="col">HR</th><th scope="col">HRV</th><th scope="col">Breaths</th><th scope="col">Quality</th></tr></thead>
            <tbody>${log.map((r) => `<tr><th scope="row" class="small">${esc(new Date(r.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</th><td class="small">${esc(SRC[r.src] ? SRC[r.src].name : r.src)}</td><td class="num">${r.hr || '—'}</td><td class="num">${r.hrv || '—'}</td><td class="num">${r.br || '—'}</td><td class="num">${r.q}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">No sessions yet. Sessions of 20 seconds or more are saved when you press Stop and save.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Body signals and where they come from</h2></div>
          <ul class="st-body">${BODY.map(([b, d]) => `<li><b>${b}</b><span class="small">${d}</span></li>`).join('')}</ul></section></div>
      <section class="card"><div class="card-h"><h2>Every input on this device</h2><span class="muted small">Checked in this browser just now</span></div>${inputs()}</section>
      <p class="fine">Live sensors give wellness estimates. Camera and microphone readings are less accurate than a chest strap, and Myo does not detect irregular rhythms, murmurs or any condition. Camera frames and audio are processed in memory and never stored or uploaded.</p>`;
    },
    mount() {
      if (ST.run && !ST.run.raf) ST.run.raf = requestAnimationFrame(loop);
      return () => { if (ST.run && location.hash.slice(1) !== 'stream') { cancelAnimationFrame(ST.run.raf); ST.run.stop.forEach((f) => { try { f(); } catch { /* */ } }); ST.run = null; } };
    }
  });
  OS.act('st-src', (el) => { if (ST.run) return; ST.src = el.dataset.k; ST.last = null; OS.render(); });
  OS.act('st-start', () => start(OS.state));
  OS.act('st-stop', () => stop(true));
  OS.act('st-cancel', () => stop(false));
  OS.change('st-listen', (el) => { ST.listen = el.checked; if (ST.run && ST.run.mon) ST.run.mon.gain.value = ST.listen ? 4 : 0; });
  OS.act('st-rhr', () => { const L = ST.last; if (!L || !L.hr) return; OS.update((s) => { s.vitals = s.vitals || {}; s.vitals.rhr = L.hr; }); OS.toast(`Resting heart rate set to ${L.hr} bpm for today`); });

  OS.stream = { parseHRM, period, session, ppgStep, pcgStep, respStep, rrStep, state: ST, SRC };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — LOG BOOK: one timeline of everything that came into Myo, plus a symptom and note log ═══
   Timeline · built from the logs each page already keeps (labs, sensor sessions, training, Motion Lab, rehab,
              recovery, meals, sleep diary, check-ins, scans) and from OS.logEvent entries (imports, scan files,
              settings that change your numbers). Each entry shows where it came from: device, file, manual or sample.
   Symptoms · what, how bad (0–10), since when and a note. Emergency symptoms show what to do at once; anything rated
              8 or more suggests contacting a clinician. Myo never suggests a diagnosis from symptoms.
   Export   · the filtered timeline as CSV, made on this device.
   Symptoms and notes sync with your account when you're signed in and are part of "Download my data". */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey, addDays, fmtDate } = OS;
  const LB = { cat: 'all', range: 30, form: false, sym: '', red: null };
  const CATS = [['all', 'All'], ['body', 'Body signals'], ['symptom', 'Symptoms'], ['labs', 'Labs'], ['training', 'Training'], ['food', 'Food'], ['sleep', 'Sleep'], ['mind', 'Mind'], ['scan', 'Scans'], ['note', 'Notes and system']];
  const SYMS = ['Headache', 'Dizziness or light-headedness', 'Palpitations', 'Chest pain or pressure', 'Shortness of breath', 'Fainting or near-fainting', 'Face drooping, arm weakness or speech trouble', 'Fatigue', 'Muscle or joint pain', 'Back pain', 'Nausea or stomach upset', 'Poor sleep', 'Low mood', 'Anxiety', 'Thoughts of harming yourself', 'Fever', 'Cough or cold', 'Other'];
  const RED = {
    'Chest pain or pressure': 'Chest pain or pressure can be a heart attack. Call your local emergency number (911 in the US) now, especially with sweating, nausea, breathlessness or pain spreading to the arm, jaw or back. Don\'t drive yourself.',
    'Shortness of breath': 'If you are struggling to breathe, can\'t speak in full sentences, or your lips look blue or grey, call your local emergency number now.',
    'Fainting or near-fainting': 'Fainting, especially during exercise or with chest pain or a racing heart, needs urgent assessment. Call your local emergency number if it happened with any of those, or you were injured.',
    'Face drooping, arm weakness or speech trouble': 'These are stroke signs. Call your local emergency number now and note the time they started. Every minute matters.',
    'Thoughts of harming yourself': 'You deserve support right now. Call or text 988 (US Suicide & Crisis Lifeline) or your local emergency number. If you are outside the US, findahelpline.com lists free lines.'
  };
  const CAT_ICON = { body: 'stream', symptom: 'alert', labs: 'biology', training: 'training', food: 'kitchen', sleep: 'sleep', mind: 'mind', scan: 'imaging', note: 'report' };
  const SRC_LABEL = { device: 'Device', file: 'File', manual: 'You', sample: 'Sample', app: 'Myo' };

  /* ── gather every entry from the logs other pages keep ── */
  function entries(s) {
    const E = [], smp = s.sample ? 'sample' : null;
    const add = (at, cat, title, detail, src, go) => { if (!at) return; const day = String(at).slice(0, 10); E.push({ at: String(at).length > 10 ? at : `${at}T12:00:00`, day, cat, title, detail: detail || '', src, go }); };
    // labs: one entry per result day
    const byDay = {};
    (s.markers || []).forEach((m) => (m.history || []).forEach(([d, v]) => { if (!d || !OS.plausible(m.id, v)) return; (byDay[d] = byDay[d] || []).push(`${m.name} ${v}`); }));
    Object.entries(byDay).forEach(([d, xs]) => add(d, 'labs', `${xs.length} lab result${xs.length > 1 ? 's' : ''}`, xs.slice(0, 6).join(' · ') + (xs.length > 6 ? ` · +${xs.length - 6} more` : ''), smp || 'file', 'biology'));
    ((s.sensors && s.sensors.log) || []).forEach((r) => add(r.at, 'body', `${OS.stream && OS.stream.SRC[r.src] ? OS.stream.SRC[r.src].name : 'Sensor'} session`, [r.hr ? `${r.hr} bpm` : '', r.hrv ? `HRV ${r.hrv} ms` : '', r.br ? `${r.br} breaths/min` : '', `quality ${r.q}`, `${r.dur} s`].filter(Boolean).join(' · '), 'device', 'stream'));
    if (OS.cycle && s.cycle) OS.cycle.model(s.cycle).periods.forEach((p) => add(p.start, 'body', 'Period started', `${p.len} day${p.len > 1 ? 's' : ''}`, 'manual', 'cycle'));
    ((s.flow && s.flow.log) || []).forEach((r) => add(r.at, 'body', `Doppler reading${r.site ? ` · ${r.site}` : ''}`, [r.psv != null ? `peak ${r.psv} cm/s` : '', r.ri != null ? `RI ${r.ri}` : '', r.hr ? `pulse ${r.hr}` : '', `${r.dur} s`].filter(Boolean).join(' · '), r.src === 'file' ? 'file' : 'device', 'flow'));
    ((s.bodycomp && s.bodycomp.scans) || []).forEach((x) => add(x.d, 'scan', x.kind === 'dexa' ? 'DEXA scan' : 'Smart scale reading', [x.w != null ? `${x.w} kg` : '', x.bf != null ? `body fat ${x.bf}%` : '', x.t != null ? `T-score ${x.t}` : '', x.dev || ''].filter(Boolean).join(' · '), x.sample ? 'sample' : x.src === 'manual' ? 'manual' : x.src === 'ble' ? 'device' : 'file', 'bodycomp'));
    ((s.neuro && s.neuro.log) || []).forEach((r) => add(r.at, 'mind', 'BCI lab session', [`${Math.max(1, Math.round(r.dur / 60))} min`, r.rel ? `alpha ${Math.round(r.rel.alpha * 100)}%` : '', r.q != null ? `${r.q}% clean channels` : '', r.test ? `decoder ${r.test.acc}%` : ''].filter(Boolean).join(' · '), r.src === 'file' ? 'file' : 'device', 'bci'));
    ((s.training && s.training.log) || []).forEach((r) => add(r.date, 'training', r.name || 'Training session', r.volume ? `${r.volume.toLocaleString()} lb volume${r.sets ? ` · ${r.sets} sets` : ''}` : '', smp || 'manual', 'training'));
    ((s.motion && s.motion.log) || []).forEach((r) => add(r.d, 'training', 'Motion Lab', r.text, r.src === 'demo' ? 'sample' : 'device', 'motion'));
    ((s.pt && s.pt.logs) || []).forEach((r) => add(r.d, 'training', `Rehab check-in · ${r.region}`, `pain ${r.pain}/10 · function ${r.func}/10${r.done ? ' · exercises done' : ''}`, 'manual', 'pt'));
    ((s.recovery && s.recovery.logs) || []).forEach((r) => add(r.d, 'training', `Recovery · ${r.k}`, `${r.min} min${r.temp != null ? ` at ${r.temp}°` : ''}${r.note ? ` · ${r.note}` : ''}`, 'manual', 'recovery'));
    Object.entries((s.nutrition && s.nutrition.meals) || {}).forEach(([d, ms]) => { if (!ms || !ms.length) return; const kc = ms.reduce((a, m) => a + (+m.kcal || 0), 0), p = ms.reduce((a, m) => a + (+m.p || 0), 0); add(d, 'food', `${ms.length} meal${ms.length > 1 ? 's' : ''} logged`, `${Math.round(kc).toLocaleString()} kcal · ${Math.round(p)} g protein`, smp || 'manual', 'fuel'); });
    ((s.sleep && s.sleep.diary) || []).forEach((r) => add(r.d, 'sleep', 'Sleep diary', [r.tst ? `${(r.tst / 60).toFixed(1)} h asleep` : '', r.q ? `quality ${r.q}/5` : ''].filter(Boolean).join(' · '), 'manual', 'sleep'));
    Object.entries((s.life && s.life.mood) || {}).forEach(([d, m]) => { if (!m) return; const xs = [['mood', 'mood'], ['energy', 'energy'], ['stress', 'stress']].filter(([k]) => m[k]).map(([k, l]) => `${l} ${m[k]}/5`); if (xs.length) add(d, 'mind', 'Check-in', xs.join(' · '), 'manual', 'mind'); });
    if (s.imaging && s.imaging.savedAt) add(s.imaging.savedAt, 'scan', `Body composition from ${s.imaging.modality}`, `muscle ${s.imaging.muscleCm2} cm² · fat ${s.imaging.fatCm2} cm² · index ${s.imaging.muscleIndex}`, s.imaging.demo ? 'sample' : 'file', 'imaging');
    (s.symptoms || []).forEach((r) => add(r.at, 'symptom', r.sym, [`${r.sev}/10`, r.since ? `since ${r.since}` : '', r.note].filter(Boolean).join(' · '), 'manual', 'logbook'));
    ((s.journal && s.journal.entries) || []).forEach((r) => add(`${r.d}T${r.t || '12:00'}:00`, 'note', OS.journal ? OS.journal.titleOf(r) : 'Journal entry', 'Journal', r.sample ? 'sample' : 'manual', 'journal'));
    (s.events || []).forEach((r) => add(r.at, r.cat || 'note', r.title || r.text, r.title ? r.text : r.detail || '', r.src || 'app', r.go));
    return E.sort((a, b) => b.at.localeCompare(a.at));
  }
  const inRange = (e) => LB.range === 0 || e.day >= dayKey(addDays(new Date(), -LB.range + 1));

  function symptomForm() {
    const red = LB.red && RED[LB.red];
    return `<section class="card lb-form"><div class="card-h"><h2>Log a symptom</h2><button class="btn ghost sm" data-act="lb-form" data-v="0">Close</button></div>
      <form data-submit="lb-sym" class="lb-grid">
        <label>What<select name="sym" data-change="lb-sym-pick" required><option value="">Choose…</option>${SYMS.map((x) => `<option ${LB.sym === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        ${LB.sym === 'Other' ? '<label>Describe it<input name="other" maxlength="60" required></label>' : ''}
        <label>How bad, 0 to 10 <output id="lb-sev-v">3</output><input name="sev" type="range" min="0" max="10" value="3" data-change="lb-sev"></label>
        <label>Since<select name="since"><option>just now</option><option>today</option><option>yesterday</option><option>2–3 days</option><option>a week or more</option></select></label>
        <label class="lb-wide">Note (optional)<input name="note" maxlength="200" placeholder="What were you doing? Anything that helped?"></label>
        <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Save to log book</button></div>
      </form>
      ${red ? `<div class="banner bad" role="alert"><b>${esc(LB.red)}.</b> ${esc(red)} <a href="#emergency">Open Emergency</a></div>` : ''}
      <p class="fine">For tracking, not diagnosis. Myo won't suggest what a symptom means; it helps you spot patterns and bring a clear record to your clinician.</p></section>`;
  }
  function noteForm() {
    return `<form class="lb-note" data-submit="lb-note"><label class="sr" for="lb-note-t">Add a note</label><input id="lb-note-t" name="t" maxlength="240" placeholder="Add a note to today: a new supplement, a hard week, a change in routine…"><button class="btn ghost sm">${icon('plus', 14)} Add note</button></form>`;
  }

  OS.register('logbook', {
    title: 'Log book', icon: 'logbook',
    render(s) {
      const all = entries(s), list = all.filter((e) => (LB.cat === 'all' || e.cat === LB.cat) && inRange(e)), week = all.filter((e) => e.day >= dayKey(addDays(new Date(), -6)));
      const cnt = (c) => week.filter((e) => e.cat === c).length, days = [...new Set(list.map((e) => e.day))].slice(0, 120);
      const lastSym = (s.symptoms || []).slice(-1)[0];
      return `${OS.ui.head('Timeline · every input in one place', 'Log book', 'Everything that has come into Myo, from labs and sensor sessions to meals, sleep and check-ins, with where each one came from. Log symptoms and notes here too.')}
      <div class="lb-tiles"><div><span>This week</span><b class="num">${week.length}</b><em>entries</em></div><div><span>Symptoms this week</span><b class="num">${cnt('symptom')}</b><em>${lastSym ? `last: ${esc(lastSym.sym)}` : 'none logged'}</em></div><div><span>Body signal sessions</span><b class="num">${cnt('body')}</b><em>this week</em></div><div><span>Training entries</span><b class="num">${cnt('training')}</b><em>this week</em></div></div>
      <div class="lb-bar"><button class="btn sm" data-act="lb-form" data-v="1">${icon('alert', 14)} Log a symptom</button>${OS.lifedash ? `<button class="btn ghost sm" data-act="ld-open">${icon('body', 14)} See it in 3D across your life</button>` : ''}${noteForm()}</div>
      ${LB.form ? symptomForm() : ''}
      <section class="card"><div class="card-h"><h2>Timeline</h2><div class="lb-ctl">
          <div class="seg" role="group" aria-label="Range">${[[7, '7 days'], [30, '30 days'], [90, '90 days'], [0, 'All']].map(([v, l]) => `<button aria-pressed="${LB.range === v}" data-act="lb-range" data-v="${v}">${l}</button>`).join('')}</div>
          <button class="btn ghost sm" data-act="lb-csv">${icon('download', 14)} Export CSV</button></div></div>
        <div class="lb-cats" role="group" aria-label="Show">${CATS.map(([k, l]) => `<button class="chip-btn ${LB.cat === k ? 'on' : ''}" aria-pressed="${LB.cat === k}" data-act="lb-cat" data-v="${k}">${l}</button>`).join('')}</div>
        ${list.length ? days.map((d) => `<div class="lb-day"><h3>${d === dayKey() ? 'Today' : d === dayKey(addDays(new Date(), -1)) ? 'Yesterday' : esc(new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: d.slice(0, 4) === dayKey().slice(0, 4) ? undefined : 'numeric' }))}</h3>
          <ul>${list.filter((e) => e.day === d).map((e) => `<li class="lb-e lb-${e.cat}"><span class="lb-i" aria-hidden="true">${icon(CAT_ICON[e.cat] || 'report', 16)}</span>
            <div><b>${esc(e.title)}</b>${e.detail ? `<span class="small">${esc(e.detail)}</span>` : ''}</div>
            <span class="lb-meta">${e.at.length > 11 && !/T12:00:00/.test(e.at) ? `<time class="small muted">${esc(new Date(e.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))}</time>` : ''}${pill(e.src === 'sample' ? 'warn' : 'muted', SRC_LABEL[e.src] || e.src)}${e.go && e.go !== 'logbook' ? `<a class="small" href="#${e.go}">Open</a>` : ''}${e.cat === 'symptom' || (e.cat === 'note' && e.src === 'manual') ? `<button class="lb-del" data-act="lb-del" data-at="${esc(e.at)}" aria-label="Delete this entry">${icon('x', 14)}</button>` : ''}</span></li>`).join('')}</ul></div>`).join('')
          : `<p class="muted">Nothing here for this filter. ${LB.range ? 'Try a longer range, or ' : ''}log a symptom or a note above.</p>`}
        ${s.sample ? '<p class="fine">Entries marked Sample come from the demo member. They go away when you start with your own data.</p>' : ''}</section>
      <p class="fine">Symptoms and notes are saved with the rest of your record: on this device, and in your account if you're signed in. They are included in Download my data and removed by Delete my data. Mind self-check answers stay on this device only and are not shown here.</p>`;
    }
  });

  OS.act('lb-form', (el) => { LB.form = el.dataset.v === '1'; LB.red = null; LB.sym = ''; OS.render(); });
  OS.change('lb-sym-pick', (el) => { LB.sym = el.value; LB.red = RED[el.value] ? el.value : null; OS.render(); const sel = document.querySelector('.lb-form select[name="sym"]'); if (sel) sel.focus(); });
  OS.change('lb-sev', (el) => { const o = document.getElementById('lb-sev-v'); if (o) o.textContent = el.value; });
  document.addEventListener('input', (e) => { if (e.target && e.target.name === 'sev' && e.target.closest('.lb-form')) { const o = document.getElementById('lb-sev-v'); if (o) o.textContent = e.target.value; } });
  OS.act('lb-sym', (f) => {
    const d = new FormData(f), sym = d.get('sym') === 'Other' ? String(d.get('other') || '').trim().slice(0, 60) || 'Other' : String(d.get('sym') || ''); if (!sym) return;
    const sev = Math.max(0, Math.min(10, +d.get('sev') || 0)), rec = { at: new Date().toISOString(), sym, sev, since: String(d.get('since') || ''), note: String(d.get('note') || '').trim().slice(0, 200) };
    LB.red = RED[sym] ? sym : null; LB.form = !!LB.red; LB.sym = LB.red ? sym : '';
    OS.update((s) => { s.symptoms = (s.symptoms || []).concat([rec]).slice(-1000); }, { keepSample: true });
    OS.toast(LB.red ? 'Saved. Please read what to do now.' : sev >= 8 ? 'Saved. At 8 or more, please contact a clinician today.' : 'Saved to your log book');
  });
  OS.act('lb-note', (f) => {
    const t = String(new FormData(f).get('t') || '').trim().slice(0, 240); if (!t) return;
    OS.update((s) => { s.events = (s.events || []).concat([{ at: new Date().toISOString(), cat: 'note', title: 'Note', text: t, src: 'manual' }]).slice(-1500); }, { keepSample: true });
    OS.toast('Note added');
  });
  OS.act('lb-del', (el) => {
    const at = el.dataset.at; if (!confirm('Delete this entry? This cannot be undone.')) return;
    OS.update((s) => { s.symptoms = (s.symptoms || []).filter((r) => r.at !== at); s.events = (s.events || []).filter((r) => !(r.at === at && r.src === 'manual')); }, { keepSample: true });
  });
  OS.act('lb-cat', (el) => { LB.cat = el.dataset.v; OS.render(); });
  OS.act('lb-range', (el) => { LB.range = +el.dataset.v; OS.render(); });
  OS.act('lb-csv', () => {
    const all = entries(OS.state).filter((e) => (LB.cat === 'all' || e.cat === LB.cat) && inRange(e));
    const q = (x) => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`;
    const csv = ['date,time,category,title,detail,source'].concat(all.map((e) => [e.day, /T12:00:00/.test(e.at) ? '' : e.at.slice(11, 16), e.cat, e.title, e.detail, SRC_LABEL[e.src] || e.src].map(q).join(','))).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), a = document.createElement('a');
    a.href = url; a.download = `myo-log-book-${dayKey()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    OS.toast(`Exported ${all.length} entries`);
  });

  OS.logbook = { entries, latestSymptom: (s) => (s.symptoms || []).slice(-1)[0] || null };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BODY COMPOSITION: smart-scale scans and DEXA reports on one timeline ═══
   Smart scales  · Bluetooth scales that use the standard Weight Scale (0x181D) or Body Composition (0x181B) service are
                   read directly; scales that pair only with their maker's app (the Hume Pod pairs with the Hume app) come
                   in through that app's Apple Health sync (export.zip, read on this device), a CSV export, or quick entry
   DEXA          · PDF reports are read on this device (objects, object streams, Flate, ToUnicode maps, form XObjects),
                   or pasted, or typed in; every value read from a report is shown for review before it is saved
   Overview      · latest composition, a regional map with left/right symmetry, change since the first scan,
                   ALMI / FFMI / FMI with published reference points
   Scale vs DEXA · pairs a scale reading with each DEXA scan (within 3 days) to find your personal offset, then anchors
                   the day-to-day scale trend to the DEXA level
   Wellness tracking, not diagnosis: bone density and body composition are interpreted by your clinician. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const LB = 0.45359237;
  const BC = { tab: 'overview', view: 'apple', src: null, draft: null, du: 'kg', su: 'kg', note: '', snote: '', pending: null, busy: '', ble: null, lastBatch: null, paste: false, charts: {} };
  const TABS = [['overview', 'Overview'], ['scale', 'Smart scale'], ['dexa', 'DEXA'], ['compare', 'Scale vs DEXA']];
  const REG = [['ra', 'Right arm'], ['la', 'Left arm'], ['tr', 'Trunk'], ['rl', 'Right leg'], ['ll', 'Left leg']];
  const LIMBS = ['la', 'ra', 'll', 'rl'];
  const ok = (v) => v != null && v !== '' && Number.isFinite(+v);
  const num = (v) => { if (v == null || v === '') return null; const n = +String(v).replace(/,/g, '').trim(); return Number.isFinite(n) ? n : null; };
  const rd = (x, d = 1) => (ok(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
  const f = (x, d = 1, u = '') => (ok(x) ? `${OS.fmt(x, d)}${u}` : '—');
  const sgn = (x, d = 1, u = '') => (ok(x) ? `${x > 0.0001 ? '+' : x < -0.0001 ? '−' : '±'}${OS.fmt(Math.abs(x), d)}${u}` : '—');
  const SRCN = { ble: 'Bluetooth scale', apple: 'Apple Health', csv: 'CSV file', manual: 'Entered by hand', file: 'Report' };
  const day = (d) => Date.parse(d + 'T12:00:00');

  function ensure(s) {
    if (!s.bodycomp || !Array.isArray(s.bodycomp.scans)) s.bodycomp = { scans: s.sample ? sampleScans() : [] };
    return s.bodycomp;
  }
  const scans = (s, kind) => ensure(s).scans.filter((x) => !kind || x.kind === kind).sort((a, b) => a.d.localeCompare(b.d) || String(a.at || '').localeCompare(String(b.at || '')));
  const hOf = (s) => +(s.profile && s.profile.heightCm) || 175;
  const sexOf = (s) => (s.profile && s.profile.sex === 'F' ? 'F' : 'M');

  // a sample member: 4 months of scale readings (fat falling, fat-free mass rising, water noise) and two DEXA scans
  function sampleScans() {
    const T = new Date(), out = []; let sd = 11;
    const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - 0.5; };
    for (let k = 120; k >= 1; k -= 3) {
      const p = 1 - k / 120, ffm = 66.3 + 1.2 * p + rnd() * 0.9, fat = 17.4 - 3.4 * p + rnd() * 0.5, w = ffm + fat;
      out.push({ id: uid(), d: dayKey(addDays(T, -k)), src: 'apple', kind: 'bia', dev: 'Hume Pod (sample)', sample: true,
        w: rd(w), bf: rd((fat / w) * 100), smm: rd(ffm * 0.555), water: rd(((ffm * 0.732) / w) * 100), bmc: 3.3, vatR: Math.round(9 - 2.2 * p), bmr: Math.round(370 + 21.6 * ffm), mage: Math.round(33 - 3 * p) });
    }
    const dx = (k, o) => ({ id: uid(), d: dayKey(addDays(T, -k)), src: 'file', kind: 'dexa', dev: 'Hospital DXA (sample)', sample: true, ...o });
    out.push(dx(118, { w: 84.6, bf: 23.5, fat: 19.9, lean: 61.38, bmc: 3.32, vat: 0.62, vatv: 657, ag: 1.06, bmd: 1.3, t: 1.2, z: 1.0,
      seg: { la: { lean: 3.3, fat: 1.05 }, ra: { lean: 3.45, fat: 1.0 }, tr: { lean: 30.4, fat: 10.9 }, ll: { lean: 10.25, fat: 3.05 }, rl: { lean: 10.45, fat: 3.0 } } }));
    out.push(dx(5, { w: 82.4, bf: 20.0, fat: 16.5, lean: 62.57, bmc: 3.33, vat: 0.47, vatv: 498, ag: 0.95, bmd: 1.31, t: 1.3, z: 1.1,
      seg: { la: { lean: 3.42, fat: 0.9 }, ra: { lean: 3.55, fat: 0.86 }, tr: { lean: 30.9, fat: 8.9 }, ll: { lean: 10.5, fat: 2.62 }, rl: { lean: 10.66, fat: 2.58 } } }));
    return out;
  }

  /* ── body maths ── */
  function derive(x, hCm) {
    const h = (hCm || 175) / 100, w = num(x.w);
    let fat = num(x.fat), bf = num(x.bf);
    if (fat == null && bf != null && w) fat = (w * bf) / 100;
    if (bf == null && fat != null && w) bf = (fat / w) * 100;
    const bmc = num(x.bmc), lean = num(x.lean);
    const ffm = w != null && fat != null ? w - fat : lean != null ? lean + (bmc || 0) : null;
    const lst = lean != null ? lean : ffm != null && bmc != null ? ffm - bmc : null;
    const sg = x.seg || null; let alm = null, sym = null;
    if (sg && LIMBS.every((k) => sg[k] && ok(sg[k].lean))) {
      alm = LIMBS.reduce((a, k) => a + +sg[k].lean, 0);
      const gap = (a, b) => (Math.abs(a - b) / ((a + b) / 2)) * 100;
      sym = { arm: gap(+sg.la.lean, +sg.ra.lean), leg: gap(+sg.ll.lean, +sg.rl.lean) };
    }
    return { w, fat, bf, ffm, lst, bmc, alm, almi: alm != null ? alm / (h * h) : null, ffmi: ffm != null ? ffm / (h * h) : null, fmi: fat != null ? fat / (h * h) : null, sym };
  }
  function syncProfile(st) { const last = scans(st).filter((x) => ok(x.w) && !x.sample).pop(); if (last && st.profile) st.profile.weightKg = rd(+last.w, 1); }

  /* ── charts: one time axis, hover crosshair and tooltip ── */
  function ticks(lo, hi, n = 4) {
    const span = hi - lo || 1, mag = 10 ** Math.floor(Math.log10(span / n)), st = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => span / k <= n + 0.5) || 10 * mag;
    const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, out = [];
    for (let v = a; v <= b + st / 2; v += st) out.push(+v.toFixed(6));
    return out;
  }
  // series: [{ cls, name, line, pts: [{ t, v, mark }] }]; rows: [{ t, html }] for the tooltip
  function lineChart(id, series, rows, opt = {}) {
    if (series.flatMap((s) => s.pts).length < 2) return '';
    return `<div class="bc-chart" data-chart="${id}">${svgChart({ id, series, rows, opt }, 640)}</div>`;
  }
  function svgChart(spec, W) {
    const { id, series, rows, opt } = spec, all = series.flatMap((s) => s.pts);
    const H = opt.h || 230, L = 46, R = Math.min(opt.r || 16, Math.round(W * 0.32)), T = 12, B = 28;
    const t0 = Math.min(...all.map((p) => p.t)), t1 = Math.max(...all.map((p) => p.t));
    let lo = Math.min(...all.map((p) => p.v)), hi = Math.max(...all.map((p) => p.v));
    if (opt.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    const pad = (hi - lo) * 0.08 || 1, tk = ticks(lo - pad, hi + pad); lo = tk[0]; hi = tk[tk.length - 1];
    const X = (t) => L + ((t - t0) / (t1 - t0 || 1)) * (W - L - R), Y = (v) => T + ((hi - v) / (hi - lo || 1)) * (H - T - B);
    const grid = tk.map((v) => `<line class="bc-grid${opt.zero && v === 0 ? ' zero' : ''}" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="bc-ax" x="${L - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${OS.fmt(v, Math.abs(tk[1] - tk[0]) < 1 ? 1 : 0)}${opt.unit || ''}</text>`).join('');
    const nx = W < 420 ? 2 : 3;
    const xt = Array.from({ length: nx + 1 }, (_, i) => i).map((i) => { const t = t0 + ((t1 - t0) * i) / nx; return `<text class="bc-ax" x="${X(t).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === nx ? 'end' : 'middle'}">${fmtDate(dayKey(new Date(t)))}</text>`; }).join('');
    const lines = series.filter((s) => s.line !== false && s.pts.length > 1).map((s) => `<path class="bc-ln bc-${s.cls}" d="${s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ')}"/>`).join('');
    const marks = series.flatMap((s) => s.pts.filter((p) => p.mark).map((p) => { const x = X(p.t), y = Y(p.v); return p.mark === 'dia' ? `<path class="bc-mk bc-${s.cls}" d="M${x.toFixed(1)} ${(y - 6).toFixed(1)} l6 6 l-6 6 l-6 -6 Z"/>` : `<circle class="bc-mk bc-${s.cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`; })).join('');
    const ends = (opt.ends || []).map((e) => `<text class="bc-end" x="${W - R + 8}" y="${(Y(e.v) + 4).toFixed(1)}">${esc(e.text)}</text>`).join('');
    BC.charts[id] = { X, W, spec, rows: rows.slice().sort((a, b) => a.t - b.t) };
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label || '')}">${grid}${xt}${lines}${marks}${ends}
      <line class="bc-cross" x1="0" x2="0" y1="${T}" y2="${H - B}" style="display:none"/><rect class="bc-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg><div class="bc-tip" hidden></div>`;
  }
  function bindCharts(root) {
    root.querySelectorAll('.bc-chart').forEach((el) => {
      let C = BC.charts[el.dataset.chart]; if (!C) return;
      const w = Math.round(el.clientWidth); if (w && Math.abs(w - C.W) > 8) { el.innerHTML = svgChart(C.spec, clamp(w, 280, 1100)); C = BC.charts[el.dataset.chart]; }
      if (!C.rows.length) return;
      const svg = el.querySelector('svg'), tip = el.querySelector('.bc-tip'), cross = el.querySelector('.bc-cross');
      const move = (e) => {
        const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * C.W;
        let best = C.rows[0], bd = Infinity; C.rows.forEach((row) => { const d = Math.abs(C.X(row.t) - x); if (d < bd) { bd = d; best = row; } });
        const px = C.X(best.t); cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.style.display = '';
        tip.innerHTML = best.html; tip.hidden = false; tip.style.left = `${clamp((px / C.W) * r.width, 80, Math.max(80, r.width - 80))}px`;
      };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
      svg.addEventListener('pointerleave', () => { tip.hidden = true; cross.style.display = 'none'; });
    });
  }
  const tipHtml = (x, D) => `<b>${esc(fmtDate(x.d))}</b> · ${esc(x.kind === 'dexa' ? 'DEXA' : 'Scale')}${x.dev ? ` · ${esc(x.dev)}` : ''}<br>Weight ${f(D.w, 1, ' kg')} · body fat ${f(D.bf, 1, '%')}<br>Fat ${f(D.fat, 1, ' kg')} · fat-free ${f(D.ffm, 1, ' kg')}`;

  /* ── pictures: composition bar, regional map, bone scale ── */
  function compBar(D) {
    const parts = D.bmc != null && D.lst != null ? [['fat', 'Fat', D.fat], ['lean', 'Lean tissue', D.lst], ['bone', 'Bone mineral', D.bmc]] : [['fat', 'Fat', D.fat], ['lean', 'Fat-free mass', D.ffm]];
    if (parts.some((p) => !ok(p[2]) || p[2] < 0)) return '';
    const tot = parts.reduce((a, p) => a + p[2], 0), W = 600, gap = 2; let x = 0;
    const segs = parts.map(([k, , v]) => { const w = Math.max(2, (v / tot) * (W - gap * (parts.length - 1))); const r = `<rect class="bc-seg bc-${k}" x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="24" rx="4"/>`; x += w + gap; return r; }).join('');
    return `<svg class="bc-bar" viewBox="0 0 ${W} 24" preserveAspectRatio="none" role="img" aria-label="${esc(parts.map(([, n, v]) => `${n} ${f(v)} kg`).join(', '))}">${segs}</svg>
      <ul class="bc-leg">${parts.map(([k, n, v]) => `<li><i class="bc-sw bc-${k}"></i>${n} <b>${f(v, 1, ' kg')}</b> <span>${Math.round((v / tot) * 100)}%</span></li>`).join('')}</ul>`;
  }
  function bodyMap(x) {
    const sg = x.seg || {}, pct = (k) => (sg[k] && ok(sg[k].fat) && ok(sg[k].lean) ? (+sg[k].fat / (+sg[k].fat + +sg[k].lean + 0.0001)) * 100 : null);
    const fill = (k) => { const p = pct(k); return p == null ? 'var(--card-2)' : `color-mix(in srgb, var(--bc-c2) ${Math.round(clamp((p - 5) / 40, 0.08, 0.92) * 100)}%, var(--card))`; };
    const shape = { ra: 'M96 64 q-4 0 -6 6 l-10 98 q0 8 8 8 h6 q6 0 7 -6 l8 -96 q0 -10 -7 -10 Z', la: 'M204 64 q4 0 6 6 l10 98 q0 8 -8 8 h-6 q-6 0 -7 -6 l-8 -96 q0 -10 7 -10 Z', tr: 'M118 56 h64 q10 0 10 12 v94 q0 12 -12 12 h-60 q-12 0 -12 -12 v-94 q0 -12 10 -12 Z', rl: 'M120 178 h28 l-2 112 q0 6 -7 6 h-12 q-7 0 -7 -7 Z', ll: 'M152 178 h28 l0 111 q0 7 -7 7 h-12 q-7 0 -7 -6 Z' };
    const lab = { ra: [76, 104, 'end'], la: [224, 104, 'start'], tr: [150, 108, 'middle'], rl: [112, 236, 'end'], ll: [188, 236, 'start'] };
    const txt = (k) => { const [lx, ly, a] = lab[k], v = sg[k]; if (!v || !ok(v.lean)) return ''; return `<text class="bc-mtx" x="${lx}" y="${ly}" text-anchor="${a}"><tspan x="${lx}">${f(+v.lean, 1)} kg lean</tspan><tspan x="${lx}" dy="15">${pct(k) == null ? '' : `${f(pct(k), 0)}% fat`}</tspan></text>`; };
    return `<svg class="bc-map" viewBox="0 0 300 304" role="img" aria-label="Regional lean mass and fat percentage">
      <text class="bc-ax" x="96" y="20" text-anchor="middle">R</text><text class="bc-ax" x="204" y="20" text-anchor="middle">L</text>
      <circle class="bc-head" cx="150" cy="30" r="19"/>${Object.keys(shape).map((k) => `<path class="bc-reg" d="${shape[k]}" style="fill:${fill(k)}"><title>${REG.find((r) => r[0] === k)[1]}</title></path>`).join('')}
      ${Object.keys(lab).map(txt).join('')}</svg>`;
  }
  function boneScale(t, z) {
    if (!ok(t) && !ok(z)) return '';
    const W = 560, X = (v) => 20 + ((clamp(v, -4, 3) + 4) / 7) * (W - 40);
    const band = (a, b, cls, label) => `<rect class="bc-bb ${cls}" x="${X(a).toFixed(1)}" y="18" width="${(X(b) - X(a)).toFixed(1)}" height="16"/><text class="bc-ax" x="${((X(a) + X(b)) / 2).toFixed(1)}" y="50" text-anchor="middle">${label}</text>`;
    const mk = (v, label, hollow) => (ok(v) ? `<path class="bc-bm${hollow ? ' hollow' : ''}" d="M${X(v).toFixed(1)} 34 l-7 -12 h14 Z"/><text class="bc-mtx" x="${X(v).toFixed(1)}" y="12" text-anchor="middle">${label} ${OS.fmt(v, 1)}</text>` : '');
    return `<svg class="bc-bonesc" viewBox="0 0 ${W} 60" role="img" aria-label="T-score ${ok(t) ? t : 'not given'}, Z-score ${ok(z) ? z : 'not given'}">${band(-4, -2.5, 'b1', '−2.5 or lower')}${band(-2.5, -1, 'b2', '−2.5 to −1')}${band(-1, 3, 'b3', '−1 or higher')}${mk(t, 'T', false)}${mk(z, 'Z', true)}</svg>`;
  }

  /* ── pages ── */
  const tile = (label, value, unit, sub) => `<div><span>${label}</span><b>${value}</b><em>${unit}</em>${sub ? `<i>${sub}</i>` : ''}</div>`;
  function empty() {
    const ways = [['scale', 'Smart scale', 'Bluetooth scales connect directly. The Hume Pod and other app-based scales come in through their Apple Health sync, a CSV file or quick entry.'], ['dexa', 'DEXA report', 'Read the PDF from your scan provider, paste its text, or type the numbers in.'], ['example', 'See an example', 'Load sample scans to explore the page. Remove them with one tap.']];
    return `<section class="card"><div class="card-h"><h2>Add your first scan</h2><span class="muted small">Read on this device</span></div>
      <div class="bc-ways">${ways.map(([k, t, d]) => `<button class="st-src" data-act="${k === 'example' ? 'bc-example' : 'bc-tab'}" data-t="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div></section>`;
  }
  function overview(s) {
    const all = scans(s), h = hOf(s), sex = sexOf(s);
    if (!all.length) return empty();
    const dexa = scans(s, 'dexa'), bia = scans(s, 'bia'), last = all[all.length - 1], Lx = derive(last, h);
    const lastD = dexa[dexa.length - 1], D = lastD ? derive(lastD, h) : null;
    const segScan = [...dexa].reverse().find((x) => x.seg) || [...bia].reverse().find((x) => x.seg);
    const prev = (x) => { const same = scans(s, x.kind), i = same.indexOf(x); return i > 0 ? same[i - 1] : null; };
    const pv = prev(last), P = pv ? derive(pv, h) : null, src = (x) => `${x.kind === 'dexa' ? 'DEXA' : 'Scale'} · ${fmtDate(x.d)}`;
    const dl = (a, b, u, d = 1) => (P && ok(a) && ok(b) ? `${sgn(a - b, d, u)} since ${fmtDate(pv.d)}` : src(last));
    const tiles = [tile('Weight', f(Lx.w), 'kg', dl(Lx.w, P && P.w, ' kg')), tile('Body fat', f(Lx.bf), '%', dl(Lx.bf, P && P.bf, ' pts')), tile('Fat mass', f(Lx.fat), 'kg', dl(Lx.fat, P && P.fat, ' kg')), tile('Fat-free mass', f(Lx.ffm), 'kg', dl(Lx.ffm, P && P.ffm, ' kg'))];
    if (lastD && ok(lastD.vat)) tiles.push(tile('Visceral fat', f(+lastD.vat * 1000, 0), 'g (DEXA)', `DEXA · ${fmtDate(lastD.d)}`));
    else if (ok(last.vatR)) tiles.push(tile('Visceral fat', f(last.vatR, 0), 'scale rating', src(last)));
    const AL = segScan ? derive(segScan, h) : null;
    if (AL && ok(AL.almi)) tiles.push(tile('ALMI', f(AL.almi, 2), 'kg/m²', `${segScan.kind === 'dexa' ? 'DEXA' : 'Scale estimate'} · ${fmtDate(segScan.d)}`));
    if (lastD && ok(lastD.t)) tiles.push(tile('Bone (T-score)', f(+lastD.t, 1), lastD.bmd ? `${f(+lastD.bmd, 3)} g/cm²` : '', `DEXA · ${fmtDate(lastD.d)}`));
    else if (ok(last.bmc)) tiles.push(tile('Bone mass', f(+last.bmc), 'kg', src(last)));
    // trend
    if (!BC.src || !scans(s, BC.src).length) BC.src = bia.length >= 2 ? 'bia' : 'dexa';
    const rows = scans(s, BC.src).map((x) => ({ x, D: derive(x, h) })).filter((r) => ok(r.D.fat) && ok(r.D.ffm));
    let trend = '<p class="small muted">Two or more scans from one source draw a trend.</p>', said = '';
    if (rows.length >= 2) {
      const a = rows[0].D, b = rows[rows.length - 1].D, dF = b.fat - a.fat, dL = b.ffm - a.ffm, mk = rows.length <= 30 ? (BC.src === 'dexa' ? 'dia' : 'dot') : null;
      const ser = [{ cls: 'fat', name: 'Fat mass', pts: rows.map((r) => ({ t: day(r.x.d), v: r.D.fat - a.fat, mark: mk })) }, { cls: 'lean', name: 'Fat-free mass', pts: rows.map((r) => ({ t: day(r.x.d), v: r.D.ffm - a.ffm, mark: mk })) }];
      trend = `<ul class="bc-key"><li><i class="bc-sw bc-fat"></i>Fat mass</li><li><i class="bc-sw bc-lean"></i>Fat-free mass</li></ul>
        ${lineChart('ov', ser, rows.map((r) => ({ t: day(r.x.d), html: tipHtml(r.x, r.D) })), { zero: true, unit: '', r: 118, label: `Change in fat mass and fat-free mass since ${fmtDate(rows[0].x.d)}`, ends: [{ v: dF, text: `Fat ${sgn(dF, 1, ' kg')}` }, { v: dL + (Math.abs(dL - dF) < 0.6 ? (dL >= dF ? 0.5 : -0.5) : 0), text: `Fat-free ${sgn(dL, 1, ' kg')}` }] })}
        <p class="fine">Change in kilograms since ${fmtDate(rows[0].x.d)}. Hover or tap for each scan.</p>`;
      said = dF < -0.5 && dL > -0.5 ? `You lost ${f(-dF)} kg of fat and ${dL > 0.5 ? `gained ${f(dL)} kg of` : 'kept your'} fat-free mass. That is the recomposition pattern.` : dF > 0.5 && dL > 0.5 ? `You gained ${f(dF)} kg of fat and ${f(dL)} kg of fat-free mass.` : dF < -0.5 && dL < -0.5 ? `You lost ${f(-dF)} kg of fat and ${f(-dL)} kg of fat-free mass. Strength training and enough protein help keep muscle while losing weight.` : dF > 0.5 ? `Fat mass is up ${f(dF)} kg while fat-free mass held within half a kilogram.` : 'Fat and fat-free mass are within about half a kilogram of where they started.';
    }
    const ref = [];
    if (AL && ok(AL.almi)) ref.push(`<li><b>ALMI ${f(AL.almi, 2)} kg/m².</b> Lean mass in your arms and legs for your height. The European sarcopenia group (EWGSOP2) uses below ${sex === 'F' ? '5.5' : '7.0'} as one sign of low muscle mass${AL.almi < (sex === 'F' ? 5.5 : 7.0) ? '. Yours is below it: worth raising with your clinician, and strength training with enough protein is the main lever.' : '.'}</li>`);
    const FF = D || Lx;
    if (ok(FF.ffmi)) ref.push(`<li><b>FFMI ${f(FF.ffmi, 1)} kg/m².</b> Fat-free mass for your height. ${sex === 'F' ? 'Typical for women is about 14 to 17; trained women often reach 18 to 20.' : 'Typical for men is about 18 to 20; trained men often reach 21 to 23, and about 25 is the upper end reported without drugs.'}</li>`);
    if (ok(FF.fmi)) ref.push(`<li><b>FMI ${f(FF.fmi, 1)} kg/m².</b> Fat mass for your height. A large DEXA reference study (Kelly 2009) put the usual range at ${sex === 'F' ? '5 to 9 for women' : '3 to 6 for men'}.</li>`);
    const sym = segScan && AL && AL.sym ? `<p class="small">Left and right: arms ${f(AL.sym.arm, 0)}% apart, legs ${f(AL.sym.leg, 0)}% apart in lean mass. A gap over about 10% is worth a look with your coach or physio.</p>` : '';
    return `<section class="card"><div class="card-h"><h2>Latest</h2><span class="muted small">${esc(last.kind === 'dexa' ? 'DEXA' : 'Smart scale')} · ${esc(fmtDate(last.d))}${last.sample ? ' · sample' : ''}</span></div>
        <div class="lb-tiles bc-tiles">${tiles.join('')}</div>
        ${compBar(D || Lx)}<p class="fine">${D ? `Composition from your DEXA scan on ${fmtDate(lastD.d)}.` : 'Composition from your latest scale reading.'}</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Change over time</h2><div class="seg" role="group" aria-label="Source">${[['bia', 'Scale'], ['dexa', 'DEXA']].map(([k, l]) => `<button class="${BC.src === k ? 'on' : ''}" data-act="bc-src" data-k="${k}" ${scans(s, k).length ? '' : 'disabled'}>${l}</button>`).join('')}</div></div>
          ${trend}${said ? `<p class="small">${esc(said)}</p>` : ''}${BC.src === 'bia' ? '<p class="fine">Scale readings move with hydration. Compare readings taken the same way, and see Scale vs DEXA for your offset.</p>' : '<p class="fine">Changes under about 0.5 to 1 kg between DEXA scans can be measurement noise.</p>'}</section>
        <section class="card"><div class="card-h"><h2>Regions</h2><span class="muted small">${segScan ? `${segScan.kind === 'dexa' ? 'DEXA' : 'Scale'} · ${fmtDate(segScan.d)}` : 'Needs a segmental scan'}</span></div>
          ${segScan ? `${bodyMap(segScan)}<p class="fine">Stronger orange means a higher fat share in that region. R and L are your right and left, as if you face the screen.</p>${sym}` : '<p class="small">DEXA reports and 8-sensor scales (with hand grips, like the Hume Pod) measure arms, legs and trunk separately. Add one to see your regions and left/right balance.</p>'}</section></div>
      ${ref.length ? `<section class="card"><div class="card-h"><h2>For your height</h2></div><ul class="bc-ref small">${ref.join('')}</ul><p class="fine">Reference points, not a diagnosis. Your clinician interprets body composition alongside strength, labs and history.</p></section>` : ''}
      ${all.some((x) => x.sample) ? `<p class="small muted">Sample scans are shown. <button class="btn ghost sm" data-act="bc-unsample">Remove sample scans</button></p>` : ''}`;
  }

  /* ── smart scale ── */
  function scaleTab(s) {
    const rows = scans(s, 'bia').slice().reverse(), V = BC.view;
    const ways = [['ble', 'Bluetooth scale', 'Standard Weight Scale and Body Composition services', 'Bluetooth'], ['apple', 'Hume Pod and app-based scales', "Through the scale app's Apple Health sync", 'export.zip'], ['csv', 'CSV export', 'Any scale app or spreadsheet', 'CSV'], ['manual', 'Quick entry', "Type in today's reading", 'By hand']];
    return `<section class="card"><div class="card-h"><h2>Connect a scale</h2><span class="muted small">Everything is read on this device</span></div>
        <div class="st-srcs">${ways.map(([k, t, d, i]) => `<button class="st-src ${V === k ? 'on' : ''}" data-act="bc-view" data-k="${k}" aria-pressed="${V === k}"><b>${t}</b><span>${d}</span><em>${i}</em></button>`).join('')}</div>
        <div class="bc-panel">${V === 'ble' ? blePanel() : V === 'csv' ? csvPanel() : V === 'manual' ? manualPanel() : applePanel()}</div></section>
      <section class="card"><div class="card-h"><h2>Scale readings</h2><span class="muted small">${rows.length} saved</span></div>
        ${rows.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Smart scale readings</caption><thead><tr><th scope="col">Date</th><th scope="col">Device</th><th scope="col">Weight</th><th scope="col">Body fat</th><th scope="col">Muscle</th><th scope="col">Water</th><th scope="col">Visceral</th><th scope="col"><span class="sr">Delete</span></th></tr></thead>
          <tbody>${rows.slice(0, 40).map((x) => `<tr><th scope="row" class="small">${esc(fmtDate(x.d))}</th><td class="small">${esc(x.dev || SRCN[x.src] || '')}</td><td class="num">${f(x.w, 1, ' kg')}</td><td class="num">${f(x.bf, 1, '%')}</td><td class="num">${f(x.smm, 1, ' kg')}</td><td class="num">${f(x.water, 1, '%')}</td><td class="num">${f(x.vatR, 0)}</td><td><button class="lb-del" data-act="bc-del" data-id="${x.id}" aria-label="Delete reading from ${esc(fmtDate(x.d))}">${icon('x', 14)}</button></td></tr>`).join('')}</tbody></table></div>
          ${rows.length > 40 ? `<p class="fine">Showing the latest 40 of ${rows.length}.</p>` : ''}` : '<p class="small muted">No scale readings yet.</p>'}
        <div class="bc-row">${BC.lastBatch ? `<button class="btn ghost sm" data-act="bc-undo">Undo last import (${BC.lastBatch.n})</button>` : ''}${rows.some((x) => x.sample) ? '<button class="btn ghost sm" data-act="bc-unsample">Remove sample scans</button>' : ''}</div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Consistent readings</h2></div><ul class="small bc-ref">
          <li>Weigh at the same time, ideally after waking and using the bathroom, before eating, drinking or training.</li>
          <li>Bare, dry feet on the sensors; hold the hand grips if your scale has them, arms away from your sides.</li>
          <li>Hydration moves body-fat readings by a few points from day to day. Watch the weekly trend, not one reading.</li>
          <li>Use one scale and one user profile, with your height, age and sex set correctly in its app.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Safety</h2></div>
          <p class="small">Body-composition scales pass a tiny electrical current through you. Scale makers advise against using that mode if you have a pacemaker, defibrillator or other implanted electronic device, or if you are pregnant, unless your clinician says it is fine. Most scales have a weight-only mode for this.</p>
          <p class="fine">Scale estimates are wellness readings, not medical measurements.</p></section></div>`;
  }
  function blePanel() {
    const B = BC.ble, r = B ? B.r : {}, can = typeof navigator !== 'undefined' && !!navigator.bluetooth;
    return `${can ? '' : '<p class="banner">Web Bluetooth is not available in this browser. Use Chrome or Edge on Android, Windows, macOS or ChromeOS, or import through Apple Health.</p>'}
      <ol class="small st-how"><li>Wake the scale by tapping it or stepping on briefly.</li><li>Press Connect and choose the scale in the list.</li><li>Step on barefoot and hold still until the reading arrives here.</li></ol>
      ${B ? `<p class="small"><b>${esc(B.name)}</b> · ${esc(B.status)}</p>
        <div class="st-read">${[['Weight', r.w, 'kg', 2], ['Body fat', r.bf, '%', 1], ['Muscle', r.smm, 'kg', 1], ['Water', r.waterKg, 'kg', 1], ['Fat-free', r.ffm, 'kg', 1], ['BMR', r.bmr, 'kcal', 0]].map(([l, v, u, d]) => `<div><span>${l}</span><b class="num">${f(v, d)}</b><em>${u}</em></div>`).join('')}</div>
        <div class="st-go">${ok(r.w) ? '<button class="btn" data-act="bc-ble-save">Save reading</button>' : ''}${B.off ? '<button class="btn ghost" data-act="bc-ble">Reconnect</button>' : '<button class="btn ghost" data-act="bc-ble-off">Disconnect</button>'}</div>`
        : `<div class="st-go"><button class="btn" data-act="bc-ble" ${can ? '' : 'disabled'}>${icon('link', 16)} Connect a Bluetooth scale</button></div>`}
      <p class="fine">Works with scales that use the standard Bluetooth Weight Scale or Body Composition service. Many scales pair only with their maker's app (the Hume Pod pairs with the Hume app); if yours doesn't appear in the list, use its Apple Health sync instead.</p>`;
  }
  function applePanel() {
    const P = BC.pending;
    const list = P ? Object.entries(P.by).sort((a, b) => b[1].length - a[1].length) : [];
    return `<ol class="small st-how"><li>In your scale's app (the Hume app for a Hume Pod), connect Apple Health and allow weight, body fat and lean body mass.</li>
        <li>On your iPhone, open Health, tap your picture, then <b>Export All Health Data</b>. Save export.zip to Files.</li>
        <li>Choose export.zip here. Myo reads only weight, body fat and lean body mass, on this device. Nothing is uploaded.</li></ol>
      <label class="btn bc-file">${icon('upload', 16)} Choose export.zip<input class="sr" type="file" accept=".zip,.xml,application/zip,text/xml" data-change="bc-apple"></label>
      ${BC.busy ? `<p class="small" id="bc-busy" role="status">${esc(BC.busy)}</p>` : ''}${BC.snote ? `<p class="small" role="status">${esc(BC.snote)}</p>` : ''}
      ${P ? `<div class="bc-pend"><h3>Found in your export</h3><ul>${list.map(([name, rows]) => { const ds = rows.map((r) => r.d).sort(); const fl = ['w', 'bf', 'lean'].filter((k) => rows.some((r) => ok(r[k]))).map((k) => ({ w: 'weight', bf: 'body fat', lean: 'lean mass' })[k]).join(', '); return `<li><label class="ped-use tested"><input type="checkbox" data-change="bc-pick" data-k="${esc(name)}" ${P.pick[name] ? 'checked' : ''}> <b>${esc(name)}</b> <span class="small muted">${rows.length} day${rows.length > 1 ? 's' : ''} ·${esc(fmtDate(ds[0]))} to ${esc(fmtDate(ds[ds.length - 1]))} · ${fl}</span></label></li>`; }).join('')}</ul>
        <div class="st-go"><button class="btn" data-act="bc-apple-go">Import</button><button class="btn ghost" data-act="bc-pend-x">Cancel</button></div>
        <p class="fine">Sources that recorded body fat are ticked: those are body-composition scales. One reading per day per source is kept (the last of the day).</p></div>` : ''}
      <p class="fine">Android: Health Connect keeps data on the phone and has no file export yet. Use your scale app's CSV export if it has one, or quick entry.</p>`;
  }
  function csvPanel() {
    return `<p class="small">Export a CSV from your scale's app or a spreadsheet. Myo recognises columns named like <i>Date, Weight, Body fat %, Muscle mass, Body water, Bone mass, Visceral fat, BMR, Metabolic age</i>. Pounds are converted when the header says lb.</p>
      <label class="btn bc-file">${icon('upload', 16)} Choose a CSV file<input class="sr" type="file" accept=".csv,text/csv,.txt" data-change="bc-csv"></label>
      ${BC.snote ? `<p class="small" role="status">${esc(BC.snote)}</p>` : ''}`;
  }
  function manualPanel() {
    const u = BC.su, inp = (n, l, unit, step = '0.1', mn = 0, mx = 999) => `<label>${l} <span class="muted">(${unit})</span><input name="${n}" type="number" inputmode="decimal" step="${step}" min="${mn}" max="${mx}"></label>`;
    return `<form class="lb-grid bc-form" data-submit="bc-man">
        <label>Date<input name="d" type="date" value="${dayKey()}" max="${dayKey()}" required></label>
        <label>Device<input name="dev" list="bc-devs" maxlength="40" placeholder="e.g. Hume Pod 2.0"><datalist id="bc-devs"><option>Hume Pod 2.0</option><option>Hume Pod</option><option>Clinic bioimpedance</option><option>Other smart scale</option></datalist></label>
        <label>Units<select name="u" data-change="bc-su"><option value="kg" ${u === 'kg' ? 'selected' : ''}>kg</option><option value="lb" ${u === 'lb' ? 'selected' : ''}>lb</option></select></label>
        ${inp('w', 'Weight', u, '0.1', 20, 700)}${inp('bf', 'Body fat', '%', '0.1', 2, 75)}${inp('smm', 'Muscle mass', u)}${inp('water', 'Body water', '%', '0.1', 20, 80)}${inp('bmc', 'Bone mass', u)}${inp('vatR', 'Visceral fat', 'rating', '1', 1, 60)}${inp('bmr', 'BMR', 'kcal', '1', 500, 5000)}${inp('mage', 'Metabolic age', 'years', '1', 10, 110)}
        <details class="lb-wide"><summary class="small">Segmental results (arms, legs, trunk)</summary><div class="lb-grid">${REG.map(([k, n]) => `${inp(`${k}_lean`, `${n} lean`, u)}${inp(`${k}_fat`, `${n} fat`, u)}`).join('')}</div></details>
        <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Save reading</button></div></form>`;
  }

  /* ── DEXA ── */
  const blankDraft = () => ({ d: dayKey(), dev: '', w: null, bf: null, fat: null, lean: null, bmc: null, vat: null, vatv: null, ag: null, bmd: null, t: null, z: null, seg: Object.fromEntries(REG.map(([k]) => [k, { lean: null, fat: null }])), found: [], from: 'hand' });
  const getPath = (o, k) => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o);
  function review() {
    const D = BC.draft, u = BC.du, cv = (v) => (ok(v) ? rd(u === 'lb' ? v / LB : v, 2) : '');
    const inp = (k, label, unit, mass, bare, step = 'any') => { const v = getPath(D, k); return `<label class="${D.found.includes(k) ? 'found' : ''}"><span>${label}${!bare && (unit || mass) ? ` <span class="muted">(${mass ? u : unit})</span>` : ''}</span><input type="number" inputmode="decimal" step="${step}" value="${mass ? cv(v) : ok(v) ? v : ''}" data-change="bc-df" data-k="${k}" data-mass="${mass ? 1 : ''}"></label>`; };
    return `<section class="card bc-review"><div class="card-h"><h2>Check the numbers</h2><div class="seg" role="group" aria-label="Mass units">${['kg', 'lb'].map((k) => `<button class="${u === k ? 'on' : ''}" data-act="bc-du" data-k="${k}">${k}</button>`).join('')}</div></div>
      <p class="small">${D.from === 'hand' ? 'Type the values from your report. Leave blanks for anything it does not show.' : 'Highlighted fields were read from your report. Check each one against the report before saving.'}</p>
      <div class="lb-grid"><label class="${D.found.includes('d') ? 'found' : ''}">Scan date<input type="date" value="${esc(D.d)}" max="${dayKey()}" data-change="bc-df" data-k="d"></label>
        <label class="${D.found.includes('dev') ? 'found' : ''}">Provider or machine<input type="text" maxlength="60" value="${esc(D.dev)}" data-change="bc-df" data-k="dev"></label></div>
      <h3 class="bc-h3">Whole body</h3><div class="lb-grid">${inp('w', 'Total mass', '', true)}${inp('bf', 'Body fat', '%')}${inp('fat', 'Fat mass', '', true)}${inp('lean', 'Lean tissue', '', true)}${inp('bmc', 'Bone mineral content', '', true)}</div>
      <h3 class="bc-h3">Visceral fat and distribution</h3><div class="lb-grid">${inp('vat', 'Visceral fat mass', '', true)}${inp('vatv', 'Visceral fat volume', 'cm³')}${inp('ag', 'Android/gynoid ratio', '')}</div>
      <h3 class="bc-h3">Regions</h3><div class="tbl-wrap"><table class="tbl compact bc-rt"><thead><tr><th scope="col">Region</th><th scope="col">Lean (${u})</th><th scope="col">Fat (${u})</th></tr></thead><tbody>
        ${REG.map(([k, n]) => `<tr><th scope="row">${n}</th><td>${inp(`seg.${k}.lean`, `<span class="sr">${n} lean</span>`, '', true, true)}</td><td>${inp(`seg.${k}.fat`, `<span class="sr">${n} fat</span>`, '', true, true)}</td></tr>`).join('')}</tbody></table></div>
      <h3 class="bc-h3">Bone density</h3><div class="lb-grid">${inp('bmd', 'Total BMD', 'g/cm²')}${inp('t', 'T-score', '')}${inp('z', 'Z-score', '')}</div>
      <div class="st-go"><button class="btn" data-act="bc-dsave">${icon('check', 16)} Save DEXA scan</button><button class="btn ghost" data-act="bc-dx">Cancel</button></div></section>`;
  }
  function addCard() {
    return `<section class="card"><div class="card-h"><h2>Add a DEXA report</h2><span class="muted small">Read on this device</span></div>
      <div class="bc-ways">
        <label class="st-src bc-file"><b>Read a PDF report</b><span>Text-based PDF reports from body-composition and hospital DXA scanners</span><input class="sr" type="file" accept=".pdf,application/pdf" data-change="bc-pdf"></label>
        <button class="st-src" data-act="bc-paste"><b>Paste report text</b><span>Open the report, select all, copy, then paste here</span></button>
        <button class="st-src" data-act="bc-hand"><b>Enter by hand</b><span>Type the numbers from a paper or image report</span></button></div>
      ${BC.paste ? `<form data-submit="bc-text" class="bc-paste"><label for="bc-text" class="sr">Report text</label><textarea id="bc-text" name="t" rows="7" placeholder="Paste the whole report here"></textarea><button class="btn sm">Read the text</button></form>` : ''}
      ${BC.busy ? `<p class="small" id="bc-busy" role="status">${esc(BC.busy)}</p>` : ''}${BC.note ? `<p class="small" role="status">${esc(BC.note)}</p>` : ''}
      <p class="fine">DEXA images (DICOM) open in <a href="#imaging">Imaging</a>. Scanned or locked PDFs have no readable text: paste or type the values instead.</p></section>`;
  }
  function dexaResult(x, rows, s) {
    const h = hOf(s), D = derive(x, h), i = rows.indexOf(x), pv = i > 0 ? rows[i - 1] : null, P = pv ? derive(pv, h) : null;
    const tl = [tile('Body fat', f(D.bf), '%', P ? `${sgn(D.bf - P.bf, 1, ' pts')} since ${fmtDate(pv.d)}` : ''), tile('Fat mass', f(D.fat), 'kg', P ? sgn(D.fat - P.fat, 1, ' kg') : ''), tile('Lean tissue', f(D.lst), 'kg', P && ok(P.lst) ? sgn(D.lst - P.lst, 1, ' kg') : ''), tile('Bone mineral', f(D.bmc, 2), 'kg', '')];
    if (ok(x.vat)) tl.push(tile('Visceral fat', f(+x.vat * 1000, 0), 'g', P && pv && ok(pv.vat) ? sgn((+x.vat - +pv.vat) * 1000, 0, ' g') : ok(x.vatv) ? `${f(+x.vatv, 0)} cm³` : ''));
    if (ok(x.ag)) tl.push(tile('Android/gynoid', f(+x.ag, 2), 'ratio', ''));
    if (ok(D.almi)) tl.push(tile('ALMI', f(D.almi, 2), 'kg/m²', ''));
    if (ok(D.ffmi)) tl.push(tile('FFMI', f(D.ffmi, 1), 'kg/m²', ''));
    const sg = x.seg || {}, hasSeg = REG.some(([k]) => sg[k] && ok(sg[k].lean));
    const age = +(s.profile && s.profile.age) || 35, useZ = age < 50;
    return `<section class="card"><div class="card-h"><h2>DEXA · ${esc(fmtDate(x.d))}</h2><span class="muted small">${esc(x.dev || '')}${x.sample ? ' · sample' : ''}</span></div>
        <div class="lb-tiles bc-tiles">${tl.join('')}</div>${compBar(D)}</section>
      <div class="grid g-2">
        ${hasSeg ? `<section class="card"><div class="card-h"><h2>Regions</h2></div>${bodyMap(x)}
          <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Regional results</caption><thead><tr><th scope="col">Region</th><th scope="col">Lean</th><th scope="col">Fat</th><th scope="col">Fat %</th></tr></thead><tbody>
          ${REG.map(([k, n]) => { const v = sg[k] || {}; return `<tr><th scope="row">${n}</th><td class="num">${f(v.lean, 2, ' kg')}</td><td class="num">${f(v.fat, 2, ' kg')}</td><td class="num">${ok(v.lean) && ok(v.fat) ? f((+v.fat / (+v.fat + +v.lean)) * 100, 1, '%') : '—'}</td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
        ${ok(x.t) || ok(x.z) || ok(x.bmd) ? `<section class="card"><div class="card-h"><h2>Bone density</h2>${ok(x.bmd) ? `<span class="muted small">${f(+x.bmd, 3)} g/cm²</span>` : ''}</div>${boneScale(x.t, x.z)}
          <p class="small">The T-score compares your bone density with a healthy young adult; the Z-score compares it with people your age. The World Health Organization's bands (shown) use the T-score and apply to women after menopause and men over 50.${useZ ? ' Under 50, clinicians look at the Z-score instead.' : ''}</p>
          <p class="fine">Bone density is interpreted by your clinician, who also weighs fracture history, medicines and other risks.</p></section>` : ''}</div>`;
  }
  function dexaTab(s) {
    const rows = scans(s, 'dexa'), last = rows[rows.length - 1];
    return `${BC.draft ? review() : addCard()}${last ? dexaResult(last, rows, s) : ''}
      ${rows.length ? `<section class="card"><div class="card-h"><h2>DEXA history</h2><span class="muted small">${rows.length} scan${rows.length > 1 ? 's' : ''}</span></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">DEXA scans</caption><thead><tr><th scope="col">Date</th><th scope="col">Provider</th><th scope="col">Weight</th><th scope="col">Body fat</th><th scope="col">Fat</th><th scope="col">Lean</th><th scope="col">Visceral</th><th scope="col">T-score</th><th scope="col"><span class="sr">Delete</span></th></tr></thead>
        <tbody>${rows.slice().reverse().map((x) => { const D = derive(x, hOf(s)); return `<tr><th scope="row" class="small">${esc(fmtDate(x.d))}</th><td class="small">${esc(x.dev || '')}</td><td class="num">${f(D.w, 1, ' kg')}</td><td class="num">${f(D.bf, 1, '%')}</td><td class="num">${f(D.fat, 1, ' kg')}</td><td class="num">${f(D.lst, 1, ' kg')}</td><td class="num">${ok(x.vat) ? f(+x.vat * 1000, 0, ' g') : '—'}</td><td class="num">${f(x.t, 1)}</td><td><button class="lb-del" data-act="bc-del" data-id="${x.id}" aria-label="Delete DEXA scan from ${esc(fmtDate(x.d))}">${icon('x', 14)}</button></td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Before a DEXA scan</h2></div><ul class="small bc-ref">
          <li>Use the same provider and machine each time. Different makers' scanners read differently.</li>
          <li>Book the same time of day, a few hours after eating, normally hydrated, and before training.</li>
          <li>Skip calcium supplements for 24 hours, and wear clothes with no metal.</li>
          <li>Tell the technician if you might be pregnant, or had a barium or contrast scan in the last two weeks.</li>
          <li>Step on your smart scale the same morning, so Myo can pair the two (see Scale vs DEXA).</li></ul></section>
        <section class="card"><div class="card-h"><h2>About DEXA</h2></div>
          <p class="small">DEXA (dual-energy X-ray absorptiometry) passes two low X-ray energies through you and separates fat, lean tissue and bone in each region. A whole-body scan gives a few microsieverts of radiation, less than a day of natural background.</p>
          <p class="small">For body composition, many people rescan every 3 to 6 months. Changes smaller than about 0.5 to 1 kg of fat or lean mass can be measurement noise.</p></section></div>`;
  }

  /* ── scale vs DEXA ── */
  function pairs(s) {
    const B = scans(s, 'bia').filter((x) => ok(x.bf)), out = [];
    scans(s, 'dexa').filter((x) => ok(derive(x, hOf(s)).bf)).forEach((d) => {
      const t = day(d.d); let best = null, bd = Infinity;
      B.forEach((b) => { const dt = Math.abs(day(b.d) - t); if (dt < bd) { bd = dt; best = b; } });
      if (best && bd <= 3 * 864e5) out.push({ d, b: best, diff: derive(d, hOf(s)).bf - +best.bf, days: Math.round(bd / 864e5) });
    });
    return out;
  }
  function compareTab(s) {
    const P = pairs(s), bia = scans(s, 'bia').filter((x) => ok(x.bf)), dexa = scans(s, 'dexa').filter((x) => ok(derive(x, hOf(s)).bf));
    if (!P.length) return `<section class="card"><div class="card-h"><h2>Scale vs DEXA</h2></div>
      <p class="small">Myo pairs each DEXA scan with a scale reading taken within 3 days of it. ${dexa.length ? `You have ${dexa.length} DEXA scan${dexa.length > 1 ? 's' : ''} and ${bia.length} scale reading${bia.length === 1 ? '' : 's'}, but none fall within 3 days of each other.` : 'Add a DEXA scan and step on your scale the same morning.'}</p>
      <p class="small">Why it helps: a home scale estimates body fat from electrical resistance, which shifts with hydration and the maker's formula. DEXA measures tissue directly. Your own pairs show how far your scale sits from DEXA, so the daily scale trend can be read at DEXA's level.</p></section>`;
    const mean = P.reduce((a, p) => a + p.diff, 0) / P.length;
    const sd = P.length > 2 ? Math.sqrt(P.reduce((a, p) => a + (p.diff - mean) ** 2, 0) / (P.length - 1)) : null;
    const ser = [{ cls: 'lean', name: 'Scale', pts: bia.map((x) => ({ t: day(x.d), v: +x.bf })) }, { cls: 'fat', name: 'Scale, anchored to DEXA', pts: bia.map((x) => ({ t: day(x.d), v: +x.bf + mean })) }, { cls: 'fat', name: 'DEXA', line: false, pts: dexa.map((x) => ({ t: day(x.d), v: derive(x, hOf(s)).bf, mark: 'dia' })) }];
    const rowsT = [...bia.map((x) => ({ t: day(x.d), html: `<b>${esc(fmtDate(x.d))}</b> · scale<br>Body fat ${f(x.bf, 1, '%')} · anchored ${f(+x.bf + mean, 1, '%')}` })), ...dexa.map((x) => ({ t: day(x.d), html: `<b>${esc(fmtDate(x.d))}</b> · DEXA<br>Body fat ${f(derive(x, hOf(s)).bf, 1, '%')}` }))];
    return `<section class="card"><div class="card-h"><h2>Your scale against DEXA</h2><span class="muted small">${P.length} pair${P.length > 1 ? 's' : ''}</span></div>
        <div class="lb-tiles bc-tiles">${tile('Average offset', sgn(mean, 1), 'body-fat points', mean > 0 ? 'DEXA reads higher than your scale' : 'DEXA reads lower than your scale')}${sd != null ? tile('Spread', `±${f(1.96 * sd, 1)}`, 'points (95% of pairs)', 'How much the offset varies') : tile('Spread', '—', '', 'Needs 3 or more pairs')}</div>
        <ul class="bc-key"><li><i class="bc-sw bc-lean"></i>Scale</li><li><i class="bc-sw bc-fat"></i>Scale, anchored to DEXA</li><li><i class="bc-dia"></i>DEXA scan</li></ul>
        ${lineChart('cmp', ser, rowsT, { unit: '%', label: 'Body fat percentage: scale readings, the same readings shifted by your DEXA offset, and DEXA scans' })}
        <p class="fine">The anchored line adds your average offset to every scale reading. The shape of the trend stays your scale's; the level comes from DEXA.</p></section>
      <section class="card"><div class="card-h"><h2>Pairs</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">DEXA and scale pairs</caption><thead><tr><th scope="col">DEXA date</th><th scope="col">DEXA body fat</th><th scope="col">Scale body fat</th><th scope="col">Days apart</th><th scope="col">Difference</th></tr></thead>
        <tbody>${P.map((p) => `<tr><th scope="row" class="small">${esc(fmtDate(p.d.d))}</th><td class="num">${f(derive(p.d, hOf(s)).bf, 1, '%')}</td><td class="num">${f(p.b.bf, 1, '%')}</td><td class="num">${p.days}</td><td class="num">${sgn(p.diff, 1)}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Offsets of a few points are common between bioimpedance scales and DEXA. Makers' accuracy claims vary; your own pairs are the best guide for your scale.</p></section>`;
  }

  /* ── Bluetooth: Weight Measurement 0x2A9D and Body Composition Measurement 0x2A9C ── */
  const tsAt = (dv, o) => { const y = dv.getUint16(o, true); return y ? `${y}-${String(dv.getUint8(o + 2)).padStart(2, '0')}-${String(dv.getUint8(o + 3)).padStart(2, '0')}` : null; };
  function parseWM(dv) {
    const fl = dv.getUint8(0), imp = fl & 1, raw = dv.getUint16(1, true), out = {}; let o = 3;
    if (raw !== 0xffff) out.w = rd(imp ? raw * 0.01 * LB : raw * 0.005, 2);
    if (fl & 2) { out.ts = tsAt(dv, o); o += 7; }
    if (fl & 4) { out.user = dv.getUint8(o); o += 1; }
    if (fl & 8 && o + 4 <= dv.byteLength) { out.bmi = rd(dv.getUint16(o, true) * 0.1); const hh = dv.getUint16(o + 2, true); out.hCm = rd(imp ? hh * 0.1 * 2.54 : hh * 0.1); }
    return out;
  }
  function parseBCM(dv) {
    const fl = dv.getUint16(0, true), imp = fl & 1, out = {}; let o = 2;
    const u16 = () => { const v = o + 2 <= dv.byteLength ? dv.getUint16(o, true) : 0xffff; o += 2; return v; };
    const mass = (v) => (v === 0xffff ? null : rd(imp ? v * 0.01 * LB : v * 0.005, 2));
    const bf = u16(); if (bf !== 0xffff) out.bf = rd(bf * 0.1);
    if (fl & 2) { out.ts = tsAt(dv, o); o += 7; }
    if (fl & 4) { out.user = dv.getUint8(o); o += 1; }
    if (fl & 8) out.bmr = Math.round(u16() / 4.184);
    if (fl & 16) out.musclePct = rd(u16() * 0.1);
    if (fl & 32) out.smm = mass(u16());
    if (fl & 64) out.ffm = mass(u16());
    if (fl & 128) out.slm = mass(u16());
    if (fl & 256) out.waterKg = mass(u16());
    if (fl & 512) out.imp = rd(u16() * 0.1);
    if (fl & 1024) out.w = mass(u16());
    if (fl & 2048) { const v = u16(); out.hCm = rd(imp ? v * 0.1 * 2.54 : v * 0.1); }
    if (fl & 4096) out.more = true;
    return out;
  }
  async function bleConnect() {
    if (!navigator.bluetooth) { OS.toast('Bluetooth needs Chrome or Edge on Android, Windows, macOS or ChromeOS'); return; }
    let dev;
    try { dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [0x181d] }, { services: [0x181b] }], optionalServices: [0x181d, 0x181b] }); }
    catch (e) { if (e && e.name !== 'NotFoundError') OS.toast(`Bluetooth: ${e.message || e}`); return; }
    BC.ble = { name: dev.name || 'Bluetooth scale', dev, status: 'Connecting…', r: {} }; OS.render();
    try {
      const g = await dev.gatt.connect(); let n = 0;
      for (const [svc, ch, parse] of [[0x181d, 0x2a9d, parseWM], [0x181b, 0x2a9c, parseBCM]]) {
        let c; try { c = await (await g.getPrimaryService(svc)).getCharacteristic(ch); } catch { continue; }
        c.addEventListener('characteristicvaluechanged', (e) => { if (!BC.ble || BC.ble.dev !== dev) return; Object.entries(parse(e.target.value)).forEach(([k, v]) => { if (v != null) BC.ble.r[k] = v; }); BC.ble.status = 'Reading received'; if (OS.current === 'bodycomp') OS.render(); });
        await c.startNotifications(); n++;
      }
      if (!n) throw new Error('this scale does not offer the standard weight or body composition service');
      BC.ble.status = 'Connected. Step on the scale barefoot.';
      dev.addEventListener('gattserverdisconnected', () => { if (BC.ble && BC.ble.dev === dev) { BC.ble.status = 'Disconnected'; BC.ble.off = true; if (OS.current === 'bodycomp') OS.render(); } });
    } catch (e) { BC.ble.status = `Couldn't connect: ${e.message || e}`; BC.ble.off = true; }
    OS.render();
  }

  /* ── Apple Health export: export.zip (or export.xml), streamed and filtered on this device ── */
  async function zipEntry(file, re) {
    const tailLen = Math.min(file.size, 65557 + 20), tail = new Uint8Array(await file.slice(file.size - tailLen).arrayBuffer()), dv = new DataView(tail.buffer);
    let e = -1; for (let i = tail.length - 22; i >= 0; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('This is not a zip file.');
    let cnt = dv.getUint16(e + 10, true), cdSize = dv.getUint32(e + 12, true), cdOff = dv.getUint32(e + 16, true);
    if (cdOff === 0xffffffff || cnt === 0xffff || cdSize === 0xffffffff) {
      const l = e - 20;
      if (l >= 0 && dv.getUint32(l, true) === 0x07064b50) {
        const zo = Number(dv.getBigUint64(l + 8, true)), z = new DataView(await file.slice(zo, zo + 56).arrayBuffer());
        if (z.getUint32(0, true) === 0x06064b50) { cnt = Number(z.getBigUint64(32, true)); cdSize = Number(z.getBigUint64(40, true)); cdOff = Number(z.getBigUint64(48, true)); }
      }
    }
    const cd = new DataView(await file.slice(cdOff, cdOff + cdSize).arrayBuffer()); let p = 0;
    for (let k = 0; k < cnt && p + 46 <= cd.byteLength; k++) {
      if (cd.getUint32(p, true) !== 0x02014b50) break;
      const method = cd.getUint16(p + 10, true), nl = cd.getUint16(p + 28, true), xl = cd.getUint16(p + 30, true), cl = cd.getUint16(p + 32, true);
      let csize = cd.getUint32(p + 20, true), usize = cd.getUint32(p + 24, true), lho = cd.getUint32(p + 42, true);
      const name = new TextDecoder().decode(new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nl));
      let q = p + 46 + nl; const qe = q + xl;
      while (q + 4 <= qe) { const id = cd.getUint16(q, true), sz = cd.getUint16(q + 2, true); if (id === 1) { let r = q + 4; if (usize === 0xffffffff) { usize = Number(cd.getBigUint64(r, true)); r += 8; } if (csize === 0xffffffff) { csize = Number(cd.getBigUint64(r, true)); r += 8; } if (lho === 0xffffffff) lho = Number(cd.getBigUint64(r, true)); } q += 4 + sz; }
      if (re.test(name)) {
        const lh = new DataView(await file.slice(lho, lho + 30).arrayBuffer());
        if (lh.getUint32(0, true) !== 0x04034b50) throw new Error('The zip file looks damaged.');
        const start = lho + 30 + lh.getUint16(26, true) + lh.getUint16(28, true), raw = file.slice(start, start + csize).stream();
        if (method === 0) return { stream: raw, size: usize };
        if (method === 8) return { stream: raw.pipeThrough(new DecompressionStream('deflate-raw')), size: usize };
        throw new Error('This zip uses a compression Myo cannot read.');
      }
      p = qe + cl;
    }
    return null;
  }
  const HK = { BodyMass: 'w', BodyFatPercentage: 'bf', LeanBodyMass: 'lean' };
  const unXml = (v) => v.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'");
  async function scanHealthXml(stream, total, prog) {
    const rdr = stream.pipeThrough(new TextDecoderStream()).getReader(), out = [];
    const re = /<Record\b[^>]*?type="HKQuantityTypeIdentifier(BodyMass|BodyFatPercentage|LeanBodyMass)"[^>]*>/g;
    let buf = '', seen = 0, tick = 0;
    for (;;) {
      const { done, value } = await rdr.read(); if (done) break;
      seen += value.length; buf += value;
      const cut = buf.lastIndexOf('>') + 1, part = buf.slice(0, cut); buf = buf.slice(cut);
      re.lastIndex = 0; let m;
      while ((m = re.exec(part))) { const tag = m[0], at = (k) => { const x = new RegExp(`\\s${k}="([^"]*)"`).exec(tag); return x ? unXml(x[1]) : ''; }; out.push({ k: HK[m[1]], src: at('sourceName') || 'Unknown source', unit: at('unit'), v: +at('value'), when: at('startDate') }); }
      if (prog && ++tick % 40 === 0) prog(Math.min(0.99, seen / (total || 1)));
    }
    return out;
  }
  function groupHealth(recs) {
    const by = {}, cell = {};
    recs.forEach((r) => {
      if (!Number.isFinite(r.v) || !r.when) return;
      const d = r.when.slice(0, 10), key = `${r.src}|${d}`;
      let v = r.v;
      if (r.k === 'bf') v = v <= 1 ? v * 100 : v; else v = /lb/i.test(r.unit) ? v * LB : /^g$/i.test(r.unit) ? v / 1000 : v;
      const c = cell[key] || (cell[key] = { d, src: r.src, t: {} });
      if (!c.t[r.k] || r.when >= c.t[r.k]) { c[r.k] = rd(v, 2); c.t[r.k] = r.when; }
    });
    Object.values(cell).forEach((c) => { if (!ok(c.w) && !ok(c.bf)) return; (by[c.src] = by[c.src] || []).push({ d: c.d, w: c.w, bf: c.bf, lean: c.lean }); });
    return by;
  }
  async function appleFile(file) {
    BC.busy = 'Opening the export…'; BC.snote = ''; BC.pending = null; OS.render();
    const setBusy = (p) => { BC.busy = `Reading on this device… ${Math.round(p * 100)}%`; const el = document.getElementById('bc-busy'); if (el) el.textContent = BC.busy; };
    try {
      let stream = file.stream(), total = file.size;
      const head = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      if (head[0] === 0x50 && head[1] === 0x4b) { const e = await zipEntry(file, /(^|\/)export\.xml$/); if (!e) throw new Error('No export.xml inside this zip. Choose the export.zip from the Health app.'); stream = e.stream; total = e.size; }
      const by = groupHealth(await scanHealthXml(stream, total, setBusy));
      if (!Object.keys(by).length) throw new Error('No weight or body-fat records in this export. Check that your scale app writes to Apple Health.');
      BC.pending = { by, pick: Object.fromEntries(Object.entries(by).map(([k, rows]) => [k, rows.some((r) => ok(r.bf))])) };
    } catch (e) { BC.snote = e.message || String(e); }
    BC.busy = ''; OS.render();
  }

  /* ── CSV ── */
  function parseCSV(text) {
    const first = text.split(/\r?\n/, 1)[0] || '', dl = [',', ';', '\t'].map((c) => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], fld = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { fld += '"'; i++; } else q = false; } else fld += c; }
      else if (c === '"') q = true; else if (c === dl) { row.push(fld); fld = ''; }
      else if (c === '\n') { row.push(fld); rows.push(row); row = []; fld = ''; } else if (c !== '\r') fld += c;
    }
    if (fld || row.length) { row.push(fld); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }
  const COLS = [['d', /^(date|datum|fecha|data|day|time|timestamp|measured|measurement ?date|date ?time)/i], ['fat', /fat ?mass|body ?fat ?\((kg|lbs?)\)/i], ['bf', /body ?fat|^fat ?%|^bf|fat ?(rate|percent)/i], ['smm', /skeletal ?muscle|muscle ?mass|^muscle|^smm|muskel/i], ['lean', /lean|fat[- ]?free/i], ['water', /water|hydration|tbw/i], ['bmc', /bone/i], ['vatR', /visceral/i], ['mage', /metabolic ?age|body ?age/i], ['bmr', /bmr|basal|metabolic ?rate|rmr/i], ['bmi', /^bmi/i], ['w', /weight|gewicht|poids|peso|^mass$|body ?mass(?! ?index)/i]];
  function parseDay(v, dmy) {
    v = String(v || '').trim(); let m;
    const pad = (x) => String(x).padStart(2, '0'), okd = (y, mo, d) => (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1990 && y < 2100 ? `${y}-${pad(mo)}-${pad(d)}` : null);
    if ((m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return okd(+m[1], +m[2], +m[3]);
    if ((m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; return dmy ? okd(y, +m[2], +m[1]) : okd(y, +m[1], +m[2]); }
    const t = Date.parse(v); return Number.isNaN(t) ? null : dayKey(new Date(t));
  }
  function csvRows(text) {
    const R = parseCSV(text); if (R.length < 2) throw new Error('This CSV has no rows.');
    const H = R[0].map((h) => h.trim()), map = {}, unit = {};
    H.forEach((h, i) => { const hit = COLS.find(([k, rx]) => !(k in map) && rx.test(h)); if (hit) { map[hit[0]] = i; unit[hit[0]] = /\blbs?\b|pounds|\(lb/i.test(h) ? 'lb' : /\bkg\b/i.test(h) ? 'kg' : /%/.test(h) ? '%' : null; } });
    if (!('d' in map) || !('w' in map || 'bf' in map)) throw new Error('Myo needs a date column and a weight or body-fat column.');
    const body = R.slice(1), dmy = body.some((r) => /^(\d{1,2})[/.-]/.test(r[map.d] || '') && +(r[map.d].match(/^(\d{1,2})/) || [0, 0])[1] > 12);
    const ws = body.map((r) => num(String(r[map.w] || '').replace(/^(-?\d+),(\d{1,2})$/, '$1.$2'))).filter(ok), med = ws.length ? ws.slice().sort((a, b) => a - b)[ws.length >> 1] : 0;
    const lbs = unit.w === 'lb' || (unit.w == null && med > 160);
    const mass = (v, k) => (v == null ? null : (unit[k] === 'lb' || (unit[k] == null && lbs) ? v * LB : v));
    const out = [];
    body.forEach((r) => {
      const d = parseDay(r[map.d], dmy); if (!d) return;
      const g = (k) => { if (!(k in map)) return null; const v = String(r[map[k]] == null ? '' : r[map[k]]).trim(); return /^-?\d+,\d+$/.test(v) && !/^-?\d{1,3},\d{3}$/.test(v) ? +v.replace(',', '.') : num(v); };
      const w = mass(g('w'), 'w'); let bf = g('bf'); const fat = mass(g('fat'), 'fat');
      if (bf == null && fat != null && w) bf = (fat / w) * 100;
      let water = g('water'); if (water != null && w && (unit.water === 'kg' || unit.water === 'lb' || (unit.water !== '%' && water > 75))) water = (mass(water, 'water') / w) * 100;
      if (!ok(w) && !ok(bf)) return;
      out.push({ d, w: rd(w, 2), bf: rd(bf, 1), smm: rd(mass(g('smm'), 'smm'), 2), water: rd(water, 1), bmc: rd(mass(g('bmc'), 'bmc'), 2), vatR: rd(g('vatR'), 0), bmr: rd(g('bmr'), 0), mage: rd(g('mage'), 0) });
    });
    return { rows: out, lbs, dmy, cols: Object.keys(map) };
  }
  function addBatch(rows, base) {
    const batch = uid(); let n = 0;
    OS.update((st) => {
      const S = ensure(st), have = new Set(S.scans.map((x) => `${x.kind}|${x.d}|${x.dev || ''}`));
      rows.forEach((r) => { const x = { id: uid(), at: new Date().toISOString(), batch, ...base, ...r }; if (r.dev) x.dev = r.dev; const key = `${x.kind}|${x.d}|${x.dev || ''}`; if (have.has(key)) return; have.add(key); Object.keys(x).forEach((k) => x[k] == null && delete x[k]); S.scans.push(x); n++; });
      syncProfile(st);
    });
    BC.lastBatch = n ? { id: batch, n } : null;
    return n;
  }

  /* ── PDF text, on this device ── */
  const WIN = { 0x80: '€', 0x82: '‚', 0x84: '„', 0x85: '…', 0x91: '‘', 0x92: '’', 0x93: '“', 0x94: '”', 0x95: '•', 0x96: '–', 0x97: '—', 0x99: '™', 0xb2: '²', 0xb3: '³' };
  const bin = (u8, a = 0, b = u8.length) => { let s = ''; for (let i = a; i < b; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, Math.min(b, i + 32768))); return s; };
  async function inflate(u8) {
    for (const [fmt, data] of [['deflate', u8], ['deflate-raw', u8.subarray(2)]]) {
      const parts = []; let n = 0;
      try { const r = new Blob([data]).stream().pipeThrough(new DecompressionStream(fmt)).getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); n += value.length; } }
      catch { /* keep what decoded before a damaged tail */ }
      if (n) { const o = new Uint8Array(n); let p = 0; parts.forEach((c) => { o.set(c, p); p += c.length; }); return o; }
    }
    return null;
  }
  function pval(dict, key) {
    const re = new RegExp(`/${key}(?![A-Za-z0-9])\\s*`, 'g'), m = re.exec(dict || ''); if (!m) return null;
    const i = re.lastIndex, c = dict[i];
    const span = (open, close) => { let d = 0, j = i; for (; j < dict.length; j++) { if (dict.startsWith(open, j)) { d++; j += open.length - 1; } else if (dict.startsWith(close, j)) { d--; j += close.length - 1; if (!d) break; } } return dict.slice(i, j + 1); };
    if (c === '<' && dict[i + 1] === '<') return span('<<', '>>');
    if (c === '[') return span('[', ']');
    const r = /^(\d+)\s+(\d+)\s+R/.exec(dict.slice(i, i + 24)); if (r) return `${r[1]} ${r[2]} R`;
    const t = /^\/[^\s/<>[\]()]*|^[^\s/<>[\]()]+/.exec(dict.slice(i)); return t ? t[0] : null;
  }
  function lit(src, i) {
    let d = 1, j = i + 1, s = '';
    const E = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
    while (j < src.length) {
      const c = src[j];
      if (c === '\\') {
        const e = src[j + 1];
        if (/[0-7]/.test(e)) { let k = j + 1, o = ''; while (k < j + 4 && /[0-7]/.test(src[k])) o += src[k++]; s += String.fromCharCode(parseInt(o, 8) & 255); j = k; continue; }
        if (e === '\r') { j += src[j + 2] === '\n' ? 3 : 2; continue; } if (e === '\n') { j += 2; continue; }
        s += E[e] != null ? E[e] : e; j += 2; continue;
      }
      if (c === '(') d++; else if (c === ')' && !--d) { j++; break; }
      s += c; j++;
    }
    return [s, j];
  }
  function cmap(txt) {
    const map = new Map(); let bytes = 1;
    const cs = /begincodespacerange\s*<([0-9a-fA-F]+)>/.exec(txt); if (cs) bytes = Math.max(1, cs[1].length / 2);
    const u = (h) => { if (!h) return ''; if (h.length < 4) return String.fromCharCode(parseInt(h, 16)); let s = ''; for (let i = 0; i + 4 <= h.length; i += 4) s += String.fromCharCode(parseInt(h.slice(i, i + 4), 16)); return s; };
    for (const b of txt.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) map.set(parseInt(m[1], 16), u(m[2]));
    for (const b of txt.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) for (const m of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(?:<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
      const a = parseInt(m[1], 16), z = parseInt(m[2], 16);
      if (m[3] != null) { const pre = m[3].length >= 4 ? m[3].slice(0, -4) : '', last = parseInt(m[3].length >= 4 ? m[3].slice(-4) : m[3], 16); for (let c = a; c <= z && c - a < 65536; c++) map.set(c, u(pre) + String.fromCharCode(last + c - a)); }
      else { const arr = [...m[4].matchAll(/<([0-9a-fA-F]*)>/g)].map((x) => u(x[1])); for (let c = a; c <= z; c++) map.set(c, arr[c - a] || ''); }
    }
    return { map, bytes };
  }
  async function pdfText(buf) {
    const u8 = new Uint8Array(buf), S = bin(u8), p0 = S.indexOf('%PDF');
    if (p0 < 0 || p0 > 1024) throw new Error('This file is not a PDF.');
    if (/\/Encrypt\s*(\d+\s+\d+\s+R|<<)/.test(S)) throw new Error('This PDF is locked. Open it, copy the text and paste it here, or enter the numbers by hand.');
    const O = new Map(), re = /(\d+)\s+(\d+)\s+obj\b/g; let m;
    while ((m = re.exec(S))) {
      const no = +m[1], a = re.lastIndex, ePos = S.indexOf('endobj', a); if (ePos < 0) break;
      const sPos = S.indexOf('stream', a);
      if (sPos >= 0 && sPos < ePos) {
        const dict = S.slice(a, sPos); let ds = sPos + 6; if (S[ds] === '\r') ds++; if (S[ds] === '\n') ds++;
        const L = /\/Length\s+(\d+)(\s+\d+\s+R)?/.exec(dict); let de = L && !L[2] ? ds + +L[1] : -1;
        if (de < 0 || de > S.length || S.slice(de, de + 32).indexOf('endstream') < 0) de = S.indexOf('endstream', ds);
        if (de < 0) break;
        O.set(no, { dict, data: u8.subarray(ds, de) }); const eo = S.indexOf('endobj', de); re.lastIndex = eo < 0 ? de : eo + 6;
      } else { O.set(no, { dict: S.slice(a, ePos) }); re.lastIndex = ePos + 6; }
    }
    const cache = new Map();
    const data = async (no) => {
      if (cache.has(no)) return cache.get(no);
      const o = O.get(no); let out = null;
      if (o && o.data) { const fl = (pval(o.dict, 'Filter') || '').replace(/[[\]\s]/g, ''); out = !fl ? o.data : fl === '/FlateDecode' ? await inflate(o.data) : null; }
      cache.set(no, out); return out;
    };
    for (const [no, o] of [...O]) {
      if (!o.data || !/\/Type\s*\/ObjStm/.test(o.dict)) continue;
      const d = await data(no); if (!d) continue;
      const txt = bin(d), n = +pval(o.dict, 'N'), first = +pval(o.dict, 'First'), hd = txt.slice(0, first).trim().split(/\s+/).map(Number);
      for (let k = 0; k < n; k++) { const on = hd[2 * k], off = hd[2 * k + 1], nx = k + 1 < n ? hd[2 * k + 3] : txt.length - first; if (!O.has(on)) O.set(on, { dict: txt.slice(first + off, first + nx) }); }
    }
    const refNo = (v) => { const r = /^(\d+)\s+\d+\s+R$/.exec(String(v || '').trim()); return r ? +r[1] : null; };
    const deref = (v) => { const n = refNo(v); return n != null ? (O.get(n) ? O.get(n).dict : '') : v || ''; };
    const refs = (v) => [...String(v || '').matchAll(/(\d+)\s+\d+\s+R/g)].map((x) => +x[1]);
    const pages = [], walk = (no, inh, depth) => {
      const o = O.get(no); if (!o || depth > 40) return;
      const res = pval(o.dict, 'Resources') || inh;
      if (/\/Type\s*\/Pages\b/.test(o.dict)) refs(deref(pval(o.dict, 'Kids'))).forEach((k) => walk(k, res, depth + 1));
      else if (/\/Type\s*\/Page\b/.test(o.dict)) pages.push({ dict: o.dict, res });
    };
    let rootNo = null; const rm = [...S.matchAll(/\/Root\s+(\d+)\s+\d+\s+R/g)].pop();
    if (rm) rootNo = +rm[1]; else { const c = [...O].find(([, o]) => /\/Type\s*\/Catalog/.test(o.dict)); if (c) rootNo = c[0]; }
    if (rootNo != null && O.get(rootNo)) walk(refNo(pval(O.get(rootNo).dict, 'Pages')), null, 0);
    if (!pages.length) [...O.keys()].sort((a, b) => a - b).forEach((no) => { const o = O.get(no); if (/\/Type\s*\/Page\b/.test(o.dict)) pages.push({ dict: o.dict, res: pval(o.dict, 'Resources') }); });
    const fonts = new Map();
    const font = async (no) => {
      if (fonts.has(no)) return fonts.get(no);
      const fd = O.get(no) ? O.get(no).dict : '', F = { two: /\/Subtype\s*\/Type0/.test(fd), map: null }, tu = refNo(pval(fd, 'ToUnicode'));
      if (tu != null) { const d = await data(tu); if (d) { const c = cmap(bin(d)); F.map = c.map; F.two = c.bytes === 2 ? true : c.bytes === 1 ? false : F.two; } }
      fonts.set(no, F); return F;
    };
    const named = (res, key) => [...deref(pval(deref(res), key)).matchAll(/\/([^\s/<>[\]()]+)\s+(\d+)\s+\d+\s+R/g)].map((x) => [x[1], +x[2]]);
    const decode = (s, F) => {
      let o = '';
      if (F && F.map) { const st = F.two ? 2 : 1; for (let k = 0; k + st <= s.length; k += st) { const code = st === 2 ? (s.charCodeAt(k) << 8) | s.charCodeAt(k + 1) : s.charCodeAt(k), ch = F.map.get(code); o += ch != null ? ch : st === 1 ? String.fromCharCode(code) : ''; } return o; }
      if (F && F.two) return '';
      for (let k = 0; k < s.length; k++) { const c = s.charCodeAt(k); o += WIN[c] || (c >= 32 ? String.fromCharCode(c) : ''); }
      return o;
    };
    const out = [];
    const run = async (src, res, depth) => {
      const FT = {}; for (const [nm, no] of named(res, 'Font')) FT[nm] = await font(no);
      const XO = Object.fromEntries(named(res, 'XObject'));
      let fnt = null, fs = 10, st = [], i = 0, ly = null, lx = null, lastLen = 2, sc = 1;
      const n = src.length, DEL = /[\s/<>[\]()%{}]/;
      const nl = () => { if (out.length && out[out.length - 1] !== '\n') out.push('\n'); };
      const sp = () => { if (out.length && !/\s$/.test(out[out.length - 1])) out.push(' '); };
      const show = (s) => { const t = decode(s, fnt); if (t) { out.push(t); lastLen = t.length; } };
      while (i < n) {
        const c = src[i];
        if (c <= ' ') { i++; continue; }
        if (c === '%') { while (i < n && src[i] !== '\n' && src[i] !== '\r') i++; continue; }
        if (c === '(') { const [s, j] = lit(src, i); st.push({ s }); i = j; continue; }
        if (c === '<') {
          if (src[i + 1] === '<') { let d = 0, j = i; for (; j < n - 1; j++) { if (src[j] === '<' && src[j + 1] === '<') { d++; j++; } else if (src[j] === '>' && src[j + 1] === '>') { d--; j++; if (!d) break; } } st.push({ d: 1 }); i = j + 1; continue; }
          const j = src.indexOf('>', i), h = src.slice(i + 1, j < 0 ? n : j).replace(/[^0-9a-fA-F]/g, ''); let s = '';
          for (let k = 0; k < h.length; k += 2) s += String.fromCharCode(parseInt((h.slice(k, k + 2) + '0').slice(0, 2), 16));
          st.push({ s }); i = j < 0 ? n : j + 1; continue;
        }
        if (c === '[') { st.push('['); i++; continue; }
        if (c === ']') { const k = st.lastIndexOf('['), arr = k >= 0 ? st.splice(k).slice(1) : []; st.push({ a: arr }); i++; continue; }
        if (c === '/') { let j = i + 1; while (j < n && !DEL.test(src[j])) j++; st.push({ nm: src.slice(i + 1, j) }); i = j; continue; }
        if (/[0-9.+-]/.test(c)) { let j = i + 1; while (j < n && /[0-9.]/.test(src[j])) j++; st.push(+src.slice(i, j) || 0); i = j; continue; }
        let j = i; while (j < n && !DEL.test(src[j])) j++;
        const op = j > i ? src.slice(i, j) : src[i]; i = j > i ? j : i + 1;
        const a = st; st = [];
        switch (op) {
          case 'Tf': fnt = FT[(a[0] || {}).nm] || null; fs = Math.abs(a[1]) || fs; break;
          case 'Tm': { const x = a[4] || 0, y = a[5] || 0; sc = Math.abs(a[3]) || Math.abs(a[0]) || 1; if (ly != null && Math.abs(y - ly) > fs * sc * 0.35) nl(); else if (lx != null && !(lastLen <= 1 && x - lx > 0 && x - lx < fs * sc * 1.1)) sp(); ly = y; lx = x; break; }
          case 'Td': case 'TD': { const dx = a[0] || 0, dy = a[1] || 0; if (Math.abs(dy) > 0.01) nl(); else if (!(lastLen <= 1 && dx > 0 && dx < fs * 1.1)) sp(); if (ly != null) ly += dy * sc; if (lx != null) lx += dx * sc; break; }
          case 'T*': nl(); break;
          case 'Tj': if (a.length) show((a[a.length - 1] || {}).s || ''); break;
          case "'": case '"': nl(); if (a.length) show((a[a.length - 1] || {}).s || ''); break;
          case 'TJ': for (const e of ((a[a.length - 1] || {}).a || [])) { if (typeof e === 'number') { if (e < -180) sp(); } else if (e && e.s != null) show(e.s); } break;
          case 'ET': sp(); break;
          case 'Do': { const xn = XO[(a[0] || {}).nm], xd = xn != null && O.get(xn) ? O.get(xn).dict : ''; if (depth < 4 && /\/Subtype\s*\/Form/.test(xd)) { const d = await data(xn); if (d) { nl(); await run(bin(d), pval(xd, 'Resources') || res, depth + 1); nl(); } } break; }
          case 'BI': { const e = src.indexOf('EI', i); i = e < 0 ? n : e + 2; break; }
          default: break;
        }
      }
    };
    for (const P of pages) {
      let cs = refs(pval(P.dict, 'Contents'));
      if (cs.length === 1 && O.get(cs[0]) && !O.get(cs[0]).data) cs = refs(O.get(cs[0]).dict);
      const parts = []; for (const r of cs) { const d = await data(r); if (d) parts.push(bin(d)); }
      await run(parts.join('\n'), P.res, 0); out.push('\n\n');
    }
    return out.join('').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ── DEXA report text → values (header columns first, then mass sums to identify columns) ── */
  const NUMRX = /-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d*\.\d+|-?\d+/g;
  const nums = (s) => (String(s).match(NUMRX) || []).map((x) => +x.replace(/,/g, ''));
  const massUnit = (s) => (/\blbs?\b|pounds/i.test(s) ? 'lb' : /\bkg\b/i.test(s) ? 'kg' : /\(\s*g\s*\)|\bgrams?\b|^\s*g\s*$/i.test(s) ? 'g' : null);
  const toKg = (v, u) => (v == null ? null : u === 'lb' ? v * LB : u === 'g' ? v / 1000 : v);
  const REGION = [['la', /^(?:l(?:eft)?\.?\s*arm)\b/i], ['ra', /^(?:r(?:ight)?\.?\s*arm)\b/i], ['ll', /^(?:l(?:eft)?\.?\s*leg)\b/i], ['rl', /^(?:r(?:ight)?\.?\s*leg)\b/i], ['arms', /^arms?\b/i], ['legs', /^legs?\b/i], ['tr', /^trunk\b/i], ['and', /^android\b/i], ['gyn', /^gynoid\b/i], ['head', /^head\b/i], ['tot', /^(?:total|whole body|body total)\b/i]];
  const HDR = /(total\s*body\s*fat\s*%|%\s*body\s*fat|body\s*fat\s*%|%\s*fat|fat\s*%|lean\s*\+\s*bmc|lean(?:\s*(?:mass|tissue))?|fat[- ]free(?:\s*mass)?|tissue\s*\(\s*(?:g|kg|lbs?)\s*\)|fat(?:\s*(?:mass|tissue))?|\bbmc\b|total(?:\s*mass)?|centile|percentile|\bbmd\b|t[- ]?score|z[- ]?score|\barea\b|\bmass\b)(\s*\(\s*(?:g|kg|lbs?|g\/cm²|g\/cm2|cm²|cm2)\s*\))?/gi;
  function header(line) {
    const cols = []; let m; HDR.lastIndex = 0;
    while ((m = HDR.exec(line))) {
      const w = m[1].toLowerCase(), u = m[2] ? massUnit(m[2]) : null;
      const k = /%/.test(w) ? 'pct' : /lean\s*\+\s*bmc/.test(w) ? 'leanbmc' : /lean|fat[- ]free/.test(w) ? 'lean' : /^tissue/.test(w) ? 'skip' : /^fat/.test(w) ? 'fat' : /bmc/.test(w) ? 'bmc' : /centile|percentile|area/.test(w) ? 'skip' : /bmd/.test(w) ? 'bmd' : /^t[- ]?score/.test(w) ? 't' : /^z/.test(w) ? 'z' : 'total';
      cols.push({ k, u });
    }
    if (cols.length < 2) return null;
    const kinds = cols.map((c) => c.k);
    if (!kinds.some((k) => ['fat', 'lean', 'leanbmc', 'bmd', 't', 'pct'].includes(k))) return null;
    if (nums(line.replace(/cm[²2]|\^2|g\/cm/gi, '')).length > 1) return null;
    let seen = false; cols.forEach((c) => { if (c.k === 'pct') { if (seen) c.k = 'skip'; seen = true; } });
    return { cols, bone: kinds.includes('bmd') || kinds.includes('t') };
  }
  function byMass(n) {
    const near = (a, b) => Math.abs(a - b) <= Math.max(0.2, Math.abs(b) * 0.015), L = n.length;
    for (let k = 0; k < L; k++) for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) {
      if (i === k || j === k || !(n[k] > 0) || !near(n[i] + n[j], n[k])) continue;
      for (let p = 0; p < L; p++) { if (p === i || p === j || p === k) continue; for (const [fi, oi] of [[i, j], [j, i]]) if (near((n[fi] / n[k]) * 100, n[p])) return { fat: { v: n[fi] }, leanbmc: { v: n[oi] }, total: { v: n[k] }, pct: { v: n[p] } }; }
    }
    for (let k = 0; k < L; k++) for (let i = 0; i < L; i++) for (let j = i + 1; j < L; j++) for (let l = j + 1; l < L; l++) {
      if ([i, j, l].includes(k) || !(n[k] > 0) || !near(n[i] + n[j] + n[l], n[k])) continue;
      for (let p = 0; p < L; p++) { if ([i, j, l, k].includes(p)) continue; for (const fi of [i, j, l]) if (near((n[fi] / n[k]) * 100, n[p])) { const rest = [i, j, l].filter((x) => x !== fi).sort((a, b) => n[b] - n[a]); return { fat: { v: n[fi] }, lean: { v: n[rest[0]] }, bmc: { v: n[rest[1]] }, total: { v: n[k] }, pct: { v: n[p] } }; } }
    }
    return null;
  }
  function mapComp(n, hdr, gUnit) {
    let o = null;
    if (hdr && !hdr.bone && n.length >= hdr.cols.length - 1) { o = {}; hdr.cols.forEach((c, i) => { if (i < n.length && c.k !== 'skip' && !(c.k in o)) o[c.k] = { v: n[i], u: c.u }; }); }
    const sane = (q) => { if (!q) return false; if (q.pct && (q.pct.v < 0 || q.pct.v > 80)) return false; if (!q.fat && !q.lean && !q.leanbmc) return false; if (q.total && q.fat && (q.leanbmc || q.lean) && (q.fat.u || '') === (q.total.u || '')) { const sum = q.fat.v + (q.leanbmc ? q.leanbmc.v : q.lean.v + (q.bmc ? q.bmc.v : 0)); if (Math.abs(sum - q.total.v) > q.total.v * 0.03 + 0.2) return false; } return true; };
    if (!sane(o)) { o = byMass(n); if (!o) return null; }
    const tu = o.total && (o.total.u || (o.total.v > 600 ? 'g' : null));
    const kg = (c) => (c ? toKg(c.v, c.u || tu || (c.v > 600 ? 'g' : gUnit)) : null);
    const R = { pct: o.pct ? o.pct.v : null, fat: kg(o.fat), total: kg(o.total), bmc: kg(o.bmc), lean: kg(o.lean), leanbmc: kg(o.leanbmc) };
    if (R.lean == null && R.leanbmc != null && R.bmc != null) R.lean = R.leanbmc - R.bmc;
    if (R.pct == null && R.fat != null && R.total) R.pct = (R.fat / R.total) * 100;
    return R;
  }
  function parseDateText(T) {
    const today = dayKey(), cands = [];
    T.split('\n').forEach((line) => {
      line = line.replace(/(?:birth\s*date|date\s*of\s*birth|\bdob\b|\bborn\b)\s*[:#]?\s*[A-Za-z]{0,9}\.?\s*[\d/.,-]+(?:\s+\d{4})?/gi, ' ');
      for (const m of line.matchAll(/\b(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[/.]\d{1,2}[/.]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? \d{1,2},? \d{4}|\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]* \d{4})\b/gi)) {
        const d = parseDay(m[1], false) || parseDay(m[1], true); if (d && d <= today) cands.push({ d, scan: /scan|exam|measure|acqui|test date|visit|report/i.test(line) });
      }
    });
    const s = cands.filter((c) => c.scan); return (s.length ? s : cands).map((c) => c.d).sort().pop() || null;
  }
  function parseDexa(text) {
    const T = String(text).replace(/\r/g, '\n').replace(/[   ]/g, ' ').replace(/[−–]/g, '-');
    const lines = T.split('\n').map((l) => l.replace(/[|│]/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const F = {}, seg = {}, found = new Set();
    const gUnit = (T.match(/\blbs?\b/gi) || []).length > (T.match(/\bkg\b/gi) || []).length ? 'lb' : 'kg';
    const set = (k, v, d = 2) => { if (v == null || !Number.isFinite(v) || F[k] != null) return; F[k] = rd(v, d); found.add(k); };
    const setSeg = (r, k, v) => { if (v == null || !Number.isFinite(v) || v < 0) return; (seg[r] = seg[r] || {}); if (seg[r][k] == null) { seg[r][k] = rd(v, 2); found.add(`seg.${r}.${k}`); } };
    let hdr = null; const pctOf = {};
    for (const line of lines) {
      const H = header(line); if (H) { hdr = H; continue; }
      const reg = REGION.find(([, rx]) => rx.test(line)); if (!reg) continue;
      const n = nums(line.replace(reg[1], '')); if (n.length < 2) continue;
      if (hdr && hdr.bone) {
        if (reg[0] !== 'tot') continue;
        const o = {}; hdr.cols.forEach((c, i) => { if (i < n.length && !(c.k in o)) o[c.k] = n[i]; });
        let bmd = o.bmd, t = o.t, z = o.z;
        if (bmd == null || bmd > 3) { const bi = n.findIndex((v) => v > 0.2 && v < 2.5 && !Number.isInteger(v)); if (bi >= 0) { bmd = n[bi]; [t, z] = n.slice(bi + 1).filter((v) => v > -7 && v < 7); } }
        if (o.bmc != null && o.bmc > 0) { const bu = (hdr.cols.find((c) => c.k === 'bmc') || {}).u || (o.bmc > 100 ? 'g' : gUnit); set('bmc', toKg(o.bmc, bu)); }
        if (bmd > 0.2 && bmd < 2.5) set('bmd', bmd, 3); if (t > -7 && t < 7) set('t', t, 1); if (z > -7 && z < 7) set('z', z, 1);
        continue;
      }
      const R = mapComp(n, hdr, gUnit); if (!R) continue;
      if (reg[0] === 'tot') { set('w', R.total); set('fat', R.fat); set('lean', R.lean); set('bmc', R.bmc); set('bf', R.pct, 1); }
      else if (['la', 'ra', 'll', 'rl', 'tr'].includes(reg[0])) { setSeg(reg[0], 'lean', R.lean != null ? R.lean : R.leanbmc); setSeg(reg[0], 'fat', R.fat); }
      else if (reg[0] === 'and' || reg[0] === 'gyn') pctOf[reg[0]] = R.pct;
    }
    const grab = (rx, d = 2) => { const m = rx.exec(T); return m ? +m[1].replace(/,/g, '') : null; };
    let m = /(?:\bVAT\b|visceral)[^\n\d]{0,40}?\bmass\b\s*(?:\((g|kg|lbs?)\))?[^\d\n-]{0,14}(\d[\d,]*\.?\d*)\s*(g\b|kg\b|lbs?\b)?/i.exec(T);
    if (m) { const v = +m[2].replace(/,/g, ''), u = massUnit(m[1] || m[3] || '') || (v > 20 ? 'g' : gUnit); set('vat', toKg(v, u), 3); }
    m = /(?:\bVAT\b|visceral)[^\n\d]{0,40}?\bvolume\b\s*(?:\((cm3|cm³|in3|in³)\))?[^\d\n]{0,14}(\d[\d,]*\.?\d*)\s*(cm3|cm³|in3|in³)?/i.exec(T);
    if (m) { const v = +m[2].replace(/,/g, ''); set('vatv', /in/i.test(m[1] || m[3] || '') ? v * 16.387 : v, 0); }
    set('ag', grab(/(?:A\s*\/\s*G|android\s*\/\s*gynoid)(?:\s+fat)?\s+ratio[^\d\n]{0,8}(\d*\.?\d+)/i));
    if (F.ag == null && pctOf.and && pctOf.gyn) set('ag', pctOf.and / pctOf.gyn);
    if (F.bmd == null) set('bmd', grab(/(?:total\s+(?:body\s+)?)?BMD[^\d\n]{0,22}(\d\.\d{2,4})/i), 3);
    if (F.t == null) set('t', grab(/T[- ]?score[^\d\n-]{0,12}(-?\d+(?:\.\d+)?)/i), 1);
    if (F.z == null) set('z', grab(/Z[- ]?score[^\d\n-]{0,12}(-?\d+(?:\.\d+)?)/i), 1);
    if (F.bf == null) set('bf', grab(/(?:total\s+)?body\s+fat\s*(?:%|percent(?:age)?)[^\d\n]{0,10}(\d+(?:\.\d+)?)/i), 1);
    if (F.w == null) { m = /(?:weight|total\s+mass)[^\d\n]{0,12}(\d+(?:\.\d+)?)\s*(kg|lbs?)\b/i.exec(T); if (m) set('w', toKg(+m[1], massUnit(m[2]))); }
    const d = parseDateText(T); if (d) { F.d = d; found.add('d'); }
    const dev = /(Hologic(?: Horizon)?|GE (?:Lunar|HealthCare|Healthcare)(?: iDXA| Prodigy)?|Lunar (?:iDXA|Prodigy)|iDXA|Horizon [A-Z]|Discovery [A-Z]|BodySpec|DexaFit)/i.exec(T); if (dev) { F.dev = dev[1]; found.add('dev'); }
    if (F.bf != null && (F.bf < 2 || F.bf > 75)) { delete F.bf; found.delete('bf'); }
    if (F.w != null && (F.w < 20 || F.w > 350)) { delete F.w; found.delete('w'); }
    return { fields: F, seg, found: [...found] };
  }
  function draftFrom(text, from) {
    const P = parseDexa(text), base = blankDraft();
    REG.forEach(([k]) => { if (P.seg[k]) base.seg[k] = { ...base.seg[k], ...P.seg[k] }; });
    BC.draft = { ...base, ...P.fields, seg: base.seg, found: P.found, from }; BC.du = 'kg'; BC.paste = false;
    BC.note = P.found.filter((k) => k !== 'd' && k !== 'dev').length ? `Read ${P.found.filter((k) => k !== 'd' && k !== 'dev').length} values from the report.` : 'No DEXA values were recognised. Enter them below.';
  }

  /* ── register ── */
  OS.register('bodycomp', {
    title: 'Body composition', icon: 'scale',
    render(s) {
      ensure(s); BC.charts = {};
      const body = BC.tab === 'scale' ? scaleTab(s) : BC.tab === 'dexa' ? dexaTab(s) : BC.tab === 'compare' ? compareTab(s) : overview(s);
      return `${OS.ui.head('Smart scale + DEXA · on-device', 'Body composition', 'Fat, lean mass, bone and visceral fat from your smart scale and DEXA scans on one timeline. Files are read on this device.')}
        <div class="bc"><div class="seg kt-tabs" role="tablist" aria-label="Body composition">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${BC.tab === k}" data-act="bc-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) { bindCharts(root); }
  });

  OS.act('bc-tab', (el) => { const t = el.dataset.t; BC.tab = TABS.some(([k]) => k === t) ? t : 'overview'; if (t === 'scale') BC.view = BC.view || 'apple'; OS.render(); });
  OS.act('bc-src', (el) => { BC.src = el.dataset.k; OS.render(); });
  OS.act('bc-view', (el) => { BC.view = el.dataset.k; BC.snote = ''; OS.render(); });
  OS.act('bc-example', () => { OS.update((st) => { const S = ensure(st); if (!S.scans.some((x) => x.sample)) S.scans.push(...sampleScans()); }, { keepSample: true }); OS.toast('Sample scans added. Remove them any time.'); });
  OS.act('bc-unsample', () => { OS.update((st) => { const S = ensure(st); S.scans = S.scans.filter((x) => !x.sample); }, { keepSample: true }); OS.toast('Sample scans removed'); });
  OS.act('bc-del', (el) => { if (!confirm('Delete this scan?')) return; OS.update((st) => { const S = ensure(st); S.scans = S.scans.filter((x) => x.id !== el.dataset.id); syncProfile(st); }); });
  OS.act('bc-undo', () => { const B = BC.lastBatch; if (!B) return; OS.update((st) => { const S = ensure(st); S.scans = S.scans.filter((x) => x.batch !== B.id); syncProfile(st); }); BC.lastBatch = null; OS.toast(`Removed ${B.n} imported readings`); });
  OS.act('bc-ble', () => bleConnect());
  OS.act('bc-ble-off', () => { try { BC.ble && BC.ble.dev.gatt.disconnect(); } catch { /* already gone */ } BC.ble = null; OS.render(); });
  OS.act('bc-ble-save', () => {
    const B = BC.ble; if (!B || !ok(B.r.w)) return; const r = B.r;
    addBatch([{ d: dayKey(), w: r.w, bf: r.bf, smm: r.smm, water: ok(r.waterKg) ? rd((r.waterKg / r.w) * 100, 1) : null, bmr: r.bmr, dev: B.name }], { src: 'ble', kind: 'bia' });
    BC.lastBatch = null; B.r = {}; B.status = 'Saved. Step on again for another reading.';
    OS.toast('Reading saved'); OS.render();
  });
  OS.change('bc-apple', (el) => { const file = el.files && el.files[0]; el.value = ''; if (file) appleFile(file); });
  OS.change('bc-pick', (el) => { if (BC.pending) BC.pending.pick[el.dataset.k] = el.checked; });
  OS.act('bc-pend-x', () => { BC.pending = null; OS.render(); });
  OS.act('bc-apple-go', () => {
    const P = BC.pending; if (!P) return;
    const rows = Object.entries(P.by).filter(([k]) => P.pick[k]).flatMap(([src, rs]) => rs.map((r) => ({ d: r.d, w: r.w, bf: ok(r.bf) ? r.bf : ok(r.lean) && ok(r.w) ? rd(((r.w - r.lean) / r.w) * 100, 1) : null, dev: src })));
    if (!rows.length) { OS.toast('Tick at least one source'); return; }
    const n = addBatch(rows, { src: 'apple', kind: 'bia' }); BC.pending = null;
    BC.snote = n ? `Imported ${n} day${n > 1 ? 's' : ''} of readings.` : 'Nothing new: those readings were already here.';
    if (n) OS.logEvent('scan', 'Apple Health import', `${n} body-composition readings`, { src: 'file', go: 'bodycomp' });
    OS.render();
  });
  OS.change('bc-csv', async (el) => {
    const file = el.files && el.files[0]; el.value = ''; if (!file) return;
    try {
      const R = csvRows(await file.text()); if (!R.rows.length) throw new Error('No rows with a date and a weight or body fat.');
      const n = addBatch(R.rows.map((r) => ({ ...r, dev: file.name.replace(/\.[^.]+$/, '').slice(0, 40) })), { src: 'csv', kind: 'bia' });
      BC.snote = `Imported ${n} reading${n === 1 ? '' : 's'} (${R.cols.length} columns recognised${R.lbs ? ', weights read as pounds' : ''}${R.dmy ? ', dates read as day/month' : ''}).`;
      if (n) OS.logEvent('scan', 'Scale CSV import', `${n} readings from ${file.name}`, { src: 'file', go: 'bodycomp' });
    } catch (e) { BC.snote = e.message || String(e); }
    OS.render();
  });
  OS.change('bc-su', (el) => { BC.su = el.value === 'lb' ? 'lb' : 'kg'; OS.render(); });
  OS.act('bc-man', (form) => {
    const g = (k) => num(form.elements[k] && form.elements[k].value), m = (k) => { const v = g(k); return v == null ? null : BC.su === 'lb' ? v * LB : v; };
    const w = m('w'), bf = g('bf'); const d = form.elements.d.value;
    if (!d || (!ok(w) && !ok(bf))) { OS.toast('Add the date and at least weight or body fat'); return; }
    if ((ok(w) && (w < 20 || w > 350)) || (ok(bf) && (bf < 2 || bf > 75))) { OS.toast('Check the numbers: one is outside a possible range'); return; }
    const sg = {}; REG.forEach(([k]) => { const l = m(`${k}_lean`), fa = m(`${k}_fat`); if (ok(l) || ok(fa)) sg[k] = { lean: rd(l, 2), fat: rd(fa, 2) }; });
    const x = { d, w: rd(w, 2), bf: rd(bf, 1), smm: rd(m('smm'), 2), water: rd(g('water'), 1), bmc: rd(m('bmc'), 2), vatR: rd(g('vatR'), 0), bmr: rd(g('bmr'), 0), mage: rd(g('mage'), 0), dev: (form.elements.dev.value || '').trim().slice(0, 40) || null };
    if (Object.keys(sg).length) x.seg = sg;
    const n = addBatch([x], { src: 'manual', kind: 'bia' }); BC.lastBatch = null;
    OS.toast(n ? 'Reading saved' : 'A reading from that device on that day is already saved');
  });
  // DEXA
  OS.act('bc-paste', () => { BC.paste = !BC.paste; BC.note = ''; OS.render(); setTimeout(() => { const t = document.getElementById('bc-text'); if (t) t.focus(); }, 0); });
  OS.act('bc-hand', () => { BC.draft = blankDraft(); BC.note = ''; OS.render(); });
  OS.act('bc-text', (form) => { const t = form.elements.t.value || ''; if (t.trim().length < 20) { OS.toast('Paste the report text first'); return; } draftFrom(t, 'text'); OS.render(); });
  OS.change('bc-pdf', async (el) => {
    const file = el.files && el.files[0]; el.value = ''; if (!file) return;
    BC.busy = 'Reading the PDF on this device…'; BC.note = ''; OS.render();
    try {
      const text = await pdfText(await file.arrayBuffer());
      if (!text || text.replace(/\s/g, '').length < 40) throw new Error('No text found in this PDF. Scanned reports are images: paste or type the numbers instead.');
      draftFrom(text, 'pdf');
    } catch (e) { BC.note = e.message || String(e); }
    BC.busy = ''; OS.render();
  });
  OS.act('bc-du', (el) => { BC.du = el.dataset.k === 'lb' ? 'lb' : 'kg'; OS.render(); });
  OS.change('bc-df', (el) => {
    const D = BC.draft; if (!D) return; const k = el.dataset.k;
    let v = el.type === 'number' ? num(el.value) : el.value;
    if (el.dataset.mass && v != null) v = BC.du === 'lb' ? v * LB : v;
    const path = k.split('.'), last = path.pop(), obj = path.reduce((a, p) => (a[p] = a[p] || {}), D); obj[last] = v;
  });
  OS.act('bc-dx', () => { BC.draft = null; BC.note = ''; OS.render(); });
  OS.act('bc-dsave', () => {
    const D = BC.draft; if (!D) return;
    const x = { d: D.d, dev: (D.dev || '').trim().slice(0, 60) || null }; ['w', 'bf', 'fat', 'lean', 'bmc', 'vat', 'vatv', 'ag', 'bmd', 't', 'z'].forEach((k) => { if (ok(D[k])) x[k] = rd(+D[k], { vat: 3, bmd: 3, vatv: 0, bf: 1, t: 1, z: 1 }[k] ?? 2); });
    const sg = {}; REG.forEach(([k]) => { const v = D.seg[k] || {}; if (ok(v.lean) || ok(v.fat)) sg[k] = { lean: ok(v.lean) ? rd(+v.lean, 2) : null, fat: ok(v.fat) ? rd(+v.fat, 2) : null }; }); if (Object.keys(sg).length) x.seg = sg;
    const Dv = derive(x, hOf(OS.state));
    if (!x.d || !/^\d{4}-\d{2}-\d{2}$/.test(x.d)) { OS.toast('Add the scan date'); return; }
    if (!ok(Dv.bf) && !ok(Dv.fat) && !ok(x.w) && !ok(x.bmd)) { OS.toast('Add at least body fat, fat mass, weight or bone density'); return; }
    if ((ok(Dv.bf) && (Dv.bf < 2 || Dv.bf > 75)) || (ok(x.w) && (x.w < 20 || x.w > 350)) || (ok(x.t) && Math.abs(x.t) > 7) || (ok(x.z) && Math.abs(x.z) > 7)) { OS.toast('Check the numbers: one is outside a possible range'); return; }
    OS.update((st) => { ensure(st).scans.push({ id: uid(), at: new Date().toISOString(), src: D.from === 'hand' ? 'manual' : 'file', kind: 'dexa', ...x }); syncProfile(st); }, { render: false });
    BC.draft = null; BC.note = ''; OS.toast('DEXA scan saved'); OS.render();
  });

  // ensure is shared so the twin and the hub see the sample member's scans before this page is opened
  OS.bodycomp = { ensure, derive, parseDexa, pdfText, parseWM, parseBCM, zipEntry, scanHealthXml, groupHealth, parseCSV, csvRows, pairs, sampleScans, state: BC };
  OS.pdfText = pdfText;
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BCI LAB: brain–computer interface design and interfacing, toward full Myo BCI integration ═══
   Interface stack  · sensor → front end → edge processing → link → Myo Neural SDK → pipeline → decoders → intent bus
                      → apps, with consent and safety rails across every layer; device classes from scalp EEG to implants
   Signal lab       · live EEG from an OpenBCI Cyton (Web Serial), a Muse headband (Web Bluetooth, beta), an EDF/EDF+/BDF
                      recording, or a synthetic demo; notch, band-pass, artefact gate, Welch spectrum and band power,
                      every operator timed; electrode map with per-channel signal quality
   Decoder          · an alpha-switch BCI (close your eyes to select) with calibration, a scanning menu, a guided accuracy
                      test and the information transfer rate; no flashing stimuli
   Implant design   · channels, sampling, on-device reduction, radio and power against link and heat budgets
   Myo Neural API   · OS.neural: start, stop, on('features' | 'state' | 'intent' | 'marker'), mark; live event console,
                      stream descriptor, device profiles and formats
   Roadmap & rights · staged path from wellness EEG to implant partners, standards, neural-data rights, boundaries
   Boundaries: no surgical, implant-insertion or do-it-yourself guidance; no stimulation; no diagnosis from EEG.
   Raw EEG stays in memory on this device; only session summaries are saved, and only when you choose. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const TABS = [['stack', 'Interface stack'], ['lab', 'Signal lab'], ['decode', 'Decoder'], ['design', 'Implant design'], ['api', 'Myo Neural API'], ['road', 'Roadmap & rights']];
  const BANDS = [['delta', 'Delta', 1, 4], ['theta', 'Theta', 4, 8], ['alpha', 'Alpha', 8, 13], ['beta', 'Beta', 13, 30], ['gamma', 'Gamma', 30, 45]];
  const SRC = {
    demo: { name: 'Demo signal', sub: '8-channel synthetic EEG with alpha, blinks and mains hum', input: 'Simulated' },
    cyton: { name: 'OpenBCI Cyton', sub: '8 channels at 250 Hz through its USB dongle', input: 'Web Serial' },
    muse: { name: 'Muse headband', sub: '4 channels at 256 Hz', input: 'Bluetooth · beta' },
    file: { name: 'EEG recording', sub: 'EDF, EDF+ or BDF, played through the pipeline', input: 'File' }
  };
  const OPS = [['src', 'Source', 'samples in'], ['notch', 'Notch', 'mains hum and its harmonic'], ['band', 'Band-pass', '1–45 Hz'], ['gate', 'Artefact gate', 'blinks, movement, flat or noisy'], ['spec', 'Spectrum', 'Welch PSD, Hann window'], ['feat', 'Features', 'band power, engagement, alpha'], ['dec', 'Decoder', 'alpha switch → intents'], ['out', 'Intent bus', 'OS.neural events']];
  const MENU = ['Start breathwork', 'Log: feeling calm', 'Log: feeling focused', 'Pause music'];
  const CAL_S = 20, DWELL = 1.0, TRIAL = 5;
  const RADIO = { ble1: ['Bluetooth LE, 1M PHY', 0.7e6], ble2: ['Bluetooth LE, 2M PHY', 1.4e6], nf: ['Near-field or UWB custom link', 20e6], wired: ['Wired (percutaneous connector)', 100e6] };
  const MODES = { raw: 'Raw broadband', lfp: 'Local field potentials (to 1 kHz)', sbp: 'Spike-band power (50 Hz per channel)', spikes: 'Spike events only', intent: 'Decoded intent only' };

  function guessMains() {
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* old browser */ }
    if (/^America\//.test(tz)) return /Argentina|Montevideo|Asuncion|Santiago|La_Paz/.test(tz) ? 50 : 60;
    return /Seoul|Taipei|Manila|Riyadh|Tokyo|Osaka/.test(tz) ? 60 : 50;
  }
  const NS = { tab: 'stack', src: 'demo', mains: guessMains(), scale: 50, view: 'flt', run: null, last: null, eyes: false, speed: 1, file: null, busy: '', listeners: {}, con: [],
    dec: { phase: 'idle', cal: { open: [], closed: [] }, thr: null, sd: null, sep: null, acc: null, closed: false, since: null, lastFire: -9, menu: 0, menuT: 0, picks: [], test: null, conf: 0, phaseT: 0, lastTest: null, lo: null, hi: null },
    design: { ch: 1024, fs: 20000, bits: 10, mode: 'sbp', radio: 'ble2', afe: 6, ebit: 10, proc: 2, area: 4, mah: 100 } };

  /* ── event bus: OS.neural ── */
  function emit(type, e) {
    const msg = { type, ...e };
    if (type !== 'features' || (NS.run && NS.run.nFeat % 4 === 0)) { NS.con.unshift(msg); NS.con = NS.con.slice(0, 14); }
    (NS.listeners[type] || []).forEach((fn) => { try { fn(msg); } catch (err) { console.error('[Myo neural listener]', err); } });
  }

  /* ── DSP: biquads, FFT, Hann ── */
  function biquad(type, fs, f0, Q) {
    const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q);
    let b0, b1, b2; if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; } else { b0 = 1; b1 = -2 * c; b2 = 1; }
    const a0 = 1 + al, B0 = b0 / a0, B1 = b1 / a0, B2 = b2 / a0, A1 = (-2 * c) / a0, A2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = B0 * x + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }
  const hann = (N) => { const w = new Float64Array(N); let u = 0; for (let k = 0; k < N; k++) { w[k] = 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (N - 1)); u += w[k] * w[k]; } return { w, u }; };
  function chain(fs) { const m = NS.mains; return { x0: null, me: 0, hp: biquad('hp', fs, 1, 0.7071), n1: biquad('notch', fs, m, 25), n2: 2 * m < fs * 0.47 ? biquad('notch', fs, 2 * m, 25) : null, lp: biquad('lp', fs, Math.min(45, fs * 0.45), 0.7071) }; }
  const clean = (l) => String(l || '').replace(/^EEG\s+/i, '').replace(/[-–/].*$/, '').trim() || 'Ch';

  /* ── the session ── */
  function session(src, fs, labels, extra = {}) {
    const n = labels.length, cap = Math.round(fs * 10), N = fs > 300 ? 1024 : 512;
    return { src, fs, labels, n, cap, w: 0, total: 0, t0: performance.now(), wall0: Date.now(), raw: labels.map(() => new Float32Array(cap)), flt: labels.map(() => new Float32Array(cap)),
      chain: labels.map(() => chain(fs)), N, win: hann(N), psd: labels.map(() => new Float64Array(N / 2 + 1)), nFeat: 0, sinceFeat: 0,
      q: labels.map(() => ({ s: 'wait', why: 'Starting' })), bands: null, rel: null, eng: null, alpha: null, blinks: [], lastBlink: -9, dropped: 0, lastNum: null, marks: [], featLog: [],
      stats: Object.fromEntries(OPS.map(([k]) => [k, { n: 0, sum: 0, lat: [] }])), stop: [], note: '', sum: { n: 0, rel: [0, 0, 0, 0, 0], eng: 0, q: 0 }, raf: null, lastGen: null, carry: 0, ...extra };
  }
  const stat = (S, k, ms, n = 1) => { const x = S.stats[k]; x.n += n; x.sum += ms; x.lat.push(ms); if (x.lat.length > 200) x.lat.shift(); };
  function pushBlock(S, frames) {
    const m = frames.length; if (!m) return;
    const w0 = S.w, cap = S.cap; let t = performance.now();
    stat(S, 'src', 0, m);
    const tmp = [];
    for (let c = 0; c < S.n; c++) {
      const C = S.chain[c], col = new Float32Array(m), R = S.raw[c];
      for (let k = 0; k < m; k++) { const x = frames[k][c] || 0; R[(w0 + k) % cap] = x; if (C.x0 == null) C.x0 = x; const a = C.hp(x - C.x0); let b = C.n1(a); if (C.n2) b = C.n2(b); const d = a - b; C.me = C.me * 0.998 + d * d * 0.002; col[k] = b; }
      tmp.push(col);
    }
    stat(S, 'notch', performance.now() - t, m); t = performance.now();
    for (let c = 0; c < S.n; c++) { const C = S.chain[c], col = tmp[c], F = S.flt[c]; for (let k = 0; k < m; k++) F[(w0 + k) % cap] = C.lp(col[k]); }
    stat(S, 'band', performance.now() - t, m);
    S.w = (w0 + m) % cap; S.total += m; S.sinceFeat += m;
    const hop = Math.round(S.fs / 4);
    while (S.sinceFeat >= hop) { S.sinceFeat -= hop; if (S.total >= S.N) features(S); }
  }
  const at = (S, arr, back) => arr[(S.w - 1 - back + S.cap * 4) % S.cap];
  function features(S) {
    let t = performance.now();
    const L1 = Math.min(S.cap, Math.round(S.fs)), tt = S.total / S.fs;
    for (let c = 0; c < S.n; c++) {
      let s2 = 0, hi = -Infinity, lo = Infinity; for (let k = 0; k < L1; k++) { const v = at(S, S.flt[c], k); s2 += v * v; if (v > hi) hi = v; if (v < lo) lo = v; }
      const rms = Math.sqrt(s2 / L1), hum = Math.sqrt(S.chain[c].me);
      S.q[c] = tt < 2 ? { s: 'wait', why: 'Settling' } : rms < 0.3 ? { s: 'poor', why: 'Flat: check contact' } : rms > 80 ? { s: 'poor', why: 'Very noisy' } : hi - lo > 150 ? { s: 'fair', why: 'Blink or movement' } : hum > 15 ? { s: 'fair', why: 'Mains interference' } : { s: 'good', why: 'Clean' };
    }
    const fr = S.labels.map((l, c) => (/^(Fp|AF|F\d|Fz)/i.test(l) ? c : -1)).filter((c) => c >= 0);
    // blinks: a large, brief swing on the frontal channels (peak to peak over half a second)
    if (fr.length && tt > 2) { let p2p = 0; const L = Math.round(S.fs / 2); fr.forEach((c) => { let hi = -Infinity, lo = Infinity; for (let k = 0; k < L; k++) { const v = at(S, S.flt[c], k); if (v > hi) hi = v; if (v < lo) lo = v; } p2p = Math.max(p2p, hi - lo); }); if (p2p > 110 && tt - S.lastBlink > 0.6) { S.lastBlink = tt; S.blinks.push(tt); } }
    S.blinks = S.blinks.filter((b) => tt - b < 60);
    stat(S, 'gate', performance.now() - t); t = performance.now();
    const N = S.N, re = new Float64Array(N), im = new Float64Array(N), df = S.fs / N, A = S.nFeat ? 0.35 : 1;
    for (let c = 0; c < S.n; c++) {
      for (let k = 0; k < N; k++) { re[k] = at(S, S.flt[c], N - 1 - k) * S.win.w[k]; im[k] = 0; }
      fft(re, im);
      const P = S.psd[c];
      for (let k = 0; k <= N / 2; k++) { const p = ((re[k] * re[k] + im[k] * im[k]) / (S.fs * S.win.u)) * (k && k < N / 2 ? 2 : 1); P[k] = P[k] * (1 - A) + p * A; }
    }
    stat(S, 'spec', performance.now() - t); t = performance.now();
    const bp = S.labels.map((_, c) => BANDS.map(([, , lo, hi]) => { let s = 0; for (let k = Math.ceil(lo / df); k * df < hi && k <= N / 2; k++) s += S.psd[c][k] * df; return s; }));
    const good = S.q.map((q, c) => (q.s === 'good' || q.s === 'fair' ? c : -1)).filter((c) => c >= 0), use = good.length ? good : S.labels.map((_, c) => c);
    const mean = BANDS.map((_, b) => use.reduce((a, c) => a + bp[c][b], 0) / use.length), tot = mean.reduce((a, b) => a + b, 0) || 1;
    S.bands = bp; S.rel = mean.map((v) => v / tot); S.eng = mean[3] / (mean[1] + mean[2] || 1);
    const post = S.labels.map((l, c) => (/^(O|PO|P\d|Pz|TP|T5|T6)/i.test(l) ? c : -1)).filter((c) => c >= 0), pc = post.length ? post : use;
    S.alpha = Math.log10(pc.reduce((a, c) => a + bp[c][2], 0) / pc.length + 1e-9);
    if (tt > 3) { S.sum.n++; S.sum.rel = S.sum.rel.map((v, i) => v + S.rel[i]); S.sum.eng += S.eng; S.sum.q += good.length / S.n; }
    S.nFeat++;
    if (S.nFeat % 4 === 0 && S.featLog.length < 7200) S.featLog.push([+tt.toFixed(2), ...S.rel.map((v) => +v.toFixed(4)), +S.eng.toFixed(4), +S.alpha.toFixed(4), good.length]);
    stat(S, 'feat', performance.now() - t); t = performance.now();
    decode(S);
    stat(S, 'dec', performance.now() - t); t = performance.now();
    emit('features', { t: +tt.toFixed(2), rel: Object.fromEntries(BANDS.map(([k], i) => [k, +S.rel[i].toFixed(3)])), engagement: +S.eng.toFixed(3), quality: S.q.map((q) => q.s) });
    stat(S, 'out', performance.now() - t);
  }

  /* ── alpha-switch decoder ── */
  let AC = null;
  function beep(fq, d) {
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = fq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.05); } catch { /* no audio */ }
  }
  const demoFollow = (want, delay = 600, sure = false) => { const S = NS.run; if (!S || S.src !== 'demo') return; setTimeout(() => { NS.eyes = sure || Math.random() < 0.9 ? !!want : !want; }, delay); };
  function startCal() {
    const S = NS.run, D = NS.dec; if (!S) return;
    Object.assign(D, { phase: 'cal-open', cal: { open: [], closed: [] }, phaseT: S.total / S.fs, thr: null, test: null });
    beep(440, 0.3); demoFollow(false, 0); OS.render();
  }
  function finishCal(S) {
    const D = NS.dec, o = D.cal.open, c = D.cal.closed;
    const mean = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1), sdv = (x, m) => Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, x.length - 1));
    const mo = mean(o), mc = mean(c), sd = Math.sqrt((sdv(o, mo) ** 2 + sdv(c, mc) ** 2) / 2) || 0.05;
    Object.assign(D, { thr: (mo + mc) / 2, sd, sep: (mc - mo) / sd, lo: mo - 2 * sd, hi: mc + 2 * sd, menuT: S.total / S.fs, closed: false, lastFire: S.total / S.fs + 1.5 });
    D.acc = (o.filter((v) => v < D.thr).length + c.filter((v) => v >= D.thr).length) / (o.length + c.length || 1);
    D.phase = D.sep >= 1 ? 'ready' : 'weak';
    demoFollow(false, 0); beep(660, 0.15); setTimeout(() => beep(880, 0.15), 180);
    emit('calibrated', { threshold: +D.thr.toFixed(3), separation: +D.sep.toFixed(2), accuracy: +D.acc.toFixed(2) });
    if (OS.current === 'bci') OS.render();
  }
  const bitsPer = (P, N = 2) => (P <= 1 / N ? 0 : P >= 1 ? Math.log2(N) : Math.log2(N) + P * Math.log2(P) + (1 - P) * Math.log2((1 - P) / (N - 1)));
  function startTest() {
    const S = NS.run, D = NS.dec; if (!S || D.thr == null) return;
    const tr = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0].sort(() => Math.random() - 0.5);
    D.test = { trials: tr, i: -1, res: [], votes: [], t0: 0 }; D.phase = 'test'; nextTrial(S); OS.render();
  }
  function nextTrial(S) {
    const D = NS.dec, T = D.test; T.i++; T.votes = [];
    if (T.i >= T.trials.length) {
      const P = T.res.filter(Boolean).length / T.res.length; D.lastTest = { P, itr: (bitsPer(P) * 60) / TRIAL, n: T.res.length, at: Date.now() };
      D.test = null; D.phase = 'ready'; D.lastFire = S.total / S.fs + 1.5; demoFollow(false, 0); beep(880, 0.12); setTimeout(() => beep(880, 0.12), 160);
      emit('test', { accuracy: +P.toFixed(2), itrBitsPerMin: +D.lastTest.itr.toFixed(1), trials: D.lastTest.n });
      if (OS.current === 'bci') OS.render(); return;
    }
    T.t0 = S.total / S.fs; const want = T.trials[T.i]; beep(want ? 880 : 440, 0.3); demoFollow(want);
  }
  function decode(S) {
    const D = NS.dec, t = S.total / S.fs, a = S.alpha;
    if (D.phase === 'cal-open' || D.phase === 'cal-closed') {
      const el = t - D.phaseT; if (el > 3) (D.phase === 'cal-open' ? D.cal.open : D.cal.closed).push(a);
      if (el >= CAL_S) { if (D.phase === 'cal-open') { D.phase = 'cal-closed'; D.phaseT = t; beep(880, 0.3); demoFollow(true, 600, true); } else finishCal(S); }
      return;
    }
    if (D.thr == null) return;
    const h = D.sd * 0.3, was = D.closed;
    D.closed = was ? a > D.thr - h : a > D.thr + h;
    D.conf = 1 / (1 + Math.exp((-2 * Math.abs(a - D.thr)) / (D.sd || 0.1)));
    if (D.closed && !was) D.since = t; if (!D.closed) D.since = null;
    if (D.closed !== was) emit('state', { t: +t.toFixed(2), state: D.closed ? 'eyes-closed' : 'eyes-open', confidence: +D.conf.toFixed(2) });
    if (D.phase === 'ready') {
      if (D.closed && D.since != null && t - D.since >= DWELL && t - D.lastFire > 2.5) {
        D.lastFire = t; const opt = MENU[D.menu]; D.picks.unshift({ at: Date.now(), opt }); D.picks = D.picks.slice(0, 6);
        emit('intent', { t: +t.toFixed(2), kind: 'select', target: opt, confidence: +D.conf.toFixed(2), dwellMs: DWELL * 1000, decoder: 'alpha-switch' }); beep(660, 0.12);
      }
      if (!D.closed && t - D.menuT > 2.5) { D.menu = (D.menu + 1) % MENU.length; D.menuT = t; }
    }
    if (D.phase === 'test' && D.test) { const T = D.test, el = t - T.t0; if (el >= 1.5) T.votes.push(D.closed ? 1 : 0); if (el >= TRIAL) { const v = T.votes.reduce((x, y) => x + y, 0) / (T.votes.length || 1) >= 0.5 ? 1 : 0; T.res.push(v === T.trials[T.i]); nextTrial(S); } }
  }

  /* ── sources ── */
  function pinkGen() { let b0 = 0, b1 = 0, b2 = 0; return () => { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; return (0.35 * b0 + 0.8 * b1 + b2 + w * 0.1848) * 0.5; }; }
  function demoGen(fs) {
    const L = ['Fp1', 'Fp2', 'C3', 'C4', 'P3', 'P4', 'O1', 'O2'], AW = [0.12, 0.12, 0.35, 0.35, 0.7, 0.7, 1, 1], BW = [1, 1, 0.18, 0.18, 0.06, 0.06, 0.03, 0.03];
    const PH = L.map(() => Math.random() * 6.28), pk = L.map(() => pinkGen());
    let t = 0, amp = 4, nextBlink = 2 + Math.random() * 3, blinkT = -9, was = false;
    return { labels: L, next(n) {
      const out = [];
      for (let k = 0; k < n; k++) {
        t += 1 / fs; amp += ((NS.eyes ? 24 : 4) - amp) / (0.35 * fs);
        if (NS.eyes !== was) { was = NS.eyes; blinkT = t; }
        if (!NS.eyes && t > nextBlink) { blinkT = t; nextBlink = t + 2 + Math.random() * 4; }
        const bl = 130 * Math.exp(-(((t - blinkT - 0.15) / 0.07) ** 2)), am = 1 + 0.35 * Math.sin(2 * Math.PI * 0.4 * t), fr = new Float32Array(8);
        for (let c = 0; c < 8; c++) fr[c] = 6 * pk[c]() + amp * am * AW[c] * Math.sin(2 * Math.PI * 10.2 * t + PH[c]) + 1.6 * Math.sin(2 * Math.PI * 21 * t + 2 * PH[c]) + bl * BW[c] + 8 * Math.sin(2 * Math.PI * NS.mains * t) + 40;
        out.push(fr);
      }
      return out;
    } };
  }
  const CY_SCALE = (4.5 / 24 / (2 ** 23 - 1)) * 1e6;
  function parseCyton(m, S) {
    const frames = []; let i = 0;
    while (i + 33 <= m.length) {
      if (m[i] !== 0xa0 || (m[i + 32] & 0xf0) !== 0xc0) { i++; continue; }
      const sn = m[i + 1]; if (S.lastNum != null) S.dropped += (sn - S.lastNum - 1 + 256) % 256; S.lastNum = sn;
      const fr = new Float32Array(8); for (let c = 0; c < 8; c++) { const b = i + 2 + 3 * c; let v = (m[b] << 16) | (m[b + 1] << 8) | m[b + 2]; if (v & 0x800000) v -= 0x1000000; fr[c] = v * CY_SCALE; }
      frames.push(fr); i += 33;
    }
    return { frames, rest: m.slice(i) };
  }
  async function startCyton() {
    if (!('serial' in navigator)) throw new Error('Web Serial needs Chrome or Edge on a computer.');
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: 115200 });
    const S = session('cyton', 250, ['Fp1', 'Fp2', 'C3', 'C4', 'P7', 'P8', 'O1', 'O2']);
    const writer = port.writable.getWriter(), enc = new TextEncoder(), send = (c) => writer.write(enc.encode(c)).catch(() => {});
    const reader = port.readable.getReader(); let alive = true, pend = new Uint8Array(0);
    (async () => {
      try { while (alive) { const { value, done } = await reader.read(); if (done) break; if (!value) continue; const m = new Uint8Array(pend.length + value.length); m.set(pend); m.set(value, pend.length); const r = parseCyton(m, S); pend = r.rest.length > 4096 ? r.rest.slice(-66) : r.rest; if (r.frames.length) pushBlock(S, r.frames); } }
      catch (e) { if (alive) S.note = `Serial: ${e.message || e}`; }
    })();
    send('v'); setTimeout(() => { if (alive) { send('b'); S.note = 'Streaming from the board'; } }, 1500);
    S.note = 'Resetting the board…';
    S.stop.push(async () => { alive = false; await send('s'); try { await reader.cancel(); } catch { /* closed */ } try { reader.releaseLock(); writer.releaseLock(); await port.close(); } catch { /* closed */ } });
    return S;
  }
  const MU = { svc: 0xfe8d, ctrl: '273e0001-4c4d-454d-96be-f03bac821358', eeg: ['273e0003', '273e0004', '273e0005', '273e0006'].map((x) => `${x}-4c4d-454d-96be-f03bac821358`), labels: ['TP9', 'AF7', 'AF8', 'TP10'] };
  function unpack12(b) { const o = []; for (let i = 0; i < b.length; i++) { if (i % 3 === 0) o.push((b[i] << 4) | (b[i + 1] >> 4)); else { o.push(((b[i] & 0xf) << 8) | b[i + 1]); i++; } } return o; }
  async function startMuse() {
    if (!navigator.bluetooth) throw new Error('Web Bluetooth needs Chrome or Edge on Android, Windows, macOS or ChromeOS.');
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [MU.svc] }] });
    const g = await dev.gatt.connect(), svc = await g.getPrimaryService(MU.svc), ctrl = await svc.getCharacteristic(MU.ctrl);
    const cmd = (c) => { const e = new TextEncoder().encode(`X${c}\n`); e[0] = e.length - 1; return ctrl.writeValue(e); };
    const S = session('muse', 256, MU.labels), Q = MU.labels.map(() => []);
    const drain = () => { const k = Math.min(...Q.map((q) => q.length)); if (!k) return; const frames = []; for (let i = 0; i < k; i++) { const fr = new Float32Array(4); for (let c = 0; c < 4; c++) fr[c] = Q[c][i]; frames.push(fr); } Q.forEach((q) => q.splice(0, k)); pushBlock(S, frames); };
    for (let c = 0; c < 4; c++) {
      const ch = await svc.getCharacteristic(MU.eeg[c]);
      ch.addEventListener('characteristicvaluechanged', (ev) => { const dv = ev.target.value; Q[c].push(...unpack12(new Uint8Array(dv.buffer, dv.byteOffset + 2, dv.byteLength - 2)).map((v) => 0.48828125 * (v - 0x800))); drain(); });
      await ch.startNotifications();
    }
    await cmd('h'); await cmd('p21'); await cmd('s'); await cmd('d');
    S.note = 'Streaming from the headband';
    dev.addEventListener('gattserverdisconnected', () => { S.note = 'Headband disconnected'; });
    S.stop.push(async () => { try { await cmd('h'); } catch { /* gone */ } try { dev.gatt.disconnect(); } catch { /* gone */ } });
    return S;
  }
  function parseEDF(buf, name = 'recording') {
    const u8 = new Uint8Array(buf); if (u8.length < 256) throw new Error('This file is too small to be EDF or BDF.');
    const A = (o, n) => String.fromCharCode(...u8.subarray(o, o + n)).trim();
    const bdf = u8[0] === 255, ns = parseInt(A(252, 4), 10), hb = parseInt(A(184, 8), 10), nRec0 = parseInt(A(236, 8), 10), dur = parseFloat(A(244, 8)) || 1;
    if (!(ns > 0 && ns < 512) || hb !== 256 * (ns + 1)) throw new Error('This does not look like an EDF or BDF file.');
    let o = 256; const fld = (len) => { const a = []; for (let i = 0; i < ns; i++) { a.push(A(o, len)); o += len; } return a; };
    const labels = fld(16); fld(80); const dim = fld(8), pmin = fld(8).map(Number), pmax = fld(8).map(Number), dmin = fld(8).map(Number), dmax = fld(8).map(Number); fld(80); const nsamp = fld(8).map(Number);
    const bps = bdf ? 3 : 2, rec = nsamp.reduce((a, b) => a + b, 0) * bps, avail = Math.floor((u8.length - hb) / rec), nRec = nRec0 > 0 ? Math.min(nRec0, avail) : avail;
    if (nRec < 1) throw new Error('This file has a header but no data records.');
    const rate = nsamp.map((n) => n / dur), sig = labels.map((l, i) => i).filter((i) => !/annotation|status/i.test(labels[i]) && rate[i] >= 100);
    if (!sig.length) throw new Error('No EEG-rate signals (100 Hz or faster) in this file.');
    const cnt = {}; sig.forEach((i) => { cnt[rate[i]] = (cnt[rate[i]] || 0) + 1; });
    const fs = +Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0], keep = sig.filter((i) => rate[i] === fs).slice(0, 32), maxRec = Math.min(nRec, Math.ceil(3600 / dur));
    const unitK = (d) => { const x = d.toLowerCase(); return x === 'v' ? 1e6 : x === 'mv' ? 1000 : x === 'nv' ? 0.001 : 1; };
    const offs = []; let p = 0; nsamp.forEach((n) => { offs.push(p); p += n * bps; });
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), per = nsamp[keep[0]];
    const data = keep.map((i) => {
      const g = (pmax[i] - pmin[i]) / (dmax[i] - dmin[i] || 1), off = pmin[i] - g * dmin[i], k = unitK(dim[i]), n = nsamp[i], out = new Float32Array(maxRec * per);
      for (let r = 0; r < maxRec; r++) { const base = hb + r * rec + offs[i]; for (let s = 0; s < n; s++) { let v; if (bdf) { const b = base + s * 3; v = u8[b] | (u8[b + 1] << 8) | (u8[b + 2] << 16); if (v & 0x800000) v -= 0x1000000; } else v = dv.getInt16(base + s * 2, true); out[r * n + s] = (v * g + off) * k; } }
      return out;
    });
    return { name, labels: keep.map((i) => clean(labels[i]) || `Ch${i + 1}`), fs, data, seconds: maxRec * dur, bdf, start: `${A(168, 8)} ${A(176, 8)}` };
  }

  /* ── run, stop, save ── */
  async function start(kind) {
    if (NS.run) await stop(false);
    let S;
    if (kind === 'demo') { const G = demoGen(256); S = session('demo', 256, G.labels, { gen: G }); NS.eyes = false; }
    else if (kind === 'cyton') S = await startCyton();
    else if (kind === 'muse') S = await startMuse();
    else if (kind === 'file' && NS.file) S = session('file', NS.file.fs, NS.file.labels, { fileData: NS.file, pos: 0, fileName: NS.file.name });
    else if (kind && kind.arrayBuffer) { NS.file = parseEDF(await kind.arrayBuffer(), kind.name); S = session('file', NS.file.fs, NS.file.labels, { fileData: NS.file, pos: 0, fileName: NS.file.name }); }
    else throw new Error('Unknown source');
    NS.src = S.src; NS.run = S; NS.last = null; NS.dec.phase = NS.dec.thr != null ? 'ready' : 'idle'; NS.dec.test = null;
    emit('started', { source: S.src, channels: S.labels, sampleRate: S.fs });
    if (OS.current === 'bci') OS.render();
    if ((S.gen || S.fileData) && !S.pump) { S.pump = setInterval(() => pump(S), 40); S.stop.push(() => clearInterval(S.pump)); }
    if (!S.raf) S.raf = requestAnimationFrame(loop);
    return S;
  }
  function summaryOf(S) {
    const n = S.sum.n || 1;
    return { at: new Date().toISOString(), src: S.src, dur: Math.round(S.total / S.fs), ch: S.n, fs: S.fs, rel: Object.fromEntries(BANDS.map(([k], i) => [k, +(S.sum.rel[i] / n).toFixed(3)])), eng: +(S.sum.eng / n).toFixed(3), q: Math.round((S.sum.q / n) * 100), blinks: S.blinks.length, file: S.fileName || null, test: NS.dec.lastTest ? { acc: Math.round(NS.dec.lastTest.P * 100), itr: +NS.dec.lastTest.itr.toFixed(1) } : null, featLog: S.featLog, labels: S.labels };
  }
  async function stop(render = true) {
    const S = NS.run; if (!S) return;
    NS.run = null; cancelAnimationFrame(S.raf);
    for (const f of S.stop) { try { await f(); } catch { /* device already gone */ } }
    if (S.sum.n) NS.last = summaryOf(S);
    if (NS.dec.phase !== 'ready' && NS.dec.phase !== 'weak') NS.dec.phase = NS.dec.thr != null ? 'ready' : 'idle';
    NS.dec.test = null; NS.eyes = false;
    emit('stopped', { source: S.src, seconds: Math.round(S.total / S.fs) });
    if (render && OS.current === 'bci') OS.render();
  }
  // demo and file sources run on a timer so the pipeline keeps real time even when drawing slows or the tab is hidden
  function pump(S) {
    if (NS.run !== S) return;
    const now = performance.now(), dt = S.lastGen == null ? 0.04 : Math.min(1, (now - S.lastGen) / 1000); S.lastGen = now;
    const want = dt * S.fs * (S.fileData ? NS.speed : 1) + S.carry, n = Math.floor(want); S.carry = want - n;
    if (n <= 0) return;
    if (S.gen) { pushBlock(S, S.gen.next(n)); return; }
    const F = S.fileData, len = F.data[0].length, k = Math.min(n, len - S.pos), frames = [];
    for (let i = 0; i < k; i++) { const fr = new Float32Array(S.n); for (let c = 0; c < S.n; c++) fr[c] = F.data[c][S.pos + i]; frames.push(fr); }
    S.pos += k; pushBlock(S, frames);
    if (S.pos >= len) { S.note = 'End of recording'; stop(); }
  }
  function loop() {
    const S = NS.run; if (!S) return;
    const now = performance.now();
    draw(S); if (now - (S.lastUi || 0) > 200) { S.lastUi = now; readouts(S); }
    S.raf = requestAnimationFrame(loop);
  }

  /* ── drawing ── */
  const cssv = (el, k, d) => (getComputedStyle(el).getPropertyValue(k) || '').trim() || d;
  function sizeCv(cv) { const r = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return [g, w, h]; }
  function draw(S) {
    const tr = document.getElementById('bci-tr'), sp = document.getElementById('bci-sp');
    if (tr && tr.clientWidth) {
      const [g, W, H] = sizeCv(tr), lanes = S.n, lh = H / lanes, ns = Math.min(S.cap, Math.round(5 * S.fs)), src = NS.view === 'raw' ? S.raw : S.flt, x0 = 46;
      const ink = cssv(tr, '--bci-ink', '#223'), mute = cssv(tr, '--muted', '#889'), line = cssv(tr, '--line', '#ddd');
      g.clearRect(0, 0, W, H); g.font = '11px ui-monospace, monospace'; g.textBaseline = 'middle';
      const step = Math.max(1, Math.floor(ns / ((W - x0) * 1.5)));
      for (let c = 0; c < lanes; c++) {
        const y0 = lh * (c + 0.5); g.strokeStyle = line; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(W, y0); g.stroke();
        g.fillStyle = mute; g.fillText(S.labels[c], 4, y0);
        let mean = 0; if (NS.view === 'raw') { for (let k = 0; k < ns; k += step) mean += at(S, src[c], k); mean /= Math.ceil(ns / step); }
        g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath();
        for (let k = 0; k < ns; k += step) { const v = at(S, src[c], ns - 1 - k) - mean, x = x0 + (k / ns) * (W - x0), y = y0 - clamp(v / NS.scale, -1.2, 1.2) * (lh / 2) * 0.9; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
      g.fillStyle = mute; g.textBaseline = 'alphabetic'; g.fillText('5 s ago', x0, H - 3); g.textAlign = 'right'; g.fillText('now', W - 2, H - 3); g.textAlign = 'left';
    }
    if (sp && sp.clientWidth && S.nFeat) {
      const [g, W, H] = sizeCv(sp), L = 40, R = 8, T = 18, B = 22, df = S.fs / S.N, c1 = cssv(sp, '--bci-c1', '#2a78d6'), mute = cssv(sp, '--muted', '#889'), line = cssv(sp, '--line', '#ddd'), band = cssv(sp, '--card-2', '#f3f4f7');
      g.clearRect(0, 0, W, H); g.font = '11px system-ui, sans-serif';
      const X = (f) => L + ((f - 1) / 44) * (W - L - R);
      const good = S.q.map((q, c) => (q.s === 'good' || q.s === 'fair' ? c : -1)).filter((c) => c >= 0), use = good.length ? good : S.labels.map((_, c) => c);
      const P = []; for (let k = Math.ceil(1 / df); k * df <= 45; k++) P.push([k * df, Math.log10(use.reduce((a, c) => a + S.psd[c][k], 0) / use.length + 1e-6)]);
      let lo = Math.floor(Math.min(...P.map((p) => p[1]))), hi = Math.ceil(Math.max(...P.map((p) => p[1]))); if (hi - lo < 2) hi = lo + 2;
      const Y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
      BANDS.forEach(([, n, a, b], i) => { if (i % 2 === 0) { g.fillStyle = band; g.fillRect(X(a), T, X(b) - X(a), H - T - B); } g.fillStyle = mute; g.textAlign = 'center'; g.fillText(n, (X(a) + X(b)) / 2, 12); });
      g.strokeStyle = line; g.fillStyle = mute; g.textAlign = 'right';
      for (let v = lo; v <= hi; v++) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); g.fillText(v === 0 ? '1' : `10${v < 0 ? '⁻' : ''}${String(Math.abs(v)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`, L - 4, Y(v) + 4); }
      g.textAlign = 'center'; [1, 10, 20, 30].forEach((fq) => g.fillText(`${fq}`, X(fq), H - 6)); g.textAlign = 'right'; g.fillText('45 Hz', W - R, H - 6);
      g.strokeStyle = c1; g.lineWidth = 2; g.beginPath(); P.forEach(([fq, v], i) => (i ? g.lineTo(X(fq), Y(v)) : g.moveTo(X(fq), Y(v)))); g.stroke();
      g.textAlign = 'left';
    }
  }
  const p95 = (a) => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * 0.95))]; };
  const ms = (v) => (v < 0.1 ? '<0.1 ms' : `${v.toFixed(v < 1 ? 2 : 1)} ms`);
  function readouts(S) {
    const el = (id) => document.getElementById(id), set = (id, v) => { const e = el(id); if (e && e.textContent !== v) e.textContent = v; };
    const secs = (performance.now() - S.t0) / 1000;
    OPS.forEach(([k]) => { const x = S.stats[k], n = document.querySelector(`.bci [data-op="${k}"]`); if (!n) return; n.classList.toggle('st-on', x.n > 0); const s = n.querySelector('.st-op-s'); if (s) s.textContent = x.n ? `${Math.round(x.n / secs)}/s · avg ${ms(x.sum / x.n)} · p95 ${ms(p95(x.lat))}` : 'waiting'; });
    if (S.rel) {
      set('bci-eng', S.eng.toFixed(2)); set('bci-alpha', `${Math.round(S.rel[2] * 100)}%`); set('bci-blink', String(S.blinks.length)); set('bci-rate', `${Math.round(S.total / Math.max(0.5, secs))}`);
      BANDS.forEach(([k], i) => { const b = el(`bci-b-${k}`); if (b) { b.style.width = `${(S.rel[i] * 100).toFixed(1)}%`; set(`bci-bv-${k}`, `${Math.round(S.rel[i] * 100)}%`); } });
    }
    set('bci-time', `${Math.floor(S.total / S.fs / 60)}:${String(Math.floor((S.total / S.fs) % 60)).padStart(2, '0')}`); set('bci-drop', String(S.dropped)); set('bci-note', S.note || '');
    S.q.forEach((q, c) => { const d = el(`bci-q-${c}`); if (d) { d.className = `bci-q ${q.s}`; d.title = q.why; } const e = el(`bci-e-${c}`); if (e) e.setAttribute('class', `bci-el ${q.s}`); });
    const qs = el('bci-qsum'); if (qs) { const g = S.q.filter((q) => q.s === 'good').length; set('bci-qsum', `${g} of ${S.n} channels clean${S.q.find((q) => q.s !== 'good' && q.s !== 'wait') ? ` · ${S.q.map((q, c) => (q.s !== 'good' && q.s !== 'wait' ? `${S.labels[c]}: ${q.why.toLowerCase()}` : '')).filter(Boolean).slice(0, 3).join(', ')}` : ''}`); }
    const D = NS.dec;
    if (el('bci-dstate')) {
      const cal = D.phase === 'cal-open' || D.phase === 'cal-closed', tl = cal ? Math.max(0, Math.ceil(CAL_S - (S.total / S.fs - D.phaseT))) : 0;
      set('bci-dstate', cal ? (D.phase === 'cal-open' ? `Keep your eyes open · ${tl} s` : `Close your eyes and relax · ${tl} s`) : D.thr == null ? 'Not calibrated' : D.closed ? 'Eyes closed' : 'Eyes open');
      const st = el('bci-dstate'); st.classList.toggle('on', !!D.closed);
      set('bci-conf', D.thr == null ? '' : `${Math.round(D.conf * 100)}% confident`);
      const mk = el('bci-mk'); if (mk && D.lo != null && S.alpha != null) mk.style.left = `${clamp(((S.alpha - D.lo) / (D.hi - D.lo)) * 100, 0, 100)}%`;
      document.querySelectorAll('.bci-menu li').forEach((li, i) => li.classList.toggle('on', i === D.menu && D.phase === 'ready'));
      if (D.test) set('bci-tst', `Trial ${D.test.i + 1} of ${D.test.trials.length} · ${D.test.trials[D.test.i] ? 'high tone: close your eyes' : 'low tone: keep your eyes open'}`);
      const pk = el('bci-picks'); if (pk) { const h = D.picks.map((p) => `<li><b>${esc(p.opt)}</b> <span class="muted small">${new Date(p.at).toLocaleTimeString()}</span></li>`).join(''); if (pk.innerHTML !== h) pk.innerHTML = h; }
    }
    const con = el('bci-con'); if (con) { const t = NS.con.map((m) => JSON.stringify(m)).join('\n'); if (con.textContent !== t) con.textContent = t; }
  }

  /* ── pages ── */
  const LAYERS = [
    ['Sensors', 'Electrodes on the scalp, in the ear, on muscle, inside a blood vessel, on the brain surface or in the cortex.', 'live', 'Scalp EEG today; implanted sensors only through partners in approved trials'],
    ['Analog front end', 'Amplifies microvolt signals, filters them and digitises them, close to the electrodes.', 'partner', 'Inside the headset or implant, set by its maker'],
    ['Edge processing', 'Shrinks the data before the radio: spike detection, band power, or decoded output on the device.', 'design', 'Sized in Implant design; Myo specifies, partners build'],
    ['Link', 'Moves data off the body: USB dongle, Bluetooth Low Energy, or near-field links for implants.', 'live', 'Web Serial and Web Bluetooth in this app'],
    ['Myo Neural SDK', 'Device profiles, time-stamped streams, event markers, signal quality and the session lifecycle.', 'live', 'OS.neural in this app'],
    ['Signal pipeline', 'Notch, band-pass, artefact gate, spectrum and band power, each step timed.', 'live', 'Signal lab'],
    ['Decoders', 'Turn features into states (calm, focus) or intents (select, move), calibrated per person and session.', 'live', 'Alpha switch today; motor imagery and muscle gestures next'],
    ['Intent bus', 'Consented, rate-limited events that apps subscribe to. Never raw signals.', 'live', "OS.neural.on('intent')"],
    ['Apps', 'Focus primers before training, breathwork and sleep wind-down, mobility devices, communication.', 'planned', 'Mind, Recovery, Training, Augment']
  ];
  const STATUS = { live: ['good', 'In Myo'], design: ['warn', 'Design tool'], partner: ['muted', 'Device maker'], planned: ['muted', 'Planned'], trial: ['muted', 'Partner trials only'], beta: ['warn', 'Beta'] };
  const CLASSES = [
    ['Scalp EEG headband or cap', 'On the head', '4–64', '250–1,000 Hz', 'Band power; slow choices (one every few seconds)', 'live'],
    ['Ear-EEG', 'In or around the ear', '2–8', '250–500 Hz', 'Band power, sleep, attention', 'planned'],
    ['Surface EMG', 'On the forearm or limb', '8–16', '1–2 kHz', 'Gestures and prosthesis control', 'planned'],
    ['fNIRS', 'On the forehead', '8–32', '~10 Hz', 'Blood-oxygen changes in the cortex', 'planned'],
    ['Endovascular electrodes', 'Inside a vein beside the motor cortex', '~16', '~2 kHz', 'Click and select, for people with paralysis', 'trial'],
    ['Surface ECoG (thin film)', 'On the brain surface', '64–1,024+', '1–2 kHz', 'Speech and movement decoding in research', 'trial'],
    ['Intracortical arrays', 'In the cortex', '96–1,024+', '20–30 kHz', 'Cursor, typing and robotic-arm control', 'trial']
  ];
  const POS = { FP1: [-0.3, -0.9], FP2: [0.3, -0.9], FPZ: [0, -0.95], AF7: [-0.6, -0.74], AF3: [-0.3, -0.72], AF4: [0.3, -0.72], AF8: [0.6, -0.74], F7: [-0.8, -0.5], F3: [-0.4, -0.48], FZ: [0, -0.46], F4: [0.4, -0.48], F8: [0.8, -0.5], T7: [-0.95, 0], T3: [-0.95, 0], C3: [-0.47, 0], CZ: [0, 0], C4: [0.47, 0], T8: [0.95, 0], T4: [0.95, 0], TP9: [-1.06, 0.3], TP10: [1.06, 0.3], P7: [-0.8, 0.5], T5: [-0.8, 0.5], P3: [-0.4, 0.48], PZ: [0, 0.46], P4: [0.4, 0.48], P8: [0.8, 0.5], T6: [0.8, 0.5], O1: [-0.3, 0.9], OZ: [0, 0.95], O2: [0.3, 0.9] };
  function headMap(labels, q) {
    const pts = labels.map((l, c) => [l, POS[l.toUpperCase()], c]).filter((x) => x[1]);
    return `<svg class="bci-head" viewBox="-130 -130 260 260" role="img" aria-label="Electrode positions on the 10-20 system"><circle class="bci-skull" r="100"/><path class="bci-skull" d="M-12 -99 L0 -116 L12 -99"/><path class="bci-skull" d="M-100 -14 q-14 14 0 28 M100 -14 q14 14 0 28"/>
      ${pts.map(([l, [x, y], c]) => `<g><circle id="bci-e-${c}" class="bci-el ${q ? q[c].s : 'wait'}" cx="${x * 100}" cy="${y * 100}" r="9"/><text class="bci-elt" x="${x * 100}" y="${y * 100 + 22}" text-anchor="middle">${esc(l)}</text></g>`).join('')}</svg>`;
  }
  function stackTab() {
    return `<section class="card"><div class="card-h"><h2>The Myo neural interface stack</h2><span class="muted small">From sensor to app; tap a layer</span></div>
        <div class="bci-stack"><div class="bci-rail">Consent and data rights</div>
          <ol class="bci-layers">${LAYERS.map(([n, d, st, where]) => `<li><details><summary><b>${n}</b>${pill(STATUS[st][0], STATUS[st][1])}</summary><p class="small">${esc(d)}</p><p class="fine">${esc(where)}</p></details></li>`).join('')}</ol>
          <div class="bci-rail">Safety interlocks</div></div>
        <ul class="small bc-ref bci-rails"><li><b>Consent and data rights, across every layer:</b> consent per data type, revocable at any time; raw signals stay on the device.</li><li><b>Safety interlocks, across every layer:</b> a fail-safe on signal loss, confidence thresholds, rate limits, a stop that always wins, and no stimulation.</li></ul>
        <p class="fine">Every device, from a headband today to an implant through a clinical partner, plugs in at the Link layer through a device profile. Everything above it stays the same, so apps written now keep working as the hardware changes.</p></section>
      <section class="card"><div class="card-h"><h2>Device classes</h2><span class="muted small">Typical figures</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Brain and body interface device classes</caption><thead><tr><th scope="col">Interface</th><th scope="col">Where</th><th scope="col">Channels</th><th scope="col">Sampling</th><th scope="col">What it supports</th><th scope="col">In Myo</th></tr></thead>
        <tbody>${CLASSES.map(([n, w, c, f, u, st]) => `<tr><th scope="row">${n}</th><td class="small">${w}</td><td class="num">${c}</td><td class="num">${f}</td><td class="small">${u}</td><td>${pill(STATUS[st][0], STATUS[st][1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Implanted interfaces today are investigational devices for people with paralysis, placed by neurosurgical teams inside approved studies. Myo connects to them only through their makers, inside those studies.</p></section>`;
  }
  function plan() { return `<div class="st-plan" role="list">${OPS.map(([k, n, d], i) => `<div class="st-op" role="listitem" data-op="${k}"><b>${n}</b><span class="st-op-d">${esc(d)}</span><span class="st-op-s">waiting</span></div>${i < OPS.length - 1 ? '<span class="st-arrow" aria-hidden="true">→</span>' : ''}`).join('')}</div>`; }
  function sourceCard(compact) {
    const S = NS.run, cur = S ? S.src : NS.src;
    const card = (k) => `<button class="st-src ${cur === k ? 'on' : ''}" data-act="bci-src" data-k="${k}" ${S ? 'disabled' : ''} aria-pressed="${cur === k}"><b>${SRC[k].name}</b><span>${SRC[k].sub}</span><em>${SRC[k].input}</em></button>`;
    const how = { demo: 'No hardware needed. Use the eyes button to simulate closing your eyes: alpha rises at the back of the head.', cyton: 'Plug in the OpenBCI USB dongle, switch the board to PC, press Start and choose the serial port. Electrodes follow the default OpenBCI montage.', muse: 'Turn the headband on, press Start and choose it in the list. Built from the open Muse protocol; not yet tested on hardware here.', file: 'Choose an EDF, EDF+ or BDF recording. It plays through the same pipeline at the speed you pick. The first hour is read.' }[cur];
    return `<section class="card bci-src"><div class="card-h"><h2>Source</h2>${S ? pill('good', 'Running') : ''}</div>
      ${compact ? '' : `<div class="st-srcs">${Object.keys(SRC).map(card).join('')}</div>`}
      <p class="small">${esc(how)}</p>
      <div class="st-go">${S ? `<button class="btn" data-act="bci-stop">${icon('pause', 16)} Stop</button>${S.src === 'demo' ? `<button class="btn ghost ${NS.eyes ? 'on' : ''}" data-act="bci-eyes" aria-pressed="${NS.eyes}">${NS.eyes ? 'Demo: eyes closed' : 'Demo: eyes open'}</button>` : ''}${S.src === 'file' ? `<label class="small">Speed <select data-change="bci-speed">${[1, 2, 4].map((v) => `<option value="${v}" ${NS.speed === v ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>` : ''}`
        : cur === 'file' ? `<label class="btn bc-file">${icon('upload', 16)} Choose a recording<input class="sr" type="file" accept=".edf,.bdf,.rec" data-change="bci-file"></label>` : `<button class="btn" data-act="bci-start">${icon('play', 16)} Start</button>`}
        <label class="small">Mains <select data-change="bci-mains" ${S ? 'disabled' : ''}><option value="50" ${NS.mains === 50 ? 'selected' : ''}>50 Hz</option><option value="60" ${NS.mains === 60 ? 'selected' : ''}>60 Hz</option></select></label>
        <span class="muted small" id="bci-note" role="status">${esc(NS.busy || (S && S.note) || '')}</span></div></section>`;
  }
  function labTab() {
    const S = NS.run, L = NS.last;
    return `${sourceCard(false)}
      <section class="card bci-pipe"><div class="card-h"><h2>Pipeline</h2><span class="muted small">${S ? 'Live: rate and latency of every operator' : 'The plan, before it runs'}</span></div>${plan()}</section>
      ${S ? `<div class="grid g-2 bci-live">
        <section class="card"><div class="card-h"><h2>Signals</h2><div class="seg" role="group" aria-label="Trace view">${[['flt', 'Filtered'], ['raw', 'Raw']].map(([k, l]) => `<button class="${NS.view === k ? 'on' : ''}" data-act="bci-view" data-k="${k}">${l}</button>`).join('')}</div></div>
          <canvas id="bci-tr" class="bci-tr" aria-label="Live EEG traces, last 5 seconds, one lane per channel"></canvas>
          <div class="bci-ctl small"><label>Scale <select data-change="bci-scale">${[25, 50, 100, 200].map((v) => `<option value="${v}" ${NS.scale === v ? 'selected' : ''}>±${v} µV</option>`).join('')}</select></label><span>Time <b id="bci-time">0:00</b></span>${S.src === 'cyton' ? '<span>Dropped <b id="bci-drop">0</b></span>' : '<span hidden id="bci-drop"></span>'}<button class="btn ghost sm" data-act="bci-mark">Add marker</button></div></section>
        <section class="card"><div class="card-h"><h2>Spectrum</h2><span class="muted small">Mean of clean channels, µV²/Hz</span></div>
          <canvas id="bci-sp" class="bci-sp" aria-label="Power spectrum from 1 to 45 hertz with EEG bands marked"></canvas>
          <div class="bci-bars">${BANDS.map(([k, n, a, b]) => `<div><span>${n} <i class="muted">${a}–${b} Hz</i></span><i class="bci-bar"><i id="bci-b-${k}"></i></i><b id="bci-bv-${k}">—</b></div>`).join('')}</div></section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Electrodes</h2><span class="muted small" id="bci-qsum"></span></div>${headMap(S.labels, S.q)}
          <ul class="bci-chips small">${S.labels.map((l, c) => `<li><i id="bci-q-${c}" class="bci-q ${S.q[c].s}"></i>${esc(l)}</li>`).join('')}</ul>
          <ul class="bci-qkey small"><li><i class="bci-q good"></i>Clean</li><li><i class="bci-q fair"></i>Blink, movement or hum</li><li><i class="bci-q poor"></i>Flat or very noisy</li></ul></section>
        <section class="card"><div class="card-h"><h2>Readouts</h2></div><div class="st-read">
          <div><span>Engagement β/(α+θ)</span><b class="num" id="bci-eng">—</b><em>index</em></div><div><span>Relative alpha</span><b class="num" id="bci-alpha">—</b><em>of 1–45 Hz power</em></div>
          <div><span>Blinks</span><b class="num" id="bci-blink">—</b><em>last minute</em></div><div><span>Sample rate</span><b class="num" id="bci-rate">${S.fs}</b><em>Hz</em></div></div>
          <p class="fine">Indices describe your signal, not your mind or health. Engagement tends to rise with focused tasks; alpha rises when you close your eyes and relax.</p></section></div>` : ''}
      ${!S && L ? `<section class="card"><div class="card-h"><h2>Last session</h2><span class="muted small">${esc(SRC[L.src] ? SRC[L.src].name : L.src)} · ${Math.floor(L.dur / 60)}:${String(L.dur % 60).padStart(2, '0')}</span></div>
        <div class="st-read">${BANDS.map(([k, n]) => `<div><span>${n}</span><b class="num">${Math.round(L.rel[k] * 100)}%</b><em>relative power</em></div>`).join('')}<div><span>Clean channels</span><b class="num">${L.q}%</b><em>average</em></div></div>
        <div class="st-go">${L.src === 'demo' ? '<p class="small muted">Demo sessions are not saved.</p>' : L.dur < 20 ? '<p class="small muted">Sessions under 20 seconds are not saved.</p>' : L.saved ? '<p class="small">Saved to your Log book.</p>' : '<button class="btn" data-act="bci-save">Save summary</button>'}
          ${L.featLog.length ? '<button class="btn ghost" data-act="bci-csv">Download features (CSV)</button>' : ''}</div>
        <p class="fine">Only the summary is saved: band shares, engagement, signal quality and duration. Raw EEG is never stored or uploaded.</p></section>` : ''}`;
  }
  function decodeTab() {
    const S = NS.run, D = NS.dec, cal = D.phase === 'cal-open' || D.phase === 'cal-closed';
    return `${sourceCard(true)}
      <section class="card"><div class="card-h"><h2>Alpha switch</h2>${D.thr != null ? pill(D.phase === 'weak' ? 'warn' : 'good', D.phase === 'weak' ? 'Weak separation' : 'Calibrated') : pill('muted', 'Not calibrated')}</div>
        <p class="small">Closing your eyes raises alpha waves (8–13 Hz) at the back of the head. Myo learns your open and closed levels, then treats a one-second eyes-closed hold as a click. It works with any headset that covers the back of the head, and uses no flashing lights.</p>
        ${S ? `<div class="bci-dec"><div class="bci-state" id="bci-dstate" aria-live="polite">${cal ? 'Calibrating' : D.thr == null ? 'Not calibrated' : 'Eyes open'}</div><div class="muted small" id="bci-conf"></div>
          ${D.lo != null ? `<div class="bci-meter" aria-hidden="true"><i class="bci-thr" style="left:${clamp(((D.thr - D.lo) / (D.hi - D.lo)) * 100, 0, 100)}%"></i><i class="bci-mk" id="bci-mk"></i><span>open</span><span>closed</span></div>` : ''}</div>
          <div class="st-go">${cal ? '<span class="small">Follow the tones: low tone, eyes open; high tone, eyes closed. 20 seconds each.</span>' : `<button class="btn" data-act="bci-cal">${D.thr == null ? 'Calibrate (40 s)' : 'Recalibrate'}</button>${D.thr != null && D.phase !== 'test' ? '<button class="btn ghost" data-act="bci-test">Guided accuracy test (50 s)</button>' : ''}`}</div>
          ${D.phase === 'test' ? '<p class="small" id="bci-tst" aria-live="polite"></p>' : ''}
          ${D.thr != null ? `<p class="fine">Separation ${D.sep.toFixed(1)} (d′; 1.5 or more works well) · training accuracy ${Math.round(D.acc * 100)}%.${D.phase === 'weak' ? ' Separation is weak: check the back electrodes, sit still, relax with eyes closed, and recalibrate.' : ''}</p>` : ''}`
          : '<p class="small">Start a source above. The demo works without hardware.</p>'}</section>
      ${S && D.thr != null ? `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Scanning menu</h2></div>
          <p class="small">The highlight steps every 2.5 seconds. Close your eyes when it reaches what you want, and hold for one second.</p>
          <ol class="bci-menu">${MENU.map((m) => `<li>${esc(m)}</li>`).join('')}</ol><ul class="bci-picks" id="bci-picks"></ul></section>
        <section class="card"><div class="card-h"><h2>Accuracy</h2></div>${D.lastTest ? `<div class="st-read"><div><span>Accuracy</span><b class="num">${Math.round(D.lastTest.P * 100)}%</b><em>${D.lastTest.n} trials</em></div><div><span>Information transfer</span><b class="num">${D.lastTest.itr.toFixed(1)}</b><em>bits per minute</em></div></div>` : '<p class="small">Run the guided test: ten 5-second trials, cued by tones, scored by the decoder.</p>'}
          <p class="fine">Information transfer rate (Wolpaw): bits per choice from accuracy and the number of options, times choices per minute. Two options every 5 seconds tops out at 12 bits per minute; implanted research systems reach far higher.</p></section></div>` : ''}
      <p class="fine">Flicker-based BCIs (SSVEP) are faster but can trigger seizures in people with photosensitive epilepsy, so Myo does not use them. If you have epilepsy, talk to your clinician before any neurofeedback.</p>`;
  }
  function designCalc(P) {
    const raw = P.ch * P.fs * P.bits, tx = P.mode === 'raw' ? raw : P.mode === 'lfp' ? P.ch * Math.min(P.fs, 1000) * P.bits : P.mode === 'sbp' ? P.ch * 50 * 16 : P.mode === 'spikes' ? P.ch * 20 * 24 : 20 * 256;
    const cap = RADIO[P.radio][1], pAfe = (P.ch * P.afe) / 1000, pRadio = tx * P.ebit * 1e-6, pProc = P.mode === 'raw' ? 0.2 : P.proc, pTot = pAfe + pRadio + pProc;
    return { raw, tx, cap, util: tx / cap, pAfe, pRadio, pProc, pTot, flux: pTot / P.area, budget: 40 * P.area, hours: (P.mah * 3.7) / pTot };
  }
  const rate = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(b >= 1e8 ? 0 : 1)} Mbit/s` : b >= 1e3 ? `${(b / 1e3).toFixed(b >= 1e5 ? 0 : 1)} kbit/s` : `${Math.round(b)} bit/s`);
  function designTab() {
    const P = NS.design, R = designCalc(P);
    const lg = (v) => Math.log10(Math.max(1, v)), lo = 2, hi = Math.max(9, Math.ceil(lg(Math.max(R.raw, R.cap)))), pct = (v) => clamp(((lg(v) - lo) / (hi - lo)) * 100, 1, 100);
    const anchor = (p) => (p > 70 ? 'transform:translateX(-100%)' : p < 30 ? 'transform:none' : '');
    const row = (v, label, cls) => { const p = pct(v); return `<div class="bci-row"><span>${label}</span><div class="bci-track"><i class="bci-rb ${cls}" style="width:${p.toFixed(1)}%"></i><b style="${p > 62 ? `right:${(100 - p + 1).toFixed(1)}%;color:var(--card)` : `left:calc(${p.toFixed(1)}% + 6px)`}">${rate(v)}</b></div></div>`; };
    const rateSvg = `<div class="bci-rows" role="img" aria-label="Raw data ${rate(R.raw)}, sent ${rate(R.tx)}, radio capacity ${rate(R.cap)} (log scale)">${row(R.raw, 'Raw signal', 'raw')}${row(R.tx, 'Sent', 'tx')}
      <div class="bci-row"><span></span><div class="bci-track" style="background:none;height:6px"><i class="bci-mark" style="left:${pct(R.cap).toFixed(1)}%"><span style="${anchor(pct(R.cap))}">radio ${rate(R.cap)}</span></i></div></div></div><p class="fine" style="margin-top:22px">Log scale: each step is ten times more data.</p>`;
    const tot = Math.max(R.pTot, R.budget), parts = [['afe', R.pAfe], ['proc', R.pProc], ['radio', R.pRadio]];
    const powSvg = `<div class="bci-pbar" role="img" aria-label="Power ${R.pTot.toFixed(1)} milliwatts against a heat budget of ${R.budget.toFixed(0)} milliwatts">${parts.map(([k, v]) => `<i class="bci-pw ${k}" style="width:${Math.max(0.6, (v / tot) * 100).toFixed(1)}%"></i>`).join('')}<i class="bci-mark" style="left:${((R.budget / tot) * 100).toFixed(1)}%;position:absolute"><span style="${anchor((R.budget / tot) * 100)}">heat budget ${R.budget.toFixed(0)} mW</span></i></div>`;
    const sel = (k, opts) => `<select data-change="bci-d" data-k="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(P[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const nin = (k, step, mn, mx) => `<input type="number" data-change="bci-d" data-k="${k}" value="${P[k]}" step="${step}" min="${mn}" max="${mx}">`;
    const v1 = R.util <= 0.6 ? ['good', 'Fits the radio with headroom'] : R.util <= 1 ? ['warn', 'Fits, with little headroom'] : ['bad', `Does not fit: send ${Math.ceil(R.util)}× less data`];
    const v2 = R.flux <= 40 ? ['good', `${R.flux.toFixed(1)} mW/cm², under the heat budget`] : ['bad', `${R.flux.toFixed(1)} mW/cm², over the heat budget`];
    return `<section class="card"><div class="card-h"><h2>Implant link and power budget</h2><span class="muted small">A design calculator</span></div>
        <p class="small">Every implanted BCI trades channels and sampling against what a tiny radio can send and how much heat brain tissue can take. Set a design and see where it lands.</p>
        <div class="lb-grid bci-form">
          <label>Channels ${nin('ch', 1, 1, 4096)}</label><label>Sample rate ${sel('fs', [[250, '250 Hz'], [1000, '1 kHz'], [2000, '2 kHz'], [10000, '10 kHz'], [20000, '20 kHz'], [30000, '30 kHz']])}</label><label>Bits per sample ${sel('bits', [[8, '8'], [10, '10'], [12, '12'], [16, '16'], [24, '24']])}</label>
          <label>On-device processing ${sel('mode', Object.entries(MODES))}</label><label>Radio ${sel('radio', Object.entries(RADIO).map(([k, v]) => [k, `${v[0]} (~${rate(v[1])})`]))}</label>
          <label>Front-end power per channel (µW) ${nin('afe', 0.5, 0.5, 100)}</label><label>Radio energy (nJ per bit) ${nin('ebit', 0.5, 0.1, 200)}</label><label>Processing power (mW) ${nin('proc', 0.5, 0, 100)}</label>
          <label>Device area (cm²) ${nin('area', 0.5, 0.5, 40)}</label><label>Battery (mAh, 3.7 V) ${nin('mah', 10, 10, 2000)}</label></div></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Data</h2>${pill(v1[0], v1[1])}</div>${rateSvg}
          <p class="small">${P.ch.toLocaleString()} channels × ${P.fs.toLocaleString()} Hz × ${P.bits} bits = <b>${rate(R.raw)}</b> raw. ${P.mode === 'raw' ? 'Sending it raw' : `${MODES[P.mode]} sends`} <b>${rate(R.tx)}</b>, ${Math.round(R.util * 100)}% of the radio.</p>
          <p class="fine">Spike-band power assumes one 16-bit value per channel every 20 ms; spike events assume 20 events per channel per second at 24 bits; decoded intent assumes 20 updates per second.</p></section>
        <section class="card"><div class="card-h"><h2>Power and heat</h2>${pill(v2[0], v2[1])}</div>${powSvg}
          <ul class="bc-leg"><li><i class="bc-sw bci-pw afe"></i>Front end <b>${R.pAfe.toFixed(1)} mW</b></li><li><i class="bc-sw bci-pw proc"></i>Processing <b>${R.pProc.toFixed(1)} mW</b></li><li><i class="bc-sw bci-pw radio"></i>Radio <b>${R.pRadio.toFixed(1)} mW</b></li></ul>
          <p class="small">Total <b>${R.pTot.toFixed(1)} mW</b> over ${P.area} cm². About <b>${R.hours >= 48 ? `${(R.hours / 24).toFixed(1)} days` : `${R.hours.toFixed(1)} hours`}</b> per charge.</p>
          <p class="fine">Design papers often use about 40 mW/cm² as a heat-flux ceiling for brain implants, to keep tissue warming near 1 °C; the active-implant standard ISO 14708-1 limits implant surfaces to 2 °C above body temperature. These are planning figures, not a safety assessment.</p></section></div>
      <section class="card"><div class="card-h"><h2>Every processing option, same design</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Data rate and radio fit for each on-device processing option</caption><thead><tr><th scope="col">On-device processing</th><th scope="col">Sent</th><th scope="col">Radio use</th><th scope="col">Radio power</th></tr></thead>
        <tbody>${Object.keys(MODES).map((m) => { const r = designCalc({ ...P, mode: m }); return `<tr${m === P.mode ? ' class="on"' : ''}><th scope="row">${MODES[m]}</th><td class="num">${rate(r.tx)}</td><td class="num">${r.util > 1 ? `${Math.round(r.util * 100)}% · too much` : `${Math.round(r.util * 100)}%`}</td><td class="num">${r.pRadio.toFixed(2)} mW</td></tr>`; }).join('')}</tbody></table></div></section>`;
  }
  const API_SAMPLE = `// start a source: 'demo', 'cyton' or 'muse' (from a click), or pass an EDF/BDF File
await OS.neural.start('demo');

OS.neural.on('features', (f) => show(f.rel.alpha, f.engagement)); // 4 times a second
OS.neural.on('state', (e) => console.log(e.state, e.confidence));  // eyes-open / eyes-closed
OS.neural.on('intent', (e) => choose(e.target));                   // after a 1 s dwell
OS.neural.mark('set-1-start');                                     // a marker in the stream

await OS.neural.stop();`;
  function apiTab() {
    const S = NS.run;
    const desc = S ? { name: 'myo.eeg', type: 'EEG', source: S.src, channel_count: S.n, nominal_srate: S.fs, channel_format: 'float32', unit: 'microvolts', channels: S.labels.map((l) => ({ label: l, type: 'EEG', placement: POS[l.toUpperCase()] ? '10-20' : 'device' })), filters: { highpass_hz: 1, lowpass_hz: 45, notch_hz: [NS.mains, NS.mains * 2].filter((f) => f < S.fs * 0.47) }, created_at: new Date(S.wall0).toISOString() } : null;
    const PROF = [['Demo signal', 'Simulated', '8', '256 Hz', 'live'], ['OpenBCI Cyton', 'Web Serial (USB dongle)', '8', '250 Hz', 'live'], ['Muse headband', 'Web Bluetooth', '4', '256 Hz', 'beta'], ['EDF, EDF+ and BDF recordings', 'File', 'up to 32', 'any', 'live'], ['Generic Bluetooth EEG profile', 'Web Bluetooth', '—', '—', 'planned'], ['Lab Streaming Layer bridge', 'Desktop helper', '—', '—', 'planned'], ['Implanted BCI partners', "Maker's own software kit, inside its trials", '—', '—', 'trial']];
    return `<section class="card"><div class="card-h"><h2>OS.neural</h2><span class="muted small">The interface every Myo page and future device uses</span></div>
        <pre class="bci-code"><code>${esc(API_SAMPLE)}</code></pre>
        <p class="small">Events carry a stream time in seconds. Intents and states are the only things apps need; raw samples never leave the pipeline.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Live events</h2><span class="muted small">${S ? 'Newest first' : 'Start a source to see events'}</span></div><pre class="bci-con" id="bci-con" aria-live="off">${esc(NS.con.map((m) => JSON.stringify(m)).join('\n'))}</pre>
          ${S ? '' : '<div class="st-go"><button class="btn sm" data-act="bci-start-demo">Start the demo</button></div>'}</section>
        <section class="card"><div class="card-h"><h2>Stream descriptor</h2></div><pre class="bci-code small"><code>${esc(JSON.stringify(desc || { name: 'myo.eeg', type: 'EEG', channel_count: 8, nominal_srate: 256, unit: 'microvolts', channels: '[ … ]' }, null, 2))}</code></pre></section></div>
      <section class="card"><div class="card-h"><h2>Device profiles</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Supported and planned device profiles</caption><thead><tr><th scope="col">Device</th><th scope="col">Transport</th><th scope="col">Channels</th><th scope="col">Rate</th><th scope="col">Status</th></tr></thead>
        <tbody>${PROF.map(([n, t, c, r, st]) => `<tr><th scope="row">${n}</th><td class="small">${t}</td><td class="num">${c}</td><td class="num">${r}</td><td>${pill(STATUS[st][0], STATUS[st][1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Formats: EDF, EDF+ and BDF in; per-second feature CSV out; BIDS-EEG export planned. A new device needs only a profile: transport, channel labels, sample rate and a packet parser.</p></section>`;
  }
  function roadTab() {
    const STG = [['Now', 'Wellness EEG', 'Consumer and research headsets for focus, calm, neurofeedback breathwork and sleep wind-down. Wellness claims only, no diagnosis, raw EEG kept on the device.'],
      ['Next', 'Clinical-grade software', 'A quality system and medical-device software lifecycle (ISO 13485, IEC 62304, ISO 14971 risk management), ethics-board-approved studies, data in open formats (EDF, BIDS).'],
      ['Partner', 'Implant partner integration', "Connect to implanted BCIs from licensed makers, inside their FDA investigational device exemption (IDE) studies, through the makers' own software kits. Myo is the app layer: training, mobility, communication."],
      ['Long term', 'Needle-free Myo Chip ear sensing', 'Myo makes no implant. The needle-free Myo Chip, a concept today, could add ear EEG from its dock behind the ear for sleep and alertness: sense-only, never stimulating, nothing inserted or injected. If its claims went beyond wellness it would follow the rules for a skin-worn device: electrical safety (IEC 60601-1), skin-contact biocompatibility (ISO 10993), and cybersecurity (FDA section 524B). Implanted BCIs stay with their licensed makers, as in step 3.']];
    return `<section class="card"><div class="card-h"><h2>Path to full Myo BCI integration</h2></div>
        <ol class="bci-road">${STG.map(([w, t, d], i) => `<li><span class="bci-stage">${i + 1}</span><div><b>${t}</b> <span class="muted small">${w}</span><p class="small">${esc(d)}</p></div></li>`).join('')}</ol></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Neural-data rights</h2></div><ul class="small bc-ref">
          <li>Raw neural signals stay on your device by default. Only summaries are saved, and only when you choose.</li>
          <li>Consent is per data type and can be withdrawn. Delete everything any time from your data rights page.</li>
          <li>Neural data is never sold or used for advertising.</li>
          <li>Colorado and California (both in 2024) added neural data to the sensitive personal data their privacy laws protect. Myo treats it that way everywhere.</li>
          <li>Export your data in open formats.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Boundaries</h2></div><ul class="small bc-ref">
          <li>No surgical, implant-insertion or do-it-yourself implant guidance. Implants are placed only by clinical teams in approved studies.</li>
          <li>No brain stimulation protocols (such as tDCS or TMS). Myo records; it never stimulates.</li>
          <li>No diagnosis from EEG: Myo does not detect seizures, sleep disorders or any condition.</li>
          <li>No flashing-light stimuli, because of the seizure risk.</li>
          <li>Implanted BCIs today are investigational devices for people with paralysis, in clinical trials.</li></ul></section></div>`;
  }

  /* ── register ── */
  OS.register('bci', {
    title: 'BCI lab', icon: 'bci',
    render(s) {
      const n = ((s.neuro && s.neuro.log) || []).length;
      const body = NS.tab === 'lab' ? labTab() : NS.tab === 'decode' ? decodeTab() : NS.tab === 'design' ? designTab() : NS.tab === 'api' ? apiTab() : NS.tab === 'road' ? roadTab() : stackTab();
      return `${OS.ui.head('Brain–computer interface · design and interfacing', 'BCI lab', `The software layer for Myo BCI: connect EEG today, decode simple intents, size future implants, and build on one interface. ${n ? `${n} saved session${n > 1 ? 's' : ''}.` : ''}`)}
        <div class="bci"><div class="seg kt-tabs" role="tablist" aria-label="BCI lab">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${NS.tab === k}" data-act="bci-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">Myo BCI is in development. Wellness use only: EEG readings here are not medical measurements and Myo does not diagnose. Raw EEG stays in memory on this device.</p></div>`;
    },
    mount() {
      if (NS.run) { if (!NS.run.raf) NS.run.raf = requestAnimationFrame(loop); readouts(NS.run); }
      return () => { if (NS.run && location.hash.slice(1) !== 'bci') stop(false); };
    }
  });

  OS.act('bci-tab', (el) => { NS.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'stack'; OS.render(); });
  OS.act('bci-src', (el) => { if (NS.run) return; NS.src = el.dataset.k; NS.busy = ''; OS.render(); });
  const go = async (kind) => { NS.busy = ''; try { await start(kind); } catch (e) { if (!(e && e.name === 'NotFoundError')) { NS.busy = e.message || String(e); OS.render(); } } };
  OS.act('bci-start', () => go(NS.src));
  OS.act('bci-start-demo', () => { NS.src = 'demo'; go('demo'); });
  OS.act('bci-stop', () => stop());
  OS.act('bci-eyes', () => { NS.eyes = !NS.eyes; OS.render(); });
  OS.act('bci-view', (el) => { NS.view = el.dataset.k === 'raw' ? 'raw' : 'flt'; OS.render(); });
  OS.act('bci-mark', () => { const S = NS.run; if (!S) return; const t = +(S.total / S.fs).toFixed(2); S.marks.push(t); emit('marker', { t, label: `marker ${S.marks.length}` }); OS.toast(`Marker ${S.marks.length} at ${t} s`); });
  OS.change('bci-scale', (el) => { NS.scale = +el.value || 50; });
  OS.change('bci-speed', (el) => { NS.speed = +el.value || 1; });
  OS.change('bci-mains', (el) => { NS.mains = +el.value === 60 ? 60 : 50; });
  OS.change('bci-file', async (el) => { const file = el.files && el.files[0]; el.value = ''; if (!file) return; NS.busy = 'Reading the recording…'; OS.render(); await go(file); });
  OS.act('bci-cal', () => startCal());
  OS.act('bci-test', () => startTest());
  OS.change('bci-d', (el) => { const k = el.dataset.k, v = el.tagName === 'SELECT' && !/^\d/.test(el.value) ? el.value : +el.value; if (typeof v === 'number' && !(v > 0) && k !== 'proc') return; NS.design[k] = v; OS.render(); });
  OS.act('bci-save', () => {
    const L = NS.last; if (!L || L.saved || L.src === 'demo' || L.dur < 20) return;
    const { featLog, labels, ...sum } = L;
    OS.update((s) => { s.neuro = s.neuro || { log: [] }; s.neuro.log = (s.neuro.log || []).concat([sum]).slice(-500); });
    L.saved = true; OS.toast('Session summary saved'); OS.render();
  });
  OS.act('bci-csv', () => {
    const L = NS.last; if (!L || !L.featLog.length) return;
    const head = ['t_s', ...BANDS.map(([k]) => `rel_${k}`), 'engagement', 'log10_alpha_uV2', 'clean_channels'];
    const blob = new Blob([[head.join(','), ...L.featLog.map((r) => r.join(','))].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `myo-eeg-features-${L.at.slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });

  OS.neural = {
    start: (kind) => start(kind), stop: () => stop(), mark: (label) => { const S = NS.run; if (!S) return null; const t = +(S.total / S.fs).toFixed(2); S.marks.push(t); emit('marker', { t, label: String(label || 'marker') }); return t; },
    on: (type, fn) => { (NS.listeners[type] = NS.listeners[type] || []).push(fn); return () => OS.neural.off(type, fn); },
    off: (type, fn) => { NS.listeners[type] = (NS.listeners[type] || []).filter((f) => f !== fn); },
    get session() { return NS.run; }, state: NS, parseEDF, parseCyton, unpack12, fft, biquad, designCalc, bitsPer, pushBlock, BANDS
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — DIGITAL TWIN: a 3D model of the member, built from their own data, that can be asked and run forward ═══
   Body       · the BodyParts3D skin (19.6k vertices) reshaped to the member: height, BMI, body fat, fat-free mass,
                waist and segmental lean mass from Body composition, band by band (legs and arms about their own axes)
   Systems    · eleven body systems scored from labs, vitals, wearables, body composition and fitness, shown on the
                organs inside the body (heart, brain, lungs, liver, pancreas, kidneys, glands, gut) with the heart
                beating at the member's resting heart rate
   Timeline   · then (first scan) → now → the member's plan at 12 months, morphing the body between them
   What if    · training, cardio, protein, energy balance, sleep and steps → 12-month projection of weight, fat, lean
                mass, waist, VO2max, resting HR and HRV, then the app's own Myo Score and biological-age models are run
                on the projected copy of the member's data
   AI         · a briefing and "ask your twin" through Myo AI (hosted, or Claude's sample capability), with an
                on-device fallback built from the same numbers
   A planning model from the member's data, not a medical prediction: it does not diagnose or forecast disease. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate } = OS;
  const TW = { layer: 'status', t: 0, sel: null, lev: null, busy: false, ai: null, q: '', answer: null, err: '', loading: '' };
  const SYS = [
    { k: 'heart', n: 'Heart and circulation', org: ['heart'], mk: ['apob', 'ldl', 'hdl', 'tg', 'lpa', 'hcy'], extra: ['rhr', 'hrv'] },
    { k: 'fitness', n: 'Lungs and fitness', org: ['lungs'], mk: [], extra: ['vo2'] },
    { k: 'metabolic', n: 'Metabolism', org: ['pancreas'], mk: ['a1c', 'glu', 'ins', 'tg'], extra: ['waist', 'vat'] },
    { k: 'liver', n: 'Liver', org: ['liver'], mk: ['alt'], extra: [] },
    { k: 'kidneys', n: 'Kidneys', org: ['kidneys'], mk: ['egfr'], extra: [] },
    { k: 'brain', n: 'Brain and mood', org: ['brain'], mk: ['b12', 'o3'], extra: ['mood'] },
    { k: 'recovery', n: 'Sleep and recovery', org: [], mk: [], extra: ['sleep', 'readiness'] },
    { k: 'hormones', n: 'Hormones', org: ['pituitary', 'adrenals'], mk: ['tt', 'ft', 'cort', 'tsh', 'ft3'], extra: [] },
    { k: 'inflammation', n: 'Inflammation and immunity', org: ['glands'], mk: ['crp', 'hcy', 'ferr'], extra: [] },
    { k: 'muscle', n: 'Muscle', org: [], mk: [], extra: ['ffmi', 'almi'] },
    { k: 'bone', n: 'Bone and nutrients', org: ['gut'], mk: ['vitd', 'mg', 'b12', 'ferr'], extra: ['tscore'] }
  ];
  const LEVERS = [
    ['strength', 'Strength sessions a week', 0, 5, 1, ''], ['cardio', 'Cardio minutes a week', 0, 400, 10, 'min'], ['protein', 'Protein per kg of body weight', 0.8, 2.4, 0.1, 'g'],
    ['kcal', 'Energy balance: eaten minus burned, a day', -750, 500, 25, 'kcal'], ['sleep', 'Sleep a night', 5, 9, 0.25, 'h'], ['steps', 'Steps a day', 2000, 15000, 500, '']
  ];
  const r1 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
  const f1 = (x, d = 1, u = '') => (x == null || !Number.isFinite(x) ? '—' : `${OS.fmt(x, d)}${u}`);
  const sgn = (x, d = 1, u = '') => (x == null || !Number.isFinite(x) ? '—' : `${x > 0.04 ? '+' : x < -0.04 ? '−' : '±'}${OS.fmt(Math.abs(x), d)}${u}`);
  const tone = (v) => (v == null ? 'muted' : v >= 85 ? 'good' : v >= 65 ? 'warn' : 'bad');
  const toneWord = { good: 'Strong', warn: 'Watch', bad: 'Priority', muted: 'No data' };

  /* ── the member, as numbers ── */
  function baseline(s) {
    const p = s.profile || {}, sex = p.sex === 'F' ? 'F' : 'M', h = +p.heightCm || 175, age = +p.age || 35;
    if (OS.bodycomp && OS.bodycomp.ensure) OS.bodycomp.ensure(s);
    const bc = OS.bodycomp ? (s.bodycomp && s.bodycomp.scans ?s.bodycomp.scans.slice().sort((a, b) => a.d.localeCompare(b.d)) : []) : [];
    const last = bc[bc.length - 1] || null, D = last && OS.bodycomp ? OS.bodycomp.derive(last, h) : null;
    const segScan = [...bc].reverse().find((x) => x.seg && ['la', 'ra', 'll', 'rl'].every((k) => x.seg[k] && x.seg[k].lean != null)) || null;
    const w = (D && D.w) || +p.weightKg || 75;
    const bf = D && D.bf != null ? D.bf : (sex === 'F' ? 28 : 18);
    const L = OS.longevity ? OS.longevity.summary(s, OS.scores(s)) : null, lg = s.longevity || {};
    const looksW = s.looks && s.looks.meas && s.looks.meas.length ? [...s.looks.meas].sort((a, b) => a.d.localeCompare(b.d)).pop().waist : null;
    const vt = s.vitals || {}, scan = OS.bodyscan && OS.bodyscan.latest ? OS.bodyscan.latest(s) : null, scanW = scan && scan.g.waist && scan.d >= dayKey(addDays(new Date(), -120)) ? scan.g.waist : null;
    return { sex, h, age, w, bf, bfKnown: !!(D && D.bf != null), ffm: w * (1 - bf / 100), waist: scanW || +lg.waist || +looksW || null, scan: scan && Object.keys(scan.g).length ? scan : null, vo2: L && L.vo2 ? L.vo2.v : null, vo2src: L && L.vo2 ? L.vo2.src : '',
      rhr: +vt.rhr || null, hrv: +vt.hrv || null, sleep: +vt.sleepH || null, steps: +vt.steps || null, myoAge: L ? L.myoAge : null, seg: segScan ? segScan.seg : null, vat: last && last.vat != null ? +last.vat : null,
      tscore: [...bc].reverse().find((x) => x.t != null)?.t ?? null, first: bc[0] || null, firstD: bc[0] && OS.bodycomp ? OS.bodycomp.derive(bc[0], h) : null };
  }
  function scoreMetric(k, B, sc, s) {
    const age = B.age, F = B.sex === 'F';
    if (k === 'rhr' && B.rhr) return clamp(100 - Math.max(0, B.rhr - 52) * 2.6, 20, 100);
    if (k === 'hrv' && B.hrv) return clamp(40 + (B.hrv / (F ? 45 : 50) - 0.6) * 75, 20, 100);
    if (k === 'vo2' && B.vo2) { const ref = (F ? 38 : 45) - Math.max(0, age - 30) * 0.32; return clamp(70 + (B.vo2 / ref - 1) * 120, 15, 100); }
    if (k === 'waist' && B.waist) { const r = B.waist / B.h; return clamp(100 - Math.max(0, r - 0.45) * 450, 15, 100); }
    if (k === 'vat' && B.vat != null) return clamp(100 - Math.max(0, B.vat - (F ? 0.4 : 0.5)) * 90, 15, 100);
    if (k === 'sleep' && B.sleep) return clamp(100 - Math.abs(B.sleep - 7.75) * 22 - Math.max(0, 7 - B.sleep) * 10, 15, 100);
    if (k === 'readiness' && sc.readiness != null) return sc.readiness;
    if (k === 'ffmi') { const ffmi = B.ffm / (B.h / 100) ** 2; return B.bfKnown ? clamp(60 + (ffmi - (F ? 15 : 18.5)) * 9, 20, 100) : null; }
    if (k === 'almi' && B.seg) { const alm = ['la', 'ra', 'll', 'rl'].reduce((a, x) => a + +B.seg[x].lean, 0) / (B.h / 100) ** 2; return clamp(55 + (alm - (F ? 5.5 : 7)) * 18, 15, 100); }
    if (k === 'tscore' && B.tscore != null) return clamp(80 + B.tscore * 12, 15, 100);
    if (k === 'mood') { const m = Object.values((s.life && s.life.mood) || {}).slice(-7); return m.length ? clamp(m.reduce((a, x) => a + (x.mood || 3) * 2 - (x.stress || 3) + 3, 0) / m.length * 10, 10, 100) : null; }
    return null;
  }
  function systems(s, B) {
    const sc = OS.scores(s), ev = Object.fromEntries(sc.markers.map((x) => [x.m.id, x]));
    return SYS.map((S) => {
      const parts = [];
      S.mk.forEach((id) => { const x = ev[id]; if (x && x.e.score != null) parts.push({ k: x.m.name, v: x.e.score, lab: `${x.m.value} ${x.m.unit || ''}`.trim(), st: x.e.status }); });
      S.extra.forEach((k) => { const v = scoreMetric(k, B, sc, s); if (v != null) parts.push({ k: { rhr: 'Resting heart rate', hrv: 'HRV', vo2: 'VO2max', waist: 'Waist to height', vat: 'Visceral fat', sleep: 'Sleep', readiness: 'Readiness', ffmi: 'Fat-free mass index', almi: 'Limb lean mass', tscore: 'Bone density', mood: 'Mood check-ins' }[k], v: Math.round(v),
        lab: { rhr: B.rhr && `${B.rhr} bpm`, hrv: B.hrv && `${B.hrv} ms`, vo2: B.vo2 && `${r1(B.vo2)} ml/kg/min`, waist: B.waist && `${B.waist} cm`, vat: B.vat != null && `${Math.round(B.vat * 1000)} g`, sleep: B.sleep && `${B.sleep} h`, readiness: sc.readiness != null && `${sc.readiness}`, ffmi: `${r1(B.ffm / (B.h / 100) ** 2)} kg/m²`, almi: '', tscore: B.tscore != null && `T ${B.tscore}`, mood: '' }[k] || '' }); });
      const score = parts.length ? Math.round(parts.reduce((a, p) => a + p.v, 0) / parts.length) : null;
      return { ...S, score, tone: tone(score), parts };
    });
  }
  function completeness(s, B) {
    const W = s.wear || {}, live = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).some((k) => W[k] && W[k].days && W[k].days.length && W[k].via !== 'sample' && W[k].days.slice(-1)[0].d >= dayKey(addDays(new Date(), -3)));
    const labs = (s.markers || []).filter((m) => OS.hasValue(m)).length, bc = (s.bodycomp && s.bodycomp.scans) || [];
    const items = [['Height, weight, age and sex', !(s.profile && s.profile.unset), 15, 'welcome'], ['A body-composition scan', bc.some((x) => !x.sample), 15, 'bodycomp'], ['Arm, leg and trunk results', bc.some((x) => x.seg && !x.sample), 5, 'bodycomp'], ['A 3D body scan of your shape', !!B.scan, 5, 'bodyscan'],
      ['A DEXA scan', bc.some((x) => x.kind === 'dexa' && !x.sample), 10, 'bodycomp'], ['10 or more lab results', labs >= 10, 20, 'biology'], ['A wearable syncing live', live, 15, 'wearables'], ['A measured VO2max', !!(s.longevity && s.longevity.vo2), 10, 'longevity'], ['Waist measurement', !!B.waist, 5, 'looks']];
    return { items, pct: items.reduce((a, x) => a + (x[1] ? x[2] : 0), 0), live };
  }

  /* ── what if: 12-month projection, then the app's own scores on the projected member ── */
  function defaultLevers(s, B) {
    const P = (s.twin && s.twin.plan) || {};
    return { strength: P.strength ?? Math.min(5, (s.training && s.training.program && s.training.program.perWeek) || 3), cardio: P.cardio ?? 120, protein: P.protein ?? 1.6, kcal: P.kcal ?? 0, sleep: P.sleep ?? clamp(Math.round((B.sleep || 7) * 4) / 4, 5, 9), steps: P.steps ?? clamp(Math.round((B.steps || 7000) / 500) * 500, 2000, 15000) };
  }
  function project(s, B, L) {
    const steps0 = B.steps || 7000, F = B.sex === 'F', floorPct = F ? 15 : 8;
    const trains = L.strength >= 2, prot = L.protein >= 1.6, ffmi0 = B.ffm / (B.h / 100) ** 2;
    // training-driven lean gain over a year (typical gains by sessions, protein, age, sex and how trained already)
    const gainYr = [0, 0.8, 1.6, 2.3, 2.8, 3.1][L.strength] * (L.protein >= 1.6 ? 1 : L.protein >= 1.2 ? 0.75 : 0.45) * (B.age > 60 ? 0.55 : B.age > 45 ? 0.75 : 1) * (F ? 0.6 : 1) * clamp(1.4 - ffmi0 / (F ? 22 : 26), 0.2, 1);
    // month by month: energy balance shrinks as weight changes (about 30 to 38 kcal a day per kg), the Forbes relation splits
    // each kilogram between fat and lean (leaner bodies lose more lean), training and protein protect lean mass,
    // and fat stops at a healthy floor
    let fat = B.w - B.ffm, ffm = B.ffm, w = B.w, floored = false;
    for (let m = 0; m < 12; m++) {
      const bal = L.kcal + (L.kcal < 0 ? 30 : 38) * (B.w - w);   // expenditure follows weight (more so when overfed)
      let pLean = 10.4 / (10.4 + Math.max(1, fat));
      if (bal < 0) pLean *= trains && prot ? 0.35 : trains || prot ? 0.65 : 1; else pLean = Math.min(pLean, 0.3);   // surplus lean comes mostly from training, below
      const rho = pLean * 1800 + (1 - pLean) * 9400, dW = (bal * 30.4) / rho;
      fat += dW * (1 - pLean); ffm += dW * pLean;
      ffm += (gainYr / 12) * (bal < -250 ? 0.5 : bal > 150 ? 1.3 : 1);   // lean gained by training: harder in a deficit, easier in a surplus
      if (L.strength === 0) ffm -= (B.age > 40 ? 0.4 : 0.2) / 12;   // muscle drifts down without loading
      const floorKg = ((ffm / (1 - floorPct / 100)) * floorPct) / 100;
      if (fat < floorKg) { fat = floorKg; floored = true; }
      w = fat + ffm;
    }
    const vo2pct = clamp((L.cardio / 150) * 6, 0, 14) + (L.cardio >= 150 ? 2 : 0) - (L.cardio < 60 ? 1.5 : 0) + (L.steps - steps0) / 4000;
    // absolute VO2max follows lean mass; relative VO2max divides by the new weight; capped at a 25% rise in a year
    const vo2 = B.vo2 ? Math.min(B.vo2 * 1.25, (B.vo2 * B.w * (1 + vo2pct / 100) * Math.pow(ffm / B.ffm, 0.7)) / w) : null;
    const short = Math.max(0, 7 - L.sleep);
    const rhr = B.rhr ? clamp(B.rhr - clamp(vo2pct, -3, 14) * 0.38 + short * 1.5, 38, 110) : null;
    const hrv = B.hrv ? B.hrv * (1 + clamp(vo2pct, -3, 14) * 0.007 + (L.sleep - 7) * 0.04) : null;
    const dFat = fat - (B.w - B.ffm), waist = B.waist ? B.waist + dFat * 0.85 : null;
    // run the app's own engines on a copy of the member with these numbers
    const c = JSON.parse(JSON.stringify(s));
    c.profile.weightKg = Math.round(w * 10) / 10;
    c.vitals = { ...c.vitals, rhr: rhr ? Math.round(rhr) : c.vitals.rhr, hrv: hrv ? Math.round(hrv) : c.vitals.hrv, sleepH: L.sleep, steps: L.steps };
    c.longevity = { ...(c.longevity || {}), vo2: vo2 ? Math.round(vo2 * 10) / 10 : (c.longevity || {}).vo2, waist: waist ? Math.round(waist) : (c.longevity || {}).waist };
    const sc0 = OS.scores(s), sc1 = OS.scores(c), A0 = OS.longevity ? OS.longevity.summary(s, sc0) : null, A1 = OS.longevity ? OS.longevity.summary(c, sc1) : null;
    return { w, ffm, fat, bf: (fat / w) * 100, floored, waist, vo2, rhr, hrv, sleep: L.sleep, mk0: sc0.mk, mk1: sc1.mk, ready0: sc0.readiness, ready1: sc1.readiness, age0: A0 && A0.myoAge, age1: A1 && A1.myoAge };
  }
  function topLevers(s, B, L) {
    const base = project(s, B, L), out = [];
    const tries = [['strength', Math.min(5, L.strength + 2), 'Two more strength sessions a week'], ['cardio', Math.min(400, L.cardio + 90), '90 more cardio minutes a week'], ['protein', Math.min(2.4, Math.max(1.6, L.protein + 0.4)), 'Protein up to ' + f1(Math.min(2.4, Math.max(1.6, L.protein + 0.4)), 1) + ' g/kg'],
      ['sleep', Math.min(9, Math.max(7.5, L.sleep + 0.75)), 'Sleep ' + f1(Math.min(9, Math.max(7.5, L.sleep + 0.75)), 2) + ' h a night'], ['steps', Math.min(15000, L.steps + 3000), '3,000 more steps a day']];
    tries.forEach(([k, v, label]) => { if (v === L[k]) return; const P = project(s, B, { ...L, [k]: v }); const gain = ((P.mk1 ?? 0) - (base.mk1 ?? 0)) + ((base.age1 ?? 0) - (P.age1 ?? 0)) * 3 + ((base.vo2 && P.vo2) ? (P.vo2 - base.vo2) * 0.8 : 0) + (base.bf - P.bf) * 0.6; out.push({ label, gain, P }); });
    return out.sort((a, b) => b.gain - a.gain).slice(0, 3);
  }

  /* ── the 3D body ── */
  const G = { scene: null };
  const FAT_LO = 8, FAT_HI = 40;
  function factors(v) {
    const hm = v.h / 100, bmi = v.w / (hm * hm), fb = Math.sqrt(clamp(bmi / 22.5, 0.55, 2.4)), F = v.sex === 'F';
    const fatAdj = clamp(((v.bf ?? (F ? 28 : 18)) - (F ? 28 : 18)) / 20, -0.5, 1.1), mus = clamp((v.ffm / (hm * hm)) / (F ? 15.5 : 19), 0.75, 1.35);
    let arm = mus, leg = mus;
    if (v.seg) { const a = (+v.seg.la.lean + +v.seg.ra.lean) / 2, l = (+v.seg.ll.lean + +v.seg.rl.lean) / 2, s2 = (hm / 1.75) ** 2; arm = clamp(Math.sqrt(a / ((F ? 2.3 : 3.5) * s2)), 0.75, 1.4); leg = clamp(Math.sqrt(l / ((F ? 7.6 : 10.2) * s2)), 0.75, 1.35); }
    const waist = v.waist ? clamp((v.waist / v.h) / 0.47, 0.7, 1.9) : fb * (1 + 0.2 * fatAdj - 0.05 * (mus - 1));
    return { calf: fb ** 0.6 * (1 + 0.12 * (leg - 1)), thigh: fb * (1 + 0.16 * (leg - 1) + 0.1 * fatAdj), hip: fb * (1 + (F ? 0.16 : 0.1) * fatAdj), waist, chest: fb * (1 + 0.06 * fatAdj + 0.12 * (mus - 1)),
      shoulder: fb ** 0.6 * (1 + 0.16 * (mus - 1)), neck: fb ** 0.5, head: 1, arm: fb ** 0.8 * (1 + 0.28 * (arm - 1) + 0.1 * fatAdj), belly: 1 + 0.16 * Math.max(-0.3, fatAdj), sH: v.h / 100 / 1.718 };
  }
  const ANCH = [[0, 'calf'], [0.12, 'calf'], [0.27, 'knee'], [0.4, 'thigh'], [0.47, 'hip'], [0.53, 'hip'], [0.6, 'waist'], [0.67, 'chest'], [0.75, 'chest'], [0.8, 'shoulder'], [0.85, 'neck'], [0.88, 'head'], [1.01, 'head']];
  function girthAt(F, h) {
    const val = (k) => (k === 'knee' ? (F.calf + F.thigh) / 2 : F[k]), A = F.anch || ANCH;
    for (let i = 0; i < A.length - 1; i++) { const [h0, k0] = A[i], [h1, k1] = A[i + 1]; if (h <= h1) { const t = clamp((h - h0) / (h1 - h0 || 1), 0, 1), e = t * t * (3 - 2 * t); return val(k0) * (1 - e) + val(k1) * e; } }
    return 1;
  }
  // where the arms leave the body, per 1% of height: the widest gap in |x| between body and arm (or hand) wherever they
  // are apart, from the fingertips up to the armpit; above it, where arm and chest touch, the last gap carried up to the shoulder
  function armLine(pos, n, y0, H) {
    const B = Array.from({ length: 100 }, () => []), xb = new Float32Array(100).fill(Infinity);
    for (let i = 0; i < n; i++) { const h = (pos[i * 3 + 1] - y0) / H; if (h >= 0.33 && h <= 0.82) B[Math.min(99, Math.floor(h * 100))].push(Math.abs(pos[i * 3])); }
    let lo = -1, top = -1;
    for (let b = 33; b <= 82; b++) {
      const a = B[b].sort((p, q) => p - q); let best = 0, at = 0;
      for (let k = 1; k < a.length; k++) { const g = a[k] - a[k - 1]; if (a[k - 1] >= 0.09 && a[k - 1] <= 0.24 && g > best) { best = g; at = (a[k] + a[k - 1]) / 2; } }
      if (best > 0.012) { xb[b] = at; top = b; if (lo < 0) lo = b; }
    }
    if (top < 0) { for (let b = 45; b <= 82; b++) xb[b] = 0.185; xb.top = 0.75; return xb; }
    xb.top = (top + 1) / 100;   // the armpit: above it arm and shoulder are one piece of skin
    for (let b = lo + 1; b < top; b++) if (xb[b] === Infinity) xb[b] = xb[b - 1];
    for (let b = top + 1; b <= 82; b++) xb[b] = xb[top];
    return xb;
  }
  // per vertex: height fraction, region (0 torso, 1/2 legs, 3/4 arms), band; per band and region the centroid
  function prep(pos) {
    const n = pos.length / 3, NB = 140; let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) { const y = pos[i * 3 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const H = y1 - y0, hh = new Float32Array(n), reg = new Uint8Array(n), band = new Uint16Array(n), xb = armLine(pos, n, y0, H);
    const lo = new Float64Array(NB * 10).fill(Infinity), hi = new Float64Array(NB * 10).fill(-Infinity), cnt = new Uint32Array(NB * 5);
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], h = (y - y0) / H, b = Math.min(NB - 1, Math.floor(h * NB));
      const r = h >= 0.33 && h <= 0.82 && Math.abs(x) > xb[Math.min(99, Math.floor(h * 100))] ? (x < 0 ? 3 : 4) : h < 0.47 ? (x < 0 ? 1 : 2) : 0;
      hh[i] = h; reg[i] = r; band[i] = b; const k = b * 5 + r;
      if (x < lo[2 * k]) lo[2 * k] = x; if (x > hi[2 * k]) hi[2 * k] = x; if (z < lo[2 * k + 1]) lo[2 * k + 1] = z; if (z > hi[2 * k + 1]) hi[2 * k + 1] = z; cnt[k]++;
    }
    // each band's middle, from its extent (so the mesh's uneven vertex spacing doesn't move it), smoothed over three bands
    // either side: the body is scaled about these, and a jump from one band to the next would show as a crease in the skin
    const cen = new Float64Array(NB * 5 * 3);
    for (let r = 0; r < 5; r++) for (let b = 0; b < NB; b++) {
      const k = b * 5 + r; if (!cnt[k]) continue; let sx = 0, sz = 0, m = 0;
      for (let q = Math.max(0, b - 3); q <= Math.min(NB - 1, b + 3); q++) { const kq = q * 5 + r; if (cnt[kq]) { sx += (lo[2 * kq] + hi[2 * kq]) / 2; sz += (lo[2 * kq + 1] + hi[2 * kq + 1]) / 2; m++; } }
      cen[k * 3] = sx / m; cen[k * 3 + 1] = sz / m; cen[k * 3 + 2] = cnt[k];
    }
    return { n, y0, H, hh, reg, band, cen, xb, armTop: xb.top };
  }
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function shapeInto(out, pos, P, F) {
    const C = P.cen, top = P.armTop || 0.75;
    for (let i = 0; i < P.n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], h = P.hh[i], r = P.reg[i], b = P.band[i], g = girthAt(F, h);
      // torso about the body's middle; each leg about its own, easing to the body's middle at the crotch where the legs meet
      const body = (rr) => {
        const o = (b * 5 + rr) * 3, cx = rr === 0 ? 0 : C[o] * (1 - ss(0.38, 0.47, h)), cz = C[o + 2] ? C[o + 1] : z; let fz = g;
        // the belly carries more of a fat change than the back; faded in and out over a few centimetres so the skin stays smooth
        if (rr === 0 && h > 0.47 && h < 0.68 && z > cz && F.belly !== 1) fz = g * (1 + (F.belly - 1) * ss(0.47, 0.53, h) * (1 - ss(0.62, 0.68, h)) * ss(0, 0.05, z - cz));
        return [cx + (x - cx) * g, cz + (z - cz) * fz];
      };
      // an arm by its own factor about its own middle, carried outwards with the torso
      const limb = (rr) => { const o = (b * 5 + rr) * 3, cx = C[o], cz = C[o + 1], a = F.arm; return [cx * g + (x - cx) * a, cz + (z - cz) * a]; };
      let p = r >= 3 ? limb(r) : body(r);
      // above the armpit arm and shoulder are one piece of skin: ease from the arm's change to the torso's across the seam,
      // and to the torso's alone at the top of the shoulder
      if (r !== 1 && r !== 2 && h > top - 0.02 && h <= 0.82) {
        const s = x < 0 ? 3 : 4;
        if (C[(b * 5 + s) * 3 + 2] && C[b * 15 + 2]) {
          const xb = P.xb[Math.min(99, Math.floor(h * 100))], wd = 0.03 * ss(top - 0.02, top + 0.02, h), ax = Math.abs(x);
          const w = (wd > 1e-4 ? ss(xb - wd, xb + wd, ax) : ax > xb ? 1 : 0) * (1 - ss(top, 0.82, h)), A = limb(s), Q = body(0);
          p = [Q[0] + (A[0] - Q[0]) * w, Q[1] + (A[1] - Q[1]) * w];
        }
      }
      out[i * 3] = p[0] * F.sH; out[i * 3 + 1] = (y - P.y0) * F.sH; out[i * 3 + 2] = p[1] * F.sH;
    }
  }
  /* ── a 3D body scan, when there is one: the body is fitted to its measured girths ──
     The neutral body is measured once the way a scan is (around each region's surface, at the levels a tape is used),
     its shape keys are moved to those levels, and the body is reshaped and measured again until its girths match. */
  const MK = ['neck', 'chest', 'waist', 'hip', 'thigh', 'calf', 'arm'];
  const LEVELS = { neck: [0.815, 0.865, 'min', [0]], chest: [0.7, 0.74, 'max', [0]], waist: [0.57, 0.66, 'min', [0]], hip: [0.48, 0.55, 'max', [0]], thigh: [0.38, 0.45, 'max', [1, 2]], calf: [0.16, 0.26, 'max', [1, 2]], arm: [0.64, 0.74, 'max', [3, 4]] };
  function regionTris(idx, P) { const R = [[], [], [], [], []]; for (let t = 0; t < idx.length; t += 3) { const a = idx[t], r = P.reg[a]; if (P.reg[idx[t + 1]] === r && P.reg[idx[t + 2]] === r) R[r].push(a, idx[t + 1], idx[t + 2]); } return R.map((x) => Uint32Array.from(x)); }
  // around one region's surface where it crosses height fraction f: girth (cm, convex, like a tape), width and depth
  function cut(pos, P, T, f) {
    const xy = [];
    for (let t = 0; t < T.length; t += 3) {
      let k = 0; const pt = [0, 0, 0, 0];
      for (let e = 0; e < 3; e++) { const i = T[t + e], j = T[t + (e + 1) % 3], di = P.hh[i] - f, dj = P.hh[j] - f; if ((di < 0) !== (dj < 0) && k < 4) { const q = di / (di - dj); pt[k++] = pos[i * 3] + (pos[j * 3] - pos[i * 3]) * q; pt[k++] = pos[i * 3 + 2] + (pos[j * 3 + 2] - pos[i * 3 + 2]) * q; } }
      if (k === 4) xy.push(pt[0], pt[1], pt[2], pt[3]);
    }
    if (xy.length < 12 || !OS.bodyscan) return null;
    const a = new Float64Array(xy); let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i + 1]); z1 = Math.max(z1, a[i + 1]); }
    return { per: OS.bodyscan.perim(a, OS.bodyscan.hull(a)) * 100, w: (x1 - x0) * 100, d: (z1 - z0) * 100 };
  }
  const meanCut = (pos, P, RT, regs, f) => { const v = regs.map((r) => cut(pos, P, RT[r], f)); return v.every(Boolean) ? { per: v.reduce((a, x) => a + x.per, 0) / v.length, w: v[0].w, d: v[0].d } : null; };
  let REF = null;
  function refOf(base, idx, P) {
    if (REF) return REF;
    const RT = regionTris(idx, P), at = {}, g = {}, wd = {};
    for (const k of MK) {
      const [lo, hi, pick, regs] = LEVELS[k]; let best = null;
      for (let f = lo; f <= hi + 1e-9; f += 0.005) { const c = meanCut(base, P, RT, regs, f); if (c && (!best || (pick === 'min' ? c.per < best.per : c.per > best.per))) best = { ...c, f }; }
      if (best) { at[k] = Math.round(best.f * 1000) / 1000; g[k] = best.per; wd[k] = [best.w, best.d]; }
    }
    const a = at;
    const anch = [[0, 'calf'], [a.calf ?? 0.12, 'calf'], [0.28, 'knee'], [a.thigh ?? 0.4, 'thigh'], [a.hip ?? 0.5, 'hip'], [a.waist ?? 0.6, 'waist'], [a.chest ?? 0.71, 'chest'], [0.8, 'shoulder'], [a.neck ?? 0.85, 'neck'], [0.885, 'head'], [1.01, 'head']];
    REF = { RT, at, g, wd, anch }; return REF;
  }
  function shoulderOf(pos, P) { let lo = Infinity, hi = -Infinity; for (let i = 0; i < P.n; i++) if (P.hh[i] >= 0.78 && P.hh[i] <= 0.83) { lo = Math.min(lo, pos[i * 3]); hi = Math.max(hi, pos[i * 3]); } return hi > lo ? (hi - lo) * 100 : null; }
  // factors whose reshaped body measures what the scan measured; Fm is the model's guess from weight and body fat
  function fitScan(M, base, idx, P, Fm) {
    const R = refOf(base, idx, P), F = { ...Fm, anch: R.anch }, out = new Float32Array(base.length), err = {};
    // the belly: the measured depth-to-width at the waist against the neutral body's
    if (M.W && M.D && M.W.waist && M.D.waist && R.wd.waist) F.belly = clamp((2 * (M.D.waist / M.W.waist)) / (R.wd.waist[1] / R.wd.waist[0]) - 1, 0.85, 1.6);
    for (let it = 0; it < 6; it++) {
      shapeInto(out, base, P, F); let worst = 0;
      for (const k of MK) {
        if (!M.g[k] || R.at[k] == null) continue; const c = meanCut(out, P, R.RT, LEVELS[k][3], R.at[k]); if (!c) continue;
        const q = clamp(M.g[k] / c.per, 0.7, 1.4); F[k] = clamp(F[k] * q, 0.35, 3); err[k] = c.per; worst = Math.max(worst, Math.abs(q - 1));
      }
      if (M.sh) { const sw = shoulderOf(out, P); if (sw) { const q = clamp(M.sh / sw, 0.8, 1.25); F.shoulder = clamp(F.shoulder * q, 0.6, 1.8); worst = Math.max(worst, Math.abs(q - 1)); } }
      if (worst < 0.003) break;
    }
    return { F, got: err };
  }
  function regionFat(seg, bf) {
    const pc = (k) => (seg && seg[k] && seg[k].fat != null && seg[k].lean != null ? (+seg[k].fat / (+seg[k].fat + +seg[k].lean)) * 100 : bf);
    return { 0: pc('tr'), 1: pc('rl'), 2: pc('ll'), 3: pc('ra'), 4: pc('la') };
  }
  async function buildScene(box, s, B, plan) {
    const T = await OS.Anatomy.three();
    const W = box.clientWidth || 600, H = box.clientHeight || 560;
    if (OS.Anatomy.webglOK && !OS.Anatomy.webglOK()) { const er = new Error('WebGL is unavailable'); er.code = 'no-webgl'; throw er; }
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H, false);
    const cv = renderer.domElement; cv.className = 'tw-cv'; cv.setAttribute('aria-label', 'Your digital twin in 3D. Drag to turn it, scroll or pinch to zoom.'); box.querySelector('.tw-cvbox').appendChild(cv);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, W / H, 0.01, 20);
    scene.add(new T.HemisphereLight(0xffffff, 0x445566, 1.6)); const dl = new T.DirectionalLight(0xffffff, 1.4); dl.position.set(1.2, 2.5, 2.4); scene.add(dl);
    const dl2 = new T.DirectionalLight(0x99bbff, 0.6); dl2.position.set(-2, 1, -1.5); scene.add(dl2);
    const root = new T.Group(); scene.add(root);
    const st = { T, renderer, scene, cam, root, box, yaw: 0.4, pitch: 0.05, dist: 3.3 * (B.h / 175), tgt: (B.h / 100) * 0.52, raf: 0, alive: true, auto: true, organs: {}, skin: null, t0: performance.now(), rhr: B.rhr || 62, pulse: null };
    G.scene = st; startLoop(st);
    const setLoad = (t) => { TW.loading = t; const el = box.querySelector('.tw-load'); if (el) { el.hidden = !t; el.textContent = t; } };
    // skin, reshaped
    setLoad('Shaping your body…');
    const skin = await OS.Anatomy.load('skin'); if (!st.alive) return st;
    const base = skin.g.attributes.position.array, P = prep(base);
    const geo = new T.BufferGeometry(); const pos = new Float32Array(base.length); const col = new Float32Array(base.length);
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(skin.g.index);
    const shapes = { now: new Float32Array(base.length), then: null, plan: new Float32Array(base.length) };
    const vNow = { h: B.h, w: B.w, bf: B.bf, ffm: B.ffm, waist: B.waist, sex: B.sex, seg: B.seg }, Fm = factors(vNow);
    let Fn = Fm;
    if (B.scan && OS.bodyscan) { try { const key = `${JSON.stringify(B.scan.g)}|${B.scan.sh}|${B.h}|${r1(B.w)}|${r1(B.bf)}`; if (!TW.fit || TW.fit.key !== key) TW.fit = { key, ...fitScan(B.scan, base, skin.g.index.array, P, Fm) }; Fn = TW.fit.F; } catch { Fn = Fm; } }
    // then and plan: the fitted body moved by the model's own change from now
    const fit = (Fx) => { if (Fn === Fm) return Fx; const o = { ...Fn }; ['calf', 'thigh', 'hip', 'waist', 'chest', 'shoulder', 'neck', 'arm', 'belly'].forEach((k) => { o[k] = Fn[k] * (Fx[k] / Fm[k]); }); return o; };
    shapeInto(shapes.now, base, P, Fn);
    if (B.firstD && B.firstD.w && B.first && B.first.d < dayKey(addDays(new Date(), -21))) { shapes.then = new Float32Array(base.length); shapeInto(shapes.then, base, P, fit(factors({ ...vNow, w: B.firstD.w, bf: B.firstD.bf ?? B.bf, ffm: B.firstD.ffm ?? B.ffm, waist: null, seg: B.first.seg && B.first.seg.la ? B.first.seg : B.seg }))); }
    st.reshapePlan = (pl) => { shapeInto(shapes.plan, base, P, fit(factors({ ...vNow, w: pl.w, bf: pl.bf, ffm: pl.ffm, waist: pl.waist }))); st.morph(TW.t); };
    st.shapes = shapes; st.P = P;
    // the source skin's triangles are wound inconsistently, so lighting must not depend on winding:
    // solid layers use flat shading (each face lit by its own screen-space normal) on both sides, and the
    // see-through layer is an edge-glow shader that uses the same derivative normal
    const solidMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.02, flatShading: true, side: T.DoubleSide });
    const glassMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: new T.Color(0x6f86b5) }, uA: { value: 0.55 } },
      vertexShader: 'varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vV; void main(){ vec3 n = normalize(cross(dFdx(vV), dFdy(vV))); float f = 1.0 - abs(dot(n, normalize(vV))); gl_FragColor = vec4(uC * (0.55 + 0.9 * f), uA * (0.08 + 0.92 * pow(f, 2.2))); }' });
    const skinMat = solidMat;
    const mesh = new T.Mesh(geo, glassMat); mesh.renderOrder = 2; root.add(mesh); st.skin = mesh;
    st.morph = (t) => {
      const a = t < 0 ? (shapes.then || shapes.now) : shapes.now, b = t < 0 ? shapes.now : shapes.plan, k = t < 0 ? 1 + t : t;
      for (let i = 0; i < pos.length; i++) pos[i] = a[i] + (b[i] - a[i]) * k;
      geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
    };
    st.paint = () => {
      // one hue, light to dark: a sequential scale for a single measure (fat share by region)
      const fat = regionFat(B.seg, B.bf), base1 = [0.83, 0.66, 0.56], lo = [0.97, 0.9, 0.84], hi = [0.8, 0.27, 0.07];
      for (let i = 0; i < P.n; i++) {
        let c = base1;
        if (TW.layer === 'fat') { const f = clamp((fat[P.reg[i]] - FAT_LO) / (FAT_HI - FAT_LO), 0, 1); c = [lo[0] + (hi[0] - lo[0]) * f, lo[1] + (hi[1] - lo[1]) * f, lo[2] + (hi[2] - lo[2]) * f]; }
        col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
      }
      geo.attributes.color.needsUpdate = true;
      const see = TW.layer === 'status'; mesh.material = see ? glassMat : solidMat; void skinMat;
      Object.values(st.organs).forEach((m) => { m.visible = TW.layer === 'status'; });
    };
    st.reshapePlan(plan); st.paint();
    // organs from the anatomy packs, coloured by the member's system status
    const statusOf = {}; systems(s, B).forEach((x) => x.org.forEach((o) => { statusOf[o] = x; }));
    const COL = { good: 0x1baf7a, warn: 0xe8a33a, bad: 0xe0503f, muted: 0x8c97a8 };
    const want = [['cardiovascular', ['heart']], ['respiratory', ['lungs']], ['digestive', ['liver', 'pancreas', 'gut']], ['urinary', ['kidneys']], ['endocrine', ['adrenals', 'pituitary', 'glands']], ['nervous', ['brain']]];
    const F0 = Fn, sx = F0.sH * clamp(Math.sqrt(F0.waist), 0.9, 1.12);
    for (const [sys, keys] of want) {
      setLoad('Placing your organs…');
      let pack; try { pack = await OS.Anatomy.load(sys); } catch { continue; }
      if (!st.alive) return st;
      for (const k of keys) {
        const tris = []; pack.ranges.forEach((rg) => { if (rg.org === k) for (let t = rg.t0; t < rg.t0 + rg.tn; t++) tris.push(pack.idx[t * 3], pack.idx[t * 3 + 1], pack.idx[t * 3 + 2]); });
        if (!tris.length) continue;
        const g = new T.BufferGeometry(); g.setAttribute('position', pack.g.attributes.position); g.setAttribute('normal', pack.g.attributes.normal); g.setIndex(tris);
        const S = statusOf[k] || { tone: 'muted' };
        const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: COL[S.tone], roughness: 0.45, metalness: 0.05, emissive: COL[S.tone], emissiveIntensity: 0.18, side: T.DoubleSide }));
        m.userData = { k, sys: S.k }; m.scale.set(sx, F0.sH, sx); m.position.y = -P.y0 * F0.sH; m.renderOrder = 1;
        if (k === 'heart') {
          const pa = pack.g.attributes.position.array, c = [0, 0, 0]; for (let i = 0; i < tris.length; i++) { c[0] += pa[tris[i] * 3]; c[1] += pa[tris[i] * 3 + 1]; c[2] += pa[tris[i] * 3 + 2]; } c[0] /= tris.length; c[1] /= tris.length; c[2] /= tris.length;
          const beat = new T.Group(); beat.position.set(c[0] * sx, (c[1] - P.y0) * F0.sH, c[2] * sx); m.position.set(-c[0] * sx, -c[1] * F0.sH, -c[2] * sx);
          beat.add(m); root.add(beat); st.pulse = beat;
        } else root.add(m);
        st.organs[k] = m;
      }
    }
    setLoad(''); st.paint(); st.highlight(TW.sel);
    return st;
  }
  function startLoop(st) {
    const T = st.T, ray = new T.Raycaster(), ndc = new T.Vector2();
    let drag = null;
    const cv = st.renderer.domElement;
    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch, moved: false }; st.auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; st.yaw = drag.yaw - dx * 0.008; st.pitch = clamp(drag.pitch + dy * 0.004, -0.5, 0.6); });
    cv.addEventListener('pointerup', (e) => {
      if (drag && !drag.moved && TW.layer === 'status') {
        const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, st.cam);
        const hit = ray.intersectObjects(Object.values(st.organs).filter((m) => m.visible), false)[0];
        if (hit) { TW.sel = hit.object.userData.sys; OS.render(); }
      }
      drag = null;
    });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); st.dist = clamp(st.dist * (1 + Math.sign(e.deltaY) * 0.08), 1.2, 6); }, { passive: false });
    const ro = new ResizeObserver(() => { const w = st.box.clientWidth, h = st.box.clientHeight; if (!w || !h) return; st.renderer.setSize(w, h, false); st.cam.aspect = w / h; st.cam.updateProjectionMatrix(); });
    ro.observe(st.box); st.ro = ro;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (now) => {
      if (!st.alive) return;
      if (st.auto && !reduce) st.yaw += 0.0025;
      const ty = st.tgt;
      st.cam.position.set(Math.sin(st.yaw) * Math.cos(st.pitch) * st.dist, ty + Math.sin(st.pitch) * st.dist, Math.cos(st.yaw) * Math.cos(st.pitch) * st.dist); st.cam.lookAt(0, ty, 0);
      if (st.pulse && !reduce) { const per = 60 / st.rhr, ph = ((now - st.t0) / 1000 % per) / per, beat = Math.exp(-(((ph - 0.08) / 0.05) ** 2)) * 0.09 + Math.exp(-(((ph - 0.3) / 0.06) ** 2)) * 0.04; st.pulse.scale.setScalar(1 + beat); }
      st.renderer.render(st.scene, st.cam);
      st.raf = requestAnimationFrame(frame);
    };
    st.raf = requestAnimationFrame(frame);
    st.highlight = (sys) => { Object.values(st.organs).forEach((m) => { const on = !sys || m.userData.sys === sys; m.material.emissiveIntensity = sys && on ? 0.55 : 0.18; m.material.opacity = on ? 1 : 0.25; m.material.transparent = !on; }); };
  }
  function teardown() {
    const st = G.scene; if (!st) return;
    st.alive = false; cancelAnimationFrame(st.raf); if (st.ro) st.ro.disconnect();
    try { st.renderer.dispose(); st.renderer.forceContextLoss(); st.root.traverse((o) => { if (o.material) o.material.dispose(); if (o.geometry && o !== st.skin) { /* shared anatomy attributes stay cached */ } }); if (st.skin) st.skin.geometry.dispose(); } catch { /* already gone */ }
    G.scene = null;
  }

  /* ── page ── */
  function aiFallback(s, B, sys, P, tops) {
    const sorted = sys.filter((x) => x.score != null).sort((a, b) => b.score - a.score), best = sorted.slice(0, 2), worst = sorted.slice(-2).reverse();
    return [`## Your twin today`,
      best.length ? `- Strongest: **${best.map((x) => `${x.n} (${x.score})`).join('**, **')}**` : '- Add labs, a scan or a wearable to score your systems.',
      worst.length ? `- Most room to improve: **${worst.map((x) => `${x.n} (${x.score})`).join('**, **')}**` : '',
      `### Your plan at 12 months`,
      `- Weight ${f1(B.w)} → **${f1(P.w)} kg**, body fat ${f1(B.bf)} → **${f1(P.bf)}%**, fat-free mass ${sgn(P.ffm - B.ffm, 1, ' kg')}`,
      P.vo2 && B.vo2 ? `- VO2max ${f1(B.vo2)} → **${f1(P.vo2)} ml/kg/min**${P.rhr ? `, resting heart rate about **${Math.round(P.rhr)} bpm**` : ''}` : '',
      P.mk1 != null ? `- Myo Score ${P.mk0} → **${P.mk1}**${P.age1 != null && P.age0 != null ? `, biological age ${f1(P.age0)} → **${f1(P.age1)}**` : ''}` : '',
      tops.length ? `### Biggest levers for you\n${tops.map((t) => `- ${t.label}`).join('\n')}` : ''].filter(Boolean).join('\n');
  }
  function projTiles(B, P) {
    const tile = (l, a, b, u, d = 1, better = -1) => { const dv = a != null && b != null ? b - a : null; const cls = dv == null || Math.abs(dv) < 0.05 || !better ? '' : dv * better > 0 ? 'up' : 'down'; return `<div><span>${l}</span><b class="num">${f1(b, d)}</b><em>${u}</em><i class="tw-d ${cls}">${dv == null ? 'now ' + f1(a, d) : `${sgn(dv, d)} from ${f1(a, d)}`}</i></div>`; };
    return `${tile('Weight', B.w, P.w, 'kg', 1, 0)}${tile('Body fat', B.bf, P.bf, '%', 1, -1)}${tile('Fat-free mass', B.ffm, P.ffm, 'kg', 1, 1)}${B.waist ? tile('Waist', B.waist, P.waist, 'cm', 0, -1) : ''}${B.vo2 ? tile('VO2max', B.vo2, P.vo2, 'ml/kg/min', 1, 1) : ''}${B.rhr ? tile('Resting HR', B.rhr, P.rhr, 'bpm', 0, -1) : ''}${B.hrv ? tile('HRV', B.hrv, P.hrv, 'ms', 0, 1) : ''}${P.mk0 != null ? tile('Myo Score', P.mk0, P.mk1, '', 0, 1) : ''}${P.age0 != null ? tile('Biological age', P.age0, P.age1, 'years', 1, -1) : ''}`;
  }
  const dec = (st) => (st >= 1 ? 0 : st === 0.25 ? 2 : 1);
  OS.register('twin', {
    title: 'Digital twin', icon: 'twin',
    render(s) {
      const B = baseline(s), sys = systems(s, B), C = completeness(s, B);
      if (!TW.lev) TW.lev = defaultLevers(s, B);
      const L = TW.lev, P = project(s, B, L), sel = sys.find((x) => x.k === TW.sel);
      const hasThen = !!(B.first && B.firstD && B.first.d < dayKey(addDays(new Date(), -21)));
      const md = (t) => (OS.athlete && OS.athlete.mdl ? OS.athlete.mdl(t) : `<p>${esc(t)}</p>`);
      return `${OS.ui.head('AI digital twin · built from your data', 'Digital twin', 'A 3D model of you, shaped by your measurements and scored by your labs, scans and wearables. Ask it questions, and run your plan forward 12 months before you live it.',
        `<div class="hstat"><span>Twin built</span><b class="num">${C.pct}%</b></div><div class="hstat"><span>Myo Score</span><b class="num">${OS.dash(P.mk0)}</b></div><div class="hstat"><span>Biological age</span><b class="num">${P.age0 != null ? f1(P.age0) : '—'}</b></div>`)}
      <div class="tw">
        <div class="tw-main">
          <section class="card tw-stage"><div class="card-h"><h2>You, in 3D</h2><div class="seg" role="group" aria-label="Layer">${[['status', 'Systems'], ['fat', 'Fat map'], ['body', 'Body']].map(([k, l]) => `<button class="${TW.layer === k ? 'on' : ''}" data-act="tw-layer" data-k="${k}" aria-pressed="${TW.layer === k}">${l}</button>`).join('')}</div></div>
            <div class="tw-3d"><div class="tw-cvbox"></div><p class="tw-load" role="status">${esc(TW.loading || 'Loading your twin…')}</p>
              ${B.rhr ? `<p class="tw-live"><span class="wv-dot ${C.live ? 'on' : ''}" aria-hidden="true"></span>Heart beating at ${Math.round(B.rhr)} bpm${C.live ? ', live from your wearable' : ''}</p>` : ''}</div>
            <div class="tw-time"><label for="tw-t">Timeline</label><input id="tw-t" type="range" min="${hasThen ? -1 : 0}" max="1" step="0.01" value="${TW.t}" aria-valuetext="${TW.t < -0.5 ? 'Then' : TW.t > 0.5 ? 'Plan in 12 months' : 'Now'}">
              <div class="tw-ticks"><span>${hasThen ? `Then · ${esc(fmtDate(B.first.d))}` : ''}</span><span>Now</span><span>Your plan · 12 months</span></div></div>
            ${TW.layer === 'fat' ? (() => { const F = regionFat(B.seg, B.bf); return `<div class="tw-legend"><span>${FAT_LO}% fat</span><i aria-hidden="true"></i><span>${FAT_HI}%+</span></div><p class="small">${B.seg ? `Trunk ${f1(F[0], 0)}% · arms ${f1((F[3] + F[4]) / 2, 0)}% · legs ${f1((F[1] + F[2]) / 2, 0)}%` : `Whole body ${f1(B.bf, 0)}%`}</p>`; })() : ''}
            <p class="fine">${TW.layer === 'fat' ? 'Darker orange means a higher fat share in that region' + (B.seg ? ', from your segmental scan.' : ', from your overall body fat.') : TW.layer === 'status' ? 'Organs are coloured by how that system scores: green strong, amber watch, red priority, grey no data. Tap an organ or a system.' : B.scan ? 'Shaped to your 3D body scan of ' + esc(fmtDate(B.scan.d)) + ': the girths it measured' + (B.scan.sh ? ' and your shoulder width' : '') + ', with your height' + (B.seg ? ' and arm and leg lean mass' : '') + '.' : 'Shape from your height, weight, body fat, fat-free mass' + (B.waist ? ', waist' : '') + (B.seg ? ' and arm and leg lean mass' : '') + '.'}${B.scan ? (TW.layer === 'fat' || TW.layer === 'status' ? '' : ' Between the measured levels the shape is smoothed.') : ' The body is an estimate of your shape, not a scan. <a href="#bodyscan">Scan your shape</a> to fit it to you.'}</p></section>
          <section class="card"><div class="card-h"><h2>Body systems</h2><span class="muted small">Like a check-up board, from your own data</span></div>
            <ul class="tw-sys">${sys.map((x) => `<li><button class="tw-row ${TW.sel === x.k ? 'on' : ''}" data-act="tw-sel" data-k="${x.k}" aria-pressed="${TW.sel === x.k}"><b>${esc(x.n)}</b><span class="tw-bar"><i class="${x.tone}" style="width:${x.score ?? 0}%"></i></span><span class="tw-num num">${x.score ?? '—'}</span>${pill(x.tone, toneWord[x.tone])}</button></li>`).join('')}</ul>
            ${sel ? `<div class="tw-detail"><h3>${esc(sel.n)}</h3>${sel.parts.length ? `<ul class="small">${sel.parts.map((p) => `<li><span>${esc(p.k)}</span><b class="num">${esc(p.lab || '')}</b>${pill(tone(p.v), String(Math.round(p.v)))}</li>`).join('')}</ul>` : '<p class="small muted">No data for this system yet.</p>'}</div>` : ''}</section>
        </div>
        <section class="card"><div class="card-h"><h2>What if: run your plan forward</h2><span class="muted small">12 months</span></div>
          <div class="tw-whatif"><div class="tw-levers">${LEVERS.map(([k, l, mn, mx, st, u]) => `<label><span>${l} <b class="num" id="tw-v-${k}">${k === 'kcal' ? sgn(L[k], 0) : f1(L[k], dec(st))}</b> ${u}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${L[k]}" data-lever="${k}"></label>`).join('')}
            <div class="st-go"><button class="btn sm" data-act="tw-plan">${icon('check', 14)} Make this my plan</button><button class="btn ghost sm" data-act="tw-reset">Reset</button></div></div>
            <div><div class="lb-tiles tw-proj" id="tw-proj">${projTiles(B, P)}</div><p class="small tw-floor" id="tw-floor" ${P.floored ? '' : 'hidden'}>This plan reaches very low body fat, which is hard to sustain and can disrupt hormones, bone and mood. The projection stops at a healthy floor (${B.sex === 'F' ? 15 : 8}%).</p></div></div>
          <p class="fine">Planning estimates from published averages: energy balance with expenditure adapting as weight changes, the Forbes relation for how weight change splits between fat and lean, typical strength-training gains by age and sex, and VO2max responses to weekly cardio. Myo Score and biological age come from the app's own models run on your projected numbers. Bodies vary widely; retest to see your real response.${B.bfKnown ? '' : ' Add a body-composition scan for a sharper projection.'}</p></section>
        <div class="grid g-2">
          <section class="card myo-plan"><div class="card-h"><h2>Ask your twin</h2><span class="chip chip-ai">AI</span></div>
            ${TW.ai ? `<div class="md">${md(TW.ai.text)}</div><p class="fine">Written ${esc(new Date(TW.ai.at).toLocaleString())}${TW.ai.offline ? ' on this device' : ' by Myo AI'}.</p>` : '<p class="small muted">Myo reads your twin: every system score, your data sources and your plan, then explains what is driving your numbers and what to change first.</p>'}
            <div class="st-go"><button class="btn" data-act="tw-brief" ${TW.busy ? 'disabled' : ''}>${icon('coach', 15)} ${TW.busy === 'brief' ? 'Reading your twin…' : 'Brief me'}</button></div>
            <form class="tw-ask" data-submit="tw-ask"><label for="tw-q" class="sr">Ask your twin</label><input id="tw-q" name="q" maxlength="300" placeholder="e.g. What would three more strength sessions a week change?" value="${esc(TW.q)}"><button class="btn sm" ${TW.busy ? 'disabled' : ''}>Ask</button></form>
            ${TW.answer ? `<div class="md tw-answer">${md(TW.answer)}</div>` : ''}${TW.err ? `<p class="small">${esc(TW.err)}</p>` : ''}</section>
          <section class="card"><div class="card-h"><h2>What your twin is built from</h2><span class="muted small">${C.pct}% complete</span></div>
            <ul class="tw-src">${C.items.map(([l, ok, w, go]) => `<li class="${ok ? 'ok' : ''}">${icon(ok ? 'check' : 'plus', 14)}<span>${esc(l)}</span><a class="link small" href="#${go}">${ok ? 'View' : 'Add'}</a></li>`).join('')}</ul>
            <p class="fine">More sources make the twin sharper. Each source stays where it is; the twin reads them on this device.</p></section></div>
        <p class="fine">Your twin is a planning model built from your own data for wellness. It does not diagnose, and it does not predict disease or lifespan. Talk to your clinician about any result that worries you.</p>
      </div>`;
    },
    mount(root, s) {
      const box = root.querySelector('.tw-3d'); if (!box) return;
      const B = baseline(s), P = project(s, B, TW.lev);
      let st = null, dead = false;
      buildScene(box, s, B, P).then((x) => { if (dead || !x) return; st = x; }).catch((e) => { const el = box.querySelector('.tw-load'); if (el) { el.hidden = false; el.textContent = OS.Anatomy.failText ? OS.Anatomy.failText(e).join(' ') : `3D needs WebGL and the anatomy files: ${e.message || e}`; } });
      // the timeline morphs the body; levers update the projection and the plan shape as they move
      const t = root.querySelector('#tw-t');
      if (t) t.addEventListener('input', () => { TW.t = +t.value; if (G.scene && G.scene.morph) G.scene.morph(TW.t); t.setAttribute('aria-valuetext', TW.t < -0.5 ? 'Then' : TW.t > 0.5 ? 'Plan in 12 months' : 'Now'); });
      let pend = 0;
      root.querySelectorAll('[data-lever]').forEach((inp) => inp.addEventListener('input', () => {
        const k = inp.dataset.lever; TW.lev[k] = +inp.value;
        const lab = root.querySelector('#tw-v-' + k); if (lab) lab.textContent = k === 'kcal' ? sgn(+inp.value, 0) : f1(+inp.value, dec(+inp.step));
        clearTimeout(pend); pend = setTimeout(() => {
          const P2 = project(OS.state, B, TW.lev); if (G.scene && G.scene.reshapePlan) G.scene.reshapePlan(P2);
          const box2 = root.querySelector('#tw-proj'); if (box2) box2.innerHTML = projTiles(B, P2); const fl = root.querySelector('#tw-floor'); if (fl) fl.hidden = !P2.floored;
        }, 120);
      }));
      return () => { dead = true; teardown(); };
    }
  });

  OS.act('tw-layer', (el) => { TW.layer = el.dataset.k; OS.render(); });
  OS.act('tw-sel', (el) => { TW.sel = TW.sel === el.dataset.k ? null : el.dataset.k; OS.render(); });
  OS.twinHighlight = (k) => { if (G.scene && G.scene.highlight) G.scene.highlight(k); };
  OS.act('tw-plan', () => { const L = { ...TW.lev }; OS.update((s) => { s.twin = { ...(s.twin || {}), plan: L, planAt: new Date().toISOString() }; }, { render: false }); OS.toast('Saved as your plan. The timeline now runs to it.'); OS.logEvent('note', 'Twin plan saved', `${L.strength} strength sessions, ${L.cardio} cardio min a week, ${L.protein} g/kg protein, ${L.kcal} kcal a day, ${L.sleep} h sleep, ${L.steps} steps`, { go: 'twin' }); });
  OS.act('tw-reset', () => { TW.lev = null; OS.update((s) => { if (s.twin) delete s.twin.plan; }, { render: false }); OS.render(); });
  async function askAI(kind, question) {
    const s = OS.state, B = baseline(s), sys = systems(s, B), L = TW.lev || defaultLevers(s, B), P = project(s, B, L), tops = topLevers(s, B, L), C = completeness(s, B);
    const data = { profile: { age: B.age, sex: B.sex, heightCm: B.h }, now: { weightKg: r1(B.w), bodyFatPct: r1(B.bf), fatFreeKg: r1(B.ffm), waistCm: B.waist, girthsCm: B.scan ? { ...B.scan.g, shoulderWidth: B.scan.sh || undefined, measuredOn: B.scan.d, by: B.scan.src } : undefined, vo2max: r1(B.vo2), restingHr: B.rhr, hrv: B.hrv, sleepH: B.sleep, myoScore: P.mk0, biologicalAge: r1(P.age0) },
      systems: sys.map((x) => ({ system: x.n, score: x.score, evidence: x.parts.map((p) => `${p.k} ${p.lab}`.trim()) })), plan: L, at12Months: { weightKg: r1(P.w), bodyFatPct: r1(P.bf), fatFreeKg: r1(P.ffm), vo2max: r1(P.vo2), restingHr: P.rhr && Math.round(P.rhr), myoScore: P.mk1, biologicalAge: r1(P.age1) },
      biggestLevers: tops.map((t) => t.label), dataCompleteness: C.pct, sampleData: !!s.sample };
    const sample = OS.caps && OS.caps.sample;
    const fallback = () => aiFallback(s, B, sys, P, tops);
    if (!sample) return { text: kind === 'brief' ? fallback() : `${fallback()}\n\n*Myo AI is not available here, so this is the on-device read of your twin. For your question, use What if above to test it.*`, offline: true };
    const prompt = kind === 'brief'
      ? `You are Myo, the physiologist inside the Myo app. This is the member's digital twin: system scores built from their labs, scans and wearables, and a 12-month projection of their current plan. Write a briefing: what is strongest, what is driving the weakest systems (cite the evidence given), and the three changes with the biggest effect for this person, with measurable targets. If sampleData is true, say so in one line. Markdown with "##"/"###" headings and "-" bullets, under 280 words. Wellness guidance only: no diagnosis, no medication or hormone dosing; for any red-flag value, advise seeing a clinician.\nTwin (JSON): ${JSON.stringify(data)}`
      : `You are Myo, the physiologist inside the Myo app. Answer the member's question using their digital twin below. Be specific to their numbers; when the question is a "what if", reason from the projection model (energy balance, training response, VO2max response) and say what would change and roughly how much in 12 months. Markdown, under 220 words. Wellness guidance only: no diagnosis, no medication or hormone dosing, no surgical advice.\nQuestion: ${question}\nTwin (JSON): ${JSON.stringify(data)}`;
    try { const r = await sample(prompt, { cache: false, modelTier: 'complex' }); return { text: (r.text || '').trim() || fallback(), offline: !(r.text || '').trim() }; }
    catch (e) { if (e && e.code === 'not_granted') OS.caps.sample = null; return { text: fallback() + '\n\n*Myo AI could not answer just now, so this is the on-device read.*', offline: true }; }
  }
  OS.act('tw-brief', async () => { if (TW.busy) return; TW.busy = 'brief'; OS.render(); const r = await askAI('brief'); TW.ai = { ...r, at: new Date().toISOString() }; TW.busy = false; OS.render(); });
  OS.act('tw-ask', async (form) => { const q = (form.elements.q.value || '').trim(); if (!q || TW.busy) return; TW.q = q; TW.busy = 'ask'; TW.err = ''; OS.render(); const r = await askAI('ask', q); TW.answer = r.text; TW.busy = false; OS.render(); });

  OS.twin = { baseline, systems, completeness, project, topLevers, factors, prep, shapeInto, fitScan, refOf: () => REF, state: TW };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — SURGERY: a member's surgery companion, and an operating-room workflow board for surgical teams ═══
   My surgery  · plan, countdown and milestones, the prep checklist (shared with Myo Mode's Procedure care),
                 prehab readiness from the member's own data, questions for the surgeon
   Day of      · a family status tracker (checked in → in surgery → in recovery → home) with shareable updates
   Recovery    · a daily check-in (pain, temperature, wound, calf, breathing, fluids) with red-flag escalation,
                 pain and resting-heart-rate trends against the pre-surgery baseline
   OR board    · for surgical teams: rooms and cases, stage times, a checklist adapted from the WHO Surgical Safety
                 Checklist (sign in, time out, sign out), counts with discrepancy alerts, team roster, event log,
                 on-time starts, turnover and overrun, CSV export
   Boundaries: operational and educational only. Myo does not plan, guide or perform surgery, interpret monitoring or
   give clinical instructions; the surgical team's instructions and the hospital's policies always come first.
   The OR board keeps case IDs, not patient names, on this device. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const SG = { tab: 'me', red: null, sel: null, filter: 'all' };
  const TABS = [['me', 'My surgery'], ['day', 'Day of surgery'], ['recover', 'Recovery'], ['or', 'OR board · teams']];
  const PRE = [['ask', 'Questions written down for your surgeon: risks, recovery time, activity limits'], ['meds', 'Full medicine and supplement list (including blood thinners, diabetes and weight-loss medicines, herbal products) given to your surgical team; they decide what to pause'], ['fast', "Your team's eating and drinking instructions for the day before, written down"], ['prehab', 'Prehab plan from your physical therapist'], ['protein', 'Protein target met for the two weeks before'], ['smoke', 'No smoking or vaping'], ['help', 'Ride home and help for the first days arranged'], ['home', 'Home ready: clear paths, essentials within reach, a chair with arms'], ['sleep', 'Sleep window protected the week before'], ['bag', 'Bag packed: ID, insurance card, medicine list, charger, loose clothes']];
  const MILES = [[-42, 'Six weeks out', 'Start prehab and daily walks, stop smoking and vaping, and ask your team which tests you need.'], [-14, 'Two weeks out', 'Hit your protein target daily, protect sleep, and hand your full medicine list to your team.'], [-7, 'One week out', 'Arrange your ride and help at home, set up the house, and confirm the arrival time.'], [-1, 'Day before', "Follow your team's eating, drinking and washing instructions exactly. Pack your bag."], [0, 'Surgery day', 'Bring your medicine list and ID. Hand this phone to your companion for status updates.'], [3, 'First days home', 'Walk a little every few hours, log pain daily, and watch the red flags.'], [14, 'Two weeks', 'Wound check or follow-up with your team; rehab ramps up as they advise.']];
  const QUESTIONS = ['What exactly will be done, and what are the main risks for me?', 'How long will I stay, and when can I walk, drive, work and train again?', 'Which of my medicines and supplements should I pause, and when?', 'What should I eat and drink before, and when do I stop?', 'How will my pain be managed, and what should I do if it is not controlled?', 'Who do I call with a problem after hours?', 'When is my follow-up, and when do stitches or dressings come off?'];
  const DAY = [['in', 'Checked in'], ['preop', 'In pre-op'], ['or', 'In the operating room'], ['under', 'Surgery under way'], ['rec', 'In recovery'], ['room', 'Moved to a room'], ['home', 'Going home']];
  const RED = {
    now: 'Call your local emergency number now (911 in the US).',
    team: 'Call your surgical team today, or their after-hours line. If you cannot reach them, go to urgent care or the emergency department.'
  };

  function ensure(s) { s.procedure = s.procedure || {}; const P = s.procedure; P.checks = P.checks || {}; P.pain = P.pain || []; P.checkins = P.checkins || []; P.status = P.status || {}; P.qs = P.qs || {}; return P; }
  const daysTo = (d) => (d ? Math.round((Date.parse(d + 'T12:00:00') - Date.parse(dayKey() + 'T12:00:00')) / 864e5) : null);
  const tm = (iso) => (iso ? new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '');

  /* ── member: plan, prep, prehab ── */
  function prehab(s) {
    const sc = OS.scores(s), log = (s.training && s.training.log) || [], since = dayKey(addDays(new Date(), -28));
    const sessions = log.filter((x) => x.date >= since).length, L = OS.longevity ? OS.longevity.summary(s, sc) : null;
    const items = [['Training in the last 4 weeks', sessions, `${sessions} session${sessions === 1 ? '' : 's'}`, clamp((sessions / 10) * 100, 0, 100), 'training'],
      ['Readiness today', sc.readiness, sc.readiness == null ? 'No wearable data' : String(sc.readiness), sc.readiness, 'wearables'],
      ['Sleep', s.vitals && s.vitals.sleepH, s.vitals && s.vitals.sleepH ? `${s.vitals.sleepH} h a night` : 'No data', s.vitals && s.vitals.sleepH ? clamp(100 - Math.abs(s.vitals.sleepH - 7.75) * 25, 0, 100) : null, 'sleep'],
      ['Fitness (VO2max)', L && L.vo2 && L.vo2.v, L && L.vo2 && L.vo2.v ? `${Math.round(L.vo2.v)} ml/kg/min` : 'No data', L && L.vo2 && L.vo2.v ? clamp((L.vo2.v / 45) * 90, 0, 100) : null, 'longevity']];
    const have = items.filter((x) => x[3] != null);
    return { items, score: have.length ? Math.round(have.reduce((a, x) => a + x[3], 0) / have.length) : null };
  }
  function meTab(s) {
    const P = ensure(s), dt = daysTo(P.date), H = prehab(s), done = PRE.filter(([k]) => P.checks[k]).length;
    return `<section class="card"><div class="card-h"><h2>Your surgery</h2>${dt == null ? '' : pill(dt > 0 ? 'warn' : dt === 0 ? 'good' : 'muted', dt > 0 ? `In ${dt} day${dt === 1 ? '' : 's'}` : dt === 0 ? 'Today' : `${-dt} day${dt === -1 ? '' : 's'} ago`)}</div>
        <form data-submit="sg-plan" class="lb-grid sg-form">
          <label>Procedure<input name="n" maxlength="80" value="${esc(P.name || '')}" placeholder="e.g. ACL reconstruction"></label>
          <label>Date<input name="d" type="date" value="${esc(P.date || '')}"></label>
          <label>Hospital or centre<input name="where" maxlength="80" value="${esc(P.where || '')}"></label>
          <label>Surgical team contact<input name="call" maxlength="40" value="${esc(P.call || '')}" placeholder="Phone number for questions"></label>
          <label>Anaesthesia, if you know<select name="anes">${['', 'General', 'Regional (spinal or nerve block)', 'Local with sedation', 'Local only', 'Not sure yet'].map((x) => `<option ${P.anes === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
          <div class="lb-wide"><button class="btn sm">${icon('check', 14)} Save</button></div></form></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Getting ready</h2><span class="muted small">${done} of ${PRE.length}</span></div>
          <ul class="mm-checks sg-checks">${PRE.map(([k, t]) => `<li><label class="ped-use tested"><input type="checkbox" data-change="sg-check" data-k="${k}" ${P.checks[k] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul>
          <p class="fine">The same list appears in Myo Mode's Procedure care.</p></section>
        <section class="card"><div class="card-h"><h2>Milestones</h2></div>
          <ol class="sg-miles">${MILES.map(([d, t, x]) => { const when = P.date ? fmtDate(dayKey(addDays(new Date(P.date + 'T12:00:00'), d))) : ''; const past = dt != null && -dt >= d; return `<li class="${past ? 'past' : ''}"><b>${t}</b>${when ? ` <span class="muted small">${when}</span>` : ''}<p class="small">${esc(x)}</p></li>`; }).join('')}</ol></section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Prehab readiness</h2>${H.score != null ? pill(H.score >= 75 ? 'good' : H.score >= 50 ? 'warn' : 'bad', `${H.score} / 100`) : ''}</div>
          <p class="small">Fitter, well-slept, well-fed people tend to recover faster. This reads your own Myo data; it is not a surgical fitness assessment, which your team does.</p>
          <ul class="sg-pre">${H.items.map(([l, , txt, v, go]) => `<li><span>${l}</span><b>${esc(txt)}</b><i class="tw-bar"><i class="${v == null ? 'muted' : v >= 75 ? 'good' : v >= 50 ? 'warn' : 'bad'}" style="width:${v ?? 0}%"></i></i><a class="link small" href="#${go}">Open</a></li>`).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Questions for your surgeon</h2></div>
          <ul class="mm-checks sg-checks">${QUESTIONS.map((q, i) => `<li><label class="ped-use tested"><input type="checkbox" data-change="sg-q" data-k="${i}" ${P.qs[i] ? 'checked' : ''}> ${esc(q)}</label></li>`).join('')}</ul>
          <form data-submit="sg-myq" class="tw-ask"><label class="sr" for="sg-myq">Add your own question</label><input id="sg-myq" name="q" maxlength="160" placeholder="Add your own question"><button class="btn sm">Add</button></form>
          ${(P.myqs || []).length ? `<ul class="small sg-myqs">${P.myqs.map((q, i) => `<li>${esc(q)} <button class="lb-del" data-act="sg-myq-del" data-i="${i}" aria-label="Remove question">${icon('x', 12)}</button></li>`).join('')}</ul>` : ''}</section></div>
      <p class="fine">Myo helps you prepare for and recover from a procedure your surgical team plans. It does not plan, guide or perform surgery: your team's instructions come first.</p>`;
  }

  /* ── member: day of surgery ── */
  function dayTab(s) {
    const P = ensure(s), st = P.status, cur = [...DAY].reverse().find(([k]) => st[k]);
    const text = statusText(P);
    return `<section class="card"><div class="card-h"><h2>Status for family</h2>${cur ? pill('good', cur[1]) : pill('muted', 'Not started')}</div>
        <p class="small">Give this phone to the person waiting for you. Each time the hospital updates them, tap the step to time-stamp it, then send the update.</p>
        <ol class="sg-steps">${DAY.map(([k, l], i) => `<li class="${st[k] ? 'done' : ''} ${cur && cur[0] === k ? 'cur' : ''}"><button class="sg-step" data-act="sg-stage" data-k="${k}" aria-pressed="${!!st[k]}"><span class="sg-n">${i + 1}</span><b>${l}</b><span class="muted small">${st[k] ? tm(st[k]) : 'Tap when it happens'}</span></button></li>`).join('')}</ol>
        <div class="st-go"><button class="btn" data-act="sg-share" ${cur ? '' : 'disabled'}>${icon('send', 16)} Send update</button><button class="btn ghost sm" data-act="sg-stage-reset">Start over</button></div>
        <pre class="sg-msg" aria-label="Update text">${esc(text)}</pre></section>
      <section class="card"><div class="card-h"><h2>While you wait</h2></div><ul class="small bc-ref">
        <li>Many hospitals show a status board with a tracking number instead of a name. Ask for the number at check-in.</li>
        <li>Surgeries often run longer than planned; a long wait is common and is not, by itself, a sign of a problem.</li>
        <li>The surgeon or a nurse usually speaks with the family after surgery. Keep your phone charged and on.</li>
        <li>Recovery-room visits are often short and limited to one or two people.</li></ul></section>`;
  }
  function statusText(P) {
    const st = P.status, cur = [...DAY].reverse().find(([k]) => st[k]);
    if (!cur) return 'No updates yet.';
    return `Update${P.name ? ` on ${P.name}` : ''}: ${cur[1].toLowerCase()} since ${tm(st[cur[0]])}.\n${DAY.filter(([k]) => st[k]).map(([k, l]) => `${tm(st[k])}  ${l}`).join('\n')}`;
  }

  /* ── member: recovery ── */
  function redOf(c) {
    if (c.chest || c.breath === 'bad' || c.blood) return { lvl: 'now', why: [c.chest && 'chest pain', c.breath === 'bad' && 'hard to breathe', c.blood && 'coughing up blood'].filter(Boolean) };
    const tC = c.tempU === 'F' && c.temp != null ? (c.temp - 32) / 1.8 : c.temp;
    const why = [tC != null && tC >= 38 && `temperature ${c.temp}°${c.tempU || 'C'}`, c.wound === 'red' && 'redness spreading from the wound', c.wound === 'pus' && 'pus or a bad smell from the wound', c.wound === 'open' && 'the wound opening', c.calf && 'calf pain or swelling', c.fluids && "can't keep fluids down", c.urine && 'no urine for 8 hours or more', c.pain >= 8 && 'pain at 8 or more'].filter(Boolean);
    return why.length ? { lvl: 'team', why } : null;
  }
  function recoverTab(s) {
    const P = ensure(s), ci = P.checkins.slice().reverse(), dt = daysTo(P.date);
    const W = s.wear || {}, src = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).find((k) => W[k] && W[k].days && W[k].days.length);
    let rhr = '';
    if (src && P.date) {
      const days = W[src].days, pre = days.filter((x) => x.d < P.date && x.d >= dayKey(addDays(new Date(P.date + 'T12:00:00'), -14)) && x.rhr), post = days.filter((x) => x.d >= P.date && x.rhr);
      const base = pre.length ? pre.reduce((a, x) => a + x.rhr, 0) / pre.length : null, last = post.slice(-1)[0];
      if (base && last) rhr = `<p class="small">Resting heart rate: <b>${Math.round(last.rhr)} bpm</b> on ${fmtDate(last.d)}, against ${Math.round(base)} bpm in the two weeks before surgery. It usually runs higher for a while after surgery and settles back as you recover.</p>`;
    }
    const pain = P.pain.slice(-14);
    const chart = pain.length >= 2 ? (() => { const W2 = 560, H2 = 130, X = (i) => 30 + (i / (pain.length - 1)) * (W2 - 40), Y = (v) => 10 + (1 - v / 10) * (H2 - 30);
      return `<svg class="sg-pain" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Pain over the last ${pain.length} logs, 0 to 10">${[0, 5, 10].map((v) => `<line class="bc-grid" x1="30" x2="${W2 - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text class="bc-ax" x="24" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
        <path class="bc-ln bc-fat" d="${pain.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x.v).toFixed(1)}`).join(' ')}"/>${pain.map((x, i) => `<circle class="bc-mk bc-fat" cx="${X(i).toFixed(1)}" cy="${Y(x.v).toFixed(1)}" r="3.5"><title>${fmtDate(x.d)}: ${x.v}/10</title></circle>`).join('')}
        <text class="bc-ax" x="30" y="${H2 - 6}">${fmtDate(pain[0].d)}</text><text class="bc-ax" x="${W2 - 10}" y="${H2 - 6}" text-anchor="end">${fmtDate(pain[pain.length - 1].d)}</text></svg>`; })() : '<p class="small muted">Two or more daily logs draw your pain trend.</p>';
    const red = SG.red;
    return `<section class="card"><div class="card-h"><h2>Daily check-in</h2>${dt != null && dt <= 0 ? `<span class="muted small">Day ${-dt} after surgery</span>` : ''}</div>
        <form data-submit="sg-checkin" class="lb-grid sg-form">
          <label>Pain now, 0 to 10<input name="pain" type="number" min="0" max="10" required></label>
          <label>Temperature<span class="sg-temp"><input name="temp" type="number" step="0.1" min="30" max="110" inputmode="decimal"><select name="tempU"><option>C</option><option>F</option></select></span></label>
          <label>Wound<select name="wound"><option value="ok">Dry, or as your team expected</option><option value="fluid">A little clear fluid</option><option value="red">Redness spreading from it</option><option value="pus">Pus or a bad smell</option><option value="open">Edges opening</option></select></label>
          <label>Breathing<select name="breath"><option value="ok">Normal</option><option value="bad">Short of breath or hard to breathe</option></select></label>
          <fieldset class="lb-wide sg-flags"><legend class="small">Tick any that apply</legend>
            ${[['chest', 'Chest pain'], ['blood', 'Coughing up blood'], ['calf', 'Calf pain or swelling'], ['fluids', "Can't keep fluids down"], ['urine', 'No urine for 8 hours or more']].map(([k, l]) => `<label class="ped-use tested"><input type="checkbox" name="${k}"> ${l}</label>`).join('')}</fieldset>
          <label class="lb-wide">Note<input name="note" maxlength="140" placeholder="Walking, sleep, appetite, anything new"></label>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Save check-in</button></div></form>
        ${red ? `<div class="banner bad sg-red" role="alert"><b>${red.lvl === 'now' ? 'Emergency' : 'Call your surgical team today'}:</b> ${esc(red.why.join(', '))}. ${RED[red.lvl]}${P.call && red.lvl === 'team' ? ` Your team: <a href="tel:${esc(P.call.replace(/[^\d+]/g, ''))}">${esc(P.call)}</a>.` : ''}</div>` : ''}
        <p class="fine">For tracking, not diagnosis. Your surgical team's instructions come first; if something worries you, call them.</p>
        ${OS.procedure ? OS.procedure.clearLine(s) : ''}</section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Pain trend</h2></div>${chart}${rhr}<div class="st-go"><a class="btn ghost sm" href="#pt">Rehab plans</a><a class="btn ghost sm" href="#logbook">Log book</a></div></section>
        <section class="card"><div class="card-h"><h2>Check-ins</h2><span class="muted small">${ci.length}</span></div>
          ${ci.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Recovery check-ins</caption><thead><tr><th scope="col">Day</th><th scope="col">Pain</th><th scope="col">Temp</th><th scope="col">Wound</th><th scope="col">Flags</th></tr></thead><tbody>
            ${ci.slice(0, 14).map((c) => { const r = redOf(c); return `<tr><th scope="row" class="small">${esc(fmtDate(c.d))}</th><td class="num">${c.pain}</td><td class="num">${c.temp != null ? `${c.temp}°${c.tempU || 'C'}` : '—'}</td><td class="small">${esc({ ok: 'As expected', fluid: 'Clear fluid', red: 'Spreading redness', pus: 'Pus or smell', open: 'Opening' }[c.wound] || '')}</td><td>${r ? pill('bad', r.lvl === 'now' ? 'Emergency' : 'Call team') : pill('good', 'None')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="small muted">No check-ins yet.</p>'}</section></div>`;
  }

  /* ── OR board for surgical teams ── */
  const STAGES = [['sched', 'Scheduled'], ['preop', 'In pre-op'], ['inroom', 'In room'], ['anes', 'Anaesthesia start'], ['incision', 'Incision'], ['closing', 'Closing'], ['out', 'Out of room'], ['pacu', 'In recovery (PACU)'], ['done', 'PACU discharge']];
  const CHECK = {
    signin: ['Sign in', 'Before induction of anaesthesia', ['Patient has confirmed identity, site, procedure and consent', 'Site marked, or not applicable', 'Anaesthesia machine and medication check complete', 'Pulse oximeter on the patient and working', 'Known allergies checked', 'Difficult airway or aspiration risk checked; equipment and help available if yes', 'Risk of more than 500 ml blood loss (7 ml/kg in children) checked; access and fluids planned if yes']],
    timeout: ['Time out', 'Before skin incision', ['Every team member introduced by name and role', 'Surgeon, anaesthetist and nurse confirm patient, site and procedure', 'Antibiotic prophylaxis given in the last 60 minutes, or not applicable', 'Surgeon: critical or non-routine steps, expected duration and blood loss reviewed', 'Anaesthesia team: patient-specific concerns reviewed', 'Nursing team: sterility, including indicator results, confirmed; equipment issues raised', 'Essential imaging displayed, or not applicable']],
    signout: ['Sign out', 'Before the patient leaves the room', ['Name of the procedure recorded', 'Instrument, sponge and needle counts complete and correct', 'Specimens labelled with the patient identifier', 'Equipment problems to address noted', 'Key concerns for recovery reviewed by surgeon, anaesthetist and nurse']]
  };
  const COUNTS = [['sponges', 'Sponges'], ['sharps', 'Sharps and needles'], ['instr', 'Instruments']];
  function orEnsure(s) { if (!s.ortools || !Array.isArray(s.ortools.cases)) s.ortools = { cases: [], day: dayKey() }; return s.ortools; }
  const stageOf = (c) => [...STAGES].reverse().find(([k]) => c.times && c.times[k]) || STAGES[0];
  const mins = (a, b) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 60000) : null);
  const hhmm = (m) => (m == null ? '—' : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);
  const phaseDone = (c, k) => CHECK[k][2].every((_, i) => c.check && c.check[k] && c.check[k][i]);
  const countOk = (c, k) => { const x = (c.counts || {})[k]; if (!x || x.final == null || x.final === '') return null; return +x.final === (+x.start || 0) + (+x.added || 0); };
  function kpis(O) {
    const cs = O.cases, rooms = [...new Set(cs.map((c) => c.room))].sort();
    let onTime = 0, firsts = 0; const turns = [], over = [];
    rooms.forEach((r) => {
      const list = cs.filter((c) => c.room === r).sort((a, b) => (a.sched || '').localeCompare(b.sched || ''));
      const f = list[0]; if (f && f.times && f.times.inroom && f.sched) { firsts++; const sch = Date.parse(`${O.day}T${f.sched}`); if (Date.parse(f.times.inroom) - sch <= 5 * 60000) onTime++; }
      for (let i = 1; i < list.length; i++) { const t = mins(list[i - 1].times && list[i - 1].times.out, list[i].times && list[i].times.inroom); if (t != null && t >= 0) turns.push(t); }
      list.forEach((c) => { const d = mins(c.times && c.times.inroom, c.times && c.times.out); if (d != null && c.est) over.push(d - c.est); });
    });
    const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
    return { rooms, onTime, firsts, turn: avg(turns), over: avg(over), done: cs.filter((c) => c.times && c.times.out).length, live: cs.filter((c) => c.times && c.times.inroom && !c.times.out).length, total: cs.length };
  }
  function sampleDay() {
    const d = dayKey(), at = (h, m) => new Date(`${d}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`).toISOString();
    const mk = (room, caseId, proc, sched, est, times, extra = {}) => ({ id: uid(), room, caseId, proc, sched, est, times, team: { surgeon: 'Surgeon A', anaes: 'Anaesthetist B', scrub: 'Scrub C', circ: 'Circulator D' }, check: {}, counts: {}, events: [], sample: true, ...extra });
    const full = (n) => Array.from({ length: n }, () => true);
    return [
      mk('OR 1', 'C-1041', 'Laparoscopic cholecystectomy', '07:30', 75, { sched: at(6, 0), preop: at(6, 50), inroom: at(7, 32), anes: at(7, 40), incision: at(8, 0), closing: at(8, 52), out: at(9, 5), pacu: at(9, 10) }, { check: { signin: full(7), timeout: full(7), signout: full(5) }, counts: { sponges: { start: 20, added: 10, final: 30 }, sharps: { start: 12, added: 0, final: 12 }, instr: { start: 64, added: 0, final: 64 } } }),
      mk('OR 1', 'C-1042', 'Inguinal hernia repair', '09:15', 60, { sched: at(6, 0), preop: at(8, 40), inroom: at(9, 31), anes: at(9, 38), incision: at(9, 55) }, { check: { signin: full(7), timeout: full(7) }, counts: { sponges: { start: 10, added: 5 }, sharps: { start: 8, added: 2 }, instr: { start: 48, added: 0 } } }),
      mk('OR 1', 'C-1043', 'Knee arthroscopy', '11:00', 50, { sched: at(6, 0), preop: at(10, 5) }),
      mk('OR 2', 'C-2071', 'Total hip replacement', '07:30', 120, { sched: at(6, 0), preop: at(6, 45), inroom: at(7, 41), anes: at(7, 50), incision: at(8, 25), closing: at(10, 5), out: at(10, 30), pacu: at(10, 36) }, { check: { signin: full(7), timeout: full(7), signout: full(5) }, counts: { sponges: { start: 30, added: 10, final: 40 }, sharps: { start: 15, added: 5, final: 20 }, instr: { start: 112, added: 4, final: 116 } } }),
      mk('OR 2', 'C-2072', 'Carpal tunnel release', '11:00', 35, { sched: at(6, 0), preop: at(10, 20), inroom: at(11, 4) }, { check: { signin: full(7) } }),
      mk('OR 3', 'C-3011', 'Cataract extraction', '08:00', 25, { sched: at(6, 0), preop: at(7, 20), inroom: at(7, 58), anes: at(8, 2), incision: at(8, 10), closing: at(8, 27), out: at(8, 33), pacu: at(8, 36), done: at(9, 20) }, { check: { signin: full(7), timeout: full(7), signout: full(5) } }),
      mk('OR 3', 'C-3012', 'Cataract extraction', '08:45', 25, { sched: at(6, 0), preop: at(8, 10), inroom: at(8, 49), anes: at(8, 52), incision: at(9, 0), closing: at(9, 18), out: at(9, 24), pacu: at(9, 27) }, { check: { signin: full(7), timeout: full(7), signout: full(5) } })
    ];
  }
  function orTab(s) {
    const O = orEnsure(s), K = kpis(O), sel = O.cases.find((c) => c.id === SG.sel);
    const rows = O.cases.slice().sort((a, b) => a.room.localeCompare(b.room) || (a.sched || '').localeCompare(b.sched || ''));
    const now = new Date().toISOString();
    const caseRow = (c) => { const [k, l] = stageOf(c), since = c.times && c.times[k], inRoom = mins(c.times && c.times.inroom, (c.times && c.times.out) || now);
      const warn = (c.times && c.times.incision && !phaseDone(c, 'timeout')) || COUNTS.some(([x]) => countOk(c, x) === false);
      return `<tr class="${SG.sel === c.id ? 'on' : ''}"><th scope="row"><button class="link" data-act="sg-case" data-id="${c.id}">${esc(c.caseId)}</button></th><td class="small">${esc(c.room)}</td><td class="small">${esc(c.proc)}</td><td class="num">${esc(c.sched || '—')}</td>
        <td>${pill(k === 'done' || k === 'pacu' ? 'good' : k === 'sched' || k === 'preop' ? 'muted' : 'warn', l)} <span class="muted small">${since && k !== 'sched' ? tm(since) : ''}</span></td><td class="num">${c.times && c.times.inroom ? hhmm(inRoom) : '—'}${c.est ? ` / ${c.est} min` : ''}</td><td>${warn ? pill('bad', 'Check') : ''}</td></tr>`; };
    return `<div class="banner sg-or-note" role="note"><b>For surgical teams.</b> An operational board: stage times, checklist completion, counts and turnover. It gives no clinical guidance and does not replace your hospital's policies or systems. Use case IDs, not patient names: this board is stored on this device until Myo runs on a HIPAA-compliant service under your hospital's agreement.</div>
      <section class="card"><div class="card-h"><h2>Today's rooms</h2><span class="muted small">${esc(fmtDate(O.day))}</span></div>
        <div class="lb-tiles">${[['Cases', `${K.done}/${K.total}`, 'out of room'], ['In rooms now', K.live, 'cases'], ['First-case on-time starts', K.firsts ? `${K.onTime}/${K.firsts}` : '—', 'in room within 5 min'], ['Average turnover', K.turn == null ? '—' : K.turn, K.turn == null ? '' : 'min, out to next in'], ['Average overrun', K.over == null ? '—' : (K.over > 0 ? '+' : '') + K.over, K.over == null ? '' : 'min against estimate']].map(([l, v, u]) => `<div><span>${l}</span><b>${v}</b><em>${u}</em></div>`).join('')}</div>
        ${rows.length ? `<div class="tbl-wrap"><table class="tbl compact sg-board"><caption class="sr">Cases by room</caption><thead><tr><th scope="col">Case</th><th scope="col">Room</th><th scope="col">Procedure</th><th scope="col">Start</th><th scope="col">Status</th><th scope="col">In room / est.</th><th scope="col"><span class="sr">Alerts</span></th></tr></thead><tbody>${rows.map(caseRow).join('')}</tbody></table></div>` : '<p class="small muted">No cases yet. Add one below, or load a sample day to explore.</p>'}
        <div class="st-go">${O.cases.some((c) => c.sample) ? '<button class="btn ghost sm" data-act="sg-or-clear-sample">Remove sample day</button>' : '<button class="btn ghost sm" data-act="sg-or-sample">Load a sample day</button>'}${O.cases.length ? '<button class="btn ghost sm" data-act="sg-or-csv">Download case times (CSV)</button>' : ''}</div></section>
      ${sel ? caseCard(sel) : ''}
      <section class="card"><div class="card-h"><h2>Add a case</h2></div>
        <form data-submit="sg-or-add" class="lb-grid sg-form">
          <label>Case ID<input name="caseId" maxlength="20" required placeholder="e.g. C-1044 (not a name)"></label><label>Room<input name="room" maxlength="12" required placeholder="OR 1"></label>
          <label>Procedure<input name="proc" maxlength="80" required></label><label>Scheduled start<input name="sched" type="time" required></label><label>Estimated minutes<input name="est" type="number" min="5" max="900"></label>
          <label>Surgeon (role or initials)<input name="surgeon" maxlength="30"></label><div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Add case</button></div></form></section>`;
  }
  function caseCard(c) {
    const [k] = stageOf(c), next = STAGES[STAGES.findIndex(([x]) => x === k) + 1];
    const tOutWarn = next && next[0] === 'incision' && !phaseDone(c, 'timeout'), sOutWarn = next && next[0] === 'out' && !phaseDone(c, 'signout'), sInWarn = next && next[0] === 'anes' && !phaseDone(c, 'signin');
    const step = (x, l) => `<li class="${c.times && c.times[x] ? 'done' : ''}"><span>${l}</span><b class="num">${c.times && c.times[x] ? tm(c.times[x]) : '—'}</b></li>`;
    return `<section class="card sg-case"><div class="card-h"><h2>${esc(c.caseId)} · ${esc(c.proc)}</h2><button class="btn ghost sm" data-act="sg-case" data-id="">Close</button></div>
      <div class="grid g-2"><div><h3 class="bc-h3">Stages</h3><ol class="sg-stages">${STAGES.map(([x, l]) => step(x, l)).join('')}</ol>
          ${next ? `<div class="st-go"><button class="btn" data-act="sg-or-next" data-id="${c.id}">Mark: ${esc(next[1])} now</button><button class="btn ghost sm" data-act="sg-or-undo" data-id="${c.id}">Undo last</button></div>` : '<p class="small">Case complete.</p>'}
          ${tOutWarn ? '<p class="banner warn small" role="status">Time out is not complete yet.</p>' : sInWarn ? '<p class="banner warn small" role="status">Sign in is not complete yet.</p>' : sOutWarn ? '<p class="banner warn small" role="status">Sign out is not complete yet.</p>' : ''}
          <h3 class="bc-h3">Counts</h3><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th scope="col">Item</th><th scope="col">Start</th><th scope="col">Added</th><th scope="col">Final</th><th scope="col">Status</th></tr></thead><tbody>
            ${COUNTS.map(([x, l]) => { const v = (c.counts || {})[x] || {}, ok = countOk(c, x); return `<tr><th scope="row">${l}</th>${['start', 'added', 'final'].map((f) => `<td><input class="sg-cnt" type="number" min="0" max="999" value="${v[f] ?? ''}" data-change="sg-or-count" data-id="${c.id}" data-k="${x}" data-f="${f}" aria-label="${l} ${f}"></td>`).join('')}<td>${ok == null ? pill('muted', 'Open') : ok ? pill('good', 'Correct') : pill('bad', 'Discrepancy')}</td></tr>`; }).join('')}</tbody></table></div>
          ${COUNTS.some(([x]) => countOk(c, x) === false) ? '<p class="banner bad small" role="alert">Count discrepancy: stop and follow your hospital\'s count policy before closing.</p>' : ''}</div>
        <div>${Object.entries(CHECK).map(([key, [name, when, items]]) => `<h3 class="bc-h3">${name} <span class="muted">· ${when}</span> ${phaseDone(c, key) ? pill('good', 'Complete') : ''}</h3><ul class="mm-checks sg-checks">${items.map((t, i) => `<li><label class="ped-use tested"><input type="checkbox" data-change="sg-or-check" data-id="${c.id}" data-k="${key}" data-i="${i}" ${c.check && c.check[key] && c.check[key][i] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul>`).join('')}
          <p class="fine">Checklist adapted from the WHO Surgical Safety Checklist (2009). Adapt it to your hospital's version.</p></div></div>
      <div class="grid g-2"><div><h3 class="bc-h3">Team</h3><form data-submit="sg-or-team" class="lb-grid sg-form" data-id="${c.id}">${[['surgeon', 'Surgeon'], ['anaes', 'Anaesthesia'], ['scrub', 'Scrub'], ['circ', 'Circulator']].map(([f, l]) => `<label>${l}<input name="${f}" maxlength="30" value="${esc((c.team || {})[f] || '')}"></label>`).join('')}<div class="lb-wide"><button class="btn sm">Save team</button></div></form></div>
        <div><h3 class="bc-h3">Event log</h3><form data-submit="sg-or-event" class="tw-ask" data-id="${c.id}"><label class="sr" for="sg-ev">Event</label><input id="sg-ev" name="t" maxlength="140" placeholder="e.g. Extra instrument tray opened"><button class="btn sm">Log</button></form>
          <ul class="small sg-events">${(c.events || []).slice().reverse().map((e) => `<li><b class="num">${tm(e.at)}</b> ${esc(e.t)}</li>`).join('') || '<li class="muted">Nothing logged.</li>'}</ul></div></div></section>`;
  }

  OS.register('surgery', {
    title: 'Surgery', icon: 'surgery',
    render(s) {
      const body = SG.tab === 'day' ? dayTab(s) : SG.tab === 'recover' ? recoverTab(s) : SG.tab === 'or' ? orTab(s) : meTab(s);
      return `${OS.ui.head('Surgery companion · OR workflow', 'Surgery', 'Prepare for your procedure, keep family updated on the day, and track recovery with clear red flags. Surgical teams get an operational board for rooms, checklists and counts.')}
        <div class="sg"><div class="seg kt-tabs" role="tablist" aria-label="Surgery">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${SG.tab === k}" data-act="sg-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount() { if (SG.tab !== 'or') return; const t = setInterval(() => { if (OS.current === 'surgery' && SG.tab === 'or' && !document.querySelector('.sg-case input:focus, .sg-form input:focus')) OS.render(); }, 60000); return () => clearInterval(t); }
  });

  const upd = (fn) => OS.update((s) => { fn(ensure(s), s); }, { keepSample: true });
  OS.act('sg-tab', (el) => { SG.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'me'; OS.render(); });
  OS.act('sg-plan', (f) => upd((P) => { P.name = f.elements.n.value.trim().slice(0, 80); P.date = f.elements.d.value || ''; P.where = f.elements.where.value.trim().slice(0, 80); P.call = f.elements.call.value.trim().slice(0, 40); P.anes = f.elements.anes.value; }));
  OS.change('sg-check', (el) => upd((P) => { P.checks[el.dataset.k] = el.checked; }));
  OS.change('sg-q', (el) => upd((P) => { P.qs[el.dataset.k] = el.checked; }));
  OS.act('sg-myq', (f) => { const q = f.elements.q.value.trim(); if (!q) return; upd((P) => { P.myqs = (P.myqs || []).concat([q.slice(0, 160)]); }); });
  OS.act('sg-myq-del', (el) => upd((P) => { P.myqs.splice(+el.dataset.i, 1); }));
  OS.act('sg-stage', (el) => { const k = el.dataset.k; upd((P) => { if (P.status[k]) delete P.status[k]; else P.status[k] = new Date().toISOString(); }); });
  OS.act('sg-stage-reset', () => { if (confirm('Clear all of today\'s status steps?')) upd((P) => { P.status = {}; }); });
  OS.act('sg-share', async () => {
    const t = statusText(ensure(OS.state));
    try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch { /* cancelled */ return; }
    try { await navigator.clipboard.writeText(t); OS.toast('Update copied. Paste it into a message.'); } catch { OS.toast('Select the update text below and copy it.'); }
  });
  OS.act('sg-checkin', (f) => {
    const e = f.elements, num = (v) => (v === '' || v == null ? null : +v);
    const c = { d: dayKey(), at: new Date().toISOString(), pain: clamp(+e.pain.value || 0, 0, 10), temp: num(e.temp.value), tempU: e.tempU.value, wound: e.wound.value, breath: e.breath.value, chest: e.chest.checked, blood: e.blood.checked, calf: e.calf.checked, fluids: e.fluids.checked, urine: e.urine.checked, note: e.note.value.trim().slice(0, 140) };
    SG.red = redOf(c);
    upd((P) => { P.checkins = P.checkins.filter((x) => x.d !== c.d).concat([c]); P.pain = P.pain.filter((x) => x.d !== c.d).concat([{ d: c.d, v: c.pain, note: c.note }]); });
    OS.logEvent(SG.red ? 'symptom' : 'note', 'Surgery recovery check-in', `pain ${c.pain}/10${c.temp != null ? ` · ${c.temp}°${c.tempU}` : ''}${SG.red ? ` · red flag: ${SG.red.why.join(', ')}` : ''}`, { go: 'surgery' });
    if (!SG.red) OS.toast('Check-in saved');
  });
  // OR board
  const orUpd = (id, fn) => OS.update((s) => { const c = orEnsure(s).cases.find((x) => x.id === id); if (c) fn(c); }, { keepSample: true });
  OS.act('sg-case', (el) => { SG.sel = el.dataset.id || null; OS.render(); });
  OS.act('sg-or-sample', () => OS.update((s) => { const O = orEnsure(s); O.day = dayKey(); O.cases = O.cases.concat(sampleDay()); }, { keepSample: true }));
  OS.act('sg-or-clear-sample', () => OS.update((s) => { const O = orEnsure(s); O.cases = O.cases.filter((c) => !c.sample); }, { keepSample: true }));
  OS.act('sg-or-add', (f) => { const e = f.elements, id = uid(); OS.update((s) => { const O = orEnsure(s); O.day = dayKey(); O.cases.push({ id, caseId: e.caseId.value.trim().slice(0, 20), room: e.room.value.trim().slice(0, 12), proc: e.proc.value.trim().slice(0, 80), sched: e.sched.value, est: +e.est.value || null, times: { sched: new Date().toISOString() }, team: { surgeon: e.surgeon.value.trim().slice(0, 30) }, check: {}, counts: {}, events: [] }); }, { keepSample: true }); SG.sel = id; OS.render(); });
  OS.act('sg-or-next', (el) => orUpd(el.dataset.id, (c) => { const [k] = stageOf(c), nx = STAGES[STAGES.findIndex(([x]) => x === k) + 1]; if (!nx) return; c.times = c.times || {}; c.times[nx[0]] = new Date().toISOString(); c.events = (c.events || []).concat([{ at: c.times[nx[0]], t: nx[1] }]); }));
  OS.act('sg-or-undo', (el) => orUpd(el.dataset.id, (c) => { const [k] = stageOf(c); if (k !== 'sched' && c.times) { delete c.times[k]; c.events = (c.events || []).concat([{ at: new Date().toISOString(), t: `Undid ${STAGES.find(([x]) => x === k)[1]}` }]); } }));
  OS.change('sg-or-check', (el) => orUpd(el.dataset.id, (c) => { c.check = c.check || {}; c.check[el.dataset.k] = c.check[el.dataset.k] || []; c.check[el.dataset.k][+el.dataset.i] = el.checked; if (phaseDone(c, el.dataset.k)) c.events = (c.events || []).concat([{ at: new Date().toISOString(), t: `${CHECK[el.dataset.k][0]} complete` }]); }));
  OS.change('sg-or-count', (el) => orUpd(el.dataset.id, (c) => { c.counts = c.counts || {}; const x = (c.counts[el.dataset.k] = c.counts[el.dataset.k] || {}); x[el.dataset.f] = el.value === '' ? null : clamp(Math.round(+el.value), 0, 999); }));
  OS.act('sg-or-team', (f) => orUpd(f.dataset.id, (c) => { c.team = { surgeon: f.elements.surgeon.value.trim(), anaes: f.elements.anaes.value.trim(), scrub: f.elements.scrub.value.trim(), circ: f.elements.circ.value.trim() }; }));
  OS.act('sg-or-event', (f) => { const t = f.elements.t.value.trim(); if (t) orUpd(f.dataset.id, (c) => { c.events = (c.events || []).concat([{ at: new Date().toISOString(), t: t.slice(0, 140) }]); }); });
  OS.act('sg-or-csv', () => {
    const O = orEnsure(OS.state), head = ['case_id', 'room', 'procedure', 'scheduled', 'est_min', ...STAGES.slice(1).map(([k]) => k), 'in_room_min', 'sign_in', 'time_out', 'sign_out', 'counts_ok'];
    const rows = O.cases.map((c) => [c.caseId, c.room, c.proc, c.sched, c.est || '', ...STAGES.slice(1).map(([k]) => (c.times && c.times[k]) || ''), mins(c.times && c.times.inroom, c.times && c.times.out) ?? '', phaseDone(c, 'signin'), phaseDone(c, 'timeout'), phaseDone(c, 'signout'), COUNTS.every(([x]) => countOk(c, x) !== false)]);
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const blob = new Blob([[head.join(','), ...rows.map((r) => r.map(q).join(','))].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `or-board-${O.day}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });

  OS.surgery = { redOf, statusText, kpis, phaseDone, countOk, sampleDay, STAGES, CHECK, state: SG };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BODY ATLAS: the whole body, how every system works, how they connect, from embryo to end of life ═══
   How it works  · twelve systems (the eleven organ systems plus the senses): what each does, its parts, figures, and
                   its whole arc — before birth, childhood and teens, adult ageing, the end of life — what keeps it
                   strong, and the member's own numbers for it
   Connections   · a map of the systems and the links between them (nerves, hormones, blood, immune signals,
                   nutrients), tap a system to follow its links
   Embryo to end of life · the germ layers every organ comes from, the milestones from fertilisation to the end of
                   life (each linked to the Myo pages for that stage), and how key capacities rise and fall
   Your stage    · what is changing in each system at the member's age and what moves it
   End of life   · what dying usually looks like, palliative and hospice care, a plan-ahead checklist (advance
                   directive, healthcare proxy, donation; ticks kept on this device), donation and grief
   Education, not medical or legal advice. Life curves are typical averages for untrained people; training changes them. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const AT = { tab: 'systems', sys: 'nervous', node: null, stage: null };
  const TABS = [['systems', 'How it works'], ['connect', 'How it connects'], ['life', 'Embryo to end of life'], ['you', 'Your stage'], ['eol', 'End of life']];
  // [key, name, germ layer(s), body view, what it does, parts, figures, develops, ages, keeps it strong, twin system]
  const SYS = [
    { k: 'nervous', n: 'Nervous', layer: 'ecto', go: 'body', twin: 'brain', job: 'Senses the world and the body, decides, and coordinates everything else in milliseconds.', parts: 'Brain, spinal cord, nerves, the senses, and the gut\'s own nervous system.',
      facts: ['About 86 billion neurons in the brain', 'The brain is about 2% of body weight and uses about 20% of resting energy', 'Fast nerve signals travel at over 100 m/s'],
      dev: 'The neural tube, which becomes the brain and spinal cord, closes by about day 28. At birth the brain is about a quarter of its adult size, about 80% by age 2 and 90% by age 5; the prefrontal cortex keeps maturing into the mid-20s.', ages: 'Brain volume drifts down slowly from midlife and faster after 60; processing speed slows, while knowledge and vocabulary often keep growing.', keep: ['Aerobic exercise (raises the brain growth factor BDNF)', 'Seven to nine hours of sleep', 'Learning new skills and staying social', 'Blood pressure and blood sugar in range'] },
    { k: 'endocrine', n: 'Endocrine', layer: 'all', go: 'biochem', twin: 'hormones', job: 'Sends slow, body-wide messages in the blood: growth, energy use, stress, sleep timing, reproduction.', parts: 'Hypothalamus, pituitary, thyroid, adrenals, pancreas, ovaries or testes, and hormone-making cells in gut, fat and kidneys.',
      facts: ['More than 50 hormones', 'Most run on feedback loops, like a thermostat', 'The hypothalamus links the nervous and endocrine systems'],
      dev: 'Glands form from all three germ layers between weeks 4 and 12; sex hormones switch on strongly at puberty.', ages: 'Growth hormone and sex hormones fall with age; insulin sensitivity tends to fall unless muscle and activity are kept up; menopause ends ovarian hormone production at an average age of about 51.', keep: ['Strength training and daily movement (insulin sensitivity)', 'Regular sleep and light timing', 'Stress recovery', 'A healthy waist size'] },
    { k: 'cardio', n: 'Heart and blood vessels', layer: 'meso', go: 'heart', twin: 'heart', job: 'Pumps blood that carries oxygen, fuel, hormones and immune cells to every cell, and carries waste away.', parts: 'Heart, arteries, capillaries, veins and blood.',
      facts: ['About 100,000 heartbeats a day', 'About 5 litres a minute pumped at rest, five times that in a hard effort', 'About 100,000 km of blood vessels'],
      dev: 'The first organ to work: the heart tube starts beating at about day 22. At birth the lungs inflate and two fetal shortcuts in the circulation close.', ages: 'Arteries stiffen and blood pressure tends to rise; maximum heart rate falls by roughly one beat a year. Plaque builds over decades, driven by ApoB, blood pressure, smoking and blood sugar.', keep: ['Zone 2 and interval cardio', 'Blood pressure, ApoB and blood sugar in range', 'No smoking', 'Sleep'] },
    { k: 'resp', n: 'Respiratory', layer: 'endo', go: 'lungs', twin: 'fitness', job: 'Moves air in and out, loads oxygen into the blood and clears carbon dioxide, which also sets the blood\'s acidity.', parts: 'Nose, throat, windpipe, bronchi, lungs and their alveoli, and the diaphragm.',
      facts: ['About 480 million alveoli', 'A gas-exchange surface of about 70 m²', '12 to 20 breaths a minute at rest, set by carbon dioxide levels'],
      dev: 'The lungs bud from the gut tube in week 4 and are among the last organs to mature; surfactant, which keeps alveoli open, is made late in pregnancy.', ages: 'Lung elasticity and breathing-muscle strength decline slowly from about 25; fitness keeps the reserve large.', keep: ['Not smoking or vaping', 'Cardio that makes you breathe hard', 'Clean air'] },
    { k: 'immune', n: 'Immune and lymphatic', layer: 'meso', go: 'immune', twin: 'inflammation', job: 'Tells self from non-self, fights infection, repairs damage, and returns leaked fluid to the blood.', parts: 'White blood cells, bone marrow, thymus, lymph nodes, spleen, tonsils, and immune tissue along the gut and skin.',
      facts: ['Most of the body\'s immune cells line the gut', 'Lymph returns about 3 litres of fluid to the blood each day', 'Two arms: fast innate defence and learned adaptive defence'],
      dev: 'Blood and immune stem cells appear in the embryo\'s yolk sac, then liver, then bone marrow. The thymus trains T cells and is largest in childhood.', ages: 'The thymus shrinks after puberty; responses to new infections and vaccines weaken with age, and low-grade inflammation tends to rise.', keep: ['Sleep', 'Regular moderate exercise', 'Vaccinations your clinician recommends', 'A fibre-rich, varied diet'] },
    { k: 'digestive', n: 'Digestive', layer: 'endo', go: 'gut', twin: 'metabolic', job: 'Breaks food into molecules the body can absorb, and filters and processes them in the liver.', parts: 'Mouth, oesophagus, stomach, intestines, liver, gallbladder, pancreas, and the gut microbiome.',
      facts: ['A gut lining of about 30 m²', 'About 38 trillion bacteria, roughly as many as the body\'s own cells', 'The liver handles hundreds of jobs, from storing fuel to clearing drugs'],
      dev: 'The gut tube folds in from the endoderm in week 4; the liver and pancreas bud from it.', ages: 'Stomach acid and some absorption (such as B12) decline; the microbiome changes; the liver copes well unless fat builds up in it.', keep: ['Fibre and fermented foods', 'Enough protein', 'Little alcohol', 'A healthy waist size (liver fat)'] },
    { k: 'urinary', n: 'Kidneys and urinary', layer: 'meso', go: 'kidneys', twin: 'kidneys', job: 'Filters the blood, balances water, salt and acid, and makes hormones for blood pressure, red cells and bone.', parts: 'Kidneys, ureters, bladder and urethra.',
      facts: ['About 180 litres of blood plasma filtered a day', 'One to two litres of urine made from it', 'Makes EPO (red cells) and activates vitamin D'],
      dev: 'Kidneys form in three waves in the embryo; the final kidney starts working in the first trimester and makes the amniotic fluid.', ages: 'Filtration (eGFR) falls by roughly 1 point a year after about 40, faster with high blood pressure or diabetes.', keep: ['Blood pressure and blood sugar in range', 'Enough water', 'Care with long-term painkiller use (ask your clinician)'] },
    { k: 'muscle', n: 'Muscular', layer: 'meso', go: 'training', twin: 'muscle', job: 'Moves and holds the body, makes heat, and is the main place blood sugar goes after a meal.', parts: 'More than 600 skeletal muscles, plus heart muscle and the smooth muscle in vessels and organs.',
      facts: ['Skeletal muscle is 30 to 40% of body mass', 'It releases signalling molecules (myokines) that act on other organs', 'Strength can rise at any age with training'],
      dev: 'Muscle forms from blocks of mesoderm (somites) beside the neural tube from week 4.', ages: 'Muscle mass falls by roughly 3 to 8% a decade after 30 without training, faster after 60 (sarcopenia); strength falls faster than mass.', keep: ['Strength training two or more times a week', 'Protein spread through the day', 'Daily walking'] },
    { k: 'skeletal', n: 'Skeletal', layer: 'meso', go: 'bodycomp', twin: 'bone', job: 'Holds the body up, protects organs, stores calcium, and makes blood cells in its marrow.', parts: '206 bones in an adult, cartilage, ligaments, joints and bone marrow.',
      facts: ['About 270 bones at birth fuse to 206', 'About 10% of the skeleton is rebuilt each year', 'Marrow makes millions of red cells every second'],
      dev: 'Bones start as cartilage models in the embryo and harden from the inside out; growth plates close after puberty.', ages: 'Bone mass peaks by about 30, then slowly declines, faster for several years after menopause.', keep: ['Impact and strength training', 'Calcium, vitamin D and protein', 'Not smoking, little alcohol'] },
    { k: 'skin', n: 'Skin', layer: 'ecto', go: 'looks', twin: null, job: 'The barrier between you and the world: keeps water in and germs out, senses touch and temperature, cools you, makes vitamin D.', parts: 'Epidermis, dermis, fat layer, hair, nails, sweat and oil glands.',
      facts: ['About 1.8 m² in an adult', 'The outer layer renews every few weeks', 'Sweat can shed more than a litre an hour in hard exercise'],
      dev: 'The outer skin comes from ectoderm, the deeper dermis from mesoderm.', ages: 'Collagen and elasticity fall, skin thins and heals more slowly; sun exposure accounts for most visible skin ageing.', keep: ['Daily sunscreen', 'Not smoking', 'Sleep and protein'] },
    { k: 'repro', n: 'Reproductive', layer: 'meso', go: 'sexual', twin: 'hormones', job: 'Makes eggs or sperm and the sex hormones that also shape muscle, bone, mood and metabolism.', parts: 'Ovaries, uterus and breasts, or testes and prostate, with the hormones that run them.',
      facts: ['A person is born with all the eggs they will have', 'Sperm are made continuously, about 1,000 a second', 'Sex hormones protect bone and muscle'],
      dev: 'Early germ cells migrate into the developing gonads in weeks 4 to 6; puberty starts their adult function.', ages: 'Menopause at an average age of about 51 ends ovarian hormones; testosterone falls gradually, roughly 1% a year from midlife.', keep: ['Strength training', 'Healthy body fat', 'Sleep', 'Screening your clinician recommends'] }
  ];
  SYS.push({ k: 'senses', n: 'Senses', layer: 'ecto', go: 'senses', twin: null, job: 'Turns light, sound, smell, taste, touch, body position and balance into nerve signals the brain can use.', parts: 'Eyes, ears (hearing and balance), nose, tongue, and the touch, pain, temperature and position sensors in skin, muscles and joints.',
    facts: ['About 120 million rods and 6 million cones in each retina', 'About 15,000 hair cells for hearing in each inner ear; they do not grow back', 'About 400 kinds of smell receptor'],
    dev: 'The eyes grow out from the brain in week 4, and the inner ear forms from a thickening of the outer layer. A fetus can hear sounds from about 24 weeks. Newborns see clearly only about 20 to 30 cm away.', ages: 'Close-up focus fades from the 40s (presbyopia). Cataracts, macular degeneration and glaucoma become more common later. High-pitched hearing fades from midlife, and smell and balance decline after about 60.',
    keep: ['Eye and hearing checks (untreated hearing loss is one of the largest changeable risks for dementia)', 'Sunglasses and hearing protection', 'Blood pressure and blood sugar in range (they protect the retina and inner ear)', 'Balance training'] });
  // the rest of each system's arc: childhood and teens, and what happens at the end of life
  const KID = {
    nervous: 'A child\'s brain makes far more connections than it keeps, then prunes the unused ones. In the teens it rewires: emotion areas mature before the prefrontal cortex that weighs risk.',
    endocrine: 'Growth hormone drives growth through childhood. Puberty usually starts between about 8 and 13 for girls and 9 and 14 for boys.',
    cardio: 'Resting heart rate falls from about 120 to 160 beats a minute in a newborn to adult levels by the teens. Fatty streaks in the arteries can already begin in childhood.',
    resp: 'Children breathe faster than adults. New alveoli keep forming through childhood, and the lungs keep growing until the early 20s.',
    immune: 'Children meet new germs constantly and build immune memory; vaccines train it safely. The thymus is busiest now.',
    digestive: 'The gut microbiome forms in the first three years, shaped by birth, feeding, food and siblings. Baby teeth arrive from about 6 months, adult teeth from about 6 years.',
    urinary: 'The kidneys reach adult filtering power by about age 2. Bladder control usually comes between about 2 and 4.',
    muscle: 'Muscle grows with the body, and strength rises fast in puberty. Supervised strength training is safe for children.',
    skeletal: 'Bones lengthen at growth plates. About 90% of peak bone mass is built by about 18 to 20, so childhood activity and calcium last a lifetime.',
    skin: 'Baby skin is thinner and loses heat and water faster. Childhood sunburns raise lifetime melanoma risk. Oil glands wake up at puberty, which is why acne is common.',
    repro: 'Quiet until puberty, when periods begin (on average at about 12) or sperm production starts.',
    senses: 'The brain wires up sight and hearing in early childhood, so a lazy eye or hearing loss needs treating early. Short sight often starts at school age; time outdoors lowers the risk.'
  };
  const END = {
    nervous: 'Sleep lengthens, awareness drifts and confusion is common in the last days. Brain death is the permanent loss of all brain function, including the brainstem.',
    endocrine: 'The body loses its tight control of temperature and fuel: hands and feet may feel cool, and the person may run hot or cold.',
    cardio: 'Blood pressure falls and circulation pulls back to the core, so hands, feet and knees may look blotchy. Death is confirmed when the heart and circulation stop for good.',
    resp: 'Breathing changes: pauses, an uneven rhythm, and sometimes a rattling sound from fluid in the throat, which does not usually distress the person.',
    immune: 'Weaker defences make infections such as pneumonia a common final illness in frail old age.',
    digestive: 'Appetite and thirst fade as the body needs less. This is a natural part of dying, not starvation. Swallowing gets harder.',
    urinary: 'Urine becomes less and darker as the kidneys slow down.',
    muscle: 'Weakness grows and most time is spent in bed. After death the muscles stiffen for a day or two (rigor mortis), then relax.',
    skeletal: 'Frailty fractures, especially of the hip, often mark the last years. Bone is the longest-lasting part of the body after death.',
    skin: 'Skin becomes fragile and pressure sores can form; regular turning and padding help. Skin and corneas can be donated after death.',
    repro: 'Mostly quiet by late life. Touch and closeness stay part of wellbeing to the end for many people.',
    senses: 'Hearing is thought to be one of the last senses to go, so people close by are encouraged to keep talking. Vision, taste and smell usually fade earlier.'
  };
  const BY = Object.fromEntries(SYS.map((x) => [x.k, x]));
  const SHORT = { cardio: 'Heart and vessels', resp: 'Lungs', immune: 'Immune', urinary: 'Kidneys', muscle: 'Muscle', skeletal: 'Bone' };
  // [a, b, how they talk]
  const LINKS = [
    ['nervous', 'cardio', 'Autonomic nerves set heart rate and vessel tone; HRV reads this balance.'], ['nervous', 'endocrine', 'The hypothalamus runs the pituitary: stress, thyroid, growth and sex-hormone axes.'],
    ['nervous', 'muscle', 'Motor nerves fire muscle; exercise raises BDNF, a growth factor for the brain.'], ['nervous', 'digestive', 'The gut-brain axis: the vagus nerve and the gut\'s own 500 million neurons.'],
    ['nervous', 'resp', 'The brainstem sets breathing by carbon dioxide in the blood.'], ['resp', 'cardio', 'Lungs load oxygen; the heart delivers it. VO2max measures both together.'],
    ['cardio', 'urinary', 'Kidneys set blood volume and pressure through the renin-angiotensin system.'], ['urinary', 'skeletal', 'Kidneys activate vitamin D, which lets the gut absorb calcium for bone.'],
    ['urinary', 'cardio', 'Kidneys make EPO, which tells marrow to make red blood cells.'], ['skeletal', 'immune', 'Bone marrow makes white cells, red cells and platelets.'],
    ['digestive', 'immune', 'Most immune cells line the gut, trained by the microbiome.'], ['digestive', 'endocrine', 'Pancreas makes insulin and glucagon; gut hormones like GLP-1 signal fullness.'],
    ['muscle', 'endocrine', 'Muscle is the main destination for blood sugar after a meal; it sets insulin sensitivity.'], ['muscle', 'skeletal', 'Muscle pull loads bone, which keeps it dense.'],
    ['skin', 'skeletal', 'Sunlight on skin makes vitamin D for calcium and bone.'], ['skin', 'immune', 'Skin is a physical barrier with its own immune cells.'],
    ['endocrine', 'repro', 'Pituitary hormones LH and FSH drive the ovaries and testes.'], ['repro', 'skeletal', 'Oestrogen and testosterone protect bone; their loss speeds bone loss.'],
    ['immune', 'cardio', 'Lymph returns leaked fluid to the veins; inflammation drives plaque in arteries.'], ['digestive', 'cardio', 'The portal vein carries everything absorbed to the liver first.'],
    ['endocrine', 'cardio', 'Adrenaline raises heart rate; aldosterone holds salt and water.'], ['immune', 'nervous', 'Inflammatory signals reach the brain and cause tiredness and low mood when ill.'],
    ['endocrine', 'skin', 'Thyroid and sex hormones shape skin, hair and oil glands.'], ['muscle', 'cardio', 'Working muscles squeeze veins, helping blood back to the heart.'],
    ['senses', 'nervous', 'Every sense feeds the brain, and the brain decides which signals to pay attention to.'], ['senses', 'muscle', 'Balance organs and position sensors in muscles keep you upright; training them cuts falls.'],
    ['senses', 'cardio', 'High blood pressure and blood sugar damage the tiny vessels of the retina and inner ear.'], ['senses', 'skin', 'Skin is a sense organ: touch, pressure, pain and temperature.']
  ];
  const LAYERS = { ecto: ['Ectoderm', 'Outer layer', 'Skin, hair and nails, the brain, spinal cord and nerves, the eye\'s lens, tooth enamel'], meso: ['Mesoderm', 'Middle layer', 'Muscle, bone and cartilage, the heart, blood and vessels, kidneys, gonads, the dermis and fat'], endo: ['Endoderm', 'Inner layer', 'The lining of the gut and airways, the liver, pancreas, thyroid and bladder lining'] };
  // milestones: [age in years (negative before birth), label, text]
  const STAGES = [
    [-0.75, 'Fertilisation', 'One cell, the zygote, carries a complete genome from both parents.'],
    [-0.735, 'Days 1 to 5', 'The cell divides into a ball, then a hollow blastocyst. Its inner cluster of cells becomes the whole body.'],
    [-0.725, 'Days 6 to 12', 'The blastocyst implants in the uterine wall and the placenta begins.'],
    [-0.71, 'Week 3', 'Gastrulation: three germ layers form. Every organ in the body comes from one of them.'],
    [-0.69, 'Weeks 3 to 4', 'The heart starts beating at about day 22; the neural tube closes by about day 28.'],
    [-0.65, 'Weeks 4 to 8', 'Organs form: limb buds, eyes, gut, kidneys. By week 8 the embryo is about 3 cm long.'],
    [-0.4, 'Weeks 9 to birth', 'The fetal period: organs grow and mature; the brain grows fastest late; the lungs mature last. A fetus hears from about 24 weeks.', ['pregnancy']],
    [0, 'Birth and the newborn weeks', 'The lungs inflate with the first breath and the circulation reroutes through them. Newborns sleep 14 to 17 hours a day and see clearly only at about 20 to 30 cm.', ['pregnancy']],
    [1, 'Infancy and toddler years', 'The brain grows fastest it ever will; the gut microbiome forms; the immune system meets the world; walking and first words arrive.'],
    [6, 'Childhood', 'Steady growth, bone building and immune training. The thymus is at its largest. Adult teeth arrive and sight and hearing finish wiring up.'],
    [12, 'Puberty', 'Sex hormones switch on: a growth spurt, periods or sperm production, and big gains in bone and muscle.', ['cycle']],
    [16, 'Teens', 'The brain rewires and the body clock shifts later, so teens need 8 to 10 hours of sleep. About 90% of peak bone mass is built by about 18 to 20.', ['sleep', 'mind']],
    [25, 'Young adult', 'Peak fitness. The prefrontal cortex finishes maturing. Bone mass peaks by about 30.', ['training', 'athlete']],
    [40, 'Midlife', 'Slow declines start: VO2max, muscle and kidney filtration. Training slows all of them. Close-up focus begins to fade in the mid-40s.', ['longevity', 'heart', 'cancer']],
    [51, 'Menopause (average)', 'Ovarian hormones end, often after several years of perimenopause; bone loss speeds up for several years; heart risk rises.', ['cycle', 'bodycomp']],
    [65, 'Later life', 'Muscle loss speeds up, arteries stiffen, immune responses weaken, hearing and balance fade. Strength, balance and fitness matter most now.', ['longevity', 'function']],
    [85, 'Old age', 'Reserve shrinks, so illness and injury hit harder. People who stay active and connected keep far more capacity.', ['longevity', 'care']],
    [95, 'End of life', 'Dying is usually a gradual process: appetite and thirst fall, sleep lengthens, breathing and circulation slow. Death is the irreversible end of circulation or of all brain function.', ['@eol']]
  ];
  const stageLinks = (L) => (L || []).map((r) => r === '@eol' ? '<button class="link small" data-act="at-tab" data-t="eol">End of life in the atlas</button>' : OS.views[r] ? `<a class="small" href="#${r}">${esc(OS.views[r].title)}</a>` : '').filter(Boolean).join(' · ');
  // end of life: plan-ahead items (ticks kept on this device only)
  const EOL_KEY = 'myo-eol-plan';
  const PLAN = [
    ['talk', 'Talk about what matters', 'Tell the people close to you what a good last chapter would look like for you: where you would want to be, who with, and what you would and would not want.'],
    ['proxy', 'Name a healthcare proxy', 'The person who speaks for you if you cannot. Pick someone who will follow your wishes, and tell them.'],
    ['directive', 'Write an advance directive', 'Also called a living will or advance decision: your wishes about treatments such as resuscitation, breathing machines and tube feeding. Forms and rules differ by country and state.'],
    ['donor', 'Decide about donation', 'Register your choice on organ, tissue or whole-body donation, tell your family, and record it in your Medical ID.', 'emergency'],
    ['id', 'Keep your Medical ID current', 'Conditions, medicines, contacts and your donor choice, ready for responders.', 'emergency'],
    ['will', 'Make or update a will', 'Who looks after your children, pets and belongings. A lawyer or a legal aid service can help.'],
    ['data', 'Decide what happens to your Myo data', 'Export it for your family or clinician, or delete it, from Profile.', 'profile']
  ];
  const planLoad = () => { try { return JSON.parse(localStorage.getItem(EOL_KEY)) || {}; } catch { return {}; } };
  // typical capacity curves, % of peak, for untrained people (education only)
  const CURVES = [
    ['VO2max (fitness)', (a) => (a < 20 ? 60 + a * 2 : a < 25 ? 100 : 100 - (a - 25) * 0.95 - Math.max(0, a - 70) * 0.4), 'About 10% lower each decade after 25 without training'],
    ['Muscle mass', (a) => (a < 25 ? 30 + a * 2.8 : a < 30 ? 100 : a < 50 ? 100 - (a - 30) * 0.5 : 90 - (a - 50) * 0.9 - Math.max(0, a - 70) * 0.6), 'Roughly 3 to 8% lower each decade after 30, faster after 60'],
    ['Bone mass', (a) => (a < 30 ? 35 + a * 2.17 : a < 45 ? 100 : 100 - (a - 45) * 0.7), 'Peaks by about 30; falls faster for several years after menopause'],
    ['Kidney filtration', (a) => (a < 2 ? 50 + a * 25 : a < 40 ? 100 : 100 - (a - 40) * 0.9), 'eGFR roughly 1 point lower each year after about 40']
  ];

  /* ── pictures ── */
  function embryoSVG() {
    const g = (x, inner, label) => `<g transform="translate(${x},0)">${inner}<text class="at-lab" x="0" y="96" text-anchor="middle">${label}</text></g>`;
    return `<svg class="at-emb" viewBox="0 0 720 110" role="img" aria-label="From one cell to a fetus: zygote, morula, blastocyst, three germ layers, embryo, fetus">
      ${g(60, '<circle class="at-cell" cx="0" cy="45" r="30"/><circle class="at-nuc" cx="-9" cy="45" r="7"/><circle class="at-nuc" cx="9" cy="45" r="7"/>', 'Zygote · day 0')}
      ${g(180, [[-10, 37], [10, 37], [-10, 55], [10, 55], [0, 46], [-18, 46], [18, 46], [0, 30], [0, 62]].map(([x, y]) => `<circle class="at-cell" cx="${x}" cy="${y}" r="10"/>`).join(''), 'Morula · day 3')}
      ${g(300, '<circle class="at-cell hollow" cx="0" cy="45" r="31"/><path class="at-icm" d="M-18 22 a22 22 0 0 1 36 0 l-6 14 a14 14 0 0 0 -24 0 Z"/>', 'Blastocyst · day 5')}
      ${g(420, '<rect class="at-l ecto" x="-34" y="22" width="68" height="14" rx="6"/><rect class="at-l meso" x="-34" y="38" width="68" height="14" rx="6"/><rect class="at-l endo" x="-34" y="54" width="68" height="14" rx="6"/>', 'Three layers · week 3')}
      ${g(540, '<path class="at-cell" d="M18 18 c-30 -8 -44 18 -36 40 c6 18 30 24 38 10 c-14 4 -24 -4 -24 -16 c0 -14 12 -24 22 -18 Z"/><circle class="at-nuc" cx="10" cy="24" r="6"/><path class="at-bud" d="M-14 44 l-10 6 M-6 60 l-6 9"/>', 'Embryo · week 6')}
      ${g(660, '<circle class="at-cell" cx="2" cy="28" r="15"/><path class="at-cell" d="M-8 40 c-18 8 -20 34 -2 42 c16 6 30 -4 28 -20 c-2 -14 -12 -22 -26 -22 Z"/><path class="at-bud" d="M14 56 l12 4 M4 80 l10 6"/>', 'Fetus · week 12')}</svg>`;
  }
  function network(sel) {
    const n = SYS.length, R = 150, cx = 220, cy = 190, P = Object.fromEntries(SYS.map((x, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [x.k, [cx + Math.cos(a) * R, cy + Math.sin(a) * R, a]]; }));
    const edges = LINKS.map(([a, b], i) => { const [x1, y1] = P[a], [x2, y2] = P[b], on = sel && (a === sel || b === sel); return `<path class="at-edge ${on ? 'on' : sel ? 'dim' : ''}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx} ${cy} ${x2.toFixed(1)} ${y2.toFixed(1)}"><title>${esc(BY[a].n)} ↔ ${esc(BY[b].n)}: ${esc(LINKS[i][2])}</title></path>`; }).join('');
    const nodes = SYS.map((x) => { const [px, py, a] = P[x.k], deg = LINKS.filter(([p, q]) => p === x.k || q === x.k).length, lx = px + Math.cos(a) * 26, ly = py + Math.sin(a) * 26 + 4;
      return `<g class="at-node ${sel === x.k ? 'on' : ''}" data-act="at-node" data-k="${x.k}" role="button" tabindex="0" aria-label="${esc(x.n)}: ${deg} connections"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${9 + deg}"/><text class="at-nl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle'}">${esc(SHORT[x.k] || x.n)}</text></g>`; }).join('');
    return `<svg class="at-net" viewBox="-20 0 480 380" role="img" aria-label="Map of the body's systems and the links between them">${edges}${nodes}</svg>`;
  }
  function curveSVG(name, fn, note, age) {
    const W = 300, H = 120, L = 40, R = 10, T = 10, B = 20, X = (a) => L + (a / 100) * (W - L - R), Y = (v) => T + (1 - v / 100) * (H - T - B);
    const pts = []; for (let a = 0; a <= 100; a += 2) pts.push([a, clamp(fn(a), 0, 100)]);
    const you = age != null ? clamp(fn(age), 0, 100) : null;
    return `<figure class="at-curve"><figcaption><b>${esc(name)}</b><span class="muted small">${esc(note)}</span></figcaption>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)} across life, as a share of its peak">${[0, 50, 100].map((v) => `<line class="bc-grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="bc-ax" x="${L - 4}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}
        ${[0, 25, 50, 75, 100].map((a) => `<text class="bc-ax" x="${X(a)}" y="${H - 4}" text-anchor="middle">${a}</text>`).join('')}
        <path class="bc-ln bc-lean" d="${pts.map(([a, v], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')}"/>
        ${you != null ? `<line class="at-you" x1="${X(age)}" x2="${X(age)}" y1="${T}" y2="${H - B}"/><circle class="bc-mk bc-fat" cx="${X(age).toFixed(1)}" cy="${Y(you).toFixed(1)}" r="4.5"><title>Age ${age}: about ${Math.round(you)}% of peak for an untrained person</title></circle>` : ''}</svg></figure>`;
  }

  /* ── pages ── */
  function sysTab(s) {
    const x = BY[AT.sys] || SYS[0], tw = OS.twin && x.twin ? (() => { try { const B = OS.twin.baseline(s); return OS.twin.systems(s, B).find((y) => y.k === x.twin); } catch { return null; } })() : null;
    return `<div class="at-pick" role="group" aria-label="Body systems">${SYS.map((y) => `<button class="chip-btn ${y.k === x.k ? 'on' : ''}" data-act="at-sys" data-k="${y.k}" aria-pressed="${y.k === x.k}">${esc(y.n)}</button>`).join('')}</div>
      ${OS.doctor && OS.doctor.on() ? OS.doctor.atlasCard(x.k) : ''}<div class="grid g-2"><section class="card"><div class="card-h"><h2>${esc(x.n)} system</h2>${pill('muted', LAYERS[x.layer] ? LAYERS[x.layer][0] : 'All three layers')}</div>
          <p>${esc(x.job)}</p><p class="small"><b>Parts:</b> ${esc(x.parts)}</p>
          <ul class="at-facts">${x.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
          <div class="st-go"><a class="btn ghost sm" href="#${x.go}">${icon('link', 14)} Explore in Myo</a></div></section>
        <section class="card"><div class="card-h"><h2>Across a life</h2></div>
          <ol class="at-arc">${[['Before birth', x.dev], ['Childhood and teens', KID[x.k]], ['Adult years and ageing', x.ages], ['End of life', END[x.k]]].filter(([, t]) => t).map(([h, t]) => `<li><h3 class="bc-h3">${h}</h3><p class="small">${esc(t)}</p></li>`).join('')}</ol>
          <h3 class="bc-h3">What keeps it strong</h3><ul class="small bc-ref">${x.keep.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></section></div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Talks to</h2></div><ul class="at-links">${LINKS.filter(([a, b]) => a === x.k || b === x.k).map(([a, b, t]) => { const o = BY[a === x.k ? b : a]; return `<li><button class="link" data-act="at-sys" data-k="${o.k}">${esc(o.n)}</button><span class="small">${esc(t)}</span></li>`; }).join('')}</ul></section>
        <section class="card"><div class="card-h"><h2>Your ${esc(x.n.toLowerCase())}</h2>${tw && tw.score != null ? pill(tw.tone, `${tw.score} / 100`) : ''}</div>
          ${tw && tw.parts.length ? `<ul class="tw-detail-list small">${tw.parts.map((p) => `<li><span>${esc(p.k)}</span><b class="num">${esc(p.lab || '')}</b></li>`).join('')}</ul><p class="fine">From your digital twin.</p><a class="btn ghost sm" href="#twin">Open your twin</a>` : `<p class="small muted">No data of yours feeds this system yet.</p><a class="btn ghost sm" href="#twin">See what your twin needs</a>`}</section></div>`;
  }
  function connectTab() {
    const sel = AT.node, x = sel && BY[sel];
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Everything is connected</h2><span class="muted small">${LINKS.length} links</span></div>${network(sel)}<p class="fine">Tap a system to follow its links. Bigger circles have more connections. Lines are the main routes: nerves, hormones, blood and immune signals.</p></section>
      <section class="card"><div class="card-h"><h2>${x ? esc(x.n) : 'Pick a system'}</h2>${x ? `<button class="btn ghost sm" data-act="at-node" data-k="">Show all</button>` : ''}</div>
        ${x ? `<ul class="at-links">${LINKS.filter(([a, b]) => a === sel || b === sel).map(([a, b, t]) => { const o = BY[a === sel ? b : a]; return `<li><button class="link" data-act="at-node" data-k="${o.k}">${esc(o.n)}</button><span class="small">${esc(t)}</span></li>`; }).join('')}</ul>`
          : `<p class="small">A single habit reaches many systems at once. Strength training, for example, loads bone, builds the muscle that clears blood sugar, raises BDNF in the brain, and lowers resting heart rate. That is why the same few levers keep appearing across Myo.</p>
            <ul class="small bc-ref"><li><b>Nerves</b> are the fast wiring: milliseconds.</li><li><b>Hormones</b> are slow broadcasts: minutes to months.</li><li><b>Blood</b> carries both, plus fuel, oxygen and immune cells.</li><li><b>Immune signals</b> spread alarm and repair everywhere.</li></ul>`}</section></div>`;
  }
  function lifeTab(s) {
    const age = +(s.profile && s.profile.age) || null;
    return `<section class="card"><div class="card-h"><h2>From one cell</h2></div>${embryoSVG()}
        <div class="at-germ">${Object.entries(LAYERS).map(([k, [n, sub, t]]) => `<div class="at-g ${k}"><b>${n}</b><span class="muted small">${sub}</span><p class="small">${esc(t)}</p></div>`).join('')}</div>
        <p class="fine">By week 3 the embryo is three layers of cells. Everything in the adult body traces back to one of them, which is why the systems are so intertwined from the start.</p></section>
      <section class="card"><div class="card-h"><h2>A lifetime, step by step</h2>${age ? `<span class="muted small">You are ${age}</span>` : ''}</div>
        <ol class="at-time">${STAGES.map(([a, l, t, go]) => { const here = age != null && a <= age && (STAGES.find((x) => x[0] > a) || [999])[0] > age, lk = stageLinks(go); return `<li class="${a < 0 ? 'pre' : ''} ${here ? 'here' : ''}"><span class="at-age num">${a < 0 ? 'Before birth' : a === 0 ? 'Birth' : `${a}${a >= 95 ? '+' : ''}`}</span><div><b>${esc(l)}</b>${here ? ' ' + pill('good', 'You are here') : ''}<p class="small">${esc(t)}</p>${lk ? `<p class="small at-go">In Myo: ${lk}</p>` : ''}</div></li>`; }).join('')}</ol></section>
      <section class="card"><div class="card-h"><h2>Capacities across a life</h2><span class="muted small">Share of peak, typical untrained person</span></div>
        <div class="at-curves">${CURVES.map(([n, fn, note]) => curveSVG(n, fn, note, age)).join('')}</div>
        <p class="fine">Typical averages for people who do not train. Regular strength and cardio training lift these curves and slow their fall at every age${age ? '; the dot marks your age' : ''}.</p></section>`;
  }
  function youTab(s) {
    const age = +(s.profile && s.profile.age) || 35, st = [...STAGES].filter(([a]) => a >= 0 && a <= age).pop() || STAGES[7];
    const now = (fn) => Math.round(clamp(fn(age), 0, 100)), ten = (fn) => Math.round(clamp(fn(age + 10), 0, 100));
    return `<section class="card"><div class="card-h"><h2>${esc(st[1])}</h2>${pill('good', `Age ${age}`)}</div><p>${esc(st[2])}</p>
        <div class="lb-tiles">${CURVES.map(([n, fn]) => `<div><span>${esc(n)}</span><b>${now(fn)}%</b><em>of peak, typical untrained</em><i class="tw-d down">${ten(fn) - now(fn)} points in 10 years without training</i></div>`).join('')}</div></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>What is changing now</h2></div><ul class="at-links">${SYS.map((x) => `<li><button class="link" data-act="at-sys-go" data-k="${x.k}">${esc(x.n)}</button><span class="small">${esc(age < 20 ? KID[x.k] : age >= 90 ? END[x.k] : x.ages)}</span></li>`).join('')}</ul>${stageLinks(st[3]) ? `<p class="small at-go">For this stage in Myo: ${stageLinks(st[3])}</p>` : ''}${OS.lifedash ? '<p class="small at-go"><button class="link small" data-act="ld-open">See your whole life in 3D, with your log</button></p>' : ''}</section>
        <section class="card"><div class="card-h"><h2>Levers that move every system</h2></div><ul class="small bc-ref">
          <li><b>Strength training</b> twice a week or more: muscle, bone, blood sugar, brain.</li><li><b>Cardio</b>, mostly easy plus some hard: heart, lungs, brain, kidneys.</li>
          <li><b>Sleep</b> seven to nine hours: hormones, immunity, brain, appetite.</li><li><b>Protein and fibre</b>: muscle, gut, immunity.</li><li><b>No smoking, little alcohol</b>: every system.</li><li><b>Connection and purpose</b>: brain, stress hormones.</li></ul>
          <div class="st-go"><a class="btn ghost sm" href="#twin">Run them on your twin</a><a class="btn ghost sm" href="#longevity">Longevity plan</a></div></section></div>`;
  }
  function eolTab() {
    const P = planLoad(), done = PLAN.filter(([k]) => P[k]).length;
    return `<section class="card"><div class="card-h"><h2>The last chapter of the body</h2></div>
        <p>Every body reaches an end. Knowing what usually happens, and planning while you are well, makes that time calmer for you and the people who love you. This page is for anyone: thinking ahead, caring for someone, or grieving.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>What dying usually looks like</h2></div>
          <p class="small">For most people who die of age or a long illness, the body slows over days to weeks. Not everyone has every sign.</p>
          <ul class="small bc-ref"><li><b>More sleep</b> and less interest in the world.</li><li><b>Less appetite and thirst.</b> The body needs less; this is natural.</li><li><b>Confusion or restlessness</b> at times.</li>
            <li><b>Breathing changes:</b> pauses, an uneven rhythm, sometimes a rattle from fluid in the throat.</li><li><b>Cool, blotchy hands and feet</b> as circulation pulls back.</li><li><b>Hearing</b> is thought to last longest, so keep talking.</li></ul>
          <p class="small">Every system's end-of-life changes are under <button class="link small" data-act="at-tab" data-t="systems">How it works</button>.</p></section>
        <section class="card"><div class="card-h"><h2>Care that helps</h2></div>
          <h3 class="bc-h3">Palliative care</h3><p class="small">Care for comfort and quality of life during any serious illness, at any stage, alongside treatment aimed at a cure. It eases pain, breathlessness, nausea and worry, and supports the family.</p>
          <h3 class="bc-h3">Hospice care</h3><p class="small">Palliative care for the last months of life, when treatment is no longer aimed at a cure. Usually given at home, in a care home or in a hospice, with nurses on call day and night.</p>
          <p class="small">Ask a doctor about either at any time; you do not need to wait to be offered it.</p>
          <div class="st-go"><a class="btn ghost sm" href="#care">${icon('calendar', 14)} Care team and calendar</a></div></section></div>
      <section class="card"><div class="card-h"><h2>Plan ahead</h2>${pill(done === PLAN.length ? 'good' : 'muted', `${done} of ${PLAN.length} done`)}</div>
        <p class="small">Best done while you are well, and worth revisiting every few years or after a big life change. Ticks stay on this device.</p>
        <ul class="cs-list">${PLAN.map(([k, t, d, go]) => `<li><button type="button" class="check" aria-pressed="${!!P[k]}" data-act="at-plan" data-k="${k}" aria-label="Mark ${esc(t)} done">✓</button><b>${esc(t)}</b><span class="small">${esc(d)}${go && OS.views[go] ? ` <a href="#${go}">${esc(OS.views[go].title)}</a>` : ''}</span></li>`).join('')}</ul></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Donation</h2></div>
          <p class="small">One deceased organ donor can save up to eight lives, and tissue donation (corneas, skin, bone, heart valves) can help many more. Whole-body donation to a medical school trains the next doctors.</p>
          <p class="small">Most countries have a national donor register; some use opt-out rules. Tell your family your choice, because they are usually asked.</p></section>
        <section class="card"><div class="card-h"><h2>Grief</h2></div>
          <p class="small">Grief is the normal response to loss. It comes in waves, can affect sleep, appetite and concentration, and usually softens over time. There is no right way or timetable.</p>
          <p class="small">If grief stays overwhelming after months, or you have thoughts of harming yourself, talk to a doctor or counsellor. In the US you can call or text 988 at any time.</p>
          <div class="st-go"><a class="btn ghost sm" href="#mind">Mind: check-ins and support</a></div></section></div>`;
  }

  OS.register('atlas', {
    title: 'Body atlas', icon: 'atlas',
    render(s) {
      const body = AT.tab === 'connect' ? connectTab() : AT.tab === 'life' ? lifeTab(s) : AT.tab === 'you' ? youTab(s) : AT.tab === 'eol' ? eolTab() : sysTab(s);
      return `${OS.ui.head('The whole body · embryo to end of life', 'Body atlas', 'How every system works, how they connect, and how the body is built and changes from a single cell to the end of life.')}
        <div class="at"><div class="seg kt-tabs" role="tablist" aria-label="Body atlas">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${AT.tab === k}" data-act="at-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="small at-go">How AI now models the body's molecules and cells: <a href="#aibio">AI in biology</a></p>
        <p class="fine">Education, not medical or legal advice. Figures are typical values from textbooks and large studies; individuals vary. Laws and forms for advance directives and donation differ by country and state.</p></div>`;
    },
    mount(root) {
      const keys = (e) => { const g = e.target.closest && e.target.closest('.at-node'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
      root.addEventListener('keydown', keys); return () => root.removeEventListener('keydown', keys);
    }
  });
  OS.act('at-tab', (el) => { AT.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'systems'; OS.render(); });
  OS.act('at-sys', (el) => { AT.sys = el.dataset.k; OS.render(); });
  OS.act('at-sys-go', (el) => { AT.sys = el.dataset.k; AT.tab = 'systems'; OS.render(); });
  OS.act('at-node', (el) => { AT.node = el.dataset.k ? (AT.node === el.dataset.k ? null : el.dataset.k) : null; OS.render(); });
  OS.act('at-plan', (el) => { const P = planLoad(); P[el.dataset.k] = !P[el.dataset.k]; try { localStorage.setItem(EOL_KEY, JSON.stringify(P)); } catch { /* private mode */ } OS.render(); });
  OS.atlas = { SYS, LINKS, STAGES, CURVES, LAYERS, KID, END, PLAN, state: AT };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — BLOOD FLOW: how blood moves through arteries, capillaries and veins, and tools to watch it ═══
   Circulation · pressure, speed and total cross-section along the circuit (speed = cardiac output ÷ cross-section),
                 where the blood sits, how veins and lymph return it, with the member's own pressure, heart rate,
                 blood volume (Nadler) and resting cardiac output
   Doppler     · a pocket Doppler's audio (its headphone output into line-in, its speaker to the microphone, or a
                 recording) as a spectral display; the maximum Doppler shift becomes velocity by
                 v = c·Δf / (2·f0·cos θ) with c = 1540 m/s; peak, end-diastolic and mean velocity, resistive and
                 pulsatility indices, the pulse rate in the flow, and whether the signal is pulsatile (artery-like)
                 or steady and breath-linked (vein-like); artery and vein demo signals
   Perfusion   · the camera pulse's perfusion index from Live sensors
   Scans       · the live ultrasound viewer with vascular presets, and Doppler images in Imaging
   Education and wellness only: Myo does not detect narrowing, clots or any condition, and offers no fetal heart
   monitoring (regulators advise against home fetal Dopplers).
   Hosted builds (web and store) leave out the Doppler monitor tab and the live ultrasound viewer until a regulatory
   review (launch plan item r0e): tools/build-site.ps1 lists 'flow-doppler' and 'ultrasound' in data-omit. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, fmtDate } = OS;
  const TABS = [['circ', 'Circulation'], ['doppler', 'Doppler monitor'], ['perf', 'Perfusion'], ['scans', 'Vascular scans']];
  const dopplerOn = () => !(OS.OMITTED || []).includes('flow-doppler');
  const tabs = () => TABS.filter(([k]) => k !== 'doppler' || dopplerOn());
  const FL = { tab: 'circ', src: 'demo-a', f0: 8, angle: 60, site: '', listen: false, run: null, last: null, err: '' };
  const C_SOUND = 1540;   // m/s in soft tissue
  const SITES = ['Radial artery (wrist)', 'Brachial artery (inner elbow)', 'Dorsalis pedis artery (top of foot)', 'Posterior tibial artery (inner ankle)', 'Popliteal artery (behind knee)', 'Femoral vein (groin)', 'Popliteal vein (behind knee)', 'Great saphenous vein (inner leg)', 'Other'];

  /* ── DSP ── */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) { const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } }
  }
  const N = 2048, HANN = (() => { const w = new Float64Array(N); for (let k = 0; k < N; k++) w[k] = 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (N - 1)); return w; })();
  // one frame → spectrum in dB, and the maximum and mean Doppler frequency: bins 12 dB over the noise floor count as
  // signal, the maximum is where 97% of that signal power lies below (the percentile method, robust to stray noise bins)
  function analyseFrame(x, sr) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let k = 0; k < N; k++) re[k] = (x[k] || 0) * HANN[k];
    fft(re, im);
    const H = N / 2, df = sr / N, k0 = Math.max(2, Math.round(80 / df)), k1 = Math.min(H - 2, Math.round(14000 / df)), p = new Float64Array(H), db = new Float32Array(H);
    for (let k = 0; k < H; k++) p[k] = re[k] * re[k] + im[k] * im[k];
    for (let k = 1; k < H - 1; k++) db[k] = 10 * Math.log10((p[k - 1] + 2 * p[k] + p[k + 1]) / 4 + 1e-12);
    const band = Array.from(db.subarray(k0, k1)).sort((a, b) => a - b), floor = band[Math.floor(band.length * 0.3)], thr = floor + 12;
    let tot = 0, pf = 0;
    for (let k = k0; k <= k1; k++) if (db[k] > thr) { const w = 10 ** (db[k] / 10); tot += w; pf += w * k * df; }
    let kmax = 0;
    if (tot > 0) { let c = 0; for (let k = k0; k <= k1; k++) { if (db[k] > thr) c += 10 ** (db[k] / 10); if (c >= 0.97 * tot) { kmax = k; break; } } }
    return { db, floor, fmax: kmax * df, fmean: tot ? pf / tot : 0, snr: band[band.length - 1] - floor };
  }
  const vel = (f, f0, ang) => (100 * C_SOUND * f) / (2 * f0 * 1e6 * Math.cos((ang * Math.PI) / 180));   // cm/s
  // autocorrelation: the strongest local peak between lo and hi samples (a slow drift alone has no peak)
  function acf(x, lo, hi) {
    const n = x.length, m = x.reduce((a, b) => a + b, 0) / n, d = x.map((v) => v - m), e = d.reduce((a, b) => a + b * b, 0) || 1, r = [];
    for (let L = Math.max(1, lo - 1); L <= Math.min(hi + 1, n - 2); L++) { let s = 0; for (let i = 0; i + L < n; i++) s += d[i] * d[i + L]; r[L] = s / e; }
    let best = 0, lag = 0;
    for (let L = lo; L <= Math.min(hi, n - 3); L++) if (r[L] > r[L - 1] && r[L] >= r[L + 1] && r[L] > best) { best = r[L]; lag = L; }
    return { r: best, lag };
  }
  const smooth = (x, w) => x.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - w); j <= Math.min(x.length - 1, i + w); j++) { s += x[j]; c++; } return s / c; });
  // the last few seconds of maximum velocity → indices and pattern
  function measure(series, rate) {
    const win = Math.round(rate * 8), xs = series.slice(-win).map((p) => p[1]); if (xs.length < rate * 3) return null;
    const flowFrac = xs.filter((v) => v > 2).length / xs.length;
    const slow = smooth(xs, Math.round(rate * 0.75)), card = acf(xs.map((v, i) => v - slow[i]), Math.round(rate * 0.33), Math.round(rate * 1.6)), resp = acf(smooth(xs, Math.round(rate * 0.5)), Math.round(rate * 2), Math.round(rate * 9));
    const P = card.lag || Math.round(rate), cyc = [];
    for (let i = 0; i + P <= xs.length; i += P) cyc.push(xs.slice(i, i + P));
    const med = (a) => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[b.length >> 1] : null; };
    const psv = med(cyc.map((c) => Math.max(...c))), edv = med(cyc.map((c) => Math.min(...c))), tamax = xs.reduce((a, b) => a + b, 0) / xs.length;
    const ri = psv ? (psv - edv) / psv : null, pi = tamax ? (psv - edv) / tamax : null, sd = Math.sqrt(xs.reduce((a, b) => a + (b - tamax) ** 2, 0) / xs.length), mod = tamax ? sd / tamax : 0;
    const pattern = flowFrac < 0.3 ? 'none' : card.r > 0.45 && ri > 0.45 ? 'pulsatile' : resp.r > 0.3 && mod < 0.5 ? 'phasic' : mod < 0.2 ? 'steady' : 'mixed';
    // without a beat in the flow there is no systole or diastole: report the highest velocity and the mean only
    if (card.r <= 0.45) return { psv: Math.max(...xs), edv: null, tamax, ri: null, pi: null, hr: null, pattern, rCard: card.r, rResp: resp.r, flowFrac };
    return { psv, edv, tamax, ri, pi, hr: Math.round((60 * rate) / P), pattern, rCard: card.r, rResp: resp.r, flowFrac };
  }
  const PATTERN = { pulsatile: ['good', 'Pulsatile: artery-like'], phasic: ['good', 'Steady, rising and falling with breathing: vein-like'], steady: ['muted', 'Steady flow'], mixed: ['warn', 'Mixed or unclear'], none: ['muted', 'No clear flow signal'] };

  /* ── demo signals: synthetic Doppler audio from a velocity waveform ── */
  function demoBuffer(ctx, kind, f0, ang) {
    const sr = ctx.sampleRate, dur = 30, n = sr * dur, buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0), K = 12;
    const us = Array.from({ length: K }, (_, i) => 0.35 + (0.65 * i) / (K - 1)), ph = new Float64Array(K), amp = us.map(() => 0.3 + Math.random() * 0.7);
    const hr = 66, per = 60 / hr, g = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
    const vArt = (t) => { const c = (t % per) / per; return 70 * g(c, 0.12, 0.06) + 14 * g(c, 0.3, 0.05) + 12 * g(c, 0.45, 0.07) + 12; };   // systolic peak, reversal (unsigned), late forward, diastolic floor
    const vVein = (t) => 14 * (1 + 0.45 * Math.sin((2 * Math.PI * t) / 4.5)) + 0.8 * Math.sin((2 * Math.PI * t) / per);
    const vf = kind === 'demo-v' ? vVein : vArt, kf = (2 * f0 * 1e6 * Math.cos((ang * Math.PI) / 180)) / (100 * C_SOUND);
    for (let i = 0; i < n; i++) {
      const t = i / sr, v = vf(t); let s = 0;
      for (let k = 0; k < K; k++) { ph[k] += (2 * Math.PI * kf * v * us[k]) / sr; s += amp[k] * Math.sin(ph[k]); if ((i & 2047) === 0) amp[k] = clamp(amp[k] + (Math.random() - 0.5) * 0.2, 0.2, 1); }
      x[i] = s / K * 0.6 + (Math.random() - 0.5) * 0.02;
    }
    return buf;
  }

  /* ── a session ── */
  let AC = null;
  async function start(kind, file) {
    await stop(false); FL.err = '';
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); await AC.resume();
    const sr = AC.sampleRate, S = { kind, sr, hop: Math.round(sr / 50), t0: AC.currentTime, series: [], cols: [], pos: 0, buf: null, node: null, an: null, stream: null, gain: AC.createGain(), last: null, m: null, stopFns: [] };
    S.gain.gain.value = FL.listen ? 1 : 0; S.gain.connect(AC.destination);
    if (kind === 'mic') {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot open the microphone or line-in.');
      S.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      const src = AC.createMediaStreamSource(S.stream), an = AC.createAnalyser(); an.fftSize = N; an.smoothingTimeConstant = 0; src.connect(an); src.connect(S.gain); S.an = an; S.tmp = new Float32Array(N);
      S.stopFns.push(() => { S.stream.getTracks().forEach((t) => t.stop()); src.disconnect(); });
    } else {
      S.buf = kind === 'file' ? await AC.decodeAudioData(await file.arrayBuffer()) : demoBuffer(AC, kind, FL.f0, FL.angle);
      const node = AC.createBufferSource(); node.buffer = S.buf; node.loop = kind !== 'file'; node.connect(S.gain); node.start(); S.node = node; S.t0 = AC.currentTime;
      S.stopFns.push(() => { try { node.stop(); } catch { /* */ } node.disconnect(); });
      if (kind === 'file') node.onended = () => { if (FL.run === S) stop(true); };
    }
    FL.run = S; FL.last = null;
    S.pump = setInterval(() => pump(S), 20);
    S.raf = requestAnimationFrame(() => drawLoop(S));
    if (OS.current === 'flow') OS.render();
  }
  function pump(S) {
    if (FL.run !== S) return;
    if (S.an) { S.an.getFloatTimeDomainData(S.tmp); step(S, S.tmp, AC.currentTime - S.t0); return; }
    const ch = S.buf.getChannelData(0), until = Math.floor((AC.currentTime - S.t0) * S.sr), len = ch.length;
    let guard = 0;
    while (S.pos + S.hop <= until && guard++ < 200) {
      const at = S.pos % len, x = new Float32Array(N); for (let k = 0; k < N; k++) x[k] = ch[(at + k) % len];
      step(S, x, S.pos / S.sr); S.pos += S.hop;
    }
  }
  function step(S, x, t) {
    const a = analyseFrame(x, S.sr), vmax = a.snr > 12 ? vel(a.fmax, FL.f0, FL.angle) : 0, vmean = a.snr > 12 ? vel(a.fmean, FL.f0, FL.angle) : 0;
    S.series.push([t, vmax, vmean]); if (S.series.length > 50 * 60) S.series.splice(0, S.series.length - 50 * 60);
    S.cols.push({ db: a.db, floor: a.floor, vmax }); if (S.cols.length > 600) S.cols.shift();
    if (S.series.length % 25 === 0) S.m = measure(S.series, 50);
  }
  async function stop(save) {
    const S = FL.run; if (!S) return;
    FL.run = null; clearInterval(S.pump); cancelAnimationFrame(S.raf); S.stopFns.forEach((f) => { try { f(); } catch { /* */ } }); try { S.gain.disconnect(); } catch { /* */ }
    const dur = S.series.length ? Math.round(S.series[S.series.length - 1][0] - S.series[0][0]) : 0, m = S.m;
    FL.last = { at: new Date().toISOString(), src: S.kind, site: FL.site, f0: FL.f0, angle: FL.angle, dur, demo: S.kind.startsWith('demo'), ...(m ? { psv: Math.round(m.psv), edv: m.edv != null ? Math.round(m.edv) : null, tamax: Math.round(m.tamax), ri: m.ri != null ? +m.ri.toFixed(2) : null, pi: m.pi != null ? +m.pi.toFixed(2) : null, hr: m.hr, pattern: m.pattern } : {}) };
    if (save && !FL.last.demo && dur >= 10 && m) {
      const r = FL.last;
      OS.update((s) => { s.flow = s.flow || { log: [] }; s.flow.log = (s.flow.log || []).concat([r]).slice(-300); }, { render: false });
      FL.last.saved = true;
    }
    if (OS.current === 'flow') OS.render();
  }

  /* ── drawing ── */
  function drawLoop(S) {
    if (FL.run !== S) return;
    const cv = document.getElementById('fl-spec');
    if (cv && cv.clientWidth) {
      const r = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
      const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#05070b'; g.fillRect(0, 0, W, H);
      const L = 6, R = 52, T = 8, B = 20, pw = W - L - R, ph = H - T - B, n = S.cols.length, cw = pw / 600;
      const vTop = 120, df = S.sr / N, kPerCm = (2 * FL.f0 * 1e6 * Math.cos((FL.angle * Math.PI) / 180)) / (100 * C_SOUND) / df;   // bins per cm/s
      const rows = Math.min(ph, 220), img = g.createImageData(Math.max(1, Math.round(pw)), rows), iw = img.width;
      for (let c = 0; c < n; c++) {
        const col = S.cols[c], x0 = Math.round(((600 - n + c) / 600) * iw);
        for (let y = 0; y < rows; y++) {
          const v = vTop * (1 - y / rows), k = Math.round(v * kPerCm), d = col.db[k] || -200, s = clamp((d - col.floor - 4) / 30, 0, 1) * 255;
          const o = (y * iw + x0) * 4; for (let w = 0; w < Math.ceil(iw / 600) + 1 && x0 + w < iw; w++) { const oo = o + w * 4; img.data[oo] = s; img.data[oo + 1] = s; img.data[oo + 2] = s; img.data[oo + 3] = 255; }
        }
      }
      const tmp = document.createElement('canvas'); tmp.width = iw; tmp.height = rows; tmp.getContext('2d').putImageData(img, 0, 0);
      g.imageSmoothingEnabled = true; g.drawImage(tmp, L, T, pw, ph);
      // maximum-velocity envelope
      g.strokeStyle = '#ffb347'; g.lineWidth = 1.6; g.beginPath(); let on = false;
      S.cols.forEach((col, c) => { const x = L + ((600 - n + c) / 600) * pw, y = T + (1 - Math.min(col.vmax, vTop) / vTop) * ph; if (col.vmax > 0) { if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } else on = false; });
      g.stroke();
      g.fillStyle = '#9aa6b8'; g.font = '11px system-ui'; g.textAlign = 'left';
      [0, 30, 60, 90, 120].forEach((v) => { const y = T + (1 - v / vTop) * ph; g.fillText(`${v}`, W - R + 6, y + 4); g.fillStyle = 'rgba(154,166,184,.25)'; g.fillRect(L, y, pw, 1); g.fillStyle = '#9aa6b8'; });
      g.fillText('cm/s', W - R + 6, H - 6); g.fillText('12 s ago', L + 2, H - 6); g.textAlign = 'right'; g.fillText('now', W - R - 4, H - 6); g.textAlign = 'left';
    }
    if (!S.lastUi || performance.now() - S.lastUi > 250) { S.lastUi = performance.now(); readouts(S); }
    S.raf = requestAnimationFrame(() => drawLoop(S));
  }
  function readouts(S) {
    const m = S.m, set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; };
    set('fl-psv', m ? String(Math.round(m.psv)) : '—'); set('fl-edv', m && m.edv != null ? String(Math.round(m.edv)) : '—'); set('fl-tam', m ? String(Math.round(m.tamax)) : '—');
    set('fl-ri', m && m.ri != null ? m.ri.toFixed(2) : '—'); set('fl-pi', m && m.pi != null ? m.pi.toFixed(2) : '—'); set('fl-hr', m && m.hr ? String(m.hr) : '—');
    const p = document.getElementById('fl-pat'); if (p && m) { const [st, l] = PATTERN[m.pattern]; p.innerHTML = pill(st, l); }
    set('fl-time', `${Math.floor((S.series.length / 50) / 60)}:${String(Math.floor((S.series.length / 50) % 60)).padStart(2, '0')}`);
  }

  /* ── circulation reference: total cross-section (cm²) and mean pressure (mmHg); speed = cardiac output ÷ area ── */
  const SEG = [['Aorta', 2.5, 100], ['Small arteries', 20, 85], ['Arterioles', 40, 55], ['Capillaries', 2500, 25], ['Venules', 250, 15], ['Small veins', 80, 10], ['Venae cavae', 8, 3]];
  const VOL = [['Systemic veins and venules', 64], ['Arteries', 13], ['Pulmonary circulation', 9], ['Arterioles and capillaries', 7], ['Heart', 7]];
  function bars(rows, fmtV, logScale, label) {
    const vals = rows.map((r) => r[1]), mx = logScale ? Math.log10(Math.max(...vals) * 1.2) : Math.max(...vals), mn = logScale ? Math.log10(Math.min(...vals) / 2) : 0;
    const pct = (v) => clamp(((logScale ? Math.log10(v) : v) - mn) / (mx - mn) * 100, 1, 100);
    return `<ul class="fl-bars" aria-label="${esc(label)}">${rows.map(([n, v]) => `<li><span>${esc(n)}</span><i class="fl-track"><i style="width:${pct(v).toFixed(1)}%"></i></i><b class="num">${fmtV(v)}</b></li>`).join('')}</ul>`;
  }
  function circTab(s) {
    const p = s.profile || {}, vt = s.vitals || {}, labs = (s.enhance && s.enhance.labs) || {}, sbp = +labs.sbp || null, dbp = +labs.dbp || null;
    const h = (+p.heightCm || 175) / 100, w = +p.weightKg || 75, F = p.sex === 'F';
    const bv = F ? 0.3561 * h ** 3 + 0.03308 * w + 0.1833 : 0.3669 * h ** 3 + 0.03219 * w + 0.6041;   // Nadler, litres
    const co = vt.rhr ? (vt.rhr * 70) / 1000 : null, map = sbp && dbp ? dbp + (sbp - dbp) / 3 : null;
    const Q = 83;   // cm³/s at rest (5 l/min)
    const tile = (l, v, u, sub) => `<div><span>${l}</span><b>${v}</b><em>${u}</em>${sub ? `<i class="tw-d">${sub}</i>` : ''}</div>`;
    return `<section class="card"><div class="card-h"><h2>Your circulation</h2><span class="muted small">Estimates from your profile and vitals</span></div>
        <div class="lb-tiles">${tile('Blood volume', bv.toFixed(1), 'litres', 'Nadler formula')}${tile('Resting output', co ? co.toFixed(1) : '—', co ? 'l/min' : '', co ? `${vt.rhr} bpm × about 70 ml a beat` : 'Needs a resting heart rate')}
          ${tile('Blood pressure', sbp && dbp ? `${sbp}/${dbp}` : '—', 'mmHg', map ? `mean arterial ${Math.round(map)} mmHg` : 'Add it in Enhance labs')}${tile('One lap of the body', co ? Math.round((bv / co) * 60) : '—', co ? 'seconds' : '', 'blood volume ÷ output')}</div>
        <p class="fine">At rest the whole blood volume passes through the heart about once a minute. Hard exercise can raise output four to six times.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Pressure falls along the way</h2><span class="muted small">Mean, mmHg</span></div>${bars(SEG.map(([n, , pr]) => [n, pr]), (v) => `${v}`, false, 'Mean pressure along the circulation')}
          <p class="fine">The biggest drop is across the arterioles, which set resistance and decide where blood goes.</p></section>
        <section class="card"><div class="card-h"><h2>Speed follows the total width</h2><span class="muted small">cm/s, log scale</span></div>${bars(SEG.map(([n, a]) => [n, Q / a]), (v) => (v < 0.1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : Math.round(v)), true, 'Average blood speed along the circulation')}
          <p class="fine">Speed = output ÷ total cross-section. Billions of capillaries add up to about 2,500 cm², so blood crawls there (about 0.3 mm/s), which gives time for exchange.</p></section></div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Where the blood is</h2><span class="muted small">Share of blood volume</span></div>${bars(VOL, (v) => `${v}%`, false, 'Share of blood volume by part of the circulation')}<p class="fine">Veins are the body's blood reservoir: about two thirds of the blood sits in them.</p></section>
        <section class="card"><div class="card-h"><h2>Arteries, veins, capillaries, lymph</h2></div><ul class="small bc-ref">
          <li><b>Arteries</b> carry blood away from the heart under high pressure; their elastic walls smooth each beat into a pulse you can feel and hear in a Doppler.</li>
          <li><b>Capillaries</b> are one cell thick; oxygen, fuel and waste cross their walls.</li>
          <li><b>Veins</b> return blood at low pressure. One-way valves, the squeeze of working muscles and the suction of each breath move it uphill; that is why venous Doppler signals rise and fall with breathing.</li>
          <li><b>Lymph</b> collects about 3 litres a day of fluid that leaks from capillaries and returns it to the veins.</li></ul>
          <a class="btn ghost sm" href="#heart">${icon('heart', 14)} The heart, beat by beat</a></section></div>`;
  }
  function dopplerTab(s) {
    const S = FL.run, L = FL.last, log = ((s.flow && s.flow.log) || []).slice(-10).reverse();
    const srcBtn = (k, l, sub) => `<button class="st-src ${(S ? S.kind : FL.src) === k ? 'on' : ''}" data-act="fl-src" data-k="${k}" ${S ? 'disabled' : ''}><b>${l}</b><span>${sub}</span></button>`;
    return `<section class="card st"><div class="card-h"><h2>Doppler monitor</h2>${S ? pill('good', 'Running') : ''}</div>
        <div class="st-srcs">${srcBtn('mic', 'Pocket Doppler', 'Headphone output to line-in, or its speaker to the microphone')}${srcBtn('file', 'Recording', 'A WAV or MP3 of Doppler sound')}${srcBtn('demo-a', 'Demo: artery', 'A pulsatile signal, 66 beats a minute')}${srcBtn('demo-v', 'Demo: vein', 'Steady flow that follows breathing')}</div>
        <div class="lb-grid fl-set"><label>Probe frequency<select data-change="fl-f0" ${S ? 'disabled' : ''}>${[2, 3, 4, 5, 8, 10].map((f) => `<option value="${f}" ${FL.f0 === f ? 'selected' : ''}>${f} MHz</option>`).join('')}</select></label>
          <label>Angle to the vessel<select data-change="fl-ang" ${S ? 'disabled' : ''}>${[0, 30, 45, 60].map((a) => `<option value="${a}" ${FL.angle === a ? 'selected' : ''}>${a}°</option>`).join('')}</select></label>
          <label>Site<select data-change="fl-site">${['', ...SITES].map((x) => `<option ${FL.site === x ? 'selected' : ''} value="${esc(x)}">${x || 'Choose…'}</option>`).join('')}</select></label>
          <label class="ped-use tested fl-listen"><input type="checkbox" data-change="fl-listen" ${FL.listen ? 'checked' : ''}> Play the sound (use headphones with a microphone)</label></div>
        <div class="st-go">${S ? `<button class="btn" data-act="fl-stop">${icon('pause', 16)} Stop and save</button><button class="btn ghost" data-act="fl-cancel">Discard</button><span class="muted small">Time <b id="fl-time">0:00</b></span>`
          : FL.src === 'file' ? `<label class="btn bc-file">${icon('upload', 16)} Choose a recording<input class="sr" type="file" accept="audio/*" data-change="fl-file"></label>` : `<button class="btn" data-act="fl-start">${icon('play', 16)} Start</button>`}</div>
        ${FL.err ? `<p class="small" role="alert">${esc(FL.err)}</p>` : ''}
        ${S ? `<canvas id="fl-spec" class="fl-spec" aria-label="Spectral Doppler display: velocity over the last 12 seconds, brighter is stronger signal, with the maximum velocity traced in orange"></canvas>
          <div class="st-read">${[['Peak (PSV)', 'fl-psv', 'cm/s'], ['End-diastolic', 'fl-edv', 'cm/s'], ['Time-averaged peak', 'fl-tam', 'cm/s'], ['Resistive index', 'fl-ri', '(PSV − EDV) ÷ PSV'], ['Pulsatility index', 'fl-pi', '(PSV − EDV) ÷ mean'], ['Pulse in the flow', 'fl-hr', 'per minute']].map(([l, id, u]) => `<div><span>${l}</span><b class="num" id="${id}">—</b><em>${u}</em></div>`).join('')}</div>
          <p id="fl-pat" class="fl-pat"></p>` : ''}
        ${!S && L ? `<div class="st-after"><p class="small"><b>Last reading${L.site ? ` · ${esc(L.site)}` : ''}:</b> ${L.psv != null ? `peak ${L.psv} cm/s, mean ${L.tamax}${L.edv != null ? `, end-diastolic ${L.edv}, RI ${L.ri}, PI ${L.pi}` : ''}${L.hr ? `, pulse ${L.hr}` : ''}. ${PATTERN[L.pattern][1]}.` : 'Not enough clean signal to measure.'}</p>${L.demo ? '<p class="small muted">Demo readings are not saved.</p>' : L.saved ? '<p class="small">Saved to your Log book.</p>' : L.dur < 10 ? '<p class="small muted">Readings under 10 seconds are not saved.</p>' : ''}</div>` : ''}
        <p class="fine">Velocity = 1540 m/s × Doppler shift ÷ (2 × probe frequency × cos angle). Set the probe frequency printed on your Doppler and your best estimate of the angle; at 60° a small angle error changes the result a lot, so compare readings taken the same way. Most pocket Dopplers are non-directional, so reversed flow shows as forward.</p></section>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Reading the signal</h2></div><ul class="small bc-ref">
          <li><b>Arteries</b> sound like a rhythmic whoosh with each beat. In the limbs at rest the waveform is sharp, with a brief back-and-forth (high resistance); in the brain and kidneys flow continues through diastole (low resistance).</li>
          <li><b>Veins</b> sound like a low wind that rises and falls with breathing, and surges when you squeeze the muscle below the probe.</li>
          <li><b>Resistive and pulsatility indices</b> describe the shape of the waveform, not health. They change with temperature, exercise, posture and angle.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Saved readings</h2><span class="muted small">${log.length}</span></div>
          ${log.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Saved Doppler readings</caption><thead><tr><th scope="col">When</th><th scope="col">Site</th><th scope="col">PSV</th><th scope="col">EDV</th><th scope="col">RI</th><th scope="col">Pattern</th></tr></thead><tbody>${log.map((r) => `<tr><th scope="row" class="small">${esc(fmtDate(r.at.slice(0, 10)))}</th><td class="small">${esc(r.site || '—')}</td><td class="num">${r.psv ?? '—'}</td><td class="num">${r.edv ?? '—'}</td><td class="num">${r.ri ?? '—'}</td><td class="small">${esc(r.pattern ? PATTERN[r.pattern][1].split(':')[0] : '—')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">No saved readings yet.</p>'}</section></div>
      <div class="banner fl-safe" role="note"><b>Not a diagnostic test.</b> Myo does not detect narrowed arteries, blood clots or any condition. Get urgent care for a leg that is suddenly painful, swollen, cold or pale, or chest pain or sudden breathlessness. Myo offers no fetal heart monitoring: regulators advise against using home Dopplers in pregnancy.</div>`;
  }
  function perfTab(s) {
    const log = ((s.sensors && s.sensors.log) || []).filter((r) => r.pi != null).slice(-8).reverse();
    return `<section class="card"><div class="card-h"><h2>Perfusion: blood reaching the skin</h2></div>
        <p class="small">Each heartbeat swells the tiny vessels in your fingertip a little. The camera pulse in Live sensors measures that swelling as a share of the steady light: the perfusion index. It rises when hands are warm and vessels are open, and falls when they are cold or clamped down.</p>
        <div class="st-go"><a class="btn" href="#stream">${icon('stream', 16)} Measure in Live sensors</a></div>
        <p class="fine">The camera index is relative to your own phone and finger, not the number a pulse oximeter shows. Compare readings taken the same way, at the same temperature.</p></section>
      <section class="card"><div class="card-h"><h2>Your readings</h2></div>${log.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Camera perfusion readings</caption><thead><tr><th scope="col">When</th><th scope="col">Perfusion index</th><th scope="col">Heart rate</th><th scope="col">Quality</th></tr></thead><tbody>${log.map((r) => `<tr><th scope="row" class="small">${esc(new Date(r.at).toLocaleString())}</th><td class="num">${r.pi}</td><td class="num">${r.hr || '—'}</td><td class="num">${r.q}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">No camera readings with a perfusion index yet.</p>'}</section>`;
  }
  function scansTab() {
    return `${OS.us && OS.views.ultrasound ? '<section class="card"><div class="card-h"><h2>Vascular ultrasound</h2><a class="btn ghost sm" href="#ultrasound">Open full screen</a></div><div class="us-box" data-preset="vascular"></div></section>' : ''}
      <section class="card"><div class="card-h"><h2>Doppler images and reports</h2></div><p class="small">Colour and spectral Doppler images from a vascular study open in <a href="#imaging">Imaging</a> as DICOM, PNG or JPEG. The numbers on the image are your sonographer's; Myo shows them and does not re-read them.</p></section>`;
  }

  OS.register('flow', {
    title: 'Blood flow', icon: 'flow',
    render(s) {
      if (!tabs().some(([k]) => k === FL.tab)) FL.tab = 'circ';
      const body = FL.tab === 'doppler' ? dopplerTab(s) : FL.tab === 'perf' ? perfTab(s) : FL.tab === 'scans' ? scansTab() : circTab(s);
      return `${OS.ui.head(dopplerOn() ? 'Arteries · capillaries · veins · Doppler' : 'Arteries · capillaries · veins', 'Blood flow', `How blood moves through every artery, capillary and vein, and tools to watch it: ${dopplerOn() ? 'a Doppler monitor for pocket Dopplers, camera perfusion, and live vascular ultrasound' : 'your own numbers and camera perfusion'}.`)}
        <div class="fl"><div class="seg kt-tabs" role="tablist" aria-label="Blood flow">${tabs().map(([k, l]) => `<button role="tab" aria-selected="${FL.tab === k}" data-act="fl-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) {
      let undo = null; const box = root.querySelector('.us-box'); if (box && OS.us) undo = OS.us.mount(box, { preset: 'vascular' });
      if (FL.run && !FL.run.raf) FL.run.raf = requestAnimationFrame(() => drawLoop(FL.run));
      else if (FL.run) { cancelAnimationFrame(FL.run.raf); FL.run.raf = requestAnimationFrame(() => drawLoop(FL.run)); }
      return () => { if (undo) undo(); if (FL.run && location.hash.slice(1) !== 'flow') stop(false); };
    }
  });
  OS.act('fl-tab', (el) => { FL.tab = tabs().some(([k]) => k === el.dataset.t) ? el.dataset.t : 'circ'; OS.render(); });
  OS.act('fl-src', (el) => { if (FL.run) return; FL.src = el.dataset.k; FL.err = ''; OS.render(); });
  const go = async (kind, file) => { try { await start(kind, file); } catch (e) { FL.err = e && e.name === 'NotAllowedError' ? 'Microphone permission was not given.' : (e.message || String(e)); OS.render(); } };
  OS.act('fl-start', () => go(FL.src));
  OS.change('fl-file', (el) => { const f = el.files && el.files[0]; el.value = ''; if (f) go('file', f); });
  OS.act('fl-stop', () => stop(true));
  OS.act('fl-cancel', () => stop(false));
  OS.change('fl-f0', (el) => { FL.f0 = +el.value || 8; });
  OS.change('fl-ang', (el) => { FL.angle = +el.value; });
  OS.change('fl-site', (el) => { FL.site = el.value; });
  OS.change('fl-listen', (el) => { FL.listen = el.checked; if (FL.run) FL.run.gain.gain.value = FL.listen ? 1 : 0; });
  OS.flow = { analyseFrame, measure, vel, demoBuffer, state: FL, get session() { return FL.run; }, start, stop, SEG };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — PREGNANCY: dates, scans, growth and the live ultrasound viewer, with red flags first ═══
   Dates    · gestational age and due date from the first day of the last period (EDD = LMP + 280 days), a due date
              the maternity team gave, or a dating scan's crown-rump length (Robinson: GA days = 8.052·√CRL mm + 23.73)
   Scans    · CRL, BPD, HC, AC, FL and the report's weight estimate, typed in or sent from the live ultrasound viewer;
              estimated fetal weight by Hadlock (HC, AC, FL in cm):
              log10 EFW = 1.326 − 0.00326·AC·FL + 0.0107·HC + 0.0438·AC + 0.158·FL
   Growth   · estimated weight against Hadlock's 1991 in-utero curve, ln EFW = 0.578 + 0.332·GA − 0.00354·GA²,
              with the 10th–90th percentile band (SD 12.7%)
   Care     · red flags, baby's movements (call the maternity unit; never a home Doppler), a typical schedule
   Myo does not diagnose, interpret scans or monitor the baby's heart. The maternity team's report wins every time. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate } = OS;
  const TABS_ALL = [['week', 'This week'], ['scans', 'Scans'], ['growth', 'Growth'], ['live', 'Live ultrasound'], ['care', 'Care and red flags']];
  // the live-ultrasound tab needs js/ultrasound.js, which App Store / Google Play builds leave out
  const tabs = () => TABS_ALL.filter(([k]) => k !== 'live' || OS.us);
  const PG = { tab: 'week', example: false };
  const DAY = 864e5;
  const MEAS = [['crl', 'CRL', 'Crown-rump length'], ['bpd', 'BPD', 'Biparietal diameter'], ['hc', 'HC', 'Head circumference'], ['ac', 'AC', 'Abdominal circumference'], ['fl', 'FL', 'Femur length']];

  /* ── formulas ── */
  const crlToDays = (crl) => 8.052 * Math.sqrt(crl) + 23.73;
  const daysToCrl = (d) => ((d - 23.73) / 8.052) ** 2;
  const hadlock = (hc, ac, fl) => (hc > 0 && ac > 0 && fl > 0 ? 10 ** (1.326 - 0.00326 * (ac / 10) * (fl / 10) + 0.0107 * (hc / 10) + 0.0438 * (ac / 10) + 0.158 * (fl / 10)) : null);   // mm in, grams out
  const median = (wk) => Math.exp(0.578 + 0.332 * wk - 0.00354 * wk * wk);
  const SD = 0.127;
  const ncdf = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const pctile = (efw, wk) => Math.round(clamp(ncdf((efw / median(wk) - 1) / SD) * 100, 1, 99));
  const ms = (d) => new Date(`${d}T12:00:00`).getTime();
  const ord = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;

  // the dating basis, most reliable first: a dating scan, a due date the team gave, the last period
  function dating(P) {
    if (!P) return null;
    if (P.dating && P.dating.date && +P.dating.crl >= 3 && +P.dating.crl <= 95) { const at = crlToDays(+P.dating.crl); return { lmp: ms(P.dating.date) - at * DAY, basis: `Dating scan on ${fmtDate(P.dating.date)} (CRL ${P.dating.crl} mm)` }; }
    if (P.edd) return { lmp: ms(P.edd) - 280 * DAY, basis: 'Due date from your maternity team' };
    if (P.lmp) return { lmp: ms(P.lmp), basis: 'First day of your last period' };
    return null;
  }
  function gaOn(P, d) { const D = dating(P); if (!D) return null; return Math.round(((d ? ms(d) : Date.now()) - D.lmp) / DAY); }
  const wd = (days) => `${Math.floor(days / 7)}w ${days % 7}d`;
  const efwOf = (x) => (+x.efw > 0 ? +x.efw : hadlock(+x.hc, +x.ac, +x.fl));

  /* ── an example, shown on request and never saved ── */
  function example() {
    const today = new Date(), lmp = dayKey(addDays(today, -(27 * 7 + 3)));
    const at = (wk) => dayKey(addDays(new Date(`${lmp}T12:00:00`), Math.round(wk * 7)));
    return { lmp, dating: { date: at(12.4), crl: 62 }, scans: [{ d: at(12.4), crl: 62, src: 'manual' }, { d: at(20.3), bpd: 48, hc: 178, ac: 154, fl: 33, src: 'manual' }, { d: at(26.1), bpd: 66, hc: 243, ac: 219, fl: 49, src: 'manual' }], moves: {}, example: true };
  }
  const preg = (s) => (PG.example ? example() : s.pregnancy && (s.pregnancy.lmp || s.pregnancy.edd || s.pregnancy.dating) ? s.pregnancy : null);

  /* ── week by week (education) ── */
  const WEEKS = [
    [4, 'The embryo implants. The neural tube, which becomes the brain and spinal cord, starts to form.'],
    [6, 'The heart tube has started beating. Buds for arms and legs appear.'],
    [8, 'Every major organ has started forming. Fingers and toes are separating.'],
    [10, 'The embryonic period ends and the fetal period begins: growth and maturing from here on.'],
    [12, 'Kidneys start making urine. The face has its profile. This is around the usual dating scan.'],
    [16, 'Bones are hardening. Many people feel the first flutters between 16 and 22 weeks.'],
    [20, 'Around the anomaly scan. Hearing is developing; the baby swallows and practises breathing movements.'],
    [24, 'The lungs start making surfactant. Movements are stronger and form a pattern you can learn.'],
    [28, 'Eyes open. The brain grows fast; fat builds under the skin.'],
    [32, 'Bones are fully formed but soft. Most babies settle head-down over the coming weeks.'],
    [37, 'Full term begins. The lungs and brain keep maturing until birth.'],
    [40, 'The due date. Only a small share of babies arrive on it; 37 to 42 weeks is normal.']
  ];
  function weekCard(days) {
    const wk = days / 7, i = Math.max(0, WEEKS.findIndex((w, j) => wk >= w[0] && (j === WEEKS.length - 1 || wk < WEEKS[j + 1][0]))), row = WEEKS[i];
    const size = wk >= 7 && wk < 14 ? `About ${Math.round(daysToCrl(days))} mm crown to rump (Robinson median)` : wk >= 20 && wk <= 42 ? `About ${Math.round(median(wk) / 10) * 10} g (Hadlock median)` : '';
    return `<section class="card"><div class="card-h"><h2>Week ${Math.floor(wk)}</h2>${size ? `<span class="muted small">${size}</span>` : ''}</div><p>${esc(row[1])}</p>
      <a class="btn ghost sm" href="#atlas">${icon('atlas', 14)} Embryo to adult in the Body atlas</a></section>`;
  }

  function setupCard(s) {
    const P = s.pregnancy || {};
    return `<section class="card"><div class="card-h"><h2>Start tracking a pregnancy</h2></div>
      <p class="small">Fill in one. A dating scan is the most accurate; Myo uses it over the other two when you add it.</p>
      <form data-submit="pg-setup" class="lb-grid">
        <label>First day of the last period<input type="date" name="lmp" value="${esc(P.lmp || '')}" max="${dayKey(new Date())}"></label>
        <label>Or the due date you were given<input type="date" name="edd" value="${esc(P.edd || '')}"></label>
        <label>Or a dating scan: date<input type="date" name="dd" max="${dayKey(new Date())}"></label>
        <label>and its CRL (mm)<input type="number" name="crl" min="3" max="95" step="0.1" inputmode="decimal"></label>
        <div class="lb-wide"><button class="btn sm">Start</button> <button type="button" class="btn ghost sm" data-act="pg-example">See an example</button></div>
      </form><p class="fine">Pregnancy data stays on this device with the rest of Myo. You can remove it at any time from Care and red flags.</p></section>`;
  }

  function weekTab(s, P) {
    if (!P) return setupCard(s);
    const D = dating(P), ga = gaOn(P), edd = dayKey(new Date(D.lmp + 280 * DAY)), left = Math.round((ms(edd) - Date.now()) / DAY);
    const tri = ga < 14 * 7 ? 'First trimester' : ga < 28 * 7 ? 'Second trimester' : 'Third trimester', pct = clamp((ga / 280) * 100, 0, 100);
    const mv = P.moves && P.moves[dayKey(new Date())];
    return `<section class="card pg-now"><div class="card-h"><h2>${ga >= 0 ? wd(ga) : 'Not started'}</h2><span class="muted small">${tri}</span></div>
        <div class="pg-track" role="img" aria-label="${Math.round(pct)}% of 40 weeks"><i style="width:${pct.toFixed(1)}%"></i><b style="left:${((14 / 40) * 100).toFixed(1)}%"></b><b style="left:${((28 / 40) * 100).toFixed(1)}%"></b></div>
        <div class="pg-tri small muted"><span>1st</span><span>2nd</span><span>3rd</span></div>
        <div class="lb-tiles">${[['Due date', fmtDate(edd), ''], ['To go', left >= 0 ? left : 0, left >= 0 ? 'days' : 'past the due date'], ['Weeks', Math.floor(ga / 7), `and ${ga % 7} days`]].map(([l, v, u]) => `<div><span>${l}</span><b>${esc(String(v))}</b><em>${esc(u)}</em></div>`).join('')}</div>
        <p class="fine">Dated by: ${esc(D.basis)}. Your maternity team's dates take priority if they differ.</p></section>
      ${ga >= 24 * 7 ? `<section class="card"><div class="card-h"><h2>Baby's movements today</h2></div>
        <p class="small">Get to know your baby's usual pattern. There is no set number of kicks to count.</p>
        <div class="st-go"><button class="btn ghost sm ${mv === 'usual' ? 'on' : ''}" data-act="pg-move" data-v="usual">Moving as usual</button><button class="btn ghost sm ${mv === 'less' ? 'on' : ''}" data-act="pg-move" data-v="less">Less than usual, or changed</button></div>
        ${mv === 'less' ? `<div class="banner bad" role="alert"><b>Contact your maternity unit or labour ward now</b>, day or night. Don't wait until tomorrow, and don't use a home heartbeat monitor or app to reassure yourself: hearing a heartbeat does not mean the baby is well.</div>` : ''}</section>` : ''}
      ${weekCard(Math.max(28, ga))}
      ${PG.example ? '<p class="small muted">This is an example and is not saved. <button class="link" data-act="pg-example">Close the example</button></p>' : ''}`;
  }

  function scansTab(s, P) {
    if (!P) return setupCard(s);
    const rows = (P.scans || []).slice().sort((a, b) => a.d.localeCompare(b.d));
    return `<section class="card"><div class="card-h"><h2>Add a scan</h2><span class="muted small">From your scan report, in mm</span></div>
        <form data-submit="pg-scan" class="lb-grid pg-form">
          <label>Date<input type="date" name="d" required value="${dayKey(new Date())}" max="${dayKey(new Date())}"></label>
          ${MEAS.map(([k, l, n]) => `<label title="${n}">${l} <span class="muted">${n}</span><input type="number" name="${k}" min="1" max="${k === 'hc' || k === 'ac' ? 450 : 120}" step="0.1" inputmode="decimal"></label>`).join('')}
          <label>Estimated weight on the report (g)<input type="number" name="efw" min="10" max="6000" step="1" inputmode="numeric"></label>
          <label class="lb-wide">Note (optional)<input name="note" maxlength="160" placeholder="Hospital, sonographer's comments"></label>
          <div class="lb-wide"><button class="btn sm" ${PG.example ? 'disabled' : ''}>${icon('plus', 14)} Save scan</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Your scans</h2><span class="muted small">${rows.length}</span></div>
        ${rows.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Pregnancy scans</caption><thead><tr><th scope="col">Date</th><th scope="col">Age</th>${MEAS.map(([, l, n]) => `<th scope="col" title="${n}">${l}</th>`).join('')}<th scope="col">Weight</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
          <tbody>${rows.map((x) => { const ga = gaOn(P, x.d), w = efwOf(x); return `<tr><th scope="row" class="small">${esc(fmtDate(x.d))}${x.src === 'ultrasound' ? ` ${pill('muted', 'Viewer')}` : ''}</th><td class="num">${ga != null ? wd(ga) : '—'}</td>${MEAS.map(([k]) => `<td class="num">${x[k] != null ? x[k] : '—'}</td>`).join('')}<td class="num">${w ? `${Math.round(w)} g${+x.efw > 0 ? '' : '*'}` : '—'}</td>
            <td>${PG.example ? '' : `${x.crl && !(P.dating && P.dating.date === x.d) ? `<button class="link small" data-act="pg-date" data-d="${esc(x.d)}" data-crl="${x.crl}">Use to date</button> ` : ''}<button class="lb-del" data-act="pg-del" data-d="${esc(x.d)}" data-i="${esc(String(x.at || ''))}" aria-label="Delete the scan from ${esc(fmtDate(x.d))}">${icon('x', 12)}</button>`}</td></tr>${x.note ? `<tr class="pg-note"><td colspan="9" class="small muted">${esc(x.note)}</td></tr>` : ''}`; }).join('')}</tbody></table></div>
          <p class="fine">* Estimated by Myo with Hadlock's formula from HC, AC and FL. Different formulas and machines can differ by 10–15%; the weight on your report is the one to go by.</p>` : '<p class="small muted">No scans yet. Type in a report above, or measure in Live ultrasound and send it here.</p>'}</section>`;
  }

  /* ── growth chart: estimated weight against gestational age, Hadlock's 10th–90th band ── */
  function growthSvg(P, W) {
    const pts = (P.scans || []).map((x) => ({ x, ga: gaOn(P, x.d), w: efwOf(x) })).filter((p) => p.ga != null && p.w && p.ga >= 14 * 7 && p.ga <= 43 * 7).map((p) => ({ ...p, wk: p.ga / 7 }));
    const H = 260, L = 50, R = 16, T = 12, B = 30, x0 = 14, x1 = 42, y1 = 4500;
    const X = (wk) => L + ((wk - x0) / (x1 - x0)) * (W - L - R), Y = (g) => T + (1 - g / y1) * (H - T - B);
    const wks = []; for (let w = x0; w <= x1; w += 0.5) wks.push(w);
    const band = `M${wks.map((w) => `${X(w).toFixed(1)} ${Y(median(w) * (1 + 1.2816 * SD)).toFixed(1)}`).join(' L')} L${wks.slice().reverse().map((w) => `${X(w).toFixed(1)} ${Y(median(w) * (1 - 1.2816 * SD)).toFixed(1)}`).join(' L')} Z`;
    const mid = `M${wks.map((w) => `${X(w).toFixed(1)} ${Y(median(w)).toFixed(1)}`).join(' L')}`;
    const grid = [0, 1000, 2000, 3000, 4000].map((g) => `<line class="bc-grid" x1="${L}" x2="${W - R}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}"/><text class="bc-ax" x="${L - 6}" y="${(Y(g) + 4).toFixed(1)}" text-anchor="end">${g ? `${g / 1000} kg` : '0'}</text>`).join('');
    const xt = (W < 420 ? [14, 28, 42] : [14, 20, 24, 28, 32, 36, 40]).map((w) => `<text class="bc-ax" x="${X(w).toFixed(1)}" y="${H - 10}" text-anchor="middle">${w} wk</text>`).join('');
    const line = pts.length > 1 ? `<path class="bc-ln pg-you" d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.wk).toFixed(1)} ${Y(p.w).toFixed(1)}`).join(' ')}"/>` : '';
    const dots = pts.map((p, i) => `<circle class="bc-mk pg-you" cx="${X(p.wk).toFixed(1)}" cy="${Y(p.w).toFixed(1)}" r="5" data-i="${i}"/>`).join('');
    PG.chart = { W, pts: pts.map((p) => ({ px: X(p.wk), html: `<b>${esc(fmtDate(p.x.d))}</b> · ${wd(p.ga)}<br>${Math.round(p.w)} g${+p.x.efw > 0 ? ' (report)' : ' (Hadlock estimate)'} · about the ${ord(pctile(p.w, p.wk))} percentile` })) };
    return { pts, svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated weight by week against the 10th to 90th percentile band">${grid}${xt}<path class="pg-band" d="${band}"/><path class="pg-mid" d="${mid}"/>${line}${dots}
      <text class="bc-end" x="${X(39.6).toFixed(1)}" y="${(Y(median(39.6) * (1 + 1.2816 * SD)) - 6).toFixed(1)}" text-anchor="end">90th</text><text class="bc-end" x="${X(41.8).toFixed(1)}" y="${(Y(median(41.8) * (1 - 1.2816 * SD)) + 16).toFixed(1)}" text-anchor="end">10th</text>
      <line class="bc-cross" x1="0" x2="0" y1="${T}" y2="${H - B}" style="display:none"/><rect class="bc-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg><div class="bc-tip" hidden></div>` };
  }
  function growthTab(s, P) {
    if (!P) return setupCard(s);
    const g = growthSvg(P, 640), last = g.pts[g.pts.length - 1];
    let note = '';
    if (last) { const p = pctile(last.w, last.wk); note = p < 10 || p > 90 ? `The latest estimate sits ${p < 10 ? 'below the 10th' : 'above the 90th'} percentile line on this chart. Growth is judged from the trend over several scans, with the maternity team's own charts and formulas. If they haven't talked it through with you, ask at your next appointment.` : 'The latest estimate sits inside the 10th–90th band on this chart.'; }
    return `<section class="card"><div class="card-h"><h2>Estimated weight by week</h2><span class="muted small">From 14 weeks</span></div>
        ${g.pts.length ? `<div class="bc-chart pg-chart" data-w="640">${g.svg}</div>
          <ul class="bc-leg pg-leg"><li><i class="bc-sw pg-sw-you"></i>Your scans</li><li><i class="bc-sw pg-sw-mid"></i>50th percentile</li><li><i class="bc-sw pg-sw-band"></i>10th to 90th percentile</li></ul>
          <p class="small">${esc(note)}</p>` : '<p class="small muted">Add a scan from 14 weeks with HC, AC and FL, or the weight on your report, to see it here.</p>'}
        <p class="fine">Reference: Hadlock 1991 in-utero weight standard. Your hospital may use a different or customised chart; theirs is the one that counts. Estimates from a scan can be 10–15% off the true weight.</p></section>`;
  }
  function bindChart(root) {
    const el = root.querySelector('.pg-chart'); if (!el) return;
    const P = preg(OS.state), w = Math.round(el.clientWidth);
    if (w && Math.abs(w - PG.chart.W) > 8) el.innerHTML = growthSvg(P, clamp(w, 280, 1100)).svg;
    const svg = el.querySelector('svg'), tip = el.querySelector('.bc-tip'), cross = el.querySelector('.bc-cross'), C = PG.chart;
    if (!C.pts.length) return;
    const move = (e) => {
      const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * C.W;
      let best = C.pts[0]; C.pts.forEach((p) => { if (Math.abs(p.px - x) < Math.abs(best.px - x)) best = p; });
      cross.setAttribute('x1', best.px); cross.setAttribute('x2', best.px); cross.style.display = '';
      tip.innerHTML = best.html; tip.hidden = false; tip.style.left = `${clamp((best.px / C.W) * r.width, 90, Math.max(90, r.width - 90))}px`;
    };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => { tip.hidden = true; cross.style.display = 'none'; });
  }

  function liveTab() {
    return `<section class="card"><div class="card-h"><h2>Live ultrasound</h2><a class="btn ghost sm" href="#ultrasound">Open full screen</a></div>
        <p class="small">Show the picture from a clinical scanner's video output or a handheld probe's app, freeze it, calibrate on its ruler and measure CRL, BPD, HC, AC and FL. Send the measurements here as a scan entry.</p>
        <div class="us-box" data-preset="pregnancy"></div></section>
      <div class="banner" role="note"><b>For scans done by a trained professional.</b> Regulators advise against "keepsake" or home ultrasound in pregnancy: use it only for a medical reason and as short as possible. Myo measures what you click and does not interpret images or check the baby's heartbeat.</div>`;
  }

  function careTab(s, P) {
    const RED = ['Bleeding from the vagina', 'Fluid leaking from the vagina', 'Your baby moving less than usual, or a change in the pattern', 'A severe headache, problems with your vision, or sudden swelling of the face, hands or feet', 'Severe or constant pain in your tummy', 'A high temperature, or feeling very unwell', 'Itching, especially on the hands and feet', 'Regular tightenings or contractions before 37 weeks', 'Thoughts of harming yourself or your baby'];
    return `<div class="banner bad" role="note"><b>Call your maternity unit, labour ward or emergency number now if you have:</b><ul class="small">${RED.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>Day or night: maternity units would always rather see you. In the US, call 988 for a mental health crisis.</div>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Baby's heartbeat and movements</h2></div><ul class="small bc-ref">
          <li>Myo has no fetal heartbeat monitor. Regulators in the US and UK advise against home Dopplers and heartbeat apps: they can't tell whether a baby is well, and a reassuring sound can delay getting help.</li>
          <li>From about 24 weeks, learn your baby's pattern of movements. If it slows, changes or stops, call your maternity unit straight away.</li></ul></section>
        <section class="card"><div class="card-h"><h2>A typical schedule</h2><span class="muted small">Varies by country and need</span></div><ul class="small bc-ref">
          <li><b>8–12 weeks:</b> first appointment with a midwife or doctor.</li><li><b>11–14 weeks:</b> dating scan, often with screening tests.</li>
          <li><b>18–21 weeks:</b> anomaly (anatomy) scan.</li><li><b>24–28 weeks:</b> blood tests; glucose test if offered.</li>
          <li><b>From 28 weeks:</b> more frequent check-ups of blood pressure, urine and growth.</li></ul>
          <p class="fine">Ask your midwife or doctor about supplements, medicines, exercise and food in pregnancy. Myo doesn't advise on medicines or doses.</p></section></div>
      ${s.pregnancy && !PG.example ? `<section class="card"><div class="card-h"><h2>Your pregnancy data</h2></div><p class="small">If this pregnancy has ended, or you no longer want to track it, you can remove all of it from this device.</p>
        <button class="btn ghost sm" data-act="pg-remove">Remove pregnancy data</button></section>` : ''}`;
  }

  OS.register('pregnancy', {
    title: 'Pregnancy', icon: 'pregnancy',
    render(s) {
      const P = preg(s), body = { week: weekTab, scans: scansTab, growth: growthTab, live: liveTab, care: careTab }[tabs().some(([k]) => k === PG.tab) ? PG.tab : 'week'](s, P);
      return `${OS.ui.head('Dates · scans · growth · on-device', 'Pregnancy', `Your dates, your scan measurements and growth chart, ${OS.us ? 'a live viewer for clinical ultrasound, ' : ''}and the signs that mean call now.`)}
        <div class="pg bc"><div class="seg kt-tabs" role="tablist" aria-label="Pregnancy">${tabs().map(([k, l]) => `<button role="tab" aria-selected="${PG.tab === k}" data-act="pg-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) {
      bindChart(root);
      const box = root.querySelector('.us-box'); return box && OS.us ? OS.us.mount(box, { preset: 'pregnancy' }) : null;
    }
  });

  const save = (fn) => OS.update((s) => { s.pregnancy = s.pregnancy || { scans: [], moves: {} }; s.pregnancy.scans = s.pregnancy.scans || []; s.pregnancy.moves = s.pregnancy.moves || {}; fn(s.pregnancy); });
  OS.act('pg-tab', (el) => { PG.tab = tabs().some(([k]) => k === el.dataset.t) ? el.dataset.t : 'week'; OS.render(); });
  OS.act('pg-example', () => { PG.example = !PG.example; OS.render(); });
  OS.act('pg-setup', (f) => {
    const v = (n) => f.elements[n].value, crl = +v('crl'), lmp = v('lmp'), edd = v('edd'), dd = v('dd');
    if (dd && !(crl >= 3 && crl <= 95)) { OS.toast('Add the CRL from the dating scan, between 3 and 95 mm'); return; }
    if (!lmp && !edd && !dd) { OS.toast('Fill in one of the dates'); return; }
    PG.example = false;
    save((P) => { if (lmp) P.lmp = lmp; if (edd) P.edd = edd; if (dd) { P.dating = { date: dd, crl }; if (!P.scans.some((x) => x.d === dd)) P.scans.push({ d: dd, crl, src: 'manual', at: Date.now() }); } P.started = P.started || dayKey(new Date()); });
    OS.logEvent('note', 'Pregnancy tracking started', 'Dates are set; due date and weeks are on the Pregnancy page', { go: 'pregnancy', src: 'manual' });
  });
  OS.act('pg-scan', (f) => {
    const x = { d: f.elements.d.value, src: 'manual', at: Date.now() };
    MEAS.forEach(([k]) => { const n = +f.elements[k].value; if (n > 0) x[k] = n; });
    if (+f.elements.efw.value > 0) x.efw = Math.round(+f.elements.efw.value);
    const note = f.elements.note.value.trim(); if (note) x.note = note;
    if (!MEAS.some(([k]) => x[k]) && !x.efw) { OS.toast('Add at least one measurement'); return; }
    addScan(x);
  });
  function addScan(x) {
    save((P) => { P.scans.push(x); if (x.crl && !P.dating && x.crl >= 3 && x.crl <= 95) P.dating = { date: x.d, crl: x.crl }; });
    const parts = MEAS.filter(([k]) => x[k]).map(([k, l]) => `${l} ${x[k]} mm`); if (x.efw) parts.push(`weight ${x.efw} g`);
    OS.logEvent('scan', 'Pregnancy scan', parts.join(' · '), { go: 'pregnancy', src: x.src === 'ultrasound' ? 'device' : 'manual' });
  }
  OS.act('pg-del', (el) => { save((P) => { const i = P.scans.findIndex((x) => x.d === el.dataset.d && String(x.at || '') === el.dataset.i); if (i >= 0) P.scans.splice(i, 1); }); });
  OS.act('pg-date', (el) => { save((P) => { P.dating = { date: el.dataset.d, crl: +el.dataset.crl }; }); OS.toast('Dates now come from that scan'); });
  OS.act('pg-move', (el) => { if (PG.example) { OS.toast('This is an example'); return; } const v = el.dataset.v; save((P) => { P.moves[dayKey(new Date())] = v; }); if (v === 'less') OS.logEvent('symptom', 'Baby moving less than usual', 'Advised to contact the maternity unit now', { go: 'pregnancy', src: 'manual' }); });
  OS.act('pg-remove', () => { if (!confirm('Remove all pregnancy dates, scans and notes from this device? This cannot be undone.')) return; OS.update((s) => { delete s.pregnancy; }); PG.tab = 'week'; OS.toast('Pregnancy data removed'); });
  OS.pregnancy = {
    addMeasures(m) { if (!OS.state.pregnancy) { OS.state.pregnancy = { scans: [], moves: {} }; } addScan({ d: dayKey(new Date()), ...m, src: 'ultrasound', at: Date.now() }); },
    dating, gaOn, hadlock, median, pctile, crlToDays, daysToCrl, state: PG,
    status(s) { const P = s.pregnancy && (s.pregnancy.lmp || s.pregnancy.edd || s.pregnancy.dating) ? s.pregnancy : null; if (!P) return null; const ga = gaOn(P); return ga != null ? wd(ga) : null; }
  };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — ACOUSTIC WAVE SESSIONS: track StemWave and other acoustic or shockwave treatments at a provider ═══
   Log    · each session's area, pulses and setting from the provider's screen, and pain and function before and
            about a day after
   Trend  · pain and function by area across sessions (small multiples), change from the first session
   Learn  · how acoustic and shockwave treatment works, where the evidence is and isn't, and what to tell the
            provider first
   Myo isn't affiliated with StemWave or any device maker; the name only identifies the service you had. Myo
   doesn't recommend a treatment, setting or number of sessions. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, fmtDate } = OS;
  const TABS = [['log', 'Sessions'], ['trend', 'Progress'], ['learn', 'How it works']];
  const AREAS = ['Neck', 'Upper back', 'Lower back', 'Shoulder', 'Elbow', 'Wrist or hand', 'Hip or buttock', 'Thigh or hamstring', 'Knee', 'Calf or Achilles', 'Heel or foot', 'Other'];
  const KINDS = [['stemwave', 'StemWave'], ['radial', 'Radial shockwave'], ['focused', 'Focused shockwave'], ['other', 'Other acoustic wave']];
  const WV = { tab: 'log', side: '' };
  const log = (s) => ((s.wave && s.wave.sessions) || []).slice().sort((a, b) => a.d.localeCompare(b.d));

  function byArea(s) {
    const g = {}; log(s).forEach((x) => { (g[x.area] = g[x.area] || []).push(x); });
    return Object.entries(g).map(([area, xs]) => {
      const pain = xs.map((x) => (x.after != null ? +x.after : x.before != null ? +x.before : null)).filter((v) => v != null), fn = xs.map((x) => (x.func != null ? +x.func : null)).filter((v) => v != null);
      const first = xs[0], last = xs[xs.length - 1], p0 = first.before != null ? +first.before : pain[0], p1 = pain[pain.length - 1];
      return { area, xs, n: xs.length, days: Math.round((Date.parse(last.d) - Date.parse(first.d)) / 864e5), p0, p1, pain, fn };
    });
  }

  function logTab(s) {
    const xs = log(s).reverse();
    return `<section class="card"><div class="card-h"><h2>Log a session</h2><span class="muted small">Ask the provider for the numbers on their screen</span></div>
        <form data-submit="wv-add" class="lb-grid">
          <label>Date<input type="date" name="d" required value="${dayKey(new Date())}" max="${dayKey(new Date())}"></label>
          <label>Treatment<select name="kind">${KINDS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
          <label>Area<select name="area" required>${AREAS.map((a) => `<option>${a}</option>`).join('')}</select></label>
          <label>Side<select name="side"><option value="">Not applicable</option><option>Left</option><option>Right</option><option>Both</option></select></label>
          <label>Pulses delivered<input type="number" name="pulses" min="0" max="20000" step="100" inputmode="numeric" placeholder="e.g. 3000"></label>
          <label>Setting (as shown)<input name="setting" maxlength="40" placeholder="Intensity, bar or mJ/mm², frequency"></label>
          <label>Pain before, 0 to 10 <output id="wv-b">5</output><input type="range" name="before" min="0" max="10" value="5" data-change="wv-out" data-o="wv-b"></label>
          <label>Function, 0 to 10 <output id="wv-f">5</output><input type="range" name="func" min="0" max="10" value="5" data-change="wv-out" data-o="wv-f"></label>
          <label>Provider (optional)<input name="prov" maxlength="60" placeholder="Clinic name"></label>
          <label class="lb-wide">Note (optional)<input name="note" maxlength="200" placeholder="How it felt, anything the provider said"></label>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Save session</button></div></form>
        <p class="fine">Function: 10 is everything you want to do with that area, without limits. Add the pain about a day later on the session below; that is when soreness from the treatment itself has usually settled.</p></section>
      <section class="card"><div class="card-h"><h2>Your sessions</h2><span class="muted small">${xs.length}</span></div>
        ${xs.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Acoustic wave sessions</caption><thead><tr><th scope="col">Date</th><th scope="col">Area</th><th scope="col">Treatment</th><th scope="col">Pulses</th><th scope="col">Pain before</th><th scope="col">Pain next day</th><th scope="col">Function</th><th scope="col"><span class="sr">Actions</span></th></tr></thead>
          <tbody>${xs.map((x) => `<tr><th scope="row" class="small">${esc(fmtDate(x.d))}</th><td class="small">${esc(x.area)}${x.side ? ` · ${esc(x.side)}` : ''}</td><td class="small">${esc((KINDS.find(([k]) => k === x.kind) || [, 'Other'])[1])}${x.setting ? ` <span class="muted">${esc(x.setting)}</span>` : ''}</td><td class="num">${x.pulses ?? '—'}</td><td class="num">${x.before ?? '—'}</td>
            <td class="num">${x.after != null ? x.after : `<select class="wv-after" data-change="wv-after" data-at="${x.at}" aria-label="Pain the day after the ${esc(fmtDate(x.d))} session"><option value="">Add</option>${Array.from({ length: 11 }, (_, i) => `<option>${i}</option>`).join('')}</select>`}</td><td class="num">${x.func ?? '—'}</td>
            <td><button class="lb-del" data-act="wv-del" data-at="${x.at}" aria-label="Delete the ${esc(fmtDate(x.d))} session">${icon('x', 12)}</button></td></tr>${x.note || x.prov ? `<tr><td colspan="8" class="small muted">${esc([x.prov, x.note].filter(Boolean).join(' · '))}</td></tr>` : ''}`).join('')}</tbody></table></div>` : '<p class="small muted">No sessions yet.</p>'}</section>`;
  }

  // one small chart per area: pain (lower is better) and function (higher is better) on the same 0–10 scale
  function mini(a, W = 300) {
    const H = 120, L = 24, R = 8, T = 8, B = 18, n = a.xs.length;
    const X = (i) => L + (n > 1 ? i / (n - 1) : 0.5) * (W - L - R), Y = (v) => T + (1 - v / 10) * (H - T - B);
    const ser = (key, cls) => { const pts = a.xs.map((x, i) => [i, key === 'pain' ? (x.after != null ? +x.after : x.before != null ? +x.before : null) : x.func != null ? +x.func : null]).filter((p) => p[1] != null);
      return `${pts.length > 1 ? `<path class="bc-ln ${cls}" d="${pts.map(([i, v], j) => `${j ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ')}"/>` : ''}${pts.map(([i, v]) => `<circle class="bc-mk ${cls}" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4"><title>Session ${i + 1}: ${key === 'pain' ? 'pain' : 'function'} ${v}</title></circle>`).join('')}`; };
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(a.area)}: pain and function over ${n} sessions">${[0, 5, 10].map((v) => `<line class="bc-grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="bc-ax" x="${L - 5}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${n > 1 ? `<text class="bc-ax" x="${L}" y="${H - 4}">Session 1</text><text class="bc-ax" x="${W - R}" y="${H - 4}" text-anchor="end">${n}</text>` : ''}${ser('pain', 'bc-fat')}${ser('func', 'bc-lean')}</svg>`;
  }
  function trendTab(s) {
    const A = byArea(s);
    if (!A.length) return '<section class="card"><p class="small muted">Log sessions to see progress by area.</p></section>';
    return `<section class="card"><div class="card-h"><h2>Progress by area</h2></div>
        <ul class="bc-leg"><li><i class="bc-sw bc-fat"></i>Pain (next day when logged), lower is better</li><li><i class="bc-sw bc-lean"></i>Function, higher is better</li></ul>
        <div class="wv-grid">${A.map((a) => { const d = a.p0 != null && a.p1 != null ? a.p1 - a.p0 : null; return `<figure class="wv-mini"><figcaption><b>${esc(a.area)}</b> <span class="muted small">${a.n} session${a.n > 1 ? 's' : ''}${a.days ? ` over ${Math.max(1, Math.round(a.days / 7))} wk` : ''}</span>
          ${d != null && a.n > 1 ? `<span class="small">Pain ${a.p0} → ${a.p1} ${pill(d <= -2 ? 'good' : d >= 2 ? 'warn' : 'muted', d <= -2 ? 'Easing' : d >= 2 ? 'Worse' : 'Little change')}</span>` : ''}</figcaption>${mini(a)}</figure>`; }).join('')}</div>
        <p class="fine">Change by 2 or more points on a 0–10 scale is usually noticeable. Pain often eases over several weeks after a course rather than right after a session. If pain is worse after three sessions, or gets steadily worse, stop and talk to the provider or your doctor.</p></section>
      <section class="card"><div class="card-h"><h2>Alongside</h2></div><p class="small">Rehab exercises do most of the long-term work for tendons. Pair sessions with a plan in <a href="#pt">Rehab</a>, and log heat, cold and light in <a href="#recovery">Recovery</a>.</p></section>`;
  }
  function learnTab() {
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>How it works</h2></div><ul class="small bc-ref">
          <li>A handpiece sends short pressure pulses (acoustic waves) into the tissue. <b>Radial</b> devices spread the energy from the skin; <b>focused</b> devices concentrate it at a depth. StemWave describes its device as low-intensity acoustic wave treatment.</li>
          <li>In studies the pulses stretch and compress cells, which can trigger signals for blood vessel growth, collagen repair and reduced pain signalling, and raise local blood flow for a while. See <a href="#flow">Blood flow</a>.</li>
          <li>A typical course is a few short sessions a week apart. It can be uncomfortable during the session and sore for a day or two.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What the evidence says</h2></div><ul class="small bc-ref">
          <li>The strongest evidence is for shockwave in a few long-lasting tendon and heel problems: heel pain from the plantar fascia, calcium deposits in the shoulder tendons, tennis elbow, and some hip-side and Achilles tendon pain.</li>
          <li>Evidence for other uses is weaker or mixed. Claims about activating stem cells come mainly from lab and animal research.</li>
          <li>Results depend on the device, energy and number of pulses. Ask the provider which device they use and what evidence supports it for your problem.</li></ul>
          <a class="btn ghost sm" href="#evidence">${icon('evidence', 14)} Search studies</a></section></div>
      <div class="banner" role="note"><b>Tell the provider first if any of these apply:</b> you are or may be pregnant; you have a pacemaker or another implanted device; you take blood thinners or have a bleeding disorder; there is an infection, a tumour, open skin or a recent steroid injection at the area; the area is over the lungs, a major nerve or vessel, or a child's growth plate. Get checked before treatment if the pain followed an injury, or comes with numbness, weakness, fever, or a hot, swollen joint.</div>
      <section class="card"><div class="card-h"><h2>Finding a provider</h2></div><p class="small">StemWave lists clinics that offer its treatment on its website. Myo isn't affiliated with StemWave or any device maker, and doesn't recommend a treatment, setting or number of sessions.</p>
        <a class="btn ghost sm" href="https://stemwave.com/" target="_blank" rel="noopener">stemwave.com</a></section>`;
  }

  OS.register('wave', {
    title: 'Wave therapy', icon: 'wave',
    render(s) {
      const body = WV.tab === 'trend' ? trendTab(s) : WV.tab === 'learn' ? learnTab() : logTab(s);
      return `${OS.ui.head('StemWave · radial and focused shockwave', 'Wave therapy', 'Track acoustic wave sessions at a provider, by area, with pain and function across the course, and learn how it works and where the evidence is.', OS.proof ? `<button class="btn ghost" data-act="pf-open" data-k="wave">${OS.icon('insights', 16)} Is it working for me?</button>` : '')}
        <div class="wv bc"><div class="seg kt-tabs" role="tablist" aria-label="Wave therapy">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${WV.tab === k}" data-act="wv-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    }
  });
  const save = (fn) => OS.update((s) => { s.wave = s.wave || { sessions: [] }; s.wave.sessions = s.wave.sessions || []; fn(s.wave); });
  OS.act('wv-tab', (el) => { WV.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'log'; OS.render(); });
  OS.change('wv-out', (el) => { const o = document.getElementById(el.dataset.o); if (o) o.textContent = el.value; });
  OS.act('wv-add', (f) => {
    const E = f.elements, x = { at: Date.now(), d: E.d.value, kind: E.kind.value, area: E.area.value, before: +E.before.value, func: +E.func.value };
    if (E.side.value) x.side = E.side.value; if (+E.pulses.value > 0) x.pulses = Math.round(+E.pulses.value);
    ['setting', 'prov', 'note'].forEach((k) => { const v = E[k].value.trim(); if (v) x[k] = v; });
    save((W) => { W.sessions.push(x); W.sessions = W.sessions.slice(-500); });
    OS.logEvent('training', `Wave therapy · ${x.area}`, [`pain ${x.before}/10`, `function ${x.func}/10`, x.pulses ? `${x.pulses} pulses` : ''].filter(Boolean).join(' · '), { go: 'wave', src: 'manual' });
    OS.toast('Session saved');
  });
  OS.change('wv-after', (el) => { if (el.value === '') return; save((W) => { const x = W.sessions.find((r) => String(r.at) === el.dataset.at); if (x) x.after = +el.value; }); });
  OS.act('wv-del', (el) => { save((W) => { W.sessions = W.sessions.filter((r) => String(r.at) !== el.dataset.at); }); });
  OS.wave = { byArea, AREAS, KINDS, status(s) { const n = log(s).length; return n ? `${n} session${n > 1 ? 's' : ''}` : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — FOOD SYSTEM: from soil to plate — grow, harvest, store, scan, and watch additives and pesticide residues ═══
   Grow       · a planting calendar from your own frost dates (any hemisphere), plantings with expected harvest dates,
                and the spray log's pre-harvest intervals
   Harvest    · harvests by crop with the calories and grams of food your plot produced; a pantry with storage
                and use-by dates; home-canning safety
   Scan       · barcode (camera or typed) through Open Food Facts with calories, NOVA processing group, Nutri-Score
                and additives; a hand-portion plate builder that works offline; a photo estimate when Myo AI can see images
   Additives  · a reference of common additives with what regulators have done about them, an avoid list, and what
                you actually ate from scanned products over 30 days
   Pesticides · produce with higher and lower residues in USDA testing, a produce log by source, washing advice, and
                the garden spray log (label pre-harvest interval → safe-to-harvest date)
   Only barcodes go to Open Food Facts; photos go only to Myo AI when you ask, and nothing else leaves the device. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, addDays, fmtDate, uid } = OS;
  const TABS = [['grow', 'Grow'], ['harvest', 'Harvest and pantry'], ['scan', 'Scan'], ['add', 'Additives'], ['pest', 'Pesticides']];
  const FD = { tab: 'grow', pick: null, busy: false, err: '', scan: false, grams: 100, plate: [], photo: null, est: null, estBusy: false, check: '' };
  const DAY = 864e5;

  // key, name, indoor start [from, to] weeks vs last spring frost, plant out [from, to], days to harvest from planting, spacing cm, frost-tender, kcal/100 g, note, storage [where, days]
  const CROPS = [
    ['tomato', 'Tomato', [-8, -6], [1, 3], 70, 60, 1, 18, 'Vitamin C, lycopene', ['Counter', 7]],
    ['pepper', 'Bell pepper', [-10, -8], [2, 4], 75, 45, 1, 31, 'Vitamin C', ['Fridge', 10]],
    ['basil', 'Basil', [-6, -4], [1, 3], 30, 25, 1, 23, 'Vitamin K', ['Counter, in water', 5]],
    ['cucumber', 'Cucumber', [-3, -2], [1, 4], 55, 30, 1, 15, 'Water, vitamin K', ['Fridge', 7]],
    ['zucchini', 'Zucchini (courgette)', null, [1, 4], 50, 90, 1, 17, 'Vitamin C, potassium', ['Fridge', 7]],
    ['squash', 'Winter squash', [-3, -2], [2, 4], 100, 120, 1, 45, 'Vitamin A, fibre', ['Cool cellar', 90]],
    ['beans', 'Green beans', null, [1, 6], 55, 10, 1, 31, 'Fibre, vitamin K', ['Fridge', 6]],
    ['corn', 'Sweet corn', null, [1, 4], 80, 25, 1, 86, 'Fibre, B vitamins', ['Fridge', 3]],
    ['sweetpotato', 'Sweet potato', null, [3, 5], 110, 30, 1, 86, 'Vitamin A, fibre', ['Cool pantry', 60]],
    ['potato', 'Potato', null, [-2, 2], 100, 30, 0, 77, 'Potassium, vitamin C', ['Cool, dark cellar', 90]],
    ['lettuce', 'Lettuce', [-6, -4], [-4, 2], 50, 25, 0, 15, 'Vitamin K, folate', ['Fridge', 7]],
    ['spinach', 'Spinach', null, [-6, -2], 40, 15, 0, 23, 'Folate, iron, vitamin K', ['Fridge', 5]],
    ['kale', 'Kale', [-8, -6], [-3, -1], 55, 45, 0, 49, 'Vitamins K, C, A', ['Fridge', 7]],
    ['chard', 'Swiss chard', null, [-2, 2], 55, 25, 0, 19, 'Vitamins K, A', ['Fridge', 5]],
    ['broccoli', 'Broccoli', [-8, -6], [-3, -1], 60, 45, 0, 34, 'Vitamin C, fibre', ['Fridge', 5]],
    ['cabbage', 'Cabbage', [-8, -6], [-3, -1], 70, 45, 0, 25, 'Vitamins C, K', ['Fridge', 30]],
    ['peas', 'Peas', null, [-6, -4], 60, 5, 0, 81, 'Protein, fibre', ['Fridge', 4]],
    ['carrot', 'Carrot', null, [-3, 2], 70, 5, 0, 41, 'Vitamin A', ['Fridge', 30]],
    ['beet', 'Beetroot', null, [-2, 3], 55, 10, 0, 43, 'Folate, nitrate', ['Fridge', 30]],
    ['radish', 'Radish', null, [-4, 4], 25, 5, 0, 16, 'Vitamin C', ['Fridge', 10]],
    ['onion', 'Onion', [-12, -10], [-4, -2], 100, 10, 0, 40, 'Quercetin', ['Cool, dry, airy', 120]],
    ['garlic', 'Garlic (plant in autumn)', null, null, 0, 15, 0, 149, 'Allicin', ['Cool, dry, airy', 150]],
    ['strawberry', 'Strawberry', null, [-4, -2], 365, 30, 0, 32, 'Vitamin C', ['Fridge', 3]],
    ['eggs', 'Eggs (hens)', null, null, 0, 0, 0, 143, 'Protein, choline', ['Fridge', 35]]
  ];
  const crop = (k) => CROPS.find((c) => c[0] === k);
  const EGG_G = 50;

  // common additives: E number, name, what it does, level (info | limit | restrict), what is known or what regulators did
  const ADD = [
    ['e100', 'Curcumin', 'Colour', 'info', 'From turmeric.'], ['e101', 'Riboflavin', 'Colour', 'info', 'Vitamin B2.'],
    ['e102', 'Tartrazine', 'Colour', 'limit', 'One of six colours that need an EU warning about children\'s activity and attention.'],
    ['e104', 'Quinoline yellow', 'Colour', 'limit', 'EU children\'s activity warning colour; not permitted in US foods.'],
    ['e110', 'Sunset yellow', 'Colour', 'limit', 'EU children\'s activity warning colour.'],
    ['e122', 'Carmoisine', 'Colour', 'limit', 'EU children\'s activity warning colour; not permitted in US foods.'],
    ['e124', 'Ponceau 4R', 'Colour', 'limit', 'EU children\'s activity warning colour; not permitted in US foods.'],
    ['e127', 'Erythrosine (Red No. 3)', 'Colour', 'restrict', 'The FDA revoked its use in US foods in 2025, effective 2027.'],
    ['e129', 'Allura red', 'Colour', 'limit', 'EU children\'s activity warning colour (Red No. 40 in the US).'],
    ['e133', 'Brilliant blue', 'Colour', 'info', 'Blue No. 1.'], ['e150d', 'Sulphite ammonia caramel', 'Colour', 'info', 'Common in colas.'],
    ['e160a', 'Carotenes', 'Colour', 'info', 'Includes beta-carotene.'], ['e162', 'Beetroot red', 'Colour', 'info', 'From beetroot.'],
    ['e171', 'Titanium dioxide', 'Colour', 'restrict', 'No longer allowed in EU food since 2022; EFSA could not rule out genotoxicity.'],
    ['e200', 'Sorbic acid', 'Preservative', 'info', ''], ['e202', 'Potassium sorbate', 'Preservative', 'info', ''],
    ['e210', 'Benzoic acid', 'Preservative', 'info', 'Can form benzene with vitamin C in drinks under heat and light.'], ['e211', 'Sodium benzoate', 'Preservative', 'info', 'Can form benzene with vitamin C in drinks under heat and light.'],
    ['e220', 'Sulphur dioxide', 'Preservative', 'limit', 'Must be labelled: can trigger asthma in sensitive people.'], ['e223', 'Sodium metabisulphite', 'Preservative', 'limit', 'Sulphite: must be labelled; asthma trigger in sensitive people.'],
    ['e249', 'Potassium nitrite', 'Preservative', 'limit', 'Cured meats; processed meat is classed by IARC as carcinogenic to humans.'],
    ['e250', 'Sodium nitrite', 'Preservative', 'limit', 'Cured meats; processed meat is classed by IARC as carcinogenic to humans.'],
    ['e251', 'Sodium nitrate', 'Preservative', 'limit', 'Cured meats; converts to nitrite.'], ['e252', 'Potassium nitrate', 'Preservative', 'limit', 'Cured meats; converts to nitrite.'],
    ['e270', 'Lactic acid', 'Acid', 'info', ''], ['e300', 'Ascorbic acid', 'Antioxidant', 'info', 'Vitamin C.'], ['e306', 'Tocopherols', 'Antioxidant', 'info', 'Vitamin E.'],
    ['e319', 'TBHQ', 'Antioxidant', 'limit', 'Permitted in the EU and US within limits; studied for effects on the immune system.'],
    ['e320', 'BHA', 'Antioxidant', 'limit', 'Classed by IARC as possibly carcinogenic (2B).'], ['e321', 'BHT', 'Antioxidant', 'info', 'Under review in some countries.'],
    ['e322', 'Lecithins', 'Emulsifier', 'info', 'Often from soy or sunflower.'], ['e330', 'Citric acid', 'Acid', 'info', ''], ['e331', 'Sodium citrates', 'Acid regulator', 'info', ''],
    ['e338', 'Phosphoric acid', 'Acid', 'info', 'Colas.'], ['e407', 'Carrageenan', 'Thickener', 'info', 'Studied for gut effects; evidence in people is limited.'],
    ['e412', 'Guar gum', 'Thickener', 'info', ''], ['e415', 'Xanthan gum', 'Thickener', 'info', ''], ['e433', 'Polysorbate 80', 'Emulsifier', 'limit', 'Altered gut bacteria and the gut lining in animal and early human studies.'],
    ['e450', 'Diphosphates', 'Raising agent', 'info', ''], ['e466', 'Carboxymethylcellulose', 'Emulsifier', 'limit', 'Altered gut bacteria in a controlled human feeding study.'],
    ['e471', 'Mono- and diglycerides of fatty acids', 'Emulsifier', 'info', 'Linked with cardiovascular risk in one large observational study.'],
    ['e621', 'Monosodium glutamate', 'Flavour enhancer', 'info', 'Safe for most people at normal intakes.'],
    ['e924', 'Potassium bromate', 'Flour treatment', 'restrict', 'Banned in the EU and UK; California bans it from 2027.'],
    ['e950', 'Acesulfame K', 'Sweetener', 'info', ''], ['e951', 'Aspartame', 'Sweetener', 'limit', 'IARC: possibly carcinogenic (2B, 2023); JECFA kept the daily intake limit. Not for people with PKU.'],
    ['e955', 'Sucralose', 'Sweetener', 'info', ''], ['e960', 'Steviol glycosides', 'Sweetener', 'info', 'From stevia.'], ['e967', 'Xylitol', 'Sweetener', 'info', 'Very toxic to dogs.'],
    ['e1422', 'Acetylated distarch adipate', 'Thickener', 'info', 'Modified starch.']
  ];
  const addOf = (k) => ADD.find((a) => a[0] === k);
  const LEVEL = { info: ['muted', 'No concern at normal intake'], limit: ['warn', 'Some concern or a label rule'], restrict: ['bad', 'Banned or being removed somewhere'] };

  // produce with higher and lower residues in USDA Pesticide Data Program testing (order changes each year)
  const HIGHER = ['Strawberries', 'Spinach', 'Kale, collard and mustard greens', 'Grapes', 'Peaches', 'Pears', 'Nectarines', 'Apples', 'Bell and hot peppers', 'Cherries', 'Blueberries', 'Green beans'];
  const LOWER = ['Avocados', 'Sweet corn', 'Pineapple', 'Onions', 'Papaya', 'Frozen sweet peas', 'Asparagus', 'Honeydew melon', 'Kiwi', 'Cabbage', 'Mushrooms', 'Mangoes', 'Sweet potatoes', 'Watermelon', 'Carrots'];
  const SRC = [['conv', 'Conventional'], ['org', 'Organic'], ['home', 'Home-grown'], ['local', 'Local farm']];

  // hand portions for the offline plate builder: [name, grams for one hand unit, unit, kcal, protein, carbs, fat per 100 g]
  const PLATE = [
    ['Chicken, cooked', 100, 'palm', 165, 31, 0, 3.6], ['Beef, lean, cooked', 100, 'palm', 217, 26, 0, 12], ['Salmon, cooked', 100, 'palm', 206, 22, 0, 12], ['White fish, cooked', 100, 'palm', 105, 23, 0, 1],
    ['Eggs', 100, 'two eggs', 143, 13, 1, 10], ['Tofu', 100, 'palm', 144, 17, 3, 9], ['Beans or lentils, cooked', 150, 'cupped hand', 116, 9, 20, 0.4],
    ['Rice, cooked', 150, 'fist', 130, 2.7, 28, 0.3], ['Pasta, cooked', 150, 'fist', 158, 5.8, 31, 0.9], ['Potato, boiled', 150, 'fist', 87, 1.9, 20, 0.1], ['Bread', 40, 'slice', 265, 9, 49, 3.2], ['Oats, cooked', 200, 'fist', 71, 2.5, 12, 1.5],
    ['Vegetables, mixed', 100, 'fist', 35, 2, 7, 0.3], ['Salad leaves', 50, 'two handfuls', 17, 1.4, 3, 0.2], ['Fruit', 120, 'fist', 55, 0.6, 14, 0.2],
    ['Olive oil', 10, 'thumb', 884, 0, 0, 100], ['Butter', 10, 'thumb', 717, 0.9, 0.1, 81], ['Nuts', 15, 'thumb', 607, 20, 21, 54], ['Cheese', 30, 'thumb', 402, 25, 1.3, 33], ['Avocado', 50, 'quarter', 160, 2, 9, 15],
    ['Yogurt, plain', 150, 'cupped hand', 61, 3.5, 4.7, 3.3], ['Milk', 250, 'glass', 50, 3.3, 4.8, 2]
  ];

  /* ── state ── */
  const F = (s) => s.food || {};
  const save = (fn) => OS.update((s) => { s.food = s.food || {}; ['plantings', 'harvests', 'pantry', 'produce', 'sprays'].forEach((k) => { s.food[k] = s.food[k] || []; }); s.food.avoid = s.food.avoid || []; fn(s.food); });
  const doy = (d) => Math.round((new Date(`${d}T12:00:00`) - new Date(`${d.slice(0, 4)}-01-01T12:00:00`)) / DAY);
  function frost(s) { const f = F(s); return { last: f.lastFrost || '04-15', first: f.firstFrost || '10-15', set: !!f.lastFrost }; }
  const dateOf = (md, yr) => new Date(`${yr}-${md}T12:00:00`);
  const fmtW = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  /* ── grow ── */
  function windows(c, fr) {
    const yr = new Date().getFullYear(), lf = dateOf(fr.last, yr), ff0 = dateOf(fr.first, yr), ff = ff0 < lf ? dateOf(fr.first, yr + 1) : ff0, w = (n) => new Date(lf.getTime() + n * 7 * DAY);
    if (c[0] === 'garlic') return { plant: [new Date(ff.getTime() - 42 * DAY), new Date(ff.getTime() - 14 * DAY)], harvest: [w(10), w(14)] };
    if (c[0] === 'eggs') return null;
    const out = { indoor: c[2] ? [w(c[2][0]), w(c[2][1])] : null, plant: [w(c[3][0]), w(c[3][1])] };
    if (c[4] >= 365) out.harvest = [w(52 + 6), w(52 + 10)];
    else { let h1 = new Date(out.plant[1].getTime() + (c[4] + 21) * DAY); if (c[6] && h1 > ff) h1 = ff; out.harvest = [new Date(out.plant[0].getTime() + c[4] * DAY), h1]; }
    return out;
  }
  function calendar(s, W = 720) {
    const fr = frost(s), yr = new Date().getFullYear(), lf = dateOf(fr.last, yr), t0 = new Date(lf.getTime() - 16 * 7 * DAY), span = 365 * DAY;
    const narrow = W < 520, rows = CROPS.filter((c) => c[0] !== 'eggs' && c[4] < 365), L = narrow ? 92 : 128, R = 8, T = 22, rh = 18, H = T + rows.length * rh + 6;
    const X = (d) => L + clamp((d - t0) / span, 0, 1) * (W - L - R), bar = (a, b, cls, y) => (a && b && b > t0 && a < t0.getTime() + span ? `<rect class="fd-${cls}" x="${X(a).toFixed(1)}" y="${y + 3}" width="${Math.max(3, X(b) - X(a)).toFixed(1)}" height="${rh - 7}" rx="3"/>` : '');
    const months = []; for (let i = 0; i < 13; i++) { const d = new Date(t0.getFullYear(), t0.getMonth() + i, 1); if (d >= t0 && d < t0.getTime() + span) months.push(d); }
    const now = new Date();
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planting calendar for the next 12 months">${months.map((d) => `<line class="bc-grid" x1="${X(d).toFixed(1)}" x2="${X(d).toFixed(1)}" y1="${T - 4}" y2="${H - 4}"/><text class="bc-ax" x="${(X(d) + 2).toFixed(1)}" y="12">${d.toLocaleDateString(undefined, { month: narrow ? 'narrow' : 'short' })}</text>`).join('')}
      ${rows.map((c, i) => { const y = T + i * rh, ws = windows(c, fr); return `<text class="bc-ax fd-crop" x="${L - 8}" y="${y + rh - 6}" text-anchor="end">${esc(c[1].replace(/ \(.*\)/, ''))}</text>${bar(ws.indoor && ws.indoor[0], ws.indoor && ws.indoor[1], 'in', y)}${bar(ws.plant[0], ws.plant[1], 'out', y)}${bar(ws.harvest[0], ws.harvest[1], 'har', y)}`; }).join('')}
      ${now > t0 && now < t0.getTime() + span ? `<line class="fd-now" x1="${X(now).toFixed(1)}" x2="${X(now).toFixed(1)}" y1="${T - 4}" y2="${H - 4}"/>` : ''}
      <line class="fd-frost" x1="${X(lf).toFixed(1)}" x2="${X(lf).toFixed(1)}" y1="${T - 4}" y2="${H - 4}"/></svg>`;
  }
  function phiEnd(f, p) { const sp = (f.sprays || []).filter((x) => x.pid === p.id && x.phi > 0).map((x) => new Date(`${x.d}T12:00:00`).getTime() + x.phi * DAY); return sp.length ? Math.max(...sp) : 0; }
  function growTab(s) {
    const fr = frost(s), f = F(s), ps = (f.plantings || []).slice().sort((a, b) => a.d.localeCompare(b.d)), today = Date.now();
    return `<section class="card"><div class="card-h"><h2>Your frost dates</h2>${fr.set ? '' : pill('warn', 'Using example dates')}</div>
        <form class="lb-grid" data-submit="fd-frost"><label>Last spring frost (month-day)<input name="last" type="text" pattern="\\d{2}-\\d{2}" placeholder="04-15" value="${esc(fr.last)}" required></label>
          <label>First autumn frost (month-day)<input name="first" type="text" pattern="\\d{2}-\\d{2}" placeholder="10-15" value="${esc(fr.first)}" required></label>
          <div class="lb-wide"><button class="btn sm">Save frost dates</button></div></form>
        <p class="fine">Look up the average dates for your area from your national weather or agricultural extension service. In the southern hemisphere your last frost falls around September; the calendar follows whatever you enter.</p></section>
      <section class="card"><div class="card-h"><h2>Planting calendar</h2><span class="muted small">Next 12 months</span></div>
        <div class="fd-cal" data-w="720">${calendar(s)}</div>
        <ul class="bc-leg"><li><i class="bc-sw fd-in"></i>Start indoors</li><li><i class="bc-sw fd-out"></i>Sow or plant out</li><li><i class="bc-sw fd-har"></i>Harvest</li><li><i class="bc-sw fd-sw-frost"></i>Last frost</li><li><i class="bc-sw fd-sw-now"></i>Today</li></ul>
        <p class="fine">Typical windows for temperate gardens. Seed packets and local growers know your conditions best. Strawberries fruit the year after planting; garlic goes in during autumn for next summer.</p></section>
      <section class="card"><div class="card-h"><h2>Add a planting</h2></div>
        <form class="lb-grid" data-submit="fd-plant"><label>Crop<select name="crop">${CROPS.filter((c) => c[0] !== 'eggs').map((c) => `<option value="${c[0]}">${esc(c[1])}</option>`).join('')}</select></label>
          <label>Planted on<input type="date" name="d" value="${dayKey(new Date())}" required></label><label>Bed or area<input name="bed" maxlength="40" placeholder="Bed 1"></label><label>Plants or metres of row<input name="n" type="number" min="0" step="1"></label>
          <div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Add planting</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Growing now</h2><span class="muted small">${ps.length}</span></div>
        ${ps.length ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Plantings</caption><thead><tr><th scope="col">Crop</th><th scope="col">Bed</th><th scope="col">Planted</th><th scope="col">Expected harvest</th><th scope="col">Safe to harvest</th><th scope="col"><span class="sr">Actions</span></th></tr></thead><tbody>
          ${ps.map((p) => { const c = crop(p.crop) || [p.crop, p.crop, null, null, 60], due = new Date(`${p.d}T12:00:00`).getTime() + (p.crop === 'garlic' ? 260 : c[4]) * DAY, days = Math.round((due - today) / DAY), phi = phiEnd(f, p);
            return `<tr><th scope="row">${esc(c[1])}</th><td class="small">${esc(p.bed || '—')}</td><td class="small">${esc(fmtDate(p.d))}</td><td class="small">${fmtW(new Date(due))} ${days > 0 ? `<span class="muted">in ${days} d</span>` : pill('good', 'Ready')}</td>
              <td class="small">${phi > today ? pill('warn', `From ${fmtW(new Date(phi))}`) : phi ? pill('good', 'Yes') : '<span class="muted">No sprays logged</span>'}</td>
              <td><button class="link small" data-act="fd-goharvest" data-id="${p.id}">Log harvest</button> <button class="lb-del" data-act="fd-del" data-k="plantings" data-id="${p.id}" aria-label="Remove the ${esc(c[1])} planting">${icon('x', 12)}</button></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="small muted">Nothing planted yet.</p>'}</section>`;
  }

  /* ── harvest and pantry ── */
  function harvestTab(s) {
    const f = F(s), yr = String(new Date().getFullYear()), hs = (f.harvests || []).filter((h) => h.d.startsWith(yr)), by = {};
    hs.forEach((h) => { const c = crop(h.crop), g = h.crop === 'eggs' ? (h.n || 0) * EGG_G : h.g || 0; const b = (by[h.crop] = by[h.crop] || { g: 0, kcal: 0, n: 0, name: c ? c[1] : h.crop }); b.g += g; b.kcal += c ? (g * c[7]) / 100 : 0; b.n += h.n || 0; });
    const rows = Object.values(by).sort((a, b) => b.kcal - a.kcal), tot = rows.reduce((a, r) => a + r.kcal, 0), totG = rows.reduce((a, r) => a + r.g, 0), mx = Math.max(1, ...rows.map((r) => r.kcal));
    const pan = (f.pantry || []).slice().sort((a, b) => (a.useBy || '9').localeCompare(b.useBy || '9')), soon = dayKey(addDays(new Date(), 3)), td = dayKey(new Date());
    const pre = FD.harvestFor || '';
    return `<section class="card"><div class="card-h"><h2>Log a harvest</h2></div>
        <form class="lb-grid" data-submit="fd-harvest"><label>Crop<select name="crop" data-change="fd-hcrop">${CROPS.map((c) => `<option value="${c[0]}" ${(pre ? (crop(((f.plantings || []).find((p) => p.id === pre) || {}).crop) || [])[0] : FD.hcrop) === c[0] ? 'selected' : ''}>${esc(c[1])}</option>`).join('')}</select></label>
          <label>Date<input type="date" name="d" value="${td}" max="${td}" required></label>
          <label>${FD.hcrop === 'eggs' ? 'Eggs collected' : 'Weight (g)'}<input name="q" type="number" min="1" step="1" required></label>
          <label class="ped-use tested fd-chk"><input type="checkbox" name="pantry" checked> Add to the pantry</label>
          <input type="hidden" name="pid" value="${esc(pre)}"><div class="lb-wide"><button class="btn sm">${icon('plus', 14)} Save harvest</button></div></form>
        ${FD.phiWarn ? `<div class="banner warn" role="alert">${esc(FD.phiWarn)}</div>` : ''}</section>
      <section class="card"><div class="card-h"><h2>This year's harvest</h2><span class="muted small">${(totG / 1000).toFixed(1)} kg · ${Math.round(tot).toLocaleString()} kcal</span></div>
        ${rows.length ? `<ul class="fl-bars fd-bars" aria-label="Calories harvested by crop">${rows.map((r) => `<li><span>${esc(r.name)}</span><i class="fl-track"><i style="width:${((r.kcal / mx) * 100).toFixed(1)}%"></i></i><b class="num">${Math.round(r.kcal).toLocaleString()}</b></li>`).join('')}</ul>
          <p class="fine">kcal from standard food tables. ${tot ? `That's about ${Math.max(1, Math.round(tot / 2200))} day${Math.round(tot / 2200) > 1 ? 's' : ''} of food for one adult.` : ''}</p>` : '<p class="small muted">No harvests logged this year.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Pantry</h2><span class="muted small">${pan.length} item${pan.length === 1 ? '' : 's'}</span></div>
        <form class="lb-grid" data-submit="fd-pantry"><label>Item<input name="name" maxlength="50" required placeholder="Tomato sauce, 6 jars"></label><label>Stored<select name="where"><option>Fridge</option><option>Freezer</option><option>Pantry</option><option>Cellar</option><option>Canned</option><option>Dried</option></select></label>
          <label>Use by<input type="date" name="use"></label><div class="lb-wide"><button class="btn ghost sm">${icon('plus', 14)} Add to pantry</button></div></form>
        ${pan.length ? `<ul class="fd-pan">${pan.map((x) => `<li><b>${esc(x.name)}</b> <span class="muted small">${esc(x.where)}</span> ${x.useBy ? (x.useBy < td ? pill('bad', `Past ${fmtW(new Date(`${x.useBy}T12:00:00`))}`) : x.useBy <= soon ? pill('warn', `Use by ${fmtW(new Date(`${x.useBy}T12:00:00`))}`) : `<span class="small muted">use by ${esc(fmtDate(x.useBy))}</span>`) : ''}
          <button class="link small" data-act="fd-del" data-k="pantry" data-id="${x.id}">Used</button></li>`).join('')}</ul>` : ''}
        <p class="fine">Home canning: low-acid foods (vegetables, meat, beans) must be pressure-canned using a tested recipe, such as the USDA Complete Guide to Home Canning, because botulism can grow in sealed jars. Throw away bulging, leaking or spurting jars without tasting.</p></section>`;
  }

  /* ── scan ── */
  async function lookup(code) {
    const c = String(code || '').replace(/\D/g, '');
    if (c.length < 8) { FD.err = 'Enter the 8–14 digit number under the barcode.'; OS.render(); return; }
    FD.busy = true; FD.err = ''; FD.pick = null; OS.render();
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,brands,serving_size,nutriments,nova_group,nutriscore_grade,additives_tags,ingredients_text`);
      const j = await r.json();
      if (!j || j.status !== 1 || !j.product) throw new Error("That barcode isn't in Open Food Facts yet. Use the plate builder or Kitchen's manual entry.");
      const p = j.product, n = p.nutriments || {}, v = (k) => (n[k] == null || n[k] === '' ? null : Number(n[k]));
      FD.pick = { code: c, name: p.product_name || 'Unnamed product', brand: (Array.isArray(p.brands) ? p.brands.join(', ') : p.brands || '').replace(/(^|, )xx:/g, '$1'), serving: p.serving_size || '', kcal: v('energy-kcal_100g'), p: v('proteins_100g'), c: v('carbohydrates_100g'), f: v('fat_100g'), sugar: v('sugars_100g'), salt: v('salt_100g'), fibre: v('fiber_100g'),
        nova: p.nova_group || null, ns: p.nutriscore_grade && /^[a-e]$/.test(p.nutriscore_grade) ? p.nutriscore_grade : null, add: (p.additives_tags || []).map((t) => String(t).replace(/^en:/, '')).filter((t) => /^e\d/.test(t)) };
      FD.grams = 100;
    } catch (e) { FD.err = e.message && !/fetch|JSON/i.test(e.message) ? e.message : "Couldn't reach Open Food Facts. Check your connection."; }
    FD.busy = false; OS.render();
  }
  const NOVA = { 1: ['good', 'NOVA 1: unprocessed or minimally processed'], 2: ['muted', 'NOVA 2: culinary ingredient'], 3: ['muted', 'NOVA 3: processed'], 4: ['warn', 'NOVA 4: ultra-processed'] };
  function addChips(list, avoid) { return list.length ? `<ul class="fd-adds">${list.map((k) => { const a = addOf(k), lv = a ? LEVEL[a[3]][0] : 'muted', av = avoid.includes(k); return `<li class="fd-add st-${av ? 'bad' : lv}"><b>${esc(k.toUpperCase())}</b> ${esc(a ? a[1] : 'Additive')}${av ? ' · on your avoid list' : ''}</li>`; }).join('')}</ul>` : '<p class="small muted">No additives listed.</p>'; }
  function scanTab(s) {
    const P = FD.pick, avoid = F(s).avoid || [], g = FD.grams, m = (v) => (v == null ? '—' : Math.round((v * g) / 10) / 10);
    const pl = FD.plate, tot = pl.reduce((a, x) => { const r = PLATE[x.i], gg = r[1] * x.n; a.g += gg; a.kcal += (r[3] * gg) / 100; a.p += (r[4] * gg) / 100; a.c += (r[5] * gg) / 100; a.f += (r[6] * gg) / 100; return a; }, { g: 0, kcal: 0, p: 0, c: 0, f: 0 });
    const ai = OS.caps && OS.caps.sample;
    return `<section class="card"><div class="card-h"><h2>Scan a barcode</h2></div>
        <form data-submit="fd-code" class="row kt-search"><label class="sr" for="fd-code">Barcode</label><input id="fd-code" name="code" inputmode="numeric" placeholder="Barcode number" autocomplete="off">
          ${'BarcodeDetector' in window ? `<button type="button" class="btn ghost" data-act="fd-cam">${FD.scan ? 'Stop camera' : 'Use camera'}</button>` : ''}<button class="btn">Look up</button></form>
        ${FD.scan ? '<video id="fd-video" class="fd-video" muted playsinline aria-label="Camera view for barcode scanning"></video>' : ''}
        ${FD.busy ? '<p class="small muted">Looking it up…</p>' : ''}${FD.err ? `<p class="small" role="alert">${esc(FD.err)}</p>` : ''}
        ${P ? `<div class="fd-prod"><h3>${esc(P.name)}${P.brand ? ` <span class="muted small">${esc(P.brand)}</span>` : ''}</h3>
          <p>${P.nova ? pill(NOVA[P.nova][0], NOVA[P.nova][1]) : ''} ${P.ns ? pill(P.ns <= 'b' ? 'good' : P.ns === 'c' ? 'muted' : 'warn', `Nutri-Score ${P.ns.toUpperCase()}`) : ''}</p>
          <label class="fd-grams">Amount <input type="number" min="1" max="2000" value="${g}" data-change="fd-grams"> g ${P.serving ? `<span class="muted small">serving: ${esc(P.serving)}</span>` : ''}</label>
          <div class="st-read">${[['Calories', P.kcal == null ? '—' : Math.round((P.kcal * g) / 100), 'kcal'], ['Protein', m(P.p), 'g'], ['Carbs', m(P.c), 'g'], ['Fat', m(P.f), 'g'], ['Sugars', m(P.sugar), 'g'], ['Salt', m(P.salt), 'g']].map(([l, v, u]) => `<div><span>${l}</span><b class="num">${v}</b><em>${u}</em></div>`).join('')}</div>
          <h4>Additives</h4>${addChips(P.add, avoid)}
          <div class="st-go"><button class="btn sm" data-act="fd-log-pick">${icon('plus', 14)} Log to today</button><button class="btn ghost sm" data-act="fd-x">Clear</button></div></div>` : ''}
        <p class="fine">Food data from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, an open, crowd-sourced database; check the label for anything that matters. Only the barcode is sent.</p></section>
      <section class="card"><div class="card-h"><h2>Photo estimate</h2>${ai ? '' : pill('muted', 'Needs Myo AI with images')}</div>
        ${ai ? `<label class="btn ghost bc-file">${icon('upload', 16)} Take or choose a photo of the meal<input class="sr" type="file" accept="image/*" capture="environment" data-change="fd-photo"></label>
          ${FD.estBusy ? '<p class="small muted">Myo is looking at the photo…</p>' : ''}
          ${FD.est ? `<div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Estimated foods</caption><thead><tr><th scope="col">Food</th><th scope="col">Grams</th><th scope="col">kcal</th></tr></thead><tbody>${FD.est.items.map((x) => `<tr><th scope="row">${esc(x.name)}</th><td class="num">${Math.round(x.grams)}</td><td class="num">${Math.round(x.kcal)}</td></tr>`).join('')}</tbody></table></div>
            <p class="small">Total about <b>${Math.round(FD.est.items.reduce((a, x) => a + x.kcal, 0))} kcal</b>. ${esc(FD.est.note || '')}</p><div class="st-go"><button class="btn sm" data-act="fd-log-est">${icon('plus', 14)} Log to today</button><button class="btn ghost sm" data-act="fd-est-x">Discard</button></div>` : ''}
          <p class="fine">The photo is sent to Myo AI only when you choose one, and isn't kept. Photo estimates are often 20–30% off; weigh food when it matters.</p>`
        : '<p class="small">Photo calorie estimates run when Myo AI can see images. Until then, the plate builder below gives a solid estimate with no photo and no network.</p>'}</section>
      <section class="card"><div class="card-h"><h2>Plate builder</h2><span class="muted small">Hand portions, works offline</span></div>
        <div class="fd-plate">${PLATE.map((r, i) => { const x = pl.find((q) => q.i === i); return `<button class="chip-btn ${x ? 'on' : ''}" data-act="fd-plate" data-i="${i}" title="1 ${esc(r[2])} ≈ ${r[1]} g">${esc(r[0])}${x ? ` × ${x.n}` : ''}</button>`; }).join('')}</div>
        ${pl.length ? `<p class="small">${pl.map((x) => `${esc(PLATE[x.i][0])}: ${x.n} ${esc(PLATE[x.i][2])}${x.n > 1 && !/s$/.test(PLATE[x.i][2]) ? 's' : ''}`).join(' · ')}</p>
          <div class="st-read">${[['Calories', Math.round(tot.kcal), 'kcal'], ['Protein', Math.round(tot.p), 'g'], ['Carbs', Math.round(tot.c), 'g'], ['Fat', Math.round(tot.f), 'g']].map(([l, v, u]) => `<div><span>${l}</span><b class="num">${v}</b><em>${u}</em></div>`).join('')}</div>
          <div class="st-go"><button class="btn sm" data-act="fd-log-plate">${icon('plus', 14)} Log to today</button><button class="btn ghost sm" data-act="fd-plate-x">Clear</button></div>` : ''}
        <p class="fine">Tap a food once for each portion. A palm of protein is about 100 g cooked, a fist of carbs about 150 g, a thumb of fat about 10 g. Hand portions are usually within 10–20% of weighed food.</p></section>`;
  }

  /* ── additives ── */
  function addTab(s) {
    const f = F(s), avoid = f.avoid || [], since = dayKey(addDays(new Date(), -29)), meals = Object.entries((s.nutrition && s.nutrition.meals) || {}).filter(([d]) => d >= since).flatMap(([, ms]) => ms || []);
    const scanned = meals.filter((m) => Array.isArray(m.add)), cnt = {}; scanned.forEach((m) => m.add.forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; }));
    const novaKnown = meals.filter((m) => m.nova), upf = novaKnown.filter((m) => m.nova === 4).length, top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 10), mx = Math.max(1, ...top.map((t) => t[1]));
    const hits = FD.check ? checkText(FD.check) : null;
    return `<section class="card"><div class="card-h"><h2>Your last 30 days</h2><span class="muted small">From scanned foods</span></div>
        <div class="lb-tiles"><div><span>Scanned foods logged</span><b>${scanned.length}</b><em>of ${meals.length} logged items</em></div><div><span>Ultra-processed</span><b>${novaKnown.length ? Math.round((upf / novaKnown.length) * 100) : '—'}</b><em>${novaKnown.length ? `% of ${novaKnown.length} with a NOVA group` : 'Scan foods to see this'}</em></div><div><span>Different additives</span><b>${Object.keys(cnt).length}</b><em>${avoid.length ? `${Object.keys(cnt).filter((k) => avoid.includes(k)).length} on your avoid list` : 'Set an avoid list below'}</em></div></div>
        ${top.length ? `<ul class="fl-bars fd-bars" aria-label="Most frequent additives">${top.map(([k, n]) => { const a = addOf(k); return `<li><span>${esc(k.toUpperCase())} ${esc(a ? a[1] : '')}</span><i class="fl-track"><i style="width:${((n / mx) * 100).toFixed(1)}%"></i></i><b class="num">${n}</b></li>`; }).join('')}</ul>` : '<p class="small muted">Log foods from the Scan tab to track additives.</p>'}
        <p class="fine">Most approved additives are safe at normal intakes. The stronger, more consistent link is with ultra-processed food overall: diets high in it are associated with weight gain and poorer heart and metabolic health.</p></section>
      <section class="card"><div class="card-h"><h2>Check an ingredient list</h2></div>
        <form data-submit="fd-check"><label class="sr" for="fd-ing">Ingredients</label><textarea id="fd-ing" name="t" rows="3" maxlength="3000" placeholder="Paste or type the ingredients from a label">${esc(FD.check)}</textarea><div class="st-go"><button class="btn sm">Check</button></div></form>
        ${hits ? addChips(hits, avoid) : ''}</section>
      <section class="card"><div class="card-h"><h2>Additive reference</h2><span class="muted small">Tick to add to your avoid list</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Common food additives</caption><thead><tr><th scope="col">Avoid</th><th scope="col">Code</th><th scope="col">Name</th><th scope="col">Use</th><th scope="col">Status</th><th scope="col">Notes</th></tr></thead><tbody>
          ${ADD.map((a) => `<tr><td><input type="checkbox" data-change="fd-avoid" data-k="${a[0]}" ${avoid.includes(a[0]) ? 'checked' : ''} aria-label="Avoid ${esc(a[1])}"></td><th scope="row" class="num">${esc(a[0].toUpperCase())}</th><td class="small">${esc(a[1])}</td><td class="small">${esc(a[2])}</td><td>${pill(LEVEL[a[3]][0], LEVEL[a[3]][1])}</td><td class="small">${esc(a[4])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Status summarises what EU, UK, US and international agencies (EFSA, FSA, FDA, JECFA, IARC) have said; rules differ by country and change. Allergies and intolerances are personal: check every label.</p></section>`;
  }
  function checkText(t) {
    const s = t.toLowerCase(), out = new Set();
    (s.match(/\be\s?-?\d{3,4}[a-z]?\b/g) || []).forEach((m) => out.add(m.replace(/[\s-]/g, '')));
    ADD.forEach((a) => { const n = a[1].toLowerCase().replace(/\s*\(.*\)/, ''); if (n.length > 4 && s.includes(n)) out.add(a[0]); });
    return [...out];
  }

  /* ── pesticides ── */
  function pestTab(s) {
    const f = F(s), since = dayKey(addDays(new Date(), -29)), log = (f.produce || []).filter((x) => x.d >= since), hi = log.filter((x) => HIGHER.includes(x.item)), hiConv = hi.filter((x) => x.src === 'conv').length;
    const ps = f.plantings || [], sprays = (f.sprays || []).slice().reverse(), today = Date.now();
    return `<div class="grid g-2"><section class="card"><div class="card-h"><h2>Higher residues</h2><span class="muted small">In USDA testing</span></div><ul class="fd-list">${HIGHER.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="fine">If you buy some organic, these are where it makes the most difference, or grow them yourself.</p></section>
        <section class="card"><div class="card-h"><h2>Lower residues</h2></div><ul class="fd-list">${LOWER.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
      <p class="fine">Based on the USDA Pesticide Data Program as summarised in the Environmental Working Group's annual shopper's guide; the order changes each year. Residues found are mostly below legal limits, and the benefits of eating more fruit and vegetables, organic or not, outweigh the risks.</p>
      <section class="card"><div class="card-h"><h2>Log produce</h2></div>
        <form class="lb-grid" data-submit="fd-produce"><label>Item<select name="item">${[...HIGHER, ...LOWER, 'Other'].map((x) => `<option>${esc(x)}</option>`).join('')}</select></label>
          <label>Source<select name="src">${SRC.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label>Date<input type="date" name="d" value="${dayKey(new Date())}"></label>
          <label class="ped-use tested fd-chk"><input type="checkbox" name="washed" checked> Washed or peeled</label><div class="lb-wide"><button class="btn ghost sm">${icon('plus', 14)} Add</button></div></form>
        <div class="lb-tiles"><div><span>Higher-residue items, 30 days</span><b>${hi.length}</b><em>${hi.length ? `${hiConv} conventional` : 'none logged'}</em></div><div><span>Washed or peeled</span><b>${log.length ? Math.round((log.filter((x) => x.washed).length / log.length) * 100) : '—'}</b><em>${log.length ? '% of logged produce' : ''}</em></div></div></section>
      <section class="card"><div class="card-h"><h2>Washing produce</h2></div><ul class="small bc-ref">
          <li>Rinse under running water and rub or scrub firm produce, even if you will peel it, so the knife doesn't carry residue inside.</li>
          <li>Skip soap and bleach. In a lab study on apples, a 12–15 minute soak in a weak baking soda solution removed more surface residue than tap water alone.</li>
          <li>Peeling and removing outer leaves lowers residues further, but also removes fibre and nutrients.</li></ul></section>
      <section class="card"><div class="card-h"><h2>Garden spray log</h2><span class="muted small">Including organic sprays</span></div>
        <form class="lb-grid" data-submit="fd-spray"><label>Planting<select name="pid">${ps.length ? ps.map((p) => `<option value="${p.id}">${esc((crop(p.crop) || [0, p.crop])[1])}${p.bed ? ` · ${esc(p.bed)}` : ''}</option>`).join('') : '<option value="">Add a planting in Grow first</option>'}</select></label>
          <label>Product<input name="prod" maxlength="50" required placeholder="Product name"></label><label>Active ingredient<input name="act" maxlength="50" placeholder="From the label"></label>
          <label>Date<input type="date" name="d" value="${dayKey(new Date())}" required></label><label>Pre-harvest interval (days)<input name="phi" type="number" min="0" max="365" required></label><label>Re-entry interval (hours)<input name="rei" type="number" min="0" max="240"></label>
          <div class="lb-wide"><button class="btn ghost sm" ${ps.length ? '' : 'disabled'}>${icon('plus', 14)} Log spray</button></div></form>
        ${sprays.length ? `<ul class="fd-pan">${sprays.slice(0, 12).map((x) => { const p = ps.find((q) => q.id === x.pid), end = new Date(`${x.d}T12:00:00`).getTime() + x.phi * DAY; return `<li><b>${esc(x.prod)}</b>${x.act ? ` <span class="muted small">${esc(x.act)}</span>` : ''} on ${esc(p ? (crop(p.crop) || [0, p.crop])[1] : 'a removed planting')} · ${esc(fmtDate(x.d))} ${end > today ? pill('warn', `Harvest from ${fmtW(new Date(end))}`) : pill('good', 'Interval passed')} <button class="lb-del" data-act="fd-del" data-k="sprays" data-id="${x.id}" aria-label="Delete this spray">${icon('x', 12)}</button></li>`; }).join('')}</ul>` : ''}
        <p class="fine">Use every product exactly as its label says: the label sets the dose, the protective gear, the re-entry interval and the days to wait before harvest. Keep children and pets away until sprays dry or the re-entry interval passes. Myo doesn't recommend products or doses.</p></section>`;
  }

  OS.register('food', {
    title: 'Food system', icon: 'farm',
    render(s) {
      const body = { grow: growTab, harvest: harvestTab, scan: scanTab, add: addTab, pest: pestTab }[FD.tab](s);
      return `${OS.ui.head('Soil to plate · on-device', 'Food system', 'Grow and harvest your own food, keep a pantry, scan what you buy for calories and additives, and keep pesticide residues low.', `<a class="btn ghost" href="#kitchen">${icon('kitchen', 16)} Kitchen</a>`)}
        <div class="fd bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Food system">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${FD.tab === k}" data-act="fd-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount(root) {
      const cal = root.querySelector('.fd-cal'); if (cal) { const w = Math.round(cal.clientWidth); if (w && Math.abs(w - 720) > 8) cal.innerHTML = calendar(OS.state, clamp(w, 300, 1100)); }
      let stream = null, t = null;
      if (FD.scan) {
        const v = root.querySelector('#fd-video');
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((st) => {
          stream = st; v.srcObject = st; v.play();
          const det = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
          t = setInterval(async () => { try { const r = await det.detect(v); if (r.length) { FD.scan = false; clearInterval(t); lookup(r[0].rawValue); } } catch { /* keep trying */ } }, 350);
        }).catch(() => { FD.scan = false; FD.err = "The camera couldn't start here. Type the barcode number instead."; OS.render(); });
      }
      return () => { if (t) clearInterval(t); if (stream) stream.getTracks().forEach((x) => x.stop()); };
    }
  });

  const logMeal = (m) => OS.update((s) => { const k = dayKey(new Date()); s.nutrition = s.nutrition || { meals: {} }; s.nutrition.meals = s.nutrition.meals || {}; (s.nutrition.meals[k] = s.nutrition.meals[k] || []).push({ id: uid(), ...m }); });
  const r1 = (v) => Math.round(v * 10) / 10;
  OS.act('fd-tab', (el) => { FD.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'grow'; FD.scan = false; FD.phiWarn = ''; OS.render(); });
  OS.act('fd-frost', (f) => { const ok = (v) => /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v); const a = f.elements.last.value.trim(), b = f.elements.first.value.trim(); if (!ok(a) || !ok(b)) { OS.toast('Use month-day, like 04-15'); return; } save((F2) => { F2.lastFrost = a; F2.firstFrost = b; }); OS.toast('Frost dates saved'); });
  OS.act('fd-plant', (f) => { const E = f.elements, p = { id: uid(), crop: E.crop.value, d: E.d.value, bed: E.bed.value.trim(), n: +E.n.value || null }; save((F2) => { F2.plantings.push(p); }); OS.logEvent('food', `Planted ${(crop(p.crop) || [0, p.crop])[1]}`, p.bed || '', { go: 'food', src: 'manual' }); });
  OS.act('fd-del', (el) => { const k = el.dataset.k; save((F2) => { F2[k] = F2[k].filter((x) => x.id !== el.dataset.id); }); });
  OS.act('fd-goharvest', (el) => { FD.tab = 'harvest'; FD.harvestFor = el.dataset.id; const p = (F(OS.state).plantings || []).find((x) => x.id === el.dataset.id); FD.hcrop = p ? p.crop : ''; OS.render(); });
  OS.change('fd-hcrop', (el) => { FD.hcrop = el.value; FD.harvestFor = ''; OS.render(); });
  OS.act('fd-harvest', (f) => {
    const E = f.elements, c = E.crop.value, q = +E.q.value, d = E.d.value, pid = E.pid.value; if (!(q > 0)) return;
    const st = F(OS.state), p = (st.plantings || []).find((x) => x.id === pid) || (st.plantings || []).filter((x) => x.crop === c).pop(), phi = p ? phiEnd(st, p) : 0;
    FD.phiWarn = phi && new Date(`${d}T12:00:00`).getTime() < phi ? `This harvest is inside a spray's pre-harvest interval, which ends ${fmtW(new Date(phi))}. Check the product label before eating it.` : '';
    const h = { id: uid(), crop: c, d, pid: p ? p.id : null, ...(c === 'eggs' ? { n: Math.round(q) } : { g: Math.round(q) }) }, C = crop(c), store = C ? C[9] : ['Fridge', 7];
    save((F2) => { F2.harvests.push(h); if (E.pantry.checked) F2.pantry.push({ id: uid(), name: `${C ? C[1].replace(/ \(.*\)/, '') : c}, ${c === 'eggs' ? `${h.n} eggs` : `${h.g} g`}`, where: store[0], useBy: dayKey(addDays(new Date(`${d}T12:00:00`), store[1])), added: d }); });
    FD.harvestFor = ''; OS.logEvent('food', `Harvest · ${C ? C[1] : c}`, c === 'eggs' ? `${h.n} eggs` : `${h.g} g`, { go: 'food', src: 'manual' });
    if (!FD.phiWarn) OS.toast('Harvest saved');
  });
  OS.act('fd-pantry', (f) => { const E = f.elements; save((F2) => { F2.pantry.push({ id: uid(), name: E.name.value.trim(), where: E.where.value, useBy: E.use.value || null, added: dayKey(new Date()) }); }); });
  OS.act('fd-code', (f) => lookup(f.elements.code.value));
  OS.act('fd-cam', () => { FD.scan = !FD.scan; FD.err = ''; OS.render(); });
  OS.act('fd-x', () => { FD.pick = null; OS.render(); });
  OS.change('fd-grams', (el) => { FD.grams = clamp(+el.value || 100, 1, 2000); OS.render(); });
  OS.act('fd-log-pick', () => {
    const P = FD.pick, g = FD.grams, m = (v) => r1(((v || 0) * g) / 100);
    logMeal({ name: `${P.name}${P.brand ? ` (${P.brand})` : ''}, ${g} g`.slice(0, 80), kcal: Math.round(((P.kcal || 0) * g) / 100), p: m(P.p), c: m(P.c), f: m(P.f), src: 'off', add: P.add, nova: P.nova || null, code: P.code });
    const bad = P.add.filter((k) => (F(OS.state).avoid || []).includes(k)); FD.pick = null; OS.toast(bad.length ? `Logged. Contains ${bad.map((k) => k.toUpperCase()).join(', ')} from your avoid list` : 'Logged to today');
  });
  OS.act('fd-plate', (el) => { const i = +el.dataset.i, x = FD.plate.find((q) => q.i === i); if (x) x.n = x.n >= 4 ? 0 : x.n + 1; else FD.plate.push({ i, n: 1 }); FD.plate = FD.plate.filter((q) => q.n > 0); OS.render(); });
  OS.act('fd-plate-x', () => { FD.plate = []; OS.render(); });
  OS.act('fd-log-plate', () => {
    const t = FD.plate.reduce((a, x) => { const r = PLATE[x.i], g = r[1] * x.n; a.kcal += (r[3] * g) / 100; a.p += (r[4] * g) / 100; a.c += (r[5] * g) / 100; a.f += (r[6] * g) / 100; return a; }, { kcal: 0, p: 0, c: 0, f: 0 });
    logMeal({ name: `Plate: ${FD.plate.map((x) => PLATE[x.i][0].split(',')[0]).join(', ')}`.slice(0, 80), kcal: Math.round(t.kcal), p: r1(t.p), c: r1(t.c), f: r1(t.f), src: 'estimate' }); FD.plate = []; OS.toast('Logged to today');
  });
  OS.change('fd-photo', async (el) => {
    const file = el.files && el.files[0]; el.value = ''; const S = OS.caps && OS.caps.sample; if (!file || !S) return;
    FD.estBusy = true; FD.est = null; OS.render();
    try {
      if (S.limits && !(await S.limits()).images) throw new Error('Myo AI here cannot look at images yet.');
      const prompt = 'Estimate the foods on this plate for a calorie log. Reply with JSON only: {"items":[{"name":string,"grams":number,"kcal":number,"p":number,"c":number,"f":number}],"note":string}. Use cooked weights. In "note" say in one sentence what is uncertain. If it is not food, return {"items":[],"note":"No food found."}.';
      const r = S.json ? await S.json(prompt, { images: [file], modelTier: 'default' }) : JSON.parse((await S(prompt, { images: [file] })).text);
      const items = (r && Array.isArray(r.items) ? r.items : []).filter((x) => x && x.name).slice(0, 12).map((x) => ({ name: String(x.name).slice(0, 40), grams: clamp(+x.grams || 0, 0, 2000), kcal: clamp(+x.kcal || 0, 0, 3000), p: clamp(+x.p || 0, 0, 300), c: clamp(+x.c || 0, 0, 500), f: clamp(+x.f || 0, 0, 300) }));
      FD.est = { items, note: String((r && r.note) || '').slice(0, 200) };
      if (!items.length) { FD.err = FD.est.note || 'No food found in that photo.'; FD.est = null; }
    } catch (e) { FD.err = e && e.code === 'not_granted' ? 'Myo AI is turned off for this page.' : (e && e.message) || 'The photo estimate failed.'; }
    FD.estBusy = false; OS.render();
  });
  OS.act('fd-log-est', () => { const it = FD.est.items, sum = (k) => it.reduce((a, x) => a + x[k], 0); logMeal({ name: `Photo: ${it.map((x) => x.name).join(', ')}`.slice(0, 80), kcal: Math.round(sum('kcal')), p: r1(sum('p')), c: r1(sum('c')), f: r1(sum('f')), src: 'estimate' }); FD.est = null; OS.toast('Logged to today'); });
  OS.act('fd-est-x', () => { FD.est = null; OS.render(); });
  OS.change('fd-avoid', (el) => { const k = el.dataset.k, on = el.checked; save((F2) => { F2.avoid = on ? [...new Set([...F2.avoid, k])] : F2.avoid.filter((x) => x !== k); }); });
  OS.act('fd-check', (f) => { FD.check = f.elements.t.value.slice(0, 3000); OS.render(); });
  OS.act('fd-produce', (f) => { const E = f.elements; save((F2) => { F2.produce.push({ id: uid(), item: E.item.value, src: E.src.value, d: E.d.value || dayKey(new Date()), washed: E.washed.checked }); F2.produce = F2.produce.slice(-1000); }); OS.toast('Added'); });
  OS.act('fd-spray', (f) => {
    const E = f.elements; if (!E.pid.value) return;
    const x = { id: uid(), pid: E.pid.value, prod: E.prod.value.trim(), act: E.act.value.trim(), d: E.d.value, phi: clamp(+E.phi.value || 0, 0, 365), rei: E.rei.value ? clamp(+E.rei.value, 0, 240) : null };
    save((F2) => { F2.sprays.push(x); }); OS.logEvent('food', `Garden spray · ${x.prod}`, `pre-harvest interval ${x.phi} days`, { go: 'food', src: 'manual' });
  });
  // read-only for the engines (Insights, Myo AI): the avoid list with names, and per day the scanned foods logged that
  // contain an additive on it. Only days with at least one scanned food count: unscanned foods have no additive list.
  const avoidList = (s) => (F(s).avoid || []).map((k) => { const a = addOf(k); return { code: k.toUpperCase(), name: a ? a[1] : '' }; });
  function avoidHits(s) {
    const av = F(s).avoid || [], out = {}; if (!av.length) return out;
    Object.entries((s.nutrition && s.nutrition.meals) || {}).forEach(([d, ms]) => { const sc = (ms || []).filter((m) => m && Array.isArray(m.add)); if (sc.length) out[d] = sc.filter((m) => m.add.some((k) => av.includes(k))).length; });
    return out;
  }
  OS.food = { CROPS, ADD, HIGHER, LOWER, PLATE, windows, checkText, lookup, state: FD, avoidList, avoidHits,
    status(s) { const f = F(s), ready = (f.plantings || []).filter((p) => { const c = crop(p.crop); return c && Date.now() >= new Date(`${p.d}T12:00:00`).getTime() + (p.crop === 'garlic' ? 260 : c[4]) * DAY; }).length, soon = dayKey(addDays(new Date(), 3)), exp = (f.pantry || []).filter((x) => x.useBy && x.useBy <= soon).length;
      if (exp) return [`${exp} pantry item${exp > 1 ? 's' : ''} to use soon`, 'warn']; if (ready) return [`${ready} planting${ready > 1 ? 's' : ''} ready to harvest`, 'good']; return (f.plantings || []).length ? [`${f.plantings.length} planting${f.plantings.length > 1 ? 's' : ''} growing`, 'muted'] : null; } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — EMERGENCY: call first, then the right steps, big and simple, working offline ═══
   Now       · one-tap call to the local emergency number, 16 first-aid protocols (cardiac arrest, heart attack,
               stroke, seizure, choking, severe allergy, bleeding, low blood sugar, overdose, asthma, heat stroke,
               hypothermia, burns, fainting, head injury, mental-health crisis), your location to read out or text
   CPR coach · 110 compressions a minute with a click, hands-only or 30:2, two-minute swap prompts, screen kept on
   Seizure   · timer with the five-minute call point; saved seizures go to the Log book
   Medical ID· allergies, conditions, medicines, implants, blood type and contacts, on screen for responders or as a
               printed wallet card; it never leaves this device
   Prepare   · first-aid kit checklist and training
   First-aid steps follow public guidance from resuscitation councils, the Red Cross and national health services.
   They don't replace training or the emergency dispatcher, whose instructions come first. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp, dayKey, fmtDate } = OS;
  const TABS = [['now', 'Now'], ['cpr', 'CPR coach'], ['seizure', 'Seizure timer'], ['id', 'Medical ID'], ['prep', 'Prepare']];
  const EM = { tab: 'now', proto: null, loc: null, locErr: '', locBusy: false, cpr: null, sz: null, szDone: null, mode: 'hands' };
  const REGION = { US: '911', CA: '911', MX: '911', GB: '999', IE: '112', AU: '000', NZ: '111', IN: '112', JP: '119', KR: '119', CN: '120', ZA: '112', BR: '192', AE: '999', SA: '997', PH: '911', SG: '995', HK: '999', IL: '101', TR: '112' };
  const guessNumber = () => { const m = (navigator.language || '').match(/-([A-Z]{2})$/i); return (m && REGION[m[1].toUpperCase()]) || '112'; };
  const E = (s) => s.emergency || {};
  const num = (s) => E(s).number || guessNumber();

  // key, title, short, signs, steps, don'ts, call when (every protocol starts with calling unless it says otherwise)
  const P = [
    ['arrest', 'Not breathing normally', 'Unresponsive, no normal breathing: cardiac arrest', ['Doesn\'t respond when you shout and tap the shoulders', 'Not breathing, or only gasping'],
      ['Call the emergency number and put the phone on speaker.', 'Send someone for an AED (defibrillator). Don\'t leave to look for one yourself.', 'Push hard and fast in the centre of the chest: 5–6 cm deep, 100–120 a minute. Use the CPR coach.', 'When the AED arrives, switch it on and do what it says. Keep pushing until it tells you to stop.', 'Keep going until help takes over, the person breathes normally, or you are too exhausted to continue.'],
      ['Don\'t stop to check for a pulse.', 'Don\'t worry about hurting them: CPR can only help.'], 'Always, straight away.'],
    ['heart', 'Heart attack', 'Chest pain or pressure', ['Pain, pressure or tightness in the chest that lasts or comes back', 'Pain spreading to an arm, the jaw, neck, back or stomach', 'Breathlessness, sweating, nausea, light-headedness', 'Women, older people and people with diabetes often have milder or unusual symptoms'],
      ['Call the emergency number now, even if you are not sure.', 'Sit them down and keep them calm and still. Loosen tight clothing.', 'The dispatcher may tell you to give aspirin: follow their advice, unless the person is allergic.', 'If they become unresponsive and stop breathing normally, start CPR.'],
      ['Don\'t let them drive themselves to hospital.', 'Don\'t wait to see if it passes.'], 'Always, straight away.'],
    ['stroke', 'Stroke', 'BE FAST: face, arm, speech', ['Balance: sudden loss of balance', 'Eyes: sudden loss of vision', 'Face: one side droops', 'Arms: one arm drifts down or is weak', 'Speech: slurred or confused', 'Time: call now'],
      ['Call the emergency number now and say you think it is a stroke.', 'Note the time the symptoms started, or when they were last seen well. Treatment depends on it.', 'Keep them comfortable. If they are unresponsive but breathing, put them in the recovery position.'],
      ['Don\'t give food, drink or medicine.', 'Don\'t let them sleep it off.'], 'Always, straight away.'],
    ['seizure', 'Seizure', 'Shaking, stiffening or unresponsive', ['Stiffening and jerking of the body', 'Falling, staring, unresponsive', 'Breathing may be noisy; lips may look blue briefly'],
      ['Start the seizure timer.', 'Move hard or sharp things away. Cushion the head.', 'Loosen anything tight around the neck.', 'When the jerking stops, roll them onto their side (recovery position).', 'Stay until they are fully awake and talking. Speak calmly.'],
      ['Don\'t hold them down or stop the movements.', 'Don\'t put anything in their mouth.', 'Don\'t give food or drink until fully awake.'], 'If it lasts more than 5 minutes, another follows, it is their first, they are injured, pregnant or diabetic, it happened in water, or they don\'t wake up or breathe normally afterwards.'],
    ['choking', 'Choking', 'Can\'t breathe, speak or cough', ['Clutching the throat', 'Can\'t speak, cough or breathe', 'Lips turning blue'],
      ['If they can cough, encourage them to keep coughing.', 'If they can\'t: give up to 5 firm back blows between the shoulder blades with the heel of your hand.', 'Then up to 5 abdominal thrusts: stand behind, fist above the belly button, pull sharply in and up.', 'Keep alternating 5 back blows and 5 thrusts. Call the emergency number if it doesn\'t clear.', 'If they become unresponsive, start CPR.'],
      ['Babies under 1: use 5 back blows and 5 chest thrusts with two fingers, never abdominal thrusts.', 'Pregnant or larger people: chest thrusts instead of abdominal thrusts.', 'Anyone given abdominal thrusts should be checked by a doctor afterwards.'], 'If it doesn\'t clear quickly, or they become unresponsive.'],
    ['allergy', 'Severe allergic reaction', 'Swelling, wheeze, faint after a trigger', ['Swelling of the lips, tongue or throat', 'Wheezing, hoarse voice, trouble breathing or swallowing', 'Feeling faint, pale and floppy', 'Often with hives, after a food, sting or medicine'],
      ['Use their adrenaline (epinephrine) auto-injector straight away, in the outer thigh, as its instructions show.', 'Call the emergency number and say "anaphylaxis".', 'Lie them down with legs raised. If breathing is hard, let them sit up.', 'If there is no improvement after 5 minutes and a second auto-injector is available, use it.', 'Stay with them: symptoms can come back.'],
      ['Don\'t make them stand or walk.', 'Don\'t wait to see if antihistamines work.'], 'Always, even if they feel better.'],
    ['bleeding', 'Severe bleeding', 'Blood spurting or soaking through', ['Spurting or steadily pouring blood', 'Blood soaking through clothing or bandages'],
      ['Call the emergency number.', 'Press firmly on the wound with a clean cloth or your hand, and keep pressing.', 'If blood soaks through, add more cloth on top; don\'t lift the first layer.', 'For life-threatening bleeding from an arm or leg, apply a tourniquet 5–7 cm above the wound if you have one and are trained; tighten until bleeding stops and note the time.', 'Keep them lying down and warm.'],
      ['Don\'t remove an object stuck in a wound: press around it.'], 'For heavy bleeding that doesn\'t stop with pressure.'],
    ['hypo', 'Low blood sugar', 'Shaky, sweaty, confused, with diabetes', ['Shaky, sweaty, pale, hungry', 'Confused, irritable or drowsy', 'Often someone with diabetes'],
      ['If they are awake and can swallow: give fast sugar, such as 150–200 ml of fruit juice or regular soft drink, or glucose tablets.', 'Wait 15 minutes. If still low or no better, give fast sugar again.', 'Once better, give a snack with starch, such as a sandwich or biscuits.', 'If they are unconscious: put them in the recovery position and call. Use their glucagon kit only if you are trained.'],
      ['Don\'t give anything by mouth if they are drowsy or unconscious.'], 'If they don\'t improve, become unconscious or have a seizure.'],
    ['overdose', 'Overdose or poisoning', 'Unresponsive, slow breathing, tiny pupils', ['Very sleepy or can\'t be woken', 'Slow, shallow or no breathing; blue lips', 'Pinpoint pupils (opioids)'],
      ['Call the emergency number.', 'If opioids may be involved and naloxone is available, give it as its packaging shows.', 'If they aren\'t breathing normally, start CPR.', 'If breathing, put them in the recovery position and stay: naloxone can wear off before the drug does.', 'For a swallowed poison or medicine with no symptoms yet, call poison control (US: 1-800-222-1222).'],
      ['Don\'t make them vomit.', 'Don\'t leave them alone to sleep it off.'], 'If they are hard to wake, breathing slowly, or you aren\'t sure.'],
    ['asthma', 'Asthma attack', 'Breathless, wheezing, can\'t finish sentences', ['Wheezing, coughing, tight chest', 'Too breathless to speak in sentences', 'Their reliever inhaler isn\'t helping'],
      ['Sit them upright and keep them calm. Loosen tight clothing.', 'Help them use their reliever (usually blue) inhaler as their asthma action plan says, with a spacer if they have one.', 'Call the emergency number if they don\'t improve, get worse, or are too breathless to speak.'],
      ['Don\'t make them lie down.'], 'If the inhaler isn\'t helping, lips turn blue, or they are exhausted.'],
    ['heat', 'Heat stroke', 'Hot, confused, stopped sweating', ['Very high body temperature, hot skin', 'Confusion, slurred speech, collapse or seizure', 'Can follow saunas, hot baths, or exercise in heat'],
      ['Call the emergency number.', 'Move them somewhere cool and remove extra clothing.', 'Cool them fast: cold water immersion if possible, or soak with water and fan; ice packs in the armpits, groin and neck.', 'Keep cooling until help arrives.'],
      ['Don\'t give drinks if they are confused or drowsy.'], 'Always, straight away.'],
    ['cold', 'Hypothermia', 'Cold, shivering, slow, confused', ['Shivering (stops when it gets severe)', 'Pale, cold skin; slurred speech; clumsiness; confusion', 'Can follow cold water, cold plunges, or being outdoors'],
      ['Call the emergency number if severe or they are confused.', 'Move them somewhere warm and dry; replace wet clothes.', 'Warm them gradually: blankets, a hat, skin-to-skin; warm sweet drinks only if fully alert.', 'Handle them gently.'],
      ['Don\'t use hot water, a hot bath or direct heat.', 'Don\'t rub their limbs or give alcohol.'], 'If confused, drowsy, or shivering has stopped.'],
    ['burn', 'Burns', 'Heat, chemical or electrical', ['Red, blistered, white or charred skin', 'Burns on the face, hands, feet, genitals or across joints are always serious'],
      ['Cool the burn under cool running water for 20 minutes.', 'Remove jewellery and clothing near the burn unless stuck to the skin.', 'Cover loosely with cling film or a clean plastic bag.', 'For chemical burns, brush off dry chemical and rinse for at least 20 minutes. For electrical burns, switch off the power before touching them.'],
      ['Don\'t use ice, butter, creams or toothpaste.', 'Don\'t burst blisters.'], 'For large or deep burns, burns on the face, hands, feet or genitals, chemical or electrical burns, or a child.'],
    ['faint', 'Fainting', 'Collapsed briefly, now waking', ['Brief loss of consciousness', 'Often after standing, heat, pain or a shock'],
      ['Lay them on their back and raise their legs.', 'Loosen tight clothing and give them space and air.', 'If they don\'t come round within a minute, check breathing and call the emergency number.', 'When they wake, let them sit up slowly.'],
      ['Don\'t sit them up suddenly.'], 'If they stay unresponsive, had chest pain, palpitations, a seizure, injured themselves, or fainted while exercising.'],
    ['head', 'Head injury', 'After a blow to the head', ['Knocked out, even briefly', 'Vomiting, worsening headache, confusion, drowsiness', 'Clear fluid from the nose or ears; unequal pupils'],
      ['Call the emergency number for any of the signs above, a seizure, or if they take blood thinners.', 'If a neck injury is possible, keep the head and neck still.', 'Hold a cold pack on a bump for up to 20 minutes.', 'Someone should stay with them for the next 24 hours.'],
      ['Don\'t let them go back to sport the same day.'], 'For any of the warning signs.'],
    ['crisis', 'Mental health crisis', 'Thoughts of suicide or self-harm', ['Talking about wanting to die or being a burden', 'Saying goodbye, giving things away', 'Severe agitation or not making sense'],
      ['If someone is in immediate danger, call the emergency number.', 'In the US, call or text 988 (Suicide and Crisis Lifeline). Elsewhere, findahelpline.com lists free lines.', 'Stay with them. Ask directly about suicide: it doesn\'t put the idea in their head.', 'Listen without judging. Remove means of harm if it is safe to do so.'],
      ['Don\'t leave them alone.', 'Don\'t promise to keep it secret.'], 'If they are in immediate danger.']
  ];
  const proto = (k) => P.find((p) => p[0] === k);

  /* ── wake lock and a click ── */
  let lock = null, AC = null;
  async function keepAwake(on) { try { if (on && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen'); else if (lock) { await lock.release(); lock = null; } } catch { lock = null; } }
  function click(hi) {
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = hi ? 1320 : 880; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.08); } catch { /* no audio */ }
  }
  const mmss = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;

  /* ── CPR coach ── */
  function cprStart() {
    if (EM.cpr) return;
    const C = { t0: Date.now(), n: 0, cyc: 0, pause: 0, iv: null };
    C.iv = setInterval(() => {
      if (C.pause > 0) { C.pause--; if (!C.pause) C.n = 0; paintCpr(); return; }
      C.n++; click(EM.mode === '30:2' ? C.n === 1 : C.n % 10 === 1);
      if (EM.mode === '30:2' && C.n >= 30) { C.cyc++; C.pause = 8; }   // about 4 s for two breaths
      paintCpr();
    }, 60000 / 110 / (1));
    EM.cpr = C; keepAwake(true); OS.render();
  }
  function cprStop() { if (!EM.cpr) return; clearInterval(EM.cpr.iv); EM.cpr = null; keepAwake(false); OS.render(); }
  function paintCpr() {
    const C = EM.cpr; if (!C) return;
    const el = (id) => document.getElementById(id), t = Date.now() - C.t0, swap = Math.floor(t / 120000);
    if (el('em-cpr-n')) el('em-cpr-n').textContent = C.pause ? 'Give 2 breaths' : EM.mode === '30:2' ? `${C.n} of 30` : String(C.n);
    if (el('em-cpr-t')) el('em-cpr-t').textContent = mmss(t);
    const d = el('em-beat'); if (d && !C.pause) { d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); }
    const sw = el('em-swap'); if (sw) sw.hidden = !(swap > 0 && t % 120000 < 15000);
  }

  /* ── seizure timer ── */
  function szStart() { if (EM.sz) return; EM.szDone = null; EM.sz = { t0: Date.now(), warned: false, iv: setInterval(paintSz, 250) }; keepAwake(true); OS.render(); }
  function szStop() { const S = EM.sz; if (!S) return; clearInterval(S.iv); EM.sz = null; keepAwake(false); EM.szDone = { at: new Date(S.t0).toISOString(), dur: Math.round((Date.now() - S.t0) / 1000) }; OS.render(); }
  function paintSz() {
    const S = EM.sz; if (!S) return; const t = Date.now() - S.t0, el = document.getElementById('em-sz-t'); if (el) el.textContent = mmss(t);
    if (t >= 300000 && !S.warned) { S.warned = true; [0, 300, 600].forEach((d) => setTimeout(() => click(true), d)); OS.render(); }
  }

  /* ── Voice SOS: say "Myo, help" while Myo is open on screen ──
     Brings up a full-screen call card, reads it out, and after 10 seconds sounds an alarm for people nearby.
     It never dials: the call is always one tap. Listening uses the browser's speech recognition, and stops when
     Myo is hidden, closed or the phone is locked. The switch is kept on this device only. */
  const SOSK = 'myo-sos', SOS_DEF = { on: false, strict: false, awake: false };
  let SOS_MEM = null;
  const sosPref = () => { if (SOS_MEM) return SOS_MEM; try { SOS_MEM = Object.assign({}, SOS_DEF, JSON.parse(localStorage.getItem(SOSK) || '{}')); } catch { SOS_MEM = Object.assign({}, SOS_DEF); } return SOS_MEM; };
  const sosSet = (patch) => { SOS_MEM = Object.assign({}, sosPref(), patch); try { localStorage.setItem(SOSK, JSON.stringify(SOS_MEM)); } catch { /* private window: lasts for this visit */ } return SOS_MEM; };
  const SRC = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const LS = { rec: null, state: 'off', msg: '', fails: 0, timer: 0, lock: null, tapped: false };
  const SOS_LABEL = { off: 'Off', listening: 'Listening', paused: 'Paused', blocked: 'Microphone blocked', none: 'Not available here' };
  const otherMic = () => !!(OS.voice && OS.voice.mic && OS.voice.mic !== 'sos');
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch { AC = null; } return AC; }

  function sosListen() {
    clearTimeout(LS.timer);
    if (!sosPref().on || LS.rec) return;
    const R = SRC();
    if (!R) { LS.state = 'none'; LS.msg = 'This browser can’t listen for speech. Voice SOS works in Chrome, Edge and Safari.'; sosPaint(); return; }
    if (document.hidden || otherMic()) { LS.state = 'paused'; LS.msg = ''; sosPaint(); return; }
    let err = '';
    const r = LS.rec = new R(); r.lang = navigator.language || 'en-US'; r.continuous = true; r.interimResults = false; r.maxAlternatives = 3;
    r.onstart = () => { LS.state = 'listening'; LS.msg = ''; sosPaint(); };
    r.onresult = (e) => {
      LS.fails = 0;
      if (OS.voice && OS.voice.quiet()) return;   // never answer Myo's own voice
      for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]; if (!res.isFinal) continue; for (let a = 0; a < res.length; a++) if (sosHeard(res[a].transcript, 'voice')) return; }
    };
    r.onerror = (e) => { err = e.error || 'error'; };
    r.onend = () => {
      if (LS.rec !== r) return; LS.rec = null;
      if (!sosPref().on) { LS.state = 'off'; sosPaint(); return; }
      if (err === 'not-allowed' || err === 'service-not-allowed') {
        if (LS.tapped) { LS.state = 'blocked'; LS.msg = 'Microphone access is blocked for Myo. Allow the microphone for this site in your browser’s settings, then tap Resume.'; }
        else { LS.state = 'paused'; LS.msg = 'This browser needs a tap before it listens. Tap Resume.'; }
        sosPaint(); return;
      }
      if (err && err !== 'no-speech' && err !== 'aborted') LS.fails++;
      if (LS.fails >= 4) { LS.state = 'paused'; LS.msg = err === 'network' ? 'Listening needs an internet connection in this browser. Tap Resume when you’re back online.' : 'Listening stopped. Tap Resume.'; sosPaint(); return; }
      if (document.hidden || otherMic()) { LS.state = 'paused'; LS.msg = ''; sosPaint(); return; }
      LS.timer = setTimeout(sosListen, LS.fails ? 1500 * LS.fails : 250);
    };
    try { r.start(); } catch { LS.rec = null; LS.state = 'paused'; LS.msg = 'Couldn’t start listening. Tap Resume.'; sosPaint(); }
  }
  function sosHalt(state) { clearTimeout(LS.timer); const r = LS.rec; LS.rec = null; if (r) { try { r.abort(); } catch { /* already stopped */ } } LS.state = state; sosPaint(); }
  async function sosWake(on) {
    try {
      if (on && 'wakeLock' in navigator && !document.hidden) { if (!LS.lock) { LS.lock = await navigator.wakeLock.request('screen'); LS.lock.addEventListener('release', () => { LS.lock = null; }); } }
      else if (!on && LS.lock) { const l = LS.lock; LS.lock = null; await l.release(); }
    } catch { LS.lock = null; }
  }
  function sosPaint() {
    const p = sosPref(), st = p.on ? LS.state : 'off', b = document.querySelector('.sos-btn');
    if (b) {
      if (p.on) b.dataset.listen = st; else delete b.dataset.listen;
      b.title = p.on ? `Emergency · Voice SOS: ${SOS_LABEL[st].toLowerCase()}` : 'Emergency';
      b.setAttribute('aria-label', p.on && st === 'listening' ? 'Emergency: call and first aid. Voice SOS is listening for “Myo, help”.' : 'Emergency: call and first aid');
    }
    const tone = st === 'listening' ? 'good' : st === 'paused' ? 'warn' : st === 'blocked' ? 'bad' : 'muted';
    document.querySelectorAll('.sos-st').forEach((el) => { el.textContent = SOS_LABEL[st]; el.className = `pill pill-${tone} sos-st`; });
    document.querySelectorAll('.sos-msg').forEach((el) => { el.textContent = LS.msg; el.hidden = !LS.msg; });
    document.querySelectorAll('.sos-resume').forEach((el) => { el.hidden = !(p.on && (st === 'paused' || st === 'blocked')); });
  }

  /* the call card */
  const AL = { on: false };
  const spoken = (n) => String(n).split('').join(' ');
  function sosOpen(how, phrase) {
    if (AL.on) return;
    const s = OS.state, n = num(s), C = (E(s).contacts || []).slice(0, 3), test = how === 'test';
    Object.assign(AL, { on: true, how, test, phrase: String(phrase || '').trim().slice(0, 80), t0: Date.now(), left: test ? 5 : 10, alarm: null, alarmed: false, called: '', texted: false, loc: null, locMsg: '', iv: 0, prev: document.activeElement });
    audio();
    const ov = document.createElement('div');
    ov.id = 'sos-ov'; ov.className = 'sos-ov'; ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'sos-h'); ov.setAttribute('aria-describedby', 'sos-d');
    ov.innerHTML = `<div class="sos-in">
        <p class="sos-tag">${icon('sos', 16)} Voice SOS${test ? ' · practice run' : ''}</p>
        <h2 id="sos-h">Do you need help?</h2>
        <p id="sos-d" class="sos-sub">${AL.phrase ? `Myo heard “${esc(AL.phrase)}”. ` : ''}Tap to call. Myo never calls for you.</p>
        <a class="em-call sos-call" href="tel:${esc(n)}" data-sos="call">${icon('phone', 26)} Call ${esc(n)}</a>
        <p class="sos-count" id="sos-count"></p>
        ${C.length ? `<div class="sos-row">${C.map((c) => `<a class="btn" href="tel:${esc(c.phone)}" data-sos="call" data-who="${esc(c.name)}">${icon('phone', 15)} Call ${esc(c.name)}</a>`).join('')}</div>` : ''}
        <div class="sos-loc" id="sos-loc"></div>
        <div class="sos-row"><button type="button" class="btn ghost sos-ok" id="sos-ok">I’m OK</button><button type="button" class="btn ghost sos-alarm" id="sos-alarm" aria-pressed="false">Sound the alarm now</button></div>
        <p class="fine">${test ? 'Practice run: nothing is saved and the alarm sounds briefly. ' : ''}Voice SOS is not a monitored alert service and doesn’t contact anyone for you.</p></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', (e) => {
      const t = e.target.closest('a,button'); if (!t) return;
      if (t.id === 'sos-ok') { sosClose(); return; }
      if (t.id === 'sos-alarm') { if (AL.alarm) alarmStop(); else alarmStart(); return; }
      if (t.id === 'sos-where') { sosLocate(true); return; }
      if (t.dataset.sos === 'call') { AL.called = t.dataset.who || n; AL.left = 0; alarmStop(); if (OS.voice) OS.voice.hush(); sosCount(); }   // the tel: link still opens the phone
      if (t.dataset.sos === 'text') AL.texted = true;
    });
    ov.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); sosClose(); return; }
      if (e.key !== 'Tab') return;
      const f = [...ov.querySelectorAll('a[href],button:not([disabled])')], i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    sosCount(); sosWhere();
    const c = ov.querySelector('.sos-call'); if (c) c.focus();
    AL.iv = setInterval(sosTick, 1000);
    try { if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } catch { /* no vibration */ }
    if (OS.voice) OS.voice.say(`Do you need help? Tap the red button to call ${spoken(n)}. Say I'm OK to cancel.`);
    sosLocate(false);
  }
  function sosCount() {
    const c = document.getElementById('sos-count'); if (!c || !AL.on) return;
    c.textContent = AL.called ? 'Calling. Stay on the line and follow the dispatcher.' : AL.alarm ? 'Alarm sounding so people nearby can hear.' : AL.left > 0 ? `An alarm sounds in ${AL.left} s unless you say “I’m OK”.` : AL.alarmed ? (AL.test ? 'Practice run finished. Close it when you’re ready.' : 'Alarm stopped. Tap the call button if you need help.') : '';
    c.classList.toggle('on', !!AL.alarm);
    const ok = document.getElementById('sos-ok'); if (ok) ok.textContent = AL.called || AL.alarmed ? 'Close' : 'I’m OK';
    const al = document.getElementById('sos-alarm'); if (al) { al.textContent = AL.alarm ? 'Stop the alarm' : 'Sound the alarm now'; al.setAttribute('aria-pressed', String(!!AL.alarm)); }
  }
  function sosWhere() {
    const el = document.getElementById('sos-loc'); if (!el || !AL.on) return;
    const C = (E(OS.state).contacts || []).slice(0, 3), L = AL.loc;
    const body = encodeURIComponent(L ? `I need help. My location: https://maps.google.com/?q=${L.lat.toFixed(5)},${L.lon.toFixed(5)}` : 'I need help. Please call me.');
    el.innerHTML = `${L ? `<p class="sos-where"><b class="num">${L.lat.toFixed(5)}, ${L.lon.toFixed(5)}</b> <span class="muted small">within about ${Math.round(L.acc)} m. Read this out if you can’t give an address.</span></p>`
      : AL.locMsg ? `<p class="small muted">${esc(AL.locMsg)}</p>` : '<button type="button" class="btn ghost sm" id="sos-where">Show my location</button>'}
      ${C.length ? `<div class="sos-row">${C.map((c) => `<a class="btn ghost sm" href="sms:${esc(c.phone)}?&body=${body}" data-sos="text">Text ${esc(c.name)}${L ? ' my location' : ''}</a>`).join('')}</div>` : '<p class="small muted">Add emergency contacts in Medical ID to call or text them from here.</p>'}`;
  }
  function sosLocate(ask) {
    if (!navigator.geolocation) { AL.locMsg = 'This browser can’t share your location.'; sosWhere(); return; }
    const go = () => {
      AL.locMsg = 'Finding your location…'; sosWhere();
      navigator.geolocation.getCurrentPosition((p) => { if (!AL.on) return; AL.loc = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }; AL.locMsg = ''; EM.loc = Object.assign({ at: Date.now() }, AL.loc); sosWhere(); },
        () => { if (!AL.on) return; AL.locMsg = 'Couldn’t get your location. Describe nearby roads or landmarks.'; sosWhere(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    };
    if (ask) { go(); return; }
    // only look it up unasked when permission was already given; otherwise the button asks
    try { navigator.permissions.query({ name: 'geolocation' }).then((r) => { if (r.state === 'granted') go(); }).catch(() => {}); } catch { /* button stays */ }
  }
  function sosTick() { if (!AL.on || AL.called || AL.alarm || AL.left <= 0) return; AL.left--; sosCount(); if (!AL.left) alarmStart(); }
  function tone(ac, f, t, d, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + d - 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02); }
  function alarmStart() {
    if (!AL.on || AL.alarm || AL.called) return;
    AL.left = 0; AL.alarmed = true; let n = 0; const max = AL.test ? 3 : 300;   // about five minutes, then it stops by itself
    const burst = () => {
      n++; if (n > max) { alarmStop(); return; }
      if (!AL.test && OS.voice && (n === 1 || n % 20 === 0)) { OS.voice.say('Someone here needs help. Please call the emergency number.'); return; }
      if (OS.voice && OS.voice.speaking) return;
      const ac = audio(); if (ac) { const t = ac.currentTime + 0.02; tone(ac, 988, t, 0.42, 0.4); tone(ac, 740, t + 0.48, 0.42, 0.4); }
      try { if (navigator.vibrate) navigator.vibrate(500); } catch { /* */ }
    };
    AL.alarm = setInterval(burst, 1000); burst(); sosCount();
  }
  function alarmStop() { if (AL.alarm) { clearInterval(AL.alarm); AL.alarm = null; } try { if (navigator.vibrate) navigator.vibrate(0); } catch { /* */ } sosCount(); }
  function sosClose() {
    if (!AL.on) return;
    const result = AL.called ? 'called' : AL.alarmed ? 'alarm' : 'ok';
    clearInterval(AL.iv); alarmStop(); if (OS.voice) OS.voice.hush();
    const ov = document.getElementById('sos-ov'); if (ov) ov.remove();
    AL.on = false;
    if (!AL.test) {
      const r = { at: new Date(AL.t0).toISOString(), kind: 'sos', how: AL.how, heard: AL.phrase.slice(0, 60), result, called: AL.called || '', texted: !!AL.texted, dur: Math.round((Date.now() - AL.t0) / 1000) };
      save((X) => { X.log = (X.log || []).concat([r]).slice(-500); });
      OS.logEvent('symptom', 'Voice SOS', [r.heard ? `Heard “${r.heard}”` : 'Opened', result === 'ok' ? 'cancelled with I’m OK' : '', r.called ? `call tapped (${r.called})` : '', AL.alarmed ? 'alarm sounded' : '', r.texted ? 'text opened' : '', `${r.dur} s`].filter(Boolean).join(' · '), { go: 'emergency', src: 'device' });
    }
    const f = AL.prev; if (f && f.focus && document.contains(f)) try { f.focus(); } catch { /* */ }
  }
  // what was heard, from the Voice SOS listener or from talking to Myo on Coach
  function sosHeard(text, how) {
    const V = OS.voice; if (!V || !text) return false;
    if (AL.on) {
      if (V.isOk(text)) { sosClose(); return true; }
      if (!AL.alarm && !AL.called && (V.isYes(text) || V.matchHelp(text, { num: num(OS.state) }))) { alarmStart(); return true; }
      return false;
    }
    const p = sosPref();
    // with Voice SOS off, Coach still catches the clear calls ("Myo, help", "call an ambulance"), not a bare "help me"
    if (!V.matchHelp(text, p.on ? { strict: p.strict, num: num(OS.state) } : { weak: false, num: num(OS.state) })) return false;
    sosOpen(how, text); return true;
  }
  function sosBoot() {
    const p = sosPref(); sosPaint(); if (!p.on) return;
    const arm = () => audio();   // sound needs one tap or key press after the page opens
    document.addEventListener('pointerdown', arm, { once: true, capture: true }); document.addEventListener('keydown', arm, { once: true, capture: true });
    sosListen(); if (p.awake) sosWake(true);
  }
  OS.on('mic', (o) => {
    if (!sosPref().on) return;
    clearTimeout(LS.timer);
    if (o && o !== 'sos') { if (LS.rec || LS.state === 'listening') sosHalt('paused'); } else if (!o) LS.timer = setTimeout(sosListen, 700);
  });
  document.addEventListener('visibilitychange', () => {
    const p = sosPref(); if (!p.on) return;
    if (document.hidden) sosHalt('paused'); else { LS.fails = 0; sosListen(); if (p.awake) sosWake(true); }
  });
  function sosCard(s) {
    const p = sosPref(), can = !!SRC();
    return `<section class="card sos-card" id="sos-card"><div class="card-h"><h2>Voice SOS</h2><span class="pill pill-muted sos-st">Off</span></div>
        <p class="small">Say <b>“Myo, help”</b> while Myo is open, and it brings up a big call button, reads it out, and after 10 seconds sounds an alarm so people nearby can hear. Say “I’m OK” or tap to cancel. The call is always your tap: Myo never dials for you.</p>
        ${can ? '' : '<p class="banner warn">This browser can’t listen for speech. Voice SOS works in Chrome, Edge and Safari.</p>'}
        <div class="sos-opts">
          <label><input type="checkbox" data-change="sos-on" ${p.on ? 'checked' : ''} ${can ? '' : 'disabled'}> Listen for “Myo, help” while Myo is open on this device</label>
          <label><input type="checkbox" data-change="sos-strict" ${p.strict ? 'checked' : ''}> Only “Myo, help” (ignore “help me”, “call an ambulance” and the like)</label>
          <label><input type="checkbox" data-change="sos-awake" ${p.awake ? 'checked' : ''}> Keep the screen on while listening (uses more battery)</label></div>
        <p class="small sos-msg" role="status" hidden></p>
        <div class="st-go"><button class="btn sm sos-resume" data-act="sos-resume" hidden>Resume listening</button><button class="btn ghost sm" data-act="sos-test">Practice run</button></div>
        <h3 class="em-h">What Myo listens for</h3>
        <ul class="small bc-ref"><li>“Myo, help” or “Myo, emergency”, any time</li><li>Said on their own: “Help”, “Help me”, “I need help”, “Call an ambulance”, “Call ${esc(num(s))}”, “I’ve fallen”, “I can’t breathe”</li><li>When the call card is up: “I’m OK” or “No” cancels; “Yes” or “Help” sounds the alarm straight away</li></ul>
        <h3 class="em-h">What it can’t do</h3>
        <ul class="small bc-ref"><li>It listens only while Myo is open and on screen. It can’t hear you when the phone is locked, Myo is closed, or another app is in front.</li>
          <li>It doesn’t detect falls, and nobody monitors it. For round-the-clock cover, use a monitored medical alert service, or a watch with fall detection and emergency calling.</li>
          <li>Your browser turns speech into text with its maker’s speech service (Google in Chrome, Microsoft in Edge, Apple in Safari), so in Chrome and Edge it needs an internet connection. Myo keeps only a short Log book note of what it heard and what happened, never a recording.</li></ul>
        <p class="fine">Voice SOS is not a monitored alert service. Merakinetics is not affiliated with Life Alert or any other medical alert company.</p></section>`;
  }
  const sosLine = () => (sosPref().on
    ? `<p class="sos-line small"><span class="pill pill-muted sos-st">Off</span> Voice SOS: say “Myo, help” and the call button comes up. <a href="#emergency" data-act="em-tab" data-t="prep">Settings</a></p>`
    : `<p class="sos-line small muted">Hands busy or can’t reach the screen? <a href="#emergency" data-act="em-tab" data-t="prep">Set up Voice SOS</a> so saying “Myo, help” brings up the call button.</p>`);

  /* ── views ── */
  const callBtn = (s) => `<a class="em-call" href="tel:${esc(num(s))}">${icon('phone', 22)} Call ${esc(num(s))}</a>`;
  function protoView(s, p) {
    return `<section class="card em-proto"><div class="card-h"><h2>${esc(p[1])}</h2><button class="btn ghost sm" data-act="em-proto" data-k="">All emergencies</button></div>
        <h3 class="em-h">Signs</h3><ul class="em-signs">${p[3].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3 class="em-h">Do this</h3><ol class="em-steps">${p[4].map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        ${p[0] === 'arrest' || p[0] === 'heart' || p[0] === 'choking' || p[0] === 'overdose' ? '<button class="btn" data-act="em-tab" data-t="cpr">Open the CPR coach</button>' : p[0] === 'seizure' ? '<button class="btn" data-act="em-sz-go">Start the seizure timer</button>' : ''}
        <h3 class="em-h">Don't</h3><ul class="em-dont">${p[5].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <p class="em-when"><b>Call the emergency number:</b> ${esc(p[6])}</p></section>`;
  }
  function nowTab(s) {
    const p = EM.proto && proto(EM.proto), C = E(s).contacts || [];
    return `${p ? protoView(s, p) : `<section class="card"><div class="card-h"><h2>What's happening?</h2></div>
        <div class="em-grid">${P.map((x) => `<button class="em-type" data-act="em-proto" data-k="${x[0]}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span></button>`).join('')}</div></section>`}
      <section class="card"><div class="card-h"><h2>Your location</h2></div>
        ${EM.loc ? `<p class="em-loc num">${EM.loc.lat.toFixed(5)}, ${EM.loc.lon.toFixed(5)}</p><p class="small muted">Accurate to about ${Math.round(EM.loc.acc)} m, at ${new Date(EM.loc.at).toLocaleTimeString()}. Read this out to the dispatcher if you can't give an address.</p>
          <div class="st-go"><a class="btn ghost sm" href="https://www.google.com/maps/search/?api=1&query=${EM.loc.lat.toFixed(5)},${EM.loc.lon.toFixed(5)}" target="_blank" rel="noopener">Open in maps</a>${C.map((c) => `<a class="btn ghost sm" href="sms:${esc(c.phone)}?&body=${encodeURIComponent(`I need help. My location: https://maps.google.com/?q=${EM.loc.lat.toFixed(5)},${EM.loc.lon.toFixed(5)}`)}">Text ${esc(c.name)}</a>`).join('')}</div>`
        : `<button class="btn ghost" data-act="em-loc" ${EM.locBusy ? 'disabled' : ''}>${EM.locBusy ? 'Finding you…' : 'Show my location'}</button>${EM.locErr ? `<p class="small" role="alert">${esc(EM.locErr)}</p>` : ''}`}
        <p class="fine">Location is shown on this screen only. Texting it opens your messages app with the text ready for you to send.</p>
        <a class="btn ghost sm" href="https://www.google.com/maps/search/AED+defibrillator" target="_blank" rel="noopener">Find a defibrillator nearby</a></section>`;
  }
  function cprTab() {
    const C = EM.cpr;
    return `<section class="card em-cpr"><div class="card-h"><h2>CPR coach</h2><div class="seg" role="group" aria-label="Mode">${[['hands', 'Hands-only'], ['30:2', '30 pushes, 2 breaths']].map(([k, l]) => `<button aria-pressed="${EM.mode === k}" data-act="em-mode" data-k="${k}" ${C ? 'disabled' : ''}>${l}</button>`).join('')}</div></div>
        <div class="em-beatbox"><i id="em-beat" class="em-beat" aria-hidden="true"></i><b id="em-cpr-n" class="num" aria-live="off">${C ? '' : 'Ready'}</b><span>Time <b id="em-cpr-t" class="num">0:00</b></span></div>
        <p id="em-swap" class="banner warn" hidden>Two minutes: swap with another person if you can, without stopping for more than a few seconds. Follow the AED if it speaks.</p>
        <div class="st-go">${C ? `<button class="btn" data-act="em-cpr-stop">${icon('pause', 16)} Stop</button>` : `<button class="btn em-go" data-act="em-cpr-go">${icon('play', 16)} Start the beat</button>`}</div>
        <ol class="em-steps small"><li>Kneel beside them. Heel of one hand in the centre of the chest, other hand on top, arms straight.</li><li>Push down 5–6 cm with each click and let the chest come all the way back up.</li><li>Hands-only CPR is right for untrained helpers. If you are trained, give 2 breaths after every 30 pushes.</li><li>Children: one or two hands, about 5 cm. Babies: two fingers, about 4 cm, and give breaths if you can.</li></ol>
        <p class="fine">The beat is 110 a minute, inside the recommended 100–120. The screen stays on while it runs. Practise here any time so the rhythm feels familiar.</p></section>`;
  }
  function szTab(s) {
    const S = EM.sz, D = EM.szDone, log = ((E(s).log) || []).filter((r) => r.kind === 'seizure').slice(-8).reverse(), over = S && Date.now() - S.t0 >= 300000;
    return `<section class="card em-sz"><div class="card-h"><h2>Seizure timer</h2></div>
        ${over ? `<div class="banner bad" role="alert"><b>Five minutes: call the emergency number now.</b> ${callBtnInline()}</div>` : ''}
        <div class="em-beatbox"><b id="em-sz-t" class="num">${S ? mmss(Date.now() - S.t0) : D ? mmss(D.dur * 1000) : '0:00'}</b><span>${S ? 'Timing' : D ? 'Stopped' : 'Start when the seizure begins'}</span></div>
        <div class="st-go">${S ? `<button class="btn" data-act="em-sz-stop">${icon('pause', 16)} Seizure stopped</button>` : `<button class="btn em-go" data-act="em-sz-go">${icon('play', 16)} Start</button>`}</div>
        ${D ? `<form class="lb-grid" data-submit="em-sz-save"><label>What it looked like<select name="type"><option>Shaking or stiffening</option><option>Staring or absent</option><option>Twitching on one side</option><option>Not sure</option></select></label>
          <label>Back to normal after (minutes)<input type="number" name="rec" min="0" max="600"></label><label class="lb-wide">Notes<input name="note" maxlength="200" placeholder="Injuries, triggers, what helped"></label>
          <div class="lb-wide"><button class="btn sm">Save to Log book</button> <button type="button" class="btn ghost sm" data-act="em-sz-x">Discard</button></div></form>` : ''}
        <ul class="small bc-ref"><li>Most seizures stop by themselves within 2 minutes.</li><li>Call if it lasts more than 5 minutes, another starts, it is a first seizure, or they don't wake up normally.</li><li>A rescue medicine prescribed by their doctor should be given exactly as their seizure plan says.</li></ul>
        ${log.length ? `<h3 class="em-h">Saved</h3><ul class="fd-pan">${log.map((r) => `<li><b>${esc(fmtDate(r.at.slice(0, 10)))}</b> ${mmss(r.dur * 1000)} · ${esc(r.type || '')}${r.note ? ` <span class="muted small">${esc(r.note)}</span>` : ''}</li>`).join('')}</ul>` : ''}</section>`;
  }
  let numRef = '112'; const callBtnInline = () => `<a class="btn sm" href="tel:${esc(numRef)}">Call ${esc(numRef)}</a>`;
  function idTab(s) {
    const I = E(s).id || {}, C = E(s).contacts || [], pr = s.profile || {}, preg = OS.pregnancy && OS.pregnancy.status && OS.pregnancy.status(s);
    const f = (k, l, ph, wide) => `<label${wide ? ' class="lb-wide"' : ''}>${l}<input name="${k}" maxlength="200" value="${esc(I[k] || '')}" placeholder="${esc(ph)}"></label>`;
    return `<section class="card em-card" aria-label="Medical ID"><div class="card-h"><h2>Medical ID</h2><button class="btn ghost sm" data-act="em-print">Print wallet card</button></div>
        <dl class="em-dl">${[['Name', I.name], ['Born', I.dob], ['Blood type', I.blood], ['Allergies', I.allergies], ['Conditions', [I.conditions, preg ? `Pregnant, ${preg}` : ''].filter(Boolean).join('; ')], ['Medicines', I.meds], ['Implants and devices', I.implants], ['Notes', I.notes], ['Organ donor', I.donor]].filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('') || '<dd class="muted">Nothing added yet.</dd>'}</dl>
        ${C.length ? `<h3 class="em-h">Emergency contacts</h3><ul class="fd-pan">${C.map((c, i) => `<li><b>${esc(c.name)}</b> <span class="muted small">${esc(c.rel || '')}</span> <a class="link" href="tel:${esc(c.phone)}">${esc(c.phone)}</a> <button class="lb-del" data-act="em-cdel" data-i="${i}" aria-label="Remove ${esc(c.name)}">${icon('x', 12)}</button></li>`).join('')}</ul>` : ''}</section>
      <section class="card"><div class="card-h"><h2>Edit</h2><span class="muted small">Stays on this device</span></div>
        <form class="lb-grid" data-submit="em-id">${f('name', 'Name', pr.name || '')}${f('dob', 'Date of birth', 'YYYY-MM-DD')}
          <label>Blood type<select name="blood">${['', 'O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'Not known'].map((b) => `<option ${I.blood === b ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
          ${f('allergies', 'Allergies', 'Penicillin, peanuts, latex', true)}${f('conditions', 'Conditions', 'Epilepsy, type 1 diabetes, asthma', true)}${f('meds', 'Medicines', 'Names, as your prescriber wrote them', true)}
          ${f('implants', 'Implants and devices', 'Pacemaker, insulin pump, stent', true)}${f('notes', 'Notes for responders', 'Anything they should know', true)}
          <label>Organ donor<select name="donor">${['', 'Yes', 'No'].map((b) => `<option ${I.donor === b ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
          <label>Emergency number<input name="number" maxlength="6" inputmode="numeric" value="${esc(E(s).number || '')}" placeholder="${esc(guessNumber())}"></label>
          <div class="lb-wide"><button class="btn sm">Save medical ID</button></div></form></section>
      <section class="card"><div class="card-h"><h2>Add an emergency contact</h2></div>
        <form class="lb-grid" data-submit="em-contact"><label>Name<input name="name" maxlength="40" required></label><label>Relationship<input name="rel" maxlength="30"></label><label>Phone<input name="phone" type="tel" maxlength="24" required></label><div class="lb-wide"><button class="btn ghost sm">${icon('plus', 14)} Add contact</button></div></form>
        <p class="fine">Phones can show a medical ID on the lock screen (Health on iPhone, Safety and emergency on Android). Copy these details there too, so responders can see them without unlocking.</p></section>`;
  }
  function prepTab(s) {
    const kit = E(s).kit || {}, KIT = ['Adhesive bandages, assorted', 'Sterile gauze pads and roller bandages', 'Adhesive tape', 'Elastic bandage', 'Triangular bandage', 'Disposable gloves', 'Scissors and tweezers', 'Antiseptic wipes', 'Instant cold packs', 'Foil blanket', 'CPR face shield', 'Tourniquet (with training)', 'Burn gel or cling film', 'Thermometer', 'Torch with spare batteries', 'List of emergency numbers'];
    const done = KIT.filter((k) => kit[k]).length;
    return `${sosCard(s)}<div class="grid g-2"><section class="card"><div class="card-h"><h2>First-aid kit</h2><span class="muted small">${done} of ${KIT.length}</span></div>
          <ul class="em-kit">${KIT.map((k) => `<li><label><input type="checkbox" data-change="em-kit" data-k="${esc(k)}" ${kit[k] ? 'checked' : ''}> ${esc(k)}</label></li>`).join('')}</ul>
          <p class="fine">Check dates every six months. Keep your own and family members' prescribed emergency medicines (auto-injectors, inhalers, glucagon) where everyone knows.</p></section>
        <section class="card"><div class="card-h"><h2>Be ready</h2></div><ul class="small bc-ref">
          <li><b>Learn CPR and first aid</b> in a hands-on course from the Red Cross, a heart foundation or a first-aid charity. A few hours doubles or triples someone's chance of surviving a cardiac arrest.</li>
          <li><b>Know where the nearest AED is</b> at home, work and the gym.</li>
          <li><b>Fill in your Medical ID</b> and add it to your phone's lock screen.</li>
          <li><b>Teach children</b> how to call the emergency number and say their address.</li>
          <li><b>Training alone?</b> Saunas, cold plunges and hard sessions carry real risk. Tell someone, and keep your phone within reach.</li></ul></section></div>`;
  }

  OS.register('emergency', {
    title: 'Emergency', icon: 'sos',
    render(s) {
      numRef = num(s);
      const body = { now: nowTab, cpr: cprTab, seizure: szTab, id: idTab, prep: prepTab }[EM.tab](s);
      return `<div class="em">${OS.ui.head('First aid · works offline', 'Emergency', 'Call first. Then follow the steps for what is happening, use the CPR coach or seizure timer, and show your medical ID to responders.')}
        ${callBtn(s)}${sosLine()}
        <div class="seg kt-tabs" role="tablist" aria-label="Emergency">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${EM.tab === k}" data-act="em-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}
        <p class="fine">General first aid based on public guidance from resuscitation councils, the Red Cross and national health services. It doesn't replace training. The emergency dispatcher's instructions always come first.</p></div>`;
    },
    mount() { if (EM.cpr) paintCpr(); sosPaint(); return () => { if (location.hash.slice(1) !== 'emergency') { cprStop(); if (EM.sz) { /* keep timing a seizure even if they look elsewhere */ } } }; }
  });
  const save = (fn) => OS.update((s) => { s.emergency = s.emergency || {}; fn(s.emergency); }, { keepSample: true });
  OS.act('em-tab', (el) => { EM.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'now'; OS.render(); window.scrollTo && document.getElementById('main') && (document.getElementById('main').scrollTop = 0); });
  OS.act('em-proto', (el) => { EM.proto = el.dataset.k || null; EM.tab = 'now'; OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; });
  OS.act('em-loc', () => {
    if (!navigator.geolocation) { EM.locErr = 'This browser cannot get your location.'; OS.render(); return; }
    EM.locBusy = true; EM.locErr = ''; OS.render();
    navigator.geolocation.getCurrentPosition((p) => { EM.loc = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, at: Date.now() }; EM.locBusy = false; OS.render(); },
      (e) => { EM.locBusy = false; EM.locErr = e.code === 1 ? 'Location permission was not given.' : 'Could not get your location. Describe nearby roads or landmarks.'; OS.render(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  });
  OS.act('em-mode', (el) => { if (!EM.cpr) { EM.mode = el.dataset.k === '30:2' ? '30:2' : 'hands'; OS.render(); } });
  OS.act('em-cpr-go', cprStart);
  OS.act('em-cpr-stop', cprStop);
  OS.act('em-sz-go', () => { EM.tab = 'seizure'; szStart(); });
  OS.act('em-sz-stop', szStop);
  OS.act('em-sz-x', () => { EM.szDone = null; OS.render(); });
  OS.act('em-sz-save', (f) => {
    const D = EM.szDone; if (!D) return; const r = { at: D.at, kind: 'seizure', dur: D.dur, type: f.elements.type.value, rec: f.elements.rec.value ? +f.elements.rec.value : null, note: f.elements.note.value.trim() };
    save((X) => { X.log = (X.log || []).concat([r]).slice(-500); }); EM.szDone = null;
    OS.logEvent('symptom', 'Seizure', [`${mmss(r.dur * 1000)}`, r.type, r.rec != null ? `back to normal after ${r.rec} min` : '', r.note].filter(Boolean).join(' · '), { go: 'emergency', src: 'manual' });
    OS.toast('Saved to your Log book');
  });
  OS.act('em-id', (f) => {
    const g = (k) => f.elements[k].value.trim(), n = g('number').replace(/[^\d+]/g, '');
    save((X) => { X.id = { name: g('name'), dob: g('dob'), blood: f.elements.blood.value, allergies: g('allergies'), conditions: g('conditions'), meds: g('meds'), implants: g('implants'), notes: g('notes'), donor: f.elements.donor.value }; X.number = n || null; });
    OS.toast('Medical ID saved on this device');
  });
  OS.act('em-contact', (f) => { const g = (k) => f.elements[k].value.trim(); if (!g('name') || !g('phone')) return; save((X) => { X.contacts = (X.contacts || []).concat([{ name: g('name'), rel: g('rel'), phone: g('phone').replace(/[^\d+\-() ]/g, '') }]).slice(0, 8); }); });
  OS.act('em-cdel', (el) => save((X) => { X.contacts = (X.contacts || []).filter((_, i) => i !== +el.dataset.i); }));
  OS.change('em-kit', (el) => save((X) => { X.kit = X.kit || {}; X.kit[el.dataset.k] = el.checked; }));
  OS.act('em-print', () => {
    const s = OS.state, I = E(s).id || {}, C = E(s).contacts || [], w = window.open('', '_blank', 'width=420,height=600');
    if (!w) { OS.toast('Allow pop-ups to print the card'); return; }
    const row = (k, v) => (v ? `<tr><th>${k}</th><td>${esc(v)}</td></tr>` : '');
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Medical ID</title><style>body{font:12px system-ui,sans-serif;margin:16px}.c{border:2px solid #b91c1c;border-radius:10px;padding:10px 12px;width:3.37in}h1{font-size:14px;margin:0 0 6px;color:#b91c1c}th{text-align:left;padding:2px 8px 2px 0;vertical-align:top;color:#555;font-weight:600}td{padding:2px 0}</style>
      <div class="c"><h1>MEDICAL ID</h1><table>${row('Name', I.name)}${row('Born', I.dob)}${row('Blood', I.blood)}${row('Allergies', I.allergies)}${row('Conditions', I.conditions)}${row('Medicines', I.meds)}${row('Implants', I.implants)}${row('Notes', I.notes)}${C.slice(0, 3).map((c) => row(`Call ${esc(c.rel || 'contact')}`, `${c.name} ${c.phone}`)).join('')}</table></div>`);
    w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch { /* user can print from the window */ } }, 300);
  });
  OS.change('sos-on', (el) => {
    const on = el.checked; sosSet({ on }); LS.fails = 0; LS.msg = '';
    const ln = document.querySelector('.sos-line'); if (ln) ln.outerHTML = sosLine();
    if (on) { LS.tapped = true; audio(); sosListen(); if (sosPref().awake) sosWake(true); OS.toast('Voice SOS is on while Myo is open on this device.'); }
    else { sosHalt('off'); sosWake(false); }
  });
  OS.change('sos-strict', (el) => { sosSet({ strict: el.checked }); });
  OS.change('sos-awake', (el) => { sosSet({ awake: el.checked }); sosWake(el.checked && sosPref().on); });
  OS.act('sos-resume', () => { LS.fails = 0; LS.msg = ''; LS.tapped = true; audio(); sosListen(); });
  OS.act('sos-test', () => sosOpen('test', ''));
  OS.sos = { boot: sosBoot, heard: sosHeard, open: sosOpen, close: sosClose, pref: sosPref, listener: LS, card: AL };
  OS.emergency = { P, proto, guessNumber, num, state: EM, start: (k) => { EM.proto = k; EM.tab = 'now'; OS.go('emergency'); } };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
try {
/* ═══ MYO — MYO CHIP: a needle-free Myo sensor, from skin to app to server ═══
   Design       · one sealed core that moves between four skin docks (chest, ear, limb, belly); what each senses, what
                  no skin sensor can, and how it compares with other kinds of device (no company named)
   Architecture · body signals → chip (front end, microcontroller, secure element, radio, power) → relay (phone or
                  Myo band) → Myo app → Myo cloud, with what crosses each link
   Hardware     · block choices and a live power budget (average current → days per charge)
   Protocol     · the frame format, and a working end-to-end simulator in this browser's Web Crypto: NFC-tap pairing
                  by ECDH P-256, AES-GCM frames with the header as associated data, replay and tamper rejection,
                  firmware manifests signed with ECDSA P-256 and checked before install
   Server       · the device API and data model planned on Myo's Supabase project
   Safety       · threat model, fail-safe states, standards and the regulatory path
   A concept for engineers and partners. It is not a medical device and isn't available. No needle, insertion or
   injection, ever (Merakinetics rule, 2026-12-12): it sits on the skin and comes off any time. */
(function () {
  'use strict';
  const { esc, icon, pill, clamp } = OS;
  const TABS = [['design', 'Design'], ['arch', 'Architecture'], ['hw', 'Hardware and power'], ['neuro', 'Neuromorphic sensing'], ['proto', 'Protocol simulator'], ['server', 'Server'], ['safety', 'Safety and regulation']];
  const CH = { tab: 'design', sim: null, pw: { cap: 40, usable: 80, sync: 15, kb: 30, neuro: false }, nm: { delta: 0.05, keep: true, flat: false } };

  /* ── power budget: [block, average µA, note] ── */
  function budget(pw) {
    const air = pw.kb / 50 + 0.4, ble = (5000 * air) / (pw.sync * 60);   // 5 mA while the radio is on, ~50 kB/s effective
    const rows = [...(pw.neuro ? [['ECG front end, event-driven', 3, 'Level-crossing: samples only on change'], ['Event processor', 2, 'Small spiking network: beats and motion'], ['Microcontroller, wakes on events', 6, 'Summaries and sync only']] : [['ECG front end, continuous', 15, '250 samples/s, one lead'], ['Microcontroller, duty-cycled', 20, 'Beat detection, HRV, summaries']]), ['Accelerometer', 3, 'Low-power mode, 12.5 Hz'],
      ['Flash logging', 2, '14 days of summaries'], ['Bio-impedance, hourly burst', 1, 'Fluid and tissue trend'], ['Temperature, every minute', 0.5, 'Thermistor'], ['Bluetooth sync', ble, `${pw.kb} kB every ${pw.sync} min`], ['Sleep and leakage', 1, 'Regulators, real-time clock']];
    const tot = rows.reduce((a, r) => a + r[1], 0), days = (pw.cap * 1000 * (pw.usable / 100)) / tot / 24;
    return { rows, tot, days };
  }

  /* ── crypto helpers ── */
  const S = () => window.crypto && window.crypto.subtle;
  const hex = (b, n) => Array.from(new Uint8Array(b).slice(0, n || undefined)).map((x) => x.toString(16).padStart(2, '0')).join('');
  async function fp(key) { const raw = await S().exportKey('raw', key); return hex(await S().digest('SHA-256', raw), 6).match(/../g).join(':'); }
  const HDR = 18;
  function header(type, dev, seq, ts) { const h = new Uint8Array(HDR), v = new DataView(h.buffer); h[0] = 1; h[1] = type; h.set(dev, 2); v.setUint32(10, seq); v.setUint32(14, ts); return h; }
  const ivOf = (dev, seq) => { const iv = new Uint8Array(12); iv.set(dev, 0); new DataView(iv.buffer).setUint32(8, seq); return iv; };
  function encodeVitals(x) { const b = new Uint8Array(10), v = new DataView(b.buffer); b[0] = x.hr; b[1] = x.hrv; v.setUint16(2, Math.round(x.temp * 100)); v.setUint16(4, x.act); v.setUint16(6, x.imp); b[8] = x.bat; b[9] = x.q; return b; }
  function decodeVitals(b) { const v = new DataView(b.buffer, b.byteOffset); return { hr: b[0], hrv: b[1], temp: v.getUint16(2) / 100, act: v.getUint16(4), imp: v.getUint16(6), bat: b[8], q: b[9] }; }

  /* ── the simulator ── */
  async function simStart(s) {
    if (!S()) { CH.simErr = 'Web Crypto needs a secure (https) page.'; OS.render(); return; }
    simStop(); CH.simErr = '';
    const M = { log: [], sent: 0, ok: 0, bad: 0, bytes: 0, seq: 0, last: 0, prev: null, frame: null, vit: null, dev: crypto.getRandomValues(new Uint8Array(8)), bat: 86, t: 0, iv: null, ota: null };
    const L = (who, txt, st) => { M.log.unshift({ at: new Date().toLocaleTimeString(), who, txt, st }); M.log = M.log.slice(0, 14); };
    CH.sim = M; OS.render();
    // 1 · pairing: each side makes a P-256 key pair; public keys cross over NFC; both derive the same AES-GCM key
    const ecdh = { name: 'ECDH', namedCurve: 'P-256' }, chip = await S().generateKey(ecdh, false, ['deriveKey']), app = await S().generateKey(ecdh, false, ['deriveKey']);
    const aes = { name: 'AES-GCM', length: 128 };
    M.kChip = await S().deriveKey({ name: 'ECDH', public: app.publicKey }, chip.privateKey, aes, true, ['encrypt', 'decrypt']);
    M.kApp = await S().deriveKey({ name: 'ECDH', public: chip.publicKey }, app.privateKey, aes, true, ['encrypt', 'decrypt']);
    const a = await fp(M.kChip), b = await fp(M.kApp);
    L('Pairing', `NFC tap: public keys exchanged, both sides derived key ${a}${a === b ? ' (match)' : ` vs ${b}`}`, a === b ? 'good' : 'bad');
    // the server's firmware-signing key; the chip holds only the public half, fixed at manufacture
    M.sign = await S().generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    L('Server', 'Firmware signing key ready; chip trusts its public key only', 'muted');
    const base = (s.vitals && s.vitals.rhr) || 62, hrvB = (s.vitals && s.vitals.hrv) || 55;
    M.iv = setInterval(async () => {
      if (CH.sim !== M) return;
      M.t++; M.bat = Math.max(1, M.bat - 0.01);
      const x = { hr: Math.round(base + 4 * Math.sin(M.t / 9) + (Math.random() - 0.5) * 3), hrv: Math.round(hrvB + 6 * Math.sin(M.t / 13) + (Math.random() - 0.5) * 4), temp: 36.6 + 0.15 * Math.sin(M.t / 30), act: Math.round(40 + 30 * Math.abs(Math.sin(M.t / 7))), imp: Math.round(520 + 6 * Math.sin(M.t / 20)), bat: Math.round(M.bat), q: 96 };
      await sendFrame(M, 1, encodeVitals(x));
    }, 1000);
  }
  async function sendFrame(M, type, payload, opts = {}) {
    const L = (who, txt, st) => { M.log.unshift({ at: new Date().toLocaleTimeString(), who, txt, st }); M.log = M.log.slice(0, 14); };
    const t0 = performance.now(); let frame;
    if (opts.replay && M.prev) frame = M.prev.slice();
    else {
      M.seq++; const h = header(type, M.dev, M.seq, Math.floor(Date.now() / 1000));
      const ct = new Uint8Array(await S().encrypt({ name: 'AES-GCM', iv: ivOf(M.dev, M.seq), additionalData: h }, M.kChip, payload));
      frame = new Uint8Array(HDR + ct.length); frame.set(h); frame.set(ct, HDR); M.prev = frame.slice();
    }
    if (opts.tamper) frame[HDR + 2] ^= 0x5a;
    M.sent++; M.bytes += frame.length; M.frame = frame;
    // relay: forwards bytes it cannot read; app: header checks, replay window, then authenticated decryption
    const v = new DataView(frame.buffer), seq = v.getUint32(10), h = frame.slice(0, HDR);
    if (frame[0] !== 1) { M.bad++; L('App', 'Rejected: unknown version', 'bad'); return paint(); }
    if (seq <= M.last) { M.bad++; L('App', `Rejected replay: sequence ${seq} already seen`, 'bad'); return paint(); }
    try {
      const pt = new Uint8Array(await S().decrypt({ name: 'AES-GCM', iv: ivOf(frame.slice(2, 10), seq), additionalData: h }, M.kApp, frame.slice(HDR)));
      M.last = seq; M.ok++; M.vit = decodeVitals(pt); M.lat = performance.now() - t0;
      if (opts.tamper || opts.replay || M.ok % 10 === 1) L('App', `Frame ${seq} verified and decoded, ${frame.length} bytes`, 'good');
    } catch { M.bad++; L('App', `Rejected frame ${seq}: authentication tag failed (tampered)`, 'bad'); }
    paint();
  }
  async function ota(tampered) {
    const M = CH.sim; if (!M) return;
    const L = (who, txt, st) => { M.log.unshift({ at: new Date().toLocaleTimeString(), who, txt, st }); M.log = M.log.slice(0, 14); };
    const img = crypto.getRandomValues(new Uint8Array(65536)), ver = '0.2.1', hash = hex(await S().digest('SHA-256', img));
    const manifest = new TextEncoder().encode(JSON.stringify({ model: 'myo-chip-c0', ver, size: img.length, sha256: hash }));
    const sig = await S().sign({ name: 'ECDSA', hash: 'SHA-256' }, M.sign.privateKey, manifest);
    L('Server', `Signed firmware ${ver} manifest (${img.length / 1024} KB image)`, 'muted');
    if (tampered) img[1234] ^= 0xff;
    const okSig = await S().verify({ name: 'ECDSA', hash: 'SHA-256' }, M.sign.publicKey, sig, manifest), okHash = hex(await S().digest('SHA-256', img)) === hash;
    if (okSig && okHash) { L('Chip', `Signature and image hash verified; written to slot B, rebooted, self-test passed, committed ${ver}`, 'good'); M.fw = ver; }
    else L('Chip', `Refused update: ${okSig ? 'image hash does not match the signed manifest' : 'bad signature'}; still running the old firmware`, 'bad');
    paint();
  }
  function simStop() { if (CH.sim && CH.sim.iv) clearInterval(CH.sim.iv); CH.sim = null; }
  function paint() {
    const M = CH.sim, el = (id) => document.getElementById(id); if (!M || !el('ch-sim')) return;
    const V = M.vit, set = (id, t) => { const e = el(id); if (e && e.textContent !== String(t)) e.textContent = t; };
    if (V) { set('ch-hr', V.hr); set('ch-hrv', V.hrv); set('ch-temp', V.temp.toFixed(2)); set('ch-act', V.act); set('ch-imp', V.imp); set('ch-bat', V.bat); }
    set('ch-sent', M.sent); set('ch-ok', M.ok); set('ch-bad', M.bad); set('ch-bytes', M.bytes); set('ch-lat', M.lat ? M.lat.toFixed(1) : '—'); set('ch-fw', M.fw || '0.2.0');
    const f = M.frame; if (f && el('ch-hex')) el('ch-hex').innerHTML = `<span class="ch-h">${hex(f.slice(0, HDR)).match(/../g).join(' ')}</span> <span class="ch-c">${hex(f.slice(HDR, f.length - 16)).match(/../g).join(' ')}</span> <span class="ch-t">${hex(f.slice(f.length - 16)).match(/../g).join(' ')}</span>`;
    if (el('ch-log')) el('ch-log').innerHTML = M.log.map((r) => `<li class="st-${r.st}"><time>${esc(r.at)}</time> <b>${esc(r.who)}</b> ${esc(r.txt)}</li>`).join('');
  }

  /* ── neuromorphic sensing: an event-driven (level-crossing) front end, simulated on a synthetic ECG ── */
  function nmSim(o) {
    const fs = 1000, dur = o.dur || 6, beat = 60 / (o.hr || 62), tR = 0.25, d = o.delta, n = Math.round(dur * fs);
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
    const g = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
    const ecg = (t) => { const b = t % beat; return 0.12 * g(b, tR - 0.16, 0.025) - 0.12 * g(b, tR - 0.03, 0.008) + 1.0 * g(b, tR, 0.01) - 0.25 * g(b, tR + 0.03, 0.01) + 0.3 * g(b, tR + 0.25, 0.045) + 0.05 * Math.sin((2 * Math.PI * t) / 4) + 0.004 * rnd(); };
    const x = new Float64Array(n), rec = new Float64Array(n), ev = [], refs = [], det = [];
    for (let i = 0; i < n; i++) x[i] = o.flat ? 0.2 : ecg(i / fs);
    let L = x[0], last = 0, prevL = L; refs.push(0);
    for (let i = 0; i < n; i++) {
      const t = i / fs;
      while (x[i] - L >= d) { L += d; ev.push([t, 1]); last = t; }
      while (L - x[i] >= d) { L -= d; ev.push([t, -1]); last = t; }
      if (o.keep && t - last >= 0.25) { L = x[i]; refs.push(t); last = t; }
      if (!o.flat && prevL < 0.55 && L >= 0.55 && (!det.length || t - det[det.length - 1] > 0.25)) det.push(t);
      prevL = L; rec[i] = L;
    }
    let se = 0; for (let i = 0; i < n; i++) se += (x[i] - rec[i]) ** 2;
    const trueR = []; for (let k = 0; k * beat + tR < dur; k++) trueR.push(k * beat + tR);
    const lat = det.map((t) => { const r = trueR.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a), trueR[0]); return (t - r) * 1000; });
    const rr = det.slice(1).map((t, i) => t - det[i]), hrDet = rr.length ? 60 / (rr.reduce((a, b) => a + b, 0) / rr.length) : null;
    const bitsConv = 250 * 12 * dur, bitsEv = ev.length * 9 + refs.length * 20;
    return { fs, dur, x, rec, ev, refs, det, rms: Math.sqrt(se / n), lat: lat.length ? lat.reduce((a, b) => a + b, 0) / lat.length : null, hrDet, hr: 60 / beat, bitsConv, bitsEv, evRate: ev.length / dur };
  }
  function nmSvg(R, W = 640) {
    const H = 210, L = 34, Rr = 8, T = 10, B = 40, t0 = R.dur - 3, i0 = Math.round(t0 * R.fs), v0 = -0.4, v1 = 1.1, X = (t) => L + ((t - t0) / 3) * (W - L - Rr), Y = (v) => T + (1 - (v - v0) / (v1 - v0)) * (H - T - B);
    let p1 = '', p2 = ''; for (let i = i0; i < R.x.length; i += 2) { p1 += `${i === i0 ? 'M' : 'L'}${X(i / R.fs).toFixed(1)} ${Y(R.x[i]).toFixed(1)}`; }
    let prev = null; for (let i = i0; i < R.rec.length; i++) { const x = X(i / R.fs).toFixed(1), y = Y(R.rec[i]).toFixed(1); if (prev == null) p2 += `M${x} ${y}`; else if (R.rec[i] !== R.rec[i - 1]) p2 += `L${x} ${Y(R.rec[i - 1]).toFixed(1)}L${x} ${y}`; prev = y; }
    p2 += `L${X(R.dur).toFixed(1)} ${prev}`;
    const ticks = R.ev.filter((e) => e[0] >= t0).map((e) => `<line class="${e[1] > 0 ? 'nm-up' : 'nm-dn'}" x1="${X(e[0]).toFixed(1)}" x2="${X(e[0]).toFixed(1)}" y1="${H - B + 8}" y2="${H - B + (e[1] > 0 ? 18 : 24)}"/>`).join('');
    const refs = R.refs.filter((t) => t >= t0).map((t) => `<rect class="nm-ref" x="${(X(t) - 3).toFixed(1)}" y="${H - B + 26}" width="6" height="6" transform="rotate(45 ${X(t).toFixed(1)} ${H - B + 29})"/>`).join('');
    const det = R.det.filter((t) => t >= t0).map((t) => `<line class="nm-det" x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${T}" y2="${H - B + 4}"/>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Last 3 seconds: the ECG, the signal rebuilt from events, event marks and keep-alive references">
      ${[0, 0.5, 1].map((v) => `<line class="bc-grid" x1="${L}" x2="${W - Rr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="bc-ax" x="${L - 4}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
      <text class="bc-ax" x="${L}" y="${H - 2}">mV · 3 s</text>${det}<path class="nm-x" d="${p1}"/><path class="nm-rec" d="${p2}"/>${ticks}${refs}</svg>`;
  }
  function neuroTab(s) {
    const N = CH.nm, R = nmSim({ hr: (s.vitals && s.vitals.rhr) || 62, delta: N.delta, keep: N.keep, flat: N.flat }), ratio = R.bitsConv / Math.max(1, R.bitsEv);
    const CMP = [['What is reported', 'Every sample, 250 times a second', 'Only changes larger than a set step, the moment they happen'], ['Data', '3,000 bits a second, flat line or not', 'Scales with activity: almost nothing between beats'], ['Timing of a beat', 'Rounded to the 4 ms sample grid', 'Time-stamped by a fast clock, sub-millisecond'],
      ['Front-end power', 'Converter and processor run continuously', 'Circuits sleep until the signal moves'], ['Weak spot', 'Wastes power on unchanging signal', '"Static blindness": a still signal sends nothing, so it looks the same as a dead sensor']];
    return `<section class="card"><div class="card-h"><h2>Sense changes, not time</h2></div>
        <p class="small">Neuromorphic sensors copy the retina: each element reports only when what it sees changes, as a sparse stream of events, instead of sending complete frames on a clock. In vision this gives microsecond latency, very wide dynamic range and milliwatt power. The same idea suits a small skin chip, where energy is the hardest limit and most of a heartbeat is a flat line.</p>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Conventional and event-driven front ends</caption><thead><tr><th scope="col"></th><th scope="col">Conventional (fixed-rate)</th><th scope="col">Neuromorphic (event-driven)</th></tr></thead><tbody>${CMP.map((r) => `<tr><th scope="row" class="small">${esc(r[0])}</th><td class="small">${esc(r[1])}</td><td class="small">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>Try it: an event-driven ECG front end</h2></div>
        <div class="st-go"><label class="small">Step size <select data-change="ch-nm-delta">${[0.02, 0.05, 0.1, 0.2].map((v) => `<option value="${v}" ${N.delta === v ? 'selected' : ''}>${v} mV</option>`).join('')}</select></label>
          <label class="ped-use tested"><input type="checkbox" data-change="ch-nm-keep" ${N.keep ? 'checked' : ''}> Keep-alive reference every 250 ms</label>
          <label class="ped-use tested"><input type="checkbox" data-change="ch-nm-flat" ${N.flat ? 'checked' : ''}> Still signal (lead lost contact)</label></div>
        <div class="nm-plot">${nmSvg(R)}</div>
        <ul class="bc-leg"><li><i class="bc-sw nm-sw-x"></i>ECG at the electrodes</li><li><i class="bc-sw nm-sw-rec"></i>Rebuilt from events</li><li><i class="bc-sw nm-sw-up"></i>Rising event</li><li><i class="bc-sw nm-sw-dn"></i>Falling event</li><li><i class="bc-sw nm-sw-ref"></i>Keep-alive reference</li><li><i class="bc-sw nm-sw-det"></i>Beat detected</li></ul>
        <div class="lb-tiles">${[['Events', Math.round(R.evRate), 'a second, against 250 fixed samples'], ['Data', R.bitsEv ? `${ratio.toFixed(ratio < 10 ? 1 : 0)}×` : '—', 'less than fixed-rate 12-bit samples'], ['Rebuild error', N.flat ? '—' : `${((R.rms / 1) * 100).toFixed(1)}%`, 'RMS, of a 1 mV R wave'],
          ['Beat timing', R.lat != null ? `${R.lat > 0 ? '+' : ''}${R.lat.toFixed(1)}` : '—', R.lat != null ? 'ms from the true R peak (upstroke trigger)' : 'no beats'], ['Heart rate', R.hrDet ? Math.round(R.hrDet) : '—', `from events · true ${Math.round(R.hr)}`]].map(([l, v, u]) => `<div><span>${l}</span><b>${esc(String(v))}</b><em>${esc(u)}</em></div>`).join('')}</div>
        <p class="small">${N.flat ? (N.keep ? 'A still signal produces no events, but the keep-alive references show the chip is working and report the level: Myo can tell a lost lead from a dead sensor.' : '<b>Static blindness:</b> a still signal produces no events at all, so the chip cannot tell a flat line from a broken sensor. Turn on the keep-alive reference.') : 'Smaller steps follow the waveform more closely but send more events. The beat is detected on the upstroke, a few milliseconds before the peak, with a timestamp from the fast clock rather than a 4 ms sample grid.'}</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>In the Myo chip</h2></div><ul class="small bc-ref">
          <li><b>Event front end:</b> a level-crossing (send-on-delta) converter on the ECG and bio-impedance channels, so data and power scale with activity.</li>
          <li><b>Event processor:</b> a small spiking network classifies beats and motion as events arrive; the main microcontroller wakes only for summaries and sync.</li>
          <li><b>Fusion:</b> slow conventional channels (temperature, hourly impedance, accelerometer context) are fused with the fast event channel, the way event cameras are paired with thermal sensors.</li>
          <li><b>Against static blindness:</b> a keep-alive reference sample and a tiny injected test signal, the electronic version of the eye's micro-saccades, prove every channel is alive.</li>
          <li><b>Better HRV:</b> beat times stamped by a fast clock avoid the 4 ms rounding of 250 Hz sampling, which matters for short-term HRV.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Trade-offs</h2></div><ul class="small bc-ref">
          <li>Event circuits need more transistors per channel, so channel count is limited; each dock needs only a few channels.</li>
          <li>Noise near the step size makes spurious events: the step must sit above the noise floor, with hysteresis.</li>
          <li>Event streams need new algorithms and new validation; regulators will expect them tested against conventional recordings.</li></ul>
          <p class="fine">Principles from event-based vision as summarised in <a href="https://aquamarine-perigee-50d.notion.site/Neuromorphic-Sensors-422c69da363380a7afedfeeea69effde" target="_blank" rel="noopener">Neuromorphic Sensors</a> (vedantswadia.com), applied here to biosignals. The simulation uses a synthetic ECG at your resting heart rate.</p></section></div>`;
  }

  /* ── tabs ── */
  const NODES = [
    ['Body, through the skin', 'biology', ['Heart: ECG and heart sounds (chest dock)', 'Brain: ear EEG (ear dock)', 'Muscles: surface EMG (limb dock)', 'Gut: gut sounds (belly dock)', 'Skin: temperature, bio-impedance, skin conductance, sweat', 'Never: anything under the skin']],
    ['Myo chip', 'chip', ['One sealed core that moves between four skin docks', 'Analogue front end and microcontroller', 'Neuromorphic option: an event-driven front end that reports only changes', 'Secure element with the device identity key', 'Bluetooth LE 5.3 and NFC', 'Rechargeable cell, wireless charging', '14 days of on-chip storage']],
    ['Relay', 'phone', ['Phone or Myo band', 'Forwards encrypted frames it cannot read', 'Store and forward when offline']],
    ['Myo app', 'myo', ['Pairs by NFC tap and holds the data key', 'Decrypts, checks and decodes frames', 'Feeds Live sensors, the Neuromotor lab, the digital twin and red flags']],
    ['Myo cloud', 'stream', ['Device registry and pairing records', 'Signed firmware and staged rollouts', 'Daily summaries the member chooses to sync', 'Audit log of every access']]
  ];
  const LINKS = ['Dry electrodes and sensors on the skin: nothing enters the body', 'BLE LE Secure Connections + app-layer AES-GCM', 'Same frames, still encrypted', 'HTTPS with the member\'s sign-in; row-level security'];
  function archTab() {
    return `<section class="card"><div class="card-h"><h2>From body to cloud</h2></div>
        <ol class="ch-flow">${NODES.map((n, i) => `<li class="ch-node"><h3>${icon(n[1], 16)} ${esc(n[0])}</h3><ul class="small">${n[2].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></li>${i < LINKS.length ? `<li class="ch-link" aria-label="Link: ${esc(LINKS[i])}"><span>${esc(LINKS[i])}</span></li>` : ''}`).join('')}</ol>
        <p class="fine">Data is encrypted on the chip and opened only in the member's own app. The relay and the network see sealed frames; the cloud stores what the member chooses to sync.</p></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Design principles</h2></div><ul class="small bc-ref">
          <li><b>Needle-free.</b> No needle, insertion or injection: skin contact only, removable any time.</li>
          <li><b>Sensing only.</b> Version 0 measures; it never stimulates or delivers anything. A fault can only stop data, never harm.</li>
          <li><b>Member owns the key.</b> Pairing happens by a deliberate NFC tap; unpairing destroys the key.</li>
          <li><b>Works offline.</b> The chip keeps 14 days of summaries; the app keeps working without the cloud.</li>
          <li><b>Every update signed.</b> The chip runs only firmware signed by Myo's key, installed to a spare slot with automatic rollback.</li>
          <li><b>Minimum data.</b> Summaries by default; raw ECG strips only when the member asks.</li></ul></section>
        <section class="card"><div class="card-h"><h2>How it fits Myo today</h2></div><ul class="small bc-ref">
          <li><a href="#stream">Live sensors</a> already runs the beat, HRV and breathing pipeline the chip's summaries feed.</li>
          <li><a href="#twin">Digital twin</a> takes the chip's daily summaries as a live data source.</li>
          <li><a href="#twinsec">Twin secretary</a> marks the four docks on your twin's dashboard.</li>
          <li><a href="#bci">BCI lab</a> covers neural interfaces, including implanted ones, for comparison.</li>
          <li><a href="#connect">Integrations</a> lists the chip as a planned device.</li></ul></section></div>
      <div class="banner" role="note"><b>Concept only.</b> The Myo chip is a design for engineers and partners. It is not a medical device and isn't available. It needs no needle, insertion or injection: it sits on the skin and comes off any time.</div>`;
  }
  function hwTab() {
    const pw = CH.pw, B = budget(pw), mx = Math.max(...B.rows.map((r) => r[1]));
    const BLOCKS = [['Core', 'About 22 × 22 × 4 mm and 4 g, sealed', 'The same core clicks into any of the four skin docks'], ['Enclosure and docks', 'Medical-grade polymer, sealed against sweat and water; soft silicone docks with a skin-safe adhesive or band', 'Skin-contact materials tested to ISO 10993 for irritation and sensitisation'], ['Front end', 'ECG, EEG and EMG amplifier, bio-impedance, contact microphone, optical pulse, temperature and heat flux, 6-axis motion, skin conductance', 'Each dock uses the channels that suit its place'],
      ['Microcontroller', 'Low-power Arm Cortex-M class with DSP', 'Beat detection and summaries on the chip, so the radio sleeps'], ['Security', 'Secure element: device key, monotonic counter, secure boot', 'Keys never leave the chip'], ['Radio', 'Bluetooth LE 5.3; NFC for pairing and wake-up', 'Works with any phone; NFC needs touch range, which makes pairing deliberate'],
      ['Power', 'Rechargeable cell, charged off the body on a pad', 'No heat at the skin while charging; nothing to replace inside the body, because nothing goes inside it'], ['Neuromorphic option', 'Level-crossing (send-on-delta) front end and a small spiking event processor', 'Data and power scale with how much the signal changes, not with time'], ['Storage', '4 MB flash', '14 days of summaries plus flagged ECG strips']];
    return `<section class="card"><div class="card-h"><h2>Blocks</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Hardware blocks</caption><thead><tr><th scope="col">Block</th><th scope="col">Choice</th><th scope="col">Why</th></tr></thead><tbody>${BLOCKS.map((b) => `<tr><th scope="row">${esc(b[0])}</th><td class="small">${esc(b[1])}</td><td class="small">${esc(b[2])}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="card"><div class="card-h"><h2>Power budget</h2><span class="muted small">Average current</span></div>
        <form class="lb-grid" data-submit="ch-pw"><label>Cell capacity (mAh)<input name="cap" type="number" min="1" max="500" step="1" value="${pw.cap}"></label><label>Usable share (%)<input name="usable" type="number" min="30" max="100" value="${pw.usable}"></label>
          <label>Sync every (minutes)<input name="sync" type="number" min="1" max="240" value="${pw.sync}"></label><label>Data per sync (kB)<input name="kb" type="number" min="1" max="2000" value="${pw.kb}"></label><label class="ped-use tested fd-chk"><input type="checkbox" name="neuro" ${pw.neuro ? 'checked' : ''}> Neuromorphic front end</label><div class="lb-wide"><button class="btn sm">Recalculate</button></div></form>
        <ul class="fl-bars" aria-label="Average current by block">${B.rows.map((r) => `<li><span>${esc(r[0])}</span><i class="fl-track"><i style="width:${((r[1] / mx) * 100).toFixed(1)}%"></i></i><b class="num">${r[1] < 10 ? r[1].toFixed(1) : Math.round(r[1])}</b></li>`).join('')}</ul>
        <div class="lb-tiles"><div><span>Total</span><b>${B.tot.toFixed(1)}</b><em>µA average</em></div><div><span>Between charges</span><b>${B.days.toFixed(0)}</b><em>days${pw.neuro ? ' with the neuromorphic front end' : ''}</em></div><div><span>${pw.neuro ? 'Conventional front end' : 'With a neuromorphic front end'}</span><b>${budget({ ...pw, neuro: !pw.neuro }).days.toFixed(0)}</b><em>days</em></div><div><span>Charging</span><b>${Math.ceil(pw.cap / 5)}</b><em>h at a 5 mA pad rate</em></div></div>
        <p class="fine">Estimates for design trade-offs, in µA: the radio is assumed to draw 5 mA while on at about 50 kB/s with 0.4 s of connection overhead. Bench measurements replace these numbers.</p></section>`;
  }
  function protoTab() {
    const M = CH.sim, FIELDS = [['Version', 1, 'Frame format version'], ['Type', 1, '1 vitals summary · 2 ECG strip · 3 out-of-range event · 16 status · 32 command reply'], ['Device ID', 8, 'From the secure element'], ['Sequence', 4, 'Strictly increasing; the app rejects anything not newer'], ['Time', 4, 'Seconds since 1970'], ['Payload', 'n', 'AES-GCM ciphertext; the 18 header bytes are authenticated too'], ['Tag', 16, 'Authentication tag']];
    return `<section class="card"><div class="card-h"><h2>Frame format</h2><span class="muted small">Little frames, sealed end to end</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Frame fields</caption><thead><tr><th scope="col">Field</th><th scope="col">Bytes</th><th scope="col">Notes</th></tr></thead><tbody>${FIELDS.map((f) => `<tr><th scope="row">${f[0]}</th><td class="num">${f[1]}</td><td class="small">${esc(f[2])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">The nonce is the device ID plus the sequence number, so it never repeats under one key. A vitals frame is 44 bytes: heart rate, HRV, temperature, activity, impedance, battery and signal quality.</p></section>
      <section class="card" id="ch-sim"><div class="card-h"><h2>End-to-end simulator</h2>${M ? pill('good', 'Running') : ''}</div>
        <p class="small">Runs the real protocol in this browser with Web Crypto: pairing, encrypted frames once a second, the app's checks, and signed firmware updates. Try to break it.</p>
        <div class="st-go">${M ? `<button class="btn" data-act="ch-stop">${icon('pause', 16)} Stop</button><button class="btn ghost sm" data-act="ch-replay">Replay an old frame</button><button class="btn ghost sm" data-act="ch-tamper">Tamper with a frame</button><button class="btn ghost sm" data-act="ch-ota">Push signed firmware</button><button class="btn ghost sm" data-act="ch-ota-bad">Push a modified image</button>` : `<button class="btn" data-act="ch-go">${icon('play', 16)} Pair and start</button>`}</div>
        ${CH.simErr ? `<p class="small" role="alert">${esc(CH.simErr)}</p>` : ''}
        ${M ? `<div class="st-read">${[['Heart rate', 'ch-hr', 'bpm'], ['HRV', 'ch-hrv', 'ms'], ['Temperature', 'ch-temp', '°C'], ['Activity', 'ch-act', 'counts'], ['Impedance', 'ch-imp', 'Ω'], ['Battery', 'ch-bat', '%']].map(([l, id, u]) => `<div><span>${l}</span><b class="num" id="${id}">—</b><em>${u}</em></div>`).join('')}</div>
          <div class="lb-tiles ch-stats">${[['Frames sent', 'ch-sent'], ['Accepted', 'ch-ok'], ['Rejected', 'ch-bad'], ['Bytes', 'ch-bytes'], ['Check and decrypt, ms', 'ch-lat'], ['Firmware', 'ch-fw']].map(([l, id]) => `<div><span>${l}</span><b id="${id}">—</b></div>`).join('')}</div>
          <p class="small">Last frame: <code id="ch-hex" class="ch-hex"></code></p><ul class="bc-leg"><li><i class="bc-sw ch-sw-h"></i>Header, authenticated</li><li><i class="bc-sw ch-sw-c"></i>Encrypted payload</li><li><i class="bc-sw ch-sw-t"></i>Tag</li></ul>
          <ol id="ch-log" class="ch-log" aria-live="polite"></ol>` : ''}
        <p class="fine">Simulated values follow your resting heart rate and HRV. Nothing here talks to real hardware or leaves this page.</p></section>`;
  }
  function serverTab() {
    const API = [['POST', '/v1/devices/pair', 'App, signed-in member', 'Register a chip: device ID, public key, maker certificate'], ['GET', '/v1/devices', 'App', 'The member\'s chips and their status'], ['POST', '/v1/devices/{id}/summaries', 'App', 'Daily summaries the member chooses to sync'],
      ['GET', '/v1/devices/{id}/firmware', 'App, for the chip', 'Latest signed manifest for this model and rollout group'], ['POST', '/v1/devices/{id}/config', 'App, member re-confirms', 'Sampling settings, signed by the server and checked by the chip'], ['DELETE', '/v1/devices/{id}', 'App', 'Unpair: revoke keys, stop sync, keep or delete history as the member chooses']];
    const TABLES = [['devices', 'id, member_id, model, hardware_rev, firmware, public_key, paired_at, status'], ['device_summaries', 'member_id, device_id, day, hr_mean, hrv, temp, activity, impedance, quality'], ['firmware', 'model, version, sha256, signature, notes, rollout_percent, released_at'], ['device_audit', 'actor, device_id, action, at, detail']];
    return `<section class="card"><div class="card-h"><h2>Device API</h2>${pill('muted', 'Planned')}</div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Planned device API</caption><thead><tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">Caller</th><th scope="col">Does</th></tr></thead><tbody>${API.map((r) => `<tr><td><code>${r[0]}</code></td><th scope="row"><code>${esc(r[1])}</code></th><td class="small">${esc(r[2])}</td><td class="small">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Runs as a Supabase Edge Function beside the wearables and ingest functions, with the member's sign-in on every call. There are no remote commands that change how the body is treated: version 0 senses only.</p></section>
      <section class="card"><div class="card-h"><h2>Data model</h2><span class="muted small">Private schema, row-level security</span></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Planned tables</caption><thead><tr><th scope="col">Table</th><th scope="col">Columns</th></tr></thead><tbody>${TABLES.map((t) => `<tr><th scope="row"><code>${t[0]}</code></th><td class="small">${esc(t[1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">Raw signals stay on the chip and in the app. The server holds summaries only, and members can download or delete everything from Your data rights.</p></section>`;
  }
  function safetyTab() {
    const THREATS = [['A fake chip pairs with the app', 'Maker certificate checked at pairing; NFC touch range'], ['Someone listens to the radio', 'AES-GCM inside Bluetooth\'s own encryption'], ['Old frames are replayed', 'Strictly increasing sequence numbers'], ['Frames are altered', 'Authentication tag over header and payload'],
      ['Malicious firmware', 'Signed manifests, secure boot, rollback on failed self-test'], ['Lost or stolen phone', 'Phone lock plus app sign-in; unpair from another device'], ['Server breach', 'Summaries only; no keys on the server; audit log'], ['Radio jamming', 'Chip keeps recording and syncs later; sensing never depends on the link']];
    const STD = [['IEC 62368-1', 'Consumer electronics safety, for a wellness version'], ['IEC 60601-1, -1-2, -1-11', 'Medical electrical equipment, its EMC and use at home, if it carries health claims; includes temperature limits for parts touching skin'], ['ISO 10993-1, -5, -10, -23', 'Biocompatibility for skin contact: cytotoxicity, sensitisation and irritation'], ['IEC 62133-2', 'Safety of the lithium cell'], ['ISO 14971', 'Risk management'], ['IEC 62304', 'Medical device software life cycle'], ['IEC 62366-1', 'Usability engineering'], ['ISO 13485', 'Quality management system'],
      ['FD&C Act §524B', 'US cybersecurity duties for connected devices: software bill of materials, patching, vulnerability handling'], ['FCC Part 15', 'The Bluetooth radio']];
    const ROAD = [['Now', 'Concept, design, architecture and protocol simulator'], ['Bench', 'Prototype core and docks, power and radio tests, security review'], ['Wear tests', 'Comfort, adhesion and skin tolerance with volunteers under an ethics-approved protocol'], ['Accuracy studies', 'Each signal compared with a reference: chest-strap ECG, lab sleep studies for ear EEG, lab EMG'],
      ['Regulatory path', 'Wellness claims only (sleep, fitness, recovery, stress) can fall under FDA’s general wellness policy. Rhythm detection, oxygen saturation or blood pressure for medical use needs FDA clearance, often through 510(k) or De Novo; a pre-submission agrees the studies. In the EU, a medical purpose makes it a device under the MDR.'], ['Launch', 'A wellness version first; medical claims only after clearance']];
    return `<section class="card"><div class="card-h"><h2>Threat model</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Threats and mitigations</caption><thead><tr><th scope="col">Threat</th><th scope="col">Mitigation</th></tr></thead><tbody>${THREATS.map((t) => `<tr><th scope="row" class="small">${esc(t[0])}</th><td class="small">${esc(t[1])}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="grid g-2"><section class="card"><div class="card-h"><h2>Fail-safe behaviour</h2></div><ul class="small bc-ref">
          <li>Any fault drops the chip into a safe mode: sensing paused, status advertised, nothing else.</li><li>It charges only off the body, on its pad.</li><li>A failed firmware self-test rolls back to the previous image automatically.</li><li>The docks release with a gentle peel; no tool is needed.</li><li>No function of the body depends on the chip working.</li></ul></section>
        <section class="card"><div class="card-h"><h2>Road to people</h2></div><ol class="small bc-ref">${ROAD.map((r) => `<li><b>${esc(r[0])}:</b> ${esc(r[1])}</li>`).join('')}</ol></section></div>
      <section class="card"><div class="card-h"><h2>Standards</h2></div><div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Standards</caption><tbody>${STD.map((t) => `<tr><th scope="row" class="small">${esc(t[0])}</th><td class="small">${esc(t[1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">A planning list for regulatory and quality advisers to confirm; requirements depend on the final design and claims.</p></section>
      <div class="banner" role="note"><b>No needles, ever.</b> The Myo Chip sits on the skin and comes off any time. Myo will not describe implanting, inserting or injecting any device.</div>`;
  }

  /* ── the needle-free design: one sealed core that moves between four skin docks ── */
  const DOCK = [
    ['chest', 'Chest dock', 'A thin patch over the breastbone', [['Single-lead ECG', 'Heart rate, beat-to-beat HRV, rhythm strips you can save', 'Established'], ['Contact microphone', 'Breathing rate, cough count, heart-sound timing', 'Research'], ['Chest bio-impedance', 'Breathing depth and a fluid trend', 'Trend only'], ['Skin temperature and heat flux', 'Skin temperature and a core-temperature estimate', 'Trend only'], ['6-axis motion', 'Posture, steps, sleep position, breathing movement', 'Established'], ['Sweat channel, workouts only', 'Sweat rate, and sodium and chloride lost', 'Trend only']], ['vessel', 'lung']],
    ['ear', 'Ear dock', 'A soft hook behind the ear', [['Ear EEG', 'Sleep stages and drowsiness; a focus trend. Recorded at 200 samples a second or more, so it fits the input open brain models expect', 'Studied for sleep'], ['Ear temperature', 'Body-temperature trend', 'Established'], ['Optical pulse (PPG)', 'Pulse and an oxygen-saturation estimate', 'Trend only']], ['nerve']],
    ['limb', 'Limb dock', 'A sleeve on the forearm, upper arm or thigh', [['Surface EMG', 'Muscle activation, left-right balance and fatigue', 'Studied in sport science'], ['Optical pulse (PPG)', 'Pulse during exercise', 'Established'], ['Motion', 'Reps, tempo and range of motion', 'Established'], ['Skin conductance (EDA)', 'Stress arousal', 'Trend only']], ['muscle']],
    ['belly', 'Belly dock', 'A patch just below the navel', [['Contact microphone', 'Gut-sound activity before and after meals', 'Research'], ['Motion and temperature', 'Context for meals and sleep', 'Established']], ['digest']]
  ];
  const NEEDS = [['Blood fats, ApoB, HbA1c, hormones, vitamins, inflammation', 'A blood test, read on Biology', 'biology'], ['Glucose', 'Needle-free glucose hasn’t been shown accurate enough. A CGM uses a fine filament under the skin; Myo reads one through your phone if you wear one.', 'wearables'],
    ['Blood pressure you can act on', 'A cuff. Cuffless readings drift and need a cuff to calibrate, so the chip would show trends only.', 'heart'], ['Your genes', 'A raw DNA file, read on DNA plan', 'dna'], ['Organs and bone density', 'Imaging and body scans', 'wbscan']];
  const KINDS = [['Implanted brain interface', 'Brain surgery', 'Signals from brain cells', 'Surgery'], ['Insertable heart monitor', 'A small cut in the chest skin', 'ECG', 'A procedure'], ['Filament or microneedle glucose sensor', 'A filament under the skin', 'Glucose in tissue fluid', 'Every 10 to 15 days'],
    ['Smart ring or watch', 'None', 'Pulse, HRV, temperature, motion, an oxygen estimate', 'Any time'], ['EEG headband or earbuds', 'None', 'Brain waves', 'Any time'], ['Gut-sound patch', 'None', 'Gut sounds', 'Any time'],
    ['Myo Chip (concept)', 'None', 'Heart, breathing, temperature, brain waves, muscle, gut sounds and sweat, from one core in four places', 'Any time']];
  function designTab() {
    const sig = DOCK.reduce((a, d) => a + d[3].length, 0), lay = [...new Set(DOCK.flatMap((d) => d[4]))], days = budget({ ...CH.pw, neuro: true }).days;
    const TS = OS.twinsec, fig = TS && TS.figure ? TS.figure(lay) : '', mark = TS && TS.mark ? TS.mark() : '';
    const EV = { Established: 'good', Research: 'muted' };
    return `<section class="card ch-hero"><div class="ch-hero-in">
        <div class="ch-mark">${mark}</div>
        <div class="ch-hero-t"><span class="ch-k">Myo Chip · needle-free concept</span><h2>One chip. Four places on the skin. No needles.</h2>
          <p>A sealed core about the size of a coin that clicks into soft docks on the chest, behind the ear, on a limb and on the belly. It senses; it never stimulates or delivers anything, and it comes off in a second.</p>
          <div class="lb-tiles ch-tiles"><div><span>Needles</span><b>0</b><em>no insertion or injection</em></div><div><span>Docks</span><b>4</b><em>one core moves between them</em></div><div><span>Signals</span><b>${sig}</b><em>across the four docks</em></div>
            <div><span>Between charges</span><b>${days.toFixed(0)}</b><em>days, estimated, event-driven front end</em></div><div><span>Twin layers</span><b>${lay.length} of 9</b><em>the rest still need a lab</em></div></div></div></div></section>
      <div class="ch-design">
        <section class="card ch-figcard"><div class="card-h"><h2>Where it sits</h2></div>${fig}<p class="fine">Squares mark the four docks on a gender-neutral twin. The lit layers are the body systems the chip would read.${OS.views.twinsec ? ' <a href="#twinsec">See them on your twin’s dashboard</a>.' : ''}</p></section>
        <div class="ch-docks">${DOCK.map(([k, n, where, rows]) => `<section class="card ch-dock"><div class="card-h"><h3>${esc(n)}</h3><span class="muted small">${esc(where)}</span></div>
          <ul class="ch-sig">${rows.map(([a, b, ev]) => `<li><div><b>${esc(a)}</b><small>${esc(b)}</small></div>${pill(EV[ev] || 'warn', ev)}</li>`).join('')}</ul></section>`).join('')}</div>
      </div>
      <div class="grid g-2">
        <section class="card"><div class="card-h"><h2>Why it can lead without a needle</h2></div><ul class="small bc-ref">
          <li><b>No needles, insertion or injection.</b> Skin contact only, with a medical-grade adhesive or a soft band.</li>
          <li><b>One core, four docks.</b> The same chip covers what usually takes a ring, a chest strap, an EEG band and a gut patch.</li>
          <li><b>Built for your twin.</b> Every signal lands in a body-system layer of your digital twin and on its dashboard.</li>
          <li><b>Weeks per charge.</b> An event-driven front end sends data only when a signal changes (see Neuromorphic sensing).</li>
          <li><b>You hold the key.</b> Paired by an NFC tap, encrypted on the chip, opened only in your app.</li>
          <li><b>Claims follow evidence.</b> Until it’s built and tested against reference devices, Myo claims nothing about its accuracy.</li></ul></section>
        <section class="card"><div class="card-h"><h2>What it can’t sense</h2><span class="muted small">Myo gets these elsewhere</span></div>
          <ul class="ch-sig">${NEEDS.map(([a, b, go]) => `<li><div><b>${esc(a)}</b><small>${esc(b)}</small></div>${OS.views[go] ? `<a class="small" href="#${go}">Open</a>` : ''}</li>`).join('')}</ul></section>
      </div>
      <section class="card"><div class="card-h"><h2>How it compares, by kind of device</h2></div>
        <div class="tbl-wrap"><table class="tbl compact"><caption class="sr">Kinds of body sensor compared</caption><thead><tr><th scope="col">Kind</th><th scope="col">Needle or surgery</th><th scope="col">What it senses</th><th scope="col">Comes off</th></tr></thead>
          <tbody>${KINDS.map((r, i) => `<tr${i === KINDS.length - 1 ? ' class="ch-us"' : ''}><th scope="row" class="small">${esc(r[0])}</th><td class="small">${esc(r[1])}</td><td class="small">${esc(r[2])}</td><td class="small">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
        <p class="fine">The Myo Chip row is a design target, not tested performance. No company or product is named, and Myo claims no partnership with any.</p></section>
      <div class="banner" role="note"><b>Concept only.</b> The Myo Chip is a design for engineers and partners. It is not a medical device and isn’t available. It needs no needle, insertion or injection: it sits on the skin and comes off any time.</div>`;
  }

  OS.register('chip', {
    title: 'Myo chip', icon: 'chip',
    render(s) {
      const body = { design: designTab, arch: archTab, hw: hwTab, neuro: neuroTab, proto: protoTab, server: serverTab, safety: safetyTab }[CH.tab](s);
      return `${OS.ui.head('Concept · engineering', 'Myo chip', 'A needle-free Myo sensor, planned as a core Myo product: one sealed chip that sits on the skin in four places and feeds your digital twin, and how it connects to the Myo app and Myo\'s servers. A design for engineers and partners: in design, not a product yet.')}
        <div class="ch bc fl"><div class="seg kt-tabs" role="tablist" aria-label="Myo chip">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${CH.tab === k}" data-act="ch-tab" data-t="${k}">${l}</button>`).join('')}</div>${body}</div>`;
    },
    mount() { paint(); return () => { if (location.hash.slice(1) !== 'chip') simStop(); }; }
  });
  OS.act('ch-tab', (el) => { CH.tab = TABS.some(([k]) => k === el.dataset.t) ? el.dataset.t : 'design'; OS.render(); });
  OS.act('ch-pw', (f) => { const g = (k, a, b, d) => clamp(+f.elements[k].value || d, a, b); CH.pw = { cap: g('cap', 1, 500, 20), usable: g('usable', 30, 100, 80), sync: g('sync', 1, 240, 15), kb: g('kb', 1, 2000, 30), neuro: f.elements.neuro.checked }; OS.render(); });
  OS.act('ch-go', () => simStart(OS.state));
  OS.act('ch-stop', () => { simStop(); OS.render(); });
  OS.act('ch-replay', () => { const M = CH.sim; if (M && M.prev) sendFrame(M, 1, null, { replay: true }); });
  OS.act('ch-tamper', () => { const M = CH.sim; if (M) sendFrame(M, 1, new Uint8Array(10), { tamper: true }); });
  OS.act('ch-ota', () => ota(false));
  OS.act('ch-ota-bad', () => ota(true));
  OS.change('ch-nm-delta', (el) => { CH.nm.delta = +el.value || 0.05; OS.render(); });
  OS.change('ch-nm-keep', (el) => { CH.nm.keep = el.checked; OS.render(); });
  OS.change('ch-nm-flat', (el) => { CH.nm.flat = el.checked; OS.render(); });
  OS.chip = { DOCK, nmSim, budget, encodeVitals, decodeVitals, header, ivOf, state: CH, sendFrame, ota, simStart, simStop };
})();
} catch (e) { if (self.reportError) self.reportError(e); else setTimeout(function () { throw e; }); }
//# sourceMappingURL=myo-2.9c7ecd04ab.js.map
