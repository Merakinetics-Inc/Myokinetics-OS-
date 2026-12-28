/* ═══ MYO — CLIENT CHECK-IN (checkin.html) ═══
   The page a personal trainer's client opens from their check-in link (made by js/ptcoach.js). The questions come from the
   link's #fragment, which never reaches a server. Answers stay in this tab until the client sends them back themselves, as a
   message with a code the trainer's Myo can read. The page has no network access (see its CSP) and stores nothing. */
(function () {
  'use strict';
  const app = document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ASK = [['s', 'How did you sleep this week?', 'Badly', 'Very well', 'Sleep'], ['e', 'How is your energy?', 'Very low', 'Very high', 'Energy'], ['o', 'How sore are you?', 'Not at all', 'Very sore', 'Soreness'], ['r', 'How stressed are you?', 'Not at all', 'Very stressed', 'Stress'], ['f', 'How well did eating go?', 'Badly', 'Very well', 'Eating']];
  const PAIN = ['No pain', 'Some pain', 'Pain that limits me'];
  const enc = (o) => { let s = ''; new TextEncoder().encode(JSON.stringify(o)).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function open() {
    const f = location.hash.slice(1); if (!/^1[A-Za-z0-9_-]{8,2000}$/.test(f)) throw new Error('bad'); const t = f.slice(1);
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0))));
    if (!o || o.v !== 1 || typeof o.t !== 'string' || !/^[A-Za-z0-9_-]{6,40}$/.test(o.t)) throw new Error('bad'); return { t: o.t, b: String(o.b || '').slice(0, 60), h: Math.min(14, Math.max(0, Math.round(+o.h) || 0)), w: o.w === 'kg' || o.w === 'lb' ? o.w : '' };
  }
  const day = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
  function form(Q) {
    app.innerHTML = `<p class="brand">Myo <span>check-in</span></p><h1>Weekly check-in${Q.b ? ` for ${esc(Q.b)}` : ''}</h1><p class="muted">About a minute. Skip anything you’d rather not answer.</p>
      <p class="card"><b>Chest pain, fainting or trouble breathing?</b> Don’t train. Call your local emergency number now. Your trainer may not see this in time.</p>
      <form id="f">${ASK.map(([k, q, lo, hi]) => `<fieldset class="card"><legend>${q}</legend><div class="sc">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${k}" value="${n}"><span>${n}</span></label>`).join('')}</div><div class="ends"><span>${lo}</span><span>${hi}</span></div></fieldset>`).join('')}
        <fieldset class="card"><legend>Any pain?</legend><div class="pn">${PAIN.map((p, i) => `<label><input type="radio" name="p" value="${i}"><span>${p}</span></label>`).join('')}</div><label class="t" id="where" hidden>Where, and when does it hurt?<input name="pw" maxlength="80"></label></fieldset>
        <div class="card">${Q.h ? `<label class="t">How many of your ${Q.h} sessions did you do on your own?<input name="h" type="number" min="0" max="21" inputmode="numeric"></label>` : ''}${Q.w ? `<label class="t">Body weight (${Q.w}), only if you want to<input name="w" inputmode="decimal" maxlength="6"></label>` : ''}<label class="t">What went well?<input name="win" maxlength="240"></label><label class="t">Anything to ask or tell your trainer?<input name="ask" maxlength="240"></label></div>
        <p id="err" role="alert"></p><button type="submit">Make my reply</button></form><p class="muted small">Your answers stay on this phone until you send them yourself. This page saves nothing.</p>`;
    const f = document.getElementById('f'); f.addEventListener('change', () => { document.getElementById('where').hidden = !(+new FormData(f).get('p') > 0); });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const d = new FormData(f), a = {}; ASK.forEach(([k]) => { if (d.get(k)) a[k] = +d.get(k); }); if (!Object.keys(a).length) { document.getElementById('err').textContent = 'Answer at least one of the first five questions.'; return; }
      a.p = +d.get('p') || 0; if (a.p && d.get('pw')) a.pw = d.get('pw').trim(); ['h', 'w', 'win', 'ask'].forEach((k) => { const v = String(d.get(k) || '').trim(); if (v) a[k] = v; }); done(Q, a);
    });
  }
  function done(Q, a) {
    const msg = [`My check-in, ${new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })}`, ASK.filter(([k]) => a[k]).map((q) => `${q[4]} ${a[q[0]]}/5`).join(', '), a.p ? `${PAIN[a.p]}${a.pw ? `: ${a.pw}` : ''}` : '', a.win ? `Went well: ${a.win}` : '', a.ask ? `Question: ${a.ask}` : '', '', `MYO1.${enc({ t: Q.t, d: day(), a })}`].filter((x, i) => x || i === 5).join('\n');
    app.innerHTML = `<p class="brand">Myo <span>check-in</span></p><h1 tabindex="-1">Now send it back</h1><p>Send this to your trainer as a reply to their message. Keep the last line: it lets their app read your answers.</p>${a.p === 2 ? '<p class="card"><b>About your pain:</b> don’t train that area until you’ve talked to your trainer. If it’s bad, getting worse or worrying you, see a clinician.</p>' : ''}
      <div class="row">${navigator.share ? '<button id="share" type="button">Send</button>' : ''}<button id="copy" type="button" ${navigator.share ? 'class="ghost"' : ''}>Copy</button><button id="back" type="button" class="ghost">Change answers</button></div><p id="ok" role="status"></p><textarea id="msg" class="card" rows="10" readonly aria-label="Your reply">${esc(msg)}</textarea>`;
    const say = (t) => { document.getElementById('ok').textContent = t; }, box = document.getElementById('msg'); app.querySelector('h1').focus(); window.scrollTo(0, 0);
    document.getElementById('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(msg); say('Copied. Paste it into your message to your trainer.'); } catch { box.focus(); box.select(); say('Press and hold the text to copy it.'); } });
    const s = document.getElementById('share'); if (s) s.addEventListener('click', () => { navigator.share({ text: msg }).then(() => say('Thank you. You can close this page.')).catch(() => {}); });
    document.getElementById('back').addEventListener('click', () => { form(Q); const f = document.getElementById('f'); Object.entries(a).forEach(([k, v]) => { const e = f.elements[k]; if (!e) return; if (e.length && e[0] && e[0].type === 'radio') { [...e].forEach((x) => { x.checked = +x.value === v; }); } else e.value = v; }); document.getElementById('where').hidden = !a.p; });
  }
  try { form(open()); } catch { app.innerHTML = '<h1>This link can’t be opened</h1><p class="muted">Part of it is missing. Ask your trainer to send it again.</p>'; }
})();
