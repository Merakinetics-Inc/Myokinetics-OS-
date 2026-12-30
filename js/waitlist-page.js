/* ═══ MYO — WAITLIST PAGE (waitlist.html): join, or leave, the list for Myo's guided beta groups ═══
   Sends only what the form shows (email, optional first name, kind of device, who it's for, and the channel word a link
   carried) to Myo's own database, through waitlist_join (supabase/migrations/20261229045742_beta_waitlist.sql). No health
   questions, cookies or analytics. The answer never says whether an email was already there. The leave link holds a private
   code after the #, which browsers don't send to the website. */
(function () {
  'use strict';
  const box = document.getElementById('box'), C = window.MYO_CONFIG || {}, O = window.MyoOnboard, esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = new URLSearchParams(location.search), src = O ? O.source(q.get('src') || q.get('utm_source')) : null, home = location.href.split(/[?#]/)[0], opened = Date.now();
  async function call(fn, body) {
    const r = await fetch(`${C.supabaseUrl}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 404) throw new Error('soon'); if (!r.ok) throw new Error('net'); return r.json();
  }
  const ua = navigator.userAgent, guess = /android/i.test(ua) ? 'android' : /iphone|ipad/i.test(ua) ? 'iphone' : 'computer';
  const say = (t) => { const e = document.getElementById('err'); if (e) e.textContent = t; };
  const TXT = { email: 'Check your email address. Something is missing.', agree: 'Tick both boxes to join.', choose: 'Pick your phone and who it’s for.', busy: 'Lots of people are joining right now. Try again in an hour.', soon: 'The waitlist isn’t open yet. Nothing was saved, so please come back soon.', net: 'That didn’t go through. Check your connection and try again.' };
  function form() {
    box.innerHTML = `<h2>Join the waitlist</h2><form id="f" novalidate><label class="f">Email<input name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required></label><label class="f">First name <small>(optional)</small><input name="name" autocomplete="given-name" maxlength="40"></label>
      <label class="f">What will you use Myo on?<select name="device"><option value="iphone">iPhone</option><option value="android">Android phone</option><option value="computer">Computer</option></select></label><label class="f">Who is it for?<select name="who"><option value="me">Me</option><option value="coach">Me and people I coach or train</option><option value="facility">A gym, clinic or studio</option><option value="other">Something else</option></select></label>
      <div class="hp" aria-hidden="true"><label>Website<input name="site" tabindex="-1" autocomplete="off"></label></div>
      <label class="ck"><input type="checkbox" name="adult"><span>I’m 18 or older</span></label><label class="ck"><input type="checkbox" name="agree"><span>Email me about the Myo beta. I can leave at any time.</span></label><p id="err" role="alert"></p><button>Join the waitlist</button>
      <p class="small">We use this only to run the beta, and never sell or share it. Please don’t send health details. <a href="privacy.html#waitlist">Privacy</a></p></form>`;
    const f = document.getElementById('f'), E = f.elements; E.device.value = guess;
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const email = E.email.value.trim(); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,24}$/i.test(email)) { say(TXT.email); E.email.focus(); return; } if (!E.adult.checked || !E.agree.checked) { say(TXT.agree); return; }
      const b = f.querySelector('button'); b.disabled = true; say(''); if (Date.now() - opened < 1500) await new Promise((r) => setTimeout(r, 1500));
      try { const r = await call('waitlist_join', { p_email: email, p_device: E.device.value, p_who: E.who.value, p_adult: true, p_agree: true, p_first_name: E.name.value, p_src: src, p_site: E.site.value }); if (r && r.status === 'ok') done(r.code); else { say(TXT[r && r.status] || TXT.net); b.disabled = false; } } catch (x) { say(TXT[x.message] || TXT.net); b.disabled = false; }
    });
  }
  function done(code) {
    const leave = `${home}#leave=${code}`, share = `${home}?src=friend`;
    box.innerHTML = `<h2 tabindex="-1" id="h">You’re on the list</h2><p>We’ll email you when your group is about to start. Until then there’s nothing to do.</p><div class="row"><a class="btn" href="./">Try the web version</a><button type="button" class="ghost" id="sh">Share with a friend</button></div><p class="small" id="m" role="status"></p>
      <p class="small"><b>Changed your mind?</b> Save this private link to remove yourself: <br><code>${esc(leave)}</code></p><div class="row"><button type="button" class="ghost" id="cp">Copy my private link</button></div><p class="small">Joined before with the same email? Use the link from the first time.</p>`;
    document.getElementById('h').focus(); const m = document.getElementById('m'), copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); m.textContent = ok; } catch { m.textContent = 'Couldn’t copy here. Select the text instead.'; } };
    document.getElementById('cp').addEventListener('click', () => copy(leave, 'Copied. Keep it to yourself.')); document.getElementById('sh').addEventListener('click', async () => { if (navigator.share) { try { await navigator.share({ title: 'Join the Myo beta', url: share }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } copy(share, 'Link copied.'); });
  }
  function leave(code) {
    box.innerHTML = `<h2>Leave the waitlist?</h2><p>This deletes your email and everything else on the list.</p><p id="err" role="alert"></p><div class="row"><button type="button" id="y">Remove me</button><a class="btn ghost" href="waitlist.html" id="n">Stay on the list</a></div>`;
    document.getElementById('y').addEventListener('click', async (e) => { e.target.disabled = true; try { await call('waitlist_leave', { p_code: code }); box.innerHTML = '<h2 tabindex="-1" id="h">Done</h2><p>If that link was yours, you’ve been removed and your details are deleted.</p>'; document.getElementById('h').focus(); } catch (x) { say(TXT[x.message] || TXT.net); e.target.disabled = false; } });
    document.getElementById('n').addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', home); box.innerHTML = '<h2>You’re still on the list</h2>'; });
  }
  // the first group's date shows until that morning, then the page goes back to its general wording by itself
  const FIRST = { until: new Date(2027, 0, 4), text: 'The first group starts Monday, January 4, with room for up to 40 people. More groups follow through 2027.' };
  const soon = document.getElementById('next'); if (soon && Date.now() < FIRST.until.getTime()) { soon.textContent = FIRST.text; soon.hidden = false; }
  const ask = document.getElementById('ask'), to = String(C.feedbackEmail || ''); if (ask && /^[^\s@<>"]+@[^\s@<>"]+$/.test(to)) { const a = document.createElement('a'); a.href = `mailto:${to}?subject=${encodeURIComponent('Question about the Myo beta')}`; a.textContent = 'Email us'; ask.append(' · Questions? ', a); }
  const route = (first) => { const m = /^#leave=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(location.hash); if (m) leave(m[1]); else if (first) form(); };
  route(true); addEventListener('hashchange', () => route(false));   // a private link opened while this page is already open
})();
