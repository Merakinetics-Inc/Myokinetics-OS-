/* ═══ MYO — GET STARTED: the introduction, how you sign in, and setup, from simple to complex ═══
   First open lands here (js/boot.js). One step at a time, in this order:
     0 Welcome    what Myo is, how it works, and a ladder of ways to use it, simplest first:
                    look   explore the sample member; nothing about you, no sign-in
                    device just me, on this device; no account, no email
                    account me, on all my devices; a one-time code by email (js/auth.js)
                    org    with my club, clinic or hospital, as a member or as staff
     1 Account    (account and org) sign in with an email code
     2 Organization (org) who you are there, what kind of place it is, and the tools for it
     3 About you  basic details, every one optional, each saying why Myo asks
     4 Labs       skip · type a few · upload a report · connect a health record
     5 Medical records  nothing to add · a quick list · the full history · import from a health record
     6 More       wearables, how you live, goals, care team, analytics: when you need them
     7 Done       what Myo has, where each part is kept, and the next rung up
   Choice and control: on account rungs, basic details, lab results and medical history each stay on this
   device or sync to the member's private account (OS.privacy in js/record.js strips device-only parts from
   every copy that leaves the device). Setup progress is kept in this browser (localStorage myo-setup); the
   rung chosen is mirrored into the member's state as s.access. */
