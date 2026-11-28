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
