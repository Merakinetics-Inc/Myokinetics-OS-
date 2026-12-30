/* ═══ MYO — BETA PROGRAM: test missions, feedback and bug reports, and what is not live yet ═══
   Missions       · twelve things to try over three weeks, each linked to its page, ticked on this device
   Feedback       · a plain-text report (type, how much it gets in the way, the page, what happened, what was expected,
                    and, if left ticked, app diagnostics: version, build, browser, screen, page and this session's error
                    messages, never health data) handed to the member's own email app, or copied. Myo sends nothing.
                    The address comes from MYO_CONFIG.feedbackEmail (js/config.js); while it is empty the form copies.
   Not live yet   · read from the System page's readiness list, plus what beta testers should know
   The "Beta" chip next to the logo shows while OS.CHANNEL is 'beta' and opens this page with the page you were on
   already picked. Missions and a short list of the reports you wrote stay on this device (localStorage "myo-beta"). */
(function () {
  'use strict';
  const { esc, icon, pill } = OS;
  const KEY = 'myo-beta';
  const inbox = () => { const a = String((window.MYO_CONFIG || {}).feedbackEmail || '').trim(); return /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(a) ? a : ''; };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: lasts for this visit */ } };
  const data = () => { const d = read(); d.done = d.done && typeof d.done === 'object' ? d.done : {}; d.sent = Array.isArray(d.sent) ? d.sent : []; return d; };

  const MISSIONS = [
    { k: 'profile', w: 1, t: 'Set up your profile', go: 'profile', d: 'Add your age, height, weight and goals. Do the targets Myo shows make sense for you?' },
    { k: 'labs', w: 1, t: 'Add lab results', go: 'biology', d: 'Import a lab PDF or CSV, or type a few values. Check each one landed in the right place with the right unit.' },
    { k: 'today', w: 1, t: 'Do a daily check-in', go: 'today', d: 'Log mood, sleep and one meal. Come back tomorrow and see what changed.' },
    { k: 'train', w: 1, t: 'Log a workout', go: 'training', d: 'Log one session, then try Form check on one exercise with your camera.' },
    { k: 'connect', w: 2, t: 'Connect your data', go: 'connect', d: 'Import a wearable file, or allow phone health in the Myo app. Tell us what didn\'t connect.' },
    { k: 'body', w: 2, t: 'Explore your body', go: 'atlas', d: 'Open the body atlas and switch on Doctor mode. Does anything read wrong or confusing?' },
    { k: 'practice', w: 2, t: 'Finish one practice session', go: 'practice', d: 'Do a 10-minute session on Mind-body practice and rate your calm before and after.' },
    { k: 'coach', w: 2, t: 'Ask Coach about your data', go: 'coach', d: 'Ask one question about your own numbers. Was the answer useful, correct and safe?' },
    { k: 'unload', w: 3, t: 'Unload your head', go: 'unload', d: 'Write down everything on your mind, then do what Myo picks for today. Did it pick well, and did it feel lighter?' },
    { k: 'sos', w: 3, t: 'Check your emergency card', go: 'emergency', d: 'Open SOS and read your emergency card. Please don\'t place a call.' },
    { k: 'data', w: 3, t: 'Download your data', go: 'profile', d: 'Use Download my data and open the file. Skim the privacy policy.' },
    { k: 'install', w: 3, t: 'Install Myo', go: 'system', d: 'Add Myo to your home screen and open it once with no connection.' }
  ];
  const TYPES = [['bug', 'Something broke'], ['wrong', 'A number looks wrong'], ['confusing', 'Confusing'], ['idea', 'Idea'], ['praise', 'Something I liked']];
  const SEV = [['block', 'Blocks me'], ['annoying', 'Gets in the way'], ['minor', 'Minor']];
  const missions = () => MISSIONS.filter((m) => OS.views[m.go] && (!OS.canSee || OS.canSee(m.go)));
  const FB = { type: 'bug', sev: 'annoying', page: null, diag: true, sent: null, err: '' };
  let LAST = null;   // the page you were on before opening Beta
  window.addEventListener('hashchange', (e) => { try { const from = new URL(e.oldURL).hash.slice(1).split('?')[0]; if (from && from !== 'beta' && OS.views[from]) { LAST = from; if (OS.current !== 'beta') FB.page = null; } } catch { /* old browser */ } });

  function device() {
    const ua = navigator.userAgent || '', os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Unknown';
    const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
    const app = OS.native && OS.native.on ? ' · Myo app' : window.matchMedia && window.matchMedia('(display-mode: standalone)').matches ? ' · installed' : '';
    return `${os} · ${br}${app}`;
  }
  const title = (r) => (r && OS.views[r] ? OS.views[r].title : 'Not about one page');
  const typeTxt = (t) => (TYPES.find((x) => x[0] === t) || TYPES[0])[1];
  function report(f) {
    const errs = (OS.errors || []).slice(-5), sv = f.sev ? (SEV.find((x) => x[0] === f.sev) || SEV[1])[1] : null;
    const lines = ['Myo beta feedback', `Type: ${typeTxt(f.type)}`];
    if (sv) lines.push(`How much: ${sv}`);
    lines.push(`Page: ${title(f.page)}${f.page ? ` (${f.page})` : ''}`, '', 'What happened:', f.what || '', '');
    if (f.exp) lines.push('What I expected:', f.exp, '');
    if (f.diag) {
      lines.push('--- App diagnostics (no health data) ---', `Myo ${OS.VERSION} · build ${OS.BUILD} · ${OS.CHANNEL || 'release'}${OS.STORE ? ' · store build' : ''}`, `Device: ${device()}`,
        `Screen: ${window.innerWidth}×${window.innerHeight}`,
        `Online: ${navigator.onLine ? 'yes' : 'no'} · Saved to: ${(OS.Persist && OS.Persist.mode) || 'unknown'} · Sample data: ${OS.state && OS.state.sample ? 'yes' : 'no'}`,
        `Errors this session: ${(OS.errors || []).length}`);
      errs.forEach((e) => lines.push(` - ${String(e.at).slice(11, 19)} ${e.kind}: ${e.msg}${e.where ? ` (${e.where})` : ''}`));
    }
    return lines.join('\n');
  }
  const subject = (f) => `[Myo beta] ${typeTxt(f.type)}${f.sev === 'block' ? ' (blocks me)' : ''}: ${title(f.page)}`;

  function view() {
    const d = data(), M = missions(), done = M.filter((m) => d.done[m.k]).length, page = FB.page !== null ? FB.page : (LAST || ''), to = inbox();
    const pages = OS.order.filter((n) => OS.views[n] && OS.views[n].title && n !== 'beta' && (!OS.canSee || OS.canSee(n))).map((n) => [n, OS.views[n].title]).sort((a, b) => a[1].localeCompare(b[1]));
    const notLive = (OS.systemMvp ? OS.systemMvp() : []).filter(([, st, , r]) => st !== 'live' && (!r || OS.views[r]));
    const ST = { partial: ['warn', 'Being switched on'], sim: ['warn', 'Sample feed'], planned: ['muted', 'Planned'] };
    const chips = (act, list, cur, label) => `<div class="pr-chips" role="group" aria-label="${esc(label)}">${list.map(([v, l]) => `<button type="button" aria-pressed="${cur === v}" data-act="${act}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
    const weeks = [1, 2, 3].map((w) => `<div class="bt-week"><h3>Week ${w}</h3><ul class="bt-missions">${M.filter((m) => m.w === w).map((m) => `<li class="${d.done[m.k] ? 'done' : ''}">
        <label class="pr-check"><input type="checkbox" data-change="bt-done" data-k="${m.k}" ${d.done[m.k] ? 'checked' : ''}> <b>${esc(m.t)}</b></label>
        <span class="small block">${esc(m.d)}</span>
        <span class="row"><a class="btn ghost sm" href="#${m.go}">Open ${esc(title(m.go))}</a><button class="link small" data-act="bt-about" data-p="${m.go}">Report a problem</button></span></li>`).join('')}</ul></div>`).join('');
    const sentBox = to
      ? `<div class="banner" role="status"><strong>Your email app should now be open with the report.</strong> Send it from there. If nothing opened, copy the report and email it to <a href="mailto:${esc(to)}">${esc(to)}</a>.`
      : '<div class="banner" role="status"><strong>The report is copied.</strong> Paste it into a message to the Myo team, in the channel your beta invitation came from.';
    return `${OS.ui.head('Myo beta', 'Beta program', 'Thank you for testing Myo before launch. Work through the missions, tell us what breaks, confuses or delights you, and see what isn\'t live yet.',
      `<div class="hstat"><span>Missions</span><b class="num">${done}/${M.length}</b></div><div class="hstat"><span>Build</span><b class="num">${esc(OS.VERSION)} · ${OS.BUILD}</b></div>`)}
      <div class="grid g-2-1">
        <section class="card bt-form" id="bt-form"><div class="card-h"><h2>Send feedback</h2><span class="muted small">${to ? 'Goes through your own email app' : 'Copied for you to send'}</span></div>
          ${FB.sent ? `${sentBox}<div class="row"><button class="btn sm" data-act="bt-copy">Copy the report again</button><button class="btn ghost sm" data-act="bt-new">Write another</button></div></div>`
            : `<form data-submit="bt-send" class="stack-sm" novalidate>
            <div class="pr-opt"><span class="small muted">What kind of feedback?</span>${chips('bt-type', TYPES, FB.type, 'Kind of feedback')}</div>
            <label class="field" for="bt-page"><span>Which page?</span><select id="bt-page" name="page"><option value="">Not about one page</option>${pages.map(([n, t]) => `<option value="${n}" ${page === n ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
            <label class="field" for="bt-what"><span>What happened?</span><textarea id="bt-what" name="what" rows="4" maxlength="1200" required placeholder="What you did, and what you saw. Steps to repeat it help a lot."></textarea></label>
            <label class="field" for="bt-exp"><span>What did you expect? (optional)</span><textarea id="bt-exp" name="exp" rows="2" maxlength="600"></textarea></label>
            ${FB.type === 'praise' || FB.type === 'idea' ? '' : `<div class="pr-opt"><span class="small muted">How much does it get in your way?</span>${chips('bt-sev', SEV, FB.sev, 'How much it gets in your way')}</div>`}
            <label class="pr-check"><input type="checkbox" name="diag" ${FB.diag ? 'checked' : ''}> Include app diagnostics: version, browser, screen size and error messages from this session. Never your health data.</label>
            ${FB.err ? `<p class="small bt-err" role="alert">${esc(FB.err)}</p>` : ''}
            <div class="row"><button class="btn">${icon('send', 15)} ${to ? 'Open in my email app' : 'Copy the report'}</button>${to ? '<button type="button" class="btn ghost" data-act="bt-copy-form">Copy instead</button>' : ''}</div>
            <p class="fine">You see the whole report before you send it.${to ? ' Add a screenshot in your email app if it helps.' : ''} Please don't include anyone else's health details.</p></form>`}
        </section>
        <div class="stack">
          <section class="card"><div class="card-h"><h2>Does Myo fit your life?</h2></div><p class="small">After a week or two, take the two-minute survey: what Myo does for you, what to fix, and a review if you like. It’s anonymous unless you choose to be quoted.</p><a class="btn sm" href="${OS.STORE ? 'https://merakinetics-inc.github.io/Myokinetics-OS-/' : ''}survey.html?v=${esc(OS.VERSION)}"${OS.STORE ? ' target="_blank" rel="noopener"' : ''}>Take the survey</a></section>
          ${OS.STORE ? '' : `<section class="card"><div class="card-h"><h2>Know someone who’d like Myo?</h2></div><p class="small">We’re inviting people in small groups through 2027. <a href="waitlist.html?src=friend">Send them the waitlist</a>.</p></section>`}
          <section class="card"><div class="card-h"><h2>How the beta works</h2></div>
            <ul class="small bt-how"><li>A round runs about three weeks, four missions a week.</li><li>The team reads every report each week and fixes what blocks people first.</li>
              <li>Choose <b>Blocks me</b> if you can't sign in, data is lost, the app freezes, or a health number or warning looks wrong.</li>
              <li>Pages may move or change between beta builds. Your data stays yours: download it any time from your profile.</li>
              <li>Health numbers in Myo are estimates and screening results, never a diagnosis. In an emergency, call your local emergency number.</li></ul></section>
          ${d.sent.length ? `<section class="card"><div class="card-h"><h2>Reports you wrote</h2><span class="muted small">On this device</span></div>
            <ul class="bt-sent small">${d.sent.slice(-5).reverse().map((x) => `<li><span class="num muted">${esc(String(x.at).slice(0, 10))}</span> <b>${esc(typeTxt(x.type))}</b> · ${esc(title(x.page))}<span class="block muted">${esc(x.what)}</span></li>`).join('')}</ul></section>` : ''}
        </div>
      </div>
      <section class="card"><div class="card-h"><h2>Missions</h2><span class="muted small">${done} of ${M.length} done</span></div>
        <span class="pr-meter"><i style="width:${M.length ? Math.round((done / M.length) * 100) : 0}%"></i></span>
        <div class="bt-weeks">${weeks}</div></section>
      <section class="card"><div class="card-h"><h2>Not live yet</h2><span class="muted small">So you know what to expect</span></div>
        <ul class="bt-nl">${notLive.map(([n, st, desc, r]) => `<li><b>${r && OS.views[r] ? `<a href="#${r}">${esc(n)}</a>` : esc(n)}</b> ${pill(...(ST[st] || ST.planned))}<span class="small block">${esc(desc)}</span></li>`).join('')}
          <li><b>Sample data</b> ${pill('muted', 'By design')}<span class="small block">Until you add your own, some pages show sample numbers marked as a sample. They give way as your own data arrives.</span></li></ul></section>`;
  }

  OS.register('beta', { title: 'Beta program', icon: 'check', render: view });

  function readForm(f) { return { type: FB.type, sev: FB.type === 'praise' || FB.type === 'idea' ? null : FB.sev, page: f.elements.page.value || null, what: f.elements.what.value.trim(), exp: f.elements.exp.value.trim(), diag: f.elements.diag.checked }; }
  async function copy(text) { try { await navigator.clipboard.writeText(text); OS.toast('Report copied'); return true; } catch { OS.toast("Couldn't copy here. Select the text and copy it yourself."); return false; } }
  // keep typed text across the re-render a change of type causes
  let draft = null;
  function keepForm() { const f = document.querySelector('form[data-submit="bt-send"]'); if (f) draft = { page: f.elements.page.value, what: f.elements.what.value, exp: f.elements.exp.value, diag: f.elements.diag.checked }; }
  function restoreForm() { const f = document.querySelector('form[data-submit="bt-send"]'); if (!f || !draft) return; f.elements.page.value = draft.page; f.elements.what.value = draft.what; f.elements.exp.value = draft.exp; f.elements.diag.checked = draft.diag; FB.diag = draft.diag; draft = null; }
  OS.act('bt-type', (el) => { FB.type = el.dataset.v; keepForm(); OS.render(); restoreForm(); });
  OS.act('bt-sev', (el) => { FB.sev = el.dataset.v; document.querySelectorAll('[data-act="bt-sev"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === FB.sev))); });
  OS.act('bt-send', (f) => {
    const r = readForm(f);
    if (r.what.length < 5) { FB.err = 'Please describe what happened in a few words.'; keepForm(); OS.render(); restoreForm(); const w = document.getElementById('bt-what'); if (w) w.focus(); return; }
    FB.err = ''; FB.diag = r.diag; FB.page = r.page || '';
    const body = report(r), to = inbox(), d = data();
    d.sent.push({ at: new Date().toISOString(), type: r.type, sev: r.sev, page: r.page, what: r.what.slice(0, 140) }); d.sent = d.sent.slice(-50); write(d);
    FB.sent = `${subject(r)}\n\n${body}`;
    if (to) {
      const a = document.createElement('a'); a.href = `mailto:${to}?subject=${encodeURIComponent(subject(r))}&body=${encodeURIComponent(body.length > 1900 ? `${body.slice(0, 1900)}\n…` : body)}`; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    } else copy(FB.sent);
    OS.render();
  });
  OS.act('bt-copy', () => { if (FB.sent) copy(FB.sent); });
  OS.act('bt-copy-form', () => { const f = document.querySelector('form[data-submit="bt-send"]'); if (!f) return; const r = readForm(f); if (r.what.length < 5) { OS.toast('Describe what happened first.'); return; } copy(`${subject(r)}\n\n${report(r)}`); });
  OS.act('bt-new', () => { FB.sent = null; FB.err = ''; OS.render(); });
  OS.act('bt-about', (el) => { FB.page = el.dataset.p; FB.type = 'bug'; FB.sent = null; OS.render(); const f = document.getElementById('bt-form'); if (f) { f.scrollIntoView({ block: 'start', behavior: 'smooth' }); const w = document.getElementById('bt-what'); if (w) w.focus({ preventScroll: true }); } });
  OS.change('bt-done', (el) => { const d = data(); if (el.checked) d.done[el.dataset.k] = new Date().toISOString().slice(0, 10); else delete d.done[el.dataset.k]; write(d); OS.render(); });

  // the Beta chip beside the logo
  function chip() {
    if (OS.CHANNEL !== 'beta' || document.querySelector('.beta-chip')) return;
    const logo = document.querySelector('.hdr .logo'); if (!logo) return;
    const a = document.createElement('a'); a.className = 'beta-chip'; a.href = '#beta'; a.textContent = 'Beta'; a.title = 'Beta program: missions and feedback'; a.setAttribute('aria-label', 'Beta program: missions and feedback');
    logo.insertAdjacentElement('afterend', a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chip); else chip();

  OS.beta = {
    MISSIONS, read: () => data(), report, inbox,
    status() { const d = data(), M = missions(), n = M.filter((m) => d.done[m.k]).length; return n ? [`${n} of ${M.length} missions done`, n === M.length ? 'good' : 'muted'] : ['Missions and feedback', 'muted']; }
  };
})();