(function () {
  'use strict';
  const { esc, icon, pill, dayKey } = OS;
  const KEY = 'myo-setup';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; } };
  const S = Object.assign({ step: 'intro', level: '', labMode: '', recMode: '', units: 'metric', draft: null }, load());
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ step: S.step, level: S.level, labMode: S.labMode, recMode: S.recMode, units: S.units })); } catch { /* memory only */ } };

  /* ── the ladder: simplest first ── */
  const LEVELS = [
    { k: 'look', n: 1, t: 'Look around first', sub: 'No details, no sign-in', d: 'Explore Myo with a sample member. Nothing about you is asked or saved.', gets: ['Every page, with example data', 'Start with your own data whenever you like'] },
    { k: 'device', n: 2, t: 'Just me, on this device', sub: 'No account, no email', d: 'Myo keeps what you enter in this browser only. Nobody else can see it, including us.', gets: ['Your own scores and daily plan', 'Labs and medical history read on this device', 'Add an account later without losing anything'], rec: true },
    { k: 'account', n: 3, t: 'Me, on all my devices', sub: 'An email code, no password', d: 'Sign in with a one-time code so Myo follows you to your phone and computer. You choose what syncs.', gets: ['Everything on rung 2', 'Sync to a private account only you can read', 'Oura and WHOOP sync'] },
    { k: 'org', n: 4, t: 'With my club, clinic or hospital', sub: 'For members and staff', d: 'For wellness clubs, gyms, clinics, hospitals and longevity programs: bring records in, share with your team, or run Myo for your members.', gets: ['Everything on rung 3', 'Connect a hospital record, share with your coach or clinician', 'Staff tools for organizations'] }
  ];
  const lvl = (k) => LEVELS.find((l) => l.k === k) || null;
  const STEP_T = { intro: 'Welcome', account: 'Sign in', org: 'Organization', basics: 'About you', labs: 'Labs', records: 'Medical records', more: 'Add more', done: 'Done' };
  const flow = (level) => level === 'look' ? ['intro'] : level === 'device' ? ['intro', 'basics', 'labs', 'records', 'more', 'done']
    : level === 'org' ? ['intro', 'account', 'org', 'basics', 'labs', 'records', 'more', 'done'] : ['intro', 'account', 'basics', 'labs', 'records', 'more', 'done'];
  const synced = () => S.level === 'account' || S.level === 'org';
  const signedIn = () => !!(OS.auth && OS.auth.user) || OS.Persist.mode === 'account' || OS.Persist.mode === 'cloud';
  const IN_CLAUDE = !!(window.claude && window.claude.use);

  /* ── what the member has so far ── */
  const rec = (s) => (OS.record ? OS.record.R(s) : { labs: {}, hist: { conditions: [], meds: [], allergies: [], procedures: [], family: [], vaccines: [] }, localOnly: false });
  function have(s) {
    const p = s.profile || {}, R = rec(s), h = R.hist;
    const labs = (s.markers || []).filter((m) => OS.hasValue(m)).length + Object.keys(R.labs || {}).filter((k) => (R.labs[k] || []).length).length;
    const items = ['conditions', 'meds', 'allergies', 'procedures', 'family', 'vaccines'].reduce((a, k) => a + ((h[k] || []).length), 0);
    const W = s.wear || {}, wear = ((OS.wear && OS.wear.KEYS) || ['oura', 'whoop']).some((k) => W[k] && W[k].days && W[k].days.length);
    return { basics: !p.unset || !!p.name, labs, items, reviewed: !!h.reviewed, wear };
  }
  const consent = (s) => s.consent || {};
  const where = (s, k) => (k === 'records' ? (rec(s).localOnly ? 'device' : 'sync') : consent(s)[k] === 'device' ? 'device' : 'sync');

  /* ── pieces ── */
  const f = (id, label, input, why = '') => `<label class="field" for="${id}"><span>${label}</span>${input}${why ? `<small class="su-why">${esc(why)}</small>` : ''}</label>`;
  function stepper(st) {
    const L = flow(S.level), i = L.indexOf(st);
    if (!S.level || L.length < 2) return '';
    return `<ol class="su-steps" aria-label="Setup steps">${L.map((k, n) => `<li class="${n < i ? 'is-done' : n === i ? 'is-on' : ''}" ${n === i ? 'aria-current="step"' : ''}>${n < i ? `<button class="link" data-act="su-go" data-to="${k}">${esc(STEP_T[k])}</button>` : `<span>${esc(STEP_T[k])}</span>`}</li>`).join('')}</ol>`;
  }
  function nav(st, opts = {}) {
    const L = flow(S.level), i = L.indexOf(st), prev = L[i - 1], next = L[i + 1];
    return `<div class="su-nav">${prev ? `<button class="btn ghost" data-act="su-go" data-to="${prev}">Back</button>` : '<span></span>'}
      <span class="row">${opts.skip && next ? `<button class="link small" data-act="su-go" data-to="${next}">Skip for now</button>` : ''}${next ? `<button class="btn" data-act="su-go" data-to="${next}">${esc(opts.nextLabel || 'Continue')}</button>` : ''}</span></div>`;
  }
  const storeToggle = (s, k, what) => synced() ? `<label class="rc-switch su-store" for="su-store-${k}"><input id="su-store-${k}" type="checkbox" ${k === 'records' ? 'data-change="rc-local"' : `data-change="su-store" data-k="${k}"`} ${where(s, k) === 'device' ? 'checked' : ''}><span><b>Keep my ${what} on this device only</b><span class="small muted block">${where(s, k) === 'device' ? `On: your ${what} never leave this device, even when you're signed in. They won't appear on your other devices.` : `Off: your ${what} sync to your private account, which only you can read.`}</span></span></label>` : '';
  const card = (inner, cls = '') => `<section class="card su-card ${cls}">${inner}</section>`;

  /* ── 0 Welcome: what Myo is, and the ladder ── */
  function intro(s) {
    const pl = OS.onboard && OS.onboard.plan ? OS.onboard.plan() : null;
    return `<section class="su-hero"><p class="eyebrow">Welcome to Myo</p><h1>Your body's operating system, on your terms</h1>
        <p class="su-lead">Myo reads what you choose to give it (basic details, lab results, medical records, wearables) and turns it into scores and a daily plan. Start as simply as you like and add more only when you need it.</p>
        <ul class="su-promise"><li>${icon('lock', 16)}<span>Every detail is optional, and you choose where each part is kept.</span></li><li>${icon('check', 16)}<span>Start without an account. Add one later and keep everything.</span></li><li>${icon('shield', 16)}<span>For wellness, not diagnosis. Myo never starts, stops or doses medicines.</span></li></ul>
        ${pl ? `<p class="small">Your first week from the start page is ready. <a href="#welcome">See your week</a></p>` : ''}</section>
      <section aria-labelledby="su-how"><h2 id="su-how" class="su-h2">How would you like to use Myo?</h2><p class="small muted">From simplest to most connected. You can move up or down any time from Profile.</p>
        <ol class="su-ladder">${LEVELS.map((L) => `<li class="su-rung ${S.level === L.k ? 'is-on' : ''} ${L.rec ? 'is-rec' : ''}"><button class="su-rung-b" data-act="su-level" data-l="${L.k}" aria-pressed="${S.level === L.k}">
          <span class="su-rung-n num" aria-hidden="true">${L.n}</span><span class="su-rung-t"><b>${esc(L.t)}</b><span class="small muted">${esc(L.sub)}${L.rec ? ' · good place to start' : ''}</span></span>
          <span class="su-rung-d small">${esc(L.d)}</span><ul class="su-gets">${L.gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></button></li>`).join('')}</ol>
        <p class="fine">${esc(OS.TERMS)} Choosing a way to use Myo means you are 18 or over and agree to this and to the <a href="terms.html">terms</a> and <a href="privacy.html">privacy policy</a>.</p>
        ${s.sample ? '<p class="fine">Rungs 2 to 4 start an empty Myo with your own data; the sample member is cleared from this device. You can bring it back from Profile.</p>' : ''}</section>`;
  }

  /* ── 1 Sign in ── */
  function account(s) {
    const u = OS.auth && OS.auth.user;
    const head = `<div class="card-h"><h2>${u || OS.Persist.mode === 'account' ? 'You’re signed in' : 'Sign in with an email code'}</h2>${pill(signedIn() ? 'good' : 'muted', signedIn() ? 'Signed in' : 'Not yet')}</div>`;
    const body = IN_CLAUDE ? `<p class="small">Inside Claude, Myo already saves to your Claude account, privately. Continue to set up.</p>`
      : `<p class="small">No password: Myo emails you a code, and the same code creates your account the first time. Already have an account? Sign in the same way and your data comes back.</p>${OS.auth ? OS.auth.card({ compact: true }) : '<p class="small muted">Sign-in isn’t available in this version of Myo.</p>'}`;
    return card(head + body) + `<p class="fine">Prefer not to sign in? <button class="link small" data-act="su-level" data-l="device">Use Myo on this device only</button> instead. You can add an account later.</p>` + nav('account', { nextLabel: signedIn() ? 'Continue' : 'Continue without signing in' });
  }

  /* ── 2 Organization ── */
  const ORG_TYPES = [['club', 'Wellness club or gym'], ['clinic', 'Clinic or practice'], ['hospital', 'Hospital or health system'], ['program', 'Longevity or performance program'], ['employer', 'Employer or insurer'], ['other', 'Something else']];
  function org(s) {
    const O = s.org || {}, staff = O.rel === 'staff', role = OS.roles && OS.roles.role ? OS.roles.role : 'member';
    const form = `<form data-submit="su-org" class="stack-sm"><fieldset class="su-choice"><legend>You are</legend>
        <label><input type="radio" name="rel" value="member" ${O.rel !== 'staff' ? 'checked' : ''}> A member, client or patient</label>
        <label><input type="radio" name="rel" value="staff" ${staff ? 'checked' : ''}> Staff: a coach, clinician or manager</label></fieldset>
      <div class="form-grid">${f('su-org-type', 'What kind of place is it?', `<select id="su-org-type" name="type"><option value="">Choose…</option>${ORG_TYPES.map(([v, l]) => `<option value="${v}" ${O.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('su-org-name', 'Its name (optional)', `<input id="su-org-name" name="name" maxlength="80" value="${esc(O.name || '')}" autocomplete="organization">`, 'Kept with your Myo so you remember where it came from. Myo doesn’t contact them.')}</div>
      <button class="btn sm">Save</button></form>`;
    const memberTools = [['adopt', 'Bring in your hospital or clinic record', 'Connect a health record that uses SMART on FHIR, or import a FHIR file.', 'link'], ['report', 'Share a summary with your coach or clinician', 'A printable summary you choose to hand over.', 'report'], ['care', 'Care team and visits', 'Your team, appointments and visit prep in one calendar.', 'calendar'], ['wearables', 'Your club’s devices and your wearables', 'Oura, WHOOP and phone health feed your daily readiness.', 'wearable'], ['connect', 'Let them log sessions into your Myo', 'Integrations › API: create a key that can only add sessions, give it to them, revoke it any time.', 'link']];
    const staffTools = [['ptbiz', 'Trainer business', 'For personal trainers: clients, bookings, a session log, packages and money.', 'ptbiz'], ['facility', 'Facility OS', 'Your recovery suite, member safety screens, sessions sent to members’ own Myo, and every integration for your kind of facility.', 'work'], ['adopt', 'Myo for organizations', 'Markets, the data standards each one asks for, record connect and export, and the pilot kit.', 'work'], ['consult', 'Longevity consulting', 'Grade your program’s tests, run the member journey, check outcomes and claims.', 'consult'], ['cases', 'Case assessment', 'Assess a member step by step, with sources. Coach role or higher.', 'cases'], ['academy', 'Myo Academy', 'Staff training and a certificate. Coach role or higher.', 'academy']];
    const tools = (L) => `<ul class="su-tools">${L.map(([r, t, d, ic]) => `<li><a href="#${r}"${r === 'connect' ? ' data-act="su-api"' : ''}><span class="su-ic">${icon(ic, 18)}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span></a></li>`).join('')}</ul>`;
    const roleNote = staff ? `<div class="banner" role="note"><strong>Your Myo role: ${esc((OS.roles && OS.roles.LABEL && OS.roles.LABEL[role]) || 'Member')}.</strong> ${role === 'member' ? `Coach and clinician tools open once a Myo admin gives your account a staff role. Send them the email you signed in with${OS.auth && OS.auth.user && OS.auth.user.email ? ` (${esc(OS.auth.user.email)})` : ''}; they set it on Profile under Staff roles.` : 'Your staff tools are open.'}</div>` : '';
    return card(`<div class="card-h"><h2>Your club, clinic or hospital</h2></div>${form}`)
      + (O.rel ? card(`<div class="card-h"><h2>${staff ? 'Tools for running Myo with your members' : 'What you can do with them'}</h2></div>${roleNote}${tools(staff ? staffTools : memberTools)}
        <p class="fine">${staff ? 'One organization account that holds all your members isn’t in Myo yet. Today each member keeps their own Myo and chooses what to share with you. Ask about a pilot from the Pilot kit.' : 'Myo doesn’t link your account to an organization automatically. You choose what to share, each time.'}</p>`) : '')
      + nav('org', { skip: true });
  }

  /* ── 3 About you ── */
  const GOALS = [['cut', 'Lose fat'], ['recomp', 'Get fitter and healthier'], ['gain', 'Build muscle']];
  const ACT = [[1.375, 'Light: mostly sitting'], [1.55, 'Moderate: on my feet or training 3 days a week'], [1.725, 'High: training most days'], [1.9, 'Athlete']];
  function basics(s) {
    const p = s.profile, D = S.draft || {}, set = !p.unset, us = S.units === 'us', F = p.filled || {};
    const v = (k, cur) => (D[k] != null ? D[k] : (set || F[k]) && cur != null ? cur : '');
    const cm = v('h', p.heightCm), kg = v('w', p.weightKg);
    const ftIn = cm !== '' ? [Math.floor(cm / 30.48), Math.round((cm / 2.54) % 12)] : ['', ''];
    const tg = !p.unset ? OS.targets(p) : null;
    const sexV = D.sex != null ? D.sex : p.sexUnset || p.unset ? '' : p.sex;
    return card(`<div class="card-h"><h2>About you</h2><span class="muted small">Every field is optional</span></div>
      <p class="small">Fill in only what you’re happy to share. Each answer says what Myo uses it for. Leave any blank and Myo uses a neutral adult default until you add it.</p>
      <div class="seg sm su-units" role="group" aria-label="Units"><button class="${us ? '' : 'on'}" data-act="su-units" data-u="metric" aria-pressed="${!us}">cm and kg</button><button class="${us ? 'on' : ''}" data-act="su-units" data-u="us" aria-pressed="${us}">feet and pounds</button></div>
      <form data-submit="su-basics" class="form-grid su-basics" id="su-basics">
        ${f('su-name', 'What should Myo call you?', `<input id="su-name" name="name" autocomplete="nickname" maxlength="40" placeholder="A first name or nickname" value="${esc(D.name != null ? D.name : p.name || '')}">`, 'Only used to greet you. A nickname is fine.')}
        ${f('su-age', 'Age', `<input id="su-age" name="age" type="number" inputmode="numeric" min="18" max="110" value="${esc(v('age', p.age))}">`, 'Sets reference ranges and your biological-age comparisons.')}
        <fieldset class="su-choice su-sex"><legend>Sex, for reference ranges</legend>
          ${[['F', 'Female'], ['M', 'Male'], ['', 'Not now']].map(([k, l]) => `<label><input type="radio" name="sex" value="${k}" ${sexV === k ? 'checked' : ''}> ${l}</label>`).join('')}
          <small class="su-why">Some lab ranges and calorie targets differ by sex. Until you choose, Myo uses the male ranges; change it any time.</small></fieldset>
        ${us ? `<div class="su-pair">${f('su-ft', 'Height, feet', `<input id="su-ft" name="ft" type="number" inputmode="numeric" min="3" max="8" value="${esc(D.ft != null ? D.ft : ftIn[0])}">`)}${f('su-in', 'inches', `<input id="su-in" name="in" type="number" inputmode="numeric" min="0" max="11" value="${esc(D.in != null ? D.in : ftIn[1])}">`)}</div>
          ${f('su-lb', 'Weight (lb)', `<input id="su-lb" name="lb" type="number" inputmode="decimal" step="0.5" min="60" max="770" value="${esc(D.lb != null ? D.lb : kg !== '' ? Math.round(kg * 2.20462) : '')}">`, 'Height and weight set your calorie and protein targets.')}`
          : `${f('su-h', 'Height (cm)', `<input id="su-h" name="h" type="number" inputmode="numeric" min="90" max="250" value="${esc(cm)}">`)}${f('su-w', 'Weight (kg)', `<input id="su-w" name="w" type="number" inputmode="decimal" step="0.1" min="25" max="350" value="${esc(kg)}">`, 'Height and weight set your calorie and protein targets.')}`}
        ${f('su-goal', 'Main goal', `<select id="su-goal" name="goal">${GOALS.map(([k, l]) => `<option value="${k}" ${(D.goal || p.goal) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${f('su-act', 'How active you are', `<select id="su-act" name="act">${ACT.map(([k, l]) => `<option value="${k}" ${Number(D.act || p.activity) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        <div class="form-end"><button class="btn">Save</button></div></form>
      ${tg ? `<p class="su-result" role="status">${icon('check', 16)} Your daily targets: <b class="num">${OS.fmt(tg.kcal)} kcal</b> and <b class="num">${tg.p} g protein</b>.</p>` : ''}
      ${storeToggle(s, 'basics', 'basic details')}`) + nav('basics', { skip: true });
  }

  /* ── 4 Labs ── */
  const QUICK = ['ldl', 'hdl', 'tg', 'apob', 'a1c', 'glu', 'crp', 'vitd', 'ferr', 'tsh'];
  function labs(s) {
    const H = have(s), m = S.labMode;
    const opts = [['none', 'I don’t have any yet', 'Skip for now. Any recent blood test works later, even an old one.'], ['type', 'Type a few numbers', 'The ten results that move your scores most.'], ['upload', 'Upload a report', 'A PDF, CSV or pasted text, read on this device.'], ['connect', 'Connect a health record', 'From a hospital or clinic portal that uses SMART on FHIR.']];
    let body = '';
    if (m === 'none') body = `<p class="small">That’s fine. Myo works without labs: readiness, training, food and life still score. When you have a blood test, come back here or open the <a href="#record">Health record</a>.</p>`;
    if (m === 'type') {
      const rows = QUICK.map((id) => (s.markers || []).find((x) => x.id === id)).filter(Boolean);
      body = `<form data-submit="rc-save" class="rc-form"><ul class="rc-list su-quick">${rows.map((x) => `<li class="rc-row"><div class="rc-name"><b>${esc(x.name)}</b><span class="muted small">${esc(x.unit)}${OS.hasValue(x) ? ` · now ${esc(x.value)}` : ''}</span></div><label class="sr" for="rc-in-${x.id}">${esc(x.name)}</label><input id="rc-in-${x.id}" class="rc-in" name="${x.id}" type="number" step="any" inputmode="decimal" placeholder="value"></li>`).join('')}</ul>
        <div class="row rc-foot">${f('rc-d', 'Date of the blood draw', `<input id="rc-d" name="d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Save results</button></div></form>
        <p class="fine">Type only the ones you have. More panels (hormones, thyroid, kidney, blood count) are in the <a href="#record">Health record</a>.</p>`;
    }
    if (m === 'upload') body = `<form data-submit="labs-import" class="stack-sm"><label class="field" for="rc-lab-file"><span>Lab report (PDF, CSV or text)</span><input id="rc-lab-file" type="file" accept=".pdf,.csv,.txt,text/plain,application/pdf" data-change="labs-file"></label>
        <label class="field" for="labs-text"><span>Or paste rows, one per line: name, value</span><textarea id="labs-text" rows="5" placeholder="LDL cholesterol, 118&#10;HbA1c, 5.4&#10;Vitamin D, 32"></textarea></label>
        ${f('rc-lab-d', 'Date of the blood draw', `<input id="rc-lab-d" type="date" max="${dayKey()}" value="${dayKey()}">`)}<button class="btn">Import</button></form>
        <p class="fine">The file is read in this browser; it isn’t uploaded anywhere. Check the rows Myo found before you import.</p>`;
    if (m === 'connect') body = `<p class="small">Many hospital and clinic portals let you share your record with an app through SMART on FHIR. Myo asks the portal for read-only access to your results and history; you sign in on the portal’s own page, and can revoke access there.</p>
        <a class="btn ghost sm" href="#adopt" data-act="su-adopt">Connect a health record</a>`;
    return card(`<div class="card-h"><h2>Lab results</h2>${H.labs ? pill('good', `${H.labs} result${H.labs === 1 ? '' : 's'}`) : pill('muted', 'None yet')}</div>
      <p class="small">Labs give Myo your biology score and the plan built from it. Pick the simplest way that works for you.</p>
      <div class="su-opts" role="group" aria-label="How to add labs">${opts.map(([k, t, d]) => `<button class="su-opt ${m === k ? 'is-on' : ''}" data-act="su-labmode" data-m="${k}" aria-pressed="${m === k}"><b>${esc(t)}</b><span class="small muted">${esc(d)}</span></button>`).join('')}</div>
      ${body ? `<div class="su-body">${body}</div>` : ''}
      ${storeToggle(s, 'labs', 'lab results')}
      <p class="fine">A result outside a range is a reason to talk to a clinician, not a diagnosis. Myo pauses plans for any result outside the range it plans around.</p>`) + nav('labs', { skip: true });
  }

  /* ── 5 Medical records ── */
  const QUICK_COND = ['High blood pressure', 'High cholesterol', 'Prediabetes', 'Type 2 diabetes', 'Asthma', 'Underactive thyroid', 'Sleep apnea', 'Depression', 'Anxiety', 'Migraine', 'IBS', 'Osteoarthritis'];
  function records(s) {
    const H = have(s), R = rec(s), h = R.hist, m = S.recMode;
    const opts = [['none', 'Nothing to add', 'No conditions, medicines or allergies to note.'], ['quick', 'A quick list', 'Conditions, medicines and allergies in a minute.'], ['full', 'My full history', 'Add surgery, family history and vaccines too.'], ['import', 'Import from a health record', 'From a hospital or clinic portal, or a FHIR file.']];
    const list = (k, show) => (h[k] || []).length ? `<ul class="rc-items">${h[k].map((x) => `<li><span>${esc(show(x))}</span><button class="lb-del" data-act="rc-del" data-k="${k}" data-id="${esc(x.id)}" aria-label="Remove">${icon('x', 12)}</button></li>`).join('')}</ul>` : '';
    let body = '';
    if (m === 'none') body = `<p class="small">Noted. Mark it reviewed so Myo knows the list is empty on purpose, not missing.</p><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed' : 'Mark as reviewed'}</button>`;
    if (m === 'quick') body = `<div class="su-rec"><h3>Conditions</h3>${list('conditions', (x) => x.name + (x.status === 'resolved' ? ' · resolved' : ''))}
        <div class="chips rc-chips">${QUICK_COND.filter((c) => !h.conditions.some((x) => x.name === c)).map((c) => `<button class="chip-btn" data-act="rc-quick" data-v="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>
        <form data-submit="rc-add" data-k="conditions" class="rc-add">${f('su-c-name', 'Another condition', '<input id="su-c-name" name="name" maxlength="80" required>')}<input type="hidden" name="since" value=""><input type="hidden" name="status" value="active"><button class="btn ghost sm">Add</button></form></div>
      <div class="su-rec"><h3>Medicines you take</h3>${list('meds', (x) => x.name + (x.dose ? ` · ${x.dose}` : ''))}
        <form data-submit="rc-add" data-k="meds" class="rc-add">${f('su-m-name', 'Medicine', '<input id="su-m-name" name="name" maxlength="80" required>')}${f('su-m-dose', 'As on the label', '<input id="su-m-dose" name="dose" maxlength="80">')}<input type="hidden" name="why" value=""><button class="btn ghost sm">Add</button></form></div>
      <div class="su-rec"><h3>Allergies</h3>${list('allergies', (x) => x.what + (x.reaction ? ` · ${x.reaction}` : ''))}
        <form data-submit="rc-add" data-k="allergies" class="rc-add">${f('su-a-what', 'Allergic to', '<input id="su-a-what" name="what" maxlength="80" required>')}${f('su-a-re', 'Reaction', '<input id="su-a-re" name="reaction" maxlength="80">')}<button class="btn ghost sm">Add</button></form></div>
      <div class="row"><button class="btn sm" data-act="rc-reviewed">${h.reviewed ? 'Reviewed again today' : 'That’s everything: mark reviewed'}</button></div>
      <p class="fine">Myo keeps medicines for your medical ID and visit sheet. It never suggests starting, stopping or changing one.</p>`;
    if (m === 'full') body = `<p class="small">The Health record has every list: conditions, surgery and procedures, medicines, allergies, family history and vaccines, plus how you live and what you were born with.</p><button class="btn ghost sm" data-act="su-record" data-t="hist">Open my full medical history</button>`;
    if (m === 'import') body = `<p class="small">Connect a portal that uses SMART on FHIR, or import a FHIR file you downloaded from it. You see what Myo found before anything is saved.</p><a class="btn ghost sm" href="#adopt" data-act="su-adopt">Import from a health record</a>`;
    return card(`<div class="card-h"><h2>Medical records</h2>${H.items ? pill('good', `${H.items} item${H.items === 1 ? '' : 's'}`) : H.reviewed ? pill('good', 'Reviewed') : pill('muted', 'Not yet')}</div>
      <p class="small">Conditions, medicines and allergies keep your medical ID current and keep Myo’s plans safe for you. Share as much or as little as you like.</p>
      <div class="su-opts" role="group" aria-label="How to add medical records">${opts.map(([k, t, d]) => `<button class="su-opt ${m === k ? 'is-on' : ''}" data-act="su-recmode" data-m="${k}" aria-pressed="${m === k}"><b>${esc(t)}</b><span class="small muted">${esc(d)}</span></button>`).join('')}</div>
      ${body ? `<div class="su-body">${body}</div>` : ''}
      ${synced() ? storeToggle(s, 'records', 'medical history') : '<p class="fine">On this device only: your medical history never leaves this browser.</p>'}`) + nav('records', { skip: true });
  }

  /* ── 6 More, when you need it ── */
  function more(s) {
    const H = have(s), E = rec(s).extr || {}, extrN = Object.keys(E).filter((k) => E[k] != null && E[k] !== '').length;
    const items = [
      ['wearables', 'wearable', 'A wearable or your phone’s health app', 'Sleep, HRV and resting heart rate set your daily readiness.', H.wear ? 'Connected' : ''],
      ['su-extr', 'env', 'How you live', 'Work, sleep timing, food, alcohol, stress and your surroundings: the biggest levers you control.', extrN ? `${extrN} answered` : ''],
      ['compass', 'compass', 'Goals', 'Turn what you want into a weekly plan.', ''],
      ['care', 'calendar', 'Care team and appointments', 'Who looks after you, and visit prep.', ''],
      ['bodycheck', 'scale', 'A full body check', 'BMI, body fat, vitals and simple fitness tests at home.', '']
    ];
    return card(`<div class="card-h"><h2>Add more when you need it</h2><span class="muted small">All optional</span></div>
      <p class="small">Nothing here is needed to start. Each one makes Myo more personal; come back any time.</p>
      <ul class="su-tools">${items.map(([r, ic, t, d, st]) => `<li><a href="${r === 'su-extr' ? '#record' : '#' + r}" ${r === 'su-extr' ? 'data-act="su-record" data-t="extr"' : ''}><span class="su-ic">${icon(ic, 18)}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(d)}</span></span>${st ? pill('good', st) : ''}</a></li>`).join('')}</ul>
      ${OS.analytics && OS.analytics.row ? `<div class="su-an">${OS.analytics.row()}</div>` : ''}`) + nav('more', { nextLabel: 'Finish' });
  }

  /* ── 7 Done ── */
  function done(s, sc) {
    const H = have(s), L = lvl(S.level) || LEVELS[1], up = LEVELS[L.n] || null;
    const place = (k) => (!synced() ? 'This device' : where(s, k) === 'device' ? 'This device only' : signedIn() ? 'Synced to your account' : 'This device until you sign in');
    const row = (t, ok, detail, k) => `<li><span class="su-ok ${ok ? 'on' : ''}" aria-hidden="true">${ok ? icon('check', 14) : ''}</span><span><b>${esc(t)}</b><span class="small muted block">${esc(detail)}</span></span>${k ? `<span class="small muted su-place">${esc(place(k))}</span>` : ''}</li>`;
    return card(`<div class="card-h"><h2>You’re set up</h2>${pill('good', `Rung ${L.n}: ${L.t}`)}</div>
      <dl class="su-score"><div><dt>Myo Score</dt><dd class="num">${OS.dash(sc.mk)}</dd></div><div><dt>Readiness</dt><dd class="num">${OS.dash(sc.readiness)}</dd></div></dl>
      <ul class="su-sum">${row('About you', H.basics, H.basics ? 'Targets and reference ranges are yours' : 'Neutral defaults until you add them', 'basics')}
        ${row('Lab results', H.labs > 0, H.labs ? `${H.labs} result${H.labs === 1 ? '' : 's'}` : 'None yet', 'labs')}
        ${row('Medical records', H.items > 0 || H.reviewed, H.items ? `${H.items} item${H.items === 1 ? '' : 's'}` : H.reviewed ? 'Reviewed: nothing to note' : 'Not yet', 'records')}
        ${row('Wearable', H.wear, H.wear ? 'Connected' : 'Not connected', '')}</ul>
      ${up ? `<div class="su-up"><div><b>Next rung up: ${esc(up.t)}</b><span class="small muted block">${esc(up.d)}</span></div><button class="btn ghost sm" data-act="su-level" data-l="${up.k}">Move up</button></div>` : ''}
      <div class="row su-end"><button class="btn" data-act="su-finish">Go to Today</button><button class="link small" data-act="su-go" data-to="intro">Change how I use Myo</button></div>`);
  }

  OS.register('setup', {
    title: 'Get started', icon: 'home', hidden: true,
    render(s, sc) {
      const L = flow(S.level);
      if (!L.includes(S.step)) S.step = 'intro';
      const st = S.step, sample = s.sample && st !== 'intro';
      const body = { intro, account, org, basics, labs, records, more, done }[st](s, sc);
      return `<div class="su">${st === 'intro' ? '' : `<header class="su-head"><p class="eyebrow">Get started · ${esc((lvl(S.level) || {}).t || '')}</p><h1>${esc(STEP_T[st])}</h1></header>`}
        ${stepper(st)}${sample ? (OS.sampleBanner ? OS.sampleBanner(s) : '') : ''}${body}</div>`;
    }
  });

  /* ── actions ── */
  const go = (to) => { S.step = to; S.draft = null; keep(); OS.render(); const m = document.getElementById('main'); if (m) m.scrollTop = 0; const h = document.querySelector('#view h1, #view h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch { /* old browsers */ } } };
  // the member's own empty Myo replaces the sample, keeping what they've agreed to and chosen
  function ownData() {
    const old = OS.state;
    if (!old.sample) return;
    OS.state = Object.assign(OS.blank(), { termsAccepted: old.termsAccepted, welcomed: old.welcomed, access: old.access, consent: old.consent });
    if (OS.record) OS.record.R(OS.state).localOnly = true;   // medical history starts on this device only; the member can change it
    OS.Persist.save(OS.state);
  }
  OS.act('su-level', (el) => {
    const k = el.dataset.l; if (!lvl(k)) return;
    const now = new Date().toISOString();
    S.level = k;
    OS.update((s) => { if (!s.termsAccepted) s.termsAccepted = now; s.access = { level: k, at: now }; if (k === 'look') s.welcomed = now; }, { keepSample: true, render: false });
    if (k === 'look') { keep(); OS.go('today'); OS.toast('You’re exploring the sample member. Start with your own data any time from Get started.'); return; }
    if (k === 'device') { ownData(); if (OS.auth && OS.auth.user) OS.toast('You’re still signed in, so Myo keeps syncing. Sign out on Profile to keep everything on this device.'); }
    // account rungs keep the sample until sign-in finishes, so a returning member's own data can come back first
    const L = flow(k), at = L.indexOf(S.step);
    go(S.step === 'done' || at < 1 ? L[1] : S.step);
  });
  OS.act('su-go', (el) => { const to = el.dataset.to; if (flow(S.level).includes(to)) { if (synced() && OS.state.sample && to !== 'intro' && to !== 'account') ownData(); go(to); } });
  OS.act('su-units', (el) => { const fm = document.getElementById('su-basics'); if (fm) { const D = {}; ['name', 'age', 'h', 'w', 'ft', 'in', 'lb', 'goal', 'act'].forEach((n) => { if (fm.elements[n]) D[n] = fm.elements[n].value; }); const sx = fm.querySelector('input[name=sex]:checked'); if (sx) D.sex = sx.value; if (D.ft !== undefined || D.lb !== undefined) { if (D.ft !== '') D.h = String(Math.round((+D.ft * 12 + (+D.in || 0)) * 2.54)); if (D.lb !== '') D.w = String(Math.round((+D.lb / 2.20462) * 10) / 10); } else { if (D.h !== '') { D.ft = String(Math.floor(+D.h / 30.48)); D.in = String(Math.round((+D.h / 2.54) % 12)); } if (D.w !== '') D.lb = String(Math.round(+D.w * 2.20462)); } S.draft = D; } S.units = el.dataset.u === 'us' ? 'us' : 'metric'; keep(); OS.render(); });
  OS.act('su-basics', (fm) => {
    const E = fm.elements, n = (k) => (E[k] && E[k].value !== '' && Number.isFinite(+E[k].value) ? +E[k].value : null);
    let h = n('h'), w = n('w');
    if (S.units === 'us') { const ft = n('ft'), inch = n('in'), lb = n('lb'); h = ft != null ? Math.round((ft * 12 + (inch || 0)) * 2.54) : null; w = lb != null ? Math.round((lb / 2.20462) * 10) / 10 : null; }
    const age = n('age'), sx = fm.querySelector('input[name=sex]:checked'), sex = sx ? sx.value : '';
    if (age != null && (age < 18 || age > 110)) { OS.toast('Myo is for adults: enter an age from 18 to 110, or leave it blank.'); return; }
    if (h != null && (h < 90 || h > 250)) { OS.toast('Check your height: that isn’t possible.'); return; }
    if (w != null && (w < 25 || w > 350)) { OS.toast('Check your weight: that isn’t possible.'); return; }
    ownData();
    OS.update((s) => {
      const p = s.profile, name = E.name.value.trim().slice(0, 40);
      p.name = name; p.initials = name ? name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase() : '';
      if (age != null) p.age = Math.round(age);
      if (h != null) p.heightCm = h;
      if (w != null) p.weightKg = w;
      if (sex === 'F' || sex === 'M') { p.sex = sex; delete p.sexUnset; } else p.sexUnset = true;
      p.goal = E.goal.value; p.activity = +E.act.value || 1.55; p.units = S.units;
      p.filled = Object.assign({}, p.filled, age != null ? { age: true } : {}, h != null ? { h: true } : {}, w != null ? { w: true } : {});
      if (p.filled.age && p.filled.h && p.filled.w) delete p.unset; else p.unset = true;
      s.sample = false;
    });
    S.draft = null;
    const p = OS.state.profile;
    OS.toast(p.unset ? 'Saved. Add age, height and weight when you’re ready for your own targets.' : `Saved. Your targets: ${OS.fmt(OS.targets(p).kcal)} kcal and ${OS.targets(p).p} g protein a day.`);
  });
  OS.change('su-store', (el) => {
    const k = el.dataset.k; if (!['basics', 'labs'].includes(k)) return;
    OS.update((s) => { s.consent = Object.assign({}, s.consent, { [k]: el.checked ? 'device' : 'sync' }); }, { keepSample: true });
    OS.toast(el.checked ? `Your ${k === 'basics' ? 'basic details stay' : 'lab results stay'} on this device only` : `Your ${k === 'basics' ? 'basic details' : 'lab results'} will sync to your account when you’re signed in`);
  });
  OS.act('su-labmode', (el) => { S.labMode = el.dataset.m; keep(); OS.render(); });
  OS.act('su-recmode', (el) => { S.recMode = el.dataset.m; keep(); OS.render(); });
  OS.act('su-record', (el) => { if (OS.record && OS.record.openTab) OS.record.openTab(el.dataset.t); OS.go('record'); });
  OS.act('su-api', (el, e) => { if (e) e.preventDefault(); if (OS.connect && OS.connect.open) OS.connect.open('api'); else OS.go('connect'); });
  OS.act('su-adopt', () => { if (OS.adopt && OS.adopt.state) OS.adopt.state.tab = 'connect'; OS.go('adopt'); });
  OS.act('su-org', (fm) => {
    const E = fm.elements, rel = (fm.querySelector('input[name=rel]:checked') || {}).value === 'staff' ? 'staff' : 'member';
    const type = ORG_TYPES.some(([v]) => v === E.type.value) ? E.type.value : '';
    OS.update((s) => { s.org = { rel, type, name: E.name.value.trim().slice(0, 80), at: dayKey() }; }, { keepSample: true });
    OS.toast(rel === 'staff' ? 'Saved. Your staff tools are below.' : 'Saved. Here’s what you can do with them.');
  });
  OS.act('su-finish', () => { OS.update((s) => { s.welcomed = s.welcomed || new Date().toISOString(); s.access = Object.assign({}, s.access, { level: S.level || 'device', done: dayKey() }); }, { keepSample: true, render: false }); /* saved at once: closing Myo right after setup must not bring setup back */ OS.Persist.flush(); OS.go('today'); });

  // signing in on the Sign in step: a returning member's data comes back; a new account starts with the member's own empty Myo
  OS.on('auth', () => {
    if (OS.current !== 'setup' || S.step !== 'account' || !(OS.auth && OS.auth.user)) return;
    setTimeout(() => {
      if (OS.state.sample) ownData();
      const back = OS.state.access && OS.state.access.done;
      const L = flow(S.level);
      S.step = back ? 'done' : L[L.indexOf('account') + 1];
      keep(); OS.render();
      if (back) OS.toast('Welcome back. Your Myo is here.');
    }, 0);
  });

  // Profile: how you use Myo and where each part is kept
  function profileCard(s) {
    const L = lvl((s.access && s.access.level) || S.level), syn = L && (L.k === 'account' || L.k === 'org');
    const pl = (k) => (!syn ? 'This device' : where(s, k) === 'device' ? 'This device only' : 'Your account');
    return `<section class="card su-pcard"><div class="card-h"><h2>How you use Myo</h2>${L ? pill('muted', `Rung ${L.n} of 4`) : pill('muted', 'Not chosen')}</div>
      <p class="small">${L ? `<b>${esc(L.t)}.</b> ${esc(L.d)}` : 'You haven’t chosen how to use Myo yet.'}</p>
      ${L && L.k !== 'look' ? `<dl class="dl"><dt>Basic details</dt><dd>${pl('basics')}</dd><dt>Lab results</dt><dd>${pl('labs')}</dd><dt>Medical history</dt><dd>${pl('records')}</dd></dl>` : ''}
      <div class="row"><a class="btn ghost sm" href="#setup" data-act="su-restart">Change how I use Myo</a></div></section>`;
  }
  OS.act('su-restart', (el, e) => { if (e) e.preventDefault(); S.step = 'intro'; keep(); OS.go('setup'); });
  // a remote copy that arrives (another device) carries the rung; mirror it here so the steps match
  OS.on('route', (name) => { if (name === 'setup' && !S.level && OS.state && OS.state.access && lvl(OS.state.access.level)) { S.level = OS.state.access.level; keep(); } });

  OS.setup = { profileCard, levels: LEVELS, level: () => S.level, start(step) { S.step = step || 'intro'; keep(); OS.go('setup'); } };
})();
