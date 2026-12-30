/* ═══ MYO — SURVEY PAGE (survey.html): how Myo fits, a short review, and permission to quote it ═══
   Sends only what the form shows, plus the channel word a link carried, to Myo's own database through survey_send
   (supabase/migrations, member_voice). Anonymous: no account, address or device is stored with an answer. A name, a tie to the
   company and an email are asked for only when the person allows a quote. The withdraw link holds a private code after the #,
   which browsers don't send to the website. The questions come first and the review last, so the review can't colour them. */
(function () {
  'use strict';
  const box = document.getElementById('box'), C = window.MYO_CONFIG || {}, O = window.MyoOnboard, esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = new URLSearchParams(location.search), src = O ? O.source(q.get('src') || q.get('utm_source')) : null, home = location.href.split(/[?#]/)[0], app = (/^[0-9.]{1,20}$/.exec(q.get('v') || '') || [''])[0];
  const USED = [['none', 'I haven’t really used it'], ['once', 'Once'], ['few', 'A few times'], ['most', 'Most days']];
  const FIT = [['very', 'Very disappointed'], ['some', 'Somewhat disappointed'], ['not', 'Not disappointed'], ['gone', 'I’ve stopped using it']];
  const WHO = [['me', 'Me'], ['coach', 'Me and people I coach or train'], ['facility', 'A gym, clinic or studio'], ['other', 'Something else']];
  const QUOTE = [['no', 'No, keep it private'], ['anon', 'Yes, as “a Myo beta member”'], ['first', 'Yes, with my first name'], ['full', 'Yes, with my name and what I do']];
  const TIE = [['none', 'No connection'], ['investor', 'I’m an investor'], ['family', 'Friend or family of the team'], ['work', 'I work or have worked with the company'], ['free', 'I was given something for free or paid']];
  const TXT = { adult: 'Tick that you’re 18 or older.', choose: 'Answer the three questions marked “needed”.', tie: 'Tell us if you have a connection to the company. We show it beside a quote.', name: 'Add the name you’d like shown.', busy: 'Lots of answers are arriving right now. Try again in an hour. Your words are still here.', soon: 'The survey isn’t open yet. Nothing was saved, so please come back soon.', net: 'That didn’t go through. Check your connection and try again. Your words are still here.' };
  async function call(fn, body) {
    const r = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 404) throw new Error('soon'); if (!r.ok) throw new Error('net'); return r.json();
  }
  const say = (t) => { const e = document.getElementById('err'); if (e) e.textContent = t; };
  const pick = (n, L, legend, hint) => `<fieldset><legend>${legend}</legend>${hint ? `<p class="hint">${hint}</p>` : ''}<div class="opts">${L.map(([v, l]) => `<label><input type="radio" name="${n}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`;
  const area = (n, l, max, hint) => `<label class="f">${l}${hint ? ` <small>${hint}</small>` : ''}<textarea name="${n}" maxlength="${max}"></textarea></label>`;
  function form() {
    box.innerHTML = `<form id="f" novalidate>
      ${pick('fit', FIT, 'How would you feel if you could no longer use Myo?', 'Needed')}${pick('used', USED, 'How much have you used Myo in the last two weeks?', 'Needed')}${pick('who', WHO, 'Who do you use it for?', 'Needed')}
      ${area('benefit', 'What’s the main thing Myo does for you?', 500)}${area('person', 'What kind of person would get the most from it?', 300)}${area('instead', 'What would you use instead if Myo went away?', 300)}${area('improve', 'What one thing should we fix or add?', 500)}
      <fieldset><legend>Your review</legend><p class="hint">Good or bad. Please leave out health conditions, medicines and results.</p><div class="stars" role="radiogroup" aria-label="Stars">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="stars" value="${n}"><span>${n} star${n > 1 ? 's' : ''}</span></label>`).join('')}</div>${area('review', 'In your own words', 700)}</fieldset>
      <div id="qt" hidden>${pick('quote', QUOTE, 'May Merakinetics quote your review?', 'On our website and in posts and talks. We may shorten it but never change what it means. Saying no is fine.')}
        <div id="qm" hidden><label class="f" id="qn">Name to show <small>for example “Sam” or “Sam Lee, running coach”</small><input name="name" maxlength="60" autocomplete="off"></label>${pick('tie', TIE, 'Do you have a connection to Merakinetics?', 'If you do, we show it beside your quote.')}<label class="f">Email <small>(optional, only so we can check the quote with you)</small><input name="email" type="email" maxlength="254" autocomplete="email" inputmode="email"></label></div></div>
      <div class="hp" aria-hidden="true"><label>Website<input name="site" tabindex="-1" autocomplete="off"></label></div>
      <label class="ck"><input type="checkbox" name="adult"><span>I’m 18 or older</span></label><p id="err" role="alert"></p><button>Send my answers</button>
      <p class="small">Your answers go to Merakinetics Inc, are kept for up to two years, and are never sold. <a href="privacy.html#survey">Privacy</a></p></form>`;
    const f = document.getElementById('f'), E = f.elements, val = (n) => (E[n] && E[n].value) || '', show = () => { const r = val('review').trim(), k = val('quote'); document.getElementById('qt').hidden = !r; document.getElementById('qm').hidden = !r || !k || k === 'no'; document.getElementById('qn').hidden = !['first', 'full'].includes(k); };
    f.addEventListener('input', show); f.addEventListener('change', show);
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); show(); const r = val('review').trim(), k = r ? val('quote') || 'no' : 'no';
      if (!val('fit') || !val('used') || !val('who')) { say(TXT.choose); f.querySelector(`[name="${!val('fit') ? 'fit' : !val('used') ? 'used' : 'who'}"]`).focus(); return; }
      if (['first', 'full'].includes(k) && !val('name').trim()) { say(TXT.name); E.name.focus(); return; } if (k !== 'no' && !val('tie')) { say(TXT.tie); f.querySelector('[name="tie"]').focus(); return; } if (!E.adult.checked) { say(TXT.adult); E.adult.focus(); return; }
      const p = { adult: true, fit: val('fit'), used: val('used'), who: val('who'), site: val('site'), src, app }; ['benefit', 'person', 'instead', 'improve'].forEach((n) => { if (val(n).trim()) p[n] = val(n).trim(); }); if (val('stars')) p.stars = +val('stars'); if (r) p.review = r;
      if (k !== 'no') { p.quote = k; p.tie = val('tie'); if (k !== 'anon') p.name = val('name').trim(); if (val('email').trim()) p.email = val('email').trim(); }
      const b = f.querySelector('button'); b.disabled = true; say('');
      try { const x = await call('survey_send', { p }); if (x && x.status === 'ok') done(x.code); else { say(TXT[x && x.status] || TXT.net); b.disabled = false; } } catch (x) { say(TXT[x.message] || TXT.net); b.disabled = false; }
    });
  }
  function done(code) {
    const link = `${home}#withdraw=${code}`;
    box.innerHTML = `<h2 tabindex="-1" id="h">Thank you</h2><p>We read every answer, and the hard ones first.</p><div class="row"><a class="btn" href="./">Back to Myo</a></div><p class="small"><b>Changed your mind?</b> This private link deletes your answers, and any quote from them: <br><code>${esc(link)}</code></p><div class="row"><button type="button" class="ghost" id="cp">Copy my private link</button></div><p class="small" id="m" role="status"></p>`;
    document.getElementById('h').focus(); scrollTo(0, 0); document.getElementById('cp').addEventListener('click', async () => { const m = document.getElementById('m'); try { await navigator.clipboard.writeText(link); m.textContent = 'Copied. Keep it to yourself.'; } catch { m.textContent = 'Couldn’t copy here. Select the text instead.'; } });
  }
  function withdraw(code) {
    box.innerHTML = '<h2>Delete your answers?</h2><p>This deletes everything you sent. If we’ve quoted you, we’ll take the quote down at the next update of the site.</p><p id="err" role="alert"></p><div class="row"><button type="button" id="y">Delete them</button><a class="btn ghost" href="survey.html" id="n">Keep them</a></div>';
    document.getElementById('y').addEventListener('click', async (e) => { e.target.disabled = true; try { await call('survey_withdraw', { p_code: code }); box.innerHTML = '<h2 tabindex="-1" id="h">Done</h2><p>If that link was yours, your answers are deleted.</p>'; document.getElementById('h').focus(); } catch (x) { say(TXT[x.message] || TXT.net); e.target.disabled = false; } });
    document.getElementById('n').addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', home); box.innerHTML = '<h2>Your answers are kept</h2><p>Thank you.</p>'; });
  }
  const route = (first) => { const m = /^#withdraw=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(location.hash); if (m) withdraw(m[1]); else if (first) form(); };
  route(true); addEventListener('hashchange', () => route(false));
})();
